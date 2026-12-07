import "server-only";
import { betterAuth } from "better-auth";
import { APIError, getOAuthState } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { pool } from "@/lib/db";

const vercelHosts = [process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]
  .filter(Boolean)
  .map(h => `https://${h}`);

export const auth = betterAuth({
  database: pool,
  baseURL: process.env.BETTER_AUTH_URL || vercelHosts[0] || "http://localhost:3000",
  trustedOrigins: [...vercelHosts, "http://localhost:3000"],
  emailAndPassword: { enabled: true, minPasswordLength: 10, autoSignIn: true },
  // Sign in with Google. Only switched on when GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set in the environment.
  // Signing in never creates an account by itself: only the "Sign up with Google" buttons request a sign-up.
  socialProviders: process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET, disableImplicitSignUp: true, prompt: "select_account" as const } }
    : {},
  // A Google account is never merged into an existing password account automatically: nobody verifies email addresses
  // for password sign-ups, so merging would let someone pre-register another person's address and keep access.
  account: { accountLinking: { enabled: false } },
  user: {
    additionalFields: {
      // Which portal the account belongs to. Sign-up may choose customer or cleaner only (enforced in the hook below).
      role: { type: "string", required: false, defaultValue: "customer", input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async user => {
          // Nobody can create an admin through sign-up, whatever they send. Admins are promoted in the database.
          let role = (user as { role?: string }).role;
          // With Google, the portal the person signed up from travels with the OAuth state. Only customer or cleaner are accepted below.
          try { const st = (await getOAuthState()) as { role?: unknown } | null; if (typeof st?.role === "string") role = st.role; } catch { /* not an OAuth sign-up */ }
          // Only emails on the owner's ADMIN_EMAILS list (an environment variable set in Vercel) become admins, and only when
          // the account is created. Remove the variable again once the admin has signed up.
          const allowed = (process.env.ADMIN_EMAILS ?? "").split(",").map(e => e.trim().toLowerCase()).filter(Boolean);
          const isAdmin = allowed.includes(String((user as { email?: string }).email ?? "").toLowerCase());
          return { data: { ...user, role: isAdmin ? "admin" : role === "cleaner" ? "cleaner" : "customer" } };
        },
      },
      update: {
        before: async data => {
          // The role can be chosen at sign-up only. Changing it afterwards through the API is never allowed,
          // otherwise any signed-in user could make themselves an admin. Admins are promoted in the database.
          if ("role" in (data as object)) throw new APIError("FORBIDDEN", { message: "The role cannot be changed." });
          return { data };
        },
      },
    },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
