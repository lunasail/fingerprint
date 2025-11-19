import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminUser = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!adminUser || adminUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { alertId } = await req.json();

    if (!alertId) {
      return NextResponse.json({ error: "Alert ID is required" }, { status: 400 });
    }

    await prisma.fraudAlert.update({
      where: { id: alertId },
      data: {
        resolved: true,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error resolving alert:", error);
    return NextResponse.json({ error: "Failed to resolve alert" }, { status: 500 });
  }
}
