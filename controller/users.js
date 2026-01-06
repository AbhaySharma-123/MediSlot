const User = require("../models/user.js");
 const ExpressError = require("../utils/ExpressError.js"); 
// signUp user
module.exports.signUpForm = async(req , res)=>{
    res.render("users/signup.ejs");
};
module.exports.signUpUser = async(req,res,next)=>{
     try{ 
        const {username,email,password,role} = req.body;
          const newUser = new User({ username,email,role});
          const registeredUser = await User.register(newUser,password);
          console.log(registeredUser);
            // Immediately log in user after signup
        req.login(registeredUser, (err) => {
            if (err) return next(err);
            req.flash("success", "Welcome to DrSchedule");
      
           // Role based redirect
            if (registeredUser.role === "doctor") {
                return res.redirect("/doctor/dashboard");
            } else {
                return res.redirect("/patient/dashboard");
            } });
          }
            catch(e){
            req.flash("error", e.message);
            res.redirect("/signup");
        }
}
// Login user
module.exports.loginUserForm = async(req,res)=>{
    res.render("users/login.ejs");
};
 
// module.exports.loginUser = async(req,res)=>{
//     req.flash("success", "Welcome back to DrSchedule");
//     const redirectUrl = res.locals.redirectUrl || req.user.role === "doctor" ? "/doctor/dashboard" : "/patient/dashboard";
//     res.redirect(redirectUrl);
// };
// Logout user
module.exports.logoutUser = async(req,res)=>{
  req.logout((err)=>{
    if(err) return next(err);
  req.flash("success", "Logged you out!");
  res.redirect("/");
  });
}; 