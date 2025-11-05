// controllers/roomController.ts
import { Request, Response } from "express";
import RoomsModel from "../models/Rooms";
import AshramModel from "../models/Ashrams";
import RoomCategoriesModel from "../models/RoomCategories";
import {
  generateResponse,
  internalServerError,
  invalidArguments,
} from "../utils/responseFormatter";
import { generateUUID } from "../utils/id";

/**
 * Allowed enums
 */
const ALLOWED_TYPES = [
  "room",
  "dormitoryWithBed",
  "dormitoryWithoutBed",
  "hall",
];
const ALLOWED_STATUS = [
  "vacant",
  "occupied",
  "reserved",
  "maintenance",
  "guest",
];
// const ALLOWED_KEYSTATUS = ["in_hand", "returned", "lost"];
const ALLOWED_KEYSTATUS = [
  "KOB",  // Key on Board
  "CT",   // Central Trust
  "OCP",  // Occupied by Paid
  "OCN",  // Occupied Non-Paid
  "OAP",  // Occupied by Allottee Paid
  "OAN",  // Occupied by Allottee Non-Paid
  "OSP",  // Occupied Staff Paid
  "OSN"   // Occupied Staff Non-Paid
];


/* ---------------- Create Room ---------------- */
export async function createRoom(req: Request, res: Response): Promise<any> {
  try {
    if (!req.body)
      return res.status(400).send(invalidArguments("Missing room data"));

    const {
      ashramId,
      roomType,
      categoryId,
      roomNumber,
      dormName,
      capacity,
      rentable,
      CT,
      remarks,
      keyStatus,
    } = req.body as {
      ashramId?: string;
      roomType?: string;
      categoryId?: string;
      roomNumber?: string;
      dormName?: string;
      capacity?: number;
      rentable?: boolean;
      CT?: boolean;
      remarks?: string;
      keyStatus?: string;
    };

    // required checks
    if (!ashramId)
      return res.status(400).send(invalidArguments("ashramId is required"));
    if (!roomType)
      return res.status(400).send(invalidArguments("type is required"));
    if (!categoryId)
      return res.status(400).send(invalidArguments("categoryId is required"));
    if (!roomNumber)
      return res.status(400).send(invalidArguments("roomNumber is required"));
    if (typeof capacity === "undefined" || capacity === null)
      return res.status(400).send(invalidArguments("capacity is required"));

    if (!ALLOWED_TYPES.includes(roomType))
      return res.status(400).send(invalidArguments("Invalid type value"));
    if (capacity < 1)
      return res.status(400).send(invalidArguments("capacity must be >= 1"));
    if (keyStatus && !ALLOWED_KEYSTATUS.includes(keyStatus))
      return res.status(400).send(invalidArguments("Invalid keyStatus value"));

    const finalRentable = typeof rentable === "boolean" ? rentable : true;
    const finalCT = typeof CT === "boolean" ? CT : false;


    // verify ashram and category
    const ashram = await AshramModel.findOne({ _id: ashramId }).lean();
    if (!ashram)
      return res.status(400).send(invalidArguments("Invalid ashramId"));

    const category = await RoomCategoriesModel.findOne({
      _id: categoryId,
    }).lean();
    if (!category)
      return res.status(400).send(invalidArguments("Invalid categoryId"));

    // uniqueness check (roomNumber per ashram)
    const existing = await RoomsModel.findOne({ ashramId, roomNumber }).lean();
    if (existing)
      return res
        .status(400)
        .send(invalidArguments("Room number already exists for this ashram"));

    console.log("cate", category.name);
    const newRoom = new RoomsModel({
      _id: generateUUID(),
      ashramId,
      roomType: roomType,
      category: category.name || "",
      categoryId,
      roomNumber: roomNumber.trim(),
      dormName: dormName?.trim() || null,
      capacity: Number(capacity),
      occupiedCount: 0,
      status: capacity > 0 ? "vacant" : "maintenance",
      keyStatus: keyStatus || "KOB",
      rentable: finalRentable,
      CT: finalCT,
      remarks: remarks || null,
    });

    await newRoom.save();
    return res
      .status(201)
      .send(generateResponse("Room created successfully", 201, "success"));
  } catch (err) {
    console.error("createRoom error", err);
    return res.status(500).send(internalServerError("Unable to create room"));
  }
}

/* ---------------- Get Rooms (list) ---------------- */
export async function getRooms(req: Request, res: Response): Promise<any> {
  try {
    const { ashramId, type, status, keyStatus, page, limit } = req.query;

    const filter: any = {};
    if (ashramId) filter.ashramId = String(ashramId);
    if (type) {
      if (!ALLOWED_TYPES.includes(String(type)))
        return res.status(400).send(invalidArguments("Invalid type query"));
      filter.roomType = String(type);
    }
    if (status) {
      if (!ALLOWED_STATUS.includes(String(status)))
        return res.status(400).send(invalidArguments("Invalid status query"));
      filter.status = String(status);
    }

    if (keyStatus) {
      if (!ALLOWED_KEYSTATUS.includes(String(keyStatus)))
        return res.status(400).send(invalidArguments("Invalid keyStatus query"));
      filter.keyStatus = String(keyStatus);
    }

    // pagination (optional)
    const p = Math.max(1, Number(page) || 1);
    const l = Math.min(100, Number(limit) || 50);

    const pipeline: any[] = [{ $match: filter }];

    // Join ashram
    pipeline.push({
      $lookup: {
        from: "ashrams",
        localField: "ashramId",
        foreignField: "_id",
        as: "ashram",
      },
    });
    pipeline.push({
      $unwind: { path: "$ashram", preserveNullAndEmptyArrays: true },
    });

    pipeline.push({
      $project: {
        _id: 1,
        ashramId: 1,
        ashramName: "$ashram.name",
        roomType: 1,
        categoryId: 1,
        category: 1,
        roomNumber: 1,
        dormName: 1,
        capacity: 1,
        occupiedCount: 1,
        status: 1,
        keyStatus: 1,
        rentable: 1,
        CT: 1,
        allottee: 1,
        nominee: 1,
      },
    });

    // pagination stage
    pipeline.push({ $skip: (p - 1) * l });
    pipeline.push({ $limit: l });

    const data = await RoomsModel.aggregate(pipeline).exec();

    // const rooms = await RoomsModel.find(filter)
    //   .skip((p - 1) * l)
    //   .limit(l)
    //   .lean();

    return res
      .status(200)
      .send(generateResponse("Data fetched", 200, "success", data));
  } catch (err) {
    console.error("getRooms error", err);
    return res.status(500).send(internalServerError("Unable to fetch rooms"));
  }
}

/* ---------------- Get Room by id ---------------- */
export async function getRoomById(req: Request, res: Response): Promise<any> {
  try {
    const { id } = req.params;
    if (!id)
      return res.status(400).send(invalidArguments("Room id is required"));

    // const room = await RoomsModel.findOne({ _id: id }).lean();
    // if (!room) return res.status(404).send(invalidArguments("Room not found"));
    const pipeline: any[] = [
      { $match: { _id: id } },
      {
        $lookup: {
          from: "ashrams",
          localField: "ashramId",
          foreignField: "_id",
          as: "ashram",
        },
      },
      { $unwind: { path: "$ashram", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          ashramId: 1,
          ashramName: "$ashram.name",
          roomType: 1,
          categoryId: 1,
          category: 1,
          roomNumber: 1,
          dormName: 1,
          capacity: 1,
          occupiedCount: 1,
          status: 1,
          keyStatus: 1,
          rentable: 1,
          CT: 1,
          allottee: 1,
          nominee: 1,
          // permanentOccupancyStatus: 1,
        },
      },
    ];

    const results = await RoomsModel.aggregate(pipeline).exec();
    const room = results && results.length ? results[0] : null;

    if (!room) return res.status(404).send(invalidArguments("Room not found"));

    return res
      .status(200)
      .send(generateResponse("Data fetched", 200, "success", room));
  } catch (err) {
    console.error("getRoomById error", err);
    return res.status(500).send(internalServerError("Unable to fetch room"));
  }
}

/* ---------------- Update Room ---------------- */
export async function updateRoom(req: Request, res: Response): Promise<any> {
  try {
    if (!req.body)
      return res.status(400).send(invalidArguments("Missing update data"));
    const { id } = req.params;
    if (!id)
      return res.status(400).send(invalidArguments("Room id is required"));

    const room = await RoomsModel.findOne({ _id: id });
    if (!room) return res.status(404).send(invalidArguments("Room not found"));

    const updatableFields = [
      "roomType",
      "categoryId",
      "roomNumber",
      "dormName",
      "capacity",
      "status",
      "keyStatus",
      "rentable",
      "CT",
      "allottee",
      "nominee",
      // "permanentOccupancyStatus",
      "remarks",
      "ashramId",
    ];

    if (typeof req.body.roomType !== "undefined") {
      if (!ALLOWED_TYPES.includes(String(req.body.roomType)))
        return res.status(400).send(invalidArguments("Invalid roomType value"));
    }
    if (typeof req.body.status !== "undefined") {
      if (!ALLOWED_STATUS.includes(String(req.body.status)))
        return res.status(400).send(invalidArguments("Invalid status value"));
    }
    if (typeof req.body.keyStatus !== "undefined") {
      if (!ALLOWED_KEYSTATUS.includes(String(req.body.keyStatus)))
        return res
          .status(400)
          .send(invalidArguments("Invalid keyStatus value"));
    }
    if (typeof req.body.rentable !== "undefined") {
      room.rentable = Boolean(req.body.rentable);
    }
    if (typeof req.body.CT !== "undefined") {
      room.CT = Boolean(req.body.CT);
    }

    if (
      typeof req.body.ashramId !== "undefined" &&
      req.body.ashramId !== room.ashramId
    ) {
      const newAshram = await AshramModel.findOne({
        _id: String(req.body.ashramId),
      }).lean();
      if (!newAshram)
        return res.status(400).send(invalidArguments("Invalid ashramId"));
      // if roomNumber also changes, uniqueness will check below; else ensure same roomNumber isn't used in new ashram
      const conflict = await RoomsModel.findOne({
        ashramId: req.body.ashramId,
        roomNumber: req.body.roomNumber ? req.body.roomNumber : room.roomNumber,
        _id: { $ne: id },
      }).lean();
      if (conflict) {
        return res
          .status(400)
          .send(
            invalidArguments(
              "Another room with this roomNumber exists in the target ashram"
            )
          );
      }
      (room as any).ashramId = String(req.body.ashramId);
    }

    if (
      typeof req.body.categoryId !== "undefined" &&
      req.body.categoryId !== room.categoryId
    ) {
      const category = await RoomCategoriesModel.findOne({
        _id: String(req.body.categoryId),
      }).lean();
      if (!category)
        return res.status(400).send(invalidArguments("Invalid categoryId"));
      (room as any).categoryId = String(req.body.categoryId);
      (room as any).category = category.name || "";
    }

    // If roomNumber change -> ensure uniqueness in same ashram
    if (req.body.roomNumber && req.body.roomNumber !== room.roomNumber) {
      //   const existing = await RoomsModel.findOne({
      //     ashramId: room.ashramId,
      //     roomNumber: req.body.roomNumber,
      //     _id: { $ne: id },
      //   });
      //   if (existing)
      //     return res
      //       .status(400)
      //       .send(
      //         invalidArguments(
      //           "Another room with this roomNumber exists in the same ashram"
      //         )
      //       );
      const targetAshramId = req.body.ashramId
        ? String(req.body.ashramId)
        : room.ashramId;
      const existing = await RoomsModel.findOne({
        ashramId: targetAshramId,
        roomNumber: String(req.body.roomNumber),
        _id: { $ne: id },
      }).lean();
      if (existing)
        return res
          .status(400)
          .send(
            invalidArguments(
              "Another room with this roomNumber exists in the same ashram"
            )
          );
      room.roomNumber = String(req.body.roomNumber).trim();
    }

    // If capacity change -> ensure not less than occupiedCount
    if (typeof req.body.capacity !== "undefined") {
      const newCap = Number(req.body.capacity);
      if (isNaN(newCap) || newCap < 1)
        return res.status(400).send(invalidArguments("capacity must be >= 1"));
      if (newCap < (room as any).occupiedCount)
        return res
          .status(400)
          .send(
            invalidArguments(
              "New capacity cannot be less than current occupiedCount"
            )
          );
      (room as any).capacity = newCap;
    }

    // apply allowed updates
    updatableFields.forEach((f) => {
      if (typeof (req.body as any)[f] !== "undefined" && f !== "capacity") {
        if (
          f === "capacity" ||
          f === "categoryId" ||
          f === "roomNumber" ||
          f === "ashramId"
        ) {
          // already handled above; skip
          return;
        }
        (room as any)[f] = (req.body as any)[f];
      }
    });

    // If occupiedCount exists in old doc (we initialized on create), ensure status consistency
    if (
      (room as any).occupiedCount &&
      (room as any).capacity &&
      (room as any).occupiedCount >= (room as any).capacity
    ) {
      room.status = "occupied";
    } else if ((room as any).occupiedCount > 0) {
      room.status = "occupied";
    } else {
      room.status = room.status || "vacant";
    }

    await room.save();
    return res
      .status(200)
      .send(generateResponse("Room updated successfully", 200, "success"));
  } catch (err) {
    console.error("updateRoom error", err);
    return res.status(500).send(internalServerError("Unable to update room"));
  }
}

export async function deleteRoom(req: Request, res: Response): Promise<any> {
  try {
    const { id } = req.params;
    if (!id)
      return res.status(400).send(invalidArguments("Room id is required"));

    const room = await RoomsModel.findOne({ _id: id });
    if (!room) return res.status(404).send(invalidArguments("Room not found"));

    // Do not allow delete if occupied
    if ((room as any).occupiedCount && (room as any).occupiedCount > 0) {
      return res
        .status(400)
        .send(invalidArguments("Cannot delete room with active occupants"));
    }

    await RoomsModel.deleteOne({ _id: id });
    return res
      .status(200)
      .send(generateResponse("Room deleted successfully", 200, "success"));
  } catch (err) {
    console.error("deleteRoom error", err);
    return res.status(500).send(internalServerError("Unable to delete room"));
  }
}
