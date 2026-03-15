import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Search,
  Users,
  MessageSquare,
  Plus,
} from "lucide-react";
import api from "../utils/axios";
import { useNavigate, useLocation } from "react-router-dom";
import MessagePanel from "./MessagePanel";
import { useAuth } from "../../context/auth";
import { initSocket, getSocket } from "../utils/socket";

const Home = () => {
  const { user } = useAuth();
  const currentUserId = user?.userId;

  const [chatRooms, setChatRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState({});
  const [unreadCounts, setUnreadCounts] = useState({});
  const [roomOnlineUserIds, setRoomOnlineUserIds] = useState({});
  const prevRoomIdRef = useRef(null);

  const navigate = useNavigate();

  const toRoomId = (id) => id?.toString?.() || id;
  const location = useLocation();

  const getRoomDisplayName = useCallback(
    (room) => {
      if (room.name) return room.name;
      if (!room.members || room.members.length === 0) return "Unknown";
      const otherMember = room.members.find(
        (m) => String(m._id) !== String(currentUserId)
      );
      return otherMember?.username || "Unknown";
    },
    [currentUserId]
  );

  useEffect(() => {
    if (!location.state?.roomId || chatRooms.length === 0) return;
    const room = chatRooms.find((r) => r._id === location.state.roomId);
    if (room) selectRoom(room);
  }, [chatRooms, location.state]);

  const fetchChatRooms = useCallback(async () => {
    try {
      const res = await api.get("/chat-room");
      setChatRooms(res.data.rooms || []);
    } catch (err) {
      if (err.response?.status === 401) navigate("/", { replace: true });
    } finally {
      setLoadingRooms(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchChatRooms();
  }, [fetchChatRooms]);

  const fetchMessages = useCallback(
    async (roomId) => {
      setLoadingMessages(true);
      try {
        const res = await api.get(`/chats/${roomId}`);
        setMessages(res.data.messages || []);
      } catch (err) {
        if (err.response?.status === 401) navigate("/", { replace: true });
      } finally {
        setLoadingMessages(false);
      }
    },
    [navigate]
  );

  const selectRoom = useCallback(
    (room) => {
      setSelectedRoom(room);
      fetchMessages(room._id);
      setUnreadCounts((prev) => ({
        ...prev,
        [toRoomId(room._id)]: 0,
      }));
    },
    [fetchMessages]
  );

  const handleSendMessage = useCallback(async () => {
    if (!messageInput.trim() || !selectedRoom) return;
    const content = messageInput.trim();
    setMessageInput("");
    try {
      const res = await api.post("/chats/send", {
        chatRoomId: selectedRoom._id,
        content,
      });
      const newMsg = res.data.message;
      setMessages((prev) =>
        prev.some((m) => m._id === newMsg._id) ? prev : [...prev, newMsg]
      );
    } catch (err) {
      setMessageInput(content);
      if (err.response?.status === 401) navigate("/", { replace: true });
    }
  }, [messageInput, selectedRoom, navigate]);

  useEffect(() => {
    if (!currentUserId) return;
    const socket = initSocket();
    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    if (socket.connected) setSocketConnected(true);
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission();
    }
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [currentUserId]);

  // Join all rooms so we receive message:new and room:online for every chat
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !chatRooms.length) return;
    chatRooms.forEach((room) => {
      const rId = toRoomId(room._id);
      if (rId) socket.emit("room:join", rId);
    });
    return () => {
      chatRooms.forEach((room) => {
        const rId = toRoomId(room._id);
        if (rId) socket.emit("room:leave", rId);
      });
    };
  }, [chatRooms]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onMessageNew = (msg) => {
      const msgRoomId = msg.chatRoom?.toString?.() || msg.chatRoom;
      const isSelected =
        selectedRoom &&
        (toRoomId(selectedRoom._id) === msgRoomId);

      if (isSelected) {
        setMessages((prev) =>
          prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
        );
        return;
      }

      setUnreadCounts((prev) => ({
        ...prev,
        [msgRoomId]: (prev[msgRoomId] || 0) + 1,
      }));

      const senderName =
        msg.sender?.username || msg.sender?.email || "Someone";
      const preview = typeof msg.content === "string" ? msg.content.slice(0, 50) : "";
      if (preview.length < (msg.content?.length || 0)) {
        // truncated
      }
      try {
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          new Notification(`${senderName}`, {
            body: preview || "New message",
            icon: "/favicon.ico",
          });
        }
      } catch (_) {}
      const prevTitle = document.title;
      document.title = `(1) ${prevTitle.replace(/^\(\d+\)\s*/, "")}`;
      setTimeout(() => {
        document.title = prevTitle;
      }, 2000);
    };

    const onRoomOnline = ({ roomId, userIds }) => {
      if (!roomId) return;
      setRoomOnlineUserIds((prev) => ({
        ...prev,
        [roomId]: userIds || [],
      }));
    };

    const onTypingUser = ({ roomId, userId, username }) => {
      if (
        !selectedRoom ||
        !roomId ||
        toRoomId(selectedRoom._id) !== roomId
      )
        return;
      setTypingUsers((prev) => ({ ...prev, [userId]: username }));
    };

    const onTypingStop = ({ roomId, userId }) => {
      if (
        !selectedRoom ||
        !roomId ||
        toRoomId(selectedRoom._id) !== roomId
      )
        return;
      setTypingUsers((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    };

    socket.on("message:new", onMessageNew);
    socket.on("room:online", onRoomOnline);
    socket.on("typing:user", onTypingUser);
    socket.on("typing:stop", onTypingStop);

    return () => {
      socket.off("message:new", onMessageNew);
      socket.off("room:online", onRoomOnline);
      socket.off("typing:user", onTypingUser);
      socket.off("typing:stop", onTypingStop);
      setTypingUsers({});
    };
  }, [selectedRoom]);

  const currentRoomOnlineUserIds =
    roomOnlineUserIds[toRoomId(selectedRoom?._id)] || [];
  const othersOnline = currentRoomOnlineUserIds.filter(
    (id) => String(id) !== String(currentUserId)
  );

  const handleTyping = useCallback(() => {
    const socket = getSocket();
    if (!socket || !selectedRoom) return;
    socket.emit("typing:start", selectedRoom._id?.toString?.() || selectedRoom._id);
  }, [selectedRoom]);

  const handleTypingStop = useCallback(() => {
    const socket = getSocket();
    if (!socket || !selectedRoom) return;
    socket.emit("typing:stop", selectedRoom._id?.toString?.() || selectedRoom._id);
  }, [selectedRoom]);

  const filteredRooms = chatRooms.filter((room) =>
    getRoomDisplayName(room).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const roomDisplayName = selectedRoom ? getRoomDisplayName(selectedRoom) : "";

  return (
    <div className="flex h-screen w-screen bg-slate-100 overflow-hidden">
      <div className="w-96 bg-white flex flex-col flex-shrink-0 shadow-xl border-r border-slate-200">
        <div className="p-6 border-b border-slate-200 flex-shrink-0 bg-white">
          <div className="flex items-center justify-between mb-5">
            <h1 className="text-2xl font-black text-slate-900">Messages</h1>
            <button
              type="button"
              className="p-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white transition-all duration-200 hover:scale-105 shadow-lg"
              aria-label="New chat"
            >
              <Plus size={22} />
            </button>
          </div>
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 placeholder-slate-500 font-medium"
            />
          </div>
          {!socketConnected && (
            <p className="mt-2 text-xs text-amber-600 font-medium flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              Reconnecting…
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {loadingRooms ? (
            <div className="flex justify-center items-center h-48">
              <div className="w-10 h-10 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 p-6 text-slate-500">
              <MessageSquare size={48} className="mb-3 opacity-40" />
              <p className="text-center font-medium">
                {searchQuery ? "No conversations found" : "No chats yet"}
              </p>
              <p className="text-sm mt-1 text-slate-400">
                Start a chat from the Users tab
              </p>
            </div>
          ) : (
            filteredRooms.map((room) => {
              const name = getRoomDisplayName(room);
              const isSelected = selectedRoom?._id === room._id;
              return (
                <div
                  key={room._id}
                  role="button"
                  tabIndex={0}
                  onClick={() => selectRoom(room)}
                  onKeyDown={(e) => e.key === "Enter" && selectRoom(room)}
                  className={`px-5 py-3 cursor-pointer transition-all duration-200 border-l-4 ${
                    isSelected
                      ? "bg-blue-50 border-blue-600"
                      : "border-transparent hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white text-lg shadow ${
                          room.isGroup ? "bg-violet-600" : "bg-blue-600"
                        }`}
                      >
                        {room.isGroup ? (
                          <Users size={24} />
                        ) : (
                          name.charAt(0).toUpperCase()
                        )}
                      </div>
                      {socketConnected &&
                        selectedRoom?._id === room._id &&
                        othersOnline.length > 0 && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                        )}
                      {(unreadCounts[toRoomId(room._id)] || 0) > 0 && !isSelected && (
                        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-[10px] text-white flex items-center justify-center font-semibold">
                          {(unreadCounts[toRoomId(room._id)] || 0) > 9
                            ? "9+"
                            : unreadCounts[toRoomId(room._id)]}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">
                        {name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {room.members?.length ?? 0}{" "}
                        {room.members?.length === 1 ? "member" : "members"} ·{" "}
                        {room.isGroup ? "Group" : "Direct"}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <MessagePanel
        selectedRoom={selectedRoom}
        messages={messages}
        loadingMessages={loadingMessages}
        currentUserId={currentUserId}
        messageInput={messageInput}
        setMessageInput={setMessageInput}
        handleSendMessage={handleSendMessage}
        roomDisplayName={roomDisplayName}
        onlineUserIds={othersOnline}
        typingUsers={typingUsers}
        socketConnected={socketConnected}
        onTyping={handleTyping}
        onTypingStop={handleTypingStop}
      />
    </div>
  );
};

export default Home;
