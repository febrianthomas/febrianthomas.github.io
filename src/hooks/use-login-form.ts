"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { getSupabase } from "@/lib/supabase";
import type { SiteText } from "@/types/i18n";

export function useLoginForm(loginText: SiteText["login"]) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [missingConfig, setMissingConfig] = useState(false);
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    try {
      const {
        data: { subscription },
      } = getSupabase().auth.onAuthStateChange((_event, session) => {
        if (session) {
          router.replace("/");
        } else {
          setCheckingSession(false);
        }
      });
      return () => subscription.unsubscribe();
    } catch {
      setMissingConfig(true);
      setCheckingSession(false);
      return;
    }
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || missingConfig) return;
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setMessage("");

    try {
      const { error } = await getSupabase().auth.signInWithPassword({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });

      if (error) {
        setMessage(loginText.invalidCredentials);
      } else {
        router.replace("/");
      }
    } catch {
      setMessage(loginText.connectionError);
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    checkingSession,
    missingConfig,
    message,
    showPassword,
    toggleShowPassword: () => setShowPassword((prev) => !prev),
    handleSubmit,
  };
}
