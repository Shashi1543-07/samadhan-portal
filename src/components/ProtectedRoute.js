import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";

export default function ProtectedRoute({ children, allowedRole }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);

        try {
          let detectedRole = null;

          // 🔹 Step 1: Check if the user is an admin (Firestore + fallback)
          if (
            currentUser.email === "admin@vnit.edu" ||
            currentUser.email === "admin@gmail.com" ||
            currentUser.email === "adminvnit@gmail.com"
          ) {
            // 🔸 Try Firestore 'admins' collection for verification
            const adminDoc = doc(db, "admins", currentUser.uid);
            const adminSnap = await getDoc(adminDoc);

            if (adminSnap.exists()) {
              detectedRole = adminSnap.data().role || "admin";
            } else {
              // fallback: treat hardcoded admins as valid
              detectedRole = "admin";
            }
          }

          // 🔹 Step 2: If not admin, check for student or worker
          if (!detectedRole) {
            const roleCollections = [
              { name: "students", role: "student" },
              { name: "workers", role: "worker" },
            ];

            for (const col of roleCollections) {
              const q = query(
                collection(db, col.name),
                where("email", "==", currentUser.email)
              );
              const snap = await getDocs(q);
              if (!snap.empty) {
                detectedRole = col.role;
                break;
              }
            }
          }

          setRole(detectedRole);
        } catch (err) {
          console.error("🔥 Firestore role verification error:", err);
          setError("Permission error: Unable to verify user role.");
        }
      } else {
        setUser(null);
        setRole(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // ⏳ Loading indicator
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-gray-500 text-lg">
        Loading dashboard...
      </div>
    );
  }

  // ⚠️ Error message display
  if (error) {
    return (
      <div className="h-screen flex flex-col items-center justify-center text-red-500 text-lg">
        <p>{error}</p>
        <p className="text-gray-500 text-sm mt-2">
          Check Firestore permissions or authentication setup.
        </p>
      </div>
    );
  }

  // 🚫 No user logged in → back to homepage
  if (!user) return <Navigate to="/" replace />;

  // 🚫 Role doesn’t match → block access
  if (role !== allowedRole) {
    console.warn(
      `Unauthorized: Expected role "${allowedRole}", but got "${role}"`
    );
    return <Navigate to="/" replace />;
  }

  // ✅ Allow access
  return children;
}
