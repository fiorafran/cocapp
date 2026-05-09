import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getClanWithMembers } from "@/lib/coc-api";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const config = await prisma.appConfig.findUnique({ where: { id: 1 } });
  if (!config) return NextResponse.json({ error: "Clan not configured" }, { status: 404 });

  const { clan, members } = await getClanWithMembers(config.clanTag);

  const playerStatuses = await prisma.playerStatus.findMany();
  const statusMap = new Map(playerStatuses.map((p) => [p.playerTag, p.active]));

  const membersWithStatus = members.map(
    (m: { tag: string }) => ({
      ...m,
      active: statusMap.has(m.tag) ? statusMap.get(m.tag) : true,
    })
  );

  return NextResponse.json({ clan, members: membersWithStatus });
}
