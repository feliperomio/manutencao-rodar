import { addDays, subDays } from "date-fns";
import { loadAppEnv } from "../lib/env";
import { prisma } from "../lib/prisma";

loadAppEnv();

async function main() {
  const company = await prisma.company.upsert({
    where: { id: "maintenance-company" },
    update: { name: "Manutencao Rodar" },
    create: { id: "maintenance-company", name: "Manutencao Rodar" }
  });

  const vehicleA = await prisma.vehicle.upsert({
    where: { companyId_plate: { companyId: company.id, plate: "ABC1234" } },
    update: {},
    create: { companyId: company.id, plate: "ABC1234", brand: "Volkswagen", model: "Delivery", year: 2021, color: "Branco", status: "ATIVO" }
  });
  const vehicleB = await prisma.vehicle.upsert({
    where: { companyId_plate: { companyId: company.id, plate: "XYZ9A88" } },
    update: {},
    create: { companyId: company.id, plate: "XYZ9A88", brand: "Fiat", model: "Strada", year: 2022, color: "Prata", status: "EM_MANUTENCAO" }
  });
  const driverA = await prisma.driver.upsert({
    where: { companyId_cnh: { companyId: company.id, cnh: "12345678900" } },
    update: {},
    create: { companyId: company.id, fullName: "Joao Silva", phone: "+5511999990000", roleTitle: "Motorista", cnh: "12345678900", cnhExpiresAt: addDays(new Date(), 20) }
  });
  const driverB = await prisma.driver.upsert({
    where: { companyId_cnh: { companyId: company.id, cnh: "98765432100" } },
    update: {},
    create: { companyId: company.id, fullName: "Maria Souza", phone: "+5511988880000", roleTitle: "Motorista", cnh: "98765432100", cnhExpiresAt: addDays(new Date(), 120) }
  });

  await prisma.vehicleUsage.createMany({
    data: [
      { companyId: company.id, vehicleId: vehicleA.id, driverId: driverA.id, date: subDays(new Date(), 2), initialKm: 125000, finalKm: 125180, distanceKm: 180, destination: "Cliente Centro", origin: "MANUAL" },
      { companyId: company.id, vehicleId: vehicleA.id, driverId: driverB.id, date: subDays(new Date(), 1), initialKm: 125180, finalKm: 125430, distanceKm: 250, destination: "CD Norte", origin: "TELEGRAM" },
      { companyId: company.id, vehicleId: vehicleB.id, driverId: driverA.id, date: subDays(new Date(), 5), initialKm: 44200, finalKm: 44320, distanceKm: 120, destination: "Fornecedor", origin: "MANUAL" }
    ],
    skipDuplicates: true
  });

  await prisma.maintenance.create({
    data: {
      companyId: company.id,
      vehicleId: vehicleB.id,
      date: subDays(new Date(), 3),
      type: "CORRETIVA",
      workshop: "Oficina Central",
      description: "Reparo nos freios",
      amount: 980,
      vehicleKm: 44320,
      nextReviewAt: addDays(new Date(), 25)
    }
  });

  console.log("Seed concluido. Login: admin / admin");
}

main().finally(async () => prisma.$disconnect());
