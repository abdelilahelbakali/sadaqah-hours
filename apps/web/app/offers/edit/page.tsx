"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { api, type Offer } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function EditOfferPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const forceNew = sp?.get("new") === "1";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [offerId, setOfferId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [categories, setCategories] = useState<string>("");
  const [freeHoursCap, setFreeHoursCap] = useState<number>(5);
  const [acceptedPaymentModes, setAcceptedPaymentModes] = useState<string>("sadaqah");
  const [materialsPolicy, setMaterialsPolicy] = useState<string>("");
  const [discountPolicy, setDiscountPolicy] = useState<string>("");
  const [active, setActive] = useState(true);

  const [languages, setLanguages] = useState<string>("");
  const [serviceAreaKm, setServiceAreaKm] = useState<number | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (forceNew) return; // blank form for new offer
        const mine = await api.getMyOffer().catch(() => null as unknown as Offer | null);
        if (!alive) return;
        if (mine && (mine as Offer).id) setOfferId((mine as Offer).id!);
        if (mine) {
          const o = mine as Offer;
          setTitle(o.title || "");
          setDetails(o.details || "");
          setCategories((o.categories || []).join(", "));
          setFreeHoursCap(o.freeHoursCap ?? 5);
          setAcceptedPaymentModes((o.acceptedPaymentModes || []).join(", "));
          setMaterialsPolicy(o.materialsPolicy || "");
          setDiscountPolicy(o.discountPolicy || "");
          setActive(o.active !== false);
          if (o.languages) setLanguages(o.languages.join(", "));
          if (typeof o.serviceAreaKm === "number") setServiceAreaKm(o.serviceAreaKm);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [forceNew]);

  async function save() {
    const payload: Offer = {
      title: title.trim() || null,
      details: details.trim() || null,
      categories: categories.split(",").map((s) => s.trim()).filter(Boolean),
      freeHoursCap: Number.isFinite(freeHoursCap) ? freeHoursCap : 5,
      acceptedPaymentModes: acceptedPaymentModes.split(",").map((s) => s.trim()).filter(Boolean),
      materialsPolicy: materialsPolicy.trim() || null,
      discountPolicy: discountPolicy.trim() || null,
      active,
      languages: languages ? languages.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
      serviceAreaKm: typeof serviceAreaKm === "number" ? serviceAreaKm : undefined,
    };

    try {
      setSaving(true);
      let resultingId: string | null = offerId;

      if (offerId && !forceNew) {
        await api.updateOffer(offerId, payload);
        toast.success("Offer updated");
      } else {
        const created: Offer = await api.createOffer(payload);
        resultingId = created.id ?? null;
        setOfferId(resultingId);
        toast.success("Offer created");
      }

      // Update cache used by /offers and /offers/[id] fallbacks
      try {
        if (typeof window !== "undefined") {
          const raw = window.localStorage.getItem("offers_cache");
          const arr: Offer[] = raw ? JSON.parse(raw) : [];
          const idx = resultingId ? arr.findIndex((o) => o.id === resultingId) : -1;
          const merged: Offer = { ...(arr[idx] || {}), ...(payload as any), id: resultingId || undefined };
          if (resultingId && idx >= 0) arr[idx] = merged; else arr.unshift(merged);
          window.localStorage.setItem("offers_cache", JSON.stringify(arr));
        }
      } catch {}

      router.push("/offers" as Route);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || "Failed to save offer");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>{offerId && !forceNew ? "Edit offer" : "Create offer"}</CardTitle>
          <CardDescription>Offers are shown to beneficiaries for discovery and used in matching.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p>Loading…</p>
          ) : (
            <>
              <div>
                <Label>Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Legal & Tax Guidance" />
              </div>

              <div>
                <Label>Details</Label>
                <Textarea rows={4} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Describe what you offer, your experience, and any constraints." />
              </div>

              <div>
                <Label>Categories (comma separated)</Label>
                <Input value={categories} onChange={(e) => setCategories(e.target.value)} placeholder="Legal Advice, Tax Assistance" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label>Free hours cap</Label>
                  <Input type="number" min={1} max={200} value={freeHoursCap} onChange={(e) => setFreeHoursCap(parseInt(e.target.value) || 0)} />
                </div>
                <div>
                  <Label>Accepted payments (comma separated)</Label>
                  <Input value={acceptedPaymentModes} onChange={(e) => setAcceptedPaymentModes(e.target.value)} placeholder="sadaqah" />
                </div>
              </div>

              <div>
                <Label>Materials policy</Label>
                <Input value={materialsPolicy} onChange={(e) => setMaterialsPolicy(e.target.value)} placeholder="Materials reimbursed by beneficiary" />
              </div>

              <div>
                <Label>Discount policy</Label>
                <Input value={discountPolicy} onChange={(e) => setDiscountPolicy(e.target.value)} placeholder="Optional" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label>Languages (comma separated)</Label>
                  <Input value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="English, Arabic" />
                </div>
                <div>
                  <Label>Service area (km)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={serviceAreaKm ?? ""}
                    onChange={(e) => setServiceAreaKm(e.target.value === "" ? undefined : parseInt(e.target.value) || 0)}
                    placeholder="e.g. 25"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input id="active" type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
                <Label htmlFor="active">Active</Label>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => history.back()}>Cancel</Button>
                <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save offer"}</Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}






