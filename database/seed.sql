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


-- Original ELORA homepage catalogue: 12 signature gowns and 8 new arrivals.
-- Existing starter products remain available in the catalogue but are not used in these homepage collections.
UPDATE products SET is_featured = FALSE
WHERE sku IN ('EL-GOWN-001', 'EL-GOWN-002', 'EL-GOWN-003');

INSERT INTO products
  (category_id, name, slug, description, price, sku, stock_quantity, image_url, is_featured, is_active)
VALUES
  (@elora_category_id, 'Ivory Embroidered Ball Gown', 'ivory-embroidered-ball-gown', 'Elegant ivory embroidered ball gown for bridal celebrations.', 64999.00, 'EL-HOME-001', 8, '/products/a1.png', TRUE, TRUE),
  (@elora_category_id, 'Blush Rose Princess Gown', 'blush-rose-princess-gown', 'Romantic blush rose princess gown.', 42999.00, 'EL-HOME-002', 8, '/products/a2.png', TRUE, TRUE),
  (@elora_category_id, 'Champagne Sequin Evening Gown', 'champagne-sequin-evening-gown', 'Champagne sequin evening gown with refined shimmer.', 34999.00, 'EL-HOME-003', 8, '/products/a3.png', TRUE, TRUE),
  (@elora_category_id, 'Pearl White Bridal Gown', 'pearl-white-bridal-gown', 'Pearl white bridal gown with timeless detailing.', 109999.00, 'EL-HOME-004', 8, '/products/a4.png', TRUE, TRUE),
  (@elora_category_id, 'Midnight Blue Party Gown', 'midnight-blue-party-gown', 'Midnight blue gown for evening celebrations.', 29999.00, 'EL-HOME-005', 8, '/products/m1.png', TRUE, TRUE),
  (@elora_category_id, 'Burgundy Satin Evening Dress', 'burgundy-satin-evening-dress', 'Burgundy satin evening dress with a graceful finish.', 27999.00, 'EL-HOME-006', 8, '/products/m2.png', TRUE, TRUE),
  (@elora_category_id, 'Lavender Tulle Princess Gown', 'lavender-tulle-princess-gown', 'Lavender tulle princess gown with romantic volume.', 39999.00, 'EL-HOME-007', 8, '/products/m3.png', TRUE, TRUE),
  (@elora_category_id, 'Emerald Green Glamour Gown', 'emerald-green-glamour-gown', 'Emerald green glamour gown for special occasions.', 34999.00, 'EL-HOME-008', 8, '/products/m4.png', TRUE, TRUE),
  (@elora_category_id, 'Rose Gold Embellished Gown', 'rose-gold-embellished-gown', 'Rose gold embellished gown with intricate sparkle.', 44999.00, 'EL-HOME-009', 8, '/products/m5.png', TRUE, TRUE),
  (@elora_category_id, 'Classic Black Evening Gown', 'classic-black-evening-gown', 'Classic black evening gown with a refined silhouette.', 26999.00, 'EL-HOME-010', 8, '/products/m6.png', TRUE, TRUE),
  (@elora_category_id, 'Dusty Pink Floral Gown', 'dusty-pink-floral-gown', 'Dusty pink floral gown with delicate details.', 29999.00, 'EL-HOME-011', 8, '/products/m7.png', TRUE, TRUE),
  (@elora_category_id, 'Golden Shimmer Party Gown', 'golden-shimmer-party-gown', 'Golden shimmer party gown for a statement entrance.', 39999.00, 'EL-HOME-012', 8, '/products/m8.png', TRUE, TRUE),
  (@elora_category_id, 'Blush Pink Lace Hanbok', 'blush-pink-lace-hanbok', 'A blush-pink hanbok featuring delicate lace detailing.', 69999.00, 'EL-HOME-013', 8, '/products/m9.png', FALSE, TRUE),
  (@elora_category_id, 'Ivory Gold Embroidered A-Line Gown', 'ivory-gold-embroidered-a-line-gown', 'An ivory A-line gown with intricate champagne-gold embroidery.', 27999.00, 'EL-HOME-014', 8, '/products/m10.png', FALSE, TRUE),
  (@elora_category_id, 'Midnight Bodycon Bow Dress', 'midnight-bodycon-bow-dress', 'A midnight-blue bodycon dress finished with a statement bow.', 49999.00, 'EL-HOME-015', 8, '/products/m11.png', FALSE, TRUE),
  (@elora_category_id, 'Champagne Gold Embellished Ball Gown', 'champagne-gold-embellished-ball-gown', 'A champagne-gold ball gown with intricate embellishment.', 54999.00, 'EL-HOME-016', 8, '/products/m12.png', FALSE, TRUE),
  (@elora_category_id, 'Golden Embroidered Bridal Lehenga', 'golden-embroidered-bridal-lehenga', 'A golden bridal lehenga with rich traditional embroidery.', 42999.00, 'EL-HOME-017', 8, '/products/m13.png', FALSE, TRUE),
  (@elora_category_id, 'Chinese Traditional Bridal Gown', 'chinese-traditional-bridal-gown', 'A traditional Chinese-inspired bridal gown in a rich celebratory style.', 28999.00, 'EL-HOME-018', 8, '/products/m14.png', FALSE, TRUE),
  (@elora_category_id, 'Ice Blue Princess Hanfu', 'ice-blue-princess-hanfu', 'An ice-blue princess-style hanfu with flowing sleeves and a graceful silhouette.', 36999.00, 'EL-HOME-019', 8, '/products/m15.png', FALSE, TRUE),
  (@elora_category_id, 'Crimson Red Bridal Wear', 'crimson-red-bridal-wear', 'A richly detailed crimson-red bridal ensemble for traditional celebrations.', 32999.00, 'EL-HOME-020', 8, '/products/m16.png', FALSE, TRUE)
ON DUPLICATE KEY UPDATE
  category_id = VALUES(category_id), name = VALUES(name),
  description = VALUES(description), price = VALUES(price),
  image_url = VALUES(image_url), is_featured = VALUES(is_featured),
  is_active = VALUES(is_active);


-- Restore the exact original Shop page product names, prices and image order.
UPDATE products SET name='Lavender Lace Evening Gown', slug='lavender-lace-evening-gown', price=38999.00, image_url='/products/b1.png' WHERE sku='EL-HOME-001';
UPDATE products SET name='Champagne Beaded Column Gown', slug='champagne-beaded-column-gown', price=44999.00, image_url='/products/b2.png' WHERE sku='EL-HOME-002';
UPDATE products SET name='Ruby Red Lace Evening Gown', slug='ruby-red-lace-evening-gown', price=42999.00, image_url='/products/b3.png' WHERE sku='EL-HOME-003';
UPDATE products SET name='Crimson Heritage Embroidered Gown', slug='crimson-heritage-embroidered-gown', price=49999.00, image_url='/products/b4.png' WHERE sku='EL-HOME-004';
UPDATE products SET name='Midnight Navy Satin Gown', slug='midnight-navy-satin-gown', price=34999.00, image_url='/products/c1.png' WHERE sku='EL-HOME-005';
UPDATE products SET name='Ivory Long-Sleeve Reception Gown', slug='ivory-long-sleeve-reception-gown', price=64999.00, image_url='/products/c2.png' WHERE sku='EL-HOME-006';
UPDATE products SET name='Pearl Embellished Mermaid Gown', slug='pearl-embellished-mermaid-gown', price=74999.00, image_url='/products/c3.png' WHERE sku='EL-HOME-007';
UPDATE products SET name='Ice Blue Embroidered Gown', slug='ice-blue-embroidered-gown', price=52999.00, image_url='/products/c4.png' WHERE sku='EL-HOME-008';
UPDATE products SET name='Pearl White Bridal Mermaid Gown', slug='pearl-white-bridal-mermaid-gown', price=89999.00, image_url='/products/c5.png' WHERE sku='EL-HOME-009';
UPDATE products SET name='Burgundy Tulle Evening Gown', slug='burgundy-tulle-evening-gown', price=54999.00, image_url='/products/c6.png' WHERE sku='EL-HOME-010';
UPDATE products SET name='Blush Rose Princess Gown', slug='blush-rose-princess-gown-original', price=59999.00, image_url='/products/c7.png' WHERE sku='EL-HOME-011';
UPDATE products SET name='Wine Red Long-Sleeve Ball Gown', slug='wine-red-long-sleeve-ball-gown', price=62999.00, image_url='/products/c8.png' WHERE sku='EL-HOME-012';


-- Keep the Shop catalogue (EL-HOME-001 to EL-HOME-012) separate from the homepage Signature Collection.
UPDATE products SET is_featured = FALSE
WHERE sku BETWEEN 'EL-HOME-001' AND 'EL-HOME-012';

INSERT INTO products
  (category_id, name, slug, description, price, sku, stock_quantity, image_url, is_featured, is_active)
VALUES
  (@elora_category_id, 'White Sequined Lehenga', 'white-sequined-lehenga', 'A white lehenga finished with delicate all-over sequin detailing.', 64999.00, 'EL-SIG-001', 8, '/products/a1.png', TRUE, TRUE),
  (@elora_category_id, 'Chinese Long-Sleeved Hanfu', 'chinese-long-sleeved-hanfu', 'A traditional Chinese-inspired hanfu with flowing long sleeves.', 42999.00, 'EL-SIG-002', 8, '/products/a2.png', TRUE, TRUE),
  (@elora_category_id, 'Layered Princess Gown', 'layered-princess-gown', 'A dreamy princess gown with graceful layered volume.', 34999.00, 'EL-SIG-003', 8, '/products/a3.png', TRUE, TRUE),
  (@elora_category_id, 'Pearl White Bridal Gown', 'pearl-white-bridal-gown-signature', 'A luminous pearl-white bridal gown with timeless detailing.', 109999.00, 'EL-SIG-004', 8, '/products/a4.png', TRUE, TRUE),
  (@elora_category_id, 'Ice Blue Party Gown', 'ice-blue-party-gown', 'A soft ice-blue ball gown with delicate embellishment and a graceful silhouette.', 29999.00, 'EL-SIG-005', 8, '/products/m1.png', TRUE, TRUE),
  (@elora_category_id, 'Ivory Lace Evening Gown', 'ivory-lace-evening-gown', 'An ivory lace evening gown with long sleeves and delicate detailing.', 27999.00, 'EL-SIG-006', 8, '/products/m2.png', TRUE, TRUE),
  (@elora_category_id, 'Ruby Red Embroidered Saree', 'ruby-red-embroidered-saree', 'A statement ruby-red saree with ornate gold embroidery.', 39999.00, 'EL-SIG-007', 8, '/products/m3.png', TRUE, TRUE),
  (@elora_category_id, 'Crimson Embroidered Lehenga', 'crimson-embroidered-lehenga', 'A richly embroidered crimson lehenga for grand celebrations.', 34999.00, 'EL-SIG-008', 8, '/products/m4.png', TRUE, TRUE),
  (@elora_category_id, 'Lavender Ombre Embellished Gown', 'lavender-ombre-embellished-gown', 'A flowing lavender ombre gown with delicate embellishment.', 44999.00, 'EL-SIG-009', 8, '/products/m5.png', TRUE, TRUE),
  (@elora_category_id, 'Blush Pink Hanbok', 'blush-pink-hanbok', 'A blush-pink Korean-inspired hanbok with soft traditional lines.', 26999.00, 'EL-SIG-010', 8, '/products/m6.png', TRUE, TRUE),
  (@elora_category_id, 'Sage Green Embroidered Ensemble', 'sage-green-embroidered-ensemble', 'A sage-green traditional ensemble with delicate embroidery.', 29999.00, 'EL-SIG-011', 8, '/products/m7.png', TRUE, TRUE),
  (@elora_category_id, 'Champagne Draped Saree', 'champagne-draped-saree', 'A champagne saree with elegant draping and a refined finish.', 39999.00, 'EL-SIG-012', 8, '/products/m8.png', TRUE, TRUE)
ON DUPLICATE KEY UPDATE
  category_id = VALUES(category_id), name = VALUES(name),
  description = VALUES(description), price = VALUES(price),
  image_url = VALUES(image_url), is_featured = VALUES(is_featured),
  is_active = VALUES(is_active);

-- Original shop2.html catalogue: the 12 gowns shown on Shop page 2.
INSERT INTO products
  (category_id, name, slug, description, price, sku, stock_quantity, image_url, is_featured, is_active)
VALUES
  (@elora_category_id, 'Champagne Gold Embellished Gown', 'champagne-gold-embellished-gown', 'Champagne gold embellished gown for special celebrations.', 46999.00, 'EL-SHOP2-001', 8, '/products/c9.png', FALSE, TRUE),
  (@elora_category_id, 'Lavender Ombre Tulle Ball Gown', 'lavender-ombre-tulle-ball-gown', 'Lavender ombre tulle ball gown with a flowing silhouette.', 58999.00, 'EL-SHOP2-002', 8, '/products/m5.png', FALSE, TRUE),
  (@elora_category_id, 'Lilac Lace Princess Gown', 'lilac-lace-princess-gown', 'Lilac lace princess gown with delicate detailing.', 49999.00, 'EL-SHOP2-003', 8, '/products/f1.png', FALSE, TRUE),
  (@elora_category_id, 'Burgundy Regal Embroidered Gown', 'burgundy-regal-embroidered-gown', 'Burgundy regal gown with ornate embroidery.', 69999.00, 'EL-SHOP2-004', 8, '/products/f2.png', FALSE, TRUE),
  (@elora_category_id, 'Mauve Floral Mermaid Gown', 'mauve-floral-mermaid-gown', 'Mauve floral mermaid gown with elegant embellishment.', 54999.00, 'EL-SHOP2-005', 8, '/products/f3.png', FALSE, TRUE),
  (@elora_category_id, 'Sage Green Pleated Evening Gown', 'sage-green-pleated-evening-gown', 'Sage green pleated evening gown with a graceful finish.', 39999.00, 'EL-SHOP2-006', 8, '/products/f4.png', FALSE, TRUE),
  (@elora_category_id, 'Royal Blue Embellished Ball Gown', 'royal-blue-embellished-ball-gown', 'Royal blue embellished ball gown for grand occasions.', 64999.00, 'EL-SHOP2-007', 8, '/products/fa1.png', FALSE, TRUE),
  (@elora_category_id, 'Blush Pink Tulle Princess Gown', 'blush-pink-tulle-princess-gown', 'Blush pink tulle princess gown with soft volume.', 52999.00, 'EL-SHOP2-008', 8, '/products/fa2.png', FALSE, TRUE),
  (@elora_category_id, 'Blush Off-Shoulder Celebration Gown', 'blush-off-shoulder-celebration-gown', 'Blush off-shoulder gown for elegant celebrations.', 57999.00, 'EL-SHOP2-009', 8, '/products/fa3.png', FALSE, TRUE),
  (@elora_category_id, 'Emerald Green Long-Sleeve Gown', 'emerald-green-long-sleeve-gown', 'Emerald green long-sleeve gown with intricate details.', 72999.00, 'EL-SHOP2-010', 8, '/products/fa4.png', FALSE, TRUE),
  (@elora_category_id, 'Black Lace Evening Ball Gown', 'black-lace-evening-ball-gown', 'Black lace evening ball gown with a refined silhouette.', 59999.00, 'EL-SHOP2-011', 8, '/products/m17.png', FALSE, TRUE),
  (@elora_category_id, 'Midnight Black Classic Ball Gown', 'midnight-black-classic-ball-gown', 'Midnight black classic ball gown for formal occasions.', 48999.00, 'EL-SHOP2-012', 8, '/products/m18.png', FALSE, TRUE)
ON DUPLICATE KEY UPDATE
  category_id = VALUES(category_id), name = VALUES(name),
  description = VALUES(description), price = VALUES(price),
  image_url = VALUES(image_url), is_featured = VALUES(is_featured),
  is_active = VALUES(is_active);


-- Keep existing local databases in sync with the corrected homepage image names.
UPDATE products SET name='White Sequined Lehenga', slug='white-sequined-lehenga', description='A white lehenga finished with delicate all-over sequin detailing.' WHERE sku='EL-SIG-001';
UPDATE products SET name='Chinese Long-Sleeved Hanfu', slug='chinese-long-sleeved-hanfu', description='A traditional Chinese-inspired hanfu with flowing long sleeves.' WHERE sku='EL-SIG-002';
UPDATE products SET name='Layered Princess Gown', slug='layered-princess-gown', description='A dreamy princess gown with graceful layered volume.' WHERE sku='EL-SIG-003';
UPDATE products SET name='Blush Pink Hanbok', slug='blush-pink-hanbok', description='A blush-pink Korean-inspired hanbok with soft traditional lines.' WHERE sku='EL-SIG-010';
UPDATE products SET name='Champagne Draped Saree', slug='champagne-draped-saree', description='A champagne saree with elegant draping and a refined finish.' WHERE sku='EL-SIG-012';
UPDATE products SET name='Blush Pink Lace Hanbok', slug='blush-pink-lace-hanbok', description='A blush-pink hanbok featuring delicate lace detailing.' WHERE sku='EL-HOME-013';
UPDATE products SET name='Midnight Bodycon Bow Dress', slug='midnight-bodycon-bow-dress', description='A midnight-blue bodycon dress finished with a statement bow.' WHERE sku='EL-HOME-015';
UPDATE products SET name='Crimson Red Bridal Wear', slug='crimson-red-bridal-wear', description='A richly detailed crimson-red bridal ensemble for traditional celebrations.' WHERE sku='EL-HOME-020';
UPDATE products SET name='Ice Blue Princess Hanfu', slug='ice-blue-princess-hanfu', description='An ice-blue princess-style hanfu with flowing sleeves and a graceful silhouette.' WHERE sku='EL-HOME-019';
UPDATE products SET name='Chinese Traditional Bridal Gown', slug='chinese-traditional-bridal-gown', description='A traditional Chinese-inspired bridal gown in a rich celebratory style.' WHERE sku='EL-HOME-018';
