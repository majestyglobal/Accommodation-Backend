import mongoose, { Schema, model } from "mongoose";

const VisaTypeSchema = new Schema(
  {
    _id: { type: String },
    code: { type: String, required: true, unique: true }, // e.g. 'TOURIST', 'E-VISA'
    name: { type: String, required: true }, // display name
  },
  { versionKey: false, timestamps: true, collection: "visa_types" }
);

const VisaModel =
  mongoose.models.VisaTypes || model("VisaTypes", VisaTypeSchema);
export default VisaModel;
