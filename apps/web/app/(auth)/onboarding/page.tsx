"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";
import { Users, Heart, ArrowRight, ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";

type Role = "beneficiary" | "professional";
type Mode = "online" | "in_person";
type Urgency = "normal" | "soon" | "urgent";

interface OnboardingData {
  role: Role;
  // shared / profile-ish (kept, you asked to retain)
  languages: string[];
  serviceAreaKm: number;
  availabilitySlots: Array<{ weekday: number; from: string; to: string }>;
  crossGenderPolicy: "same_only" | "real_need_ok";
  mahramPreference: "preferred" | "not_required";
  bio: string;
  skillsTags: string[];
  freeHoursCap?: number;

  // beneficiary → new request (added)
  requestCategory: string;
  requestDescription: string;
  requestMode: Mode;
  requestUrgency: Urgency;
  requestLocationText: string;
}

export default function OnboardingPage() {
  const { t } = useI18n();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    role: "beneficiary",
    languages: [],
    serviceAreaKm: 10,
    availabilitySlots: [],
    crossGenderPolicy: "same_only",
    mahramPreference: "preferred",
    bio: "",
    skillsTags: [],

    requestCategory: "General",
    requestDescription: "",
    requestMode: "online",
    requestUrgency: "normal",
    requestLocationText: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  // read ?role= on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const role = params.get("role") as Role | null;
    if (role && role !== data.role) {
      setData((prev) => ({ ...prev, role }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalSteps = data.role === "professional" ? 5 : 4;

  const handleRoleSelect = (role: Role) => {
    setData((prev) => ({ ...prev, role }));
    setStep(2);
    const sp = new URLSearchParams(window.location.search);
    sp.set("role", role);
    window.history.replaceState(null, "", `?${sp.toString()}`);
  };

  const handleLanguageToggle = (lang: string) => {
    setData((prev) => ({
      ...prev,
      languages: prev.languages.includes(lang)
        ? prev.languages.filter((l) => l !== lang)
        : [...prev.languages, lang],
    }));
  };

  const handleSkillToggle = (skill: string) => {
    setData((prev) => {
      const next = prev.skillsTags.includes(skill)
        ? prev.skillsTags.filter((s) => s !== skill)
        : [...prev.skillsTags, skill];

      // if beneficiary hasn't typed a category, keep it in sync with first selected skill
      const requestCategory =
        prev.role === "beneficiary" && (!prev.requestCategory || prev.requestCategory === "General")
          ? (next[0] ?? "General")
          : prev.requestCategory;

      return { ...prev, skillsTags: next, requestCategory };
    });
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // Keep your current “profile” save (you asked to retain LinkedIn-like info later)
      await api.saveMeProfile({
        languages: data.languages,
        serviceAreaKm: data.serviceAreaKm,
        availabilitySlots: data.availabilitySlots,
        crossGenderPolicy: data.crossGenderPolicy,
        mahramPreference: data.mahramPreference,
        bio: data.bio,
        skillsTags: data.skillsTags,
      });

      if (data.role === "professional") {
        // Create an Offer now
        await api.createOffer({
          categories: data.skillsTags.length ? data.skillsTags : ["general"],
          freeHoursCap: data.freeHoursCap || 5,
          acceptedPaymentModes: ["sadaqah"],
          materialsPolicy: "materials reimbursed by beneficiary",
          discountPolicy: null,
          active: true,
        });

        toast.success("Offer created!");
        router.push("/offers" as Route);
        return;
      }

      // role === beneficiary → create a Request directly from answers
      const body = {
        category: data.requestCategory || data.skillsTags[0] || "General",
        description: data.requestDescription || data.bio || "",
        mode: data.requestMode,            // "online" | "in_person"
        urgency: data.requestUrgency,      // "normal" | "soon" | "urgent"

        preferred_languages: data.languages,
        preferred_slots: data.availabilitySlots, // [{ weekday, from, to }]

        // map safeguarding from profile prefs
        gender_pairing: data.crossGenderPolicy === "same_only" ? "require" : "prefer",
        real_need_override: data.crossGenderPolicy === "real_need_ok",
        mahram_option: data.mahramPreference === "preferred",

        safeguarding_flags: [],
        location:
          data.requestMode === "in_person" && data.requestLocationText.trim()
            ? data.requestLocationText.trim()
            : null,

        payment_preference: "sadaqah",
        weights_json: {
          SkillMatch: 8,
          AvailabilityOverlap: 6,
          DistanceScore: data.requestMode === "online" ? 0 : 5,
          LanguageMatch: 7,
          CompetencyTier: 5,
        },
        status: "open",
      } as const;

      const req = await api.createRequest(body as any);
      toast.success("Request created!");
      router.push(`/requests/${req.id}/matching` as Route);
    } catch (e: any) {
      let msg = "Failed to complete onboarding";
      try {
        const parsed = JSON.parse(e?.message ?? "{}");
        if (parsed?.message) msg = parsed.message;
      } catch {}
      toast.error(msg);
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
    else handleSubmit();
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const commonLanguages = ["English", "Dutch", "Arabic", "French", "German", "Spanish"];
  const commonSkills = [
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

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t("onboarding.title")}</CardTitle>
          <CardDescription>
            Step {step} of {totalSteps}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>

          {/* Step 1: choose role */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-center">What brings you here?</h3>
              <div className="grid gap-4">
                <Card
                  className={`cursor-pointer card-hover ${data.role === "beneficiary" ? "ring-2 ring-primary" : ""}`}
                  onClick={() => handleRoleSelect("beneficiary")}
                >
                  <CardHeader className="text-center">
                    <Heart className="w-12 h-12 mx-auto mb-2 text-primary" />
                    <CardTitle>{t("onboarding.role.beneficiary")}</CardTitle>
                    <CardDescription>Get help from qualified professionals in your community</CardDescription>
                  </CardHeader>
                </Card>

                <Card
                  className={`cursor-pointer card-hover ${data.role === "professional" ? "ring-2 ring-primary" : ""}`}
                  onClick={() => handleRoleSelect("professional")}
                >
                  <CardHeader className="text-center">
                    <Users className="w-12 h-12 mx-auto mb-2 text-trust" />
                    <CardTitle>{t("onboarding.role.professional")}</CardTitle>
                    <CardDescription>Share your expertise as sadaqah and help others</CardDescription>
                  </CardHeader>
                </Card>
              </div>
            </div>
          )}

          {/* Step 2: languages + service area */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <Label className="text-base font-semibold">{t("profile.languages")}</Label>
                <p className="text-sm text-muted-foreground mb-3">Select languages you're comfortable with</p>
                <div className="grid grid-cols-2 gap-2">
                  {commonLanguages.map((lang) => (
                    <Button
                      key={lang}
                      variant={data.languages.includes(lang) ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleLanguageToggle(lang)}
                      className="justify-start"
                    >
                      {data.languages.includes(lang) && <Check className="w-4 h-4 mr-2" />}
                      {lang}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="serviceArea" className="text-base font-semibold">
                  {t("profile.serviceArea")}
                </Label>
                <p className="text-sm text-muted-foreground mb-3">How far are you willing to travel? (km)</p>
                <div className="space-y-2">
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="5"
                    value={data.serviceAreaKm}
                    onChange={(e) => setData((prev) => ({ ...prev, serviceAreaKm: parseInt(e.target.value) }))}
                    className="w-full"
                  />
                  <div className="text-center text-sm text-muted-foreground">{data.serviceAreaKm} km radius</div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: safeguarding */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <Label className="text-base font-semibold">{t("profile.crossGender")}</Label>
                <p className="text-sm text-muted-foreground mb-3">Your preference for gender pairing</p>
                <div className="space-y-2">
                  {[
                    { value: "same_only", label: "Same gender only" },
                    { value: "real_need_ok", label: "Allow opposite gender in real need situations" },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      variant={data.crossGenderPolicy === option.value ? "default" : "outline"}
                      onClick={() => setData((prev) => ({ ...prev, crossGenderPolicy: option.value as any }))}
                      className="w-full justify-start"
                    >
                      {data.crossGenderPolicy === option.value && <Check className="w-4 h-4 mr-2" />}
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-semibold">{t("profile.mahram")}</Label>
                <p className="text-sm text-muted-foreground mb-3">Mahram preference for sessions</p>
                <div className="space-y-2">
                  {[
                    { value: "preferred", label: "Preferred when possible" },
                    { value: "not_required", label: "Not required" },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      variant={data.mahramPreference === option.value ? "default" : "outline"}
                      onClick={() => setData((prev) => ({ ...prev, mahramPreference: option.value as any }))}
                      className="w-full justify-start"
                    >
                      {data.mahramPreference === option.value && <Check className="w-4 h-4 mr-2" />}
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: bio + beneficiary request details OR professional skills/hours */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="bio" className="text-base font-semibold">
                  {t("profile.bio")}
                </Label>
                <p className="text-sm text-muted-foreground mb-3">
                  {data.role === "professional"
                    ? "Tell people about your experience and expertise"
                    : "Optional: Tell us a bit about yourself"}
                </p>
                <Textarea
                  id="bio"
                  placeholder="Write a brief introduction..."
                  value={data.bio}
                  onChange={(e) => setData((prev) => ({ ...prev, bio: e.target.value }))}
                  rows={4}
                />
              </div>

              {/* beneficiary: collect minimal request fields now */}
              {data.role === "beneficiary" && (
                <div className="space-y-6">
                  <div>
                    <Label className="text-base font-semibold">What kind of help do you need?</Label>
                    <p className="text-sm text-muted-foreground mb-3">Pick a category and add a short description</p>
                    <Input
                      list="onb-cat"
                      value={data.requestCategory}
                      onChange={(e) => setData((prev) => ({ ...prev, requestCategory: e.target.value }))}
                      placeholder="e.g. Educational Support"
                    />
                    <datalist id="onb-cat">
                      {commonSkills.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                    <Textarea
                      className="mt-3"
                      rows={3}
                      placeholder="Briefly describe your need"
                      value={data.requestDescription}
                      onChange={(e) => setData((prev) => ({ ...prev, requestDescription: e.target.value }))}
                    />
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-1">
                      <Label>Mode</Label>
                      <div className="mt-2 flex gap-2">
                        {(["online", "in_person"] as const).map((m) => (
                          <Button
                            key={m}
                            variant={data.requestMode === m ? "default" : "outline"}
                            onClick={() => setData((prev) => ({ ...prev, requestMode: m }))}
                          >
                            {m === "online" ? "Online" : "In-person"}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div className="flex-1">
                      <Label>Urgency</Label>
                      <div className="mt-2 flex gap-2">
                        {(["normal", "soon", "urgent"] as const).map((u) => (
                          <Button
                            key={u}
                            variant={data.requestUrgency === u ? "default" : "outline"}
                            onClick={() => setData((prev) => ({ ...prev, requestUrgency: u }))}
                          >
                            {u}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {data.requestMode === "in_person" && (
                    <div>
                      <Label>Location (address / area)</Label>
                      <Input
                        value={data.requestLocationText}
                        onChange={(e) => setData((prev) => ({ ...prev, requestLocationText: e.target.value }))}
                        placeholder="Amsterdam, or a specific address"
                      />
                    </div>
                  )}

                  <div>
                    <Label className="text-base font-semibold">Areas of interest</Label>
                    <p className="text-sm text-muted-foreground mb-3">Optional: select the areas that fit your need</p>
                    <div className="grid grid-cols-2 gap-2">
                      {commonSkills.map((skill) => (
                        <Button
                          key={skill}
                          variant={data.skillsTags.includes(skill) ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleSkillToggle(skill)}
                          className="justify-start text-xs"
                        >
                          {data.skillsTags.includes(skill) && <Check className="w-3 h-3 mr-1" />}
                          {skill}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* professional: skills here; hours on step 5 (unchanged) */}
              {data.role === "professional" && (
                <div>
                  <Label className="text-base font-semibold">{t("profile.skills")}</Label>
                  <p className="text-sm text-muted-foreground mb-3">Select your areas of expertise</p>
                  <div className="grid grid-cols-2 gap-2">
                    {commonSkills.map((skill) => (
                      <Button
                        key={skill}
                        variant={data.skillsTags.includes(skill) ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleSkillToggle(skill)}
                        className="justify-start text-xs"
                      >
                        {data.skillsTags.includes(skill) && <Check className="w-3 h-3 mr-1" />}
                        {skill}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 5: professional hours cap */}
          {step === 5 && data.role === "professional" && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="freeHours" className="text-base font-semibold">
                  Free Hours Cap
                </Label>
                <p className="text-sm text-muted-foreground mb-3">
                  How many hours per month would you like to offer as sadaqah?
                </p>
                <Input
                  id="freeHours"
                  type="number"
                  min="1"
                  max="40"
                  value={data.freeHoursCap || 5}
                  onChange={(e) => setData((prev) => ({ ...prev, freeHoursCap: parseInt(e.target.value) || 0 }))}
                />
              </div>

              <Card className="bg-secondary/30">
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">
                    <strong>Note:</strong> Services are provided as sadaqah (free of charge). Materials and
                    expenses will be reimbursed by the beneficiary when applicable.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="flex justify-between pt-6">
            <Button variant="outline" onClick={prevStep} disabled={step === 1}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t("common.back")}
            </Button>

            <Button
              onClick={nextStep}
              disabled={
                isLoading ||
                (step === 2 && data.languages.length === 0) ||
                (step === totalSteps && data.role === "beneficiary" && !data.requestCategory.trim())
              }
            >
              {step === totalSteps ? (isLoading ? t("common.loading") : "Complete") : (
                <>
                  {t("common.next")}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
