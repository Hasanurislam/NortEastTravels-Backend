const mongoose = require("mongoose");

const carSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },              // e.g., "BMW X5"
    tagline: { type: String, required: true },           // e.g., "Premium luxury SUV..."
    carType: {                                           // Enum types matching frontend expectations
      type: String,
      required: true,
      enum: ["Luxury", "Economy", "Electric", "SUV"],
    },
    engineType: {
      type: String,
      required: true,
      enum: ["Petrol", "Diesel", "Electric"],
    },
    transmission: {
      type: String,
      required: true,
      enum: ["Automatic", "Manual"],
    },
    seatCapacity: { type: Number, required: true },
    price: { type: Number, required: true },             // Price per day
    rating: { type: Number, default: 4.5 },
    features: [{ type: String }],
    availability: { type: Boolean, default: true },
    images: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Car", carSchema);
