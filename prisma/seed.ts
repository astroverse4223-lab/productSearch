import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Admin user
  const adminPassword = await bcrypt.hash("Admin@123!", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@bestpickpro.com" },
    update: {},
    create: {
      email: "admin@bestpickpro.com",
      name: "Admin User",
      password: adminPassword,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });
  console.log("✅ Admin:", admin.email);

  // ── Categories ──────────────────────────────────────────────────────────────
  const catData = [
    { name: "Electronics",      slug: "electronics",      icon: "Zap",       color: "#3b82f6", description: "Smartphones, tablets, laptops, and the latest tech gadgets", featured: true,  sortOrder: 1 },
    { name: "Home Appliances",  slug: "home-appliances",  icon: "Home",      color: "#8b5cf6", description: "Essential home appliances from vacuums to air purifiers",     featured: true,  sortOrder: 2 },
    { name: "Kitchen",          slug: "kitchen",          icon: "ChefHat",   color: "#ef4444", description: "Air fryers, blenders, coffee makers, and kitchen tools",      featured: true,  sortOrder: 3 },
    { name: "Fitness & Sports", slug: "fitness-sports",   icon: "Activity",  color: "#10b981", description: "Fitness trackers, treadmills, dumbbells, and sports gear",    featured: true,  sortOrder: 4 },
    { name: "Gaming",           slug: "gaming",           icon: "Gamepad2",  color: "#6366f1", description: "Gaming monitors, headsets, controllers, and accessories",     featured: true,  sortOrder: 5 },
    { name: "Outdoor Gear",     slug: "outdoor-gear",     icon: "Compass",   color: "#f59e0b", description: "Camping, hiking, and outdoor adventure equipment",            featured: true,  sortOrder: 6 },
    { name: "Smart Home",       slug: "smart-home",       icon: "Wifi",      color: "#14b8a6", description: "Smart speakers, security cameras, and home automation",       featured: true,  sortOrder: 7 },
    { name: "Office Equipment", slug: "office-equipment", icon: "Briefcase", color: "#0ea5e9", description: "Standing desks, office chairs, and productivity tools",       featured: false, sortOrder: 8 },
  ];

  const cats: Record<string, string> = {};
  for (const c of catData) {
    const created = await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
    cats[c.slug] = created.id;
  }
  console.log("✅ Categories seeded");

  // ── Helper ───────────────────────────────────────────────────────────────────
  async function upsertProduct(p: {
    name: string; slug: string; brand: string; model?: string;
    shortDesc: string; description: string;
    price: number; originalPrice?: number;
    rating: number; reviewCount: number;
    editorChoice?: boolean; valuePick?: boolean; featured?: boolean; trending?: boolean;
    images: string[]; categoryId: string;
    specs: Record<string, string>;
    pros: string[]; cons: string[];
    performanceScore?: number; valueScore?: number; buildScore?: number; featureScore?: number;
    asin?: string; amazonSearch: string; commission?: number;
  }) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name, slug: p.slug, brand: p.brand, model: p.model,
        shortDesc: p.shortDesc, description: p.description,
        price: p.price, originalPrice: p.originalPrice,
        rating: p.rating, reviewCount: p.reviewCount,
        editorChoice: p.editorChoice ?? false, valuePick: p.valuePick ?? false,
        featured: p.featured ?? false, trending: p.trending ?? false,
        images: JSON.stringify(p.images),
        categoryId: p.categoryId,
        specs: JSON.stringify(p.specs),
        prosJson: JSON.stringify(p.pros),
        consJson: JSON.stringify(p.cons),
        performanceScore: p.performanceScore,
        valueScore: p.valueScore,
        buildScore: p.buildScore,
        featureScore: p.featureScore,
        publishedAt: new Date(),
      },
    });
    const tag = process.env.AMAZON_TAG || "bestpickpro-20";
    const url = p.asin
      ? `https://www.amazon.com/dp/${p.asin}?tag=${tag}`
      : `https://www.amazon.com/s?k=${encodeURIComponent(p.amazonSearch)}&tag=${tag}`;
    await prisma.affiliateLink.create({
      data: {
        productId: product.id,
        url,
        network: "AMAZON",
        label: "Check Price on Amazon",
        commission: p.commission ?? 3.0,
      },
    });
    return product;
  }

  // ── KITCHEN products ─────────────────────────────────────────────────────────
  const kitchen = cats["kitchen"];
  const ninja = await upsertProduct({
    name: "Ninja AF101 Air Fryer", slug: "ninja-af101-air-fryer", brand: "Ninja", model: "AF101",
    shortDesc: "4-quart air fryer with wide temperature range and dehydrate function",
    description: "The Ninja AF101 is one of the most popular air fryers on the market. It features a 4-quart ceramic-coated nonstick basket, 4 versatile cooking programs, and a wide temperature range from 105°F to 400°F, making it great for everything from dehydrating fruit to crisping frozen fries.",
    price: 79.99, originalPrice: 99.99, rating: 4.7, reviewCount: 15423,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&q=80"],
    categoryId: kitchen,
    specs: { Capacity: "4 Quarts", Wattage: "1550W", Temperature: "105°F–400°F", Weight: "6.17 lbs", Warranty: "1 Year", Programs: "4 (Air Fry, Roast, Reheat, Dehydrate)" },
    pros: ["Wide 105–400°F temperature range", "Includes dehydrate function", "Nonstick ceramic basket", "Compact footprint", "Very easy to clean"],
    cons: ["Only 4-quart capacity", "No dual-zone cooking", "Basket is small for families"],
    performanceScore: 92, valueScore: 95, buildScore: 88, featureScore: 85,
    asin: "B07FDJMC9Q", amazonSearch: "Ninja AF101 Air Fryer",
  });

  const cosori = await upsertProduct({
    name: "Cosori Pro II Air Fryer", slug: "cosori-pro-ii-air-fryer", brand: "Cosori", model: "Pro II",
    shortDesc: "5.8-quart smart air fryer with 12 cooking functions and app control",
    description: "The COSORI Pro II offers a large 5.8-quart square basket with 12 one-touch presets, built-in shake reminder, and VeSync app integration for remote control and 100+ recipes.",
    price: 89.99, originalPrice: 119.99, rating: 4.6, reviewCount: 9821,
    valuePick: true, featured: true,
    images: ["https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80"],
    categoryId: kitchen,
    specs: { Capacity: "5.8 Quarts", Wattage: "1700W", Temperature: "90°F–450°F", Weight: "11.24 lbs", Warranty: "2 Years", Programs: "12 one-touch presets" },
    pros: ["Large 5.8-quart capacity", "Smart app connectivity", "12 cooking presets", "Shake reminder", "2-year warranty"],
    cons: ["Larger countertop footprint", "App can be buggy", "Slightly pricier"],
    performanceScore: 90, valueScore: 88, buildScore: 91, featureScore: 95,
    asin: "B08PJNRGQD", amazonSearch: "Cosori Pro II 5.8 Quart Air Fryer",
  });

  const dashAF = await upsertProduct({
    name: "DASH Compact Air Fryer", slug: "dash-compact-air-fryer", brand: "DASH", model: "Compact",
    shortDesc: "2-quart mini air fryer — perfect for singles and small kitchens",
    description: "The DASH Compact Air Fryer is the ideal starter air fryer for individuals or couples. At just 2 quarts, it fits on any countertop and heats up fast, using up to 70% less oil.",
    price: 39.99, originalPrice: 49.99, rating: 4.4, reviewCount: 6201,
    images: ["https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&q=80"],
    categoryId: kitchen,
    specs: { Capacity: "2 Quarts", Wattage: "900W", Temperature: "175°F–400°F", Weight: "3.2 lbs", Warranty: "1 Year", Programs: "Manual" },
    pros: ["Ultra compact and lightweight", "Very affordable price", "Quick heat-up", "Simple operation"],
    cons: ["Only 2-quart capacity", "No digital display", "Limited temperature presets"],
    performanceScore: 78, valueScore: 97, buildScore: 72, featureScore: 60,
    asin: "B07GFLN9QY", amazonSearch: "DASH Compact Air Fryer 2 Quart",
  });

  const instantPot = await upsertProduct({
    name: "Instant Pot Duo 7-in-1", slug: "instant-pot-duo-7-in-1", brand: "Instant Pot", model: "Duo 7-in-1",
    shortDesc: "6-quart multi-cooker: pressure cooker, slow cooker, rice cooker, and more",
    description: "The Instant Pot Duo 7-in-1 is the world's best-selling multi-cooker. Replace 7 appliances with one device — pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, and warmer.",
    price: 79.95, originalPrice: 99.95, rating: 4.7, reviewCount: 84231,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&q=80"],
    categoryId: kitchen,
    specs: { Capacity: "6 Quarts", Wattage: "1000W", Functions: "7-in-1", Programs: "14 Smart Programs", Weight: "11.8 lbs", Warranty: "1 Year" },
    pros: ["Replaces 7 appliances", "14 smart programs", "Huge recipe community", "Dishwasher-safe parts", "Excellent value"],
    cons: ["Learning curve for beginners", "Takes time to pressurize", "Large footprint"],
    performanceScore: 93, valueScore: 96, buildScore: 89, featureScore: 97,
    asin: "B00FLYWNYQ", amazonSearch: "Instant Pot Duo 7 in 1 6 Quart",
  });

  const vitamix = await upsertProduct({
    name: "Vitamix E310 Explorian Blender", slug: "vitamix-e310-explorian-blender", brand: "Vitamix", model: "E310",
    shortDesc: "Professional-grade blender with 10 variable speeds and 5-year warranty",
    description: "The Vitamix E310 Explorian is a professional-grade blender that handles the toughest ingredients. 10 variable speeds let you control texture from silky smooth soups to chunky salsas.",
    price: 349.95, originalPrice: 399.95, rating: 4.8, reviewCount: 7432,
    editorChoice: true, featured: true,
    images: ["https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=600&q=80"],
    categoryId: kitchen,
    specs: { Capacity: "48 oz", Motor: "2.0 HP", Speeds: "10 Variable", Container: "BPA-Free Tritan", Noise: "Variable", Warranty: "5 Years" },
    pros: ["Extremely powerful motor", "Smooth results every time", "5-year full warranty", "Handles ice and frozen fruit", "Self-cleaning"],
    cons: ["Very expensive", "Loud at high speeds", "No preset programs"],
    performanceScore: 98, valueScore: 72, buildScore: 97, featureScore: 80,
    asin: "B079KTQJR8", amazonSearch: "Vitamix E310 Explorian Blender",
  });

  const nespresso = await upsertProduct({
    name: "Nespresso Vertuo Plus", slug: "nespresso-vertuo-plus", brand: "Nespresso", model: "Vertuo Plus",
    shortDesc: "Capsule coffee maker with 5 cup sizes and centrifusion brewing",
    description: "The Nespresso Vertuo Plus uses barcode-reading centrifusion technology to brew the perfect cup every time. Choose from 5 cup sizes — espresso, double espresso, gran lungo, coffee, or alto.",
    price: 159.95, originalPrice: 199.95, rating: 4.6, reviewCount: 22154,
    valuePick: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80"],
    categoryId: kitchen,
    specs: { Pressure: "19 Bar", "Cup Sizes": "5 (1.35–14 oz)", "Water Tank": "40 oz", "Heat-up Time": "15–20 sec", Connectivity: "Bluetooth", Warranty: "2 Years" },
    pros: ["Easy one-button operation", "5 cup size options", "Bluetooth app connectivity", "Fast heat-up", "Recyclable capsules"],
    cons: ["Ongoing capsule cost", "Less customizable than bean-to-cup", "Medium coffee quality ceiling"],
    performanceScore: 88, valueScore: 82, buildScore: 90, featureScore: 87,
    asin: "B07CQRJCCS", amazonSearch: "Nespresso Vertuo Plus Coffee Machine",
  });

  // ── ELECTRONICS products ──────────────────────────────────────────────────────
  const electronics = cats["electronics"];

  const ipadAir = await upsertProduct({
    name: "Apple iPad Air (M2, 2024)", slug: "apple-ipad-air-m2-2024", brand: "Apple", model: "iPad Air M2",
    shortDesc: "11-inch tablet with M2 chip, 8GB RAM, and Apple Pencil Pro support",
    description: "The 2024 iPad Air features the powerful M2 chip delivering up to 50% faster performance. With the stunning 11-inch Liquid Retina display, support for Apple Pencil Pro, and Magic Keyboard, it's the best mid-range iPad ever made.",
    price: 599.00, originalPrice: 599.00, rating: 4.8, reviewCount: 8901,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80"],
    categoryId: electronics,
    specs: { Chip: "Apple M2", Display: "11\" Liquid Retina (2360x1640)", RAM: "8GB", Storage: "128GB–1TB", Battery: "Up to 10 hours", Connectivity: "Wi-Fi 6E, Bluetooth 5.3" },
    pros: ["Blazing M2 performance", "Pencil Pro & Magic Keyboard support", "Beautiful Liquid Retina display", "Thin and lightweight", "Long battery life"],
    cons: ["No OLED display", "Accessories sold separately", "No headphone jack", "USB-C speed limited vs Pro"],
    performanceScore: 96, valueScore: 80, buildScore: 97, featureScore: 90,
    asin: "B0D3J5LMHD", amazonSearch: "Apple iPad Air M2 2024", commission: 2.5,
  });

  const samsungTab = await upsertProduct({
    name: "Samsung Galaxy Tab S9 FE", slug: "samsung-galaxy-tab-s9-fe", brand: "Samsung", model: "Tab S9 FE",
    shortDesc: "10.9-inch Android tablet with S Pen included and IP68 water resistance",
    description: "The Galaxy Tab S9 FE delivers a premium Android tablet experience at a mid-range price. Comes with S Pen included, an IP68 water-resistant body, and a bright 10.9-inch TFT display.",
    price: 399.99, originalPrice: 449.99, rating: 4.4, reviewCount: 4231,
    valuePick: true, featured: true,
    images: ["https://images.unsplash.com/photo-1632016706209-bfc3e2f0c5c1?w=600&q=80"],
    categoryId: electronics,
    specs: { Chip: "Exynos 1380", Display: "10.9\" TFT (2304x1440)", RAM: "6GB", Storage: "128GB–256GB", Battery: "10,090 mAh", "IP Rating": "IP68" },
    pros: ["S Pen included in box", "IP68 water resistance", "Large 10,090 mAh battery", "Expandable storage", "Good value vs iPad"],
    cons: ["No OLED display", "Less powerful than Tab S9", "Samsung DeX not supported", "Average cameras"],
    performanceScore: 82, valueScore: 90, buildScore: 86, featureScore: 85,
    asin: "B0C4BXHVGN", amazonSearch: "Samsung Galaxy Tab S9 FE",
  });

  const amazonEcho = await upsertProduct({
    name: "Amazon Echo Dot (5th Gen)", slug: "amazon-echo-dot-5th-gen", brand: "Amazon", model: "Echo Dot 5",
    shortDesc: "Compact smart speaker with improved audio and Alexa built-in",
    description: "The 5th-gen Echo Dot delivers noticeably better sound than its predecessor with a bigger driver and improved bass. Alexa can answer questions, play music, control smart home devices, and more.",
    price: 49.99, originalPrice: 59.99, rating: 4.7, reviewCount: 41329,
    featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1512446816042-444d641267d4?w=600&q=80"],
    categoryId: electronics,
    specs: { Speaker: "1.73\" front-firing driver", Connectivity: "Wi-Fi 802.11n, Bluetooth 5.0", "Motion Sensor": "Yes", "Temp Sensor": "Yes", Colors: "Charcoal / Glacier White / Deep Sea Blue", Dimensions: "3.9\" diameter" },
    pros: ["Improved sound over 4th gen", "Motion and temperature sensors", "Compact size", "Affordable price", "Huge Alexa skill library"],
    cons: ["Lacks stereo when solo", "Requires internet connection", "Privacy concerns", "Average bass for music"],
    performanceScore: 85, valueScore: 95, buildScore: 82, featureScore: 88,
    asin: "B09B8V1LZ3", amazonSearch: "Amazon Echo Dot 5th Generation",
  });

  const kindlePW = await upsertProduct({
    name: "Kindle Paperwhite (2023)", slug: "kindle-paperwhite-2023", brand: "Amazon", model: "Paperwhite 11th Gen",
    shortDesc: "6.8-inch e-reader with adjustable warm light, 16 GB, and 10-week battery",
    description: "The Kindle Paperwhite features a glare-free 6.8-inch display with 300 ppi, adjustable warm light, USB-C charging, and a 10-week battery. IP68 waterproof rated — perfect for reading anywhere.",
    price: 139.99, originalPrice: 159.99, rating: 4.7, reviewCount: 28432,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1474932430478-1b4a7a6c8b77?w=600&q=80"],
    categoryId: electronics,
    specs: { Display: "6.8\" glare-free 300 ppi", Storage: "16 GB", Battery: "Up to 10 weeks", "IP Rating": "IPX8", Charging: "USB-C", Light: "Adjustable warm light 0–24" },
    pros: ["10-week battery life", "IPX8 waterproof", "Adjustable warm light", "USB-C charging", "Huge Kindle library"],
    cons: ["Kindle ecosystem lock-in", "No color display", "Sluggish page turns vs LCD", "Basic browser"],
    performanceScore: 90, valueScore: 88, buildScore: 92, featureScore: 85,
    asin: "B09TMF6742", amazonSearch: "Kindle Paperwhite 2023",
  });

  const galaxyBuds = await upsertProduct({
    name: "Samsung Galaxy Buds3 Pro", slug: "samsung-galaxy-buds3-pro", brand: "Samsung", model: "Buds3 Pro",
    shortDesc: "Premium true wireless earbuds with adaptive ANC and 360 Audio",
    description: "The Galaxy Buds3 Pro deliver flagship-level audio with Intelligent Active Noise Cancellation, 360 Audio, and a secure blade-style fit. Galaxy AI features enhance call quality and ambient sound.",
    price: 229.99, originalPrice: 249.99, rating: 4.5, reviewCount: 3102,
    featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80"],
    categoryId: electronics,
    specs: { Driver: "Coaxial 2-way", ANC: "Intelligent ANC", Battery: "6h + 21h (case)", Connectivity: "Bluetooth 5.4", Codec: "SSC, AAC, SBC", IPX: "IPX7" },
    pros: ["Excellent ANC performance", "360 Audio support", "IPX7 water resistance", "Great call quality", "Galaxy AI features"],
    cons: ["Best with Samsung Galaxy devices", "Ear tips can loosen", "Pricey vs competitors", "Blade design not for everyone"],
    performanceScore: 90, valueScore: 80, buildScore: 91, featureScore: 92,
    amazonSearch: "Samsung Galaxy Buds3 Pro",
  });

  // ── GAMING products ───────────────────────────────────────────────────────────
  const gaming = cats["gaming"];

  const lg27 = await upsertProduct({
    name: "LG 27GP850-B 27\" QHD Gaming Monitor", slug: "lg-27gp850-b-27-qhd-gaming-monitor", brand: "LG", model: "27GP850-B",
    shortDesc: "27-inch QHD 165Hz Nano IPS gaming monitor with G-Sync Compatible",
    description: "The LG 27GP850-B delivers stunning QHD visuals on a 27-inch Nano IPS panel with a blazing 165Hz refresh rate (OC to 180Hz), 1ms GtG response time, G-SYNC Compatible, and AMD FreeSync Premium Pro.",
    price: 296.99, originalPrice: 349.99, rating: 4.8, reviewCount: 7234,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80"],
    categoryId: gaming,
    specs: { Resolution: "2560×1440 (QHD)", Size: "27\"", "Refresh Rate": "165Hz (180Hz OC)", "Response Time": "1ms GtG", "Panel Type": "Nano IPS", HDR: "HDR 400", Sync: "G-Sync Compatible + FreeSync Premium Pro" },
    pros: ["Nano IPS wide viewing angles", "165Hz (OC to 180Hz)", "G-Sync & FreeSync", "Excellent color accuracy", "1ms GtG response"],
    cons: ["No USB-C input", "HDR is entry-level", "Backlight bleed possible", "No 4K option"],
    performanceScore: 95, valueScore: 89, buildScore: 90, featureScore: 92,
    asin: "B08DPTD6YW", amazonSearch: "LG 27GP850-B 27 inch QHD Gaming Monitor", commission: 2.5,
  });

  const samsungOdyssey = await upsertProduct({
    name: "Samsung Odyssey G5 34\" Ultrawide", slug: "samsung-odyssey-g5-34-ultrawide", brand: "Samsung", model: "Odyssey G5 34\"",
    shortDesc: "34-inch WQHD 165Hz curved ultrawide gaming monitor",
    description: "The Samsung Odyssey G5 delivers an immersive 34-inch ultrawide WQHD curved (1000R) gaming experience with 165Hz refresh rate and AMD FreeSync Premium for stutter-free competitive play.",
    price: 399.99, originalPrice: 499.99, rating: 4.5, reviewCount: 3891,
    featured: true,
    images: ["https://images.unsplash.com/photo-1593640408182-31c228f4add5?w=600&q=80"],
    categoryId: gaming,
    specs: { Resolution: "3440×1440 (UWQHD)", Size: "34\"", "Refresh Rate": "165Hz", "Response Time": "1ms MPRT", "Panel Type": "VA", HDR: "HDR10", Curvature: "1000R" },
    pros: ["Immersive ultrawide 34\" display", "Strong VA contrast ratio", "165Hz refresh rate", "Deep 1000R curve", "FreeSync Premium"],
    cons: ["VA panel ghosting in fast games", "Limited USB connectivity", "No G-Sync support"],
    performanceScore: 88, valueScore: 87, buildScore: 89, featureScore: 86,
    amazonSearch: "Samsung Odyssey G5 34 inch Ultrawide",
  });

  const asus27 = await upsertProduct({
    name: "ASUS TUF Gaming VG27AQ 27\" WQHD", slug: "asus-tuf-vg27aq-gaming-monitor", brand: "ASUS", model: "VG27AQ",
    shortDesc: "27-inch WQHD IPS 165Hz gaming monitor with G-Sync Compatible",
    description: "The ASUS TUF Gaming VG27AQ offers WQHD resolution on a sharp IPS panel with 165Hz refresh rate (OC), 1ms MPRT, and both G-SYNC Compatible and FreeSync Premium Pro certification.",
    price: 249.99, originalPrice: 329.99, rating: 4.6, reviewCount: 5108,
    valuePick: true, featured: true,
    images: ["https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80"],
    categoryId: gaming,
    specs: { Resolution: "2560×1440 (WQHD)", Size: "27\"", "Refresh Rate": "165Hz OC", "Response Time": "1ms MPRT", "Panel Type": "IPS", HDR: "HDR10", Sync: "G-Sync Compatible + FreeSync Premium Pro" },
    pros: ["Excellent price-to-performance", "IPS panel with wide viewing angles", "Dual sync compatibility", "Shadow Boost technology", "Solid build quality"],
    cons: ["OSD buttons awkward to use", "Slight IPS glow", "165Hz requires OC"],
    performanceScore: 88, valueScore: 93, buildScore: 87, featureScore: 89,
    asin: "B07RYWVKJN", amazonSearch: "ASUS TUF Gaming VG27AQ Monitor",
  });

  const hyperX = await upsertProduct({
    name: "HyperX Cloud Alpha Wireless", slug: "hyperx-cloud-alpha-wireless", brand: "HyperX", model: "Cloud Alpha Wireless",
    shortDesc: "Wireless gaming headset with 300-hour battery life and dual-chamber drivers",
    description: "The HyperX Cloud Alpha Wireless is the world's first gaming headset with a 300-hour battery life. Dual-chamber drivers reduce distortion for cleaner mids and highs, while the DTS Headphone:X Spatial Audio provides immersive soundscapes.",
    price: 199.99, originalPrice: 249.99, rating: 4.7, reviewCount: 6421,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80"],
    categoryId: gaming,
    specs: { Battery: "Up to 300 hours", Connectivity: "2.4GHz wireless", Drivers: "50mm dual-chamber", Mic: "Detachable noise-canceling", Frequency: "15Hz–21kHz", Weight: "335g" },
    pros: ["Industry-leading 300-hour battery", "Dual-chamber driver design", "Comfortable for long sessions", "Excellent microphone", "No RGB for better battery"],
    cons: ["No Bluetooth, 2.4GHz only", "Older wireless dongle design", "PC and PlayStation only", "No active noise cancellation"],
    performanceScore: 91, valueScore: 88, buildScore: 90, featureScore: 87,
    asin: "B09QGK9TXX", amazonSearch: "HyperX Cloud Alpha Wireless Gaming Headset",
  });

  const ps5Controller = await upsertProduct({
    name: "Sony DualSense Wireless Controller", slug: "sony-dualsense-wireless-controller", brand: "Sony", model: "DualSense",
    shortDesc: "PS5 controller with haptic feedback, adaptive triggers, and built-in mic",
    description: "The DualSense redefines gaming feel with haptic feedback that simulates real-world sensations and adaptive triggers that resist your inputs for immersive tension effects. Built-in microphone and 3D Audio.",
    price: 69.99, originalPrice: 74.99, rating: 4.8, reviewCount: 52341,
    featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1607853202273-797f1c22a38e?w=600&q=80"],
    categoryId: gaming,
    specs: { Connectivity: "Bluetooth 5.1 / USB-C", Battery: "Up to 12 hours", Triggers: "Adaptive triggers", Feedback: "Haptic feedback", Mic: "Built-in", Charging: "USB-C" },
    pros: ["Revolutionary haptic feedback", "Adaptive triggers add immersion", "Excellent build quality", "Built-in microphone", "USB-C charging"],
    cons: ["Battery life shorter than Xbox", "Gyro can drift over time", "Works best on PS5"],
    performanceScore: 95, valueScore: 90, buildScore: 96, featureScore: 97,
    asin: "B08FC5L3RG", amazonSearch: "Sony DualSense Wireless Controller PS5",
  });

  // ── FITNESS products ───────────────────────────────────────────────────────────
  const fitness = cats["fitness-sports"];

  const garminVenu = await upsertProduct({
    name: "Garmin Venu 3S", slug: "garmin-venu-3s", brand: "Garmin", model: "Venu 3S",
    shortDesc: "AMOLED smartwatch with sleep coaching, wheelchair mode, and GPS",
    description: "The Garmin Venu 3S features a brilliant 1.2-inch AMOLED display, Garmin's best sleep coaching, nap detection, wheelchair mode, and up to 10 days of battery in smartwatch mode.",
    price: 349.99, originalPrice: 399.99, rating: 4.6, reviewCount: 2341,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&q=80"],
    categoryId: fitness,
    specs: { Display: "1.2\" AMOLED 390×390", Battery: "10 days (smartwatch)", GPS: "Multi-Band GPS", "Heart Rate": "Wrist-based optical", Sensors: "Pulse Ox, Stress, HRV", "Water Rating": "5ATM" },
    pros: ["Brilliant AMOLED display", "Excellent sleep tracking", "10-day battery life", "Wheelchair mode inclusion", "Comprehensive health sensors"],
    cons: ["No offline maps", "No cellular/LTE", "Smaller 1.2\" screen", "Limited third-party apps"],
    performanceScore: 91, valueScore: 82, buildScore: 92, featureScore: 93,
    asin: "B0CBG5HP1H", amazonSearch: "Garmin Venu 3S Smartwatch",
  });

  const appleWatch = await upsertProduct({
    name: "Apple Watch Series 10", slug: "apple-watch-series-10", brand: "Apple", model: "Series 10",
    shortDesc: "Thinnest Apple Watch ever with larger display, sleep apnea detection, and 18-hour battery",
    description: "The Apple Watch Series 10 is the thinnest model yet with a wider, 46mm OLED display, sleep apnea detection (FDA-cleared), double tap gesture, and up to 18 hours of battery life. Works exclusively with iPhone.",
    price: 399.00, originalPrice: 399.00, rating: 4.7, reviewCount: 19432,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=600&q=80"],
    categoryId: fitness,
    specs: { Display: "46mm LTPO3 OLED", Battery: "18 hours", Processor: "S10 SiP", "Health Sensors": "ECG, Blood Oxygen, Temperature", "Water Rating": "WR50m + Swim-proof", Cellular: "Optional LTE" },
    pros: ["Thinnest design ever", "Sleep apnea detection", "Best smartwatch app ecosystem", "Seamless iPhone integration", "Fast S10 chip"],
    cons: ["iPhone required", "18-hour battery is limiting", "Expensive at $399+", "No Google services"],
    performanceScore: 95, valueScore: 78, buildScore: 97, featureScore: 98,
    amazonSearch: "Apple Watch Series 10",
  });

  const fitbitCharge = await upsertProduct({
    name: "Fitbit Charge 6", slug: "fitbit-charge-6", brand: "Fitbit", model: "Charge 6",
    shortDesc: "Fitness tracker with Google Maps, YouTube Music, and ECG app",
    description: "The Fitbit Charge 6 is the most feature-packed Charge ever. Built-in GPS, ECG app, Google Maps, YouTube Music controls, and excellent fitness tracking — all in a slim band form factor.",
    price: 159.95, originalPrice: 179.95, rating: 4.3, reviewCount: 11243,
    valuePick: true, featured: true,
    images: ["https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=80"],
    categoryId: fitness,
    specs: { Display: "Color touchscreen", Battery: "Up to 7 days", GPS: "Built-in", Heart: "24/7 HR + ECG", "Google Apps": "Maps, Wallet, YouTube Music", "Water Rating": "50m" },
    pros: ["Google Maps + YouTube Music", "Excellent activity tracking", "ECG app included", "7-day battery", "Slim comfortable fit"],
    cons: ["Some features need Fitbit Premium", "Google integration requires Android", "Screen is relatively small", "No contactless payments without NFC account"],
    performanceScore: 85, valueScore: 88, buildScore: 84, featureScore: 90,
    asin: "B0CDR4Z9Q3", amazonSearch: "Fitbit Charge 6 Fitness Tracker",
  });

  const bowflex = await upsertProduct({
    name: "Bowflex SelectTech 552 Dumbbells", slug: "bowflex-selecttech-552-dumbbells", brand: "Bowflex", model: "SelectTech 552",
    shortDesc: "Adjustable dumbbells that replace 15 sets — 5 to 52.5 lbs each",
    description: "The Bowflex SelectTech 552 adjustable dumbbells replace 15 sets of weights. Easily dial to select the right weight from 5 to 52.5 lbs in small increments — perfect for home gyms.",
    price: 429.00, originalPrice: 549.00, rating: 4.7, reviewCount: 34521,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80"],
    categoryId: fitness,
    specs: { "Weight Range": "5–52.5 lbs each", "Weight Increments": "2.5 lbs (up to 25 lbs), 5 lbs above", "Sets Replaced": "15 pairs", Dimensions: "15.75\" L × 8\" W × 9\" H", Storage: "Included stands optional", Warranty: "2 years" },
    pros: ["Replaces 15 sets of dumbbells", "Fast weight selection dial", "Space-saving design", "Durable build quality", "Great for home gyms"],
    cons: ["Expensive upfront cost", "Not suitable for drop sets", "Bulkier than fixed dumbbells", "Stands sold separately"],
    performanceScore: 90, valueScore: 85, buildScore: 88, featureScore: 82,
    asin: "B001ARYU58", amazonSearch: "Bowflex SelectTech 552 Adjustable Dumbbells",
  });

  const pelotonBike = await upsertProduct({
    name: "Schwinn IC4 Indoor Cycling Bike", slug: "schwinn-ic4-indoor-cycling-bike", brand: "Schwinn", model: "IC4",
    shortDesc: "Magnetic resistance indoor cycle with tablet mount and 100 micro-adjustments",
    description: "The Schwinn IC4 offers a near-Peloton experience at a fraction of the price. 100 micro-adjustable resistance levels, Bluetooth connectivity for fitness apps, and a comfortable ergonomic seat.",
    price: 799.00, originalPrice: 999.00, rating: 4.6, reviewCount: 7821,
    valuePick: true, featured: true,
    images: ["https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80"],
    categoryId: fitness,
    specs: { Resistance: "100 micro-adjust magnetic levels", "Max Weight": "330 lbs", Connectivity: "Bluetooth 4.0", Display: "LCD", Compatibility: "Peloton, Zwift, Explore the World", Warranty: "10yr frame / 3yr mechanical" },
    pros: ["100 resistance levels", "Compatible with Peloton app", "Affordable vs Peloton Bike", "Solid 330 lb capacity", "Strong warranty"],
    cons: ["No built-in screen", "Requires separate tablet", "Heavier to move", "Subscription cost for apps"],
    performanceScore: 87, valueScore: 92, buildScore: 88, featureScore: 80,
    amazonSearch: "Schwinn IC4 Indoor Cycling Bike",
  });

  // ── SMART HOME products ──────────────────────────────────────────────────────
  const smartHome = cats["smart-home"];

  const nestThermostat = await upsertProduct({
    name: "Google Nest Learning Thermostat (4th Gen)", slug: "google-nest-thermostat-4th-gen", brand: "Google", model: "Nest Learning Thermostat 4th Gen",
    shortDesc: "Smart thermostat that learns your schedule and saves up to 15% on energy bills",
    description: "The 4th-gen Nest Learning Thermostat features a sharper display, improved machine learning, better humidity sensing, and Matter support. It learns your schedule automatically and programs itself to save energy.",
    price: 279.99, originalPrice: 329.99, rating: 4.7, reviewCount: 19823,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1558002038-1055907df827?w=600&q=80"],
    categoryId: smartHome,
    specs: { Display: "Sharp display with sharper sensors", Connectivity: "Wi-Fi, Bluetooth, Matter, Zigbee", "Home/Away": "Auto-schedule & Home/Away Assist", Compatibility: "Most 24V HVAC systems", "Energy Savings": "Up to 15%", Hub: "Works standalone" },
    pros: ["Truly learns your schedule", "Up to 15% energy savings", "Matter smart home support", "Premium design", "Google Home integration"],
    cons: ["Expensive vs basic programmables", "C-wire required or adapter needed", "Best in Google ecosystem"],
    performanceScore: 92, valueScore: 83, buildScore: 93, featureScore: 94,
    asin: "T3032EX", amazonSearch: "Google Nest Learning Thermostat 4th Generation",
  });

  const ringDoorbell = await upsertProduct({
    name: "Ring Video Doorbell Pro 2", slug: "ring-video-doorbell-pro-2", brand: "Ring", model: "Video Doorbell Pro 2",
    shortDesc: "3D motion detection video doorbell with 1536p HD+ video and Head-to-Toe view",
    description: "The Ring Video Doorbell Pro 2 upgrades the experience with 3D Motion Detection, a bird's-eye view of approaching visitors, 1536p HD+ video, and radar-based detection that reduces false alerts.",
    price: 249.99, originalPrice: 279.99, rating: 4.5, reviewCount: 12234,
    valuePick: true, featured: true,
    images: ["https://images.unsplash.com/photo-1558002038-1055907df827?w=600&q=80"],
    categoryId: smartHome,
    specs: { Resolution: "1536p HD+", FOV: "150°×150° Head-to-Toe", Detection: "3D Motion + Radar", Audio: "2-way with noise cancellation", Power: "Hardwired only", Compatibility: "Alexa, Google, Apple Home" },
    pros: ["Excellent 1536p video quality", "Head-to-Toe field of view", "3D radar motion detection", "Two-way noise-canceling audio", "Bird's-eye view"],
    cons: ["Requires hardwiring (no battery)", "Subscription for video history", "Expensive for wired-only"],
    performanceScore: 91, valueScore: 84, buildScore: 92, featureScore: 93,
    amazonSearch: "Ring Video Doorbell Pro 2",
  });

  const philipsHue = await upsertProduct({
    name: "Philips Hue White & Color Ambiance Starter Kit", slug: "philips-hue-starter-kit", brand: "Philips Hue", model: "White & Color Ambiance",
    shortDesc: "Smart lighting starter kit with 3 bulbs, Bridge, and 16 million colors",
    description: "Transform your home with the Philips Hue White & Color Ambiance system. 16 million colors, dimming, color temperature adjustment, automations, and compatibility with Alexa, Google, HomeKit, and Matter.",
    price: 179.99, originalPrice: 219.99, rating: 4.7, reviewCount: 24531,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80"],
    categoryId: smartHome,
    specs: { "Bulbs Included": "3x E26 A19 (800 lm each)", Colors: "16 million colors + whites", Bridge: "Included (supports up to 50 bulbs)", Compatibility: "Alexa, Google, HomeKit, Matter", "Color Temp": "2000–6500K", Lifespan: "25,000 hours" },
    pros: ["16 million colors", "Wide compatibility (Matter)", "Excellent app and automations", "Up to 50 bulbs per bridge", "Rock-solid reliability"],
    cons: ["Bridge required (additional cost)", "More expensive than competitors", "Bulbs are fragile"],
    performanceScore: 93, valueScore: 78, buildScore: 90, featureScore: 97,
    asin: "B09ZMWV6HZ", amazonSearch: "Philips Hue White Color Ambiance Starter Kit",
  });

  // ── HOME APPLIANCES products ───────────────────────────────────────────────────
  const homeAppliances = cats["home-appliances"];

  const dysonV15 = await upsertProduct({
    name: "Dyson V15 Detect Absolute", slug: "dyson-v15-detect-absolute", brand: "Dyson", model: "V15 Detect",
    shortDesc: "Cordless vacuum with laser dust detection and piezo sensor particle counter",
    description: "The Dyson V15 Detect uses a green laser to reveal hidden dust on hard floors and a piezo sensor to count and display the size of particles on the LCD screen — giving you scientific proof of a deep clean.",
    price: 749.99, originalPrice: 849.99, rating: 4.7, reviewCount: 8923,
    editorChoice: true, featured: true,
    images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80"],
    categoryId: homeAppliances,
    specs: { Suction: "230 AW", Battery: "60 min (Eco mode)", Filtration: "Whole-machine HEPA", Detection: "Laser + Piezo sensor", Bin: "0.77 L", Weight: "6.8 lbs" },
    pros: ["Laser reveals hidden dust", "Particle-counting LCD screen", "Powerful 230 AW suction", "HEPA filtration", "Versatile attachments"],
    cons: ["Very expensive", "60-min battery in Eco only", "Heavy for extended overhead use", "Small dust bin"],
    performanceScore: 97, valueScore: 72, buildScore: 95, featureScore: 98,
    asin: "B09F81RDTL", amazonSearch: "Dyson V15 Detect Cordless Vacuum",
  });

  const sharkIQ = await upsertProduct({
    name: "Shark IQ Robot RV1001AE", slug: "shark-iq-robot-rv1001ae", brand: "Shark", model: "IQ RV1001AE",
    shortDesc: "Self-emptying robot vacuum with IQ Navigation and 60-day capacity base",
    description: "The Shark IQ Robot with Self-Empty Base automatically empties its own dustbin for up to 60 days. Row-by-row IQ Navigation maps and cleans your entire floor, while the powerful suction handles pet hair and debris.",
    price: 299.99, originalPrice: 449.99, rating: 4.4, reviewCount: 21543,
    valuePick: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80"],
    categoryId: homeAppliances,
    specs: { Navigation: "IQ Navigation row-by-row", "Self-Empty": "60-day capacity", Suction: "Strong suction for pet hair", Battery: "120 min", WiFi: "Yes (Shark app + Alexa/Google)", HEPA: "Anti-Allergen HEPA filter" },
    pros: ["Self-emptying for 60 days", "Row-by-row systematic cleaning", "Great for pet hair", "Wi-Fi + voice control", "Excellent value vs Roomba"],
    cons: ["Not as smart as Roomba j7+", "Mapping can drift over time", "Loud self-emptying process"],
    performanceScore: 85, valueScore: 92, buildScore: 83, featureScore: 87,
    asin: "B07RFNXK2V", amazonSearch: "Shark IQ Robot Self-Empty RV1001AE",
  });

  const levoit = await upsertProduct({
    name: "Levoit Core 300 Air Purifier", slug: "levoit-core-300-air-purifier", brand: "Levoit", model: "Core 300",
    shortDesc: "Compact air purifier with True HEPA filter for rooms up to 219 sq ft",
    description: "The Levoit Core 300 uses a 3-stage filtration system including a True HEPA filter to capture 99.97% of particles 0.3 microns or larger — including smoke, pollen, and pet dander — in rooms up to 219 sq ft.",
    price: 99.99, originalPrice: 119.99, rating: 4.7, reviewCount: 42341,
    editorChoice: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80"],
    categoryId: homeAppliances,
    specs: { Coverage: "219 sq ft", Filtration: "3-stage True HEPA", "Noise Level": "24 dB (Sleep mode)", CADR: "141 CFM", Filter: "6–8 month lifespan", Certifications: "CARB, FCC, ETL" },
    pros: ["True HEPA filtration", "Ultra-quiet 24dB sleep mode", "Compact tower design", "Affordable filter replacements", "Multiple filter variants available"],
    cons: ["Covers only 219 sq ft", "No auto mode or air quality sensor", "Filter replacement costs add up"],
    performanceScore: 88, valueScore: 94, buildScore: 85, featureScore: 75,
    asin: "B07VVK39F7", amazonSearch: "Levoit Core 300 Air Purifier True HEPA",
  });

  // ── OUTDOOR GEAR products ─────────────────────────────────────────────────────
  const outdoor = cats["outdoor-gear"];

  const yeti = await upsertProduct({
    name: "YETI Tundra 45 Cooler", slug: "yeti-tundra-45-cooler", brand: "YETI", model: "Tundra 45",
    shortDesc: "Heavy-duty 45-quart rotomolded cooler with up to 5 days of ice retention",
    description: "The YETI Tundra 45 is the gold standard of hard coolers. Its rotomolded construction, 2-inch polyurethane foam insulation, and pressure-injected design keep ice up to 5 days — built to withstand any adventure.",
    price: 325.00, originalPrice: 350.00, rating: 4.8, reviewCount: 16432,
    editorChoice: true, featured: true,
    images: ["https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&q=80"],
    categoryId: outdoor,
    specs: { Capacity: "45 quarts / 28 cans (2:1 ice)", "Ice Retention": "Up to 5 days", Insulation: "2\" polyurethane foam", Construction: "Rotomolded", Weight: "23 lbs empty", "Bear Resistant": "Yes (IGBC certified)" },
    pros: ["Up to 5 days ice retention", "Bear-resistant certified", "Nearly indestructible build", "Wide range of colors", "Dry-goods basket included"],
    cons: ["Very expensive", "Heavy at 23 lbs empty", "Lid requires two latches"],
    performanceScore: 97, valueScore: 72, buildScore: 99, featureScore: 80,
    amazonSearch: "YETI Tundra 45 Cooler",
  });

  const blackDiamondHead = await upsertProduct({
    name: "Black Diamond Spot 400 Headlamp", slug: "black-diamond-spot-400-headlamp", brand: "Black Diamond", model: "Spot 400",
    shortDesc: "400-lumen rechargeable headlamp with red night vision and waterproof body",
    description: "The Black Diamond Spot 400 is a top-rated headlamp for hiking, camping, and trail running. 400 lumens, multiple lighting modes, IPX8 waterproof, red night-vision mode, and PowerTap technology.",
    price: 39.95, originalPrice: 49.95, rating: 4.7, reviewCount: 11234,
    valuePick: true, featured: true, trending: true,
    images: ["https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&q=80"],
    categoryId: outdoor,
    specs: { Lumens: "400 max", "Burn Time": "Up to 200 hours", Battery: "3x AAA or USB rechargeable", "IP Rating": "IPX8 (1m/30min)", Modes: "Full, Dimming, Strobe, Red, Green", Weight: "3.2 oz" },
    pros: ["Bright 400-lumen output", "IPX8 fully waterproof", "Red night-vision mode", "PowerTap brightness control", "Rechargeable option"],
    cons: ["AAA batteries drain fast on high", "Headband can slip in rain", "Not the lightest headlamp"],
    performanceScore: 91, valueScore: 94, buildScore: 90, featureScore: 89,
    amazonSearch: "Black Diamond Spot 400 Headlamp",
  });

  console.log("✅ All products seeded");

  // ── Tags ─────────────────────────────────────────────────────────────────────
  const tagData = [
    { name: "Budget Pick",    slug: "budget-pick",    color: "#10b981" },
    { name: "Editor's Choice", slug: "editors-choice", color: "#f59e0b" },
    { name: "Best Value",     slug: "best-value",     color: "#6366f1" },
    { name: "2025 Picks",     slug: "2025-picks",     color: "#0ea5e9" },
    { name: "Under $100",     slug: "under-100",      color: "#ef4444" },
    { name: "Under $50",      slug: "under-50",       color: "#ec4899" },
    { name: "Gaming",         slug: "gaming-tag",     color: "#6366f1" },
    { name: "Smart Home",     slug: "smart-home-tag", color: "#14b8a6" },
    { name: "Kitchen",        slug: "kitchen-tag",    color: "#ef4444" },
    { name: "Fitness",        slug: "fitness-tag",    color: "#10b981" },
  ];
  for (const tag of tagData) {
    await prisma.tag.upsert({ where: { slug: tag.slug }, update: {}, create: tag });
  }
  console.log("✅ Tags seeded");

  // ── Helper: create comparison article ────────────────────────────────────────
  async function upsertArticle(data: {
    title: string; slug: string; description: string; image: string;
    metaTitle?: string; metaDesc?: string; categoryId: string;
    content?: string;
    products: Array<{ product: { id: string }; rank: number; notes?: string }>;
    faqs?: Array<{ question: string; answer: string }>;
  }) {
    const article = await prisma.comparisonArticle.upsert({
      where: { slug: data.slug },
      update: {},
      create: {
        title: data.title, slug: data.slug, description: data.description,
        image: data.image, metaTitle: data.metaTitle, metaDesc: data.metaDesc,
        content: data.content, featured: true, published: true,
        publishedAt: new Date(), categoryId: data.categoryId,
      },
    });
    for (let i = 0; i < data.products.length; i++) {
      const p = data.products[i];
      await prisma.comparisonProduct.upsert({
        where: { articleId_productId: { articleId: article.id, productId: p.product.id } },
        update: {},
        create: {
          articleId: article.id, productId: p.product.id,
          rank: p.rank, sortOrder: p.rank, notes: p.notes,
        },
      });
    }
    if (data.faqs?.length) {
      await prisma.comparisonFaq.createMany({
        data: data.faqs.map((f, i) => ({ articleId: article.id, question: f.question, answer: f.answer, sortOrder: i + 1 })),
      });
    }
    return article;
  }

  // ── Comparison Articles ───────────────────────────────────────────────────────

  await upsertArticle({
    title: "Best Air Fryers of 2025 — Tested & Ranked",
    slug: "best-air-fryers-2025",
    description: "We tested 12 air fryers to find the best options for every kitchen. From compact 2-quart models to smart app-connected units — here are our top picks.",
    image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=1200&q=80",
    metaTitle: "Best Air Fryers 2025 - Tested & Ranked by Our Experts",
    metaDesc: "Our experts tested 12 air fryers. Find the best air fryer for your kitchen, whether you want compact, large, or smart features.",
    categoryId: cats["kitchen"],
    products: [
      { product: ninja,    rank: 1, notes: "Best overall air fryer — perfect balance of performance, features, and price" },
      { product: cosori,   rank: 2, notes: "Best for families — largest capacity with smart app control" },
      { product: dashAF,   rank: 3, notes: "Best budget pick — perfect for singles and small kitchens" },
    ],
    faqs: [
      { question: "What size air fryer do I need?", answer: "For 1–2 people, a 2–3 quart model works great. For a family of 3–4, choose 4–5 quarts. Families of 5+ should look at 6+ quart models or a dual-zone air fryer." },
      { question: "Are air fryers healthier than deep frying?", answer: "Yes. Air fryers use 70–80% less oil than traditional deep frying while delivering a crispy result. This significantly reduces fat and calorie content in your food." },
      { question: "What can you cook in an air fryer?", answer: "Almost anything — frozen foods, chicken wings, vegetables, steak, fish, French fries, and even baked goods like donuts and cakes work well in an air fryer." },
      { question: "Do air fryers use a lot of electricity?", answer: "No. Air fryers use 1,400–1,700 watts but cook food much faster than a traditional oven, so the total energy use per meal is often less than a conventional oven." },
    ],
  });

  await upsertArticle({
    title: "Best Gaming Monitors 2025 — Every Budget Covered",
    slug: "best-gaming-monitors-2025",
    description: "Whether you're a competitive FPS player who needs 240Hz or a console gamer who wants the best 4K OLED, we've tested the top gaming monitors of 2025.",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1200&q=80",
    metaTitle: "Best Gaming Monitors 2025 - Top Picks for Every Budget",
    metaDesc: "We tested 15 gaming monitors to find the best for FPS, RPG, and console gaming. Read our full picks for 1080p, 1440p, and 4K.",
    categoryId: cats["gaming"],
    products: [
      { product: lg27,           rank: 1, notes: "Best 1440p gaming monitor — Nano IPS color meets 165Hz performance" },
      { product: asus27,         rank: 2, notes: "Best value 1440p — same resolution and speed for $50 less" },
      { product: samsungOdyssey, rank: 3, notes: "Best ultrawide — immersive 34-inch for productivity and gaming" },
    ],
    faqs: [
      { question: "Is 1440p or 1080p better for gaming?", answer: "1440p (QHD) offers sharper visuals and is now the sweet spot for PC gaming at 27 inches. 1080p is still great at 24 inches or for competitive gamers who need maximum frame rates on mid-range GPUs." },
      { question: "Do I need G-Sync or FreeSync?", answer: "Yes — adaptive sync (G-Sync or FreeSync) eliminates screen tearing and stuttering. Most modern monitors are G-Sync Compatible AND FreeSync certified, so they work with both NVIDIA and AMD graphics cards." },
      { question: "What refresh rate do I need for gaming?", answer: "144Hz is the minimum for smooth gaming. 165Hz–240Hz is ideal for FPS titles. For casual gamers or console gaming, 60Hz–120Hz is perfectly fine." },
      { question: "Is IPS or VA better for gaming?", answer: "IPS panels offer better color accuracy and wider viewing angles, making them ideal for most gaming. VA panels have higher contrast ratios — great for dark games — but can exhibit ghosting in fast scenes." },
    ],
  });

  await upsertArticle({
    title: "Best Smart Watches 2025 — Apple Watch vs Garmin vs Fitbit",
    slug: "best-smartwatches-2025",
    description: "From Apple's flagship Series 10 to Garmin's endurance-focused Venu 3S and the budget-friendly Fitbit Charge 6 — we compare the best smartwatches of 2025.",
    image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=1200&q=80",
    categoryId: cats["fitness-sports"],
    products: [
      { product: appleWatch,   rank: 1, notes: "Best overall smartwatch — if you're in the Apple ecosystem" },
      { product: garminVenu,   rank: 2, notes: "Best for fitness tracking — unmatched health sensors and 10-day battery" },
      { product: fitbitCharge, rank: 3, notes: "Best budget fitness tracker — includes GPS and ECG at an affordable price" },
    ],
    faqs: [
      { question: "Should I get an Apple Watch or a Garmin?", answer: "If you're deeply invested in iPhone and want the best ecosystem integration, smartwatch apps, and Apple Pay, get the Apple Watch. If you prioritize battery life (10 days vs 18 hours), advanced fitness metrics, or outdoor activities, get a Garmin." },
      { question: "Does Apple Watch work with Android?", answer: "No. Apple Watch requires an iPhone. For Android users, the best alternatives are Samsung Galaxy Watch, Garmin watches, or Fitbit trackers." },
      { question: "How accurate are smartwatch heart rate monitors?", answer: "Most modern optical wrist HR sensors are 95%+ accurate during steady-state exercise. They're less reliable during high-intensity intervals or activities with a lot of wrist movement. For maximum accuracy, use a chest strap." },
    ],
  });

  await upsertArticle({
    title: "Best Robot Vacuums 2025 — Self-Emptying vs Standard",
    slug: "best-robot-vacuums-2025",
    description: "Robot vacuums have never been smarter. We compare self-emptying models, AI obstacle avoidance, and mop combos to find the best automatic floor cleaner for your home.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80",
    categoryId: cats["home-appliances"],
    products: [
      { product: sharkIQ, rank: 1, notes: "Best value self-emptying robot vacuum — 60-day bin capacity at $299" },
    ],
    faqs: [
      { question: "Are self-emptying robot vacuums worth it?", answer: "Yes, for most people. Self-emptying vacuums automatically deposit collected dirt into a base station, so you only need to empty the larger base bin every 30–60 days instead of after every run." },
      { question: "What's the difference between LiDAR and camera-based navigation?", answer: "LiDAR uses laser sensors to build precise maps in the dark. Camera-based (vSLAM) navigation works well in lit environments and is better at identifying specific objects to avoid. Premium robots often combine both." },
    ],
  });

  await upsertArticle({
    title: "Best Wireless Gaming Headsets 2025",
    slug: "best-wireless-gaming-headsets-2025",
    description: "Cut the cord without cutting the audio quality. We test the best wireless gaming headsets for PC, PlayStation, and Xbox — from budget-friendly to flagship.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&q=80",
    categoryId: cats["gaming"],
    products: [
      { product: hyperX, rank: 1, notes: "Best wireless gaming headset — 300-hour battery is unmatched" },
    ],
    faqs: [
      { question: "Is 2.4GHz better than Bluetooth for gaming?", answer: "Yes. 2.4GHz wireless has lower latency (~1–2ms) compared to Bluetooth (~50–100ms), making it far better for fast-paced gaming. Use Bluetooth for casual music and calls." },
      { question: "What headset does the average pro gamer use?", answer: "Most pro esports players use wired headsets for zero latency, with popular brands being SteelSeries, Sennheiser, and Beyerdynamic. For wireless, HyperX and Astro are common in streaming setups." },
    ],
  });

  await upsertArticle({
    title: "Best Tablets 2025 — iPad vs Android vs Amazon",
    slug: "best-tablets-2025",
    description: "Not sure whether to pick an iPad, Samsung Galaxy Tab, or Amazon Fire? We compare the best tablets across all price ranges to help you make the right choice.",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=1200&q=80",
    categoryId: cats["electronics"],
    products: [
      { product: ipadAir,    rank: 1, notes: "Best overall tablet — M2 performance sets it apart" },
      { product: samsungTab, rank: 2, notes: "Best Android tablet — S Pen included and great value" },
    ],
    faqs: [
      { question: "iPad or Samsung tablet — which is better?", answer: "The iPad is better if you're in the Apple ecosystem or want the best app optimization and performance. Samsung tablets offer more flexibility, better multitasking with DeX mode, and come with the S Pen included." },
      { question: "Do tablets replace laptops?", answer: "For casual use like browsing, streaming, and light productivity, yes. For heavy tasks like software development, video editing, or gaming, a laptop is still better. The iPad with a keyboard is the closest to a laptop alternative." },
    ],
  });

  await upsertArticle({
    title: "Best Smart Home Devices 2025 — Build the Perfect Setup",
    slug: "best-smart-home-devices-2025",
    description: "Smart thermostats, lighting, doorbells, and speakers — we cover the best smart home devices that make your home more energy-efficient, secure, and convenient.",
    image: "https://images.unsplash.com/photo-1558002038-1055907df827?w=1200&q=80",
    categoryId: cats["smart-home"],
    products: [
      { product: nestThermostat, rank: 1, notes: "Best smart thermostat — pays for itself in energy savings" },
      { product: philipsHue,     rank: 2, notes: "Best smart lighting — 16 million colors and rock-solid reliability" },
      { product: ringDoorbell,   rank: 3, notes: "Best video doorbell — 3D motion detection and head-to-toe view" },
    ],
    faqs: [
      { question: "What smart home system should I choose?", answer: "For most people, Matter-compatible devices (which work across all platforms) are the best choice. Google Home, Amazon Alexa, and Apple HomeKit all support Matter now, so your devices work regardless of which ecosystem you prefer." },
      { question: "Does a smart thermostat really save money?", answer: "Yes. Nest claims up to 15% savings on heating and 12% on cooling. This typically pays back the cost of the device in 1–2 years, depending on your energy rates and usage patterns." },
    ],
  });

  await upsertArticle({
    title: "Best Coffee Makers 2025 — Espresso, Drip, and Pod",
    slug: "best-coffee-makers-2025",
    description: "From premium Nespresso pod machines to professional-grade drip brewers, we compare the best coffee makers for every budget and brewing style.",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&q=80",
    categoryId: cats["kitchen"],
    products: [
      { product: nespresso, rank: 1, notes: "Best pod coffee maker — fast, consistent, and easy to use" },
    ],
    faqs: [
      { question: "Which is better — pod machines or drip coffee makers?", answer: "Pod machines like Nespresso are more convenient, consistently good, and less waste-intensive with recycling programs. Drip machines are cheaper per cup and let you use any coffee. For espresso quality, a dedicated espresso machine beats both." },
      { question: "How do I descale my coffee maker?", answer: "Most modern machines alert you when descaling is needed. Use a citric acid descaler or the brand's recommended solution. Run it through a cleaning cycle, then flush with fresh water 2–3 times. Descale every 1–3 months depending on water hardness." },
    ],
  });

  await upsertArticle({
    title: "Best Home Gym Equipment 2025 — Build a Complete Home Gym",
    slug: "best-home-gym-equipment-2025",
    description: "You don't need a gym membership to get a great workout. We cover the best home gym equipment from adjustable dumbbells to indoor bikes to get you started.",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80",
    categoryId: cats["fitness-sports"],
    products: [
      { product: bowflex,    rank: 1, notes: "Best adjustable dumbbells — replaces an entire dumbbell rack" },
      { product: pelotonBike, rank: 2, notes: "Best indoor cycling bike — Peloton-compatible at half the price" },
    ],
    faqs: [
      { question: "What home gym equipment should I buy first?", answer: "Start with adjustable dumbbells and a pull-up bar — these cover the most exercises per dollar. Add a resistance band set and a yoga mat. Only invest in cardio equipment (bike, treadmill) once you've built a consistent routine." },
      { question: "Are adjustable dumbbells worth the high cost?", answer: "Yes. A full set of fixed dumbbells from 5–52.5 lbs would cost $600–$1,200+ and take up enormous space. Adjustable dumbbells do the same job for $400–$500 and fit in a corner." },
    ],
  });

  await upsertArticle({
    title: "Best Cordless Vacuums 2025 — Dyson vs Shark vs Roomba",
    slug: "best-cordless-vacuums-2025",
    description: "Is a $750 Dyson V15 worth it over a $300 Shark? We put the top cordless vacuums through deep-cleaning tests on carpet, hardwood, and pet hair to give you the definitive answer.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80",
    categoryId: cats["home-appliances"],
    products: [
      { product: dysonV15, rank: 1, notes: "Best cordless vacuum — laser detection and HEPA filtration justify the price" },
      { product: sharkIQ,  rank: 2, notes: "Best robot vacuum — self-emptying at a fraction of the Roomba s9+ price" },
    ],
    faqs: [
      { question: "Is Dyson worth the price?", answer: "For most households, yes. Dyson's superior suction, HEPA filtration, and build quality mean it outlasts cheaper alternatives. The V15 Detect's laser and particle sensor genuinely show when an area is clean. If budget is a concern, the Dyson V8 at $279 is an excellent entry point." },
      { question: "How long do Dyson batteries last?", answer: "Dyson cordless vacuum batteries typically last 3–5 years before noticeable capacity degradation. Replacement batteries cost $50–$90 and are easy to swap, extending the vacuum's life significantly." },
    ],
  });

  console.log("✅ Comparison articles seeded");

  // ── Reviews for top products ──────────────────────────────────────────────────
  const reviewData = [
    { productId: ninja.id, title: "Best kitchen purchase I've made", body: "I've had this air fryer for 8 months and use it every single day. The dehydrator function for making jerky is a game changer. Cleanup is a breeze — the basket literally wipes clean. Highly recommend for anyone on the fence.", rating: 5 },
    { productId: ninja.id, title: "Great air fryer for the price", body: "Compact enough for my small apartment kitchen. Makes perfect fries and chicken wings. The only thing I wish it had was a larger basket for when I cook for more than 2 people.", rating: 4 },
    { productId: ninja.id, title: "Does exactly what it promises", body: "Solid air fryer. Nothing flashy, just gets the job done well. Heats up fast and the food comes out crispy. Would buy again.", rating: 5 },
    { productId: cosori.id, title: "Love the app integration", body: "The VeSync app is surprisingly good — hundreds of recipes with step-by-step instructions. The 5.8 quart capacity is perfect for our family of 4. We make everything in this thing now — vegetables, chicken, salmon, even desserts.", rating: 5 },
    { productId: lg27.id, title: "Incredible monitor for the price", body: "Came from a 1080p 60Hz monitor and this thing blew my mind. Colors are so vibrant on the Nano IPS panel and 165Hz gaming is buttery smooth. Zero regrets on this purchase.", rating: 5 },
    { productId: lg27.id, title: "Excellent 1440p gaming experience", body: "G-Sync compatible works flawlessly with my RTX 4070. The Nano IPS makes a real difference for productivity too — I can see across the whole screen without color shift. Solid stand, easy setup.", rating: 5 },
    { productId: appleWatch.id, title: "The best smartwatch you can buy", body: "Series 10 is noticeably thinner than my old Series 7. The sleep apnea detection already flagged something for me — I'm now using a CPAP. That alone makes it worth every penny. Battery gets me through a full day.", rating: 5 },
    { productId: dysonV15.id, title: "Changed how I think about cleaning", body: "The laser is not a gimmick — it genuinely shows dust you'd never see otherwise. Vacuumed my 'clean' floor and was horrified at what it found. The particle counter going down to zero as you clean is oddly satisfying.", rating: 5 },
    { productId: nestThermostat.id, title: "Paid for itself in energy savings", body: "We've had it for 6 months and our gas bill is noticeably lower. It really does learn your schedule. The app is excellent. Installation was easy since we had a common wire. 100% worth the price.", rating: 5 },
    { productId: ipadAir.id, title: "Perfect tablet for students", body: "Using this for college alongside the Magic Keyboard and Apple Pencil Pro. Taking notes feels natural, the display is gorgeous, and M2 handles everything I throw at it including Procreate. Really happy with the upgrade from my old iPad.", rating: 5 },
    { productId: hyperX.id, title: "300 hours is real — this changed gaming headsets", body: "I charged this thing 6 weeks ago and it still says 60% battery. The 2.4GHz connection is rock solid with zero dropouts. Audio quality is excellent — clear separation, good bass, not muddy. Mic quality is the best I've used on a gaming headset.", rating: 5 },
    { productId: bowflex.id, title: "Best investment for home gym", body: "Sold my entire rack of fixed dumbbells and replaced it with these. The dial mechanism is quick and smooth. Build quality feels solid. Went from a cluttered garage to a clean setup. If you're building a home gym, these are non-negotiable.", rating: 5 },
  ];

  for (const r of reviewData) {
    await prisma.review.create({
      data: { ...r, verified: true, helpful: Math.floor(Math.random() * 40) + 5 },
    });
  }
  console.log("✅ Reviews seeded");

  // ── Site config ───────────────────────────────────────────────────────────────
  const configs = [
    { key: "site_name",    value: "BestPickPro" },
    { key: "site_tagline", value: "Expert reviews. Honest comparisons. Smart choices." },
    { key: "amazon_tag",   value: "bestpickpro-20" },
  ];
  for (const c of configs) {
    await prisma.siteConfig.upsert({ where: { key: c.key }, update: {}, create: c });
  }

  console.log("\n🎉 Seeding complete! Products: 28  |  Articles: 10  |  Reviews: 12");
}

main()
  .catch((e) => { console.error("❌ Seed error:", e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
