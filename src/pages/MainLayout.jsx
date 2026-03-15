import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { MessageSquare, Users, Settings, LogOut } from "lucide-react";
import { useAuth } from "../../context/auth";

const SidebarIcon = ({ icon: Icon, to }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `p-3 rounded-lg transition
       ${isActive ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`
    }
  >
    <Icon size={22} />
  </NavLink>
);

function MainLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="flex h-screen w-screen bg-slate-100 overflow-hidden">
      {/* Sidebar */}
      <div className="w-20 bg-gradient-to-b from-slate-900 to-slate-800 text-white
                      flex flex-col items-center py-6 shadow-2xl">
        {/* Logo */}
        <div className="mb-10">
          <div className="w-14 h-14 bg-blue-600 rounded-3xl flex items-center
                          justify-center font-black text-2xl">
            C
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col gap-5 items-center">
          <SidebarIcon icon={MessageSquare} to="/auth" />
          <SidebarIcon icon={Users} to="/auth/users" />
          <SidebarIcon icon={Settings} to="/auth/settings" />
        </nav>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="mb-4 w-14 h-14 flex items-center justify-center
                     rounded-2xl hover:bg-red-600 transition"
        >
          <LogOut size={24} />
        </button>
      </div>

      {/* Page Content */}
      <Outlet />
    </div>
  );
}

export default MainLayout;
