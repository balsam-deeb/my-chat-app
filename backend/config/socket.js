import User from "../Models/User.js";
import Notification from "../Models/Notification.js";
import Message from "../Models/Message.js";
import Group from "../Models/Group.js";

const onlineUsers = new Map();

export const socketHandler = (io) => {
  io.on("connection", (socket) => {
    console.log("🔌 New client connected:", socket.id);

    // ==================== Manege call ====================
    socket.on("call-user", ({ toUserId, fromUserId, offer, type }) => {
      io.to(toUserId).emit("call-made", { fromUserId, offer, type });
    });

    socket.on("make-answer", ({ toUserId, answer }) => {
      io.to(toUserId).emit("answer-made", { answer });
    });

    socket.on("ice-candidate", ({ toUserId, candidate }) => {
      io.to(toUserId).emit("ice-candidate", { candidate });
    });

    // ==================== Statuse manege ====================
    socket.on("add-user", async (userId) => {
      try {
        onlineUsers.set(userId, socket.id);
        socket.join(userId);

        await User.findByIdAndUpdate(userId, {
          isOnline: true,
          lastSeen: null,
        });

        io.emit("user-online", userId);
        console.log(`✅ User ${userId} is now online`);
      } catch (error) {
        console.error("❌ Error updating user status:", error);
      }
    });

    // ==================== manage Group  ====================
    // socket.on("join-group", (groupId) => {
    //   socket.join(groupId);
    //   console.log(`👥 User joined group ${groupId}`);
    // });

    // socket.on(
    //   "send-group-message",
    //   async ({ groupId, senderId, content, file }) => {
    //     try {
    //       const group = await Group.findById(groupId);
    //       if (!group || !group.members.includes(senderId)) return;

    //       const msg = await Message.create({
    //         from: senderId,
    //         group: groupId,
    //         message: content || "",
    //         file: file || null,
    //       });

    //       const populated = await msg.populate("from", "username _id");

    //       socket.to(groupId).emit("group-message-receive", populated);
    //       socket.emit("group-message-receive", populated);
    //     } catch (error) {
    //       console.error("❌ Error sending group message:", error.message);
    //     }
    //   }
    // );
//============================================
// عند انضمام عضو للمجموعة
    socket.on("join-group", async ({ groupId, userId }) => {
      socket.join(groupId);
      const user = await User.findById(userId).select("username");
      if (!user) return;
      io.to(groupId).emit("group-notification", {
        type: "join",
        groupId,
        userId,
        username: user.username,
        createdAt: new Date(),
      });
    });
    // عند إرسال رسالة للمجموعة
    socket.on(
      "send-group-message",
      async ({ groupId, senderId, content, file }) => {
        try {
          const group = await Group.findById(groupId);
          if (!group || !group.members.includes(senderId)) return;

          const msg = await Message.create({
            from: senderId,
            group: groupId,
            message: content || "",
            file: file || null,
          });
          const populated = await msg.populate("from", "username _id");

          // بثّ الرسالة إلى المشاركين
          socket.to(groupId).emit("group-message-receive", populated);
          socket.emit("group-message-receive", populated);

          // إشعار بنوع "message"
          io.to(groupId).emit("group-notification", {
            type: "message",
            groupId,
            userId: senderId,
            username: populated.from.username,
            msg: content,
            createdAt: new Date(),
          });
        } catch (error) {
          console.error("❌ Error sending group message:", error.message);
        }
      }
    );
    // ==================== manage Message ====================
    socket.on("send-msg", async ({ from, to, message, file, chatId }) => {
      try {
        const newMessage = await Message.create({
          from,
          to,
          message,
          file: file || null,
          delivered: false,
          read: false,
        });

        const recipientSocketId = onlineUsers.get(to);
        if (recipientSocketId) {
          socket.to(recipientSocketId).emit("msg-receive", newMessage);
        }

        const sender = await User.findById(from).select("username avatarUrl");
        const newNotification = await Notification.create({
          userId: to,
          senderId: from,
          type: "message",
          message: " New Message",
          chatId,
        });

        if (recipientSocketId) {
          io.to(recipientSocketId).emit("notification", {
            _id: newNotification._id,
            msg: "📩 You have new message",
            type: "message",
            chatId,
            createdAt: new Date(),
            senderId: {
              _id: sender._id,
              username: sender.username,
              avatarUrl: sender.avatarUrl,
            },
          });
        }
      } catch (err) {
        console.error("❌ Error sending private message:", err.message);
      }
    });

    socket.on("send-voice", async ({ from, to, voiceUrl, chatId }) => {
      try {
        const recipientSocketId = onlineUsers.get(to);

        if (recipientSocketId) {
          socket.to(recipientSocketId).emit("receive-voice", {
            from,
            voiceUrl,
          });

          const sender = await User.findById(from).select("username avatarUrl");
          const newNotification = await Notification.create({
            userId: to,
            senderId: from,
            type: "voice",
            message: " Voice Message",
            chatId,
          });

          io.to(recipientSocketId).emit("notification", {
            _id: newNotification._id,
            msg: "🎙️   New Voice Message",
            type: "voice",
            chatId,
            createdAt: new Date(),
            senderId: {
              _id: sender._id,
              username: sender.username,
              avatarUrl: sender.avatarUrl,
            },
          });
        }
      } catch (error) {
        console.error("❌ Error sending voice message:", error.message);
      }
    });

    // ====================  writting  ====================
    socket.on("typing", ({ from, to, username }) => {
      const recipientSocketId = onlineUsers.get(to);
      if (recipientSocketId) {
        socket.to(recipientSocketId).emit("typing", { from, username });
      }
    });

    socket.on("stop-typing", ({ from, to }) => {
      const recipientSocketId = onlineUsers.get(to);
      if (recipientSocketId) {
        socket.to(recipientSocketId).emit("stop-typing", { from });
      }
    });

    // ====================  Readaing ====================
    socket.on("mark-as-delivered", async ({ messageId, to }) => {
      try {
        const updated = await Message.findByIdAndUpdate(
          messageId,
          { delivered: true },
          { new: true }
        );
        const recipientSocketId = onlineUsers.get(to);
        if (recipientSocketId && updated) {
          io.to(recipientSocketId).emit("message-delivered", updated);
        }
      } catch (error) {
        console.error("❌ Error marking as delivered:", error.message);
      }
    });

    socket.on("mark-as-read", async ({ messageId, to }) => {
      try {
        const updated = await Message.findByIdAndUpdate(
          messageId,
          { read: true },
          { new: true }
        );
        const recipientSocketId = onlineUsers.get(to);
        if (recipientSocketId && updated) {
          io.to(recipientSocketId).emit("message-read", updated);
        }
      } catch (error) {
        console.error("❌ Error marking as read:", error.message);
      }
    });

    // ====================  Notifications ====================
    socket.on("mark-notifications-read", async (notificationIds) => {
      try {
        await Notification.updateMany(
          { _id: { $in: notificationIds } },
          { $set: { isRead: true } }
        );
        console.log(`✅ Notifications marked as read`);
      } catch (error) {
        console.error("❌ Error marking notifications as read:", error);
      }
    });

    socket.on("get-notifications", async (userId, callback) => {
      try {
        const notifications = await Notification.find({
          userId,
          isRead: false,
        })
          .sort({ createdAt: -1 })
          .limit(20);

        callback(notifications);
      } catch (error) {
        console.error("❌ Error fetching notifications:", error);
        callback([]);
      }
    });

    // ====================  Statuse ====================
    socket.on("check-status", async (userId, callback) => {
      try {
        const user = await User.findById(userId);
        if (user) {
          callback({
            isOnline: user.isOnline,
            lastSeen: user.lastSeen,
          });
        }
      } catch (error) {
        console.error("❌ Error checking user status:", error);
        callback(null);
      }
    });

    // ====================  Disconnect ====================
    socket.on("disconnect", async () => {
      console.log("❌ User disconnected:", socket.id);
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          try {
            await User.findByIdAndUpdate(userId, {
              isOnline: false,
              lastSeen: new Date(),
            });
            onlineUsers.delete(userId);
            io.emit("user-offline", userId);
            console.log(`🔕 User ${userId} is now offline`);
          } catch (error) {
            console.error("❌ Error handling disconnect:", error);
          }
          break;
        }
      }
    });
  });
};