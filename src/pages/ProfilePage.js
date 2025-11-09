import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import DashboardLayout from "../components/DashboardLayout";
import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { motion } from "framer-motion";
import { User, Mail, Home, Edit3, Save } from "lucide-react";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    hostel: "",
    room: "",
    phone: "",
  });
  const [saving, setSaving] = useState(false);

  // 🔹 Fetch current user profile
  useEffect(() => {
    const fetchProfile = async () => {
      const u = auth.currentUser;
      if (!u) return;
      const snap = await getDoc(doc(db, "users", u.uid));
      if (snap.exists()) {
        const data = snap.data();
        setProfile(data);
        setForm({
          name: data.name || "",
          email: data.email || u.email,
          role: data.role || "Student",
          hostel: data.hostel || "",
          room: data.room || "",
          phone: data.phone || "",
        });
      }
    };
    fetchProfile();
  }, []);

  // 🔹 Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🔹 Save updated profile
  const handleSave = async () => {
    const u = auth.currentUser;
    if (!u) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "users", u.uid), {
        ...form,
        updatedAt: serverTimestamp(),
      });
      setProfile(form);
      setEditing(false);
      alert("✅ Profile updated successfully!");
    } catch (err) {
      alert("❌ " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!profile)
    return (
      <DashboardLayout>
        <div className="text-center py-20 text-gray-500 animate-pulse">
          Loading profile...
        </div>
      </DashboardLayout>
    );

  return (
    <DashboardLayout>
      <main className="max-w-3xl mx-auto px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-vnit-blue flex items-center gap-2">
              <User size={22} /> Profile
            </h2>
            <button
              onClick={() => setEditing(!editing)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm shadow transition ${
                editing
                  ? "bg-gray-400 hover:bg-gray-500"
                  : "bg-vnit-blue hover:bg-blue-800"
              }`}
            >
              {editing ? <Save size={16} /> : <Edit3 size={16} />}
              {editing ? "Save" : "Edit"}
            </button>
          </div>

          {/* Profile Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Name */}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                disabled={!editing}
                onChange={handleChange}
                className={`w-full p-2 border rounded-lg ${
                  editing
                    ? "border-vnit-blue focus:ring focus:ring-blue-100"
                    : "bg-gray-50"
                }`}
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                Email
              </label>
              <div className="flex items-center gap-2">
                <Mail size={16} className="text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  disabled
                  className="w-full p-2 border rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Role */}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                Role
              </label>
              <input
                type="text"
                name="role"
                value={form.role}
                disabled
                className="w-full p-2 border rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
              />
            </div>

            {/* Hostel */}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                Hostel
              </label>
              <input
                type="text"
                name="hostel"
                value={form.hostel}
                disabled={!editing}
                onChange={handleChange}
                className={`w-full p-2 border rounded-lg ${
                  editing
                    ? "border-vnit-blue focus:ring focus:ring-blue-100"
                    : "bg-gray-50"
                }`}
              />
            </div>

            {/* Room */}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                Room Number
              </label>
              <input
                type="text"
                name="room"
                value={form.room}
                disabled={!editing}
                onChange={handleChange}
                className={`w-full p-2 border rounded-lg ${
                  editing
                    ? "border-vnit-blue focus:ring focus:ring-blue-100"
                    : "bg-gray-50"
                }`}
              />
            </div>

            {/* Phone */}
            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                Contact Number
              </label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                disabled={!editing}
                onChange={handleChange}
                className={`w-full p-2 border rounded-lg ${
                  editing
                    ? "border-vnit-blue focus:ring focus:ring-blue-100"
                    : "bg-gray-50"
                }`}
              />
            </div>
          </div>

          {/* Save Button */}
          {editing && (
            <button
              onClick={handleSave}
              disabled={saving}
              className="mt-8 w-full py-2.5 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-shadow duration-200 shadow-sm hover:shadow-md"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          )}
        </motion.div>
      </main>
    </DashboardLayout>
  );
}
