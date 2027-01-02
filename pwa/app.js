/*
 * CityCollab — 100% Live Firebase Firestore PWA (GitHub Pages Ready)
 * ==================================================================
 * - Strictly relative "./" paths so GitHub Pages subpath hosting works seamlessly.
 * - Zero mock/demo data. All feeds, cities, categories, chats, alerts, and unlocks
 *   read and write LIVE from Cloud Firestore.
 * - Blank-screen protection: Emerald loading spinner, strict null-checks,
 *   try/catch around Firebase init/listeners/rendering, and error card with Retry.
 * - Dual "Continue with Google" login (Creator / Shop) preserving existing roles
 *   (including "admin"). Client code NEVER assigns role: "admin".
 * - Manual ₹49 UPI deep links + live QR code (./assets/default-qr.png default,
 *   Admin replaceable) + Canvas-compressed (80-120KB) screenshot or 12-digit UTR.
 *   Returning from a UPI app NEVER auto-unlocks chat.
 */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDqccdts9XODd2nvdZff7s1HqkKk0aHApM",
  authDomain: "gen-lang-client-0556326007.firebaseapp.com",
  projectId: "gen-lang-client-0556326007",
  storageBucket: "gen-lang-client-0556326007.firebasestorage.app",
  messagingSenderId: "859551251427",
  appId: "1:859551251427:web:acae432fe2fce423f3bed6"
};

// Matches the provisioned Firestore named database for CityCollab.
const FIRESTORE_DATABASE_ID = "ai-studio-android-citycoll-8c8b16b5-b0fe-4ee0-9233-5aa22179343d";

const FCM_VAPID_KEY = "BK5nOz3rWn0OozOJ_Prblcihl-aSIZjaUp0065UnxKqQnqnviTqoktznY2QOganQ6_DOVym8t4jQOnn84ROsLEg";

const DEFAULT_QR_PATH = "./assets/default-qr.png";

const DEFAULT_SETTINGS = {
  upiId: "7361904475@ybl",
  unlockFee: 49,
  adminDisplayName: "CityCollab",
  refundPolicyText: "₹49 Unlock · Refund Guarantee if creator cancels",
  supportWhatsapp: "",
  announcementBanner: "",
  qrImageUrl: DEFAULT_QR_PATH,
  qrCodeBase64: "",
  fcmEnabled: true
};

const ALL_CITIES = "All Cities";
const ALL_CATEGORIES = "All";

const LOGO_SVG = `
<svg class="brand-logo-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="cc-logo-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#10B981"/>
      <stop offset="100%" stop-color="#047857"/>
    </linearGradient>
  </defs>
  <rect width="48" height="48" rx="13" fill="url(#cc-logo-bg)"/>
  <path d="M12 26C17.5 14 30.5 14 36 26" stroke="#FFFFFF" stroke-width="3.8" stroke-linecap="round"/>
  <path d="M12 26C17.5 36.5 30.5 36.5 36 26" stroke="#D1FAE5" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="12" cy="26" r="5" fill="#0F172A"/>
  <circle cx="12" cy="26" r="2.6" fill="#10B981"/>
  <circle cx="36" cy="26" r="5" fill="#0F172A"/>
  <circle cx="36" cy="26" r="2.6" fill="#10B981"/>
  <circle cx="24" cy="25.5" r="3" fill="#FFFFFF"/>
</svg>`;

const GOOGLE_G_SVG = `
<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
  <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"/>
</svg>`;

const STOREFRONT_ICON_SVG = `
<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 9l1.5-5h15L21 9"/>
  <path d="M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0"/>
  <path d="M5 12v8h14v-8"/>
  <path d="M10 20v-5h4v5"/>
</svg>`;

const BELL_ICON_SVG = `
<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
  <path d="M13.73 21a2 2 0 01-3.46 0"/>
</svg>`;

const RATE_RANGES = ["Under ₹500", "₹500–₹1,500", "₹1,500–₹3,000", "₹3,000+"];
const CONTENT_LANGUAGES = ["Hindi", "Bhojpuri", "English", "Hinglish"];

const VERIFIED_TICK_SVG = `
<svg class="verified-tick-icon" width="16" height="16" viewBox="0 0 24 24" aria-label="Verified" role="img">
  <circle cx="12" cy="12" r="11" fill="#1d9bf0"/>
  <path d="M7.5 12.4l3 3 6.2-6.4" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const HEART_SVG = (filled) => `
<svg width="18" height="18" viewBox="0 0 24 24" fill="${filled ? "#E11D48" : "none"}" stroke="${filled ? "#E11D48" : "currentColor"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
</svg>`;

function isProfileVerified(profile) {
  if (!profile) return false;
  if (profile.isVerified === true) return true;
  if (String(profile.status || "").toLowerCase() === "approved") return true;
  if (profile.isVerified === false) return false;
  if (String(profile.status || "").toLowerCase() === "pending") return false;
  return String(profile.approvalStatus || "").toLowerCase() === "approved" || profile.approved === true;
}

function renderAvatarWithTick(innerHtml, _verified, extraClass = "") {
  return `
    <div class="avatar-tick-wrap ${extraClass}">
      <div class="avatar">${innerHtml}</div>
    </div>`;
}

const VERIFIED_BADGE_HTML = (label = "Verified") => `
<span class="badge-admin-pill badge-verified-blue">
  ${VERIFIED_TICK_SVG}
  ${esc(label)}
</span>`;

function hasFirebaseKeys() {
  return Boolean(
    FIREBASE_CONFIG &&
    String(FIREBASE_CONFIG.apiKey || "").trim() &&
    String(FIREBASE_CONFIG.projectId || "").trim() &&
    String(FIREBASE_CONFIG.appId || "").trim()
  );
}

function getEffectiveFirebaseConfig() {
  const projectId = String(FIREBASE_CONFIG.projectId || "").trim();
  return {
    ...FIREBASE_CONFIG,
    authDomain: String(FIREBASE_CONFIG.authDomain || "").trim() || (projectId ? `${projectId}.firebaseapp.com` : "")
  };
}

function isStandaloneInstalled() {
  try {
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  } catch (_) {
    return false;
  }
}

const state = {
  firebaseConfigured: hasFirebaseKeys(),
  firebaseReady: false,
  authChecking: hasFirebaseKeys(),
  signingInUser: false,
  authError: "",
  fatalError: "",
  signingInRole: null,
  installAvailable: Boolean(window.__ccDeferredInstallPrompt) && !isStandaloneInstalled(),
  authUser: null,
  account: null,
  activeRole: "shop",
  showOnboardingPrompt: false,
  selectedCity: ALL_CITIES,
  selectedCategory: ALL_CATEGORIES,
  showSavedOnly: false,
  searchQuery: "",
  activeTab: "feed",
  editingProfile: false,
  adminTab: 0,
  openChatId: null,
  cities: [],
  categories: [],
  creators: [],
  shops: [],
  savedCreatorIds: [],
  savedShopIds: [],
  ratings: [],
  refundRequests: [],
  creatorPitches: [],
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
  lastSeenNotifMs: 0,
  pushSupported: false,
  pushPermission: typeof Notification !== "undefined" ? Notification.permission : "unsupported",
  pushEnabled: false,
  pushBusy: false,
  pushBannerDismissed: false,
  fcmToken: "",
  adminPushUsersCount: 0,
  adminPushTokensCount: 0
};

let fb = null;
let unsubs = [];
let roleUnsubs = [];
let msgUnsub = null;
let fcmMessageUnsub = null;
let fcmInstance = null;
let fcmSwReg = null;
let lastPrivilegeMode = null;
let authTimeoutId = null;
let authBootRunning = false;
let pendingAvatarData = "";
let pendingQrData = null;

try {
  // Clean up any legacy sessionStorage key from older builds
  sessionStorage.removeItem("cc_pending_role");
} catch (_) {}

/* --- SAFE HELPERS --- */

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isAdminUser() {
  // Strictly hidden & inaccessible unless Firestore users/{uid}.role === "admin"
  return Boolean(state.account && state.account.role === "admin");
}

function safeTimestampMs(ts) {
  try {
    if (!ts) return 0;
    if (typeof ts.toMillis === "function") return ts.toMillis();
    if (typeof ts.seconds === "number") return ts.seconds * 1000;
    if (typeof ts === "number") return ts;
    return 0;
  } catch (_) {
    return 0;
  }
}

function seenNotifKey(uid) {
  return `cc_last_seen_notif_${uid || "anon"}`;
}

function loadLastSeenNotif(uid) {
  try {
    return Number(localStorage.getItem(seenNotifKey(uid)) || "0") || 0;
  } catch (_) {
    return 0;
  }
}

function markNotificationsSeen() {
  if (!state.authUser) return;
  const now = Date.now();
  state.lastSeenNotifMs = now;
  try {
    localStorage.setItem(seenNotifKey(state.authUser.uid), String(now));
  } catch (_) {}
}

function effectiveQrSrc() {
  if (state.settings && state.settings.qrCodeBase64) return state.settings.qrCodeBase64;
  if (state.settings && state.settings.qrImageUrl) return state.settings.qrImageUrl;
  return DEFAULT_QR_PATH;
}

function initialsOf(name) {
  return String(name || "C")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => (p && p[0] ? p[0].toUpperCase() : ""))
    .join("") || "C";
}

function compactNum(n) {
  const num = Number(n) || 0;
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(num);
}

function parseFollowerInput(raw) {
  const trimmed = String(raw || "").trim().replace(/\s+/g, " ");
  if (!trimmed) return { count: 0, label: "0" };
  const clean = trimmed.replace(/,/g, "");
  const m = clean.match(/^(\d+(?:\.\d+)?)\s*([kKmM])?$/);
  let count = 0;
  if (m) {
    const base = parseFloat(m[1]);
    const suf = (m[2] || "").toLowerCase();
    const mult = suf === "m" ? 1000000 : suf === "k" ? 1000 : 1;
    count = Math.round(base * mult);
  } else {
    const digits = clean.replace(/[^\d.]/g, "");
    count = Math.round(parseFloat(digits) || 0);
  }
  count = Math.max(0, Math.min(100000000, Number.isFinite(count) ? count : 0));
  return { count, label: trimmed.slice(0, 20) || compactNum(count) };
}

function generateBrandedHandle(name, _city = "", uid = "") {
  const cleanName = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 12) || "user";
  const seed = String(uid || name || "1");
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 99;
  }
  const suffix = (hash % 99) + 1;
  return `@city_${cleanName}${suffix}`;
}

function getPendingRole() {
  try {
    const val = localStorage.getItem("pendingRole");
    return val === "creator" || val === "shop" ? val : "";
  } catch (_) {
    return "";
  }
}

function setPendingRole(role) {
  try {
    localStorage.setItem("pendingRole", role === "creator" ? "creator" : "shop");
  } catch (_) {}
}

function clearPendingRole() {
  try {
    localStorage.removeItem("pendingRole");
    sessionStorage.removeItem("cc_pending_role");
  } catch (_) {}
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

function currentUnlockFee() {
  const raw = Number(state.settings?.unlockFee);
  return Number.isFinite(raw) && raw >= 0 ? Math.round(raw) : DEFAULT_SETTINGS.unlockFee;
}

function supportWhatsappUrl() {
  const digits = String(state.settings?.supportWhatsapp || "").replace(/\D+/g, "");
  if (digits.length < 10) return "";
  const num = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${num}`;
}

function trustCopy() {
  const fee = currentUnlockFee();
  const policy = state.settings?.refundPolicyText || DEFAULT_SETTINGS.refundPolicyText;
  return policy.includes("₹") ? policy : `₹${fee} Unlock · ${policy}`;
}

function playSuccessChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 pleasant confirmation chime
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.0001, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.11 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.4);
    });
    setTimeout(() => { try { ctx.close(); } catch (_) {} }, 1200);
  } catch (_) {}
}

function showSubmissionSuccessModal(roleLabel = "Profile", isEdit = false) {
  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot) return;
  playSuccessChime();
  const title = isEdit ? "Profile Updated!" : "Successfully Submitted!";
  const sub = isEdit
    ? `Your ${esc(roleLabel.toLowerCase())} profile changes have been saved quietly. Your current approval status stays unchanged.`
    : `Your ${esc(roleLabel.toLowerCase())} profile is under review. You’ll receive your Verified Blue Tick as soon as Admin approves it.`;
  modalRoot.innerHTML = `
    <div class="modal-backdrop success-backdrop" id="success-backdrop">
      <div class="modal-sheet success-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="success-tick-ring">
          <svg class="success-tick-svg" viewBox="0 0 64 64" aria-hidden="true">
            <circle class="success-tick-circle" cx="32" cy="32" r="28" fill="#16A34A"/>
            <path class="success-tick-check" d="M20 33.5l8.2 8.2L44.5 24" fill="none" stroke="#FFFFFF" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h2 class="success-title">${esc(title)}</h2>
        <p class="success-sub">${sub}</p>
        <button class="btn btn-emerald btn-block" id="success-dashboard-btn" type="button">Return to Dashboard</button>
      </div>
    </div>`;
  const finish = () => {
    closeModal();
    state.activeTab = "feed";
    render();
  };
  modalRoot.querySelector("#success-dashboard-btn")?.addEventListener("click", finish);
  modalRoot.querySelector("#success-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "success-backdrop") finish();
  });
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

function formatTimeAgo(ms) {
  if (!ms) return "";
  const diff = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

/* On-device Canvas compression targeting 80-120 KB JPEG to protect Firebase free tier */
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read selected image."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file."));
        img.onload = () => {
          try {
            const maxDim = 680;
            let w = img.width || 600;
            let h = img.height || 600;
            if (Math.max(w, h) > maxDim) {
              const ratio = Math.min(maxDim / w, maxDim / h);
              w = Math.max(1, Math.round(w * ratio));
              h = Math.max(1, Math.round(h * ratio));
            }
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            if (!ctx) return reject(new Error("Canvas unavailable on this browser."));
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);

            let q = 0.82;
            let dataUrl = canvas.toDataURL("image/jpeg", q);
            while (Math.round((dataUrl.length * 3) / 4) > 118 * 1024 && q > 0.28) {
              q -= 0.08;
              dataUrl = canvas.toDataURL("image/jpeg", q);
            }
            const kb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
            resolve({ dataUrl, kb });
          } catch (err) {
            reject(err);
          }
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    } catch (err) {
      reject(err);
    }
  });
}

function showToast(msg) {
  try {
    const root = document.getElementById("toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = String(msg || "");
    root.innerHTML = "";
    root.appendChild(el);
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 3400);
  } catch (_) {}
}

function showPushToastBanner(title, body, targetTab = "alerts", chatId = "") {
  try {
    const root = document.getElementById("push-toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "push-toast-banner";
    el.setAttribute("role", "alert");
    el.innerHTML = `
      <div class="push-toast-icon" aria-hidden="true">🔔</div>
      <div style="flex:1;min-width:0;">
        <div class="push-toast-title">${esc(title || "CityCollab")}</div>
        <div class="push-toast-body">${esc(body || "You have a new notification.")}</div>
      </div>
      <button class="push-toast-close" type="button" aria-label="Dismiss notification">×</button>
    `;
    el.addEventListener("click", (e) => {
      if (e.target && e.target.classList && e.target.classList.contains("push-toast-close")) {
        el.remove();
        return;
      }
      el.remove();
      if (chatId) {
        state.activeTab = "chats";
        openChatThread(chatId);
      } else if (targetTab) {
        state.activeTab = targetTab;
        if (targetTab === "alerts") {
          markNotificationsSeen();
        }
        render();
      }
    });
    root.innerHTML = "";
    root.appendChild(el);
    clearTimeout(showPushToastBanner._t);
    showPushToastBanner._t = setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 6000);
  } catch (_) {}
}

function renderPushBanner(context = "profile") {
  const perm = typeof Notification !== "undefined" ? Notification.permission : "unsupported";
  state.pushPermission = perm;
  const savedTokens = Array.isArray(state.account?.fcmTokens) ? state.account.fcmTokens : [];
  const active = perm === "granted" && (state.pushEnabled || savedTokens.length > 0);
  const isAdminCtx = context === "admin";

  // Gentle dismissible prompt on Explore feed only when permission is still default
  if (context === "feed") {
    if (active || perm !== "default" || !state.pushSupported || state.pushBannerDismissed) return "";
    return `
      <div class="push-banner">
        <div class="push-banner-row">
          <div style="min-width:0;flex:1;">
            <div class="push-banner-title">🔔 Turn on instant alerts</div>
            <div class="push-banner-sub">Get real-time push alerts for approvals, payments &amp; unlocked chats — even when the app is closed.</div>
          </div>
        </div>
        <div class="push-banner-actions">
          <button class="btn btn-emerald btn-sm" data-enable-push="1" type="button" style="width:auto;" ${state.pushBusy ? "disabled" : ""}>${state.pushBusy ? "Enabling…" : "Enable Push Notifications"}</button>
          <button class="push-dismiss-btn" data-dismiss-push="1" type="button">Maybe later</button>
        </div>
      </div>`;
  }

  if (perm === "unsupported" || !state.pushSupported) {
    if (context === "alerts") return "";
    return `
      <div class="push-banner denied">
        <div class="push-banner-title">🔔 Push Notifications</div>
        <div class="push-banner-sub">Install CityCollab to your home screen on a supported browser (Chrome, Edge, Android, or iOS 16.4+) to receive background alerts.</div>
      </div>`;
  }

  if (active) {
    return `
      <div class="push-banner enabled">
        <div class="push-banner-row">
          <div style="min-width:0;flex:1;">
            <div class="push-banner-title">🔔 Push Notifications Active</div>
            <div class="push-banner-sub">This device is subscribed for live background &amp; foreground alerts.</div>
            ${isAdminCtx ? `
              <div class="push-stats-row">
                <span class="pill pill-emerald">${state.adminPushUsersCount} users enabled</span>
                <span class="pill pill-slate">${state.adminPushTokensCount} devices registered</span>
              </div>` : ""}
          </div>
          <button class="btn btn-outline btn-sm" data-enable-push="1" type="button" style="width:auto;flex-shrink:0;" ${state.pushBusy ? "disabled" : ""}>${state.pushBusy ? "Syncing…" : "Sync"}</button>
        </div>
      </div>`;
  }

  if (perm === "denied") {
    return `
      <div class="push-banner denied">
        <div class="push-banner-title">🔕 Notifications Blocked</div>
        <div class="push-banner-sub">Notifications are turned off in your browser settings. Enable them in site permissions to receive background alerts.</div>
        ${isAdminCtx ? `
          <div class="push-stats-row">
            <span class="pill pill-emerald">${state.adminPushUsersCount} users enabled</span>
            <span class="pill pill-slate">${state.adminPushTokensCount} devices registered</span>
          </div>` : ""}
      </div>`;
  }

  return `
    <div class="push-banner">
      <div style="min-width:0;">
        <div class="push-banner-title">🔔 Enable Push Notifications</div>
        <div class="push-banner-sub">${isAdminCtx
          ? "Receive instant alerts when new creators/shops sign up or submit ₹49 payment proofs — even when closed."
          : "Get notified instantly when Admin approves your profile, unlocks a chat, or a new message arrives."}</div>
        ${isAdminCtx ? `
          <div class="push-stats-row">
            <span class="pill pill-emerald">${state.adminPushUsersCount} users enabled</span>
            <span class="pill pill-slate">${state.adminPushTokensCount} devices registered</span>
          </div>` : ""}
      </div>
      <div class="push-banner-actions">
        <button class="btn btn-emerald btn-sm" data-enable-push="1" type="button" style="width:auto;" ${state.pushBusy ? "disabled" : ""}>${state.pushBusy ? "Enabling…" : "Enable Push Notifications"}</button>
      </div>
    </div>`;
}

async function waitForSwActive(reg, timeoutMs = 5000) {
  if (!reg || reg.active) return reg;
  const sw = reg.installing || reg.waiting;
  if (!sw) return reg;
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, timeoutMs);
    sw.addEventListener("statechange", () => {
      if (sw.state === "activated" || sw.state === "redundant") {
        clearTimeout(timer);
        resolve();
      }
    });
  });
  return reg;
}

async function getFcmServiceWorkerRegistration() {
  if (!("serviceWorker" in navigator)) return null;
  if (fcmSwReg) return fcmSwReg;
  // Subpath-safe dedicated scope so firebase-messaging-sw.js never overwrites ./sw.js
  const swUrl = new URL("./firebase-messaging-sw.js", window.location.href);
  const swScope = new URL("./firebase-cloud-messaging-push-scope/", window.location.href).pathname;
  const reg = await navigator.serviceWorker.register(swUrl.pathname, { scope: swScope });
  fcmSwReg = await waitForSwActive(reg);
  return fcmSwReg;
}

async function attachForegroundFcmListener() {
  if (!fb || !fb.msgMod || !fcmInstance || fcmMessageUnsub) return;
  try {
    fcmMessageUnsub = fb.msgMod.onMessage(fcmInstance, (payload) => {
      const notif = payload?.notification || {};
      const data = payload?.data || {};
      const title = notif.title || data.title || "CityCollab";
      const body = notif.body || data.body || "You have a new notification.";
      const tab = data.tab || "alerts";
      const chatId = data.chatId || "";
      showPushToastBanner(title, body, tab, chatId);
      // Immediately refresh Alerts bell badge count & active views
      render();
    });
  } catch (err) {
    console.warn("[CityCollab] Foreground FCM listener skipped:", err?.message || err);
  }
}

async function enablePushNotifications({ silent = false } = {}) {
  if (!fb || !state.authUser) return false;
  if (!state.pushSupported || !fb.msgMod || typeof Notification === "undefined") {
    if (!silent) showToast("Web Push is not supported in this browser.");
    return false;
  }

  let perm = Notification.permission;
  if (perm === "default" && !silent) {
    state.pushBusy = true;
    render();
    try {
      perm = await Notification.requestPermission();
    } catch (_) {
      perm = Notification.permission;
    }
  }
  state.pushPermission = perm;

  if (perm !== "granted") {
    state.pushBusy = false;
    render();
    if (!silent) {
      showToast(perm === "denied"
        ? "Notifications blocked. Allow them in browser settings."
        : "Notification permission dismissed.");
    }
    return false;
  }

  try {
    if (!silent) {
      state.pushBusy = true;
      render();
    }
    if (!fcmInstance) {
      fcmInstance = fb.msgMod.getMessaging(fb.app);
    }
    const swReg = await getFcmServiceWorkerRegistration();
    if (!swReg) throw new Error("Service worker unavailable.");

    const token = await fb.msgMod.getToken(fcmInstance, {
      vapidKey: FCM_VAPID_KEY,
      serviceWorkerRegistration: swReg
    });
    if (!token) throw new Error("Could not generate push notification token.");

    const { doc, updateDoc, arrayUnion, serverTimestamp } = fb.fsMod;
    await updateDoc(doc(fb.db, "users", state.authUser.uid), {
      fcmTokens: arrayUnion(token),
      notificationsEnabled: true,
      fcmTokenReady: true,
      updatedAt: serverTimestamp()
    });

    state.fcmToken = token;
    state.pushEnabled = true;
    state.pushBannerDismissed = true;
    await attachForegroundFcmListener();

    if (!silent) showToast("Push notifications enabled!");
    return true;
  } catch (err) {
    console.warn("[CityCollab] FCM enable error:", err?.message || err);
    if (!silent) showToast(err?.message || "Could not enable push notifications.");
    return false;
  } finally {
    state.pushBusy = false;
    render();
  }
}

function closeModal() {
  try {
    const root = document.getElementById("modal-root");
    if (root) root.innerHTML = "";
  } catch (_) {}
}

const DEFAULT_CITIES = [
  { id: "bettiah", name: "Bettiah", active: true, order: 1 },
  { id: "motihari", name: "Motihari", active: true, order: 2 },
  { id: "patna", name: "Patna", active: true, order: 3 }
];

const DEFAULT_CATEGORIES = [
  { id: "clothing_fashion", name: "Clothing & Fashion", active: true, order: 1 },
  { id: "food_cafe", name: "Food & Cafe", active: true, order: 2 },
  { id: "mobile_tech", name: "Mobile & Tech", active: true, order: 3 },
  { id: "salon_beauty", name: "Salon & Beauty", active: true, order: 4 },
  { id: "education_coaching", name: "Education / Coaching", active: true, order: 5 },
  { id: "vlog_lifestyle", name: "Vlog & Lifestyle", active: true, order: 6 }
];

function activeCities() {
  const live = Array.isArray(state.cities) ? state.cities : [];
  if (live.length === 0) return DEFAULT_CITIES;
  return live.filter((c) => c && c.active);
}

function activeCategories() {
  const live = Array.isArray(state.categories) ? state.categories : [];
  if (live.length === 0) return DEFAULT_CATEGORIES;
  return live.filter((c) => c && c.active);
}

function creatorRatingStats(creatorUserId) {
  const matched = (Array.isArray(state.ratings) ? state.ratings : []).filter(
    (r) => r && r.creatorUserId === creatorUserId && typeof r.score === "number"
  );
  if (matched.length === 0) return { avg: 0, count: 0 };
  const sum = matched.reduce((acc, r) => acc + Number(r.score || 0), 0);
  return { avg: sum / matched.length, count: matched.length };
}

function isSavedItem(kind, id) {
  const list = kind === "creator" ? state.savedCreatorIds : state.savedShopIds;
  return Array.isArray(list) && list.includes(id);
}

function dealStatusInfo(chat) {
  if (!chat) return { label: "Locked", cls: "pill-slate" };
  if (chat.dealStatus === "refunded") return { label: "Refunded", cls: "pill-slate" };
  if (chat.refundRequested || chat.dealStatus === "refund_requested") return { label: "Refund Requested", cls: "pill-rose" };
  if (chat.dealStatus === "completed") return { label: "Deal Completed", cls: "pill-emerald-deep" };
  if (chat.unlocked) return { label: "Unlocked", cls: "pill-emerald" };
  if (chat.unlockStatus === "pending_verification" || chat.dealStatus === "pending_review") {
    return { label: "Pending Review", cls: "pill-amber" };
  }
  return { label: "Locked", cls: "pill-slate" };
}

function pendingCounts() {
  const pC = state.creators.filter((c) => c && !isProfileVerified(c) && String(c.approvalStatus || c.status || "pending").toLowerCase() === "pending").length;
  const pS = state.shops.filter((s) => s && !isProfileVerified(s) && String(s.approvalStatus || s.status || "pending").toLowerCase() === "pending").length;
  const pU = state.unlockRequests.filter((u) => u && u.status === "pending").length;
  const pR = state.refundRequests.filter((r) => r && r.status === "pending").length;
  const pP = state.creatorPitches.filter((p) => p && p.status === "pending").length;
  return { pC, pS, pU, pR, pP, total: pC + pS + pU + pR + pP };
}

function visibleNotifications() {
  const uid = state.authUser?.uid || "";
  const admin = isAdminUser();
  const list = [];

  // Firestore notifications targeted to this user, role, city, or broadcasts
  (Array.isArray(state.notifications) ? state.notifications : []).forEach((n) => {
    if (!n) return;
    if (n.recipientUid && n.recipientUid !== uid && !admin) return;
    const roleOk = admin || n.targetRole === "all" || n.targetRole === state.activeRole || n.recipientUid === uid;
    const cityOk =
      admin ||
      n.recipientUid === uid ||
      n.targetCity === ALL_CITIES ||
      state.selectedCity === ALL_CITIES ||
      n.targetCity === state.selectedCity;
    if (roleOk && cityOk) {
      list.push({
        id: n.id,
        title: n.title || "Update",
        body: n.body || "",
        tag: n.targetCity || ALL_CITIES,
        subTag: n.fcmTopic || "",
        timeMs: safeTimestampMs(n.createdAt),
        actionTab: null
      });
    }
  });

  // Live Admin-only alerts derived directly from pending signups, ₹49 unlocks, and ₹21 pitches
  if (admin) {
    state.refundRequests
      .filter((r) => r && r.status === "pending")
      .forEach((r) => {
        list.push({
          id: `adm_ref_${r.id}`,
          title: `Refund Requested (₹${r.amount || 49})`,
          body: `${r.requesterName || "User"} vs ${r.targetName || "Creator"} · ${r.reason || ""}`,
          tag: "Refund Alert",
          subTag: "Admin Alert",
          timeMs: safeTimestampMs(r.createdAt),
          actionTab: "admin",
          actionAdminTab: 2
        });
      });

    state.unlockRequests
      .filter((r) => r && r.status === "pending")
      .forEach((r) => {
        list.push({
          id: `adm_unlock_${r.id}`,
          title: `New ₹${r.amount || 49} Unlock Request`,
          body: `${r.requesterName || "Shop"} → ${r.targetName || "Creator"} (${r.city || ""}) · Proof: ${String(r.proofType || "utr").toUpperCase()}`,
          tag: "₹49 Unlock",
          subTag: "Admin Alert",
          timeMs: safeTimestampMs(r.createdAt),
          actionTab: "admin",
          actionAdminTab: 2
        });
      });

    state.creatorPitches
      .filter((p) => p && p.status === "pending")
      .forEach((p) => {
        list.push({
          id: `adm_pitch_${p.id}`,
          title: `New ₹${p.amount || 21} Creator Pitch`,
          body: `${p.creatorName || "Creator"} → ${p.shopName || "Shop"} (${p.shopCity || ""}) · ${p.pitchMessage || ""}`,
          tag: "₹21 Pitch",
          subTag: "Admin Alert",
          timeMs: safeTimestampMs(p.createdAt),
          actionTab: "admin",
          actionAdminTab: 3
        });
      });

    state.creators
      .filter((c) => c && !isProfileVerified(c) && String(c.approvalStatus || c.status || "pending").toLowerCase() === "pending")
      .forEach((c) => {
        list.push({
          id: `adm_cr_${c.id}`,
          title: "New Creator Signup Pending",
          body: `${c.displayName || "Creator"} (${c.city || ""} · ${c.category || ""}) requested verification.`,
          tag: "Pending Creator",
          subTag: "Admin Alert",
          timeMs: safeTimestampMs(c.createdAt || c.updatedAt),
          actionTab: "admin",
          actionAdminTab: 0
        });
      });

    state.shops
      .filter((s) => s && !isProfileVerified(s) && String(s.approvalStatus || s.status || "pending").toLowerCase() === "pending")
      .forEach((s) => {
        list.push({
          id: `adm_sh_${s.id}`,
          title: "New Shop Signup Pending",
          body: `${s.shopName || "Shop"} (${s.city || ""} · ${s.category || ""}) requested verification.`,
          tag: "Pending Shop",
          subTag: "Admin Alert",
          timeMs: safeTimestampMs(s.createdAt || s.updatedAt),
          actionTab: "admin",
          actionAdminTab: 1
        });
      });
  }

  return list.sort((a, b) => (b.timeMs || 0) - (a.timeMs || 0));
}

function unreadNotificationCount() {
  const seen = state.lastSeenNotifMs || 0;
  return visibleNotifications().filter((item) => {
    if (item.subTag === "Admin Alert") return true;
    return (item.timeMs || 0) > seen;
  }).length;
}

function clearAllListeners() {
  unsubs.forEach((fn) => { try { fn(); } catch (_) {} });
  roleUnsubs.forEach((fn) => { try { fn(); } catch (_) {} });
  unsubs = [];
  roleUnsubs = [];
  if (msgUnsub) { try { msgUnsub(); } catch (_) {} msgUnsub = null; }
  if (fcmMessageUnsub) { try { fcmMessageUnsub(); } catch (_) {} fcmMessageUnsub = null; }
  lastPrivilegeMode = null;
}

function safeOnSnapshot(refOrQuery, onNext, label) {
  const { onSnapshot } = fb.fsMod;
  return onSnapshot(
    refOrQuery,
    (snap) => {
      try {
        onNext(snap);
      } catch (err) {
        console.error(`[CityCollab] listener render error (${label}):`, err);
      }
    },
    (err) => {
      console.warn(`[CityCollab] Firestore listener skipped (${label}):`, err?.message || err);
    }
  );
}

/* --- INSTALL APP (beforeinstallprompt) --- */

window.addEventListener("cc-install-ready", () => {
  if (!isStandaloneInstalled()) {
    state.installAvailable = true;
    render();
  }
});

window.addEventListener("cc-install-done", () => {
  state.installAvailable = false;
  showToast("CityCollab installed!");
  render();
});

async function triggerInstallPrompt() {
  const promptEvent = window.__ccDeferredInstallPrompt;
  if (!promptEvent) {
    showToast("Open browser menu and tap 'Add to Home Screen'.");
    return;
  }
  try {
    promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice && choice.outcome === "accepted") {
      window.__ccDeferredInstallPrompt = null;
      state.installAvailable = false;
    }
  } catch (err) {
    console.warn("Install prompt error:", err);
  }
  render();
}

/* --- LIVE FIREBASE INIT & AUTH --- */

async function initFirebase() {
  if (authBootRunning) return;
  authBootRunning = true;
  clearTimeout(authTimeoutId);
  state.fatalError = "";
  state.authError = "";

  if (!hasFirebaseKeys()) {
    state.firebaseConfigured = false;
    state.firebaseReady = false;
    state.authChecking = false;
    authBootRunning = false;
    render();
    return;
  }

  state.firebaseConfigured = true;
  state.authChecking = true;
  render();

  // Safety timeout: never spin forever if network or CDN is blocked
  authTimeoutId = setTimeout(() => {
    if (state.authChecking) {
      state.authChecking = false;
      state.signingInUser = false;
      state.fatalError = "Timed out connecting to Firebase. Check your internet connection and tap Retry.";
      render();
    }
  }, 15000);

  try {
    const [{ initializeApp, getApps }, authMod, fsMod, msgMod] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js"),
      import("https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging.js").catch(() => null)
    ]);

    const app = getApps().length ? getApps()[0] : initializeApp(getEffectiveFirebaseConfig());
    const auth = authMod.getAuth(app);
    const db = fsMod.getFirestore(app, FIRESTORE_DATABASE_ID);
    fb = { app, auth, db, authMod, fsMod, msgMod };
    state.firebaseReady = true;

    // Persist Google session across mobile PWA launches and redirect flows
    try {
      await authMod.setPersistence(auth, authMod.browserLocalPersistence);
    } catch (persistErr) {
      console.warn("[CityCollab] setPersistence warning:", persistErr?.code, persistErr?.message);
    }

    // Complete any pending signInWithRedirect cleanly before settling login UI
    try {
      const redirResult = await authMod.getRedirectResult(auth);
      if (redirResult && redirResult.user) {
        state.signingInUser = true;
        render();
      }
    } catch (redirErr) {
      console.warn("[CityCollab] getRedirectResult error:", redirErr);
      state.authError = `${redirErr?.code || "auth/redirect-error"}: ${redirErr?.message || "Google sign-in redirect failed."}`;
    }

    try {
      const supported = Boolean(
        msgMod &&
        typeof msgMod.isSupported === "function" &&
        "serviceWorker" in navigator &&
        typeof Notification !== "undefined" &&
        (await msgMod.isSupported())
      );
      state.pushSupported = supported;
      state.pushPermission = typeof Notification !== "undefined" ? Notification.permission : "unsupported";
    } catch (_) {
      state.pushSupported = false;
    }

    authMod.onAuthStateChanged(
      auth,
      async (user) => {
        clearTimeout(authTimeoutId);
        clearAllListeners();
        state.authUser = user || null;
        state.account = null;
        state.activeTab = "feed";
        state.openChatId = null;
        state.showOnboardingPrompt = false;
        state.signingInRole = null;
        state.pushEnabled = false;
        state.pushBannerDismissed = false;

        if (!user) {
          state.signingInUser = false;
          state.authChecking = false;
          render();
          return;
        }

        // Immediately show "Signing you in..." loader while Firestore profile resolves
        state.signingInUser = true;
        state.authError = "";
        render();

        state.lastSeenNotifMs = loadLastSeenNotif(user.uid);

        try {
          const { isNewUser, roleMismatchMsg } = await ensureUserDocument(user);
          bindBaseListeners(user.uid);
          if (isNewUser && !isAdminUser()) {
            state.activeTab = "profile";
            state.editingProfile = false;
          }
          if (roleMismatchMsg) {
            setTimeout(() => showToast(roleMismatchMsg), 150);
          }
          if (state.pushSupported && typeof Notification !== "undefined" && Notification.permission === "granted") {
            enablePushNotifications({ silent: true });
          }
        } catch (err) {
          console.error("[CityCollab] Auth bootstrap error:", err);
          const errText = `${err?.code || "firestore/error"}: ${err?.message || "Could not load your account from Firestore."}`;
          state.authError = errText;
          state.fatalError = errText;
        } finally {
          state.signingInUser = false;
          state.authChecking = false;
          render();
        }
      },
      (err) => {
        clearTimeout(authTimeoutId);
        console.error("[CityCollab] onAuthStateChanged error:", err);
        state.signingInUser = false;
        state.authChecking = false;
        const errText = `${err?.code || "auth/error"}: ${err?.message || "Authentication check failed."}`;
        state.authError = errText;
        state.fatalError = errText;
        render();
      }
    );
  } catch (err) {
    clearTimeout(authTimeoutId);
    console.error("[CityCollab] Firebase init failed:", err);
    state.signingInUser = false;
    state.authChecking = false;
    const errText = `${err?.code || "init/error"}: ${err?.message || "Failed to initialize Firebase. Check your FIREBASE_CONFIG keys and network."}`;
    state.authError = errText;
    state.fatalError = errText;
    render();
  } finally {
    authBootRunning = false;
  }
}

/*
 * Clean Mobile-Safe Auth Logic:
 * - Reads intended role from localStorage("pendingRole").
 * - Existing user: preserves saved role (never blocks Admin testing). If non-admin clicks a different
 *   role button, informs them cleanly and routes to their existing dashboard.
 * - New user: creates users/{uid} with uid, email, role, createdAt and opens their profile form immediately.
 */
async function ensureUserDocument(user) {
  if (!fb || !user) return { isNewUser: false, roleMismatchMsg: "" };
  const { doc, getDoc, setDoc, serverTimestamp } = fb.fsMod;
  const userRef = doc(fb.db, "users", user.uid);
  const pendingRole = getPendingRole();
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const existing = { id: snap.id, ...snap.data() };
    state.account = existing;
    state.activeRole = existing.role === "creator" ? "creator" : "shop";
    state.selectedCity = existing.selectedCity || ALL_CITIES;
    clearPendingRole();
    let roleMismatchMsg = "";
    if (
      existing.role !== "admin" &&
      pendingRole &&
      pendingRole !== existing.role
    ) {
      const existingLabel = existing.role === "creator" ? "Creator" : "Shop";
      roleMismatchMsg = `This Gmail is already registered as a ${existingLabel}. Please use another Gmail or continue to your existing dashboard.`;
    }
    return { isNewUser: false, roleMismatchMsg };
  }

  const chosenRole = pendingRole === "creator" ? "creator" : "shop";
  clearPendingRole();

  const newAccount = {
    userId: user.uid,
    uid: user.uid,
    email: String(user.email || "").slice(0, 160),
    displayName: String(user.displayName || "CityCollab User").slice(0, 80),
    role: chosenRole,
    approved: false,
    selectedCity: "Bettiah",
    fcmTokenReady: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  await setDoc(userRef, newAccount);
  state.account = { id: user.uid, ...newAccount };
  state.activeRole = chosenRole;
  state.selectedCity = "Bettiah";
  state.showOnboardingPrompt = true;
  return { isNewUser: true, roleMismatchMsg: "" };
}

async function handleDualGoogleSignIn(roleChoice) {
  if (state.signingInRole || state.signingInUser) return;
  const safeRole = roleChoice === "creator" ? "creator" : "shop";
  if (!hasFirebaseKeys() || !fb) {
    state.authError = "config/missing: Add your Firebase Web App apiKey & appId in app.js first.";
    render();
    return;
  }

  setPendingRole(safeRole);
  state.authError = "";
  state.signingInRole = safeRole;
  render();

  try {
    const provider = new fb.authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await fb.authMod.signInWithPopup(fb.auth, provider);
    // onAuthStateChanged takes over and displays "Signing you in..."
  } catch (err) {
    console.warn("[CityCollab] Google sign-in error:", err);
    if (err?.code === "auth/popup-blocked") {
      try {
        const provider = new fb.authMod.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        await fb.authMod.signInWithRedirect(fb.auth, provider);
        return;
      } catch (redirErr) {
        state.signingInRole = null;
        state.authError = `${redirErr?.code || "auth/redirect-failed"}: ${redirErr?.message || "Popup blocked and redirect failed."}`;
        render();
        return;
      }
    }
    state.signingInRole = null;
    if (err?.code !== "auth/popup-closed-by-user" && err?.code !== "auth/cancelled-popup-request") {
      state.authError = `${err?.code || "auth/error"}: ${err?.message || "Sign-in failed. Please retry."}`;
    }
    render();
  }
}

/* --- FIRESTORE LIVE LISTENERS --- */

function bindBaseListeners(uid) {
  if (!fb || !uid) return;
  const { db, fsMod } = fb;
  const { doc, collection, query, where } = fsMod;

  unsubs.push(
    safeOnSnapshot(
      doc(db, "users", uid),
      (snap) => {
        if (snap.exists()) {
          const data = { id: snap.id, ...snap.data() };
          state.account = data;
          const admin = data.role === "admin";
          if (!admin) {
            state.activeRole = data.role === "creator" ? "creator" : "shop";
            if (state.activeTab === "admin") state.activeTab = "feed";
          }
          if (data.selectedCity) state.selectedCity = data.selectedCity;
          bindRoleScopedListeners(uid, admin);
        }
        render();
      },
      "users"
    )
  );

  unsubs.push(
    safeOnSnapshot(
      collection(db, "cities"),
      (snap) => {
        state.cities = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order || 0) - (b.order || 0));
        render();
      },
      "cities"
    )
  );

  unsubs.push(
    safeOnSnapshot(
      collection(db, "categories"),
      (snap) => {
        state.categories = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order || 0) - (b.order || 0));
        render();
      },
      "categories"
    )
  );

  unsubs.push(
    safeOnSnapshot(
      doc(db, "settings", "appConfig"),
      (snap) => {
        if (snap.exists()) {
          state.settings = { ...DEFAULT_SETTINGS, ...snap.data() };
          render();
        } else {
          // Fallback read from legacy settings/app if appConfig not yet saved
          fb.fsMod.getDoc(doc(db, "settings", "app")).then((legacySnap) => {
            state.settings = legacySnap.exists()
              ? { ...DEFAULT_SETTINGS, ...legacySnap.data() }
              : { ...DEFAULT_SETTINGS };
            render();
          }).catch(() => {});
        }
      },
      "settings/appConfig"
    )
  );

  unsubs.push(
    safeOnSnapshot(
      collection(db, "notifications"),
      (snap) => {
        state.notifications = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => safeTimestampMs(b.createdAt) - safeTimestampMs(a.createdAt));
        render();
      },
      "notifications"
    )
  );

  unsubs.push(
    safeOnSnapshot(
      query(collection(db, "creator_profiles"), where("userId", "==", uid)),
      (snap) => {
        state.myCreatorProfile = snap.docs.length ? { id: snap.docs[0].id, ...snap.docs[0].data() } : null;
        render();
      },
      "myCreatorProfile"
    )
  );

  unsubs.push(
    safeOnSnapshot(
      query(collection(db, "shop_profiles"), where("userId", "==", uid)),
      (snap) => {
        state.myShopProfile = snap.docs.length ? { id: snap.docs[0].id, ...snap.docs[0].data() } : null;
        render();
      },
      "myShopProfile"
    )
  );

  unsubs.push(
    safeOnSnapshot(
      doc(db, "private_contacts", uid),
      (snap) => {
        state.myPrivateContact = snap.exists() ? { id: snap.id, ...snap.data() } : null;
        render();
      },
      "myPrivateContact"
    )
  );

  unsubs.push(
    safeOnSnapshot(
      doc(db, "saved_items", uid),
      (snap) => {
        const d = snap.exists() ? snap.data() : {};
        state.savedCreatorIds = Array.isArray(d.creatorIds) ? d.creatorIds : [];
        state.savedShopIds = Array.isArray(d.shopIds) ? d.shopIds : [];
        render();
      },
      "saved_items"
    )
  );

  unsubs.push(
    safeOnSnapshot(
      collection(db, "ratings"),
      (snap) => {
        state.ratings = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        render();
      },
      "ratings"
    )
  );
}

function bindRoleScopedListeners(uid, admin) {
  if (lastPrivilegeMode === admin) return;
  lastPrivilegeMode = admin;
  roleUnsubs.forEach((fn) => { try { fn(); } catch (_) {} });
  roleUnsubs = [];

  const { db, fsMod } = fb;
  const { collection, query, where } = fsMod;

  if (admin) {
    ensureAdminSeedDefaults();
    roleUnsubs.push(
      safeOnSnapshot(collection(db, "creator_profiles"), (snap) => {
        state.creators = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        render();
      }, "admin_creators")
    );
    roleUnsubs.push(
      safeOnSnapshot(collection(db, "shop_profiles"), (snap) => {
        state.shops = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        render();
      }, "admin_shops")
    );
    roleUnsubs.push(
      safeOnSnapshot(collection(db, "private_contacts"), (snap) => {
        const map = {};
        snap.docs.forEach((d) => {
          const v = d.data();
          map[v.userId || d.id] = v;
        });
        state.adminPrivateContacts = map;
        render();
      }, "admin_private_contacts")
    );
    roleUnsubs.push(
      safeOnSnapshot(collection(db, "chats"), (snap) => {
        state.chats = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => safeTimestampMs(b.updatedAt) - safeTimestampMs(a.updatedAt));
        render();
      }, "admin_chats")
    );
    roleUnsubs.push(
      safeOnSnapshot(collection(db, "unlockRequests"), (snap) => {
        state.unlockRequests = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => safeTimestampMs(b.createdAt) - safeTimestampMs(a.createdAt));
        render();
      }, "admin_unlockRequests")
    );
    roleUnsubs.push(
      safeOnSnapshot(collection(db, "refundRequests"), (snap) => {
        state.refundRequests = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => safeTimestampMs(b.createdAt) - safeTimestampMs(a.createdAt));
        render();
      }, "admin_refundRequests")
    );
    roleUnsubs.push(
      safeOnSnapshot(collection(db, "creatorPitches"), (snap) => {
        state.creatorPitches = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => safeTimestampMs(b.createdAt) - safeTimestampMs(a.createdAt));
        render();
      }, "admin_creatorPitches")
    );
    roleUnsubs.push(
      safeOnSnapshot(collection(db, "users"), (snap) => {
        let enabledUsers = 0;
        let totalTokens = 0;
        snap.docs.forEach((d) => {
          const u = d.data() || {};
          const toks = Array.isArray(u.fcmTokens) ? u.fcmTokens.filter(Boolean) : [];
          if (toks.length > 0 || u.notificationsEnabled === true) enabledUsers += 1;
          totalTokens += toks.length;
        });
        state.adminPushUsersCount = enabledUsers;
        state.adminPushTokensCount = totalTokens;
        render();
      }, "admin_push_users")
    );
  } else {
    state.adminPrivateContacts = {};
    roleUnsubs.push(
      safeOnSnapshot(
        query(collection(db, "creator_profiles"), where("approved", "==", true)),
        (snap) => {
          state.creators = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          render();
        },
        "approved_creators"
      )
    );
    roleUnsubs.push(
      safeOnSnapshot(
        query(collection(db, "shop_profiles"), where("approved", "==", true)),
        (snap) => {
          state.shops = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          render();
        },
        "approved_shops"
      )
    );
    roleUnsubs.push(
      safeOnSnapshot(
        query(collection(db, "chats"), where("participantUids", "array-contains", uid)),
        (snap) => {
          state.chats = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => safeTimestampMs(b.updatedAt) - safeTimestampMs(a.updatedAt));
          render();
        },
        "my_chats"
      )
    );
    roleUnsubs.push(
      safeOnSnapshot(
        query(collection(db, "unlockRequests"), where("requesterId", "==", uid)),
        (snap) => {
          state.unlockRequests = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          render();
        },
        "my_unlockRequests"
      )
    );
    roleUnsubs.push(
      safeOnSnapshot(
        query(collection(db, "refundRequests"), where("requesterId", "==", uid)),
        (snap) => {
          state.refundRequests = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          render();
        },
        "my_refundRequests"
      )
    );
    roleUnsubs.push(
      safeOnSnapshot(
        query(collection(db, "creatorPitches"), where("creatorUserId", "==", uid)),
        (snap) => {
          state.creatorPitches = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => safeTimestampMs(b.createdAt) - safeTimestampMs(a.createdAt));
          render();
        },
        "my_creatorPitches"
      )
    );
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
    const sRef = doc(db, "settings", "appConfig");
    if (!(await getDoc(sRef)).exists()) {
      await setDoc(sRef, { ...DEFAULT_SETTINGS, updatedAt: serverTimestamp() });
    }
  } catch (err) {
    console.warn("ensureAdminSeedDefaults skipped:", err?.message || err);
  }
}

function openChatThread(chatId) {
  state.openChatId = chatId;
  state.activeTab = "chats";
  state.contactWarning = "";
  state.activeMessages = [];
  if (msgUnsub) { try { msgUnsub(); } catch (_) {} msgUnsub = null; }
  if (!fb || !state.authUser) return render();
  const { db, fsMod } = fb;
  const { collection, query, where } = fsMod;
  const base = collection(db, "chats", chatId, "messages");
  const q = isAdminUser() ? base : query(base, where("participantUids", "array-contains", state.authUser.uid));
  msgUnsub = safeOnSnapshot(
    q,
    (snap) => {
      state.activeMessages = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => safeTimestampMs(a.createdAt) - safeTimestampMs(b.createdAt));
      render();
    },
    "chat_messages"
  );
  render();
}

/* --- MODALS --- */

function openCityPicker() {
  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot) return;
  const list = [ALL_CITIES, ...activeCities().map((c) => c.name)];
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="city-backdrop">
      <div class="modal-sheet">
        <div class="sheet-handle"></div>
        <h2 style="margin:0;font-family:var(--font-display);font-size:20px;">Choose Your City</h2>
        <p style="margin:4px 0 12px;color:var(--slate-500);font-size:12.5px;">Live cities managed by CityCollab Admin.</p>
        ${list.length === 1 ? `<div class="empty-card" style="padding:18px;margin-top:8px;"><p style="margin:0;font-size:12.5px;">No cities configured yet. Admin can add cities anytime.</p></div>` : ""}
        ${list.map((name) => `
          <button class="city-option ${state.selectedCity === name ? "selected" : ""}" data-city="${esc(name)}" type="button">
            <span>${name === ALL_CITIES ? "🌐 All Cities" : "📍 " + esc(name)}</span>
            <span>${state.selectedCity === name ? "✓" : ""}</span>
          </button>
        `).join("")}
      </div>
    </div>`;

  modalRoot.querySelector("#city-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "city-backdrop") closeModal();
  });
  modalRoot.querySelectorAll("[data-city]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const city = btn.getAttribute("data-city") || ALL_CITIES;
      state.selectedCity = city;
      closeModal();
      render();
      if (fb && state.authUser && state.account && !isAdminUser()) {
        try {
          await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "users", state.authUser.uid), {
            selectedCity: city,
            updatedAt: fb.fsMod.serverTimestamp()
          });
        } catch (err) {
          console.warn("City update skipped:", err?.message || err);
        }
      }
      showToast(`Filtered to ${city}`);
    });
  });
}

function openPaymentModal(chat) {
  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot || !chat) return;
  const fee = currentUnlockFee();
  const upiId = state.settings?.upiId || DEFAULT_SETTINGS.upiId;
  const payee = state.settings?.adminDisplayName || DEFAULT_SETTINGS.adminDisplayName;
  const waUrl = supportWhatsappUrl();
  const qrSrc = effectiveQrSrc();
  const upiGeneric = buildUpiUri("upi://pay", upiId, payee, fee);
  const phonePeLink = buildUpiUri("phonepe://pay", upiId, payee, fee);
  const gpayLink = buildUpiUri("tez://upi/pay", upiId, payee, fee);
  const paytmLink = buildUpiUri("paytmmp://pay", upiId, payee, fee);

  let proofDataUrl = chat.proofScreenshotBase64 || "";

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="upi-backdrop">
      <div class="modal-sheet">
        <div class="sheet-handle"></div>
        <h2 style="margin:0;text-align:center;font-family:var(--font-display);font-size:20px;">Unlock Direct Contact — ₹${fee}</h2>
        <p style="margin:4px 0 10px;text-align:center;color:var(--slate-500);font-size:12.5px;">₹${fee} to unlock direct contact &amp; chat · 0% gateway fee. Pay via UPI &amp; submit Screenshot or 12-digit UTR.</p>

        <div class="upi-links-grid">
          <a class="upi-app-btn primary" href="${esc(phonePeLink)}">Pay ₹${fee} via PhonePe</a>
          <div class="upi-row-two">
            <a class="upi-app-btn" href="${esc(gpayLink)}">Google Pay</a>
            <a class="upi-app-btn" href="${esc(paytmLink)}">Paytm</a>
          </div>
          <a class="upi-app-btn emerald-outline" href="${esc(upiGeneric)}">Pay via Any UPI App</a>
        </div>

        <div class="qr-box">
          <img class="qr-image" id="live-qr-img" src="${esc(qrSrc)}" alt="CityCollab UPI QR Code"/>
          <div style="font-size:12.5px;font-weight:700;color:var(--slate-900);">${esc(payee)}</div>
          <div style="font-size:11.5px;color:var(--slate-500);margin-top:2px;">UPI: ${esc(upiId)}</div>
          <button class="btn btn-outline btn-sm" id="copy-upi-btn" type="button" style="margin-top:8px;">Copy UPI</button>
        </div>

        <label class="field-label" style="margin-top:14px;">Upload Payment Screenshot (Auto-compressed 80–120 KB)</label>
        <input id="proof-file-input" type="file" accept="image/*" class="field-input"/>
        <div id="proof-preview-wrap">
          ${proofDataUrl ? `<img class="proof-preview-img" src="${esc(proofDataUrl)}" alt="Payment proof preview"/>` : ""}
        </div>

        <div class="or-divider">— OR ENTER 12-DIGIT UTR —</div>
        <input id="utr-input" class="field-input" inputmode="numeric" maxlength="12" value="${esc(chat.utrNumber || "")}" placeholder="12-digit UTR / Ref Number (e.g. 436812904411)"/>

        <button class="btn btn-emerald btn-block" id="submit-proof-btn" type="button" style="margin-top:14px;">Submit Proof for Admin Verification</button>
        <p class="trust-microcopy">${esc(trustCopy())}</p>
        ${waUrl ? `<a class="btn btn-outline btn-block btn-sm" href="${esc(waUrl)}" target="_blank" rel="noopener noreferrer" style="margin-top:8px;">Support on WhatsApp</a>` : ""}
      </div>
    </div>`;

  const qrImg = modalRoot.querySelector("#live-qr-img");
  if (qrImg) {
    qrImg.addEventListener("error", () => {
      if (qrImg.getAttribute("src") !== DEFAULT_QR_PATH) {
        qrImg.setAttribute("src", DEFAULT_QR_PATH);
      }
    });
  }

  modalRoot.querySelector("#upi-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "upi-backdrop") closeModal();
  });

  modalRoot.querySelector("#copy-upi-btn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      showToast(`Copied UPI: ${upiId}`);
    } catch (_) {
      showToast(`UPI ID: ${upiId}`);
    }
  });

  modalRoot.querySelector("#proof-file-input")?.addEventListener("change", async (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await compressImageFile(file);
      proofDataUrl = dataUrl;
      const wrap = modalRoot.querySelector("#proof-preview-wrap");
      if (wrap) {
        wrap.innerHTML = `<img class="proof-preview-img" src="${esc(dataUrl)}" alt="Payment screenshot"/><div class="trust-microcopy">Compressed to ${kb} KB</div>`;
      }
    } catch (err) {
      showToast(err?.message || "Could not compress screenshot.");
    }
  });

  modalRoot.querySelector("#submit-proof-btn")?.addEventListener("click", async () => {
    if (!fb || !state.authUser) return showToast("Please sign in first.");
    const utr = String(modalRoot.querySelector("#utr-input")?.value || "").replace(/\D/g, "").slice(0, 12);
    const hasUtr = utr.length === 12;
    const hasShot = Boolean(proofDataUrl && proofDataUrl.length >= 100);
    if (!hasUtr && !hasShot) {
      return showToast("Upload a payment screenshot or enter a valid 12-digit UTR.");
    }
    const proofType = hasUtr && hasShot ? "both" : hasShot ? "screenshot" : "utr";
    const btn = modalRoot.querySelector("#submit-proof-btn");
    if (btn) btn.disabled = true;

    try {
      const { doc, updateDoc, addDoc, collection, serverTimestamp } = fb.fsMod;
      const chatUpdates = {
        unlockStatus: "pending_verification",
        dealStatus: "pending_review",
        lastMessage:
          proofType === "both"
            ? `UPI screenshot & UTR ${utr} submitted for verification.`
            : proofType === "screenshot"
              ? "UPI payment screenshot submitted for verification."
              : `UTR ${utr} submitted for verification.`,
        updatedAt: serverTimestamp()
      };
      if (hasUtr) chatUpdates.utrNumber = utr;
      if (hasShot) chatUpdates.proofScreenshotBase64 = proofDataUrl;
      await updateDoc(doc(fb.db, "chats", chat.id), chatUpdates);

      await addDoc(collection(fb.db, "unlockRequests"), {
        chatId: chat.id,
        requesterId: state.authUser.uid,
        requesterName: String(state.account?.displayName || state.authUser.displayName || "User").slice(0, 80),
        requesterRole: state.activeRole === "creator" ? "creator" : "shop",
        targetName: String(state.activeRole === "shop" ? chat.creatorName : chat.shopName).slice(0, 80),
        city: chat.city || "Bettiah",
        amount: fee,
        utrNumber: hasUtr ? utr : "",
        ...(hasShot ? { screenshotBase64: proofDataUrl } : {}),
        proofType,
        status: "pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      if (!isAdminUser()) {
        await addDoc(collection(fb.db, "notifications"), {
          title: `New ₹${fee} Unlock Proof Submitted`,
          body: `${String(state.account?.displayName || state.authUser.displayName || "User").slice(0, 60)} submitted ${proofType.toUpperCase()} proof for ${chat.dealTitle || "a collab"}.`,
          targetCity: chat.city || "Bettiah",
          targetRole: "admin",
          fcmTopic: "admin_alerts",
          eventType: "unlock_requested",
          createdBy: state.authUser.uid,
          createdAt: serverTimestamp()
        }).catch(() => {});
      }

      closeModal();
      showToast("Proof submitted! Chat stays locked until Admin verifies payment.");
    } catch (err) {
      if (btn) btn.disabled = false;
      showToast(err?.message || "Could not submit payment proof.");
    }
  });
}

/* --- VIEWS --- */

function renderHeader(title, subtitle, showCityAndBell = true) {
  const unread = unreadNotificationCount();
  const banner = String(state.settings?.announcementBanner || "").trim();
  return `
    <div class="dark-header">
      <div class="header-row">
        <div class="brand-group">
          ${LOGO_SVG}
          <div style="min-width:0;">
            <h1 class="brand-title">${esc(title)}</h1>
            <div class="brand-subtitle">${esc(subtitle)}</div>
          </div>
        </div>
        ${showCityAndBell ? `
          <div class="header-actions">
            <div class="city-select-wrap">
              <span class="city-pin-icon" aria-hidden="true">📍</span>
              <select class="city-pill-select" id="header-city-select" aria-label="Filter by city">
                <option value="${esc(ALL_CITIES)}" ${state.selectedCity === ALL_CITIES ? "selected" : ""}>All Cities</option>
                ${activeCities().map((ci) => `<option value="${esc(ci.name)}" ${state.selectedCity === ci.name ? "selected" : ""}>${esc(ci.name)}</option>`).join("")}
              </select>
              <svg class="select-chevron light" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <button class="bell-btn" id="open-alerts-btn" type="button" aria-label="Notifications">
              ${BELL_ICON_SVG}
              ${unread > 0 ? `<span class="bell-badge">${unread > 9 ? "9+" : unread}</span>` : ""}
            </button>
          </div>` : ""}
      </div>
      ${state.installAvailable && showCityAndBell ? `
        <div class="header-subrow">
          <span style="font-size:11px;color:var(--slate-400);">Install for faster offline shell &amp; full-screen mode</span>
          <button class="install-pill-btn dark" id="install-app-btn" type="button">Install App</button>
        </div>` : ""}
    </div>
    ${banner && showCityAndBell ? `<div class="announcement-bar" role="status">📢 <span>${esc(banner)}</span></div>` : ""}`;
}

function renderLoadingScreen(label = "Verifying your live session…") {
  return `
    <div class="state-screen">
      <div class="spinner-emerald" role="status" aria-label="Loading CityCollab"></div>
      <h2 class="state-title">CityCollab</h2>
      <p class="state-sub">${esc(label)}</p>
    </div>`;
}

function renderErrorScreen() {
  return `
    <div class="state-screen">
      <div class="error-card">
        <div class="error-icon">!</div>
        <h2 class="state-title">Connection Issue</h2>
        <p class="state-sub">${esc(state.fatalError || "Something went wrong loading CityCollab.")}</p>
        <button class="btn btn-primary btn-block" id="retry-boot-btn" type="button">Retry</button>
      </div>
    </div>`;
}

function renderLoginScreen() {
  const busy = Boolean(state.signingInRole);
  return `
    <div class="login-screen">
      <div class="login-card">
        <div class="login-hero-banner">
          <img src="./assets/hero-collab.jpg" alt="Local creator and shopkeeper shaking hands"/>
        </div>
        <div class="login-brand-row">
          <div class="login-logo-wrap">${LOGO_SVG}</div>
          <div class="login-brand-text">
            <h1 class="login-brand-name">CityCollab</h1>
            <p class="login-tagline">Verified Local Collabs</p>
          </div>
        </div>
        <p class="login-desc">Connect trusted local creators with nearby shops and grow your city business together.</p>

        ${state.authError ? `
          <div class="auth-error-banner" role="alert">
            <strong>Sign-in / Database Error</strong>
            <span>${esc(state.authError)}</span>
          </div>` : ""}

        <button class="google-role-btn creator" id="login-creator-btn" type="button" ${busy ? "disabled" : ""}>
          <span class="google-g-chip">${GOOGLE_G_SVG}</span>
          <span class="google-btn-label">${state.signingInRole === "creator" ? "Signing you in…" : "Creator — Continue with Google"}</span>
        </button>

        <button class="google-role-btn shop" id="login-shop-btn" type="button" ${busy ? "disabled" : ""}>
          <span class="google-g-chip">${GOOGLE_G_SVG}</span>
          <span class="google-btn-label">${state.signingInRole === "shop" ? "Signing you in…" : "Shop / Business — Continue with Google"}</span>
        </button>

        <div class="login-trust-row">
          <span class="login-trust-pill">✓ Verified Creators</span>
          <span class="login-trust-pill">🔒 Private Contact</span>
          <span class="login-trust-pill">⚡ Fast Local Collabs</span>
        </div>

        ${state.installAvailable ? `
          <button class="install-pill-btn" id="install-app-btn" type="button">⬇ Install App</button>` : ""}
      </div>
    </div>`;
}

function openCreatorPitchModal(shop) {
  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot || !shop) return;
  const pitchFee = 21;
  const upiId = state.settings?.upiId || DEFAULT_SETTINGS.upiId;
  const payee = state.settings?.adminDisplayName || DEFAULT_SETTINGS.adminDisplayName;
  const qrSrc = effectiveQrSrc();
  const upiGeneric = buildUpiUri("upi://pay", upiId, payee, pitchFee, "CityCollabPitch21");
  const phonePeLink = buildUpiUri("phonepe://pay", upiId, payee, pitchFee, "CityCollabPitch21");
  const gpayLink = buildUpiUri("tez://upi/pay", upiId, payee, pitchFee, "CityCollabPitch21");
  const paytmLink = buildUpiUri("paytmmp://pay", upiId, payee, pitchFee, "CityCollabPitch21");

  let proofDataUrl = "";

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="pitch-backdrop">
      <div class="modal-sheet">
        <div class="sheet-handle"></div>
        <h2 style="margin:0;text-align:center;font-family:var(--font-display);font-size:20px;">Send Offer to ${esc(shop.shopName)}</h2>
        <div class="hindi-trust-box pitch" style="margin-top:10px;">
          इस दुकान तक अपना प्रमोशन ऑफर सीधे पहुँचाने के लिए ₹${pitchFee} प्लेटफ़ॉर्म चार्ज पे करें। हमारी टीम खुद दुकानदार से बात करके आपकी डील सेट करवाएगी। अगर दुकानदार इंटरेस्टेड नहीं होता, तो आप इसी ₹${pitchFee} में दूसरी शॉप को ऑफर भेज सकते हैं या रिफ़ंड ले सकते हैं।
        </div>

        <label class="field-label">Your Pitch Message (Rate &amp; Deliverable) *</label>
        <textarea id="pitch-message-input" class="field-textarea" rows="3" maxlength="500" placeholder="e.g. I can shoot 1 high-quality Reel + 2 Stories for ₹800. Available this weekend!"></textarea>

        <div class="upi-links-grid" style="margin-top:10px;">
          <a class="upi-app-btn primary" href="${esc(phonePeLink)}">Pay ₹${pitchFee} via PhonePe</a>
          <div class="upi-row-two">
            <a class="upi-app-btn" href="${esc(gpayLink)}">Google Pay</a>
            <a class="upi-app-btn" href="${esc(paytmLink)}">Paytm</a>
          </div>
          <a class="upi-app-btn emerald-outline" href="${esc(upiGeneric)}">Pay ₹${pitchFee} via Any UPI App</a>
        </div>

        <div class="qr-box">
          <img class="qr-image" id="pitch-qr-img" src="${esc(qrSrc)}" alt="CityCollab UPI QR Code"/>
          <div style="font-size:12.5px;font-weight:700;color:var(--slate-900);">${esc(payee)}</div>
          <div style="font-size:11.5px;color:var(--slate-500);margin-top:2px;">UPI: ${esc(upiId)}</div>
          <button class="btn btn-outline btn-sm" id="pitch-copy-upi-btn" type="button" style="margin-top:8px;">Copy UPI</button>
        </div>

        <label class="field-label" style="margin-top:12px;">Upload ₹${pitchFee} Payment Screenshot (Optional if UTR added)</label>
        <input id="pitch-proof-file" type="file" accept="image/*" class="field-input"/>
        <div id="pitch-proof-preview"></div>

        <div class="or-divider">— OR ENTER 12-DIGIT UTR —</div>
        <input id="pitch-utr-input" class="field-input" inputmode="numeric" maxlength="12" placeholder="12-digit UTR / Ref Number"/>

        <button class="btn btn-emerald btn-block" id="submit-pitch-btn" type="button" style="margin-top:14px;">Submit ₹${pitchFee} Offer &amp; Proof</button>
      </div>
    </div>`;

  const qrImg = modalRoot.querySelector("#pitch-qr-img");
  if (qrImg) {
    qrImg.addEventListener("error", () => {
      if (qrImg.getAttribute("src") !== DEFAULT_QR_PATH) qrImg.setAttribute("src", DEFAULT_QR_PATH);
    });
  }
  modalRoot.querySelector("#pitch-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "pitch-backdrop") closeModal();
  });
  modalRoot.querySelector("#pitch-copy-upi-btn")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(upiId); showToast(`Copied UPI: ${upiId}`); }
    catch (_) { showToast(`UPI ID: ${upiId}`); }
  });
  modalRoot.querySelector("#pitch-proof-file")?.addEventListener("change", async (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, kb } = await compressImageFile(file);
      proofDataUrl = dataUrl;
      const wrap = modalRoot.querySelector("#pitch-proof-preview");
      if (wrap) wrap.innerHTML = `<img class="proof-preview-img" src="${esc(dataUrl)}" alt="₹21 proof"/><div class="trust-microcopy">Compressed to ${kb} KB</div>`;
    } catch (err) {
      showToast(err?.message || "Could not compress screenshot.");
    }
  });
  modalRoot.querySelector("#submit-pitch-btn")?.addEventListener("click", async () => {
    if (!fb || !state.authUser) return showToast("Please sign in first.");
    const pitchMessage = String(modalRoot.querySelector("#pitch-message-input")?.value || "").trim();
    const utr = String(modalRoot.querySelector("#pitch-utr-input")?.value || "").replace(/\D/g, "").slice(0, 12);
    const hasUtr = utr.length === 12;
    const hasShot = Boolean(proofDataUrl && proofDataUrl.length >= 100);
    if (pitchMessage.length < 3) return showToast("Write a short pitch message (rate & deliverable).");
    if (!hasUtr && !hasShot) return showToast("Upload a ₹21 screenshot or enter a valid 12-digit UTR.");

    const proofType = hasUtr && hasShot ? "both" : hasShot ? "screenshot" : "utr";
    const btn = modalRoot.querySelector("#submit-pitch-btn");
    if (btn) btn.disabled = true;

    try {
      const { addDoc, collection, serverTimestamp } = fb.fsMod;
      const creatorName = String(state.myCreatorProfile?.displayName || state.account?.displayName || state.authUser.displayName || "Creator").slice(0, 80);
      const creatorHandle = String(state.myCreatorProfile?.handleMasked || generateBrandedHandle(creatorName, state.selectedCity, state.authUser.uid)).slice(0, 60);
      const creatorCity = String(state.myCreatorProfile?.city || state.selectedCity || "Bettiah").slice(0, 60);

      await addDoc(collection(fb.db, "creatorPitches"), {
        creatorUserId: state.authUser.uid,
        creatorName,
        creatorHandle,
        creatorCity,
        shopProfileId: shop.id,
        shopUserId: shop.userId,
        shopName: String(shop.shopName || "Shop").slice(0, 80),
        shopCity: String(shop.city || "Bettiah").slice(0, 60),
        pitchMessage: pitchMessage.slice(0, 500),
        amount: pitchFee,
        utrNumber: hasUtr ? utr : "",
        ...(hasShot ? { screenshotBase64: proofDataUrl } : {}),
        proofType,
        status: "pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      if (!isAdminUser()) {
        await addDoc(collection(fb.db, "notifications"), {
          title: `New ₹${pitchFee} Creator Pitch`,
          body: `${creatorName} pitched ${shop.shopName} (${shop.city || ""}): "${pitchMessage.slice(0, 80)}"`,
          targetCity: shop.city || "Bettiah",
          targetRole: "admin",
          fcmTopic: "admin_alerts",
          eventType: "pitch_submitted",
          createdBy: state.authUser.uid,
          createdAt: serverTimestamp()
        }).catch(() => {});
      }

      closeModal();
      showSubmissionSuccessModal("₹21 Offer", false);
    } catch (err) {
      if (btn) btn.disabled = false;
      showToast(err?.message || "Could not submit your offer.");
    }
  });
}

async function openFreeAdminSupportChat() {
  if (!fb || !state.authUser) return;
  try {
    const uid = state.authUser.uid;
    const chatId = slugId(`support_${uid.slice(0, 32)}`);
    const { doc, getDoc, setDoc, serverTimestamp } = fb.fsMod;
    const ref = doc(fb.db, "chats", chatId);
    if (!(await getDoc(ref)).exists()) {
      const displayName = String(state.myCreatorProfile?.displayName || state.myShopProfile?.shopName || state.account?.displayName || state.authUser.displayName || "User").slice(0, 80);
      await setDoc(ref, {
        creatorUserId: uid,
        shopUserId: "admin_support",
        creatorName: displayName,
        shopName: "CityCollab Admin",
        initiatorUserId: uid,
        initiatorRole: state.activeRole === "creator" ? "creator" : "shop",
        city: state.myCreatorProfile?.city || state.selectedCity || "Bettiah",
        dealTitle: "Help & Support · Admin Chat",
        participantUids: [uid, "admin_support"],
        unlocked: false,
        unlockStatus: "locked",
        unlockFee: 0,
        chatType: "support",
        lastMessage: "Free support chat started with CityCollab Admin.",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    state.activeTab = "chats";
    openChatThread(chatId);
  } catch (err) {
    showToast(err?.message || "Could not open Admin support chat.");
  }
}

function openRatingModal(chat) {
  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot || !chat) return;
  let score = 5;
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="rate-backdrop">
      <div class="modal-sheet">
        <div class="sheet-handle"></div>
        <h2 style="margin:0;text-align:center;font-family:var(--font-display);font-size:20px;">Rate ${esc(chat.creatorName)}</h2>
        <p style="margin:4px 0 12px;text-align:center;color:var(--slate-500);font-size:12.5px;">Share your experience to help local shops hire trusted creators.</p>
        <div class="star-picker" id="star-picker">
          ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn active" data-star="${n}" aria-label="${n} star">★</button>`).join("")}
        </div>
        <label class="field-label">Short Review (Optional)</label>
        <input id="rate-review-input" class="field-input" maxlength="300" placeholder="Great reel quality and on-time delivery!"/>
        <button class="btn btn-emerald btn-block" id="submit-rating-btn" type="button" style="margin-top:14px;">Submit Rating</button>
      </div>
    </div>`;

  const paintStars = () => {
    modalRoot.querySelectorAll("[data-star]").forEach((btn) => {
      const val = Number(btn.getAttribute("data-star"));
      btn.classList.toggle("active", val <= score);
    });
  };
  modalRoot.querySelector("#rate-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "rate-backdrop") closeModal();
  });
  modalRoot.querySelectorAll("[data-star]").forEach((btn) => {
    btn.addEventListener("click", () => {
      score = Number(btn.getAttribute("data-star") || 5);
      paintStars();
    });
  });
  modalRoot.querySelector("#submit-rating-btn")?.addEventListener("click", async () => {
    if (!fb || !state.authUser) return;
    try {
      const review = String(modalRoot.querySelector("#rate-review-input")?.value || "").trim().slice(0, 300);
      await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, "ratings", chat.id), {
        chatId: chat.id,
        creatorUserId: chat.creatorUserId,
        reviewerUid: state.authUser.uid,
        reviewerName: String(state.myShopProfile?.shopName || state.account?.displayName || "Shop").slice(0, 80),
        score,
        review,
        createdAt: fb.fsMod.serverTimestamp()
      });
      await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "chats", chat.id), {
        rated: true,
        ratingScore: score,
        ratingReview: review,
        dealStatus: "completed",
        lastMessage: `Shop rated this deal ${score}/5 ★`,
        updatedAt: fb.fsMod.serverTimestamp()
      });
      closeModal();
      showToast("Thanks! Rating saved.");
    } catch (err) {
      showToast(err?.message || "Could not submit rating.");
    }
  });
}

function openRefundModal(chat) {
  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot || !chat) return;
  const fee = Number(chat.unlockFee || state.settings?.unlockFee || DEFAULT_SETTINGS.unlockFee);
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="refund-backdrop">
      <div class="modal-sheet">
        <div class="sheet-handle"></div>
        <h2 style="margin:0;text-align:center;font-family:var(--font-display);font-size:20px;">Request Refund (₹${fee})</h2>
        <p style="margin:4px 0 12px;text-align:center;color:var(--slate-500);font-size:12.5px;">Did the creator cancel after unlock? Share a short reason and Admin will review your refund immediately.</p>
        <label class="field-label">Reason for Refund *</label>
        <input id="refund-reason-input" class="field-input" maxlength="300" placeholder="e.g. Creator cancelled / unreachable after unlock"/>
        <button class="btn btn-danger-outline btn-block" id="submit-refund-btn" type="button" style="margin-top:14px;">Submit Refund Alert to Admin</button>
      </div>
    </div>`;

  modalRoot.querySelector("#refund-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "refund-backdrop") closeModal();
  });
  modalRoot.querySelector("#submit-refund-btn")?.addEventListener("click", async () => {
    if (!fb || !state.authUser) return;
    const reason = String(modalRoot.querySelector("#refund-reason-input")?.value || "").trim();
    if (reason.length < 3) return showToast("Please enter a brief reason (at least 3 characters).");
    try {
      await fb.fsMod.addDoc(fb.fsMod.collection(fb.db, "refundRequests"), {
        chatId: chat.id,
        requesterId: state.authUser.uid,
        requesterName: String(state.account?.displayName || state.authUser.displayName || "User").slice(0, 80),
        targetName: String(state.activeRole === "shop" ? chat.creatorName : chat.shopName).slice(0, 80),
        city: chat.city || "Bettiah",
        amount: fee,
        reason: reason.slice(0, 400),
        status: "pending",
        createdAt: fb.fsMod.serverTimestamp(),
        updatedAt: fb.fsMod.serverTimestamp()
      });
      await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "chats", chat.id), {
        dealStatus: "refund_requested",
        refundRequested: true,
        refundReason: reason.slice(0, 300),
        lastMessage: "Refund requested — alerted CityCollab Admin.",
        updatedAt: fb.fsMod.serverTimestamp()
      });
      closeModal();
      showToast("Refund request sent to Admin Panel!");
    } catch (err) {
      showToast(err?.message || "Could not submit refund request.");
    }
  });
}

async function toggleSavedItem(kind, id) {
  if (!fb || !state.authUser || !id) return;
  try {
    const nextCr = new Set(state.savedCreatorIds);
    const nextSh = new Set(state.savedShopIds);
    let added = false;
    if (kind === "creator") {
      if (nextCr.has(id)) nextCr.delete(id);
      else { nextCr.add(id); added = true; }
    } else {
      if (nextSh.has(id)) nextSh.delete(id);
      else { nextSh.add(id); added = true; }
    }
    state.savedCreatorIds = [...nextCr];
    state.savedShopIds = [...nextSh];
    render();
    await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, "saved_items", state.authUser.uid), {
      userId: state.authUser.uid,
      creatorIds: state.savedCreatorIds.slice(0, 200),
      shopIds: state.savedShopIds.slice(0, 200),
      updatedAt: fb.fsMod.serverTimestamp()
    });
    showToast(added ? "Saved to Favorites ♥" : "Removed from Saved");
  } catch (err) {
    showToast(err?.message || "Could not update Saved list.");
  }
}

function renderShopBanner(shop) {
  const cat = String(shop?.category || "");
  const tone = /food|cafe/i.test(cat)
    ? "tone-cafe"
    : /mobile|tech/i.test(cat)
      ? "tone-tech"
      : /salon|beauty/i.test(cat)
        ? "tone-beauty"
        : "";
  const verified = isProfileVerified(shop);

  if (shop.avatarBase64) {
    return `
      <div class="banner-wrap">
        <img src="${esc(shop.avatarBase64)}" alt="${esc(shop.shopName || "Shop")} storefront"/>
        <div class="banner-chip-bl">${esc(shop.city || "")} · ${esc(shop.category || "")}</div>
      </div>`;
  }

  return `
    <div class="auto-storefront ${tone}">
      <div class="auto-storefront-icon">${STOREFRONT_ICON_SVG}</div>
      <h3 class="auto-storefront-name">${esc(shop.shopName || "Local Business")}</h3>
      <div class="banner-chip-bl">${esc(shop.city || "")} · ${esc(shop.category || "")}</div>
    </div>`;
}

function renderFeed() {
  const cats = [ALL_CATEGORIES, ...activeCategories().map((c) => c.name)];
  const q = state.searchQuery.trim().toLowerCase();
  const isShop = state.activeRole === "shop";
  const fee = currentUnlockFee();
  const savedCount = isShop ? state.savedCreatorIds.length : state.savedShopIds.length;

  const items = isShop
    ? state.creators
        .filter((c) =>
          c &&
          (c.approved || isProfileVerified(c)) &&
          (!state.showSavedOnly || isSavedItem("creator", c.id)) &&
          (state.selectedCity === ALL_CITIES || c.city === state.selectedCity) &&
          (state.selectedCategory === ALL_CATEGORIES || c.category === state.selectedCategory) &&
          (!q || `${c.displayName} ${c.category} ${c.city} ${c.bio || ""} ${c.contentLanguage || ""}`.toLowerCase().includes(q))
        )
        .sort((a, b) => {
          const vDiff = (isProfileVerified(b) ? 1 : 0) - (isProfileVerified(a) ? 1 : 0);
          if (vDiff !== 0) return vDiff;
          return creatorRatingStats(b.userId).avg - creatorRatingStats(a.userId).avg;
        })
    : state.shops
        .filter((s) =>
          s &&
          (s.approved || isProfileVerified(s)) &&
          (!state.showSavedOnly || isSavedItem("shop", s.id)) &&
          (state.selectedCity === ALL_CITIES || s.city === state.selectedCity) &&
          (state.selectedCategory === ALL_CATEGORIES || s.category === state.selectedCategory) &&
          (!q || `${s.shopName} ${s.campaignTitle} ${s.address || ""} ${s.category} ${s.city}`.toLowerCase().includes(q))
        )
        .sort((a, b) => (isProfileVerified(b) ? 1 : 0) - (isProfileVerified(a) ? 1 : 0));

  const needsProfile =
    !isAdminUser() &&
    ((state.activeRole === "creator" && !state.myCreatorProfile) ||
      (state.activeRole === "shop" && !state.myShopProfile));

  return `
    ${renderHeader("CityCollab", "Verified Local Collabs", true)}
    <div style="background:var(--slate-900);padding:0 16px 12px;">
      <div class="search-box" style="margin-top:0;">
        <span style="color:var(--slate-400);">🔍</span>
        <input id="feed-search" placeholder="Search ${isShop ? "verified creators" : "shop campaigns"} in ${esc(state.selectedCity)}…" value="${esc(state.searchQuery)}"/>
      </div>
    </div>

    <div class="feed-filter-row">
      <div class="select-wrap" style="flex:1;min-width:0;">
        <select id="feed-cat-select" class="field-select filter-select" aria-label="Filter by category">
          <option value="${esc(ALL_CATEGORIES)}" ${state.selectedCategory === ALL_CATEGORIES ? "selected" : ""}>All Categories</option>
          ${activeCategories().map((ca) => `<option value="${esc(ca.name)}" ${state.selectedCategory === ca.name ? "selected" : ""}>${esc(ca.name)}</option>`).join("")}
        </select>
        <svg class="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
      </div>
      <button class="saved-filter-btn ${state.showSavedOnly ? "active" : ""}" id="toggle-saved-filter" type="button" aria-label="Show saved favorites">
        ${HEART_SVG(state.showSavedOnly)}
        <span>Saved${savedCount > 0 ? ` (${savedCount})` : ""}</span>
      </button>
    </div>

    <div class="chips-row">
      ${cats.map((c) => `<button class="chip ${state.selectedCategory === c ? "active" : ""}" data-cat="${esc(c)}" type="button">${esc(c)}</button>`).join("")}
    </div>

    <div class="section" style="padding-top:4px;">
      ${renderPushBanner("feed")}
      ${state.showOnboardingPrompt || needsProfile ? `
        <div class="onboarding-banner">
          <div>
            <strong>Complete your ${state.activeRole === "creator" ? "Creator" : "Shop"} profile</strong>
            <span>Set your city &amp; basic details to get your Blue Tick badge.</span>
          </div>
          <button class="btn btn-emerald btn-sm" id="complete-profile-cta" type="button" style="width:auto;flex-shrink:0;">Complete</button>
        </div>` : ""}

      ${items.length === 0 ? `
        <div class="empty-card">
          <div style="font-size:28px;">${state.showSavedOnly ? "♡" : "📍"}</div>
          <h3>${state.showSavedOnly ? "No saved items yet" : `No verified profiles in ${esc(state.selectedCity)} yet`}</h3>
          <p style="margin:0;font-size:12.5px;">${state.showSavedOnly ? "Tap the heart icon on any card to bookmark favorites here." : `Approved ${isShop ? "creators" : "shop campaigns"} will appear live here as soon as Admin verifies them.`}</p>
        </div>` : isShop ? items.map((c) => {
          const verified = isProfileVerified(c);
          const rating = creatorRatingStats(c.userId);
          const saved = isSavedItem("creator", c.id);
          const creatorRateLabel = c.rateRange || `₹${c.startingPrice || 500}+`;
          return `
        <article class="card">
          <div class="card-top">
            ${renderAvatarWithTick(esc(initialsOf(c.displayName)), false)}
            <div class="card-head-text">
              <h3 class="card-name">${esc(c.displayName)}</h3>
              <div class="card-sub">${esc(c.handleMasked)}</div>
            </div>
            <button class="heart-btn ${saved ? "saved" : ""}" data-save-kind="creator" data-save-id="${esc(c.id)}" type="button" aria-label="${saved ? "Remove from saved" : "Save creator"}">
              ${HEART_SVG(saved)}
            </button>
          </div>
          ${c.bio ? `<p class="card-bio">${esc(c.bio)}</p>` : ""}
          <div class="creator-rate-box">
            <span class="creator-rate-label">Creator’s Rate</span>
            <strong class="creator-rate-value">${esc(creatorRateLabel)}</strong>
          </div>
          <div class="stats-grid">
            <div class="stat-tile"><div class="stat-label">Followers</div><div class="stat-value">${esc(c.followersLabel || c.followerRange || "0")}</div></div>
            <div class="stat-tile"><div class="stat-label">Avg. Views</div><div class="stat-value">${esc(c.avgViewsLabel)}</div></div>
            <div class="stat-tile"><div class="stat-label">Category</div><div class="stat-value">${esc(c.category)}</div></div>
            <div class="stat-tile"><div class="stat-label">City</div><div class="stat-value">${esc(c.city)}</div></div>
          </div>
          <div class="pill-row">
            ${verified ? VERIFIED_BADGE_HTML("Verified by Admin") : ""}
            ${rating.count > 0 ? `<span class="pill pill-amber">★ ${rating.avg.toFixed(1)} (${rating.count})</span>` : ""}
            ${c.contentLanguage ? `<span class="pill pill-slate">${esc(c.contentLanguage)}</span>` : ""}
            ${c.barterAccepted ? `<span class="pill pill-slate">Barter Accepted</span>` : ""}
          </div>
          <div class="lock-strip">🔒 Real Instagram/YouTube link &amp; WhatsApp stay hidden until chat is unlocked.</div>
          <button class="btn btn-emerald btn-block" data-hire="${esc(c.id)}" type="button">Hire Creator</button>
        </article>`;
        }).join("") : items.map((s) => {
          const verified = isProfileVerified(s);
          const saved = isSavedItem("shop", s.id);
          return `
        <article class="card card-flush">
          ${renderShopBanner(s)}
          <div class="card-body">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
              ${renderAvatarWithTick(
                s.avatarBase64 ? `<img src="${esc(s.avatarBase64)}" alt="${esc(s.shopName)}"/>` : esc(initialsOf(s.shopName)),
                false,
                "avatar-sm"
              )}
              <div style="min-width:0;flex:1;">
                <div style="font-size:12px;font-weight:700;color:var(--emerald-dark);">${esc(s.shopName)}</div>
                <h3 class="card-name" style="margin-top:2px;">${esc(s.campaignTitle)}</h3>
              </div>
              <button class="heart-btn ${saved ? "saved" : ""}" data-save-kind="shop" data-save-id="${esc(s.id)}" type="button" aria-label="${saved ? "Remove from saved" : "Save shop"}">
                ${HEART_SVG(saved)}
              </button>
            </div>
            ${s.address ? `<div class="card-address">📍 ${esc(s.address)}</div>` : ""}
            <p class="card-bio">${esc(s.campaignOffer)}</p>
            <div class="pill-row" style="margin-bottom:12px;">
              <span class="pill ${s.barterOffer && !s.budgetAmount ? "pill-amber" : "pill-emerald"}">${esc(s.budgetLabel)}</span>
              ${verified ? VERIFIED_BADGE_HTML("Verified by Admin") : ""}
              <span class="pill pill-slate">🔒 Contact Locked</span>
            </div>
            <button class="btn btn-emerald btn-block" data-pitch="${esc(s.id)}" type="button">Send Offer / Approach Shop</button>
          </div>
        </article>`;
        }).join("")}
    </div>`;
}

function renderChats() {
  if (state.openChatId) {
    const chat = state.chats.find((c) => c.id === state.openChatId);
    if (!chat) {
      state.openChatId = null;
      return renderChats();
    }
    const fee = currentUnlockFee();
    const isSupportChat = chat.chatType === "support" || chat.shopUserId === "admin_support" || String(chat.dealTitle || "").startsWith("Help & Support");
    const statusInfo = isSupportChat ? { label: "Free Support", cls: "pill-emerald" } : dealStatusInfo(chat);
    const crProf = state.creators.find((x) => x.userId === chat.creatorUserId);
    const shProf = state.shops.find((x) => x.userId === chat.shopUserId);
    const isChatShop = state.authUser?.uid === chat.shopUserId;
    const otherVerified = isChatShop ? isProfileVerified(crProf) : isProfileVerified(shProf);
    const otherName = isChatShop ? chat.creatorName : chat.shopName;
    const otherImg = !isChatShop && shProf?.avatarBase64 ? `<img src="${esc(shProf.avatarBase64)}" alt="${esc(otherName)}"/>` : esc(initialsOf(otherName));
    const upiId = state.settings?.upiId || DEFAULT_SETTINGS.upiId;
    const payee = state.settings?.adminDisplayName || DEFAULT_SETTINGS.adminDisplayName;
    const qrSrc = effectiveQrSrc();
    return `
      <div class="chat-shell">
        <div class="dark-header">
          <div class="chat-header-row">
            <button class="back-btn" id="chat-back" type="button" aria-label="Back">←</button>
            ${renderAvatarWithTick(otherImg, false, "avatar-sm")}
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(chat.dealTitle)}</div>
              <div style="font-size:11px;color:var(--slate-400);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${esc(chat.shopName)} ↔ ${esc(chat.creatorName)} · ${esc(chat.city)}
              </div>
            </div>
            <span class="pill ${statusInfo.cls}">${esc(statusInfo.label)}</span>
          </div>
        </div>
        ${isSupportChat ? `
          <div class="chat-banner support">
            <strong>💬 Free Help &amp; Support with Admin</strong>
            <div style="margin-top:3px;font-size:12px;">Ask about verification, deals, payments, or any issue — completely free.</div>
          </div>` : chat.unlocked ? `
          <div class="chat-banner unlocked">
            <strong>🔓 Direct Chat Unlocked · Verified Contacts</strong>
            ${otherVerified ? `<div style="margin-top:6px;">${VERIFIED_BADGE_HTML("Verified by Admin")}</div>` : ""}
            ${chat.unlockedCreatorContact ? `<div style="margin-top:4px;">Creator: ${esc(chat.unlockedCreatorContact)}</div>` : ""}
            ${chat.unlockedShopContact ? `<div>Shop: ${esc(chat.unlockedShopContact)}</div>` : ""}
            ${chat.rated ? `<div style="margin-top:6px;font-weight:700;color:#B45309;">Rated ${esc(chat.ratingScore)}/5 ★ ${chat.ratingReview ? `· "${esc(chat.ratingReview)}"` : ""}</div>` : ""}
            ${chat.refundRequested ? `<div style="margin-top:6px;font-weight:700;color:var(--rose);">Refund Alert Sent: ${esc(chat.refundReason || "Under review")}</div>` : ""}
            <div class="row-2" style="margin-top:10px;">
              ${chat.dealStatus !== "completed" && !chat.refundRequested
                ? `<button class="btn btn-emerald btn-sm" id="mark-complete-btn" type="button">Mark Deal Completed</button>`
                : isChatShop && !chat.rated && !chat.refundRequested
                  ? `<button class="btn btn-emerald btn-sm" id="open-rate-btn" type="button">★ Rate Creator</button>`
                  : `<div></div>`}
              ${!chat.refundRequested && chat.dealStatus !== "refunded"
                ? `<button class="btn btn-danger-outline btn-sm" id="open-refund-btn" type="button">Request Refund</button>`
                : `<div></div>`}
            </div>
          </div>` : `
          <div class="chat-banner locked">
            <strong>🔒 ${chat.unlockStatus === "pending_verification" ? "Pending Admin Approval · Proof Submitted" : "Locked Chat"}</strong>
            <div class="hindi-trust-box">
              क्रिएटर को हायर करने और सीधे बात करने के लिए ₹${fee} प्लेटफ़ॉर्म चार्ज पे करें। अगर क्रिएटर आपसे बात नहीं करता या डील कैंसल होती है, तो आपका ₹${fee} रिफ़ंड मिलेगा।
            </div>
            <div class="inline-upi-card">
              <div style="display:flex;align-items:center;gap:10px;">
                <img src="${esc(qrSrc)}" alt="UPI QR" style="width:58px;height:58px;border-radius:10px;border:1px solid var(--slate-200);object-fit:cover;flex-shrink:0;"/>
                <div style="min-width:0;flex:1;">
                  <div style="font-size:12px;font-weight:700;color:var(--slate-900);">${esc(payee)} · ₹${fee}</div>
                  <div style="font-size:11px;color:var(--slate-600);word-break:break-all;">UPI: ${esc(upiId)}</div>
                </div>
              </div>
              <button class="btn btn-emerald btn-block" id="open-upi-btn" type="button" style="min-height:46px;margin-top:8px;">${chat.unlockStatus === "pending_verification" ? "View QR / Update Payment Proof" : `Pay ₹${fee} &amp; Upload Proof`}</button>
            </div>
          </div>`}
        <div class="messages-area">
          ${state.activeMessages.length === 0 ? `<div class="empty-card"><p style="margin:0;font-size:12.5px;">${isSupportChat ? "Send your question below. Admin will reply shortly." : "No messages yet. Say hello to start coordinating via Admin."}</p></div>` : state.activeMessages.map((m) => {
            const cls = m.senderRole === "admin" ? "admin" : m.senderId === state.authUser?.uid ? "me" : "other";
            return `<div class="bubble ${cls}"><div class="bubble-sender">${esc(m.senderRole === "admin" ? "CityCollab Admin" : m.senderName)}</div><div>${esc(m.text)}</div></div>`;
          }).join("")}
        </div>
        ${state.contactWarning ? `<div class="warning-strip" id="dismiss-warn">⚠️ ${esc(state.contactWarning)} (Tap to dismiss)</div>` : ""}
        <div class="composer">
          <input id="chat-draft" placeholder="${isSupportChat || chat.unlocked ? "Type your message…" : "Message Admin (no @handle or phone)…"}"/>
          <button class="send-btn" id="chat-send" type="button" aria-label="Send message">➤</button>
        </div>
      </div>`;
  }

  const isCreator = state.activeRole === "creator";
  return `
    ${renderHeader("Chats & Offers", isCreator ? "Admin support & your ₹21 pitches" : "Locked & unlocked deal threads", true)}
    <div class="section">
      ${isCreator ? `
        <button class="btn support-help-btn btn-block" id="open-support-chat-btn" type="button" style="margin-bottom:10px;">💬 Help / Chat with Admin (Free)</button>
        ${state.creatorPitches.length > 0 ? `
          <div style="font-size:13px;font-weight:700;color:var(--slate-800);margin:6px 0 8px;">My ₹21 Shop Pitches (${state.creatorPitches.length})</div>
          ${state.creatorPitches.map((p) => `
            <div class="card pitch-history-card">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                <strong style="font-size:14px;">${esc(p.shopName)} · ${esc(p.shopCity)}</strong>
                <span class="pill ${p.status === "closed" ? "pill-emerald" : p.status === "in_progress" ? "pill-blue" : p.status === "refunded" ? "pill-slate" : "pill-amber"}">${esc(p.status === "in_progress" ? "In Progress" : p.status)}</span>
              </div>
              <div style="font-size:12.5px;color:var(--slate-700);margin-top:6px;">${esc(p.pitchMessage)}</div>
              <div style="font-size:11px;color:var(--slate-500);margin-top:4px;">₹${esc(p.amount)} · Proof: ${esc(String(p.proofType || "utr").toUpperCase())}${p.utrNumber ? ` · UTR: ${esc(p.utrNumber)}` : ""}</div>
            </div>`).join("")}` : ""}` : ""}
      ${state.chats.length === 0
        ? `<div class="empty-card"><div style="font-size:28px;">💬</div><h3>No deal chats yet</h3><p style="margin:0;font-size:12.5px;">${isCreator ? "Use Send Offer on a Shop card or tap Help / Chat with Admin above." : "Tap Hire Creator on a verified profile to start a deal chat."}</p></div>`
        : state.chats.map((c) => {
            const isSup = c.chatType === "support" || c.shopUserId === "admin_support" || String(c.dealTitle || "").startsWith("Help & Support");
            const st = isSup ? { label: "Free Support", cls: "pill-emerald" } : dealStatusInfo(c);
            return `
          <div class="card" data-open-chat="${esc(c.id)}" style="cursor:pointer;">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
              <strong style="font-size:14.5px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.dealTitle)}</strong>
              <span class="pill ${st.cls}">${esc(st.label)}</span>
            </div>
            <div style="font-size:11.5px;color:var(--emerald-dark);margin-top:4px;">${esc(c.shopName)} ↔ ${esc(c.creatorName)} · ${esc(c.city)}</div>
            <div style="font-size:12.5px;color:var(--slate-600);margin-top:6px;">${esc(c.lastMessage || "")}</div>
          </div>`;
          }).join("")}
    </div>`;
}

function renderAlerts() {
  const list = visibleNotifications();
  const seen = state.lastSeenNotifMs || 0;
  return `
    ${renderHeader("Notifications", isAdminUser() ? "Admin & Broadcast Alerts" : "Live updates & broadcasts", true)}
    <div class="section">
      ${renderPushBanner("alerts")}
      ${list.length === 0
        ? `<div class="empty-card"><div style="font-size:28px;">🔔</div><h3>No notifications yet</h3><p style="margin:0;font-size:12.5px;">Approvals, direct chat unlocks, and live broadcasts appear here.</p></div>`
        : list.map((n) => {
            const unread = n.subTag === "Admin Alert" || (n.timeMs || 0) > seen;
            return `
              <div class="card notif-card ${unread ? "unread" : ""}" ${n.actionTab ? `data-notif-tab="${esc(n.actionTab)}" data-notif-adm="${n.actionAdminTab ?? 0}" style="cursor:pointer;"` : ""}>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <strong style="font-size:14.5px;">${esc(n.title)}</strong>
                  ${unread ? `<span class="notif-dot" aria-label="Unread"></span>` : ""}
                </div>
                <p class="card-bio" style="margin:6px 0;">${esc(n.body)}</p>
                <div class="pill-row">
                  <span class="pill ${n.subTag === "Admin Alert" ? "pill-amber" : "pill-emerald"}">${esc(n.tag)}</span>
                  ${n.timeMs ? `<span class="pill pill-slate">${esc(formatTimeAgo(n.timeMs))}</span>` : ""}
                </div>
              </div>`;
          }).join("")}
    </div>`;
}

function renderProfile() {
  const isCreator = state.activeRole === "creator";
  const p = isCreator ? state.myCreatorProfile : state.myShopProfile;
  const c = state.myPrivateContact;
  const name = isCreator
    ? (p?.displayName || state.account?.displayName || "")
    : (p?.shopName || state.account?.displayName || "");
  const cities = activeCities();
  const cats = activeCategories();
  const previewShopName = name || "Your Shop Name";
  const previewImg = pendingAvatarData || p?.avatarBase64 || "";
  const verified = isProfileVerified(p);
  const profileExists = Boolean(p);
  const showForm = !profileExists || state.editingProfile;
  const handleOrId = p?.handleMasked || generateBrandedHandle(name || (isCreator ? "creator" : "shop"), p?.city || state.selectedCity, state.authUser?.uid);
  const waUrl = supportWhatsappUrl();
  const creatorRateLabel = p?.rateRange || (p?.startingPrice != null ? `₹${p.startingPrice}+` : "—");

  const summaryStatusHtml = verified
    ? VERIFIED_BADGE_HTML("Verified by Admin")
    : `<span class="pill pill-amber">Submitted Successfully • Pending Admin Approval</span>`;

  return `
    ${renderHeader(isCreator ? "Creator Profile" : "Shop / Business Profile", state.authUser?.email || "", true)}
    <div class="section">
      ${!isCreator ? `
        <div class="card card-flush">
          ${previewImg
            ? `<div class="banner-wrap"><img src="${esc(previewImg)}" alt="${esc(previewShopName)}"/></div>`
            : `<div class="auto-storefront"><div class="auto-storefront-icon">${STOREFRONT_ICON_SVG}</div><h3 class="auto-storefront-name">${esc(previewShopName)}</h3><div class="banner-chip-bl">Auto-Storefront Preview</div></div>`}
          <div style="display:flex;align-items:center;gap:12px;padding:12px 14px;">
            ${renderAvatarWithTick(previewImg ? `<img src="${esc(previewImg)}" alt="${esc(previewShopName)}"/>` : esc(initialsOf(previewShopName)), false)}
            <div style="flex:1;min-width:0;">
              <div><strong style="font-size:15px;">${esc(previewShopName)}</strong></div>
              <div style="font-size:12px;color:var(--slate-500);margin-top:2px;">${esc(handleOrId)}</div>
              <div style="margin-top:6px;">${profileExists ? summaryStatusHtml : `<span style="font-size:12px;color:var(--slate-500);">Submit profile to get verified by Admin</span>`}</div>
            </div>
          </div>
        </div>` : `
        <div class="card" style="display:flex;align-items:center;gap:12px;">
          ${renderAvatarWithTick(esc(initialsOf(name)), false)}
          <div style="flex:1;min-width:0;">
            <div><strong style="font-size:15px;">${esc(name || "Creator")}</strong></div>
            <div style="font-size:12px;color:var(--slate-500);margin-top:2px;">${esc(handleOrId)}</div>
            <div style="margin-top:6px;">${profileExists ? summaryStatusHtml : `<span style="font-size:12px;color:var(--slate-500);">Submit profile to get verified by Admin</span>`}</div>
          </div>
        </div>`}

      ${!showForm ? `
        <div class="card summary-card">
          <div class="summary-heading">${isCreator ? "Profile Summary" : "Shop & Campaign Summary"}</div>
          ${isCreator ? `
            ${p?.bio ? `<p class="card-bio" style="margin:0 0 10px;">${esc(p.bio)}</p>` : ""}
            <div class="stats-grid" style="margin-top:0;">
              <div class="stat-tile"><div class="stat-label">City</div><div class="stat-value">${esc(p?.city || "—")}</div></div>
              <div class="stat-tile"><div class="stat-label">Category</div><div class="stat-value">${esc(p?.category || "—")}</div></div>
              <div class="stat-tile"><div class="stat-label">Rate Range</div><div class="stat-value">${esc(creatorRateLabel)}</div></div>
              <div class="stat-tile"><div class="stat-label">Followers</div><div class="stat-value">${esc(p?.followersLabel || p?.followerRange || "—")}</div></div>
              <div class="stat-tile"><div class="stat-label">Avg. Views</div><div class="stat-value">${esc(p?.avgViewsLabel || "—")}</div></div>
              <div class="stat-tile"><div class="stat-label">Language</div><div class="stat-value">${esc(p?.contentLanguage || "—")}</div></div>
            </div>
            <div class="pill-row" style="margin-top:12px;">
              <span class="pill ${p?.barterAccepted ? "pill-emerald" : "pill-slate"}">${p?.barterAccepted ? "Barter Accepted" : "Paid Collabs Only"}</span>
              <span class="pill pill-slate">🔒 Private Contact Saved</span>
            </div>` : `
            <div class="stats-grid" style="margin-top:0;">
              <div class="stat-tile"><div class="stat-label">City</div><div class="stat-value">${esc(p?.city || "—")}</div></div>
              <div class="stat-tile"><div class="stat-label">Category</div><div class="stat-value">${esc(p?.category || "—")}</div></div>
              <div class="stat-tile"><div class="stat-label">Budget</div><div class="stat-value">${esc(p?.budgetLabel || "—")}</div></div>
              <div class="stat-tile"><div class="stat-label">Barter</div><div class="stat-value">${p?.barterOffer ? "Included" : "Paid Only"}</div></div>
            </div>
            ${p?.address ? `<div class="card-address" style="margin-top:10px;">📍 ${esc(p.address)}</div>` : ""}
            <div class="summary-meta-block">
              <div class="stat-label">Campaign Title</div>
              <div style="font-size:13.5px;font-weight:700;color:var(--slate-900);margin-top:2px;">${esc(p?.campaignTitle || "—")}</div>
              <div class="stat-label" style="margin-top:8px;">Offer / Deliverables</div>
              <div style="font-size:13px;color:var(--slate-700);margin-top:2px;">${esc(p?.campaignOffer || "—")}</div>
            </div>`}
          <button class="btn btn-outline btn-block" id="edit-profile-btn" type="button" style="margin-top:14px;">Edit Profile</button>
        </div>` : `
        <div class="card">
          ${profileExists ? `
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <strong style="font-size:14.5px;">Edit Profile</strong>
              <button class="btn btn-outline btn-sm" id="cancel-edit-profile-btn" type="button" style="width:auto;">Cancel</button>
            </div>` : ""}
          ${!isCreator ? `
            <label class="field-label">Shop Photo (Optional)</label>
            <input id="prof-avatar" type="file" accept="image/*" class="field-input"/>
            <div style="font-size:11px;color:var(--slate-500);margin-top:4px;">Skip freely to use an auto-generated Storefront Banner with your Shop Name.</div>` : `
            <div class="lock-strip" style="margin:0 0 10px;">🔒 For creator privacy, profile photo upload is disabled. Shops see stylized initials until Admin unlocks contact.</div>`}

          <label class="field-label">${isCreator ? "Creator Name *" : "Shop / Business Name *"}</label>
          <input id="prof-name" class="field-input" value="${esc(name)}" placeholder="${isCreator ? "Your creator name" : "e.g. Royal Men's Wear"}"/>

          <label class="field-label">City *</label>
          <div class="select-wrap">
            <select id="prof-city" class="field-select" aria-label="Choose city">
              ${cities.map((ci) => `<option value="${esc(ci.name)}" ${(p?.city || (state.selectedCity !== ALL_CITIES ? state.selectedCity : "Bettiah")) === ci.name ? "selected" : ""}>${esc(ci.name)}</option>`).join("")}
            </select>
            <svg class="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </div>

          <label class="field-label">Category *</label>
          <div class="select-wrap">
            <select id="prof-cat" class="field-select" aria-label="Choose category">
              ${cats.map((ca) => `<option value="${esc(ca.name)}" ${(p?.category || cats[0]?.name) === ca.name ? "selected" : ""}>${esc(ca.name)}</option>`).join("")}
            </select>
            <svg class="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </div>

          ${!isCreator ? `
            <label class="field-label">Shop Address *</label>
            <input id="prof-address" class="field-input" value="${esc(p?.address || "")}" placeholder="e.g. Main Market Road, Near Clock Tower"/>` : ""}

          <label class="field-label">${isCreator ? "Short Bio" : "Campaign Title *"}</label>
          <input id="prof-title" class="field-input" value="${esc(isCreator ? (p?.bio || "") : (p?.campaignTitle || ""))}" placeholder="${isCreator ? "Local reels, food & lifestyle creator" : "e.g. Festive Collection Reel Shoot"}"/>

          ${isCreator ? `
            <label class="field-label">Estimated Rate / Budget Range</label>
            <div class="select-wrap">
              <select id="prof-rate-range" class="field-select" aria-label="Estimated rate range">
                ${RATE_RANGES.map((r) => `<option value="${esc(r)}" ${(p?.rateRange || RATE_RANGES[1]) === r ? "selected" : ""}>${esc(r)}</option>`).join("")}
              </select>
              <svg class="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <label class="field-label">Content Language</label>
            <div class="select-wrap">
              <select id="prof-language" class="field-select" aria-label="Content language">
                ${CONTENT_LANGUAGES.map((l) => `<option value="${esc(l)}" ${(p?.contentLanguage || CONTENT_LANGUAGES[0]) === l ? "selected" : ""}>${esc(l)}</option>`).join("")}
              </select>
              <svg class="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div class="row-2">
              <div><label class="field-label">Followers Count *</label><input id="prof-followers" class="field-input" type="text" maxlength="20" value="${esc(p?.followersLabel || p?.followerRange || "")}" placeholder="e.g. 500, 1.2K, 5K"/></div>
              <div><label class="field-label">Avg Views</label><input id="prof-views" class="field-input" type="number" min="0" value="${esc(p?.avgViewsCount || "")}" placeholder="4800"/></div>
            </div>` : `
            <label class="field-label">Offer / Deliverables *</label>
            <input id="prof-offer" class="field-input" value="${esc(p?.campaignOffer || "")}" placeholder="e.g. 1 Reel + 2 Stories"/>`}

          <label class="field-label">${isCreator ? "Starting Rate (₹)" : "Budget (₹)"}</label>
          <input id="prof-price" class="field-input" type="number" min="0" value="${esc(isCreator ? (p?.startingPrice ?? 500) : (p?.budgetAmount ?? 800))}"/>

          <div class="switch-row">
            <span>${isCreator ? "Barter Accepted" : "Free Product Barter Offer"}</span>
            <input id="prof-barter" type="checkbox" ${(isCreator ? p?.barterAccepted : p?.barterOffer) ? "checked" : ""}/>
          </div>

          <label class="field-label">Private Phone / WhatsApp (Admin Only) *</label>
          <input id="prof-phone" class="field-input" inputmode="tel" value="${esc(c?.phone || "")}" placeholder="10-digit WhatsApp number"/>

          <label class="field-label">Instagram / YouTube URL (Admin Only)</label>
          <input id="prof-url" class="field-input" value="${esc(c?.socialUrl || "")}" placeholder="https://instagram.com/yourhandle"/>

          <div style="display:flex;gap:8px;margin-top:14px;">
            ${profileExists ? `<button class="btn btn-outline" id="cancel-edit-profile-bottom-btn" type="button" style="flex:0 0 auto;">Cancel</button>` : ""}
            <button class="btn btn-emerald btn-block" id="save-profile-btn" type="button">${profileExists ? "Save Changes" : "Submit for Admin Verification"}</button>
          </div>
        </div>`}

      ${isCreator ? `<button class="btn support-help-btn btn-block" id="open-support-chat-btn" type="button">💬 Help / Chat with Admin (Free)</button>` : ""}
      ${renderPushBanner("profile")}
      ${waUrl ? `<a class="btn btn-outline btn-block" href="${esc(waUrl)}" target="_blank" rel="noopener noreferrer">💬 Support on WhatsApp</a>` : ""}
      ${state.installAvailable ? `<button class="btn btn-outline btn-block" id="install-app-btn" type="button">⬇ Install CityCollab App</button>` : ""}
      <button class="btn btn-danger-outline btn-block" id="signout-btn" type="button">Sign Out</button>
    </div>`;
}

function renderAdmin() {
  // Strictly forbidden unless Firestore users/{uid}.role === "admin"
  if (!isAdminUser()) return "";
  const counts = pendingCounts();
  const fee = currentUnlockFee();
  const approvedCr = state.creators.filter((c) => isProfileVerified(c)).length;
  const approvedSh = state.shops.filter((s) => isProfileVerified(s)).length;
  const tabs = [
    `Creators (${state.creators.length})`,
    `Shops (${state.shops.length})`,
    `₹${fee} Shop Unlocks (${counts.pU + counts.pR})`,
    `₹21 Creator Pitches (${counts.pP})`,
    "Cities & Tags",
    "Chats & Push",
    "App Settings"
  ];
  let body = "";

  if (state.adminTab === 0) {
    body = `
      <div class="admin-summary-strip">
        <span class="pill pill-slate">Total: ${state.creators.length}</span>
        <span class="pill pill-blue">Approved: ${approvedCr}</span>
        <span class="pill pill-amber">Pending: ${Math.max(0, state.creators.length - approvedCr)}</span>
      </div>
      ${state.creators.length === 0 ? `<div class="empty-card"><p style="margin:0;font-size:12.5px;">No creator profiles submitted yet.</p></div>` : state.creators.map((c) => {
        const priv = state.adminPrivateContacts[c.userId];
        const verified = isProfileVerified(c);
        return `<div class="card">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;">
            ${renderAvatarWithTick(esc(initialsOf(c.displayName)), false, "avatar-sm")}
            <div style="flex:1;min-width:0;">
              <div><strong>${esc(c.displayName)}</strong></div>
              <div style="font-size:11px;color:var(--slate-500);">${esc(c.handleMasked || c.id)}</div>
              <div style="font-size:11.5px;color:var(--slate-500);">${esc(c.city)} · ${esc(c.category)} · ${esc(c.followersLabel || c.followerRange || "0")}${c.contentLanguage ? ` · ${esc(c.contentLanguage)}` : ""}</div>
              <div style="font-size:11.5px;color:var(--emerald-deep);margin-top:2px;">Rate: ${esc(c.rateRange || `₹${c.startingPrice || 0}+`)}</div>
            </div>
            ${verified ? VERIFIED_BADGE_HTML("Verified by Admin") : `<span class="pill pill-amber">Pending</span>`}
          </div>
          ${priv ? `<div style="font-size:11.5px;color:var(--slate-700);margin-top:8px;background:var(--slate-100);padding:8px 10px;border-radius:10px;">📞 ${esc(priv.phone || "—")} · 🔗 ${esc(priv.socialUrl || "—")}</div>` : ""}
          <div class="row-2" style="margin-top:10px;">
            <button class="btn btn-emerald btn-sm" data-adm-cr="${esc(c.id)}" data-uid="${esc(c.userId)}" data-name="${esc(c.displayName)}" data-city="${esc(c.city)}" data-ok="1" type="button">Approve / Verify</button>
            <button class="btn btn-danger-outline btn-sm" data-adm-cr="${esc(c.id)}" data-uid="${esc(c.userId)}" data-name="${esc(c.displayName)}" data-city="${esc(c.city)}" data-ok="0" type="button">${verified ? "Unverify" : "Reject"}</button>
          </div>
        </div>`;
      }).join("")}`;
  } else if (state.adminTab === 1) {
    body = `
      <div class="admin-summary-strip">
        <span class="pill pill-slate">Total: ${state.shops.length}</span>
        <span class="pill pill-blue">Approved: ${approvedSh}</span>
        <span class="pill pill-amber">Pending: ${Math.max(0, state.shops.length - approvedSh)}</span>
      </div>
      ${state.shops.length === 0 ? `<div class="empty-card"><p style="margin:0;font-size:12.5px;">No shop profiles submitted yet.</p></div>` : state.shops.map((s) => {
        const priv = state.adminPrivateContacts[s.userId];
        const verified = isProfileVerified(s);
        return `<div class="card">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;">
            ${renderAvatarWithTick(s.avatarBase64 ? `<img src="${esc(s.avatarBase64)}" alt="${esc(s.shopName)}"/>` : esc(initialsOf(s.shopName)), false, "avatar-sm")}
            <div style="flex:1;min-width:0;">
              <div><strong>${esc(s.shopName)}</strong></div>
              <div style="font-size:11px;color:var(--slate-500);">${esc(s.handleMasked || `ID: ${String(s.id).slice(0, 14)}`)}</div>
              <div style="font-size:11.5px;color:var(--slate-500);">${esc(s.campaignTitle)} · ${esc(s.city)} · ${esc(s.category)}</div>
              <div style="font-size:11.5px;color:var(--emerald-deep);margin-top:2px;">Budget: ${esc(s.budgetLabel || "—")}</div>
              ${s.address ? `<div style="font-size:11.5px;color:var(--slate-500);">📍 ${esc(s.address)}</div>` : ""}
            </div>
            ${verified ? VERIFIED_BADGE_HTML("Verified by Admin") : `<span class="pill pill-amber">Pending</span>`}
          </div>
          ${priv ? `<div style="font-size:11.5px;color:var(--slate-700);margin-top:8px;background:var(--slate-100);padding:8px 10px;border-radius:10px;">📞 ${esc(priv.phone || "—")} · 🔗 ${esc(priv.socialUrl || "—")}</div>` : ""}
          <div class="row-2" style="margin-top:10px;">
            <button class="btn btn-emerald btn-sm" data-adm-sh="${esc(s.id)}" data-uid="${esc(s.userId)}" data-name="${esc(s.shopName)}" data-city="${esc(s.city)}" data-ok="1" type="button">Approve / Verify</button>
            <button class="btn btn-danger-outline btn-sm" data-adm-sh="${esc(s.id)}" data-uid="${esc(s.userId)}" data-name="${esc(s.shopName)}" data-city="${esc(s.city)}" data-ok="0" type="button">${verified ? "Unverify" : "Reject"}</button>
          </div>
        </div>`;
      }).join("")}`;
  } else if (state.adminTab === 2) {
    body = `
      ${state.refundRequests.length > 0 ? `
        <h3 style="margin:4px 0 6px;font-size:15px;color:var(--rose);">Refund Alerts (${state.refundRequests.length})</h3>
        ${state.refundRequests.map((rf) => `
          <div class="card" style="border-color:var(--rose-border);">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
              <strong>${esc(rf.requesterName)} ↔ ${esc(rf.targetName)}</strong>
              <span class="pill ${rf.status === "refunded" ? "pill-slate" : rf.status === "rejected" ? "pill-amber" : "pill-rose"}">${esc(rf.status)}</span>
            </div>
            <div style="font-size:12px;color:var(--slate-600);margin-top:4px;">₹${esc(rf.amount)} · ${esc(rf.city)}</div>
            <div style="font-size:12.5px;color:var(--slate-800);margin-top:6px;">Reason: ${esc(rf.reason)}</div>
            <div class="row-2" style="margin-top:10px;">
              <button class="btn btn-emerald btn-sm" data-adm-ref="${esc(rf.id)}" data-chat="${esc(rf.chatId)}" data-status="refunded" type="button">Mark Refunded</button>
              <button class="btn btn-outline btn-sm" data-adm-ref="${esc(rf.id)}" data-chat="${esc(rf.chatId)}" data-status="rejected" type="button">Dismiss</button>
            </div>
          </div>`).join("")}` : ""}
      <h3 style="margin:8px 0 6px;font-size:15px;">₹${fee} Shop Unlock Payment Proofs (${state.unlockRequests.length})</h3>
      ${state.unlockRequests.length === 0
        ? `<div class="empty-card"><h3>No ₹${fee} unlock requests yet</h3></div>`
        : state.unlockRequests.map((r) => `
            <div class="card">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                <strong>${esc(r.requesterName)} → ${esc(r.targetName)}</strong>
                <span class="pill ${r.status === "approved" ? "pill-emerald" : r.status === "rejected" ? "pill-rose" : "pill-amber"}">${esc(r.status === "approved" ? "Unlocked" : r.status === "pending" ? "Pending Review" : r.status)}</span>
              </div>
              <div style="font-size:12px;color:var(--slate-600);margin-top:4px;">₹${esc(r.amount)} · ${esc(r.city)} · Proof: ${esc(String(r.proofType || "utr").toUpperCase())}${r.utrNumber ? ` · UTR: ${esc(r.utrNumber)}` : ""}</div>
              ${r.screenshotBase64 ? `<img class="proof-preview-img" src="${esc(r.screenshotBase64)}" alt="Payment proof"/>` : ""}
              <button class="btn btn-emerald btn-block" style="margin-top:10px;" data-adm-unlock="${esc(r.chatId)}" data-req="${esc(r.id)}" data-requid="${esc(r.requesterId)}" data-city="${esc(r.city)}" data-val="1" type="button">Approve &amp; Unlock Direct Chat</button>
              <button class="btn btn-danger-outline btn-block" style="margin-top:6px;" data-adm-unlock="${esc(r.chatId)}" data-req="${esc(r.id)}" data-requid="${esc(r.requesterId)}" data-city="${esc(r.city)}" data-val="0" type="button">Reject / Keep Locked</button>
            </div>`).join("")}`;
  } else if (state.adminTab === 3) {
    body = `
      <div class="admin-summary-strip">
        <span class="pill pill-slate">Total Pitches: ${state.creatorPitches.length}</span>
        <span class="pill pill-amber">Pending: ${counts.pP}</span>
      </div>
      ${state.creatorPitches.length === 0
        ? `<div class="empty-card"><h3>No ₹21 creator pitches yet</h3><p style="margin:0;font-size:12.5px;">Creator pitches to local shops will appear here with payment proof so you can call the shop and close the deal.</p></div>`
        : state.creatorPitches.map((p) => {
            const crPriv = state.adminPrivateContacts[p.creatorUserId];
            const shPriv = state.adminPrivateContacts[p.shopUserId];
            return `
            <div class="card pitch-history-card">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
                <div>
                  <strong>${esc(p.creatorName)} → ${esc(p.shopName)}</strong>
                  <div style="font-size:11px;color:var(--slate-500);">${esc(p.creatorHandle || "")} · ${esc(p.shopCity || "")}</div>
                </div>
                <span class="pill ${p.status === "closed" ? "pill-emerald" : p.status === "in_progress" ? "pill-blue" : p.status === "refunded" ? "pill-slate" : "pill-amber"}">${esc(p.status === "in_progress" ? "In Progress" : p.status)}</span>
              </div>
              <div style="font-size:12.5px;color:var(--slate-800);margin-top:8px;background:var(--slate-50);padding:8px 10px;border-radius:10px;">"${esc(p.pitchMessage)}"</div>
              <div style="font-size:11.5px;color:var(--slate-600);margin-top:6px;">₹${esc(p.amount)} · Proof: ${esc(String(p.proofType || "utr").toUpperCase())}${p.utrNumber ? ` · UTR: ${esc(p.utrNumber)}` : ""}</div>
              ${crPriv?.phone || shPriv?.phone ? `<div style="font-size:11.5px;color:var(--slate-700);margin-top:6px;background:var(--slate-100);padding:8px 10px;border-radius:10px;">${crPriv?.phone ? `Creator: ${esc(crPriv.phone)}` : ""}${crPriv?.phone && shPriv?.phone ? " · " : ""}${shPriv?.phone ? `Shop: ${esc(shPriv.phone)}` : ""}</div>` : ""}
              ${p.screenshotBase64 ? `<img class="proof-preview-img" src="${esc(p.screenshotBase64)}" alt="₹21 pitch proof"/>` : ""}
              <div class="row-2" style="margin-top:10px;">
                <button class="btn btn-outline btn-sm" data-adm-pitch="${esc(p.id)}" data-status="in_progress" type="button">Mark In Progress</button>
                <button class="btn btn-emerald btn-sm" data-adm-pitch="${esc(p.id)}" data-status="closed" type="button">Deal Closed</button>
              </div>
              <button class="btn btn-danger-outline btn-sm btn-block" style="margin-top:6px;" data-adm-pitch="${esc(p.id)}" data-status="refunded" type="button">Mark Refunded / Credit</button>
            </div>`;
          }).join("")}`;
  } else if (state.adminTab === 4) {
    body = `
      <div class="card">
        <strong>Manage Cities (${state.cities.length})</strong>
        <div style="font-size:11.5px;color:var(--slate-500);margin-top:2px;">Add unlimited cities. New cities instantly appear in all dropdowns.</div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <input id="new-city-input" class="field-input" placeholder="Type city name (e.g. Muzaffarpur)"/>
          <button class="btn btn-emerald btn-sm" id="add-city-btn" type="button" style="width:auto;white-space:nowrap;">+ Add City</button>
        </div>
      </div>
      ${state.cities.length === 0 ? `<div class="empty-card"><p style="margin:0;font-size:12.5px;">Using defaults (Bettiah, Motihari, Patna). Add a city above to customize live.</p></div>` : state.cities.map((c) => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:12px;">
          <span><strong>${esc(c.name)}</strong> · ${c.active ? "Active" : "Hidden"}</span>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-outline btn-sm" data-toggle-city="${esc(c.id)}" type="button" style="width:auto;">${c.active ? "Hide" : "Show"}</button>
            <button class="btn btn-danger-outline btn-sm" data-del-city="${esc(c.id)}" data-name="${esc(c.name)}" type="button" style="width:auto;">Delete</button>
          </div>
        </div>`).join("")}
      <div class="card" style="margin-top:12px;">
        <strong>Manage Categories (${state.categories.length})</strong>
        <div style="font-size:11.5px;color:var(--slate-500);margin-top:2px;">Add unlimited categories. Updates all forms and filter dropdowns live.</div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <input id="new-cat-input" class="field-input" placeholder="Type category name (e.g. Fitness)"/>
          <button class="btn btn-slate btn-sm" id="add-cat-btn" type="button" style="width:auto;white-space:nowrap;">+ Add Category</button>
        </div>
      </div>
      ${state.categories.length === 0 ? `<div class="empty-card"><p style="margin:0;font-size:12.5px;">Using default categories. Add a category above to customize live.</p></div>` : state.categories.map((c) => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:12px;">
          <span><strong>${esc(c.name)}</strong></span>
          <button class="btn btn-danger-outline btn-sm" data-del-cat="${esc(c.id)}" data-name="${esc(c.name)}" type="button" style="width:auto;">Delete</button>
        </div>`).join("")}`;
  } else if (state.adminTab === 5) {
    body = `
      ${renderPushBanner("admin")}
      <div class="card">
        <strong>Broadcast Notification</strong>
        <input id="bc-title" class="field-input" style="margin-top:8px;" placeholder="Alert title"/>
        <input id="bc-body" class="field-input" style="margin-top:8px;" placeholder="Message"/>
        <div class="select-wrap" style="margin-top:8px;">
          <select id="bc-city" class="field-select">
            <option value="${ALL_CITIES}">All Cities</option>
            ${activeCities().map((c) => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join("")}
          </select>
          <svg class="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
        </div>
        <button class="btn btn-emerald btn-block" id="bc-send-btn" type="button" style="margin-top:10px;">Send Broadcast</button>
      </div>
      ${state.chats.map((c) => `
        <div class="card" data-open-chat="${esc(c.id)}" style="cursor:pointer;">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
            <strong>${esc(c.dealTitle)}</strong>
            <span class="pill ${c.unlocked ? "pill-emerald" : "pill-amber"}">${c.unlocked ? "Unlocked" : "Locked"}</span>
          </div>
          <div style="font-size:11.5px;color:var(--slate-500);margin-top:4px;">${esc(c.shopName)} ↔ ${esc(c.creatorName)} · ${esc(c.city)}</div>
        </div>`).join("")}`;
  } else {
    const previewQr = pendingQrData || effectiveQrSrc();
    body = `
      <div class="card">
        <strong>App Settings / Payment Controls</strong>
        <div style="font-size:11.5px;color:var(--slate-500);margin-top:2px;">Saved live to Firestore <code>settings/appConfig</code></div>
        <label class="field-label">Unlock Fee Amount (₹)</label>
        <input id="set-fee" class="field-input" type="number" min="0" value="${esc(state.settings.unlockFee)}"/>
        <label class="field-label">UPI ID (upiId)</label>
        <input id="set-upi" class="field-input" value="${esc(state.settings.upiId)}" placeholder="e.g. 7361904475@ybl"/>
        <label class="field-label">Payee Display Name</label>
        <input id="set-name" class="field-input" value="${esc(state.settings.adminDisplayName)}"/>
        <label class="field-label">Refund / Support Policy Text</label>
        <textarea id="set-policy" class="field-textarea" rows="2">${esc(state.settings.refundPolicyText)}</textarea>
        <label class="field-label">Support WhatsApp Number (optional)</label>
        <input id="set-whatsapp" class="field-input" inputmode="tel" value="${esc(state.settings.supportWhatsapp || "")}" placeholder="e.g. 917361904475"/>
        <label class="field-label">Hero / Announcement Banner Text (optional — blank to hide)</label>
        <input id="set-banner" class="field-input" maxlength="260" value="${esc(state.settings.announcementBanner || "")}" placeholder="e.g. Festive Offer: Instant Blue Tick verification active!"/>
        <label class="field-label">Payment QR Image URL</label>
        <input id="set-qr-url" class="field-input" value="${esc(state.settings.qrImageUrl || DEFAULT_QR_PATH)}"/>
        <label class="field-label">Upload / Replace Payment QR Code Image (Auto 80–120 KB)</label>
        <input id="set-qr-file" type="file" accept="image/*" class="field-input"/>
        <div style="text-align:center;margin-top:10px;">
          <img class="qr-image" id="admin-qr-preview" src="${esc(previewQr)}" alt="UPI QR preview"/>
          ${pendingQrData || state.settings.qrCodeBase64 ? `<button class="btn btn-outline btn-sm" id="clear-qr-btn" type="button">Reset QR to URL / Default</button>` : ""}
        </div>
        <button class="btn btn-emerald btn-block" id="save-settings-btn" type="button" style="margin-top:14px;">Save All Settings</button>
      </div>`;
  }

  return `
    ${renderHeader("Admin Panel", "role === \"admin\" verified", true)}
    <div class="admin-tabs">${tabs.map((t, i) => `<button class="admin-tab ${state.adminTab === i ? "active" : ""}" data-adm-tab="${i}" type="button">${esc(t)}</button>`).join("")}</div>
    <div class="section">${state.adminTab !== 5 ? renderPushBanner("admin") : ""}${body}</div>`;
}

function renderBottomNav() {
  const counts = pendingCounts();
  const unread = unreadNotificationCount();
  const items = [
    ["feed", "Explore", "🧭", 0],
    ["chats", "Chats", "💬", 0],
    ["alerts", "Alerts", "🔔", unread],
    ["profile", "Profile", "👤", 0]
  ];
  if (isAdminUser()) {
    items.push(["admin", "Admin", "🛡️", counts.total]);
  }
  return `
    <nav class="bottom-nav">
      ${items.map(([id, label, icon, badge]) => `
        <button class="nav-item ${state.activeTab === id ? "active" : ""}" data-tab="${id}" type="button">
          <span class="nav-icon">${icon}</span>
          <span>${label}</span>
          ${badge > 0 ? `<span class="nav-badge">${badge > 9 ? "9+" : badge}</span>` : ""}
        </button>`).join("")}
    </nav>`;
}

/* --- RENDER ENGINE (with try/catch so screen is never blank) --- */

function render() {
  const appEl = document.getElementById("app");
  if (!appEl) return;

  try {
    if (state.fatalError) {
      appEl.innerHTML = renderErrorScreen();
      document.getElementById("retry-boot-btn")?.addEventListener("click", () => {
        initFirebase();
      });
      window.__ccAppMounted = true;
      return;
    }

    if (state.authChecking || state.signingInUser) {
      appEl.innerHTML = renderLoadingScreen(state.signingInUser ? "Signing you in…" : "Verifying your live session…");
      window.__ccAppMounted = true;
      return;
    }

    if (!state.authUser) {
      appEl.innerHTML = renderLoginScreen();
      bindLogin();
      window.__ccAppMounted = true;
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
    window.__ccAppMounted = true;
  } catch (err) {
    console.error("[CityCollab] Render crash prevented:", err);
    appEl.innerHTML = `
      <div class="state-screen">
        <div class="error-card">
          <div class="error-icon">!</div>
          <h2 class="state-title">Display Error</h2>
          <p class="state-sub">${esc(err?.message || "An unexpected UI error occurred.")}</p>
          <button class="btn btn-primary btn-block" type="button" onclick="window.location.reload()">Retry</button>
        </div>
      </div>`;
    window.__ccAppMounted = true;
  }
}

/* --- EVENT BINDINGS --- */

function bindLogin() {
  document.getElementById("login-creator-btn")?.addEventListener("click", () => handleDualGoogleSignIn("creator"));
  document.getElementById("login-shop-btn")?.addEventListener("click", () => handleDualGoogleSignIn("shop"));
  document.getElementById("install-app-btn")?.addEventListener("click", triggerInstallPrompt);
}

function bindMain() {
  document.getElementById("install-app-btn")?.addEventListener("click", triggerInstallPrompt);

  document.getElementById("open-alerts-btn")?.addEventListener("click", () => {
    state.activeTab = "alerts";
    state.openChatId = null;
    markNotificationsSeen();
    render();
  });

  document.getElementById("complete-profile-cta")?.addEventListener("click", () => {
    state.showOnboardingPrompt = false;
    state.activeTab = "profile";
    state.openChatId = null;
    render();
  });

  document.querySelectorAll("[data-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      const tab = b.getAttribute("data-tab");
      if (tab === "admin" && !isAdminUser()) return;
      state.activeTab = tab;
      state.openChatId = null;
      if (tab === "alerts") markNotificationsSeen();
      render();
    });
  });

  document.querySelectorAll("[data-notif-tab]").forEach((el) => {
    el.addEventListener("click", () => {
      const t = el.getAttribute("data-notif-tab");
      if (t === "admin" && isAdminUser()) {
        state.activeTab = "admin";
        state.adminTab = Number(el.getAttribute("data-notif-adm") || 0);
        render();
      }
    });
  });

  document.getElementById("header-city-select")?.addEventListener("change", async (e) => {
    const city = e.target.value || ALL_CITIES;
    state.selectedCity = city;
    render();
    if (fb && state.authUser && state.account && !isAdminUser()) {
      try {
        await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "users", state.authUser.uid), {
          selectedCity: city,
          updatedAt: fb.fsMod.serverTimestamp()
        });
      } catch (err) {
        console.warn("City update skipped:", err?.message || err);
      }
    }
    showToast(`Filtered to ${city}`);
  });

  document.getElementById("feed-cat-select")?.addEventListener("change", (e) => {
    state.selectedCategory = e.target.value || ALL_CATEGORIES;
    render();
  });

  document.getElementById("toggle-saved-filter")?.addEventListener("click", () => {
    state.showSavedOnly = !state.showSavedOnly;
    render();
  });

  document.querySelectorAll("[data-save-kind]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kind = btn.getAttribute("data-save-kind");
      const id = btn.getAttribute("data-save-id");
      if (kind && id) toggleSavedItem(kind, id);
    });
  });

  document.getElementById("feed-search")?.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    render();
    const el = document.getElementById("feed-search");
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  });

  document.querySelectorAll("[data-cat]").forEach((b) => {
    b.addEventListener("click", () => {
      state.selectedCategory = b.getAttribute("data-cat") || ALL_CATEGORIES;
      render();
    });
  });

  document.querySelectorAll("[data-hire]").forEach((b) => {
    b.addEventListener("click", async () => {
      try {
        const creator = state.creators.find((c) => c.id === b.getAttribute("data-hire"));
        if (!creator || !fb || !state.authUser) return;
        const chatId = slugId(`deal_${state.authUser.uid.slice(0, 18)}_${creator.userId.slice(0, 18)}`);
        const { doc, getDoc, setDoc, serverTimestamp } = fb.fsMod;
        const ref = doc(fb.db, "chats", chatId);
        if (!(await getDoc(ref)).exists()) {
          await setDoc(ref, {
            creatorUserId: creator.userId,
            shopUserId: state.authUser.uid,
            creatorName: String(creator.displayName || "Creator").slice(0, 80),
            shopName: String(state.myShopProfile?.shopName || state.account?.displayName || state.authUser.displayName || "Shop").slice(0, 80),
            creatorProfileId: creator.id,
            initiatorUserId: state.authUser.uid,
            initiatorRole: "shop",
            city: creator.city || "Bettiah",
            dealTitle: `Hire ${creator.displayName} · ${creator.category}`.slice(0, 140),
            participantUids: [state.authUser.uid, creator.userId],
            unlocked: false,
            unlockStatus: "locked",
            unlockFee: Number(state.settings?.unlockFee || DEFAULT_SETTINGS.unlockFee),
            lastMessage: "Deal chat started with CityCollab Admin.",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
        }
        openChatThread(chatId);
      } catch (err) {
        showToast(err?.message || "Could not open deal chat.");
      }
    });
  });

  document.querySelectorAll("[data-pitch]").forEach((b) => {
    b.addEventListener("click", () => {
      const shop = state.shops.find((s) => s.id === b.getAttribute("data-pitch"));
      if (shop) openCreatorPitchModal(shop);
    });
  });

  document.getElementById("open-support-chat-btn")?.addEventListener("click", () => {
    openFreeAdminSupportChat();
  });

  document.querySelectorAll("[data-open-chat]").forEach((el) => {
    el.addEventListener("click", () => openChatThread(el.getAttribute("data-open-chat")));
  });

  document.getElementById("chat-back")?.addEventListener("click", () => {
    state.openChatId = null;
    if (msgUnsub) { try { msgUnsub(); } catch (_) {} msgUnsub = null; }
    render();
  });

  document.getElementById("open-upi-btn")?.addEventListener("click", () => {
    const chat = state.chats.find((c) => c.id === state.openChatId);
    if (chat) openPaymentModal(chat);
  });

  document.getElementById("mark-complete-btn")?.addEventListener("click", async () => {
    const chat = state.chats.find((c) => c.id === state.openChatId);
    if (!chat || !fb) return;
    try {
      await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "chats", chat.id), {
        dealStatus: "completed",
        lastMessage: "Deal marked completed!",
        updatedAt: fb.fsMod.serverTimestamp()
      });
      showToast("Deal marked Completed!");
    } catch (err) {
      showToast(err?.message || "Could not mark deal completed.");
    }
  });

  document.getElementById("open-rate-btn")?.addEventListener("click", () => {
    const chat = state.chats.find((c) => c.id === state.openChatId);
    if (chat) openRatingModal(chat);
  });

  document.getElementById("open-refund-btn")?.addEventListener("click", () => {
    const chat = state.chats.find((c) => c.id === state.openChatId);
    if (chat) openRefundModal(chat);
  });

  document.getElementById("dismiss-warn")?.addEventListener("click", () => {
    state.contactWarning = "";
    render();
  });

  const sendMessage = async () => {
    try {
      const input = document.getElementById("chat-draft");
      const text = String(input?.value || "").trim();
      const chat = state.chats.find((c) => c.id === state.openChatId);
      if (!text || !chat || !fb || !state.authUser) return;
      if (!chat.unlocked && chat.chatType !== "support" && !isAdminUser()) {
        const warn = inspectContactLeak(text);
        if (warn) {
          state.contactWarning = warn;
          return render();
        }
      }
      const { addDoc, collection, updateDoc, doc, serverTimestamp } = fb.fsMod;
      await addDoc(collection(fb.db, "chats", chat.id, "messages"), {
        senderId: state.authUser.uid,
        senderName: isAdminUser() ? "CityCollab Admin" : String(state.account?.displayName || "User").slice(0, 80),
        senderRole: isAdminUser() ? "admin" : state.activeRole,
        text: text.slice(0, 1000),
        participantUids: chat.participantUids,
        audience: chat.unlocked ? "direct" : "admin_only",
        warningFlag: false,
        createdAt: serverTimestamp()
      });
      await updateDoc(doc(fb.db, "chats", chat.id), {
        lastMessage: text.slice(0, 180),
        updatedAt: serverTimestamp()
      });
      if (chat.unlocked && Array.isArray(chat.participantUids)) {
        const otherUid = chat.participantUids.find((pUid) => pUid && pUid !== state.authUser.uid);
        if (otherUid) {
          const senderLabel = isAdminUser() ? "CityCollab Admin" : String(state.account?.displayName || "User").slice(0, 50);
          await addDoc(collection(fb.db, "notifications"), {
            title: `New Message · ${senderLabel}`,
            body: text.slice(0, 160),
            targetCity: chat.city || ALL_CITIES,
            targetRole: otherUid === chat.creatorUserId ? "creator" : "shop",
            fcmTopic: "chat_messages",
            recipientUid: otherUid,
            chatId: chat.id,
            eventType: "chat_message",
            createdBy: state.authUser.uid,
            createdAt: serverTimestamp()
          }).catch(() => {});
        }
      }
      state.contactWarning = "";
      render();
    } catch (err) {
      showToast(err?.message || "Failed to send message.");
    }
  };

  document.getElementById("chat-send")?.addEventListener("click", sendMessage);
  document.getElementById("chat-draft")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  document.getElementById("prof-avatar")?.addEventListener("change", async (e) => {
    const f = e.target?.files?.[0];
    if (!f) return;
    try {
      const { dataUrl, kb } = await compressImageFile(f);
      pendingAvatarData = dataUrl;
      showToast(`Photo compressed to ${kb} KB`);
      render();
    } catch (err) {
      showToast(err?.message || "Could not compress image.");
    }
  });

  document.getElementById("save-profile-btn")?.addEventListener("click", async () => {
    if (!fb || !state.authUser) return;
    try {
      const { doc, setDoc, getDoc, updateDoc, serverTimestamp } = fb.fsMod;
      const uid = state.authUser.uid;
      const isCr = state.activeRole === "creator";
      const name = String(document.getElementById("prof-name")?.value || "").trim();
      const city = String(document.getElementById("prof-city")?.value || "Bettiah").trim();
      const cat = String(document.getElementById("prof-cat")?.value || "Clothing & Fashion").trim();
      const title = String(document.getElementById("prof-title")?.value || "").trim();
      const price = Math.max(0, Math.round(Number(document.getElementById("prof-price")?.value) || 0));
      const barter = Boolean(document.getElementById("prof-barter")?.checked);
      const phone = String(document.getElementById("prof-phone")?.value || "").trim();
      const url = String(document.getElementById("prof-url")?.value || "").trim();
      const address = String(document.getElementById("prof-address")?.value || "").trim();
      const offer = String(document.getElementById("prof-offer")?.value || "").trim();

      if (name.length < 2) return showToast("Enter a valid name (at least 2 characters).");
      if (phone.length < 6) return showToast("Enter a valid private phone/WhatsApp number.");
      if (!isCr && title.length < 2) return showToast("Enter a campaign title for your shop.");
      if (!isCr && offer.length < 2) return showToast("Enter your deliverables / offer.");

      const col = isCr ? "creator_profiles" : "shop_profiles";
      const docId = slugId((isCr ? "cr_" : "sh_") + uid);
      const ref = doc(fb.db, col, docId);
      const existingSnap = await getDoc(ref);
      const exists = existingSnap.exists();
      const existingData = exists ? existingSnap.data() : null;
      const isNewProfile = !exists;
      const brandedHandle = existingData?.handleMasked || generateBrandedHandle(name, city, uid);
      const parsedFollowers = isCr ? parseFollowerInput(document.getElementById("prof-followers")?.value) : null;
      const pendingFields = isNewProfile
        ? {
            approved: false,
            isVerified: false,
            status: "pending",
            approvalStatus: "pending",
            verificationStatus: "pending"
          }
        : {};

      const payload = isCr
        ? {
            displayName: name.slice(0, 80),
            handleMasked: brandedHandle,
            city: city.slice(0, 60),
            category: cat.slice(0, 60),
            bio: title.slice(0, 300),
            followersCount: parsedFollowers.count,
            followersLabel: parsedFollowers.label,
            avgViewsCount: Math.max(0, Math.round(Number(document.getElementById("prof-views")?.value) || 0)),
            avgViewsLabel: compactNum(document.getElementById("prof-views")?.value),
            startingPrice: price,
            barterAccepted: barter,
            rateRange: String(document.getElementById("prof-rate-range")?.value || RATE_RANGES[1]).slice(0, 40),
            followerRange: parsedFollowers.label,
            contentLanguage: String(document.getElementById("prof-language")?.value || CONTENT_LANGUAGES[0]).slice(0, 30),
            ...pendingFields,
            updatedAt: serverTimestamp()
          }
        : {
            shopName: name.slice(0, 80),
            handleMasked: brandedHandle,
            city: city.slice(0, 60),
            category: cat.slice(0, 60),
            address: address.slice(0, 200),
            campaignTitle: title.slice(0, 120),
            campaignOffer: offer.slice(0, 200),
            budgetLabel: barter && price === 0 ? "Free Product Barter" : barter ? `₹${price} + Barter` : `₹${price} Paid`,
            budgetAmount: price,
            barterOffer: barter,
            ...pendingFields,
            ...(pendingAvatarData ? { avatarBase64: pendingAvatarData } : {}),
            updatedAt: serverTimestamp()
          };

      if (exists) await updateDoc(ref, payload);
      else await setDoc(ref, { userId: uid, ...payload, createdAt: serverTimestamp() });

      const cRef = doc(fb.db, "private_contacts", uid);
      if ((await getDoc(cRef)).exists()) {
        await updateDoc(cRef, { phone: phone.slice(0, 24), socialUrl: url.slice(0, 250), updatedAt: serverTimestamp() });
      } else {
        await setDoc(cRef, {
          userId: uid,
          phone: phone.slice(0, 24),
          socialUrl: url.slice(0, 250),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }

      if (!isAdminUser()) {
        await updateDoc(doc(fb.db, "users", uid), {
          displayName: name.slice(0, 80),
          selectedCity: city.slice(0, 60),
          updatedAt: serverTimestamp()
        });
      }

      // First-time profile submission ONLY — quiet edits NEVER create duplicate Admin alerts
      if (isNewProfile && !isAdminUser()) {
        await fb.fsMod.addDoc(fb.fsMod.collection(fb.db, "notifications"), {
          title: isCr ? "New Creator Signup Pending" : "New Shop Signup Pending",
          body: `${name.slice(0, 60)} (${city} · ${cat}) submitted a new profile for Admin approval.`,
          targetCity: city.slice(0, 60),
          targetRole: "admin",
          fcmTopic: "admin_alerts",
          eventType: "profile_submitted",
          createdBy: uid,
          createdAt: serverTimestamp()
        }).catch(() => {});
      }

      pendingAvatarData = "";
      state.showOnboardingPrompt = false;
      state.editingProfile = false;
      render();
      showSubmissionSuccessModal(isCr ? "Creator" : "Shop", !isNewProfile);
    } catch (err) {
      showToast(err?.message || "Could not save profile.");
    }
  });

  document.getElementById("edit-profile-btn")?.addEventListener("click", () => {
    state.editingProfile = true;
    render();
  });

  const cancelEditProfile = () => {
    pendingAvatarData = "";
    state.editingProfile = false;
    render();
  };
  document.getElementById("cancel-edit-profile-btn")?.addEventListener("click", cancelEditProfile);
  document.getElementById("cancel-edit-profile-bottom-btn")?.addEventListener("click", cancelEditProfile);

  document.querySelectorAll("[data-enable-push]").forEach((btn) => {
    btn.addEventListener("click", () => {
      enablePushNotifications({ silent: false });
    });
  });

  document.querySelectorAll("[data-dismiss-push]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pushBannerDismissed = true;
      render();
    });
  });

  document.getElementById("signout-btn")?.addEventListener("click", async () => {
    try {
      clearAllListeners();
      if (fb) await fb.authMod.signOut(fb.auth);
    } catch (err) {
      showToast(err?.message || "Sign out failed.");
    }
  });

  // --- STRICT ADMIN-ONLY LISTENERS ---
  if (!isAdminUser()) return;

  document.querySelectorAll("[data-adm-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      state.adminTab = Number(b.getAttribute("data-adm-tab") || 0);
      render();
    });
  });

  document.querySelectorAll("[data-adm-cr]").forEach((b) => {
    b.addEventListener("click", async () => {
      try {
        const ok = b.getAttribute("data-ok") === "1";
        const uid = b.getAttribute("data-uid");
        const city = b.getAttribute("data-city") || ALL_CITIES;
        const profId = b.getAttribute("data-adm-cr");
        const existing = state.creators.find((x) => x.id === profId);
        const wasVerified = isProfileVerified(existing);
        await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "creator_profiles", profId), ok ? {
          approved: true,
          isVerified: true,
          status: "approved",
          approvalStatus: "approved",
          verificationStatus: "verified",
          updatedAt: fb.fsMod.serverTimestamp()
        } : {
          approved: wasVerified ? Boolean(existing?.approved) : false,
          isVerified: false,
          status: "pending",
          approvalStatus: wasVerified ? "pending" : "rejected",
          verificationStatus: "unverified",
          updatedAt: fb.fsMod.serverTimestamp()
        });
        if (uid) {
          await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "users", uid), {
            approved: ok,
            updatedAt: fb.fsMod.serverTimestamp()
          }).catch(() => {});
          if (ok) {
            await fb.fsMod.addDoc(fb.fsMod.collection(fb.db, "notifications"), {
              title: "Blue Tick Verified ✓",
              body: "Your Creator profile is now verified with the Blue Tick badge!",
              targetCity: city,
              targetRole: "creator",
              recipientUid: uid,
              eventType: "profile_approved",
              fcmTopic: cityTopic(city),
              createdBy: state.authUser.uid,
              createdAt: fb.fsMod.serverTimestamp()
            });
          }
        }
        showToast(ok ? "Creator verified with Blue Tick!" : wasVerified ? "Blue Tick removed (set to pending)." : "Rejected.");
      } catch (err) {
        showToast(err?.message || "Action failed.");
      }
    });
  });

  document.querySelectorAll("[data-adm-sh]").forEach((b) => {
    b.addEventListener("click", async () => {
      try {
        const ok = b.getAttribute("data-ok") === "1";
        const uid = b.getAttribute("data-uid");
        const city = b.getAttribute("data-city") || ALL_CITIES;
        const profId = b.getAttribute("data-adm-sh");
        const existing = state.shops.find((x) => x.id === profId);
        const wasVerified = isProfileVerified(existing);
        await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "shop_profiles", profId), ok ? {
          approved: true,
          isVerified: true,
          status: "approved",
          approvalStatus: "approved",
          verificationStatus: "verified",
          updatedAt: fb.fsMod.serverTimestamp()
        } : {
          approved: wasVerified ? Boolean(existing?.approved) : false,
          isVerified: false,
          status: "pending",
          approvalStatus: wasVerified ? "pending" : "rejected",
          verificationStatus: "unverified",
          updatedAt: fb.fsMod.serverTimestamp()
        });
        if (uid) {
          await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "users", uid), {
            approved: ok,
            updatedAt: fb.fsMod.serverTimestamp()
          }).catch(() => {});
          if (ok) {
            await fb.fsMod.addDoc(fb.fsMod.collection(fb.db, "notifications"), {
              title: "Blue Tick Verified ✓",
              body: "Your Shop profile is now verified with the Blue Tick badge!",
              targetCity: city,
              targetRole: "shop",
              recipientUid: uid,
              eventType: "profile_approved",
              fcmTopic: cityTopic(city),
              createdBy: state.authUser.uid,
              createdAt: fb.fsMod.serverTimestamp()
            });
          }
        }
        showToast(ok ? "Shop verified with Blue Tick!" : wasVerified ? "Blue Tick removed (set to pending)." : "Rejected.");
      } catch (err) {
        showToast(err?.message || "Action failed.");
      }
    });
  });

  document.querySelectorAll("[data-adm-ref]").forEach((b) => {
    b.addEventListener("click", async () => {
      try {
        const status = b.getAttribute("data-status");
        const refId = b.getAttribute("data-adm-ref");
        const chatId = b.getAttribute("data-chat");
        await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "refundRequests", refId), {
          status,
          updatedAt: fb.fsMod.serverTimestamp()
        });
        if (chatId) {
          await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "chats", chatId), {
            dealStatus: status === "refunded" ? "refunded" : "unlocked",
            refundRequested: false,
            lastMessage: status === "refunded" ? "Refund marked completed by Admin." : "Refund request closed by Admin.",
            updatedAt: fb.fsMod.serverTimestamp()
          });
        }
        showToast(status === "refunded" ? "Marked as refunded!" : "Refund alert dismissed.");
      } catch (err) {
        showToast(err?.message || "Could not update refund request.");
      }
    });
  });

  const addCityAction = async () => {
    try {
      const input = document.getElementById("new-city-input");
      const name = String(input?.value || "").trim();
      if (!name) return showToast("Enter a city name first.");
      await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, "cities", slugId(name)), {
        name: name.slice(0, 60),
        active: true,
        order: state.cities.length + 1,
        createdAt: fb.fsMod.serverTimestamp(),
        updatedAt: fb.fsMod.serverTimestamp()
      });
      if (input) {
        input.value = "";
        input.focus();
      }
      showToast(`Added city: ${name}`);
    } catch (err) {
      showToast(err?.message || "Could not add city.");
    }
  };
  document.getElementById("add-city-btn")?.addEventListener("click", addCityAction);
  document.getElementById("new-city-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addCityAction();
    }
  });

  document.querySelectorAll("[data-toggle-city]").forEach((b) => {
    b.addEventListener("click", async () => {
      try {
        const ci = state.cities.find((x) => x.id === b.getAttribute("data-toggle-city"));
        if (!ci) return;
        await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "cities", ci.id), {
          active: !ci.active,
          updatedAt: fb.fsMod.serverTimestamp()
        });
      } catch (err) {
        showToast(err?.message || "Could not update city.");
      }
    });
  });

  document.querySelectorAll("[data-del-city]").forEach((b) => {
    b.addEventListener("click", async () => {
      try {
        const name = b.getAttribute("data-name") || "";
        await fb.fsMod.deleteDoc(fb.fsMod.doc(fb.db, "cities", b.getAttribute("data-del-city")));
        if (name && state.selectedCity === name) state.selectedCity = ALL_CITIES;
        showToast(name ? `Deleted city: ${name}` : "City deleted.");
      } catch (err) {
        showToast(err?.message || "Could not delete city.");
      }
    });
  });

  const addCatAction = async () => {
    try {
      const input = document.getElementById("new-cat-input");
      const name = String(input?.value || "").trim();
      if (!name) return showToast("Enter a category name first.");
      await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, "categories", slugId(name)), {
        name: name.slice(0, 60),
        active: true,
        order: state.categories.length + 1,
        createdAt: fb.fsMod.serverTimestamp(),
        updatedAt: fb.fsMod.serverTimestamp()
      });
      if (input) {
        input.value = "";
        input.focus();
      }
      showToast(`Added category: ${name}`);
    } catch (err) {
      showToast(err?.message || "Could not add category.");
    }
  };
  document.getElementById("add-cat-btn")?.addEventListener("click", addCatAction);
  document.getElementById("new-cat-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addCatAction();
    }
  });

  document.querySelectorAll("[data-del-cat]").forEach((b) => {
    b.addEventListener("click", async () => {
      try {
        const name = b.getAttribute("data-name") || "";
        await fb.fsMod.deleteDoc(fb.fsMod.doc(fb.db, "categories", b.getAttribute("data-del-cat")));
        if (name && state.selectedCategory === name) state.selectedCategory = ALL_CATEGORIES;
        showToast(name ? `Deleted category: ${name}` : "Category deleted.");
      } catch (err) {
        showToast(err?.message || "Could not delete category.");
      }
    });
  });

  document.querySelectorAll("[data-adm-unlock]").forEach((b) => {
    b.addEventListener("click", async () => {
      try {
        const unlock = b.getAttribute("data-val") === "1";
        const chatId = b.getAttribute("data-adm-unlock");
        const reqId = b.getAttribute("data-req");
        const reqUid = b.getAttribute("data-requid");
        const city = b.getAttribute("data-city") || ALL_CITIES;
        const chat = state.chats.find((c) => c.id === chatId);
        const crP = chat ? state.adminPrivateContacts[chat.creatorUserId] : null;
        const shP = chat ? state.adminPrivateContacts[chat.shopUserId] : null;

        await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "chats", chatId), {
          unlocked: unlock,
          unlockStatus: unlock ? "unlocked" : "locked",
          dealStatus: unlock ? "unlocked" : "pending_review",
          unlockedCreatorContact: unlock && crP ? `${chat.creatorName} · ${crP.phone} · ${crP.socialUrl}` : "",
          unlockedShopContact: unlock && shP ? `${chat.shopName} · ${shP.phone} · ${shP.socialUrl}` : "",
          lastMessage: unlock ? "Direct chat unlocked by Admin!" : "Direct chat kept locked by Admin.",
          updatedAt: fb.fsMod.serverTimestamp()
        });
        await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "unlockRequests", reqId), {
          status: unlock ? "approved" : "rejected",
          updatedAt: fb.fsMod.serverTimestamp()
        });
        if (unlock && reqUid) {
          await fb.fsMod.addDoc(fb.fsMod.collection(fb.db, "notifications"), {
            title: "Direct Chat Unlocked 🔓",
            body: `Your payment was verified! Direct contact is now unlocked for ${chat?.dealTitle || "your deal"}.`,
            targetCity: city,
            targetRole: "all",
            recipientUid: reqUid,
            chatId,
            eventType: "unlock_approved",
            fcmTopic: cityTopic(city),
            createdBy: state.authUser.uid,
            createdAt: fb.fsMod.serverTimestamp()
          });
        }
        showToast(unlock ? "Approved & unlocked direct chat!" : "Kept locked.");
      } catch (err) {
        showToast(err?.message || "Could not update unlock request.");
      }
    });
  });

  document.querySelectorAll("[data-adm-pitch]").forEach((b) => {
    b.addEventListener("click", async () => {
      try {
        const pitchId = b.getAttribute("data-adm-pitch");
        const status = b.getAttribute("data-status");
        if (!pitchId || !status) return;
        await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, "creatorPitches", pitchId), {
          status,
          updatedAt: fb.fsMod.serverTimestamp()
        });
        showToast(`Pitch marked as ${status.replace("_", " ")}!`);
      } catch (err) {
        showToast(err?.message || "Could not update pitch status.");
      }
    });
  });

  document.getElementById("bc-send-btn")?.addEventListener("click", async () => {
    try {
      const title = String(document.getElementById("bc-title")?.value || "").trim();
      const body = String(document.getElementById("bc-body")?.value || "").trim();
      const targetCity = String(document.getElementById("bc-city")?.value || ALL_CITIES);
      if (!title || !body) return showToast("Enter a title and message.");
      await fb.fsMod.addDoc(fb.fsMod.collection(fb.db, "notifications"), {
        title: title.slice(0, 100),
        body: body.slice(0, 400),
        targetCity,
        targetRole: "all",
        eventType: "broadcast",
        fcmTopic: cityTopic(targetCity),
        createdBy: state.authUser.uid,
        createdAt: fb.fsMod.serverTimestamp()
      });
      showToast("Broadcast sent live!");
    } catch (err) {
      showToast(err?.message || "Could not send broadcast.");
    }
  });

  document.getElementById("set-qr-file")?.addEventListener("change", async (e) => {
    const f = e.target?.files?.[0];
    if (!f) return;
    try {
      const { dataUrl, kb } = await compressImageFile(f);
      pendingQrData = dataUrl;
      const preview = document.getElementById("admin-qr-preview");
      if (preview) preview.setAttribute("src", dataUrl);
      showToast(`QR compressed to ${kb} KB`);
    } catch (err) {
      showToast(err?.message || "Could not compress QR image.");
    }
  });

  document.getElementById("clear-qr-btn")?.addEventListener("click", () => {
    pendingQrData = "";
    const preview = document.getElementById("admin-qr-preview");
    const urlVal = String(document.getElementById("set-qr-url")?.value || "").trim() || DEFAULT_QR_PATH;
    if (preview) preview.setAttribute("src", urlVal);
    showToast("Uploaded QR cleared — click Save All Settings to apply.");
  });

  document.getElementById("save-settings-btn")?.addEventListener("click", async () => {
    try {
      const feeRaw = Number(document.getElementById("set-fee")?.value);
      const feeVal = Number.isFinite(feeRaw) && feeRaw >= 0 ? Math.round(feeRaw) : DEFAULT_SETTINGS.unlockFee;
      const payload = {
        unlockFee: feeVal,
        upiId: String(document.getElementById("set-upi")?.value || "").trim() || DEFAULT_SETTINGS.upiId,
        adminDisplayName: String(document.getElementById("set-name")?.value || "").trim() || DEFAULT_SETTINGS.adminDisplayName,
        refundPolicyText: String(document.getElementById("set-policy")?.value || "").trim() || DEFAULT_SETTINGS.refundPolicyText,
        supportWhatsapp: String(document.getElementById("set-whatsapp")?.value || "").trim().slice(0, 30),
        announcementBanner: String(document.getElementById("set-banner")?.value || "").trim().slice(0, 260),
        qrImageUrl: String(document.getElementById("set-qr-url")?.value || "").trim() || DEFAULT_QR_PATH,
        qrCodeBase64: pendingQrData !== null ? pendingQrData : (state.settings?.qrCodeBase64 || ""),
        fcmEnabled: true,
        updatedAt: fb.fsMod.serverTimestamp()
      };
      await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, "settings", "appConfig"), payload);
      // Mirror to legacy settings/app so older clients stay synced
      await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, "settings", "app"), payload).catch(() => {});
      state.settings = { ...DEFAULT_SETTINGS, ...payload };
      pendingQrData = null;
      showToast("All settings saved live to settings/appConfig!");
      render();
    } catch (err) {
      showToast(err?.message || "Could not save settings.");
    }
  });
}

// Safe startup
try {
  render();
  initFirebase();
} catch (err) {
  console.error("[CityCollab] Fatal boot error:", err);
  state.authChecking = false;
  state.fatalError = err?.message || "Startup error.";
  render();
}
