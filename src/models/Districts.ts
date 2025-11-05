import mongoose, { Schema, model } from "mongoose";

const DistrictSchema = new mongoose.Schema(
  {
    _id: { type: String },
    stateCode: { type: String, required: true }, // e.g. 'IN'
    code: { type: String, required: true }, // e.g. 'TN'
    name: { type: String, required: true },
  },
  { versionKey: false, timestamps: true, collection: "district" }
);

DistrictSchema.index({ stateCode: 1, code: 1 }, { unique: true });

const DistrictModel = mongoose.models.District || model("District", DistrictSchema);

export default DistrictModel;
