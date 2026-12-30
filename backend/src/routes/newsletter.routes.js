import { Router } from "express";
import { z } from "zod";
import { pool } from "../config/database.js";

const router = Router();

const subscriptionSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(190)
});

router.post("/subscribe", async (req, res, next) => {
  try {
    const parsed = subscriptionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    const email = parsed.data.email.toLowerCase();
    const [result] = await pool.execute(
      "INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)",
      [email]
    );

    if (result.affectedRows === 0) {
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: "You're already on the ELORA list. Thank you for staying with us."
      });
    }

    return res.status(201).json({
      success: true,
      alreadySubscribed: false,
      message: "You're on the ELORA list! Thank you for subscribing."
    });
  } catch (error) {
    next(error);
  }
});

export default router;
