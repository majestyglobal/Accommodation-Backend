import mongoose from "mongoose";
const IdentityTypeSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true }, // e.g. 'AADHAAR'
  name: { type: String, required: true },
});
export default mongoose.model("IdentityType", IdentityTypeSchema);
