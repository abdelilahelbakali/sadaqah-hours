import { z } from 'zod';

// Enums
export const RoleSchema = z.enum(['beneficiary', 'professional', 'admin']);
export const ServiceModeSchema = z.enum(['online', 'in_person']);
export const GenderPairingSchema = z.enum(['require', 'prefer', 'ignore']);
export const CrossGenderPolicySchema = z.enum(['same_only', 'real_need_ok']);
export const MahramPreferenceSchema = z.enum(['preferred', 'not_required']);
export const EffortBandSchema = z.enum(['light', 'standard', 'specialist']);
export const InviteStatusSchema = z.enum(['invited', 'accepted', 'declined', 'expired', 'filled']);
export const PaymentPlanSchema = z.enum(['sadaqah', 'materials_only']);
export const PaymentStatusSchema = z.enum(['none']);

// Base schemas
export const TimeSlotSchema = z.object({
  start: z.string().datetime(),
  end: z.string().datetime(),
});

export const LocationSchema = z.object({
  address: z.string(),
  city: z.string(),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number(),
  }).optional(),
});

export const WeightsSchema = z.object({
  skillMatch: z.number().min(0).max(1).optional(),
  availabilityOverlap: z.number().min(0).max(1).optional(),
  distanceScore: z.number().min(0).max(1).optional(),
  languageMatch: z.number().min(0).max(1).optional(),
  competencyTier: z.number().min(0).max(1).optional(),
});

// User schemas
export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  roles: z.array(RoleSchema),
  createdAt: z.string().datetime(),
});

export const CreateUserSchema = z.object({
  email: z.string().email(),
  roles: z.array(RoleSchema),
});

// Profile schemas
export const ProfileSchema = z.object({
  id: z.string(),
  userId: z.string(),
  bio: z.string().optional(),
  skillsTags: z.array(z.string()),
  languages: z.array(z.string()),
  availabilitySlots: z.array(TimeSlotSchema),
  serviceAreaKm: z.number().int().min(1).max(100),
  crossGenderPolicy: CrossGenderPolicySchema,
  mahramPreference: MahramPreferenceSchema,
  acceptedPaymentModes: z.array(PaymentModeSchema),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const CreateProfileSchema = z.object({
  bio: z.string().optional(),
  skills_tags: z.array(z.string()),
  languages: z.array(z.string()),
  availability: z.array(TimeSlotSchema).optional(),
  service_area_km: z.number().int().min(1).max(100).optional(),
  cross_gender_policy: CrossGenderPolicySchema.default('same_only'),
  mahram_preference: MahramPreferenceSchema.default('not_required'),
  accepted_payment_modes: PaymentPlanSchema.optional(),
});

export const UpdateProfileSchema = CreateProfileSchema.partial();

// Request schemas
export const RequestSchema = z.object({
  id: z.string(),
  requesterId: z.string(),
  category: z.string(),
  description: z.string(),
  mode: RequestModeSchema,
  urgency: UrgencySchema,
  location: z.string().optional(),
  preferredSlots: z.array(TimeSlotSchema),
  safeguardingFlags: z.array(z.string()),
  genderPairing: GenderPairingSchema,
  realNeedOverride: z.boolean(),
  mahramOption: z.boolean(),
  paymentPreference: PaymentModeSchema.optional(),
  weightsJson: WeightsSchema,
  status: RequestStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const CreateRequestSchema = z.object({
  category: z.string(),
  description: z.string(),
  mode: ServiceModeSchema,
  urgency: z.string().optional(),
  location: z.string().optional(),
  preferred_slots: z.array(TimeSlotSchema).optional(),
  safeguarding_flags: z.array(z.string()).default([]),
  gender_pairing: GenderPairingSchema.default('require'),
  real_need_override: z.boolean().default(false),
  mahram_option: z.boolean().default(false),
  payment_preference: PaymentPlanSchema.optional(),
  weights_json: WeightsSchema,
});

export const UpdateRequestSchema = CreateRequestSchema.partial();

// Offer schemas
export const OfferSchema = z.object({
  id: z.string(),
  proId: z.string(),
  categories: z.array(z.string()),
  freeHoursCap: z.number().int().min(0),
  acceptedPaymentModes: z.array(PaymentModeSchema),
  discountPolicy: z.string().optional(),
  materialsPolicy: z.string().optional(),
  active: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const CreateOfferSchema = z.object({
  categories: z.array(z.string()),
  free_hours_cap: z.number().int().min(0).optional(),
  accepted_payment_modes: PaymentPlanSchema.optional(),
  discount_policy: z.string().optional(),
  materials_policy: z.string().optional(),
  active: z.boolean().default(true),
});

export const UpdateOfferSchema = CreateOfferSchema.partial();

// Match schemas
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

export const MatchRequestSchema = z.object({
  requestId: z.string().optional(),
  request: CreateRequestSchema.optional(),
}).refine(data => data.requestId || data.request, {
  message: "Either requestId or request must be provided",
});

// Invite schemas
export const InviteSchema = z.object({
  id: z.string(),
  requestId: z.string(),
  proId: z.string(),
  status: InviteStatusSchema,
  createdAt: z.string().datetime(),
  expiresAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const CreateInviteSchema = z.object({
  requestId: z.string(),
  proIds: z.array(z.string()),
});

export const UpdateInviteSchema = z.object({
  status: z.enum(['ACCEPTED', 'DECLINED']),
});

// Booking schemas
export const BookingChecklistSchema = z.object({
  safeguardingAcknowledged: z.boolean(),
  mahramArranged: z.boolean().optional(),
  materialsDiscussed: z.boolean().optional(),
  emergencyContact: z.string().optional(),
});

export const BookingSchema = z.object({
  id: z.string(),
  matchId: z.string(),
  requestId: z.string(),
  proId: z.string(),
  agreedSlots: z.array(TimeSlotSchema),
  location: z.string().optional(),
  checklist: BookingChecklistSchema,
  startedAt: z.string().datetime().optional(),
  endedAt: z.string().datetime().optional(),
  actualHours: z.number().optional(),
  effortBand: EffortBandSchema,
  creditsLogged: z.number().optional(),
  paymentPlan: PaymentModeSchema.optional(),
  paymentStatus: PaymentStatusSchema,
  status: BookingStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const CreateBookingSchema = z.object({
  matchId: z.string(),
  agreed_slots: z.array(TimeSlotSchema).optional(),
  location: z.string().optional(),
  checklist: BookingChecklistSchema,
  effort_band: EffortBandSchema.default('standard'),
  payment_plan: PaymentPlanSchema.optional(),
});

export const UpdateBookingTimeSchema = z.object({
  action: z.enum(['start', 'stop']),
  timestamp: z.string().datetime(),
});

export const CompleteBookingSchema = z.object({
  actual_hours: z.number().min(0),
  final_checklist: BookingChecklistSchema,
});

// Review schemas
export const ReviewSchema = z.object({
  id: z.string(),
  fromId: z.string(),
  toId: z.string(),
  stars: z.number().int().min(1).max(5),
  tags: z.array(z.string()),
  comment: z.string().optional(),
  createdAt: z.string().datetime(),
});

export const CreateReviewSchema = z.object({
  toId: z.string(),
  stars: z.number().int().min(1).max(5),
  tags: z.array(z.string()),
  comment: z.string().optional(),
});

// Credits schemas
export const CreditsLedgerSchema = z.object({
  id: z.string(),
  userId: z.string(),
  creditsDelta: z.number(),
  source: CreditsSourceSchema,
  reason: z.string(),
  relatedId: z.string().optional(),
  createdAt: z.string().datetime(),
});

// Demand log schemas
export const DemandLogSchema = z.object({
  id: z.string(),
  requesterId: z.string(),
  skillTag: z.string(),
  city: z.string(),
  radiusKm: z.number().int(),
  createdAt: z.string().datetime(),
});

export const CreateDemandLogSchema = z.object({
  skill_tag: z.string(),
  city: z.string(),
  radius_km: z.number().int(),
});

// API Response schemas
export const HealthResponseSchema = z.object({
  ok: z.boolean(),
  timestamp: z.string().datetime(),
});

export const AuthMeResponseSchema = z.object({
  id: z.string(),
  email: z.string(),
  roles: z.array(RoleSchema),
});

export const MatchResponseSchema = z.object({
  matches: z.array(MatchSchema),
  totalCount: z.number().int(),
});

// Export all types
export type Role = z.infer<typeof RoleSchema>;
export type ServiceMode = z.infer<typeof ServiceModeSchema>;
export type GenderPairing = z.infer<typeof GenderPairingSchema>;
export type CrossGenderPolicy = z.infer<typeof CrossGenderPolicySchema>;
export type MahramPreference = z.infer<typeof MahramPreferenceSchema>;
export type EffortBand = z.infer<typeof EffortBandSchema>;
export type InviteStatus = z.infer<typeof InviteStatusSchema>;
export type PaymentPlan = z.infer<typeof PaymentPlanSchema>;
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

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
export type MatchResponse = z.infer<typeof MatchResponseSchema>;
