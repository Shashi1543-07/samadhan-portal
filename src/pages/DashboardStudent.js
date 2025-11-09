import React, { useEffect, useState, useRef } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  onSnapshot,
  serverTimestamp,
  doc,
  updateDoc,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function DashboardStudent() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("my");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  // SOS States
  const [showSOS, setShowSOS] = useState(false);
  const [sosMessage, setSosMessage] = useState("");
  const [sendingSOS, setSendingSOS] = useState(false);
  const [studentSOSList, setStudentSOSList] = useState([]);
  const sosRecognitionRef = useRef(null);
  const [sosListening, setSosListening] = useState(false);

  const [newComplaint, setNewComplaint] = useState({
    category: "",
    complaintType: "",
    description: "",
    drivePhoto: "",
    driveVideo: "",
    priority: "Medium",
  });

  const categories = [
    "Electrical",
    "Plumbing",
    "Cleanliness",
    "Security",
    "Infrastructure",
    "Other",
  ];

  // ✅ Fetch Student
  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (!user) return navigate("/login/student");
      const q = query(collection(db, "students"), where("email", "==", user.email));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const data = snap.docs[0].data();
        setUserData({ ...data, docId: snap.docs[0].id });
      }
    };
    fetchUserData();
  }, [navigate]);

  // ✅ Live Complaints
  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, "grievances"), where("createdBy", "==", auth.currentUser.uid));
    const unsub = onSnapshot(q, (snap) => {
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setComplaints(docs);
      filterComplaints(statusFilter, docs);
    });
    return unsub;
  }, [statusFilter]);

  // ✅ Fetch Student SOS alerts
  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, "sos_alerts"),
      where("studentEmail", "==", auth.currentUser.email)
    );
    const unsub = onSnapshot(q, (snap) => {
      setStudentSOSList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  const filterComplaints = (filter, list = complaints) => {
    if (filter === "All") setFiltered(list);
    else setFiltered(list.filter((c) => c.status === filter));
  };

  // ✅ Speech Setup (for complaints)
  useEffect(() => {
    if ("webkitSpeechRecognition" in window) {
      const SR = window.webkitSpeechRecognition;
      const recog = new SR();
      recog.continuous = false;
      recog.lang = "en-IN";
      recog.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setNewComplaint((prev) => ({
          ...prev,
          description: (prev.description + " " + transcript).trim(),
        }));
      };
      recog.onend = () => setListening(false);
      recognitionRef.current = recog;
    }
  }, []);

  const toggleSpeech = () => {
    if (!recognitionRef.current) return;
    if (listening) recognitionRef.current.stop();
    else recognitionRef.current.start();
    setListening((v) => !v);
  };

  // ✅ Speech setup (for SOS)
  useEffect(() => {
    if ("webkitSpeechRecognition" in window) {
      const SR = window.webkitSpeechRecognition;
      const recog = new SR();
      recog.continuous = false;
      recog.lang = "en-IN";
      recog.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setSosMessage((prev) => (prev + " " + transcript).trim());
      };
      recog.onend = () => setSosListening(false);
      sosRecognitionRef.current = recog;
    }
  }, []);

  const toggleSosSpeech = () => {
    if (!sosRecognitionRef.current) return;
    if (sosListening) sosRecognitionRef.current.stop();
    else sosRecognitionRef.current.start();
    setSosListening((v) => !v);
  };

  // ✅ Submit Complaint
  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user || !userData) throw new Error("Profile missing");
      if (!newComplaint.category || !newComplaint.complaintType || !newComplaint.description.trim()) {
        alert("Please fill all fields properly.");
        setLoading(false);
        return;
      }
      const payload = {
        ...newComplaint,
        ticketId: `VNIT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        status: "Pending Approval",
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        studentName: userData.name,
        studentEmail: user.email,
        studentId: userData.enrollmentNo,
        hostel: userData.hostel,
        room: userData.room,
        mobile: userData.mobile,
      };
      await addDoc(collection(db, "grievances"), payload);
      alert(`✅ Complaint submitted! Ticket: ${payload.ticketId}`);
      setNewComplaint({
        category: "",
        complaintType: "",
        description: "",
        drivePhoto: "",
        driveVideo: "",
        priority: "Medium",
      });
      setActiveTab("my");
    } catch (err) {
      alert("Failed to submit complaint.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Send SOS
  const handleSendSOS = async () => {
    if (!sosMessage.trim()) return alert("Please describe your emergency first!");
    setSendingSOS(true);
    try {
      const user = auth.currentUser;
      const data = {
        studentName: userData?.name || "Unknown",
        studentEmail: user.email,
        studentId: userData?.enrollmentNo || "",
        hostel: userData?.hostel || "",
        room: userData?.room || "",
        message: sosMessage,
        status: "Pending",
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, "sos_alerts"), data);
      alert("🚨 SOS alert sent to Admin!");
      setShowSOS(false);
      setSosMessage("");
    } catch (err) {
      alert("Failed to send SOS!");
    } finally {
      setSendingSOS(false);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/");
  };

  // ✅ Utilities
  const getStatusBadge = (status) => {
    switch (status) {
      case "Pending Approval":
        return "bg-gray-100 text-gray-700";
      case "Approved":
        return "bg-blue-100 text-blue-700";
      case "Assigned":
        return "bg-purple-100 text-purple-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      case "Completed":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getProgressPercent = (status) => {
    switch (status) {
      case "Pending Approval":
        return 15;
      case "Approved":
        return 40;
      case "Assigned":
        return 70;
      case "Completed":
        return 100;
      default:
        return 0;
    }
  };

  const getProgressColor = (status) => {
    switch (status) {
      case "Pending Approval":
        return "bg-gray-400";
      case "Approved":
        return "bg-blue-500";
      case "Assigned":
        return "bg-purple-500";
      case "Completed":
        return "bg-green-500";
      default:
        return "bg-gray-300";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 text-[17px] leading-relaxed">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-blue-600">Student Portal</h1>
          {userData && (
            <p className="text-gray-600 mt-1 text-lg">
              Welcome, <b>{userData.name}</b> ({userData.enrollmentNo})
            </p>
          )}
        </div>
        <div className="flex items-center space-x-3">
          <button
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg shadow text-lg"
            onClick={() => setShowSOS(true)}
          >
            🚨 SOS
          </button>
          <button
            className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-100 text-lg"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex mb-6 border-b border-gray-300">
        {["my", "new", "sos"].map((tab) => (
          <button
            key={tab}
            className={`px-6 py-3 font-semibold text-lg ${
              activeTab === tab
                ? "text-blue-600 border-b-4 border-blue-600"
                : "text-gray-500"
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "my"
              ? "My Complaints"
              : tab === "new"
              ? "New Complaint"
              : "My SOS Alerts"}
          </button>
        ))}
      </div>

      {/* SOS Alerts */}
      {activeTab === "sos" && (
        <div className="bg-white p-6 rounded-2xl shadow-lg max-w-3xl mx-auto">
          <h3 className="text-2xl font-bold text-red-600 mb-4">🚨 My SOS Alerts</h3>
          {studentSOSList.length === 0 ? (
            <p className="text-gray-500 text-lg">No SOS alerts sent yet.</p>
          ) : (
            studentSOSList.map((sos) => (
              <div
                key={sos.id}
                className="border border-red-300 bg-red-50 p-4 rounded-xl mb-3"
              >
                <p className="text-gray-800 mb-1">
                  <b>Message:</b> {sos.message}
                </p>
                <p className="text-sm text-gray-600">
                  <b>Sent on:</b>{" "}
                  {sos.createdAt?.toDate
                    ? sos.createdAt.toDate().toLocaleString()
                    : "Just now"}
                </p>
                <span
                  className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold ${
                    sos.status === "Approved"
                      ? "bg-green-200 text-green-800"
                      : "bg-yellow-200 text-yellow-800"
                  }`}
                >
                  {sos.status}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* My Complaints */}
      {activeTab === "my" && (
        <div>
          <div className="flex justify-end mb-5">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                filterComplaints(e.target.value);
              }}
              className="border border-gray-300 px-4 py-2 rounded-lg text-lg bg-white"
            >
              {["All", "Pending Approval", "Approved", "Assigned", "Rejected", "Completed"].map(
                (opt) => (
                  <option key={opt}>{opt}</option>
                )
              )}
            </select>
          </div>

          <AnimatePresence>
            {filtered.length === 0 ? (
              <p className="text-gray-500 text-center mt-6 text-lg">
                No complaints found for this category.
              </p>
            ) : (
              filtered.map((c) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  whileHover={{ scale: 1.01 }}
                  className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 mb-6"
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-xl flex items-center gap-2 text-blue-700">
                      🧰 {c.category || "General"} • {c.complaintType || "Issue"}
                    </h3>
                    <span
                      className={`px-4 py-1.5 rounded-full text-base font-semibold shadow-sm ${getStatusBadge(
                        c.status
                      )}`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <p className="text-gray-700 mb-4">{c.description}</p>

                  <div className="bg-gray-50 rounded-xl p-3 mb-3 text-[15px]">
                    {c.createdAt?.toDate && (
                      <p>📅 <b>Created:</b> {c.createdAt.toDate().toLocaleString()}</p>
                    )}
                    {c.assignedAt?.toDate && (
                      <p>🛠 <b>Accepted:</b> {c.assignedAt.toDate().toLocaleString()}</p>
                    )}
                    {c.completedAt?.toDate && (
                      <p>✅ <b>Completed:</b> {c.completedAt.toDate().toLocaleString()}</p>
                    )}
                  </div>

                  <div className="relative w-full mb-5">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-700 ${getProgressColor(
                          c.status
                        )}`}
                        style={{ width: `${getProgressPercent(c.status)}%` }}
                      />
                    </div>
                    <div className="flex justify-between mt-2 text-sm text-gray-600">
                      <span>🕓 Pending</span>
                      <span>🧾 Approved</span>
                      <span>🔧 Assigned</span>
                      <span>✅ Completed</span>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      )}

      {/* New Complaint */}
      {activeTab === "new" && (
        <form
          onSubmit={handleSubmitComplaint}
          className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 max-w-2xl mx-auto"
        >
          <h3 className="text-2xl font-semibold mb-6 text-blue-600">
            📝 Submit a New Complaint
          </h3>

          <select
            className="w-full border p-3 mb-4 rounded-lg text-lg"
            value={newComplaint.complaintType}
            onChange={(e) => setNewComplaint({ ...newComplaint, complaintType: e.target.value })}
            required
          >
            <option value="">Select Complaint Type</option>
            <option>Room Issue</option>
            <option>Hostel Issue</option>
          </select>

          <select
            className="w-full border p-3 mb-4 rounded-lg text-lg"
            value={newComplaint.category}
            onChange={(e) => setNewComplaint({ ...newComplaint, category: e.target.value })}
            required
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>

          <div className="relative mb-4">
            <textarea
              placeholder="Describe the issue..."
              className="w-full border p-3 rounded-lg text-lg"
              rows={4}
              value={newComplaint.description}
              onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })}
              required
            />
            <button
              type="button"
              onClick={toggleSpeech}
              className={`absolute right-3 bottom-3 px-4 py-1.5 rounded text-base ${
                listening ? "bg-red-500 text-white" : "bg-blue-500 text-white"
              }`}
            >
              {listening ? "🎙️ Listening..." : "🎤 Speak"}
            </button>
          </div>

          <input
            type="url"
            placeholder="Google Drive link (Photo)"
            className="w-full border p-3 mb-3 rounded-lg text-lg"
            value={newComplaint.drivePhoto}
            onChange={(e) => setNewComplaint({ ...newComplaint, drivePhoto: e.target.value })}
          />
          <input
            type="url"
            placeholder="Google Drive link (Video)"
            className="w-full border p-3 mb-5 rounded-lg text-lg"
            value={newComplaint.driveVideo}
            onChange={(e) => setNewComplaint({ ...newComplaint, driveVideo: e.target.value })}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 text-lg transition"
          >
            {loading ? "Submitting..." : "Submit Complaint"}
          </button>
        </form>
      )}

      {/* 🚨 SOS Modal */}
      <AnimatePresence>
        {showSOS && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="bg-white p-6 rounded-2xl shadow-xl max-w-lg w-full relative"
            >
              <h2 className="text-2xl font-bold text-red-600 mb-4">🚨 Emergency SOS</h2>
              <p className="text-gray-600 mb-4">
                Please describe your emergency. Admins will be alerted immediately.
              </p>

              <textarea
                rows={4}
                className="w-full border p-3 rounded-lg text-lg mb-3"
                placeholder="Describe your emergency..."
                value={sosMessage}
                onChange={(e) => setSosMessage(e.target.value)}
              />

              <button
                onClick={toggleSosSpeech}
                className={`px-4 py-2 rounded-lg mb-3 ${
                  sosListening ? "bg-red-500 text-white" : "bg-blue-500 text-white"
                }`}
              >
                {sosListening ? "🎙️ Listening..." : "🎤 Speak"}
              </button>

              <button
                onClick={handleSendSOS}
                disabled={sendingSOS}
                className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition text-lg"
              >
                {sendingSOS ? "Sending..." : "Send Emergency Alert"}
              </button>

              <button
                onClick={() => setShowSOS(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
              >
                ✖
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
