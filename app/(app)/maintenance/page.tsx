import { Wrench } from "lucide-react";
import { ResourceForm } from "@/components/forms/resource-form";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/prisma";
import { getTenantContext } from "@/lib/tenant";
import { formatCurrency } from "@/lib/utils";

export default async function MaintenancePage() {
  const ctx = await getTenantContext();
  const [vehicles, maintenances] = await Promise.all([
    prisma.vehicle.findMany({ where: { companyId: ctx.companyId, deletedAt: null }, orderBy: { plate: "asc" } }),
    prisma.maintenance.findMany({ where: { companyId: ctx.companyId }, include: { vehicle: true }, orderBy: { date: "desc" }, take: 100 })
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Manutenção</h1>
      <ResourceForm endpoint="/api/maintenance" fields={[
        { name: "vehicleId", label: "Veículo", options: vehicles.map((vehicle) => ({ label: vehicle.plate, value: vehicle.id })) },
        { name: "date", label: "Data", type: "date", required: true },
        { name: "type", label: "Tipo", options: ["PREVENTIVA", "CORRETIVA", "TROCA_DE_OLEO", "PNEUS", "FREIOS", "MOTOR", "ELETRICA", "OUTROS"].map((value) => ({ label: value, value })) },
        { name: "workshop", label: "Oficina" },
        { name: "description", label: "Descrição", required: true },
        { name: "amount", label: "Valor", type: "number", required: true },
        { name: "vehicleKm", label: "KM", type: "number", required: true },
        { name: "nextReviewAt", label: "Próxima revisão", type: "date" }
      ]} />
      {maintenances.length === 0 ? (
        <EmptyState icon={Wrench} title="Nenhuma manutenção registrada" description="Registre manutenções preventivas e corretivas para acompanhar custo por veículo, revisões futuras e custo por KM." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white text-slate-950">
          <table className="min-w-[720px] w-full text-left text-sm">
            <thead className="bg-slate-50"><tr><th className="p-3">Data</th><th>Placa</th><th>Tipo</th><th>Valor</th><th>Próxima revisão</th></tr></thead>
            <tbody>{maintenances.map((maintenance) => <tr key={maintenance.id} className="border-t"><td className="p-3">{maintenance.date.toISOString().slice(0, 10)}</td><td>{maintenance.vehicle.plate}</td><td>{maintenance.type}</td><td>{formatCurrency(Number(maintenance.amount))}</td><td>{maintenance.nextReviewAt?.toISOString().slice(0, 10) ?? "-"}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
