"use client";

import { useState, useMemo } from "react";
import { PlayerCard, type Player } from "@/components/PlayerCard";
import { Input } from "@/components/ui/input";

const ROLES = [
  { value: "leader",   label: "Líder" },
  { value: "coLeader", label: "Co-Líder" },
  { value: "admin",    label: "Veterano" },
  { value: "member",   label: "Miembro" },
];

const TH_LEVELS = Array.from({ length: 18 }, (_, i) => i + 1);

interface PlayerListProps {
  players: Player[];
  isAdmin: boolean;
}

export function PlayerList({ players: initial, isAdmin }: PlayerListProps) {
  const [players, setPlayers] = useState(initial);
  const [nameFilter, setNameFilter]   = useState("");
  const [thFilter, setThFilter]       = useState("");
  const [roleFilter, setRoleFilter]   = useState("");

  async function toggle(tag: string) {
    if (!isAdmin) return;
    const player = players.find((p) => p.tag === tag);
    const newActive = !player?.active;
    setPlayers((prev) =>
      prev.map((p) => (p.tag === tag ? { ...p, active: newActive } : p))
    );
    try {
      await fetch(`/api/players/${encodeURIComponent(tag)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: newActive }),
      });
    } catch {
      setPlayers((prev) =>
        prev.map((p) => (p.tag === tag ? { ...p, active: !newActive } : p))
      );
    }
  }

  const filtered = useMemo(() => {
    return players.filter((p) => {
      if (nameFilter && !p.name.toLowerCase().includes(nameFilter.toLowerCase())) return false;
      if (thFilter && String(p.townHallLevel ?? "") !== thFilter) return false;
      if (roleFilter && p.role !== roleFilter) return false;
      return true;
    });
  }, [players, nameFilter, thFilter, roleFilter]);

  const activeCount = players.filter((p) => p.active).length;
  const hasFilters = nameFilter || thFilter || roleFilter;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Buscar jugador..."
          value={nameFilter}
          onChange={(e) => setNameFilter(e.target.value)}
          className="w-48 h-8 text-sm"
        />
        <select
          value={thFilter}
          onChange={(e) => setThFilter(e.target.value)}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
        >
          <option value="">Todos los TH</option>
          {TH_LEVELS.map((n) => (
            <option key={n} value={String(n)}>TH{n}</option>
          ))}
        </select>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
        >
          <option value="">Todos los roles</option>
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
        {hasFilters && (
          <button
            onClick={() => { setNameFilter(""); setThFilter(""); setRoleFilter(""); }}
            className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Limpiar
          </button>
        )}
      </div>

      {/* Counter */}
      <p className="text-xs text-muted-foreground">
        <span className="text-green-400 font-medium">{activeCount} activos</span>
        {" · "}
        <span className="text-red-400/80 font-medium">{players.length - activeCount} inactivos</span>
        {hasFilters && (
          <span className="ml-2 text-muted-foreground">· mostrando {filtered.length} de {players.length}</span>
        )}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Sin resultados para los filtros aplicados.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((p) => (
            <PlayerCard key={p.tag} player={p} isAdmin={isAdmin} onToggle={toggle} />
          ))}
        </div>
      )}
    </div>
  );
}
