import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Loading from "../components/Loading";
import ErrorDisplay from "../components/ErrorDisplay";
import BookingCard from "../components/BookingCard";

const HostBookings = () => {
  const { isLoggedIn } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const navigate = useNavigate();

  const [refreshKey, setRefreshKey] = useState(0);

  // const canDeleteBooking = (booking) => {
  //   if (booking.status !== "confirmed") return true;
  //   return booking.checkOut ? new Date(booking.checkOut) < new Date() : false;
  // };

  const handleConfirm = async (id) => {
    try {
      const response = await axios.patch(
        `/api/bookings/${id}`,
        {
          status: "confirmed",
          hostMessage: "Your booking has been approved.",
        },
        { withCredentials: true },
      );

      // setBookings((prev) =>
      //   prev.map((booking) =>
      //     booking._id === id
      //       ? { ...booking, ...response.data.booking }
      //       : booking,
      //   ),
      // );

      setRefreshKey((key) => key + 1);
    } catch (err) {
      setErrors([
        err.response?.data?.error?.[0] || "Unable to confirm booking",
      ]);
    }
  };

  const handleReject = async (id) => {
    try {
      const response = await axios.patch(
        `/api/bookings/${id}`,
        {
          status: "rejected",
          hostMessage:
            "Sorry, this house is not available for the selected duration.",
        },
        { withCredentials: true },
      );

      // setBookings((prev) =>
      //   prev.map((booking) =>
      //     booking._id === id
      //       ? { ...booking, ...response.data.booking }
      //       : booking,
      //   ),
      // );

      setRefreshKey((key) => key + 1);
    } catch (err) {
      setErrors([err.response?.data?.error?.[0] || "Unable to reject booking"]);
    }
  };

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    const fetchHostBookings = async () => {
      try {
        const response = await axios.get("/api/bookings/host", {
          withCredentials: true,
        });
        setBookings(response.data.bookings || []);
      } catch (err) {
        setErrors([
          err.response?.data?.error?.[0] || "Could not load host bookings",
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchHostBookings();
  }, [refreshKey]);

  if (loading) return <Loading text="Loading host bookings..." />;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-4 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-sky-600">
              Host bookings
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
              Manage your guest reservations
            </h1>
          </div>

          <div className="rounded-3xl bg-slate-950 px-6 py-4 text-center text-white shadow-lg">
            <p className="text-sm uppercase tracking-[0.25em] text-slate-300">
              Total requests
            </p>
            <p className="mt-2 text-4xl font-semibold">{bookings.length}</p>
          </div>
        </header>

        <ErrorDisplay errors={errors} />

        {bookings.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-600 shadow-sm">
            <p className="text-lg font-medium">No guest bookings yet.</p>
            <p className="mt-2 text-sm text-slate-500">
              Bookings will appear here once guests request your homes.
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking, idx) => (
              <BookingCard
                key={idx}
                booking={booking}
                handleConfirm={handleConfirm}
                handleReject={handleReject}
                setBookings={setBookings}
                setErrors={setErrors}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default HostBookings;
