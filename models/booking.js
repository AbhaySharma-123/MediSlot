const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new Schema({
  patientName: {
    type: String,
    required: true,
    trim: true,
    minlength: [3, "Name must be at least 3 characters long"],
  },
  patientEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email format"],
  },
  patientPhone: {
    type: String,
    required: true,
    match: [/^[0-9]{10}$/, "Phone number must be 10 digits"],
  },
  meetingLink: {
    type: String,
    required: true,
  },
  // Slot Reference
  slot: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Slot",
  },
  bookedAt: {
    type: Date,
    default: Date.now,
  },
  googleEventId: {
    type: String,
  }
});

const Booking = mongoose.model("Booking", bookingSchema);
module.exports = Booking;
