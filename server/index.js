import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import schemeRoutes from "./routes/schemeRoutes.js";

dotenv.config();

const app = express();

app.use(cors({ origin: true, credentials: false }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Scheme API is running" });
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, service: "scheme-api" });
});

app.use("/api/schemes", schemeRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Something went wrong" });
});

app.use(
  "/api/schemes",
  schemeRoutes
);

const PORT = Number(process.env.PORT) || 8000;

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

start();
