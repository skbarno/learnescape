"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ArchitectureRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/docs?section=architecture");
  }, [router]);
  return <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">Redirecting to documentation...</div>;
}
