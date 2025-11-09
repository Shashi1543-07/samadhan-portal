import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap, Wrench, Shield } from "lucide-react";

export default function RoleSelect() {
  const navigate = useNavigate();

  const roles = [
    {
      title: "Student",
      icon: <GraduationCap size={40} />,
      color: "from-blue-500 to-blue-700",
      path: "/login/student",
    },
    {
      title: "Worker",
      icon: <Wrench size={40} />,
      color: "from-green-500 to-green-700",
      path: "/login/worker",
    },
    {
      title: "Admin",
      icon: <Shield size={40} />,
      color: "from-purple-500 to-purple-700",
      path: "/login/admin",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <h1 className="text-3xl font-bold text-gray-800 mb-10">VNIT Grievance Portal</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl w-full px-6">
        {roles.map((r, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.05 }}
            className={`cursor-pointer bg-gradient-to-br ${r.color} text-white rounded-2xl p-8 flex flex-col items-center justify-center shadow-lg hover:shadow-2xl transition`}
            onClick={() => navigate(r.path)}
          >
            <div className="mb-4">{r.icon}</div>
            <h2 className="text-xl font-semibold">{r.title}</h2>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
