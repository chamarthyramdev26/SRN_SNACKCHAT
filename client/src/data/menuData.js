export const MENU_CATEGORIES = [
  { id: 'all', label: 'All Offerings', subtitle: 'Every signature bite & sip' },
  { id: 'popcorn-sides', label: 'Popcorn & Sides', subtitle: 'Crisp, seasoned & shareable' },
  { id: 'burgers', label: 'Burgers', subtitle: 'Brioche-stacked & bold' },
  { id: 'wraps', label: 'Wraps', subtitle: 'Warm-pressed & saucy' },
  { id: 'pizza-studio', label: 'Pizza Studio', subtitle: 'Hand-stretched & molten' },
  {
    id: 'momo-mania',
    label: 'Momo Mania',
    subtitle: '6 pieces per serving with momo chutney & ketchup',
  },
  { id: 'extras', label: 'Extras & Add-ons', subtitle: 'Elevate every plate' },
  { id: 'chill-zone', label: 'Chill Zone', subtitle: 'Crafted cold pours' },
];

export const INITIAL_MENU_ITEMS = [
  // Popcorn & Sides
  {
    id: 'classic-chicken-popcorn',
    name: 'Classic Chicken Popcorn',
    category: 'popcorn-sides',
    price: 159,
    dietary: 'non-veg',
    featured: true,
    badge: 'Bestseller',
    description:
      'Golden-crisp bite-sized chicken morsels tossed in our signature herb-pepper dust.',
    image:
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'peri-peri-chicken-popcorn',
    name: 'Peri Peri Chicken Popcorn',
    category: 'popcorn-sides',
    price: 169,
    dietary: 'non-veg',
    featured: true,
    badge: 'Fiery Hit',
    description:
      'Crunchy chicken popcorn glazed in smoky African bird’s eye peri-peri spice.',
    image:
      'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'egg-mayo-dip',
    name: 'Egg Mayo Dip',
    category: 'popcorn-sides',
    price: 25,
    dietary: 'non-veg',
    featured: false,
    description:
      'Velvety house-whipped egg mayonnaise finished with cracked black pepper and herbs.',
    image:
      'https://images.unsplash.com/photo-1585238342024-78d387f4a707?auto=format&fit=crop&w=900&q=85',
  },

  // Burgers
  {
    id: 'veg-burger',
    name: 'Veg Burger',
    category: 'burgers',
    price: 129,
    dietary: 'veg',
    featured: false,
    description:
      'Crisp garden-herb patty, melted cheddar, crunchy slaw, and house sauce in a toasted bun.',
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'crispy-chicken-burger',
    name: 'Crispy Chicken Burger',
    category: 'burgers',
    price: 169,
    dietary: 'non-veg',
    featured: true,
    badge: 'Chef’s Pick',
    description:
      'Buttermilk-fried chicken fillet, smoky mayo, pickled crunch, and warm brioche.',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
  },

  // Wraps
  {
    id: 'crispy-chicken-wrap',
    name: 'Crispy Chicken Wrap',
    category: 'wraps',
    price: 159,
    dietary: 'non-veg',
    featured: true,
    description:
      'Golden chicken strips, crisp greens, and zesty garlic dressing rolled in a warm tortilla.',
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=85',
  },

  // Pizza Studio
  {
    id: 'veg-pizza',
    name: 'Veg Pizza',
    category: 'pizza-studio',
    price: 159,
    dietary: 'veg',
    featured: false,
    description:
      'Artisanal crust layered with San Marzano-style sauce, crisp peppers, onions, and mozzarella.',
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'golden-corn-pizza',
    name: 'Golden Corn Pizza',
    category: 'pizza-studio',
    price: 169,
    dietary: 'veg',
    featured: false,
    description:
      'Sweet golden corn kernels roasted over bubbling mozzarella and oregano.',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'paneer-tikka-pizza',
    name: 'Paneer Tikka Pizza',
    category: 'pizza-studio',
    price: 189,
    dietary: 'veg',
    featured: true,
    badge: 'Campus Favorite',
    description:
      'Char-grilled tandoori paneer cubes, red onions, and rich makhani-spiced mozzarella.',
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'chicken-pizza',
    name: 'Chicken Pizza',
    category: 'pizza-studio',
    price: 179,
    dietary: 'non-veg',
    featured: false,
    description:
      'Herb-roasted chicken over tangy tomato base and a generous blanket of melted cheese.',
    image:
      'https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'tandoori-chicken-pizza',
    name: 'Tandoori Chicken Pizza',
    category: 'pizza-studio',
    price: 199,
    dietary: 'non-veg',
    featured: true,
    badge: 'Signature',
    description:
      'Smoky tandoori-marinated chicken, charred peppers, and spiced cheese pull.',
    image:
      'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'mexican-chicken-pizza',
    name: 'Mexican Chicken Pizza',
    category: 'pizza-studio',
    price: 199,
    dietary: 'non-veg',
    featured: false,
    description:
      'Jalapeño-spiced chicken, sweet corn, bell peppers, and zesty salsa-kissed mozzarella.',
    image:
      'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=85',
  },

  // Momo Mania — Steam (6 pieces with momo chutney and ketchup)
  {
    id: 'steam-veg-momo',
    name: 'Steamed Veg Momos (6 pcs)',
    category: 'momo-mania',
    subcategory: 'Steam',
    price: 119,
    dietary: 'veg',
    featured: false,
    description:
      '6 delicate steamed dumplings stuffed with spiced garden veggies. Served with momo chutney & ketchup.',
    image:
      'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'steam-paneer-momo',
    name: 'Steamed Paneer Momos (6 pcs)',
    category: 'momo-mania',
    subcategory: 'Steam',
    price: 139,
    dietary: 'veg',
    featured: false,
    description:
      '6 soft steamed dumplings filled with crumbled herb paneer. Served with momo chutney & ketchup.',
    image:
      'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'steam-chicken-momo',
    name: 'Steamed Chicken Momos (6 pcs)',
    category: 'momo-mania',
    subcategory: 'Steam',
    price: 139,
    dietary: 'non-veg',
    featured: true,
    description:
      '6 juicy steamed chicken dumplings infused with ginger and scallions. Served with momo chutney & ketchup.',
    image:
      'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=900&q=85',
  },

  // Momo Mania — Fried (6 pieces with momo chutney and ketchup)
  {
    id: 'fried-veg-momo',
    name: 'Fried Veg Momos (6 pcs)',
    category: 'momo-mania',
    subcategory: 'Fried',
    price: 109,
    dietary: 'veg',
    featured: false,
    description:
      '6 golden-fried vegetable dumplings with a shattering crunch. Served with momo chutney & ketchup.',
    image:
      'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'fried-paneer-momo',
    name: 'Fried Paneer Momos (6 pcs)',
    category: 'momo-mania',
    subcategory: 'Fried',
    price: 139,
    dietary: 'veg',
    featured: false,
    description:
      '6 crisp golden dumplings packed with spiced paneer. Served with momo chutney & ketchup.',
    image:
      'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'fried-chicken-momo',
    name: 'Fried Chicken Momos (6 pcs)',
    category: 'momo-mania',
    subcategory: 'Fried',
    price: 129,
    dietary: 'non-veg',
    featured: false,
    description:
      '6 crunchy golden chicken dumplings. Served with fiery red momo chutney & ketchup.',
    image:
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=85',
  },

  // Extras & Add-ons
  {
    id: 'cheese-burst',
    name: 'Cheese Burst',
    category: 'extras',
    price: 99,
    dietary: 'veg',
    featured: false,
    description:
      'Molten liquid cheese infusion upgrade for any Pizza Studio creation.',
    image:
      'https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'extra-chicken',
    name: 'Extra Chicken',
    category: 'extras',
    price: 40,
    dietary: 'non-veg',
    featured: false,
    description: 'Double up with an extra portion of seasoned roasted chicken.',
    image:
      'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'extra-paneer',
    name: 'Extra Paneer',
    category: 'extras',
    price: 40,
    dietary: 'veg',
    featured: false,
    description: 'Add an extra helping of spiced, char-kissed paneer cubes.',
    image:
      'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'extra-cheese',
    name: 'Extra Cheese',
    category: 'extras',
    price: 40,
    dietary: 'veg',
    featured: false,
    description: 'An indulgent extra layer of stretchy, golden mozzarella.',
    image:
      'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=900&q=85',
  },

  // Chill Zone
  {
    id: 'virgin-mojito',
    name: 'Virgin Mojito',
    category: 'chill-zone',
    price: 129,
    dietary: 'veg',
    featured: true,
    badge: 'Refreshing',
    description:
      'Crushed garden mint, fresh lime zest, cane sparkle, and crystal ice.',
    image:
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'cold-coffee',
    name: 'Cold Coffee',
    category: 'chill-zone',
    price: 139,
    dietary: 'veg',
    featured: true,
    badge: 'House Blend',
    description:
      'Slow-chilled espresso blended with creamy milk and velvety froth.',
    image:
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'chocolate-shake',
    name: 'Chocolate',
    category: 'chill-zone',
    price: 149,
    dietary: 'veg',
    featured: false,
    description:
      'Rich dark cocoa blended cold for a decadent, silky chocolate pour.',
    image:
      'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=85',
  },
];
