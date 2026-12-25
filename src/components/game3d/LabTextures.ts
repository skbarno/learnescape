"use client";

import * as THREE from "three";

/**
 * Generates high-resolution, readable educational textures for the Physics Ch. 1 Science Lab:
 * - Interactive Whiteboard (Physical quantities -> SI Units diagram & solved banner)
 * - 3 Wall Posters (SI Fundamental Units, Vernier Constant, Screw Gauge & Zero Error)
 * - Computer Terminal Monitor (Online prompt vs Authenticated Emerald State)
 * - Overhead Exit Door 6-Digit LED Security Display
 */

export function createWhiteboardTexture(solved: boolean, customHeading?: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = solved ? "#d1fae5" : "#d9e4e1";
    ctx.fillRect(0, 0, 1024, 512);

    // Header strip
    ctx.fillStyle = solved ? "#059669" : "#0f766e";
    ctx.fillRect(0, 0, 1024, 82);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px Poppins, sans-serif";
    ctx.fillText(
      solved
        ? "STATION 1 SOLVED  |  SECURITY CODE DIGIT UNLOCKED"
        : customHeading
        ? customHeading.slice(0, 44)
        : "STATION 1: PHYSICAL QUANTITIES & SI UNITS",
      36,
      54
    );

    if (customHeading) {
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 30px Poppins, sans-serif";
      ctx.fillText("CUSTOM AI ESCAPE CHALLENGE", 52, 165);
      ctx.fillStyle = "#334155";
      ctx.font = "24px Poppins, sans-serif";
      ctx.fillText(customHeading.slice(0, 56), 52, 225);
      ctx.fillStyle = solved ? "#059669" : "#0284c7";
      ctx.font = "bold 26px Poppins, sans-serif";
      ctx.fillText(
        solved ? "Status: Verified & Unlocked" : "Approach and press [E] to solve Station 1",
        52,
        305
      );
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    // Grid lines
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    for (let y = 135; y < 450; y += 72) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(984, y);
      ctx.stroke();
    }

    const rows = [
      ["Length (দৈর্ঘ্য)", "Meter (m)", "[L]"],
      ["Mass (ভর)", "Kilogram (kg)", "[M]"],
      ["Time (সময়)", "Second (s)", "[T]"],
      ["Electric Current (তড়িৎ প্রবাহ)", "Ampere (A)", "[I]"],
    ];

    ctx.font = "bold 28px Poppins, sans-serif";
    rows.forEach(([q, u, dim], i) => {
      const y = 122 + i * 72;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(q, 52, y);
      ctx.fillStyle = solved ? "#047857" : "#0284c7";
      ctx.fillText(solved ? `->  ${u}` : "->  [ ? ]", 540, y);
      ctx.fillStyle = "#64748b";
      ctx.fillText(dim, 860, y);
    });

    ctx.fillStyle = solved ? "#059669" : "#475569";
    ctx.font = "600 22px Poppins, sans-serif";
    ctx.fillText("Ref: NCTB Physics Class 9-10 (2026 Edition), pp. 6-10", 48, 476);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMonitorTexture(solved: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 432;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = solved ? "#042f2e" : "#09111e";
    ctx.fillRect(0, 0, 768, 432);

    ctx.strokeStyle = solved ? "#10b981" : "#38bdf8";
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, 736, 400);

    ctx.fillStyle = solved ? "#34d399" : "#38bdf8";
    ctx.font = "bold 30px monospace";
    ctx.fillText(
      solved ? "TERMINAL AUTHENTICATED [ CODE: 9 ]" : "LAB SECURITY TERMINAL // LOCKED",
      44,
      78
    );

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "22px monospace";
    if (solved) {
      ctx.fillText("> Room 3 Corridor Laser: DISABLED", 44, 154);
      ctx.fillText("> Multi-Statement & Stem MCQs: PASSED", 44, 198);
      ctx.fillText("> Proceed to Control Room & Vault", 44, 242);
    } else {
      ctx.fillText("> Challenge: NCTB Multi-Statement MCQ", 44, 154);
      ctx.fillText("> Verify Fundamental vs Derived Units", 44, 198);
      ctx.fillText("> Press [E] or Tap to Authenticate...", 44, 242);
    }

    // Mini bar visualizer
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = solved ? "#10b981" : i % 2 === 0 ? "#0ea5e9" : "#1e293b";
      ctx.fillRect(48 + i * 56, 300, 40, 26 + ((i * 19) % 60));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPosterTexture(kind: "poster_si" | "poster_vernier" | "poster_screw"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f4f7f5";
    ctx.fillRect(0, 0, 512, 640);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 624);

    ctx.fillStyle = kind === "poster_si" ? "#0f766e" : kind === "poster_vernier" ? "#0369a1" : "#b45309";
    ctx.fillRect(20, 20, 472, 92);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px Poppins, sans-serif";
    const title =
      kind === "poster_si"
        ? "7 SI BASE QUANTITIES"
        : kind === "poster_vernier"
        ? "VERNIER CALIPER"
        : "MICROMETER SCREW";
    ctx.fillText(title, 42, 76);

    ctx.fillStyle = "#0f172a";
    if (kind === "poster_si") {
      const items = [
        "1. Length       -> Meter (m)",
        "2. Mass         -> Kilogram (kg)",
        "3. Time         -> Second (s)",
        "4. Current      -> Ampere (A)",
        "5. Temperature  -> Kelvin (K)",
        "6. Amount       -> Mole (mol)",
        "7. Luminosity   -> Candela (cd)",
      ];
      ctx.font = "600 24px monospace";
      items.forEach((line, idx) => ctx.fillText(line, 36, 175 + idx * 54));
      ctx.fillStyle = "#0f766e";
      ctx.font = "bold 22px monospace";
      ctx.fillText("Force: F = ma  [M L T^-2]", 36, 578);
    } else if (kind === "poster_vernier") {
      // Draw stylized caliper schematic
      ctx.fillStyle = "#334155";
      ctx.fillRect(50, 210, 410, 38);
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(145, 252, 160, 34);
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i <= 10; i++) {
        ctx.fillRect(70 + i * 36, 210, 3, i % 5 === 0 ? 22 : 12);
      }
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 26px monospace";
      ctx.fillText("VC = s / n = 0.01 cm", 46, 355);
      ctx.font = "22px monospace";
      ctx.fillText("Length L = M + (V x VC)", 46, 410);
      ctx.fillText("Subtract zero error (±e)", 46, 456);
      ctx.fillStyle = "#0369a1";
      ctx.fillText("NCTB Physics Ch. 1 (p. 21)", 46, 565);
    } else {
      // Draw micrometer screw schematic
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(165, 240, 62, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.fillStyle = "#d97706";
      ctx.fillRect(225, 215, 210, 50);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 24px monospace";
      ctx.fillText("LC = Pitch / N_div", 46, 355);
      ctx.font = "22px monospace";
      ctx.fillText("Pitch = 0.5 mm, N = 50", 46, 405);
      ctx.fillText("LC = 0.01 mm", 46, 450);
      ctx.fillText("D = LR + CSR x LC - (±e)", 46, 495);
      ctx.fillStyle = "#b45309";
      ctx.fillText("NCTB Physics Ch. 1 (p. 24)", 46, 565);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDoorCodeBannerTexture(
  digits: (string | null)[]
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0b1312";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 1004, 236);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 28px monospace";
    ctx.fillText(`SECURITY VAULT EXIT CODE  |  ${digits.length} STATIONS`, 156, 58);

    const stepW = digits.length <= 4 ? 190 : 144;
    const startX = Math.max(60, Math.round((1024 - digits.length * stepW) / 2) + 18);
    digits.forEach((d, idx) => {
      const bx = startX + idx * stepW;
      const by = 92;
      ctx.fillStyle = d ? "#064e3b" : "#1e293b";
      ctx.fillRect(bx, by, 114, 122);
      ctx.strokeStyle = d ? "#34d399" : "#475569";
      ctx.lineWidth = 4;
      ctx.strokeRect(bx, by, 114, 122);

      ctx.fillStyle = d ? "#34d399" : "#64748b";
      ctx.font = "bold 68px monospace";
      ctx.fillText(d || "*", bx + 36, by + 84);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
