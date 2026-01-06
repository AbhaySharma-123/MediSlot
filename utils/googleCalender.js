const { google } = require("googleapis");
const GoogleToken = require("../models/GoogleToken");

const calendar = google.calendar("v3");

async function createCalendarEvent(userId, eventData) {
  // 1. Get saved tokens of doctor
  const tokenDoc = await GoogleToken.findOne({ user: userId });

  if (!tokenDoc) {
    throw new Error("Google Calendar not connected");
  }

  // 2. Create OAuth client
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  // 3. Set credentials
oauth2Client.setCredentials({
  access_token: tokenDoc.tokens.access_token,
  refresh_token: tokenDoc.tokens.refresh_token,
});


  // 4. Create calendar event
  const response = await calendar.events.insert({
    auth: oauth2Client,
    calendarId: "primary",
    resource: eventData,
  });

  return response.data;
}
async function deleteCalendarEvent(userId, eventId) {
  const tokenDoc = await GoogleToken.findOne({ user: userId });

  if (!tokenDoc) {
    throw new Error("Google Calendar not connected");
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials({
    access_token: tokenDoc.tokens.access_token,
    refresh_token: tokenDoc.tokens.refresh_token,
  });

  await calendar.events.delete({
    auth: oauth2Client,
    calendarId: "primary",
    eventId: eventId,
  });
}


module.exports = { createCalendarEvent,deleteCalendarEvent };
