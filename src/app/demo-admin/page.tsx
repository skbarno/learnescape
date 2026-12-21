"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function DemoAdminRedirectPage() {
  const router = useRouter();
  const { loginAsDemoAdmin } = useAuth();

  useEffect(() => {
    loginAsDemoAdmin();
    router.replace("/admin");
  }, [loginAsDemoAdmin, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
      Redirecting to admin demo...
    </div>
  );
}
