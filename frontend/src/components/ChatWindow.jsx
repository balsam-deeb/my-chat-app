import { useState, useRef, useEffect } from "react";
import { MoreVertical, Phone, Video } from "lucide-react";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import ProfileInfo from "./ProfileInfo";
import axios from "axios";
import { socket } from "../hooks/useSocket.js";
import toast from "react-hot-toast";

export default function ChatWindow({
  user,
  currentChat,
  isTyping,
  renderLastSeen,
  showProfileInfo,
  toggleProfileInfo,
  onSendVoiceMessage,
  onRecordStart,
  onRecordStop,
  onRecordingReset,
  isRecording,
  audioBlob,
  onEmojiClick,
  onTyping,
}) {
  const [showSettings, setShowSettings] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const peerConnectionRef = useRef(null);
  const [selectedFileUrl, setSelectedFileUrl] = useState(null);
  const [selectedFileType, setSelectedFileType] = useState(null);
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const [editingMsgId, setEditingMsgId] = useState(null);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!currentChat?._id) return;

      try {
        const url =
          currentChat.type === "group"
            ? `http://localhost:5000/api/messages/group/${currentChat._id}`
            : "http://localhost:5000/api/messages/getmsg";

        const method = currentChat.type === "group" ? "get" : "post";
        const config = {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        };
        const payload =
          currentChat.type === "group"
            ? undefined
            : { from: user._id, to: currentChat._id };

        const { data } = await axios[method](url, payload, config);

        const enriched = data.map((msg) => ({
          ...msg,
          fromSelf: msg.from === user._id || msg.from?._id === user._id,
        }));
        setMessages(enriched);
      } catch (err) {
        console.error("Failed to fetch messages:", err.message);
      }
    };

    fetchMessages();
  }, [currentChat]);


  useEffect(() => {
    if (currentChat?.type === "group") {
      socket.emit("join-group", currentChat._id);
    }
  }, [currentChat]);

  
  useEffect(() => {
    socket.on("msg-receive", (msg) => {
      const enriched = { ...msg, fromSelf: false };
      setMessages((prev) => [...prev, enriched]);
    });

    socket.on("group-message-receive", (msg) => {
      if (msg.group === currentChat._id) {
        const enriched = {
          ...msg,
          fromSelf: msg.from === user._id || msg.from?._id === user._id,
        };
        setMessages((prev) => [...prev, enriched]);
      }
    });

    return () => {
      socket.off("msg-receive");
      socket.off("group-message-receive");
    };
  }, [currentChat]);



   const handleSendMessage = () => {
    if (!msg.trim() && !selectedFileUrl) return;

    const file = selectedFileUrl && selectedFileType
      ? { url: selectedFileUrl, type: selectedFileType }
      : null;

    const payload = {
      from: user._id,
      to: currentChat._id,
      message: msg,
      file,
      createdAt: new Date(),
    };

    const event = currentChat.type === "group" ? "send-group-message" : "send-msg";
    socket.emit(event, currentChat.type === "group"
      ? { groupId: currentChat._id, senderId: user._id, content: msg, file }
      : payload
    );

    setMessages((prev) => [...prev, { ...payload, fromSelf: true }]);

    setMsg("");
    setSelectedFileUrl(null);
    setSelectedFileType(null);
  };


  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const { data } = await axios.post("http://localhost:5000/api/upload", formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setSelectedFileUrl(data.url);
      setSelectedFileType(data.type);
    } catch (err) {
      console.error(" Failed to upload file:", err.message);
    }
  };

  const handleClearChat = async () => {
    try {
      await axios.post("http://localhost:5000/api/messages/clear", {
        from: user._id,
        to: currentChat._id
      });

      setMessages([]);
      toast("Conversation deleted successfully 🗑️");
    } catch (err) {
      console.error("❌ Failed to delete conversation:", err);
      toast("An error occurred while deleting the conversation.");
    } finally {
      setShowSettings(false);
    }
  };

  const handleBlockContact = () => {
    setBlocked(true);
    setShowSettings(false);
  };

  const handleUnblockContact = () => {
    setBlocked(false);
    setShowSettings(false);
  };

  const startCall = async (type = "voice") => {
    try {
      const mediaOptions =
        type === "video" ? { video: true, audio: true } : { audio: true };
      const stream = await navigator.mediaDevices.getUserMedia(mediaOptions);

      const peer = new RTCPeerConnection();
      peerConnectionRef.current = peer;

      stream.getTracks().forEach((track) => {
        peer.addTrack(track, stream);
      });

      peer.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("ice-candidate", {
            toUserId: currentChat._id,
            candidate: event.candidate,
          });
        }
      };

      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);

      socket.emit("call-user", {
        toUserId: currentChat._id,
        fromUserId: user._id,
        offer,
        type,
      });

      console.log(`📞 ${type === "video" ? " video call" : "voice call"}  started`);
    } catch (err) {
      console.error("❌ Error while starting the connection:", err);
    }
  };

  const handleVoiceCall = () => startCall("voice");
  const handleVideoCall = () => startCall("video");

  const avatarUrl = currentChat?.avatar?.data
    ? `data:${currentChat.avatar.contentType};base64,${currentChat.avatar.data}`
    : currentChat?.avatarUrl
      ? currentChat.avatarUrl.startsWith("data:image")
        ? currentChat.avatarUrl
        : `data:image/png;base64,${currentChat.avatarUrl}`
      : "./images/profile.jpg";

 return (
    <div className="flex flex-col md:flex-row flex-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-4 md:p-6 shadow-lg text-white overflow-hidden">
      <div className={`flex flex-col ${showProfileInfo ? "md:flex-[0.6]" : "flex-1"} w-full`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-white/20 pb-3 px-2 md:px-0">
          <div className="flex items-center gap-4 cursor-pointer" onClick={toggleProfileInfo}>
            <img
              src={avatarUrl}
              alt={currentChat.username || currentChat.name}
              className="w-12 h-12 md:w-14 md:h-14 rounded-full border-2 border-white/40 shadow-md hover:border-emerald-400 transition-all duration-200 object-cover"
            />
            <div>
              <h2 className="font-semibold text-white text-base md:text-lg">
                {currentChat.username || currentChat.name}
              </h2>
              {isTyping ? (
                <div className="flex items-center gap-2 text-sm text-emerald-300">
                  typing
                  <div className="dot-typing flex items-center gap-0.5">
                    <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-bounce"></span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-white/60">
                  {currentChat?.isOnline ? "Online" : renderLastSeen(currentChat._id)}
                </p>
              )}
            </div>
          </div>

          {/* Call + Settings */}
          <div className="flex items-center gap-2 relative">
            <button
              title="Voice call"
              onClick={handleVoiceCall}
              className="p-2 bg-white text-black rounded-full hover:bg-green-500 hover:text-white transition shadow"
            >
              <Phone className="w-4 h-4" />
            </button>
            <button
              title="Video call"
              onClick={handleVideoCall}
              className="p-2 bg-white text-black rounded-full hover:bg-blue-500 hover:text-white transition shadow"
            >
              <Video className="w-4 h-4" />
            </button>
            <MoreVertical
              className="cursor-pointer text-white p-2 rounded-full hover:bg-white/20 transition"
              onClick={() => setShowSettings((p) => !p)}
            />
            {showSettings && (
              <div className="absolute right-0 mt-2 bg-white text-black rounded-xl shadow-xl z-50 w-40">
                <button
                  onClick={handleClearChat}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-red-100"
                >
                  🧹 Clear Chat
                </button>
                {!blocked ? (
                  <button
                    onClick={handleBlockContact}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-red-100"
                  >
                    🚫 Block Contact
                  </button>
                ) : (
                  <button
                    onClick={handleUnblockContact}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-green-100"
                  >
                    ✅ Unblock Contact
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Attachment Preview */}
        {selectedFileUrl && (
          <div className="mb-4 p-2 bg-white/10 border border-white/30 rounded-lg">
            {selectedFileType === "image" && (
              <img src={selectedFileUrl} className="max-w-full rounded shadow" />
            )}
            {selectedFileType === "voice" && (
              <audio controls src={selectedFileUrl} className="w-full mt-2" />
            )}
            {selectedFileType === "video" && (
              <video controls src={selectedFileUrl} className="w-full mt-2 rounded" />
            )}
            {selectedFileType === "document" && (
              <a
                href={selectedFileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-300 underline block mt-2"
              >
                📄 Open file
              </a>
            )}
            <button
              onClick={() => {
                setSelectedFileUrl(null);
                setSelectedFileType(null);
              }}
              className="mt-2 text-red-300 hover:underline text-sm"
            >
              ❌ Remove attachment
            </button>
          </div>
        )}

        {/* Messages & Input */}
        {!blocked ? (
          <>
            <MessageList
              messages={messages}
              setMessages={setMessages}
              editingMsgId={editingMsgId}
              setEditingMsgId={setEditingMsgId}
              currentChat={currentChat}
            />
            <MessageInput
              user={user}
              currentChat={currentChat}
              msg={msg}
              setMsg={setMsg}
              onSendMessage={handleSendMessage}
              onSendVoiceMessage={onSendVoiceMessage}
              onRecordStart={onRecordStart}
              onRecordStop={onRecordStop}
              onRecordingReset={onRecordingReset}
              isRecording={isRecording}
              audioBlob={audioBlob}
              onFileChange={handleFileChange}
              onEmojiClick={onEmojiClick}
              onTyping={onTyping}
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-red-300 italic space-y-4">
            <p>This contact is blocked.</p>
            <button
              onClick={handleUnblockContact}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition"
            >
              Unblock Contact
            </button>
          </div>
        )}
      </div>

      {/* Profile Info Sidebar */}
      {showProfileInfo && (
        <ProfileInfo
          user={currentChat}
          renderLastSeen={renderLastSeen}
          onClose={toggleProfileInfo}
        />
      )}
    </div>
  );
}