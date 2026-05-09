import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getClanWithMembers } from "@/lib/coc-api";
import { ClanHeader } from "@/components/ClanHeader";
import { PlayerList } from "@/components/PlayerList";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  const config = await prisma.appConfig.findUnique({ where: { id: 1 } });

  if (!config) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <p className="text-muted-foreground text-lg">Ningún clan configurado aún.</p>
        {isAdmin ? (
          <Link href="/settings" className={buttonVariants()}>
            Configurar clan
          </Link>
        ) : (
          <p className="text-sm text-muted-foreground">Pedile al admin que configure el clan tag.</p>
        )}
      </div>
    );
  }

  let clan, members;

  try {
    const { clan: clanData, members: memberList } = await getClanWithMembers(config.clanTag);

    const playerStatuses = await prisma.playerStatus.findMany();
    const statusMap = new Map(playerStatuses.map((p) => [p.playerTag, p.active]));

    clan = clanData;
    members = memberList.map(
      (m: { tag: string; name: string; role: string; trophies: number; expLevel: number; townHallLevel?: number; league?: { name: string; iconUrls?: { small: string } }; leagueTier?: { name: string; iconUrls?: { small: string } } }) => ({
        ...m,
        active: statusMap.get(m.tag) ?? true,
      })
    );
  } catch (error) {
    return (
      <div className="py-20 text-center">
        <p className="text-destructive">Error al conectar con la API de Clash of Clans.</p>
        <p className="text-sm text-muted-foreground mt-2">
          Verificá tu API key y que el clan tag sea correcto.
          {error instanceof Error && ` (${error.message})`}
        </p>
        {isAdmin && (
          <Link href="/settings" className={cn(buttonVariants({ variant: "outline" }), "mt-4")}>
            Cambiar clan tag
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ClanHeader clan={clan} />
      <PlayerList players={members} isAdmin={isAdmin} />
    </div>
  );
}
