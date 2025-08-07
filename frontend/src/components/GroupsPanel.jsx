import { useEffect, useState } from "react";
import axios from "axios";

export default function GroupsPanel({
  userId,
  setCurrentChat,
  setCurrentSection,
}) {
  const [groups, setGroups] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const token = localStorage.getItem("token");

  // 📥 جلب الغروبات
  useEffect(() => {
    async function fetchGroups() {
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/groups/by-user/${userId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setGroups(data.map((g) => ({ ...g, showMenu: false })));
      } catch (err) {
        console.error(" Failed to bring groups:", err);
      }
    }
    fetchGroups();
  }, [userId]);

 
  useEffect(() => {
    async function fetchUsers() {
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/users/all/${userId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setAllUsers(data);
      } catch (err) {
        console.error(" Failed to bring users:", err);
      }
    }
    fetchUsers();
  }, [userId]);

  
  const handleGroupSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("members", JSON.stringify(selectedMembers));
    if (avatar) formData.append("avatar", avatar);

    try {
      if (isEditMode && editingGroupId) {
        const { data } = await axios.put(
          `http://localhost:5000/api/groups/${editingGroupId}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setGroups((prev) =>
          prev.map((g) =>
            g._id === editingGroupId ? { ...data, showMenu: false } : g
          )
        );
      } else {
        const { data } = await axios.post(
          "http://localhost:5000/api/groups/create",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setGroups((prev) => [...prev, { ...data, showMenu: false }]);
      }

     
      setShowForm(false);
      setIsEditMode(false);
      setEditingGroupId(null);
      setName("");
      setDescription("");
      setAvatar(null);
      setSelectedMembers([]);
    } catch (err) {
      console.error(" Failed to create/edit group:", err);
    }
  };

  const handleDeleteGroup = async (groupId) => {
    try {
      await axios.delete(`http://localhost:5000/api/groups/${groupId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setGroups((prev) => prev.filter((g) => g._id !== groupId));
    } catch (err) {
      console.error(" Failed to delete group:", err);
    }
  };

  return (
    <div className="flex-1 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6 shadow-lg text-white overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold"> my groups</h2>
        <button
          onClick={() => {
            setShowForm((prev) => !prev);
            setIsEditMode(false);
            setEditingGroupId(null);
            setName("");
            setDescription("");
            setAvatar(null);
            setSelectedMembers([]);
          }}
          className="bg-red-400 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
        >
          + Create Group
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleGroupSubmit} className="mb-6 space-y-3">
          <input
            type="text"
            placeholder="Group Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full p-2 rounded bg-white/20 placeholder:text-white border border-white/30"
          />
          <textarea
            placeholder="disecription(optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2 rounded bg-white/20 placeholder:text-white border border-white/30"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatar(e.target.files[0])}
            className="w-full p-2 bg-white/10 text-white"
          />
          <label className="font-semibold">Choose members:</label>
          <div className="flex flex-col gap-3">
            {allUsers.map((user) => {
              const avatarUrl = user.avatar?.data
                ? `data:${user.avatar.contentType};base64,${user.avatar.data}`
                : "./images/profile.jpg";

              return (
                <label
                  key={user._id}
                  className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-2 rounded-lg border border-white/20 hover:bg-white/20 transition"
                >
                  <input
                    type="checkbox"
                    value={user._id}
                    checked={selectedMembers.includes(user._id)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setSelectedMembers((prev) =>
                        checked
                          ? [...prev, user._id]
                          : prev.filter((id) => id !== user._id)
                      );
                    }}
                    className="accent-red-500"
                  />
                  <img
                    src={avatarUrl}
                    alt={user.username}
                    className="w-10 h-10 rounded-full border border-white object-cover"
                  />
                  <span className="text-white font-medium">
                    {user.username}
                  </span>
                </label>
              );
            })}
          </div>

          <button
            type="submit"
            className="w-30 bg-white/10 backdrop-blur-xs border border-white/30 text-white py-2 rounded-xl transition duration-300 font-semibold shadow-md hover:bg-red-400 hover:bg-opacity-30"
          >
            {isEditMode ? "✏️ Edit" : "✅ Create"}
          </button>
        </form>
      )}

      {groups.length === 0 ? (
        <p className="text-white/70">you have not groups.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {groups.map((group) => {
            const avatarUrl = group.avatar?.data
              ? `data:${group.avatar.contentType};base64,${group.avatar.data}`
              : "./images/group-default.jpg";

            return (
              <div
                key={group._id}
                onClick={() => {
                  setCurrentChat({ ...group, type: "group" });
                  setCurrentSection("chat");
                }}
                className="p-4 bg-white/20 rounded-xl flex flex-col gap-2 hover:bg-red-400 hover:bg-opacity-30 transition cursor-pointer relative"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={avatarUrl}
                    alt={group.name}
                    className="w-14 h-14 rounded-full border-2 border-white object-cover"
                  />
                  <div>
                    <h3 className="font-semibold">{group.name}</h3>
                    <p className="text-sm text-white/70">
                      {group.members.length} members
                    </p>
                  </div>

                  <div className="relative ml-auto">
                    <button
                      className="text-white cursor-pointer w-10 h-10"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGroups((prev) =>
                          prev.map((g) =>
                            g._id === group._id
                              ? { ...g, showMenu: !g.showMenu }
                              : { ...g, showMenu: false }
                          )
                        );
                      }}
                    >
                      ⋮
                    </button>

                    {group.showMenu && (
                      <div
                        className="absolute right-0 top-6 bg-white text-black rounded shadow z-10 w-32"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          className="w-full text-left px-4 py-2 text-sm hover:bg-yellow-100"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowForm(true);
                            setIsEditMode(true);
                            setEditingGroupId(group._id);
                            setName(group.name);
                            setDescription(group.description);
                            setSelectedMembers(
                              group.members.map((m) =>
                                typeof m === "string" ? m : m._id
                              )
                            );
                            setAvatar(null);
                            setGroups((prev) =>
                              prev.map((g) =>
                                g._id === group._id
                                  ? { ...g, showMenu: false }
                                  : g
                              )
                            );
                          }}
                        >
                          ✏️ Edit
                        </button>

                        <button
                          className="w-full text-left px-4 py-2 text-sm hover:bg-red-100"
                          onClick={() => handleDeleteGroup(group._id)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}