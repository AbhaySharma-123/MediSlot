if (process.env.NODE_ENV !== "production") {
    require('dotenv').config();
}

const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const MongoStore = require("connect-mongo");
const ejsMate = require("ejs-mate");
const methodoverride = require("method-override");
const ExpressError = require("./utils/ExpressError.js");
const slotRouter = require("./routes/slotRoute.js");;                                      
const bookRouter = require("./routes/bookingRoute.js");
const userRouter = require("./routes/users.js");
const flash = require("connect-flash");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const passportLocalMongoose = require("passport-local-mongoose")
const User = require("./models/user.js");
const authRoutes = require("./routes/auth");
const staticRoutes = require("./routes/static");

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(methodoverride("_method"));
app.use(flash())
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());
const MONGO_URL = "mongodb://127.0.0.1:27017/calendlyClone";
main().then(()=>{
    console.log("✅ Connected to DB");
}).catch((err)=>{
    console.log("❌ Database connection error:", err);
})

async function main(){
    await mongoose.connect(MONGO_URL);
}
const dbUrl = process.env.ATLASDB_URL;

// ✅ MongoStore Setup
const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600,
});

store.on("error", (err) => {
    console.log("ERROR IN MONGO SESSION STORE", err);
});

// Session setup

const sessionOptions = {
    // the secret key is tempraray right is process.env.SECRET
    secret: "mysupersecretkey",
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
         maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    }
}
console.log(process.env.GOOGLE_CLIENT_ID);

app.use(session(sessionOptions));
app.use(flash())
// ✅ Passport Setup
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Cookie example 
app.get("/cookie", (req,res)=>{
    let {name = "anonymus"} = req.cookies;
    res.cookie("greet","hello");
    res.send(`hi ${name}`);
})
// ✅ Flash + Current User Middleware
app.use((req,res,next)=>{
    res.locals.successMsg = req.flash("success");
     res.locals.errorMsg = req.flash("error");
     res.locals.currUser = req.user;
    next();
})
// ROUTING
app.use("/", userRouter);
app.use("/", slotRouter);
app.use("/doctor", slotRouter);
app.use("/patient", bookRouter);
app.use("/auth", authRoutes);
app.use("/", staticRoutes);

// WHEN YOU TRY TO ACCESS A ROUTE(URL) THAT DOESN'T EXIST
app.use((req,res,next)=>{
    res.status(404).render("404.ejs", {title: '404 Not Found'});
});
// WHEN AN OCCURS IN THE APP YOU PUT WRONG EMAIL OR SOMETHING ELSE 
// app.use((err,req,res,next)=>{
//     const {statusCode = 500} = err;
//     if(!err.message)err.message = "Something went wrong!";
//     res.status(statusCode).render("error.ejs", { title: "Error-DrSchedule",
//         message: err.message
//     });

// })
app.use((err, req, res, next) => { console.error(err); // <-- log full error in terminal 
const { statusCode = 500 } = err;
 if (!err.message) err.message = "Oh No, Something Went Wrong!";
 res.status(statusCode).render("error.ejs", { message: err.message }); });


app.listen(8080, ()=>{
    console.log("🚀 Server running on http://localhost:8080");
});