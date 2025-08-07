import User from "../Models/User.js";


export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.params.id } }).select(
      "-password"
    );
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



// get

export const getProfile = async (req, res) => {
  try {
    const userId = req.params.id; 
    if (!userId) return res.status(400).json({ message: "userId required" });

    const user = await User.findById(userId).select("-password");
    if (!user) return res.status(404).json({ message:"User not found" });

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

//put
export const updateProfile = async (req, res) => {
  try {
    const { userId, username, bio, avatarUrl, status } = req.body;
    if (!userId) return res.status(400).json({ message: "userId required" });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { username, bio, avatarUrl, status },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser)
      return res.status(404).json({ message: "User not found" });

    res.status(200).json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
