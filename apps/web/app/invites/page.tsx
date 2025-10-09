"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Invite = Awaited<ReturnType<typeof api.getMyInvites>> extends (infer R)[] ? R : any;

export default function InvitesPage() {
  const [items, setItems] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);

  function refresh() {
    setLoading(true);
    api.getMyInvites().then((data) => {
      setItems(data || []);
      setLoading(false);
    });
  }

  useEffect(() => { refresh(); }, []);

  async function act(id: string, action: "accept" | "decline") {
    try {
      await api.updateInvite(id, action);
      toast.success(`Invite ${action}ed`);
      refresh();
    } catch (e) {
      toast.error("Action failed");
      console.error(e);
    }
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold">My Invites</h1>

      {loading && <p>Loading…</p>}
      {!loading && items.length === 0 && <p className="text-muted-foreground">No invites yet.</p>}

      {!loading &&
        items.map((inv) => (
          <Card key={inv.id}>
            <CardHeader>
              <CardTitle className="text-base">Invite #{inv.id}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm">Request: {inv.requestId}</p>
              <p className="text-sm">Status: {inv.status}</p>
              <div className="flex gap-2">
                <Button onClick={() => act(inv.id, "accept")} disabled={inv.status !== "pending"}>
                  Accept
                </Button>
                <Button variant="outline" onClick={() => act(inv.id, "decline")} disabled={inv.status !== "pending"}>
                  Decline
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}

