import mongoose, { Schema, model, Model } from "mongoose";

export interface Groups {
  _id: string;
  groupNumber: string;
  leaderProfileId: string; 
  parentGroupId?: string; 
  // expectedFromDate: Date;
  // expectedToDate: Date;
  fromDate: Date;
  toDate: Date;
  purpose?: string;
  visaPending: boolean;
  createdBy: {
    userId?: string;
    channel: "online" | "admin" | "staff";
  };
  status: "draft" | "ready" | "checkedIn" | "checkedOut" | "cancelled";
  createdAt?: Date;
  updatedAt?: Date;
}

const groupsSchema: Schema = new Schema<Groups>(
  {
    _id: { type: String },
    groupNumber: { type: String, required: true },
    leaderProfileId: { type: String, required: true },
    parentGroupId: { type: String },
    // expectedFromDate: { type: Date, required: true },
    // expectedToDate: { type: Date, required: true },
    createdBy: {
      userId: { type: String }, 
      channel: {
        type: String,
        enum: ["online", "admin", "staff"],
        required: true,
      },
    },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    purpose: { type: String },
    visaPending: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "ready", "checkedIn", "checkedOut", "cancelled"],
      default: "ready",
    },
  },
  { versionKey: false, timestamps: true, collection: "groups" }
);

groupsSchema.index({ groupNumber: 1 });
groupsSchema.index({ leaderProfileId: 1 });
groupsSchema.index({ parentGroupId: 1 });

const GroupsModel =
  (mongoose.models.Groups as Model<Groups>) ||
  model<Groups>("Groups", groupsSchema);

export default GroupsModel;