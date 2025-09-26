// models/Offer.js
const mongoose = require("mongoose");

const OfferSchema = new mongoose.Schema({
  badge: String,
  title: String,
  subtitle: String,
 originalPrice: { type: Number, required: true },
  offerPrice: { type: Number, required: true }, 
  discount: Number,
  description: String,
  features: [String],
  image: String,
  gradient: String,
  type: String,
  validTill: String,
  popular: Boolean,
});

module.exports = mongoose.model("Offer", OfferSchema);
