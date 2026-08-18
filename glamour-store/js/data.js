// ── GLAMOUR STORE – Product Data ──────────────────────────────────────────────

const CATEGORIES = ['All', 'Makeup', 'Skincare', 'Fragrance', 'Haircare', 'Body', 'Nails'];

const BRANDS = [
  'Charlotte Tilbury', 'NARS', 'Too Faced', 'Urban Decay',
  'La Mer', 'Tatcha', 'Drunk Elephant', 'CeraVe',
  'Jo Malone', 'Chanel', 'Dior', 'YSL',
  'Olaplex', 'Kérastase', 'Moroccanoil',
  'Sol de Janeiro', 'Nécessaire', 'OPI', 'Essie'
];

// Picsum photos mapped by product id for consistent placeholder images
const img = (seed, w = 400, h = 400) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

const PRODUCTS = [
  // ── MAKEUP ──────────────────────────────────────────────────────────────────
  {
    id: 1, name: 'Flawless Filter Foundation', brand: 'Charlotte Tilbury',
    category: 'Makeup', subcategory: 'Foundation',
    price: 49, originalPrice: 49,
    rating: 4.8, reviews: 3241,
    image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&h=600&fit=crop',
    ],
    description: 'A buildable, breathable liquid foundation with a natural skin-like finish. Infused with hyaluronic acid and SPF 15 for all-day hydration.',
    shades: ['Ivory', 'Porcelain', 'Sand', 'Honey', 'Caramel', 'Espresso'],
    bestseller: true, new: false,
    tags: ['foundation', 'coverage', 'spf']
  },
  {
    id: 2, name: 'Audacious Lipstick', brand: 'NARS',
    category: 'Makeup', subcategory: 'Lips',
    price: 32, originalPrice: 32,
    rating: 4.7, reviews: 2108,
    image: 'https://images.unsplash.com/photo-1586495777744-4e6232bf4400?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1586495777744-4e6232bf4400?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&h=600&fit=crop',
    ],
    description: 'A full-coverage, long-lasting lipstick in 40 iconic shades. Creamy formula stays comfortable all day without drying.',
    shades: ['Dragon Girl', 'Heat Wave', 'Appassionata', 'Cruella', 'Satin Chic'],
    bestseller: true, new: false,
    tags: ['lipstick', 'matte', 'bold']
  },
  {
    id: 3, name: 'Better Than Sex Mascara', brand: 'Too Faced',
    category: 'Makeup', subcategory: 'Eyes',
    price: 27, originalPrice: 27,
    rating: 4.9, reviews: 5893,
    image: 'https://images.unsplash.com/photo-1631214524020-3c69a39c3dde?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1631214524020-3c69a39c3dde?w=600&h=600&fit=crop',
    ],
    description: 'The #1 mascara in the US. Dramatic volume and lengthening formula with a hourglass-shaped brush.',
    shades: ['Black', 'Dark Brown'],
    bestseller: true, new: false,
    tags: ['mascara', 'volume', 'lashes']
  },
  {
    id: 4, name: 'Naked3 Eyeshadow Palette', brand: 'Urban Decay',
    category: 'Makeup', subcategory: 'Eyes',
    price: 54, originalPrice: 54,
    rating: 4.6, reviews: 4120,
    image: 'https://images.unsplash.com/photo-1583241800698-e8ab01830a15?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1583241800698-e8ab01830a15?w=600&h=600&fit=crop',
    ],
    description: '12 shades ranging from soft pink to deep burgundy. Mix of mattes, shimmer and glitter with long-wearing formula.',
    shades: null,
    bestseller: false, new: false,
    tags: ['eyeshadow', 'palette', 'nude']
  },
  {
    id: 5, name: 'Healthy Glow Bronzer', brand: 'Charlotte Tilbury',
    category: 'Makeup', subcategory: 'Face',
    price: 45, originalPrice: 55,
    rating: 4.7, reviews: 1876,
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=600&fit=crop',
    ],
    description: 'A silky bronzing powder that gives a natural sun-kissed glow. Buildable formula suits all skin tones.',
    shades: ['Fair', 'Medium', 'Dark'],
    bestseller: false, new: true,
    tags: ['bronzer', 'glow', 'contour']
  },
  {
    id: 6, name: 'Fenty Gloss Bomb', brand: 'NARS',
    category: 'Makeup', subcategory: 'Lips',
    price: 22, originalPrice: 22,
    rating: 4.8, reviews: 6700,
    image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&h=600&fit=crop',
    ],
    description: 'Universal lip luminizer with a non-sticky formula. Adds brilliant shine and a hint of colour to any look.',
    shades: ['Fenty Glow', 'Hot Chocolit', 'Fu$$y', 'Sweet Mouth'],
    bestseller: true, new: false,
    tags: ['gloss', 'shine', 'hydrating']
  },
  {
    id: 7, name: 'Brow Wiz Pencil', brand: 'Too Faced',
    category: 'Makeup', subcategory: 'Eyes',
    price: 23, originalPrice: 23,
    rating: 4.5, reviews: 2340,
    image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=600&fit=crop',
    ],
    description: 'Ultra-slim brow pencil for natural, hair-like strokes. Water-resistant and smudge-proof all day.',
    shades: ['Blonde', 'Brunette', 'Auburn', 'Ebony', 'Granite'],
    bestseller: false, new: false,
    tags: ['brow', 'pencil', 'define']
  },
  {
    id: 8, name: 'Blush du Jour', brand: 'Urban Decay',
    category: 'Makeup', subcategory: 'Face',
    price: 30, originalPrice: 38,
    rating: 4.6, reviews: 980,
    image: 'https://images.unsplash.com/photo-1599305090598-fe179d501227?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1599305090598-fe179d501227?w=600&h=600&fit=crop',
    ],
    description: 'Finely-milled powder blush with a satin finish. Blends seamlessly for a fresh, flushed look.',
    shades: ['Peach Dream', 'Rose Rush', 'Berry Bliss'],
    bestseller: false, new: true,
    tags: ['blush', 'powder', 'flush']
  },

  // ── SKINCARE ─────────────────────────────────────────────────────────────────
  {
    id: 9, name: 'Crème de la Mer Moisturizer', brand: 'La Mer',
    category: 'Skincare', subcategory: 'Moisturizer',
    price: 195, originalPrice: 195,
    rating: 4.9, reviews: 8921,
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&h=600&fit=crop',
    ],
    description: 'The legendary moisturizer powered by Miracle Broth™. Deeply hydrates, heals and renews skin for a luminous, youthful appearance.',
    shades: null,
    bestseller: true, new: false,
    tags: ['moisturizer', 'luxury', 'anti-aging']
  },
  {
    id: 10, name: 'The Dewy Skin Cream', brand: 'Tatcha',
    category: 'Skincare', subcategory: 'Moisturizer',
    price: 68, originalPrice: 68,
    rating: 4.7, reviews: 3456,
    image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=600&h=600&fit=crop',
    ],
    description: 'Rich cream infused with Japanese purple rice, hyaluronic acid and botanical extracts. Gives 72h plump, dewy skin.',
    shades: null,
    bestseller: true, new: false,
    tags: ['moisturizer', 'dewy', 'hydrating']
  },
  {
    id: 11, name: 'Protini Polypeptide Cream', brand: 'Drunk Elephant',
    category: 'Skincare', subcategory: 'Moisturizer',
    price: 68, originalPrice: 68,
    rating: 4.8, reviews: 4210,
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=600&fit=crop',
    ],
    description: 'Protein-rich moisturizer that firms and visibly improves skin tone. Packed with signal peptides, growth factors and pygmy waterlily.',
    shades: null,
    bestseller: false, new: false,
    tags: ['moisturizer', 'firming', 'peptides']
  },
  {
    id: 12, name: 'Vitamin C Serum', brand: 'Drunk Elephant',
    category: 'Skincare', subcategory: 'Serum',
    price: 90, originalPrice: 90,
    rating: 4.6, reviews: 2980,
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600&h=600&fit=crop',
    ],
    description: 'A potent 15% L-ascorbic acid serum that brightens, firms and evens skin tone. No silicones, fragrances or drying alcohols.',
    shades: null,
    bestseller: false, new: false,
    tags: ['serum', 'vitamin c', 'brightening']
  },
  {
    id: 13, name: 'Moisturizing Facial Lotion', brand: 'CeraVe',
    category: 'Skincare', subcategory: 'Moisturizer',
    price: 19, originalPrice: 19,
    rating: 4.8, reviews: 12500,
    image: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab12?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab12?w=600&h=600&fit=crop',
    ],
    description: 'Lightweight, non-comedogenic lotion with 3 essential ceramides and hyaluronic acid. Restores the skin barrier 24/7.',
    shades: null,
    bestseller: true, new: false,
    tags: ['moisturizer', 'ceramides', 'sensitive']
  },
  {
    id: 14, name: 'Eye Concentrate', brand: 'La Mer',
    category: 'Skincare', subcategory: 'Eye Care',
    price: 225, originalPrice: 225,
    rating: 4.7, reviews: 1870,
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&h=600&fit=crop',
    ],
    description: 'Powerful eye treatment powered by Miracle Broth™ that targets puffiness, dark circles and fine lines.',
    shades: null,
    bestseller: false, new: false,
    tags: ['eye cream', 'anti-aging', 'puffiness']
  },
  {
    id: 15, name: 'The Water Cream', brand: 'Tatcha',
    category: 'Skincare', subcategory: 'Moisturizer',
    price: 69, originalPrice: 69,
    rating: 4.7, reviews: 5100,
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&h=600&fit=crop',
    ],
    description: 'Oil-free, anti-aging water cream that releases a burst of skin-improving Japanese nutrients for poreless-looking skin.',
    shades: null,
    bestseller: false, new: true,
    tags: ['moisturizer', 'oil-free', 'pore-minimizing']
  },

  // ── FRAGRANCE ─────────────────────────────────────────────────────────────────
  {
    id: 16, name: 'Wood Sage & Sea Salt', brand: 'Jo Malone',
    category: 'Fragrance', subcategory: 'Cologne',
    price: 160, originalPrice: 160,
    rating: 4.9, reviews: 4320,
    image: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&h=600&fit=crop',
    ],
    description: 'Windswept and wild. Ambrette seeds with earthy sage and mineral sea salt. A uniquely raw and beautiful scent.',
    shades: ['30ml', '100ml'],
    bestseller: true, new: false,
    tags: ['perfume', 'unisex', 'woody']
  },
  {
    id: 17, name: 'Chance Eau Tendre', brand: 'Chanel',
    category: 'Fragrance', subcategory: 'Eau de Parfum',
    price: 145, originalPrice: 145,
    rating: 4.8, reviews: 6780,
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&h=600&fit=crop',
    ],
    description: 'A fresh and tender fragrance with grapefruit and jasmine. Light, airy and irresistibly feminine.',
    shades: ['35ml', '50ml', '100ml'],
    bestseller: true, new: false,
    tags: ['perfume', 'floral', 'feminine']
  },
  {
    id: 18, name: 'Miss Dior Blooming Bouquet', brand: 'Dior',
    category: 'Fragrance', subcategory: 'Eau de Toilette',
    price: 138, originalPrice: 138,
    rating: 4.7, reviews: 5230,
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&h=600&fit=crop',
    ],
    description: 'A sparkling floral with notes of peony, white rose and pink grapefruit. A truly feminine and playful scent.',
    shades: ['50ml', '100ml'],
    bestseller: false, new: false,
    tags: ['perfume', 'floral', 'fresh']
  },
  {
    id: 19, name: 'Black Opium EDP', brand: 'YSL',
    category: 'Fragrance', subcategory: 'Eau de Parfum',
    price: 132, originalPrice: 132,
    rating: 4.8, reviews: 7100,
    image: 'https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=600&h=600&fit=crop',
    ],
    description: 'An addictive blend of coffee, white flowers and vanilla. Bold, feminine and incredibly captivating.',
    shades: ['30ml', '50ml', '90ml'],
    bestseller: true, new: false,
    tags: ['perfume', 'oriental', 'vanilla']
  },

  // ── HAIRCARE ──────────────────────────────────────────────────────────────────
  {
    id: 20, name: 'Bond Maintenance Shampoo', brand: 'Olaplex',
    category: 'Haircare', subcategory: 'Shampoo',
    price: 30, originalPrice: 30,
    rating: 4.7, reviews: 8901,
    image: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=600&h=600&fit=crop',
    ],
    description: 'Strengthens and repairs damaged hair with every wash. Uses patented single-ingredient bond technology to rebuild broken hair bonds.',
    shades: null,
    bestseller: true, new: false,
    tags: ['shampoo', 'repair', 'bond']
  },
  {
    id: 21, name: 'Nutritive Masquintense', brand: 'Kérastase',
    category: 'Haircare', subcategory: 'Mask',
    price: 58, originalPrice: 58,
    rating: 4.8, reviews: 3210,
    image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=600&h=600&fit=crop',
    ],
    description: 'Intense nourishing hair mask for thick, dry hair. Fortifies hair fibers with irisome complex for maximum nutrition.',
    shades: null,
    bestseller: false, new: false,
    tags: ['mask', 'nourishing', 'dry hair']
  },
  {
    id: 22, name: 'Argan Oil Treatment', brand: 'Moroccanoil',
    category: 'Haircare', subcategory: 'Treatment',
    price: 46, originalPrice: 46,
    rating: 4.9, reviews: 15000,
    image: 'https://images.unsplash.com/photo-1626808642875-0aa545482dfb?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1626808642875-0aa545482dfb?w=600&h=600&fit=crop',
    ],
    description: 'The iconic argan oil hair treatment that conditions, speeds up dry time, and boosts shine. Works on all hair types.',
    shades: ['Light', 'Original'],
    bestseller: true, new: false,
    tags: ['oil', 'shine', 'argan']
  },

  // ── BODY ─────────────────────────────────────────────────────────────────────
  {
    id: 23, name: 'Bom Dia Bright Body Lotion', brand: 'Sol de Janeiro',
    category: 'Body', subcategory: 'Lotion',
    price: 38, originalPrice: 38,
    rating: 4.8, reviews: 6540,
    image: 'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=600&h=600&fit=crop',
    ],
    description: 'Brightening body lotion with AHA blend and vitamin C. Visibly brightens and evens skin tone with a beautiful scent.',
    shades: null,
    bestseller: true, new: false,
    tags: ['body lotion', 'brightening', 'aha']
  },
  {
    id: 24, name: 'Body Wash Eucalyptus', brand: 'Nécessaire',
    category: 'Body', subcategory: 'Body Wash',
    price: 25, originalPrice: 25,
    rating: 4.7, reviews: 4230,
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&h=600&fit=crop',
    ],
    description: 'Clean, pH-balanced body wash with 5 vitamins, niacinamide and marula oil. Gently cleanses and nourishes.',
    shades: ['Eucalyptus', 'Fragrance Free', 'Sandalwood'],
    bestseller: false, new: true,
    tags: ['body wash', 'clean', 'vitamins']
  },
  {
    id: 25, name: 'Brazilian Bum Bum Cream', brand: 'Sol de Janeiro',
    category: 'Body', subcategory: 'Cream',
    price: 48, originalPrice: 48,
    rating: 4.9, reviews: 22000,
    image: 'https://images.unsplash.com/photo-1599305090598-fe179d501227?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1599305090598-fe179d501227?w=600&h=600&fit=crop',
    ],
    description: 'The cult-favourite body cream with a delicious pistachio and salted caramel scent. Deeply moisturizes and firms skin.',
    shades: null,
    bestseller: true, new: false,
    tags: ['body cream', 'firming', 'hydrating']
  },

  // ── NAILS ─────────────────────────────────────────────────────────────────────
  {
    id: 26, name: 'Infinite Shine Nail Polish', brand: 'OPI',
    category: 'Nails', subcategory: 'Nail Polish',
    price: 13, originalPrice: 13,
    rating: 4.6, reviews: 3400,
    image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&h=600&fit=crop',
    ],
    description: '3-step system for up to 11 days of shine and wear without UV light. Over 50 shades.',
    shades: ['Bubble Bath', 'Malaga Wine', 'I\'m Not Really a Waitress', 'Lincoln Park After Dark', 'Cajun Shrimp'],
    bestseller: true, new: false,
    tags: ['nail polish', 'long wear', 'shine']
  },
  {
    id: 27, name: 'Gel Couture Nail Lacquer', brand: 'Essie',
    category: 'Nails', subcategory: 'Nail Polish',
    price: 12, originalPrice: 12,
    rating: 4.5, reviews: 2100,
    image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=400&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&h=600&fit=crop',
    ],
    description: 'Two-step system for up to 2 weeks of gel-like color and shine. No LED lamp needed.',
    shades: ['Blush', 'Ballet Slippers', 'Bordeaux', 'Licorice', 'Peach Side Babe'],
    bestseller: false, new: false,
    tags: ['nail polish', 'gel', 'long wear']
  },
];

// ── HERO BANNERS ──────────────────────────────────────────────────────────────
const HERO_BANNERS = [
  {
    title: 'New Season, New Glow',
    subtitle: 'Discover the latest arrivals in skincare, makeup & fragrance',
    cta: 'Shop New Arrivals',
    category: 'All',
    bg: 'linear-gradient(135deg, #f8e1e8 0%, #fce4ec 50%, #f3e5f5 100%)',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&h=500&fit=crop'
  },
  {
    title: 'Luxury Skincare Edit',
    subtitle: 'La Mer, Tatcha, Drunk Elephant — your skin deserves the best',
    cta: 'Shop Skincare',
    category: 'Skincare',
    bg: 'linear-gradient(135deg, #e8f5e9 0%, #f1f8e9 50%, #e0f2f1 100%)',
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&h=500&fit=crop'
  },
  {
    title: 'Scents That Tell Your Story',
    subtitle: 'Explore our curated fragrance collection from the world\'s finest houses',
    cta: 'Shop Fragrance',
    category: 'Fragrance',
    bg: 'linear-gradient(135deg, #fce4ec 0%, #f8bbd0 30%, #e1bee7 100%)',
    image: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=800&h=500&fit=crop'
  }
];
