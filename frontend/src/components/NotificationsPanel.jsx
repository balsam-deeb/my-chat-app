import { useEffect } from "react";

export default function NotificationsPanel({
  socket,
  notifications,
  clearAll,
  setCurrentChatFromNotification,
}) {

  const handleMarkAsRead = async (id) => {
    try {
      const updated = notifications.map((n) =>
        n._id === id ? { ...n, isRead: true } : n
      );
      clearAll(updated);

      await fetch("http://localhost:5000/api/notifications/mark-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationIds: [id] }),
      });
    } catch (err) {
      console.error(" Failed to mark notification as read:", err);
    }
  };

 
  const handleMarkAllAsRead = async () => {
    const unreadIds = notifications
      .filter((n) => !n.isRead)
      .map((n) => n._id);

    if (unreadIds.length === 0) return;

    const updated = notifications.map((n) => ({ ...n, isRead: true }));
    clearAll(updated);

    try {
      await fetch("http://localhost:5000/api/notifications/mark-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationIds: unreadIds }),
      });
    } catch (err) {
      console.error(" Failed to mark all as read:", err);
    }
  };

  return (
   <div className="flex-1 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6 shadow-lg text-white overflow-y-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">🔔 Notifications</h2>
        <div className="flex gap-4">
          {notifications.length > 0 && (
            <>
              <button
                onClick={handleMarkAllAsRead}
                className="text-sm text-emerald-400 hover:text-emerald-600 transition"
                title=" Mark all as read "
              >
                ✔ All
              </button>
              <button
                onClick={() => clearAll([])}
                className="text-sm text-red-400 hover:text-red-600 transition"
                title="Delete All"
              >
               Clear All
              </button>
            </>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <p className="text-center text-white/70 py-20">
         There are no notifications currently.
        </p>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification, i) => {
            const sender = notification.senderId;
            const senderName = sender?.username || "Unknown Sender";
            const avatarUrl = sender?.avatarUrl?.startsWith("data:image")
              ? sender.avatarUrl
              : sender?.avatarUrl
              ? `data:image/png;base64,${sender.avatarUrl}`
              : "/images/profile.jpg";

            const formattedDate = notification.createdAt
              ? new Date(notification.createdAt).toLocaleString("ar-EG", {
                  hour: "2-digit",
                  minute: "2-digit",
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "Date not available";

            return (
              <div
                key={i}
                onClick={() =>
                  setCurrentChatFromNotification(notification.senderId._id)
                }
                className={`p-4 rounded-lg border backdrop-blur-sm flex items-start gap-4 cursor-pointer transition ${
                  notification.isRead
                    ? "bg-white/10 border-white/20"
                    : "bg-yellow-100/20 border-yellow-300 shadow-lg"
                } hover:bg-white/30`}
              >
                <img
                  src={avatarUrl}
                  alt={senderName}
                  className="w-10 h-10 rounded-full object-cover border border-white/30 shadow"
                />

                <div className="flex-1">
                  <p className="text-sm font-bold">{senderName}</p>
                  <p className="text-sm mt-1">{notification.msg}</p>
                  <p className="text-xs text-white/50 mt-2">{formattedDate}</p>
                </div>

                {!notification.isRead && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkAsRead(notification._id);
                    }}
                    className="text-xs text-emerald-400 hover:text-emerald-600"
                    title="Mark as read"
                  >
                    ✔
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
