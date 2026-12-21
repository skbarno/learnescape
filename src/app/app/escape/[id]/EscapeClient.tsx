"use client";

import React, { Suspense } from "react";
import { notFound, useSearchParams } from "next/navigation";
import { getEscapeRoomById, generateCustomEscapeRoom } from "@/lib/escape-room-generator";
import { EscapeRoomCanvas } from "@/components/game/EscapeRoomCanvas";
import { RouteGuard } from "@/components/auth/RouteGuard";

function EscapeRoomContent({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const isCustom = searchParams.get("custom") === "true";
  const sourceName = searchParams.get("source") || "Uploaded Textbook Excerpt.pdf";

  let room = getEscapeRoomById(id);

  if (!room && isCustom) {
    room = generateCustomEscapeRoom(sourceName, "Applied Mechanics & Kinematics");
  }

  // Fallback to default Chapter 2 if ID not matched
  if (!room) {
    room = getEscapeRoomById("phy-c10-ch02");
  }

  if (!room) {
    return notFound();
  }

  return <EscapeRoomCanvas room={room} />;
}

export function EscapeClient({ id }: { id: string }) {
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
