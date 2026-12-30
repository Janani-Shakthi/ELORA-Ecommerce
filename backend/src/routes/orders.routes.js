import { Router } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { pool } from "../config/database.js";
import requireCustomer from "../middleware/auth.middleware.js";

const router = Router();
router.use(requireCustomer);

const createOrderSchema = z.object({
  addressId: z.number().int().positive()
});

function createOrderNumber() {
  return `ELR-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

async function getOrderSummary(connection, userId, orderNumber) {
  const [orders] = await connection.execute(
    `SELECT id, order_number AS orderNumber, status, payment_status AS paymentStatus,
            subtotal, discount_total AS discountTotal, shipping_total AS shippingTotal,
            grand_total AS grandTotal, currency, shipping_address_snapshot AS shippingAddress,
            created_at AS createdAt
     FROM orders WHERE user_id = ? AND order_number = ? LIMIT 1`,
    [userId, orderNumber]
  );
  if (!orders.length) return null;
  const order = orders[0];
  if (typeof order.shippingAddress === "string") {
    try { order.shippingAddress = JSON.parse(order.shippingAddress); } catch { order.shippingAddress = {}; }
  }
  const [items] = await connection.execute(
    `SELECT product_name AS productName, sku, unit_price AS unitPrice,
            quantity, line_total AS lineTotal
     FROM order_items WHERE order_id = ? ORDER BY id ASC`,
    [order.id]
  );
  order.items = items;
  return order;
}

router.post("/", async (req, res, next) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Choose a valid delivery address." });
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
              p.name AS productName, p.sku, p.price, p.stock_quantity AS stockQuantity,
              p.is_active AS isActive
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
      if (!item.isActive) {
        await connection.rollback();
        return res.status(409).json({ success: false, message: `${item.productName} is no longer available. Please update your bag.` });
      }
      if (item.quantity > item.stockQuantity) {
        await connection.rollback();
        return res.status(409).json({ success: false, message: `${item.productName}: only ${item.stockQuantity} item(s) remain. Please update your bag.` });
      }
    }

    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const shippingTotal = 0;
    const grandTotal = subtotal + shippingTotal;
    const orderNumber = createOrderNumber();
    const shippingAddress = addresses[0];

    const [orderResult] = await connection.execute(
      `INSERT INTO orders
       (order_number, user_id, address_id, status, payment_status, subtotal,
        discount_total, shipping_total, grand_total, currency, shipping_address_snapshot)
       VALUES (?, ?, ?, 'PENDING', 'COD', ?, 0, ?, ?, 'INR', ?)`,
      [orderNumber, req.user.id, shippingAddress.id, subtotal, shippingTotal, grandTotal, JSON.stringify(shippingAddress)]
    );

    for (const item of items) {
      const lineTotal = Number(item.price) * item.quantity;
      await connection.execute(
        `INSERT INTO order_items
         (order_id, product_id, product_name, sku, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderResult.insertId, item.productId, item.productName, item.sku, item.price, item.quantity, lineTotal]
      );
      await connection.execute(
        "UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ? AND stock_quantity >= ?",
        [item.quantity, item.productId, item.quantity]
      );
    }

    await connection.execute(
      `INSERT INTO payments (order_id, provider, amount, currency, status)
       VALUES (?, 'COD', ?, 'INR', 'CREATED')`,
      [orderResult.insertId, grandTotal]
    );
    await connection.execute("DELETE FROM cart_items WHERE cart_id = ?", [carts[0].id]);

    const order = await getOrderSummary(connection, req.user.id, orderNumber);
    await connection.commit();
    return res.status(201).json({ success: true, data: order });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

router.get("/", async (req, res, next) => {
  try {
    const [orders] = await pool.execute(
      `SELECT order_number AS orderNumber, status, payment_status AS paymentStatus,
              grand_total AS grandTotal, currency, created_at AS createdAt
       FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC`,
      [req.user.id]
    );
    return res.json({ success: true, data: orders });
  } catch (error) { next(error); }
});

router.post("/:orderNumber/cancel", async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      "SELECT id, status, payment_status AS paymentStatus FROM orders WHERE user_id = ? AND order_number = ? LIMIT 1 FOR UPDATE",
      [req.user.id, req.params.orderNumber]
    );
    if (!rows.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    const order = rows[0];
    if (order.status !== "PENDING" || order.paymentStatus !== "COD") {
      await connection.rollback();
      return res.status(409).json({ success: false, message: "This order can no longer be cancelled online. Please contact ELORA customer care." });
    }
    const [items] = await connection.execute(
      "SELECT product_id AS productId, quantity FROM order_items WHERE order_id = ?",
      [order.id]
    );
    for (const item of items) {
      await connection.execute(
        "UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?",
        [item.quantity, item.productId]
      );
    }
    await connection.execute("UPDATE orders SET status = 'CANCELLED' WHERE id = ?", [order.id]);
    await connection.execute(
      "UPDATE payments SET status = 'FAILED' WHERE order_id = ? AND status = 'CREATED'",
      [order.id]
    );
    const [updated] = await connection.execute(
      "SELECT order_number AS orderNumber, status, payment_status AS paymentStatus, grand_total AS grandTotal, currency, created_at AS createdAt FROM orders WHERE id = ?",
      [order.id]
    );
    await connection.commit();
    return res.json({ success: true, data: updated[0], message: "Your order has been cancelled." });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

router.get("/:orderNumber", async (req, res, next) => {
  try {
    const order = await getOrderSummary(pool, req.user.id, req.params.orderNumber);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    return res.json({ success: true, data: order });
  } catch (error) { next(error); }
});

export default router;
