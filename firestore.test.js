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

test("Unauthenticated users are denied everywhere", async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  await assertFails(db.collection("cities").get());
  await assertFails(db.collection("creator_profiles").where("approved", "==", true).get());
  await assertFails(db.collection("shop_profiles").where("approved", "==", true).get());
  await assertFails(db.collection("users").doc(CREATOR_UID).get());
  await assertFails(db.collection("private_contacts").doc(CREATOR_UID).get());
});

test("User accounts: owner can create creator/shop role; cannot spoof admin or read other users", async () => {
  const creatorDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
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

  // Cannot self-assign admin role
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

  // Cannot read another user's account
  await assertFails(shopDb.collection("users").doc(CREATOR_UID).get());
});

test("Creator & Shop profiles: owner submits pending; cannot self-approve; only admin approves", async () => {
  const creatorDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const adminDb = testEnv
    .authenticatedContext("admin_uid", { email: ADMIN_EMAIL, email_verified: true })
    .firestore();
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

  // Self-approval denied on create
  await assertFails(
    creatorDb.collection("creator_profiles").doc("cp_evil").set({
      ...validCreator,
      approved: true,
      approvalStatus: "approved",
    })
  );

  // Extra @DocumentId `id` field denied
  await assertFails(
    creatorDb.collection("creator_profiles").doc("cp_id").set({
      id: "cp_id",
      ...validCreator,
    })
  );

  // Valid pending create succeeds
  await assertSucceeds(
    creatorDb.collection("creator_profiles").doc("cp_1").set(validCreator)
  );

  // Shop cannot read unapproved creator profile or list unfiltered
  await assertFails(shopDb.collection("creator_profiles").doc("cp_1").get());
  await assertFails(shopDb.collection("creator_profiles").get());

  // Owner cannot self-approve via update
  await assertFails(
    creatorDb.collection("creator_profiles").doc("cp_1").update({
      approved: true,
      approvalStatus: "approved",
      updatedAt: pastDate(500),
    })
  );

  // Unverified email spoofing admin denied
  await assertFails(
    unverifiedAdminDb.collection("creator_profiles").doc("cp_1").update({
      approved: true,
      approvalStatus: "approved",
      updatedAt: pastDate(500),
    })
  );

  // Verified admin approves (gives Green Tick!)
  await assertSucceeds(
    adminDb.collection("creator_profiles").doc("cp_1").update({
      approved: true,
      approvalStatus: "approved",
      updatedAt: pastDate(500),
    })
  );

  // Now Shop query filtered by approved == true succeeds
  await assertSucceeds(
    shopDb.collection("creator_profiles").where("approved", "==", true).get()
  );
});

test("Private contacts PII vault: strictly owner and verified admin only", async () => {
  const creatorDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const adminDb = testEnv
    .authenticatedContext("admin_uid", { email: ADMIN_EMAIL, email_verified: true })
    .firestore();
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

test("Admin-first deal chat & UTR unlock workflow enforces lock until admin verifies", async () => {
  const shopDb = testEnv.authenticatedContext(SHOP_UID).firestore();
  const otherDb = testEnv.authenticatedContext(OTHER_UID).firestore();
  const adminDb = testEnv
    .authenticatedContext("admin_uid", { email: ADMIN_EMAIL, email_verified: true })
    .firestore();
  const now = pastDate();

  // Shop initiates locked chat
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
      unlockFee: 99,
      createdAt: now,
      updatedAt: now,
    })
  );

  // Outsider cannot read or list
  await assertFails(otherDb.collection("chats").doc("chat_1").get());
  await assertFails(shopDb.collection("chats").get());
  await assertSucceeds(
    shopDb.collection("chats").where("participantUids", "array-contains", SHOP_UID).get()
  );

  // Shop cannot self-unlock chat
  await assertFails(
    shopDb.collection("chats").doc("chat_1").update({
      unlocked: true,
      unlockStatus: "unlocked",
      updatedAt: pastDate(500),
    })
  );

  // Shop submits UTR payment for verification
  await assertSucceeds(
    shopDb.collection("chats").doc("chat_1").update({
      utrNumber: "436789123456",
      unlockStatus: "pending_verification",
      updatedAt: pastDate(500),
    })
  );

  await assertSucceeds(
    shopDb.collection("unlock_requests").doc("req_1").set({
      chatId: "chat_1",
      requesterId: SHOP_UID,
      requesterName: "Royal Couture",
      requesterRole: "shop",
      targetName: "Aarav Vlogs",
      city: "Bettiah",
      amount: 99,
      utrNumber: "436789123456",
      status: "pending",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Shop sends message in subcollection (cannot spoof admin role)
  await assertFails(
    shopDb.collection("chats").doc("chat_1").collection("messages").doc("msg_spoof").set({
      senderId: SHOP_UID,
      senderName: "Royal Couture",
      senderRole: "admin",
      text: "Fake admin",
      participantUids: [SHOP_UID, CREATOR_UID],
      audience: "all",
      warningFlag: false,
      createdAt: now,
    })
  );

  await assertSucceeds(
    shopDb.collection("chats").doc("chat_1").collection("messages").doc("msg_1").set({
      senderId: SHOP_UID,
      senderName: "Royal Couture",
      senderRole: "shop",
      text: "Hi admin, submitted UTR for Aarav deal.",
      participantUids: [SHOP_UID, CREATOR_UID],
      audience: "admin_only",
      warningFlag: false,
      createdAt: now,
    })
  );

  // Admin unlocks chat and attaches verified contacts
  await assertSucceeds(
    adminDb.collection("chats").doc("chat_1").update({
      unlocked: true,
      unlockStatus: "unlocked",
      unlockedCreatorContact: "IG: @aarav_real · +91 9876543210",
      unlockedShopContact: "Royal Couture · +91 9123456780",
      updatedAt: pastDate(200),
    })
  );
});

test("Cities, categories, notifications & settings: admin writes, signed-in reads", async () => {
  const userDb = testEnv.authenticatedContext(CREATOR_UID).firestore();
  const adminDb = testEnv
    .authenticatedContext("admin_uid", { email: ADMIN_EMAIL, email_verified: true })
    .firestore();
  const now = pastDate();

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

  await assertSucceeds(
    adminDb.collection("app_settings").doc("global").set({
      unlockFee: 99,
      adminUpiId: "citycollab@upi",
      adminDisplayName: "CityCollab Escrow",
      refundPolicyText: "100% Verified · Refund Guarantee if creator cancels.",
      fcmEnabled: true,
      updatedAt: now,
    })
  );
  await assertSucceeds(userDb.collection("app_settings").doc("global").get());

  await assertFails(
    userDb.collection("notifications").doc("n1").set({
      title: "Fake",
      body: "Spam",
      targetCity: "Bettiah",
      targetRole: "all",
      fcmTopic: "city_bettiah",
      createdBy: CREATOR_UID,
      createdAt: now,
    })
  );
  await assertSucceeds(
    adminDb.collection("notifications").doc("n1").set({
      title: "New Campaign in Bettiah",
      body: "2 clothing stores are hiring reels creators!",
      targetCity: "Bettiah",
      targetRole: "creator",
      fcmTopic: "city_bettiah",
      createdBy: "admin_uid",
      createdAt: now,
    })
  );
  await assertSucceeds(userDb.collection("notifications").get());
});
