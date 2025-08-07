import { useEffect, useState } from "react";
import ContactItem from "./ContactItem";
import axios from "axios";

export default function ContactList({
  contacts,
  currentChat,
  setCurrentChat,
  setCurrentSection,
  toggleProfileInfo,
  renderStatusIndicator,
}) {
  const [showUserList, setShowUserList] = useState(false);
  const [allUsers, setAllUsers] = useState([]);

  const handleShowAllUsers = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("chat-user"));
      const { data } = await axios.get(
        `http://localhost:5000/api/users/all/${user._id}`
      );
      setAllUsers(data);
      setShowUserList(true);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  return (
    <div className="flex-1 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6 shadow-lg text-white relative">
      <h2 className="text-lg font-semibold mb-4">Contacts</h2>

      <div className="overflow-y-auto max-h-full">
        {contacts.map((contact) => (
          <ContactItem
            key={contact._id}
            contact={contact}
            active={currentChat?._id === contact._id}
            onClick={() => {
              setCurrentChat(contact);
              setCurrentSection("chat");
              toggleProfileInfo(false);
            }}
            renderStatusIndicator={renderStatusIndicator}
          />
        ))}
      </div>

    
<button
  onClick={handleShowAllUsers}
  className="absolute bottom-6 right-6 bg-violet-500 hover:bg-violet-600 text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center text-2xl"
  title="Start New Chat"
>
  +
</button>

     
      {showUserList && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
          <div className=" bg-opacity-30 backdrop-blur-md rounded-2xl shadow-lg w-96 max-h-[80vh] overflow-y-auto text-white space-y-4 p-6 border border-white/20">
            <h3 className="text-xl font-bold mb-4 border-b border-gray-700 pb-2">
              Start New Chat
            </h3>

            {allUsers.map((user) => (
              <div
                key={user._id}
                onClick={() => {
                  setCurrentChat(user);
                  setCurrentSection("chat");
                  setShowUserList(false);
                }}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-red-400 hover:bg-opacity-30 cursor-pointer transition"
                title={`${user.username} - ${user.email}`}
              >
                <img
                  src={
                    user.avatarUrl
                      ? user.avatarUrl.startsWith("data:image")
                        ? user.avatarUrl
                        : `data:image/png;base64,${user.avatarUrl}`
                      : "./images/profile.jpg"
                  }
                  alt={user.username}
                  className="w-10 h-10 rounded-full border-2 border-white shadow-md object-cover"
                />
                <div className="flex flex-col overflow-hidden">
                  <span className="font-semibold truncate">
                    {user.username}
                  </span>
                  <span className="text-sm text-gray-400 truncate">
                    {user.email}
                  </span>
                </div>
              </div>
            ))}

            <button
              onClick={() => setShowUserList(false)}
              className="mt-6 w-full px-4 py-2 bg-red-400 hover:bg-red-700 rounded-lg font-semibold transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}