import React from "react";
import type { Metadata } from "next";
import { ProfileClient } from "./ProfileClient";

export function generateStaticParams() {
  return [
    { username: "demo_student" },
    { username: "sandipta" },
    { username: "rafi_builds" },
    { username: "tanvir_09" },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `@${username} Profile`,
    description: `Scholar profile, rank tier, and academic progression for @${username}.`,
  };
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const resolvedParams = await params;
  return <ProfileClient username={resolvedParams.username} />;
}
