const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");

// This is where the "google" strategy is defined and registered with Passport.
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
       callbackURL: "https://norteasttravels-backend.onrender.com/api/auth/google/callback",// This must match the redirect URI in your Google Cloud Console
    },
    async (accessToken, refreshToken, profile, done) => {
      // This function is called after a user successfully authenticates with Google.
      const newUser = {
        googleId: profile.id,
        name: profile.displayName,
        email: profile.emails[0].value,
      };

      try {
        // Check if a user with this Google ID already exists.
        let user = await User.findOne({ googleId: profile.id });

        if (user) {
          // If they exist, log them in.
          return done(null, user);
        }

        // If not, check if a user with the same email exists (manual signup).
        user = await User.findOne({ email: newUser.email });
        if (user) {
          // If so, link their Google ID to the existing account.
          user.googleId = profile.id;
          await user.save();
          return done(null, user);
        }

        // Otherwise, create a new user in the database.
        user = await User.create(newUser);
        return done(null, user);

      } catch (err) {
        console.error("Error in Google OAuth strategy:", err);
        return done(err, null);
      }
    }
  )
);