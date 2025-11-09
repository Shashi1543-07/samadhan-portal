import React, { useState } from "react";
import { LogOut, Home, User, Settings, Menu, X } from "lucide-react";
import { motion } from "framer-motion";

/**
 * CoreUI-inspired responsive Layout Component
 * --------------------------------------------
 * Includes:
 * - Collapsible sidebar with hover animations
 * - Top header bar
 * - Page title section
 * - Smooth transitions between dashboards
 */

export default function Layout({ title, children, onLogout, role }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { icon: <Home size={18} />, label: "Dashboard", href: "/" },
    { icon: <User size={18} />, label: "Profile", href: "#" },
    { icon: <Settings size={18} />, label: "Settings", href: "#" },
  ];

  return (
    <div className="flex min-h-screen bg-[#f8f9fc] text-gray-800">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className={`fixed md:static top-0 left-0 z-30 h-full w-64 bg-gradient-to-b from-[#1E3A8A] to-[#1E40AF] text-white flex flex-col shadow-xl transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-blue-700">
          <h1 className="text-xl font-bold tracking-wide">
            VNIT<span className="text-orange-400">Portal</span>
          </h1>
          <button
            className="md:hidden text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-2 overflow-y-auto">
          {navItems.map((item, i) => (
            <motion.a
              whileHover={{ scale: 1.03, x: 5 }}
              whileTap={{ scale: 0.98 }}
              href={item.href}
              key={i}
              className="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-blue-600 transition-all"
            >
              {item.icon}
              {item.label}
            </motion.a>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-blue-700 p-4">
          <button
            onClick={onLogout}
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-red-500 hover:bg-red-600 rounded-lg text-sm font-semibold transition"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </motion.aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header Bar */}
        <header className="sticky top-0 z-10 bg-white shadow-sm flex items-center justify-between px-6 py-3 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden text-gray-600 hover:text-gray-900"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={22} />
            </button>
            <h2 className="text-xl font-semibold text-vnit-blue">{title}</h2>
          </div>
          <span className="text-sm text-gray-500 hidden md:block">
            {role ? `Logged in as ${role}` : ""}
          </span>
        </header>

        {/* Page Content */}
        <motion.main
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex-1 overflow-y-auto p-6"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
