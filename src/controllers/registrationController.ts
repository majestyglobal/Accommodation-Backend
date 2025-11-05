import { Request, Response } from "express";
import ProfileModel from "../models/Profile";
import GroupsModel from "../models/Group";
import GroupMembersModel from "../models/GroupMembers";
import ProfileImageModel from "../models/ProfileImage";
import VisitsModel from "../models/Visits";
import BlacklistsModel from "../models/BlackList";
import { generateGroupNumber, generateUUID } from "../utils/idHelpers";
import {
  generateResponse,
  invalidArguments,
  internalServerError,
} from "../utils/responseFormatter";
import CFormsModel from "../models/CForm";

interface AddressInput {
  nationality?: string | null;
  state?: string | null;
  city?: string | null;
  pincode?: string | null;
  addressline?: string | null;
}

// Define the expected input structures
interface MemberInput {
  isLeader?: boolean | null;
  fullName: string;
  dob: string;
  gender: "M" | "F" | "O";
  phone: string;
  email?: string | null;
  relationship: string;
  idProof: { type: string; number: string };
  // address?: any;
  address?: AddressInput | null;
  photoId?: string | null;
}
// interface GroupInfoInput { purpose: string; commonAddress: any; }
interface GroupInfoInput {
  purpose?: string | null;
  commonAddress?: any | null;
}
interface StayDatesInput {
  fromDate: string;
  toDate: string;
}
interface OtherInfoInput {
  purpose?: string | null;
}

export const createIndianWalkin = async (
  req: Request,
  res: Response
): Promise<any> => {
  // --- 1. GET DATA (from single JSON body) ---
  const { stayDates, otherInfoInput, members } = req.body as {
    // groupInfo: GroupInfoInput;
    stayDates: StayDatesInput;
    otherInfoInput: OtherInfoInput;
    members: MemberInput[];
  };

  // From `staffValidation` middleware
  const staffId = "satff123";
  //   const ashramId = req.user.ashramId; // Get ashramId from token

  // --- 2. VALIDATE INPUT ---
  if (!members || members.length === 0) {
    return res.status(400).send(invalidArguments("No members in the group."));
  }
  const leaderData = members.find((m) => m.isLeader);
  if (!leaderData) {
    return res.status(400).send(invalidArguments("No group leader specified."));
  }

  // --- 3. START DATABASE TRANSACTION ---
  //   const session = await mongoose.startSession();
  //   session.startTransaction();

  try {
    const processedProfiles = [];
    let leaderProfileId = "";

    // --- 4. PROCESS MEMBERS (Profile & Blacklist) ---
    for (const member of members) {
      // A. Blacklist Check
      const blacklisted = await BlacklistsModel.findOne({
        $or: [
          { idNumber: member.idProof.number, active: true },
          { phone: member.phone, active: true },
        ],
      });
      //   .session(session);

      if (blacklisted) {
        throw new Error(
          `Member ${member.fullName} is on the blacklist: ${blacklisted.reason}`
        );
      }

      // B. Find or Create Profile (Upsert)
      const profileData = {
        fullName: member.fullName,
        gender: member.gender,
        nationality: "Indian",
        IorF: "I",
        phone: member.phone,
        dob: new Date(member.dob),
        idProof: member.idProof,
        // address: member?.address || groupInfo?.commonAddress,
        address: member?.address,
        photo: member?.photoId,
      };

      const profile = await ProfileModel.findOneAndUpdate(
        { "idProof.number": member.idProof.number },
        { $setOnInsert: { _id: generateUUID(), ...profileData } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

      processedProfiles.push({ profile, input: member });

      if (member.isLeader) {
        leaderProfileId = profile._id;
      }
      if (member?.photoId) {
        await ProfileImageModel.findOneAndUpdate(
          { _id: member.photoId }, // Explicit match by _id
          { $set: { linkedProfileId: profile._id } },
          { new: true }
        );
      }
    }

    // --- 5. UPDATE LEADER'S RELATIONS ---
    const relationsToUpdate = [];
    for (const { profile, input } of processedProfiles) {
      if (!input.isLeader) {
        relationsToUpdate.push({
          profileId: profile._id,
          relationship: input.relationship,
        });
      }
    }
    if (relationsToUpdate.length > 0) {
      await ProfileModel.updateOne(
        { _id: leaderProfileId },
        { $addToSet: { relations: { $each: relationsToUpdate } } }
      );
    }

    // --- 6. CREATE GROUP ---
    // (The only change: pass ashramId to the helper)
    const groupNumber = await generateGroupNumber("Indian");

    const newGroup = (
      await GroupsModel.create([
        {
          _id: generateUUID(),
          groupNumber: groupNumber,
          leaderProfileId: leaderProfileId,
          createdBy: { userId: staffId, channel: "staff" },
          fromDate: new Date(stayDates.fromDate),
          toDate: new Date(stayDates.toDate),
          // purpose: groupInfo.purpose,
          purpose: otherInfoInput?.purpose,
          visaPending: false,
          status: "ready",
        },
      ])
    )[0];

    // --- 7. CREATE VISITS & GROUP MEMBERS ---
    await VisitsModel.create([
      {
        _id: generateUUID(),
        groupId: newGroup._id,
        fromDate: new Date(stayDates.fromDate),
        toDate: new Date(stayDates.toDate),
        // purpose: groupInfo.purpose,
        purpose: otherInfoInput?.purpose,
        visaPending: false,
        status: "ready",
        createdBy: { userId: staffId, channel: "staff" },
      },
    ]);
    for (const { profile, input } of processedProfiles) {
      //   const newVisit = (await VisitsModel.create([{
      //     _id: generateUUID(),
      //     profileId: profile._id,
      //     groupId: newGroup._id,
      //     fromDate: new Date(stayDates.fromDate),
      //     toDate: new Date(stayDates.toDate),
      //     purpose: groupInfo.purpose,
      //     visaPending: false,
      //     createdBy: { userId: staffId, channel: 'staff' }
      //   }]))[0];

      await GroupMembersModel.create([
        {
          _id: generateUUID(),
          groupId: newGroup._id,
          // visitId: newVisit._id,
          profileId: profile._id,
          role: input.isLeader ? "leader" : "member",
          relationship: input.relationship,
        },
      ]);
    }

    // --- 8. COMMIT & RESPOND ---
    // await session.commitTransaction();

    const profileDataForClient = processedProfiles.map((p) => ({
      fullName: p.profile.fullName,
      profileId: p.profile._id,
    }));

    res.status(201).send(
      generateResponse("Registration successful", 200, "success", {
        groupNumber: newGroup.groupNumber,
        profiles: profileDataForClient,
      })
    );
  } catch (error) {
    // --- 9. ROLLBACK ON FAILURE ---
    // await session.abortTransaction();
    console.error("Registration failed:", error);
    res.status(500).send(internalServerError());
  } finally {
    // session.endSession();
  }
};

export const uploadWalkinPhoto = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    // Get the profileId from the URL (req.params)
    const { profileId } = req.params;

    // Get the file from multer
    const file = req.file;

    if (!file) {
      return res.status(400).send(invalidArguments("No photo file provided."));
    }

    // (We can remove the profileId check from the body)

    // Find the profile and update its 'photo' field with the file path
    const profile = await ProfileModel.findByIdAndUpdate(
      profileId,
      { $set: { photo: file.path.replace(/\\/g, "/") } }, // file.path is the save location
      { new: true }
    );

    if (!profile) {
      return res.status(4.04).send(invalidArguments("Profile not found."));
    }

    return res.status(200).send(
      generateResponse("Photo uploaded successfully", 200, "success", {
        photoPath: file.path,
      })
    );
  } catch (error) {
    console.error("Photo upload failed:", error);
    return res.status(500).send(internalServerError());
  }
};

export const uploadWalkinProfileImage = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    // Get the file from multer
    const file = req.file;

    if (!file) {
      return res.status(400).send(invalidArguments("No photo file provided."));
    }
    const newPhoto = await ProfileImageModel.create({
      _id: generateUUID(),
      path: file.path.replace(/\\/g, "/"), // normalize Windows path
      linkedProfileId: null, // not linked yet — will be set after profile creation
    });

    // Send both path and ID in the response
    return res.status(200).send(
      generateResponse("Photo uploaded successfully", 200, "success", {
        photoId: newPhoto._id,
        photoPath: newPhoto.path,
      })
    );
  } catch (error) {
    console.error("Photo upload failed:", error);
    return res.status(500).send(internalServerError());
  }
};

export const searchVisitorById = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { idNumber } = req.query;

    if (!idNumber) {
      return res
        .status(400)
        .send(invalidArguments("idNumber query parameter is required."));
    }

    // Search for the profile by the ID number
    const profile = await ProfileModel.findOne(
      {
        "idProof.number": idNumber.toString(),
      },
      {
        idProof: 1,
        IorF: 1,
        address: 1,
        dob: 1,
        fullName: 1,
        gender: 1,
        nationality: 1,
        phone: 1,
        photo: 1,
      }
    );

    if (!profile) {
      return res
        .status(404)
        .send(generateResponse("Profile not found", 404, "failed"));
    }

    let cformData = null; // Variable to hold C-Form data

    // Check if the profile is for a Foreigner
    if (profile.IorF === "F") {
      cformData = await CFormsModel.findOne({ profileId: profile._id }).lean();
    }

    // Combine profile and C-Form data (if found)
    const responseData = {
      profile: profile.toObject(), // Convert Mongoose doc to plain object if not using .lean() above
      cform: cformData,
    };

    // If found, return the profile data
    return res
      .status(200)
      .send(generateResponse("Profile found", 200, "success", responseData));
  } catch (error) {
    console.error("Search failed:", error);
    return res.status(500).send(internalServerError());
  }
};

interface CFormInput {
  applicant_givenname: string;
  applicant_surname?: string;
  applicant_sex: "M" | "F" | "O";
  dobformat: "YY" | "MY" | "AG" | "DY";
  applicant_dob: string; // Date string
  applicant_special_category: string;
  applicant_nationality: string;
  applicant_permaddr: string;
  applicant_permcity: string;
  applicant_permcountry: string;
  applicant_refaddr: string;
  applicant_refstate: string;
  applicant_refstatedistr: string;
  applicant_refpincode: string;
  applicant_passpno: string;
  applicant_passplcofissue?: string;
  passport_issue_country?: string;
  applicant_passpdoissue?: string; // Date string
  applicant_passpvalidtill?: string; // Date string
  applicant_visatype?: string;
  applicant_visa_subtype_code?: string;
  applicant_visano?: string;
  applicant_visaplcoissue?: string;
  visa_issue_country?: string;
  applicant_visadoissue?: string; // Date string
  applicant_visavalidtill?: string; // Date string
  applicant_arrivedfromcountry?: string;
  applicant_arrivedfromcity?: string;
  applicant_arrivedfromplace?: string;
  applicant_doarrivalindia?: string; // Date string
  applicant_doarrivalhotel?: string; // Date string
  applicant_timeofarrivalhotel?: string; // HH:MM
  applicant_intnddurhotel?: number;
  applicant_purpovisit: string;
  applicant_mcontactnoperm?: string;
  applicant_contactnoperm?: string;
  applicant_mcontactnoinindia?: string;
  applicant_contactnoinindia?: string;
  applicant_next_destination_country_out?: string;
  applicant_next_destination_state_IN?: string;
  applicant_next_destination_city_district_IN?: string;
  applicant_next_destination_place_IN?: string;
  isSignatureTicked: boolean;  
}
interface OverseasMemberInput {
  isLeader: boolean;
  phone?: string;
  relationship: string;
  idProof: { type: "Passport"; number: string };
  address?: any;
  cform: CFormInput;
  purpose?: string | null;
}
// interface GroupInfoInput { purpose: string; commonAddress: any; }
interface GroupInfoInput {
  purpose?: string | null;
  commonAddress?: any | null;
}
interface StayDatesInput {
  fromDate: string;
  toDate: string;
}

const PUTTAPARTHI_REF_ADDRESS = {
  applicant_refaddr: "Prasanthi Nilayam, Puttaparthi",
  applicant_refstate: "2", // Code for Andhra Pradesh
  applicant_refstatedistr: "28D", // Code for Sri Satya Sai District
  applicant_refpincode: "515134",
};

export const createOverseasWalkin = async (
  req: Request,
  res: Response
): Promise<any> => {
  const {  stayDates, members } = req.body as {
    // groupInfo: GroupInfoInput;
    stayDates: StayDatesInput;
    members: OverseasMemberInput[];
  };
  const staffId = "satff123";

  // --- Input Validation ---
  if (!members || members.length === 0) {
    return res.status(400).send(invalidArguments("No members in the group."));
  }
  const leaderData = members.find((m) => m.isLeader);
  if (!leaderData) {
    return res.status(400).send(invalidArguments("No group leader specified."));
  }
  // Add more specific C-Form validation if needed

  try {
    const processedProfiles = [];
    let leaderProfileId = "";

    // --- Process Members ---
    for (const member of members) {
      // A. Blacklist Check
      const blacklisted = await BlacklistsModel.findOne({
        idNumber: member.idProof.number,
        idType: "Passport",
        active: true,
      });
      if (blacklisted) {
        throw new Error(
          `Member ${member.cform.applicant_givenname} is on the blacklist: ${blacklisted.reason}`
        );
      }

      const fullName = `${member.cform.applicant_givenname || ""} ${
        member.cform.applicant_surname || ""
      }`.trim();

      // B. Find or Create Profile
      const profileData = {
        fullName: fullName,
        gender: member.cform.applicant_sex,
        nationality: member.cform.applicant_nationality,
        IorF: "F",
        phone: member.phone || member.cform.applicant_mcontactnoinindia || "",
        dob: new Date(member.cform.applicant_dob),
        idProof: member.idProof, // Single passport object
        // address: member.address || groupInfo.commonAddress,
        address: member?.address
      };

      const profile = await ProfileModel.findOneAndUpdate(
        { "idProof.number": member.idProof.number, "idProof.type": "Passport" },
        { $setOnInsert: { _id: generateUUID(), ...profileData } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

      processedProfiles.push({ profile, input: member });
      if (member.isLeader) {
        leaderProfileId = profile._id;
      }
    }

    // --- Update Leader's Relations ---
    const relationsToUpdate = [];
    for (const { profile, input } of processedProfiles) {
      if (!input.isLeader) {
        relationsToUpdate.push({
          profileId: profile._id,
          relationship: input.relationship,
        });
      }
    }
    if (relationsToUpdate.length > 0) {
      await ProfileModel.updateOne(
        { _id: leaderProfileId },
        { $addToSet: { relations: { $each: relationsToUpdate } } }
      );
    }

    // --- Create Group ---
    const groupNumber = await generateGroupNumber("Foreign");
    const newGroup = (
      await GroupsModel.create([
        {
          _id: generateUUID(),
          groupNumber: groupNumber,
          leaderProfileId: leaderProfileId,
          createdBy: { userId: staffId, channel: "staff" },
          fromDate: new Date(stayDates.fromDate),
          toDate: new Date(stayDates.toDate),
        },
      ])
    )[0];

    // --- Create ONE Visit for the Group ---
    // Determine visaPending status based on input (e.g., if visa number exists)
    const isVisaPending = !members.some(
      (m) => m.cform.applicant_visano && m.cform.applicant_visano.trim() !== ""
    );
    const newVisit = (
      await VisitsModel.create([
        {
          _id: generateUUID(),
          groupId: newGroup._id,
          fromDate: new Date(stayDates.fromDate),
          toDate: new Date(stayDates.toDate),
          purpose: null,
          visaPending: isVisaPending,
          status: "ready",
          createdBy: { userId: staffId, channel: "staff" },
        },
      ])
    )[0];

    // --- Create C-Forms and Group Members ---
    for (const { profile, input } of processedProfiles) {
      // A. Create C-Form
      const cformDataToSave = {
        // _id: generateUUID(),
        visitId: newVisit._id,
        profileId: profile._id,
        photo: profile.photo, // Copy photo path if/when profile is updated

        // --- Map ALL Updated C-Form Fields ---
        applicant_givenname: input.cform.applicant_givenname,
        applicant_surname: input.cform.applicant_surname,
        applicant_sex: input.cform.applicant_sex,
        dobformat: input.cform.dobformat,
        applicant_dob: new Date(input.cform.applicant_dob),
        applicant_special_category: input.cform.applicant_special_category,
        applicant_nationality: input.cform.applicant_nationality,
        applicant_permaddr: input.cform.applicant_permaddr,
        applicant_permcity: input.cform.applicant_permcity,
        applicant_permcountry: input.cform.applicant_permcountry,
        applicant_refaddr: PUTTAPARTHI_REF_ADDRESS.applicant_refaddr,
        applicant_refstate: PUTTAPARTHI_REF_ADDRESS.applicant_refstate,
        applicant_refstatedistr:
          PUTTAPARTHI_REF_ADDRESS.applicant_refstatedistr,
        applicant_refpincode: PUTTAPARTHI_REF_ADDRESS.applicant_refpincode,
        applicant_passpno: input.cform.applicant_passpno,
        applicant_passplcofissue: input.cform.applicant_passplcofissue,
        passport_issue_country: input.cform.passport_issue_country,
        applicant_passpdoissue: input.cform.applicant_passpdoissue
          ? new Date(input.cform.applicant_passpdoissue)
          : null,
        applicant_passpvalidtill: input.cform.applicant_passpvalidtill
          ? new Date(input.cform.applicant_passpvalidtill)
          : null,
        applicant_visatype: input.cform.applicant_visatype,
        applicant_visa_subtype_code: input.cform.applicant_visa_subtype_code,
        applicant_visano: input.cform.applicant_visano,
        applicant_visaplcoissue: input.cform.applicant_visaplcoissue,
        visa_issue_country: input.cform.visa_issue_country,
        applicant_visadoissue: input.cform.applicant_visadoissue
          ? new Date(input.cform.applicant_visadoissue)
          : null,
        applicant_visavalidtill: input.cform.applicant_visavalidtill
          ? new Date(input.cform.applicant_visavalidtill)
          : null,
        applicant_arrivedfromcountry: input.cform.applicant_arrivedfromcountry,
        applicant_arrivedfromcity: input.cform.applicant_arrivedfromcity,
        applicant_arrivedfromplace: input.cform.applicant_arrivedfromplace,
        applicant_doarrivalindia: input.cform.applicant_doarrivalindia
          ? new Date(input.cform.applicant_doarrivalindia)
          : null,
        applicant_doarrivalhotel: input.cform.applicant_doarrivalhotel
          ? new Date(input.cform.applicant_doarrivalhotel)
          : null,
        applicant_timeofarrivalhotel: input.cform.applicant_timeofarrivalhotel,
        applicant_intnddurhotel: input.cform.applicant_intnddurhotel,
        applicant_purpovisit: input.cform.applicant_purpovisit,
        applicant_mcontactnoperm: input.cform.applicant_mcontactnoperm,
        applicant_contactnoperm: input.cform.applicant_contactnoperm,
        applicant_mcontactnoinindia: input.cform.applicant_mcontactnoinindia,
        applicant_contactnoinindia: input.cform.applicant_contactnoinindia,
        applicant_next_destination_country_out:
          input.cform.applicant_next_destination_country_out,
        applicant_next_destination_state_IN:
          input.cform.applicant_next_destination_state_IN,
        applicant_next_destination_city_district_IN:
          input.cform.applicant_next_destination_city_district_IN,
        applicant_next_destination_place_IN:
          input.cform.applicant_next_destination_place_IN,
          isSignatureTicked:input?.cform?.isSignatureTicked,
        // --- End of C-Form Fields ---

        saved_as_draft: false,
        status: "submitted",
        submitted_by_staff_id: staffId,
        submitted_at: new Date(),
      };
      await CFormsModel.findOneAndUpdate(
        { profileId: profile._id }, // Find by profileId
        { $set: cformDataToSave, $setOnInsert: { _id: generateUUID() } }, // Update with new data

        {
          upsert: true, // Create if doesn't exist
          new: true, // Return the updated/created doc (optional)
          setDefaultsOnInsert: true, // Apply defaults if creating
        }
      );

      // B. Create GroupMember link
      await GroupMembersModel.create([
        {
          _id: generateUUID(),
          groupId: newGroup._id,
          profileId: profile._id,
          role: input.isLeader ? "leader" : "member",
          relationship: input.relationship,
        },
      ]);
    }

    // --- Respond ---
    const profileDataForClient = processedProfiles.map((p) => ({
      fullName: p.profile.fullName,
      profileId: p.profile._id,
    }));

    res.status(201).send(
      generateResponse("Registration successful", 200, "success", {
        groupNumber: newGroup.groupNumber,
        profiles: profileDataForClient,
      })
    );
  } catch (error) {
    console.error("Registration failed:", error);
    if (error instanceof Error) {
      // Now TypeScript knows 'error' is an Error object
      if (error.name === "ValidationError") {
        // This is safe now
        return res
          .status(400)
          .send(invalidArguments(`Validation Error: ${error.message}`)); // Safe now
      }
      // Send the specific error message
      res.status(500).send(internalServerError(error.message)); // Safe now
    } else {
      // Handle cases where the caught thing wasn't a standard Error
      res.status(500).send(internalServerError("An unexpected error occurred"));
    }
  }
};
