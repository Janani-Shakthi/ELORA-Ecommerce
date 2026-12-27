import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { pool } from "../config/database.js";

const router = Router();

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(190),
  password: z.string().min(8).max(72),
  phone: z.string().trim().max(30).optional().or(z.literal(""))
});

const loginSchema = z.object({
  email: z.string().trim().email().max(190),
  password: z.string().min(1).max(72)
});

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/"
};

function issueSession(user, res) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters");
  }
  const token = jwt.sign(
    { sub: String(user.id), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
  res.cookie("elora_session", token, {
    ...cookieOptions,
    maxAge: 24 * 60 * 60 * 1000
  });
}

function publicUser(user) {
  return {
    id: String(user.id),
    fullName: user.full_name,
    email: user.email,
    phone: user.phone,
    role: user.role
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Please check your registration details.",
        errors: parsed.error.flatten().fieldErrors
      });
    }

    const { fullName, email, password, phone } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const [existing] = await pool.execute(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [normalizedEmail]
    );
    if (existing.length) {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      "INSERT INTO users (full_name, email, phone, password_hash) VALUES (?, ?, ?, ?)",
      [fullName, normalizedEmail, phone || null, passwordHash]
    );
    const user = {
      id: result.insertId,
      full_name: fullName,
      email: normalizedEmail,
      phone: phone || null,
      role: "CUSTOMER"
    };

    issueSession(user, res);
    return res.status(201).json({ success: true, data: { user: publicUser(user) } });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Enter a valid email and password." });
    }

    const email = parsed.data.email.toLowerCase();
    const [rows] = await pool.execute(
      "SELECT id, full_name, email, phone, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    const user = rows[0];
    const passwordMatches = user ? await bcrypt.compare(parsed.data.password, user.password_hash) : false;
    if (!user || !passwordMatches || !user.is_active) {
      return res.status(401).json({ success: false, message: "Email or password is incorrect." });
    }

    issueSession(user, res);
    return res.json({ success: true, data: { user: publicUser(user) } });
  } catch (error) {
    next(error);
  }
});

router.get("/me", async (req, res, next) => {
  try {
    const token = req.cookies?.elora_session;
    if (!token) return res.status(401).json({ success: false, message: "Authentication required." });
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error("JWT_SECRET must be configured with at least 32 characters");
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      res.clearCookie("elora_session", cookieOptions);
      return res.status(401).json({ success: false, message: "Session expired. Please sign in again." });
    }

    const [rows] = await pool.execute(
      "SELECT id, full_name, email, phone, role, is_active FROM users WHERE id = ? LIMIT 1",
      [payload.sub]
    );
    const user = rows[0];
    if (!user || !user.is_active) {
      res.clearCookie("elora_session", cookieOptions);
      return res.status(401).json({ success: false, message: "Account is unavailable." });
    }
    return res.json({ success: true, data: { user: publicUser(user) } });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie("elora_session", cookieOptions);
  return res.json({ success: true, message: "You have been signed out." });
});

export default router;
