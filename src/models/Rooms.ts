import mongoose, { Schema, model } from "mongoose";

export interface Rooms {
  _id: string;
  ashramId: string;
  roomType: string;
  categoryId: string;
  category: string;
  roomNumber: string;
  dormName?: string;
  capacity?: number;
  occupiedCount?: number;
  status: string; // "vacant" | "occupied" | "reserved" | "maintenance" | "guest"
  keyStatus: string; //"osp" | "osnp" | "oap" | "oanp" | "ct" | "octp" | "octn" | "kob"
  allottee?: Record<string, any> | null;
  //{
  //   name: string,
  //   address: string,
  //   city: string,
  //   pincode: string,
  //   phone: string,
  //   statecode: string
  // },
  nominee?: string;
  // permanentOccupancyStatus?: string; //"osp" | "osnp" | "oap" | "oanp" | "ct" | "octp" | "octn" | "kob"
  rentable?: boolean;
  CT?: boolean;
  remarks?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

const roomsSchema: Schema = new Schema<Rooms>(
  {
    _id: { type: String },
    ashramId: { type: String, required: true },
    roomType: { type: String },
    categoryId: { type: String, required: true },
    category: { type: String },
    roomNumber: { type: String },
    dormName: { type: String },
    capacity: { type: Number },
    occupiedCount: { type: Number },
    status: { type: String, required: true },
    keyStatus: { type: String },
    allottee: { type: Schema.Types.Mixed, default: null },
    nominee: { type: String },
    // permanentOccupancyStatus: { type: String },
    rentable: { type: Boolean, default: true },
    CT: { type: Boolean, default: false },
    remarks: { type: String },
  },
  { versionKey: false, timestamps: true, collection: "rooms" }
);

roomsSchema.index({ ashramId: 1, roomNumber: 1 }, { unique: false });

const RoomsModel =
  (mongoose.models.Rooms as mongoose.Model<Rooms>) ||
  model<Rooms>("Rooms", roomsSchema);
export default RoomsModel;
