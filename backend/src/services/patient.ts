import { prisma } from '../lib/prisma';

const PATIENT_FIELDS = [
  'name', 'gender', 'birthDate', 'idCard', 'phone', 'address',
  'contactName', 'contactPhone', 'contactRelation', 'medicalInsuranceNo', 'remark',
] as const;

function pickPatientFields(data: Record<string, any>) {
  const result: Record<string, any> = {};
  for (const key of PATIENT_FIELDS) {
    if (data[key] !== undefined) result[key] = data[key];
  }
  return result;
}

export const listPatients = async (filters: { keyword?: string; gender?: string; tag?: string }) => {
  const where: any = {};
  if (filters.keyword) {
    where.OR = [
      { name: { contains: filters.keyword } },
      { phone: { contains: filters.keyword } },
      { idCard: { contains: filters.keyword } },
    ];
  }
  if (filters.gender) where.gender = filters.gender;
  if (filters.tag) {
    where.tags = { some: { name: filters.tag, status: 'ACTIVE' } };
  }
  return prisma.patient.findMany({
    where,
    include: { tags: true },
    orderBy: { createdAt: 'desc' },
  });
};

export const getPatient = async (id: number) => {
  return prisma.patient.findUnique({
    where: { id },
    include: {
      tags: true,
      tasks: { include: { plan: true }, orderBy: { scheduledDate: 'desc' } },
      surveyTasks: { include: { plan: true }, orderBy: { scheduledDate: 'desc' } },
      callRecords: { orderBy: { createdAt: 'desc' } },
      educationLogs: { include: { education: true }, orderBy: { createdAt: 'desc' } },
      groupMembers: { include: { group: true } },
    },
  });
};

export const createPatient = async (data: Record<string, any>) => {
  return prisma.patient.create({ data: pickPatientFields(data) as any });
};

export const updatePatient = async (id: number, data: Record<string, any>) => {
  return prisma.patient.update({ where: { id }, data: pickPatientFields(data) as any });
};

export const deletePatient = async (id: number) => {
  return prisma.patient.delete({ where: { id } });
};

// Tags
export const listTagsByPatient = (patientId: number) =>
  prisma.patientTag.findMany({ where: { patientId } });

export const createTag = (data: Record<string, any>) => {
  const { patientId, name, status, remark } = data;
  return prisma.patientTag.create({ data: { patientId, name, status: status || 'ACTIVE', remark: remark || null } });
};

export const removeTag = (id: number) => prisma.patientTag.delete({ where: { id } });
