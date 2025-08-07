import React, { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const navigate = useNavigate();
   const backgroundImageUrl = "/images/bg.jpg";
  const profileImageUrl = "/images/girl.jpg"; 

 return (
     <div
      className="relative h-screen w-screen bg-cover bg-center overflow-hidden flex items-center justify-center"
      style={{ backgroundImage: `url(${backgroundImageUrl})` }}
    >
      {/* Dark overlay for contrast */}
      <div className="absolute inset-0 bg-black/40 z-0" />

      {/* Glassmorphism Box */}
      <div className="relative z-10 w-full max-w-[1000px] backdrop-blur-md bg-white/10 rounded-2xl shadow-xl p-10 flex flex-col md:flex-row items-center md:items-start space-y-8 md:space-y-0 md:space-x-10">
        
       {/* Left Side: Text and buttons */}
<div className="flex-1 text-center md:text-left space-y-6">
  <h1 className="text-white text-4xl md:text-5xl font-extrabold drop-shadow-lg">
    Welcome to{" "}
    <span 
      className="uppercase font-extrabold bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent"
      style={{ fontFamily: "'Oswald', sans-serif" }}
    >
      Spax-Chat
      {/* CHATIFY */}
    </span>
  </h1>
  <p className="text-gray-300 max-w-md mx-auto md:mx-0 text-lg">
    Join the ultimate space to connect, share, and celebrate your moments in a safe and vibrant community. Your journey begins here!
  </p>
  <div className="flex flex-col md:flex-row md:space-x-4 space-y-4 md:space-y-0 justify-center md:justify-start">
    <button
      onClick={() => navigate("/login")}
      className="bg-violet-500 hover:bg-pink-600 transition text-white px-10 py-3 rounded-full text-lg font-semibold shadow-lg"
    >
      Log In
    </button> <br />
    <button
      onClick={() => navigate("/register")}
      className="text-white underline hover:text-cyan-300 transition"
    >
      Create New Account
    </button>
  </div>
</div>


        {/* Right Side: Circular photo */}
        <div className="flex-shrink-0">
          <div className="w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-4 border-white shadow-lg">
            <img
              src={profileImageUrl}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
