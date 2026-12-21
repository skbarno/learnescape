"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function DemoUserRedirectPage() {
  const router = useRouter();
  const { loginAsDemoStudent } = useAuth();

  useEffect(() => {
    loginAsDemoStudent();
    router.replace("/app");
  }, [loginAsDemoStudent, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
      Redirecting to student demo...
    </div>
  );
}
