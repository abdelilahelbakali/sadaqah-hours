"use client";

import { useEffect, useMemo, useState } from "react";
import type { Route } from "next";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { api, type Offer } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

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

export default function OffersHomePage() {
  const { user } = useUser();
  const myName = user?.username || user?.fullName || "my";

  const [loading, setLoading] = useState(true);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [q, setQ] = useState("");
  const [langFilter, setLangFilter] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // Get EVERYTHING (no artificial limit param).
        const list = await api.listOffers().catch(() => []);
        if (!alive) return;
        // Only show active offers on the marketplace page.
        const activeOnly = (list || []).filter((o) => o.active !== false);
        setOffers(activeOnly);
        if (typeof window !== "undefined") {
          window.localStorage.setItem("offers_cache", JSON.stringify(activeOnly));
        }
      } catch (e: any) {
        toast.error(e?.message || "Failed to load offers");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const Q = q.trim().toLowerCase();
    const L = langFilter.trim().toLowerCase();
    return offers.filter((o) => {
      if (Q) {
        const hay =
          `${o.title || ""}\n${o.details || ""}\n${(o.categories || []).join(" ")}`.toLowerCase();
        if (!hay.includes(Q)) return false;
      }
      if (L) {
        const langs = (o.languages || []).map((x) => x.toLowerCase());
        if (!langs.some((x) => x.includes(L))) return false;
      }
      return true;
    });
  }, [offers, q, langFilter]);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Offers</h1>
        {/* ALWAYS create a brand-new offer */}
        <Link href={"/offers/edit?new=1" as Route}>
          <Button>Create offer</Button>
        </Link>
      </div>

      {/* quick filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search title / categories / details…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="sm:max-w-sm"
        />
        <Input
          placeholder="Filter by language (e.g. English)"
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          className="sm:max-w-xs"
        />
      </div>

      {loading && <p>Loading…</p>}
      {!loading && filtered.length === 0 && <p>No matching offers.</p>}

      <div className="space-y-6">
        {filtered.map((offer) => (
          <Card key={offer.id || Math.random()}>
            <CardHeader>
              <CardTitle className="text-xl">{titleFor(offer)}</CardTitle>
              <CardDescription>Visible to beneficiaries for matching & discovery</CardDescription>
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
                {/* show useful stuff on the list card */}
                {offer.languages?.length ? (
                  <Info label="Languages" value={offer.languages.join(", ")} />
                ) : null}
                {typeof offer.serviceAreaKm === "number" ? (
                  <Info label="Service area (km)" value={String(offer.serviceAreaKm)} />
                ) : null}
                <Info label="Support" value={supportLabel(offer)} />
                {/* keep freeHoursCap – actually useful */}
                <Info label="Free hours cap" value={String(offer.freeHoursCap ?? "—")} />
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {offer.id && (
                  <Link href={`/offers/${offer.id}` as Route}>
                    <Button>View full offer</Button>
                  </Link>
                )}
                <Link href={"/profile" as Route}>
                  <Button variant="outline">
                    View {myName === "my" ? "my" : `${myName}'s`} profile
                  </Button>
                </Link>
                {/* leave edit – gated by backend */}
                <Link href={"/offers/edit" as Route}>
                  <Button variant="ghost">Edit offer</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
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




