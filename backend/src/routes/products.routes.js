import { Router } from "express";
import { pool } from "../config/database.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const conditions = ["p.is_active = TRUE"];
    const values = [];

    if (req.query.search) {
      conditions.push("(p.name LIKE ? OR p.description LIKE ?)");
      const term = `%${String(req.query.search).trim()}%`;
      values.push(term, term);
    }

    if (req.query.category) {
      conditions.push("c.slug = ?");
      values.push(String(req.query.category).trim());
    }

    if (req.query.featured === "true") {
      conditions.push("p.is_featured = TRUE");
    }

    const [rows] = await pool.execute(
      `SELECT p.id, p.name, p.slug, p.description, p.price,
              p.compare_at_price AS compareAtPrice, p.sku,
              p.stock_quantity AS stockQuantity, p.image_url AS image,
              p.is_featured AS featured, c.name AS category,
              c.slug AS categorySlug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE ${conditions.join(" AND ")}
       ORDER BY p.is_featured DESC, p.created_at DESC, p.id DESC`,
      values
    );

    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.id, p.name, p.slug, p.description, p.price,
              p.compare_at_price AS compareAtPrice, p.sku,
              p.stock_quantity AS stockQuantity, p.image_url AS image,
              p.is_featured AS featured, c.name AS category,
              c.slug AS categorySlug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ? AND p.is_active = TRUE
       LIMIT 1`,
      [req.params.slug]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
