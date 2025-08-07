import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    group: { type: mongoose.Schema.Types.ObjectId, ref: "Group" }, 
    message: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },

    file: {
      url: String,
      type: { type: String, enum: ["voice", "image", "video", "document"] },
      name: String, // اسم الملف الاختياري
      size: Number, // حجم الملف
    },

    delivered: { type: Boolean, default: false },
    read: { type: Boolean, default: false },
    editedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

messageSchema.virtual("canEdit").get(function () {
  if (!this.editedAt) {
    const THREE_HOURS = 3 * 60 * 60 * 1000;
    return Date.now() - this.createdAt.getTime() <= THREE_HOURS;
  }
  return false;
});

messageSchema.set("toJSON", { virtuals: true });
messageSchema.set("toObject", { virtuals: true });

export default mongoose.model("Message", messageSchema);
