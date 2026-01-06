const ExpressError = require("./utils/ExpressError.js");
const wrapAsync = require("./utils/wrapAsync.js");
const Slot = require("./models/Slot.js");
const Booking = require("./models/booking.js");
const { slotSchema , bookingSchema} = require("./schema.js");
module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
       req.session.redirectUrl = req.originalUrl;
       req.flash("error", "You must be signed in first!");
       return res.redirect("/login");
    }
    console.log(req.user);
    next();
}
const isDoctor = (req,res,next) =>{
    if(!req.isAuthenticated() || req.user.role !== "doctor"){
        req.flash("error","Access Denied!");
        return res.redirect("/login"); // login page pe redirect
    }
    next();
}
const isPatient = (req,res,next)=>{
    if( !req.isAuthenticated() || req.user.role !== "patient"){
        req.flash("error","Access Denied!");
        return res.redirect("/login");
    }
    next();
}
// Export middlewares
module.exports.isDoctor = isDoctor;
module.exports.isPatient = isPatient;

module.exports.storeReturnTo = (req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
        delete req.session.redirectUrl; // clear after using
    }
    next();
}

module.exports.validateSlot = (req,res,next)=>{
    const { error } = slotSchema.validate(req.body);

    if(error){
        const errMsg = error.details.map( el => el.message).join(",");
      throw new ExpressError(errMsg,400);

    }else{
        next();
    }
};
module.exports.validateBooking = (req, res, next) => {
  const { error } = bookingSchema.validate(req.body);
  if (error) {
    const errMsg = error.details.map(el => el.message).join(", ");
   throw new ExpressError(errMsg,400);

  } else {
    next();
  }
};