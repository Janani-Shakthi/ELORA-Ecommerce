import express, { Router } from "express";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { pool } from "../config/database.js";
import requireCustomer from "../middleware/auth.middleware.js";

const router = Router();
const createSchema = z.object({ addressId: z.number().int().positive() });
const verifySchema = z.object({
  orderNumber: z.string().min(8).max(40),
  razorpay_order_id: z.string().min(1).max(120),
  razorpay_payment_id: z.string().min(1).max(120),
  razorpay_signature: z.string().length(64)
});

function signatureMatches(expected, received) {
  const left = Buffer.from(expected, "hex");
  const right = Buffer.from(received, "hex");
  return left.length === right.length && timingSafeEqual(left, right);
}
function orderNumber() {
  return `ELR-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}
function razorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

router.post("/order", requireCustomer, async (req, res, next) => {
  if (!razorpayConfigured()) {
    return res.status(503).json({ success: false, message: "Online payments are not configured. Please choose cash on delivery." });
  }
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: "Choose a valid delivery address." });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [addresses] = await connection.execute(
      `SELECT id, recipient_name AS recipientName, phone, address_line1 AS addressLine1,
              address_line2 AS addressLine2, city, state, postal_code AS postalCode, country
       FROM addresses WHERE id = ? AND user_id = ? LIMIT 1 FOR UPDATE`,
      [parsed.data.addressId, req.user.id]
    );
    if (!addresses.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "That delivery address was not found in your account." });
    }

    const [carts] = await connection.execute("SELECT id FROM carts WHERE user_id = ? LIMIT 1 FOR UPDATE", [req.user.id]);
    if (!carts.length) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: "Your shopping bag is empty." });
    }
    const [items] = await connection.execute(
      `SELECT ci.product_id AS productId, ci.quantity, p.name AS productName, p.sku,
              p.price, p.stock_quantity AS stockQuantity, p.is_active AS isActive
       FROM cart_items ci INNER JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = ? ORDER BY ci.product_id ASC FOR UPDATE`,
      [carts[0].id]
    );
    if (!items.length) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: "Your shopping bag is empty." });
    }
    for (const item of items) {
      if (!item.isActive || item.quantity > item.stockQuantity) {
        await connection.rollback();
        return res.status(409).json({ success: false, message: `${item.productName}: this item is unavailable in the requested quantity.` });
      }
    }

    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const amount = Math.round(subtotal * 100);
    if (!Number.isSafeInteger(amount) || amount < 100) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: "The order total is invalid." });
    }

    const receipt = orderNumber();
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
    const gatewayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: JSON.stringify({ amount, currency: "INR", receipt, notes: { customerId: String(req.user.id) } })
    });
    const gatewayOrder = await gatewayResponse.json();
    if (!gatewayResponse.ok || !gatewayOrder.id) {
      await connection.rollback();
      console.error("Razorpay order creation failed:", gatewayOrder.error?.description || gatewayResponse.status);
      return res.status(502).json({ success: false, message: "The payment provider could not start checkout. Your bag has not been changed." });
    }

    const address = addresses[0];
    const [created] = await connection.execute(
      `INSERT INTO orders
       (order_number, user_id, address_id, status, payment_status, subtotal, discount_total,
        shipping_total, grand_total, currency, shipping_address_snapshot)
       VALUES (?, ?, ?, 'PENDING', 'PENDING', ?, 0, 0, ?, 'INR', ?)`,
      [receipt, req.user.id, address.id, subtotal, subtotal, JSON.stringify(address)]
    );
    for (const item of items) {
      const lineTotal = Number(item.price) * item.quantity;
      await connection.execute(
        `INSERT INTO order_items (order_id, product_id, product_name, sku, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [created.insertId, item.productId, item.productName, item.sku, item.price, item.quantity, lineTotal]
      );
      const [updated] = await connection.execute(
        "UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ? AND stock_quantity >= ?",
        [item.quantity, item.productId, item.quantity]
      );
      if (updated.affectedRows !== 1) throw new Error("Stock changed while creating the payment order.");
    }
    await connection.execute(
      `INSERT INTO payments (order_id, provider, provider_order_id, amount, currency, status)
       VALUES (?, 'RAZORPAY', ?, ?, 'INR', 'CREATED')`,
      [created.insertId, gatewayOrder.id, subtotal]
    );
    await connection.execute("DELETE FROM cart_items WHERE cart_id = ?", [carts[0].id]);
    await connection.commit();

    return res.status(201).json({
      success: true,
      data: {
        orderNumber: receipt,
        razorpayOrderId: gatewayOrder.id,
        amount: gatewayOrder.amount,
        currency: gatewayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        customer: { name: req.user.fullName, email: req.user.email, phone: req.user.phone || "" }
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

router.post("/verify", requireCustomer, async (req, res, next) => {
  const parsed = verifySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: "The payment response is incomplete." });
  if (!razorpayConfigured()) return res.status(503).json({ success: false, message: "Online payments are not configured." });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT p.id AS paymentId, p.provider_order_id AS providerOrderId, p.status AS paymentStatus,
              o.id AS orderId, o.order_number AS orderNumber
       FROM payments p INNER JOIN orders o ON o.id = p.order_id
       WHERE o.order_number = ? AND o.user_id = ? AND p.provider = 'RAZORPAY'
       LIMIT 1 FOR UPDATE`,
      [parsed.data.orderNumber, req.user.id]
    );
    const payment = rows[0];
    if (!payment || payment.providerOrderId !== parsed.data.razorpay_order_id) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "The payment order could not be verified." });
    }
    if (payment.paymentStatus === "CAPTURED") {
      await connection.commit();
      return res.json({ success: true, data: { orderNumber: payment.orderNumber, paymentStatus: "PAID" } });
    }
    const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${payment.providerOrderId}|${parsed.data.razorpay_payment_id}`)
      .digest("hex");
    if (!signatureMatches(expected, parsed.data.razorpay_signature)) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: "Payment signature verification failed." });
    }

    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
    const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(parsed.data.razorpay_payment_id)}`, {
      headers: { Authorization: `Basic ${auth}` }
    });
    const gatewayPayment = await paymentResponse.json();
    if (!paymentResponse.ok || gatewayPayment.order_id !== payment.providerOrderId) {
      await connection.rollback();
      return res.status(502).json({ success: false, message: "The payment provider could not confirm this payment yet." });
    }

    const captured = gatewayPayment.status === "captured";
    await connection.execute(
      `UPDATE payments SET provider_payment_id = ?, signature_verified = TRUE,
              status = ? WHERE id = ?`,
      [parsed.data.razorpay_payment_id, captured ? "CAPTURED" : "AUTHORIZED", payment.paymentId]
    );
    if (captured) {
      await connection.execute("UPDATE orders SET payment_status = 'PAID', status = 'CONFIRMED' WHERE id = ?", [payment.orderId]);
    }
    await connection.commit();
    return res.json({
      success: true,
      data: { orderNumber: payment.orderNumber, paymentStatus: captured ? "PAID" : "AUTHORIZED" }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});


router.post("/webhook", async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !process.env.RAZORPAY_WEBHOOK_SECRET) {
    return res.status(503).json({ success: false, message: "Webhook endpoint is not configured." });
  }
  const received = req.get("x-razorpay-signature") || "";
  const eventId = req.get("x-razorpay-event-id") || "";
  if (!eventId || !/^[a-f0-9]{64}$/i.test(received)) {
    return res.status(400).json({ success: false, message: "Invalid webhook headers." });
  }
  const expected = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET).update(req.body).digest("hex");
  if (!signatureMatches(expected, received)) {
    return res.status(400).json({ success: false, message: "Webhook signature verification failed." });
  }

  let payload;
  try { payload = JSON.parse(req.body.toString("utf8")); }
  catch { return res.status(400).json({ success: false, message: "Invalid webhook payload." }); }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    try {
      await connection.execute(
        "INSERT INTO razorpay_webhook_events (event_id, event_type) VALUES (?, ?)",
        [eventId, String(payload.event || "unknown").slice(0, 100)]
      );
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        await connection.rollback();
        return res.status(200).json({ success: true, duplicate: true });
      }
      throw error;
    }

    const entity = payload.payload?.payment?.entity;
    if (entity?.order_id && entity?.id && payload.event === "payment.captured") {
      const [payments] = await connection.execute(
        "SELECT id, order_id AS orderId FROM payments WHERE provider = 'RAZORPAY' AND provider_order_id = ? LIMIT 1 FOR UPDATE",
        [entity.order_id]
      );
      if (payments[0]) {
        await connection.execute(
          "UPDATE payments SET provider_payment_id = ?, status = 'CAPTURED' WHERE id = ?",
          [entity.id, payments[0].id]
        );
        await connection.execute(
          "UPDATE orders SET payment_status = 'PAID', status = 'CONFIRMED' WHERE id = ? AND payment_status <> 'PAID'",
          [payments[0].orderId]
        );
      }
    } else if (entity?.order_id && entity?.id && payload.event === "payment.failed") {
      await connection.execute(
        "UPDATE payments SET provider_payment_id = ?, status = 'FAILED' WHERE provider = 'RAZORPAY' AND provider_order_id = ? AND status <> 'CAPTURED'",
        [entity.id, entity.order_id]
      );
    }
    await connection.commit();
    return res.status(200).json({ success: true });
  } catch (error) {
    await connection.rollback();
    console.error("Razorpay webhook processing failed:", error);
    return res.status(500).json({ success: false, message: "Webhook processing failed." });
  } finally {
    connection.release();
  }
});

export default router;
