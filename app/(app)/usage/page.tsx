import { Route } from "lucide-react";
import { ResourceForm } from "@/components/forms/resource-form";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/prisma";
import { getTenantContext } from "@/lib/tenant";

export default async function UsagePage() {
  const ctx = await getTenantContext();
  const [vehicles, drivers, usages] = await Promise.all([
    prisma.vehicle.findMany({ where: { companyId: ctx.companyId, deletedAt: null }, orderBy: { plate: "asc" } }),
    prisma.driver.findMany({ where: { companyId: ctx.companyId, deletedAt: null }, orderBy: { fullName: "asc" } }),
    prisma.vehicleUsage.findMany({ where: { companyId: ctx.companyId }, include: { vehicle: true, driver: true }, orderBy: { date: "desc" }, take: 100 })
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Utilização</h1>
      <ResourceForm endpoint="/api/usage" fields={[
        { name: "vehicleId", label: "Veículo", options: vehicles.map((vehicle) => ({ label: vehicle.plate, value: vehicle.id })) },
        { name: "driverId", label: "Motorista", options: drivers.map((driver) => ({ label: driver.fullName, value: driver.id })) },
        { name: "date", label: "Data", type: "date", required: true },
        { name: "initialKm", label: "KM inicial", type: "number", required: true },
        { name: "finalKm", label: "KM final", type: "number", required: true },
        { name: "destination", label: "Destino", required: true },
        { name: "notes", label: "Observações" }
      ]} />
      {usages.length === 0 ? (
        <EmptyState icon={Route} title="Nenhum KM registrado" description="Registre a primeira utilização para calcular distância rodada, custo por KM e ranking de veículos no dashboard." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white text-slate-950">
          <table className="min-w-[760px] w-full text-left text-sm">
            <thead className="bg-slate-50"><tr><th className="p-3">Data</th><th>Placa</th><th>Motorista</th><th>Destino</th><th>KM</th><th>Origem</th></tr></thead>
            <tbody>{usages.map((usage) => <tr key={usage.id} className="border-t"><td className="p-3">{usage.date.toISOString().slice(0, 10)}</td><td>{usage.vehicle.plate}</td><td>{usage.driver.fullName}</td><td>{usage.destination}</td><td>{usage.distanceKm}</td><td>{usage.origin}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
