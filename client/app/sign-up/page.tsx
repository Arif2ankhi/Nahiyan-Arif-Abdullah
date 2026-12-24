import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { GoogleSignInButton } from "@/components/google-sign-in-button";

export const metadata: Metadata = {
  title: "Sign Up",
};

export default function SignUpPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <AuthForm mode="sign-up" />
        <div className="my-4 flex items-center gap-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
          <span className="h-px flex-1 bg-linear-to-r from-transparent to-sky-200 dark:to-sky-400/30" />
          <span>or</span>
          <span className="h-px flex-1 bg-linear-to-l from-transparent to-sky-200 dark:to-sky-400/30" />
        </div>
        <GoogleSignInButton />
      </div>
    </main>
  );
}
