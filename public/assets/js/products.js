/* ==========================================================================
   VOLTEDGE — product catalogue
   --------------------------------------------------------------------------
   Add, remove or edit products here. Each object supports:
     id, name, category, price, oldPrice, rating, reviews
     images: 3–5 CDN URLs (first image is the card + gallery hero)
     variants: { colors:[{name,hex}], storage?:[...], priceDelta?:{label:amount} }
     highlights: 3–4 short chips
     specs: any label/value pairs (shown in the spec table + compare)
     description, badge ("Hot" | "New" | "Deal" | ""), stock, featured, deal
     inBox: icon-friendly list shown on the product page
   Categories must stay one of:
     Smartphone • Smartwatch • Audio • Power • Accessories • Smart Home
   ========================================================================== */

const PRODUCTS = [
  /* ---------------------------------------------------------------- phones */
  {
    id: "vortex-x1-pro",
    name: "Vortex X1 Pro 5G",
    category: "Smartphone",
    price: 124999,
    oldPrice: 139999,
    rating: 4.9,
    reviews: 214,
    images: [
      "https://images.pexels.com/photos/7989741/pexels-photo-7989741.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/17249214/pexels-photo-17249214.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/5878303/pexels-photo-5878303.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Midnight", hex: "#10131C" },
        { name: "Titanium Cyan", hex: "#4E8C99" },
        { name: "Lunar Silver", hex: "#C9CCD3" }
      ],
      storage: ["256GB", "512GB", "1TB"],
      priceDelta: { "256GB": 0, "512GB": 12000, "1TB": 28000 }
    },
    highlights: ["144Hz LTPO AMOLED", "100W fast charge", "IP68", "5G + Wi-Fi 7"],
    specs: {
      display: '6.78" LTPO AMOLED, 144Hz, 1.5K',
      chipset: "Octa-core 4nm, up to 3.3GHz",
      camera: "50MP OIS + 12MP ultrawide + 10MP 3× tele",
      battery: "5,400mAh silicon-carbon",
      charging: "100W wired · 50W wireless",
      connectivity: "5G, Wi-Fi 7, BT 5.4, NFC",
      waterResistance: "IP68",
      warranty: "12 months official warranty",
      weight: "206g"
    },
    description:
      "A 6.78-inch LTPO panel that drops to 1Hz when you stop scrolling, a silicon-carbon cell that fills in 24 minutes, and a camera stack tuned for Dhaka's neon nights. This is the one we hand to people who say “I want the best one”.",
    badge: "Hot",
    stock: 8,
    featured: true,
    deal: true,
    inBox: ["X1 Pro handset", "100W charger", "USB-C to C cable", "Clear case", "SIM tool"]
  },
  {
    id: "vortex-air-5g",
    name: "Vortex Air 5G",
    category: "Smartphone",
    price: 42500,
    oldPrice: 47900,
    rating: 4.7,
    reviews: 168,
    images: [
      "https://images.pexels.com/photos/30353222/pexels-photo-30353222.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/14713022/pexels-photo-14713022.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/25839644/pexels-photo-25839644.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/33632614/pexels-photo-33632614.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Graphite", hex: "#2A2E38" },
        { name: "Glacier Blue", hex: "#7FB4C9" },
        { name: "Mint", hex: "#9FD6C4" }
      ],
      storage: ["128GB", "256GB"],
      priceDelta: { "128GB": 0, "256GB": 3000 }
    },
    highlights: ["64MP OIS camera", "120Hz AMOLED", "5,000mAh", "45W charge"],
    specs: {
      display: '6.5" AMOLED, 120Hz, FHD+',
      chipset: "Octa-core 2.4GHz",
      camera: "64MP OIS + 8MP ultrawide · 16MP front",
      battery: "5,000mAh",
      charging: "45W wired",
      connectivity: "5G, Wi-Fi 6, BT 5.2",
      waterResistance: "IP54",
      warranty: "12 months official warranty",
      weight: "189g"
    },
    description:
      "The sweet spot for most people: a flagship-grade main camera, 5G, and a 5,000mAh battery that survives a full day of ride-share apps and reels. Light enough for one hand, fast enough for three years.",
    badge: "New",
    stock: 23,
    featured: true,
    deal: false,
    inBox: ["Air 5G handset", "45W charger", "USB-C cable", "Clear case", "SIM tool"]
  },
  {
    id: "vortex-neo-12",
    name: "Vortex Neo 12",
    category: "Smartphone",
    price: 18999,
    oldPrice: 21500,
    rating: 4.5,
    reviews: 402,
    images: [
      "https://images.pexels.com/photos/32912307/pexels-photo-32912307.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/33632614/pexels-photo-33632614.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/5878303/pexels-photo-5878303.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Twilight", hex: "#1C2130" },
        { name: "Aqua", hex: "#4FD1C5" },
        { name: "Sand", hex: "#D8C3A5" }
      ],
      storage: ["128GB"],
      priceDelta: { "128GB": 0 }
    },
    highlights: ["90Hz screen", "5,000mAh", "33W charge", "Dual SIM + SD"],
    specs: {
      display: '6.6" IPS LCD, 90Hz, HD+',
      chipset: "Octa-core 2.0GHz",
      camera: "50MP + 2MP depth · 8MP front",
      battery: "5,000mAh",
      charging: "33W wired",
      connectivity: "4G, Wi-Fi 5, BT 5.0",
      waterResistance: "IP52",
      warranty: "12 months official warranty",
      weight: "198g"
    },
    description:
      "A no-drama 4G phone for calls, bKash, Facebook and YouTube. Big battery, loud speaker, and a screen that stays readable in the sun. The one you buy for a parent and never hear about again — in a good way.",
    badge: "Deal",
    stock: 34,
    featured: false,
    deal: true,
    inBox: ["Neo 12 handset", "33W charger", "USB-C cable", "Clear case", "SIM tool"]
  },

  /* ------------------------------------------------------------ smartwatch */
  {
    id: "pulse-s9",
    name: "Pulse S9 Smartwatch",
    category: "Smartwatch",
    price: 28900,
    oldPrice: 32500,
    rating: 4.8,
    reviews: 96,
    images: [
      "https://images.pexels.com/photos/18078946/pexels-photo-18078946.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/18078988/pexels-photo-18078988.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/18662969/pexels-photo-18662969.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/18078985/pexels-photo-18078985.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Carbon", hex: "#1A1D24" },
        { name: "Silver", hex: "#C6C9D0" },
        { name: "Rose", hex: "#D9A2A8" }
      ]
    },
    highlights: ["Always-on AMOLED", "ECG + SpO2", "12-day battery", "5ATM + IP68"],
    specs: {
      display: '1.43" AMOLED, 466×466, always-on',
      sensors: "Heart rate, SpO2, ECG, skin temperature",
      battery: "Up to 12 days typical use",
      charging: "Magnetic pogo, 0–100% in 75 min",
      connectivity: "BT 5.3, dual-band GPS",
      waterResistance: "5ATM + IP68",
      compatibility: "Android 9+ / iOS 14+",
      warranty: "12 months official warranty",
      weight: "38g"
    },
    description:
      "A 1.43-inch AMOLED that stays on, ECG and SpO2 in the sensors, and twelve days between charges with normal use. Built for people who want the data without charging another device every night.",
    badge: "Deal",
    stock: 14,
    featured: true,
    deal: true,
    inBox: ["Pulse S9", "Magnetic charging cable", "Extra strap", "Quick start guide"]
  },
  {
    id: "pulse-active-2",
    name: "Pulse Active 2",
    category: "Smartwatch",
    price: 9990,
    oldPrice: 12500,
    rating: 4.5,
    reviews: 311,
    images: [
      "https://images.pexels.com/photos/13598510/pexels-photo-13598510.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/13598511/pexels-photo-13598511.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/5081914/pexels-photo-5081914.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/437038/pexels-photo-437038.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Black", hex: "#14161C" },
        { name: "Ocean Blue", hex: "#2E5B8A" },
        { name: "Sand", hex: "#D6C4A8" }
      ]
    },
    highlights: ["10-day battery", "SpO2 + sleep", "5ATM", "100+ watch faces"],
    specs: {
      display: '1.69" TFT LCD, 240×280',
      sensors: "Heart rate, SpO2, sleep, step",
      battery: "Up to 10 days typical use",
      charging: "Magnetic pogo",
      connectivity: "BT 5.0, GPS",
      waterResistance: "5ATM",
      compatibility: "Android 8+ / iOS 12+",
      warranty: "12 months official warranty",
      weight: "42g"
    },
    description:
      "The essentials done properly: heart rate, SpO2, sleep, ten days of battery and 5ATM water resistance for the pool. Pairs with Android and iPhone, no account needed to start.",
    badge: "Deal",
    stock: 47,
    featured: false,
    deal: true,
    inBox: ["Pulse Active 2", "Charging cable", "Quick start guide"]
  },
  {
    id: "pulse-ultra-46",
    name: "Pulse Ultra 46",
    category: "Smartwatch",
    price: 38500,
    oldPrice: 0,
    rating: 4.9,
    reviews: 58,
    images: [
      "https://images.pexels.com/photos/30707908/pexels-photo-30707908.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/1334602/pexels-photo-1334602.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/437038/pexels-photo-437038.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/18662969/pexels-photo-18662969.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Titanium", hex: "#8A8F96" },
        { name: "Black", hex: "#15181F" }
      ]
    },
    highlights: ["Sapphire glass", "10ATM", "14-day battery", "Dual-band GPS"],
    specs: {
      display: '1.5" LTPO AMOLED, sapphire crystal',
      sensors: "Heart rate, ECG, SpO2, altimeter, compass",
      battery: "Up to 14 days smart mode / 30 days saver",
      charging: "Magnetic, 0–100% in 90 min",
      connectivity: "BT 5.4, dual-band GPS, optional LTE",
      waterResistance: "10ATM + MIL-STD-810H",
      compatibility: "Android 9+ / iOS 14+",
      warranty: "12 months official warranty",
      weight: "61g"
    },
    description:
      "Sapphire glass, a titanium bezel and 10ATM — the watch for Cox's Bazar surf, Sundarbans treks and everything between. Charges in ninety minutes and runs two weeks in smart mode.",
    badge: "New",
    stock: 6,
    featured: true,
    deal: false,
    inBox: ["Pulse Ultra 46", "Magnetic charging cable", "Titanium buckle strap", "Guide"]
  },

  /* ----------------------------------------------------------------- audio */
  {
    id: "echopods-pro-3",
    name: "EchoPods Pro 3 ANC",
    category: "Audio",
    price: 16900,
    oldPrice: 19900,
    rating: 4.8,
    reviews: 187,
    images: [
      "https://images.pexels.com/photos/3585797/pexels-photo-3585797.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/35599935/pexels-photo-35599935.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/16703772/pexels-photo-16703772.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/37893956/pexels-photo-37893956.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Midnight", hex: "#12151C" },
        { name: "Ivory", hex: "#E9E4DA" }
      ]
    },
    highlights: ["42dB hybrid ANC", "32h with case", "Multipoint", "Wireless charging"],
    specs: {
      driver: "11mm dynamic + planar tweeter",
      anc: "Up to 42dB hybrid ANC",
      battery: "8h buds · 32h with case",
      charging: "USB-C + Qi wireless · 10 min = 3h",
      connectivity: "BT 5.4, multipoint",
      waterResistance: "IPX5 buds · IPX4 case",
      warranty: "12 months official warranty",
      weight: "4.8g per bud"
    },
    description:
      "42dB of hybrid ANC, a planar tweeter for detail, and 32 hours in the case. Multipoint keeps your laptop and phone connected at once, so a call never means digging through settings.",
    badge: "Deal",
    stock: 21,
    featured: true,
    deal: true,
    inBox: ["EchoPods Pro 3", "Wireless charging case", "USB-C cable", "Ear tips S/M/L"]
  },
  {
    id: "echopods-air",
    name: "EchoPods Air",
    category: "Audio",
    price: 6490,
    oldPrice: 7990,
    rating: 4.4,
    reviews: 520,
    images: [
      "https://images.pexels.com/photos/30981655/pexels-photo-30981655.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/35599938/pexels-photo-35599938.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/10104891/pexels-photo-10104891.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/35599935/pexels-photo-35599935.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Cloud White", hex: "#EDEAE4" },
        { name: "Ink Black", hex: "#16181E" },
        { name: "Mint", hex: "#9FD6C4" }
      ]
    },
    highlights: ["28dB ANC", "24h with case", "Low-latency mode", "IPX4"],
    specs: {
      driver: "13mm dynamic",
      anc: "Up to 28dB ANC",
      battery: "6h buds · 24h with case",
      charging: "USB-C",
      connectivity: "BT 5.3",
      waterResistance: "IPX4",
      warranty: "12 months official warranty",
      weight: "4.2g per bud"
    },
    description:
      "Light, secure and loud enough for the bus. 28dB ANC, 24 hours with the case, and a low-latency mode for PUBG nights. The earbuds you can lose without ruining your month.",
    badge: "",
    stock: 58,
    featured: true,
    deal: false,
    inBox: ["EchoPods Air", "Charging case", "USB-C cable", "Ear tips S/M/L"]
  },
  {
    id: "sonicwave-studio-anc",
    name: "SonicWave Studio ANC",
    category: "Audio",
    price: 21500,
    oldPrice: 24900,
    rating: 4.9,
    reviews: 74,
    images: [
      "https://images.pexels.com/photos/11398246/pexels-photo-11398246.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/30563921/pexels-photo-30563921.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/29377913/pexels-photo-29377913.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/3721941/pexels-photo-3721941.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Black", hex: "#101218" },
        { name: "Violet", hex: "#6D5BD0" }
      ]
    },
    highlights: ["45dB ANC", "60h battery", "LDAC", "Memory-foam cups"],
    specs: {
      driver: "40mm dynamic",
      anc: "Up to 45dB hybrid ANC",
      battery: "60h (ANC off) · 40h (ANC on)",
      charging: "USB-C · 15 min = 8h",
      connectivity: "BT 5.4, LDAC, multipoint",
      waterResistance: "IPX4",
      warranty: "12 months official warranty",
      weight: "268g"
    },
    description:
      "40mm drivers, 45dB ANC and 60 hours per charge — with LDAC for people who actually hear the difference. Memory-foam cups that stay comfortable through a full workday and a long flight.",
    badge: "Hot",
    stock: 9,
    featured: true,
    deal: true,
    inBox: ["SonicWave Studio", "Hard travel case", "USB-C cable", "3.5mm audio cable"]
  },
  {
    id: "boombox-mini",
    name: "BoomBox Mini 20W",
    category: "Audio",
    price: 7900,
    oldPrice: 0,
    rating: 4.6,
    reviews: 143,
    images: [
      "https://images.pexels.com/photos/31748137/pexels-photo-31748137.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/4790255/pexels-photo-4790255.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/14309808/pexels-photo-14309808.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/18542243/pexels-photo-18542243.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Slate", hex: "#2C313A" },
        { name: "Coral", hex: "#E86F5E" }
      ]
    },
    highlights: ["20W stereo", "18h battery", "IPX7", "AUX + microSD"],
    specs: {
      output: "20W stereo (2 × 10W)",
      battery: "5,000mAh · up to 18h",
      charging: "USB-C",
      connectivity: "BT 5.3, AUX, microSD",
      waterResistance: "IPX7",
      warranty: "12 months official warranty",
      weight: "540g"
    },
    description:
      "20W of stereo in something that fits a backpack side pocket. IPX7 so it can sit by the pool, 18 hours of playback, and a strap that clips to a rickshaw frame if that's your thing.",
    badge: "New",
    stock: 31,
    featured: true,
    deal: false,
    inBox: ["BoomBox Mini", "USB-C cable", "Carry strap", "Quick start guide"]
  },

  /* ----------------------------------------------------------------- power */
  {
    id: "voltcore-20k",
    name: "VoltCore 20K · 65W",
    category: "Power",
    price: 4290,
    oldPrice: 5200,
    rating: 4.7,
    reviews: 268,
    images: [
      "https://images.pexels.com/photos/5948349/pexels-photo-5948349.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/10104284/pexels-photo-10104284.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/10104283/pexels-photo-10104283.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/10104281/pexels-photo-10104281.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Graphite", hex: "#252A33" },
        { name: "Electric Cyan", hex: "#22D3EE" }
      ]
    },
    highlights: ["65W USB-C PD", "20,000mAh", "Digital display", "Charges laptops"],
    specs: {
      capacity: "20,000mAh / 74Wh",
      output: "65W USB-C PD + 22.5W USB-A",
      input: "60W USB-C",
      ports: "2 × USB-C, 1 × USB-A",
      features: "Digital percentage display, pass-through",
      warranty: "12 months official warranty",
      weight: "438g"
    },
    description:
      "65W USB-C PD charges a laptop, a phone and earbuds without an adapter bag. The percentage display tells you exactly what's left, and 20,000mAh gets a flagship through two full days.",
    badge: "Deal",
    stock: 40,
    featured: true,
    deal: true,
    inBox: ["VoltCore 20K", "USB-C to C cable", "Travel pouch", "Manual"]
  },
  {
    id: "voltcore-slim-10k",
    name: "VoltCore Slim 10K",
    category: "Power",
    price: 2690,
    oldPrice: 3200,
    rating: 4.5,
    reviews: 198,
    images: [
      "https://images.pexels.com/photos/10104285/pexels-photo-10104285.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/10104318/pexels-photo-10104318.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/38354917/pexels-photo-38354917.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/10104281/pexels-photo-10104281.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Black", hex: "#171A21" },
        { name: "White", hex: "#E8E6E1" }
      ]
    },
    highlights: ["22.5W fast charge", "14mm thin", "10,000mAh", "USB-C + USB-A"],
    specs: {
      capacity: "10,000mAh / 37Wh",
      output: "22.5W USB-C PD + 22.5W USB-A",
      input: "18W USB-C",
      ports: "1 × USB-C, 1 × USB-A",
      features: "Pocket size, 14mm profile",
      warranty: "12 months official warranty",
      weight: "218g"
    },
    description:
      "10,000mAh and 14mm thin — the power bank that lives in your jacket pocket and never gets left at home. 22.5W fast charge gives a 50% top-up in half an hour.",
    badge: "",
    stock: 62,
    featured: false,
    deal: false,
    inBox: ["VoltCore Slim", "USB-C cable", "Manual"]
  },
  {
    id: "voltcore-solar-20k",
    name: "VoltCore Solar 20K",
    category: "Power",
    price: 5600,
    oldPrice: 6400,
    rating: 4.4,
    reviews: 61,
    images: [
      "https://images.pexels.com/photos/518530/pexels-photo-518530.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/3921695/pexels-photo-3921695.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/10104284/pexels-photo-10104284.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Forest", hex: "#33503F" },
        { name: "Black", hex: "#1B1E24" }
      ]
    },
    highlights: ["5W solar panel", "IP65", "Built-in light", "3 outputs"],
    specs: {
      capacity: "20,000mAh / 74Wh",
      output: "22.5W USB-C + 2 × USB-A",
      input: "USB-C + 5W solar",
      ports: "1 × USB-C, 2 × USB-A",
      features: "Solar top-up, flashlight, IP65",
      warranty: "12 months official warranty",
      weight: "512g"
    },
    description:
      "A 20,000mAh pack with a 5W solar panel for Cox's Bazar, Sajek and load-shedding season. IP65 body, two USB-A ports and one USB-C, plus a built-in flashlight for the walk home.",
    badge: "New",
    stock: 11,
    featured: true,
    deal: false,
    inBox: ["VoltCore Solar", "USB-C cable", "Carabiner", "Manual"]
  },

  /* ----------------------------------------------------------- accessories */
  {
    id: "fluxline-100w",
    name: "Fluxline USB-C 100W Cable",
    category: "Accessories",
    price: 1190,
    oldPrice: 1450,
    rating: 4.8,
    reviews: 340,
    images: [
      "https://images.pexels.com/photos/6726749/pexels-photo-6726749.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/3921633/pexels-photo-3921633.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/3921695/pexels-photo-3921695.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/3921708/pexels-photo-3921708.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Black", hex: "#191C22" },
        { name: "Cyan", hex: "#22D3EE" }
      ],
      storage: ["1m", "2m"],
      priceDelta: { "1m": 0, "2m": 300 }
    },
    highlights: ["100W PD", "Braided nylon", "30,000-bend tested", "480Mbps data"],
    specs: {
      length: "1m or 2m",
      output: "100W USB-C PD 3.0",
      data: "480Mbps USB 2.0",
      build: "Braided nylon, aluminium housing",
      connectors: "USB-C to USB-C",
      warranty: "12 months official warranty",
      weight: "48g"
    },
    description:
      "Braided nylon, 100W USB-C PD and a connector that survives being yanked out of a laptop bag 30,000 times. Available in 1m for desk duty and 2m for the sofa.",
    badge: "Hot",
    stock: 120,
    featured: false,
    deal: true,
    inBox: ["Fluxline cable", "Velcro cable tie"]
  },
  {
    id: "halocharge-3in1",
    name: "HaloCharge 3-in-1 Pad",
    category: "Accessories",
    price: 5900,
    oldPrice: 0,
    rating: 4.6,
    reviews: 88,
    images: [
      "https://images.pexels.com/photos/5961044/pexels-photo-5961044.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/13570129/pexels-photo-13570129.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/13570128/pexels-photo-13570128.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/5083411/pexels-photo-5083411.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Black", hex: "#1A1D24" },
        { name: "Ivory", hex: "#EAE6DB" }
      ]
    },
    highlights: ["15W phone", "Watch + buds", "Magnetic align", "Foldable stand"],
    specs: {
      output: "15W phone + 5W buds + 3W watch",
      input: "USB-C 30W",
      compatibility: "Qi-enabled phones, watches, buds",
      features: "Magnetic alignment, foldable stand",
      warranty: "12 months official warranty",
      weight: "240g"
    },
    description:
      "One pad for phone, earbuds and watch. Magnetic alignment means you drop it, not aim it; the foldable stand turns it into a bedside clock. 15W to the phone, 5W to buds, 3W to watch.",
    badge: "New",
    stock: 18,
    featured: true,
    deal: false,
    inBox: ["HaloCharge pad", "30W USB-C adapter", "USB-C cable", "Guide"]
  },
  {
    id: "armorshell-case",
    name: "ArmorShell Aramid Case",
    category: "Accessories",
    price: 890,
    oldPrice: 1200,
    rating: 4.3,
    reviews: 610,
    images: [
      "https://images.pexels.com/photos/18357980/pexels-photo-18357980.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/1670768/pexels-photo-1670768.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/18403793/pexels-photo-18403793.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Graphite", hex: "#2B2F36" },
        { name: "Sand", hex: "#C7B49A" },
        { name: "Clear", hex: "#DCE3E8" }
      ],
      storage: ['6.1"', '6.7"'],
      priceDelta: { '6.1"': 0, '6.7"': 100 }
    },
    highlights: ["3m drop tested", "MagSafe ring", "Aramid fibre", "Raised camera lip"],
    specs: {
      material: "Aramid fibre + TPU bumper",
      drop: "3m MIL-STD-810G tested",
      features: "MagSafe ring, raised camera lip, tactile buttons",
      thickness: "1.2mm",
      warranty: "6 months replacement",
      weight: "32g"
    },
    description:
      "Aramid fibre with a TPU bumper and a raised lip around the camera. Three-metre drop tested, MagSafe ring built in, and a texture that doesn't turn into a bar of soap in Dhaka humidity.",
    badge: "Deal",
    stock: 200,
    featured: false,
    deal: true,
    inBox: ["ArmorShell case"]
  },

  /* ------------------------------------------------------------ smart home */
  {
    id: "echosphere-mini",
    name: "EchoSphere Mini Speaker",
    category: "Smart Home",
    price: 6900,
    oldPrice: 8500,
    rating: 4.7,
    reviews: 152,
    images: [
      "https://images.pexels.com/photos/14309806/pexels-photo-14309806.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/14309809/pexels-photo-14309809.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/14309805/pexels-photo-14309805.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/14309808/pexels-photo-14309808.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "Charcoal", hex: "#24272E" },
        { name: "Mist", hex: "#C8CDD4" }
      ]
    },
    highlights: ["360° sound", "Multi-room", "Wi-Fi + BT", "Touch controls"],
    specs: {
      speaker: '1.7" full-range, 360° radiator',
      assistant: "Work with Alexa & Google via app",
      connectivity: "Wi-Fi 2.4/5GHz, BT 5.0",
      power: "USB-C, 12W adapter included",
      features: "Multi-room audio, touch controls, mic mute",
      warranty: "12 months official warranty",
      weight: "340g"
    },
    description:
      "360° sound in a puck that fits on a shelf. Multi-room audio, touch controls and a microphone that hears you over the ceiling fan. Set up in the app, then mostly forget it.",
    badge: "Deal",
    stock: 19,
    featured: true,
    deal: true,
    inBox: ["EchoSphere Mini", "12W USB-C adapter", "USB-C cable", "Guide"]
  },
  {
    id: "lumen-smart-bulb",
    name: "Lumen Smart Bulb RGB",
    category: "Smart Home",
    price: 1490,
    oldPrice: 1900,
    rating: 4.5,
    reviews: 276,
    images: [
      "https://images.pexels.com/photos/28940484/pexels-photo-28940484.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/20943579/pexels-photo-20943579.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/20701001/pexels-photo-20701001.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/20169858/pexels-photo-20169858.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "RGB", hex: "#8B5CF6" },
        { name: "Warm White", hex: "#FFD9A0" }
      ],
      storage: ["Single", "Pack of 2", "Pack of 4"],
      priceDelta: { Single: 0, "Pack of 2": 1200, "Pack of 4": 2200 }
    },
    highlights: ["16M colours", "800 lumens", "Voice control", "Schedules"],
    specs: {
      brightness: "800 lumens (9W)",
      colors: "16M RGB + tunable white 2700–6500K",
      connectivity: "Wi-Fi 2.4GHz",
      app: "Voice + app control, schedules, scenes",
      lifespan: "25,000 hours",
      warranty: "12 months official warranty",
      weight: "120g"
    },
    description:
      "16 million colours, tunable white from 2700K to 6500K, and schedules that actually stick. 800 lumens — bright enough for a reading corner, warm enough for dinner.",
    badge: "",
    stock: 88,
    featured: true,
    deal: true,
    inBox: ["Lumen smart bulb", "Quick start guide"]
  },
  {
    id: "sentinel-cam-2k",
    name: "Sentinel Cam 2K",
    category: "Smart Home",
    price: 4990,
    oldPrice: 6200,
    rating: 4.6,
    reviews: 97,
    images: [
      "https://images.pexels.com/photos/16423102/pexels-photo-16423102.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/4059469/pexels-photo-4059469.jpeg?auto=compress&cs=tinysrgb&w=900",
      "https://images.pexels.com/photos/10233086/pexels-photo-10233086.jpeg?auto=compress&cs=tinysrgb&w=900"
    ],
    variants: {
      colors: [
        { name: "White", hex: "#E7E7E4" },
        { name: "Black", hex: "#191C22" }
      ],
      storage: ["No card", "32GB card", "64GB card"],
      priceDelta: { "No card": 0, "32GB card": 650, "64GB card": 1100 }
    },
    highlights: ["2K QHD", "Colour night vision", "2-way audio", "Privacy shutter"],
    specs: {
      resolution: "2K QHD 2560×1440, 20fps",
      nightVision: "Full-colour night vision up to 10m",
      connectivity: "Wi-Fi 2.4GHz",
      storage: "microSD up to 128GB + optional cloud",
      features: "Motion alerts, 2-way audio, privacy shutter",
      warranty: "12 months official warranty",
      weight: "210g"
    },
    description:
      "2K QHD, full-colour night vision and a privacy shutter that physically covers the lens. Motion alerts to your phone, two-way audio for the delivery guy, microSD or cloud.",
    badge: "New",
    stock: 12,
    featured: true,
    deal: false,
    inBox: ["Sentinel Cam", "Mounting kit", "USB-C cable", "12W adapter"]
  }
];
