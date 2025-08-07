// backend/routes/notifications.js
import express from "express";
import {
  getUserNotifications,
  markNotificationsAsRead,
} from "../controllers/notificationsController.js";

const router = express.Router();

router.get("/:userId", getUserNotifications);
router.put("/mark-as-read", markNotificationsAsRead);
router.post("/mark-read", markNotificationsAsRead);
export default router;
