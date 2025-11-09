import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function StudentRegister() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    idNo: "",
    enrollmentNo: "",
    mobile: "",
    hostel: "",
    room: "",
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Create Firebase Auth account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const user = userCredential.user;

      // Create Firestore record for the student
      await setDoc(doc(db, "students", user.uid), {
        name: formData.name,
        idNo: formData.idNo,
        enrollmentNo: formData.enrollmentNo,
        mobile: formData.mobile,
        hostel: formData.hostel,
        room: formData.room,
        username: formData.username,
        email: formData.email,
        role: "student",
        createdAt: new Date().toISOString(),
      });

      navigate("/login/student");
    } catch (err) {
      console.error(err);
      setError("Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-700">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200"
      >
        <h2 className="text-2xl font-bold text-center text-blue-600 mb-3">
          Student Registration
        </h2>
        <p className="text-center text-gray-500 mb-6">Create your account</p>

        {[
          { name: "name", placeholder: "Full Name" },
          { name: "idNo", placeholder: "ID Number" },
          { name: "enrollmentNo", placeholder: "Enrollment Number" },
          { name: "mobile", placeholder: "Mobile Number" },
          { name: "hostel", placeholder: "Hostel Name" },
          { name: "room", placeholder: "Room Number eg. F-04" },
          { name: "username", placeholder: "Username" },
          { name: "email", placeholder: "Email ID" },
        ].map((field) => (
          <input
            key={field.name}
            type={field.name === "email" ? "email" : "text"}
            name={field.name}
            placeholder={field.placeholder}
            value={formData[field.name]}
            onChange={handleChange}
            className="w-full p-2 mb-3 border rounded"
            required
          />
        ))}

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full p-2 mb-3 border rounded"
          required
        />

        {error && <p className="text-red-500 text-sm mb-3 text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className={`w-full ${
            loading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"
          } text-white py-2 rounded-lg transition`}
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <p
          onClick={() => navigate("/login/student")}
          className="text-center text-gray-400 text-xs mt-3 cursor-pointer hover:text-gray-600"
        >
          Already have an account? Login
        </p>
      </form>
    </div>
  );
}
