import { prisma } from '../lib/prisma';

const EDUCATION_FIELDS = ['title', 'content', 'category', 'sendMethod', 'status'] as const;

function pickEducationFields(data: Record<string, any>) {
  const result: Record<string, any> = {};
  for (const key of EDUCATION_FIELDS) {
    if (data[key] !== undefined) result[key] = data[key];
  }
  return result;
}

export const listEducation = () => prisma.healthEducation.findMany({ orderBy: { createdAt: 'desc' } });
export const getEducationById = (id: number) => prisma.healthEducation.findUnique({ where: { id }, include: { logs: { include: { patient: true } } } });
export const createEducation = (data: Record<string, any>) => prisma.healthEducation.create({ data: pickEducationFields(data) as any });
export const updateEducation = (id: number, data: Record<string, any>) => prisma.healthEducation.update({ where: { id }, data: pickEducationFields(data) as any });

export const removeEducation = (id: number) => prisma.healthEducation.delete({ where: { id } });

export const sendEducation = (educationId: number, patientIds: number[]) =>
  prisma.healthEducationLog.createMany({
    data: patientIds.map((patientId) => ({
      educationId,
      patientId,
      sendMethod: 'SMS',
      sendStatus: 'PENDING',
    })),
  });

export const listEducationLogs = (filters: { educationId?: number; patientId?: number; sendStatus?: string }) => {
  const where: any = {};
  if (filters.educationId) where.educationId = filters.educationId;
  if (filters.patientId) where.patientId = filters.patientId;
  if (filters.sendStatus) where.sendStatus = filters.sendStatus;
  return prisma.healthEducationLog.findMany({ where, include: { patient: true, education: true }, orderBy: { createdAt: 'desc' } });
};