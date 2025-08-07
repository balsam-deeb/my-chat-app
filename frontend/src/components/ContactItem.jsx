export default function ContactItem({
  contact,
  active,
  onClick,
  renderStatusIndicator,
}) {
 return (
    <div
      onClick={onClick}
      className={`
        cursor-pointer 
        p-3 md:p-4 
        rounded-xl 
        mb-2 
        transition-all 
        ${active ? "backdrop-blur-sm bg-black/40" : "hover:bg-black/20"}
      `}
    >
      <div className="flex items-center gap-3">
        <img
          src={
            contact.avatarUrl
              ? contact.avatarUrl.startsWith("data:image")
                ? contact.avatarUrl
                : `data:image/png;base64,${contact.avatarUrl}`
              : "./images/profile.jpg"
          }
          alt={contact.username}
          className="
            w-8 h-8 md:w-10 md:h-10 
            rounded-full 
            border-2 border-white 
            shadow-md 
            object-cover
          "
        />

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white text-sm md:text-base">
            {contact.username}
          </h3>
          <p className="text-xs md:text-sm truncate max-w-full text-white/80">
            {contact.lastMessage?.text || "No messages yet"}
          </p>
        </div>

        {renderStatusIndicator(contact._id)}
      </div>
    </div>
  );
}