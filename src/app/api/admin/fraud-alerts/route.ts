import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter");

    const whereClause =
      filter === "resolved"
        ? { resolved: true }
        : filter === "unresolved"
          ? { resolved: false }
          : {};

    const fraudAlerts = await prisma.fraudAlert.findMany({
      where: whereClause,
      include: {
        user: true,
        fingerprint: true,
      },
      orderBy: [{ resolved: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json(fraudAlerts);
  } catch (error) {
    console.error("Error fetching fraud alerts:", error);
    return NextResponse.json({ error: "Failed to fetch fraud alerts" }, { status: 500 });
  }
}
