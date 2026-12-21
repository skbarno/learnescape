"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DataRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/docs?section=data");
  }, [router]);
  return <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">Redirecting to documentation...</div>;
}
