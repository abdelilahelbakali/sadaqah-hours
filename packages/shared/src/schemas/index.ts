import { z } from 'zod';

/** ===== Enums (lower-case to match Prisma) ===== */
export const RoleSchema = z.enum(['beneficiary', 'professional', 'admin']);
export const ServiceModeSchema = z.enum(['online', 'in_person']);
export const RequestModeSchema = ServiceModeSchema; // alias for convenience
export const GenderPairingSchema = z.enum(['require', 'prefer', 'ignore']);
export const CrossGenderPolicySchema = z.enum(['same_only', 'real_need_ok']);
export const MahramPreferenceSchema = z.enum(['preferred', 'not_required']);
export const EffortBandSchema = z.enum(['light', 'standard', 'specialist']);
export const InviteStatusSchema = z.enum(['invited', 'accepted', 'declined', 'expired', 'filled']);
export const PaymentPlanSchema = z.enum(['sadaqah', 'materials_only']);
export const PaymentModeSchema = PaymentPlanSchema; // alias (you referenced this name)
export const PaymentStatusSchema = z.enum(['none']); // v1 fixed
export const UrgencySchema = z.enum(['normal', 'fast', 'urgent']);
export const RequestStatusSchema = z.enum(['open', 'matched', 'closed', 'cancelled']);
export const MatchStatusSchema = z.enum(['suggested', 'pending', 'accepted', 'declined', 'filled']);
export const BookingStatusSchema = z.enum(['scheduled', 'in_progress', 'completed']); // API-level, not in DB
export const CreditsSourceSchema = z.enum(['booking', 'forum', 'bonus', 'penalty']);

/** ===== Base pieces ===== */
export const TimeSlotSchema = z.object({
  start: z.string().datetime(),
  end: z.string().datetime(),
});

export const LocationSchema = z.object({
  address: z.string(),
  city: z.string(),
  coordinates: z
    .object({
      lat: z.number(),
      lng: z.number(),
    })
    .optional(),
});

export const WeightsSchema = z.object({
  skillMatch: z.number().min(0).max(1).optional(),
  availabilityOverlap: z.number().min(0).max(1).optional(),
  distanceScore: z.number().min(0).max(1).optional(),
  languageMatch: z.number().min(0).max(1).optional(),
  competencyTier: z.number().min(0).max(1).optional(),
});

/** ===== Users ===== */
export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  roles: z.array(RoleSchema),
  createdAt: z.string().datetime(),
});
export const CreateUserSchema = z.object({
  email: z.string().email(),
  roles: z.array(RoleSchema).default(['beneficiary']),
});

/** ===== Profiles (API = camelCase; services map to snake_case for Prisma) ===== */
export const ProfileSchema = z.object({
  id: z.string(),
  userId: z.string(),
  bio: z.string().optional(),
  skillsTags: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  availabilitySlots: z.array(TimeSlotSchema).default([]),
  serviceAreaKm: z.number().int().min(0).default(0),
  crossGenderPolicy: CrossGenderPolicySchema.default('same_only'),
  mahramPreference: MahramPreferenceSchema.default('not_required'),
  acceptedPaymentModes: z.array(PaymentPlanSchema).default([]),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});
export const CreateProfileSchema = z.object({
  bio: z.string().optional(),
  skillsTags: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  availabilitySlots: z.array(TimeSlotSchema).default([]),
  serviceAreaKm: z.number().int().min(0).default(0),
  crossGenderPolicy: CrossGenderPolicySchema.default('same_only'),
  mahramPreference: MahramPreferenceSchema.default('not_required'),
  acceptedPaymentModes: z.array(PaymentPlanSchema).default([]),
});
export const UpdateProfileSchema = CreateProfileSchema.partial();

/** ===== Requests (API = camelCase) ===== */
export const RequestSchema = z.object({
  id: z.string(),
  requesterId: z.string(),
  category: z.string(),
  description: z.string().optional(),
  mode: RequestModeSchema,
  urgency: UrgencySchema.optional(),
  location: z.string().optional(),
  preferredSlots: z.array(TimeSlotSchema).default([]),
  safeguardingFlags: z.array(z.string()).default([]),
  genderPairing: GenderPairingSchema.default('require'),
  realNeedOverride: z.boolean().default(false),
  mahramOption: z.boolean().default(false),
  paymentPreference: PaymentModeSchema.optional(),
  weightsJson: WeightsSchema.default({}),
  status: RequestStatusSchema.default('open'),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});
export const CreateRequestSchema = z.object({
  category: z.string(),
  description: z.string().optional(),
  mode: RequestModeSchema,
  urgency: UrgencySchema.optional(),
  location: z.string().optional(),
  preferredSlots: z.array(TimeSlotSchema).default([]),
  safeguardingFlags: z.array(z.string()).default([]),
  genderPairing: GenderPairingSchema.default('require'),
  realNeedOverride: z.boolean().default(false),
  mahramOption: z.boolean().default(false),
  paymentPreference: PaymentModeSchema.optional(),
  weightsJson: WeightsSchema.default({}),
});
export const UpdateRequestSchema = CreateRequestSchema.partial();

/** ===== Offers (API = camelCase) ===== */
export const OfferSchema = z.object({
  id: z.string(),
  proId: z.string(),
  categories: z.array(z.string()).default([]),
  freeHoursCap: z.number().int().min(0).default(0),
  acceptedPaymentModes: z.array(PaymentModeSchema).default([]),
  discountPolicy: z.string().optional(),
  materialsPolicy: z.string().optional(),
  active: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export const CreateOfferSchema = z.object({
  categories: z.array(z.string()).default([]),
  freeHoursCap: z.number().int().min(0).default(0),
  acceptedPaymentModes: z.array(PaymentModeSchema).default([]),
  discountPolicy: z.string().optional(),
  materialsPolicy: z.string().optional(),
});
export const UpdateOfferSchema = CreateOfferSchema.partial();

/** ===== Matching ===== */
export const MatchScoreBreakdownSchema = z.object({
  skillMatch: z.number(),
  availabilityOverlap: z.number(),
  distanceScore: z.number(),
  languageMatch: z.number(),
  competencyTier: z.number(),
  whyThisMatch: z.array(z.string()),
});
export const MatchSchema = z.object({
  id: z.string(),
  requestId: z.string(),
  proId: z.string(),
  matchScore: z.number(),
  matchScoreBreakdownJson: MatchScoreBreakdownSchema,
  status: MatchStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export const MatchRequestSchema = z
  .object({
    requestId: z.string().optional(),
    request: CreateRequestSchema.optional(),
  })
  .refine((d) => !!(d.requestId || d.request), {
    message: 'Either requestId or request must be provided',
  });

export const MatchResponseSchema = z.object({
  matches: z.array(MatchSchema),
  totalCount: z.number().int(),
});

/** ===== Invites ===== */
export const InviteSchema = z.object({
  id: z.string(),
  requestId: z.string(),
  proId: z.string(),
  status: InviteStatusSchema,
  createdAt: z.string().datetime(),
  expiresAt: z.string().datetime().nullable().optional(),
  updatedAt: z.string().datetime(),
});
export const CreateInviteSchema = z.object({
  requestId: z.string(),
  proIds: z.array(z.string()).min(1),
});
export const UpdateInviteSchema = z.object({
  status: z.enum(['accepted', 'declined']),
});

/** ===== Bookings (API DTO; DB has fewer columns) ===== */
export const BookingChecklistSchema = z.object({
  safeguardingAcknowledged: z.boolean(),
  mahramArranged: z.boolean().optional(),
  materialsDiscussed: z.boolean().optional(),
  emergencyContact: z.string().optional(),
});

export const BookingSchema = z.object({
  id: z.string(),
  matchId: z.string(),
  agreedSlots: z.array(TimeSlotSchema).default([]).optional(),
  location: z.string().optional(),
  checklist: BookingChecklistSchema.optional(),
  startedAt: z.string().datetime().nullable().optional(),
  endedAt: z.string().datetime().nullable().optional(),
  actualHours: z.number().nullable().optional(),
  effortBand: EffortBandSchema.default('standard'),
  creditsLogged: z.number().default(0),
  paymentPlan: PaymentModeSchema.optional(),
  paymentStatus: PaymentStatusSchema.default('none'),
  // status is an API-level convenience; DB does not store it
  status: BookingStatusSchema.default('scheduled').optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});
export const CreateBookingSchema = z.object({
  matchId: z.string(),
  agreedSlots: z.array(TimeSlotSchema).default([]).optional(),
  location: z.string().optional(),
  checklist: BookingChecklistSchema.optional(),
  effortBand: EffortBandSchema.default('standard'),
  paymentPlan: PaymentPlanSchema.optional(),
});
export const UpdateBookingTimeSchema = z.object({
  action: z.enum(['start', 'stop']),
  timestamp: z.string().datetime().optional(),
});
export const CompleteBookingSchema = z.object({
  actualHours: z.number().min(0).optional(),
  finalChecklist: BookingChecklistSchema.optional(),
});

/** ===== Reviews ===== */
export const ReviewSchema = z.object({
  id: z.string(),
  fromId: z.string(),
  toId: z.string(),
  stars: z.number().int().min(1).max(5),
  tags: z.array(z.string()).default([]),
  comment: z.string().optional(),
  createdAt: z.string().datetime(),
});
export const CreateReviewSchema = z.object({
  toId: z.string(),
  stars: z.number().int().min(1).max(5),
  tags: z.array(z.string()).default([]).optional(),
  comment: z.string().optional(),
});

/** ===== Credits & Demand ===== */
export const CreditsLedgerSchema = z.object({
  id: z.string(),
  userId: z.string(),
  creditsDelta: z.number(),
  source: CreditsSourceSchema,
  reason: z.string().optional(),
  relatedId: z.string().optional(),
  createdAt: z.string().datetime(),
});

export const DemandLogSchema = z.object({
  id: z.string(),
  requesterId: z.string(),
  skillTag: z.string(),
  city: z.string(),
  radiusKm: z.number().int(),
  createdAt: z.string().datetime(),
});
export const CreateDemandLogSchema = z.object({
  skillTag: z.string(),
  city: z.string(),
  radiusKm: z.number().int(),
});

/** ===== Health & Auth responses ===== */
export const HealthResponseSchema = z.object({
  ok: z.boolean(),
  timestamp: z.string().datetime(),
});
export const AuthMeResponseSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  roles: z.array(RoleSchema),
});

/** ===== Types ===== */
export type Role = z.infer<typeof RoleSchema>;
export type ServiceMode = z.infer<typeof ServiceModeSchema>;
export type GenderPairing = z.infer<typeof GenderPairingSchema>;
export type CrossGenderPolicy = z.infer<typeof CrossGenderPolicySchema>;
export type MahramPreference = z.infer<typeof MahramPreferenceSchema>;
export type EffortBand = z.infer<typeof EffortBandSchema>;
export type InviteStatus = z.infer<typeof InviteStatusSchema>;
export type PaymentPlan = z.infer<typeof PaymentPlanSchema>;
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;
export type Urgency = z.infer<typeof UrgencySchema>;
export type RequestStatus = z.infer<typeof RequestStatusSchema>;
export type MatchStatus = z.infer<typeof MatchStatusSchema>;
export type BookingStatus = z.infer<typeof BookingStatusSchema>;
export type CreditsSource = z.infer<typeof CreditsSourceSchema>;

export type TimeSlot = z.infer<typeof TimeSlotSchema>;
export type Location = z.infer<typeof LocationSchema>;
export type Weights = z.infer<typeof WeightsSchema>;
export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type CreateProfile = z.infer<typeof CreateProfileSchema>;
export type UpdateProfile = z.infer<typeof UpdateProfileSchema>;
export type Request = z.infer<typeof RequestSchema>;
export type CreateRequest = z.infer<typeof CreateRequestSchema>;
export type UpdateRequest = z.infer<typeof UpdateRequestSchema>;
export type Offer = z.infer<typeof OfferSchema>;
export type CreateOffer = z.infer<typeof CreateOfferSchema>;
export type UpdateOffer = z.infer<typeof UpdateOfferSchema>;
export type MatchScoreBreakdown = z.infer<typeof MatchScoreBreakdownSchema>;
export type Match = z.infer<typeof MatchSchema>;
export type MatchRequest = z.infer<typeof MatchRequestSchema>;
export type MatchResponse = z.infer<typeof MatchResponseSchema>;
export type Invite = z.infer<typeof InviteSchema>;
export type CreateInvite = z.infer<typeof CreateInviteSchema>;
export type UpdateInvite = z.infer<typeof UpdateInviteSchema>;
export type BookingChecklist = z.infer<typeof BookingChecklistSchema>;
export type Booking = z.infer<typeof BookingSchema>;
export type CreateBooking = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingTime = z.infer<typeof UpdateBookingTimeSchema>;
export type CompleteBooking = z.infer<typeof CompleteBookingSchema>;
export type Review = z.infer<typeof ReviewSchema>;
export type CreateReview = z.infer<typeof CreateReviewSchema>;
export type CreditsLedger = z.infer<typeof CreditsLedgerSchema>;
export type DemandLog = z.infer<typeof DemandLogSchema>;
export type CreateDemandLog = z.infer<typeof CreateDemandLogSchema>;
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
export type AuthMeResponse = z.infer<typeof AuthMeResponseSchema>;
