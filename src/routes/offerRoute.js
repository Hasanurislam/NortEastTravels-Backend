const express = require("express");
const router = express.Router();
const offerController = require("../controllers/offerController");
const upload = require("../utils/upload");
// Optional:
const { protect, admin } = require("../middlewares/authMiddleware");

router.get("/", offerController.getOffers);
router.get("/:id", offerController.getOfferById);

// Admin only for create, update, delete:
 router.post("/", protect, admin,upload.array("images", 5), offerController.createOffer);
 router.put("/:id", protect, admin,upload.array("images", 5), offerController.updateOffer);
 router.delete("/:id", protect, admin, offerController.deleteOffer);


module.exports = router;
