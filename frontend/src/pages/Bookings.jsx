import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Loading from "../components/Loading";
import axios from "axios";
import ErrorDisplay from "../components/ErrorDisplay";
import BookingCard from "../components/BookingCard";

const Bookings = () => {
  const { isLoggedIn } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const navigate = useNavigate();

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    const fetchBookings = async () => {
      try {
        const response = await axios.get("/api/bookings", {
          withCredentials: true,
        });
        setBookings(response.data.bookings || []);
      } catch (err) {
        setErrors([
          err.response?.data?.error?.[0] || "Unable to fetch bookings",
        ]);
        if (err.response?.status === 401) {
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [refreshKey]);

  const handleCancel = async (id) => {
    try {
      const response = await axios.patch(
        `/api/bookings/${id}`,
        { status: "cancelled" },
        { withCredentials: true },
      );

      setRefreshKey((key) => key + 1);
    } catch (err) {
      setErrors([err.response?.data?.error?.[0] || "Unable to cancel booking"]);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this booking permanently?")) return;

    try {
      await axios.delete(`/api/bookings/${id}`, {
        withCredentials: true,
      });
      setBookings((prev) => prev.filter((booking) => booking._id !== id));
    } catch (err) {
      setErrors([err.response?.data?.error?.[0] || "Unable to delete booking"]);
    }
  };

  if (loading) return <Loading text="Loading your bookings..." />;

  return (
    <main className="container mx-auto bg-white shadow-lg rounded-lg sm:p-6 lg:p-8 p-2.5 m-10 sm:mt-10 mt-6 w-11/12 ">
      <h2 className="sm:text-4xl text-2xl text-sky-400 font-bold text-center sm:mb-6 mb-4 animate__animated animate__flipInX">
        My Bookings
      </h2>
      <ErrorDisplay errors={errors} />

      {bookings.length === 0 ? (
        <p className="text-center text-gray-600 sm:text-xl text-md">
          No bookings found.
        </p>
      ) : (
        <div className="grid gap-6">
          {bookings.map((booking, idx) => (
            <BookingCard
              key={idx}
              booking={booking}
              handleCancel={handleCancel}
              setBookings={setBookings}
              setErrors={setErrors}
            />
          ))}
        </div>
      )}
    </main>
  );
};

export default Bookings;
