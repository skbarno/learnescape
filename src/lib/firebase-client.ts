"use client";

import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import {
  getAuth,
  Auth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  deleteUser as firebaseDeleteUser,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  Firestore,
  Unsubscribe,
} from "firebase/firestore";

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
