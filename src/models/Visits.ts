import mongoose, { Schema, model, Model } from "mongoose";

export interface Visits {
  _id: string;
  // profileId: string; // Ref to Profiles._id
  groupId: string; // Ref to Groups._id
  bookingId?: string; // Ref to Bookings._id
  fromDate: Date;
  toDate: Date;
  actualCheckinAt?: Date;
  actualCheckoutAt?: Date;
  purpose?: string;
  visaPending: boolean;
  createdBy: {
    userId?: string;
    channel: "online" | "staff" | "self";
  };
  createdAt?: Date;
  updatedAt?: Date;
}

const visitsSchema: Schema = new Schema<Visits>(
  {
    _id: { type: String },
    // profileId: { type: String, required: true },
    groupId: { type: String, required: true },
    bookingId: { type: String },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    // purpose: { type: String },
    purpose: { type: String, default: null },
    visaPending: { type: Boolean, default: false },
    createdBy: {
      userId: { type: String },
      channel: {
        type: String,
        enum: ["online", "staff", "self"],
        required: true,
      },
    },
  },
  { versionKey: false, timestamps: true, collection: "visits" }
);

visitsSchema.index({ profileId: 1 });
visitsSchema.index({ groupId: 1 });
visitsSchema.index({ bookingId: 1 });

const VisitsModel =
  (mongoose.models.Visits as Model<Visits>) ||
  model<Visits>("Visits", visitsSchema);

export default VisitsModel;