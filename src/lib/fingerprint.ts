import { prisma } from "./db";

export interface FingerprintData {
  visitorId: string;
  requestId?: string;
  confidence?: number;
  ipAddress?: string;
}

export interface FraudCheckResult {
  isFraud: boolean;
  reason?: string;
  severity?: "LOW" | "MEDIUM" | "HIGH";
  bannedUserCount?: number;
  existingAccountCount?: number;
}

export async function saveFingerprintData(
  userId: string,
  fingerprintData: FingerprintData
): Promise<void> {
  const existingFingerprint = await prisma.fingerprint.findFirst({
    where: {
      userId,
      visitorId: fingerprintData.visitorId,
    },
  });

  if (existingFingerprint) {
    await prisma.fingerprint.update({
      where: { id: existingFingerprint.id },
      data: {
        lastSeenAt: new Date(),
        ipAddress: fingerprintData.ipAddress,
        confidence: fingerprintData.confidence,
        requestId: fingerprintData.requestId,
      },
    });
  } else {
    await prisma.fingerprint.create({
      data: {
        visitorId: fingerprintData.visitorId,
        userId,
        ipAddress: fingerprintData.ipAddress,
        confidence: fingerprintData.confidence,
        requestId: fingerprintData.requestId,
      },
    });
  }
}

export async function checkFingerprintFraud(visitorId: string): Promise<FraudCheckResult> {
  const existingFingerprints = await prisma.fingerprint.findMany({
    where: { visitorId },
    include: {
      user: true,
    },
  });

  if (existingFingerprints.length === 0) {
    return { isFraud: false };
  }

  const bannedUsers = existingFingerprints.filter((fp) => fp.user.banned);
  const activeUsers = existingFingerprints.filter((fp) => !fp.user.banned);

  if (bannedUsers.length > 0) {
    return {
      isFraud: true,
      reason: `This device is associated with ${bannedUsers.length} banned account(s)`,
      severity: "HIGH",
      bannedUserCount: bannedUsers.length,
      existingAccountCount: existingFingerprints.length,
    };
  }

  if (activeUsers.length >= 3) {
    return {
      isFraud: true,
      reason: `This device has ${activeUsers.length} active accounts (threshold: 3)`,
      severity: "MEDIUM",
      bannedUserCount: 0,
      existingAccountCount: activeUsers.length,
    };
  }

  if (activeUsers.length >= 2) {
    return {
      isFraud: true,
      reason: `This device has ${activeUsers.length} active accounts`,
      severity: "LOW",
      bannedUserCount: 0,
      existingAccountCount: activeUsers.length,
    };
  }

  return { isFraud: false };
}

export async function createFraudAlert(
  userId: string,
  fingerprintId: string,
  reason: string,
  severity: "LOW" | "MEDIUM" | "HIGH"
): Promise<void> {
  await prisma.fraudAlert.create({
    data: {
      userId,
      fingerprintId,
      reason,
      severity,
    },
  });
}

export async function autobanIfNeeded(userId: string, visitorId: string): Promise<boolean> {
  const activeAccounts = await prisma.fingerprint.count({
    where: {
      visitorId,
      user: {
        banned: false,
      },
    },
  });

  if (activeAccounts >= 3) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        banned: true,
        banReason: `Automatic ban: ${activeAccounts} accounts detected from same device`,
      },
    });
    return true;
  }

  return false;
}
