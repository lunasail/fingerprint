import { isValidWebhookSignature } from "@fingerprintjs/fingerprintjs-pro-server-api";
import { type NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  autobanIfNeeded,
  checkFingerprintFraud,
  createFraudAlert,
  saveFingerprintData,
} from "@/lib/fingerprint";

interface VisitWebhook {
  visitorId: string;
  requestId: string;
  confidence: {
    score: number;
  };
  ip: string;
  linkedId?: string;
  tag?: Record<string, unknown>;
  incognito: boolean;
  timestamp: number;
  time: string;
  url: string;
  ipLocation?: {
    city?: string;
    country?: string;
    continent?: string;
    timezone?: string;
  };
  browserDetails?: {
    browserName?: string;
    browserVersion?: string;
    os?: string;
    osVersion?: string;
    device?: string;
  };
}

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.FINGERPRINT_WEBHOOK_SECRET;
    const header = req.headers.get("fpjs-event-signature");
    const data = Buffer.from(await req.arrayBuffer());

    if (!secret) {
      console.error("FINGERPRINT_WEBHOOK_SECRET is not set");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }

    if (!header) {
      console.error("fpjs-event-signature header not found");
      return NextResponse.json({ error: "Missing signature header" }, { status: 400 });
    }

    if (!isValidWebhookSignature({ header, data, secret })) {
      console.error("Invalid webhook signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }

    const webhookData = JSON.parse(data.toString()) as VisitWebhook;
    const { visitorId, requestId, confidence, ip, linkedId } = webhookData;

    if (!linkedId) {
      console.log("Webhook received but no linkedId (userId) provided, skipping");
      return NextResponse.json({ message: "No linkedId provided" }, { status: 200 });
    }

    const user = await prisma.user.findUnique({
      where: { id: linkedId },
    });

    if (!user) {
      console.error(`User not found for linkedId: ${linkedId}`);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await saveFingerprintData(linkedId, {
      visitorId,
      requestId,
      confidence: confidence.score,
      ipAddress: ip,
    });

    const fraudCheck = await checkFingerprintFraud(visitorId);

    if (fraudCheck.isFraud && fraudCheck.severity) {
      const fingerprint = await prisma.fingerprint.findFirst({
        where: { userId: linkedId, visitorId },
      });

      if (fingerprint) {
        await createFraudAlert(
          linkedId,
          fingerprint.id,
          fraudCheck.reason || "Suspicious activity detected",
          fraudCheck.severity
        );
      }

      if (fraudCheck.existingAccountCount && fraudCheck.existingAccountCount >= 3) {
        await autobanIfNeeded(linkedId, visitorId);
      }
    }

    return NextResponse.json({ message: "Webhook received", status: 200 });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return NextResponse.json({ error: "Failed to process webhook" }, { status: 500 });
  }
}
