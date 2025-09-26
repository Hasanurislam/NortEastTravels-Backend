const express = require("express");
const upload = require("../utils/upload");
const {
  getTours,
  getTourById,
  createTour,
  updateTour,
  deleteTour,
  getFeaturedTours, // Import the new controller
} = require("../controllers/tourController");
const { protect, admin } = require("../middlewares/authMiddleware");

const router = express.Router();

// IMPORTANT: Specific routes like '/featured' must come BEFORE dynamic routes like '/:id'
router.get("/featured", getFeaturedTours);

router.get("/", getTours);
router.get("/:id", getTourById);

// Admin-only routes
router.post("/", protect, admin, upload.array("images", 5), createTour);
router.put("/:id", protect, admin, upload.array("images", 5), updateTour);

router.delete("/:id", protect, admin, deleteTour);

module.exports = router;