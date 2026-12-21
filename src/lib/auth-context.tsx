"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { getCharacterById } from "./characters";

export type UserRole = "student" | "teacher" | "admin";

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
  friendsCount?: number;
  escapesCompleted?: number;
  hasCompletedOnboarding?: boolean;
  preferredLanguage?: "en" | "bn";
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
  preferredLanguage: "en",
};

export const DEMO_TEACHER: UserProfile = {
  id: "rafiqul-teacher-uuid",
  role: "teacher",
  username: "rafiqul_physics",
  fullName: "Master Rafiqul Islam",
  institution: "Motijheel Ideal School & College",
  academicLevel: "Class 9 & 10 Senior Instructor",
  curriculumType: "NCTB Curriculum",
  rankTier: "Faculty Lead",
  streakDays: 45,
  xpPoints: 12400,
  goldCoins: 8400,
  equippedCharacterId: "nyx-cipher",
  unlockedCharacterIds: ["aria-vanguard", "tanvir-striker", "nyx-cipher"],
  syllabusMasteryPercentage: 100,
  avatarUrl: "",
  email: "rafiqul.ideal@gmail.com",
  hasCompletedOnboarding: true,
  preferredLanguage: "en",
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
  loginAsDemoTeacher: () => void;
  loginAsDemoAdmin: () => void;
  loginAsCustom: (profile: Partial<UserProfile>) => void;
  registerAccount: (input: { email: string; password: string; role: UserRole }) => AuthResult;
  loginWithEmail: (email: string, password: string) => AuthResult;
  logout: () => void;
  updateUser: (updates: Partial<UserProfile>) => void;
  addReward: (xp: number, coins: number, masteryBoost?: number, completedIncrement?: number) => void;
  buyCharacter: (characterId: string, price: number) => boolean;
  equipCharacter: (characterId: string) => void;
  isSuperAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  loginAsDemoStudent: () => {},
  loginAsDemoTeacher: () => {},
  loginAsDemoAdmin: () => {},
  loginAsCustom: () => {},
  registerAccount: () => ({ ok: false }),
  loginWithEmail: () => ({ ok: false }),
  logout: () => {},
  updateUser: () => {},
  addReward: () => {},
  buyCharacter: () => false,
  equipCharacter: () => {},
  isSuperAdmin: false,
});

function sanitizeAvatarUrl(url?: string): string {
  if (!url) return "";
  if (url.includes("avatar.vercel.sh")) return "";
  return url;
}

function normalizeUser(raw: Partial<UserProfile>): UserProfile {
  const role: UserRole = raw.role || "student";
  const base =
    role === "admin" ? DEMO_ADMIN : role === "teacher" ? DEMO_TEACHER : DEMO_STUDENT;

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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const saved = localStorage.getItem("l2s_active_user");
    if (saved) {
      try {
        setUser(normalizeUser(JSON.parse(saved)));
      } catch {
        localStorage.removeItem("l2s_active_user");
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setIsLoading(false);
  }, []);

  const saveUser = (u: UserProfile | null) => {
    const finalUser = u ? normalizeUser(u) : null;
    setUser(finalUser);
    if (finalUser) {
      localStorage.setItem("l2s_active_user", JSON.stringify(finalUser));
    } else {
      localStorage.removeItem("l2s_active_user");
    }
  };

  const loginAsDemoStudent = () => saveUser(DEMO_STUDENT);
  const loginAsDemoTeacher = () => saveUser(DEMO_TEACHER);
  const loginAsDemoAdmin = () => saveUser(DEMO_ADMIN);

  const loginAsCustom = (profile: Partial<UserProfile>) => {
    const role: UserRole = profile.role || "student";
    const newUser: UserProfile = normalizeUser({
      id: "user-" + Date.now(),
      role,
      goldCoins: 500,
      xpPoints: 0,
      streakDays: 1,
      syllabusMasteryPercentage: 0,
      rankTier: role === "teacher" ? "Faculty Lead" : "Bronze Explorer",
      unlockedCharacterIds: ["aria-vanguard"],
      equippedCharacterId: "aria-vanguard",
      hasCompletedOnboarding: profile.hasCompletedOnboarding ?? true,
      ...profile,
    });
    saveUser(newUser);
  };

  const registerAccount = ({
    email,
    password,
    role,
  }: {
    email: string;
    password: string;
    role: UserRole;
  }): AuthResult => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }
    const storeRaw = localStorage.getItem("l2s_registered_accounts");
    const accounts: Record<string, { password: string; profile: UserProfile }> = storeRaw
      ? JSON.parse(storeRaw)
      : {};

    if (accounts[normalizedEmail]) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const handlePrefix = normalizedEmail.split("@")[0].replace(/[^a-z0-9_]/gi, "_").slice(0, 14) || "scholar";
    const newUser = normalizeUser({
      id: "usr-" + Date.now(),
      role,
      email: normalizedEmail,
      username: handlePrefix,
      fullName: handlePrefix,
      institution: role === "teacher" ? "Partner School" : "Self-Learner",
      academicLevel: role === "teacher" ? "Instructor" : "Class 10",
      goldCoins: 500,
      xpPoints: 0,
      streakDays: 1,
      syllabusMasteryPercentage: 0,
      rankTier: role === "teacher" ? "Faculty Lead" : "Bronze Explorer",
      unlockedCharacterIds: ["aria-vanguard"],
      equippedCharacterId: "aria-vanguard",
      hasCompletedOnboarding: false,
    });

    accounts[normalizedEmail] = { password, profile: newUser };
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
    const accounts: Record<string, { password: string; profile: UserProfile }> = storeRaw
      ? JSON.parse(storeRaw)
      : {};
    const record = accounts[normalizedEmail];
    if (!record) {
      return { ok: false, error: "No account found for this email. Sign up or use a demo account." };
    }
    if (record.password !== password) {
      return { ok: false, error: "Incorrect password. Please try again." };
    }

    saveUser(record.profile);
    return { ok: true, user: record.profile };
  };

  const logout = () => saveUser(null);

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
    if (!user) return;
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
    if (!user.unlockedCharacterIds.includes(characterId)) return;
    saveUser({ ...user, equippedCharacterId: characterId });
  };

  const isSuperAdmin = user?.email === "contactsandipta@gmail.com" || user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        loginAsDemoStudent,
        loginAsDemoTeacher,
        loginAsDemoAdmin,
        loginAsCustom,
        registerAccount,
        loginWithEmail,
        logout,
        updateUser,
        addReward,
        buyCharacter,
        equipCharacter,
        isSuperAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
