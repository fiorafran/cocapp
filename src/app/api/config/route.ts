import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const config = await prisma.appConfig.findUnique({ where: { id: 1 } });
  return NextResponse.json({ clanTag: config?.clanTag ?? null });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user?.role !== "ADMIN")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { clanTag } = await req.json();
  if (!clanTag) return NextResponse.json({ error: "clanTag required" }, { status: 400 });

  const tag = clanTag.trim().toUpperCase().startsWith("#")
    ? clanTag.trim().toUpperCase()
    : `#${clanTag.trim().toUpperCase()}`;

  const config = await prisma.appConfig.upsert({
    where: { id: 1 },
    update: { clanTag: tag },
    create: { id: 1, clanTag: tag },
  });

  return NextResponse.json({ clanTag: config.clanTag });
}
