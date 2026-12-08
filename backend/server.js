require("dotenv").config();
require("./listeners/notificationListener");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/auth");
const parcelRoutes = require("./routes/parcel");
const hubRoutes = require("./routes/hub");

// Import middleware
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Middleware
app.use(cors());

app.use(logger);
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "SwiftParcel API is running"
    });
});

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/parcels", parcelRoutes);
app.use("/api/v1/hubs", hubRoutes);

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        success: false, message: "Route not found"
    });
});

// Global error handler
app.use(errorHandler);

// Server configuration
const PORT = process.env.PORT || 5000;

// Connect MongoDB and start server
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("SwiftParcel API is ready");
        });
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    });
