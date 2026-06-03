import { prisma } from '../lib/prisma';

const CALL_RECORD_FIELDS = ['patientId', 'callType', 'direction', 'phone', 'duration', 'recordingUrl', 'notes', 'operator', 'category'] as const;
const KNOWLEDGE_FIELDS = ['title', 'content', 'category', 'keywords', 'enabled'] as const;

function pickFields(data: Record<string, any>, fields: readonly string[]) {
  const result: Record<string, any> = {};
  for (const key of fields) {
    if (data[key] !== undefined) result[key] = data[key];
  }
  return result;
}

// Call Records
export const listCallRecords = (filters: { patientId?: number; callType?: string; startDate?: string; endDate?: string }) => {
  const where: any = {};
  if (filters.patientId) where.patientId = filters.patientId;
  if (filters.callType) where.callType = filters.callType;
  if (filters.startDate || filters.endDate) {
    where.createdAt = {};
    if (filters.startDate) where.createdAt.gte = new Date(filters.startDate);
    if (filters.endDate) where.createdAt.lte = new Date(filters.endDate);
  }
  return prisma.callRecord.findMany({ where, include: { patient: true }, orderBy: { createdAt: 'desc' } });
};

export const getCallRecord = (id: number) => prisma.callRecord.findUnique({ where: { id }, include: { patient: true } });
export const createCallRecord = (data: Record<string, any>) => prisma.callRecord.create({ data: pickFields(data, CALL_RECORD_FIELDS) as any });
export const updateCallRecord = (id: number, data: Record<string, any>) => prisma.callRecord.update({ where: { id }, data: pickFields(data, CALL_RECORD_FIELDS) as any });
export const deleteCallRecord = (id: number) => prisma.callRecord.delete({ where: { id } });

// Knowledge Base
export const listKnowledge = () => prisma.callKnowledge.findMany({ orderBy: { createdAt: 'desc' } });
export const getKnowledge = (id: number) => prisma.callKnowledge.findUnique({ where: { id } });
export const createKnowledge = (data: Record<string, any>) => prisma.callKnowledge.create({ data: pickFields(data, KNOWLEDGE_FIELDS) as any });
export const updateKnowledge = (id: number, data: Record<string, any>) => prisma.callKnowledge.update({ where: { id }, data: pickFields(data, KNOWLEDGE_FIELDS) as any });
export const deleteKnowledge = (id: number) => prisma.callKnowledge.delete({ where: { id } });
