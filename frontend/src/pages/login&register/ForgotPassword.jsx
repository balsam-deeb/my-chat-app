import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/forgot-password",
        { email }
      );
      setMessage(res.data.msg);
      
      localStorage.setItem("reset-email", email);
      navigate("/reset-password");
    } catch (err) {
      setMessage(err.response?.data?.msg || "An error occurred");
    }
  };

   return (
    <div className="min-h-screen flex items-center justify-center bg-[url('/images/cloud-computing-illustration-technology.jpg')] bg-cover bg-center">
      <div className="bg-white/20 backdrop-blur-md rounded-3xl p-8 w-full max-w-md shadow-lg border border-white/20 text-white">
        <h2 className="text-3xl font-bold text-center mb-6">
          Recover Password
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Your Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-xl bg-white/30 border border-white/40 text-black focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-red-400 hover:bg-red-500 transition text-white font-bold text-lg"
          >
            Send Code
          </button>
        </form>
        {message && <p className="mt-4 text-center text-sm">{message}</p>}
      </div>
    </div>
  );
}
