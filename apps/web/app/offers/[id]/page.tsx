"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { Route } from "next";
import Link from "next/link";
import { api, type Offer } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function titleFor(o: Offer): string {
  const t = o.title?.trim();
  if (t) return t;
  const firstLine = (o.details || "").split("\n")[0]?.trim();
  if (firstLine) return firstLine;
  const cats = (o.categories || []).filter(Boolean).join(", ");
  return cats || "Untitled Offer";
}
function supportLabel(o: Offer): string {
  const modes = (o.acceptedPaymentModes || []).map((x) => x.toLowerCase());
  const hasSadaqah = modes.includes("sadaqah");
  const hasDiscount = Boolean(o.discountPolicy?.trim());
  const materials = o.materialsPolicy?.trim();
  if (hasDiscount) return "Discounted rate";
  if (hasSadaqah && materials) return "Sadaqah (+ materials reimbursed)";
  if (hasSadaqah) return "Sadaqah";
  return materials || "—";
}

export default function OfferPublicPage() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [offer, setOffer] = useState<Offer | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const o = await api.getOffer(id);
        if (!o) throw new Error("Offer not found");
        if (alive) setOffer(o);
      } catch (e: any) {
        if (alive) setError(e?.message || "Failed to load offer");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10 space-y-6">
      {loading && <p>Loading…</p>}
      {error && <p className="text-destructive">{error}</p>}

      {offer && (
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{titleFor(offer)}</CardTitle>
            <CardDescription>Public offer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {offer.details && (
              <div>
                <p className="text-sm whitespace-pre-wrap">{offer.details}</p>
              </div>
            )}

            <div className="space-y-1">
              <div className="text-sm font-medium">Categories</div>
              <div className="flex flex-wrap gap-2">
                {(offer.categories || []).map((c) => (
                  <Badge key={c} variant="secondary">
                    {c}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {offer.languages?.length ? (
                <Info label="Languages" value={offer.languages.join(", ")} />
              ) : null}
              {typeof offer.serviceAreaKm === "number" ? (
                <Info label="Service area (km)" value={String(offer.serviceAreaKm)} />
              ) : null}
              <Info label="Support" value={supportLabel(offer)} />
              <Info label="Free hours cap" value={String(offer.freeHoursCap ?? "—")} />
              {offer.materialsPolicy ? (
                <Info label="Materials policy" value={offer.materialsPolicy} />
              ) : null}
              {offer.discountPolicy ? (
                <Info label="Discount policy" value={offer.discountPolicy} />
              ) : null}
              {/* Status is not useful publicly; omit */}
            </div>

            <div className="flex gap-2 pt-2">
              <Link href={"/offers" as Route}>
                <Button variant="ghost">Back</Button>
              </Link>
              <Link href={"/profile" as Route}>
                <Button variant="outline">View provider’s profile</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-sm">
      <div className="text-muted-foreground">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}


