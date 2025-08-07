import Group from "../Models/Group.js";

export const createGroup = async (req, res) => {
  try {
    const { name, members, description } = req.body;
    const creator = req.user.userId;

    const membersArray =
      typeof members === "string" ? JSON.parse(members) : members;

    const group = await Group.create({
      name,
      creator,
      members: [creator, ...membersArray],
      description,
      avatar: req.file
        ? {
            data: req.file.buffer,
            contentType: req.file.mimetype,
          }
        : undefined,
    });

    res.status(201).json(group);
  } catch (err) {
    console.error(" Error creating group:", err.message);
    res
      .status(500)
      .json({ msg: "An error occurred while creating the group. ", error: err.message });
  }
};


export const updateGroup = async (req, res) => {
  try {
    const updateData = {
      name: req.body.name,
      members: req.body.members,
      description: req.body.description,
    };

    if (req.file) {
      updateData.avatar = {
        data: req.file.buffer,
        contentType: req.file.mimetype,
      };
    }

    const group = await Group.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });
    if (!group) return res.status(404).json({ msg: "Group not found" });

    res.json(group);
  } catch (err) {
    res.status(500).json({ msg: "Failed to update ", error: err.message });
  }
};

export const updateGroupAvatar = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: "Group not found" });

    group.avatar = {
      data: req.file.buffer,
      contentType: req.file.mimetype,
    };

    await group.save();
    res.status(200).json({ msg: " Sunset image updated successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ msg: "An error occurred while uploading the image.", error: err.message });
  }
};

export const getGroupsByUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const groups = await Group.find({
      members: userId,
      status: "active",
    }).populate("members", "username _id");

 
    const formattedGroups = groups.map((group) => {
      const avatarBase64 = group.avatar?.data
        ? group.avatar.data.toString("base64")
        : null;

      return {
        ...group.toObject(),
        avatar: avatarBase64
          ? {
              data: avatarBase64,
              contentType: group.avatar.contentType,
            }
          : null,
      };
    });

    res.json(formattedGroups);
  } catch (err) {
    res.status(500).json({
      msg: " Failed to bring groups",
      error: err.message,
    });
  }
};


export const getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id).populate(
      "members",
      "_id username"
    );
    if (!group) return res.status(404).json({ msg: "Group not found" });
    res.json(group);
  } catch (err) {
    res.status(500).json({ msg: "Internal error", error: err.message });
  }
};

export const deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ msg: " Group not found " });

    if (group.creator.toString() !== req.user.userId)
      return res
        .status(403)
        .json({ msg: " You do not have permission to delete this group" });

    await Group.findByIdAndDelete(req.params.id);
    res.json({ msg: "The group was successfully deleted." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
