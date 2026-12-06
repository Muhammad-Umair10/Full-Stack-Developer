-- Run `npx prisma db push` from d:\site after setting DATABASE_URL in .env,
-- or run these statements in PostgreSQL / pgAdmin Query Tool.

CREATE TABLE IF NOT EXISTS "AdminUser" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "name" TEXT,
  "passwordHash" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "AdminUser_email_key" ON "AdminUser"("email");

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

CREATE TABLE IF NOT EXISTS "ServicesSectionConfig" (
  "id" TEXT NOT NULL DEFAULT 'default',
  "heading" TEXT NOT NULL,
  "subheading" TEXT NOT NULL,
  "headingSize" INTEGER NOT NULL DEFAULT 36,
  "subheadingSize" INTEGER NOT NULL DEFAULT 15,
  "defaultImageBlur" INTEGER NOT NULL DEFAULT 8,
  "hoverImageBlur" INTEGER NOT NULL DEFAULT 12,
  "defaultOverlayOpacity" INTEGER NOT NULL DEFAULT 10,
  "hoverOverlayOpacity" INTEGER NOT NULL DEFAULT 15,
  "cardRadius" INTEGER NOT NULL DEFAULT 24,
  "cardHeight" INTEGER NOT NULL DEFAULT 360,
  "tagFontSize" INTEGER NOT NULL DEFAULT 11,
  "titleFontSize" INTEGER NOT NULL DEFAULT 28,
  "descriptionFontSize" INTEGER NOT NULL DEFAULT 14,
  "wideTagTracking" BOOLEAN NOT NULL DEFAULT true,
  "badgeBlur" INTEGER NOT NULL DEFAULT 12,
  "badgeSize" INTEGER NOT NULL DEFAULT 44,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ServicesSectionConfig_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "ServiceSlide" (
  "id" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "iconName" TEXT NOT NULL DEFAULT 'MonitorSmartphone',
  "tags" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "ctaUrl" TEXT NOT NULL DEFAULT '#projects',
  "imageUrl" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ServiceSlide_pkey" PRIMARY KEY ("id")
);
