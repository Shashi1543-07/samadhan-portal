// ✅ src/App.js
import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

// ✅ Lazy load for better performance
const RoleSelect = lazy(() => import("./pages/RoleSelect"));

// 🔐 Login Pages
const StudentLogin = lazy(() => import("./pages/Login/StudentLogin"));
const AdminLogin = lazy(() => import("./pages/Login/AdminLogin"));
const WorkerLogin = lazy(() => import("./pages/Login/WorkerLogin"));

// 🧾 Registration Pages
const StudentRegister = lazy(() => import("./pages/Login/StudentRegister"));
const WorkerRegister = lazy(() => import("./pages/Login/WorkerRegister"));

// 🧑‍🎓 Dashboards
const DashboardStudent = lazy(() => import("./pages/DashboardStudent"));
const DashboardAdmin = lazy(() => import("./pages/DashboardAdmin"));
const DashboardWorker = lazy(() => import("./pages/DashboardWorker"));

export default function App() {
  return (
    <Router>
      <Suspense
        fallback={
          <div className="h-screen flex items-center justify-center text-gray-600 text-lg">
            Loading...
          </div>
        }
      >
        <Routes>
          {/* 🌟 Landing Page */}
          <Route path="/" element={<RoleSelect />} />

          {/* 🔐 Login Routes */}
          <Route path="/login/student" element={<StudentLogin />} />
          <Route path="/login/admin" element={<AdminLogin />} />
          <Route path="/login/worker" element={<WorkerLogin />} />

          {/* 🧾 Registration Routes */}
          <Route path="/register/student" element={<StudentRegister />} />
          <Route path="/register/worker" element={<WorkerRegister />} />

          {/* 🧑‍🎓 Student Dashboard */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRole="student">
                <DashboardStudent />
              </ProtectedRoute>
            }
          />

          {/* 🛡️ Admin Dashboard */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <DashboardAdmin />
              </ProtectedRoute>
            }
          />

          {/* 🔧 Worker Dashboard */}
          <Route
            path="/worker"
            element={
              <ProtectedRoute allowedRole="worker">
                <DashboardWorker />
              </ProtectedRoute>
            }
          />

          {/* Default redirect for unexpected routes */}
          <Route path="/home" element={<Navigate to="/" replace />} />

          {/* 🚫 404 Page */}
          <Route
            path="*"
            element={
              <div className="h-screen flex items-center justify-center text-gray-500 text-lg">
                404 — Page Not Found
              </div>
            }
          />
        </Routes>
      </Suspense>
    </Router>
  );
}
