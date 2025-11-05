import mongoose from "mongoose";

const PassportSchema = new mongoose.Schema(
  {
    number: { type: String, default: null },
    issuedAt: { type: String, default: null },
    issuedCountry: { type: String },
    issueDate: { type: Date, default: null },
    expiry: { type: Date, default: null },
  },
  { _id: false }
);

const VisaSchema = new mongoose.Schema(
  {
    number: { type: String, default: null },
    expiryDate: { type: Date, default: null },
    issueCity: { type: String },
    issueCountry: { type: String },
    issueDate: { type: Date },
    type: { type: String, default: null }, // e.g. "Tourist", "Business",
    subtype: { type: String },
  },
  { _id: false }
);

// interface cform {
//   cFormData: {
//     personal: {
//       fullName: String,
//       sex: { type: String, enum: ["M", "F", "Other"] },
//       dob: Date,
//       nationality: String, // Countries.code
//     },
//     passport: {
//       numberMask: String,
//       issuedAt: String,
//       issuedCountry: String,
//     },
//     visa: {
//       type: String, // VisaTypes.code
//       number: String,
//       issueCity: String,
//       issueCountry: String,
//       issueDate: Date,
//       expiryDate: Date,
//     },
//     arrival: {
//       fromCountry: String,
//       fromCity: String,
//       arrivalInIndiaDate: Date,
//       arrivalAtAshramDate: Date,
//       arrivalAtAshramTime: String,
//       plannedDays: Number,
//       nextDestination: String,
//     },
//     indiaAddress: {
//       line1: String,
//       line2: String,
//       city: String,
//       stateCode: String, // States.code
//       pincode: String,
//       phone: String,
//     },
//     overseasAddress: {
//       line1: String,
//       city: String,
//       country: String,
//       postal: String,
//     },
//     contacts: {
//       indiaMobile: String,
//       homeCountryPhone: String,
//       email: String,
//     },
//     declarations: {
//       agreed: Boolean,
//       signedBy: String,
//       signedAt: Date,
//     },
//     meta: {
//       savedAsDraft: Boolean,
//       completedAt: Date,
//       submittedByStaffId: String,
//       frroSubmissionRef: String,
//     },
//   },
// }

const RegistrationSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    ashramId: { type: String, required: true },
    groupNumber: { type: String, required: true, index: true },
    IDNum: { type: String },
    DIN: { type: String },

    profileId: { type: String, default: null }, // link to Profile._id

    nationality: { type: String, required: true },

    passport: { type: PassportSchema, default: null },
    visa: { type: VisaSchema, default: null },

    visaStatus: {
      type: String,
      enum: ["pending", "completed", "override"],
      default: "completed",
    },

    dateOfArrivalInIndia: { type: Date, default: null },
    dateOfDeparture: { type: Date, default: null },

    // C-Form / FRRO export fields (freeform)
    cFormData: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

// helpful indexes
RegistrationSchema.index({ groupNumber: 1 });
RegistrationSchema.index({ profileId: 1 });

export default mongoose.model("Registration", RegistrationSchema);
