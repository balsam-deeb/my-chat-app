import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { Pencil } from "lucide-react";

export default function UserProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    username: "",
    email: "",
    bio: "",
    avatarUrl: "",
    status: "",
  });

  const baseUrl = "http://localhost:5000/";

 
const fixAvatarUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("data:")) return url; 
 
  if (/^[A-Za-z0-9+/=]+$/.test(url)) {
    return data`:image/jpeg;base64,${url}`; 
  }
  return baseUrl + url;
};

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axios.get(`${baseUrl}api/users/profile/${id}`);
        setUserData(data);
        setForm({
          username: data.username || "",
          email: data.email || "",
          bio: data.bio || "",
          avatarUrl: fixAvatarUrl(data.avatarUrl),
          status: data.status || "",
        });
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      }
    };

    fetchProfile();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const payload = {
        userId: id,
        username: form.username,
        bio: form.bio,
        avatarUrl: form.avatarUrl,
        status: form.status,
      };
      const { data } = await axios.put(
        `${baseUrl}api/users/updateprofile/${id}`,
        payload
      );

      setUserData(data);
      setForm({ 
        username: data.username || "",
        email: data.email || "",
        bio: data.bio || "",
        avatarUrl: fixAvatarUrl(data.avatarUrl),
        status: data.status || "",
      });
      setEditing(false);
    } catch (err) {
      console.error("Failed to update profile:", err);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, avatarUrl: reader.result }));
    };
    reader.readAsDataURL(file);

    
  };
  
  


if (!userData)
  return (
    <div className="h-screen w-screen bg-[url('/images/bg.jpg')] bg-cover bg-center flex items-center justify-center px-4 py-8">
      <div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-3xl shadow-2xl p-8 text-white flex items-center space-x-3 animate-pulse">
        <span className="inline-block w-4 h-4 rounded-full bg-red-400 animate-ping"></span>
        <span className="text-lg font-semibold">Loading profile...</span>
      </div>
    </div>
  );

return (
  <div className="h-screen w-screen bg-[url('/images/bg.jpg')] bg-cover bg-center flex items-center justify-center px-4 py-8">
    <div className="w-full max-w-2xl bg-white/20 backdrop-blur-md border border-white/30 rounded-3xl shadow-2xl p-8 text-white">

      <button
        onClick={() => navigate(-1)}
        className="mb-6 text-violet-300 hover:text-white transition text-3xl"
      >
        &larr;
      </button>

      <div className="flex flex-col items-center mb-6 relative">
        <img
          src={
            form.avatarUrl
              ? form.avatarUrl.startsWith("data:image") ||
                form.avatarUrl.startsWith("http")
                ? form.avatarUrl
                : data`:image/png;base64,${form.avatarUrl}`
              : "/images/profile.jpg"
          }
          alt={form.username}
          className="w-36 h-36 rounded-full object-cover border-4 border-violet-500 shadow-lg"
        />{editing && (
          <label className="absolute bottom-2 right-1/2 translate-x-1/2 bg-white/90 p-1 rounded-full shadow cursor-pointer">
            <Pencil size={18} className="text-violet-600 hover:text-violet-800" />
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>
        )}
      </div>

      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold">{form.username}</h2>
        <p className="text-sm text-white/70">{form.email}</p>
      </div>

      {editing ? (
        <>
          <input
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="اسم المستخدم"
            className="w-full mb-3 px-4 py-2 rounded-lg bg-white/90 text-black placeholder-gray-500 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <input
            type="email"
            value={form.email}
            readOnly
            className="w-full mb-3 px-4 py-2 rounded-lg bg-gray-200 text-gray-500 border border-gray-300 cursor-not-allowed"
          />
          <textarea
            name="bio"
            value={form.bio}
            onChange={handleChange}
            placeholder="About you "
            className="w-full mb-3 px-4 py-2 rounded-lg bg-white/90 text-black placeholder-gray-500 border border-gray-300 resize-none h-24 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <input
            type="text"
            name="status"
            value={form.status}
            onChange={handleChange}
            placeholder="Status"
            className="w-full mb-4 px-4 py-2 rounded-lg bg-white/90 text-black placeholder-gray-500 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />

          <div className="flex justify-end gap-3">
            <button
              onClick={handleSave}
              className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-lg transition"
            >
              Save
            </button>
            <button
              onClick={() => setEditing(false)}
              className="bg-gray-300 hover:bg-gray-400 text-black px-6 py-2 rounded-lg transition"
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="mb-6 space-y-3">
            <p>
              <span className="font-semibold text-white/80">BIO : </span>
              {userData.bio || "not available"}
            </p>
            <p>
              <span className="font-semibold text-white/80">STATUS : </span>
              {userData.status || "not available"}
            </p>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => setEditing(true)}
              className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-lg transition"
            >
              Edit profile
            </button>
          </div>
        </>
      )}
    </div>
  </div>
);

}