const express = require("express");
const router = express.Router();
const Slot = require("../models/Slot.js");
const Booking = require("../models/booking.js")
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { isLoggedIn,isPatient,validateBooking } = require("../middleware.js");
const bookingController = require("../controller/booking.js");
 const {  cancelBooking } = require("../controller/booking");

const User = require("../models/user.js");
// PATIENT DASHBOARD
router.route("/dashboard").get(isLoggedIn,isPatient,wrapAsync(bookingController.patientDashboard))
// BOOK SLOT
router.route("/book/:id").post(isLoggedIn,isPatient,validateBooking,wrapAsync(bookingController.bookSlot))
router.route("/booking/:bookingId/cancel", cancelBooking);

module.exports = router;