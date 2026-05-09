import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ClanTagForm } from "@/components/ClanTagForm";

export default async function SettingsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/");

  const config = await prisma.appConfig.findUnique({ where: { id: 1 } });

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold mb-6">Configuración</h1>
      <ClanTagForm currentTag={config?.clanTag ?? ""} />
    </div>
  );
}
