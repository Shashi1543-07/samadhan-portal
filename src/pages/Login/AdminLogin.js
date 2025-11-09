import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const docRef = doc(db, "admins", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const adminData = docSnap.data();
        if (adminData.role === "admin" && adminData.email === email) {
          navigate("/admin");
        } else {
          setError("Access denied — not an authorized admin.");
        }
      } else {
        setError("Admin record not found in database.");
      }
    } catch (err) {
      console.error(err);
      setError("Invalid credentials or admin not found.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#6B46C1] via-[#805AD5] to-[#B794F4] relative overflow-hidden">
      {/* Decorative Blurred Circles */}
      <div className="absolute w-80 h-80 bg-purple-400 opacity-20 rounded-full blur-3xl top-10 left-10 animate-pulse"></div>
      <div className="absolute w-80 h-80 bg-pink-400 opacity-20 rounded-full blur-3xl bottom-10 right-10 animate-pulse"></div>

      {/* Login Card */}
      <form
        onSubmit={handleLogin}
        className="relative z-10 bg-white/10 backdrop-blur-lg border border-white/20 text-white p-10 rounded-3xl shadow-2xl w-full max-w-md"
      >
        {/* SAMADHAN Title */}
        <h1 className="text-4xl font-serif text-center mb-1 tracking-wide drop-shadow-lg">
          SAMADHAN
        </h1>
        <p className="text-center text-purple-200 mb-8 text-lg font-light tracking-wide">
          Admin Access Panel
        </p>

        {/* Inputs */}
        <div className="space-y-4">
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 text-lg rounded-lg bg-white/20 border border-white/30 placeholder-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-300"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 text-lg rounded-lg bg-white/20 border border-white/30 placeholder-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-300"
            required
          />
        </div>

        {/* Error Message */}
        {error && (
          <p className="text-red-300 text-sm text-center mt-3 bg-red-800/30 p-2 rounded-lg">
            {error}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full mt-6 py-3 text-lg font-semibold rounded-xl transition-all duration-300 ${
            loading
              ? "bg-purple-400 cursor-not-allowed"
              : "bg-purple-600 hover:bg-purple-700 shadow-lg hover:shadow-purple-800/40"
          }`}
        >
          {loading ? "Verifying..." : "Login"}
        </button>

        {/* Back Link */}
        <p
          onClick={() => navigate("/")}
          className="text-center text-purple-200 text-sm mt-5 cursor-pointer hover:text-white transition"
        >
          ← Back to Role Selection
        </p>
      </form>
    </div>
  );
}
