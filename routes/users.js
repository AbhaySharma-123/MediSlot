const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const passport = require("passport");
const wrapAsync = require("../utils/wrapAsync.js");
const userController = require("../controller/users.js");
const { storeReturnTo} = require("../middleware.js");
// SignUp user
router.route("/signup")
.get(wrapAsync(userController.signUpForm))
.post(wrapAsync(userController.signUpUser))

// Login user
router.route("/login")
.get(userController.loginUserForm)
.post( storeReturnTo,
  passport.authenticate("local", {
    failureFlash: true,
    failureRedirect: "/login",
  }),(req,res)=>{
    req.flash("success","Welcome back to DrSchedule!");
    // Role based redirection
    if(req.user.role==="doctor"){
      return res.redirect("/doctor/dashboard");
    }else{
      return res.redirect("/patient/dashboard");
    }
  });

//   Logout user
router.get("/logout", userController.logoutUser);
  module.exports = router;