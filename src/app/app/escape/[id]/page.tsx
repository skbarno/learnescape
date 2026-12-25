import React from "react";
import type { Metadata } from "next";
import { EscapeClient } from "./EscapeClient";

export function generateStaticParams() {
  return [
    { id: "phy-c9-ch01" },
    { id: "phy-c10-ch02" },
    { id: "phy-c10-ch04" },
    { id: "chem-c10-ch05" },
    { id: "math-c10-ch09" },
    { id: "bgs-c10-ch01" },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `3D Mission (${id})`,
    description: "Interactive 3D chapter escape mission with 4 progressive learning chambers.",
  };
}

export default async function EscapePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <EscapeClient id={resolvedParams.id} />;
}
