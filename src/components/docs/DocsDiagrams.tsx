"use client";

import React from "react";

interface DocsDiagramsProps {
  editable?: boolean;
  architectureNote?: string;
  dataFlowNote?: string;
  onUpdateArchitectureNote?: (val: string) => void;
  onUpdateDataFlowNote?: (val: string) => void;
}

export function DocsDiagrams({
  editable = false,
  architectureNote = "Client UI -> Guardrail -> RAG (0.14) -> 4-Quadrant Engine -> Cloudflare Edge Gemini Proxy -> 5 MCP Servers",
  dataFlowNote = "NCTB/OpenStax/User PDF -> Bijoy OCR Check -> Unicode + LaTeX Chunks -> Vector Search -> 3D Station / Voice Guide -> Mastery + Pre/Post Gain",
  onUpdateArchitectureNote,
  onUpdateDataFlowNote,
}: DocsDiagramsProps) {
  return (
    <div className="space-y-6">
      {/* Diagram 1: System Architecture */}
      <div className="rounded-xl border border-border bg-card/60 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              System Architecture Topology (Static Edge + 9 Agents + Worker + 5 MCP Servers)
            </h3>
            <p className="text-xs text-muted-foreground">{architectureNote}</p>
          </div>
          <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
            Vector SVG (Print Ready)
          </span>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 920 270"
            className="w-full min-w-[680px] h-auto rounded-lg border border-border/70 bg-background/80 p-2"
            role="img"
            aria-label="Learnescape System Architecture Diagram"
          >
            <defs>
              <marker
                id="arrowArch"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#10b981" />
              </marker>
            </defs>

            {/* Layer 1: Client UI */}
            <rect x="20" y="25" width="185" height="220" rx="12" fill="rgba(16,185,129,0.09)" stroke="#10b981" strokeWidth="1.5" />
            <text x="112" y="50" textAnchor="middle" fill="#10b981" fontSize="12" fontWeight="700">1. Client App (Next.js Export)</text>
            <rect x="35" y="66" width="155" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="112" y="88" textAnchor="middle" fill="currentColor" fontSize="11">Public + /docs + Judge Routes</text>
            <rect x="35" y="112" width="155" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="112" y="134" textAnchor="middle" fill="currentColor" fontSize="11">Three.js 3D Escape Rooms</text>
            <rect x="35" y="158" width="155" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="112" y="180" textAnchor="middle" fill="currentColor" fontSize="11">KaTeX + Sathi Voice UI</text>
            <text x="112" y="226" textAnchor="middle" fill="#94a3b8" fontSize="10">Firebase Hosting CDN</text>

            {/* Arrow 1 -> 2 */}
            <line x1="205" y1="135" x2="245" y2="135" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowArch)" />

            {/* Layer 2: 9-Agent Pipeline */}
            <rect x="250" y="25" width="215" height="220" rx="12" fill="rgba(245,158,11,0.07)" stroke="#f59e0b" strokeWidth="1.5" />
            <text x="357" y="50" textAnchor="middle" fill="#f59e0b" fontSize="12" fontWeight="700">2. 9-Agent AI Core</text>
            <rect x="265" y="66" width="185" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="357" y="88" textAnchor="middle" fill="currentColor" fontSize="11">Guardrail + Profiler Agent</text>
            <rect x="265" y="112" width="185" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="357" y="134" textAnchor="middle" fill="currentColor" fontSize="11">Retriever RAG (0.14 Gate)</text>
            <rect x="265" y="158" width="185" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="357" y="180" textAnchor="middle" fill="currentColor" fontSize="11">4-Quad Bloom + Latency Engine</text>
            <text x="357" y="226" textAnchor="middle" fill="#94a3b8" fontSize="10">Deterministic + Zero-Cost Routing</text>

            {/* Arrow 2 -> 3 */}
            <line x1="465" y1="135" x2="505" y2="135" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowArch)" />

            {/* Layer 3: Cloudflare Edge Worker */}
            <rect x="510" y="25" width="190" height="220" rx="12" fill="rgba(56,189,248,0.08)" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="605" y="50" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">3. Cloudflare Edge Worker</text>
            <rect x="525" y="66" width="160" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="605" y="88" textAnchor="middle" fill="currentColor" fontSize="11">/ocr, /vision-grade, /tutor</text>
            <rect x="525" y="112" width="160" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="605" y="134" textAnchor="middle" fill="currentColor" fontSize="11">/tts (Bangla) &amp; /generate-game</text>
            <rect x="525" y="158" width="160" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="605" y="180" textAnchor="middle" fill="currentColor" fontSize="11">25 req/min + 300s Cache</text>
            <text x="605" y="226" textAnchor="middle" fill="#94a3b8" fontSize="10">GEMINI_API_KEY Secret Isolated</text>

            {/* Arrow 3 -> 4 */}
            <line x1="700" y1="135" x2="735" y2="135" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowArch)" />

            {/* Layer 4: Data & 5 MCP Servers */}
            <rect x="740" y="25" width="160" height="220" rx="12" fill="rgba(168,85,247,0.08)" stroke="#a855f7" strokeWidth="1.5" />
            <text x="820" y="50" textAnchor="middle" fill="#a855f7" fontSize="12" fontWeight="700">4. Data &amp; 5 MCPs</text>
            <rect x="753" y="66" width="134" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="820" y="88" textAnchor="middle" fill="currentColor" fontSize="10.5">NCTB + OpenStax RAG</text>
            <rect x="753" y="112" width="134" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="820" y="134" textAnchor="middle" fill="currentColor" fontSize="10.5">Firestore Multiplayer</text>
            <rect x="753" y="158" width="134" height="36" rx="8" fill="rgba(255,255,255,0.04)" stroke="#334155" />
            <text x="820" y="180" textAnchor="middle" fill="currentColor" fontSize="10.5">22 MCP Tools (mcp/*)</text>
            <text x="820" y="226" textAnchor="middle" fill="#94a3b8" fontSize="10">Verified &amp; Built</text>
          </svg>
        </div>

        {editable && onUpdateArchitectureNote && (
          <div className="pt-1">
            <label className="block text-[11px] font-medium text-muted-foreground mb-1">
              Edit Architecture Diagram Caption (Admin CMS):
            </label>
            <input
              type="text"
              value={architectureNote}
              onChange={(e) => onUpdateArchitectureNote(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-xs text-foreground"
            />
          </div>
        )}
      </div>

      {/* Diagram 2: Data Flow & PDF-to-3D Pipeline */}
      <div className="rounded-xl border border-border bg-card/60 p-4 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Data Ingestion, Bijoy OCR Recovery &amp; Adaptive Loop Data Flow
          </h3>
          <p className="text-xs text-muted-foreground">{dataFlowNote}</p>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 920 150"
            className="w-full min-w-[680px] h-auto rounded-lg border border-border/70 bg-background/80 p-2"
            role="img"
            aria-label="Learnescape Data Flow Diagram"
          >
            <defs>
              <marker
                id="arrowData"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#f59e0b" />
              </marker>
            </defs>

            {[
              { x: 15, title: "Source PDFs", sub: "NCTB + OpenStax + Upload" },
              { x: 195, title: "Bijoy Detector", sub: "Garbage -> Vision OCR" },
              { x: 375, title: "Clean Chunks", sub: "Unicode BN + LaTeX + Page" },
              { x: 555, title: "RAG / Game Gen", sub: "Citations + 5-Station Blueprint" },
              { x: 735, title: "Pre/Post & 3D", sub: "Mastery + Gain g + Escape" },
            ].map((node, idx) => (
              <g key={node.title}>
                <rect
                  x={node.x}
                  y="32"
                  width="155"
                  height="84"
                  rx="10"
                  fill="rgba(16,185,129,0.08)"
                  stroke="#334155"
                  strokeWidth="1.5"
                />
                <text x={node.x + 77} y="66" textAnchor="middle" fill="#10b981" fontSize="12" fontWeight="700">
                  {node.title}
                </text>
                <text x={node.x + 77} y="88" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">
                  {node.sub}
                </text>
                {idx < 4 && (
                  <line
                    x1={node.x + 155}
                    y1="74"
                    x2={node.x + 178}
                    y2="74"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    markerEnd="url(#arrowData)"
                  />
                )}
              </g>
            ))}
          </svg>
        </div>

        {editable && onUpdateDataFlowNote && (
          <div className="pt-1">
            <label className="block text-[11px] font-medium text-muted-foreground mb-1">
              Edit Data Flow Caption (Admin CMS):
            </label>
            <input
              type="text"
              value={dataFlowNote}
              onChange={(e) => onUpdateDataFlowNote(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-xs text-foreground"
            />
          </div>
        )}
      </div>
    </div>
  );
}
