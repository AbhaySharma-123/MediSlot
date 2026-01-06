const Joi = require("joi");

// Doctor slot validation
module.exports.slotSchema = Joi.object({
  hostName: Joi.string().min(3).required(),
  date: Joi.date().greater("now").required(),
  startTime: Joi.string().required(),
  endTime: Joi.string().required(),
});

// Patient booking validation
module.exports.bookingSchema = Joi.object({
  patientName: Joi.string().min(3).required(),
  patientEmail: Joi.string().email().required(),
  patientPhone: Joi.string().pattern(/^[0-9]{10}$/).required(),
});
