const Tour = require("../models/Tour");
const mongoose = require("mongoose");

/**
 * @desc    Get all tours with search, filter, sort & pagination
 * @route   GET /api/tours
 * @access  Public
 */
exports.getTours = async (req, res) => {
  try {
    const {
      search,
      type,
      minPrice,
      maxPrice,
      sortBy,
      page = 1,
      limit = 6,
    } = req.query;

    let query = {};

    // Build the query object based on the filters from the request
    if (search) {
      // Case-insensitive search on the tour title and description
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (type) query.type = type;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const skip = (page - 1) * Number(limit);

    // Start building the Mongoose query
    let toursQuery = Tour.find(query);

    // Apply sorting based on the sortBy parameter
    if (sortBy === "priceLow") {
      toursQuery = toursQuery.sort({ price: 1 }); // Ascending price
    } else if (sortBy === "priceHigh") {
      toursQuery = toursQuery.sort({ price: -1 }); // Descending price
    } else {
      // Default sort by the newest tours first
      toursQuery = toursQuery.sort({ createdAt: -1 });
    }

    // Get the total count of documents that match the query for pagination
    const total = await Tour.countDocuments(query);
    // Execute the final query with skip and limit for pagination
    const results = await toursQuery.skip(skip).limit(Number(limit));

    // Send the response with the results and pagination info
    res.json({
      results,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    console.error("Error fetching tours:", err);
    res.status(500).json({ message: "Server error while fetching tours." });
  }
};

/**
 * @desc    Get featured tours for the homepage
 * @route   GET /api/tours/featured
 * @access  Public
 */
exports.getFeaturedTours = async (req, res) => {
    try {
        // Find tours where the 'isFeatured' flag is true, and limit the result to 4
        const tours = await Tour.find({ isFeatured: true }).limit(4);
        res.json(tours);
    } catch (err) {
        console.error("Error fetching featured tours:", err);
        res.status(500).json({ message: "Server error while fetching featured tours." });
    }
};

/**
 * @desc    Get a single tour by its ID
 * @route   GET /api/tours/:id
 * @access  Public
 */
exports.getTourById = async (req, res) => {
  try {
    // Validate that the ID is a valid MongoDB ObjectId to prevent errors
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Tour not found." });
    }

    const tour = await Tour.findById(req.params.id);

    if (!tour) {
      return res.status(404).json({ message: "Tour not found." });
    }

    res.json(tour);
  } catch (err) {
    console.error(`Error fetching tour with ID: ${req.params.id}`, err);
    res.status(500).json({ message: "Server error while fetching tour details." });
  }
};

// --- ADMIN-ONLY CONTROLLERS ---

/**
 * @desc    Create a new tour
 * @route   POST /api/tours
 * @access  Private/Admin
 */
exports.createTour = async (req, res) => {
  try {
    console.log("Received req.body:", req.body);
    console.log("Received req.files:", req.files);

    // Check if images were uploaded
    const imageUrls = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

    const tourData = {
      ...req.body,
      images: imageUrls,
    };

    const newTour = await Tour.create(tourData);
    res.status(201).json(newTour);
  } catch (error) {
    console.error("Error creating tour:", error);
    // Send detailed error message for debugging (remove in production)
    res.status(500).json({ message: error.message || "Failed to create tour" });
  }
};

exports.updateTour = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Tour not found." });
    }

    let updateData = { ...req.body };

    // If images uploaded via multer
    if (req.files && req.files.length > 0) {
      const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
      updateData.images = imageUrls;
    }

    // Parse highlights if sent as JSON string
    if (updateData.highlights && typeof updateData.highlights === "string") {
      try {
        updateData.highlights = JSON.parse(updateData.highlights);
      } catch (err) {
        return res.status(400).json({ message: "Invalid highlights format." });
      }
    }

    const updatedTour = await Tour.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedTour) {
      return res.status(404).json({ message: "Tour not found." });
    }

    res.json(updatedTour);
  } catch (err) {
    console.error("Error updating tour:", err);
    res.status(400).json({ message: "Failed to update tour. Please check your input." });
  }
};
/**
 * @desc    Delete a tour by ID
 * @route   DELETE /api/tours/:id
 * @access  Private/Admin
 */
exports.deleteTour = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Tour not found." });
    }
    const tour = await Tour.findByIdAndDelete(req.params.id);

    if (!tour) {
      return res.status(404).json({ message: "Tour not found." });
    }
    
  

    res.json({ message: "Tour deleted successfully." });
  } catch (err) {
    console.error("Error deleting tour:", err);
    res.status(500).json({ message: "Server error while deleting tour." });
  }
};

