
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");
const userSchema = new Schema({
 email: String,
    role: { type: String, enum: ["patient", "doctor"], required: true } ,
 
});
userSchema.plugin(passportLocalMongoose);
module.exports = mongoose.model("User", userSchema);