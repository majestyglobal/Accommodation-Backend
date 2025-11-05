import Admin from "../models/Admin";
import { hashPassword } from "../utils/bcrypt";
import { generateUUID } from "../utils/id";

const defaultAdminUserName = process.env.DEFAULT_ADMIN_USERNAME;
const defaultAdminPassword = process.env.DEFAULT_ADMIN_PASSWORD;
const adminName = process.env.ADMIN_NAME || "Admin";

export async function createAdmin() {
  try {
    const data = await Admin.findOne().lean();
    if (!data) {
      if (!defaultAdminUserName || !defaultAdminPassword) {
        throw "Admin credentials missing";
      }
      const encryptedPass = await hashPassword(defaultAdminPassword);
      await Admin.insertOne({
        _id: generateUUID(),
        userName: defaultAdminUserName,
        password: encryptedPass,
        name: adminName,
      });
      console.log("Admin created");
    }
  } catch (err) {
    console.log("err", err);
    throw err;
  }
}
