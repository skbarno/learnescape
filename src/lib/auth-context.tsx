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
  avatarUrl: "https://avatar.vercel.sh/tanvir_09?text=TA",
  friendsCount: 19,
  escapesCompleted: 34,
};

export const DEMO_TEACHER: UserProfile = {
  id: "rafiqul-teacher-uuid",
  role: "teacher",
  username: "rafiqul_physics",
  fullName: "Master Rafiqul Islam",
  institution: "Motijheel Ideal School & College",
  academicLevel: "Class 9 & 10 Senior Instructor",
  curriculumType: "NCTB Curriculum",
  rankTier: "Grandmaster",
  streakDays: 45,
  xpPoints: 12400,
  goldCoins: 8400,
  equippedCharacterId: "kaelen-warden",
  unlockedCharacterIds: ["aria-vanguard", "tanvir-striker", "nyx-cipher", "kaelen-warden"],
  syllabusMasteryPercentage: 100,
  avatarUrl: "https://avatar.vercel.sh/rafiqul_physics?text=RI",
  email: "rafiqul.ideal@gmail.com",
};

export const DEMO_ADMIN: UserProfile = {
  id: "sandipta-admin-uuid",
  role: "admin",
  username: "sandipta",
  fullName: "Sandipta Karmakar Barno",
  institution: "Learnescape Core Architecture",
  academicLevel: "System Super Admin",
  curriculumType: "Global & NCTB Class 1 to 12",
  rankTier: "Grandmaster",
  streakDays: 180,
  xpPoints: 99999,
  goldCoins: 50000,
  equippedCharacterId: "solaris-apex",
  unlockedCharacterIds: [
    "aria-vanguard",
    "tanvir-striker",
    "nyx-cipher",
    "kaelen-warden",
    "solaris-apex",
  ],
  syllabusMasteryPercentage: 100,
  avatarUrl: "https://avatar.vercel.sh/sandipta?text=SB",
  email: "contactsandipta@gmail.com",
};

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  loginAsDemoStudent: () => void;
  loginAsDemoTeacher: () => void;
  loginAsDemoAdmin: () => void;
  loginAsCustom: (profile: Partial<UserProfile>) => void;
  logout: () => void;
  updateUser: (updates: Partial<UserProfile>) => void;
  addReward: (xp: number, coins: number, masteryBoost?: number, completedIncrement?: number) => void;
  buyCharacter: (characterId: string, price: number) => boolean;
  equipCharacter: (characterId: string) => void;
  isSuperAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: DEMO_STUDENT,
  isLoading: false,
  loginAsDemoStudent: () => {},
  loginAsDemoTeacher: () => {},
  loginAsDemoAdmin: () => {},
  loginAsCustom: () => {},
  logout: () => {},
  updateUser: () => {},
  addReward: () => {},
  buyCharacter: () => false,
  equipCharacter: () => {},
  isSuperAdmin: false,
});

function normalizeUser(raw: Partial<UserProfile>): UserProfile {
  return {
    ...DEMO_STUDENT,
    ...raw,
    goldCoins: typeof raw.goldCoins === "number" ? raw.goldCoins : DEMO_STUDENT.goldCoins,
    equippedCharacterId: raw.equippedCharacterId || "aria-vanguard",
    unlockedCharacterIds:
      Array.isArray(raw.unlockedCharacterIds) && raw.unlockedCharacterIds.length > 0
        ? raw.unlockedCharacterIds
        : ["aria-vanguard"],
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(DEMO_STUDENT);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const saved = localStorage.getItem("l2s_active_user");
    if (saved) {
      try {
        setUser(normalizeUser(JSON.parse(saved)));
      } catch {
        setUser(DEMO_STUDENT);
      }
    } else {
      setUser(DEMO_STUDENT);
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
    const newUser: UserProfile = normalizeUser({
      ...DEMO_STUDENT,
      id: "user-" + Date.now(),
      goldCoins: 500,
      unlockedCharacterIds: ["aria-vanguard"],
      equippedCharacterId: "aria-vanguard",
      ...profile,
    });
    saveUser(newUser);
  };

  const logout = () => saveUser(null);

  const updateUser = (updates: Partial<UserProfile>) => {
    if (!user) return;
    saveUser({ ...user, ...updates });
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
      escapesCompleted: (user.escapesCompleted || 34) + completedIncrement,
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
