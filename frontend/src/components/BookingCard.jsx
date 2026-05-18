import axios from "axios";
import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const BookingCard = ({
  booking,
  handleConfirm,
  handleReject,
  setBookings,
  setErrors,
  handleCancel,
}) => {
  const { user } = useContext(AuthContext);

  const statusBadge = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-emerald-100 text-emerald-700 border border-emerald-200";
      case "rejected":
        return "bg-orange-100 text-orange-700 border border-orange-200";
      case "cancelled":
        return "bg-rose-100 text-rose-700 border border-rose-200";
      default:
        return "bg-sky-100 text-sky-700 border border-sky-200";
    }
  };

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString([], {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "-";

  const canDeleteBooking = (booking) => {
    if (user.userType === "guest" || booking.status !== "confirmed") return true;
    return booking.checkOut ? new Date(booking.checkOut) < new Date() : false;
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

  return (
    <div
      key={booking._id}
      className="overflow-hidden rounded-4xl border border-slate-200 bg-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-2xl"
    >
      <div className="grid gap-6 p-6 lg:grid-cols-[0.9fr_0.5fr]">
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">
                {booking.houseId?.houseName || "Home"}
              </h2>
              {/* <p className="mt-1 text-sm text-slate-500">
                Booking ID: {booking._id}
              </p> */}
            </div>

            <div
              className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold capitalize justify-center ${statusBadge(booking.status)}`}
            >
              {booking.status}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                {booking.guestId.firstName ? "Guest" : "Owner"}
              </p>
              <p className="mt-2 text-base font-semibold text-slate-900">
                {booking.guestId?.firstName || booking.hostId?.firstName || ""}{" "}
                {booking.guestId?.lastName || booking.hostId?.lastName || ""}
              </p>
              <p className="mt-2 text-sm text-slate-600">
                {booking.hostId?.mobile ||
                  booking.guestMobile ||
                  "No phone provided"}
              </p>
            </div>

            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                Request
              </p>
              <p className="mt-2 text-base font-semibold text-slate-900">
                {booking.bookingType === "inquiry" ? "Inquiry" : "Fixed stay"}
              </p>
              {booking.bookingType === "fixed" && (
                <>
                  <p className="mt-2 text-sm text-slate-600">
                    {formatDate(booking.checkIn)} →{" "}
                    {formatDate(booking.checkOut)}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {booking.months} month(s) · {booking.nights ?? 0} nights
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                Guests
              </p>
              <p className="mt-2 text-base font-semibold text-slate-900">
                {booking.maleCount ?? 0} male · {booking.femaleCount ?? 0}{" "}
                female
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {booking.children ?? 0} children
              </p>
            </div>

            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                Total
              </p>
              <p className="mt-2 text-3xl font-semibold text-slate-900">
                ₹{(booking.totalPrice || 0).toLocaleString()}
              </p>
            </div>
          </div>

          {booking.guestMessage && (
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">Guest message</p>
              <p className="mt-2">{booking.guestMessage}</p>
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-slate-950 text-white shadow-xl">
            {booking.houseId?.photos?.[0] ? (
              <Link to={`/homes/${booking.houseId?._id}`}>
                <img
                  src={`http://localhost:8000/${booking.houseId.photos[0]}`}
                  alt={booking.houseId?.houseName || "Home"}
                  className="h-48 w-full object-fill"
                />
              </Link>
            ) : (
              <div className="flex h-48 items-center justify-center bg-slate-800 text-sm text-slate-300">
                No image available
              </div>
            )}
            <div className="p-5">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
                House details
              </p>
              <p className="mt-3 text-base text-slate-200">
                Tap the House Image for Home info.
              </p>
            </div>
          </div>

          <div className="grid gap-3">
            {user.userType === "host" ? (
              <>
                {booking.status === "pending" && booking.bookingType === "fixed" && (
                  <>
                    <button
                      onClick={() => handleConfirm(booking._id)}
                      className="rounded-3xl bg-emerald-600 px-5 py-3 text-white transition hover:bg-emerald-700 cursor-pointer"
                    >
                      Confirm booking
                    </button>

                    <button
                      onClick={() => handleReject(booking._id)}
                      className="rounded-3xl bg-rose-600 px-5 py-3 text-white transition hover:bg-rose-700 cursor-pointer"
                    >
                      Reject booking
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                {(booking.status === "pending" || booking.status === "cancelled") && (
                  <button
                    className="rounded-3xl bg-rose-600 px-5 py-3 text-white transition hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    disabled={booking.status !== "pending"}
                    onClick={() => handleCancel(booking._id)}
                  >
                    Cancel Request
                  </button>
                )}
              </>
            )}

            {canDeleteBooking(booking) && (
              <button
                onClick={() => handleDelete(booking._id)}
                className="rounded-3xl bg-slate-900 px-5 py-3 text-white transition hover:bg-black cursor-pointer"
              >
                Delete booking
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingCard;
