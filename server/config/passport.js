const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

// Serialize user
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user
passport.deserializeUser((id, done) => {
  User.findById(id)
    .then(user => {
      done(null, user);
    });
});

// Google OAuth strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback'
}, (accessToken, refreshToken, profile, done) => {
  // Check if user already exists in our db
  User.findOne({ googleId: profile.id })
    .then(existingUser => {
      if (existingUser) {
        // User already exists
        done(null, existingUser);
      } else {
        // If not, create a new user in our db
        new User({
          googleId: profile.id,
          name: profile.displayName,
          email: profile.emails && profile.emails[0] ? profile.emails[0].value : `${profile.id}@google.com`,
          avatar: profile._json.picture
        })
          .save()
          .then(newUser => {
            done(null, newUser);
          })
          .catch(err => {
            console.error('Error creating user:', err);
            done(err, null);
          });
      }
    })
    .catch(err => {
      console.error('Error finding user:', err);
      done(err, null);
    });
}));

module.exports = passport;