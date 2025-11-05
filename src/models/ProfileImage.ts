import mongoose from "mongoose";

const ProfileImageSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true }, // UUID (string, for consistency)
    path: { type: String, required: true }, // e.g. "uploads/profile-images/abc.jpg"
    uploadedBy: { type: String, default: null }, // optional: staff or user ID
    linkedProfileId: { type: String, default: null }, // linked to profile after creation
  },
  { versionKey: false, timestamps: true, collection: "profile_images" }
);

// Index for efficient lookup
ProfileImageSchema.index({ linkedProfileId: 1 });

const ProfileImageModel =
  mongoose.models.ProfileImages ||
  mongoose.model("ProfileImage", ProfileImageSchema);

export default ProfileImageModel;
