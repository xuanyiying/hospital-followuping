import { prisma } from '../lib/prisma';

const DISEASE_FIELDS = ['name', 'department', 'description', 'followUpMethod', 'frequencyDays', 'enabled'] as const;

function pickDiseaseFields(data: Record<string, any>) {
  const result: Record<string, any> = {};
  for (const key of DISEASE_FIELDS) {
    if (data[key] !== undefined) result[key] = data[key];
  }
  return result;
}

export async function listDiseases(name?: string, enabled?: boolean) {
  const where: any = {};
  if (name) where.name = { contains: name };
  if (enabled !== undefined) where.enabled = enabled;
  return prisma.disease.findMany({ where, orderBy: { createdAt: 'desc' } });
}

export async function getDiseaseById(id: number) {
  return prisma.disease.findUnique({ where: { id } });
}

export async function createDisease(data: Record<string, any>) {
  return prisma.disease.create({ data: pickDiseaseFields(data) as any });
}

export async function updateDisease(id: number, data: Record<string, any>) {
  return prisma.disease.update({ where: { id }, data: pickDiseaseFields(data) as any });
}

export async function removeDisease(id: number) {
  return prisma.disease.delete({ where: { id } });
}