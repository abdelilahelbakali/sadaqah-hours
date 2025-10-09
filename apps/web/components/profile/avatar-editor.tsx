"use client";

import { useRef, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export default function AvatarEditor() {
  const { user } = useUser();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [saving, setSaving] = useState(false);

  const openPicker = () => inputRef.current?.click();

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      setSaving(true);
      await user.setProfileImage({ file }); // Clerk upload
    } finally {
      setSaving(false);
      e.target.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={openPicker}
        className="rounded-full overflow-hidden ring-2 ring-primary/30"
        title="Change profile picture"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={user?.imageUrl || "https://placehold.co/96x96?text=+"}
          alt="Profile"
          className="h-24 w-24 object-cover"
        />
      </button>
      <div className="space-y-1">
        <div className="text-sm text-muted-foreground">Click the picture to upload a new one</div>
        <Button type="button" onClick={openPicker} disabled={saving}>
          {saving ? "Uploading…" : "Upload new photo"}
        </Button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onPick}
      />
    </div>
  );
}
