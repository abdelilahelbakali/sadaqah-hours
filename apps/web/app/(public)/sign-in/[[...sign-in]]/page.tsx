"use client";
import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <main className="min-h-[60vh] flex items-center justify-center p-6">
      <SignIn routing="path" path="/sign-in" />
    </main>
  );
}
