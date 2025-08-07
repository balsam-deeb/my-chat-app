import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/login&register/Register";
import Login from "./pages/login&register/Login";
import Chat from "../src/pages/Chat";
import UserProfile from "../src/pages/UserProfile";
import HomePage from "../src/pages/HomePage"; 
import "./App.css";
import ResetPassword from "./pages/login&register/ResetPassword";
import ForgotPassword from "./pages/login&register/ForgotPassword";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} /> {/* ✅ Home */}
        <Route path="/login" element={<Login />} /> {/* ✅ Login */}
        <Route path="/register" element={<Register />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/profile/:id" element={<UserProfile />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
