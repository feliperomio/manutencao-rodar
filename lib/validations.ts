import { MaintenanceType, PrivacyRequestType, VehicleStatus } from "@prisma/client";
import { z } from "zod";
import { normalizePlate } from "@/lib/utils";

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  companyName: z.string().min(2),
  acceptTerms: z.coerce.boolean().refine(Boolean)
});

export const vehicleSchema = z.object({
  plate: z.string().min(6).transform(normalizePlate),
  brand: z.string().min(1),
  model: z.string().min(1),
  year: z.coerce.number().int().min(1950).max(new Date().getFullYear() + 1),
  color: z.string().optional().nullable(),
  status: z.nativeEnum(VehicleStatus).default("ATIVO")
});

export const driverSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().optional().nullable(),
  roleTitle: z.string().optional().nullable(),
  cnh: z.string().min(3),
  cnhExpiresAt: z.coerce.date().optional().nullable(),
  telegramChatId: z.string().optional().nullable()
});

export const usageSchema = z
  .object({
    vehicleId: z.string().min(1),
    driverId: z.string().min(1),
    date: z.coerce.date(),
    departureTime: z.coerce.date().optional().nullable(),
    returnTime: z.coerce.date().optional().nullable(),
    initialKm: z.coerce.number().int().min(0),
    finalKm: z.coerce.number().int().min(0),
    destination: z.string().min(1),
    notes: z.string().optional().nullable()
  })
  .refine((data) => data.finalKm >= data.initialKm, {
    path: ["finalKm"],
    message: "KM final nao pode ser menor que KM inicial."
  });

export const maintenanceSchema = z.object({
  vehicleId: z.string().min(1),
  date: z.coerce.date(),
  type: z.nativeEnum(MaintenanceType),
  workshop: z.string().optional().nullable(),
  description: z.string().min(1),
  amount: z.coerce.number().min(0),
  vehicleKm: z.coerce.number().int().min(0),
  nextReviewAt: z.coerce.date().optional().nullable(),
  setVehicleMaintenance: z.coerce.boolean().optional()
});

export const telegramChatSchema = z.object({
  chatId: z.string().min(1),
  label: z.string().optional().nullable(),
  active: z.coerce.boolean().default(true)
});

export const privacyRequestSchema = z.object({
  subjectType: z.string().min(2),
  subjectId: z.string().optional().nullable(),
  type: z.nativeEnum(PrivacyRequestType),
  details: z.string().optional().nullable()
});
