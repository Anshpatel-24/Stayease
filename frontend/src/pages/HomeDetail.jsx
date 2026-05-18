import { useState, useEffect, useRef } from "react";
import axios from "axios";
import Nav from "../components/Nav";
import { useParams, useNavigate } from "react-router-dom";
import FavouriteButton from "../components/FavouriteButton";
import Sidebar from "../components/Sidebar";

import { FaMapMarkedAlt } from "react-icons/fa";
import Loading from "../components/Loading";

import { IoIosArrowDropright, IoIosArrowDropleft } from "react-icons/io";
import { useSwipeable } from "react-swipeable";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

import { IoHeart } from "react-icons/io5";
import ErrorDisplay from "../components/ErrorDisplay";

const HomeDetail = () => {
  const { homeId } = useParams();
  const [home, setHome] = useState(null);
  const [loading, setLoading] = useState(true);

  const [photoSlideAnimation, setPhotoSlideAnimation] = useState("");

  const [currentIndex, setCurrentIndex] = useState(0);

  const navigate = useNavigate();

  const { user } = useContext(AuthContext);

  if (user) {
    var userFavourites = user.favourites;
  }

  useEffect(() => {
    fetchHomeDetail();
  }, [homeId]);

  const goToBooking = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    navigate(`/homes/${homeId}/book`);
  };

  const fetchHomeDetail = async () => {
    try {
      const response = await axios.get(`/api/store/homes/${homeId}`, {
        withCredentials: true,
      });
      setHome(response.data.home);
      setCurrentIndex(0);
    } catch (err) {
      console.error("Error fetching home details:", err);
      setTimeout(() => navigate("/homes"), 8000);
    } finally {
      setLoading(false);
    }
  };

  const prevImage = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? home.photos.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
    setPhotoSlideAnimation("");
    // setPhotoSlideAnimation("animate__zoomIn");
    setTimeout(() => setPhotoSlideAnimation("animate__zoomIn"), 0);
  };

  const nextImage = () => {
    const isLastSlide = currentIndex === home.photos.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
    setPhotoSlideAnimation("");
    // setPhotoSlideAnimation("animate__zoomIn");
    setTimeout(() => setPhotoSlideAnimation("animate__zoomIn"), 0);
  };

  const handlers = useSwipeable({
    onSwipedLeft: () => nextImage(),
    onSwipedRight: () => prevImage(),
    preventScrollOnSwipe: true,
    trackMouse: true, // Optional: allows mouse swiping on desktop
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

  const scrollRef = useRef(null);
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

  if (loading) return <Loading text="Loading House Details..." />;
  if (!home)
    return (
      <p className="text-center text-blue-800 bg-blue-100 p-4 w-[90%] translate-x-[5.5%] rounded-md mt-10 text-xl sm:text-2xl cursor-progress">
        Home NOT Found !!!
      </p>
    );

  return (
    <>
      {/* <Nav currentPage="Home" />
      <Sidebar currentPage="Home" /> */}

      <main className="container mx-auto w-11/12 bg-white shadow-lg rounded-lg sm:p-8 p-3 m-10 sm:mt-10 mt-6 md:w-4/5 animate__animated animate__jackInTheBox">
        <h2 className="sm:text-3xl text-2xl text-sky-400 font-bold text-center sm:mb-6 mb-4 capitalize">
          Details of {home.houseName} House
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 sm:gap-8 gap-5">
          <div className="overflow-hidden">
            {/* <img
              src={`http://localhost:8000/${home.photo}`}
              alt={home.houseName}
              className="rounded-lg w-full sm:h-80 h-52"
            /> */}

            {/* thumbnail strip above main image */}
            {home.photos.length > 1 && (
              <div
                ref={scrollRef}
                style={{
                  scrollbarColor: "#3b82f6 #cbe2ff",
                  scrollbarWidth: "thin",
                }}
                className="flex overflow-x-auto space-x-2 mb-3 scroll-smooth"
              >
                {home.photos.map((p, idx) => (
                  <img
                    key={idx}
                    src={`http://localhost:8000/${p}`}
                    alt={`${home.houseName} ${idx + 1}`}
                    className={`w-20 h-20 object-cover rounded-lg cursor-pointer border-4 ${idx === currentIndex ? "border-blue-500 opacity-100 shadow-blue-300 shadow-card mb-3 sm:mb-1.5 animate__animated animate__flipInY" : "border-transparent opacity-60"}`}
                    onClick={() => {
                      setCurrentIndex(idx);
                      setPhotoSlideAnimation("");
                      // setPhotoSlideAnimation("animate__backInDown");
                      setTimeout(
                        () => setPhotoSlideAnimation("animate__backInDown"),
                        0,
                      );
                    }}
                  />
                ))}
              </div>
            )}

            {/* main display image */}
            {/* {console.log(currentIndex)}
            {console.log("photos : ", home.photos.length)} */}
            {/* {console.log(photoSlideAnimation)} */}
            <div {...handlers} className="relative">
              <img
                src={`http://localhost:8000/${home.photos[currentIndex]}`}
                alt={home.houseName}
                className={`rounded-lg w-full h-80 animate__animated ${photoSlideAnimation}`}
              />
              {/* border-[10px] border-blue-100 */}

              {user && userFavourites.includes(home._id) && (
                <span
                  className={`absolute top-0 bg-red-200 rounded-ss-[7px] rounded-ee-[35px] sm:rounded-ee-[40px] pr-1.5 sm:pr-1 pb-1.5 sm:pb-1 animate__animated ${photoSlideAnimation}`}
                >
                  <IoHeart className="text-2xl sm:text-4xl sm:py-1 m-1 sm:m-0.5 sm:mr-1 text-red-500" />
                </span>
              )}

              {currentIndex !== 0 && (
                <button
                  onClick={() => prevImage()}
                  className="absolute inset-y-1/2 left-2 sm:left-5 opacity-40 hover:opacity-100 bg-white hover:bg-blue-100 hover:text-blue-600 size-fit text-3xl rounded-full cursor-pointer"
                >
                  <IoIosArrowDropleft />
                </button>
              )}

              {currentIndex !== home.photos.length - 1 && (
                <button
                  onClick={() => nextImage()}
                  className="absolute inset-y-1/2 right-2 sm:right-5 opacity-40 hover:opacity-100 bg-white hover:bg-blue-100 hover:text-blue-600 size-fit text-3xl rounded-full cursor-pointer"
                >
                  <IoIosArrowDropright />
                </button>
              )}
            </div>
            <div className="pt-3 grid sm:grid-cols-2 gap-2 lg:gap-4">
              <FavouriteButton home={home} />

              <button
                onClick={goToBooking}
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold sm:py-2 py-1 px-2 sm:text-base text-[14px] rounded cursor-pointer"
              >
                {/* Book Now */} Owner Details
              </button>
            </div>
          </div>

          <div className="sm:space-y-6 space-y-4">
            <div className="border-b sm:pb-4 pb-3">
              <h3 className="sm:text-2xl text-xl font-semibold mb-2">
                Description
              </h3>
              <p className="text-gray-600 sm:text-base text-sm">
                {home.description}
              </p>
            </div>

            {/* {console.log(home.location.replaceAll(" , ", ",").replaceAll(" ,", ",").replaceAll(", " ,",").replaceAll(",", ", ") + ", " + home.district + ", " + home.state)} */}
            <div className="border-b sm:pb-4 pb-3">
              <h3 className="sm:text-2xl text-xl font-semibold mb-2">
                Location
              </h3>
              <div className="flex flex-col gap-2">
                <div className="flex gap-3 items-center">
                  <p className="text-gray-600 sm:text-base text-sm capitalize">
                    {home.location
                      .replaceAll(" , ", ",")
                      .replaceAll(" ,", ",")
                      .replaceAll(", ", ",")
                      .replaceAll(",", ", ")}
                    , {home.district}
                    {home.state && ", "}
                    {home.state}.
                  </p>
                  {home.location_Link && (
                    <a
                      href={home.location_Link}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FaMapMarkedAlt className="text-xl text-lime-500 hover:text-green-600" />
                    </a>
                  )}
                </div>
                <div className="flex gap-1.5 md:gap-5 flex-col md:flex-row">
                  <p className="text-gray-600 sm:text-base text-sm capitalize">
                    <span className="font-medium">District : </span>
                    {home.district}
                  </p>
                  {home.state && (
                    <p className="text-gray-600 sm:text-base text-sm capitalize">
                      <span className="font-medium">State : </span>
                      {home.state}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="border-b sm:pb-4 pb-3">
              <h3 className="sm:text-2xl text-xl font-semibold mb-2">Price</h3>
              <p className="text-green-600 sm:text-xl text-lg font-bold">
                ₹{home.price} per Month
              </p>
            </div>

            <div className="border-b sm:pb-4 pb-3">
              <h3 className="sm:text-2xl text-xl font-semibold mb-2">Rating</h3>
              <div className="flex items-center">
                <span className="sm:text-xl text-base">⭐</span>
                <span className="ml-2 sm:text-lg text-base">
                  {Math.round(home.rating * 10) / 10} / 5
                </span>
              </div>
            </div>

            {/* <div className="border-b sm:pb-4 pb-3">
              <h3 className="sm:text-2xl text-xl font-semibold mb-2">
                Book Now
              </h3>
              <p className="text-gray-700 mb-3">
                You can send a month-based booking request on the booking page.
              </p>
              <button
                onClick={goToBooking}
                className="mt-3 w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded"
              >
                Book Now 
              </button>
            </div> */}
          </div>
        </div>
      </main>
    </>
  );
};

export default HomeDetail;
