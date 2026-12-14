import React from "react";
import { ProfileClient } from "./ProfileClient";

export function generateStaticParams() {
  return [
    { username: "demo_student" },
    { username: "sandipta" },
    { username: "rafi_builds" },
    { username: "tanvir_09" },
  ];
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const resolvedParams = await params;
  return <ProfileClient username={resolvedParams.username} />;
}
