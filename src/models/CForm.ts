// // models/CForm.ts
// import mongoose from "mongoose";
// const { Schema } = mongoose;

// const CFormSchema = new Schema(
//   {
//     _id: { type: String, required: true }, // uuid / string id

//     visitId: { type: String },
//     profileId: { type: String },     // ref -> Profiles._id (optional)

//     // Personal
//     applicantGivenName: { type: String, required: true },
//     applicantSurname: { type: String, required: false },
//     applicantSex: { type: String, required: true, enum: ["M", "F", "O"] }, // select
//     dobFormat: { type: String, required: true }, // e.g. 'YY','MY','AG','DY' - enforce in UI
//     applicantDob: { type: Date, required: true }, // UI accepts dd/mm/yyyy; store ISO
//     applicantDob2: { type: Date, required: true }, // system date for validation checks
//     applicantSpecialCategory: { type: String, required: true }, // lookup id for special category
//     applicantNationality: { type: String, required: true }, // Countries.code

//     // Permanent Address
//     applicantPermAddr: { type: String, required: true },
//     applicantPermCity: { type: String, required: true },
//     applicantPermCountry: { type: String, required: true }, // Countries.code

//     // India Reference Address
//     applicantRefAddr: { type: String, required: true },
//     applicantRefState: { type: String, required: true }, // States.code (FRRO code for India states)
//     applicantRefStateDistr: { type: String, required: true }, // District code (dynamic)
//     applicantRefPincode: { type: String, required: true },

//     // Passport (conditional)
//     applicantPasspNo: { type: String, required: false }, // prefer masked or hashed in UI
//     applicantPassPlcOfIssue: { type: String, required: false },
//     passportIssueCountry: { type: String, required: false }, // Countries.code
//     applicantPasspDoIssue: { type: Date, required: false },
//     applicantPasspValidTill: { type: Date, required: false },

//     // Visa (conditional)
//     applicantVisaNo: { type: String, required: false },
//     applicantVisaPlcOfIssue: { type: String, required: false },
//     visaIssueCountry: { type: String, required: false }, // Countries.code
//     applicantVisaDoIssue: { type: Date, required: false },
//     applicantVisaValidTill: { type: Date, required: false },
//     applicantVisaType: { type: String, required: false }, // VisaTypes.code / id (lookup)

//     // Arrival (conditional depending on specialCategory)
//     applicantArrivedFromCountry: { type: String, required: false }, // Countries.code
//     applicantArrivedFromCity: { type: String, required: false },
//     applicantArrivedFromPlace: { type: String, required: false }, // Port of entry
//     applicantDoArrivalIndia: { type: Date, required: false },
//     applicantDoArrivalHotel: { type: Date, required: false },
//     applicantTimeOfArrivalHotel: { type: String, required: false }, // "HH:MM"
//     applicantIntndDurHotel: { type: Number, required: false }, // intended stay (days)

//     // Visit Info
//     applicantPurpOfVisit: { type: String, required: true }, // purpose code lookup

//     // Contact - at least one of each pair required (validate in controller)
//     applicantMContactNoPerm: { type: String, required: false },
//     applicantContactNoPerm: { type: String, required: false },
//     applicantMContactNoInIndia: { type: String, required: false },
//     applicantContactNoInIndia: { type: String, required: false },

//     // Next Destination
//     applicantNextDestinationCountryOut: { type: String, required: false }, // Countries.code

//     // Export/Meta fields
//     savedAsDraft: { type: Boolean, default: true },
//     status: { type: String, enum: ["draft", "submitted", "accepted", "rejected"], default: "draft" },
//     submittedAt: { type: Date, default: null },
//     submittedByStaffId: { type: String, default: null }, // ref -> staffs._id
//     frroSubmissionRef: { type: String, default: null },

//     createdAt: { type: Date, default: Date.now },
//     updatedAt: { type: Date, default: Date.now }
//   },
//   { timestamps: true }
// );


// export default mongoose.model("CForm", CFormSchema);


import mongoose, { Schema, model, Model } from "mongoose";
export interface CForms {
  _id: string;
  visitId: string; // Ref to Visits._id
  profileId: string; // Ref to Profiles._id
  photo?: string;
  applicant_givenname: string;
  applicant_surname: string;
  applicant_sex: "M" | "F" | "O";
  dobformat?: "YY" | "MY" | "AG" | "DY";
  applicant_dob: Date;
  applicant_permaddr: string;
  applicant_permcity: string;
  applicant_permcountry: string;
  applicant_refaddr: string;
  applicant_refstate?: string;
  applicant_refstatedistr?: string;
  applicant_refpincode?: string;
  applicant_passpno: string;
  applicant_passplcofissue: string;
  passport_issue_country: string;
  applicant_passpdoissue: Date;
  applicant_passpvalidtill: Date;
  applicant_visano: string;
  applicant_visaplcoissue: string;
  visa_issue_country: string;
  applicant_visadoissue: Date;
  applicant_visavalidtill: Date;
  applicant_visatype: string;
  applicant_arrivedfromcountry: string;
  applicant_arrivedfromcity: string;
  applicant_arrivedfromplace: string;
  applicant_doarrivalindia: Date;
  applicant_doarrivalhotel: Date;
  applicant_timeofarrivalhotel: string;
  applicant_intnddurhotel: number;
  applicant_purpovisit: string;
  applicant_mcontactnoperm?: string;
  applicant_contactnoperm?: string;
  applicant_mcontactnoinindia?: string;
  applicant_contactnoinindia?: string;
  applicant_next_destination_country_out?: string;
  applicant_special_category: string;
  applicant_nationality: string; // ISO Code
  applicant_visa_subtype_code?: string;
  applicant_next_destination_state_IN?: string;
  applicant_next_destination_city_district_IN?: string;
  applicant_next_destination_place_IN?: string;
  saved_as_draft: boolean;
  status: "draft" | "submitted" | "accepted" | "rejected";
  submitted_at?: Date;
  submitted_by_staff_id?: string;
  frro_submission_ref?: string;
  isSignatureTicked?:boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const cFormsSchema: Schema = new Schema<CForms>(
  {
    _id: { type: String },
    visitId: { type: String, required: true, ref: "Visits" },
    profileId: { type: String, required: true, ref: "Profiles" },
    photo: { type: String },
    applicant_givenname: { type: String },
    applicant_surname: { type: String },
    applicant_sex: { type: String, enum: ["M", "F", "O"] },
    dobformat: { type: String, enum: ["YY", "MY", "AG", "DY"] },
    applicant_dob: { type: Date },
    applicant_permaddr: { type: String },
    applicant_permcity: { type: String },
    applicant_permcountry: { type: String },
    applicant_refaddr: { type: String },
    applicant_refstate: { type: String },
    applicant_refstatedistr: { type: String },
    applicant_refpincode: { type: String },
    applicant_passpno: { type: String },
    applicant_passplcofissue: { type: String },
    passport_issue_country: { type: String },
    applicant_passpdoissue: { type: Date },
    applicant_passpvalidtill: { type: Date },
    applicant_visano: { type: String },
    applicant_visaplcoissue: { type: String },
    visa_issue_country: { type: String },
    applicant_visadoissue: { type: Date },
    applicant_visavalidtill: { type: Date },
    applicant_visatype: { type: String },
    applicant_arrivedfromcountry: { type: String },
    applicant_arrivedfromcity: { type: String },
    applicant_arrivedfromplace: { type: String },
    applicant_doarrivalindia: { type: Date },
    applicant_doarrivalhotel: { type: Date },
    applicant_timeofarrivalhotel: { type: String },
    applicant_intnddurhotel: { type: Number },
    applicant_purpovisit: { type: String },
    applicant_mcontactnoperm: { type: String },
    applicant_contactnoperm: { type: String },
    applicant_mcontactnoinindia: { type: String },
    applicant_contactnoinindia: { type: String },
    applicant_special_category: { type: String },
    applicant_nationality: { type: String },
    applicant_visa_subtype_code: { type: String },
    applicant_next_destination_state_IN: { type: String },
    applicant_next_destination_city_district_IN: { type: String },
    applicant_next_destination_place_IN: { type: String },
    // To: { type: String },
    saved_as_draft: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["draft", "submitted", "accepted", "rejected"],
      default: "draft",
    },
    submitted_at: { type: Date },
    submitted_by_staff_id: { type: String, ref: "Staffs" },
    frro_submission_ref: { type: String },
    isSignatureTicked: { type: Boolean, default: true },
  },
  { versionKey: false, timestamps: true, collection: "cforms" }
);

cFormsSchema.index({ visitId: 1 });
cFormsSchema.index({ profileId: 1 });
cFormsSchema.index({ applicant_passpno: 1 });

const CFormsModel =
  (mongoose.models.CForms as Model<CForms>) ||
  model<CForms>("CForms", cFormsSchema);

export default CFormsModel;