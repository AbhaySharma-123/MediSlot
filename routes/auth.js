const express = require("express");
const { google } = require("googleapis");
const GoogleToken = require("../models/GoogleToken");
const User = require("../models/user"); // doctor model
const router = express.Router();

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// STEP 1: Redirect user to Google Login
router.get("/google", (req, res) => {
  // for generate auth url 
  const url = oauth2Client.generateAuthUrl({  
    // for when user is offline user access and perform some actions without login again 
    access_type: "offline",
    // scope for calender access permissions
    scope: ["https://www.googleapis.com/auth/calendar"],
  });

  res.redirect(url);
});

// STEP 2: Google sends back the tokens
router.get("/google/callback", async (req, res) => {
  try {
    // for send code to get tokens
    const code = req.query.code;
  //  for get tokens
    const { tokens } = await oauth2Client.getToken(code);

    // Example: logged-in doctor
    const userId = req.user._id; // doctor id from session/login

    // Save or update tokens
    await GoogleToken.findOneAndUpdate(
      { user: userId },
      {
        user: userId,
        ...tokens
      },
      { upsert: true, new: true }
    );

    res.send("Google Calendar Connected & Saved Successfully!");
  } catch (err) {
    console.error(err);
    res.status(500).send("Google Auth Failed");
  }
});
module.exports = router;
