import { addDays, startOfMonth } from "date-fns";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, Route, Send, Wrench } from "lucide-react";
import Link from "next/link";
import { SimpleBarChart } from "@/components/dashboard/charts";
import { Card, StatCard } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getTenantContext } from "@/lib/tenant";
import { formatCurrency } from "@/lib/utils";

export default async function DashboardPage() {
  const ctx = await getTenantContext();
  const today = new Date();
  const monthStart = startOfMonth(today);

  const [
    vehicles,
    drivers,
    telegramChats,
    usagesThisMonth,
    usagesByVehicle,
    usagesByDriver,
    maintenance,
    nextReviews,
    expiringDrivers,
    recentUsages
  ] = await Promise.all([
    prisma.vehicle.groupBy({ by: ["status"], where: { companyId: ctx.companyId, deletedAt: null }, _count: true }),
    prisma.driver.count({ where: { companyId: ctx.companyId, deletedAt: null } }),
    prisma.telegramChat.count({ where: { companyId: ctx.companyId, active: true } }),
    prisma.vehicleUsage.aggregate({ where: { companyId: ctx.companyId, date: { gte: monthStart } }, _sum: { distanceKm: true }, _count: true }),
    prisma.vehicleUsage.groupBy({ by: ["vehicleId"], where: { companyId: ctx.companyId, date: { gte: monthStart } }, _sum: { distanceKm: true }, orderBy: { _sum: { distanceKm: "desc" } }, take: 5 }),
    prisma.vehicleUsage.groupBy({ by: ["driverId"], where: { companyId: ctx.companyId, date: { gte: monthStart } }, _sum: { distanceKm: true }, orderBy: { _sum: { distanceKm: "desc" } }, take: 5 }),
    prisma.maintenance.aggregate({ where: { companyId: ctx.companyId, date: { gte: monthStart } }, _sum: { amount: true } }),
    prisma.maintenance.findMany({ where: { companyId: ctx.companyId, nextReviewAt: { gte: today, lte: addDays(today, 30) } }, include: { vehicle: true }, take: 5 }),
    prisma.driver.findMany({ where: { companyId: ctx.companyId, deletedAt: null, cnhExpiresAt: { lte: addDays(today, 30) } }, take: 5 }),
    prisma.vehicleUsage.findMany({ where: { companyId: ctx.companyId }, include: { vehicle: true, driver: true }, orderBy: { date: "desc" }, take: 6 })
  ]);

  const [usageVehicles, usageDrivers] = await Promise.all([
    prisma.vehicle.findMany({
      where: { companyId: ctx.companyId, id: { in: usagesByVehicle.map((item) => item.vehicleId) } },
      select: { id: true, plate: true }
    }),
    prisma.driver.findMany({
      where: { companyId: ctx.companyId, id: { in: usagesByDriver.map((item) => item.driverId) } },
      select: { id: true, fullName: true }
    })
  ]);

  const plateByVehicleId = new Map(usageVehicles.map((vehicle) => [vehicle.id, vehicle.plate]));
  const driverNameById = new Map(usageDrivers.map((driver) => [driver.id, driver.fullName]));
  const vehicleKmChart = usagesByVehicle.map((item) => ({
    plate: plateByVehicleId.get(item.vehicleId) ?? "Sem placa",
    km: item._sum.distanceKm ?? 0
  }));
  const driverKmChart = usagesByDriver.map((item) => ({
    driver: driverNameById.get(item.driverId) ?? "Sem motorista",
    km: item._sum.distanceKm ?? 0
  }));

  const active = vehicles.find((vehicle) => vehicle.status === "ATIVO")?._count ?? 0;
  const maintenanceCount = vehicles.find((vehicle) => vehicle.status === "EM_MANUTENCAO")?._count ?? 0;
  const inactive = vehicles.find((vehicle) => vehicle.status === "INATIVO")?._count ?? 0;
  const totalVehicles = active + maintenanceCount + inactive;
  const monthKm = usagesThisMonth._sum.distanceKm ?? 0;
  const maintenanceCost = Number(maintenance._sum.amount ?? 0);
  const costPerKm = monthKm > 0 ? maintenanceCost / monthKm : 0;
  const urgentAlerts = [
    maintenanceCount > 0 ? { label: `${maintenanceCount} veículo(s) em manutenção`, href: "/vehicles" } : null,
    expiringDrivers.length > 0 ? { label: `${expiringDrivers.length} CNH(s) vencidas ou próximas`, href: "/drivers" } : null,
    nextReviews.length > 0 ? { label: `${nextReviews.length} revisão(ões) nos próximos 30 dias`, href: "/maintenance" } : null
  ].filter((alert): alert is { label: string; href: string } => Boolean(alert));
  const setupSteps = [
    { label: "Cadastrar veículo", done: totalVehicles > 0, href: "/vehicles" },
    { label: "Cadastrar motorista", done: drivers > 0, href: "/drivers" },
    { label: "Registrar KM", done: (usagesThisMonth._count ?? 0) > 0, href: "/usage" },
    { label: "Ativar Telegram", done: telegramChats > 0, href: "/settings" }
  ];
  const completedSteps = setupSteps.filter((step) => step.done).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-slate-500">Visão executiva da frota, alertas e próximas ações.</p>
        </div>
        <Link href="/usage" className="inline-flex h-10 items-center gap-2 rounded-md bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700">
          Registrar KM
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <Card className="border-emerald-200 bg-emerald-50">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-emerald-800">Resumo do mês</p>
              <h2 className="mt-1 text-xl font-semibold text-slate-950">{monthKm.toLocaleString("pt-BR")} km registrados</h2>
              <p className="mt-1 text-sm text-slate-600">
                {formatCurrency(maintenanceCost)} em manutenção, custo operacional de {formatCurrency(costPerKm)} por km.
              </p>
            </div>
            <Route className="h-8 w-8 text-emerald-700" />
          </div>
        </Card>
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-500">Implantação</p>
              <p className="mt-1 text-xl font-semibold">{completedSteps}/{setupSteps.length} passos</p>
            </div>
            <CheckCircle2 className="h-6 w-6 text-emerald-700" />
          </div>
          <div className="mt-3 h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-emerald-600" style={{ width: `${Math.round((completedSteps / setupSteps.length) * 100)}%` }} />
          </div>
        </Card>
      </div>

      {urgentAlerts.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-700" />
            <div>
              <h2 className="font-semibold text-orange-950">Pontos de atenção</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {urgentAlerts.map((alert) => (
                  <Link key={alert.label} href={alert.href} className="inline-flex items-center gap-1 rounded-md border border-orange-200 bg-white px-2.5 py-1 text-sm font-medium text-orange-800 hover:border-orange-300 hover:bg-orange-100">
                    {alert.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total de veículos" value={totalVehicles} />
        <StatCard label="Motoristas" value={drivers} />
        <StatCard label="KM no mês" value={monthKm.toLocaleString("pt-BR")} />
        <StatCard label="Registros no mês" value={usagesThisMonth._count ?? 0} />
        <StatCard label="Ativos" value={active} tone="ok" />
        <StatCard label="Em manutenção" value={maintenanceCount} tone="warn" />
        <StatCard label="Custo por KM" value={formatCurrency(costPerKm)} />
      </div>

      <div className="grid gap-6">
        <Card>
          <h2 className="font-semibold">Próximos passos</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {setupSteps.map((step) => (
              <Link key={step.label} href={step.href} className="flex items-center justify-between rounded-md border p-3 text-sm hover:bg-slate-50">
                <span>{step.label}</span>
                {step.done ? <CheckCircle2 className="h-4 w-4 text-emerald-700" /> : <Clock className="h-4 w-4 text-orange-600" />}
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold">KM por veículo no mês</h2>
          <SimpleBarChart data={vehicleKmChart} xKey="plate" yKey="km" />
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold">KM por motorista no mês</h2>
          <SimpleBarChart data={driverKmChart} xKey="driver" yKey="km" />
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Próximas revisões</h2>
          {nextReviews.length === 0 ? (
            <p className="mt-3 rounded-md border border-dashed p-4 text-sm text-slate-500">Nenhuma revisão programada para os próximos 30 dias.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">{nextReviews.map((item) => <li key={item.id} className="flex items-center gap-2"><Wrench className="h-4 w-4 text-orange-600" />{item.vehicle.plate} - {item.description}</li>)}</ul>
          )}
        </Card>
        <Card>
          <h2 className="font-semibold">CNHs vencidas ou próximas</h2>
          {expiringDrivers.length === 0 ? (
            <p className="mt-3 rounded-md border border-dashed p-4 text-sm text-slate-500">Nenhuma CNH vencendo nos próximos 30 dias.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">{expiringDrivers.map((driver) => <li key={driver.id} className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-orange-600" />{driver.fullName} - {driver.cnhExpiresAt?.toISOString().slice(0, 10)}</li>)}</ul>
          )}
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">Últimos registros de KM</h2>
          <Send className="h-5 w-5 text-slate-500" />
        </div>
        {recentUsages.length === 0 ? (
          <p className="mt-3 rounded-md border border-dashed p-4 text-sm text-slate-500">Nenhum KM registrado ainda. Cadastre um veículo e um motorista para iniciar.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b text-xs uppercase text-slate-500">
                <tr><th className="py-2 pr-4 font-medium">Data</th><th className="py-2 pr-4 font-medium">Placa</th><th className="py-2 pr-4 font-medium">Motorista</th><th className="py-2 pr-4 font-medium">Destino</th><th className="py-2 font-medium">KM</th></tr>
              </thead>
              <tbody className="divide-y">
                {recentUsages.map((usage) => (
                  <tr key={usage.id}>
                    <td className="py-3 pr-4">{usage.date.toISOString().slice(0, 10)}</td>
                    <td className="py-3 pr-4 font-medium">{usage.vehicle.plate}</td>
                    <td className="py-3 pr-4">{usage.driver.fullName}</td>
                    <td className="py-3 pr-4">{usage.destination}</td>
                    <td className="py-3">{usage.distanceKm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
