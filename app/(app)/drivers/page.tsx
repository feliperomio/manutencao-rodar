import { addDays } from "date-fns";
import { UserRound } from "lucide-react";
import { ResourceForm } from "@/components/forms/resource-form";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/prisma";
import { getTenantContext } from "@/lib/tenant";

export default async function DriversPage() {
  const ctx = await getTenantContext();
  const drivers = await prisma.driver.findMany({ where: { companyId: ctx.companyId, deletedAt: null }, orderBy: { fullName: "asc" } });
  const soon = addDays(new Date(), 30);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Motoristas</h1>
      <ResourceForm endpoint="/api/drivers" fields={[
        { name: "fullName", label: "Nome completo", required: true },
        { name: "phone", label: "Telefone" },
        { name: "roleTitle", label: "Cargo" },
        { name: "cnh", label: "CNH", required: true },
        { name: "cnhExpiresAt", label: "Validade CNH", type: "date" },
        { name: "telegramChatId", label: "Chat ID Telegram" }
      ]} />
      {drivers.length === 0 ? (
        <EmptyState icon={UserRound} title="Nenhum motorista cadastrado" description="Cadastre motoristas e vincule o Chat ID do Telegram para que os registros de KM sejam enviados direto pelo motorista." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white text-slate-950">
          <table className="min-w-[680px] w-full text-left text-sm">
            <thead className="bg-slate-50"><tr><th className="p-3">Nome</th><th>Telefone</th><th>CNH</th><th>Validade</th></tr></thead>
            <tbody>{drivers.map((driver) => {
              const expired = driver.cnhExpiresAt && driver.cnhExpiresAt <= soon;
              return <tr key={driver.id} className="border-t"><td className="p-3 font-medium">{driver.fullName}</td><td>{driver.phone}</td><td>{driver.cnh}</td><td className={expired ? "font-medium text-orange-700" : ""}>{driver.cnhExpiresAt?.toISOString().slice(0, 10) ?? "-"}</td></tr>;
            })}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
