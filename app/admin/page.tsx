import Link from "next/link";
import { Card, StatCard } from "@/components/ui/card";
import { requirePlatformAdmin } from "@/lib/platform-admin";
import { prisma } from "@/lib/prisma";

function formatDate(date?: Date | null) {
  if (!date) return "-";
  return new Intl.DateTimeFormat("pt-BR").format(date);
}

export default async function AdminPage() {
  await requirePlatformAdmin();

  const [companies, users, vehicles, drivers, recentCompanies, privacyRequests] = await Promise.all([
    prisma.company.count(),
    prisma.user.count(),
    prisma.vehicle.count({ where: { deletedAt: null } }),
    prisma.driver.count({ where: { deletedAt: null } }),
    prisma.company.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { memberships: { include: { user: true }, take: 1 } }
    }),
    prisma.dataPrivacyRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { company: true }
    })
  ]);

  return (
    <main className="min-h-screen bg-[#111318] p-4 text-[#f5f7fa] sm:p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#ff8a00]">Admin interno</p>
            <h1 className="text-2xl font-semibold">Sistema Rodar</h1>
          </div>
          <Link href="/dashboard" className="rounded-md border border-[#3a404a] bg-[#1a1d23] px-3 py-2 text-sm font-medium hover:bg-[#242932]">
            Voltar ao painel
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <StatCard label="Empresas" value={companies} />
          <StatCard label="Usuários" value={users} />
          <StatCard label="Veículos" value={vehicles} />
          <StatCard label="Motoristas" value={drivers} />
        </div>

        <Card>
          <h2 className="text-lg font-semibold">Empresas recentes</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#2b3038] text-xs uppercase text-[#a8b0bd]">
                <tr>
                  <th className="py-2 pr-4 font-medium">Empresa</th>
                  <th className="py-2 pr-4 font-medium">Usuário</th>
                  <th className="py-2 font-medium">Criada em</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b3038]">
                {recentCompanies.map((company) => (
                  <tr key={company.id}>
                    <td className="py-3 pr-4 font-medium">{company.name}</td>
                    <td className="py-3 pr-4">{company.memberships[0]?.user.email ?? "-"}</td>
                    <td className="py-3">{formatDate(company.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold">Solicitações LGPD recentes</h2>
          {privacyRequests.length === 0 ? (
            <p className="mt-4 rounded-md border border-dashed border-[#3a404a] p-4 text-sm text-[#a8b0bd]">
              Nenhuma solicitação LGPD registrada.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#2b3038] text-xs uppercase text-[#a8b0bd]">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Data</th>
                    <th className="py-2 pr-4 font-medium">Empresa</th>
                    <th className="py-2 pr-4 font-medium">Tipo</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 font-medium">Detalhes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2b3038]">
                  {privacyRequests.map((request) => (
                    <tr key={request.id}>
                      <td className="py-3 pr-4">{formatDate(request.createdAt)}</td>
                      <td className="py-3 pr-4 font-medium">{request.company.name}</td>
                      <td className="py-3 pr-4">{request.type}</td>
                      <td className="py-3 pr-4">{request.status}</td>
                      <td className="py-3">{request.details ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}
