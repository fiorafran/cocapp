import Image from "next/image";
import { Badge } from "@/components/ui/badge";

interface ClanHeaderProps {
  clan: {
    name: string;
    tag: string;
    badgeUrls?: { small?: string; medium?: string };
    clanLevel: number;
    members: number;
    description?: string;
    warWins?: number;
  };
}

export function ClanHeader({ clan }: ClanHeaderProps) {
  const badgeUrl = clan.badgeUrls?.medium ?? clan.badgeUrls?.small;

  return (
    <div className="flex items-center gap-4 p-6 bg-card rounded-xl border">
      {badgeUrl && (
        <Image
          src={badgeUrl}
          alt={`${clan.name} badge`}
          width={72}
          height={72}
          className="object-contain"
        />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="text-2xl font-bold truncate">{clan.name}</h1>
          <Badge variant="secondary">Nivel {clan.clanLevel}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">{clan.tag}</p>
        {clan.description && (
          <p className="text-sm mt-1 text-muted-foreground line-clamp-2">{clan.description}</p>
        )}
      </div>
      <div className="text-right shrink-0">
        <p className="text-lg font-semibold">{clan.members}<span className="text-muted-foreground text-sm">/50</span></p>
        <p className="text-xs text-muted-foreground">miembros</p>
      </div>
    </div>
  );
}
