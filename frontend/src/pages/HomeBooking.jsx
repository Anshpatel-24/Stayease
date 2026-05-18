import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useParams, useNavigate, Link } from "react-router-dom";
import Loading from "../components/Loading";
import ErrorDisplay from "../components/ErrorDisplay";
import { useSwipeable } from "react-swipeable";
import { IoIosArrowDropleft, IoIosArrowDropright } from "react-icons/io";
import { toast } from "react-toastify";

const HomeBooking = () => {
  const { homeId } = useParams();
  const navigate = useNavigate();

  const [home, setHome] = useState(null);
  const [host, setHost] = useState(null);
  const [otherHomes, setOtherHomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [success, setSuccess] = useState("");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [photoSlideAnimation, setPhotoSlideAnimation] = useState("");
  const scrollRef = useRef(null);

  const [bookingType, setBookingType] = useState("fixed");
  const [startMonth, setStartMonth] = useState("");
  const [months, setMonths] = useState(1);
  const [maleCount, setMaleCount] = useState(1);
  const [femaleCount, setFemaleCount] = useState(0);
  const [children, setChildren] = useState(0);
  const [guestMobile, setGuestMobile] = useState("");

  const [guestMessage, setGuestMessage] = useState("");

  const getFirstDateOfMonth = (month) => {
    if (!month) return null;
    const [year, mon] = month.split("-").map(Number);
    if (!year || !mon) return null;
    return new Date(year, mon - 1, 1);
  };

  const addMonthsToDate = (date, count) => {
    const target = new Date(date);
    target.setMonth(target.getMonth() + count);
    return target;
  };

  useEffect(() => {
    const fetchHome = async () => {
      try {
        const result = await axios.get(`/api/store/homes/${homeId}`, {
          withCredentials: true,
        });
        setHome(result.data.home);
        setHost(result.data.host);
        setOtherHomes(result.data.otherHomes || []);
      } catch (err) {
        setErrors([err.response?.data?.error || "Failed to load home details"]);
        setTimeout(() => navigate("/homes"), 8000);
      } finally {
        setLoading(false);
      }
    };
    fetchHome();
  }, [homeId]);

  const prevImage = () => {
    if (!home?.photos?.length) return;
    const isFirst = currentIndex === 0;
    const newIndex = isFirst ? home.photos.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
    setPhotoSlideAnimation("");
    setTimeout(() => setPhotoSlideAnimation("animate__zoomIn"), 0);
  };

  const nextImage = () => {
    if (!home?.photos?.length) return;
    const isLast = currentIndex === home.photos.length - 1;
    const newIndex = isLast ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
    setPhotoSlideAnimation("");
    setTimeout(() => setPhotoSlideAnimation("animate__zoomIn"), 0);
  };

  const handlers = useSwipeable({
    onSwipedLeft: () => nextImage(),
    onSwipedRight: () => prevImage(),
    preventScrollOnSwipe: true,
    trackMouse: true,
  });

  // Setup Keyboard Listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") {
        nextImage();
      } else if (e.key === "ArrowLeft") {
        prevImage();
      }
    };

    // Add listener to window
    window.addEventListener("keydown", handleKeyDown);

    // Cleanup listener
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [nextImage, prevImage]);

  useEffect(() => {
    if (!scrollRef.current) return;
    const thumbnails = scrollRef.current.children;
    if (thumbnails[currentIndex]) {
      thumbnails[currentIndex].scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [currentIndex]);

  if (loading) return <Loading text="Loading booking page..." />;

  if (!home) {
    return (
      <p className="text-center text-blue-800 bg-blue-100 p-4 w-[90%] translate-x-[5.5%] rounded-md mt-10 text-xl sm:text-2xl cursor-progress">
        Home NOT Found !!!
      </p>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSuccess("");

    let checkIn = null;
    let checkOut = null;
    let bookingMonths = 0;
    let totalPrice = 0;

    if (Number.isNaN(Number(maleCount)) || Number.isNaN(Number(femaleCount))) {
      setErrors(["Invalid male or female count."]);
      toast.error("Invalid male or female count.");
      return;
    }

    if (maleCount < 0 || femaleCount < 0) {
      setErrors(["Counts cannot be negative."]);
      toast.error("Counts cannot be negative.");
      return;
    }

    if (Number(maleCount) + Number(femaleCount) < 1) {
      setErrors(["At least one adult (male or female) is required."]);
      toast.error("At least one adult (male or female) is required.");
      return;
    }

    if (bookingType === "fixed") {
      checkIn = getFirstDateOfMonth(startMonth);
      if (!checkIn) {
        setErrors(["Please select a valid start month."]);
        toast.error("Please select a valid start month.");
        return;
      }

      if (months < 1) {
        setErrors(["Duration must be at least 1 month."]);
        toast.error("Duration must be at least 1 month.");
        return;
      }

      bookingMonths = Number(months);
      checkOut = addMonthsToDate(checkIn, bookingMonths);
      if (!checkOut || checkOut <= checkIn) {
        setErrors(["Invalid checked dates."]);
        toast.error("Invalid checked dates.");
        return;
      }

      totalPrice = Number(home.price) * bookingMonths;
    }

    try {
      const response = await axios.post(
        "/api/bookings",
        {
          houseId: home._id,
          bookingType,
          checkIn: checkIn ? checkIn.toISOString() : undefined,
          // checkOut: checkOut ? checkOut.toISOString() : undefined,
          months: bookingMonths,
          // totalPrice,
          maleCount,
          femaleCount,
          children,
          guestMobile,
          guestMessage,
        },
        { withCredentials: true },
      );

      setSuccess(response.data.message || "Booking request sent.");
      toast.success(response.data.message || "Booking request sent.");
      setErrors([]);

      setTimeout(() => navigate("/bookings"), 1000);
    } catch (err) {
      const serverErrors = err.response?.data?.error || [
        "Booking request failed",
      ];
      setErrors(Array.isArray(serverErrors) ? serverErrors : [serverErrors]);
      // console.log(Array.isArray(serverErrors) ? serverErrors[0] : [serverErrors]);
      toast.error(
        Array.isArray(serverErrors) ? serverErrors[0] : serverErrors,
      );
    }
  };

  return (
    <main className="container mx-auto bg-white shadow-lg rounded-lg sm:p-8 p-5 m-10 sm:mt-10 mt-6 w-11/12">
      <h2 className="sm:text-3xl text-2xl font-bold text-sky-500 mb-3 md:mb-5 animate__animated animate__fadeInDown">
        Book {home.houseName} House
      </h2>
      <ErrorDisplay errors={errors} />
      {success && (
        <div className="bg-green-100 text-green-700 p-3 rounded mb-4">
          {success}
        </div>
      )}

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="animate__animated animate__backInDown">
          <div className={`relative `} {...handlers}>
            {home.photos?.length ? (
              <img
                src={`http://localhost:8000/${home.photos[currentIndex]}`}
                alt={`${home.houseName}-${currentIndex}`}
                className={`w-full h-64 sm:h-80 ${home.photos.length === 1 ? "md:h-100" : "md:h-80"} rounded-lg animate__animated ${photoSlideAnimation}`}
              />
            ) : (
              <div className="w-full h-64 sm:h-96 rounded-lg bg-gray-200 flex items-center justify-center">
                No image
              </div>
            )}

            {/* <button
              onClick={prevImage}
              className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-white/70 text-gray-800 px-2 py-1 rounded-full"
            >
              ‹
            </button> */}
            {currentIndex !== 0 && (
              <button
                onClick={() => prevImage()}
                className="absolute inset-y-1/2 left-2 sm:left-5 opacity-40 hover:opacity-100 bg-white hover:bg-blue-100 hover:text-blue-600 size-fit text-3xl rounded-full cursor-pointer"
              >
                <IoIosArrowDropleft />
              </button>
            )}

            {/* <button
              onClick={nextImage}
              className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-white/70 text-gray-800 px-2 py-1 rounded-full"
            >
              ›
            </button> */}
            {currentIndex !== home.photos.length - 1 && (
              <button
                onClick={() => nextImage()}
                className="absolute inset-y-1/2 right-2 sm:right-5 opacity-40 hover:opacity-100 bg-white hover:bg-blue-100 hover:text-blue-600 size-fit text-3xl rounded-full cursor-pointer"
              >
                <IoIosArrowDropright />
              </button>
            )}
          </div>

          {home.photos.length > 1 && (
            <div
              ref={scrollRef}
              className="flex gap-2 overflow-x-auto pb-1 mt-4"
              style={{
                scrollbarColor: "#3b82f6 #cbe2ff",
                scrollbarWidth: "thin",
              }}
            >
              {home.photos?.map((p, idx) => (
                <img
                  key={idx}
                  src={`http://localhost:8000/${p}`}
                  alt={`${home.houseName}-thumb-${idx}`}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setPhotoSlideAnimation("");
                    setTimeout(
                      () => setPhotoSlideAnimation("animate__backInUp"),
                      0,
                    );
                  }}
                  className={`w-20 h-20 object-cover rounded-lg cursor-pointer border-4 ${idx === currentIndex ? "border-blue-500 opacity-100 shadow-blue-300 shadow-card mb-1 animate__animated animate__flipInY" : "border-transparent opacity-60"}`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="px-4 py-2 sm:py-4 border-2 border-green-700 rounded-xl bg-green-50 text-green-600 transition duration-300 hover:scale-105 animate__animated animate__rollIn animate__delay-1s text-sm sm:text-base">
            <h3 className="text-xl sm:text-2xl font-semibold text-center border-b-2 pb-2.5 sm:pb-3.5">
              Owner Contact
            </h3>
            {host ? (
              <div className="flex flex-col gap-2 mb-2 sm:mb-0 mt-3">
                <p className="capitalize">
                  <strong>Name :</strong> {host.firstName} {host.lastName || ""}
                </p>
                <p>
                  <strong>Mobile :</strong> {host.mobile || "N/A"}
                </p>
                <p>
                  <strong>Total Homes Hosted :</strong>{" "}
                  {host.hostHomes?.length || 0}
                </p>
              </div>
            ) : (
              <p>No host info available</p>
            )}
          </div>

          <div className="px-4 py-2 sm:py-4 border-2 border-yellow-700 rounded-xl bg-yellow-50 text-yellow-600 transition duration-300 hover:scale-105 animate__animated animate__rollIn animate__delay-2s text-sm sm:text-base">
            <h3 className="text-xl sm:text-2xl font-semibold text-center border-b-2 pb-2.5 sm:pb-3.5">
              House Details
            </h3>
            <div className="flex flex-col gap-2 mb-2 sm:mb-0 mt-3">
              <p className="capitalize">
                <strong>Location :</strong>{" "}
                {home.location.replace(/\s*,\s*/g, ", ").trim()},{" "}
                {home.district}
                {home.state && `, ${home.state}`}.
              </p>
              <p>
                <strong>Price :</strong> ₹ {home.price} / Month
              </p>
              <p>
                <strong>Rating :</strong> {Math.round(home.rating * 10) / 10} /
                5
              </p>
              {/* <p className="mt-2">{home.description}</p> */}
            </div>
          </div>
        </div>

        {otherHomes.length > 0 && (
          <div className="p-4 border-2 border-blue-700 rounded-xl h-fit bg-blue-50 text-blue-600 animate__animated animate__zoomInLeft animate__delay-3s">
            <h3 className="text-lg sm:text-xl font-semibold border-b-2 border-blue-600 pb-3">
              Other Homes by this Host
            </h3>
            <div className="space-y-2 mt-3">
              {otherHomes.map((other) => (
                <Link
                  to={`/homes/${other._id}`}
                  key={other._id}
                  className="p-2 pl-3 border rounded-lg hover:bg-sky-200 hover:text-blue-700 hover:scale-103 md:hover:scale-104 active:scale-100 md:active:scale-101 duration-200 flex items-center justify-between"
                >
                  <div className="flex flex-col gap-1 truncate">
                    <p className="font-semibold">{other.houseName}</p>
                    <p className="text-sm text-gray-600">
                      ₹ {other.price} / Month
                    </p>
                  </div>
                  {other.photos?.[0] && (
                    <img
                      src={`http://localhost:8000/${other.photos[0]}`}
                      alt={other.houseName}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className={`p-3 sm:p-4 border-2 rounded-xl bg-cyan-50 text-cyan-600 animate__animated animate__delay-3s ${otherHomes.length === 0 ? "md:col-span-2 animate__zoomInDown" : "animate__zoomInRight"} text-sm sm:text-base`}
        >
          <h3 className="text-lg sm:text-xl font-semibold mb-3 border-b-2 pb-3">
            Booking Request
          </h3>

          <label className="block mb-3 bg-cyan-100 pb-4 pt-2 px-3 sm:px-0.5 rounded-2xl">
            <div className="text-center font-medium text-lg">Request Type</div>
            <div className="mt-2 flex flex-col sm:flex-row gap-2 sm:gap-5 justify-center">
              <label className="inline-flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="bookingType"
                  value="inquiry"
                  checked={bookingType === "inquiry"}
                  onChange={() => setBookingType("inquiry")}
                  className="cursor-pointer"
                />
                House Inquiry
              </label>
              <label className="inline-flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="bookingType"
                  value="fixed"
                  checked={bookingType === "fixed"}
                  onChange={() => setBookingType("fixed")}
                  className="cursor-pointer"
                />
                Stay Fix Months
              </label>
            </div>
          </label>

          {bookingType === "fixed" && (
            <>
              <label className="block mb-3">
                Start Month
                <input
                  type="month"
                  value={startMonth}
                  onChange={(e) => setStartMonth(e.target.value)}
                  className="mt-1 w-full border rounded px-2 py-1 focus:outline-none focus:border-cyan-500 focus:ring-cyan-300 focus:ring-2"
                />
              </label>
              <label className="block mb-3">
                Duration (months)
                <input
                  type="number"
                  min={1}
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  className="mt-1 w-full border rounded px-2 py-1 focus:outline-none focus:border-cyan-500 focus:ring-cyan-300 focus:ring-2"
                />
              </label>
            </>
          )}

          <label className="block mb-3">
            Male Count
            <input
              type="number"
              min={0}
              value={maleCount}
              onChange={(e) => setMaleCount(Number(e.target.value))}
              className="mt-1 w-full border rounded px-2 py-1 focus:outline-none focus:border-cyan-500 focus:ring-cyan-300 focus:ring-2"
            />
          </label>
          <label className="block mb-3">
            Female Count
            <input
              type="number"
              min={0}
              value={femaleCount}
              onChange={(e) => setFemaleCount(Number(e.target.value))}
              className="mt-1 w-full border rounded px-2 py-1 focus:outline-none focus:border-cyan-500 focus:ring-cyan-300 focus:ring-2"
            />
          </label>
          <label className="block mb-4">
            Children
            <input
              type="number"
              min={0}
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="mt-1 w-full border rounded px-2 py-1 focus:outline-none focus:border-cyan-500 focus:ring-cyan-300 focus:ring-2"
            />
          </label>
          <label className="block mb-4">
            Your Mobile Number
            <input
              type="tel"
              value={guestMobile}
              onChange={(e) => setGuestMobile(e.target.value)}
              className="mt-1 w-full border rounded px-2 py-1 focus:outline-none focus:border-cyan-500 focus:ring-cyan-300 focus:ring-2"
              placeholder="+91 99999 99999"
            />
          </label>
          <label className="block mb-4">
            Message For Owner
            <textarea
              value={guestMessage}
              onChange={(e) => setGuestMessage(e.target.value)}
              rows={4}
              placeholder="Example: We are 2 students looking for a house from next month..."
              className="mt-1 w-full border rounded px-2 py-2 focus:outline-none focus:border-cyan-500 focus:ring-cyan-300 focus:ring-2 resize-none"
            />
          </label>

          <p className="mb-3">
            Total : ₹
            {bookingType === "fixed" ? Number(home.price) * Number(months) : 0}
          </p>
          <button
            type="submit"
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-2 rounded cursor-pointer hover:scale-103 duration-200 active:scale-95 md:active:scale-100"
          >
            Send Booking Request
          </button>
        </form>
      </section>
    </main>
  );
};

export default HomeBooking;
