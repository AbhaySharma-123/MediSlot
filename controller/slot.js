const Slot = require("../models/Slot");
const ExpressError = require("../utils/ExpressError.js"); 
module.exports.index = async (req, res)=>{
    res.render("home.ejs", {title: 'Home - DrSchedule'});
};
// Doctor Dashboard
module.exports.doctordashboard =  async(req, res)=>{
        const slots = await Slot.find({}) .populate("booking") .sort({ date: 1, startTime: 1 });
        res.render("doctor/dashboard.ejs", {
            slots,title: 'Doctor Dashboard - DocSchedule'
        });
    
};
// For Create Slot Form
module.exports.createSlotForm = async (req, res)=>{
    res.render("doctor/create-slot.ejs", { errMsg :null});
};
// For Create Slot 
module.exports.createNewSlot = async (req, res) => {
  try{
  const { hostName, date, startTime, endTime } = req.body;

  const slotDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (slotDate< today){
      req.flash("error", "❌ Date cannot be in the past.");
      return res.redirect("/doctor/slots/new");
    }
if (endTime <= startTime) {
      req.flash("error", " End time must be after start time.");
      return res.redirect("/doctor/slots/new");
    }


  const overlap = await Slot.findOne({
    hostName, date: slotDate,
    startTime: { $lt: endTime }, endTime: { $gt: startTime }
  });
 if (overlap) {
  req.flash("error", "Overlapping slots exists");
  return res.redirect("/doctor/slots/new")};
  
  await new Slot({ hostName, date, startTime, endTime }).save();
    req.flash("success", "Slot created successfully!");
  res.redirect("/doctor/dashboard");
}
 catch(err){
  console.log("Error creating slot:",err);
  req.flash("error", "An error occured while creating the slot.");
  res.redirect("/doctor/slots/new");
}
};

// Delete Slot
module.exports.deleteSlot =  async(req, res)=>{
    try{
        const { id } = req.params;
       const deletedSlot =  await Slot.findByIdAndDelete(id);
        // Direct delete - add your validations here
        if(!deletedSlot){
          req.flash("error", "Slot not found or already deleted.")
          return res.redirect("/doctor/dashboard");
        }
        console.log("✅ Slot deleted:", id);
        req.flash("success", "Slot deleted successfully!");
        res.redirect("/doctor/dashboard");   
    } catch(err){
      console.log("Error deleting slot:", err);
      req.flash("error", "An error occured while deleting slot.");
      res.redirect("/doctor/dashboard");
    }
};