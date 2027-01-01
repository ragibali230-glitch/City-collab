/*
 * CityCollab — Production Live Firebase Firestore PWA (GitHub Pages Ready)
 * ========================================================================
 * - Zero mock/demo data. 100% live Firebase Authentication & Cloud Firestore.
 * - Strict role separation: Creators see ONLY Shops; Shops see ONLY Creators.
 * - Admin Panel is strictly hidden & inaccessible unless users/{uid}.role === "admin".
 * - Manual UPI ₹49 Deep Links + Canvas-compressed (80-120KB) Screenshot / 12-digit UTR proof.
 * - Returning from a UPI app NEVER auto-unlocks direct chat.
 *
 * Fill in your Firebase Web App config below from Firebase Console > Project Settings.
 */

const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "gen-lang-client-0556326007",
  storageBucket: "gen-lang-client-0556326007.firebasestorage.app",
  messagingSenderId: "859551251427",
  appId: ""
};

// Matches the provisioned Firestore named database for CityCollab.
const FIRESTORE_DATABASE_ID = "ai-studio-android-citycoll-8c8b16b5-b0fe-4ee0-9233-5aa22179343d";

const DEFAULT_SETTINGS = {
  upiId: "7361904475@ybl",
  unlockFee: 49,
  adminDisplayName: "CityCollab",
  refundPolicyText: "₹49 Unlock · Refund Guarantee if creator cancels",
  qrCodeBase64: "",
  fcmEnabled: true
};

const ALL_CITIES = "All Cities";
const ALL_CATEGORIES = "All";

const LOGO_SVG = `
<svg class="brand-logo-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="cc-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#064E3B"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
  </defs>
  <rect width="48" height="48" rx="13" fill="url(#cc-bg)"/>
  <path d="M12 26C17.5 14 30.5 14 36 26" stroke="#10B981" stroke-width="4" stroke-linecap="round"/>
  <path d="M12 26C17.5 36.5 30.5 36.5 36 26" stroke="#6EE7B7" stroke-width="2.8" stroke-linecap="round"/>
  <circle cx="12" cy="26" r="5" fill="#FFFFFF"/>
  <circle cx="12" cy="26" r="2.7" fill="#10B981"/>
  <circle cx="36" cy="26" r="5" fill="#FFFFFF"/>
  <circle cx="36" cy="26" r="2.7" fill="#10B981"/>
  <circle cx="24" cy="25.5" r="3" fill="#D1FAE5"/>
</svg>`;

const STOREFRONT_ICON_SVG = `
<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 9l1.5-5h15L21 9"/>
  <path d="M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0"/>
  <path d="M5 12v8h14v-8"/>
  <path d="M10 20v-5h4v5"/>
</svg>`;

const VERIFIED_BADGE_HTML = (label = "Admin Approved") => `
<span class="badge-admin-pill">
  <svg width="12" height="12" viewBox="0 0 24 24" fill="#059669" aria-hidden="true">
    <path d="M12 2l2.4 2.1 3.1-.3 1.2 2.9 2.9 1.2-.3 3.1L23.4 13 21.3 15.4l.3 3.1-2.9 1.2-1.2 2.9-3.1-.3L12 24.4l-2.4-2.1-3.1.3-1.2-2.9-2.9-1.2.3-3.1L.6 13l2.1-2.4-.3-3.1 2.9-1.2 1.2-2.9 3.1.3L12 2zm-1.1 13.7l5.6-5.6-1.4-1.4-4.2 4.2-2-2-1.4 1.4 3.4 3.4z"/>
  </svg>
  ${esc(label)}
</span>`;

const state = {
  firebaseReady: false,
  firebaseConfigured: hasFirebaseKeys(),
  authUser: null,
  account: null,
  activeRole: "shop",
  roleSelected: false,
  selectedCity: "Bettiah",
  selectedCategory: ALL_CATEGORIES,
  searchQuery: "",
  activeTab: "feed",
  adminTab: 0,
  openChatId: null,
  cities: [],
  categories: [],
  creators: [],
  shops: [],
  myCreatorProfile: null,
  myShopProfile: null,
  myPrivateContact: null,
  adminPrivateContacts: {},
  chats: [],
  activeMessages: [],
  unlockRequests: [],
  notifications: [],
  settings: { ...DEFAULT_SETTINGS },
  contactWarning: "",
  loading: false
};

let fb = null;
let unsubs = [];
let roleUnsubs = [];
let msgUnsub = null;
let lastPrivilegeMode = null;

function hasFirebaseKeys() {
  return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.appId);
}

function isAdminUser() {
  // Strictly hidden & inaccessible unless Firestore users/{uid}.role === "admin"
  return Boolean(state.account && state.account.role === "admin");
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
    .replace(/^https?:\/\/(www\.)?(instagram\.com|youtube\.com)\/@?/i, "")
    .replace(/^@/, "")
    .split("?")[0]
    .replace(/\/+$/, "");
  if (!clean) return "@cr***tor";
  if (clean.length <= 3) return "@" + clean[0] + "***";
  return "@" + clean.slice(0, 2) + "***" + clean.slice(-Math.min(3, clean.length - 2));
}

function slugId(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 48) || "item_" + Date.now();
}

function cityTopic(city) {
  return "city_" + String(city || "all").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function trustCopy() {
  const fee = Number(state.settings.unlockFee || DEFAULT_SETTINGS.unlockFee);
  const policy = state.settings.refundPolicyText || DEFAULT_SETTINGS.refundPolicyText;
  return policy.includes("₹") ? policy : `₹${fee} Unlock · ${policy}`;
}

function buildUpiUri(scheme, upiId, payeeName, amount, note = "CityCollabUnlock") {
  const pa = encodeURIComponent(String(upiId || DEFAULT_SETTINGS.upiId).trim());
  const pn = encodeURIComponent(String(payeeName || DEFAULT_SETTINGS.adminDisplayName).trim());
  const am = Math.max(1, Number(amount) || DEFAULT_SETTINGS.unlockFee);
  const tn = encodeURIComponent(note);
  return `${scheme}?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
}

function inspectContactLeak(text) {
  const t = String(text || "");
  if (/(^|\s)@[a-zA-Z0-9._]{3,30}/.test(t)) return "Username (@handle) sharing is locked.";
  if (/\b(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/.test(t)) return "10-digit phone number sharing is locked.";
  if (/(https?:\/\/|instagram\.com|youtube\.com|wa\.me|t\.me)/i.test(t)) return "External profile links are locked.";
  return "";
}

/* On-device Canvas compression targeting 80-120 KB WebP/JPEG to protect Firebase free tier */
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read selected image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxDim = 680;
        let w = img.width;
        let h = img.height;
        if (Math.max(w, h) > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        const mime = "image/jpeg";
        let q = 0.82;
        let dataUrl = canvas.toDataURL(mime, q);
        while (Math.round((dataUrl.length * 3) / 4) > 118 * 1024 && q > 0.30) {
          q -= 0.1;
          dataUrl = canvas.toDataURL(mime, q);
        }
        const approxKb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
        resolve({ dataUrl, kb: approxKb });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function showToast(msg) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  root.innerHTML = "";
  root.appendChild(el);
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    if (el.parentNode) el.remove();
  }, 3200);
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
  return { pC, pS, pU, total: pC + pS + pU };
}

function closeModal() {
  const root = document.getElementById("modal-root");
  if (root) root.innerHTML = "";
}

function clearAllListeners() {
  unsubs.forEach((fn) => { try { fn(); } catch (_) {} });
  roleUnsubs.forEach((fn) => { try { fn(); } catch (_) {} });
  unsubs = [];
  roleUnsubs = [];
  if (msgUnsub) { try { msgUnsub(); } catch (_) {} msgUnsub = null; }
  lastPrivilegeMode = null;
}

/* --- LIVE FIREBASE INITIALIZATION (v10 Modular ESM CDN) --- */

async function initFirebase() {
  if (!hasFirebaseKeys()) {
    state.firebaseConfigured = false;
    state.firebaseReady = false;
    render();
    return;
  }
  try {
    const [{ initializeApp }, authMod, fsMod] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js")
    ]);
    const app = initializeApp(FIREBASE_CONFIG);
    const auth = authMod.getAuth(app);
    const db = fsMod.getFirestore(app, FIRESTORE_DATABASE_ID);
    fb = { app, auth, db, authMod, fsMod };
    state.firebaseReady = true;

    authMod.onAuthStateChanged(auth, (user) => {
      clearAllListeners();
      state.authUser = user || null;
      state.account = null;
      state.roleSelected = false;
      state.activeTab = "feed";
      state.openChatId = null;
      if (user) {
        bindBaseListeners(user.uid);
      }
      render();
    });
  } catch (err) {
    console.error("Firebase init failed:", err);
    showToast("Failed to connect to Firebase. Check your config keys.");
    render();
  }
}

function bindBaseListeners(uid) {
  const { db, fsMod } = fb;
  const { doc, collection, query, where, onSnapshot } = fsMod;

  unsubs.push(onSnapshot(doc(db, "users", uid), (snap) => {
    if (snap.exists()) {
      const data = { id: snap.id, ...snap.data() };
      state.account = data;
      const admin = data.role === "admin";
      if (!admin) {
        state.activeRole = data.role === "creator" ? "creator" : "shop";
        if (state.activeTab === "admin") state.activeTab = "feed";
      }
      state.selectedCity = data.selectedCity || state.selectedCity || "Bettiah";
      state.roleSelected = true;
      bindRoleScopedListeners(uid, admin);
    } else {
      state.account = null;
      state.roleSelected = false;
      bindRoleScopedListeners(uid, false);
    }
    render();
  }, (err) => console.warn("users listener:", err)));

  unsubs.push(onSnapshot(collection(db, "cities"), (snap) => {
    state.cities = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    render();
  }));

  unsubs.push(onSnapshot(collection(db, "categories"), (snap) => {
    state.categories = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    render();
  }));

  unsubs.push(onSnapshot(doc(db, "settings", "app"), (snap) => {
    state.settings = snap.exists()
      ? { ...DEFAULT_SETTINGS, ...snap.data() }
      : { ...DEFAULT_SETTINGS };
    render();
  }));

  unsubs.push(onSnapshot(collection(db, "notifications"), (snap) => {
    state.notifications = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    render();
  }));

  unsubs.push(onSnapshot(query(collection(db, "creator_profiles"), where("userId", "==", uid)), (snap) => {
    state.myCreatorProfile = snap.docs.length ? { id: snap.docs[0].id, ...snap.docs[0].data() } : null;
    render();
  }));

  unsubs.push(onSnapshot(query(collection(db, "shop_profiles"), where("userId", "==", uid)), (snap) => {
    state.myShopProfile = snap.docs.length ? { id: snap.docs[0].id, ...snap.docs[0].data() } : null;
    render();
  }));

  unsubs.push(onSnapshot(doc(db, "private_contacts", uid), (snap) => {
    state.myPrivateContact = snap.exists() ? { id: snap.id, ...snap.data() } : null;
    render();
  }));
}

function bindRoleScopedListeners(uid, admin) {
  if (lastPrivilegeMode === admin) return;
  lastPrivilegeMode = admin;
  roleUnsubs.forEach((fn) => { try { fn(); } catch (_) {} });
  roleUnsubs = [];

  const { db, fsMod } = fb;
  const { collection, query, where, onSnapshot } = fsMod;

  if (admin) {
    ensureAdminSeedDefaults();
    roleUnsubs.push(onSnapshot(collection(db, "creator_profiles"), (snap) => {
      state.creators = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    }));
    roleUnsubs.push(onSnapshot(collection(db, "shop_profiles"), (snap) => {
      state.shops = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    }));
    roleUnsubs.push(onSnapshot(collection(db, "private_contacts"), (snap) => {
      const map = {};
      snap.docs.forEach((d) => { const v = d.data(); map[v.userId || d.id] = v; });
      state.adminPrivateContacts = map;
      render();
    }));
    roleUnsubs.push(onSnapshot(collection(db, "chats"), (snap) => {
      state.chats = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    }));
    roleUnsubs.push(onSnapshot(collection(db, "unlockRequests"), (snap) => {
      state.unlockRequests = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    }));
  } else {
    state.adminPrivateContacts = {};
    roleUnsubs.push(onSnapshot(query(collection(db, "creator_profiles"), where("approved", "==", true)), (snap) => {
      state.creators = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    }));
    roleUnsubs.push(onSnapshot(query(collection(db, "shop_profiles"), where("approved", "==", true)), (snap) => {
      state.shops = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    }));
    roleUnsubs.push(onSnapshot(query(collection(db, "chats"), where("participantUids", "array-contains", uid)), (snap) => {
      state.chats = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    }));
    roleUnsubs.push(onSnapshot(query(collection(db, "unlockRequests"), where("requesterId", "==", uid)), (snap) => {
      state.unlockRequests = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    }));
  }
}

async function ensureAdminSeedDefaults() {
  if (!fb) return;
  const { db, fsMod } = fb;
  const { collection, doc, getDocs, getDoc, setDoc, serverTimestamp } = fsMod;
  try {
    const citySnap = await getDocs(collection(db, "cities"));
    if (citySnap.empty) {
      const defaults = [["bettiah", "Bettiah", 1], ["motihari", "Motihari", 2], ["patna", "Patna", 3]];
      for (const [id, name, order] of defaults) {
        await setDoc(doc(db, "cities", id), { name, active: true, order, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
    }
    const catSnap = await getDocs(collection(db, "categories"));
    if (catSnap.empty) {
      const cats = [
        ["clothing_fashion", "Clothing & Fashion", 1],
        ["food_cafe", "Food & Cafe", 2],
        ["mobile_tech", "Mobile & Tech", 3],
        ["salon_beauty", "Salon & Beauty", 4],
        ["education_coaching", "Education / Coaching", 5],
        ["vlog_lifestyle", "Vlog & Lifestyle", 6]
      ];
      for (const [id, name, order] of cats) {
        await setDoc(doc(db, "categories", id), { name, active: true, order, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
    }
    const sRef = doc(db, "settings", "app");
    if (!(await getDoc(sRef)).exists()) {
      await setDoc(sRef, { ...DEFAULT_SETTINGS, updatedAt: serverTimestamp() });
    }
  } catch (err) {
    console.warn("ensureAdminSeedDefaults skipped:", err);
  }
}

function openChatThread(chatId) {
  state.openChatId = chatId;
  state.activeTab = "chats";
  state.contactWarning = "";
  state.activeMessages = [];
  if (msgUnsub) { msgUnsub(); msgUnsub = null; }
  if (!fb || !state.authUser) return render();
  const { db, fsMod } = fb;
  const { collection, query, where, onSnapshot } = fsMod;
  const base = collection(db, "chats", chatId, "messages");
  const q = isAdminUser() ? base : query(base, where("participantUids", "array-contains", state.authUser.uid));
  msgUnsub = onSnapshot(q, (snap) => {
    state.activeMessages = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
    render();
  });
  render();
}

/* --- MODALS --- */

function openCityPicker() {
  const modalRoot = document.getElementById("modal-root");
  const list = [ALL_CITIES, ...activeCities().map((c) => c.name)];
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="city-backdrop">
      <div class="modal-sheet">
        <div class="sheet-handle"></div>
        <h2 style="margin:0;font-family:var(--font-display);font-size:20px;">Choose Your City</h2>
        <p style="margin:4px 0 12px;color:var(--slate-500);font-size:12.5px;">Live cities managed by CityCollab Admin.</p>
        ${list.map((name) => `
          <button class="city-option ${state.selectedCity === name ? "selected" : ""}" data-city="${esc(name)}">
            <span>${name === ALL_CITIES ? "🌐 All Cities" : "📍 " + esc(name)}</span>
            <span>${state.selectedCity === name ? "✓" : ""}</span>
          </button>
        `).join("")}
      </div>
    </div>`;
  modalRoot.querySelector("#city-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "city-backdrop") closeModal();
  });
  modalRoot.querySelectorAll("[data-city]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const city = btn.getAttribute("data-city");
      state.selectedCity = city;
      closeModal();
      render();
      if (fb && state.authUser && state.roleSelected) {
        const { doc, updateDoc, serverTimestamp } = fb.fsMod;
        try {
          await updateDoc(doc(fb.db, "users", state.authUser.uid), {
            selectedCity: city,
            updatedAt: serverTimestamp()
          });
        } catch (err) { console.warn(err); }
      }
      showToast(`Filtered to ${city}`);
    });
  });
}

function openPaymentModal(chat) {
  const fee = Number(state.settings.unlockFee || DEFAULT_SETTINGS.unlockFee);
  const upiId = state.settings.upiId || DEFAULT_SETTINGS.upiId;
  const payee = state.settings.adminDisplayName || DEFAULT_SETTINGS.adminDisplayName;
  const upiGeneric = buildUpiUri("upi://pay", upiId, payee, fee);
  const phonePeLink = buildUpiUri("phonepe://pay", upiId, payee, fee);
  const gpayLink = buildUpiUri("tez://upi/pay", upiId, payee, fee);
  const paytmLink = buildUpiUri("paytmmp://pay", upiId, payee, fee);

  let proofDataUrl = chat.proofScreenshotBase64 || "";
  let proofKb = null;

  const modalRoot = document.getElementById("modal-root");
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="upi-backdrop">
      <div class="modal-sheet">
        <div class="sheet-handle"></div>
        <h2 style="margin:0;text-align:center;font-family:var(--font-display);font-size:20px;">Hire / Connect — ₹${fee}</h2>
        <p style="margin:4px 0 10px;text-align:center;color:var(--slate-500);font-size:12.5px;">0% fee · Pay via UPI &amp; submit Screenshot or 12-digit UTR. Returning never auto-unlocks.</p>

        <div class="upi-links-grid">
          <a class="upi-app-btn primary" href="${esc(phonePeLink)}">Pay ₹${fee} via PhonePe</a>
          <div class="upi-row-two">
            <a class="upi-app-btn" href="${esc(gpayLink)}">Google Pay</a>
            <a class="upi-app-btn" href="${esc(paytmLink)}">Paytm</a>
          </div>
          <a class="upi-app-btn emerald-outline" href="${esc(upiGeneric)}">Pay via Any UPI App</a>
        </div>

        <div class="qr-box" style="width:100%;max-width:260px;">
          ${state.settings.qrCodeBase64
            ? `<img class="qr-image" src="${esc(state.settings.qrCodeBase64)}" alt="Admin UPI QR Code"/>`
            : `<div class="qr-grid"><span>UPI ₹${fee}</span></div>`}
          <div style="font-size:12px;font-weight:700;color:var(--slate-900);">${esc(payee)}</div>
          <button class="btn btn-outline btn-sm" id="copy-upi-btn" style="margin-top:8px;">${esc(upiId)} · Copy UPI</button>
        </div>

        <label class="field-label" style="margin-top:14px;">Upload Payment Screenshot (Auto 80–120 KB)</label>
        <input id="proof-file-input" type="file" accept="image/*" class="field-input"/>
        <div id="proof-preview-wrap">
          ${proofDataUrl ? `<img class="proof-preview-img" src="${esc(proofDataUrl)}" alt="Payment screenshot"/>` : ""}
        </div>

        <div class="or-divider">— OR ENTER 12-DIGIT UTR —</div>
        <input id="utr-input" class="field-input" inputmode="numeric" maxlength="12" value="${esc(chat.utrNumber || "")}" placeholder="12-digit UTR / Ref Number (e.g. 436812904411)"/>

        <button class="btn btn-emerald btn-block" id="submit-proof-btn" style="margin-top:14px;">Submit Proof for Admin Verification</button>
        <p class="trust-microcopy">${esc(trustCopy())}</p>
      </div>
    </div>`;

  modalRoot.querySelector("#upi-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "upi-backdrop") closeModal();
  });

  modalRoot.querySelector("#copy-upi-btn").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(upiId); } catch (_) {}
    showToast(`Copied UPI: ${upiId}`);
  });

  modalRoot.querySelector("#proof-file-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await compressImageFile(file);
      proofDataUrl = dataUrl;
      proofKb = kb;
      modalRoot.querySelector("#proof-preview-wrap").innerHTML =
        `<img class="proof-preview-img" src="${esc(dataUrl)}" alt="Payment screenshot"/><div class="trust-microcopy">Compressed to ${kb} KB</div>`;
    } catch (err) {
      showToast(err.message || "Compression failed");
    }
  });

  modalRoot.querySelector("#submit-proof-btn").addEventListener("click", async () => {
    const utr = modalRoot.querySelector("#utr-input").value.replace(/\D/g, "").slice(0, 12);
    const hasUtr = utr.length === 12;
    const hasShot = Boolean(proofDataUrl && proofDataUrl.length >= 100);
    if (!hasUtr && !hasShot) {
      return showToast("Upload a payment screenshot or enter a valid 12-digit UTR.");
    }
    const proofType = hasUtr && hasShot ? "both" : hasShot ? "screenshot" : "utr";
    const { db, fsMod } = fb;
    const { doc, updateDoc, addDoc, collection, serverTimestamp } = fsMod;
    try {
      const chatUpdates = {
        unlockStatus: "pending_verification",
        lastMessage: proofType === "both"
          ? `UPI screenshot & UTR ${utr} submitted for verification.`
          : proofType === "screenshot"
            ? "UPI payment screenshot submitted for verification."
            : `UTR ${utr} submitted for verification.`,
        updatedAt: serverTimestamp()
      };
      if (hasUtr) chatUpdates.utrNumber = utr;
      if (hasShot) chatUpdates.proofScreenshotBase64 = proofDataUrl;
      await updateDoc(doc(db, "chats", chat.id), chatUpdates);

      await addDoc(collection(db, "unlockRequests"), {
        chatId: chat.id,
        requesterId: state.authUser.uid,
        requesterName: state.account?.displayName || state.authUser.displayName || "User",
        requesterRole: state.activeRole,
        targetName: state.activeRole === "shop" ? chat.creatorName : chat.shopName,
        city: chat.city,
        amount: fee,
        utrNumber: hasUtr ? utr : "",
        ...(hasShot ? { screenshotBase64: proofDataUrl } : {}),
        proofType,
        status: "pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      closeModal();
      showToast("Proof submitted! Chat stays locked until Admin verifies money in bank/PhonePe.");
    } catch (err) {
      showToast(err.message || "Could not submit proof.");
    }
  });
}

/* --- VIEWS --- */

function renderWelcome() {
  return `
    <div class="hero-card">
      <div class="brand-group">
        ${LOGO_SVG}
        <div>
          <h1 class="brand-title">CityCollab</h1>
          <div class="brand-subtitle">Verified Local Collabs</div>
        </div>
      </div>
      <div class="hero-img-wrap">
        <img src="./assets/hero-collab.jpg" alt="Young male local creator shaking hands with a young male shopkeeper"/>
      </div>
      <h2 class="hero-heading">Hire verified local creators.<br/>Grow your city business.</h2>
      <p class="hero-copy">100% live Firebase Firestore marketplace — dynamic cities, Green Tick verification, and ₹${esc(state.settings.unlockFee)} Admin-First Escrow.</p>
    </div>

    <div class="section">
      ${!state.firebaseConfigured ? `
        <div class="setup-banner">
          <strong>Live Firebase Setup Needed:</strong> Add your web app <code>apiKey</code> and <code>appId</code> inside <code>./app.js</code> (<code>FIREBASE_CONFIG</code>) to enable Google Sign-In &amp; live Firestore sync. Mock/demo data is disabled.
        </div>` : ""}
      <div class="feature-grid">
        <div class="feature-tile"><div class="feature-icon">✓</div><div><strong>Green Tick</strong><span>Manual Admin Check</span></div></div>
        <div class="feature-tile"><div class="feature-icon">🔒</div><div><strong>Contact Lock</strong><span>Zero Spam Calls</span></div></div>
        <div class="feature-tile"><div class="feature-icon">₹${esc(state.settings.unlockFee)}</div><div><strong>UPI Deep Link</strong><span>0% Gateway Fee</span></div></div>
        <div class="feature-tile"><div class="feature-icon">📍</div><div><strong>1-Tap Cities</strong><span>Live Admin Managed</span></div></div>
      </div>
      <div style="margin-top:16px;">
        <button class="btn btn-emerald btn-block" id="google-signin-btn" ${!state.firebaseConfigured ? "disabled" : ""}>Sign in with Google</button>
      </div>
    </div>`;
}

function renderRolePicker() {
  return `
    <div class="dark-header">
      <div class="brand-group">${LOGO_SVG}<div><h1 class="brand-title">CityCollab</h1><div class="brand-subtitle">Verified Local Collabs</div></div></div>
    </div>
    <div class="section" style="padding-top:28px;">
      ${VERIFIED_BADGE_HTML("Strict Role Separation")}
      <h2 style="margin:14px 0 6px;font-family:var(--font-display);font-size:24px;">Welcome! Choose your role</h2>
      <p style="margin:0 0 20px;color:var(--slate-600);font-size:13.5px;">Creators see ONLY Shops. Shops see ONLY Creators.</p>
      <div class="card" id="pick-shop-btn" style="cursor:pointer;border:1.5px solid var(--emerald);">
        <strong style="font-size:16px;">I'm a Shop / Business</strong>
        <p style="margin:4px 0 0;color:var(--slate-600);font-size:12.5px;">Browse Admin-approved micro-creators and hire via ₹${esc(state.settings.unlockFee)} escrow chat.</p>
      </div>
      <div class="card" id="pick-creator-btn" style="cursor:pointer;">
        <strong style="font-size:16px;">I'm a Micro-Creator</strong>
        <p style="margin:4px 0 0;color:var(--slate-600);font-size:12.5px;">Browse verified shop campaigns &amp; barter offers. Real contact stays locked.</p>
      </div>
    </div>`;
}

function renderShopBanner(shop) {
  const tone = /food|cafe/i.test(shop.category || "")
    ? "tone-cafe"
    : /mobile|tech/i.test(shop.category || "")
      ? "tone-tech"
      : "";
  if (shop.avatarBase64) {
    return `
      <div class="banner-wrap">
        <img src="${esc(shop.avatarBase64)}" alt="${esc(shop.shopName)} storefront"/>
        ${shop.approved ? `<div class="banner-badge-tr">${VERIFIED_BADGE_HTML()}</div>` : ""}
        <div class="banner-chip-bl">${esc(shop.city)} · ${esc(shop.category)}</div>
      </div>`;
  }
  return `
    <div class="auto-storefront ${tone}">
      <div class="auto-storefront-icon">${STOREFRONT_ICON_SVG}</div>
      <h3 class="auto-storefront-name">${esc(shop.shopName || "Verified Local Shop")}</h3>
      ${shop.approved ? `<div class="banner-badge-tr">${VERIFIED_BADGE_HTML()}</div>` : ""}
      <div class="banner-chip-bl">${esc(shop.city)} · ${esc(shop.category)}</div>
    </div>`;
}

function renderFeed() {
  const cats = [ALL_CATEGORIES, ...activeCategories().map((c) => c.name)];
  const q = state.searchQuery.trim().toLowerCase();
  const isShop = state.activeRole === "shop";
  const fee = Number(state.settings.unlockFee || DEFAULT_SETTINGS.unlockFee);

  const items = isShop
    ? state.creators.filter((c) =>
        c.approved &&
        (state.selectedCity === ALL_CITIES || c.city === state.selectedCity) &&
        (state.selectedCategory === ALL_CATEGORIES || c.category === state.selectedCategory) &&
        (!q || (c.displayName + " " + c.category + " " + c.city + " " + (c.bio || "")).toLowerCase().includes(q))
      )
    : state.shops.filter((s) =>
        s.approved &&
        (state.selectedCity === ALL_CITIES || s.city === state.selectedCity) &&
        (state.selectedCategory === ALL_CATEGORIES || s.category === state.selectedCategory) &&
        (!q || (s.shopName + " " + s.campaignTitle + " " + s.category + " " + s.city).toLowerCase().includes(q))
      );

  return `
    <div class="dark-header">
      <div class="header-row">
        <div class="brand-group">
          ${LOGO_SVG}
          <div>
            <h1 class="brand-title">CityCollab</h1>
            <div class="brand-subtitle">Verified Local Collabs</div>
          </div>
        </div>
        <button class="city-pill" id="open-city-picker">📍 ${esc(state.selectedCity)} ▾</button>
      </div>
      <div class="search-box">
        <span style="color:var(--slate-400);">🔍</span>
        <input id="feed-search" placeholder="Search ${isShop ? "creators" : "shop campaigns"} in ${esc(state.selectedCity)}..." value="${esc(state.searchQuery)}"/>
      </div>
    </div>

    <div class="chips-row">
      ${cats.map((c) => `<button class="chip ${state.selectedCategory === c ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
    </div>

    <div class="section" style="padding-top:4px;">
      ${items.length === 0 ? `
        <div class="empty-card">
          <div style="font-size:28px;">📍</div>
          <h3>No approved ${isShop ? "creators" : "campaigns"} in ${esc(state.selectedCity)} yet</h3>
          <p style="margin:0;font-size:12.5px;">Switch to All Cities or reset the category filter.</p>
        </div>` : isShop ? items.map((c) => `
        <article class="card">
          <div class="card-top">
            <div class="avatar">${c.avatarBase64 ? `<img src="${esc(c.avatarBase64)}" alt="${esc(c.displayName)}"/>` : esc(initialsOf(c.displayName))}</div>
            <div class="card-head-text">
              <h3 class="card-name">${esc(c.displayName)}</h3>
              <div class="card-sub">${esc(c.handleMasked)} · Locked until verified</div>
            </div>
            ${c.approved ? VERIFIED_BADGE_HTML() : ""}
          </div>
          ${c.bio ? `<p class="card-bio">${esc(c.bio)}</p>` : ""}
          <div class="stats-grid">
            <div class="stat-tile"><div class="stat-label">Followers</div><div class="stat-value">${esc(c.followersLabel)}</div></div>
            <div class="stat-tile"><div class="stat-label">Avg. Views</div><div class="stat-value">${esc(c.avgViewsLabel)}</div></div>
            <div class="stat-tile"><div class="stat-label">Category</div><div class="stat-value">${esc(c.category)}</div></div>
            <div class="stat-tile"><div class="stat-label">City</div><div class="stat-value">${esc(c.city)}</div></div>
          </div>
          <div class="pill-row">
            <span class="pill pill-emerald">Starting ₹${esc(c.startingPrice)}</span>
            ${c.barterAccepted ? `<span class="pill pill-slate">Barter Accepted</span>` : ""}
          </div>
          <div class="lock-strip">🔒 Real Instagram/YouTube link &amp; WhatsApp number stay hidden until Admin unlocks.</div>
          <button class="btn btn-emerald btn-block" data-hire="${esc(c.id)}">Hire / Connect — ₹${fee}</button>
          <p class="trust-microcopy">${esc(trustCopy())}</p>
        </article>`).join("") : items.map((s) => `
        <article class="card card-flush">
          ${renderShopBanner(s)}
          <div class="card-body">
            <div style="font-size:12px;font-weight:700;color:var(--emerald-dark);">${esc(s.shopName)}</div>
            <h3 class="card-name" style="margin-top:2px;">${esc(s.campaignTitle)}</h3>
            <p class="card-bio">${esc(s.campaignOffer)}</p>
            <div class="pill-row" style="margin-bottom:12px;">
              <span class="pill ${s.barterOffer && !s.budgetAmount ? "pill-amber" : "pill-emerald"}">${esc(s.budgetLabel)}</span>
              <span class="pill pill-slate">Escrow Protected</span>
            </div>
            <button class="btn btn-emerald btn-block" data-apply="${esc(s.id)}">Apply / Talk to Admin</button>
          </div>
        </article>`).join("")}
    </div>`;
}

function renderChats() {
  if (state.openChatId) {
    const chat = state.chats.find((c) => c.id === state.openChatId);
    if (!chat) { state.openChatId = null; return renderChats(); }
    const fee = Number(state.settings.unlockFee || DEFAULT_SETTINGS.unlockFee);
    return `
      <div class="chat-shell">
        <div class="dark-header">
          <div class="chat-header-row">
            <button class="back-btn" id="chat-back">←</button>
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(chat.dealTitle)}</div>
              <div style="font-size:11px;color:var(--slate-400);">${esc(chat.shopName)} ↔ ${esc(chat.creatorName)} · ${esc(chat.city)}</div>
            </div>
            <span class="pill ${chat.unlocked ? "pill-emerald" : "pill-amber"}">${chat.unlocked ? "Unlocked" : "Locked"}</span>
          </div>
        </div>
        ${chat.unlocked ? `
          <div class="chat-banner unlocked">
            <strong>🔓 Direct Chat Unlocked · Verified Contacts</strong>
            ${chat.unlockedCreatorContact ? `<div style="margin-top:4px;">Creator: ${esc(chat.unlockedCreatorContact)}</div>` : ""}
            ${chat.unlockedShopContact ? `<div>Shop: ${esc(chat.unlockedShopContact)}</div>` : ""}
          </div>` : `
          <div class="chat-banner locked">
            <strong>🔒 ${chat.unlockStatus === "pending_verification" ? "Proof Pending Admin Check" : "Admin-First Chat Active · Direct Contact Locked"}</strong>
            <div style="margin:4px 0 8px;">Returning from UPI never auto-unlocks. Pay ₹${fee} &amp; submit screenshot or 12-digit UTR.</div>
            <button class="btn btn-emerald btn-block" id="open-upi-btn" style="min-height:46px;">${chat.unlockStatus === "pending_verification" ? "View UPI QR / Update Proof" : `Hire / Connect — ₹${fee}`}</button>
          </div>`}
        <div class="messages-area">
          ${state.activeMessages.map((m) => {
            const cls = m.senderRole === "admin" ? "admin" : m.senderId === state.authUser?.uid ? "me" : "other";
            return `<div class="bubble ${cls}"><div class="bubble-sender">${esc(m.senderRole === "admin" ? "CityCollab Admin" : m.senderName)}</div><div>${esc(m.text)}</div></div>`;
          }).join("")}
        </div>
        ${state.contactWarning ? `<div class="warning-strip" id="dismiss-warn">⚠️ ${esc(state.contactWarning)}</div>` : ""}
        <div class="composer">
          <input id="chat-draft" placeholder="${chat.unlocked ? "Message directly..." : "Message Admin (no @handle or phone)..."}"/>
          <button class="send-btn" id="chat-send">➤</button>
        </div>
      </div>`;
  }

  return `
    <div class="dark-header">
      <div class="brand-group">${LOGO_SVG}<div><h1 class="brand-title">Deal Chats</h1><div class="brand-subtitle">Admin-First Escrow threads</div></div></div>
    </div>
    <div class="section">
      ${state.chats.length === 0
        ? `<div class="empty-card"><h3>No deal chats yet</h3><p style="margin:0;font-size:12.5px;">Tap Hire / Connect or Apply on a verified card to start.</p></div>`
        : state.chats.map((c) => `
          <div class="card" data-open-chat="${esc(c.id)}" style="cursor:pointer;">
            <div style="display:flex;justify-content:space-between;gap:8px;">
              <strong style="font-size:14.5px;">${esc(c.dealTitle)}</strong>
              <span class="pill ${c.unlocked ? "pill-emerald" : c.unlockStatus === "pending_verification" ? "pill-amber" : "pill-slate"}">${c.unlocked ? "Unlocked" : c.unlockStatus === "pending_verification" ? "Proof Pending" : "Locked"}</span>
            </div>
            <div style="font-size:11.5px;color:var(--emerald-dark);margin-top:4px;">${esc(c.shopName)} ↔ ${esc(c.creatorName)} · ${esc(c.city)}</div>
            <div style="font-size:12.5px;color:var(--slate-600);margin-top:6px;">${esc(c.lastMessage || "")}</div>
          </div>`).join("")}
    </div>`;
}

function renderAlerts() {
  const list = state.notifications.filter((n) => {
    const cityOk = n.targetCity === ALL_CITIES || state.selectedCity === ALL_CITIES || n.targetCity === state.selectedCity;
    const roleOk = isAdminUser() || n.targetRole === "all" || n.targetRole === state.activeRole;
    return cityOk && roleOk;
  });
  return `
    <div class="dark-header">
      <div class="brand-group">${LOGO_SVG}<div><h1 class="brand-title">City Alerts</h1><div class="brand-subtitle">Filtered for ${esc(state.selectedCity)}</div></div></div>
    </div>
    <div class="section">
      ${list.length === 0
        ? `<div class="empty-card"><h3>No alerts yet</h3><p style="margin:0;font-size:12.5px;">Admin broadcasts appear here live.</p></div>`
        : list.map((n) => `
          <div class="card">
            <strong style="font-size:14.5px;">${esc(n.title)}</strong>
            <p class="card-bio" style="margin:6px 0;">${esc(n.body)}</p>
            <div class="pill-row"><span class="pill pill-emerald">${esc(n.targetCity)}</span><span class="pill pill-slate">${esc(n.fcmTopic)}</span></div>
          </div>`).join("")}
    </div>`;
}

function renderProfile() {
  const isCreator = state.activeRole === "creator";
  const p = isCreator ? state.myCreatorProfile : state.myShopProfile;
  const c = state.myPrivateContact;
  const name = isCreator ? (p?.displayName || state.account?.displayName || "") : (p?.shopName || state.account?.displayName || "");
  return `
    <div class="dark-header">
      <div class="brand-group">
        ${LOGO_SVG}
        <div>
          <h1 class="brand-title">${isCreator ? "Creator Profile" : "Shop / Brand Profile"}</h1>
          <div class="brand-subtitle">${esc(state.authUser?.email || "")}</div>
        </div>
      </div>
    </div>
    <div class="section">
      <div class="card">
        <label class="field-label">Upload Photo (Optional · Auto 80–120 KB)</label>
        <input id="prof-avatar" type="file" accept="image/*" class="field-input"/>
        <label class="field-label">${isCreator ? "Creator Name" : "Shop / Brand Name"}</label>
        <input id="prof-name" class="field-input" value="${esc(name)}"/>
        <label class="field-label">City</label>
        <select id="prof-city" class="field-select">
          ${activeCities().map((ci) => `<option value="${esc(ci.name)}" ${p?.city === ci.name ? "selected" : ""}>${esc(ci.name)}</option>`).join("")}
        </select>
        <label class="field-label">Category</label>
        <select id="prof-cat" class="field-select">
          ${activeCategories().map((ca) => `<option value="${esc(ca.name)}" ${p?.category === ca.name ? "selected" : ""}>${esc(ca.name)}</option>`).join("")}
        </select>
        <label class="field-label">${isCreator ? "Short Bio" : "Campaign Title"}</label>
        <input id="prof-title" class="field-input" value="${esc(isCreator ? (p?.bio || "") : (p?.campaignTitle || ""))}"/>
        ${isCreator ? `
          <div class="row-2">
            <div><label class="field-label">Followers</label><input id="prof-followers" class="field-input" type="number" value="${esc(p?.followersCount || "")}"/></div>
            <div><label class="field-label">Avg Views</label><input id="prof-views" class="field-input" type="number" value="${esc(p?.avgViewsCount || "")}"/></div>
          </div>` : `
          <label class="field-label">Deliverables</label>
          <input id="prof-offer" class="field-input" value="${esc(p?.campaignOffer || "1 Reel + 1 Story")}"/>`}
        <label class="field-label">${isCreator ? "Starting Rate (₹)" : "Budget (₹)"}</label>
        <input id="prof-price" class="field-input" type="number" value="${esc(isCreator ? (p?.startingPrice || 500) : (p?.budgetAmount || 800))}"/>
        <div class="switch-row">
          <span>${isCreator ? "Barter Accepted" : "Free Product Barter Offer"}</span>
          <input id="prof-barter" type="checkbox" ${((isCreator ? p?.barterAccepted : p?.barterOffer) ? "checked" : "")}/>
        </div>
        <label class="field-label">Private Phone / WhatsApp (Admin Only)</label>
        <input id="prof-phone" class="field-input" value="${esc(c?.phone || "")}"/>
        <label class="field-label">Instagram / YouTube URL (Admin Only)</label>
        <input id="prof-url" class="field-input" value="${esc(c?.socialUrl || "")}"/>
        <button class="btn btn-emerald btn-block" id="save-profile-btn" style="margin-top:14px;">Submit for Green Tick Verification</button>
      </div>
      <button class="btn btn-danger-outline btn-block" id="signout-btn">Sign Out</button>
    </div>`;
}

function renderAdmin() {
  if (!isAdminUser()) return "";
  const counts = pendingCount();
  const tabs = [`Approvals (${counts.pC + counts.pS})`, "Cities & Tags", `Unlocks (${counts.pU})`, "Chats & Push", "Settings"];
  let body = "";

  if (state.adminTab === 0) {
    body = `
      <h3 style="margin:4px 0 8px;">Creators (${state.creators.length})</h3>
      ${state.creators.map((c) => {
        const priv = state.adminPrivateContacts[c.userId];
        return `<div class="card">
          <div style="display:flex;justify-content:space-between;gap:8px;">
            <div><strong>${esc(c.displayName)}</strong><div style="font-size:11.5px;color:var(--slate-500);">${esc(c.city)} · ${esc(c.category)} · ${esc(c.followersLabel)}</div></div>
            ${c.approved ? VERIFIED_BADGE_HTML() : `<span class="pill pill-amber">${esc(c.approvalStatus)}</span>`}
          </div>
          ${priv ? `<div style="font-size:11.5px;color:var(--slate-600);margin-top:6px;">📞 ${esc(priv.phone)} · 🔗 ${esc(priv.socialUrl)}</div>` : ""}
          <div class="row-2" style="margin-top:10px;">
            <button class="btn btn-emerald btn-sm" data-adm-cr="${esc(c.id)}" data-ok="1">Approve ✓</button>
            <button class="btn btn-danger-outline btn-sm" data-adm-cr="${esc(c.id)}" data-ok="0">Reject</button>
          </div>
        </div>`;
      }).join("")}
      <h3 style="margin:12px 0 8px;">Shops (${state.shops.length})</h3>
      ${state.shops.map((s) => `
        <div class="card">
          <div style="display:flex;justify-content:space-between;gap:8px;">
            <div><strong>${esc(s.shopName)}</strong><div style="font-size:11.5px;color:var(--slate-500);">${esc(s.campaignTitle)} · ${esc(s.city)}</div></div>
            ${s.approved ? VERIFIED_BADGE_HTML() : `<span class="pill pill-amber">${esc(s.approvalStatus)}</span>`}
          </div>
          <div class="row-2" style="margin-top:10px;">
            <button class="btn btn-emerald btn-sm" data-adm-sh="${esc(s.id)}" data-ok="1">Approve ✓</button>
            <button class="btn btn-danger-outline btn-sm" data-adm-sh="${esc(s.id)}" data-ok="0">Reject</button>
          </div>
        </div>`).join("")}`;
  } else if (state.adminTab === 1) {
    body = `
      <div class="card">
        <strong>Unlimited Cities</strong>
        <div style="display:flex;gap:8px;margin-top:8px;">
          <input id="new-city-input" class="field-input" placeholder="e.g. Muzaffarpur"/>
          <button class="btn btn-emerald btn-sm" id="add-city-btn">Add</button>
        </div>
      </div>
      ${state.cities.map((c) => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:12px;">
          <span><strong>${esc(c.name)}</strong> · ${c.active ? "Active" : "Hidden"}</span>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-outline btn-sm" data-toggle-city="${esc(c.id)}">${c.active ? "Hide" : "Show"}</button>
            <button class="btn btn-danger-outline btn-sm" data-del-city="${esc(c.id)}">Del</button>
          </div>
        </div>`).join("")}
      <div class="card" style="margin-top:12px;">
        <strong>Categories</strong>
        <div style="display:flex;gap:8px;margin-top:8px;">
          <input id="new-cat-input" class="field-input" placeholder="e.g. Fitness"/>
          <button class="btn btn-slate btn-sm" id="add-cat-btn">Add</button>
        </div>
      </div>
      ${state.categories.map((c) => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:12px;">
          <span><strong>${esc(c.name)}</strong></span>
          <button class="btn btn-danger-outline btn-sm" data-del-cat="${esc(c.id)}">Del</button>
        </div>`).join("")}`;
  } else if (state.adminTab === 2) {
    body = `
      ${state.unlockRequests.length === 0 ? `<div class="empty-card"><h3>No unlock requests yet</h3></div>` :
        state.unlockRequests.map((r) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;gap:8px;">
              <strong>${esc(r.requesterName)} → ${esc(r.targetName)}</strong>
              <span class="pill ${r.status === "approved" ? "pill-emerald" : r.status === "rejected" ? "pill-rose" : "pill-amber"}">${esc(r.status)}</span>
            </div>
            <div style="font-size:12px;color:var(--slate-600);margin-top:4px;">₹${esc(r.amount)} · ${esc(r.city)} · Proof: ${esc((r.proofType || "utr").toUpperCase())}${r.utrNumber ? ` · UTR: ${esc(r.utrNumber)}` : ""}</div>
            ${r.screenshotBase64 ? `<img class="proof-preview-img" src="${esc(r.screenshotBase64)}" alt="Payment proof"/>` : ""}
            <button class="btn btn-emerald btn-block" style="margin-top:10px;min-height:46px;" data-adm-unlock="${esc(r.chatId)}" data-req="${esc(r.id)}" data-val="1">Approve &amp; Unlock Direct Chat</button>
            <button class="btn btn-danger-outline btn-block" style="margin-top:6px;min-height:44px;" data-adm-unlock="${esc(r.chatId)}" data-req="${esc(r.id)}" data-val="0">Reject / Keep Locked</button>
          </div>`).join("")}`;
  } else if (state.adminTab === 3) {
    body = `
      <div class="card">
        <strong>Broadcast Notification</strong>
        <input id="bc-title" class="field-input" style="margin-top:8px;" placeholder="Alert title"/>
        <input id="bc-body" class="field-input" style="margin-top:8px;" placeholder="Message"/>
        <select id="bc-city" class="field-select" style="margin-top:8px;">
          <option value="${ALL_CITIES}">All Cities</option>
          ${activeCities().map((c) => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join("")}
        </select>
        <button class="btn btn-emerald btn-block" id="bc-send-btn" style="margin-top:10px;">Send Broadcast</button>
      </div>
      ${state.chats.map((c) => `<div class="card" data-open-chat="${esc(c.id)}" style="cursor:pointer;"><strong>${esc(c.dealTitle)}</strong><div style="font-size:11.5px;color:var(--slate-500);">${c.unlocked ? "Unlocked" : "Locked"}</div></div>`).join("")}`;
  } else {
    body = `
      <div class="card">
        <strong>Live settings/app</strong>
        <label class="field-label">Unlock Fee (₹)</label>
        <input id="set-fee" class="field-input" type="number" value="${esc(state.settings.unlockFee)}"/>
        <label class="field-label">Admin UPI ID</label>
        <input id="set-upi" class="field-input" value="${esc(state.settings.upiId)}"/>
        <label class="field-label">Payee Display Name</label>
        <input id="set-name" class="field-input" value="${esc(state.settings.adminDisplayName)}"/>
        <label class="field-label">Trust Micro-copy</label>
        <input id="set-policy" class="field-input" value="${esc(state.settings.refundPolicyText)}"/>
        <label class="field-label">Upload Admin UPI QR Code Image</label>
        <input id="set-qr-file" type="file" accept="image/*" class="field-input"/>
        ${state.settings.qrCodeBase64 ? `<img class="qr-image" style="margin-top:10px;" src="${esc(state.settings.qrCodeBase64)}" alt="QR Code"/>` : ""}
        <button class="btn btn-emerald btn-block" id="save-settings-btn" style="margin-top:12px;">Save settings/app</button>
      </div>`;
  }

  return `
    <div class="dark-header"><div class="brand-group">${LOGO_SVG}<div><h1 class="brand-title">Admin Dashboard</h1><div class="brand-subtitle">Verified role === "admin"</div></div></div></div>
    <div class="admin-tabs">${tabs.map((t, i) => `<button class="admin-tab ${state.adminTab === i ? "active" : ""}" data-adm-tab="${i}">${esc(t)}</button>`).join("")}</div>
    <div class="section">${body}</div>`;
}

function renderBottomNav() {
  const counts = pendingCount();
  const items = [
    ["feed", "Explore", "🧭"],
    ["chats", "Chats", "💬"],
    ["alerts", "Alerts", "🔔"],
    ["profile", "Profile", "👤"]
  ];
  if (isAdminUser()) items.push(["admin", "Admin", "🛡️"]);
  return `
    <nav class="bottom-nav">
      ${items.map(([id, label, icon]) => `
        <button class="nav-item ${state.activeTab === id ? "active" : ""}" data-tab="${id}">
          <span class="nav-icon">${icon}</span>
          <span>${label}</span>
          ${id === "admin" && counts.total > 0 ? `<span class="nav-badge">${counts.total}</span>` : ""}
        </button>`).join("")}
    </nav>`;
}

function render() {
  const appEl = document.getElementById("app");
  if (!appEl) return;
  if (!state.authUser) {
    appEl.innerHTML = renderWelcome();
    bindWelcome();
    return;
  }
  if (!state.roleSelected) {
    appEl.innerHTML = renderRolePicker();
    bindRolePicker();
    return;
  }
  let view = "";
  if (state.activeTab === "feed") view = renderFeed();
  else if (state.activeTab === "chats") view = renderChats();
  else if (state.activeTab === "alerts") view = renderAlerts();
  else if (state.activeTab === "profile") view = renderProfile();
  else if (state.activeTab === "admin" && isAdminUser()) view = renderAdmin();
  else view = renderFeed();

  appEl.innerHTML = `<main style="flex:1;padding-bottom:${state.openChatId ? "0" : "76px"};">${view}</main>${state.openChatId ? "" : renderBottomNav()}`;
  bindMain();
}

function bindWelcome() {
  const btn = document.getElementById("google-signin-btn");
  if (btn && fb) {
    btn.addEventListener("click", async () => {
      try {
        const provider = new fb.authMod.GoogleAuthProvider();
        await fb.authMod.signInWithPopup(fb.auth, provider);
      } catch (err) {
        showToast(err.message || "Sign-in cancelled");
      }
    });
  }
}

function bindRolePicker() {
  const saveRole = async (role) => {
    const { doc, setDoc, serverTimestamp } = fb.fsMod;
    try {
      await setDoc(doc(fb.db, "users", state.authUser.uid), {
        userId: state.authUser.uid,
        displayName: state.authUser.displayName || "CityCollab User",
        role,
        selectedCity: activeCities()[0]?.name || "Bettiah",
        fcmTokenReady: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (err) { showToast(err.message || "Failed to save role"); }
  };
  document.getElementById("pick-shop-btn")?.addEventListener("click", () => saveRole("shop"));
  document.getElementById("pick-creator-btn")?.addEventListener("click", () => saveRole("creator"));
}

let pendingAvatarData = "";
let pendingQrData = null;

function bindMain() {
  document.querySelectorAll("[data-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      const tab = b.getAttribute("data-tab");
      if (tab === "admin" && !isAdminUser()) return;
      state.activeTab = tab;
      state.openChatId = null;
      render();
    });
  });

  document.getElementById("open-city-picker")?.addEventListener("click", openCityPicker);
  document.getElementById("feed-search")?.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    render();
    const el = document.getElementById("feed-search");
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  });
  document.querySelectorAll("[data-cat]").forEach((b) => {
    b.addEventListener("click", () => { state.selectedCategory = b.getAttribute("data-cat"); render(); });
  });

  document.querySelectorAll("[data-hire]").forEach((b) => {
    b.addEventListener("click", async () => {
      const creator = state.creators.find((c) => c.id === b.getAttribute("data-hire"));
      if (!creator || !fb) return;
      const chatId = slugId(`deal_${state.authUser.uid.slice(0, 18)}_${creator.userId.slice(0, 18)}`);
      const { doc, getDoc, setDoc, serverTimestamp } = fb.fsMod;
      const ref = doc(fb.db, "chats", chatId);
      if (!(await getDoc(ref)).exists()) {
        await setDoc(ref, {
          creatorUserId: creator.userId,
          shopUserId: state.authUser.uid,
          creatorName: creator.displayName,
          shopName: state.account?.displayName || state.authUser.displayName || "Shop",
          creatorProfileId: creator.id,
          initiatorUserId: state.authUser.uid,
          initiatorRole: "shop",
          city: creator.city,
          dealTitle: `Hire ${creator.displayName} · ${creator.category}`,
          participantUids: [state.authUser.uid, creator.userId],
          unlocked: false,
          unlockStatus: "locked",
          unlockFee: Number(state.settings.unlockFee || DEFAULT_SETTINGS.unlockFee),
          lastMessage: "Deal chat started with CityCollab Admin.",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      openChatThread(chatId);
    });
  });

  document.querySelectorAll("[data-apply]").forEach((b) => {
    b.addEventListener("click", async () => {
      const shop = state.shops.find((s) => s.id === b.getAttribute("data-apply"));
      if (!shop || !fb) return;
      const chatId = slugId(`deal_${shop.userId.slice(0, 18)}_${state.authUser.uid.slice(0, 18)}`);
      const { doc, getDoc, setDoc, serverTimestamp } = fb.fsMod;
      const ref = doc(fb.db, "chats", chatId);
      if (!(await getDoc(ref)).exists()) {
        await setDoc(ref, {
          creatorUserId: state.authUser.uid,
          shopUserId: shop.userId,
          creatorName: state.account?.displayName || state.authUser.displayName || "Creator",
          shopName: shop.shopName,
          shopProfileId: shop.id,
          initiatorUserId: state.authUser.uid,
          initiatorRole: "creator",
          city: shop.city,
          dealTitle: `Apply: ${shop.campaignTitle}`,
          participantUids: [shop.userId, state.authUser.uid],
          unlocked: false,
          unlockStatus: "locked",
          unlockFee: Number(state.settings.unlockFee || DEFAULT_SETTINGS.unlockFee),
          lastMessage: "Applied via Admin-First Escrow chat.",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      openChatThread(chatId);
    });
  });

  document.querySelectorAll("[data-open-chat]").forEach((el) => {
    el.addEventListener("click", () => openChatThread(el.getAttribute("data-open-chat")));
  });
  document.getElementById("chat-back")?.addEventListener("click", () => { state.openChatId = null; render(); });
  document.getElementById("open-upi-btn")?.addEventListener("click", () => {
    const chat = state.chats.find((c) => c.id === state.openChatId);
    if (chat) openPaymentModal(chat);
  });
  document.getElementById("chat-send")?.addEventListener("click", async () => {
    const input = document.getElementById("chat-draft");
    const text = (input?.value || "").trim();
    const chat = state.chats.find((c) => c.id === state.openChatId);
    if (!text || !chat || !fb) return;
    if (!chat.unlocked && !isAdminUser()) {
      const warn = inspectContactLeak(text);
      if (warn) { state.contactWarning = warn; return render(); }
    }
    const { addDoc, collection, updateDoc, doc, serverTimestamp } = fb.fsMod;
    await addDoc(collection(fb.db, "chats", chat.id, "messages"), {
      senderId: state.authUser.uid,
      senderName: isAdminUser() ? "CityCollab Admin" : (state.account?.displayName || "User"),
      senderRole: isAdminUser() ? "admin" : state.activeRole,
      text,
      participantUids: chat.participantUids,
      audience: chat.unlocked ? "direct" : "admin_only",
      warningFlag: false,
      createdAt: serverTimestamp()
    });
    await updateDoc(doc(fb.db, "chats", chat.id), { lastMessage: text.slice(0, 180), updatedAt: serverTimestamp() });
    state.contactWarning = "";
    render();
  });

  document.getElementById("prof-avatar")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const { dataUrl, kb } = await compressImageFile(f);
    pendingAvatarData = dataUrl;
    showToast(`Photo compressed to ${kb} KB`);
  });

  document.getElementById("save-profile-btn")?.addEventListener("click", async () => {
    const { doc, setDoc, getDoc, updateDoc, serverTimestamp } = fb.fsMod;
    const uid = state.authUser.uid;
    const isCr = state.activeRole === "creator";
    const name = document.getElementById("prof-name").value.trim();
    const city = document.getElementById("prof-city").value;
    const cat = document.getElementById("prof-cat").value;
    const title = document.getElementById("prof-title").value.trim();
    const price = Number(document.getElementById("prof-price").value) || 0;
    const barter = document.getElementById("prof-barter").checked;
    const phone = document.getElementById("prof-phone").value.trim();
    const url = document.getElementById("prof-url").value.trim();
    if (name.length < 2 || phone.length < 6) return showToast("Enter a valid name and private phone number.");

    const col = isCr ? "creator_profiles" : "shop_profiles";
    const docId = slugId((isCr ? "cr_" : "sh_") + uid);
    const ref = doc(fb.db, col, docId);
    const exists = (await getDoc(ref)).exists();
    const payload = isCr ? {
      displayName: name, handleMasked: maskHandle(url || name), city, category: cat, bio: title,
      followersCount: Number(document.getElementById("prof-followers")?.value) || 0,
      followersLabel: compactNum(document.getElementById("prof-followers")?.value),
      avgViewsCount: Number(document.getElementById("prof-views")?.value) || 0,
      avgViewsLabel: compactNum(document.getElementById("prof-views")?.value),
      startingPrice: price, barterAccepted: barter, approved: false, approvalStatus: "pending",
      ...(pendingAvatarData ? { avatarBase64: pendingAvatarData } : {}), updatedAt: serverTimestamp()
    } : {
      shopName: name, city, category: cat, campaignTitle: title,
      campaignOffer: document.getElementById("prof-offer")?.value.trim() || "1 Reel + 1 Story",
      budgetLabel: barter && price === 0 ? "Free Product Barter" : barter ? `₹${price} + Barter` : `₹${price} Paid`,
      budgetAmount: price, barterOffer: barter, approved: false, approvalStatus: "pending",
      ...(pendingAvatarData ? { avatarBase64: pendingAvatarData } : {}), updatedAt: serverTimestamp()
    };
    if (exists) await updateDoc(ref, payload);
    else await setDoc(ref, { userId: uid, ...payload, createdAt: serverTimestamp() });

    const cRef = doc(fb.db, "private_contacts", uid);
    const cExists = (await getDoc(cRef)).exists();
    if (cExists) await updateDoc(cRef, { phone, socialUrl: url, updatedAt: serverTimestamp() });
    else await setDoc(cRef, { userId: uid, phone, socialUrl: url, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    showToast("Submitted for Admin Green Tick verification!");
  });

  document.getElementById("signout-btn")?.addEventListener("click", () => fb.authMod.signOut(fb.auth));

  // Admin listeners (strictly gated)
  if (!isAdminUser()) return;
  document.querySelectorAll("[data-adm-tab]").forEach((b) => {
    b.addEventListener("click", () => { state.adminTab = Number(b.getAttribute("data-adm-tab")); render(); });
  });
  document.querySelectorAll("[data-adm-cr]").forEach((b) => {
    b.addEventListener("click", async () => {
      const ok = b.getAttribute("data-ok") === "1";
      await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "creator_profiles", b.getAttribute("data-adm-cr")), {
        approved: ok, approvalStatus: ok ? "approved" : "rejected", updatedAt: fb.fsMod.serverTimestamp()
      });
      showToast(ok ? "Creator approved with Green Tick!" : "Rejected.");
    });
  });
  document.querySelectorAll("[data-adm-sh]").forEach((b) => {
    b.addEventListener("click", async () => {
      const ok = b.getAttribute("data-ok") === "1";
      await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "shop_profiles", b.getAttribute("data-adm-sh")), {
        approved: ok, approvalStatus: ok ? "approved" : "rejected", updatedAt: fb.fsMod.serverTimestamp()
      });
      showToast(ok ? "Shop approved with Green Tick!" : "Rejected.");
    });
  });
  document.getElementById("add-city-btn")?.addEventListener("click", async () => {
    const name = document.getElementById("new-city-input").value.trim();
    if (!name) return;
    await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, "cities", slugId(name)), {
      name, active: true, order: state.cities.length + 1,
      createdAt: fb.fsMod.serverTimestamp(), updatedAt: fb.fsMod.serverTimestamp()
    });
    showToast(`Added ${name}`);
  });
  document.querySelectorAll("[data-toggle-city]").forEach((b) => {
    b.addEventListener("click", async () => {
      const ci = state.cities.find((x) => x.id === b.getAttribute("data-toggle-city"));
      if (!ci) return;
      await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "cities", ci.id), { active: !ci.active, updatedAt: fb.fsMod.serverTimestamp() });
    });
  });
  document.querySelectorAll("[data-del-city]").forEach((b) => {
    b.addEventListener("click", async () => fb.fsMod.deleteDoc(fb.fsMod.doc(fb.db, "cities", b.getAttribute("data-del-city"))));
  });
  document.getElementById("add-cat-btn")?.addEventListener("click", async () => {
    const name = document.getElementById("new-cat-input").value.trim();
    if (!name) return;
    await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, "categories", slugId(name)), {
      name, active: true, order: state.categories.length + 1,
      createdAt: fb.fsMod.serverTimestamp(), updatedAt: fb.fsMod.serverTimestamp()
    });
  });
  document.querySelectorAll("[data-del-cat]").forEach((b) => {
    b.addEventListener("click", async () => fb.fsMod.deleteDoc(fb.fsMod.doc(fb.db, "categories", b.getAttribute("data-del-cat"))));
  });
  document.querySelectorAll("[data-adm-unlock]").forEach((b) => {
    b.addEventListener("click", async () => {
      const unlock = b.getAttribute("data-val") === "1";
      const chatId = b.getAttribute("data-adm-unlock");
      const reqId = b.getAttribute("data-req");
      const chat = state.chats.find((c) => c.id === chatId);
      const crP = chat ? state.adminPrivateContacts[chat.creatorUserId] : null;
      const shP = chat ? state.adminPrivateContacts[chat.shopUserId] : null;
      await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "chats", chatId), {
        unlocked: unlock,
        unlockStatus: unlock ? "unlocked" : "locked",
        unlockedCreatorContact: unlock && crP ? `${chat.creatorName} · ${crP.phone} · ${crP.socialUrl}` : "",
        unlockedShopContact: unlock && shP ? `${chat.shopName} · ${shP.phone} · ${shP.socialUrl}` : "",
        lastMessage: unlock ? "Direct chat unlocked by Admin!" : "Direct chat locked by Admin.",
        updatedAt: fb.fsMod.serverTimestamp()
      });
      await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "unlockRequests", reqId), {
        status: unlock ? "approved" : "rejected", updatedAt: fb.fsMod.serverTimestamp()
      });
      showToast(unlock ? "Approved & unlocked direct chat!" : "Kept locked.");
    });
  });
  document.getElementById("bc-send-btn")?.addEventListener("click", async () => {
    const title = document.getElementById("bc-title").value.trim();
    const body = document.getElementById("bc-body").value.trim();
    const targetCity = document.getElementById("bc-city").value;
    if (!title || !body) return;
    await fb.fsMod.addDoc(fb.fsMod.collection(fb.db, "notifications"), {
      title, body, targetCity, targetRole: "all", fcmTopic: cityTopic(targetCity),
      createdBy: state.authUser.uid, createdAt: fb.fsMod.serverTimestamp()
    });
    showToast("Broadcast sent!");
  });
  document.getElementById("set-qr-file")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const { dataUrl, kb } = await compressImageFile(f);
    pendingQrData = dataUrl;
    showToast(`QR compressed to ${kb} KB`);
  });
  document.getElementById("save-settings-btn")?.addEventListener("click", async () => {
    const payload = {
      unlockFee: Math.max(0, Number(document.getElementById("set-fee").value) || 49),
      upiId: document.getElementById("set-upi").value.trim() || DEFAULT_SETTINGS.upiId,
      adminDisplayName: document.getElementById("set-name").value.trim() || DEFAULT_SETTINGS.adminDisplayName,
      refundPolicyText: document.getElementById("set-policy").value.trim() || DEFAULT_SETTINGS.refundPolicyText,
      qrCodeBase64: pendingQrData !== null ? pendingQrData : (state.settings.qrCodeBase64 || ""),
      fcmEnabled: true,
      updatedAt: fb.fsMod.serverTimestamp()
    };
    await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, "settings", "app"), payload);
    pendingQrData = null;
    showToast("settings/app saved live!");
  });
}

render();
initFirebase();
