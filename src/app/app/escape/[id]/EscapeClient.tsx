"use client";

import React, { Suspense, useMemo } from "react";
import Link from "next/link";
import { notFound, useSearchParams } from "next/navigation";
import {
  getEscapeRoomById,
  generateCustomEscapeRoom,
  enrichEscapeRoomFromAdaptiveEngine,
} from "@/lib/escape-room-generator";
import { getCustomSavedGameById } from "@/lib/level-blueprint";
import { loadLearnerMemory } from "@/lib/learner-memory";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { EscapeRoomCanvas } from "@/components/game/EscapeRoomCanvas";
import { RouteGuard } from "@/components/auth/RouteGuard";

function EscapeRoomContent({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { language } = useLanguage();
  const isCustom = searchParams.get("custom") === "true";
  const customId = searchParams.get("customId");
  const sourceName = searchParams.get("source") || "Uploaded Textbook Excerpt.pdf";

  const isGuestSession = !user || user.username.startsWith("guest_");

  const room = useMemo(() => {
    if (customId) {
      const saved = getCustomSavedGameById(customId);
      if (saved) return saved.room;
    }
    let base = getEscapeRoomById(id);
    if (!base && isCustom) {
      base = generateCustomEscapeRoom(sourceName, "Applied Physics & Kinematics");
    }
    if (!base) {
      base = getEscapeRoomById("phy-c9-ch01");
    }
    if (!base) return null;
    if (base.sourceType === "custom_upload") {
      return base;
    }

    const memory = loadLearnerMemory(false);
    return enrichEscapeRoomFromAdaptiveEngine(base, memory);
  }, [id, isCustom, customId, sourceName]);

  if (!room) {
    return notFound();
  }

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden">
      {isGuestSession && (
        <div className="shrink-0 bg-primary/15 border-b border-primary/30 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 z-50">
          <span className="text-foreground font-medium">
            {language === "bn"
              ? "অতিথি মোড: আপনার অর্জিত কয়েন ও পয়েন্ট সংরক্ষণ করতে চাইলে পরে ফ্রি সাইন আপ করুন।"
              : "Guest trial mode: sign up afterwards to permanently keep the coins and XP you earn."}
          </span>
          <Link
            href="/signup"
            className="px-3 py-1 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
          >
            {language === "bn" ? "ফ্রি সাইন আপ" : "Sign up free"}
          </Link>
        </div>
      )}
      <div className="flex-1 min-h-0">
        <EscapeRoomCanvas room={room} />
      </div>
    </div>
  );
}

export function EscapeClient({ id }: { id: string }) {
  const { user } = useAuth();
  // Allow anyone (including logged-out visitors) to try Class 9 Physics Chapter 1 cleanly
  if (id === "phy-c9-ch01" && !user) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        }
      >
        <EscapeRoomContent id={id} />
      </Suspense>
    );
  }

  return (
    <RouteGuard allowedRoles={["student", "admin"]}>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        }
      >
        <EscapeRoomContent id={id} />
      </Suspense>
    </RouteGuard>
  );
}
