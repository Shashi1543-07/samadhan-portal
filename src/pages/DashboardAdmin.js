import React, { useEffect, useMemo, useState } from "react";
import { db, auth } from "../firebase";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { motion } from "framer-motion";
import {
  Camera,
  Video,
  User,
  Home,
  Clock,
  Hash,
  Tag,
  CheckCircle,
  XCircle,
  LogOut,
  ShieldAlert,
  Search,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [sosAlerts, setSosAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("complaints");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  // 🔹 Live Complaints
  useEffect(() => {
    const q = query(collection(db, "grievances"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setComplaints(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // 🔹 Live SOS Alerts
  useEffect(() => {
    const q = query(collection(db, "sos_alerts"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setSosAlerts(list);
    });
    return () => unsub();
  }, []);

  // 🔹 Update Complaint Status
  const updateStatus = async (id, newStatus) => {
    try {
      await updateDoc(doc(db, "grievances", id), {
        status: newStatus,
        reviewedAt: serverTimestamp(),
      });
    } catch (err) {
      alert("Error updating complaint: " + err.message);
    }
  };

  // 🔹 Update SOS Status
  const updateSOS = async (id, newStatus) => {
    try {
      await updateDoc(doc(db, "sos_alerts", id), {
        status: newStatus,
        reviewedAt: serverTimestamp(),
      });
    } catch (err) {
      alert("Error updating SOS: " + err.message);
    }
  };

  // 🔹 Logout
  const handleLogout = async () => {
    await auth.signOut();
    navigate("/");
  };

  // 🔹 Badges
  const StatusBadge = ({ status }) => {
    const colors = {
      "Pending Approval": "bg-gray-100 text-gray-700",
      Approved: "bg-green-100 text-green-700",
      Rejected: "bg-red-100 text-red-700",
      Assigned: "bg-purple-100 text-purple-700",
      Completed: "bg-blue-100 text-blue-700",
      Ignored: "bg-gray-200 text-gray-700",
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-semibold ${
          colors[status] || "bg-gray-100 text-gray-700"
        }`}
      >
        {status}
      </span>
    );
  };

  const PriorityBadge = ({ priority }) => {
    const colors = {
      SOS: "bg-red-600 text-white",
      Urgent: "bg-red-100 text-red-700",
      High: "bg-orange-100 text-orange-700",
      Medium: "bg-blue-100 text-blue-700",
      Low: "bg-gray-100 text-gray-700",
      Normal: "bg-emerald-100 text-emerald-700",
    };
    const cls = colors[priority] || colors.Normal;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${cls}`}>
        {priority || "Normal"}
      </span>
    );
  };

  // 🔹 Filtering & Sorting
  const priorityRank = { SOS: 5, Urgent: 4, High: 3, Medium: 2, Low: 1, Normal: 0 };

  const filteredSorted = useMemo(() => {
    let base = complaints;
    if (statusFilter) base = base.filter((c) => c.status === statusFilter);
    if (priorityFilter) base = base.filter((c) => (c.priority || "Normal") === priorityFilter);
    if (categoryFilter) base = base.filter((c) => (c.category || "") === categoryFilter);

    if (search.trim()) {
      const s = search.toLowerCase();
      base = base.filter(
        (c) =>
          (c.description || "").toLowerCase().includes(s) ||
          (c.studentName || "").toLowerCase().includes(s) ||
          (c.ticketId || "").toLowerCase().includes(s) ||
          (c.category || "").toLowerCase().includes(s)
      );
    }

    return [...base].sort((a, b) => {
      const pr = (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0);
      if (pr !== 0) return pr;
      const tb = b.createdAt?.toDate?.() || 0;
      const ta = a.createdAt?.toDate?.() || 0;
      return tb - ta;
    });
  }, [complaints, search, statusFilter, priorityFilter, categoryFilter]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 🔹 Fixed Header */}
      <header className="fixed top-0 left-0 w-full bg-white shadow-md z-50 px-8 py-3 flex justify-between items-center">
        <h1 className="text-xl font-bold text-purple-700">
          VNIT Grievance Portal — Admin
        </h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
        >
          <LogOut size={16} /> Logout
        </button>
      </header>

      <main className="pt-20 px-8 max-w-6xl mx-auto">
        {/* 🔹 Tab Switcher */}
        <div className="flex mb-6 border-b border-gray-300">
          {["complaints", "sos"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-semibold text-lg ${
                activeTab === tab
                  ? "text-purple-700 border-b-4 border-purple-700"
                  : "text-gray-500"
              }`}
            >
              {tab === "complaints" ? "Complaints" : "🚨 SOS Alerts"}
            </button>
          ))}
        </div>

        {/* ======================== */}
        {/* COMPLAINT MANAGEMENT TAB */}
        {/* ======================== */}
        {activeTab === "complaints" && (
          <>
            {/* Filters */}
            <div className="bg-white p-5 rounded-xl shadow-sm mb-6 border border-gray-100">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <h2 className="text-2xl font-semibold text-purple-700">
                  Complaint Management
                </h2>

                <div className="flex flex-wrap gap-3 w-full lg:w-auto">
                  <div className="relative flex-grow min-w-[250px]">
                    <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search by ID, name, or issue..."
                      className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-purple-500 outline-none"
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-purple-500 outline-none"
                  >
                    <option value="">All Status</option>
                    <option>Pending Approval</option>
                    <option>Approved</option>
                    <option>Assigned</option>
                    <option>Completed</option>
                    <option>Rejected</option>
                  </select>

                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-purple-500 outline-none"
                  >
                    <option value="">All Priorities</option>
                    <option>SOS</option>
                    <option>Urgent</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                    <option>Normal</option>
                  </select>

                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-purple-500 outline-none"
                  >
                    <option value="">All Categories</option>
                    <option>Electrical</option>
                    <option>Plumbing</option>
                    <option>Cleanliness</option>
                    <option>Security</option>
                    <option>Infrastructure</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Complaints List */}
            {loading ? (
              <p className="text-center text-gray-500 text-lg mt-10 animate-pulse">
                Loading complaints...
              </p>
            ) : filteredSorted.length === 0 ? (
              <p className="text-center text-gray-500 text-lg mt-10">
                No complaints found.
              </p>
            ) : (
              <div className="space-y-6">
                {filteredSorted.map((c) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white p-7 rounded-2xl shadow-md border border-gray-100 hover:shadow-lg transition"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                          <Tag size={18} /> {c.category || "General"} Issue
                        </h3>
                        {c.complaintType && (
                          <p className="text-base text-gray-500">
                            Type: {c.complaintType}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <PriorityBadge priority={c.priority} />
                        <StatusBadge status={c.status} />
                      </div>
                    </div>

                    <p className="text-gray-700 text-base mb-5 leading-relaxed">
                      {c.description}
                    </p>

                    <div className="flex gap-6 text-base mb-4">
                      {c.drivePhoto && (
                        <a
                          href={c.drivePhoto}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition"
                        >
                          <Camera size={16} /> Photo
                        </a>
                      )}
                      {c.driveVideo && (
                        <a
                          href={c.driveVideo}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition"
                        >
                          <Video size={16} /> Video
                        </a>
                      )}
                    </div>

                    <div className="grid sm:grid-cols-2 text-sm text-gray-600 gap-2 mb-3">
                      <p className="flex items-center gap-1">
                        <User size={14} /> {c.studentName || "Unknown"} ({c.studentEmail})
                      </p>
                      <p className="flex items-center gap-1">
                        <Home size={14} /> {c.hostel || "N/A"} • Room {c.room || "?"}
                      </p>
                      <p className="flex items-center gap-1">
                        <Clock size={14} />{" "}
                        {c.createdAt?.toDate
                          ? c.createdAt.toDate().toLocaleString()
                          : "No timestamp"}
                      </p>
                      <p className="flex items-center gap-1">
                        <Hash size={14} /> Ticket ID: {c.ticketId || c.id}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
                      {c.status === "Pending Approval" && (
                        <>
                          <button
                            onClick={() => updateStatus(c.id, "Approved")}
                            className="px-5 py-2 bg-green-600 text-white text-sm rounded-lg flex items-center gap-2 hover:bg-green-700 transition"
                          >
                            <CheckCircle size={16} /> Approve
                          </button>
                          <button
                            onClick={() => updateStatus(c.id, "Rejected")}
                            className="px-5 py-2 bg-red-500 text-white text-sm rounded-lg flex items-center gap-2 hover:bg-red-600 transition"
                          >
                            <XCircle size={16} /> Reject
                          </button>
                        </>
                      )}
                      {c.status === "Approved" && (
                        <button
                          onClick={() => updateStatus(c.id, "Assigned")}
                          className="px-5 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition"
                        >
                          Send to Worker
                        </button>
                      )}
                      {c.status === "Assigned" && (
                        <button
                          onClick={() => updateStatus(c.id, "Completed")}
                          className="px-5 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ================== */}
        {/* SOS ALERTS SECTION */}
        {/* ================== */}
        {activeTab === "sos" && (
          <div className="space-y-6">
            {sosAlerts.length === 0 ? (
              <p className="text-center text-gray-500 text-lg mt-10">
                No SOS alerts received.
              </p>
            ) : (
              sosAlerts.map((sos) => (
                <motion.div
                  key={sos.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-red-50 border border-red-200 p-6 rounded-2xl shadow-md hover:shadow-lg transition"
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xl font-bold text-red-700 flex items-center gap-2">
                      <ShieldAlert size={20} /> Emergency SOS
                    </h3>
                    <StatusBadge status={sos.status} />
                  </div>

                  <p className="text-gray-800 text-base mb-3">{sos.message}</p>

                  <div className="grid sm:grid-cols-2 text-sm text-gray-700 gap-2 mb-4">
                    <p className="flex items-center gap-1">
                      <User size={14} /> {sos.studentName || "Unknown"} ({sos.studentEmail})
                    </p>
                    <p className="flex items-center gap-1">
                      <Home size={14} /> {sos.hostel || "N/A"} • Room {sos.room || "?"}
                    </p>
                    <p className="flex items-center gap-1">
                      <Clock size={14} />{" "}
                      {sos.createdAt?.toDate
                        ? sos.createdAt.toDate().toLocaleString()
                        : "No timestamp"}
                    </p>
                  </div>

                  {sos.status === "Pending" && (
                    <div className="flex flex-wrap gap-3 pt-3 border-t border-gray-200">
                      <button
                        onClick={() => updateSOS(sos.id, "Approved")}
                        className="px-5 py-2 bg-green-600 text-white rounded-lg text-sm flex items-center gap-2 hover:bg-green-700 transition"
                      >
                        <CheckCircle size={16} /> Approve
                      </button>
                      <button
                        onClick={() => updateSOS(sos.id, "Ignored")}
                        className="px-5 py-2 bg-gray-400 text-white rounded-lg text-sm flex items-center gap-2 hover:bg-gray-500 transition"
                      >
                        <XCircle size={16} /> Ignore
                      </button>
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
