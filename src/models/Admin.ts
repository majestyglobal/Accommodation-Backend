import mongoose, { Schema, model } from "mongoose";

export interface Admin {
  _id: string;
  name: string;
  userName: string;
  password: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const adminSchema: Schema = new Schema<Admin>(
  {
    _id: { type: String },
    name: { type: String, required: true },
    userName: { type: String, required: true },
    password: { type: String, required: true },
  },
  { versionKey: false, timestamps: true, collection: "admin" }
);

const AdminModel =
  (mongoose.models.Admin as mongoose.Model<Admin>) ||
  model<Admin>("Admin", adminSchema);
export default AdminModel;
