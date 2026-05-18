const Home = require("../models/home");
const User = require("../models/user");

// exports.getIndex = async (req, res, next) => {
//   try {
//     const regesteredHomes = await Home.find();
//     res.status(200).json({
//       regesteredHomes,
//       isLoggedIn: req.isLoggedIn,
//       user: req.session.user,
//     });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };

exports.getHomes = async (req, res, next) => {
  try {
    const { district, sort } = req.query;
    const queryObject = {};

    if (district) {
      queryObject.district = { $regex: district, $options: "i" };
    }

    let apiData = Home.find(queryObject);

    if (sort) {
      let sortOptions = JSON.parse(sort);

      // console.log("Sort : ", sort)
      // console.log("Sort Fix : ",sortOptions)

      apiData = apiData.sort(sortOptions);
    }

    // console.log(queryObject)

    const regesteredHomes = await apiData;

    const districtLocation = await Home.find({}, { district: 1, _id: 0 });
    // console.log(districtLocation);

    res.status(200).json({
      regesteredHomes,
      districtLocation,
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getBookings = (req, res, next) => {
  try {
    res.status(200).json({
      pageTitle: "My Bookings",
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getFavouriteList = async (req, res, next) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const userId = req.session.user._id;
    const user = await User.findById(userId).populate("favourites");

    res.status(200).json({
      favouriteHomes: user.favourites,
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getHomeDetails = async (req, res, next) => {
  try {
    const homeId = req.params.homeId;
    const home = await Home.findById(homeId);

    if (!home) {
      return res.status(404).json({ error: "Home NOT Found" });
    }

    const host = await User.findOne(
      { hostHomes: homeId },
      "firstName lastName mobile hostHomes",
    );

    const otherHomes = host
      ? await Home.find({ _id: { $in: host.hostHomes, $ne: homeId } })
      : [];

    res.status(200).json({
      home,
      host,
      otherHomes,
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addToFavourite = async (req, res, next) => {
  try {
    if (!req.session.isLoggedIn) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const { homeId } = req.body;
    const userId = req.session.user._id;
    const user = await User.findById(userId);

    if (!user.favourites.includes(homeId)) {
      user.favourites.push(homeId);
      await user.save();
    }

    res.status(200).json({
      message: "Added to Favourites",
      favourites: user.favourites,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.removeFromFavourite = async (req, res, next) => {
  try {
    const homeId = req.params.homeId;
    const userId = req.session.user._id;
    const user = await User.findById(userId);

    if (user.favourites.includes(homeId)) {
      user.favourites = user.favourites.filter((fav) => fav != homeId);
      await user.save();
    }

    res.status(200).json({
      message: "Removed from Favourites",
      favourites: user.favourites,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
