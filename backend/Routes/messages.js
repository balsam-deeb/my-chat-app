import express from "express";
import {
  addMessage,
  getMessages,
  editMessage,
  markAsDelivered,
  markAsRead,
  clearChat,
  getConversations,
  sendGroupMessage,
  getGroupMessages,deleteMessage
} from "../controllers/messageController.js";
import { protect } from "../Middleware/authMiddleware.js";

const router = express.Router();

router.post("/addmsg", addMessage);
router.post("/getmsg", getMessages);
router.post("/clear", clearChat);
router.put("/edit/:id", editMessage);
router.patch("/delivered", markAsDelivered);
router.patch("/read", markAsRead);
router.get("/conversations/:userId", getConversations);
router.post("/group", protect, sendGroupMessage);
router.get("/group/:groupId", protect, getGroupMessages);
router.delete("/delete/:id", deleteMessage);


export default router;
