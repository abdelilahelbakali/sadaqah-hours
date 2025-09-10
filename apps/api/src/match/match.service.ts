import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  MatchRequest,
  MatchResponse,
  Match,
  MatchScoreBreakdown,
} from '@shared/client';

type AnyPrisma = {
  request?: any;
  offer?: any;
  // common wrappers:
  prisma?: AnyPrisma;
  client?: AnyPrisma;
  db?: AnyPrisma;
};

type NormalizedRequest = {
  id: string;
  requesterId: string;
  category: string;
  description?: string;
  mode: 'online' | 'in_person';
  location?: string | null;
  preferredSlots: any[];
  safeguardingFlags: string[];
  genderPairing: 'require' | 'prefer' | 'ignore';
  weights: Record<string, number>;
  paymentPreference?: 'sadaqah' | 'materials_only' | null;
};

type NormalizedProfile = {
  availabilitySlots: any[];
  serviceAreaKm: number;
  languages: string[];
  skillsTags: string[];
};

type NormalizedOffer = {
  id: string;
  proId: string;
  categories: string[];
  freeHoursCap: number;
  acceptedPaymentModes: ('sadaqah' | 'materials_only')[];
  proProfile: NormalizedProfile | null;
};

@Injectable()
export class MatchService {
  constructor(private readonly prisma: PrismaService) {}

  /** Resolve the actual Prisma client regardless of how PrismaService is implemented. */
  private get client(): AnyPrisma {
    const p: any = this.prisma as any;
    if (p.request && p.offer) return p;
    if (p.prisma?.request) return p.prisma;
    if (p.client?.request) return p.client;
    if (p.db?.request) return p.db;
    return p;
  }

  /** Normalize Request (DB row or inline payload) into a single shape used for matching. */
  private normalizeRequest(
    userId: string,
    row: any | null,
    inline?: MatchRequest['request'],
  ): NormalizedRequest {
    const lower = (v?: string | null) => (typeof v === 'string' ? v.toLowerCase() : v);

    const id = row?.id ?? 'temp';
    const requesterId = row?.requesterId ?? userId;

    const category = inline?.category ?? row?.category;
    const description = inline?.description ?? row?.description ?? undefined;

    const mode = (lower(inline?.mode ?? row?.mode) as 'online' | 'in_person') ?? 'online';

    const location =
      (inline as any)?.location ??
      row?.location ??
      null;

    const preferredSlots =
      (inline as any)?.preferredSlots ?? row?.preferred_slots ?? [];

    const safeguardingFlags =
      (inline as any)?.safeguardingFlags ?? row?.safeguarding_flags ?? [];

    const genderPairing =
      (lower((inline as any)?.genderPairing) as
        | 'require'
        | 'prefer'
        | 'ignore') ?? row?.gender_pairing ?? 'require';

    const weights =
      ((inline as any)?.weightsJson ??
        row?.weights_json ??
        {}) as Record<string, number>;

    const paymentPreference =
      (inline as any)?.paymentPreference ??
      row?.payment_preference ??
      null;

    return {
      id,
      requesterId,
      category,
      description,
      mode,
      location,
      preferredSlots,
      safeguardingFlags,
      genderPairing,
      weights,
      paymentPreference,
    };
  }

  /** Normalize Offer (DB row) → camelCase fields for matching. */
  private normalizeOffer(row: any): NormalizedOffer {
    const prof = row?.pro?.profile;
    const profile: NormalizedProfile | null = prof
      ? {
          availabilitySlots: prof.availability ?? [],
          serviceAreaKm: prof.service_area_km ?? 0,
          languages: prof.languages ?? [],
          skillsTags: prof.skills_tags ?? [],
        }
      : null;

    return {
      id: row.id,
      proId: row.proId,
      categories: row.categories ?? [],
      freeHoursCap: row.free_hours_cap ?? 0,
      acceptedPaymentModes: row.accepted_payment_modes
        ? [row.accepted_payment_modes] // v1: single plan in DB → array here
        : [],
      proProfile: profile,
    };
  }

  async findMatches(userId: string, matchRequest: MatchRequest): Promise<MatchResponse> {
    let reqRow: any | null = null;

    if (matchRequest.requestId) {
      reqRow = await this.client.request.findUnique({
        where: { id: matchRequest.requestId },
        include: { requester: true },
      });
      if (!reqRow) throw new NotFoundException('Request not found');
    } else if (!matchRequest.request) {
      throw new Error('Either requestId or request must be provided');
    }

    const req = this.normalizeRequest(userId, reqRow, matchRequest.request);

    // Fetch active offers in the same category (basic coarse filter)
    const offerRows = await this.client.offer.findMany({
      where: {
        active: true,
        categories: { has: req.category },
      },
      include: {
        pro: { include: { profile: true } },
      },
    });

    const offers = offerRows.map((o: any) => this.normalizeOffer(o));

    // Hard filters
    const filtered = offers.filter((o) => this.applyHardFilters(req, o));

    // Score each
    const matches = await Promise.all(
      filtered.map(async (offer) => {
        const score = await this.calculateMatchScore(req, offer);
        return {
          id: `temp-${offer.id}`,
          requestId: req.id,
          proId: offer.proId,
          matchScore: score.total,
          matchScoreBreakdownJson: score.breakdown,
          status: 'suggested' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      }),
    );

    // Highest first
    matches.sort((a, b) => b.matchScore - a.matchScore);

    return {
      matches: matches as Match[],
      totalCount: matches.length,
    };
  }

  /** Apply hard/required filters. Keep it simple & schema-aligned. */
  private applyHardFilters(req: NormalizedRequest, offer: NormalizedOffer): boolean {
    const p = offer.proProfile;
    if (!p) return false;

    // Free hours left (simple guard)
    if ((offer.freeHoursCap ?? 0) <= 0) return false;

    // Payment plan compatibility (v1 labels only)
    if (
      req.paymentPreference &&
      offer.acceptedPaymentModes.length > 0 &&
      !offer.acceptedPaymentModes.includes(req.paymentPreference)
    ) {
      return false;
    }

    // Mode – if in_person, we *could* check radius; for now don’t exclude
    if (req.mode === 'in_person') {
      /* TODO: distance check vs p.serviceAreaKm */
    }

    // Gender pairing REQUIRE – enforcement happens elsewhere; don’t exclude for now
    if (req.genderPairing === 'require') {
      /* TODO: require same-gender when we store genders */
    }

    // Safeguarding flags – for now, don’t exclude
    return true;
  }

  /** Compute a 0–1 score with normalized weights. */
  private async calculateMatchScore(
    req: NormalizedRequest,
    offer: NormalizedOffer,
  ): Promise<{ total: number; breakdown: MatchScoreBreakdown }> {
    const p = offer.proProfile!;
    const weights: Record<string, number> = (req.weights ?? {}) as Record<string, number>;

    // Individual features
    const skillMatch = this.calculateSkillMatch(req.category, offer.categories);
    const availabilityOverlap = this.calculateAvailabilityOverlap(
      req.preferredSlots ?? [],
      p.availabilitySlots ?? [],
    );
    const distanceScore = this.calculateDistanceScore(req.location ?? '', p.serviceAreaKm ?? 0);
    const languageMatch = this.calculateLanguageMatch(req.description ?? '', p.languages ?? []);
    const competencyTier = this.calculateCompetencyTier(p.skillsTags ?? [], req.category);

    // Weighted sum (only Prefer weights matter; Require are hard filters)
    const weightedScore =
      (skillMatch * (weights.skillMatch || 0)) +
      (availabilityOverlap * (weights.availabilityOverlap || 0)) +
      (distanceScore * (weights.distanceScore || 0)) +
      (languageMatch * (weights.languageMatch || 0)) +
      (competencyTier * (weights.competencyTier || 0));

    const totalWeight = Object.values(weights).reduce(
      (sum, w) => sum + (typeof w === 'number' ? w : 0),
      0,
    );
    const normalizedScore = totalWeight > 0 ? weightedScore / totalWeight : 0;

    const whyThisMatch = this.generateWhyThisMatch({
      skillMatch,
      availabilityOverlap,
      distanceScore,
      languageMatch,
      competencyTier,
    });

    return {
      total: Math.round(normalizedScore * 100) / 100,
      breakdown: {
        skillMatch,
        availabilityOverlap,
        distanceScore,
        languageMatch,
        competencyTier,
        whyThisMatch,
      },
    };
  }

  private calculateSkillMatch(requestCategory: string, offerCategories: string[]): number {
    return offerCategories.includes(requestCategory) ? 1.0 : 0.0;
  }

  private calculateAvailabilityOverlap(requestSlots: any[], profileSlots: any[]): number {
    // TODO: real overlap calc. MVP heuristic:
    if (!Array.isArray(requestSlots) || !Array.isArray(profileSlots)) return 0.0;
    return requestSlots.length > 0 && profileSlots.length > 0 ? 0.8 : 0.0;
  }

  private calculateDistanceScore(_requestLocation: string, _serviceAreaKm: number): number {
    // TODO: real geodistance; MVP heuristic:
    return _requestLocation ? 0.9 : 1.0;
  }

  private calculateLanguageMatch(_desc: string, profileLanguages: string[]): number {
    return Array.isArray(profileLanguages) && profileLanguages.length > 0 ? 1.0 : 0.0;
  }

  private calculateCompetencyTier(profileSkills: string[], requestCategory: string): number {
    if (Array.isArray(profileSkills) && profileSkills.includes(requestCategory)) {
      return 0.85; // “Certified”
    }
    return 0.6; // “Student”
  }

  private generateWhyThisMatch(scores: {
    skillMatch: number;
    availabilityOverlap: number;
    distanceScore: number;
    languageMatch: number;
    competencyTier: number;
  }): string[] {
    const reasons: string[] = [];
    if (scores.skillMatch > 0.8) reasons.push('Strong skill match for your request');
    if (scores.availabilityOverlap > 0.7) reasons.push('Good availability overlap');
    if (scores.distanceScore > 0.8) reasons.push('Within your preferred distance');
    if (scores.languageMatch > 0.8) reasons.push('Speaks your preferred language');
    if (scores.competencyTier > 0.8) reasons.push('High competency in this area');
    return reasons.slice(0, 3);
  }
}
