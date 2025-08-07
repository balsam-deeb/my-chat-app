// backend/controllers/notificationsController.js
import Notification from "../Models/Notification.js";


export const getUserNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      userId: req.params.userId,
      isRead: false,
    })
      .sort({ createdAt: -1 })
      .populate("senderId", "username avatarUrl");

    res.json(notifications);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch notifications", error: error.message });
  }
};


export const markNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { _id: { $in: req.body.notificationIds } },
      { $set: { isRead: true } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:"Failed to update notifications",
      error: error.message,
    });
  }
};
