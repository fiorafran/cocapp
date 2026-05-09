const BASE_URL = "https://api.clashofclans.com/v1";

function getHeaders() {
  const key = process.env.COC_API_KEY;
  if (!key) throw new Error("COC_API_KEY no está configurada");
  return {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

function encodeTag(tag: string) {
  const normalized = tag.trim().startsWith("#") ? tag.trim() : `#${tag.trim()}`;
  return encodeURIComponent(normalized);
}

export async function getClan(clanTag: string) {
  const url = `${BASE_URL}/clans/${encodeTag(clanTag)}`;
  const res = await fetch(url, {
    headers: getHeaders(),
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`CoC API error: ${res.status} ${body}`);
  }
  return res.json();
}

export async function getPlayer(playerTag: string) {
  const res = await fetch(`${BASE_URL}/players/${encodeTag(playerTag)}`, {
    headers: getHeaders(),
    next: { revalidate: 300 }, // cache 5 min por jugador
  });
  if (!res.ok) return null;
  return res.json();
}

export async function getClanWithMembers(clanTag: string) {
  const clan = await getClan(clanTag);
  const members: ClanMember[] = clan.memberList ?? [];

  // Fetch individual data en paralelo para obtener leagueTier
  const playerDetails = await Promise.all(
    members.map((m) => getPlayer(m.tag).catch(() => null))
  );

  const enriched = members.map((m, i) => ({
    ...m,
    leagueTier: playerDetails[i]?.leagueTier ?? null,
  }));

  return { clan, members: enriched };
}

interface ClanMember {
  tag: string;
  name: string;
  role: string;
  trophies: number;
  expLevel: number;
  townHallLevel?: number;
  league?: { name: string; iconUrls?: { small: string } };
}
