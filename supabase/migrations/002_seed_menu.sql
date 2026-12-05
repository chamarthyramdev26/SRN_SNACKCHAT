-- ============================================================
-- SNACKCHAT ~SRN — Canonical Menu Seed
-- Existing database column names
-- ============================================================

INSERT INTO public.menu_items
(
  id, name, category, subcategory, price,
  dietary, description, image_url, badge,
  featured, available, sort_order
)
VALUES

-- Popcorn & Sides
(
'classic-chicken-popcorn',
'Classic Chicken Popcorn',
'popcorn-sides', NULL, 159, 'non-veg',
'Golden-crisp bite-sized chicken morsels tossed in our signature herb-pepper dust.',
'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=85',
'Bestseller', true, true, 1
),
(
'peri-peri-chicken-popcorn',
'Peri Peri Chicken Popcorn',
'popcorn-sides', NULL, 169, 'non-veg',
'Crunchy chicken popcorn glazed in smoky African bird’s eye peri-peri spice.',
'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=900&q=85',
'Fiery Hit', true, true, 2
),
(
'egg-mayo-dip',
'Egg Mayo Dip',
'popcorn-sides', NULL, 25, 'non-veg',
'Velvety house-whipped egg mayonnaise finished with cracked black pepper and herbs.',
'https://images.unsplash.com/photo-1585238342024-78d387f4a707?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 3
),

-- Burgers
(
'veg-burger',
'Veg Burger',
'burgers', NULL, 129, 'veg',
'Crisp garden-herb patty, melted cheddar, crunchy slaw, and house sauce in a toasted bun.',
'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 4
),
(
'crispy-chicken-burger',
'Crispy Chicken Burger',
'burgers', NULL, 169, 'non-veg',
'Buttermilk-fried chicken fillet, smoky mayo, pickled crunch, and warm brioche.',
'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
'Chef’s Pick', true, true, 5
),

-- Wraps
(
'crispy-chicken-wrap',
'Crispy Chicken Wrap',
'wraps', NULL, 159, 'non-veg',
'Golden chicken strips, crisp greens, and zesty garlic dressing rolled in a warm tortilla.',
'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=85',
NULL, true, true, 6
),

-- Pizza Studio
(
'veg-pizza',
'Veg Pizza',
'pizza-studio', NULL, 159, 'veg',
'Artisanal crust layered with San Marzano-style sauce, crisp peppers, onions, and mozzarella.',
'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 7
),
(
'golden-corn-pizza',
'Golden Corn Pizza',
'pizza-studio', NULL, 169, 'veg',
'Sweet golden corn kernels roasted over bubbling mozzarella and oregano.',
'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 8
),
(
'paneer-tikka-pizza',
'Paneer Tikka Pizza',
'pizza-studio', NULL, 189, 'veg',
'Char-grilled tandoori paneer cubes, red onions, and rich makhani-spiced mozzarella.',
'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85',
'Campus Favorite', true, true, 9
),
(
'chicken-pizza',
'Chicken Pizza',
'pizza-studio', NULL, 179, 'non-veg',
'Herb-roasted chicken over tangy tomato base and a generous blanket of melted cheese.',
'https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 10
),
(
'tandoori-chicken-pizza',
'Tandoori Chicken Pizza',
'pizza-studio', NULL, 199, 'non-veg',
'Smoky tandoori-marinated chicken, charred peppers, and spiced cheese pull.',
'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=900&q=85',
'Signature', true, true, 11
),
(
'mexican-chicken-pizza',
'Mexican Chicken Pizza',
'pizza-studio', NULL, 199, 'non-veg',
'Jalapeño-spiced chicken, sweet corn, bell peppers, and zesty salsa-kissed mozzarella.',
'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 12
),

-- Momo Mania
(
'steam-veg-momo',
'Steamed Veg Momos (6 pcs)',
'momo-mania', 'Steam', 119, 'veg',
'6 delicate steamed dumplings stuffed with spiced garden veggies. Served with momo chutney & ketchup.',
'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 13
),
(
'steam-paneer-momo',
'Steamed Paneer Momos (6 pcs)',
'momo-mania', 'Steam', 139, 'veg',
'6 soft steamed dumplings filled with crumbled herb paneer. Served with momo chutney & ketchup.',
'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 14
),
(
'steam-chicken-momo',
'Steamed Chicken Momos (6 pcs)',
'momo-mania', 'Steam', 139, 'non-veg',
'6 juicy steamed chicken dumplings infused with ginger and scallions. Served with momo chutney & ketchup.',
'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=900&q=85',
NULL, true, true, 15
),
(
'fried-veg-momo',
'Fried Veg Momos (6 pcs)',
'momo-mania', 'Fried', 109, 'veg',
'6 golden-fried vegetable dumplings with a shattering crunch. Served with momo chutney & ketchup.',
'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 16
),
(
'fried-paneer-momo',
'Fried Paneer Momos (6 pcs)',
'momo-mania', 'Fried', 139, 'veg',
'6 crisp golden dumplings packed with spiced paneer. Served with momo chutney & ketchup.',
'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 17
),
(
'fried-chicken-momo',
'Fried Chicken Momos (6 pcs)',
'momo-mania', 'Fried', 129, 'non-veg',
'6 crunchy golden chicken dumplings. Served with fiery red momo chutney & ketchup.',
'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 18
),

-- Extras & Add-ons
(
'cheese-burst',
'Cheese Burst',
'extras', NULL, 99, 'veg',
'Molten liquid cheese infusion upgrade for any Pizza Studio creation.',
'https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 19
),
(
'extra-chicken',
'Extra Chicken',
'extras', NULL, 40, 'non-veg',
'Double up with an extra portion of seasoned roasted chicken.',
'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 20
),
(
'extra-paneer',
'Extra Paneer',
'extras', NULL, 40, 'veg',
'Add an extra helping of spiced, char-kissed paneer cubes.',
'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 21
),
(
'extra-cheese',
'Extra Cheese',
'extras', NULL, 40, 'veg',
'An indulgent extra layer of stretchy, golden mozzarella.',
'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 22
),

-- Chill Zone
(
'virgin-mojito',
'Virgin Mojito',
'chill-zone', NULL, 129, 'veg',
'Crushed garden mint, fresh lime zest, cane sparkle, and crystal ice.',
'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85',
'Refreshing', true, true, 23
),
(
'cold-coffee',
'Cold Coffee',
'chill-zone', NULL, 139, 'veg',
'Slow-chilled espresso blended with creamy milk and velvety froth.',
'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85',
'House Blend', true, true, 24
),
(
'chocolate-shake',
'Chocolate',
'chill-zone', NULL, 149, 'veg',
'Rich dark cocoa blended cold for a decadent, silky chocolate pour.',
'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=85',
NULL, false, true, 25
)

ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  subcategory = EXCLUDED.subcategory,
  price = EXCLUDED.price,
  dietary = EXCLUDED.dietary,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  badge = EXCLUDED.badge,
  featured = EXCLUDED.featured,
  sort_order = EXCLUDED.sort_order;