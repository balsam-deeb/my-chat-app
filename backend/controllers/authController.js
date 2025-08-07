import bcrypt from "bcryptjs";
import User from "../Models/User.js";
import jwt from "jsonwebtoken";
import { sendEmail } from "../utils/sendEmail.js";
export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ************ عدلت عاللوغن *****************//

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ msg: "The login data is incorrect." });
    }

   
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" } 
    );

   
    const { password: _, ...userData } = user.toObject();

    res.status(200).json({ token, user: userData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ************ ضفت هي لتعديل كلمة السر *****************//

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ msg: "Email not registered" });

    const resetCode = Math.floor(200000 + Math.random() * 900000).toString();
    console.log("🔐   User stored code::", resetCode);

    user.resetCode = resetCode;
    user.resetCodeExpiry = Date.now() + 10 * 60 * 1000;
    await user.save();

  
    await sendEmail(
      email,
      " Password recovery code",
      ` Your recovery code is:: ${resetCode}`
    );

    res.status(200).json({ msg: "The code has been sent to your email." });
  } catch (err) {
    res.status(500).json({ msg: "Failed to send code", error: err.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: "User not found" });
    console.log("📨 Code from user:", resetCode);
    console.log("💾 Code in database:", user.resetCode);
    console.log("⏰ Now:", Date.now());
    console.log("⏳ End time:", user.resetCodeExpiry);
    console.log(
      "✅ Comparison result:",
      String(user.resetCode) === String(resetCode),
      user.resetCodeExpiry > Date.now()
    );

    const isCodeValid =
      String(user.resetCode) === String(resetCode) &&
      user.resetCodeExpiry > Date.now();

    if (!isCodeValid)
      return res.status(400).json({ msg: "The recovery code is invalid or expired." });

    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;

  
    user.resetCode = null;
    user.resetCodeExpiry = null;

    await user.save();

    res.status(200).json({ msg: " Your password has been changed successfully "});
  } catch (err) {
    res
      .status(500)
      .json({ msg: "Failed to change password", error: err.message });
  }
};
