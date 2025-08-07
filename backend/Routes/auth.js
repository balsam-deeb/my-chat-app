import express from "express";
import { forgotPassword, login, register, resetPassword } from "../controllers/authController.js";
const auth = express.Router();

auth.post("/register", register);
auth.post("/login", login);
auth.post("/forgot-password", forgotPassword);
auth.post("/reset-password", resetPassword);
export default auth;
