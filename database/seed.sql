USE elora;

INSERT INTO categories (name, slug, description)
VALUES (
  'Bridal & Evening Gowns',
  'bridal-evening-gowns',
  'Statement gowns for weddings, celebrations and special occasions.'
)
ON DUPLICATE KEY UPDATE
  id = LAST_INSERT_ID(id),
  name = VALUES(name),
  description = VALUES(description);

SET @elora_category_id = LAST_INSERT_ID();

INSERT INTO products
  (category_id, name, slug, description, price, sku, stock_quantity, image_url, is_featured, is_active)
VALUES
  (@elora_category_id, 'Sky Blue Embroidered Evening Gown',
   'sky-blue-embroidered-evening-gown',
   'Delicate embroidery with a graceful evening silhouette.',
   36999.00, 'EL-GOWN-001', 5, '/products/f1.jpg', TRUE, TRUE),
  (@elora_category_id, 'Wine Red Velvet Evening Gown',
   'wine-red-velvet-evening-gown',
   'Rich velvet texture for unforgettable celebrations.',
   42999.00, 'EL-GOWN-002', 4, '/products/f3.jpg', TRUE, TRUE),
  (@elora_category_id, 'Lavender Ombre Tulle Princess Gown',
   'lavender-ombre-tulle-princess-gown',
   'Dreamlike layers of tulle with a soft ombré finish.',
   39999.00, 'EL-GOWN-003', 3, '/products/f4.jpg', TRUE, TRUE)
ON DUPLICATE KEY UPDATE
  category_id = VALUES(category_id),
  name = VALUES(name),
  description = VALUES(description),
  price = VALUES(price),
  image_url = VALUES(image_url),
  is_featured = VALUES(is_featured),
  is_active = VALUES(is_active);
