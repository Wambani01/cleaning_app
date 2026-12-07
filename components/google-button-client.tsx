"use client";
import { Suspense, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { portals, type Portal } from "@/lib/portals";

const messages: Record<string, string> = {
  signup_disabled: "We could not find an account for that Google address. Please create an account first.",
  account_not_linked: "An account with this email address already exists. Please sign in with your email and password.",
  "unable_to_create_user": "We could not create your account. Please try again.",
};

function Inner({ portal, mode }: { portal: Portal; mode: "signin" | "signup" }) {
  const cfg = portals[portal];
  const path = usePathname(), sp = useSearchParams();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState("");
  const err = sp.get("error");
  const rawNext = sp.get("next");
  const next = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : cfg.home;

  async function go() {
    setPending(true); setFailed("");
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: next,
      // New customers add their phone and address next. Cleaners go straight to their dashboard.
      newUserCallbackURL: portal === "customer" ? "/customer/details" : cfg.home,
      errorCallbackURL: path,
      requestSignUp: mode === "signup",
      additionalData: { role: portal },
    });
    if (error) { setPending(false); setFailed("Google sign-in did not start. Please try again."); }
  }

  const shown = failed || (err ? messages[err] ?? "Google sign-in did not work. Please try again." : "");
  return (
    <div className="grid max-w-md gap-3">
      <button type="button" onClick={go} disabled={pending}
        className="inline-flex items-center justify-center gap-3 rounded-lg border border-line bg-white px-6 py-3 font-semibold text-ink shadow-sm hover:border-primary disabled:opacity-60">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
        {pending ? "Opening Google…" : mode === "signup" ? "Sign up with Google" : "Sign in with Google"}
      </button>
      {shown && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{shown}</p>}
      <p className="flex items-center gap-3 text-xs text-muted" aria-hidden="true"><span className="h-px flex-1 bg-line" />or use your email<span className="h-px flex-1 bg-line" /></p>
    </div>
  );
}

export function GoogleButtonClient(props: { portal: Portal; mode: "signin" | "signup" }) {
  return <Suspense><Inner {...props} /></Suspense>;
}
