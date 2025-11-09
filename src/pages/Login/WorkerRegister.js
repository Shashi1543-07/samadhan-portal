import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function WorkerRegister() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    username: "",
    email: "",
    password: "",
    profession: "",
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
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const user = userCredential.user;

      await setDoc(doc(db, "workers", user.uid), {
        name: formData.name,
        mobile: formData.mobile,
        username: formData.username,
        email: formData.email,
        profession: formData.profession,
        role: "worker",
        createdAt: new Date().toISOString(),
      });

      navigate("/login/worker");
    } catch (err) {
      console.error(err);
      setError("Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-500 to-green-700">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200"
      >
        <h2 className="text-2xl font-bold text-center text-green-600 mb-3">
          Worker Registration
        </h2>
        <p className="text-center text-gray-500 mb-6">Create your worker profile</p>

        {[
          { name: "name", placeholder: "Full Name" },
          { name: "mobile", placeholder: "Mobile Number" },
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

        <select
          name="profession"
          value={formData.profession}
          onChange={handleChange}
          className="w-full p-2 mb-3 border rounded"
          required
        >
          <option value="">Select Profession</option>
          <option value="Plumber">Plumber</option>
          <option value="Electrician">Electrician</option>
          <option value="Cleaner">Cleaner</option>
          <option value="Civil">Civil</option>
          <option value="Other">Other</option>
        </select>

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
            loading ? "bg-green-400" : "bg-green-600 hover:bg-green-700"
          } text-white py-2 rounded-lg transition`}
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <p
          onClick={() => navigate("/login/worker")}
          className="text-center text-gray-400 text-xs mt-3 cursor-pointer hover:text-gray-600"
        >
          Already have an account? Login
        </p>
      </form>
    </div>
  );
}
