"use client";

import { useVisitorData } from "@fingerprintjs/fingerprintjs-pro-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Providers } from "@/components/Providers";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUp } from "@/lib/auth-client";

function SignupForm() {
  const router = useRouter();
  const {
    data: fingerprintData,
    isLoading: fingerprintLoading,
    error: fingerprintError,
  } = useVisitorData({ extendedResult: true }, { immediate: true });

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fraudWarning, setFraudWarning] = useState<{
    show: boolean;
    message: string;
    severity: string;
  }>({ show: false, message: "", severity: "" });

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!fingerprintData) {
      setError("Fingerprint data not available. Please refresh and try again.");
      setLoading(false);
      return;
    }

    const requestId = fingerprintData.requestId;
    const sealedResult = fingerprintData.sealedResult;

    if (!requestId || !sealedResult) {
      setError("Unable to generate device fingerprint. Please try again.");
      setLoading(false);
      return;
    }

    try {
      const { data, error: signUpError } = await signUp.email({
        email,
        password,
        name,
      });

      if (signUpError) {
        setError(signUpError.message || "Failed to create account");
        setLoading(false);
        return;
      }

      if (data?.user) {
        await fetch("/api/fraud/save-fingerprint", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: data.user.id,
            visitorId: "",
            requestId: requestId,
            confidence: fingerprintData.confidence?.score,
            ipAddress: fingerprintData.ip || "",
            sealedResult: sealedResult,
          }),
        });

        router.push("/dashboard");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const proceedWithSignup = async () => {
    setFraudWarning({ show: false, message: "", severity: "" });
    setLoading(true);

    if (!fingerprintData) {
      setError("Fingerprint data no longer available");
      setLoading(false);
      return;
    }

    const requestId = fingerprintData.requestId;
    const sealedResult = fingerprintData.sealedResult;

    try {
      const { data, error: signUpError } = await signUp.email({
        email,
        password,
        name,
      });

      if (signUpError) {
        setError(signUpError.message || "Failed to create account");
        setLoading(false);
        return;
      }

      if (data?.user) {
        await fetch("/api/fraud/save-fingerprint", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: data.user.id,
            visitorId: "",
            requestId: requestId,
            confidence: fingerprintData.confidence?.score,
            ipAddress: fingerprintData.ip || "",
            sealedResult: sealedResult,
          }),
        });

        router.push("/dashboard");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create Account</CardTitle>
          <CardDescription>Sign up to get started with fraud detection</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading || fingerprintLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading || fingerprintLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading || fingerprintLoading}
              />
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {fingerprintLoading && (
              <Alert>
                <AlertDescription>Loading fingerprint data...</AlertDescription>
              </Alert>
            )}
            {fingerprintError && (
              <Alert variant="destructive">
                <AlertDescription>
                  Failed to load fingerprint. Please disable your ad blocker and refresh the page.
                </AlertDescription>
              </Alert>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={loading || fingerprintLoading || !!fingerprintError}
            >
              {loading ? "Creating account..." : "Sign Up"}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="underline hover:text-primary transition-colors">
              Log in
            </Link>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={fraudWarning.show}
        onOpenChange={(open) =>
          !open && setFraudWarning({ show: false, message: "", severity: "" })
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Potential Fraud Detected</DialogTitle>
            <DialogDescription>{fraudWarning.message}</DialogDescription>
          </DialogHeader>
          <Alert variant={fraudWarning.severity === "HIGH" ? "destructive" : "default"}>
            <AlertDescription>
              This device has been flagged for suspicious activity. Proceeding may result in
              automatic account restrictions.
            </AlertDescription>
          </Alert>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setFraudWarning({ show: false, message: "", severity: "" })}
            >
              Cancel
            </Button>
            <Button onClick={proceedWithSignup} disabled={loading}>
              Proceed Anyway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Providers>
      <SignupForm />
    </Providers>
  );
}
