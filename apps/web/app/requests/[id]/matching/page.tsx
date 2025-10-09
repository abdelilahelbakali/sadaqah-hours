"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type MatchItem = {
  id?: string;
  proId: string;
  matchScore: number;
  matchScoreBreakdownJson?: any;
  status: "suggested";
};

export default function MatchingPage() {
  const params = useParams<{ id: string }>();
  const requestId = params.id;

  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [manualPro, setManualPro] = useState("");

  async function load() {
    try {
      setLoading(true);
      // 404 if not your request — this protects the page
      await api.getRequest(requestId);
      const res = await api.getMatchSuggestions(requestId);
      setMatches(res?.matches || []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load matches");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (requestId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  async function invite(proId: string) {
    try {
      await api.createInvite({ requestId, proId });
      toast.success("Invite sent");
    } catch (e) {
      toast.error("Failed to send invite");
      console.error(e);
    }
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold">Matches for request #{requestId}</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Invite by proId</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Input
            placeholder="e.g. u_professional_1"
            value={manualPro}
            onChange={(e) => setManualPro(e.target.value)}
          />
          <Button onClick={() => manualPro && invite(manualPro)} disabled={!manualPro}>
            Invite
          </Button>
        </CardContent>
      </Card>

      {loading && <p>Loading…</p>}
      {!loading && matches.length === 0 && <p className="text-muted-foreground">No suggestions yet.</p>}

      {!loading &&
        matches.map((m, idx) => (
          <Card key={m.id || idx}>
            <CardHeader>
              <CardTitle className="text-base">
                Pro {m.proId} — score {m.matchScore.toFixed(2)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {m.matchScoreBreakdownJson && (
                <pre className="text-xs bg-muted rounded p-3 overflow-auto">
                  {JSON.stringify(m.matchScoreBreakdownJson, null, 2)}
                </pre>
              )}
              <Button onClick={() => invite(m.proId)}>Invite</Button>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}


