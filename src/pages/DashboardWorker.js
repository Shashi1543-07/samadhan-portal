// src/pages/DashboardWorker.js
import React, { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogOut,
  Camera,
  Video,
  User,
  Home,
  Mail,
  Clock,
  Wrench,
  Star,
  X,
  CheckCircle2,
} from "lucide-react";

export default function DashboardWorker() {
  const navigate = useNavigate();
  const [workerAuth, setWorkerAuth] = useState(null);
  const [profile, setProfile] = useState(null);
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("available");
  const [openModal, setOpenModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [completionLink, setCompletionLink] = useState("");

  // ✅ Auth + Profile
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) {
        navigate("/");
        return;
      }
      setWorkerAuth(u);
      const unsubProf = onSnapshot(doc(db, "workers", u.uid), (snap) => {
        if (snap.exists()) setProfile(snap.data());
      });
      return () => unsubProf();
    });
    return () => unsub();
  }, [navigate]);

  // ✅ Real-time grievance sync
  useEffect(() => {
    if (!workerAuth) return;
    const q = query(
      collection(db, "grievances"),
      where("status", "in", ["Approved", "Assigned", "Completed"]),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(q, (snap) => {
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setAll(docs);
      setLoading(false);
    });
    return () => unsub();
  }, [workerAuth]);

  // ✅ Derived views
  const { available, inprogress, completed } = useMemo(() => {
    if (!workerAuth) return { available: [], inprogress: [], completed: [] };

    const avail = all.filter(
      (c) =>
        c.status === "Approved" ||
        (c.status === "Assigned" && (!c.assignedToWorkerId || c.assignedToWorkerId === ""))
    );

    const inprog = all.filter(
      (c) => c.status === "Assigned" && c.assignedToWorkerId === workerAuth.uid
    );

    const comp = all.filter(
      (c) => c.status === "Completed" && c.assignedToWorkerId === workerAuth.uid
    );

    return { available: avail, inprogress: inprog, completed: comp };
  }, [all, workerAuth]);

  // ✅ Stats
  const totalHandled = completed.length;
  const ongoing = inprogress.length;

  // ✅ Accept
  const acceptComplaint = async (complaint) => {
    try {
      await runTransaction(db, async (tx) => {
        const ref = doc(db, "grievances", complaint.id);
        const snap = await tx.get(ref);
        if (!snap.exists()) throw new Error("Complaint not found.");
        const data = snap.data();
        if (data.assignedToWorkerId)
          throw new Error("Already taken by another worker.");
        tx.update(ref, {
          assignedToWorkerId: workerAuth.uid,
          assignedToWorkerName: profile.name,
          assignedToWorkerEmail: workerAuth.email,
          status: "Assigned", // still "Assigned" for Firestore but In Progress in UI
          assignedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      setOpenModal(false);
      setSelected(null);
    } catch (err) {
      alert("⚠️ " + err.message);
    }
  };

  // ✅ Reject
  const rejectComplaint = async (complaint) => {
    try {
      await updateDoc(doc(db, "grievances", complaint.id), {
        assignedToWorkerId: "",
        assignedToWorkerName: "",
        assignedToWorkerEmail: "",
        status: "Assigned",
        updatedAt: serverTimestamp(),
      });
      setOpenModal(false);
      setSelected(null);
    } catch (err) {
      alert("⚠️ " + err.message);
    }
  };

  // ✅ Mark Completed
  const markCompleted = async (id, proofLink) => {
    if (!proofLink || !proofLink.trim()) {
      alert("Please paste a Drive photo link as completion proof.");
      return;
    }
    try {
      await updateDoc(doc(db, "grievances", id), {
        status: "Completed",
        completionProof: proofLink.trim(),
        completedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCompletionLink("");
      setOpenModal(false);
      setSelected(null);
    } catch (err) {
      alert("⚠️ " + err.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const StatCard = ({ label, value, icon }) => (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">{label}</p>
        {icon}
      </div>
      <p className="mt-2 text-2xl font-semibold text-gray-900">{value}</p>
    </motion.div>
  );

  const Card = ({ c, onClick }) => (
    <motion.div
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      className="cursor-pointer bg-white rounded-2xl shadow-md border border-gray-100 p-6 hover:shadow-lg transition"
    >
      <div className="flex justify-between mb-2">
        <h3 className="text-xl font-semibold text-green-700 flex items-center gap-2">
          <Wrench size={18} /> {c.category || "General"} Issue
        </h3>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            c.status === "Approved"
              ? "bg-blue-100 text-blue-700"
              : c.status === "Assigned"
              ? "bg-purple-100 text-purple-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {c.status === "Assigned" && !c.assignedToWorkerId
            ? "Pending Assignment"
            : c.status}
        </span>
      </div>
      <p className="text-gray-700 mb-3">{c.description}</p>
      <p className="text-sm text-gray-500">
        {c.hostel} • Room {c.room} • {c.studentName}
      </p>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <header className="fixed top-0 left-0 w-full bg-white shadow-sm z-50 px-8 py-3 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-green-700">Worker Portal</h1>
          {profile && (
            <p className="text-sm text-gray-600">
              {profile.name} ({profile.profession})
            </p>
          )}
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
        >
          <LogOut size={16} /> Logout
        </button>
      </header>

      {/* Content */}
      <main className="pt-24 px-8 max-w-6xl mx-auto space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard
            label="Total Handled"
            value={totalHandled}
            icon={<CheckCircle2 className="text-green-600" size={18} />}
          />
          <StatCard
            label="Ongoing"
            value={ongoing}
            icon={<Wrench className="text-indigo-600" size={18} />}
          />
          <StatCard
            label="Rating (Static)"
            value={
              <span className="inline-flex items-center gap-1 text-yellow-500">
                4.2 ⭐⭐⭐⭐☆
              </span>
            }
            icon={<Star className="text-yellow-500" size={18} />}
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-3 border-b border-gray-200 pb-2">
          {["available", "inprogress", "completed"].map((key) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-t-lg font-medium ${
                tab === key
                  ? "border-x border-t border-gray-200 bg-white"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {key === "available"
                ? "Available"
                : key === "inprogress"
                ? "In Progress"
                : "Completed"}
            </button>
          ))}
        </div>

        {/* Complaint Lists */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-6">
          {loading ? (
            <p className="text-gray-500 text-center mt-10 animate-pulse">
              Loading complaints...
            </p>
          ) : tab === "available" ? (
            available.length === 0 ? (
              <p className="text-gray-500">No available complaints.</p>
            ) : (
              available.map((c) => (
                <Card
                  key={c.id}
                  c={c}
                  onClick={() => {
                    setSelected(c);
                    setOpenModal(true);
                  }}
                />
              ))
            )
          ) : tab === "inprogress" ? (
            inprogress.length === 0 ? (
              <p className="text-gray-500">No in-progress complaints.</p>
            ) : (
              inprogress.map((c) => (
                <Card
                  key={c.id}
                  c={c}
                  onClick={() => {
                    setSelected(c);
                    setOpenModal(true);
                  }}
                />
              ))
            )
          ) : completed.length === 0 ? (
            <p className="text-gray-500">No completed complaints.</p>
          ) : (
            completed.map((c) => (
              <Card
                key={c.id}
                c={c}
                onClick={() => {
                  setSelected(c);
                  setOpenModal(true);
                }}
              />
            ))
          )}
        </div>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {openModal && selected && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenModal(false)}
          >
            <motion.div
              className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-3xl"
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  {selected.category} Issue
                </h3>
                <button
                  onClick={() => setOpenModal(false)}
                  className="p-2 rounded hover:bg-gray-100"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="text-gray-700 mb-4">{selected.description}</p>

              <div className="grid md:grid-cols-2 gap-3 text-sm text-gray-600 mb-4">
                <p>
                  <User size={14} className="inline" /> {selected.studentName}
                </p>
                <p>
                  <Mail size={14} className="inline" /> {selected.studentEmail}
                </p>
                <p>
                  <Home size={14} className="inline" /> {selected.hostel} • Room{" "}
                  {selected.room}
                </p>
                <p>
                  <Clock size={14} className="inline" />{" "}
                  {selected.createdAt?.toDate
                    ? selected.createdAt.toDate().toLocaleString()
                    : ""}
                </p>
              </div>

              <div className="flex gap-4 text-sm mb-3">
                {selected.drivePhoto && (
                  <a
                    href={selected.drivePhoto}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <Camera size={14} /> Photo
                  </a>
                )}
                {selected.driveVideo && (
                  <a
                    href={selected.driveVideo}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <Video size={14} /> Video
                  </a>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-3">
                {(!selected.assignedToWorkerId ||
                  selected.assignedToWorkerId === "") && (
                  <button
                    onClick={() => acceptComplaint(selected)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                  >
                    Accept Complaint
                  </button>
                )}

                {selected.status === "Assigned" &&
                  selected.assignedToWorkerId === workerAuth.uid && (
                    <>
                      <button
                        onClick={() => rejectComplaint(selected)}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                      >
                        Reject Complaint
                      </button>
                      <div className="w-full mt-2">
                        <label className="block text-sm text-gray-700 mb-1">
                          Completion Photo (Drive link)
                        </label>
                        <input
                          type="url"
                          placeholder="https://drive.google.com/..."
                          className="border border-gray-300 w-full px-3 py-2 rounded-lg mb-3"
                          value={completionLink}
                          onChange={(e) => setCompletionLink(e.target.value)}
                        />
                        <button
                          onClick={() =>
                            markCompleted(selected.id, completionLink)
                          }
                          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                        >
                          Mark as Completed
                        </button>
                      </div>
                    </>
                  )}

                {selected.status === "Completed" &&
                  selected.completionProof && (
                    <a
                      href={selected.completionProof}
                      target="_blank"
                      rel="noreferrer"
                      className="text-green-700 underline"
                    >
                      View Completion Proof
                    </a>
                  )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
