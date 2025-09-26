const Booking = require("../models/Booking");
const Tour = require("../models/Tour");
const Car = require("../models/Car");
const Offer=require("../models/Offer")

const sendWhatsApp = require("../config/whatsapp");

// @desc    Create a new booking (tour or car)
exports.createBooking = async (req, res) => {
  try {
    const {
      tourId,
      carId,
      offerId,
      travelers,
      date,
      pickupLocation,
      phone,
      specialRequests,
    } = req.body;

    let totalPrice = 0;

    if (tourId) {
      const tour = await Tour.findById(tourId);
      if (!tour) return res.status(404).json({ message: "Tour not found" });
      totalPrice = tour.price * travelers;
    } else if (carId) {
      const car = await Car.findById(carId);
      if (!car) return res.status(404).json({ message: "Car not found" });
      totalPrice = car.price * travelers;
    } else if (offerId) {
      const offer = await Offer.findById(offerId);
      if (!offer) return res.status(404).json({ message: "Offer not found" });
      totalPrice = offer.offerPrice * travelers;
    } else {
      return res
        .status(400)
        .json({ message: "Either tourId, carId, or offerId must be provided" });
    }

    const booking = await Booking.create({
      user: req.user._id,
      tour: tourId,
      car: carId,
      offer: offerId,
      travelers,
      date,
      pickupLocation,
      phone,
      specialRequests,
      totalPrice,
    });

    // Populate related info
    await booking.populate("user", "name phone email");
    await booking.populate("tour", "title");
    await booking.populate("car", "carType");
    await booking.populate("offer", "title");

    // Send WhatsApp notifications (optional)
    const msg = booking.tour
      ? `📢 New Tour Booking!\nTour: ${booking.tour.title}\nName: ${booking.user.name}\nTravelers: ${booking.travelers}\nDate: ${booking.date.toDateString()}\nPickup: ${booking.pickupLocation}\nPhone: ${booking.phone}`
      : booking.car
      ? `📢 New Car Booking!\nCar: ${booking.car.carType}\nName: ${booking.user.name}\nDate: ${booking.date.toDateString()}\nPickup: ${booking.pickupLocation}\nPhone: ${booking.phone}`
      : `📢 New Offer Booking!\nOffer: ${booking.offer.title}\nName: ${booking.user.name}\nTravelers: ${booking.travelers}\nDate: ${booking.date.toDateString()}\nPickup: ${booking.pickupLocation}\nPhone: ${booking.phone}`;

    await sendWhatsApp(process.env.ADMIN_PHONE, msg);
    await sendWhatsApp(
      booking.user.phone,
      `✅ Your booking request has been received!\nStatus: Pending\nWe’ll confirm shortly.`
    );

    res.status(201).json(booking);
  } catch (err) {
    console.error("Failed to create booking:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};


exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("tour")
      .populate("car")
     .populate("offer", "title image images");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Cancel booking (user)
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = "Cancelled";
    await booking.save();

    // Notify admin
    await sendWhatsApp(
      `❌ Booking Cancelled!\nBooking ID: ${booking._id}\nUser: ${req.user.name}`
    );

    res.json({ message: "Booking cancelled", booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Get all bookings (Admin only)
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email phone")
      .populate("tour")
      .populate("car");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Update booking status (Admin)
exports.updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("user", "name phone")
      .populate("tour car");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = req.body.status;
    await booking.save();

    // Custom WhatsApp for status update
    let msg = "";
    if (booking.status === "Confirmed") {
      msg = `🎉 Hi ${booking.user.name}, your booking is Confirmed!\n`;
    } else if (booking.status === "Cancelled") {
      msg = `❌ Hi ${booking.user.name}, your booking has been Cancelled.\n`;
    }

    if (booking.tour) msg += `Tour: ${booking.tour.title}`;
    if (booking.car) msg += `Car: ${booking.car.carType}`;
    msg += `\nStatus: ${booking.status}`;

    await sendWhatsApp(booking.user.phone, msg);

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
