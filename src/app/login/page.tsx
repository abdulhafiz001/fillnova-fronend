"use client";

import { BrandMark } from "@/components/brand-mark";
import { SecurityShieldSvg } from "@/components/marketing/illustrations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { loginUser } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setSession = useAuthStore((s) => s.setSession);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await loginUser({ email, password });
      setSession(res.token, res.user);
      toast.success(`Welcome back, ${res.user.name}`);
      const next = params.get("next");
      router.replace(next && next.startsWith("/") ? next : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-8 inline-flex items-center gap-2.5">
            <BrandMark />
            <span className="text-base font-semibold tracking-tight">Fillnova</span>
          </Link>

          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-2xl">Sign in to your workspace</CardTitle>
              <CardDescription>Manage forms, document templates, and generated files.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmit} className="space-y-4">
                {error ? (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                  </div>
                ) : null}

                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="login-password">Password</Label>
                    <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <PasswordInput
                    id="login-password"
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={pending}>
                  {pending ? <Loader2 className="size-4 animate-spin" /> : null}
                  Sign in
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setEmail("demo@fillnova.app");
                    setPassword("Fillnova123!");
                  }}
                >
                  Fill demo credentials (Pro workspace)
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                New to Fillnova?{" "}
                <Link href="/register" className="font-medium text-primary hover:underline">
                  Create a free account
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="hidden flex-col justify-center border-l border-border/60 bg-muted/30 p-12 lg:flex">
        <div className="mx-auto max-w-md space-y-6">
          <SecurityShieldSvg className="h-36 w-48" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Every form response turns into a signed, verified document.
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Workspaces are isolated behind Sanctum token authentication, private disk storage, and temporary signed download URLs.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
