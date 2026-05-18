const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    houseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Home",
      required: true,
      index: true,
    },

    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    guestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    bookingType: {
      type: String,
      enum: ["inquiry", "fixed"],
      required: true,
      default: "fixed",
    },

    checkIn: {
      type: Date,
      required() {
        return this.bookingType === "fixed";
      },
    },

    checkOut: {
      type: Date,
      required() {
        return this.bookingType === "fixed";
      },
    },

    months: {
      type: Number,
      min: 0,
      default: 0,
    },

    maleCount: {
      type: Number,
      min: 0,
      required: true,
    },

    femaleCount: {
      type: Number,
      min: 0,
      required: true,
    },

    children: {
      type: Number,
      min: 0,
      default: 0,
    },

    guestMobile: {
      type: String,
      required: true,
      trim: true,
    },

    totalGuests: {
      type: Number,
      default: 0,
    },

    totalPrice: {
      type: Number,
      min: 0,
      default: 0,
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed", "rejected"],
      default: "pending",
      index: true,
    },

    hostMessage: {
      type: String,
      trim: true,
      default: "",
    },

    guestMessage: {
      type: String,
      trim: true,
      default: "",
    },

    cancelledBy: {
      type: String,
      enum: ["guest", "host", null],
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.pre("save", function (next) {
  this.totalGuests =
    (this.maleCount || 0) +
    (this.femaleCount || 0) +
    (this.children || 0);

  next();
});

bookingSchema.index({ houseId: 1, checkIn: 1, checkOut: 1, status: 1 });

module.exports = mongoose.model("Booking", bookingSchema);