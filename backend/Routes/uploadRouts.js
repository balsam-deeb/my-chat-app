import express from "express";
import fs from "fs";
import path from "path";
import upload from "../Middleware/upload.js";

const router = express.Router();

router.post("/", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    const extension = path.extname(file.originalname);
    const filename = `${Date.now()}-${Math.floor(
      Math.random() * 9999
    )}${extension}`;
    const filepath = `./uploads/${filename}`;

    fs.writeFileSync(filepath, file.buffer);

    let type = "document";
    if (file.mimetype.startsWith("image/")) type = "image";
    else if (file.mimetype.startsWith("audio/")) type = "voice";
    else if (file.mimetype.startsWith("video/")) type = "video";

    res.json({
      url: `http://localhost:5000/uploads/${filename}`,
      type,
    });
  } catch (error) {
    console.error(" File upload failed:", error.message);
    res.status(500).json({ error: "Failed to upload file" });
  }
});

export default router;
