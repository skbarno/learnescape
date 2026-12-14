"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { GeneratedEscapeRoom } from "@/lib/escape-room-generator";
import { ArenaGame3D } from "@/components/game3d/ArenaGame3D";

interface EscapeRoomCanvasProps {
  room: GeneratedEscapeRoom;
}

export const EscapeRoomCanvas: React.FC<EscapeRoomCanvasProps> = ({ room }) => {
  const searchParams = useSearchParams();
  const arenaParam = searchParams.get("arena") as
    | "orbital"
    | "alchemy"
    | "labyrinth"
    | "citadel"
    | null;
  const modeParam = searchParams.get("mode");
  const codeParam = searchParams.get("code") || "924810";

  return (
    <ArenaGame3D
      room={room}
      initialArenaType={arenaParam || undefined}
      initialMultiplayer={modeParam === "multiplayer"}
      roomCode={codeParam}
    />
  );
};
