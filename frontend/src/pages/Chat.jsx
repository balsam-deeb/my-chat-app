import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import GroupsPanel from "../components/GroupsPanel";
// Components
import Sidebar from "../components/Sidebar";
import ContactList from "../components/ContactList";
import ChatWindow from "../components/ChatWindow";
import SettingsPanel from "../components/SettingsPanel";
import NotificationsPanel from "../components/NotificationsPanel";

export default function ChatPage() {
  const navigate = useNavigate();
  const socket = useRef();

  const [user, setUser] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState("");
  const [file, setFile] = useState(null);
  const [onlineStatus, setOnlineStatus] = useState({});
  const [isTyping, setIsTyping] = useState(false);
  const [currentSection, setCurrentSection] = useState("chat");
  const [showProfileInfo, setShowProfileInfo] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [audioBlob, setAudioBlob] = useState(null);
  const [notifications, setNotifications] = useState([]);

const clearAllNotifications = (newList = []) => {
  setNotifications(newList);
};
  const typingTimeoutRef = useRef(null);
  useEffect(() => {
    const fetchUser = async () => {
      const storedUser = JSON.parse(localStorage.getItem("chat-user"));
      if (!storedUser) return navigate("/");
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/users/profile/${storedUser._id}`
        );
        setUser(data);
      } catch (err) {
        console.error("User fetch failed:", err);
      }
    };

    fetchUser();
  }, [navigate]);

  useEffect(() => {
    if (!user) return;

    socket.current = io("http://localhost:5000");
    socket.current.emit("add-user", user._id);
    fetchContacts();

    socket.current.on("notification", (notif) => {
      setNotifications((prev) => [notif, ...prev]);
    });
    // const clearAllNotifications = () => setNotifications([]);
 
    socket.current.on("msg-receive", (data) =>
      setMessages((prev) => [...prev, { fromSelf: false, ...data }])
    );

    socket.current.on("user-online", (userId) =>
      setOnlineStatus((prev) => ({
        ...prev,
        [userId]: { isOnline: true, lastSeen: null },
      }))
    );

    socket.current.on("user-offline", (userId) =>
      setOnlineStatus((prev) => ({
        ...prev,
        [userId]: { isOnline: false, lastSeen: new Date().toISOString() },
      }))
    );

  socket.current.on("typing", ({ from }) => {
      if (currentChat && from === currentChat._id) {
        setIsTyping(true);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 3000);
      }
    });

    socket.current.on("stop-typing", ({ from }) => {
      if (currentChat && from === currentChat._id) setIsTyping(false);
    });

    return () => socket.current.disconnect();
  }, [user, currentChat]);
  
  const fetchContacts = async () => {
    try {
      const { data } = await axios.get(
        `http://localhost:5000/api/users/all/${user._id}`
      );
      setContacts(data);
      data.forEach((contact) => {
        socket.current.emit("check-status", contact._id, (status) => {
          if (status) {
            setOnlineStatus((prev) => ({ ...prev, [contact._id]: status }));
          }
        });
      });
      setLoadingContacts(false);
    } catch (err) {
      console.error("Contact fetch failed:", err);
      setLoadingContacts(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/messages/getmsg",
        {
          from: user._id,
          to: currentChat._id,
        }
      );

      setMessages(
        data.map((m) => ({
          fromSelf: m.from === user._id,
          message: m.message,
          file: m.file || null,
          type: m.file?.type || "text",
          createdAt: m.createdAt,
        }))
      );
    } catch (err) {
      console.error("Message fetch failed:", err);
    }
  };

  useEffect(() => {
    if (currentChat) fetchMessages();
  }, [currentChat]);

  const sendMessage = async () => {
    if (!msg.trim() && !file) return;
    try {
      let payload = {
        from: user._id,
        to: currentChat._id,
        message: msg,
        createdAt: new Date().toISOString(),
      };

      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        const { data } = await axios.post(
          "http://localhost:5000/api/upload",
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        payload.message = data.fileUrl;
        payload.file = { url: data.fileUrl, type: data.fileType };
        setFile(null);
      }

      await axios.post("http://localhost:5000/api/messages/addmsg", payload);
      socket.current.emit("send-msg", payload);
      setMessages((prev) => [...prev, { fromSelf: true, ...payload }]);
      setMsg("");
    } catch (err) {
      console.error("Send failed:", err);
    }
  };

 const handleTyping = (e) => {
    setMsg(e.target.value);
    socket.current.emit("typing", { to: currentChat._id, from: user._id });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.current.emit("stop-typing", {
        to: currentChat._id,
        from: user._id,
      });
    }, 2500);
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) setFile(e.target.files[0]);
  };
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = []; 

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" }); 
        setAudioBlob(blob);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      toast("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const resetRecording = () => {
    setRecordedChunks([]);
    setAudioBlob(null);
    setIsRecording(false);
  };

  const sendVoiceMessage = async () => {
    if (!audioBlob || !currentChat || !user) return;

    try {
     
      const formData = new FormData();
      formData.append("file", audioBlob, "voice.webm");

    
      const { data } = await axios.post("http://localhost:5000/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      
      const payload = {
        from: user._id,
        to: currentChat._id,
        message: "", 
        file: {
          url: data.url,
          type: "voice",
          name: "voice.webm",
          size: audioBlob.size,
        },
        delivered: false,
        read: false,
        createdAt: new Date().toISOString()
      };

    
      socket.current.emit("send-msg", payload);

    
      setMessages((prev) => [...prev, { fromSelf: true, ...payload }]);

      
      resetRecording();
    } catch (err) {
      console.error(" Failed to send audio:", err);
    }
  };
  
  

  const handleLogout = () => {
    if (socket.current) {
      socket.current.disconnect();
    }
    localStorage.removeItem("chat-user");
    navigate("/");
  };

  const toggleProfileInfo = (force = null) => {
    setShowProfileInfo((prev) => (force !== null ? force : !prev));
  };

  const renderLastSeen = (userId) => {
    const status = onlineStatus[userId];
    if (!status || status.isOnline || !status.lastSeen) return null;
    return new Date(status.lastSeen).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const [loadingContacts, setLoadingContacts] = useState(true);
  if (loadingContacts)
    return (
     <div className="h-screen w-screen bg-[url('/images/cloud-computing-illustration-technology.jpg')] bg-cover bg-center flex items-center justify-center px-4 py-8">
        <div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-3xl shadow-2xl p-8 text-white flex items-center space-x-3 animate-pulse">
           <span className="inline-block w-4 h-4 rounded-full bg-red-400 animate-ping"></span>
          <span className="text-lg font-semibold">Loading contacts...</span>
        </div>
      </div>
    );
const setCurrentChatFromNotification = (senderId) => {
  const contact = contacts.find((c) => c._id === senderId);
  if (contact) {
    setCurrentChat(contact);
    setCurrentSection("chat");
  } else {
    console.warn("🚫 User is not in contact list");
  }
};
  return (
    <div className="h-screen w-screen flex bg-[url('/images/bg.jpg')] bg-cover bg-center relative">
      <Sidebar
        user={user}
        currentSection={currentSection}
        setCurrentSection={setCurrentSection}
        handleLogout={handleLogout}
        socket={socket.current}
        notificationsCount={notifications.length}
/>


       <div className="flex flex-1 ml-28 mr-5 my-8">
       
        {currentSection === "groups" ? (
          <GroupsPanel
            userId={user._id}
            setCurrentChat={setCurrentChat}
            setCurrentSection={setCurrentSection}
          />
        ) : (
          <ContactList
            contacts={contacts}
            currentChat={currentChat}
            setCurrentChat={setCurrentChat}
            setCurrentSection={setCurrentSection}
            toggleProfileInfo={toggleProfileInfo}
            renderStatusIndicator={(userId) =>
              onlineStatus[userId]?.isOnline ? (
                <span
                  className="inline-block w-2 h-2 bg-red-400 rounded-full ml-2"
                  title="Online"
                />
              ) : null
            }
          />
        )}

        {/* Center Panel */}
        {currentSection === "chat" && currentChat && (
          <ChatWindow
            user={user}
            currentChat={currentChat}
            messages={messages}
            isTyping={isTyping}
            renderLastSeen={renderLastSeen}
            showProfileInfo={showProfileInfo}
            toggleProfileInfo={toggleProfileInfo}
            msg={msg}
            setMsg={setMsg}
            onSendMessage={sendMessage}
            onSendVoiceMessage={sendVoiceMessage}
            onRecordStart={startRecording}
            onRecordStop={stopRecording}
            onRecordingReset={resetRecording}
            isRecording={isRecording}
            audioBlob={audioBlob}
            onFileChange={handleFileChange}
            onEmojiClick={(emoji) => setMsg((prev) => prev + emoji.emoji)}
            setMessages={setMessages}
             onTyping={handleTyping}
          />
        )}

        {currentSection === "settings" && <SettingsPanel />}
         {currentSection === "notifications" && (
        <NotificationsPanel
  socket={socket.current}
  notifications={notifications}
  clearAll={clearAllNotifications}
  setCurrentChatFromNotification={setCurrentChatFromNotification}
/>
)}
      </div>
    </div>
  );
    
}
