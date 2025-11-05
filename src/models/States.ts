import mongoose, { Schema, model } from "mongoose";

const StateSchema = new mongoose.Schema(
  {
    _id: { type: String },
    countryCode: { type: String, required: true }, // e.g. 'IN'
    code: { type: String, required: true }, // e.g. 'TN'
    name: { type: String, required: true },
  },
  { versionKey: false, timestamps: true, collection: "state" }
);

StateSchema.index({ countryCode: 1, code: 1 }, { unique: true });

const StateModel = mongoose.models.State || model("State", StateSchema);

export default StateModel;
