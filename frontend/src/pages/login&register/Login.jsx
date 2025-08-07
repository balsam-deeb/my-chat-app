import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [values, setValues] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) =>
    setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post("http://localhost:5000/api/auth/login", {
        email: values.email,
        password: values.password,
      });

      // ✅ Save token in localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("userId", data.user._id);
      localStorage.setItem("chat-user", JSON.stringify(data.user));
      console.log("🔐 Token saved:", localStorage.getItem("token"));
      navigate("/chat");
    } catch (error) {
      console.error(error.response?.data || error.message);
      alert(error.response?.data?.msg || "Login failed. Check your email or password.");
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center relative bg-cover bg-center"
      style={{ backgroundImage: `url(/images/bg.jpg)` }}
    >
      {/* Overlay for contrast */}
      <div className="absolute inset-0 bg-black/40 z-0" />

      {/* Login Card */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-10 w-full max-w-md shadow-2xl border border-white/20 text-white relative z-10">
        <h2 className="text-4xl font-bold text-center mb-8 drop-shadow-md">
          Login to{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500">
            Spax-Chat
          </span>
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block mb-2 font-semibold">Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              onChange={handleChange}
              required
              className="w-full px-4 py-2 rounded-xl bg-white/30 border border-white/40 text-black focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          <div>
            <label className="block mb-2 font-semibold">Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              onChange={handleChange}
              required
              className="w-full px-4 py-2 rounded-xl bg-white/30 border border-white/40 text-black focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          <div className="flex justify-between items-center">
            <a
              href="/forgot-password"
              className="text-sm underline hover:text-pink-300"
            >
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full text-lg font-semibold shadow-lg transition duration-300 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:from-indigo-500 hover:via-pink-500 hover:to-purple-500 text-white"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-white/80">
          Don’t have an account?{" "}
          <a href="/register" className="underline hover:text-pink-400">
            Register
          </a>
        </p>
      </div>
    </div>
  );
}
