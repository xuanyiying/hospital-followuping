import { prisma } from '../lib/prisma';

const PLAN_FIELDS = ['name', 'description', 'method', 'startDate', 'endDate', 'department', 'disease', 'status'] as const;
const TASK_FIELDS = ['planId', 'patientId', 'scheduledDate', 'status', 'result', 'notes', 'operator'] as const;

function pickFields(data: Record<string, any>, fields: readonly string[]) {
  const result: Record<string, any> = {};
  for (const key of fields) {
    if (data[key] !== undefined) result[key] = data[key];
  }
  return result;
}

export const listPlans = () => prisma.surveyPlan.findMany({ orderBy: { createdAt: 'desc' } });
export const getPlanById = (id: number) => prisma.surveyPlan.findUnique({ where: { id }, include: { tasks: { include: { patient: true } } } });
export const createPlan = (data: Record<string, any>) => prisma.surveyPlan.create({ data: pickFields(data, PLAN_FIELDS) as any });
export const updatePlan = (id: number, data: Record<string, any>) => prisma.surveyPlan.update({ where: { id }, data: pickFields(data, PLAN_FIELDS) as any });
export const removePlan = (id: number) => prisma.surveyPlan.delete({ where: { id } });

export const listTasks = (filters: { status?: string }) => {
  const where: any = {};
  if (filters.status) where.status = filters.status;
  return prisma.surveyTask.findMany({ where, include: { patient: true, plan: true }, orderBy: { scheduledDate: 'desc' } });
};

export const listAbnormalTasks = () =>
  prisma.surveyTask.findMany({ where: { abnormal: true }, include: { patient: true, plan: true } });

export const getTaskById = (id: number) =>
  prisma.surveyTask.findUnique({ where: { id }, include: { patient: true, plan: true } });

export const createTask = (data: Record<string, any>) => prisma.surveyTask.create({ data: pickFields(data, TASK_FIELDS) as any });

export const executeTask = (id: number, result: string, notes: string, operator: string) =>
  prisma.surveyTask.update({
    where: { id },
    data: { status: 'COMPLETED', result, notes, operator, completedDate: new Date(), abnormal: result === 'ABNORMAL' },
  });

export const markAbnormal = (id: number, reason: string) =>
  prisma.surveyTask.update({ where: { id }, data: { abnormal: true, abnormalReason: reason } });

export const removeTask = (id: number) => prisma.surveyTask.delete({ where: { id } });
