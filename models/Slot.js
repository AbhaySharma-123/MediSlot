const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Booking = require("./booking.js");

const slotSchema = new Schema({
  hostName: {
    type: String,
    required: true,
    trim: true,
    ref:"User"
  },
  date: {
    type: Date,
    required: true,
  },
  startTime: {
    type: String,
    required: true,
  },
  endTime: {
    type: String,
    required: true,
  },
  isBooked: {
    type: Boolean,
    default: false,
  },
  // Relation with Booking model
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking",
  },
});

// 🔁 When a slot is deleted, its related booking is also deleted
slotSchema.post("findOneAndDelete", async (slot) => {
  if (slot && slot.booking) {
    await Booking.findByIdAndDelete(slot.booking);
  }
});

const Slot = mongoose.model("Slot", slotSchema);
module.exports = Slot;
