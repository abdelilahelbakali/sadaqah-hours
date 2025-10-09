"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type NotificationItem } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["notifications", "me"],
    queryFn: () => api.getNotifications(20),
  });

  const markOne = useMutation({
    mutationFn: (id: string) => api.seenNotification(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["notifications", "me"] });
    },
    onError: (e: any) => toast.error(e?.message || "Failed"),
  });

  const markAll = useMutation({
    mutationFn: () => api.seenAllNotifications(),
    onSuccess: async () => {
      toast.success("All notifications marked seen");
      await qc.invalidateQueries({ queryKey: ["notifications", "me"] });
    },
  });

  return (
    <main className="mx-auto max-w-4xl p-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <Button variant="outline" onClick={() => markAll.mutate()} disabled={markAll.isPending}>
          Mark all as seen
        </Button>
      </div>
      {isLoading && <p>Loading…</p>}
      <div className="grid gap-4">
        {(data || []).map((n: NotificationItem) => (
          <Card key={n.id}>
            <CardHeader>
              <CardTitle>{n.type}</CardTitle>
              <CardDescription>
                {n.seenAt ? "Seen" : "Unseen"} • {n.createdAt || ""}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <pre className="text-xs whitespace-pre-wrap">
                {n.data_json ? JSON.stringify(n.data_json, null, 2) : "—"}
              </pre>
              {!n.seenAt && (
                <Button onClick={() => markOne.mutate(n.id)} disabled={markOne.isPending}>
                  Mark seen
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
        {!isLoading && (data || []).length === 0 && <p>No notifications.</p>}
      </div>
    </main>
  );
}
