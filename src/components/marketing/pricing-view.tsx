"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchBillingPlans } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function PricingView() {
  const [annual, setAnnual] = useState(true);
  const plansQuery = useQuery({
    queryKey: ["billing-plans"],
    queryFn: fetchBillingPlans,
  });

  return (
    <>
      <div className="mt-8 flex justify-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/40 p-1">
          <Button
            size="sm"
            variant={!annual ? "default" : "ghost"}
            className="rounded-full"
            onClick={() => setAnnual(false)}
          >
            Monthly
          </Button>
          <Button
            size="sm"
            variant={annual ? "default" : "ghost"}
            className="rounded-full"
            onClick={() => setAnnual(true)}
          >
            Annual · Save 18%
          </Button>
        </div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {plansQuery.isLoading
          ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-96 rounded-2xl" />)
          : (plansQuery.data ?? []).map((plan) => {
              const highlight = plan.id === "pro";
              const price = annual ? plan.priceAnnual : plan.priceMonthly;
              return (
                <Card
                  key={plan.id}
                  className={
                    highlight
                      ? "flex flex-col justify-between border-primary bg-card shadow-lg"
                      : "flex flex-col justify-between border-border/60 bg-card/80"
                  }
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      {highlight ? <Badge>Recommended</Badge> : null}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>
                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="text-4xl font-semibold tracking-tight">${price}</span>
                      <span className="text-sm text-muted-foreground">/month</span>
                    </div>
                    {annual && price > 0 ? (
                      <p className="text-xs text-muted-foreground">Billed ${price * 12}/year</p>
                    ) : null}
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 text-sm">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" variant={highlight ? "default" : "outline"} asChild>
                      <Link href={`/register?plan=${plan.id}`}>
                        {plan.id === "free" ? "Start free" : `Choose ${plan.name}`}
                        <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
      </div>
    </>
  );
}
