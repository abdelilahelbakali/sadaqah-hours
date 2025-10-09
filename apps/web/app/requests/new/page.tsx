"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Mode = "online" | "in_person";
type Urgency = "normal" | "soon" | "urgent";
type Tri = "require" | "prefer" | "ignore";

type Slot = { weekday: number; from: string; to: string };

const CATEGORIES = [
  "Legal Advice",
  "Tax Assistance",
  "Business Consulting",
  "Educational Support",
  "Healthcare Guidance",
  "Technology Support",
  "Career Coaching",
  "Financial Planning",
  "Translation",
  "Engineering",
  "Marketing",
  "Accounting",
  "General",
];

const LANGS = ["English", "Arabic", "French", "German", "Dutch", "Spanish"];

export default function NewRequestPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  // “Request help” style data (NOT profile!)
  const [category, setCategory] = useState("General");
  const [description, setDescription] = useState("");

  const [mode, setMode] = useState<Mode>("online");
  const [urgency, setUrgency] = useState<Urgency>("normal");

  const [preferredLanguages, setPreferredLanguages] = useState<string[]>([]);
  const [preferredSlots, setPreferredSlots] = useState<Slot[]>([]);
  const [locationText, setLocationText] = useState("");

  const [genderPairing, setGenderPairing] = useState<Tri>("require");
  const [realNeedOverride, setRealNeedOverride] = useState(false);
  const [mahramOption, setMahramOption] = useState(false);

  const addSlot = () => setPreferredSlots((a) => [...a, { weekday: 1, from: "09:00", to: "10:00" }]);
  const updateSlot = (i: number, patch: Partial<Slot>) =>
    setPreferredSlots((a) => a.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  const removeSlot = (i: number) => setPreferredSlots((a) => a.filter((_, idx) => idx !== i));

  const toggleLang = (l: string) =>
    setPreferredLanguages((xs) => (xs.includes(l) ? xs.filter((y) => y !== l) : [...xs, l]));

  async function submit() {
    try {
      setSaving(true);

      // 👉 SERVER-FRIENDLY snake_case payload
      const body = {
        category,
        description,
        mode,                       // "online" | "in_person"
        urgency,                    // "normal" | "soon" | "urgent"

        preferred_languages: preferredLanguages,
        preferred_slots: preferredSlots,          // [{ weekday, from, to }, ...]
        safeguarding_flags: [],                   // keep empty array if none

        // keep location simple; back-end DTOs often reject nested objects here
        location: mode === "online" ? null : (locationText.trim() || null),

        gender_pairing: genderPairing,            // "require" | "prefer" | "ignore"
        real_need_override: realNeedOverride,     // boolean
        mahram_option: mahramOption,              // boolean

        payment_preference: "sadaqah",
        weights_json: {
          SkillMatch: 8,
          AvailabilityOverlap: 6,
          DistanceScore: mode === "online" ? 0 : 5,
          LanguageMatch: 7,
          CompetencyTier: 5,
        },
        status: "open",
      } as const;

      const req = await api.createRequest(body as any);
      toast.success("Request created");
      router.push(`/requests/${req.id}/matching` as Route);
    } catch (e: any) {
      let msg = "Failed to create request";
      try {
        const parsed = JSON.parse(e?.message ?? "{}");
        if (parsed?.message) msg = parsed.message;
      } catch {}
      toast.error(msg);
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Create request</CardTitle>
          <CardDescription>Describe your need and your preferences (this will NOT change your profile)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label>Category</Label>
            <Input
              list="req-cats"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Educational Support"
            />
            <datalist id="req-cats">
              {CATEGORIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div>
            <Label>Description</Label>
            <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <Label>Mode</Label>
              <div className="mt-2 flex gap-2">
                {(["online", "in_person"] as const).map((m) => (
                  <Button key={m} variant={mode === m ? "default" : "outline"} onClick={() => setMode(m)}>
                    {m === "online" ? "Online" : "In-person"}
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex-1">
              <Label>Urgency</Label>
              <div className="mt-2 flex gap-2">
                {(["normal", "soon", "urgent"] as const).map((u) => (
                  <Button key={u} variant={urgency === u ? "default" : "outline"} onClick={() => setUrgency(u)}>
                    {u}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {mode === "in_person" && (
            <div>
              <Label>Location (address / area)</Label>
              <Input
                value={locationText}
                onChange={(e) => setLocationText(e.target.value)}
                placeholder="Amsterdam, or a specific address"
              />
            </div>
          )}

          <div>
            <Label>Preferred languages</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {LANGS.map((l) => (
                <Button
                  key={l}
                  size="sm"
                  variant={preferredLanguages.includes(l) ? "default" : "outline"}
                  onClick={() => toggleLang(l)}
                >
                  {l}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Label>Preferred time slots</Label>
            <div className="mt-2 space-y-2">
              {preferredSlots.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <select
                    className="border rounded px-2 py-1"
                    value={s.weekday}
                    onChange={(e) => updateSlot(i, { weekday: parseInt(e.target.value, 10) })}
                  >
                    <option value={1}>Mon</option>
                    <option value={2}>Tue</option>
                    <option value={3}>Wed</option>
                    <option value={4}>Thu</option>
                    <option value={5}>Fri</option>
                    <option value={6}>Sat</option>
                    <option value={0}>Sun</option>
                  </select>
                  <Input
                    className="w-28"
                    type="time"
                    value={s.from}
                    onChange={(e) => updateSlot(i, { from: e.target.value })}
                  />
                  <span>to</span>
                  <Input
                    className="w-28"
                    type="time"
                    value={s.to}
                    onChange={(e) => updateSlot(i, { to: e.target.value })}
                  />
                  <Button variant="outline" onClick={() => removeSlot(i)}>
                    Remove
                  </Button>
                </div>
              ))}
              <Button variant="outline" onClick={addSlot}>
                Add slot
              </Button>
            </div>
          </div>

          <div>
            <Label>Safeguarding</Label>
            <div className="mt-2 flex gap-2">
              {(["require", "prefer", "ignore"] as const).map((g) => (
                <Button
                  key={g}
                  variant={genderPairing === g ? "default" : "outline"}
                  onClick={() => setGenderPairing(g)}
                >
                  {g === "require" ? "Same-gender required" : g === "prefer" ? "Same-gender preferred" : "No preference"}
                </Button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={realNeedOverride} onChange={(e) => setRealNeedOverride(e.target.checked)} />
                Real-need override allowed
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={mahramOption} onChange={(e) => setMahramOption(e.target.checked)} />
                I can arrange a mahram
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={submit} disabled={saving || !description.trim()}>
              {saving ? "Creating…" : "Create request"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}



