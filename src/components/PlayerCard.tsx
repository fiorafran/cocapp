"use client";

import Image from "next/image";

const ROLE_LABELS: Record<string, string> = {
  leader: "Líder",
  coLeader: "Co-Líder",
  admin: "Anciano",
  member: "Miembro",
};

export interface Player {
  tag: string;
  name: string;
  role: string;
  trophies: number;
  expLevel: number;
  townHallLevel?: number;
  active: boolean;
  league?: { name: string; iconUrls?: { small: string } };
  leagueTier?: { name: string; iconUrls?: { small: string } };
}

interface PlayerCardProps {
  player: Player;
  isAdmin: boolean;
  onToggle: (tag: string) => void;
}

export function PlayerCard({ player, isAdmin, onToggle }: PlayerCardProps) {
  // leagueTier tiene el icon más específico; si no existe, cae a league
  const leagueIcon =
    player.leagueTier?.iconUrls?.small ?? player.league?.iconUrls?.small;
  const leagueName =
    player.leagueTier?.name ?? player.league?.name ?? "Sin liga";

  return (
    <div
      onClick={() => isAdmin && onToggle(player.tag)}
      onKeyDown={(e) => e.key === "Enter" && isAdmin && onToggle(player.tag)}
      role={isAdmin ? "button" : undefined}
      tabIndex={isAdmin ? 0 : undefined}
      className={[
        "relative rounded-xl border p-4 flex items-center gap-3 transition-all duration-200 select-none",
        isAdmin ? "cursor-pointer hover:scale-[1.02] active:scale-[0.98]" : "",
        player.active
          ? "bg-green-950/40 border-green-600/50 shadow-[0_0_12px_rgba(34,197,94,0.15)]"
          : "bg-red-950/30 border-red-700/40 opacity-60",
      ].join(" ")}
    >
      {/* TH Level badge */}
      {player.townHallLevel && (
        <div className="absolute top-2 right-2 bg-black/40 text-[10px] font-bold px-1.5 py-0.5 rounded-md text-yellow-400 border border-yellow-600/30">
          TH{player.townHallLevel}
        </div>
      )}

      {/* League icon */}
      <div className="shrink-0 w-10 h-10 flex items-center justify-center" title={leagueName}>
        {leagueIcon ? (
          <Image
            src={leagueIcon}
            alt={leagueName}
            width={40}
            height={40}
            className="object-contain"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-muted" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 pr-6">
        <p className="font-semibold text-sm truncate leading-tight">{player.name}</p>
        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
          <span className={[
            "text-[10px] font-medium px-1.5 py-0.5 rounded-md border",
            player.role === "leader"
              ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
              : player.role === "coLeader"
              ? "bg-orange-500/20 text-orange-400 border-orange-500/30"
              : player.role === "admin"
              ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
              : "bg-zinc-700/50 text-zinc-400 border-zinc-600/30",
          ].join(" ")}>
            {ROLE_LABELS[player.role] ?? player.role}
          </span>
          <span className="text-[11px] text-muted-foreground">Nv.{player.expLevel}</span>
          <span className="text-[11px] text-muted-foreground">🏆 {player.trophies}</span>
        </div>
      </div>

      {/* Active dot */}
      <div className={[
        "absolute bottom-2 right-2 w-2 h-2 rounded-full transition-colors",
        player.active ? "bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.8)]" : "bg-red-500/60",
      ].join(" ")} />
    </div>
  );
}
