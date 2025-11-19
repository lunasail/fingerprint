import { type NextRequest, NextResponse } from "next/server";
import { checkFingerprintFraud } from "@/lib/fingerprint";

export async function POST(req: NextRequest) {
  try {
    const { visitorId } = await req.json();

    if (!visitorId) {
      return NextResponse.json({ error: "Visitor ID is required" }, { status: 400 });
    }

    const fraudCheck = await checkFingerprintFraud(visitorId);

    return NextResponse.json(fraudCheck);
  } catch (error) {
    console.error("Error checking fraud:", error);
    return NextResponse.json({ error: "Failed to check fraud status" }, { status: 500 });
  }
}
