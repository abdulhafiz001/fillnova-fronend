"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  fetchBillingPlans,
  fetchMe,
  fetchWebhookDeliveries,
  openBillingPortal,
  startBillingCheckout,
  updatePassword,
  updateProfile,
  uploadBrandLogo,
} from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CreditCard, Loader2, Shield, Upload, Webhook } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { toast } from "sonner";

function SettingsInner() {
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [tab, setTab] = useState(params.get("tab") ?? "profile");
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [companyName, setCompanyName] = useState(user?.companyName ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const logoRef = useRef<HTMLInputElement>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [switchingPlan, setSwitchingPlan] = useState<string | null>(null);

  const plansQuery = useQuery({ queryKey: ["billing-plans"], queryFn: fetchBillingPlans });
  const webhooksQuery = useQuery({ queryKey: ["webhook-deliveries"], queryFn: fetchWebhookDeliveries });

  async function onSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await updateProfile({ name, email, companyName });
      setUser(res.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile");
    } finally {
      setSavingProfile(false);
    }
  }

  async function onSavePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      await updatePassword({
        currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password changed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Password change failed");
    } finally {
      setSavingPassword(false);
    }
  }

  async function onUploadLogo(file: File) {
    setUploadingLogo(true);
    try {
      const res = await uploadBrandLogo(file);
      setUser(res.user);
      toast.success("Workspace logo updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handlePlanSelect(planId: "free" | "pro" | "business") {
    setSwitchingPlan(planId);
    try {
      const res = await startBillingCheckout(planId, "monthly");
      if (res.mode === "stripe" && res.checkoutUrl) {
        window.location.assign(res.checkoutUrl);
        return;
      }
      const me = await fetchMe();
      setUser(me.user);
      await queryClient.invalidateQueries({ queryKey: ["metrics"] });
      toast.success(res.message || `Switched to ${planId} plan`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Billing checkout failed");
    } finally {
      setSwitchingPlan(null);
    }
  }

  async function handlePortal() {
    try {
      const res = await openBillingPortal();
      if (res.portalUrl) {
        window.location.assign(res.portalUrl);
      } else {
        toast.info(res.message || "Configure STRIPE_SECRET to launch the Stripe Customer Portal.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not open billing portal");
    }
  }

  const usage = user?.usage;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 md:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings &amp; Billing</h1>
        <p className="text-sm text-muted-foreground">
          Manage account security, workspace branding, plan quotas, and webhook logs.
        </p>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="space-y-5">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="profile">Profile &amp; Security</TabsTrigger>
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="billing">Plan &amp; Billing</TabsTrigger>
          <TabsTrigger value="webhooks">Webhook Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="grid gap-5 lg:grid-cols-2">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Account details</CardTitle>
              <CardDescription>Displayed on generated documents and workspace headers.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSaveProfile} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="set-name">Full name</Label>
                  <Input id="set-name" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-company">Company / Workspace name</Label>
                  <Input
                    id="set-company"
                    placeholder="Northstar Studio"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-email">Email</Label>
                  <Input id="set-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? <Loader2 className="size-4 animate-spin" /> : null}
                  Save changes
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="size-4 text-primary" /> Change password
              </CardTitle>
              <CardDescription>Use at least 8 characters with letters and numbers.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSavePassword} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="cur-pass">Current password</Label>
                  <PasswordInput
                    id="cur-pass"
                    required
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-pass">New password</Label>
                  <PasswordInput
                    id="new-pass"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="conf-pass">Confirm new password</Label>
                  <PasswordInput
                    id="conf-pass"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="outline" disabled={savingPassword}>
                  {savingPassword ? <Loader2 className="size-4 animate-spin" /> : null}
                  Update password
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branding">
          <Card className="max-w-xl border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Default workspace logo</CardTitle>
              <CardDescription>
                Applied automatically to new forms and generated PDF headers unless overridden per form.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                ref={logoRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void onUploadLogo(file);
                }}
              />
              {user?.brandLogoUrl ? (
                <div className="inline-flex rounded-xl border border-border/60 bg-white p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={user.brandLogoUrl} alt="Workspace logo" className="h-12 max-w-[200px] object-contain" />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No custom logo uploaded yet. Using the Fillnova mark.</p>
              )}
              <div>
                <Button disabled={uploadingLogo} onClick={() => logoRef.current?.click()}>
                  {uploadingLogo ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                  Upload workspace logo
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="space-y-6">
          {usage ? (
            <Card className="border-border/60">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CreditCard className="size-4 text-primary" />
                    Current Plan: <span className="capitalize">{usage.planName}</span>
                  </CardTitle>
                  <CardDescription>Monthly usage resets automatically on the 1st of every month.</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => void handlePortal()}>
                  Manage billing
                </Button>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <UsageBar label="Forms" used={usage.formsUsed} limit={usage.formsLimit} />
                <UsageBar label="Docs / month" used={usage.documentsThisMonth} limit={usage.documentsLimit} />
                <UsageBar label="Gemini AI credits" used={usage.aiCreditsUsed} limit={usage.aiCreditsLimit} />
                <UsageBar label="Storage (MB)" used={usage.storageUsedMb} limit={usage.storageLimitMb} />
              </CardContent>
            </Card>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-3">
            {(plansQuery.data ?? []).map((plan) => {
              const current = user?.plan === plan.id;
              return (
                <Card key={plan.id} className={current ? "border-primary bg-card shadow-sm" : "border-border/60"}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
                      {current ? <Badge>Active</Badge> : null}
                    </div>
                    <p className="text-2xl font-semibold">
                      ${plan.priceMonthly}
                      <span className="text-xs font-normal text-muted-foreground">/mo</span>
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2 text-xs text-muted-foreground">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="w-full"
                      variant={current ? "secondary" : "default"}
                      disabled={current || switchingPlan === plan.id}
                      onClick={() => void handlePlanSelect(plan.id)}
                    >
                      {switchingPlan === plan.id ? <Loader2 className="size-4 animate-spin" /> : null}
                      {current ? "Current plan" : `Switch to ${plan.name}`}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="webhooks">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Webhook className="size-4 text-primary" /> Recent Webhook Deliveries
              </CardTitle>
              <CardDescription>
                Every outgoing payload is signed with <code>X-Fillnova-Signature</code> (HMAC-SHA256).
              </CardDescription>
            </CardHeader>
            <CardContent>
              {webhooksQuery.data?.length ? (
                <div className="space-y-2.5">
                  {webhooksQuery.data.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-col justify-between gap-2 rounded-lg border border-border/60 p-3 text-sm sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant={log.success ? "default" : "destructive"}>
                            {log.success ? `HTTP ${log.statusCode ?? 200}` : log.statusCode ? `HTTP ${log.statusCode}` : "Blocked / Error"}
                          </Badge>
                          <span className="truncate font-mono text-xs">{log.url}</span>
                        </div>
                        {log.responseExcerpt ? (
                          <p className="mt-1 truncate text-xs text-muted-foreground">{log.responseExcerpt}</p>
                        ) : null}
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {new Intl.DateTimeFormat("en", { dateStyle: "short", timeStyle: "short" }).format(
                          new Date(log.attemptedAt),
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No webhook deliveries yet. Enable webhooks inside any form&apos;s Settings panel to test.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function UsageBar({ label, used, limit }: { label: string; used: number; limit: number }) {
  const unlimited = limit > 100000;
  const pct = unlimited ? 8 : Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  return (
    <div className="rounded-xl border border-border/60 p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">
          {used} / {unlimited ? "∞" : limit}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense>
      <SettingsInner />
    </Suspense>
  );
}
