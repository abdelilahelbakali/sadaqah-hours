const BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";
const IS_LOCAL_API = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(BASE);

type Json = Record<string, any> | any[];

export type Profile = {
  languages: string[];
  serviceAreaKm: number;
  availabilitySlots?: any[];
  crossGenderPolicy: "same_only" | "real_need_ok";
  mahramPreference: "preferred" | "not_required";
  bio?: string;
  skillsTags?: string[];
};

export type Offer = {
  id?: string;
  title?: string | null;
  details?: string | null;
  languages?: string[];
  serviceAreaKm?: number | null;
  categories: string[];
  freeHoursCap: number;
  acceptedPaymentModes: string[];
  materialsPolicy?: string | null;
  discountPolicy?: string | null;
  active?: boolean;
  ownerId?: string;
  ownerName?: string | null;
};

export type RequestItem = {
  id: string;
  category: string;
  description: string;
  status: string;
  createdAt?: string;
};

export type Invite = {
  id: string;
  requestId: string;
  proId: string;
  status: string;
  createdAt?: string;
};

export type Booking = {
  id: string;
  matchId: string;
  status?: string;
  startedAt?: string | null;
  endedAt?: string | null;
  actualHours?: number | null;
  creditsLogged?: number | null;
};

export type NotificationItem = {
  id: string;
  type: string;
  data_json?: any;
  seenAt?: string | null;
  createdAt?: string;
};

export type MatchSuggestion = {
  id?: string;
  proId: string;
  matchScore: number;
  matchScoreBreakdownJson?: any;
  status: "suggested";
};

export type Review = {
  id?: string;
  fromId?: string;
  toId: string;
  stars: number;
  tags?: string[];
  comment?: string;
};

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  if (IS_LOCAL_API) {
    if (typeof window !== "undefined") {
      const devId = window.localStorage.getItem("devUserId") || "u_beneficiary_1";
      headers["x-user-id"] = devId;
    }
    return headers;
  }
  try {
    const mod = await import("@clerk/nextjs");
    // @ts-ignore
    const token = await mod.getToken?.({ template: "default" });
    if (token) headers.Authorization = `Bearer ${token}`;
  } catch {}
  return headers;
}

async function http<T>(path: string, opts: RequestInit & { json?: Json } = {}): Promise<T> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(await getAuthHeaders()),
    ...(opts.headers || {}),
  };
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers,
    body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.body,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error(`API ${opts.method || "GET"} ${path} → ${res.status}`, text);
    throw new Error(text || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  try {
    return (await res.json()) as T;
  } catch {
    return undefined as T;
  }
}

export const api = {
  // Profiles
  getMeProfile(): Promise<Profile> {
    return http("/profiles/me");
  },
  saveMeProfile(input: Profile) {
    return http("/profiles/me", { method: "POST", json: input });
  },

  // Offers
  getMyOffer(): Promise<Offer> {
    return http("/offers/me");
  },
  createOffer(input: Offer): Promise<Offer> {
    return http("/offers", { method: "POST", json: input });
  },
  updateOffer(id: string, patch: Partial<Offer>): Promise<Offer> {
    return http(`/offers/${id}`, { method: "PATCH", json: patch });
  },

  // List ALL offers; do not pass a limit so backend returns full set.
  async listOffers(): Promise<Offer[]> {
    try {
      const list = await http<Offer[]>(`/offers`);
      return Array.isArray(list) ? list : [];
    } catch {
      try {
        const mine = await api.getMyOffer();
        return mine ? [mine] : [];
      } catch {
        return [];
      }
    }
  },

  // Single offer with fallback to cache/me
  async getOffer(id: string): Promise<Offer | undefined> {
    try {
      return await http<Offer>(`/offers/${id}`);
    } catch {
      if (typeof window !== "undefined") {
        const raw = window.localStorage.getItem("offers_cache");
        if (raw) {
          const arr = JSON.parse(raw) as Offer[];
          const hit = arr.find((o) => o.id === id);
          if (hit) return hit;
        }
      }
      try {
        const mine = await api.getMyOffer();
        if (mine?.id === id) return mine;
      } catch {}
      return undefined;
    }
  },

  // Requests
  getMyRequests(): Promise<RequestItem[]> {
    return http("/requests/me");
  },
  async getRequest(id: string): Promise<RequestItem | null> {
    try {
      return await http(`/requests/${id}`);
    } catch (e: any) {
      const msg = String(e?.message || "");
      if (msg.includes("Not Found")) return null; // swallow missing
      throw e;
    }
  },
  createRequest(body: any): Promise<RequestItem> {
    return http("/requests", { method: "POST", json: body });
  },

  // Matching
  getMatchSuggestions(requestId: string): Promise<{ matches: MatchSuggestion[]; totalCount: number }> {
    return http("/match", { method: "POST", json: { requestId } });
  },

  // Invites — backend may expect {status:"accepted"} not {action:"accept"}
  async updateInvite(id: string, action: "accept" | "decline"): Promise<Invite> {
    const status = action === "accept" ? "accepted" : "declined";
    try {
      // Try the backend-friendly payload first
      return await http(`/invites/${id}`, { method: "PATCH", json: { status } });
    } catch {
      // Fallback to your previous shape if server supports it
      return await http(`/invites/${id}`, { method: "PATCH", json: { action } });
    }
  },

  // Bookings
  getMyBookings(): Promise<Booking[]> {
    return http("/bookings/me");
  },
  async getBooking(id: string): Promise<Booking | null> {
    try {
      return await http(`/bookings/${id}`);
    } catch (e: any) {
      const msg = String(e?.message || "");
      if (msg.includes("Not Found")) return null; // swallow missing
      throw e;
    }
  },
  createBooking(input: {
    matchId: string;
    agreedSlots: Array<{ from: string; to: string }>;
    location?: any;
    checklist?: any;
    effortBand?: "light" | "standard" | "specialist";
  }): Promise<Booking> {
    return http("/bookings", { method: "POST", json: input });
  },
  bookingStartStop(id: string, action: "start" | "stop", timestamp?: string): Promise<Booking> {
    return http(`/bookings/${id}/time`, { method: "PATCH", json: { action, timestamp } });
  },
  bookingComplete(id: string, data: { finalChecklist?: any; actualHours?: number }): Promise<Booking> {
    return http(`/bookings/${id}/complete`, { method: "PATCH", json: data });
  },

  // Reviews
  createReview(body: Review) {
    return http("/reviews", { method: "POST", json: body });
  },
  getMyReviewsGiven(): Promise<Review[]> {
    return http<Review[]>("/reviews/me/given").catch(() => [] as Review[]);
  },
  getMyReviewsReceived(): Promise<Review[]> {
    return http<Review[]>("/reviews/me/received").catch(() => [] as Review[]);
  },

  // Notifications
  getNotifications(limit = 20): Promise<NotificationItem[]> {
    return http(`/notifications/me?limit=${limit}`);
  },
  seenNotification(id: string) {
    return http(`/notifications/${id}/seen`, { method: "POST" });
  },
  seenAllNotifications() {
    return http(`/notifications/seen-all`, { method: "POST" });
  },

  // Credits
  getCreditsSummary(): Promise<{ creditsLast90: number }> {
    return http(`/credits/summary/me`);
  },
  getCreditsLedger(limit = 10) {
    return http(`/credits/ledger/me?limit=${limit}`);
  },
};

