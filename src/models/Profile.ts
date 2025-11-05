import mongoose from "mongoose";

const IdProofSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // e.g. "AADHAAR", "PASSPORT", "DL"
    number: { type: String, required: true },
    issuedAt: { type: String, default: null },
    issueDate: { type: Date, default: null },
    expiry: { type: Date, default: null },
  },
  { _id: false }
);

const RelationSchema = new mongoose.Schema(
  {
    profileId: { type: String },
    relationship: { type: String }, // e.g., 'spouse', 'child'
  },
  { _id: false }
);

const AddressSchema = new mongoose.Schema(
  {
    nationality: { type: String, default: null },
    state: { type: String, default: null },
    city: { type: String, default: null },
    pincode: { type: String, default: null },
    addressline: { type: String, default: null },
  },
  { _id: false }
);

const ProfileSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    fullName: { type: String, required: true },
    surname: { type: String },
    gender: { type: String },
    nationality: { type: String, required: true },
    IorF: { type: String },
    photo: { type: String },
    phone: { type: String, default: null },
    email: { type: String, default: null },
    dob: { type: Date, default: null },
    idProof: { type: IdProofSchema },
    // address: {type: mongoose.Schema.Types.Mixed},
    address: { type: AddressSchema, default: null },
    roles: { type: String }, // optional: "staff","resident"
    relations: { type: [RelationSchema], default: [] },
  },
  { versionKey: false, timestamps: true, collection: "profile" }
);

// Indexes
ProfileSchema.index({ "idProof.type": 1, "idProof.number": 1 });
ProfileSchema.index({ phone: 1 });
ProfileSchema.index({ fullName: "text", email: "text" });

// export default mongoose.model("Profile", ProfileSchema);
const ProfileModel =
  mongoose.models.Profiles || mongoose.model("Profile", ProfileSchema);

export default ProfileModel;
