const mongoose = require("mongoose");

const googleTokenSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // doctor
    required: true,
    unique: true
  },
  tokens: {
    type: Object,
    required: true
  }
});

module.exports = mongoose.model("GoogleToken", googleTokenSchema);
