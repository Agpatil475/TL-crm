// /backend/index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import dashboardRoutes from "./routes/dashboard.js";
import authRoutes from "./routes/auth.js";
import contactsRoutes from "./routes/contactsRoutes.js";
import customPropertyRoutes from "./routes/customPropertyRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import pipelineRoutes from "./routes/pipelineRoutes.js";
import roleRoutes from "./routes/roleRoutes.js";
import permissionRoutes from "./routes/permissionRoutes.js";
import campaignRoutes from "./routes/campaign.js";
import leadRoutes from "./routes/lead.js";
import googleSheetsRoutes from "./routes/googleSheetsRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL, // <--- CHANGE IS HERE: This MUST be the exact origin
    // from your frontend (e.g., http://localhost:5173)
    credentials: true, // Keep this true because your frontend sends credentials
  })
);
app.use(express.json());

app.use("/api/dashboard", dashboardRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/contacts", contactsRoutes);
app.use("/api/custom-properties", customPropertyRoutes);
app.use("/api", uploadRoutes);
app.use("/api/contacts", uploadRoutes);
app.use("/api/pipelines", pipelineRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/permissions", permissionRoutes);
app.use("/api/campaigns", campaignRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/google-sheets", googleSheetsRoutes);
app.use("/api/reports", reportRoutes);

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
