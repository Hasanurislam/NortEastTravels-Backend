const express = require("express");
const { body } = require("express-validator");
const passport = require("passport"); // Required for Google routes
const jwt = require("jsonwebtoken");     // Required for generating token on callback

const {
  register,
  login,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");
const validate = require("../middlewares/validateMiddleware");

const router = express.Router();

// --- Local Authentication Routes ---

router.post(
  "/register",
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("A valid email is required"),
    body("phone")
      .isLength({ min: 10, max: 15 })
      .withMessage("A valid phone number is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),
  ],
  validate,
  register
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("A valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  login
);

router.post(
  "/forgot-password",
  [body("email").isEmail().withMessage("A valid email is required")],
  validate,
  forgotPassword
);

router.post(
  "/reset-password",
  [
    body("email").isEmail().withMessage("A valid email is required"),
    body("otp").isLength({ min: 6, max: 6 }).withMessage("OTP must be 6 digits"),
    body("newPassword")
      .isLength({ min: 6 })
      .withMessage("New password must be at least 6 characters long"),
  ],
  validate,
  resetPassword
);


// --- Google OAuth2.0 Authentication Routes ---

// @desc    Initiate authentication with Google
// @route   GET /api/auth/google
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

// @desc    Google authentication callback URL
// @route   GET /api/auth/google/callback
router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/login", session: false }),
  (req, res) => {
    // On successful authentication, Passport attaches the user object to req.user.
    // We can now generate a JWT for this user.
    const token = jwt.sign({ id: req.user._id, role: req.user.role }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Redirect the user back to the frontend application, passing the token in the URL.
    res.redirect(`https://nort-east-travels-frontend.vercel.app/auth/callback?token=${token}`);
  }
);


module.exports = router;