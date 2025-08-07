// server.js
import express from "express";
import http from "http";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { Server } from "socket.io";
import auth from "./Routes/auth.js";
import message from "./Routes/messages.js";
import user from "./Routes/users.js";
import groupRoutes from "./Routes/group.js";
import notificationsRoutes from "./Routes/notifications.js";
import { socketHandler } from "./config/socket.js"; 
import uploadRoutes from "./Routes/uploadRouts.js"


dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});
const PORT = process.env.PORT || 5000;
app.use(cors());
app.use(express.json({ limit: "200mb" }));
app.use(express.urlencoded({ limit: "200mb", extended: true }));
app.use("/uploads", express.static(path.resolve("uploads")));
app.use("/api/upload", uploadRoutes);
app.use("/uploads", express.static("uploads"));
// Routes
app.use("/api/auth", auth);
app.use("/api/messages", message);
app.use("/api/users", user);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/groups", groupRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/notifications", notificationsRoutes);
// Ensure uploads directory exists
const uploadDir = path.resolve("uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
  console.log("✅ uploads directory created");
}

// Connect DB
mongoose
  .connect(process.env.DB_URL)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB error:", err));

// Setup socket
socketHandler(io); // 👈 pass io to socket handler

// Status route
import User from "./Models/User.js";
app.get("/api/user/status/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (user) {
      res.json({
        isOnline: user.isOnline,
        lastSeen: user.lastSeen,
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
