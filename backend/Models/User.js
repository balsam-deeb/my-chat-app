import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true},
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    bio: { type: String, default: "" },
    avatarUrl: { type: String, default: "" }, 
    status: { type: String, default: "Hey there! I am using ChatApp." },

    isOnline: { type: Boolean, default: false },
    lastSeen: { type: Date, default: null },
    resetCode: { type: String },
    resetCodeExpiry: { type: Number },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
