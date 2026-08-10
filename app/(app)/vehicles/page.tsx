import { Car } from "lucide-react";
import { ResourceForm } from "@/components/forms/resource-form";
import { StatusBadge } from "@/components/tables/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/prisma";
import { getTenantContext } from "@/lib/tenant";

export default async function VehiclesPage() {
  const ctx = await getTenantContext();
  const vehicles = await prisma.vehicle.findMany({ where: { companyId: ctx.companyId, deletedAt: null }, orderBy: { plate: "asc" } });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Veículos</h1>
      <ResourceForm endpoint="/api/vehicles" fields={[
        { name: "plate", label: "Placa", required: true },
        { name: "brand", label: "Marca", required: true },
        { name: "model", label: "Modelo", required: true },
        { name: "year", label: "Ano", type: "number", required: true },
        { name: "color", label: "Cor" },
        { name: "status", label: "Status", options: ["ATIVO", "EM_MANUTENCAO", "INATIVO"].map((value) => ({ label: value, value })) }
      ]} />
      {vehicles.length === 0 ? (
        <EmptyState icon={Car} title="Nenhum veículo cadastrado" description="Cadastre o primeiro veículo para liberar controle de KM, manutenções e alertas no dashboard." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white text-slate-950">
          <table className="min-w-[640px] w-full text-left text-sm">
            <thead className="bg-slate-50"><tr><th className="p-3">Placa</th><th>Marca/modelo</th><th>Ano</th><th>Status</th></tr></thead>
            <tbody>{vehicles.map((vehicle) => <tr key={vehicle.id} className="border-t"><td className="p-3 font-medium">{vehicle.plate}</td><td>{vehicle.brand} {vehicle.model}</td><td>{vehicle.year}</td><td><StatusBadge value={vehicle.status} /></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
