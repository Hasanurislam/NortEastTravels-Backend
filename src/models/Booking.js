const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tour: { type: mongoose.Schema.Types.ObjectId, ref: "Tour" },
    car: { type: mongoose.Schema.Types.ObjectId, ref: "Car" },
    offer: { type: mongoose.Schema.Types.ObjectId, ref: "Offer" },
    travelers: { type: Number, required: true },
    date: { type: Date, required: true },
    pickupLocation: { type: String, required: true },
    phone: { type: String, required: true },
    specialRequests: { type: String },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Cancelled"],
      default: "Pending",
    },
    totalPrice: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);


// server/models/Booking.js
// import mongoose from "mongoose";

// const bookingSchema = new mongoose.Schema(
//   {
//     user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//     tour: { type: mongoose.Schema.Types.ObjectId, ref: "Tour", required: true },
//     travelers: { type: Number, default: 1 },
//     date: { type: Date, required: true },
//     pickupLocation: { type: String, required: true },
//     phone: { type: String, required: true },
//     email: { type: String, required: true },
//     name: { type: String, required: true },
//     specialRequests: { type: String },
//     status: {
//       type: String,
//       enum: ["Pending", "Confirmed", "Cancelled"],
//       default: "Pending",
//     },
//   },
//   { timestamps: true }
// );

// export default mongoose.model("Booking", bookingSchema);
