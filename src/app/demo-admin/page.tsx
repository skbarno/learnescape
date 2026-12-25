"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function DemoAdminRedirectPage() {
  const router = useRouter();
  const { loginAsDemoAdmin } = useAuth();
  const redirected = useRef(false);

  useEffect(() => {
    if (redirected.current) return;
    redirected.current = true;
    loginAsDemoAdmin();
    router.replace("/admin");
  }, [loginAsDemoAdmin, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
      Redirecting to admin demo...
    </div>
  );
}
