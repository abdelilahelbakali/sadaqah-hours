"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Profile, type Offer } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import AvatarEditor from "@/components/profile/avatar-editor";

export default function ProfilePage() {
  const qc = useQueryClient();

  const { data: profile, isLoading: loadingProfile } = useQuery({
    queryKey: ["profile", "me"],
    queryFn: api.getMeProfile,
  });

  const { data: offer } = useQuery({
    queryKey: ["offer", "me"],
    queryFn: api.getMyOffer,
    retry: false,
  });

  const { data: creditsSummary } = useQuery({
    queryKey: ["credits-summary", "me"],
    queryFn: api.getCreditsSummary,
    retry: false,
  });

  const [form, setForm] = useState<Profile | null>(null);
  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: (body: Profile) => api.saveMeProfile(body),
    onSuccess: async () => {
      toast.success("Profile saved");
      await qc.invalidateQueries({ queryKey: ["profile", "me"] });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to save"),
  });

  const [newOfferCap, setNewOfferCap] = useState<number>(5);

  const createOffer = useMutation({
    mutationFn: () =>
      api.createOffer({
        categories: form?.skillsTags?.length ? form!.skillsTags! : ["general"],
        freeHoursCap: newOfferCap,
        acceptedPaymentModes: ["sadaqah"],
        materialsPolicy: "materials reimbursed by beneficiary",
        discountPolicy: null,
      } as Offer),
    onSuccess: async () => {
      toast.success("Offer created");
      await qc.invalidateQueries({ queryKey: ["offer", "me"] });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to create offer"),
  });

  if (loadingProfile && !form) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <p>Loading…</p>
      </main>
    );
  }

  if (!form) {
    const defaults: Profile = {
      languages: [],
      serviceAreaKm: 10,
      availabilitySlots: [],
      crossGenderPolicy: "same_only",
      mahramPreference: "preferred",
      bio: "",
      skillsTags: [],
    };
    setForm(defaults);
    return null;
  }

  const languagesInput = (form.languages || []).join(", ");
  const skillsInput = (form.skillsTags || []).join(", ");

  return (
    <main className="mx-auto max-w-3xl p-8 space-y-6">
      <h1 className="text-2xl font-semibold">My Profile</h1>

      <div className="mb-4">
        <AvatarEditor />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Basic info</CardTitle>
          <CardDescription>Update your public information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Languages (comma separated)</Label>
            <Input
              value={languagesInput}
              onChange={(e) =>
                setForm((f) => ({
                  ...f!,
                  languages: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                }))
              }
            />
          </div>

          <div>
            <Label>Service area (km)</Label>
            <Input
              type="number"
              value={form.serviceAreaKm}
              onChange={(e) =>
                setForm((f) => ({ ...f!, serviceAreaKm: parseInt(e.target.value || "0") }))
              }
            />
          </div>

          <div>
            <Label>Cross-gender policy</Label>
            <div className="flex gap-2 mt-2">
              {(["same_only", "real_need_ok"] as const).map((val) => (
                <Button
                  key={val}
                  variant={form.crossGenderPolicy === val ? "default" : "outline"}
                  onClick={() => setForm((f) => ({ ...f!, crossGenderPolicy: val }))}
                >
                  {val === "same_only" ? "Same gender only" : "Allow in real-need"}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Label>Mahram preference</Label>
            <div className="flex gap-2 mt-2">
              {(["preferred", "not_required"] as const).map((val) => (
                <Button
                  key={val}
                  variant={form.mahramPreference === val ? "default" : "outline"}
                  onClick={() => setForm((f) => ({ ...f!, mahramPreference: val }))}
                >
                  {val === "preferred" ? "Preferred" : "Not required"}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Label>Bio</Label>
            <Textarea
              value={form.bio || ""}
              onChange={(e) => setForm((f) => ({ ...f!, bio: e.target.value }))}
              rows={4}
            />
          </div>

          <div>
            <Label>Skills (comma separated)</Label>
            <Input
              value={skillsInput}
              onChange={(e) =>
                setForm((f) => ({
                  ...f!,
                  skillsTags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                }))
              }
            />
          </div>

          <div className="flex justify-end">
            <Button onClick={() => saveMutation.mutate(form!)} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : "Save profile"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Offer (professional)</CardTitle>
          <CardDescription>Create or review your current public offer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {offer ? (
            <>
              <div><strong>Categories:</strong> {offer.categories?.join(", ") || "—"}</div>
              <div><strong>Free hours cap:</strong> {offer.freeHoursCap}</div>
              <div><strong>Accepted payments:</strong> {offer.acceptedPaymentModes?.join(", ") || "—"}</div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <Label className="min-w-32">Free hours cap</Label>
                <Input
                  type="number"
                  min={1}
                  max={40}
                  value={newOfferCap}
                  onChange={(e) => setNewOfferCap(parseInt(e.target.value || "5"))}
                  className="w-32"
                />
              </div>
              <Button onClick={() => createOffer.mutate()} disabled={createOffer.isPending}>
                {createOffer.isPending ? "Creating…" : "Create my offer"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Credits (last 90 days)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-lg">
            {creditsSummary ? creditsSummary.creditsLast90 : "—"}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}



