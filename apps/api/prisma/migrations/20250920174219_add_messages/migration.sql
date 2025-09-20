/*
  Warnings:

  - You are about to drop the column `aId` on the `Conversation` table. All the data in the column will be lost.
  - You are about to drop the column `bId` on the `Conversation` table. All the data in the column will be lost.
  - You are about to drop the column `requestId` on the `Conversation` table. All the data in the column will be lost.
  - You are about to drop the column `fromId` on the `Message` table. All the data in the column will be lost.
  - You are about to drop the column `readAt` on the `Message` table. All the data in the column will be lost.
  - Added the required column `participantA` to the `Conversation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `participantB` to the `Conversation` table without a default value. This is not possible if the table is not empty.
  - Made the column `matchId` on table `Conversation` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `senderId` to the `Message` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Message" DROP CONSTRAINT "Message_conversationId_fkey";

-- DropIndex
DROP INDEX "Conversation_aId_updatedAt_idx";

-- DropIndex
DROP INDEX "Conversation_bId_updatedAt_idx";

-- DropIndex
DROP INDEX "Message_fromId_createdAt_idx";

-- AlterTable
ALTER TABLE "Conversation" DROP COLUMN "aId",
DROP COLUMN "bId",
DROP COLUMN "requestId",
ADD COLUMN     "participantA" TEXT NOT NULL,
ADD COLUMN     "participantB" TEXT NOT NULL,
ALTER COLUMN "matchId" SET NOT NULL;

-- AlterTable
ALTER TABLE "Message" DROP COLUMN "fromId",
DROP COLUMN "readAt",
ADD COLUMN     "seenAt" TIMESTAMP(3),
ADD COLUMN     "senderId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Conversation_participantA_updatedAt_idx" ON "Conversation"("participantA", "updatedAt");

-- CreateIndex
CREATE INDEX "Conversation_participantB_updatedAt_idx" ON "Conversation"("participantB", "updatedAt");

-- CreateIndex
CREATE INDEX "Message_conversationId_seenAt_idx" ON "Message"("conversationId", "seenAt");

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
