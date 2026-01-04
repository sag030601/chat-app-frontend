import React, { useEffect, useState } from "react";
import {
  Search,
  Send,
  Users,
  MessageSquare,
  Settings,
  LogOut,
  MoreVertical,
  Plus,
  Phone,
  Video,
  Paperclip,
  Smile,
  CheckCheck,
} from "lucide-react";
import api from "../utils/axios";
import { useNavigate } from "react-router-dom";

const SidebarIcon = ({ icon: Icon, active }) => (
  <button
    className={`w-14 h-14 flex items-center justify-center rounded-2xl transition-all duration-300 shadow-lg
      ${
        active ? "bg-blue-600 scale-110" : "hover:bg-slate-700 hover:scale-105"
      }`}
  >
    <Icon size={24} />
  </button>
);

const Home = () => {
  const [chatRooms, setChatRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const currentUserId = localStorage.getItem("userId");

  const fetchChatRooms = async () => {
    try {
      const res = await api.get("/chat-room");
      setChatRooms(res.data.rooms);
    } catch (err) {
      console.error("Error fetching chat rooms:", err);
      if (err.response && err.response.status === 401) navigate("/login");
    } finally {
      setLoadingRooms(false);
    }
  };

  const fetchMessages = async (roomId) => {
    setLoadingMessages(true);
    try {
      const res = await api.get(`/chats/${roomId}`);
      setMessages(res.data.messages);
    } catch (err) {
      console.error("Error fetching messages:", err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedRoom) return;
    try {
      // const res = await api.post(`/chats/${selectedRoom._id}`, {
      //   content: messageInput,
      // });
      
      const res = await api.post(`/chats/send`, {
        chatRoomId:selectedRoom._id,
        content: messageInput,
      });
      
      setMessages([...messages, res.data.message]);
      setMessageInput("");
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  useEffect(() => {
    fetchChatRooms();
  }, []);

  const selectRoom = (room) => {
    setSelectedRoom(room);
    fetchMessages(room._id);
  };

  const filteredRooms = chatRooms.filter((room) =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    navigate("/login");
  };

  return (
    <div className="flex h-screen w-screen bg-slate-100 overflow-hidden">
      {/* Sidebar */}
      {/* Sidebar */}
      <div className="w-20 bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col items-center py-6 flex-shrink-0 shadow-2xl">
        {/* Logo */}
        <div className="mb-10">
          <div className="w-14 h-14 bg-blue-600 rounded-3xl flex items-center justify-center font-black text-2xl shadow-xl cursor-pointer hover:rounded-2xl transition-all duration-300">
            C
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col gap-5 items-center">
          <SidebarIcon icon={MessageSquare} active />
          <SidebarIcon icon={Users} />
          <SidebarIcon icon={Settings} />
        </nav>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="mb-4 w-14 h-14 flex items-center justify-center rounded-2xl hover:bg-red-600 transition-all duration-200 hover:scale-110"
        >
          <LogOut size={24} />
        </button>
      </div>

      {/* Chat Rooms List */}
      <div className="w-96 bg-white flex flex-col flex-shrink-0 shadow-xl">
        <div className="p-6 border-b border-gray-200 flex-shrink-0 bg-white">
          <div className="flex items-center justify-between mb-5">
            <h1 className="text-3xl font-black text-gray-900">Messages</h1>
            <button className="p-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white transition-all duration-200 transform hover:scale-110 shadow-lg">
              <Plus size={22} />
            </button>
          </div>

          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-gray-100 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-200 text-gray-900 placeholder-gray-500 font-medium"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loadingRooms ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-6 text-gray-400">
              <MessageSquare size={64} className="mb-4 opacity-30" />
              <p className="text-center font-semibold text-lg">
                {searchQuery ? "No conversations found" : "No rooms available"}
              </p>
            </div>
          ) : (
            filteredRooms.map((room) => (
              <div
                key={room._id}
                onClick={() => selectRoom(room)}
                className={`px-6 py-4 cursor-pointer transition-all duration-200
  ${
    selectedRoom?._id === room._id
      ? "bg-blue-50 border-l-4 border-blue-600"
      : "hover:bg-gray-50"
  }`}
              >
                <div className="flex items-start gap-4">
                  <div className="relative flex-shrink-0">
                    <div
                      className={`w-16 h-16 rounded-3xl ${
                        room.isGroup ? "bg-purple-600" : "bg-blue-600"
                      } flex items-center justify-center font-bold text-white text-xl shadow-lg transform hover:scale-105 transition-transform duration-200`}
                    >
                      {room.isGroup ? (
                        <Users size={26} />
                      ) : (
                        <span>{room.name.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-3 border-white shadow-md"></div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 truncate text-lg mb-1">
                      {room.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500 font-medium">
                        {room.members.length}{" "}
                        {room.members.length === 1 ? "member" : "members"}
                      </span>
                      <span className="text-xs text-gray-300">•</span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          room.isGroup
                            ? "bg-purple-100 text-purple-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {room.isGroup ? "Group" : "Direct"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Messages Panel */}
      {selectedRoom ? (
        <div className="flex-1 flex flex-col min-w-0 bg-gray-50">
          <div className="px-8 py-6 border-b border-gray-200 flex-shrink-0 bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-5 min-w-0 flex-1">
                <div className="relative">
                  <div
                    className={`w-14 h-14 rounded-3xl ${
                      selectedRoom.isGroup ? "bg-purple-600" : "bg-blue-600"
                    } flex items-center justify-center font-bold text-white text-xl flex-shrink-0 shadow-xl`}
                  >
                    {selectedRoom.isGroup ? (
                      <Users size={26} />
                    ) : (
                      <span>{selectedRoom.name.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-3 border-white shadow-md"></div>
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-black text-gray-900 truncate text-2xl">
                    {selectedRoom.name}
                  </h2>
                  <p className="text-sm text-gray-500 flex items-center gap-2 font-semibold mt-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    {selectedRoom.members.length}{" "}
                    {selectedRoom.members.length === 1 ? "member" : "members"}{" "}
                    online
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                <button className="p-3 rounded-2xl bg-gray-100 hover:bg-blue-100 transition-all duration-200 transform hover:scale-110">
                  <Phone size={22} className="text-gray-700" />
                </button>
                <button className="p-3 rounded-2xl bg-gray-100 hover:bg-blue-100 transition-all duration-200 transform hover:scale-110">
                  <Video size={22} className="text-gray-700" />
                </button>
                <button className="p-3 rounded-2xl bg-gray-100 hover:bg-blue-100 transition-all duration-200 transform hover:scale-110">
                  <MoreVertical size={22} className="text-gray-700" />
                </button>
              </div>
            </div>
          </div>

          {/* <div className="flex-1 overflow-y-auto p-8 space-y-4 bg-gray-50"> */}
          <div className="flex-1 overflow-y-auto px-10 py-6 space-y-6">
            {loadingMessages ? (
              <div className="flex items-center justify-center h-full">
                <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                    <MessageSquare size={64} className="text-blue-600" />
                  </div>
                  <p className="text-gray-900 font-black text-2xl mb-2">
                    No messages yet
                  </p>
                  <p className="text-gray-500 text-lg font-semibold">
                    Start the conversation!
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isCurrentUser = msg.sender._id === currentUserId;
                const showAvatar =
                  index === 0 ||
                  messages[index - 1].sender._id !== msg.sender._id;

                return (
                  <div
                    key={msg._id}
                    className={`flex ${
                      isCurrentUser ? "justify-end" : "justify-start"
                    } gap-3`}
                  >
                    {!isCurrentUser && showAvatar && (
                      <div className="w-12 h-12 rounded-2xl bg-gray-700 flex items-center justify-center text-base font-black text-white flex-shrink-0 shadow-lg">
                        {msg.sender.username
                          ? msg.sender.username.charAt(0).toUpperCase()
                          : "U"}
                      </div>
                    )}
                    {!isCurrentUser && !showAvatar && (
                      <div className="w-12 flex-shrink-0"></div>
                    )}

                    <div
                      className={`max-w-lg ${
                        isCurrentUser ? "items-end" : "items-start"
                      } flex flex-col`}
                    >
                      {showAvatar && !isCurrentUser && (
                        <span className="text-xs font-bold text-gray-700 mb-2 px-2">
                          {msg.sender.username}
                        </span>
                      )}
                      <div
                        className={`px-6 py-4 rounded-3xl shadow-lg transition-all duration-200 hover:shadow-xl ${
                          isCurrentUser
                            ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-br-md"
                            : "bg-white text-gray-900 rounded-bl-md border border-gray-200"
                        }`}
                      >
                        <p className="text-sm leading-relaxed break-words font-medium">
                          {msg.content}
                        </p>
                      </div>
                      <div
                        className={`flex items-center gap-2 mt-2 px-2 ${
                          isCurrentUser ? "flex-row-reverse" : "flex-row"
                        }`}
                      >
                        <span className="text-xs text-gray-500 font-semibold">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {isCurrentUser && (
                          <CheckCheck size={16} className="text-blue-600" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="p-6 border-t border-gray-200 flex-shrink-0 bg-white shadow-lg">
            {/* <div className="flex items-end gap-4 bg-gray-100 rounded-3xl p-4 border-2 border-gray-200 focus-within:border-blue-500 focus-within:bg-white transition-all duration-200"> */}
            <div className="flex items-end gap-4 bg-white rounded-3xl px-5 py-4 shadow-xl border border-gray-200">

              <button className="p-3 rounded-2xl hover:bg-white transition-all duration-200 flex-shrink-0 transform hover:scale-110">
                <Paperclip size={22} className="text-gray-600" />
              </button>

              <textarea
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Type your message..."
                rows="1"
                // className="flex-1 bg-transparent border-none focus:outline-none resize-none text-gray-900 placeholder-gray-500 py-2 font-medium text-base"
                className="flex-1 bg-transparent resize-none outline-none text-gray-900 placeholder-gray-500 text-base font-medium"
                style={{ maxHeight: "120px" }}
              />

              <button className="p-3 rounded-2xl hover:bg-white transition-all duration-200 flex-shrink-0 transform hover:scale-110">
                <Smile size={22} className="text-gray-600" />
              </button>

              <button
                onClick={handleSendMessage}
                disabled={!messageInput.trim()}
                className={`p-4 rounded-2xl transition-all duration-200 flex-shrink-0 transform hover:scale-110 shadow-lg ${
                  messageInput.trim()
                    ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                <Send size={22} />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center font-semibold">
              Press <span className="text-blue-600 font-black">Enter</span> to
              send •{" "}
              <span className="text-blue-600 font-black">Shift + Enter</span>{" "}
              for new line
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="w-40 h-40 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl transform hover:scale-110 transition-transform duration-300 cursor-pointer">
              <MessageSquare size={80} className="text-blue-600" />
            </div>
            <h2 className="text-4xl font-black bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text mb-4">
              Welcome to Enterprise Chat
            </h2>
            <p className="text-gray-600 text-xl font-semibold">
              Select a conversation to start messaging
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
