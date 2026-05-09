"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ClanTagFormProps {
  currentTag: string;
}

export function ClanTagForm({ currentTag }: ClanTagFormProps) {
  const router = useRouter();
  const [tag, setTag] = useState(currentTag);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!tag.trim()) return;

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clanTag: tag.trim() }),
      });

      if (!res.ok) throw new Error("Error al guardar");

      const data = await res.json();
      setTag(data.clanTag);
      setMessage("¡Clan guardado correctamente!");
      router.refresh();
    } catch {
      setMessage("Error al guardar el clan tag.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Clan Tag</CardTitle>
        <CardDescription>
          Ingresá el tag del clan de Clash of Clans. Podés encontrarlo dentro del juego en el perfil del clan (ej: #2PP).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="clanTag">Tag del clan</Label>
            <Input
              id="clanTag"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="#2PP"
              required
            />
          </div>
          {message && (
            <p className={`text-sm ${message.includes("Error") ? "text-destructive" : "text-green-500"}`}>
              {message}
            </p>
          )}
          <Button type="submit" disabled={loading}>
            {loading ? "Guardando..." : "Guardar"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
