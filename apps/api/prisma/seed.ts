import { PrismaClient, UserRole, CrossGenderPolicy, MahramPreference, PaymentMode, RequestMode, Urgency, GenderPairing, EffortBand } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo users
  const beneficiary = await prisma.user.upsert({
    where: { clerkId: 'demo_beneficiary_1' },
    update: {},
    create: {
      clerkId: 'demo_beneficiary_1',
      email: 'beneficiary@example.com',
      roles: [UserRole.BENEFICIARY],
    },
  });

  const professional = await prisma.user.upsert({
    where: { clerkId: 'demo_professional_1' },
    update: {},
    create: {
      clerkId: 'demo_professional_1',
      email: 'professional@example.com',
      roles: [UserRole.PROFESSIONAL],
    },
  });

  const admin = await prisma.user.upsert({
    where: { clerkId: 'demo_admin_1' },
    update: {},
    create: {
      clerkId: 'demo_admin_1',
      email: 'admin@example.com',
      roles: [UserRole.ADMIN],
    },
  });

  // Create profiles
  await prisma.profile.upsert({
    where: { userId: beneficiary.id },
    update: {},
    create: {
      userId: beneficiary.id,
      bio: 'I need help with various tasks around the house and community.',
      skillsTags: ['household', 'community'],
      languages: ['English', 'Arabic'],
      availabilitySlots: [
        { start: '2024-01-15T09:00:00Z', end: '2024-01-15T12:00:00Z' },
        { start: '2024-01-16T14:00:00Z', end: '2024-01-16T17:00:00Z' },
      ],
      serviceAreaKm: 10,
      crossGenderPolicy: CrossGenderPolicy.SAME_ONLY,
      mahramPreference: MahramPreference.PREFERRED,
      acceptedPaymentModes: [PaymentMode.SADAQAH],
    },
  });

  await prisma.profile.upsert({
    where: { userId: professional.id },
    update: {},
    create: {
      userId: professional.id,
      bio: 'Experienced professional offering various services to help the community.',
      skillsTags: ['tutoring', 'household', 'technology', 'cooking'],
      languages: ['English', 'Arabic', 'French'],
      availabilitySlots: [
        { start: '2024-01-15T08:00:00Z', end: '2024-01-15T18:00:00Z' },
        { start: '2024-01-16T08:00:00Z', end: '2024-01-16T18:00:00Z' },
        { start: '2024-01-17T08:00:00Z', end: '2024-01-17T18:00:00Z' },
      ],
      serviceAreaKm: 25,
      crossGenderPolicy: CrossGenderPolicy.REAL_NEED_OK,
      mahramPreference: MahramPreference.NOT_REQUIRED,
      acceptedPaymentModes: [PaymentMode.SADAQAH, PaymentMode.MATERIALS_ONLY],
    },
  });

  // Create offers
  await prisma.offer.upsert({
    where: { id: 'demo_offer_1' },
    update: {},
    create: {
      id: 'demo_offer_1',
      proId: professional.id,
      categories: ['tutoring', 'household', 'technology'],
      freeHoursCap: 20,
      acceptedPaymentModes: [PaymentMode.SADAQAH, PaymentMode.MATERIALS_ONLY],
      discountPolicy: 'Free for community service',
      materialsPolicy: 'Materials provided by requester',
      active: true,
    },
  });

  // Create a sample request
  const request = await prisma.request.upsert({
    where: { id: 'demo_request_1' },
    update: {},
    create: {
      id: 'demo_request_1',
      requesterId: beneficiary.id,
      category: 'tutoring',
      description: 'I need help with math tutoring for my children',
      mode: RequestMode.ONLINE,
      urgency: Urgency.MEDIUM,
      location: 'Online',
      preferredSlots: [
        { start: '2024-01-15T10:00:00Z', end: '2024-01-15T11:00:00Z' },
        { start: '2024-01-16T15:00:00Z', end: '2024-01-16T16:00:00Z' },
      ],
      safeguardingFlags: ['children_present'],
      genderPairing: GenderPairing.PREFER,
      realNeedOverride: false,
      mahramOption: true,
      paymentPreference: PaymentMode.SADAQAH,
      weightsJson: {
        skillMatch: 0.3,
        availabilityOverlap: 0.2,
        distanceScore: 0.1,
        languageMatch: 0.2,
        competencyTier: 0.2,
      },
      status: 'ACTIVE',
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('👤 Demo users created:');
  console.log(`   - Beneficiary: ${beneficiary.email}`);
  console.log(`   - Professional: ${professional.email}`);
  console.log(`   - Admin: ${admin.email}`);
  console.log('📋 Demo data created:');
  console.log(`   - Profiles for all users`);
  console.log(`   - Professional offer`);
  console.log(`   - Sample request`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
