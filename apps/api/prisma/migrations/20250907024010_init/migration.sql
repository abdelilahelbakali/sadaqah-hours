-- CreateEnum
CREATE TYPE "Role" AS ENUM ('beneficiary', 'professional', 'admin');

-- CreateEnum
CREATE TYPE "ServiceMode" AS ENUM ('online', 'in_person');

-- CreateEnum
CREATE TYPE "GenderPairing" AS ENUM ('require', 'prefer', 'ignore');

-- CreateEnum
CREATE TYPE "CrossGenderPolicy" AS ENUM ('same_only', 'real_need_ok');

-- CreateEnum
CREATE TYPE "MahramPreference" AS ENUM ('preferred', 'not_required');

-- CreateEnum
CREATE TYPE "EffortBand" AS ENUM ('light', 'standard', 'specialist');

-- CreateEnum
CREATE TYPE "InviteStatus" AS ENUM ('invited', 'accepted', 'declined', 'expired', 'filled');

-- CreateEnum
CREATE TYPE "PaymentPlan" AS ENUM ('sadaqah', 'materials_only');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('none');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "roles" "Role"[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Profile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bio" TEXT,
    "skills_tags" TEXT[],
    "languages" TEXT[],
    "availability" JSONB,
    "service_area_km" INTEGER,
    "cross_gender_policy" "CrossGenderPolicy" NOT NULL DEFAULT 'same_only',
    "mahram_preference" "MahramPreference" NOT NULL DEFAULT 'not_required',
    "accepted_payment_modes" "PaymentPlan",

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Request" (
    "id" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "mode" "ServiceMode" NOT NULL,
    "urgency" TEXT,
    "location" TEXT,
    "preferred_slots" JSONB,
    "safeguarding_flags" TEXT[],
    "gender_pairing" "GenderPairing" NOT NULL DEFAULT 'require',
    "real_need_override" BOOLEAN NOT NULL DEFAULT false,
    "mahram_option" BOOLEAN NOT NULL DEFAULT false,
    "payment_preference" "PaymentPlan",
    "weights_json" JSONB,
    "status" TEXT NOT NULL DEFAULT 'open',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Request_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Offer" (
    "id" TEXT NOT NULL,
    "proId" TEXT NOT NULL,
    "categories" TEXT[],
    "free_hours_cap" INTEGER,
    "accepted_payment_modes" "PaymentPlan",
    "discount_policy" TEXT,
    "materials_policy" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Offer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Match" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "proId" TEXT NOT NULL,
    "match_score" DECIMAL(65,30) NOT NULL,
    "match_score_breakdown_json" JSONB,
    "status" TEXT NOT NULL DEFAULT 'suggested',

    CONSTRAINT "Match_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invite" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "proId" TEXT NOT NULL,
    "status" "InviteStatus" NOT NULL DEFAULT 'invited',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),

    CONSTRAINT "Invite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "agreed_slots" JSONB,
    "location" TEXT,
    "checklist" JSONB,
    "startedAt" TIMESTAMP(3),
    "endedAt" TIMESTAMP(3),
    "actual_hours" DECIMAL(65,30),
    "effort_band" "EffortBand" NOT NULL DEFAULT 'standard',
    "credits_logged" DECIMAL(65,30),
    "payment_plan" "PaymentPlan",
    "payment_status" "PaymentStatus" NOT NULL DEFAULT 'none',

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "fromId" TEXT NOT NULL,
    "toId" TEXT NOT NULL,
    "stars" INTEGER NOT NULL,
    "tags" TEXT[],
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreditsLedger" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "credits_delta" DECIMAL(65,30) NOT NULL,
    "source" TEXT NOT NULL,
    "reason" TEXT,
    "related_id" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreditsLedger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DemandLog" (
    "id" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "skill_tag" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "radius_km" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DemandLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Profile_userId_key" ON "Profile"("userId");

-- CreateIndex
CREATE INDEX "Request_requesterId_idx" ON "Request"("requesterId");

-- CreateIndex
CREATE INDEX "Offer_proId_idx" ON "Offer"("proId");

-- CreateIndex
CREATE INDEX "Match_requestId_idx" ON "Match"("requestId");

-- CreateIndex
CREATE INDEX "Match_proId_idx" ON "Match"("proId");

-- CreateIndex
CREATE INDEX "Invite_requestId_idx" ON "Invite"("requestId");

-- CreateIndex
CREATE INDEX "Invite_proId_idx" ON "Invite"("proId");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_matchId_key" ON "Booking"("matchId");

-- CreateIndex
CREATE INDEX "Review_fromId_idx" ON "Review"("fromId");

-- CreateIndex
CREATE INDEX "Review_toId_idx" ON "Review"("toId");

-- CreateIndex
CREATE INDEX "CreditsLedger_userId_idx" ON "CreditsLedger"("userId");

-- CreateIndex
CREATE INDEX "DemandLog_requesterId_idx" ON "DemandLog"("requesterId");

-- AddForeignKey
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Request" ADD CONSTRAINT "Request_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_proId_fkey" FOREIGN KEY ("proId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "Request"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_proId_fkey" FOREIGN KEY ("proId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "Request"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_proId_fkey" FOREIGN KEY ("proId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "Match"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_fromId_fkey" FOREIGN KEY ("fromId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_toId_fkey" FOREIGN KEY ("toId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreditsLedger" ADD CONSTRAINT "CreditsLedger_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DemandLog" ADD CONSTRAINT "DemandLog_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
