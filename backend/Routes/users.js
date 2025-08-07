import express from "express";
import {
  getAllUsers,
  getProfile,
  updateProfile,
} from "../controllers/userController.js";
const user = express.Router();

user.get("/all/:id", getAllUsers);
user.get("/profile/:id", getProfile);
user.put("/updateprofile/:id", updateProfile);

export default user;
