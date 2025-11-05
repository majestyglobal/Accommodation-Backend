import mongoose, { Schema, model } from "mongoose";

const VisaSubTypeSchema = new Schema(
  {
    _id: { type: String },
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    visaTypeCode: {type: String}
  },
  { versionKey: false, timestamps: true, collection: "visa_sub_types" }
);

const VisaSubModel =
  mongoose.models.VisaSubTypes || model("VisaSubTypes", VisaSubTypeSchema);
export default VisaSubModel;
