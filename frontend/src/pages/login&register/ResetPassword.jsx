import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const email = localStorage.getItem("reset-email");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/reset-password",
        {
          email,
          resetCode,
          newPassword,
        }
      );
      setMessage(res.data.msg);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setMessage(err.response?.data?.msg || "An error occurred");
    }
  };

   return (
    <div className="min-h-screen flex items-center justify-center bg-[url('/images/cloud-computing-illustration-technology.jpg')] bg-cover bg-center">
      <div className="bg-white/20 backdrop-blur-md rounded-3xl p-8 w-full max-w-md shadow-lg border border-white/20 text-white">
        <h2 className="text-3xl font-bold text-center mb-6">
          Chang Your Password
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Enter the code"
            value={resetCode}
            onChange={(e) => setResetCode(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-xl bg-white/30 border border-white/40 text-black"
          />
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-xl bg-white/30 border border-white/40 text-black"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-red-400 hover:bg-red-500 transition text-white font-bold text-lg"
          >
            Reset
          </button>
        </form>
        {message && <p className="mt-4 text-center text-sm">{message}</p>}
      </div>
    </div>
  );
}