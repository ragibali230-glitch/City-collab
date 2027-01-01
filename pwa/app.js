/*
 * CityCollab — GitHub Pages & PWA Ready Application
 * =================================================
 * Dual-Mode Architecture:
 *  - Paste your Firebase Web SDK keys into FIREBASE_CONFIG below to connect
 *    directly to Firebase Authentication & Firestore (plus FCM hooks).
 *  - While keys are blank, CityCollab runs automatically in full Interactive
 *    Local Demo Mode persisted in localStorage so every screen, Green Tick,
 *    City Picker, Hire/₹99 flow, UTR unlock, Chat filter, and 5-tab Admin
 *    Dashboard works out of the box with zero setup.
 */

const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

const ADMIN_EMAIL = "ragibali230@gmail.com";
const DEMO_STORAGE_KEY = "citycollab_pwa_state_v2";
const ALL_CITIES = "All Cities";
const ALL_CATEGORIES = "All";

const COVER_MAP = {
  clothing: "./assets/shop-clothing.jpg",
  cafe: "./assets/shop-cafe.jpg",
  studio: "./assets/creator-studio.jpg",
  hero: "./assets/hero-collab.jpg"
};

function hasFirebaseKeys() {
  return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.appId);
}

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initialsOf(name) {
  return String(name || "C")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => (p[0] ? p[0].toUpperCase() : ""))
    .join("") || "C";
}

function compactNum(n) {
  const num = Number(n) || 0;
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(num);
}

function maskHandle(raw) {
  const clean = String(raw || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?(instagram\.com|youtube\.com\/@?)\/?/i, "")
    .replace(/^@/, "")
    .split("?")[0]
    .replace(/\/+$/, "");
  if (!clean) return "@cr***tor";
  if (clean.length <= 3) return "@" + clean[0] + "***";
  return "@" + clean.slice(0, 2) + "***" + clean.slice(-3);
}

function slugId(raw) {
  return (
    String(raw || "")
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 48) || "id_" + Date.now()
  );
}

function cityTopic(city) {
  return "city_" + slugId(city === ALL_CITIES ? "all" : city);
}

function inspectContactLeak(text) {
  const phoneRegex = /(?<!\d)(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)|\b\d{10}\b/;
  const handleRegex = /@[a-zA-Z0-9_.]{3,}/;
  const linkRegex = /(?:instagram\.com|instagr\.am|youtu\.be|youtube\.com|wa\.me|t\.me)\/\S+/i;
  if (phoneRegex.test(text)) return "10-digit phone/WhatsApp number detected";
  if (handleRegex.test(text)) return "@username handle detected";
  if (linkRegex.test(text)) return "Direct social profile link detected";
  return null;
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const maxDim = 640;
        let w = img.width;
        let h = img.height;
        if (Math.max(w, h) > maxDim) {
          const ratio = maxDim / Math.max(w, h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);

        let quality = 0.78;
        let dataUrl = canvas.toDataURL("image/webp", quality);
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }
        while (dataUrl.length * 0.75 > 110 * 1024 && quality > 0.28) {
          quality -= 0.1;
          const mime = dataUrl.startsWith("data:image/webp") ? "image/webp" : "image/jpeg";
          dataUrl = canvas.toDataURL(mime, quality);
        }
        const kb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
        resolve({ dataUrl, kb });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function createSeedState() {
  return {
    entered: false,
    isAdmin: true,
    role: "shop",
    selectedCity: "Bettiah",
    selectedCategory: ALL_CATEGORIES,
    searchQuery: "",
    activeTab: "feed",
    adminTab: "approvals",
    openChatId: null,
    replyAsAdmin: false,
    contactWarning: null,
    settings: {
      unlockFee: 99,
      adminUpiId: "citycollab@upi",
      adminDisplayName: "CityCollab Escrow",
      refundPolicyText: "100% Verified · Full Refund Guarantee if creator cancels.",
      fcmEnabled: true
    },
    cities: [
      { id: "bettiah", name: "Bettiah", active: true, order: 1 },
      { id: "motihari", name: "Motihari", active: true, order: 2 },
      { id: "patna", name: "Patna", active: true, order: 3 }
    ],
    categories: [
      { id: "clothing_fashion", name: "Clothing & Fashion", active: true },
      { id: "food_cafe", name: "Food & Cafe", active: true },
      { id: "mobile_tech", name: "Mobile & Tech", active: true },
      { id: "salon_beauty", name: "Salon & Beauty", active: true },
      { id: "education_coaching", name: "Education / Coaching", active: true },
      { id: "vlog_lifestyle", name: "Vlog & Lifestyle", active: true }
    ],
    creators: [
      {
        id: "cr_aarav",
        userId: "u_aarav",
        displayName: "Aarav Verma",
        handleMasked: "@aa***bth",
        city: "Bettiah",
        category: "Vlog & Lifestyle",
        bio: "Bettiah street food, store openings & high-retention Hinglish reels.",
        followersCount: 18400,
        followersLabel: "18.4K",
        avgViewsCount: 6200,
        avgViewsLabel: "6.2K",
        startingPrice: 500,
        barterAccepted: true,
        approved: true,
        approvalStatus: "approved",
        avatarData: null,
        coverKey: "studio"
      },
      {
        id: "cr_priya",
        userId: "u_priya",
        displayName: "Priya Raj",
        handleMasked: "@pr***yle",
        city: "Bettiah",
        category: "Clothing & Fashion",
        bio: "Ethnic wear & festive lookbooks for West Champaran youth audience.",
        followersCount: 12500,
        followersLabel: "12.5K",
        avgViewsCount: 4800,
        avgViewsLabel: "4.8K",
        startingPrice: 700,
        barterAccepted: true,
        approved: true,
        approvalStatus: "approved",
        avatarData: null,
        coverKey: "clothing"
      },
      {
        id: "cr_rohit",
        userId: "u_rohit",
        displayName: "Rohit Tech Hindi",
        handleMasked: "@ro***ech",
        city: "Motihari",
        category: "Mobile & Tech",
        bio: "Smartphone unboxing, showroom walk-throughs & honest local reviews.",
        followersCount: 24900,
        followersLabel: "24.9K",
        avgViewsCount: 9100,
        avgViewsLabel: "9.1K",
        startingPrice: 900,
        barterAccepted: false,
        approved: true,
        approvalStatus: "approved",
        avatarData: null,
        coverKey: "studio"
      },
      {
        id: "cr_ananya",
        userId: "u_ananya",
        displayName: "Ananya Bites",
        handleMasked: "@an***tes",
        city: "Patna",
        category: "Food & Cafe",
        bio: "Cafe hopping, new menu launches & weekend food trails across Patna.",
        followersCount: 34200,
        followersLabel: "34.2K",
        avgViewsCount: 14500,
        avgViewsLabel: "14.5K",
        startingPrice: 1200,
        barterAccepted: true,
        approved: true,
        approvalStatus: "approved",
        avatarData: null,
        coverKey: "cafe"
      },
      {
        id: "cr_kabir_pending",
        userId: "u_kabir",
        displayName: "Kabir Campus Vlogs",
        handleMasked: "@ka***pus",
        city: "Patna",
        category: "Education / Coaching",
        bio: "Student life, coaching institute tours & exam prep storytelling.",
        followersCount: 15100,
        followersLabel: "15.1K",
        avgViewsCount: 5600,
        avgViewsLabel: "5.6K",
        startingPrice: 600,
        barterAccepted: false,
        approved: false,
        approvalStatus: "pending",
        avatarData: null,
        coverKey: "studio"
      }
    ],
    shops: [
      {
        id: "sh_royal",
        userId: "u_royal",
        shopName: "Royal Vastra Boutique",
        city: "Bettiah",
        category: "Clothing & Fashion",
        campaignTitle: "New Clothing Store Opening",
        campaignOffer: "1 Store Tour Reel + 2 Stories on Launch Weekend",
        budgetLabel: "₹800 Paid",
        budgetAmount: 800,
        barterOffer: false,
        approved: true,
        approvalStatus: "approved",
        coverKey: "clothing"
      },
      {
        id: "sh_brew",
        userId: "u_brew",
        shopName: "Champaran Brew Cafe",
        city: "Bettiah",
        category: "Food & Cafe",
        campaignTitle: "Cold Coffee Festival Promo",
        campaignOffer: "1 Tasting Reel + Complimentary Meal for 2",
        budgetLabel: "Free Product Barter",
        budgetAmount: 0,
        barterOffer: true,
        approved: true,
        approvalStatus: "approved",
        coverKey: "cafe"
      },
      {
        id: "sh_motimob",
        userId: "u_motimob",
        shopName: "MotiHub Mobile Zone",
        city: "Motihari",
        category: "Mobile & Tech",
        campaignTitle: "5G Exchange Mela Campaign",
        campaignOffer: "1 Showroom Walkthrough Reel + Offer Callout",
        budgetLabel: "₹1,200 Paid",
        budgetAmount: 1200,
        barterOffer: false,
        approved: true,
        approvalStatus: "approved",
        coverKey: "studio"
      },
      {
        id: "sh_patnasalon",
        userId: "u_patnasalon",
        shopName: "Aura Luxe Salon",
        city: "Patna",
        category: "Salon & Beauty",
        campaignTitle: "Festive Makeover Collab",
        campaignOffer: "Hair Spa + Before/After Transformation Reel",
        budgetLabel: "₹1,500 Paid",
        budgetAmount: 1500,
        barterOffer: false,
        approved: true,
        approvalStatus: "approved",
        coverKey: "clothing"
      },
      {
        id: "sh_apex_pending",
        userId: "u_apex",
        shopName: "Apex Scholars Academy",
        city: "Motihari",
        category: "Education / Coaching",
        campaignTitle: "New Batch Admissions Reel",
        campaignOffer: "Campus Visit + Faculty Intro Short Video",
        budgetLabel: "₹700 Paid",
        budgetAmount: 700,
        barterOffer: false,
        approved: false,
        approvalStatus: "pending",
        coverKey: "studio"
      }
    ],
    privateContacts: {
      u_aarav: { phone: "+91 98350 11223", socialUrl: "https://instagram.com/aaravverma_bettiah", proofData: null },
      u_priya: { phone: "+91 99341 44556", socialUrl: "https://instagram.com/priyaraj.style", proofData: null },
      u_rohit: { phone: "+91 94312 77889", socialUrl: "https://youtube.com/@rohittechhindi", proofData: null },
      u_ananya: { phone: "+91 91234 99001", socialUrl: "https://instagram.com/ananyabites.patna", proofData: null },
      u_kabir: { phone: "+91 88776 55443", socialUrl: "https://youtube.com/@kabircampusvlogs", proofData: null },
      u_royal: { phone: "+91 98011 33445", socialUrl: "https://instagram.com/royalvastra.bth", proofData: null },
      u_brew: { phone: "+91 93340 66778", socialUrl: "https://instagram.com/champaranbrew", proofData: null },
      u_motimob: { phone: "+91 99055 22119", socialUrl: "https://instagram.com/motihubmobile", proofData: null },
      u_patnasalon: { phone: "+91 95040 88992", socialUrl: "https://instagram.com/auraluxesalon.patna", proofData: null },
      u_apex: { phone: "+91 94700 12345", socialUrl: "https://youtube.com/@apexscholars", proofData: null }
    },
    chats: [
      {
        id: "chat_demo_1",
        creatorUserId: "u_aarav",
        shopUserId: "demo_shop",
        creatorName: "Aarav Verma",
        shopName: "Demo Fashion Store",
        city: "Bettiah",
        dealTitle: "Hire Aarav Verma · Vlog & Lifestyle",
        unlocked: false,
        unlockStatus: "pending_verification",
        utrNumber: "436812904411",
        unlockedCreatorContact: "",
        unlockedShopContact: "",
        lastMessage: "UTR submitted — waiting for Admin verification.",
        messages: [
          { id: "m1", role: "admin", sender: "CityCollab Admin", text: "Welcome! Real contact details stay locked until payment is verified." },
          { id: "m2", role: "shop", sender: "Demo Fashion Store", text: "Hi Admin, we need 1 Reel this Saturday. Submitted UTR 436812904411." }
        ]
      },
      {
        id: "chat_demo_2",
        creatorUserId: "demo_creator",
        shopUserId: "u_royal",
        creatorName: "Demo Creator",
        shopName: "Royal Vastra Boutique",
        city: "Bettiah",
        dealTitle: "Apply: New Clothing Store Opening",
        unlocked: true,
        unlockStatus: "unlocked",
        utrNumber: "436790112233",
        unlockedCreatorContact: "Demo Creator · +91 98350 00112",
        unlockedShopContact: "Royal Vastra Boutique · +91 98011 33445 · instagram.com/royalvastra.bth",
        lastMessage: "Direct chat unlocked! You can share shoot timings.",
        messages: [
          { id: "m3", role: "admin", sender: "CityCollab Admin", text: "Payment verified! Direct Creator ↔ Shop chat is now unlocked." },
          { id: "m4", role: "shop", sender: "Royal Vastra Boutique", text: "Namaste! Can we shoot around 11 AM on Sunday at Main Road store?" }
        ]
      }
    ],
    unlockRequests: [
      {
        id: "req_demo_1",
        chatId: "chat_demo_1",
        requesterName: "Demo Fashion Store",
        targetName: "Aarav Verma",
        city: "Bettiah",
        amount: 99,
        utrNumber: "436812904411",
        status: "pending"
      }
    ],
    notifications: [
      {
        id: "n1",
        title: "Bettiah Launch Deals Live!",
        body: "2 verified clothing & cafe brands are booking micro-creators this week.",
        targetCity: "Bettiah",
        targetRole: "creator",
        fcmTopic: "city_bettiah"
      },
      {
        id: "n2",
        title: "Welcome to CityCollab",
        body: "Every profile receives an Emerald Green tick only after Admin verification.",
        targetCity: ALL_CITIES,
        targetRole: "all",
        fcmTopic: "city_all"
      }
    ],
    profileDraft: {
      avatarData: null,
      avatarKb: null,
      proofData: null,
      proofKb: null
    }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return createSeedState();
    return Object.assign(createSeedState(), JSON.parse(raw));
  } catch (err) {
    return createSeedState();
  }
}

let state = loadState();
let toastTimer = null;

function saveState() {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Storage quota warning:", err);
  }
}

function showToast(msg) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  root.innerHTML = `<div class="toast">${esc(msg)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    root.innerHTML = "";
  }, 2600);
}

function activeCities() {
  return state.cities.filter((c) => c.active);
}

function activeCategories() {
  return state.categories.filter((c) => c.active);
}

function pendingCount() {
  const pC = state.creators.filter((c) => c.approvalStatus === "pending").length;
  const pS = state.shops.filter((s) => s.approvalStatus === "pending").length;
  const pU = state.unlockRequests.filter((u) => u.status === "pending").length;
  return pC + pS + pU;
}

function closeModal() {
  document.getElementById("modal-root").innerHTML = "";
}

function openCityPicker() {
  const modalRoot = document.getElementById("modal-root");
  const options = [ALL_CITIES].concat(activeCities().map((c) => c.name));
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="city-backdrop">
      <div class="modal-sheet">
        <div class="sheet-handle"></div>
        <h3 style="margin:0 0 4px;font-family:var(--font-display);">Choose Your City</h3>
        <p style="margin:0 0 10px;font-size:12px;color:var(--slate-500);">Switch feeds in 1 tap. Cities are managed live by Admin.</p>
        ${options.map((city) => `
          <button class="city-option ${state.selectedCity === city ? "selected" : ""}" data-city="${esc(city)}">
            <span>${city === ALL_CITIES ? "&#127760;" : "&#128205;"} ${esc(city)}</span>
            <span>${state.selectedCity === city ? "&#10003;" : ""}</span>
          </button>
        `).join("")}
      </div>
    </div>
  `;
  modalRoot.querySelector("#city-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "city-backdrop") closeModal();
  });
  modalRoot.querySelectorAll("[data-city]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCity = btn.getAttribute("data-city");
      saveState();
      closeModal();
      render();
    });
  });
}

function openPaymentModal(chat) {
  const modalRoot = document.getElementById("modal-root");
  const fee = state.settings.unlockFee;
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="upi-backdrop">
      <div class="modal-sheet">
        <div class="sheet-handle"></div>
        <h3 style="margin:0;text-align:center;font-family:var(--font-display);">Unlock Direct Contact · ₹${fee}</h3>
        <p style="margin:4px 0 0;text-align:center;font-size:12px;color:var(--slate-500);">Zero gateway fees · Pay Admin UPI and submit your UTR.</p>
        <div class="qr-box">
          <div class="qr-grid"><span>UPI QR</span></div>
          <div style="font-size:12px;font-weight:700;">${esc(state.settings.adminDisplayName)}</div>
          <button class="btn btn-outline btn-sm" id="copy-upi-btn" style="margin-top:8px;">
            ${esc(state.settings.adminUpiId)} &nbsp;&#128203;
          </button>
        </div>
        <div class="field-group">
          <label for="utr-input">12-digit UTR / Transaction Ref No.</label>
          <input id="utr-input" class="input" placeholder="e.g. 436812904411" value="${esc(chat.utrNumber || "")}" />
        </div>
        <button class="btn btn-primary" id="submit-utr-btn" style="margin-top:12px;">Submit UTR for Verification</button>
        <p class="cta-note">${esc(state.settings.refundPolicyText)}</p>
      </div>
    </div>
  `;
  modalRoot.querySelector("#upi-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "upi-backdrop") closeModal();
  });
  modalRoot.querySelector("#copy-upi-btn").addEventListener("click", () => {
    if (navigator.clipboard) navigator.clipboard.writeText(state.settings.adminUpiId).catch(() => {});
    showToast("Copied UPI ID: " + state.settings.adminUpiId);
  });
  modalRoot.querySelector("#submit-utr-btn").addEventListener("click", () => {
    const utr = modalRoot.querySelector("#utr-input").value.trim();
    if (utr.length < 6) {
      showToast("Enter a valid UTR (6+ characters).");
      return;
    }
    chat.utrNumber = utr;
    chat.unlockStatus = "pending_verification";
    chat.lastMessage = `UTR ${utr} submitted for Admin verification.`;
    state.unlockRequests.unshift({
      id: "req_" + Date.now(),
      chatId: chat.id,
      requesterName: state.role === "shop" ? chat.shopName : chat.creatorName,
      targetName: state.role === "shop" ? chat.creatorName : chat.shopName,
      city: chat.city,
      amount: fee,
      utrNumber: utr,
      status: "pending"
    });
    saveState();
    closeModal();
    showToast("UTR submitted! Verify in Admin → Unlocks.");
    render();
  });
}

function renderWelcome() {
  const modeNote = hasFirebaseKeys()
    ? `Firebase project <strong>${esc(FIREBASE_CONFIG.projectId)}</strong> configured.`
    : "Interactive local demo mode ready with Bettiah, Motihari & Patna listings.";

  return `
    <div class="dark-header" style="position:static;padding:22px 18px;">
      <div class="brand-group">
        <div class="brand-icon"><img src="./assets/icon-192.png" alt="CityCollab icon" /></div>
        <div>
          <h2 class="brand-title">CityCollab</h2>
          <p class="brand-subtitle">Local Micro-Creator &amp; Business Hub</p>
        </div>
      </div>
      <div class="hero-banner-card">
        <img src="./assets/hero-collab.jpg" alt="Male content creator and local shop owner shaking hands" />
      </div>
      <div class="hero-copy">
        <h1>Hire verified local creators.<br />Grow your city business.</h1>
        <p>Built for Bettiah, Motihari, Patna &amp; unlimited cities — powered by Admin-First Escrow &amp; Green Tick trust.</p>
      </div>
    </div>
    <div class="welcome-body">
      <div class="trust-grid">
        <div class="trust-tile"><div class="trust-icon">&#10003;</div><div><strong>Green Tick</strong><span>Manual Admin Check</span></div></div>
        <div class="trust-tile"><div class="trust-icon">&#128274;</div><div><strong>Contact Lock</strong><span>Zero Spam Calls</span></div></div>
        <div class="trust-tile"><div class="trust-icon">&#128737;</div><div><strong>Escrow Chat</strong><span>Refund Guarantee</span></div></div>
        <div class="trust-tile"><div class="trust-icon">&#128205;</div><div><strong>1-Tap Cities</strong><span>Live Admin Managed</span></div></div>
      </div>
      <button class="btn btn-primary" id="enter-shop-btn">Enter as Shop / Business (Browse Creators)</button>
      <button class="btn btn-dark" id="enter-creator-btn">Enter as Creator (Browse Campaigns)</button>
      <button class="btn btn-outline" id="enter-admin-btn">Open Admin Dashboard Demo</button>
      <p style="text-align:center;font-size:11.5px;color:var(--slate-500);margin:4px 0 0;">${modeNote}</p>
    </div>
  `;
}

function renderFeed() {
  const isShop = state.role === "shop";
  const q = state.searchQuery.trim().toLowerCase();
  const cats = [ALL_CATEGORIES].concat(activeCategories().map((c) => c.name));

  const header = `
    <div class="dark-header">
      <div class="header-row">
        <div class="brand-group">
          <div class="brand-icon"><img src="./assets/icon-192.png" alt="CityCollab" /></div>
          <div style="min-width:0;">
            <h1 class="brand-title">CityCollab</h1>
            <p class="brand-subtitle">${isShop ? "Creators Feed · Shop Mode" : "Campaigns Feed · Creator Mode"}</p>
          </div>
        </div>
        <button class="city-pill" id="city-picker-btn">
          <span class="pin">&#128205;</span>
          <span>${esc(state.selectedCity)}</span>
          <span>&#9662;</span>
        </button>
      </div>
      <div class="demo-switch-bar">
        <span class="demo-switch-label">&#8644; Role Separation:</span>
        <div class="demo-chip-group">
          <button class="demo-chip ${isShop ? "active" : ""}" data-switch-role="shop">Shop View</button>
          <button class="demo-chip ${!isShop ? "active" : ""}" data-switch-role="creator">Creator View</button>
        </div>
      </div>
      <div class="search-wrap">
        <span class="search-icon">&#128269;</span>
        <input id="feed-search" class="search-input" value="${esc(state.searchQuery)}" placeholder="${isShop ? "Search verified creators..." : "Search shop campaigns..."}" />
        ${state.searchQuery ? `<button class="search-clear" id="search-clear-btn">&#10005;</button>` : ""}
      </div>
    </div>
    <div class="cat-strip">
      ${cats.map((cat) => `<button class="cat-chip ${state.selectedCategory === cat ? "active" : ""}" data-cat="${esc(cat)}">${esc(cat)}</button>`).join("")}
    </div>
  `;

  let listHtml = "";
  if (isShop) {
    const items = state.creators.filter((c) => {
      if (!c.approved) return false;
      const cityOk = state.selectedCity === ALL_CITIES || c.city === state.selectedCity;
      const catOk = state.selectedCategory === ALL_CATEGORIES || c.category === state.selectedCategory;
      const qOk = !q || [c.displayName, c.category, c.city, c.bio].join(" ").toLowerCase().includes(q);
      return cityOk && catOk && qOk;
    });
    listHtml = `
      <div class="section-intro">
        <div class="section-icon">&#127909;</div>
        <div>
          <h2>${items.length} Verified Creators</h2>
          <p>Shops see ONLY Admin-approved micro-creators.</p>
        </div>
      </div>
      ${items.length === 0 ? `<div class="empty-card"><h3>No verified creators here yet</h3><p>Switch to All Cities or clear filters.</p></div>` : items.map((c) => `
        <article class="card">
          <div class="card-body">
            <div class="profile-row">
              <div class="avatar">${c.avatarData ? `<img src="${esc(c.avatarData)}" alt="${esc(c.displayName)}" />` : esc(initialsOf(c.displayName))}</div>
              <div class="profile-meta">
                <h3>${esc(c.displayName)}</h3>
                <p>${esc(c.handleMasked)} · Locked until verified</p>
              </div>
              <span class="verified-badge">&#10003; Admin Approved</span>
            </div>
            <p class="card-bio">${esc(c.bio)}</p>
            <div class="stats-grid">
              <div class="stat-box"><span>Followers</span><strong>${esc(c.followersLabel)}</strong></div>
              <div class="stat-box"><span>Avg. Views</span><strong>${esc(c.avgViewsLabel)}</strong></div>
              <div class="stat-box"><span>Category</span><strong>${esc(c.category)}</strong></div>
              <div class="stat-box"><span>City</span><strong>${esc(c.city)}</strong></div>
            </div>
            <div class="pill-row">
              <span class="pill pill-emerald">Starting ₹${esc(c.startingPrice)}</span>
              ${c.barterAccepted ? `<span class="pill pill-slate">Barter Accepted</span>` : ""}
            </div>
            <div class="privacy-strip">&#128274; Real phone/WhatsApp &amp; Instagram/YouTube link stay hidden until Admin unlocks.</div>
            <button class="btn btn-primary" style="margin-top:12px;" data-hire="${esc(c.id)}">Hire / Connect — ₹${state.settings.unlockFee}</button>
            <p class="cta-note">${esc(state.settings.refundPolicyText)}</p>
          </div>
        </article>
      `).join("")}
    `;
  } else {
    const items = state.shops.filter((s) => {
      if (!s.approved) return false;
      const cityOk = state.selectedCity === ALL_CITIES || s.city === state.selectedCity;
      const catOk = state.selectedCategory === ALL_CATEGORIES || s.category === state.selectedCategory;
      const qOk = !q || [s.shopName, s.campaignTitle, s.category, s.city].join(" ").toLowerCase().includes(q);
      return cityOk && catOk && qOk;
    });
    listHtml = `
      <div class="section-intro">
        <div class="section-icon">&#127978;</div>
        <div>
          <h2>${items.length} Active Brand Campaigns</h2>
          <p>Creators see ONLY Admin-approved shops &amp; offers.</p>
        </div>
      </div>
      ${items.length === 0 ? `<div class="empty-card"><h3>No campaigns in ${esc(state.selectedCity)} yet</h3><p>Switch to All Cities or check Alerts for new drops.</p></div>` : items.map((s) => `
        <article class="card">
          <div class="card-cover">
            <img src="${esc(COVER_MAP[s.coverKey] || COVER_MAP.clothing)}" alt="${esc(s.shopName)}" />
            <span class="verified-badge cover-badge-top">&#10003; Admin Approved</span>
            <span class="cover-badge-bottom">${esc(s.city)} · ${esc(s.category)}</span>
          </div>
          <div class="card-body">
            <div style="font-size:12px;font-weight:700;color:var(--emerald-dark);">${esc(s.shopName)}</div>
            <h3 style="margin:2px 0 6px;font-family:var(--font-display);font-size:17px;">${esc(s.campaignTitle)}</h3>
            <p class="card-bio" style="margin-top:0;">${esc(s.campaignOffer)}</p>
            <div class="pill-row">
              <span class="pill ${s.barterOffer && s.budgetAmount === 0 ? "pill-amber" : "pill-emerald"}">${esc(s.budgetLabel)}</span>
              <span class="pill pill-slate">Escrow Protected</span>
            </div>
            <button class="btn btn-primary" style="margin-top:14px;" data-apply="${esc(s.id)}">Apply / Talk to Admin</button>
          </div>
        </article>
      `).join("")}
    `;
  }

  return `${header}<div class="content-pad">${listHtml}</div>`;
}

function renderChats() {
  const openChat = state.openChatId ? state.chats.find((c) => c.id === state.openChatId) : null;
  if (!openChat) {
    return `
      <div class="dark-header">
        <h1 class="brand-title">Deal Chats</h1>
        <p class="brand-subtitle">Admin-First Escrow threads · Contact unlocks after verification</p>
      </div>
      <div class="content-pad">
        ${state.chats.length === 0 ? `<div class="empty-card"><h3>No deal chats yet</h3><p>Tap Hire or Apply on any verified card to start.</p></div>` : state.chats.map((c) => `
          <div class="card" style="cursor:pointer;" data-open-chat="${esc(c.id)}">
            <div class="card-body">
              <div class="header-row">
                <strong style="font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.dealTitle)}</strong>
                <span class="pill ${c.unlocked ? "pill-emerald" : c.unlockStatus === "pending_verification" ? "pill-amber" : "pill-slate"}">
                  ${c.unlocked ? "Unlocked" : c.unlockStatus === "pending_verification" ? "UTR Pending" : "Locked"}
                </span>
              </div>
              <div style="font-size:11.5px;color:var(--emerald-dark);font-weight:600;margin-top:4px;">${esc(c.shopName)} &#8596; ${esc(c.creatorName)} · ${esc(c.city)}</div>
              <div style="font-size:12.5px;color:var(--slate-600);margin-top:6px;">${esc(c.lastMessage || "")}</div>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  return `
    <div class="dark-header">
      <div class="header-row">
        <button id="chat-back-btn" style="color:var(--white);font-size:20px;padding:6px 10px 6px 0;">&#8592;</button>
        <div style="flex:1;min-width:0;">
          <div style="font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(openChat.dealTitle)}</div>
          <div style="font-size:11px;color:var(--slate-400);">${esc(openChat.shopName)} &#8596; ${esc(openChat.creatorName)} · ${esc(openChat.city)}</div>
        </div>
        <span class="pill ${openChat.unlocked ? "pill-emerald" : "pill-amber"}">${openChat.unlocked ? "Unlocked" : "Locked"}</span>
      </div>
    </div>
    ${openChat.unlocked ? `
      <div class="chat-banner unlocked">
        <strong>&#128275; Direct Chat Unlocked · Verified Contacts</strong>
        ${openChat.unlockedCreatorContact ? `<div style="margin-top:4px;color:var(--slate-900);">Creator: ${esc(openChat.unlockedCreatorContact)}</div>` : ""}
        ${openChat.unlockedShopContact ? `<div style="color:var(--slate-900);">Shop: ${esc(openChat.unlockedShopContact)}</div>` : ""}
      </div>
    ` : `
      <div class="chat-banner locked">
        <strong>&#128274; ${openChat.unlockStatus === "pending_verification" ? `UTR Pending (${esc(openChat.utrNumber)})` : "Admin-First Chat Active · Direct Contact Locked"}</strong>
        <div style="margin-top:4px;">Direct messaging unlocks after Admin verifies ₹${state.settings.unlockFee} UPI payment.</div>
        <button class="btn btn-primary btn-sm" id="open-upi-btn" style="margin-top:8px;">
          ${openChat.unlockStatus === "pending_verification" ? "View UPI QR / Update UTR" : `Unlock Direct Contact — ₹${state.settings.unlockFee}`}
        </button>
      </div>
    `}
    <div class="chat-messages">
      ${openChat.messages.map((m) => {
        const cls = m.role === "admin" ? "admin" : (m.role === state.role ? "mine" : "other");
        return `
          <div class="bubble ${cls}">
            <div class="bubble-sender">${m.role === "admin" ? "&#10003; " : ""}${esc(m.sender)}</div>
            <div>${esc(m.text)}</div>
          </div>
        `;
      }).join("")}
    </div>
    <div class="chat-composer">
      ${state.contactWarning ? `<div class="warning-banner" id="dismiss-warn">${esc(state.contactWarning)}</div>` : ""}
      <div style="display:flex;gap:6px;margin-bottom:6px;align-items:center;">
        <span style="font-size:11px;color:var(--slate-500);">Reply as:</span>
        <button class="demo-chip ${!state.replyAsAdmin ? "active" : ""}" id="reply-user-btn">${state.role === "shop" ? "Shop" : "Creator"}</button>
        <button class="demo-chip ${state.replyAsAdmin ? "active" : ""}" id="reply-admin-btn">Admin</button>
      </div>
      <div class="composer-row">
        <input id="chat-input" class="input" style="border-radius:999px;" placeholder="${openChat.unlocked ? "Message directly..." : "Message Admin (no @handle or phone)..."}" />
        <button class="send-btn" id="chat-send-btn" aria-label="Send">&#10148;</button>
      </div>
    </div>
  `;
}

function renderAlerts() {
  const alerts = state.notifications.filter((n) =>
    n.targetCity === ALL_CITIES || state.selectedCity === ALL_CITIES || n.targetCity === state.selectedCity
  );
  return `
    <div class="dark-header">
      <h1 class="brand-title">City Alerts</h1>
      <p class="brand-subtitle">FCM-ready broadcasts for ${esc(state.selectedCity)}</p>
    </div>
    <div class="content-pad">
      ${alerts.length === 0 ? `<div class="empty-card"><h3>No alerts yet</h3><p>Admin city broadcasts appear here instantly.</p></div>` : alerts.map((n) => `
        <div class="card">
          <div class="card-body">
            <div style="font-weight:700;font-size:15px;">&#128227; ${esc(n.title)}</div>
            <p class="card-bio" style="margin-top:4px;">${esc(n.body)}</p>
            <div class="pill-row">
              <span class="pill pill-emerald">${esc(n.targetCity)}</span>
              <span class="pill pill-slate">Topic: ${esc(n.fcmTopic)}</span>
            </div>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

function renderProfile() {
  const isCreator = state.role === "creator";
  return `
    <div class="dark-header">
      <h1 class="brand-title">${isCreator ? "Creator Profile" : "Shop / Brand Profile"}</h1>
      <p class="brand-subtitle">Images auto-compress on-device (&#8804;110 KB WebP/JPEG)</p>
      <div class="demo-chip-group" style="margin-top:10px;">
        <button class="demo-chip ${!isCreator ? "active" : ""}" data-switch-role="shop">Shop Mode</button>
        <button class="demo-chip ${isCreator ? "active" : ""}" data-switch-role="creator">Creator Mode</button>
      </div>
    </div>
    <div class="content-pad">
      <div class="card">
        <div class="card-body">
          <h3 style="margin:0 0 8px;font-size:15px;">${isCreator ? "Submit Creator Listing" : "Post Shop Campaign"}</h3>
          <div class="field-group">
            <label>Profile Photo (Auto-compressed on device)</label>
            <input type="file" accept="image/*" id="avatar-file" class="input" />
            ${state.profileDraft.avatarKb ? `<span style="font-size:11px;color:var(--emerald-deep);font-weight:600;">&#10003; Compressed to ${state.profileDraft.avatarKb} KB</span>` : ""}
          </div>
          <div class="field-group">
            <label>${isCreator ? "Creator Name" : "Shop / Brand Name"}</label>
            <input id="p-name" class="input" placeholder="${isCreator ? "e.g. Aryan Vlogs" : "e.g. Champaran Mart"}" />
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label>City</label>
              <select id="p-city" class="select">
                ${activeCities().map((c) => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join("")}
              </select>
            </div>
            <div class="field-group">
              <label>Category</label>
              <select id="p-cat" class="select">
                ${activeCategories().map((c) => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="field-group">
            <label>${isCreator ? "Short Bio" : "Campaign Title"}</label>
            <input id="p-bio" class="input" placeholder="${isCreator ? "Reels, food & store openings" : "Grand Opening Reel Campaign"}" />
          </div>
          ${isCreator ? `
            <div class="form-grid-2">
              <div class="field-group"><label>Followers</label><input id="p-followers" type="number" class="input" value="12500" /></div>
              <div class="field-group"><label>Avg Views</label><input id="p-views" type="number" class="input" value="4800" /></div>
            </div>
          ` : `
            <div class="field-group"><label>Campaign Offer</label><input id="p-offer" class="input" value="1 Reel + 1 Story" /></div>
          `}
          <div class="field-group"><label>${isCreator ? "Starting Price (₹)" : "Budget (₹)"}</label><input id="p-price" type="number" class="input" value="${isCreator ? "500" : "800"}" /></div>
          <div class="privacy-strip" style="margin-top:14px;">&#128274; Private Vault — Phone &amp; social link are visible ONLY inside Admin Panel.</div>
          <div class="field-group"><label>Private Phone / WhatsApp</label><input id="p-phone" class="input" placeholder="+91 98XXXXXXXX" /></div>
          <div class="field-group"><label>Private Instagram / YouTube URL</label><input id="p-social" class="input" placeholder="https://instagram.com/yourhandle" /></div>
          ${isCreator ? `
            <div class="field-group">
              <label>Views Screenshot Proof (Auto-compressed)</label>
              <input type="file" accept="image/*" id="proof-file" class="input" />
              ${state.profileDraft.proofKb ? `<span style="font-size:11px;color:var(--emerald-deep);font-weight:600;">&#10003; Proof compressed to ${state.profileDraft.proofKb} KB</span>` : ""}
            </div>
          ` : ""}
          <button class="btn btn-primary" id="save-profile-btn" style="margin-top:14px;">Submit for Admin Green Tick</button>
        </div>
      </div>
      <button class="btn btn-danger-outline" id="reset-demo-btn">Reset Demo Data &amp; Back to Welcome</button>
    </div>
  `;
}

function renderAdmin() {
  const tabs = [
    ["approvals", `Approvals (${state.creators.filter((c) => c.approvalStatus === "pending").length + state.shops.filter((s) => s.approvalStatus === "pending").length})`],
    ["cities", "Cities & Tags"],
    ["unlocks", `Unlocks (${state.unlockRequests.filter((u) => u.status === "pending").length})`],
    ["broadcast", "Chats & Push"],
    ["settings", "Settings"]
  ];

  let body = "";
  if (state.adminTab === "approvals") {
    body = `
      <h3 style="margin:0;font-size:15px;">Creators (${state.creators.length})</h3>
      ${state.creators.map((c) => {
        const contact = state.privateContacts[c.userId] || {};
        return `
          <div class="card"><div class="card-body">
            <div class="header-row">
              <div>
                <strong>${esc(c.displayName)}</strong>
                <div style="font-size:11.5px;color:var(--slate-500);">${esc(c.city)} · ${esc(c.category)} · ${esc(c.followersLabel)} / ${esc(c.avgViewsLabel)}</div>
              </div>
              <span class="${c.approved ? "verified-badge" : "pill " + (c.approvalStatus === "rejected" ? "pill-rose" : "pill-amber")}">
                ${c.approved ? "&#10003; Approved" : esc(c.approvalStatus.toUpperCase())}
              </span>
            </div>
            <div class="vault-box">
              <div>&#128222; ${esc(contact.phone || "No phone")}</div>
              <div>&#128279; ${esc(contact.socialUrl || "No link")}</div>
              ${contact.proofData ? `<img src="${esc(contact.proofData)}" alt="Views proof" />` : ""}
            </div>
            <div class="btn-row">
              <button class="btn btn-primary btn-sm" data-approve-creator="${esc(c.id)}">Approve &#10003;</button>
              <button class="btn btn-danger-outline btn-sm" data-reject-creator="${esc(c.id)}">Reject</button>
            </div>
          </div></div>
        `;
      }).join("")}
      <h3 style="margin:6px 0 0;font-size:15px;">Shops (${state.shops.length})</h3>
      ${state.shops.map((s) => {
        const contact = state.privateContacts[s.userId] || {};
        return `
          <div class="card"><div class="card-body">
            <div class="header-row">
              <div>
                <strong>${esc(s.shopName)}</strong>
                <div style="font-size:11.5px;color:var(--slate-500);">${esc(s.campaignTitle)} · ${esc(s.city)} · ${esc(s.budgetLabel)}</div>
              </div>
              <span class="${s.approved ? "verified-badge" : "pill pill-amber"}">${s.approved ? "&#10003; Approved" : esc(s.approvalStatus.toUpperCase())}</span>
            </div>
            <div class="vault-box">&#128222; ${esc(contact.phone || "No phone")} · ${esc(contact.socialUrl || "")}</div>
            <div class="btn-row">
              <button class="btn btn-primary btn-sm" data-approve-shop="${esc(s.id)}">Approve &#10003;</button>
              <button class="btn btn-danger-outline btn-sm" data-reject-shop="${esc(s.id)}">Reject</button>
            </div>
          </div></div>
        `;
      }).join("")}
    `;
  } else if (state.adminTab === "cities") {
    body = `
      <h3 style="margin:0;font-size:15px;">Unlimited Cities</h3>
      <div class="composer-row">
        <input id="new-city-input" class="input" placeholder="Add city (e.g. Muzaffarpur)" />
        <button class="btn btn-primary btn-sm" id="add-city-btn" style="width:auto;padding:0 16px;">+ Add</button>
      </div>
      ${state.cities.map((c) => `
        <div class="list-item-row">
          <div><strong>${esc(c.name)}</strong><div style="font-size:11px;color:${c.active ? "var(--emerald-dark)" : "var(--slate-500)"};">${c.active ? "Active in picker" : "Hidden"}</div></div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="switch ${c.active ? "on" : ""}" data-toggle-city="${esc(c.id)}" aria-label="Toggle ${esc(c.name)}"></button>
            <button class="icon-btn" data-del-city="${esc(c.id)}" aria-label="Delete">&#128465;</button>
          </div>
        </div>
      `).join("")}
      <h3 style="margin:8px 0 0;font-size:15px;">Categories</h3>
      <div class="composer-row">
        <input id="new-cat-input" class="input" placeholder="Add category (e.g. Fitness)" />
        <button class="btn btn-dark btn-sm" id="add-cat-btn" style="width:auto;padding:0 16px;">+ Add</button>
      </div>
      ${state.categories.map((c) => `
        <div class="list-item-row">
          <div><strong>${esc(c.name)}</strong><div style="font-size:11px;color:${c.active ? "var(--emerald-dark)" : "var(--slate-500)"};">${c.active ? "Active chip" : "Hidden"}</div></div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="switch ${c.active ? "on" : ""}" data-toggle-cat="${esc(c.id)}" aria-label="Toggle ${esc(c.name)}"></button>
            <button class="icon-btn" data-del-cat="${esc(c.id)}" aria-label="Delete">&#128465;</button>
          </div>
        </div>
      `).join("")}
    `;
  } else if (state.adminTab === "unlocks") {
    body = `
      <h3 style="margin:0;font-size:15px;">UTR Payment Unlock Requests</h3>
      ${state.unlockRequests.map((r) => `
        <div class="card"><div class="card-body">
          <div class="header-row">
            <strong>${esc(r.requesterName)} &#8594; ${esc(r.targetName)}</strong>
            <span class="pill ${r.status === "approved" ? "pill-emerald" : r.status === "rejected" ? "pill-rose" : "pill-amber"}">${esc(r.status.toUpperCase())}</span>
          </div>
          <div style="font-size:12px;color:var(--slate-600);margin-top:4px;">UTR: <strong>${esc(r.utrNumber)}</strong> · ₹${r.amount} · ${esc(r.city)}</div>
          <div class="btn-row">
            <button class="btn btn-primary btn-sm" data-unlock-req="${esc(r.id)}" data-unlock-val="1">Unlock Chat &#128275;</button>
            <button class="btn btn-outline btn-sm" data-unlock-req="${esc(r.id)}" data-unlock-val="0">Lock &#128274;</button>
          </div>
        </div></div>
      `).join("")}
      <h3 style="margin:6px 0 0;font-size:15px;">All Deal Threads</h3>
      ${state.chats.map((ch) => `
        <div class="list-item-row">
          <div style="min-width:0;">
            <strong style="font-size:13px;">${esc(ch.dealTitle)}</strong>
            <div style="font-size:11px;color:${ch.unlocked ? "var(--emerald-dark)" : "var(--slate-500)"};">${ch.unlocked ? "Direct Chat Unlocked" : "Locked (Admin-First)"}</div>
          </div>
          <button class="switch ${ch.unlocked ? "on" : ""}" data-toggle-chat="${esc(ch.id)}" aria-label="Toggle lock"></button>
        </div>
      `).join("")}
    `;
  } else if (state.adminTab === "broadcast") {
    body = `
      <div class="card"><div class="card-body">
        <h3 style="margin:0 0 6px;font-size:15px;">&#128227; City-Wise Broadcast (FCM-Ready)</h3>
        <div class="field-group"><label>Title</label><input id="bc-title" class="input" placeholder="New campaign in Bettiah!" /></div>
        <div class="field-group"><label>Message</label><textarea id="bc-body" class="textarea" placeholder="2 stores are hiring reels creators this week."></textarea></div>
        <div class="form-grid-2">
          <div class="field-group">
            <label>City Topic</label>
            <select id="bc-city" class="select">
              <option value="${ALL_CITIES}">${ALL_CITIES}</option>
              ${activeCities().map((c) => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join("")}
            </select>
          </div>
          <div class="field-group">
            <label>Audience</label>
            <select id="bc-role" class="select">
              <option value="all">All Users</option>
              <option value="creator">Creators</option>
              <option value="shop">Shops</option>
            </select>
          </div>
        </div>
        <button class="btn btn-primary" id="bc-send-btn" style="margin-top:12px;">Send Broadcast</button>
      </div></div>
      <h3 style="margin:6px 0 0;font-size:15px;">Active Chats (Tap to Reply)</h3>
      ${state.chats.map((ch) => `
        <div class="list-item-row" style="cursor:pointer;" data-open-chat="${esc(ch.id)}">
          <div><strong style="font-size:13px;">${esc(ch.dealTitle)}</strong><div style="font-size:11px;color:var(--slate-500);">${esc(ch.shopName)} &#8596; ${esc(ch.creatorName)}</div></div>
          <span class="pill ${ch.unlocked ? "pill-emerald" : "pill-amber"}">${ch.unlocked ? "Unlocked" : "Locked"}</span>
        </div>
      `).join("")}
    `;
  } else {
    body = `
      <div class="card"><div class="card-body">
        <h3 style="margin:0 0 8px;font-size:15px;">Dynamic App Settings</h3>
        <div class="demo-chip-group" style="margin-bottom:8px;">
          ${[49, 99, 149].map((f) => `<button class="demo-chip ${state.settings.unlockFee === f ? "active" : ""}" data-fee-preset="${f}">₹${f}</button>`).join("")}
        </div>
        <div class="field-group"><label>Direct Contact Unlock Fee (₹)</label><input id="set-fee" type="number" class="input" value="${state.settings.unlockFee}" /></div>
        <div class="field-group"><label>Admin UPI ID</label><input id="set-upi" class="input" value="${esc(state.settings.adminUpiId)}" /></div>
        <div class="field-group"><label>Escrow Payee Name</label><input id="set-name" class="input" value="${esc(state.settings.adminDisplayName)}" /></div>
        <div class="field-group"><label>Refund Policy Subtitle</label><textarea id="set-policy" class="textarea">${esc(state.settings.refundPolicyText)}</textarea></div>
        <div class="switch-row">
          <div><strong style="font-size:13px;">FCM Push Hook Enabled</strong><div style="font-size:11px;color:var(--slate-500);">Links broadcasts to city_* FCM topics</div></div>
          <button class="switch ${state.settings.fcmEnabled ? "on" : ""}" id="set-fcm-switch"></button>
        </div>
        <button class="btn btn-primary" id="save-settings-btn" style="margin-top:10px;">Save App Settings</button>
      </div></div>
    `;
  }

  return `
    <div class="dark-header">
      <h1 class="brand-title">Admin Dashboard</h1>
      <p class="brand-subtitle">Full live control · Green Tick, Cities, Unlocks &amp; Settings</p>
    </div>
    <div class="admin-tabs">
      ${tabs.map(([key, label]) => `<button class="admin-tab ${state.adminTab === key ? "active" : ""}" data-admin-tab="${key}">${esc(label)}</button>`).join("")}
    </div>
    <div class="content-pad">${body}</div>
  `;
}

function renderBottomNav() {
  const p = pendingCount();
  const items = [
    ["feed", "Explore", "&#129517;"],
    ["chats", "Chats", "&#128172;"],
    ["alerts", "Alerts", "&#128276;"],
    ["profile", "Profile", "&#128100;"],
    ["admin", "Admin", "&#128737;"]
  ];
  return `
    <nav class="bottom-nav">
      ${items.map(([tab, label, icon]) => `
        <button class="nav-btn ${state.activeTab === tab ? "active" : ""}" data-nav="${tab}">
          <span class="nav-icon">${icon}</span>
          <span>${label}</span>
          ${tab === "admin" && p > 0 ? `<span class="nav-badge">${p}</span>` : ""}
        </button>
      `).join("")}
    </nav>
  `;
}

function render() {
  const app = document.getElementById("app");
  if (!state.entered) {
    app.innerHTML = renderWelcome();
    bindWelcome();
    return;
  }

  let view = "";
  if (state.activeTab === "feed") view = renderFeed();
  else if (state.activeTab === "chats") view = renderChats();
  else if (state.activeTab === "alerts") view = renderAlerts();
  else if (state.activeTab === "profile") view = renderProfile();
  else view = renderAdmin();

  app.innerHTML = view + renderBottomNav();
  bindMain();
}

function bindWelcome() {
  document.getElementById("enter-shop-btn").addEventListener("click", () => {
    state.entered = true;
    state.role = "shop";
    state.activeTab = "feed";
    saveState();
    render();
  });
  document.getElementById("enter-creator-btn").addEventListener("click", () => {
    state.entered = true;
    state.role = "creator";
    state.activeTab = "feed";
    saveState();
    render();
  });
  document.getElementById("enter-admin-btn").addEventListener("click", () => {
    state.entered = true;
    state.activeTab = "admin";
    saveState();
    render();
  });
}

function bindMain() {
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTab = btn.getAttribute("data-nav");
      state.openChatId = null;
      state.contactWarning = null;
      saveState();
      render();
      window.scrollTo(0, 0);
    });
  });

  document.querySelectorAll("[data-switch-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.role = btn.getAttribute("data-switch-role");
      state.selectedCategory = ALL_CATEGORIES;
      state.searchQuery = "";
      saveState();
      showToast(`Switched to ${state.role === "shop" ? "Shop" : "Creator"} feed`);
      render();
    });
  });

  const cityBtn = document.getElementById("city-picker-btn");
  if (cityBtn) cityBtn.addEventListener("click", openCityPicker);

  const search = document.getElementById("feed-search");
  if (search) {
    search.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      render();
      const el = document.getElementById("feed-search");
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  }
  const clearSearch = document.getElementById("search-clear-btn");
  if (clearSearch) {
    clearSearch.addEventListener("click", () => {
      state.searchQuery = "";
      render();
    });
  }

  document.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.getAttribute("data-cat");
      saveState();
      render();
    });
  });

  document.querySelectorAll("[data-hire]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const creator = state.creators.find((c) => c.id === btn.getAttribute("data-hire"));
      if (!creator) return;
      let chat = state.chats.find((ch) => ch.creatorUserId === creator.userId && ch.shopUserId === "demo_shop");
      if (!chat) {
        chat = {
          id: "chat_" + Date.now(),
          creatorUserId: creator.userId,
          shopUserId: "demo_shop",
          creatorName: creator.displayName,
          shopName: "Demo Fashion Store",
          city: creator.city,
          dealTitle: `Hire ${creator.displayName} · ${creator.category}`,
          unlocked: false,
          unlockStatus: "locked",
          utrNumber: "",
          unlockedCreatorContact: "",
          unlockedShopContact: "",
          lastMessage: "Admin-First thread started.",
          messages: [
            { id: "m_" + Date.now(), role: "admin", sender: "CityCollab Admin", text: `Escrow chat started for ${creator.displayName}. Pay ₹${state.settings.unlockFee} UPI & submit UTR to unlock direct contact.` }
          ]
        };
        state.chats.unshift(chat);
      }
      state.activeTab = "chats";
      state.openChatId = chat.id;
      saveState();
      render();
    });
  });

  document.querySelectorAll("[data-apply]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const shop = state.shops.find((s) => s.id === btn.getAttribute("data-apply"));
      if (!shop) return;
      let chat = state.chats.find((ch) => ch.shopUserId === shop.userId && ch.creatorUserId === "demo_creator");
      if (!chat) {
        chat = {
          id: "chat_" + Date.now(),
          creatorUserId: "demo_creator",
          shopUserId: shop.userId,
          creatorName: "Demo Creator",
          shopName: shop.shopName,
          city: shop.city,
          dealTitle: `Apply: ${shop.campaignTitle}`,
          unlocked: false,
          unlockStatus: "locked",
          utrNumber: "",
          unlockedCreatorContact: "",
          unlockedShopContact: "",
          lastMessage: "Applied via Admin-First chat.",
          messages: [
            { id: "m_" + Date.now(), role: "admin", sender: "CityCollab Admin", text: `Application opened for ${shop.shopName}. Admin will coordinate this deal.` }
          ]
        };
        state.chats.unshift(chat);
      }
      state.activeTab = "chats";
      state.openChatId = chat.id;
      saveState();
      render();
    });
  });

  document.querySelectorAll("[data-open-chat]").forEach((el) => {
    el.addEventListener("click", () => {
      state.activeTab = "chats";
      state.openChatId = el.getAttribute("data-open-chat");
      state.contactWarning = null;
      saveState();
      render();
    });
  });

  const backBtn = document.getElementById("chat-back-btn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      state.openChatId = null;
      state.contactWarning = null;
      saveState();
      render();
    });
  }

  const openUpi = document.getElementById("open-upi-btn");
  if (openUpi) {
    openUpi.addEventListener("click", () => {
      const chat = state.chats.find((c) => c.id === state.openChatId);
      if (chat) openPaymentModal(chat);
    });
  }

  const replyUser = document.getElementById("reply-user-btn");
  const replyAdmin = document.getElementById("reply-admin-btn");
  if (replyUser) replyUser.addEventListener("click", () => { state.replyAsAdmin = false; render(); });
  if (replyAdmin) replyAdmin.addEventListener("click", () => { state.replyAsAdmin = true; render(); });

  const dismissWarn = document.getElementById("dismiss-warn");
  if (dismissWarn) dismissWarn.addEventListener("click", () => { state.contactWarning = null; render(); });

  const sendBtn = document.getElementById("chat-send-btn");
  if (sendBtn) {
    const sendHandler = () => {
      const chat = state.chats.find((c) => c.id === state.openChatId);
      const input = document.getElementById("chat-input");
      const text = input ? input.value.trim() : "";
      if (!chat || !text) return;
      if (!chat.unlocked && !state.replyAsAdmin) {
        const leak = inspectContactLeak(text);
        if (leak) {
          state.contactWarning = `Blocked: ${leak}. Do not share @username or 10-digit phone numbers while chat is locked.`;
          render();
          return;
        }
      }
      state.contactWarning = null;
      const role = state.replyAsAdmin ? "admin" : state.role;
      const sender = state.replyAsAdmin ? "CityCollab Admin" : (state.role === "shop" ? chat.shopName : chat.creatorName);
      chat.messages.push({ id: "m_" + Date.now(), role, sender, text });
      chat.lastMessage = text;
      saveState();
      render();
      window.scrollTo(0, document.body.scrollHeight);
    };
    sendBtn.addEventListener("click", sendHandler);
    const inputEl = document.getElementById("chat-input");
    if (inputEl) inputEl.addEventListener("keydown", (e) => { if (e.key === "Enter") sendHandler(); });
  }

  // Profile file compression
  const avatarFile = document.getElementById("avatar-file");
  if (avatarFile) {
    avatarFile.addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const out = await compressImageFile(f);
        state.profileDraft.avatarData = out.dataUrl;
        state.profileDraft.avatarKb = out.kb;
        showToast(`Profile photo compressed to ${out.kb} KB`);
        render();
      } catch (err) {
        showToast(err.message);
      }
    });
  }
  const proofFile = document.getElementById("proof-file");
  if (proofFile) {
    proofFile.addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const out = await compressImageFile(f);
        state.profileDraft.proofData = out.dataUrl;
        state.profileDraft.proofKb = out.kb;
        showToast(`Views proof compressed to ${out.kb} KB`);
        render();
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  const saveProfBtn = document.getElementById("save-profile-btn");
  if (saveProfBtn) {
    saveProfBtn.addEventListener("click", () => {
      const name = document.getElementById("p-name").value.trim();
      const city = document.getElementById("p-city").value;
      const category = document.getElementById("p-cat").value;
      const bio = document.getElementById("p-bio").value.trim();
      const price = Number(document.getElementById("p-price").value) || 500;
      const phone = document.getElementById("p-phone").value.trim();
      const socialUrl = document.getElementById("p-social").value.trim();
      if (name.length < 2 || phone.length < 6) {
        showToast("Enter a valid name and private phone number.");
        return;
      }
      const uid = "u_" + Date.now();
      state.privateContacts[uid] = { phone, socialUrl, proofData: state.profileDraft.proofData };
      if (state.role === "creator") {
        const followers = Number(document.getElementById("p-followers").value) || 0;
        const views = Number(document.getElementById("p-views").value) || 0;
        state.creators.unshift({
          id: "cr_" + Date.now(),
          userId: uid,
          displayName: name,
          handleMasked: maskHandle(socialUrl || name),
          city,
          category,
          bio: bio || "Verified local reels creator.",
          followersCount: followers,
          followersLabel: compactNum(followers),
          avgViewsCount: views,
          avgViewsLabel: compactNum(views),
          startingPrice: price,
          barterAccepted: true,
          approved: false,
          approvalStatus: "pending",
          avatarData: state.profileDraft.avatarData,
          coverKey: "studio"
        });
      } else {
        const offer = document.getElementById("p-offer").value.trim() || "1 Reel + 1 Story";
        state.shops.unshift({
          id: "sh_" + Date.now(),
          userId: uid,
          shopName: name,
          city,
          category,
          campaignTitle: bio || "Local Store Collaboration",
          campaignOffer: offer,
          budgetLabel: `₹${price} Paid`,
          budgetAmount: price,
          barterOffer: false,
          approved: false,
          approvalStatus: "pending",
          coverKey: category.toLowerCase().includes("food") ? "cafe" : "clothing"
        });
      }
      state.profileDraft = { avatarData: null, avatarKb: null, proofData: null, proofKb: null };
      saveState();
      showToast("Submitted! Approve in Admin → Approvals.");
      state.activeTab = "admin";
      state.adminTab = "approvals";
      render();
    });
  }

  const resetBtn = document.getElementById("reset-demo-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      localStorage.removeItem(DEMO_STORAGE_KEY);
      state = createSeedState();
      render();
    });
  }

  // Admin tabs & controls
  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.adminTab = btn.getAttribute("data-admin-tab");
      saveState();
      render();
    });
  });

  document.querySelectorAll("[data-approve-creator]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = state.creators.find((x) => x.id === btn.getAttribute("data-approve-creator"));
      if (c) { c.approved = true; c.approvalStatus = "approved"; saveState(); showToast(`${c.displayName} got the Green Tick!`); render(); }
    });
  });
  document.querySelectorAll("[data-reject-creator]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = state.creators.find((x) => x.id === btn.getAttribute("data-reject-creator"));
      if (c) { c.approved = false; c.approvalStatus = "rejected"; saveState(); showToast(`Rejected ${c.displayName}`); render(); }
    });
  });
  document.querySelectorAll("[data-approve-shop]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = state.shops.find((x) => x.id === btn.getAttribute("data-approve-shop"));
      if (s) { s.approved = true; s.approvalStatus = "approved"; saveState(); showToast(`${s.shopName} approved!`); render(); }
    });
  });
  document.querySelectorAll("[data-reject-shop]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = state.shops.find((x) => x.id === btn.getAttribute("data-reject-shop"));
      if (s) { s.approved = false; s.approvalStatus = "rejected"; saveState(); showToast(`Rejected ${s.shopName}`); render(); }
    });
  });

  const addCityBtn = document.getElementById("add-city-btn");
  if (addCityBtn) {
    addCityBtn.addEventListener("click", () => {
      const val = document.getElementById("new-city-input").value.trim();
      if (!val) return;
      state.cities.push({ id: slugId(val), name: val, active: true, order: state.cities.length + 1 });
      saveState();
      showToast(`Added city: ${val}`);
      render();
    });
  }
  document.querySelectorAll("[data-toggle-city]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = state.cities.find((x) => x.id === btn.getAttribute("data-toggle-city"));
      if (c) { c.active = !c.active; saveState(); render(); }
    });
  });
  document.querySelectorAll("[data-del-city]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cities = state.cities.filter((x) => x.id !== btn.getAttribute("data-del-city"));
      saveState();
      render();
    });
  });

  const addCatBtn = document.getElementById("add-cat-btn");
  if (addCatBtn) {
    addCatBtn.addEventListener("click", () => {
      const val = document.getElementById("new-cat-input").value.trim();
      if (!val) return;
      state.categories.push({ id: slugId(val), name: val, active: true });
      saveState();
      showToast(`Added category: ${val}`);
      render();
    });
  }
  document.querySelectorAll("[data-toggle-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = state.categories.find((x) => x.id === btn.getAttribute("data-toggle-cat"));
      if (c) { c.active = !c.active; saveState(); render(); }
    });
  });
  document.querySelectorAll("[data-del-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.categories = state.categories.filter((x) => x.id !== btn.getAttribute("data-del-cat"));
      saveState();
      render();
    });
  });

  function applyUnlockToggle(chat, unlock, req) {
    chat.unlocked = unlock;
    chat.unlockStatus = unlock ? "unlocked" : "locked";
    const crContact = state.privateContacts[chat.creatorUserId] || {};
    const shContact = state.privateContacts[chat.shopUserId] || {};
    chat.unlockedCreatorContact = unlock ? `${chat.creatorName}${crContact.phone ? " · " + crContact.phone : ""}${crContact.socialUrl ? " · " + crContact.socialUrl : ""}` : "";
    chat.unlockedShopContact = unlock ? `${chat.shopName}${shContact.phone ? " · " + shContact.phone : ""}${shContact.socialUrl ? " · " + shContact.socialUrl : ""}` : "";
    chat.lastMessage = unlock ? "Direct chat unlocked by Admin!" : "Direct chat locked by Admin.";
    if (req) req.status = unlock ? "approved" : "rejected";
    saveState();
    showToast(unlock ? "Unlocked! Contacts revealed in chat." : "Chat locked.");
    render();
  }

  document.querySelectorAll("[data-unlock-req]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const req = state.unlockRequests.find((r) => r.id === btn.getAttribute("data-unlock-req"));
      const chat = req && state.chats.find((c) => c.id === req.chatId);
      if (chat) applyUnlockToggle(chat, btn.getAttribute("data-unlock-val") === "1", req);
    });
  });
  document.querySelectorAll("[data-toggle-chat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chat = state.chats.find((c) => c.id === btn.getAttribute("data-toggle-chat"));
      if (chat) applyUnlockToggle(chat, !chat.unlocked, null);
    });
  });

  const bcSend = document.getElementById("bc-send-btn");
  if (bcSend) {
    bcSend.addEventListener("click", () => {
      const title = document.getElementById("bc-title").value.trim();
      const body = document.getElementById("bc-body").value.trim();
      const targetCity = document.getElementById("bc-city").value;
      const targetRole = document.getElementById("bc-role").value;
      if (!title || !body) {
        showToast("Enter alert title and message.");
        return;
      }
      const topic = cityTopic(targetCity);
      state.notifications.unshift({ id: "n_" + Date.now(), title, body, targetCity, targetRole, fcmTopic: topic });
      saveState();
      showToast(`Broadcast queued for topic: ${topic}`);
      render();
    });
  }

  document.querySelectorAll("[data-fee-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById("set-fee");
      if (input) input.value = btn.getAttribute("data-fee-preset");
    });
  });
  const fcmSwitch = document.getElementById("set-fcm-switch");
  if (fcmSwitch) {
    fcmSwitch.addEventListener("click", () => {
      state.settings.fcmEnabled = !state.settings.fcmEnabled;
      saveState();
      render();
    });
  }
  const saveSetBtn = document.getElementById("save-settings-btn");
  if (saveSetBtn) {
    saveSetBtn.addEventListener("click", () => {
      state.settings.unlockFee = Math.max(0, Number(document.getElementById("set-fee").value) || 99);
      state.settings.adminUpiId = document.getElementById("set-upi").value.trim() || "citycollab@upi";
      state.settings.adminDisplayName = document.getElementById("set-name").value.trim() || "CityCollab Escrow";
      state.settings.refundPolicyText = document.getElementById("set-policy").value.trim() || "100% Verified · Refund Guarantee.";
      saveState();
      showToast(`Settings saved (₹${state.settings.unlockFee} fee)!`);
      render();
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  render();
});
