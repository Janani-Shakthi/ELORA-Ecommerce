import { Router } from "express";
import { checkDatabaseConnection } from "../config/database.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    await checkDatabaseConnection();
    res.status(200).json({
      success: true,
      message: "ELORA API is healthy",
      database: "connected"
    });
  } catch {
    res.status(503).json({
      success: false,
      message: "ELORA API is running but the database is unavailable",
      database: "disconnected"
    });
  }
});

export default router;
