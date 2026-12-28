import { Router } from "express";
import { z } from "zod";
import { pool } from "../config/database.js";
import requireCustomer from "../middleware/auth.middleware.js";

const router = Router();
router.use(requireCustomer);

const addressSchema = z.object({
  recipientName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  addressLine1: z.string().trim().min(4).max(200),
  addressLine2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().min(3).max(20),
  country: z.string().trim().min(2).max(100).default("India"),
  isDefault: z.boolean().default(false)
});

const fields = `id, recipient_name AS recipientName, phone,
  address_line1 AS addressLine1, address_line2 AS addressLine2,
  city, state, postal_code AS postalCode, country, is_default AS isDefault`;

async function listAddresses(userId, connection = pool) {
  const [rows] = await connection.execute(
    `SELECT ${fields} FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC, id DESC`,
    [userId]
  );
  return rows;
}

router.get("/", async (req, res, next) => {
  try {
    const addresses = await listAddresses(req.user.id);
    return res.json({ success: true, data: addresses });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Please check the delivery address details.", errors: parsed.error.flatten().fieldErrors });
  }
  const data = parsed.data;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute("SELECT id FROM users WHERE id = ? FOR UPDATE", [req.user.id]);
    const [existing] = await connection.execute("SELECT id FROM addresses WHERE user_id = ? LIMIT 1", [req.user.id]);
    const makeDefault = data.isDefault || existing.length === 0;
    if (makeDefault) {
      await connection.execute("UPDATE addresses SET is_default = FALSE WHERE user_id = ?", [req.user.id]);
    }
    const [insert] = await connection.execute(
      `INSERT INTO addresses
       (user_id, recipient_name, phone, address_line1, address_line2, city, state, postal_code, country, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, data.recipientName, data.phone, data.addressLine1, data.addressLine2 || null,
        data.city, data.state, data.postalCode, data.country, makeDefault]
    );
    const [rows] = await connection.execute(`SELECT ${fields} FROM addresses WHERE id = ? AND user_id = ?`, [insert.insertId, req.user.id]);
    await connection.commit();
    return res.status(201).json({ success: true, data: rows[0] });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally { connection.release(); }
});

router.patch("/:id", async (req, res, next) => {
  if (!/^\\d+$/.test(req.params.id)) return res.status(400).json({ success: false, message: "Invalid address." });
  const parsed = addressSchema.partial().safeParse(req.body);
  if (!parsed.success || Object.keys(parsed.data || {}).length === 0) {
    return res.status(400).json({ success: false, message: "Please provide valid address details." });
  }
  const data = parsed.data;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute("SELECT id FROM users WHERE id = ? FOR UPDATE", [req.user.id]);
    const [owned] = await connection.execute("SELECT id FROM addresses WHERE id = ? AND user_id = ? FOR UPDATE", [req.params.id, req.user.id]);
    if (!owned.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Address not found." });
    }
    if (data.isDefault === true) {
      await connection.execute("UPDATE addresses SET is_default = FALSE WHERE user_id = ?", [req.user.id]);
    }
    const columns = {
      recipientName: "recipient_name", phone: "phone", addressLine1: "address_line1",
      addressLine2: "address_line2", city: "city", state: "state",
      postalCode: "postal_code", country: "country", isDefault: "is_default"
    };
    const updates = Object.entries(data).filter(([key]) => key !== "isDefault" || data.isDefault === true);
    if (updates.length) {
      const assignments = updates.map(([key]) => `${columns[key]} = ?`).join(", ");
      const values = updates.map(([key, value]) => key === "addressLine2" ? value || null : value);
      await connection.execute(`UPDATE addresses SET ${assignments} WHERE id = ? AND user_id = ?`, [...values, req.params.id, req.user.id]);
    }
    const [rows] = await connection.execute(`SELECT ${fields} FROM addresses WHERE id = ? AND user_id = ?`, [req.params.id, req.user.id]);
    await connection.commit();
    return res.json({ success: true, data: rows[0] });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally { connection.release(); }
});

router.post("/:id/default", async (req, res, next) => {
  if (!/^\\d+$/.test(req.params.id)) return res.status(400).json({ success: false, message: "Invalid address." });
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute("SELECT id FROM users WHERE id = ? FOR UPDATE", [req.user.id]);
    const [owned] = await connection.execute("SELECT id FROM addresses WHERE id = ? AND user_id = ? FOR UPDATE", [req.params.id, req.user.id]);
    if (!owned.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Address not found." });
    }
    await connection.execute("UPDATE addresses SET is_default = FALSE WHERE user_id = ?", [req.user.id]);
    await connection.execute("UPDATE addresses SET is_default = TRUE WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    await connection.commit();
    const addresses = await listAddresses(req.user.id);
    return res.json({ success: true, data: addresses });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally { connection.release(); }
});

router.delete("/:id", async (req, res, next) => {
  if (!/^\\d+$/.test(req.params.id)) return res.status(400).json({ success: false, message: "Invalid address." });
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute("SELECT id FROM users WHERE id = ? FOR UPDATE", [req.user.id]);
    const [owned] = await connection.execute("SELECT id, is_default AS isDefault FROM addresses WHERE id = ? AND user_id = ? FOR UPDATE", [req.params.id, req.user.id]);
    if (!owned.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Address not found." });
    }
    await connection.execute("DELETE FROM addresses WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (owned[0].isDefault) {
      const [nextAddress] = await connection.execute("SELECT id FROM addresses WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 1", [req.user.id]);
      if (nextAddress.length) {
        await connection.execute("UPDATE addresses SET is_default = TRUE WHERE id = ? AND user_id = ?", [nextAddress[0].id, req.user.id]);
      }
    }
    await connection.commit();
    const addresses = await listAddresses(req.user.id);
    return res.json({ success: true, data: addresses });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally { connection.release(); }
});

export default router;
