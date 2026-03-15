import React, { useEffect, useState } from "react";
import { Search, Users, AlertCircle } from "lucide-react";
import api from "../utils/axios";
import { useNavigate } from "react-router-dom";

function User() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const handleChat = async (userId) => {
    try {
      const res = await api.post("/chat-room/create-room", {
        isGroup: false,
        members: [userId],
      });

      const room = res.data.room;

      // redirect to Home and pass roomId
      navigate("/auth", {
        state: { roomId: room._id },
      });
    } catch (err) {
      console.error("Failed to create chat room", err);
    }
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/users/allUsers");
        setUsers(res.data.users || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) =>
    user.username.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex-1 bg-slate-100 p-8 overflow-y-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-2">Users</h1>
        <p className="text-gray-500 font-medium">
          Discover and start conversations
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
          className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-200
                     focus:outline-none focus:border-blue-500 transition"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="flex items-center gap-3 text-red-600 font-semibold">
          <AlertCircle />
          {error}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <Users size={64} className="mb-4 opacity-40" />
          <p className="font-semibold text-lg">No users found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredUsers.map((user) => (
            <div
              key={user._id}
              className="bg-white p-6 rounded-3xl shadow-md hover:shadow-xl
                         transition-all cursor-pointer flex items-center gap-4"
            >
              {/* Avatar */}
              <div
                className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center
                              justify-center text-white font-black text-xl"
              >
                {user.username.charAt(0).toUpperCase()}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 truncate">
                  {user.username}
                </h3>
                <p className="text-sm text-gray-500 truncate">
                  {user.email || "No email"}
                </p>
              </div>

              {/* Action */}
              <button
                onClick={() => handleChat(user._id)}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white
                           hover:bg-blue-700 transition font-semibold"
              >
                Chat
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default User;
