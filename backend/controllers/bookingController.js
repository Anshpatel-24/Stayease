const Booking = require("../models/booking");
const Home = require("../models/home");
const User = require("../models/user");

const parseDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const addMonths = (date, months) => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + Number(months));
  return result;
};

const isBookingConflict = async ({
  houseId,
  checkIn,
  checkOut,
  excludeBookingId = null,
}) => {
  const query = {
    houseId,
    status: { $in: ["confirmed"] },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return await Booking.findOne(query);
};

exports.createBooking = async (req, res) => {
  try {
    const guestId = req.session.user._id;

    const {
      houseId,
      bookingType,
      checkIn,
      months,
      maleCount,
      femaleCount,
      children,
      guestMobile,
      guestMessage,
    } = req.body;

    if (!guestMobile) {
      return res.status(400).json({ error: ["Your mobile number is required for the owner to contact you."] });
    }

    if (!houseId) {
      return res.status(400).json({ error: ["House is required"] });
    }

    const home = await Home.findById(houseId);

    if (!home) {
      return res.status(404).json({ error: ["Home not found"] });
    }

    const host = await User.findOne({ hostHomes: houseId });

    if (!host) {
      return res.status(404).json({ error: ["Host not found"] });
    }

    if (host._id.toString() === guestId.toString()) {
      return res
        .status(403)
        .json({ error: ["You cannot book your own house."] });
    }

    const male = Number(maleCount || 0);
    const female = Number(femaleCount || 0);
    const child = Number(children || 0);

    if (male + female < 1) {
      return res
        .status(400)
        .json({ error: ["At least one adult is required."] });
    }

    const bookingData = {
      houseId,
      hostId: host._id,
      guestId,
      bookingType,
      maleCount: male,
      femaleCount: female,
      children: child,
      guestMobile:
        guestMobile || req.session.user.mobile || req.session.user.phone,
      guestMessage: guestMessage || "",
      status: "pending",
    };

    if (bookingType === "fixed") {
      const startDate = parseDate(checkIn);
      const totalMonths = Number(months);

      if (!startDate || totalMonths < 1) {
        return res.status(400).json({
          error: ["Valid check-in month and booking duration are required."],
        });
      }

      const endDate = addMonths(startDate, totalMonths);

      const conflict = await isBookingConflict({
        houseId,
        checkIn: startDate,
        checkOut: endDate,
      });

      if (conflict) {
        return res.status(409).json({
          error: ["This house is already booked for the selected duration."],
        });
      }

      bookingData.checkIn = startDate;
      bookingData.checkOut = endDate;
      bookingData.months = totalMonths;
      bookingData.totalPrice = Number(home.price) * totalMonths;
    }

    const booking = await Booking.create(bookingData);

    return res.status(201).json({
      message: "Booking request sent Successfully.",
      booking,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: ["Internal server error"] });
  }
};

exports.getGuestBookings = async (req, res) => {
  try {
    const guestId = req.session.user._id;

    const bookings = await Booking.find({ guestId })
      .populate("houseId")
      .populate("hostId", "firstName lastName mobile email")
      .sort({ createdAt: -1 });

    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ error: ["Unable to fetch bookings"] });
  }
};

exports.getHostBookings = async (req, res) => {
  try {
    const hostId = req.session.user._id;

    const bookings = await Booking.find({ hostId })
      .populate("houseId")
      .populate("guestId", "firstName lastName mobile email")
      .sort({ createdAt: -1 });

    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ error: ["Unable to fetch host bookings"] });
  }
};

exports.updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ error: ["Booking not found"] });
    }

    const userId = req.session.user._id.toString();

    const isGuest = booking.guestId.toString() === userId;
    const isHost = booking.hostId.toString() === userId;

    if (!isGuest && !isHost) {
      return res.status(403).json({ error: ["Unauthorized"] });
    }

    const { status, hostMessage } = req.body;

    // Guest cancel
    if (isGuest && status === "cancelled") {
      if (!["pending"].includes(booking.status)) {
        return res.status(400).json({
          error: ["Only pending bookings can be cancelled"],
        });
      }

      booking.status = "cancelled";
      booking.cancelledBy = "guest";
      booking.cancelledAt = new Date();
    }

    // Host actions
    if (isHost) {
      if (
        ["confirmed", "rejected", "cancelled", "completed"].includes(status)
      ) {
        booking.status = status;

        if (status === "cancelled" || status === "rejected") {
          booking.cancelledBy = "host";
          booking.cancelledAt = new Date();
        }
      }

      if (hostMessage !== undefined) {
        booking.hostMessage = hostMessage;
      }
    }

    await booking.save();

    return res.json({
      message: "Booking updated successfully",
      booking,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: ["Unable to update booking"] });
  }
};

exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ error: ["Booking not found"] });
    }

    const userId = req.session.user._id.toString();

    if (
      booking.guestId.toString() !== userId &&
      booking.hostId.toString() !== userId
    ) {
      return res.status(403).json({ error: ["Unauthorized"] });
    }

    await booking.deleteOne();

    return res.json({ message: "Booking removed successfully" });
  } catch (err) {
    return res.status(500).json({ error: ["Unable to delete booking"] });
  }
};
