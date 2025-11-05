import mongoose, { Schema, model, Model } from "mongoose";

export interface Counters {
  _id: string;
  name: string;
  date: string;
  value: number;
}
const countersSchema: Schema = new Schema<Counters>({
  _id: { type: String },
  name: { type: String, required: true, unique: true },
  date: { type: String},
  value: { type: Number, default: 0 }
}, { collection: "counters" });

countersSchema.index({ name: 1 });

const CountersModel =
  (mongoose.models.Counters as Model<Counters>) ||
  model<Counters>("Counters", countersSchema);

export default CountersModel;