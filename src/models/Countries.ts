import mongoose, { Schema, model } from "mongoose";

const CountrySchema = new Schema(
  {
    _id: { type: String },
    code: { type: String, required: true, unique: true }, // e.g. 'IN'
    name: { type: String, required: true },
  },
  { versionKey: false, timestamps: true, collection: "country" }
);

const CountryModel = mongoose.models.Country || model("Country", CountrySchema);
export default CountryModel;
