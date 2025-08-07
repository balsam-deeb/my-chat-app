import { useEffect, useRef } from "react";

export default function ProfileInfo({ user, renderLastSeen, onClose }) {
  const panelRef = useRef();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      className="flex-[0.4] bg-white/10 backdrop-blur-md rounded-3xl p-6 shadow-xl text-white relative overflow-y-auto border border-white/20"
    >
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white/70 hover:text-white text-xl font-bold"
        title="Close"
      >
        &times;
      </button>

      {/* Profile Section */}
      <div className="flex flex-col items-center mb-6">
        <img
          src={
            user.avatarUrl
              ? user.avatarUrl.startsWith("data:image")
                ? user.avatarUrl
                : `data:image/png;base64,${user.avatarUrl}`
              : "./images/profile.jpg"
          }
          alt={user.username}
          className="w-24 h-24 rounded-full border-4 border-violet-500 object-cover shadow-md"
        />

        <h3 className="font-bold text-2xl mt-3">{user.username}</h3>
        <p className="text-sm text-violet-200 mt-1">{renderLastSeen(user._id)}</p>
      </div>

      {/* Email */}
      <div className="mb-6 px-2">
        <p className="mb-2">
          <strong>Email:</strong>{" "}
          <span className="text-violet-100">{user.email || "unavailable"}</span>
        </p>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {["Media", "Links", "Docs"].map((section) => (
          <div
            key={section}
            className="flex items-center justify-between px-2 py-2 bg-white/10 hover:bg-white/20 transition rounded-lg"
          >
            <span className="font-medium text-white">{section}</span>
            <button className="text-violet-300 text-sm hover:underline hover:text-white">
              See More
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
