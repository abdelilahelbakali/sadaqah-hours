import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MatchRequest, MatchResponse, Match, MatchScoreBreakdown } from '@shared/client';

@Injectable()
export class MatchService {
  constructor(private prisma: PrismaService) {}

  async findMatches(userId: string, matchRequest: MatchRequest): Promise<MatchResponse> {
    let request;
    
    if (matchRequest.requestId) {
      request = await this.prisma.request.findUnique({
        where: { id: matchRequest.requestId },
        include: { requester: true },
      });
      
      if (!request) {
        throw new NotFoundException('Request not found');
      }
    } else if (matchRequest.request) {
      // Create a temporary request object for matching
      request = {
        ...matchRequest.request,
        requesterId: userId,
        requester: { id: userId },
      };
    } else {
      throw new Error('Either requestId or request must be provided');
    }

    // Get all active offers that match the request category
    const offers = await this.prisma.offer.findMany({
      where: {
        active: true,
        categories: {
          has: request.category,
        },
      },
      include: {
        pro: {
          include: {
            profile: true,
          },
        },
      },
    });

    // Apply hard filters
    const filteredOffers = offers.filter(offer => {
      return this.applyHardFilters(request, offer);
    });

    // Calculate match scores
    const matches = await Promise.all(
      filteredOffers.map(async (offer) => {
        const score = await this.calculateMatchScore(request, offer);
        return {
          id: `temp-${offer.id}`,
          requestId: request.id || 'temp',
          proId: offer.proId,
          matchScore: score.total,
          matchScoreBreakdownJson: score.breakdown,
          status: 'PENDING' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      })
    );

    // Sort by match score (highest first)
    matches.sort((a, b) => b.matchScore - a.matchScore);

    return {
      matches: matches as Match[],
      totalCount: matches.length,
    };
  }

  private applyHardFilters(request: any, offer: any): boolean {
    const profile = offer.pro.profile;
    if (!profile) return false;

    // Check if professional has free hours
    if (offer.freeHoursCap <= 0) return false;

    // Check payment mode compatibility
    if (request.paymentPreference && !offer.acceptedPaymentModes.includes(request.paymentPreference)) {
      return false;
    }

    // Check mode compatibility (online vs in-person)
    if (request.mode === 'IN_PERSON') {
      // For in-person, check if professional is within service area
      // This would require location data - simplified for now
      return true;
    }

    // Check gender pairing requirements
    if (request.genderPairing === 'REQUIRE') {
      // This would require gender data from profiles - simplified for now
      return true;
    }

    // Check safeguarding flags
    if (request.safeguardingFlags.length > 0) {
      // This would require safeguarding policy checks - simplified for now
      return true;
    }

    return true;
  }

  private async calculateMatchScore(request: any, offer: any): Promise<{ total: number; breakdown: MatchScoreBreakdown }> {
    const profile = offer.pro.profile;
    const weights = request.weightsJson || {};

    // Calculate individual feature scores
    const skillMatch = this.calculateSkillMatch(request.category, offer.categories);
    const availabilityOverlap = this.calculateAvailabilityOverlap(request.preferredSlots, profile.availabilitySlots);
    const distanceScore = this.calculateDistanceScore(request.location, profile.serviceAreaKm);
    const languageMatch = this.calculateLanguageMatch(request.description, profile.languages);
    const competencyTier = this.calculateCompetencyTier(profile.skillsTags, request.category);

    // Apply weights (only to "Prefer" items)
    const weightedScore = 
      (skillMatch * (weights.skillMatch || 0)) +
      (availabilityOverlap * (weights.availabilityOverlap || 0)) +
      (distanceScore * (weights.distanceScore || 0)) +
      (languageMatch * (weights.languageMatch || 0)) +
      (competencyTier * (weights.competencyTier || 0));

    // Normalize to 0-1 range
    const totalWeight = Object.values(weights).reduce((sum, weight) => sum + (weight || 0), 0);
    const normalizedScore = totalWeight > 0 ? weightedScore / totalWeight : 0;

    // Generate "why this match" explanations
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
    // Simplified overlap calculation
    // In reality, this would compare time slots more precisely
    return requestSlots.length > 0 && profileSlots.length > 0 ? 0.8 : 0.0;
  }

  private calculateDistanceScore(requestLocation: string, serviceAreaKm: number): number {
    // Simplified distance calculation
    // In reality, this would use actual coordinates and calculate distance
    return requestLocation ? 0.9 : 1.0; // Assume good distance match
  }

  private calculateLanguageMatch(requestDescription: string, profileLanguages: string[]): number {
    // Simplified language matching
    // In reality, this would analyze the description for language requirements
    return profileLanguages.length > 0 ? 1.0 : 0.0;
  }

  private calculateCompetencyTier(profileSkills: string[], requestCategory: string): number {
    // Simplified competency calculation
    // In reality, this would check actual competency levels
    if (profileSkills.includes(requestCategory)) {
      return 0.85; // Certified level
    }
    return 0.60; // Student level
  }

  private generateWhyThisMatch(scores: any): string[] {
    const reasons = [];
    
    if (scores.skillMatch > 0.8) {
      reasons.push('Strong skill match for your request');
    }
    if (scores.availabilityOverlap > 0.7) {
      reasons.push('Good availability overlap');
    }
    if (scores.distanceScore > 0.8) {
      reasons.push('Within your preferred distance');
    }
    if (scores.languageMatch > 0.8) {
      reasons.push('Speaks your preferred language');
    }
    if (scores.competencyTier > 0.8) {
      reasons.push('High competency in this area');
    }

    return reasons.slice(0, 3); // Return top 3 reasons
  }
}
