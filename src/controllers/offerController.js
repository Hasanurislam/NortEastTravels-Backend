const Offer = require("../models/Offer");

// Get all offers
exports.getOffers = async (req, res) => {
  try {
    const offers = await Offer.find().sort({ createdAt: -1 });
    res.json({ offers });
  } catch (err) {
    res.status(500).json({ message: "Server error getting offers" });
  }
};

// Create new offer (requires admin - example only)
exports.createOffer = async (req, res) => {
  try {
    if (req.body.price && !req.body.offerPrice) {
      req.body.offerPrice = req.body.price;
    }
    const offer = new Offer(req.body);
    const saved = await offer.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: "Failed to create offer", error: err.message });
  }
};

// Get offer by ID
exports.getOfferById = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ message: "Offer not found" });
    res.json(offer);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching offer" });
  }
};

// Update offer (requires admin)
exports.updateOffer = async (req, res) => {
  try {
    const offerId = req.params.id;
    const updateData = req.body;

    const updatedOffer = await Offer.findByIdAndUpdate(offerId, updateData, {
      new: true, // return updated doc
      runValidators: true, // run schema validations
      context: 'query', // sometimes needed for validators to work properly
    });

    if (!updatedOffer) {
      return res.status(404).json({ message: "Offer not found" });
    }

    res.status(200).json(updatedOffer);
  } catch (error) {
    console.error("Update offer error:", error);
    // Check for validation error
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: "Validation failed", errors: error.errors });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete offer (requires admin)
exports.deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndDelete(req.params.id);
    if (!offer) return res.status(404).json({ message: "Offer not found" });
    res.json({ message: "Offer deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error deleting offer" });
  }
};
