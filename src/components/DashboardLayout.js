import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  LayoutDashboard,
  ClipboardList,
  Wrench,
  User,
  LogOut,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { path: "/dashboard-admin", label: "Admin Dashboard", icon: <LayoutDashboard size={18} /> },
    { path: "/dashboard-student", label: "Student Dashboard", icon: <ClipboardList size={18} /> },
    { path: "/dashboard-worker", label: "Worker Dashboard", icon: <Wrench size={18} /> },
    { path: "/profile", label: "Profile", icon: <User size={18} /> },
  ];

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-blue-50 via-white to-gray-50">
      {/* ─── Top Navbar ─── */}
      <header className="w-full bg-white border-b border-gray-200 shadow-sm flex items-center justify-between px-5 py-3 md:hidden">
        <h1 className="text-lg font-semibold text-vnit-blue flex items-center gap-2">
          VNIT Grievance
        </h1>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-gray-600 hover:text-vnit-blue transition"
        >
          {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* ─── Sidebar (Mobile + Desktop) ─── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            key="sidebar"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 shadow-xl z-50 flex flex-col p-5 md:hidden"
          >
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-lg font-bold text-vnit-blue">VNIT Grievance</h1>
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-gray-500 hover:text-red-500 transition"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 space-y-2">
              {menuItems.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <motion.button
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      setSidebarOpen(false);
                    }}
                    whileHover={{ scale: 1.03 }}
                    className={`flex items-center gap-3 w-full px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      active
                        ? "bg-vnit-blue text-white shadow-md"
                        : "text-gray-700 hover:bg-blue-50 hover:text-vnit-blue"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </motion.button>
                );
              })}
            </nav>

            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 mt-auto py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-shadow duration-200 shadow-sm hover:shadow-md"
            >
              <LogOut size={16} /> Logout
            </button>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ─── Desktop Sidebar ─── */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-white border-r border-gray-200 shadow-md p-5">
        <div className="flex items-center gap-2 mb-8">
          <img
            src="/logo192.png"
            alt="VNIT Logo"
            className="w-8 h-8 rounded-md shadow-sm"
          />
          <h1 className="text-lg font-bold text-vnit-blue tracking-wide">
            VNIT Grievance
          </h1>
        </div>

        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <motion.button
                key={item.path}
                onClick={() => navigate(item.path)}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.15 }}
                className={`flex items-center gap-3 w-full px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-vnit-blue text-white shadow-md"
                    : "text-gray-700 hover:bg-blue-50 hover:text-vnit-blue"
                }`}
              >
                {item.icon}
                {item.label}
              </motion.button>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 mt-auto py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-shadow duration-200 shadow-sm hover:shadow-md"
        >
          <LogOut size={16} /> Logout
        </button>
      </aside>

      {/* ─── Main Content ─── */}
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex-1 overflow-y-auto"
      >
        {children}
      </motion.main>
    </div>
  );
}
