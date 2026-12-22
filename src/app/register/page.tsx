"use client";

import { BrandMark } from "@/components/brand-mark";
import { AiSparkSvg } from "@/components/marketing/illustrations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { cloneStarterTemplate, registerUser } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setSession = useAuthStore((s) => s.setSession);

  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    try {
      const res = await registerUser({
        name,
        email,
        password,
        password_confirmation: confirm,
        companyName: companyName || undefined,
      });
      setSession(res.token, res.user);
      toast.success("Workspace created! Welcome to Fillnova.");

      const templateSlug = params.get("template");
      if (templateSlug) {
        try {
          const cloned = await cloneStarterTemplate(templateSlug);
          router.replace(`/forms/${cloned.id}/edit`);
          return;
        } catch {
          // fallback to dashboard
        }
      }

      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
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
              <CardTitle className="text-2xl">Create your free workspace</CardTitle>
              <CardDescription>Start generating signed DOCX &amp; PDF files in minutes.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmit} className="space-y-4">
                {error ? (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                  </div>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-name">Full name</Label>
                    <Input
                      id="reg-name"
                      required
                      placeholder="Jordan Blake"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-company">Company (optional)</Label>
                    <Input
                      id="reg-company"
                      placeholder="Northstar Studio"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-email">Work email</Label>
                  <Input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="jordan@northstar.co"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-password">Password</Label>
                    <PasswordInput
                      id="reg-password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Min 8 chars + number"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-confirm">Confirm password</Label>
                    <PasswordInput
                      id="reg-confirm"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={pending}>
                  {pending ? <Loader2 className="size-4 animate-spin" /> : null}
                  Create account
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  By signing up you agree to our{" "}
                  <Link href="/terms" className="underline">Terms</Link> and{" "}
                  <Link href="/privacy" className="underline">Privacy Policy</Link>.
                </p>
              </form>

              <p className="mt-5 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-primary hover:underline">
                  Sign in
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="hidden flex-col justify-center border-l border-border/60 bg-muted/30 p-12 lg:flex">
        <div className="mx-auto max-w-md space-y-6">
          <AiSparkSvg className="h-36 w-48" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Launch faster with Gemini AI + 6 starter templates
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Free workspaces include 3 forms, 25 generated DOCX/PDF documents per month, 10 Gemini AI generations, e-signatures, and instant starter templates.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
