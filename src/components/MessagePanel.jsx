import React, { useRef, useEffect } from "react";
import {
  Users,
  Phone,
  Video,
  MoreVertical,
  MessageSquare,
  Paperclip,
  Smile,
  Send,
  CheckCheck,
} from "lucide-react";

const TYPING_DEBOUNCE_MS = 400;

function MessagePanel({
  selectedRoom,
  messages,
  loadingMessages,
  currentUserId,
  messageInput,
  setMessageInput,
  handleSendMessage,
  roomDisplayName = "",
  onlineUserIds = [],
  typingUsers = {},
  socketConnected = false,
  onTyping,
  onTypingStop,
}) {
  const typingTimerRef = useRef(null);

  const handleInputChange = (e) => {
    setMessageInput(e.target.value);
    if (onTyping) {
      clearTimeout(typingTimerRef.current);
      onTyping();
      typingTimerRef.current = setTimeout(() => {
        if (onTypingStop) onTypingStop();
      }, TYPING_DEBOUNCE_MS);
    }
  };

  const handleBlur = () => {
    clearTimeout(typingTimerRef.current);
    if (onTypingStop) onTypingStop();
  };

  useEffect(() => {
    return () => clearTimeout(typingTimerRef.current);
  }, []);

  const onlineCount = onlineUserIds.filter(
    (id) => String(id) !== String(currentUserId)
  ).length;
  const typingNames = Object.entries(typingUsers)
    .filter(([id]) => String(id) !== String(currentUserId))
    .map(([, name]) => name);

  return selectedRoom ? (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-50">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 flex-shrink-0 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <div className="relative flex-shrink-0">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white text-lg shadow ${
                  selectedRoom.isGroup ? "bg-violet-600" : "bg-blue-600"
                }`}
              >
                {selectedRoom.isGroup ? (
                  <Users size={24} />
                ) : (
                  (roomDisplayName || "?").charAt(0).toUpperCase()
                )}
              </div>
              {onlineCount > 0 && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold text-slate-900 truncate text-xl">
                {roomDisplayName || "Chat"}
              </h2>
              <p className="text-sm text-slate-500 flex items-center gap-2 mt-0.5">
                {socketConnected ? (
                  onlineCount > 0 ? (
                    <>
                      <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                      {onlineCount === 1
                        ? "Recipient online"
                        : `${onlineCount} people online`}
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 bg-slate-400 rounded-full" />
                      Offline
                    </>
                  )
                ) : (
                  <span className="text-amber-600">Connecting…</span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
              aria-label="Call"
            >
              <Phone size={20} />
            </button>
            <button
              type="button"
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
              aria-label="Video"
            >
              <Video size={20} />
            </button>
            <button
              type="button"
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
              aria-label="More"
            >
              <MoreVertical size={20} />
            </button>
          </div>
        </div>
        {typingNames.length > 0 && (
          <p className="text-sm text-slate-500 mt-2 flex items-center gap-1.5">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            {typingNames.join(", ")} typing…
          </p>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {loadingMessages ? (
          <div className="flex justify-center items-center h-full">
            <div className="w-10 h-10 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex justify-center items-center h-full">
            <div className="text-center">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare size={48} className="text-blue-600" />
              </div>
              <p className="text-slate-900 font-bold text-lg mb-1">
                No messages yet
              </p>
              <p className="text-slate-500 text-sm">
                Send a message to start the conversation
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => {
            const senderId = msg.sender?._id?.toString?.() ?? msg.sender?.userId ?? msg.sender;
            const isCurrentUser = String(senderId) === String(currentUserId);
            const prevSenderId =
              messages[index - 1]?.sender?._id?.toString?.() ??
              messages[index - 1]?.sender?.userId;
            const showAvatar =
              index === 0 || String(prevSenderId) !== String(senderId);
            const displayName =
              msg.sender?.username ?? msg.sender?.email ?? "Unknown";

            return (
              <div
                key={msg._id}
                className={`flex ${
                  isCurrentUser ? "justify-end" : "justify-start"
                } gap-3`}
              >
                {!isCurrentUser && showAvatar && (
                  <div className="w-10 h-10 rounded-xl bg-slate-600 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                {!isCurrentUser && !showAvatar && (
                  <div className="w-10 flex-shrink-0" />
                )}
                <div
                  className={`max-w-[75%] flex flex-col ${
                    isCurrentUser ? "items-end" : "items-start"
                  }`}
                >
                  {showAvatar && !isCurrentUser && (
                    <span className="text-xs font-semibold text-slate-600 mb-1 px-1">
                      {displayName}
                    </span>
                  )}
                  <div
                    className={`px-4 py-2.5 rounded-2xl shadow ${
                      isCurrentUser
                        ? "bg-blue-600 text-white rounded-br-md"
                        : "bg-white text-slate-900 rounded-bl-md border border-slate-200"
                    }`}
                  >
                    <p className="text-sm leading-relaxed break-words">
                      {msg.content}
                    </p>
                  </div>
                  <div
                    className={`flex items-center gap-1.5 mt-1 px-1 ${
                      isCurrentUser ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <span className="text-xs text-slate-400">
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </span>
                    {isCurrentUser && (
                      <CheckCheck size={14} className="text-blue-500" />
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-200 flex-shrink-0 bg-white">
        <div className="flex items-end gap-3 rounded-2xl px-4 py-3 bg-white border border-slate-200 shadow-sm">
          <button
            type="button"
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition"
            aria-label="Attach"
          >
            <Paperclip size={20} />
          </button>
          <textarea
            value={messageInput}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 bg-transparent resize-none outline-none text-slate-900 placeholder-slate-400 text-sm min-h-[40px] max-h-28 py-2"
          />
          <button
            type="button"
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition"
            aria-label="Emoji"
          >
            <Smile size={20} />
          </button>
          <button
            type="button"
            onClick={handleSendMessage}
            disabled={!messageInput.trim()}
            className={`p-3 rounded-xl transition shadow ${
              messageInput.trim()
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
            aria-label="Send"
          >
            <Send size={20} />
          </button>
        </div>
        <p className="text-xs text-slate-400 mt-2 text-center">
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  ) : (
    <div className="flex-1 flex items-center justify-center bg-slate-50">
      <div className="text-center px-6">
        <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <MessageSquare size={64} className="text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Your conversations
        </h2>
        <p className="text-slate-500">
          Select a chat from the list or start a new one from Users
        </p>
      </div>
    </div>
  );
}

export default MessagePanel;
