import mongoose, { Schema, model } from "mongoose";

export interface RoomCategories {
  _id: string;
  name: string;
  ashramId: string;
  tariffs?: Record<string, any>; //{ general: number, allottee: number, donor: number, staff: number }
  createdAt?: Date;
  updatedAt?: Date;
}

const roomCategoriesSchema: Schema = new Schema<RoomCategories>(
  {
    _id: { type: String },
    name: { type: String, required: true, trim: true },
    ashramId: { type: String, required: true },
    tariffs: { type: Schema.Types.Mixed, default: {} },
  },
  { versionKey: false, timestamps: true, collection: "room_categories" }
);

roomCategoriesSchema.index({ ashramId: 1, name: 1 }, { unique: false });
const RoomCategoriesModel =
  (mongoose.models.RoomCategories as mongoose.Model<RoomCategories>) ||
  model<RoomCategories>("RoomCategories", roomCategoriesSchema);

export default RoomCategoriesModel;
