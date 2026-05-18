const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First Name is Required."],
    },
    lastName: String,
    email: {
      type: String,
      required: [true, "Email is Required."],
      unique: [true, "This email is already linked to an account. Try logging in or use a different email address."],
    },
    password: {
      type: String,
      required: [true, "Password is Required."],
    },
    userType: {
      type: String,
      enum: ["guest", "host"],
      default: "guest",
    },
    mobile: {type: String},
    favourites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Home",
      },
    ],
    hostHomes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Home",
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
