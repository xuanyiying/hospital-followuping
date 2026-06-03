import { prisma } from '../lib/prisma';

const GROUP_FIELDS = ['name', 'description', 'criteria', 'managedBy'] as const;

function pickGroupFields(data: Record<string, any>) {
  const result: Record<string, any> = {};
  for (const key of GROUP_FIELDS) {
    if (data[key] !== undefined) result[key] = data[key];
  }
  return result;
}

export const listGroups = () => prisma.patientGroup.findMany({ include: { members: { include: { patient: true } } }, orderBy: { createdAt: 'desc' } });
export const getGroupById = (id: number) => prisma.patientGroup.findUnique({ where: { id }, include: { members: { include: { patient: true } } } });
export const createGroup = (data: Record<string, any>) => prisma.patientGroup.create({ data: pickGroupFields(data) as any });
export const updateGroup = (id: number, data: Record<string, any>) => prisma.patientGroup.update({ where: { id }, data: pickGroupFields(data) as any });
export const removeGroup = (id: number) => prisma.patientGroup.delete({ where: { id } });

export const addMember = (groupId: number, patientId: number) =>
  prisma.patientGroupMember.create({ data: { groupId, patientId } });

export const removeMember = (groupId: number, patientId: number) =>
  prisma.patientGroupMember.deleteMany({ where: { groupId, patientId } });
