import { Router } from "express";
import { checkDatabaseConnection } from "../config/database.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const database = await checkDatabaseConnection();

    res.status(200).json({
      success: true,
      message: "JB Power Washing API is operational.",
      data: {
        api: "healthy",
        database: "connected",
        databaseName: database.database,
        databaseUser: database.user,
        timestamp: database.server_time,
      },
    });
  } catch (error) {
    console.error("Health check failed:", error.message);

    res.status(503).json({
      success: false,
      message: "The API is running, but the database is unavailable.",
      data: {
        api: "healthy",
        database: "disconnected",
      },
    });
  }
});

export default router;
