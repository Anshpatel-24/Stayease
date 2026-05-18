const mongoose = require("mongoose");
const User = require("./user");

const homeSchema = mongoose.Schema(
  {
    houseName: { type: String, required: true },
    price: { type: Number, required: true },
    location: { type: String, required: true },
    district: {type: String, required: true},
    state: {type: String},
    location_Link: {type: String},
    rating: { type: Number, required: true },
    photos: [String],
    // otherPhotos: [String],
    description: String,
  },
  { timestamps: true },
);

homeSchema.pre("findOneAndDelete", function (next) {
  const homeId = this.getQuery()._id;

  console.log("Came to Pre Home schema");
  User.find().then((allUser) => {
    allUser.forEach(async (user) => {
      if (user.userType === "guest" && user.favourites.includes(homeId)) {
        user.favourites = user.favourites.filter((fav) => fav != homeId);
        await user.save();
      }
    });
  });

  next();
});

module.exports = mongoose.model("Home", homeSchema);
