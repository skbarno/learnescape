"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { GeneratedEscapeRoom } from "@/lib/escape-room-generator";
import { ScienceLabGame3D } from "@/components/game3d/ScienceLabGame3D";

interface EscapeRoomCanvasProps {
  room: GeneratedEscapeRoom;
}

export const EscapeRoomCanvas: React.FC<EscapeRoomCanvasProps> = ({ room }) => {
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  const codeParam = searchParams.get("code") || "924810";
  const resolvedMode =
    modeParam === "coop"
      ? "coop"
      : modeParam === "race" || modeParam === "multiplayer"
      ? "race"
      : "solo";

  return (
    <ScienceLabGame3D
      room={room}
      initialMultiplayer={modeParam === "multiplayer" || modeParam === "race" || modeParam === "coop"}
      initialMode={resolvedMode}
      roomCode={codeParam}
    />
  );
};
