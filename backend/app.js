// Core Module
require("dotenv").config();

// External Module
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const multer = require("multer");
const path = require("path");

// Local Modules
const authRouter = require("./routes/authRouter");
const storeRouter = require("./routes/storeRouter");
const hostRouter = require("./routes/hostRouter");
const bookingRouter = require("./routes/bookingRouter");
const sessionConfig = require("./config/session");
const connectToMongoDB = require("./config/db");
const multerOption = require("./config/multer");

const app = express();

// CORS Configuration
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// app.use(multer(multerOption).single("photo"));

// accept any files for routes that need upload; controllers will handle validation
app.use(multer(multerOption).any());

// Static Files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(session(sessionConfig));

// Auth Middleware
app.use((req, res, next) => {
  req.isLoggedIn = req.session.isLoggedIn;
  next();
});

// Routes
app.use("/api/auth", authRouter);
app.use("/api/store", storeRouter);
app.use("/api/host", hostRouter);
app.use("/api/bookings", bookingRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Database Connection
connectToMongoDB().then(() => {
  const PORT = process.env.PORT || 8000;

  app.listen(PORT, () => {
    console.log(`Server is Running on http://localhost:${PORT}`);
  });
});

// module.exports = app;
