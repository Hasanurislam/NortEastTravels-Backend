const express = require("express");
const upload=require("../utils/upload")
const {
  getCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar,
} = require("../controllers/carController");
const { protect, admin } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/", getCars);
router.get("/:id", getCarById);

// Admin-only
router.post("/", protect, admin,upload.array("images", 5), createCar);
router.put("/:id", protect, admin, updateCar);
router.delete("/:id", protect, admin, deleteCar);

module.exports = router;
