import React, { useEffect, useState } from "react";
import { Search, Send, Users, MessageSquare, Settings, LogOut, MoreVertical, Plus, Phone, Video, Paperclip, Smile } from "lucide-react";
import api from "../utils/axios";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const [chatRooms, setChatRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSidebar, setShowSidebar] = useState(true);
  const navigate = useNavigate();

  const currentUserId = localStorage.getItem("userId");

  // Fetch chat rooms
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

  // Fetch messages for a room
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

  // Send message
  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedRoom) return;

    try {
      const res = await api.post(`/chats/${selectedRoom._id}`, {
        content: messageInput
      });
      
      // Add the new message to the local state
      setMessages([...messages, res.data.message]);
      setMessageInput("");
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  useEffect(() => {
    fetchChatRooms();
  }, []);

  // Handler to select a room
  const selectRoom = (room) => {
    setSelectedRoom(room);
    fetchMessages(room._id);
  };

  const filteredRooms = chatRooms.filter(room => 
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`${showSidebar ? 'w-20' : 'w-0'} bg-slate-800 text-white flex flex-col items-center py-6 transition-all duration-300 overflow-hidden`}>
        <div className="mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-lg">
            C
          </div>
        </div>
        
        <nav className="flex-1 flex flex-col gap-6">
          <button className="p-3 hover:bg-slate-700 rounded-lg transition-colors relative group">
            <MessageSquare size={24} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-sm rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity">
              Chats
            </span>
          </button>
          <button className="p-3 hover:bg-slate-700 rounded-lg transition-colors relative group">
            <Users size={24} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-sm rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity">
              Teams
            </span>
          </button>
          <button className="p-3 hover:bg-slate-700 rounded-lg transition-colors relative group">
            <Settings size={24} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-sm rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity">
              Settings
            </span>
          </button>
        </nav>

        <button 
          onClick={handleLogout}
          className="p-3 hover:bg-slate-700 rounded-lg transition-colors relative group mt-auto"
        >
          <LogOut size={24} />
          <span className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-sm rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity">
            Logout
          </span>
        </button>
      </div>

      {/* Chat Rooms List */}
      <div className={`${selectedRoom ? 'w-80' : 'w-96'} bg-white border-r border-gray-200 flex flex-col transition-all duration-300`}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">Messages</h1>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Plus size={20} />
            </button>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Room List */}
        <div className="flex-1 overflow-y-auto">
          {loadingRooms ? (
            <div className="p-4 text-center text-gray-500">Loading...</div>
          ) : filteredRooms.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              {searchQuery ? 'No conversations found' : 'No rooms available'}
            </div>
          ) : (
            filteredRooms.map((room) => (
              <div
                key={room._id}
                onClick={() => selectRoom(room)}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                  selectedRoom?._id === room._id ? "bg-blue-50 border-l-4 border-l-blue-600" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="relative">
                    <div className={`w-12 h-12 rounded-full ${room.isGroup ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'} flex items-center justify-center font-semibold`}>
                      {room.isGroup ? <Users size={20} /> : room.name.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-gray-900 truncate">{room.name}</h3>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-400">
                        {room.members.length} {room.members.length === 1 ? 'member' : 'members'}
                      </span>
                      <span className="text-xs text-gray-300">•</span>
                      <span className="text-xs text-gray-400">
                        {room.isGroup ? 'Group' : 'Direct'}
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
        <div className="flex-1 flex flex-col bg-white">
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full ${selectedRoom.isGroup ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'} flex items-center justify-center font-semibold relative`}>
                  {selectedRoom.isGroup ? <Users size={20} /> : selectedRoom.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">{selectedRoom.name}</h2>
                  <p className="text-sm text-gray-500">
                    {selectedRoom.members.length} {selectedRoom.members.length === 1 ? 'member' : 'members'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Phone size={20} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Video size={20} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <MoreVertical size={20} className="text-gray-600" />
                </button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
            {loadingMessages ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">Loading messages...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <MessageSquare size={48} className="mx-auto text-gray-300 mb-2" />
                  <p className="text-gray-500">No messages yet</p>
                  <p className="text-sm text-gray-400">Start the conversation!</p>
                </div>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isCurrentUser = msg.sender._id === currentUserId;
                const showAvatar = index === 0 || messages[index - 1].sender._id !== msg.sender._id;
                
                return (
                  <div
                    key={msg._id}
                    className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} gap-2`}
                  >
                    {!isCurrentUser && showAvatar && (
                      <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                        {msg.sender.username ? msg.sender.username.charAt(0).toUpperCase() : 'U'}
                      </div>
                    )}
                    {!isCurrentUser && !showAvatar && <div className="w-8"></div>}
                    
                    <div className={`max-w-md ${isCurrentUser ? 'items-end' : 'items-start'} flex flex-col`}>
                      {showAvatar && !isCurrentUser && (
                        <span className="text-xs font-medium text-gray-600 mb-1 px-1">
                          {msg.sender.username}
                        </span>
                      )}
                      <div
                        className={`px-4 py-2 rounded-2xl ${
                          isCurrentUser
                            ? 'bg-blue-600 text-white rounded-br-sm'
                            : 'bg-white text-gray-900 border border-gray-200 rounded-bl-sm'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                      </div>
                      <span className="text-xs text-gray-400 mt-1 px-1">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Message Input */}
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex items-end gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors mb-1">
                <Paperclip size={20} className="text-gray-600" />
              </button>
              
              <div className="flex-1 bg-gray-50 rounded-lg border border-gray-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                <textarea
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type your message..."
                  rows="1"
                  className="w-full p-3 bg-transparent border-none focus:outline-none resize-none"
                  style={{ maxHeight: '120px' }}
                />
              </div>

              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors mb-1">
                <Smile size={20} className="text-gray-600" />
              </button>
              
              <button
                onClick={handleSendMessage}
                disabled={!messageInput.trim()}
                className={`p-3 rounded-lg transition-all mb-1 ${
                  messageInput.trim()
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Send size={20} />
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2 px-2">Press Enter to send, Shift + Enter for new line</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare size={40} className="text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to Enterprise Chat</h2>
            <p className="text-gray-500">Select a conversation to start messaging</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;