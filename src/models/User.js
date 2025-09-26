const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    googleId: { type: String }, // <-- ADDED: To store the user's unique Google ID
    phone: { type: String },     // <-- MODIFIED: No longer required
    password: { type: String },  // <-- MODIFIED: No longer required
    role: { type: String, enum: ["user", "admin"], default: "user" },
    otp: { type: String },
    otpExpiry: { type: Date },
  },
  { timestamps: true }
);

// MODIFIED: Hash password only if it's being set or changed
userSchema.pre("save", async function (next) {
  // Only run this function if password was actually modified and exists
  if (!this.isModified("password") || !this.password) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// MODIFIED: Method to compare entered password with the hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  // If the user signed up with Google, they might not have a password.
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
