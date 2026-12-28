import { Router } from "express";
import { z } from "zod";
import { pool } from "../config/database.js";
import requireCustomer from "../middleware/auth.middleware.js";

const router = Router();
const addItemSchema = z.object({
  productSlug: z.string().trim().min(1).max(200),
  quantity: z.number().int().min(1).max(20).default(1)
});
const quantitySchema = z.object({
  quantity: z.number().int().min(0).max(20)
});

async function getOrCreateCart(userId, connection = pool) {
  await connection.execute(
    "INSERT INTO carts (user_id) VALUES (?) ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)",
    [userId]
  );
  const [rows] = await connection.execute(
    "SELECT id FROM carts WHERE user_id = ? LIMIT 1",
    [userId]
  );
  return rows[0].id;
}

async function readCart(userId) {
  const cartId = await getOrCreateCart(userId);
  const [items] = await pool.execute(
    `SELECT p.id AS productId, p.slug, p.name, p.price, p.image_url AS image,
            p.stock_quantity AS stockQuantity, ci.quantity,
            (p.price * ci.quantity) AS lineTotal
     FROM cart_items ci
     INNER JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ? AND p.is_active = TRUE
     ORDER BY ci.created_at ASC, ci.id ASC`,
    [cartId]
  );
  const subtotal = items.reduce((sum, item) => sum + Number(item.lineTotal), 0);
  return { items, subtotal };
}

router.use(requireCustomer);

const mergeSchema = z.object({
  items: z.array(z.object({
    productSlug: z.string().trim().min(1).max(200),
    quantity: z.number().int().min(1).max(20)
  })).max(50)
});

router.post("/merge", async (req, res, next) => {
  const parsed = mergeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Your guest shopping bag contains invalid items." });
  }

  const quantities = new Map();
  for (const item of parsed.data.items) {
    quantities.set(item.productSlug, (quantities.get(item.productSlug) || 0) + item.quantity);
  }
  if ([...quantities.values()].some((quantity) => quantity > 20)) {
    return res.status(400).json({ success: false, message: "A gown quantity cannot exceed 20." });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const cartId = await getOrCreateCart(req.user.id, connection);

    for (const [slug, guestQuantity] of quantities) {
      const [products] = await connection.execute(
        "SELECT id, name, stock_quantity AS stockQuantity FROM products WHERE slug = ? AND is_active = TRUE LIMIT 1 FOR UPDATE",
        [slug]
      );
      const product = products[0];
      if (!product) {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          message: "One of the gowns in your guest bag is no longer available. Your guest bag has been kept."
        });
      }

      const [existingRows] = await connection.execute(
        "SELECT quantity FROM cart_items WHERE cart_id = ? AND product_id = ? LIMIT 1 FOR UPDATE",
        [cartId, product.id]
      );
      const nextQuantity = (existingRows[0]?.quantity || 0) + guestQuantity;
      if (nextQuantity > product.stockQuantity) {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          message: `${product.name}: only ${product.stockQuantity} item(s) are available. Your guest bag has been kept.`
        });
      }

      await connection.execute(
        `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
        [cartId, product.id, nextQuantity]
      );
    }

    await connection.commit();
    const cart = await readCart(req.user.id);
    return res.json({ success: true, data: cart });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

router.get("/", async (req, res, next) => {
  try {
    const cart = await readCart(req.user.id);
    return res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
});

router.post("/items", async (req, res, next) => {
  const parsed = addItemSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Choose a valid product and quantity." });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [products] = await connection.execute(
      "SELECT id, stock_quantity AS stockQuantity FROM products WHERE slug = ? AND is_active = TRUE LIMIT 1 FOR UPDATE",
      [parsed.data.productSlug]
    );
    const product = products[0];
    if (!product) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "This product is no longer available." });
    }

    const cartId = await getOrCreateCart(req.user.id, connection);
    const [existingRows] = await connection.execute(
      "SELECT quantity FROM cart_items WHERE cart_id = ? AND product_id = ? LIMIT 1 FOR UPDATE",
      [cartId, product.id]
    );
    const nextQuantity = (existingRows[0]?.quantity || 0) + parsed.data.quantity;
    if (product.stockQuantity < nextQuantity) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: product.stockQuantity === 0 ? "This gown is currently out of stock." : `Only ${product.stockQuantity} item(s) are currently available.`
      });
    }

    await connection.execute(
      `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
      [cartId, product.id, nextQuantity]
    );
    await connection.commit();
    const cart = await readCart(req.user.id);
    return res.status(201).json({ success: true, data: cart });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

router.patch("/items/:productId", async (req, res, next) => {
  const parsed = quantitySchema.safeParse(req.body);
  if (!parsed.success || !/^\d+$/.test(req.params.productId)) {
    return res.status(400).json({ success: false, message: "Enter a valid item quantity." });
  }

  try {
    const cartId = await getOrCreateCart(req.user.id);
    const productId = Number(req.params.productId);
    if (parsed.data.quantity === 0) {
      await pool.execute("DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?", [cartId, productId]);
    } else {
      const [products] = await pool.execute(
        "SELECT stock_quantity AS stockQuantity, is_active FROM products WHERE id = ? LIMIT 1",
        [productId]
      );
      const product = products[0];
      if (!product || !product.is_active) {
        return res.status(404).json({ success: false, message: "This product is no longer available." });
      }
      if (parsed.data.quantity > product.stockQuantity) {
        return res.status(409).json({ success: false, message: `Only ${product.stockQuantity} item(s) are currently available.` });
      }
      await pool.execute(
        "UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?",
        [parsed.data.quantity, cartId, productId]
      );
    }
    const cart = await readCart(req.user.id);
    return res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
});

router.delete("/items/:productId", async (req, res, next) => {
  if (!/^\d+$/.test(req.params.productId)) {
    return res.status(400).json({ success: false, message: "Invalid product." });
  }
  try {
    const cartId = await getOrCreateCart(req.user.id);
    await pool.execute("DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?", [cartId, Number(req.params.productId)]);
    const cart = await readCart(req.user.id);
    return res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
});

export default router;
