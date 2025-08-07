import express from "express";

import upload from "../Middleware/upload.js"; 

import { protect } from "../Middleware/authMiddleware.js";
import {
  createGroup,
  deleteGroup,
  getGroupById,
  getGroupsByUser,
  updateGroup,
  updateGroupAvatar,
} from "../controllers/group.js";
import Group from "../Models/Group.js";

const router = express.Router();

router.post("/create", protect, upload.single("avatar"), createGroup);
router.put("/:id", protect, upload.single("avatar"), updateGroup);
router.post("/avatar/:id", protect, upload.single("avatar"), updateGroupAvatar);
router.get("/by-user/:id", protect, getGroupsByUser);
router.get("/:id", protect, getGroupById);
router.delete("/:id", protect, deleteGroup);
router.post(
  "/group-avatar/:groupId",
  upload.single("image"),
  async (req, res) => {
    try {
      const groupId = req.params.groupId;

      if (!req.file) return res.status(400).json({ msg: "No image uploaded" });

      const { buffer, mimetype } = req.file;

      const group = await Group.findById(groupId);
      if (!group) return res.status(404).json({ msg: "Group not found" });

      group.avatar = {
        data: buffer,
        contentType: mimetype,
      };

      await group.save();
      res.status(200).json({ msg:" Sunset image updated successfully" });
    } catch (error) {
      console.error("Error:", error.message);
      res.status(500).json({
        msg: "An error occurred while uploading the image.",
        error: error.message,
      });
    }
  }
);

export default router;
