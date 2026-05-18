const { check, validationResult } = require("express-validator");
const User = require("../models/user");
const bcrypt = require("bcryptjs");

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(422).json({
        errors: ["User Does NOT Exist."],
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(422).json({
        errors: ["Invalid Password."],
      });
    }

    req.session.isLoggedIn = true;
    req.session.user = user;
    await req.session.save();

    res.status(200).json({
      message: "Login Successful",
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: user.userType,
      },
    });
  } catch (err) {
    res.status(500).json({
      errors: [
        "You may be Offline, Please check your Internet Connection!",
        "OR Internal Server Error.",
        err.message,
      ],
    });
  }
};

exports.logout = (req, res, next) => {
  req.session.destroy(() => {
    res.status(200).json({ message: "Logout successful" });
  });
};

exports.signup = [
  check("firstName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("First Name should be atleast 2 characters long.")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("First Name should contain only Alphabets."),

  check("lastName")
    .matches(/^[a-zA-Z\s]*$/)
    .withMessage("Last Name should contain only Alphabets."),

  check("email")
    .isEmail()
    .withMessage("Please Enter a Valid Email")
    .normalizeEmail(),

  check("password")
    .isLength({ min: 8 })
    .withMessage("Password should be atleast 8 characters long.")
    .matches(/[A-Z]/)
    .withMessage("Password should contain atleast one Uppercase letter.")
    .matches(/[a-z]/)
    .withMessage("Password should contain atleast one Lowercase letter.")
    .matches(/[0-9]/)
    .withMessage("Password should contain atleast one Number.")
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage("Password should contain atleast one Special charater.")
    .trim(),

  check("confirmPassword")
    .trim()
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Password do NOT Match.");
      }
      return true;
    }),

  check("userType")
    .notEmpty()
    .withMessage("User Type is Required.")
    .isIn(["guest", "host"])
    .withMessage("Invalid User Type."),

  check("mobile")
    .if(check("userType").equals("host"))
    .isMobilePhone()
    .withMessage("Please provide a valid Mobile number.")
    .isLength({ min: 10, max: 10 })
    .withMessage("Mobile number must be 10 digits long."),

  (req, res, next) => {
    const { firstName, lastName, email, password, userType, mobile } = req.body;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(422).json({
        errors: errors.array().map((err) => err.msg),
      });
    }

    bcrypt
      .hash(password, 12)
      .then((hashedPassword) => {
        const user = new User({
          firstName,
          lastName,
          email,
          password: hashedPassword,
          userType,
          mobile,
        });

        user
          .save()
          .then(() => {
            res.status(201).json({
              message: "User Registered Successfully.",
              user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                userType: user.userType,
              },
            });
          })
          .catch((err) => {
            return res.status(422).json({
              errors: [err.message],
            });
          });
      })
      .catch((err) => {
        return res.status(500).json({
          errors: ["Error while hashing password"],
        });
      });
  },
];

exports.getCurrentUser = async (req, res) => {
  if (!req.session.user) {
    return res.json({
      isLoggedIn: false,
      user: null,
    });
  }

  const userId = req.session.user._id;
  const userFavourites = await User.findById(userId, { favourites: 1, _id: 0 });
  // console.log(userFavourites);

  res.status(200).json({
    isLoggedIn: true,
    user: {
      _id: req.session.user._id,
      firstName: req.session.user.firstName,
      lastName: req.session.user.lastName,
      email: req.session.user.email,
      userType: req.session.user.userType,
      favourites: userFavourites.favourites,
    },
  });
};
