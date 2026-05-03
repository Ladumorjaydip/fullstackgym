require("dotenv").config()
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const { notFound, errorHandler } = require("./src/middleware/errorMiddleware");
require("./src/database/db"); // Auto-connects to MongoDB on startup

// Import Routes
const userRoutes = require("./src/routes/userRoutes");
const trainerRoutes = require("./src/routes/trainerRoutes");
const statsRoutes = require("./src/routes/statsRoutes");
const notificationRoutes = require("./src/routes/notificationRoutes");
const bookingRoutes = require("./src/routes/bookingRoutes");
const trainerPlanRoutes = require("./src/routes/trainerPlanRoutes");
const subscriptionRoutes = require("./src/routes/subscriptionRoutes");
const planRoutes = require("./src/routes/planRoutes");
const chatRoutes = require("./src/routes/chatRoutes");

const cron = require("node-cron");
const Subscription = require("./src/Model/Subscription");


const app = express();

// Startup validation — crash early if critical config is missing
if (!process.env.SECRET_KEY) {
    console.error("FATAL: SECRET_KEY environment variable is not set. Server cannot start securely.");
    process.exit(1);
}

// Middleware
app.use(helmet());
app.use(morgan("dev"));

// CORS: use CORS_ORIGINS env var in production, fallback to localhost for dev
const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",")
    : ["http://localhost:5173", "http://localhost:3000"];
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

app.use(express.json({ limit: '10kb' })); // Limit body size to prevent abuse
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());



// Routes
app.get("/", (req, res) => {
  res.send("Gym Management API is running...");
});

app.use("/api/users", userRoutes);
app.use("/api/trainers", trainerRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/trainer-plans", trainerPlanRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/chat", chatRoutes);


// Error Handling
app.use(notFound);
app.use(errorHandler);

// Cron Job: Run daily at midnight to expire subscriptions
cron.schedule('0 0 * * *', async () => {
    try {
        console.log("Running daily subscription check...");
        const result = await Subscription.updateMany(
            { status: 'active', endDate: { $lte: new Date() } },
            { $set: { status: 'expired' } }
        );
        console.log(`Auto-expired ${result.modifiedCount} subscriptions.`);
    } catch (error) {
        console.error("Cron job error:", error);
    }
});

// Cron Job: Run every hour to delete rejected subscriptions after 3 hours
cron.schedule('0 * * * *', async () => {
    try {
        console.log("Running rejected subscription cleanup...");
        const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000);
        const result = await Subscription.deleteMany({
            status: 'rejected',
            rejectedAt: { $lte: threeHoursAgo }
        });
        if (result.deletedCount > 0) {
            console.log(`Successfully deleted ${result.deletedCount} rejected subscriptions.`);
        }
    } catch (error) {
        console.error("Cleanup cron job error:", error);
    }
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
