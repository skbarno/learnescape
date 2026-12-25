"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function DemoUserRedirectPage() {
  const router = useRouter();
  const { loginAsDemoStudent } = useAuth();
  const redirected = useRef(false);

  useEffect(() => {
    if (redirected.current) return;
    redirected.current = true;
    loginAsDemoStudent();
    router.replace("/app");
  }, [loginAsDemoStudent, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
      Redirecting to student demo...
    </div>
  );
}
