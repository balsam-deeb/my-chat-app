import MessageItem from "./MessageItem";
import { useRef,useEffect } from "react";

export default function MessageList({ messages,
    setMessages
    ,currentChat
 ,  editingMsgId,
  setEditingMsgId, }) {
    const endOfMessagesRef = useRef(null);

  useEffect(() => {
    if (endOfMessagesRef.current) {
      endOfMessagesRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);
  return (
       <div className="flex-1 overflow-y-auto space-y-3 mb-4 flex flex-col scrollbar-thin scrollbar-thumb-red-400 scrollbar-track-white/10">
      {messages.map((msg, i) => (
      <MessageItem
        key={i}
  message={msg}
  setMessages={setMessages}
  editingMsgId={editingMsgId}
  setEditingMsgId={setEditingMsgId}
  currentChat={currentChat}
    />
      ))}
      <div ref={endOfMessagesRef} />
    </div>
  );
}
