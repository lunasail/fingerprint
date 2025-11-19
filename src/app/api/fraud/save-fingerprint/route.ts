import { type NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  autobanIfNeeded,
  checkFingerprintFraud,
  createFraudAlert,
  saveFingerprintData,
} from "@/lib/fingerprint";
import { unsealSmartSignals } from "@/lib/smart-signals";

export async function POST(req: NextRequest) {
  try {
    const { userId, visitorId, requestId, confidence, ipAddress, sealedResult } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    let finalVisitorId = visitorId;
    let smartSignalsData = null;

    if (sealedResult) {
      smartSignalsData = await unsealSmartSignals(sealedResult);

      if (smartSignalsData?.visitorId) {
        finalVisitorId = smartSignalsData.visitorId;
      }
    }

    if (!finalVisitorId) {
      return NextResponse.json({ error: "Visitor ID is required" }, { status: 400 });
    }

    await saveFingerprintData(userId, {
      visitorId: finalVisitorId,
      requestId,
      confidence: smartSignalsData?.confidence ?? confidence,
      ipAddress,
    });

    if (smartSignalsData) {
      await prisma.fingerprint.updateMany({
        where: { userId, visitorId: finalVisitorId },
        data: {
          suspectScore: smartSignalsData.suspectScore,
          smartSignals: smartSignalsData.signals,
        },
      });
    }

    const fraudCheck = await checkFingerprintFraud(finalVisitorId);

    if (fraudCheck.isFraud && fraudCheck.severity) {
      const fingerprint = await prisma.fingerprint.findFirst({
        where: { userId, visitorId: finalVisitorId },
      });

      if (fingerprint) {
        await createFraudAlert(
          userId,
          fingerprint.id,
          fraudCheck.reason || "Suspicious activity detected",
          fraudCheck.severity
        );
      }

      if (fraudCheck.existingAccountCount && fraudCheck.existingAccountCount >= 3) {
        await autobanIfNeeded(userId, finalVisitorId);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving fingerprint:", error);
    return NextResponse.json({ error: "Failed to save fingerprint" }, { status: 500 });
  }
}
