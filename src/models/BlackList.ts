import mongoose, { Schema, model, Model } from "mongoose";

export interface Blacklists {
  _id: string;
  fullName?: string;
  phone?: string;
  email?: string;
  idNumber: string; // Aadhaar or Passport
  idType: "Aadhaar" | "Passport" | "Other";
  nationality?: string;
  reason: string;
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const blacklistsSchema: Schema = new Schema<Blacklists>(
  {
    _id: { type: String },
    fullName: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true },
    idNumber: { type: String, required: true, trim: true },
    idType: { type: String, enum: ["Aadhaar", "Passport", "Other"], required: true },
    nationality: { type: String },
    reason: { type: String, required: true },
    active: { type: Boolean, default: true },
  },
  { versionKey: false, timestamps: true, collection: "blacklists" }
);

// Indexes for fast checking
blacklistsSchema.index({ idNumber: 1, active: 1 });
blacklistsSchema.index({ phone: 1, active: 1 });

const BlacklistsModel =
  (mongoose.models.Blacklists as Model<Blacklists>) ||
  model<Blacklists>("Blacklists", blacklistsSchema);

export default BlacklistsModel;