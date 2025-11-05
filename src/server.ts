import express, { type Application } from "express";
import swaggerUi from "swagger-ui-express";
import YAML from "js-yaml";
import path from "path";
import fs from "fs";
import cors from "cors";

import dotenv from "dotenv";
dotenv.config();

import connectDB from "./config/db";
import { createAdmin } from "./config/initializeCollections";
import { authRouter } from "./routes/authRoutes";
import { ashramRouter } from "./routes/ashramRoutes";
import { staffRouter } from "./routes/staffRoutes";
import { roomCategoryRouter } from "./routes/roomCategoryRoutes";
import { roomRouter } from "./routes/roomRoutes";
import { registrationRouter } from "./routes/registrationRoutes";
import { runFrroMigrations } from "./services/seedService";
import { countryRouter } from "./routes/countryRoutes";
import { stateRouter } from "./routes/stateRoutes";

const app: Application = express();

// Middleware
app.use(express.json());
app.use(cors());

const swaggerFilePath = path.join(__dirname, "docs", "openapi.yaml");
const swaggerDocument = YAML.load(
  fs.readFileSync(swaggerFilePath, "utf8")
) as object;

// Swagger docs
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, {
    swaggerOptions: {
      url: "/api-docs/swagger.json", // We'll create this endpoint
      persistAuthorization: true, // Optional: persist auth token
    },
  })
);
app.get("/api-docs/swagger.json", (req, res) => {
  res.json(swaggerDocument);
});

// Routes
app.use('/uploads', express.static('uploads'));
app.use("/api/auth", authRouter);
app.use("/api/ashram", ashramRouter);
app.use("/api/staff", staffRouter);
app.use("/api/room-category", roomCategoryRouter);
app.use("/api/room", roomRouter);
app.use("/api/registration", registrationRouter);
app.use("/api/countries", countryRouter);
app.use("/api/states",stateRouter);


// Database + server
const PORT = process.env.PORT || 5000;
connectDB()
  .then(async () => {
    await createAdmin();
    await runFrroMigrations();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.log("error", err);
  });
