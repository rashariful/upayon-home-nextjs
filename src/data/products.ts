export type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  subCategory?: string;
  price: number;
  oldPrice?: number;
  unit: string;
  image: string;
  images?: string[];
  rating: number;
  reviews: number;
  stock: number;
  badge?: "new" | "hot" | "sale" | "best";
  description: string;
  createdAt: string;
};

const u = (id: string, w = 600, h = 600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

export const categories = [
  { id: "rice-grains", name: "Chal & Dal", icon: "Wheat", subs: ["Miniket", "Najirshail", "Basmati", "Mosur Dal", "Mug Dal", "Chola"] },
  { id: "spices", name: "Moshla & Holud", icon: "Flame", subs: ["Holud", "Morich", "Gorom Moshla", "Jira", "Dhone"] },
  { id: "oil-ghee", name: "Tel & Ghee", icon: "Droplet", subs: ["Soyabean Tel", "Sorisha Tel", "Ghee"] },
  { id: "dry-fish", name: "Shutki & Dry Goods", icon: "Fish", subs: ["Loitta Shutki", "Chingri Shutki", "Chepa Shutki"] },
  { id: "flour-sugar", name: "Atta, Suji & Chini", icon: "Cookie", subs: ["Atta", "Maida", "Suji", "Chini", "Lobon"] },
  { id: "snacks", name: "Biscuit & Mishti", icon: "Cookie", subs: ["Biscuits", "Chips", "Mishti"] },
  { id: "beverages", name: "Cha & Pana", icon: "Coffee", subs: ["Cha Pata", "Coffee", "Juice", "Soft Drinks"] },
  { id: "household", name: "Ghorua Shamogri", icon: "Sparkles", subs: ["Cleaning", "Laundry", "Personal Care"] },
];

export const products: Product[] = [
  // Chal (Rice)
  { id: "p1", name: "Premium Miniket Chal", slug: "miniket-chal", category: "rice-grains", subCategory: "Miniket", price: 380, oldPrice: 420, unit: "5 kg", image: u("photo-1586201375761-83865001e31c"), rating: 4.8, reviews: 320, stock: 80, badge: "best", description: "Premium polished Miniket rice — soft, fluffy and perfect for daily meals. Sourced directly from Naogaon mills.", createdAt: "2025-04-20" },
  { id: "p2", name: "Najirshail Chal", slug: "najirshail-chal", category: "rice-grains", subCategory: "Najirshail", price: 420, oldPrice: 470, unit: "5 kg", image: u("photo-1568347355280-d33fdf77d42a"), rating: 4.7, reviews: 245, stock: 60, badge: "sale", description: "Fragrant medium-grain Najirshail rice — Bangladesh's beloved daily staple.", createdAt: "2025-04-18" },
  { id: "p3", name: "Aged Basmati Chal", slug: "basmati-chal", category: "rice-grains", subCategory: "Basmati", price: 680, unit: "5 kg", image: u("photo-1626078297082-edd6e753b06e"), rating: 4.9, reviews: 420, stock: 50, badge: "best", description: "Long-grain aged basmati — perfect for biryani, polao and special occasions.", createdAt: "2025-03-10" },

  // Dal (Lentils)
  { id: "p4", name: "Mosur Dal (Red Lentil)", slug: "mosur-dal", category: "rice-grains", subCategory: "Mosur Dal", price: 145, oldPrice: 165, unit: "1 kg", image: u("photo-1515543904379-3d757afe72e4"), rating: 4.7, reviews: 188, stock: 120, badge: "sale", description: "Premium Mosur dal — split red lentils, fast-cooking and rich in protein.", createdAt: "2025-04-22" },
  { id: "p5", name: "Mug Dal (Yellow Moong)", slug: "mug-dal", category: "rice-grains", subCategory: "Mug Dal", price: 165, unit: "1 kg", image: u("photo-1599909366516-6c8b0d5b1e3a"), rating: 4.6, reviews: 96, stock: 90, description: "Hulled & split Mug dal — light, easy to digest and perfect for khichuri.", createdAt: "2025-04-21" },
  { id: "p6", name: "Chola Boot (Chickpeas)", slug: "chola-boot", category: "rice-grains", subCategory: "Chola", price: 130, unit: "1 kg", image: u("photo-1505253716362-afaea1d3d1af"), rating: 4.5, reviews: 74, stock: 80, badge: "new", description: "Whole chickpeas — perfect for chola, salad and iftar.", createdAt: "2025-04-25" },

  // Spices
  { id: "p7", name: "Pure Holud Guro (Turmeric)", slug: "holud-guro", category: "spices", subCategory: "Holud", price: 180, oldPrice: 220, unit: "500 g", image: u("photo-1615485925600-97237c4fc1ec"), rating: 4.9, reviews: 410, stock: 150, badge: "hot", description: "Stone-ground pure holud guro — bright color, rich aroma, no artificial color.", createdAt: "2025-04-15" },
  { id: "p8", name: "Lal Morich Guro (Chili Powder)", slug: "morich-guro", category: "spices", subCategory: "Morich", price: 220, unit: "500 g", image: u("photo-1599909533730-1d6d8b2e0f5a"), rating: 4.7, reviews: 256, stock: 130, badge: "hot", description: "Hand-ground red chili powder with deep color and bold heat.", createdAt: "2025-04-12" },
  { id: "p9", name: "Gorom Moshla Mix", slug: "gorom-moshla", category: "spices", subCategory: "Gorom Moshla", price: 150, oldPrice: 180, unit: "200 g", image: u("photo-1596040033229-a9821ebd058d"), rating: 4.8, reviews: 192, stock: 100, badge: "best", description: "Hand-blended gorom moshla with elach, daruchini, lobongo and gol morich.", createdAt: "2025-03-05" },
  { id: "p10", name: "Jira Guro (Cumin)", slug: "jira-guro", category: "spices", subCategory: "Jira", price: 280, unit: "200 g", image: u("photo-1596496050755-c923e73e42e2"), rating: 4.7, reviews: 110, stock: 80, badge: "new", description: "Roasted & ground jira powder — earthy and aromatic.", createdAt: "2025-04-24" },
  { id: "p11", name: "Dhone Guro (Coriander)", slug: "dhone-guro", category: "spices", subCategory: "Dhone", price: 140, unit: "200 g", image: u("photo-1599909533730-1d6d8b2e0f5a"), rating: 4.6, reviews: 88, stock: 100, description: "Freshly ground dhone — the backbone of every curry.", createdAt: "2025-04-19" },

  // Oil & Ghee
  { id: "p12", name: "Sorisha Tel (Mustard Oil)", slug: "sorisha-tel", category: "oil-ghee", subCategory: "Sorisha Tel", price: 340, oldPrice: 390, unit: "1 L", image: u("photo-1474979266404-7eaacbcd87c5"), rating: 4.9, reviews: 380, stock: 90, badge: "sale", description: "Pure cold-pressed kachi ghani sorisha tel — sharp pungency, the soul of Bengali cooking.", createdAt: "2025-03-30" },
  { id: "p13", name: "Soyabean Tel (Refined)", slug: "soyabean-tel", category: "oil-ghee", subCategory: "Soyabean Tel", price: 175, unit: "1 L", image: u("photo-1556909114-f6e7ad7d3136"), rating: 4.5, reviews: 220, stock: 200, description: "Refined soyabean oil for everyday cooking and frying.", createdAt: "2025-04-15" },
  { id: "p14", name: "Pure Cow Ghee", slug: "cow-ghee", category: "oil-ghee", subCategory: "Ghee", price: 980, oldPrice: 1100, unit: "500 ml", image: u("photo-1631452180519-c014fe946bc7"), rating: 4.9, reviews: 312, stock: 40, badge: "best", description: "Traditionally clarified pure cow ghee — golden, aromatic and slow-cooked.", createdAt: "2025-02-15" },

  // Dry Fish (Shutki)
  { id: "p15", name: "Loitta Shutki (Bombay Duck)", slug: "loitta-shutki", category: "dry-fish", subCategory: "Loitta Shutki", price: 850, oldPrice: 950, unit: "500 g", image: u("photo-1535473895227-bdecb20fb157"), rating: 4.7, reviews: 142, stock: 25, badge: "hot", description: "Premium sun-dried Loitta shutki from Cox's Bazar — clean, sorted and ready to cook.", createdAt: "2025-04-20" },
  { id: "p16", name: "Chingri Shutki (Dry Shrimp)", slug: "chingri-shutki", category: "dry-fish", subCategory: "Chingri Shutki", price: 1450, unit: "500 g", image: u("photo-1565299585323-38d6b0865b47"), rating: 4.8, reviews: 98, stock: 18, badge: "best", description: "Hand-picked dried shrimp — adds incredible umami to any bharta or curry.", createdAt: "2025-04-10" },
  { id: "p17", name: "Chepa Shutki (Fermented)", slug: "chepa-shutki", category: "dry-fish", subCategory: "Chepa Shutki", price: 680, unit: "250 g", image: u("photo-1559339352-11d035aa65de"), rating: 4.5, reviews: 56, stock: 30, badge: "new", description: "Authentic Mymensingh-style chepa shutki — strong flavor, traditional taste.", createdAt: "2025-04-23" },

  // Flour, Sugar
  { id: "p18", name: "Atta (Whole Wheat Flour)", slug: "atta", category: "flour-sugar", subCategory: "Atta", price: 320, oldPrice: 360, unit: "5 kg", image: u("photo-1568718247028-d59c520fc55a"), rating: 4.6, reviews: 165, stock: 100, badge: "sale", description: "Stone-ground whole wheat atta — soft rotis every time.", createdAt: "2025-04-14" },
  { id: "p19", name: "Suji (Semolina)", slug: "suji", category: "flour-sugar", subCategory: "Suji", price: 95, unit: "1 kg", image: u("photo-1610725664285-7c57e6eeac3f"), rating: 4.5, reviews: 78, stock: 80, description: "Fine suji — perfect for halwa, payesh and breakfast.", createdAt: "2025-04-16" },
  { id: "p20", name: "White Chini (Sugar)", slug: "chini", category: "flour-sugar", subCategory: "Chini", price: 135, unit: "1 kg", image: u("photo-1581441363689-1f3c3c414635"), rating: 4.4, reviews: 92, stock: 200, description: "Pure refined white sugar — clean and consistent.", createdAt: "2025-04-17" },
  { id: "p21", name: "Iodized Lobon (Salt)", slug: "lobon", category: "flour-sugar", subCategory: "Lobon", price: 45, unit: "1 kg", image: u("photo-1584255014406-2a68ea38e48c"), rating: 4.6, reviews: 58, stock: 250, description: "Refined iodized salt for daily use.", createdAt: "2025-04-18" },

  // Beverages
  { id: "p22", name: "Premium Cha Pata (Tea)", slug: "cha-pata", category: "beverages", subCategory: "Cha Pata", price: 380, oldPrice: 450, unit: "500 g", image: u("photo-1597481499750-3e6b22637e12"), rating: 4.9, reviews: 267, stock: 65, badge: "best", description: "Sylheti CTC black tea — strong color, bold flavor, perfect for dudh-cha.", createdAt: "2025-02-20" },

  // Snacks
  { id: "p23", name: "Rasgulla Sweet Box", slug: "rasgulla", category: "snacks", subCategory: "Mishti", price: 350, unit: "1 kg", image: u("photo-1571197119282-7c4e2cc04bb3"), rating: 4.7, reviews: 178, stock: 30, badge: "new", description: "Soft, syrupy rasgulla — Bengal's most beloved sweet.", createdAt: "2025-04-23" },
  { id: "p24", name: "Mixed Biscuit Pack", slug: "biscuit-pack", category: "snacks", subCategory: "Biscuits", price: 220, unit: "Family Pack", image: u("photo-1558961363-fa8fdf82db35"), rating: 4.5, reviews: 134, stock: 90, description: "Assorted local biscuits — tea-time favorite.", createdAt: "2025-04-19" },

  // Household
  { id: "p25", name: "Detergent Powder", slug: "detergent-powder", category: "household", subCategory: "Laundry", price: 320, oldPrice: 380, unit: "2 kg", image: u("photo-1583947215259-38e31be8751f"), rating: 4.4, reviews: 56, stock: 65, badge: "sale", description: "Powerful stain-fighting detergent for everyday laundry.", createdAt: "2025-04-10" },
];

export const getProduct = (id: string) => products.find((p) => p.id === id);
export const getRelated = (p: Product, n = 4) =>
  products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, n);
