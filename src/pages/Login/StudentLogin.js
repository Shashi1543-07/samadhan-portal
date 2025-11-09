import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";

export default function StudentLogin() {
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

      // 🔍 Check Firestore for role validation
      const docRef = doc(db, "students", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists() && docSnap.data().role === "student") {
        navigate("/student");
      } else {
        setError("Access denied: not a student account.");
      }
    } catch (err) {
      setError("Login failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#2563EB] via-[#3B82F6] to-[#60A5FA] relative overflow-hidden">
      {/* Decorative background lights */}
      <div className="absolute w-96 h-96 bg-blue-400 opacity-20 rounded-full blur-3xl top-10 left-10 animate-pulse"></div>
      <div className="absolute w-96 h-96 bg-indigo-400 opacity-20 rounded-full blur-3xl bottom-10 right-10 animate-pulse"></div>

      {/* Login Card */}
      <form
        onSubmit={handleLogin}
        className="relative z-10 bg-white/10 backdrop-blur-lg border border-white/20 text-white p-10 rounded-3xl shadow-2xl w-full max-w-md"
      >
        {/* SAMADHAN Title */}
        <h1 className="text-4xl font-serif text-center mb-1 tracking-wide drop-shadow-lg">
          SAMADHAN
        </h1>
        <p className="text-center text-blue-100 mb-8 text-lg font-light tracking-wide">
          Student Login Portal
        </p>

        {/* Inputs */}
        <div className="space-y-4">
          <input
            type="email"
            placeholder="Email ID"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 text-lg rounded-lg bg-white/20 border border-white/30 placeholder-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 text-lg rounded-lg bg-white/20 border border-white/30 placeholder-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
            required
          />
        </div>

        {/* Error */}
        {error && (
          <p className="text-red-300 text-sm text-center mt-3 bg-red-800/30 p-2 rounded-lg">
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full mt-6 py-3 text-lg font-semibold rounded-xl transition-all duration-300 ${
            loading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-blue-800/40"
          }`}
        >
          {loading ? "Verifying..." : "Login"}
        </button>

        {/* Register */}
        <p className="text-center text-blue-100 text-sm mt-5">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/register/student")}
            className="cursor-pointer font-semibold text-white hover:text-blue-200"
          >
            Register here
          </span>
        </p>

        {/* Back */}
        <p
          onClick={() => navigate("/")}
          className="text-center text-blue-200 text-sm mt-3 cursor-pointer hover:text-white transition"
        >
          ← Back to Role Selection
        </p>
      </form>
    </div>
  );
}
