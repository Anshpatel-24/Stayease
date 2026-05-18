const express = require("express");
const router = express.Router();

const bookingController = require("../controllers/bookingController");
const { checkAuth, checkHost } = require("../middleware/checkAuth");

router.post("/", checkAuth, bookingController.createBooking);
router.get("/", checkAuth, bookingController.getGuestBookings);
router.get("/host", checkHost, bookingController.getHostBookings);
router.patch("/:id", checkAuth, bookingController.updateBooking);
router.delete("/:id", checkAuth, bookingController.deleteBooking);

module.exports = router;
