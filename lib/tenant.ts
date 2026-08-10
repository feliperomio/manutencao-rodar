import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { cache } from "react";
import { Role } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function ensureMaintenanceCompany() {
  return prisma.company.upsert({
    where: { id: "maintenance-company" },
    update: { name: "Manutencao Rodar" },
    create: { id: "maintenance-company", name: "Manutencao Rodar" }
  });
}

export const getTenantContext = cache(async function getTenantContext() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.companyId) redirect("/login");
  const company = await ensureMaintenanceCompany();
  return {
    userId: session.user.id,
    companyId: company.id,
    role: "OWNER" as Role,
    company
  };
});

export async function requireApiTenant() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.companyId) {
    throw new Response("Nao autenticado.", { status: 401 });
  }
  const company = await ensureMaintenanceCompany();
  return {
    userId: session.user.id,
    companyId: company.id,
    role: "OWNER" as Role,
    company
  };
}

export function requireRole(role: Role, allowed: Role[]) {
  if (!allowed.includes(role)) throw new Response("Permissao insuficiente.", { status: 403 });
}

export function requireWriteAccess() {
  return;
}

export function requireReadAccess() {
  return;
}
