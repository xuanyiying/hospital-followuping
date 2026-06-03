import { prisma } from '../lib/prisma';

const TASK_FIELDS = ['planId', 'patientId', 'scheduledDate', 'status', 'result', 'notes', 'operator'] as const;

function pickTaskFields(data: Record<string, any>) {
  const result: Record<string, any> = {};
  for (const key of TASK_FIELDS) {
    if (data[key] !== undefined) result[key] = data[key];
  }
  return result;
}

export const listTasks = (filters: { status?: string; abnormal?: boolean }) => {
  const where: any = {};
  if (filters.status) where.status = filters.status;
  if (filters.abnormal) where.abnormal = true;
  return prisma.followUpTask.findMany({ where, include: { patient: true, plan: true }, orderBy: { scheduledDate: 'desc' } });
};

export const listAbnormalTasks = () =>
  prisma.followUpTask.findMany({ where: { abnormal: true }, include: { patient: true, plan: true } });

export const getTaskById = (id: number) =>
  prisma.followUpTask.findUnique({ where: { id }, include: { patient: true, plan: true } });

export const createTask = (data: Record<string, any>) => prisma.followUpTask.create({ data: pickTaskFields(data) as any });

export const executeTask = (id: number, result: string, notes: string, operator: string) =>
  prisma.followUpTask.update({
    where: { id },
    data: { status: 'COMPLETED', result, notes, operator, completedDate: new Date(), abnormal: result === 'ABNORMAL' },
  });

export const markAbnormal = (id: number, reason: string) =>
  prisma.followUpTask.update({ where: { id }, data: { abnormal: true, abnormalReason: reason } });

export const removeTask = (id: number) => prisma.followUpTask.delete({ where: { id } });