import { GoogleButtonClient } from "@/components/google-button-client";
import type { Portal } from "@/lib/portals";

/** Shown only when Google sign-in is configured on the server, so there is never a button that cannot work. */
export function GoogleButton({ portal, mode }: { portal: Portal; mode: "signin" | "signup" }) {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) return null;
  return <GoogleButtonClient portal={portal} mode={mode} />;
}
