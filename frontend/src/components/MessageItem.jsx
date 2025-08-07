// import React, { useState } from "react";
// import { Check, CheckCheck } from "lucide-react";
// import axios from "axios";
// import { toast } from "react-toastify";
// import { translateText } from "../utils/translate";

// export default function MessageItem({   message,
//   setMessages,
//   editingMsgId,
//   setEditingMsgId,
//   currentChat }) {
//   const [translated, setTranslated] = useState(null);
//   const [loading, setLoading] = useState(false);
//   // const [editingMsgId, setEditingMsgId] = useState(null);
//   const [editText, setEditText] = useState("");
//   const [openMsgMenuId, setOpenMsgMenuId] = useState(null);
//   const [justEditedId, setJustEditedId] = useState(null);

//   const isSelf = message.fromSelf;
//   const time = new Date(message.createdAt).toLocaleTimeString([], {
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// const renderContent = () => {
//     if (message.file && message.file.url) {
//       const fileUrl = message.file.url;
//       const mime = message.file.type || "";

//       if (mime === "image") {
//         return <img src={fileUrl} alt="sent" className="max-w-xs rounded shadow-md" />;
//       }

//       if (mime === "video") {
//         return (
//           <video controls className="max-w-xs rounded shadow-md">
//             <source src={fileUrl} type="video/mp4" />
//             متصفحك لا يدعم عرض الفيديو
//           </video>
//         );
//       }

//       if (mime === "audio" || mime === "voice") {
//         return (
//           <audio controls className="w-48 mt-2 bg-white rounded-lg">
//             <source src={fileUrl} type="audio/mpeg" />
//             متصفحك لا يدعم تشغيل الصوت
//           </audio>
//         );
//       }

//       if (mime === "document") {
//         return (
//           <a
//             href={fileUrl}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="text-blue-700 underline block mt-1"
//           >
//             📄 فتح الملف
//           </a>
//         );
//       }

//       // fallback لأي نوع غير معروف
//       return (
//         <a
//           href={fileUrl}
//           target="_blank"
//           rel="noopener noreferrer"
//           className="text-blue-700 underline block mt-1"
//         >
//           📁 فتح مرفق غير معروف
//         </a>
//       );
//     }

//     return <span>{message.message}</span>;
//   };
// const handleEditMessage = async (id) => {
//   if (!id) {
//     console.error("⛔ No ID provided to handleEditMessage!");
//     return;
//   }

//   try {
//     const res = await axios.put(
//       `http://localhost:5000/api/messages/edit/${id}`,
//       { newText: editText }
//     );

//     const updated = res.data.message;

//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg._id === id
//           ? {
//               ...msg,
//               message: updated.message,
//               editedAt: updated.editedAt,
//             }
//           : msg
//       )
//     );

//     setEditingMsgId(null);
//     toast.success("✅ Message updated!");
//   } catch (err) {
//     console.error("❌ Edit failed:", err);
//     toast.error("Editing failed");
//   }
// };

//   const handleDeleteMessage = async (id) => {
//     try {
//      await axios.delete(`http://localhost:5000/api/messages/delete/${id}`);
//       setMessages((prev) => prev.filter((msg) => msg._id !== id));
//       toast.success("🗑️ Message deleted!");
//       setOpenMsgMenuId(null);
//     } catch (err) {
//       toast.error("Deleting failed");
//     }
//     console.log("Deleting ID:", id);
//     console.log("💬 message received:", message);
//     console.log("💬 Full message from props:", message);
//   };

//   const handleTranslate = async () => {
//     setLoading(true);
//     const result = await translateText(message.message, "en");
//     setTranslated(result);
//     setLoading(false);
//   };

//   const renderMessageContent = () => {
//     if (editingMsgId === message._id) {
//       return (
//         <div>
//           <input
//             className="w-full px-2 py-1 border rounded text-black"
//             value={editText}
//             onChange={(e) => setEditText(e.target.value)}
//           />
//           <div className="flex gap-2 mt-2">
//            <button
//   className="text-xs bg-purple-500 text-white px-3 py-1 rounded shadow hover:bg-purple-600"
//   onClick={() => {
//     console.log("Save clicked with message ID:", message._id);
//     handleEditMessage(message._id);
//   }}
// >
//   Save
// </button>
//             <button
//               className="text-xs bg-gray-300 text-black px-3 py-1 rounded shadow hover:bg-gray-400"
//               onClick={() => setEditingMsgId(null)}
//             >
//               Cancel
//             </button>
//           </div>
//         </div>
//       );
//     }

//     return (
//       <div>
//         <div className="flex justify-between items-start gap-2">
//           <span>{message.message}</span>

//         </div>

//         {translated && (
//           <p className="text-xs italic text-white/80 mt-1">{translated}</p>
//         )}

//         {message.editedAt && (
//           <p className="text-[10px] italic text-white/50 mt-1">(edited)</p>
//         )}
//       </div>
//     );
//   };
//  const baseClasses = `
//     relative
//     w-full sm:w-fit
//     sm:max-w-[75%] md:max-w-[60%]
//     px-3 sm:px-4
//     py-2 sm:py-3
//     rounded-2xl
//     shadow-sm
//     transition-colors duration-200
//   `;

//   // عندما يكون المرسل نفسُك
//   const selfClasses = `
//     bg-red-500 text-white self-end
//     rounded-br-none
//     hover:bg-red-600
//   `;

//   // عندما يكون المرسل غيرك
//   const otherClasses = `
//     bg-white text-black self-start
//     rounded-bl-none
//     border border-gray-200
//     hover:bg-gray-100
//   `;
//   return (
//     <div
//       className={`
//         ${baseClasses}
//         ${isSelf ? selfClasses : otherClasses}
//         ${justEditedId === message._id ? "animate-glow" : ""}
//         flex flex-col
//       `}
//     >
//       {isSelf && (
//         <button
//           className="absolute top-2 right-2 text-gray-400 hover:text-black p-1"
//           onClick={() =>
//             setOpenMsgMenuId((prev) =>
//               prev === message._id ? null : message._id
//             )
//           }
//         >
//           {/* <MoreVertical className="w-5 h-5" /> */}
//         </button>
//       )}

//       {openMsgMenuId === message._id && isSelf && (
//         <div className="absolute right-0 top-10 z-10 bg-white text-black text-sm rounded-lg shadow-lg p-2 w-36">
//           <button
//             className="block w-full text-left px-2 py-1 hover:bg-gray-100 rounded"
//             onClick={() => {
//               setEditingMsgId(message._id);
//               setEditText(message.message);
//               setOpenMsgMenuId(null);
//             }}
//           >
//             ✏️ Edit
//           </button>
//           <button
//             className="block w-full text-left px-2 py-1 hover:bg-red-100 text-red-600 rounded"
//             onClick={() => handleDeleteMessage(message._id)}
//           >
//             🗑️ Delete
//           </button>
//           <button
//             className="block w-full text-left px-2 py-1 hover:bg-green-100 text-green-600 rounded"
//             onClick={() => {
//               setOpenMsgMenuId(null);
//               handleTranslate();
//             }}
//           >
//             🌐 Translate
//           </button>
//         </div>
//       )}

//       <div className="mt-1">
//         {renderMessageContent()}
//       </div>

//       <div className="mt-2 flex justify-end items-center gap-2 text-xs text-current">
//         <span>{time}</span>
//         {isSelf && message.status && (
//           <CheckCheck
//             className={`w-4 h-4 ${
//               message.status === "read" ? "text-blue-500" : "text-gray-400"
//             }`}
//           />
//         )}
//       </div>
//     </div>
//   );
// }
import { useState } from "react";
import { CheckCheck, Check } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import { translateText } from "../utils/translate";

export default function MessageItem({
  message,
  setMessages,
  editingMsgId,
  setEditingMsgId,
  currentChat,
}) {
  const isSelf = message.fromSelf;
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const [translated, setTranslated] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editText, setEditText] = useState("");
  const [openMsgMenuId, setOpenMsgMenuId] = useState(null);
// const [justEditedId, setJustEditedId] = useState(null);
  const handleEditMessage = async (id) => {
    try {
      const res = await axios.put(
        `http://localhost:5000/api/messages/edit/${id}`,
        { newText: editText }
      );
      const updated = res.data.message;
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === id
            ? { ...msg, message: updated.message, editedAt: updated.editedAt }
            : msg
        )
      );
      toast.success("✅ Message updated!");
      setEditingMsgId(null);
    } catch (err) {
      toast.error("Editing failed");
      console.error("Edit error:", err);
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/messages/delete/${id}`);
      setMessages((prev) => prev.filter((msg) => msg._id !== id));
      setOpenMsgMenuId(null);
      toast.success("🗑️ Message deleted!");
    } catch (err) {
      toast.error("Deleting failed");
      console.error("Delete error:", err);
    }
  };

  const handleTranslate = async () => {
    setLoading(true);
    const result = await translateText(message.message, "en");
    setTranslated(result);
    setLoading(false);
  };

  const renderContent = () => {
    if (editingMsgId === message._id) {
      return (
        <div>
          <input
            className="w-full px-2 py-1 border rounded text-black"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
          />
          <div className="flex gap-2 mt-2">
            <button
              className="text-xs bg-purple-500 text-white px-3 py-1 rounded shadow hover:bg-purple-600"
              onClick={() => handleEditMessage(message._id)}
            >
              Save
            </button>
            <button
              className="text-xs bg-gray-300 text-black px-3 py-1 rounded shadow hover:bg-gray-400"
              onClick={() => setEditingMsgId(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      );
    }

    if (message.file?.url) {
      const { url: fileUrl, type: mime = "" } = message.file;

      if (mime === "image") {
        return <img src={fileUrl} alt="sent" className="max-w-xs rounded shadow-md" />;
      }
      if (mime === "video") {
        return (
          <video controls className="max-w-xs rounded shadow-md">
            <source src={fileUrl} type="video/mp4" />
          </video>
        );
      }
      if (mime === "audio" || mime === "voice") {
        return (
          <audio controls className="w-48 mt-2 bg-white rounded-lg">
            <source src={fileUrl} type="audio/mpeg" />
          </audio>
        );
      }
      if (mime === "document") {
        return (
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-700 underline block mt-1"
          >
            📄 فتح الملف
          </a>
        );
      }

      return (
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700 underline block mt-1"
        >
          📁 فتح مرفق غير معروف
        </a>
      );
    }

    return (
      <div>
        <span>{message.message}</span>
        {translated && (
          <p className="text-xs italic text-white/80 mt-1">{translated}</p>
        )}
        {message.editedAt && (
          <p className="text-[10px] italic text-white/50 mt-1">(edited)</p>
        )}
      </div>
    );
  };

  return (
    <div
      className={`relative max-w-[60%] px-4 py-3 rounded-2xl shadow-md ${
        isSelf
          ? "bg-purple-600 text-white self-end rounded-br-none"
          : "bg-gray-200 text-black self-start rounded-bl-none"
      }`}
    >
      {/* اسم المرسل داخل الجروب */}
      {message.group && !isSelf && (
        <div className="text-xs font-semibold text-blue-700 mb-1">
          {message.from?.username || "عضو مجهول"}
        </div>
      )}

      {/* زر القائمة */}
      {isSelf && (
        <button
          className="absolute top-2 right-2 text-gray-400 hover:text-black p-1"
          onClick={() =>
            setOpenMsgMenuId((prev) =>
              prev === message._id ? null : message._id
            )
          }
        >
       ...
        </button>
      )}

      {/* محتوى الرسالة */}
      {renderContent()}

      {/* قائمة الأدوات */}
      {openMsgMenuId === message._id && isSelf && (
        <div className="absolute right-0 top-10 z-10 bg-white text-black text-sm rounded-lg shadow-lg p-2 w-36">
          <button
            className="block w-full text-left px-2 py-1 hover:bg-gray-100 rounded"
            onClick={() => {
              setEditingMsgId(message._id);
              setEditText(message.message);
              setOpenMsgMenuId(null);
            }}
          >
            ✏️ Edit
          </button>
          <button
            className="block w-full text-left px-2 py-1 hover:bg-red-100 text-red-600 rounded"
            onClick={() => handleDeleteMessage(message._id)}
          >
            🗑️ Delete
          </button>
          <button
            className="block w-full text-left px-2 py-1 hover:bg-green-100 text-green-600 rounded"
            onClick={() => {
              setOpenMsgMenuId(null);
              handleTranslate();
            }}
          >
            🌐 Translate
          </button>
        </div>
      )}

      {/* الوقت و العلامات */}
      <div className="text-xs mt-2 flex justify-end items-center gap-1">
        <span>{time}</span>
        {isSelf && (
          <span className="ml-1 flex items-center gap-1">
            {message.read ? (
              <CheckCheck className="w-3 h-3 text-blue-600" />
            ) : message.delivered ? (
              <CheckCheck className="w-3 h-3 text-white" />
            ) : (
              <Check className="w-3 h-3 text-white" />
            )}
          </span>
        )}
      </div>
    </div>
  );
}
