-- Step 1: Create the database in pgAdmin 4 (or psql):
--   CREATE DATABASE portfolio_db;
--
-- Step 2: Connect to `portfolio_db` in pgAdmin 4 Query Tool and run the statements below
-- (or run `npx prisma db push` from d:\site after setting DATABASE_URL in .env).

CREATE TABLE IF NOT EXISTS "Review" (
  "id" TEXT NOT NULL,
  "clientName" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "company" TEXT NOT NULL,
  "projectType" TEXT NOT NULL,
  "rating" INTEGER NOT NULL DEFAULT 5,
  "quote" TEXT NOT NULL,
  "metricBadge" TEXT,
  "avatarInitials" TEXT NOT NULL,
  "approved" BOOLEAN NOT NULL DEFAULT false,
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Project" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "metrics" TEXT NOT NULL,
  "tech" TEXT NOT NULL,
  "liveUrl" TEXT NOT NULL,
  "githubUrl" TEXT,
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Inquiry" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "budget" TEXT,
  "message" TEXT NOT NULL,
  "read" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Inquiry_pkey" PRIMARY KEY ("id")
);
