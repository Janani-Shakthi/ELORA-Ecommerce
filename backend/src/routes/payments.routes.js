import { Router } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { pool } from "../config/database.js";
import requireCustomer from "../middleware/auth.middleware.js";

const router = Router();
router.use(requireCustomer);

const simulateSchema = z.object({
  addressId: z.number().int().positive(),
  method: z.enum(["UPI", "CARD", "NETBANKING"])
});

router.post("/simulate", async (req, res, next) => {
  const parsed = simulateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Choose a valid delivery address and demo payment method." });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [addresses] = await connection.execute(
      `SELECT id, recipient_name AS recipientName, phone,
              address_line1 AS addressLine1, address_line2 AS addressLine2,
              city, state, postal_code AS postalCode, country
       FROM addresses WHERE id = ? AND user_id = ? LIMIT 1 FOR UPDATE`,
      [parsed.data.addressId, req.user.id]
    );
    if (!addresses.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "That delivery address was not found in your account." });
    }

    const [carts] = await connection.execute(
      "SELECT id FROM carts WHERE user_id = ? LIMIT 1 FOR UPDATE",
      [req.user.id]
    );
    if (!carts.length) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: "Your shopping bag is empty." });
    }

    const [items] = await connection.execute(
      `SELECT ci.product_id AS productId, ci.quantity,
              p.name AS productName, p.sku, p.price,
              p.stock_quantity AS stockQuantity, p.is_active AS isActive
       FROM cart_items ci
       INNER JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = ?
       ORDER BY ci.product_id ASC
       FOR UPDATE`,
      [carts[0].id]
    );
    if (!items.length) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: "Your shopping bag is empty." });
    }

    for (const item of items) {
      if (!item.isActive || item.quantity > item.stockQuantity) {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          message: `${item.productName}: this item is unavailable in the requested quantity.`
        });
      }
    }

    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const orderNumber = `ELR-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;
    const address = addresses[0];

    const [created] = await connection.execute(
      `INSERT INTO orders
       (order_number, user_id, address_id, status, payment_status, subtotal,
        discount_total, shipping_total, grand_total, currency, shipping_address_snapshot)
       VALUES (?, ?, ?, 'CONFIRMED', 'PAID', ?, 0, 0, ?, 'INR', ?)`,
      [orderNumber, req.user.id, address.id, subtotal, subtotal, JSON.stringify(address)]
    );

    for (const item of items) {
      const lineTotal = Number(item.price) * item.quantity;
      await connection.execute(
        `INSERT INTO order_items
         (order_id, product_id, product_name, sku, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [created.insertId, item.productId, item.productName, item.sku, item.price, item.quantity, lineTotal]
      );
      const [updated] = await connection.execute(
        "UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ? AND stock_quantity >= ?",
        [item.quantity, item.productId, item.quantity]
      );
      if (updated.affectedRows !== 1) throw new Error("Stock changed while confirming the demo order.");
    }

    await connection.execute(
      `INSERT INTO payments
       (order_id, provider, amount, currency, status, signature_verified)
       VALUES (?, 'MANUAL', ?, 'INR', 'CAPTURED', FALSE)`,
      [created.insertId, subtotal]
    );
    await connection.execute("DELETE FROM cart_items WHERE cart_id = ?", [carts[0].id]);

    await connection.commit();
    return res.status(201).json({
      success: true,
      demo: true,
      message: "Demo payment successful. No real payment was processed.",
      data: { orderNumber, paymentStatus: "PAID", paymentMethod: parsed.data.method, grandTotal: subtotal }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

export default router;
