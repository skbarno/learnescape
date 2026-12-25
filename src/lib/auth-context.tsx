"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getCharacterById } from "./characters";
import {
  deleteFirebaseAuthUser,
  signInWithGoogleFirebase,
  signOutFirebase,
} from "./firebase-client";

export type UserRole = "student" | "admin";

export interface UserProfile {
  id: string;
  role: UserRole;
  username: string;
  fullName: string;
  institution: string;
  academicLevel: string;
  curriculumType: string;
  rankTier: string;
  streakDays: number;
  xpPoints: number;
  goldCoins: number;
  equippedCharacterId: string;
  unlockedCharacterIds: string[];
  syllabusMasteryPercentage: number;
  avatarUrl: string;
  email?: string;
  isUnder13?: boolean;
  parentalConsentAccepted?: boolean;
  sessionExpiresAt?: number;
  preferredLanguage?: "en" | "bn";
  hasCompletedOnboarding?: boolean;
  friendsCount?: number;
  escapesCompleted?: number;
}

export const DEMO_STUDENT: UserProfile = {
  id: "tanvir-09-uuid",
  role: "student",
  username: "tanvir_09",
  fullName: "Tanvir Ahmed",
  institution: "Dhaka Residential Model College",
  academicLevel: "Class 10",
  curriculumType: "NCTB Bangla Version",
  rankTier: "Gold Tactician",
  streakDays: 14,
  xpPoints: 4850,
  goldCoins: 1250,
  equippedCharacterId: "aria-vanguard",
  unlockedCharacterIds: ["aria-vanguard"],
  syllabusMasteryPercentage: 68,
  avatarUrl: "",
  email: "tanvir@students.learnescape.com",
  friendsCount: 19,
  escapesCompleted: 34,
  hasCompletedOnboarding: true,
  preferredLanguage: "bn",
};

export const DEMO_ADMIN: UserProfile = {
  id: "sandipta-admin-uuid",
  role: "admin",
  username: "sandipta",
  fullName: "Sandipta Karmakar Barno",
  institution: "Learnescape Core Architecture",
  academicLevel: "System Super Admin",
  curriculumType: "Global & NCTB Class 1 to 12",
  rankTier: "System Architect",
  streakDays: 180,
  xpPoints: 99999,
  goldCoins: 50000,
  equippedCharacterId: "tanvir-striker",
  unlockedCharacterIds: ["aria-vanguard", "tanvir-striker", "nyx-cipher"],
  syllabusMasteryPercentage: 100,
  avatarUrl: "",
  email: "contactsandipta@gmail.com",
  hasCompletedOnboarding: true,
  preferredLanguage: "en",
};

interface AuthResult {
  ok: boolean;
  error?: string;
  user?: UserProfile;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  loginAsDemoStudent: () => void;
  loginAsDemoAdmin: () => void;
  loginAsCustom: (profile: Partial<UserProfile>) => void;
  registerAccount: (input: {
    email: string;
    password: string;
    role: UserRole;
    isUnder13?: boolean;
    parentalConsentAccepted?: boolean;
  }) => AuthResult;
  loginWithEmail: (email: string, password: string) => AuthResult;
  loginWithGoogleFirebase: () => Promise<AuthResult>;
  logout: () => void;
  deleteAccount: () => void;
  updateUser: (updates: Partial<UserProfile>) => void;
  addReward: (xp: number, coins: number, masteryBoost?: number, completedIncrement?: number) => void;
  buyCharacter: (characterId: string, price: number) => boolean;
  equipCharacter: (characterId: string) => void;
  isSuperAdmin: boolean;
  isServerAuthorizedAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  loginAsDemoStudent: () => {},
  loginAsDemoAdmin: () => {},
  loginAsCustom: () => {},
  registerAccount: () => ({ ok: false }),
  loginWithEmail: () => ({ ok: false }),
  loginWithGoogleFirebase: async () => ({ ok: false }),
  logout: () => {},
  deleteAccount: () => {},
  updateUser: () => {},
  addReward: () => {},
  buyCharacter: () => false,
  equipCharacter: () => {},
  isSuperAdmin: false,
  isServerAuthorizedAdmin: false,
});

function deriveSaltedCredentialDigest(salt: string, password: string): string {
  // Iterative salted mixing (256 rounds) so plaintext passwords are never stored in localStorage.
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const payload = `${salt}:${password}:learnescape-v2`;
  for (let round = 0; round < 256; round++) {
    for (let i = 0; i < payload.length; i++) {
      const code = payload.charCodeAt(i);
      h1 ^= code + round;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= code ^ ((round * 31) & 0xff);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
  }
  return `v2:${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

function generateSalt(): string {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const buf = new Uint8Array(8);
    crypto.getRandomValues(buf);
    return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return Math.random().toString(16).slice(2, 18);
}

interface StoredAccountRecord {
  salt?: string;
  passwordHash?: string;
  password?: string; // Legacy migration read-only
  profile: UserProfile;
}

function sanitizeAvatarUrl(url?: string): string {
  if (!url) return "";
  if (url.includes("avatar.vercel.sh")) return "";
  return url;
}

function normalizeUser(raw: Partial<UserProfile>): UserProfile {
  const role: UserRole = raw.role === "admin" ? "admin" : "student";
  const base = role === "admin" ? DEMO_ADMIN : DEMO_STUDENT;

  return {
    ...base,
    ...raw,
    role,
    avatarUrl: sanitizeAvatarUrl(raw.avatarUrl),
    goldCoins: typeof raw.goldCoins === "number" ? raw.goldCoins : base.goldCoins,
    equippedCharacterId: raw.equippedCharacterId || "aria-vanguard",
    unlockedCharacterIds:
      Array.isArray(raw.unlockedCharacterIds) && raw.unlockedCharacterIds.length > 0
        ? raw.unlockedCharacterIds
        : ["aria-vanguard"],
    hasCompletedOnboarding:
      typeof raw.hasCompletedOnboarding === "boolean" ? raw.hasCompletedOnboarding : true,
  };
}

export const GUEST_PROGRESS_KEY = "learnescape_guest_progress_v1";
export const GUEST_MERGED_NOTICE_KEY = "learnescape_guest_merged_v1";

export interface GuestProgressRecord {
  coins: number;
  xp: number;
  escapesCompleted: number;
  completedRoomIds: string[];
}

export function isFirebaseClientConfigured(): boolean {
  return Boolean(
    typeof process !== "undefined" &&
      process.env?.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env?.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
  );
}

export function recordGuestEscapeReward(coins: number, xp: number, roomId?: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(GUEST_PROGRESS_KEY);
    const current: GuestProgressRecord = raw
      ? JSON.parse(raw)
      : { coins: 0, xp: 0, escapesCompleted: 0, completedRoomIds: [] };
    current.coins += Math.max(0, coins);
    current.xp += Math.max(0, xp);
    if (roomId && !current.completedRoomIds.includes(roomId)) {
      current.completedRoomIds.push(roomId);
      current.escapesCompleted += 1;
    }
    localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(current));
  } catch {
    // ignore
  }
}

function consumeGuestProgressForProfile(profile: UserProfile): UserProfile {
  if (typeof window === "undefined" || profile.username.startsWith("guest_")) {
    return profile;
  }
  try {
    const raw = localStorage.getItem(GUEST_PROGRESS_KEY);
    if (!raw) return profile;
    const guest = JSON.parse(raw) as GuestProgressRecord;
    localStorage.removeItem(GUEST_PROGRESS_KEY);
    if (guest.coins > 0 || guest.xp > 0 || guest.escapesCompleted > 0) {
      localStorage.setItem(GUEST_MERGED_NOTICE_KEY, String(guest.coins));
      return {
        ...profile,
        goldCoins: profile.goldCoins + (guest.coins || 0),
        xpPoints: profile.xpPoints + (guest.xp || 0),
        escapesCompleted: (profile.escapesCompleted || 0) + (guest.escapesCompleted || 0),
      };
    }
  } catch {
    // ignore
  }
  return profile;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const saved = localStorage.getItem("l2s_active_user");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Partial<UserProfile>;
        if (typeof parsed.sessionExpiresAt === "number" && Date.now() > parsed.sessionExpiresAt) {
          localStorage.removeItem("l2s_active_user");
          setUser(null);
        } else {
          setUser(normalizeUser(parsed));
        }
      } catch {
        localStorage.removeItem("l2s_active_user");
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setIsLoading(false);
  }, []);

  const saveUser = useCallback((u: UserProfile | null) => {
    const finalUser = u
      ? normalizeUser({
          ...u,
          sessionExpiresAt: u.sessionExpiresAt ?? Date.now() + 12 * 3600 * 1000,
        })
      : null;
    setUser(finalUser);
    if (finalUser) {
      localStorage.setItem("l2s_active_user", JSON.stringify(finalUser));
    } else {
      localStorage.removeItem("l2s_active_user");
    }
  }, []);

  const loginAsDemoStudent = useCallback(() => saveUser(DEMO_STUDENT), [saveUser]);
  const loginAsDemoAdmin = useCallback(() => saveUser(DEMO_ADMIN), [saveUser]);

  const loginAsCustom = (profile: Partial<UserProfile>) => {
    const role: UserRole = profile.role === "admin" ? "admin" : "student";
    const newUser: UserProfile = consumeGuestProgressForProfile(
      normalizeUser({
        id: "user-" + Date.now(),
        role,
        goldCoins: 500,
        xpPoints: 0,
        streakDays: 1,
        syllabusMasteryPercentage: 0,
        rankTier: "নবীন অভিযাত্রী",
        unlockedCharacterIds: ["aria-vanguard"],
        equippedCharacterId: "aria-vanguard",
        hasCompletedOnboarding: profile.hasCompletedOnboarding ?? true,
        ...profile,
      })
    );
    saveUser(newUser);
  };

  const registerAccount = ({
    email,
    password,
    role,
    isUnder13 = false,
    parentalConsentAccepted = false,
  }: {
    email: string;
    password: string;
    role: UserRole;
    isUnder13?: boolean;
    parentalConsentAccepted?: boolean;
  }): AuthResult => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }
    if (isUnder13 && !parentalConsentAccepted) {
      return { ok: false, error: "Parental consent is required for learners under 13." };
    }
    const storeRaw = localStorage.getItem("l2s_registered_accounts");
    const accounts: Record<string, StoredAccountRecord> = storeRaw ? JSON.parse(storeRaw) : {};

    if (accounts[normalizedEmail]) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const handlePrefix = normalizedEmail.split("@")[0].replace(/[^a-z0-9_]/gi, "_").slice(0, 14) || "scholar";
    const rawNewUser = normalizeUser({
      id: "usr-" + Date.now(),
      role,
      email: normalizedEmail,
      username: handlePrefix,
      fullName: handlePrefix,
      institution: "স্ব-শিক্ষার্থী",
      academicLevel: "Class 9",
      goldCoins: 500,
      xpPoints: 0,
      streakDays: 1,
      syllabusMasteryPercentage: 0,
      rankTier: "নবীন অভিযাত্রী",
      unlockedCharacterIds: ["aria-vanguard"],
      equippedCharacterId: "aria-vanguard",
      isUnder13,
      parentalConsentAccepted: isUnder13 ? parentalConsentAccepted : true,
      hasCompletedOnboarding: false,
    });
    const newUser = consumeGuestProgressForProfile(rawNewUser);

    const salt = generateSalt();
    accounts[normalizedEmail] = {
      salt,
      passwordHash: deriveSaltedCredentialDigest(salt, password),
      profile: newUser,
    };
    localStorage.setItem("l2s_registered_accounts", JSON.stringify(accounts));
    saveUser(newUser);
    return { ok: true, user: newUser };
  };

  const loginWithEmail = (email: string, password: string): AuthResult => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (!password) {
      return { ok: false, error: "Please enter your password." };
    }

    const storeRaw = localStorage.getItem("l2s_registered_accounts");
    const accounts: Record<string, StoredAccountRecord> = storeRaw ? JSON.parse(storeRaw) : {};
    const record = accounts[normalizedEmail];
    if (!record) {
      return { ok: false, error: "No account found for this email. Sign up or use a demo account." };
    }

    let valid = false;
    if (record.salt && record.passwordHash) {
      valid = deriveSaltedCredentialDigest(record.salt, password) === record.passwordHash;
    } else if (record.password) {
      // One-time transparent migration from legacy plaintext entry
      valid = record.password === password;
      if (valid) {
        const salt = generateSalt();
        accounts[normalizedEmail] = {
          salt,
          passwordHash: deriveSaltedCredentialDigest(salt, password),
          profile: record.profile,
        };
      }
    }

    if (!valid) {
      return { ok: false, error: "Incorrect password. Please try again." };
    }

    const mergedProfile = consumeGuestProgressForProfile(record.profile);
    if (mergedProfile !== record.profile) {
      accounts[normalizedEmail].profile = mergedProfile;
    }
    localStorage.setItem("l2s_registered_accounts", JSON.stringify(accounts));
    saveUser(mergedProfile);
    return { ok: true, user: mergedProfile };
  };

  const loginWithGoogleFirebase = async (): Promise<AuthResult> => {
    const res = await signInWithGoogleFirebase();
    if (!res.ok) {
      const code = res.code || "";
      const friendly =
        code.includes("operation-not-allowed") || code.includes("configuration-not-found")
          ? "Firebase Console Google OAuth provider is not enabled yet (requires Console toggle). Use Email or Guest mode below."
          : code.includes("unauthorized-domain")
          ? "Domain not added to Firebase Console Authorized Domains yet. Use learnescape-4c2c1.web.app or Email/Guest below."
          : res.error || "Google Sign-In failed.";
      return { ok: false, error: friendly };
    }
    const email = (res.email || `${res.uid}@firebase.learnescape`).toLowerCase();
    const prefix =
      (email.split("@")[0] || "scholar").replace(/[^a-z0-9_]/gi, "_").slice(0, 14) || "scholar";
    const profile = consumeGuestProgressForProfile(
      normalizeUser({
        id: res.uid || "fb-" + Date.now(),
        role: email === "contactsandipta@gmail.com" ? "admin" : "student",
        email,
        username: prefix,
        fullName: res.displayName || prefix,
        institution: "স্ব-শিক্ষার্থী",
        academicLevel: "Class 9",
        goldCoins: 500,
        xpPoints: 0,
        streakDays: 1,
        syllabusMasteryPercentage: 0,
        rankTier: "নবীন অভিযাত্রী",
        unlockedCharacterIds: ["aria-vanguard"],
        equippedCharacterId: "aria-vanguard",
        hasCompletedOnboarding: email === "contactsandipta@gmail.com",
      })
    );
    saveUser(profile);
    return { ok: true, user: profile };
  };

  const logout = () => {
    void signOutFirebase();
    saveUser(null);
  };

  const deleteAccount = () => {
    void deleteFirebaseAuthUser();
    void signOutFirebase();
    if (typeof window !== "undefined") {
      try {
        if (user?.email) {
          const storeRaw = localStorage.getItem("l2s_registered_accounts");
          if (storeRaw) {
            const accounts: Record<string, StoredAccountRecord> = JSON.parse(storeRaw);
            delete accounts[user.email.toLowerCase()];
            localStorage.setItem("l2s_registered_accounts", JSON.stringify(accounts));
          }
        }
        localStorage.removeItem("learnescape_real_memory_v1");
        localStorage.removeItem("learnescape_cohort_pilot_records_v1");
        localStorage.removeItem(GUEST_PROGRESS_KEY);
        localStorage.removeItem(GUEST_MERGED_NOTICE_KEY);
      } catch {}
    }
    saveUser(null);
  };

  const updateUser = (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = normalizeUser({ ...user, ...updates });
    saveUser(updated);
    if (updated.email) {
      try {
        const storeRaw = localStorage.getItem("l2s_registered_accounts");
        if (storeRaw) {
          const accounts = JSON.parse(storeRaw);
          if (accounts[updated.email.toLowerCase()]) {
            accounts[updated.email.toLowerCase()].profile = updated;
            localStorage.setItem("l2s_registered_accounts", JSON.stringify(accounts));
          }
        }
      } catch {}
    }
  };

  const addReward = (
    xp: number,
    coins: number,
    masteryBoost = 0,
    completedIncrement = 0
  ) => {
    if (!user) {
      recordGuestEscapeReward(coins, xp, completedIncrement > 0 ? "phy-c9-ch01" : undefined);
      return;
    }
    if (user.username.startsWith("guest_")) {
      recordGuestEscapeReward(coins, xp, completedIncrement > 0 ? "phy-c9-ch01" : undefined);
    }
    const equipped = getCharacterById(user.equippedCharacterId);
    const coinMultiplier = 1 + (equipped.bonusCoinPct || 0) / 100;
    const totalCoins = Math.round(coins * coinMultiplier);

    const newXp = user.xpPoints + xp;
    let rankTier = user.rankTier;
    if (newXp >= 15000) rankTier = "Grandmaster";
    else if (newXp >= 9000) rankTier = "Platinum Master";
    else if (newXp >= 4500) rankTier = "Gold Tactician";
    else if (newXp >= 2000) rankTier = "Silver Scholar";

    saveUser({
      ...user,
      xpPoints: newXp,
      goldCoins: user.goldCoins + totalCoins,
      rankTier,
      syllabusMasteryPercentage: Math.min(100, user.syllabusMasteryPercentage + masteryBoost),
      escapesCompleted: (user.escapesCompleted || 0) + completedIncrement,
    });
  };

  const buyCharacter = (characterId: string, price: number): boolean => {
    if (!user) return false;
    if (user.unlockedCharacterIds.includes(characterId)) {
      saveUser({ ...user, equippedCharacterId: characterId });
      return true;
    }
    if (user.goldCoins < price) return false;

    saveUser({
      ...user,
      goldCoins: user.goldCoins - price,
      unlockedCharacterIds: [...user.unlockedCharacterIds, characterId],
      equippedCharacterId: characterId,
    });
    return true;
  };

  const equipCharacter = (characterId: string) => {
    if (!user) return;
    const unlocked = user.unlockedCharacterIds.includes(characterId)
      ? user.unlockedCharacterIds
      : [...user.unlockedCharacterIds, characterId];
    saveUser({ ...user, unlockedCharacterIds: unlocked, equippedCharacterId: characterId });
  };

  const isSuperAdmin = user?.email === "contactsandipta@gmail.com" || user?.role === "admin";
  // Static export uses browser session state until Firebase Console OAuth + server custom claims are bound.
  const isServerAuthorizedAdmin = false;

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        loginAsDemoStudent,
        loginAsDemoAdmin,
        loginAsCustom,
        registerAccount,
        loginWithEmail,
        loginWithGoogleFirebase,
        logout,
        deleteAccount,
        updateUser,
        addReward,
        buyCharacter,
        equipCharacter,
        isSuperAdmin,
        isServerAuthorizedAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
