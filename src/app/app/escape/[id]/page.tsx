import React from "react";
import { EscapeClient } from "./EscapeClient";

export function generateStaticParams() {
  return [
    { id: "phy-c10-ch02" },
    { id: "phy-c10-ch04" },
    { id: "chem-c10-ch05" },
    { id: "math-c10-ch09" },
    { id: "bgs-c10-ch01" },
  ];
}

export default async function EscapePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <EscapeClient id={resolvedParams.id} />;
}
