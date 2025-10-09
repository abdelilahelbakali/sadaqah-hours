"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

type Booking = Awaited<ReturnType<typeof api.getMyBookings>> extends (infer R)[] ? R : any;

export default function BookingsPage() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyBookings()
      .then((data) => setItems(data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold">My Bookings</h1>

      {loading && <p>Loading…</p>}
      {!loading && items.length === 0 && <p className="text-muted-foreground">No bookings yet.</p>}

      {!loading &&
        items.map((b) => (
          <Card key={b.id}>
            <CardHeader>
              <CardTitle className="text-base">Booking #{b.id}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="text-sm">Status: {b.status ?? (b.endedAt ? "completed" : b.startedAt ? "in_progress" : "scheduled")}</p>
              <p className="text-sm text-muted-foreground">
                Hours: {b.actualHours ?? 0} · Credits: {b.creditsLogged ?? 0}
              </p>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}

