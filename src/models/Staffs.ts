import mongoose, { Schema, model } from "mongoose";

export interface Staffs {
  _id: string;
  ashramId: string;
  name: string;
  userName: string;
  password: string;
  phoneNumber?: string;
  permissions?: string[]; // enum - allocation, vacation, maintanence, extension, reports, userManagement, settings

  createdAt?: Date;
  updatedAt?: Date;
}

const staffsSchema: Schema = new Schema<Staffs>(
  {
    _id: { type: String },
    ashramId: { type: String, required: true },
    name: { type: String, required: true },
    userName: { type: String, required: true },
    password: { type: String, required: true },
    phoneNumber: { type: String },
    permissions: { type: [String], default: [] },
  },
  { versionKey: false, timestamps: true, collection: "staffs" }
);

staffsSchema.index({ ashramId: 1, userName: 1 }, { unique: true });

const StaffsModel =
  (mongoose.models.Staffs as mongoose.Model<Staffs>) ||
  model<Staffs>("Staffs", staffsSchema);
export default StaffsModel;
