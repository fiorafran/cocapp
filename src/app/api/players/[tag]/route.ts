import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tag: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user?.role !== "ADMIN")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { tag } = await params;
  const playerTag = decodeURIComponent(tag);
  const { active } = await req.json();

  const status = await prisma.playerStatus.upsert({
    where: { playerTag },
    update: { active },
    create: { playerTag, active },
  });

  return NextResponse.json(status);
}
