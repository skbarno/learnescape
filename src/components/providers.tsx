"use client";

import React, { useEffect } from "react";
import { LanguageProvider } from "@/lib/language-context";
import { ThemeProvider } from "@/lib/theme-context";
import { AuthProvider } from "@/lib/auth-context";
import { ToastProvider } from "@/components/shared/ToastProvider";
import { registerFirestorePilotEventWriter } from "@/lib/pilot-evidence";
import { writePilotEventToFirestore } from "@/lib/firebase-client";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    registerFirestorePilotEventWriter(async (ev) => {
      await writePilotEventToFirestore(ev);
    });
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
