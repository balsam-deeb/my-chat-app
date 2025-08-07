import Message from "../Models/Message.js";
import User from "../Models/User.js";
import Group from "../Models/Group.js";


export const addMessage = async (req, res) => {
  try {
    const { from, to, message, file } = req.body;
    console.log("📦 Incoming message payload:", { from, to, message, file });

    const newMessage = await Message.create({
      from,
      to,
      message,
      file: file
        ? {
            url: file.url,
            type: file.type,
            name: file.name || null,
            size: file.size || null,
          }
        : undefined,
      delivered: false,
      read: false,
    });

    res.status(201).json(newMessage);
  } catch (err) {
    console.error("❌ Error in addMessage:", err);
    res.status(500).json({ error: "Failed to add message" });
  }
};


export const editMessage = async (req, res) => {
  try {
    const { newText } = req.body;              
    const messageId = req.params.id;          

    const message = await Message.findById(messageId); // ← أضفناه هون

    if (!message) {
      return res.status(404).json({ error: "Message not found" });
    }

    const THREE_HOURS = 3 * 60 * 60 * 1000;
    const now = new Date();

    if (now - message.createdAt > THREE_HOURS) {
      return res.status(403).json({ error: "Editing time expired" });
    }

    message.message = newText;
    message.editedAt = now;
    await message.save();

    res.json({ message });
  } catch (err) {
    console.error("❌ Edit error:", err);
    res.status(500).json({ error: "Failed to edit message" });
  }
};



export const deleteMessage = async (req, res) => {
  try {
    const messageId = req.params.id;
    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({ error: "Message not found" });
    }

    await Message.findByIdAndDelete(messageId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete message" });
  }
};


export const markAsDelivered = async (req, res) => {
  try {
    const { messageId } = req.body;
    const message = await Message.findByIdAndUpdate(
      messageId,
      { delivered: true },
      { new: true }
    );
    res.json(message);
  } catch (err) {
    res.status(500).json({ error: "Failed to mark delivered" });
  }
};


export const markAsRead = async (req, res) => {
  try {
    const { messageId } = req.body;
    const message = await Message.findByIdAndUpdate(
      messageId,
      { read: true },
      { new: true }
    );
    res.json(message);
  } catch (err) {
    res.status(500).json({ error: "Failed to mark as read" });
  }
};


export const getMessages = async (req, res) => {
  try {
    const { from, to } = req.body;

    const messages = await Message.find({
      $or: [
        { from, to },
        { from: to, to: from },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Failed to get messages" });
  }
};


export const addVoiceMessage = async (req, res) => {
  try {
    const { from, to } = req.body;
    const fileBuffer = req.file.buffer;
    const mimetype = req.file.mimetype;

    const newMsg = await Message.create({
      from,
      to,
      message: "",
      file: {
        data: fileBuffer,
        type: "voice",
        mimetype: mimetype,
      },
      delivered: false,
      read: false,
    });

    res.status(201).json(newMsg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const clearChat = async (req, res) => {
  try {
    const { from, to } = req.body;
    await Message.deleteMany({
      $or: [
        { from, to },
        { from: to, to: from },
      ],
    });
    res.json({ message: "✅ Messages cleared" });
  } catch (err) {
    console.error("Clear chat error:", err);
    res.status(500).json({ error: "Server error" });
  }
};


export const getConversations = async (req, res) => {
  try {
    const userId = req.params.userId;
    const messages = await Message.find({
      $or: [{ from: userId }, { to: userId }],
    });

    const participants = new Set();
    messages.forEach((msg) => {
      if (msg.from.toString() !== userId) {
        participants.add(msg.from.toString());
      }
      if (msg.to.toString() !== userId) {
        participants.add(msg.to.toString());
      }
    });

    const users = await User.find({ _id: { $in: Array.from(participants) } });
    res.json(users);
  } catch (err) {
    console.error("Error fetching conversations:", err);
    res.status(500).json({ error: "Server error" });
  }
};


export const sendGroupMessage = async (req, res) => {
  try {
    const { groupId, content, file } = req.body;
    const sender = req.user.userId;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ msg:"Group not found" });

    if (!group.members.includes(sender)) {
      return res.status(403).json({ msg: " I am not a member of this group" });
    }

    const msg = new Message({
      from: sender,
      group: groupId,
      message: content || "",
      file: file || null,
    });

    await msg.save();
    const populated = await msg.populate("from", "username _id");

    res.status(201).json(populated);
  } catch (error) {
    console.error(" Error sending group message:", error.message);
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};


export const getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.params;

    const messages = await Message.find({ group: groupId })
      .sort({ createdAt: 1 })
      .populate("from", "username _id");

    res.json(messages);
  } catch (err) {
    console.error(" Error fetching group messages:", err.message);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
};