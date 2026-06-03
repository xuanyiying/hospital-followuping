import { prisma } from '../lib/prisma';

const PLAN_FIELDS = [
  'name', 'description', 'planType', 'method', 'startDate', 'endDate',
  'frequencyDays', 'department', 'disease', 'surgery', 'medication', 'status',
] as const;

function pickPlanFields(data: Record<string, any>) {
  const result: Record<string, any> = {};
  for (const key of PLAN_FIELDS) {
    if (data[key] !== undefined) result[key] = data[key];
  }
  return result;
}

export const listPlans = () => prisma.followUpPlan.findMany({ orderBy: { createdAt: 'desc' } });
export const getPlanById = (id: number) => prisma.followUpPlan.findUnique({ where: { id }, include: { tasks: { include: { patient: true } } } });
export const createPlan = (data: Record<string, any>) => prisma.followUpPlan.create({ data: pickPlanFields(data) as any });
export const updatePlan = (id: number, data: Record<string, any>) => prisma.followUpPlan.update({ where: { id }, data: pickPlanFields(data) as any });
export const removePlan = (id: number) => prisma.followUpPlan.delete({ where: { id } });
