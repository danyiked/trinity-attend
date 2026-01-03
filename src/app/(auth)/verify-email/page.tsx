"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import { Suspense } from "react";

function VerifyEmailContent() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }

    const verify = async () => {
      try {
        await authClient.verifyEmail({
          query: { token }
        }, {
          onSuccess: () => {
            setStatus("success");
            toast.success("Email verified successfully!");
          },
          onError: (ctx) => {
            setStatus("error");
            toast.error(ctx.error.message || "Failed to verify email");
          }
        });
      } catch {
        setStatus("error");
        toast.error("An unexpected error occurred");
      }
    };

    verify();
  }, [token]);

  return (
    <div className="w-full max-w-md bg-card border rounded-4xl p-8 text-center shadow-xl">
        {status === "loading" && (
          <div className="space-y-4">
            <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
            <h1 className="text-2xl font-bold">Verifying your email...</h1>
            <p className="text-muted-foreground">Please wait while we confirm your identity.</p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-6">
            <div className="h-20 w-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto text-green-500">
              <CheckCircle className="h-12 w-12" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold">Verification Successful!</h1>
              <p className="text-muted-foreground">Your email has been verified. You can now log in to your portal.</p>
            </div>
            <div className="flex flex-col gap-3 pt-4">
              <Button asChild className="rounded-xl h-12 font-bold">
                <Link href="/login/student">Student Login</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl h-12 font-bold">
                <Link href="/login/lecturer">Lecturer Login</Link>
              </Button>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-6">
            <div className="h-20 w-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto text-destructive">
              <XCircle className="h-12 w-12" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold">Verification Failed</h1>
              <p className="text-muted-foreground">
                The verification link is invalid or has expired. Please try signing up again or contact support.
              </p>
            </div>
            <Button asChild variant="ghost" className="rounded-xl mt-4">
              <Link href="/signup">Back to Signup</Link>
            </Button>
          </div>
        )}
      </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Suspense fallback={
        <div className="w-full max-w-md bg-card border rounded-4xl p-8 text-center shadow-xl space-y-4">
          <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
          <h1 className="text-2xl font-bold">Loading...</h1>
        </div>
      }>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
