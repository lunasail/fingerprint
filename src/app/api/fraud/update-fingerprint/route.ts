import { type NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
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

    const existingFingerprint = await prisma.fingerprint.findFirst({
      where: { userId, visitorId: finalVisitorId },
    });

    if (existingFingerprint) {
      const finalConfidence = smartSignalsData?.confidence ?? confidence;

      const updateData: {
        lastSeenAt: Date;
        ipAddress?: string;
        confidence?: number;
        requestId?: string;
        suspectScore?: number;
        smartSignals?: Record<string, boolean>;
      } = {
        lastSeenAt: new Date(),
        ipAddress,
        confidence: finalConfidence,
        requestId,
      };

      if (smartSignalsData) {
        updateData.suspectScore = smartSignalsData.suspectScore;
        updateData.smartSignals = smartSignalsData.signals;
      }

      await prisma.fingerprint.update({
        where: { id: existingFingerprint.id },
        data: updateData,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating fingerprint:", error);
    return NextResponse.json({ error: "Failed to update fingerprint" }, { status: 500 });
  }
}
