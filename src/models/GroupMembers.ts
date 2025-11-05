import mongoose, { Schema, model, Model } from "mongoose";

export interface GroupMembers {
  _id: string;
  groupId: string; // Ref to Groups._id
  // visitId: string; // Ref to Visits._id
  profileId: string; // Ref to Profiles._id
  role: "member" | "leader";
  relationship: string;
  passportSnapshot?: any;
  visaSnapshot?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

const groupMembersSchema: Schema = new Schema<GroupMembers>(
  {
    _id: { type: String },
    groupId: { type: String },
    // visitId: { type: String },
    profileId: { type: String },
    role: { type: String }, // ["member", "leader"]
    relationship: {
      type: String,
    },
    passportSnapshot: { type: Schema.Types.Mixed },
    visaSnapshot: { type: Schema.Types.Mixed },
  },
  { versionKey: false, timestamps: true, collection: "groupmembers" }
);

groupMembersSchema.index({ groupId: 1 });
groupMembersSchema.index({ visitId: 1 });
groupMembersSchema.index({ profileId: 1 });

const GroupMembersModel =
  (mongoose.models.GroupMembers as Model<GroupMembers>) ||
  model<GroupMembers>("GroupMembers", groupMembersSchema);

export default GroupMembersModel;