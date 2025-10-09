"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { Route } from "next";

type Req = Awaited<ReturnType<typeof api.getMyRequests>> extends (infer R)[] ? R : any;

export default function RequestsPage() {
  const [items, setItems] = useState<Req[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getMyRequests()
      .then((data) => setItems(data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Requests</h1>
        <Link href={"/requests/new" as Route}>
          <Button>Create request</Button>
        </Link>
      </div>

      {loading && <p>Loading…</p>}

      {!loading && items.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>No requests yet</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Create your first request to get matched.</p>
          </CardContent>
        </Card>
      )}

      {!loading &&
        items.map((r) => (
          <Card key={r.id}>
            <CardHeader>
              <CardTitle className="text-base">
                #{r.id} — {r.category ?? "General"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="text-sm">{r.description}</p>
              <p className="text-sm text-muted-foreground">Status: {r.status}</p>
              <div className="pt-2">
                <Link className="underline text-sm" href={`/requests/${r.id}/matching` as Route}>
                  View matches
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}






  