import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          required: false,
          defaultValue: "user",
        },
      },
    }),
  ],
});

export function getAuthErrorMessage(
  error: { message?: string; status?: number } | null | undefined,
  fallback: string,
) {
  const status = error?.status ?? 0;
  const message = error?.message ?? "";

  if (status >= 500 || /failed to fetch|network/i.test(message)) {
    return "Could not reach the server. Make sure the API server is running, then try again.";
  }

  return message || fallback;
}

export function signInWithGoogle() {
  const callbackURL =
    typeof window === "undefined" ? "/" : `${window.location.origin}/`;

  return authClient.signIn.social({
    provider: "google",
    callbackURL,
  });
}
