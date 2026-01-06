const Slot = require("../models/Slot.js");
const Booking = require("../models/booking.js");
const ExpressError = require("../utils/ExpressError.js");
const { createCalendarEvent, deleteCalendarEvent } = require("../utils/googleCalender");

// patient Dashboard
module.exports.patientDashboard = async (req, res) => {
  try {
    const slots = await Slot.find({ isBooked: false }).sort({ date: 1, startTime: 1 });
    res.render("patient/dashboard.ejs", { slots, title: "Patient Dashboard - MediSlot" });
  } catch (err) {
    console.error("Error loading patient dashboard:", err);
    req.flash("error", "❌ Unable to load dashboard right now.");
    res.redirect("/");
  }
};

// For book a slot
module.exports.bookSlot = async (req, res) => {
  try {
    const { id } = req.params;
    const { patientName, patientEmail, patientPhone } = req.body;

    const slot = await Slot.findById(id);
    if (!slot) {
      req.flash("error", "Slot not found!");
      return res.redirect("/patient/dashboard");
    }

    if (slot.isBooked) {
      req.flash("error", "Slot is already booked!");
      return res.redirect("/patient/dashboard");
    }

    if (slot.date < new Date()) {
      req.flash("error", "⚠️ Cannot book past slots!");
      return res.redirect("/patient/dashboard");
    }

    const meetingLink = `https://meet.docschedule.com/${Math.random().toString(36).substring(2, 10)}`;

    const booking = new Booking({ patientName, patientEmail, patientPhone, meetingLink, slot: slot._id });
    await booking.save();

    slot.isBooked = true;
    slot.booking = booking._id;
    await slot.save();

    // Google Calendar event creation (optional)
    try {
      const dateOnly = slot.date.toISOString().split("T")[0];
      const startDateTime = `${dateOnly}T${slot.startTime}:00`;
      const endDateTime = `${dateOnly}T${slot.endTime}:00`;

      const eventData = {
        summary: "Doctor Appointment",
        description: `Patient: ${patientName}\nEmail: ${patientEmail}\nPhone: ${patientPhone}\nMeeting Link: ${meetingLink}`,
        start: { dateTime: startDateTime, timeZone: "Asia/Kolkata" },
        end: { dateTime: endDateTime, timeZone: "Asia/Kolkata" },
      };

      const calendarEvent = await createCalendarEvent(slot.host, eventData);
      booking.googleEventId = calendarEvent.id;
      await booking.save();
    } catch (err) {
      console.warn("Google Calendar not connected. Booking saved without calendar event.");
    }

    req.flash("success", "Slot booked successfully!");
    res.render("patient/success.ejs", { slot, booking, title: "Booking Confirmed - DocSchedule" });
  } catch (err) {
    console.error("Error booking slot:", err);
    req.flash("error", "Something went wrong while booking slot.");
    res.redirect("/patient/dashboard");
  }
};

// Cancel booking (STEP-6)
module.exports.cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId).populate("slot");
    if (!booking) {
      req.flash("error", "Booking not found!");
      return res.redirect("/patient/dashboard");
    }

    const slot = booking.slot;

    if (booking.googleEventId) {
      try {
        await deleteCalendarEvent(slot.host, booking.googleEventId);
      } catch (err) {
        console.warn("Could not delete Google Calendar event:", err.message);
      }
    }

    slot.isBooked = false;
    slot.booking = null;
    await slot.save();

    await Booking.findByIdAndDelete(bookingId);

    req.flash("success", "Booking cancelled & calendar updated ✅");
    res.redirect("/patient/dashboard");
  } catch (err) {
    console.error("Cancel booking error:", err);
    req.flash("error", "Unable to cancel booking");
    res.redirect("/patient/dashboard");
  }
};
