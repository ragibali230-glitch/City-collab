const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const CREATOR_UID = "creator_101";
const SHOP_UID = "shop_202";
const OTHER_UID = "other_303";
const ADMIN_UID = "admin_role_uid";
const ADMIN_EMAIL = "ragibali230@gmail.com";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) await testEnv.cleanup();
});

beforeEach(async () => {
  if (testEnv) await testEnv.clearFirestore();
});

function pastDate(ms = 2000) {
  return new Date(Date.now() - ms);
}

async function seedAdminUserDoc() {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await db.collection("users").doc(ADMIN_UID).set({
      userId: ADMIN_UID,
      displayName: "CityCollab Admin",
      role: "admin",
      selectedCity: "Bettiah",
      fcmTokenReady: true,
      createdAt: pastDate(),
      updatedAt: pastDate(),
    });
  });
}

test("Unauthenticated users are denied everywhere", async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  await assertFails(db.collection("cities").get());
  await assertFails(db.collection("creator_profiles").where("approved", "==", true).get());
  await assertFails(db.collection("shop_profiles").where("approved", "==", true).get());
  await assertFails(db.collection("users").doc(CREATOR_UID).get());
  await assertFails(db.collection("settings").doc("app").get());
  await assertFails(db.collection("private_contacts").doc(CREATOR_UID).get());
});

test("User accounts: owner can create creator/shop role; cannot spoof admin or overwrite admin role", async () => {
  await seedAdminUserDoc();
  const creatorDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID).firestore();
  const now = pastDate();

  await assertSucceeds(
    creatorDb.collection("users").doc(CREATOR_UID).set({
      userId: CREATOR_UID,
      displayName: "Riya Sharma",
      role: "creator",
      selectedCity: "Bettiah",
      fcmTokenReady: true,
      createdAt: now,
      updatedAt: now,
    })
  );

  // Cannot self-assign admin role on create
  await assertFails(
    shopDb.collection("users").doc(SHOP_UID).set({
      userId: SHOP_UID,
      displayName: "Evil User",
      role: "admin",
      selectedCity: "Patna",
      fcmTokenReady: false,
      createdAt: now,
      updatedAt: now,
    })
  );

  // Cannot self-promote to admin on update
  await assertFails(
    creatorDb.collection("users").doc(CREATOR_UID).update({
      role: "admin",
      updatedAt: pastDate(500),
    })
  );

  // Admin role user can read other users list
  await assertSucceeds(adminDb.collection("users").get());
  // Non-admin cannot read another user's account
  await assertFails(shopDb.collection("users").doc(CREATOR_UID).get());
});

test("Creator & Shop profiles: owner submits pending; cannot self-approve; only admin approves", async () => {
  await seedAdminUserDoc();
  const creatorDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID).firestore();
  const unverifiedAdminDb = testEnv
    .authenticatedContext("spoof_uid", { email: ADMIN_EMAIL, email_verified: false })
    .firestore();
  const now = pastDate();

  const validCreator = {
    userId: CREATOR_UID,
    displayName: "Aarav Vlogs",
    handleMasked: "@aa***_vlog",
    city: "Bettiah",
    category: "Vlog & Lifestyle",
    bio: "Local reels creator in Bettiah",
    followersCount: 12500,
    followersLabel: "12.5K",
    avgViewsCount: 4800,
    avgViewsLabel: "4.8K",
    startingPrice: 500,
    barterAccepted: true,
    approved: false,
    approvalStatus: "pending",
    createdAt: now,
    updatedAt: now,
  };

  await assertFails(
    creatorDb.collection("creator_profiles").doc("cp_evil").set({
      ...validCreator,
      approved: true,
      approvalStatus: "approved",
    })
  );

  await assertSucceeds(
    creatorDb.collection("creator_profiles").doc("cp_1").set(validCreator)
  );

  await assertFails(shopDb.collection("creator_profiles").doc("cp_1").get());
  await assertFails(
    creatorDb.collection("creator_profiles").doc("cp_1").update({
      approved: true,
      approvalStatus: "approved",
      updatedAt: pastDate(500),
    })
  );
  await assertFails(
    unverifiedAdminDb.collection("creator_profiles").doc("cp_1").update({
      approved: true,
      approvalStatus: "approved",
      updatedAt: pastDate(500),
    })
  );

  // Admin with users/{uid}.role == 'admin' approves (gives Green Tick!)
  await assertSucceeds(
    adminDb.collection("creator_profiles").doc("cp_1").update({
      approved: true,
      approvalStatus: "approved",
      updatedAt: pastDate(500),
    })
  );

  await assertSucceeds(
    shopDb.collection("creator_profiles").where("approved", "==", true).get()
  );

  // Approved creator CAN edit bio and typed follower count quietly while keeping approval intact
  await assertSucceeds(
    creatorDb.collection("creator_profiles").doc("cp_1").update({
      bio: "Updated bio in Bettiah",
      followersCount: 1500,
      followersLabel: "1.5K",
      followerRange: "1.5K",
      updatedAt: pastDate(250),
    })
  );

  // Approved creator CANNOT modify approval fields directly
  await assertFails(
    creatorDb.collection("creator_profiles").doc("cp_1").update({
      approved: false,
      approvalStatus: "pending",
      updatedAt: pastDate(100),
    })
  );
});

test("Private contacts PII vault: strictly owner and admin only", async () => {
  await seedAdminUserDoc();
  const creatorDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID).firestore();
  const now = pastDate();

  await assertSucceeds(
    creatorDb.collection("private_contacts").doc(CREATOR_UID).set({
      userId: CREATOR_UID,
      phone: "+919876543210",
      socialUrl: "https://instagram.com/aarav_real",
      createdAt: now,
      updatedAt: now,
    })
  );

  await assertFails(shopDb.collection("private_contacts").doc(CREATOR_UID).get());
  await assertFails(shopDb.collection("private_contacts").get());
  await assertSucceeds(adminDb.collection("private_contacts").doc(CREATOR_UID).get());
});

test("Admin-first deal chat & unlockRequests enforce UTR or screenshot proof and strict lock until admin verifies", async () => {
  await seedAdminUserDoc();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const otherDb = testEnv.authenticatedContext(OTHER_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID).firestore();
  const now = pastDate();

  await assertSucceeds(
    shopDb.collection("chats").doc("chat_1").set({
      creatorUserId: CREATOR_UID,
      shopUserId: SHOP_UID,
      creatorName: "Aarav Vlogs",
      shopName: "Royal Couture",
      initiatorUserId: SHOP_UID,
      initiatorRole: "shop",
      city: "Bettiah",
      dealTitle: "Grand Opening Reel",
      participantUids: [SHOP_UID, CREATOR_UID],
      unlocked: false,
      unlockStatus: "locked",
      unlockFee: 49,
      createdAt: now,
      updatedAt: now,
    })
  );

  await assertFails(otherDb.collection("chats").doc("chat_1").get());
  await assertFails(
    shopDb.collection("chats").doc("chat_1").update({
      unlocked: true,
      unlockStatus: "unlocked",
      updatedAt: pastDate(500),
    })
  );

  // Empty UTR and no screenshot MUST FAIL
  await assertFails(
    shopDb.collection("unlockRequests").doc("req_empty").set({
      chatId: "chat_1",
      requesterId: SHOP_UID,
      requesterName: "Royal Couture",
      requesterRole: "shop",
      targetName: "Aarav Vlogs",
      city: "Bettiah",
      amount: 49,
      utrNumber: "",
      proofType: "utr",
      status: "pending",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Short invalid UTR without screenshot MUST FAIL
  await assertFails(
    shopDb.collection("unlockRequests").doc("req_short").set({
      chatId: "chat_1",
      requesterId: SHOP_UID,
      requesterName: "Royal Couture",
      requesterRole: "shop",
      targetName: "Aarav Vlogs",
      city: "Bettiah",
      amount: 49,
      utrNumber: "12345",
      proofType: "utr",
      status: "pending",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Valid 12-digit UTR succeeds
  await assertSucceeds(
    shopDb.collection("unlockRequests").doc("req_utr").set({
      chatId: "chat_1",
      requesterId: SHOP_UID,
      requesterName: "Royal Couture",
      requesterRole: "shop",
      targetName: "Aarav Vlogs",
      city: "Bettiah",
      amount: 49,
      utrNumber: "436789123456",
      proofType: "utr",
      status: "pending",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Valid compressed screenshot without UTR also succeeds
  const fakeScreenshot = "data:image/jpeg;base64," + "A".repeat(160);
  await assertSucceeds(
    shopDb.collection("unlockRequests").doc("req_shot").set({
      chatId: "chat_1",
      requesterId: SHOP_UID,
      requesterName: "Royal Couture",
      requesterRole: "shop",
      targetName: "Aarav Vlogs",
      city: "Bettiah",
      amount: 49,
      utrNumber: "",
      screenshotBase64: fakeScreenshot,
      proofType: "screenshot",
      status: "pending",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Shop cannot approve its own unlockRequest
  await assertFails(
    shopDb.collection("unlockRequests").doc("req_utr").update({
      status: "approved",
      updatedAt: pastDate(500),
    })
  );

  // Shop updates chat to pending_verification (unlocked remains false!)
  await assertSucceeds(
    shopDb.collection("chats").doc("chat_1").update({
      utrNumber: "436789123456",
      proofScreenshotBase64: fakeScreenshot,
      unlockStatus: "pending_verification",
      lastMessage: "Payment proof submitted for Admin verification.",
      updatedAt: pastDate(500),
    })
  );

  // Admin approves & unlocks direct chat
  await assertSucceeds(
    adminDb.collection("chats").doc("chat_1").update({
      unlocked: true,
      unlockStatus: "unlocked",
      unlockedCreatorContact: "IG: @aarav_real · +91 9876543210",
      unlockedShopContact: "Royal Couture · +91 9123456780",
      updatedAt: pastDate(200),
    })
  );
  await assertSucceeds(
    adminDb.collection("unlockRequests").doc("req_utr").update({
      status: "approved",
      updatedAt: pastDate(200),
    })
  );
});

test("settings/app, cities, categories & notifications: admin writes, signed-in reads", async () => {
  await seedAdminUserDoc();
  const userDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID).firestore();
  const now = pastDate();

  await assertFails(
    userDb.collection("settings").doc("app").set({
      unlockFee: 0,
      upiId: "hacker@upi",
      adminDisplayName: "Fake",
      refundPolicyText: "No",
      fcmEnabled: false,
      updatedAt: now,
    })
  );

  await assertSucceeds(
    adminDb.collection("settings").doc("app").set({
      unlockFee: 49,
      upiId: "7361904475@ybl",
      adminDisplayName: "CityCollab",
      refundPolicyText: "₹49 Unlock · Refund Guarantee if creator cancels",
      qrCodeBase64: "",
      fcmEnabled: true,
      updatedAt: now,
    })
  );
  await assertSucceeds(userDb.collection("settings").doc("app").get());

  await assertFails(
    userDb.collection("cities").doc("bettiah").set({
      name: "Bettiah",
      active: true,
      order: 1,
      createdAt: now,
      updatedAt: now,
    })
  );
  await assertSucceeds(
    adminDb.collection("cities").doc("bettiah").set({
      name: "Bettiah",
      active: true,
      order: 1,
      createdAt: now,
      updatedAt: now,
    })
  );
  await assertSucceeds(userDb.collection("cities").get());
});

test("FCM tokens & notification alerts: owner saves tokens, admin reads, scoped alerts succeed, broadcast blocked", async () => {
  await seedAdminUserDoc();
  const creatorDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID).firestore();
  const now = pastDate();

  await assertSucceeds(
    creatorDb.collection("users").doc(CREATOR_UID).set({
      userId: CREATOR_UID,
      displayName: "Riya",
      role: "creator",
      selectedCity: "Bettiah",
      fcmTokenReady: true,
      createdAt: now,
      updatedAt: now,
    })
  );

  // Owner can save fcmTokens and notificationsEnabled
  await assertSucceeds(
    creatorDb.collection("users").doc(CREATOR_UID).update({
      fcmTokens: ["tok_device_abc123"],
      notificationsEnabled: true,
      updatedAt: pastDate(500),
    })
  );

  // Admin can read user tokens
  await assertSucceeds(adminDb.collection("users").doc(CREATOR_UID).get());
  // Other user cannot read creator's tokens
  await assertFails(shopDb.collection("users").doc(CREATOR_UID).get());

  // Non-admin CAN send profile_submitted alert targeted to admin
  await assertSucceeds(
    creatorDb.collection("notifications").doc("n_prof_1").set({
      title: "New Creator Signup Pending",
      body: "Riya submitted a new Creator profile.",
      targetCity: "Bettiah",
      targetRole: "admin",
      fcmTopic: "admin_alerts",
      eventType: "profile_submitted",
      createdBy: CREATOR_UID,
      createdAt: now,
    })
  );

  // Non-admin CANNOT broadcast to all users
  await assertFails(
    creatorDb.collection("notifications").doc("n_spam").set({
      title: "Spam",
      body: "Fake broadcast",
      targetCity: "All Cities",
      targetRole: "all",
      fcmTopic: "city_all",
      eventType: "broadcast",
      createdBy: CREATOR_UID,
      createdAt: now,
    })
  );

  // Create unlocked chat and verify participant can send chat_message notification to peer
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await ctx.firestore().collection("chats").doc("chat_u1").set({
      creatorUserId: CREATOR_UID,
      shopUserId: SHOP_UID,
      creatorName: "Riya",
      shopName: "Royal Couture",
      initiatorUserId: SHOP_UID,
      initiatorRole: "shop",
      city: "Bettiah",
      dealTitle: "Festive Shoot",
      participantUids: [SHOP_UID, CREATOR_UID],
      unlocked: true,
      unlockStatus: "unlocked",
      unlockFee: 49,
      createdAt: now,
      updatedAt: now,
    });
  });

  await assertSucceeds(
    shopDb.collection("notifications").doc("n_chat_1").set({
      title: "New Message · Royal Couture",
      body: "When are you available for the shoot?",
      targetCity: "Bettiah",
      targetRole: "creator",
      fcmTopic: "chat_messages",
      recipientUid: CREATOR_UID,
      chatId: "chat_u1",
      eventType: "chat_message",
      createdBy: SHOP_UID,
      createdAt: now,
    })
  );
});

test("₹21 creatorPitches: creator submits with proof, cannot spoof status, only creator & admin read", async () => {
  await seedAdminUserDoc();
  const creatorDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID).firestore();
  const now = pastDate();

  // Missing proof fails
  await assertFails(
    creatorDb.collection("creatorPitches").doc("p_empty").set({
      creatorUserId: CREATOR_UID,
      creatorName: "Riya",
      creatorHandle: "@city_riya1",
      creatorCity: "Bettiah",
      shopProfileId: "sh_202",
      shopUserId: SHOP_UID,
      shopName: "Royal Couture",
      shopCity: "Bettiah",
      pitchMessage: "1 Reel + 2 Stories for ₹800",
      amount: 21,
      utrNumber: "",
      proofType: "utr",
      status: "pending",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Valid 12-digit UTR succeeds
  await assertSucceeds(
    creatorDb.collection("creatorPitches").doc("p_1").set({
      creatorUserId: CREATOR_UID,
      creatorName: "Riya",
      creatorHandle: "@city_riya1",
      creatorCity: "Bettiah",
      shopProfileId: "sh_202",
      shopUserId: SHOP_UID,
      shopName: "Royal Couture",
      shopCity: "Bettiah",
      pitchMessage: "1 Reel + 2 Stories for ₹800",
      amount: 21,
      utrNumber: "436789123456",
      proofType: "utr",
      status: "pending",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Other user cannot read creator's pitch
  await assertFails(shopDb.collection("creatorPitches").doc("p_1").get());
  // Admin can read and update status
  await assertSucceeds(adminDb.collection("creatorPitches").doc("p_1").get());
  await assertSucceeds(
    adminDb.collection("creatorPitches").doc("p_1").update({
      status: "in_progress",
      updatedAt: pastDate(100),
    })
  );

  // Creator can send pitch_submitted alert to Admin
  await assertSucceeds(
    creatorDb.collection("notifications").doc("n_pitch_1").set({
      title: "New ₹21 Creator Pitch",
      body: "Riya pitched Royal Couture (Bettiah).",
      targetCity: "Bettiah",
      targetRole: "admin",
      fcmTopic: "admin_alerts",
      eventType: "pitch_submitted",
      createdBy: CREATOR_UID,
      createdAt: now,
    })
  );
});

test("New Shop & Creator getDoc-before-setDoc existence check and Shop profile submission", async () => {
  await seedAdminUserDoc();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const creatorDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID).firestore();
  const now = pastDate();

  // New Shop checks existence before setDoc (previously threw PERMISSION_DENIED!)
  const shopDocRef = shopDb.collection("shop_profiles").doc(`sh_${SHOP_UID}`);
  const shopSnap = await assertSucceeds(shopDocRef.get());
  if (shopSnap.exists) throw new Error("Expected shop profile not to exist yet");

  // New Creator checks existence before setDoc
  const creatorDocRef = creatorDb.collection("creator_profiles").doc(`cr_${CREATOR_UID}`);
  await assertSucceeds(creatorDocRef.get());

  // New chat existence check before creating support/deal chat
  await assertSucceeds(creatorDb.collection("chats").doc(`support_${CREATOR_UID}`).get());

  // New Shop submits full Shop Business Profile payload matching pwa/app.js
  await assertSucceeds(
    shopDocRef.set({
      userId: SHOP_UID,
      shopName: "Royal Couture",
      handleMasked: "@city_royalcoutur42",
      city: "Bettiah",
      category: "Fashion & Boutique",
      address: "Main Road, Bettiah",
      campaignTitle: "Festive Bridal Reel",
      campaignOffer: "1 Reel + 2 Stories",
      budgetLabel: "₹1500 Paid",
      budgetAmount: 1500,
      barterOffer: false,
      approved: false,
      isVerified: false,
      status: "pending",
      approvalStatus: "pending",
      verificationStatus: "pending",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Another non-admin still CANNOT read the unapproved shop profile
  await assertFails(creatorDb.collection("shop_profiles").doc(`sh_${SHOP_UID}`).get());
  // Owner & Admin CAN read it
  await assertSucceeds(shopDocRef.get());
  await assertSucceeds(adminDb.collection("shop_profiles").doc(`sh_${SHOP_UID}`).get());

  // Owner can edit quietly without changing approval fields
  await assertSucceeds(
    shopDocRef.update({
      campaignTitle: "Updated Festive Bridal Reel",
      updatedAt: pastDate(100),
    })
  );
});

test("Agency model: tiered commission slabs, whatsappNumber/instagramUrl privacy, and inquiry chat", async () => {
  await seedAdminUserDoc();
  const creatorDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID).firestore();
  const now = pastDate();

  const baseCreator = {
    userId: CREATOR_UID,
    displayName: "Neha Reels",
    handleMasked: "@city_nehareels12",
    city: "Patna",
    category: "Fashion & Lifestyle",
    bio: "Short reels & store visits",
    followersCount: 8000,
    followersLabel: "8K",
    avgViewsCount: 4500,
    avgViewsLabel: "4.5K",
    startingPrice: 1200,
    barterAccepted: false,
    approved: false,
    approvalStatus: "pending",
    createdAt: now,
    updatedAt: now,
  };

  // Spoofed commission MUST fail
  await assertFails(
    creatorDb.collection("creator_profiles").doc("cr_spoof").set({
      ...baseCreator,
      creatorPrice: 1200,
      platformCommission: 100,
      shopDisplayPrice: 1300,
    })
  );

  // Correct slab (<= 1499 -> 500 commission) succeeds
  await assertSucceeds(
    creatorDb.collection("creator_profiles").doc("cr_agency").set({
      ...baseCreator,
      creatorPrice: 1200,
      platformCommission: 500,
      shopDisplayPrice: 1700,
    })
  );

  // Admin can adjust avgViewsCount & creatorPrice before approving
  await assertSucceeds(
    adminDb.collection("creator_profiles").doc("cr_agency").update({
      avgViewsCount: 9000,
      avgViewsLabel: "9K",
      creatorPrice: 2000,
      platformCommission: 650,
      shopDisplayPrice: 2650,
      startingPrice: 2000,
      approved: true,
      isVerified: true,
      status: "approved",
      approvalStatus: "approved",
      verificationStatus: "verified",
      updatedAt: pastDate(100),
    })
  );

  // Owner saves whatsappNumber & instagramUrl in private_contacts (admin + owner only)
  await assertSucceeds(
    creatorDb.collection("private_contacts").doc(CREATOR_UID).set({
      userId: CREATOR_UID,
      phone: "9876543210",
      whatsappNumber: "9876543210",
      socialUrl: "https://instagram.com/neha_reels",
      instagramUrl: "https://instagram.com/neha_reels",
      createdAt: now,
      updatedAt: now,
    })
  );
  await assertFails(shopDb.collection("private_contacts").doc(CREATOR_UID).get());
  await assertSucceeds(adminDb.collection("private_contacts").doc(CREATOR_UID).get());

  // Shop opens Admin-mediated inquiry chat (no ₹49 fee!) and notifies Admin
  await assertSucceeds(
    shopDb.collection("chats").doc("inq_shop_1").set({
      creatorUserId: SHOP_UID,
      shopUserId: "admin_support",
      creatorName: "Royal Couture",
      shopName: "CityCollab Admin",
      initiatorUserId: SHOP_UID,
      initiatorRole: "shop",
      city: "Patna",
      dealTitle: "Hire Neha Reels (@city_nehareels12)",
      participantUids: [SHOP_UID, "admin_support"],
      unlocked: false,
      unlockStatus: "locked",
      unlockFee: 0,
      chatType: "inquiry",
      lastMessage: "Inquiry sent to CityCollab Admin.",
      createdAt: now,
      updatedAt: now,
    })
  );

  await assertSucceeds(
    shopDb.collection("notifications").doc("n_inq_1").set({
      title: "New Hire Inquiry",
      body: "Royal Couture wants to hire Neha Reels.",
      targetCity: "Patna",
      targetRole: "admin",
      fcmTopic: "admin_alerts",
      eventType: "inquiry_submitted",
      createdBy: SHOP_UID,
      createdAt: now,
    })
  );
});

