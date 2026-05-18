const express = require("express");
const authRouter = express.Router();
const authController = require("../controllers/authController");

authRouter.post("/login", authController.login);
authRouter.post("/logout", authController.logout);
authRouter.post("/signup", authController.signup);
authRouter.get("/current-user", authController.getCurrentUser);

module.exports = authRouter;