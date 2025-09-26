const express = require("express");
const path = require("path");
const passport = require("passport"); 
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const fs = require("fs");
const offersRoutes = require("./routes/offerRoute");
const uploadRoutes = require("./routes/uploadRoutes");
const multer = require("multer"); 

dotenv.config();
connectDB();
require("./config/passport");
const app = express();

const uploadsDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
  
}





// Middleware
app.use(cors());
app.use(express.json());
app.use(passport.initialize());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/upload", uploadRoutes);
// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/tours", require("./routes/tourRoutes"));
app.use("/api/cars", require("./routes/carRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/reviews", require("./routes/reviewRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/offers", offersRoutes);


app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer-specific errors
    return res.status(400).json({ message: err.message });
  } else if (err) {
    // Other errors
    return res.status(500).json({ message: err.message });
  }
  next();
});

// Test route
app.get("/", (req, res) => res.send("API is running..."));
// ✅ Serve React frontend in production
// if (process.env.NODE_ENV === "production") {
//   const __dirname1 = path.resolve();
//   app.use(express.static(path.join(__dirname1, "client", "dist")));

//   app.get("*", (req, res) => {
//     res.sendFile(path.resolve(__dirname1, "client", "dist", "index.html"));
//   });
// }

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
