import mongoose, { Schema, model } from "mongoose";

export interface Ashrams {
  _id: string;
  name: string;
  location?: string;
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const ashramsSchema: Schema = new Schema<Ashrams>(
  {
    _id: { type: String },
    name: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    active: { type: Boolean, default: true },
  },
  { versionKey: false, timestamps: true, collection: "ashrams" }
);
ashramsSchema.index({ name: 1, location: 1 }, { unique: false });

const AshramModel =
  (mongoose.models.Ashrams as mongoose.Model<Ashrams>) ||
  model<Ashrams>("Ashrams", ashramsSchema);
export default AshramModel;
