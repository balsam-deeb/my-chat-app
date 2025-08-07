import { Link } from "react-router-dom";
import { MessageSquare, Settings, Bell, LogOut, Users } from "lucide-react"; // ✅ استيراد أيقونة الغروبات
import NotificationBell from "./NotificationBell";

export default function Sidebar({
  user,
  currentSection,
  setCurrentSection,
  handleLogout,
  socket,
    notificationsCount
}) {
  return (
     <div className="fixed left-4 top-4 bottom-4 w-20 bg-white/5 backdrop-blur-md rounded-3xl flex flex-col justify-between items-center py-6 shadow-lg border border-white/10">
 
      <div className="mb-6">
        {user && (
          <Link to={`/profile/${user._id}`}>
            <img
              src={
                user.avatarUrl
                  ? user.avatarUrl.startsWith("data:image")
                    ? user.avatarUrl
                    : `data:image/png;base64,${user.avatarUrl}`
                  : "./images/profile.jpg"
              }
              alt={user.username}
               className="w-14 h-14 rounded-full border-2 border-white/40 shadow-md hover:border-violet-400 transition-all object-cover"
            />
          </Link>
        )}
      </div>

    
      <div className="flex flex-col gap-8">
        {[
          { label: "Chat", Icon: MessageSquare },
          { label: "Groups", Icon: Users },            
          { label: "Settings", Icon: Settings },
          { label: "Notifications", Icon: Bell },
        ].map(({ label, Icon }) => (
          <button
            key={label}
            onClick={() => {
              const sectionName = label.toLowerCase();
              setCurrentSection(currentSection === sectionName ? "" : sectionName);
            }}
            title={label}
            className={`p-2 rounded-lg relative ${
              currentSection === label.toLowerCase()
               ? "bg-violet-500/20 ring-1 ring-violet-300"
                : "hover:bg-white/10"
            }`}
          >
            <Icon
              className={`w-6 h-6 ${
                currentSection === label.toLowerCase()
                  ? "text-violet-300"
                  : "text-neutral-300"
              }`}
            />
             {label === "Notifications" && (
  <NotificationBell count={notificationsCount} />
)}
          </button>
        ))}
      </div>

      <button
        onClick={handleLogout}
        title="Logout"
        className="p-2 rounded-lg hover:bg-white/10"
      >
        <LogOut className="w-6 h-6 text-violet-400 hover:text-violet-500 transition" />
      </button>
    </div>
  );
}
