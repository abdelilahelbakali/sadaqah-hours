// apps/web/components/dev-user-switcher.tsx
"use client";

import { useEffect, useState } from "react";

const isLocal = () =>
  typeof window !== "undefined" &&
  typeof process !== "undefined" &&
  (process.env.NEXT_PUBLIC_API_BASE ?? "").includes("localhost");

export default function DevUserSwitcher() {
  const [mounted, setMounted] = useState(false);
  const [val, setVal] = useState("");

  useEffect(() => {
    setMounted(true);
    const current = localStorage.getItem("devUserId") || "";
    setVal(current);
  }, []);

  if (!mounted || !isLocal()) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 12,
        right: 12,
        display: "flex",
        gap: 6,
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: 8,
        padding: 8,
        zIndex: 9999,
      }}
    >
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        placeholder="u_beneficiary_1"
        style={{ padding: 6, border: "1px solid #e5e7eb", borderRadius: 6 }}
      />
      <button
        onClick={() => {
          localStorage.setItem("devUserId", val.trim());
          location.reload();
        }}
        style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db" }}
      >
        Set & Reload
      </button>
      <button
        onClick={() => {
          localStorage.removeItem("devUserId");
          location.reload();
        }}
        style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db" }}
      >
        Clear
      </button>
    </div>
  );
}




