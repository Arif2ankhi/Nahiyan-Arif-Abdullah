"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getAuthErrorMessage, signInWithGoogle } from "@/lib/auth-client";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M21.35 12.2c0-.68-.06-1.33-.17-1.95H12v3.69h5.25a4.49 4.49 0 0 1-1.95 2.94v2.45h3.16c1.85-1.7 2.89-4.21 2.89-7.13Z"
      />
      <path
        fill="#34A853"
        d="M12 21.75c2.64 0 4.85-.87 6.46-2.37l-3.16-2.45c-.87.58-1.99.93-3.3.93-2.54 0-4.7-1.72-5.47-4.03H3.27v2.53A9.75 9.75 0 0 0 12 21.75Z"
      />
      <path
        fill="#FBBC05"
        d="M6.53 13.83a5.86 5.86 0 0 1 0-3.66V7.64H3.27a9.76 9.76 0 0 0 0 8.72l3.26-2.53Z"
      />
      <path
        fill="#EA4335"
        d="M12 6.14c1.44 0 2.72.49 3.73 1.46l2.8-2.8C16.85 3.23 14.64 2.25 12 2.25a9.75 9.75 0 0 0-8.73 5.39l3.26 2.53C7.3 7.86 9.46 6.14 12 6.14Z"
      />
    </svg>
  );
}

export function GoogleSignInButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setError(null);
    setLoading(true);

    const { error } = await signInWithGoogle();

    if (error) {
      setError(
        getAuthErrorMessage(error, "Could not start Google sign-in."),
      );
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full rounded-full border-sky-200/80 bg-white/70 font-semibold text-slate-700 shadow-sm hover:bg-sky-50/80 hover:text-slate-900 dark:border-sky-400/20 dark:bg-slate-900/50 dark:text-slate-200 dark:hover:bg-slate-800/70 dark:hover:text-white"
        onClick={handleClick}
        disabled={loading}
      >
        <GoogleIcon />
        {loading ? "Redirecting..." : "Continue with Google"}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
