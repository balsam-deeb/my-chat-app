import { useState } from "react";
import { Plus, Paperclip, Mic, Send, Trash2 } from "lucide-react";
import EmojiPicker from "emoji-picker-react";

export default function MessageInput({
  msg,
  setMsg,
  onSendMessage,
  onSendVoiceMessage,
  onRecordStart,
  onRecordStop,
  onRecordingReset,
  isRecording,
  audioBlob,
  onFileChange,
  onEmojiClick,
  onTyping 
}) {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null); 


  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    onFileChange(e); 
  };

const handleEmojiClick = (emojiData) => {
  const emoji = emojiData.emoji;
  setMsg((prev) => prev + emoji);
};

  const handleSendMessage = () => {
    onSendMessage();
    setSelectedFile(null); 
  };

  return (
    <div className="flex items-center gap-3 bg-white rounded-full px-4 py-2 border border-gray-300 shadow-sm mt-2 relative">
      {/* <button
        className="p-2 rounded-full hover:bg-red-400 hover:text-white"
        title="إضافة"
      >
        <Plus className="w-5 h-5 text-black" />
      </button> */}

      <button
        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
        className="p-2 rounded-full hover:bg-red-400 hover:text-white"
        type="button"
        title="Emoji"
      >❤️
      </button>

      {showEmojiPicker && (
        <div className="absolute bottom-full mb-2 left-12 z-50">
          <EmojiPicker onEmojiClick={handleEmojiClick} />

        </div>
      )}

      <input
        type="text"
        placeholder="Write message..."
        value={msg}
         onChange={(e) => {
        setMsg(e.target.value);
        onTyping && onTyping(e); 
          }}
        onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
        className="flex-1 bg-transparent border-none focus:outline-none text-black"
      />

      <input
        type="file"
        id="fileInput"
        className="hidden"
        onChange={handleFileChange} 
      />
      <label
        htmlFor="fileInput"
        title="Attach file"
        className="cursor-pointer p-2 hover:bg-violet-500 hover:text-white rounded-full transition-colors"
      >
        <Paperclip className="w-5 h-5 text-black" />
      </label>

      {!audioBlob ? (
        <button
          onClick={isRecording ? onRecordStop : onRecordStart}
          className={`p-2 rounded-full transition-colors ${
            isRecording
               ? "bg-violet-200 text-violet-700 animate-pulse"
            : "hover:bg-violet-500 hover:text-white"
          }`}
          title={isRecording ? "Stop recording" : "Record audio"}
        >
          <Mic className="w-5 h-5 text-black" />
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <audio controls src={URL.createObjectURL(audioBlob)} className="h-8" />
          <button
            onClick={onSendVoiceMessage}
             className="p-2 bg-violet-600 text-white rounded-full hover:bg-violet-700 transition-colors"
            title="Send voice"
          >
            <Send className="w-5 h-5" />
          </button>
          <button
            onClick={onRecordingReset}
            className="p-2 rounded-full hover:bg-gray-200 text-gray-600 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      )}

      {(msg.trim() || selectedFile) && (
        <button
          onClick={handleSendMessage}
          className="p-2 bg-violet-600 text-white rounded-full hover:bg-violet-700 transition-colors"
        >
          <Send className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
