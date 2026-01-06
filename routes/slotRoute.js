const express = require("express");
const router = express.Router();
const Slot = require("../models/Slot.js");
const Booking = require("../models/booking.js")
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { isLoggedIn,isDoctor,validateSlot } = require("../middleware.js");
const slotController = require("../controller/slot.js");
const User = require("../models/user.js");
// HOME ROUTE
router.route("/").get(wrapAsync(slotController.index))
// Doctor Dashboard
router.route("/doctor/dashboard").get(isLoggedIn,isDoctor,wrapAsync(slotController.doctordashboard))

// Show create slot form
router.route("/doctor/slots/new").get(isLoggedIn,isDoctor,wrapAsync(slotController.createSlotForm))
// Create New Slot
router.route("/doctor/slots").post(isLoggedIn,isDoctor,validateSlot,wrapAsync(slotController.createNewSlot))
// Delete Slot
router.route("/doctor/slots/:id/delete").post(isLoggedIn,isDoctor,wrapAsync(slotController.deleteSlot))
module.exports = router;