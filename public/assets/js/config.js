/* ==========================================================================
   VOLTEDGE — store configuration
   --------------------------------------------------------------------------
   THIS IS THE ONLY FILE AN OWNER NEEDS TO EDIT.
   Brand name, WhatsApp number, delivery charges, flash-deal deadline and
   localStorage keys all live here. Every page reads them through CONFIG.
   ========================================================================== */

const CONFIG = {
  brandName: "VOLTEDGE",
  tagline: "Midnight tech, delivered.",

  // International format. No "+", spaces or dashes. Bangladesh = 880...
  whatsappNumber: "8801817807594",

  currency: "৳",

  // Delivery charges in BDT. Checkout and every WhatsApp message read these.
  delivery: {
    insideDhaka: 70,
    outsideDhaka: 150
  },

  // The flash-deal countdown counts down to this moment. ISO 8601 with the
  // Bangladesh offset (+06:00). When it passes, the UI shows an expired state.
  flashDealEndsAt: "2026-12-31T23:59:00+06:00",

  // Never change these unless you also clear old browser data.
  storageKeys: {
    cart: "gh_cart",
    address: "gh_address",
    compare: "gh_compare"
  },

  // Footer and support copy. Edit to your real shop details before launch.
  support: {
    phoneDisplay: "+880 1817-807594",
    email: "hello@voltedge.bd",
    address: "Level 4, House 27, Road 11, Banani, Dhaka 1213",
    hours: "Sat–Thu, 10:00–21:00 · Fri, 15:00–21:00"
  },

  // Replace with your profile URLs. Leave as "#" to hide nothing.
  socials: {
    facebook: "#",
    instagram: "#",
    youtube: "#",
    tiktok: "#"
  }
};

/* ==========================================================================
   Shared helpers — you normally do not need to edit below this line.
   ========================================================================== */

// Bangladeshi digit grouping: 125000 -> "৳1,25,000"
const BDT_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0
});

function formatMoney(amount) {
  const value = Number(amount) || 0;
  return CONFIG.currency + BDT_FORMATTER.format(value);
}

function waLink(message) {
  return (
    "https://wa.me/" +
    CONFIG.whatsappNumber +
    "?text=" +
    encodeURIComponent(message || "")
  );
}

function escapeHTML(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function discountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
