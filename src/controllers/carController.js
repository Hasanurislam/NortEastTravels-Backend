const Car = require("../models/Car");
const mongoose = require("mongoose");

// GET all cars with filtering, pagination
exports.getCars = async (req, res) => {
  try {
    const {
      carType,
      engineType,
      seatCapacity,
      minPrice,
      maxPrice,
      page = 1,
      limit = 8,
    } = req.query;

    let query = {};

    if (carType) query.carType = carType;
    if (engineType) query.engineType = engineType;
    if (seatCapacity) query.seatCapacity = { $gte: Number(seatCapacity) };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Car.countDocuments(query);
    const cars = await Car.find(query)
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({
      results: cars,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    console.error("Error fetching cars:", err);
    res.status(500).json({ message: "Server error fetching cars." });
  }
};

// GET single car by ID
exports.getCarById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Car not found." });
    }
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: "Car not found" });
    res.json(car);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CREATE new car (Admin only)
exports.createCar = async (req, res) => {
  try {
    const newCar = new Car({
      name: req.body.name,
      tagline: req.body.tagline,
      carType: req.body.carType,
      engineType: req.body.engineType,
      transmission: req.body.transmission,
      seatCapacity: req.body.seatCapacity,
      price: req.body.price,
      rating: req.body.rating,
      features: req.body.features,
      availability: req.body.availability,
      images: req.body.images,
    });

    const savedCar = await newCar.save();
    res.status(201).json(savedCar);
  } catch (err) {
    console.error("Error creating car:", err);
    res.status(400).json({ message: "Failed to create car. Please check your input." });
  }
};

// UPDATE car by ID (Admin only)
exports.updateCar = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Car not found." });
    }
    const updatedCar = await Car.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedCar) {
      return res.status(404).json({ message: "Car not found." });
    }
    res.json(updatedCar);
  } catch (err) {
    console.error("Error updating car:", err);
    res.status(400).json({ message: "Failed to update car. Please check your input." });
  }
};

// DELETE car by ID (Admin only)
exports.deleteCar = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Car not found." });
    }
    const deletedCar = await Car.findByIdAndDelete(req.params.id);
    if (!deletedCar) {
      return res.status(404).json({ message: "Car not found." });
    }
    res.json({ message: "Car deleted successfully." });
  } catch (err) {
    console.error("Error deleting car:", err);
    res.status(500).json({ message: "Server error while deleting car." });
  }
};
