"use client";

import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import {
  getAuth,
  Auth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  deleteUser as firebaseDeleteUser,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  onSnapshot,
  Firestore,
  Unsubscribe,
} from "firebase/firestore";
import type { PilotEventRecord, PilotFeedbackSubmission } from "./pilot-evidence";
import type {
  CriterionEvaluationEntry,
  PublicTeacherValidationSummary,
  RatingScale,
  SeverityLevel,
  TeacherAppReview,
  TeacherContentReview,
  TeacherReviewerProfile,
  TeacherValidationIssue,
} from "./teacher-validation";

// Public Web App configuration for Firebase project learnescape-4c2c1 (Spark free tier).
// Zero private keys or Gemini secrets live here.
const FIREBASE_PUBLIC_CONFIG = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "learnescape-4c2c1",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:540986180488:web:6e636ce38834d8589f703d",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "learnescape-4c2c1.firebasestorage.app",
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDdNeHPWSx7ZgUuWuJAoDGBdzfCYPwIF_c",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "learnescape-4c2c1.firebaseapp.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "540986180488",
};

let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;

function getOrInitApp(): FirebaseApp {
  return getApps().length ? getApps()[0] : initializeApp(FIREBASE_PUBLIC_CONFIG);
}

export function getFirebaseAuth(): Auth | null {
  if (typeof window === "undefined") return null;
  if (authInstance) return authInstance;
  try {
    authInstance = getAuth(getOrInitApp());
    return authInstance;
  } catch {
    return null;
  }
}

export function subscribeFirebaseAuthEmail(
  cb: (email: string | null) => void
): () => void {
  const auth = getFirebaseAuth();
  if (!auth) return () => {};
  return onAuthStateChanged(auth, (u) => {
    cb(u?.email ? u.email.toLowerCase() : null);
  });
}

export async function signInWithGoogleFirebase(): Promise<{
  ok: boolean;
  uid?: string;
  email?: string;
  displayName?: string;
  code?: string;
  error?: string;
}> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return { ok: false, error: "Firebase Auth SDK unavailable in current runtime." };
  }
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await signInWithPopup(auth, provider);
    return {
      ok: true,
      uid: cred.user.uid,
      email: cred.user.email || undefined,
      displayName: cred.user.displayName || undefined,
    };
  } catch (err: unknown) {
    const e = err as { code?: string; message?: string };
    return {
      ok: false,
      code: e?.code,
      error: e?.message || "Google Sign-In failed.",
    };
  }
}

export async function signOutFirebase(): Promise<void> {
  const auth = getFirebaseAuth();
  if (auth?.currentUser) {
    await firebaseSignOut(auth).catch(() => {});
  }
}

export async function deleteFirebaseAuthUser(): Promise<void> {
  const auth = getFirebaseAuth();
  if (auth?.currentUser) {
    await firebaseDeleteUser(auth.currentUser).catch(() => {});
  }
}

export function getFirebaseDb(): Firestore | null {
  if (typeof window === "undefined") return null;
  if (
    window.location.hostname === "127.0.0.1" &&
    window.localStorage?.getItem("learnescape_e2e_local_only") === "1"
  ) {
    return null;
  }
  if (dbInstance) return dbInstance;
  try {
    dbInstance = getFirestore(getOrInitApp());
    return dbInstance;
  } catch {
    return null;
  }
}

export interface RemoteRoomPlayer {
  handle: string;
  characterId: string;
  progressPct: number;
  stationsCleared: number[];
  escaped: boolean;
  updatedAt: number;
}

export interface RemoteRoomMessage {
  sender: string;
  text: string;
  ts: number;
}

export interface RemoteMultiplayerRoom {
  code: string;
  chapterId: string;
  mode: "race" | "coop";
  status: "waiting" | "in_progress" | "completed";
  hostHandle: string;
  players: Record<string, RemoteRoomPlayer>;
  messages?: RemoteRoomMessage[];
  updatedAt: number;
}

export interface RemoteFriendInvite {
  inviteId: string;
  fromHandle: string;
  toHandle: string;
  chapterId: string;
  mode: "race" | "coop";
  roomCode: string;
  status: "pending" | "accepted" | "declined";
  createdAt: number;
  updatedAt: number;
}

function safeRoomKey(raw: string): string {
  const digits = String(raw || "").replace(/\D/g, "").slice(0, 6);
  return digits.padEnd(6, "0");
}

function cleanHandleKey(handle: string): string {
  const c = String(handle || "player").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
  return c.length >= 2 ? c : "player_01";
}

export async function createOrJoinFirestoreRoom(params: {
  roomCode: string;
  chapterId: string;
  mode: "race" | "coop";
  handle: string;
  characterId: string;
}): Promise<{ connected: boolean; room?: RemoteMultiplayerRoom; error?: string }> {
  const db = getFirebaseDb();
  if (!db) return { connected: false, error: "Firestore unavailable" };

  const code = safeRoomKey(params.roomCode);
  const hKey = cleanHandleKey(params.handle);
  const now = Date.now();
  const ref = doc(db, "multiplayer_rooms", code);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existing = snap.data() as RemoteMultiplayerRoom;
      const mergedPlayers = { ...(existing.players || {}) };
      if (!mergedPlayers[hKey] && Object.keys(mergedPlayers).length < 8) {
        mergedPlayers[hKey] = {
          handle: hKey,
          characterId: params.characterId,
          progressPct: 0,
          stationsCleared: [],
          escaped: false,
          updatedAt: now,
        };
        await updateDoc(ref, {
          players: mergedPlayers,
          status: existing.status === "completed" ? "completed" : "in_progress",
          updatedAt: now,
        });
      }
      return {
        connected: true,
        room: { ...existing, players: mergedPlayers },
      };
    }

    const freshRoom: RemoteMultiplayerRoom = {
      code,
      chapterId: params.chapterId.slice(0, 64),
      mode: params.mode,
      status: "waiting",
      hostHandle: hKey,
      players: {
        [hKey]: {
          handle: hKey,
          characterId: params.characterId,
          progressPct: 0,
          stationsCleared: [],
          escaped: false,
          updatedAt: now,
        },
      },
      messages: [],
      updatedAt: now,
    };
    await setDoc(ref, freshRoom);
    return { connected: true, room: freshRoom };
  } catch (err) {
    return { connected: false, error: String(err) };
  }
}

export async function updateFirestorePlayerProgress(params: {
  roomCode: string;
  handle: string;
  characterId: string;
  progressPct: number;
  stationsCleared: number[];
  escaped: boolean;
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  const code = safeRoomKey(params.roomCode);
  const hKey = cleanHandleKey(params.handle);
  const now = Date.now();
  const ref = doc(db, "multiplayer_rooms", code);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const data = snap.data() as RemoteMultiplayerRoom;
    const nextPlayers = {
      ...(data.players || {}),
      [hKey]: {
        handle: hKey,
        characterId: params.characterId,
        progressPct: Math.min(100, Math.max(0, Math.round(params.progressPct))),
        stationsCleared: params.stationsCleared,
        escaped: params.escaped,
        updatedAt: now,
      },
    };
    await updateDoc(ref, {
      players: nextPlayers,
      status: params.escaped ? "completed" : "in_progress",
      updatedAt: now,
    });
  } catch {
    // non-fatal background sync
  }
}

export async function pushFirestoreQuickMessage(params: {
  roomCode: string;
  sender: string;
  text: string;
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  const code = safeRoomKey(params.roomCode);
  const ref = doc(db, "multiplayer_rooms", code);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const data = snap.data() as RemoteMultiplayerRoom;
    const msgs = Array.isArray(data.messages) ? [...data.messages] : [];
    msgs.push({
      sender: cleanHandleKey(params.sender),
      text: params.text.slice(0, 120),
      ts: Date.now(),
    });
    await updateDoc(ref, {
      messages: msgs.slice(-30),
      updatedAt: Date.now(),
    });
  } catch {}
}

export function subscribeToFirestoreRoom(
  roomCode: string,
  onRoomUpdate: (room: RemoteMultiplayerRoom) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) return () => {};
  const code = safeRoomKey(roomCode);
  const ref = doc(db, "multiplayer_rooms", code);
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onRoomUpdate(snap.data() as RemoteMultiplayerRoom);
      }
    },
    () => {}
  );
}

export async function createFirestoreInvite(params: {
  inviteId: string;
  fromHandle: string;
  toHandle: string;
  chapterId: string;
  mode: "race" | "coop";
  roomCode: string;
}): Promise<{ ok: boolean; invite?: RemoteFriendInvite; error?: string }> {
  const db = getFirebaseDb();
  if (!db) return { ok: false, error: "Firestore unavailable" };
  const cleanId = params.inviteId.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
  const now = Date.now();
  const payload: RemoteFriendInvite = {
    inviteId: cleanId,
    fromHandle: cleanHandleKey(params.fromHandle),
    toHandle: cleanHandleKey(params.toHandle),
    chapterId: params.chapterId.slice(0, 64),
    mode: params.mode,
    roomCode: safeRoomKey(params.roomCode),
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  try {
    await setDoc(doc(db, "friend_invites", cleanId), payload);
    return { ok: true, invite: payload };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export async function getFirestoreInvite(inviteId: string): Promise<RemoteFriendInvite | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  const cleanId = inviteId.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
  try {
    const snap = await getDoc(doc(db, "friend_invites", cleanId));
    return snap.exists() ? (snap.data() as RemoteFriendInvite) : null;
  } catch {
    return null;
  }
}

export async function respondFirestoreInvite(
  inviteId: string,
  status: "accepted" | "declined"
): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  const cleanId = inviteId.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
  try {
    await updateDoc(doc(db, "friend_invites", cleanId), {
      status,
      updatedAt: Date.now(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function writePilotEventToFirestore(ev: PilotEventRecord): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    const payload: Record<string, unknown> = {
      eventId: ev.eventId,
      eventType: ev.eventType,
      learnerPseudoId: ev.learnerPseudoId,
      timestampMs: Math.round(ev.timestampMs),
      provenance: ev.provenance,
    };
    if (ev.topicId) payload.topicId = ev.topicId;
    if (ev.bloomLevel) payload.bloomLevel = ev.bloomLevel;
    if (ev.sessionCode) payload.sessionCode = ev.sessionCode;
    if (ev.metadata && Object.keys(ev.metadata).length > 0) payload.metadata = ev.metadata;
    await setDoc(doc(db, "pilot_events", ev.eventId), payload);
    return true;
  } catch {
    return false;
  }
}

export async function listPilotEventsFromFirestore(maxRows = 200): Promise<PilotEventRecord[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  try {
    const q = query(
      collection(db, "pilot_events"),
      orderBy("timestampMs", "desc"),
      limit(Math.min(200, maxRows))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PilotEventRecord);
  } catch {
    return [];
  }
}

export async function submitPilotFeedbackToFirestore(
  entry: PilotFeedbackSubmission
): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    await setDoc(doc(db, "pilot_feedback", entry.feedbackId), {
      feedbackId: entry.feedbackId,
      learnerPseudoId: entry.learnerPseudoId,
      gradeBracket: entry.gradeBracket,
      learningExperience: entry.learningExperience,
      easeOfUse: entry.easeOfUse,
      usefulFeature: entry.usefulFeature,
      perceivedUnderstanding: entry.perceivedUnderstanding,
      aiTutorUsefulness: entry.aiTutorUsefulness,
      adaptiveExperience: entry.adaptiveExperience,
      likelihoodToReturn: entry.likelihoodToReturn,
      writtenFeedback: entry.writtenFeedback,
      suggestionsForImprovement: entry.suggestionsForImprovement,
      privacyNoticeAccepted: entry.privacyNoticeAccepted,
      guardianConsentAccepted: entry.guardianConsentAccepted,
      publishConsent: entry.publishConsent,
      status: "pending_review",
      createdAt: Math.round(entry.createdAt),
    });
    return true;
  } catch {
    return false;
  }
}

export async function listApprovedTestimonialsFromFirestore(): Promise<PilotFeedbackSubmission[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  try {
    const q = query(
      collection(db, "public_testimonials"),
      where("approved", "==", true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        feedbackId: String(data.testimonialId || d.id),
        learnerPseudoId: String(data.learnerPseudoId || "anon_learner"),
        gradeBracket: (data.gradeBracket as PilotFeedbackSubmission["gradeBracket"]) || "Class 9-10",
        learningExperience: Number(data.learningExperience || 5) as 1 | 2 | 3 | 4 | 5,
        easeOfUse: Number(data.easeOfUse || 5) as 1 | 2 | 3 | 4 | 5,
        usefulFeature: (data.usefulFeature as PilotFeedbackSubmission["usefulFeature"]) || "Adaptive Bloom Tutor",
        perceivedUnderstanding: Number(data.perceivedUnderstanding || 5) as 1 | 2 | 3 | 4 | 5,
        aiTutorUsefulness: Number(data.aiTutorUsefulness || 5) as 1 | 2 | 3 | 4 | 5,
        adaptiveExperience: Number(data.adaptiveExperience || 5) as 1 | 2 | 3 | 4 | 5,
        likelihoodToReturn: Number(data.likelihoodToReturn || 5) as 1 | 2 | 3 | 4 | 5,
        writtenFeedback: String(data.quote || ""),
        suggestionsForImprovement: "",
        privacyNoticeAccepted: true,
        guardianConsentAccepted: true,
        publishConsent: true,
        status: "approved_public",
        createdAt: Number(data.createdAt || Date.now()),
        provenance: "user_submitted_feedback",
      };
    });
  } catch {
    return [];
  }
}

export async function publishApprovedTestimonialToFirestore(
  entry: PilotFeedbackSubmission
): Promise<boolean> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser || !entry.publishConsent) return false;
  try {
    await setDoc(doc(db, "public_testimonials", entry.feedbackId), {
      testimonialId: entry.feedbackId,
      learnerPseudoId: entry.learnerPseudoId,
      gradeBracket: entry.gradeBracket,
      usefulFeature: entry.usefulFeature,
      learningExperience: entry.learningExperience,
      perceivedUnderstanding: entry.perceivedUnderstanding,
      quote: entry.writtenFeedback,
      publishConsent: true,
      approved: true,
      createdAt: Math.round(entry.createdAt),
    });
    return true;
  } catch {
    return false;
  }
}

export async function writeTeacherReviewerToFirestore(
  profile: TeacherReviewerProfile
): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    await setDoc(doc(db, "teacher_reviewers", profile.reviewerId), {
      reviewerId: profile.reviewerId,
      subjectExpertise: profile.subjectExpertise,
      gradesTaught: profile.gradesTaught,
      reviewDate: profile.reviewDate,
      consentPrivateRecord: profile.consentPrivateRecord,
      consentPublicAttribution: profile.consentPublicNameAttribution,
      createdAt: Math.round(profile.createdAt),
      ...(typeof profile.teachingExperienceYears === "number"
        ? { experienceYears: profile.teachingExperienceYears }
        : {}),
      ...(profile.qualifications ? { qualifications: profile.qualifications } : {}),
      ...(profile.realNamePrivate ? { realNamePrivate: profile.realNamePrivate } : {}),
      ...(profile.institutionPrivate ? { institutionPrivate: profile.institutionPrivate } : {}),
    });
    return true;
  } catch {
    return false;
  }
}

export async function writeTeacherContentReviewToFirestore(
  review: TeacherContentReview
): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    const ratingsMap: Record<string, string | number> = {};
    for (const c of review.criteria) {
      ratingsMap[c.criterionCode] = c.rating;
    }
    await setDoc(doc(db, "teacher_content_reviews", review.reviewId), {
      reviewId: review.reviewId,
      reviewerPseudoId: review.reviewerPseudoId,
      contentId: review.contentId,
      subject: review.subject,
      grade: review.grade,
      criteriaRatings: ratingsMap,
      criteria: review.criteria,
      overallSeverity: review.overallSeverity,
      reviewStatus: review.reviewStatus,
      generalNotes: review.generalNotes,
      createdAt: Math.round(review.createdAt),
    });
    return true;
  } catch {
    return false;
  }
}

export async function writeTeacherAppReviewToFirestore(
  review: TeacherAppReview
): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    const ratingsMap: Record<string, string | number> = {};
    for (const c of review.criteria) {
      ratingsMap[c.criterionCode] = c.rating;
    }
    await setDoc(doc(db, "teacher_app_reviews", review.reviewId), {
      reviewId: review.reviewId,
      reviewerPseudoId: review.reviewerPseudoId,
      testedFeatures: review.testedFeatures,
      criteriaRatings: ratingsMap,
      criteria: review.criteria,
      overallStatus: review.overallStatus,
      generalNotes: review.generalNotes,
      createdAt: Math.round(review.createdAt),
    });
    return true;
  } catch {
    return false;
  }
}

export async function writeTeacherIssueToFirestore(
  issue: TeacherValidationIssue
): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    await setDoc(doc(db, "teacher_issues", issue.issueId), {
      issueId: issue.issueId,
      sourceType: issue.sourceType,
      sourceReviewId: issue.sourceReviewId,
      reviewerPseudoId: issue.reviewerPseudoId,
      targetId: issue.targetId,
      criterion: issue.criterion,
      originalRating: issue.originalRating,
      originalComment: issue.originalComment,
      severity: issue.severity,
      suggestedChange: issue.suggestedChange,
      developerAction: issue.developerAction,
      status: issue.status,
      resolutionDate: issue.resolutionDate,
      auditTrail: issue.auditTrail,
      createdAt: Math.round(issue.createdAt),
    });
    return true;
  } catch {
    return false;
  }
}

export async function updateTeacherIssueInFirestore(
  issue: TeacherValidationIssue
): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    await updateDoc(doc(db, "teacher_issues", issue.issueId), {
      status: issue.status,
      developerAction: issue.developerAction,
      resolutionDate: issue.resolutionDate,
      reValidation: issue.reValidation,
      auditTrail: issue.auditTrail,
    });
    return true;
  } catch {
    return false;
  }
}

export async function listTeacherReviewersFromFirestore(): Promise<TeacherReviewerProfile[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  try {
    const snap = await getDocs(query(collection(db, "teacher_reviewers"), limit(20)));
    return snap.docs.map((d) => d.data() as TeacherReviewerProfile);
  } catch {
    return [];
  }
}

export async function listTeacherContentReviewsFromFirestore(): Promise<TeacherContentReview[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  try {
    const snap = await getDocs(query(collection(db, "teacher_content_reviews"), limit(100)));
    return snap.docs.map((d) => d.data() as TeacherContentReview);
  } catch {
    return [];
  }
}

export async function listTeacherAppReviewsFromFirestore(): Promise<TeacherAppReview[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  try {
    const snap = await getDocs(query(collection(db, "teacher_app_reviews"), limit(50)));
    return snap.docs.map((d) => d.data() as TeacherAppReview);
  } catch {
    return [];
  }
}

export async function listTeacherIssuesFromFirestore(): Promise<TeacherValidationIssue[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  try {
    const snap = await getDocs(query(collection(db, "teacher_issues"), limit(150)));
    return snap.docs.map((d) => d.data() as TeacherValidationIssue);
  } catch {
    return [];
  }
}

export async function listTeacherValidationRemoteBundle(): Promise<{
  ok: boolean;
  authEmail: string | null;
  reviewers: TeacherReviewerProfile[];
  contentReviews: TeacherContentReview[];
  appReviews: TeacherAppReview[];
  issues: TeacherValidationIssue[];
  error?: string;
}> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  const authEmail = auth?.currentUser?.email ? auth.currentUser.email.toLowerCase() : null;
  if (!db) {
    return { ok: false, authEmail, reviewers: [], contentReviews: [], appReviews: [], issues: [], error: "Firestore SDK unavailable" };
  }
  if (!auth?.currentUser) {
    return {
      ok: false,
      authEmail: null,
      reviewers: [],
      contentReviews: [],
      appReviews: [],
      issues: [],
      error: "Not signed into Firebase Google Auth (contactsandipta@gmail.com). Click Connect Google Admin below.",
    };
  }
  try {
    const [revSnap, conSnap, appSnap, issSnap] = await Promise.all([
      getDocs(query(collection(db, "teacher_reviewers"), limit(20))),
      getDocs(query(collection(db, "teacher_content_reviews"), limit(100))),
      getDocs(query(collection(db, "teacher_app_reviews"), limit(50))),
      getDocs(query(collection(db, "teacher_issues"), limit(150))),
    ]);
    return {
      ok: true,
      authEmail,
      reviewers: revSnap.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          reviewerId: String(raw.reviewerId || d.id),
          realNamePrivate: raw.realNamePrivate ? String(raw.realNamePrivate) : undefined,
          teachingExperienceYears:
            typeof raw.teachingExperienceYears === "number"
              ? raw.teachingExperienceYears
              : typeof raw.experienceYears === "number"
              ? raw.experienceYears
              : undefined,
          subjectExpertise: String(raw.subjectExpertise || ""),
          gradesTaught: String(raw.gradesTaught || ""),
          qualifications: raw.qualifications ? String(raw.qualifications) : undefined,
          institutionPrivate: raw.institutionPrivate
            ? String(raw.institutionPrivate)
            : raw.institution
            ? String(raw.institution)
            : undefined,
          reviewDate: String(raw.reviewDate || ""),
          consentPrivateRecord: Boolean(raw.consentPrivateRecord ?? true),
          consentPublicNameAttribution: Boolean(
            raw.consentPublicNameAttribution ?? raw.consentPublicAttribution ?? false
          ),
          createdAt: Number(raw.createdAt || Date.now()),
        } as TeacherReviewerProfile;
      }),
      contentReviews: conSnap.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        const ratingsObj =
          raw.criteriaRatings && typeof raw.criteriaRatings === "object"
            ? (raw.criteriaRatings as Record<string, unknown>)
            : {};
        const fallbackCriteria: CriterionEvaluationEntry[] = Object.entries(ratingsObj).map(
          ([code, val]) => ({
            criterionCode: code,
            rating:
              typeof val === "number" || val === "N/A"
                ? (val as RatingScale)
                : Number(val) >= 1 && Number(val) <= 5
                ? (Number(val) as 1 | 2 | 3 | 4 | 5)
                : "N/A",
            comment: "",
            suggestedCorrection: "",
            severity: "None",
            criterionStatus: "Satisfactory",
          })
        );
        return {
          reviewId: String(raw.reviewId || d.id),
          reviewerPseudoId: String(raw.reviewerPseudoId || ""),
          contentId: String(raw.contentId || ""),
          subject: String(raw.subject || ""),
          grade: String(raw.grade || "Class 9-10"),
          criteria: Array.isArray(raw.criteria) ? raw.criteria : fallbackCriteria,
          overallSeverity: (raw.overallSeverity as SeverityLevel | "None") || "None",
          reviewStatus:
            (raw.reviewStatus as TeacherContentReview["reviewStatus"]) || "Ready Pending Overlap",
          generalNotes: String(raw.generalNotes || ""),
          createdAt: Number(raw.createdAt || Date.now()),
        };
      }),
      appReviews: appSnap.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          reviewId: String(raw.reviewId || d.id),
          reviewerPseudoId: String(raw.reviewerPseudoId || ""),
          testedFeatures: Array.isArray(raw.testedFeatures) ? raw.testedFeatures : [],
          criteria: Array.isArray(raw.criteria) ? raw.criteria : [],
          overallStatus:
            raw.overallStatus === "Approved" ? ("Approved" as const) : ("Needs Revision" as const),
          generalNotes: String(raw.generalNotes || ""),
          createdAt: Number(raw.createdAt || Date.now()),
        };
      }),
      issues: issSnap.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        const ratingNum = Number(raw.originalRating);
        return {
          issueId: String(raw.issueId || d.id),
          sourceType: raw.sourceType === "application" ? "application" : "content",
          sourceReviewId: String(raw.sourceReviewId || ""),
          reviewerPseudoId: String(raw.reviewerPseudoId || ""),
          targetId: String(raw.targetId || ""),
          criterion: String(raw.criterion || ""),
          originalRating:
            raw.originalRating === "N/A"
              ? "N/A"
              : Number.isFinite(ratingNum) && ratingNum >= 1 && ratingNum <= 5
              ? (ratingNum as 1 | 2 | 3 | 4 | 5)
              : "N/A",
          originalComment: String(raw.originalComment || ""),
          severity: (raw.severity as SeverityLevel) || "Medium",
          suggestedChange: String(raw.suggestedChange || ""),
          developerAction: String(raw.developerAction || ""),
          status: (raw.status as TeacherValidationIssue["status"]) || "Submitted",
          resolutionDate: raw.resolutionDate ? String(raw.resolutionDate) : null,
          reValidation: (raw.reValidation as TeacherValidationIssue["reValidation"]) ?? null,
          auditTrail: Array.isArray(raw.auditTrail) ? raw.auditTrail : [],
          createdAt: Number(raw.createdAt || Date.now()),
        };
      }),
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      authEmail,
      reviewers: [],
      contentReviews: [],
      appReviews: [],
      issues: [],
      error: msg,
    };
  }
}

export async function fetchPublicTeacherSummaryFromFirestore(): Promise<PublicTeacherValidationSummary | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, "teacher_validation_public", "summary"));
    return snap.exists() ? (snap.data() as PublicTeacherValidationSummary) : null;
  } catch {
    return null;
  }
}

export async function publishPublicTeacherSummaryToFirestore(
  summary: PublicTeacherValidationSummary
): Promise<boolean> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser) return false;
  try {
    await setDoc(doc(db, "teacher_validation_public", "summary"), {
      updatedAt: Math.round(summary.updatedAt),
      ownerConfirmedContext: summary.ownerConfirmedContext,
      participatingReviewersCount: summary.participatingReviewersCount,
      contentReviewersCount: summary.contentReviewersCount,
      appReviewersCount: summary.appReviewersCount,
      subjectsReviewed: summary.subjectsReviewed.slice(0, 20),
      contentItemsReviewedCount: summary.contentItemsReviewedCount,
      contentReviewsSubmittedCount: summary.contentReviewsSubmittedCount,
      appReviewsSubmittedCount: summary.appReviewsSubmittedCount,
      appFeaturesTestedCount: summary.appFeaturesTestedCount,
      issuesIdentifiedCount: summary.issuesIdentifiedCount,
      issuesResolvedCount: summary.issuesResolvedCount,
      awaitingRevalidationCount: summary.awaitingRevalidationCount,
      verifiedAfterCorrectionCount: summary.verifiedAfterCorrectionCount,
      criticalOpenCount: summary.criticalOpenCount,
      overlappingItemsCount: summary.overlappingItemsCount,
      overallOverlapExactAgreementPct: summary.overallOverlapExactAgreementPct,
      overallOverlapWithinOnePct: summary.overallOverlapWithinOnePct,
      approvedNamedEndorsements: summary.approvedNamedEndorsements.slice(0, 10),
      limitationsNote: summary.limitationsNote,
    });
    return true;
  } catch {
    return false;
  }
}
