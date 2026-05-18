const { check, validationResult } = require("express-validator");
const Home = require("../models/home");
const User = require("../models/user");
const fs = require("fs");
const path = require("path");

// for removing photo from uploads
const removePath = (photoPath) => {
  if (photoPath) {
    fs.unlink(path.join(__dirname, "../", photoPath), (err) => {
      if (err) console.log("Error While Deleting File :", err);
    });
  }
};

exports.addHome = [
  check("rating")
    .isFloat({ min: 1, max: 5 })
    .withMessage("Please Enter Rating Between 1 to 5."),

  async (req, res, next) => {
    try {
      const {
        houseName,
        price,
        location,
        district,
        state,
        location_Link,
        rating,
        description,
      } = req.body;
      const errors = validationResult(req);

      const files = req.files || [];
      if (files.length === 0) {
        return res
          .status(400)
          .json({ error: ["At least one image is Required."] });
      }

      // store all uploaded paths
      const photos = files.map((f) => f.path);

      if (!errors.isEmpty()) {
        photos.forEach(removePath);

        return res.status(422).json({
          error: errors.array().map((err) => err.msg),
        });
      }

      const home = new Home({
        houseName,
        price,
        location,
        district,
        state,
        location_Link,
        rating,
        photos,
        description,
      });

      const savedHome = await home.save();

      const userId = req.session.user._id;
      const user = await User.findById(userId);

      if (!user.hostHomes.includes(savedHome._id)) {
        user.hostHomes.push(savedHome._id);
        await user.save();
      }

      res.status(201).json({
        message: "Home Added Successfully.",
        home: savedHome,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
];

exports.editHome = [
  check("rating")
    .isFloat({ min: 1, max: 5 })
    .withMessage("Please Enter Rating Between 1 to 5."),

  async (req, res, next) => {
    try {
      const {
        id,
        houseName,
        price,
        location,
        district,
        state,
        location_Link,
        rating,
        description,
        photoOrder,
      } = req.body;
      // console.log(req.files);

      const errors = validationResult(req);

      const files = req.files || [];

      // store all uploaded paths
      const photos = files.map((f) => f.path);

      if (!errors.isEmpty()) {
        photos.forEach(removePath);

        return res.status(422).json({
          error: errors.array().map((err) => err.msg),
        });
      }

      const home = await Home.findById(id);
      if (!home) {
        return res.status(404).json({ error: "Home not found" });
      }

      home.houseName = houseName;
      home.price = price;
      home.location = location;
      home.district = district;
      home.state = state;
      home.location_Link = location_Link;
      home.rating = rating;
      home.description = description;

      // parse list of paths host wants to keep + order
      let kept = [];
      let orderedItems = [];
      try {
        orderedItems = JSON.parse(photoOrder);
      } catch (e) {
        console.log("invalid photoOrder JSON", e);
      }

      kept = orderedItems
        .filter((item) => item.type === "existing")
        .map((item) => item.path);

      const current = home.photos || [];
      // determine which existing files are being removed
      const toDelete = current.filter((p) => !kept.includes(p));
      toDelete.forEach(removePath);

      // build the updated list, respecting the ordering from the UI
      const newPaths = files.map((f) => f.path);
      let updatedList = [];

      let newIndex = 0;
      orderedItems.forEach((item) => {
        if (item.type === "existing" && item.path) {
          updatedList.push(item.path);
        } else if (item.type === "new") {
          if (newIndex < newPaths.length) {
            updatedList.push(newPaths[newIndex]);
            newIndex += 1;
          }
        }
      });

      // // if there are any remaining new files (safety fallback), append them
      // while (newIndex < newPaths.length) {
      //   updatedList.push(newPaths[newIndex]);
      //   newIndex += 1;
      // }

      // set fields accordingly
      home.photos = updatedList;

      const updatedHome = await home.save();

      res.status(200).json({
        message: "Home Updated Successfully.",
        home: updatedHome,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
];

exports.getHostHomes = async (req, res, next) => {
  try {
    const userId = req.session.user._id;
    const user = await User.findById(userId).populate("hostHomes");

    res.status(200).json({
      regesteredHomes: user.hostHomes,
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteHome = async (req, res, next) => {
  try {
    const homeId = req.params.homeId;

    const home = await Home.findByIdAndDelete(homeId);

    if (!home) {
      return res.status(404).json({ error: "Home not found" });
    }

    const userId = req.session.user._id;
    const user = await User.findById(userId);

    if (user.hostHomes.includes(homeId)) {
      user.hostHomes = user.hostHomes.filter((fav) => fav != homeId);
      await user.save();

      home.photos.forEach(removePath);
    }

    res.status(200).json({
      message: "Home Deleted Successfully.",
      hostHomes: user.hostHomes,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getEditHome = async (req, res, next) => {
  try {
    const homeId = req.params.homeId;
    const home = await Home.findById(homeId);

    if (!home) {
      return res.status(404).json({ error: "Home is NOT Found for Editing." });
    }

    res.status(200).json({
      home,
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
