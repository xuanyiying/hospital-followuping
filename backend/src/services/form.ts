import { prisma } from '../lib/prisma';

const TEMPLATE_FIELDS = ['name', 'description', 'formType', 'scoringEnabled', 'totalScore', 'enabled'] as const;

function pickTemplateFields(data: Record<string, any>) {
  const result: Record<string, any> = {};
  for (const key of TEMPLATE_FIELDS) {
    if (data[key] !== undefined) result[key] = data[key];
  }
  return result;
}

export async function listForms(formType?: string) {
  const where: any = {};
  if (formType) where.formType = formType;
  return prisma.formTemplate.findMany({
    where,
    include: { questions: { include: { options: { orderBy: { sortOrder: 'asc' } } }, orderBy: { sortOrder: 'asc' } } },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getFormById(id: number) {
  return prisma.formTemplate.findUnique({
    where: { id },
    include: { questions: { include: { options: { orderBy: { sortOrder: 'asc' } } }, orderBy: { sortOrder: 'asc' } } },
  });
}

export async function createForm(data: Record<string, any>) {
  const { questions, ...templateData } = data;
  return prisma.formTemplate.create({
    data: {
      ...pickTemplateFields(templateData) as any,
      questions: {
        create: (questions || []).map((q: any, idx: number) => ({
          title: String(q.title || ''),
          questionType: String(q.questionType || 'TEXT'),
          sortOrder: q.sortOrder ?? idx + 1,
          required: q.required !== false,
          score: q.score ?? null,
          defaultValue: q.defaultValue ?? null,
          options: {
            create: (q.options || []).map((o: any, oidx: number) => ({
              label: String(o.label || ''),
              value: o.value ?? null,
              sortOrder: o.sortOrder ?? oidx + 1,
              score: o.score ?? null,
              abnormal: o.abnormal === true,
              abnormalPrompt: o.abnormalPrompt ?? null,
            })),
          },
        })),
      },
    },
    include: { questions: { include: { options: { orderBy: { sortOrder: 'asc' } } }, orderBy: { sortOrder: 'asc' } } },
  });
}

export async function updateForm(id: number, data: Record<string, any>) {
  const { questions, ...templateData } = data;
  return prisma.$transaction(async (tx) => {
    // Delete existing options and questions
    await tx.formOption.deleteMany({ where: { question: { templateId: id } } });
    await tx.formQuestion.deleteMany({ where: { templateId: id } });
    // Update template and recreate questions
    return tx.formTemplate.update({
      where: { id },
      data: {
        ...pickTemplateFields(templateData) as any,
        questions: {
          create: (questions || []).map((q: any, idx: number) => ({
            title: String(q.title || ''),
            questionType: String(q.questionType || 'TEXT'),
            sortOrder: q.sortOrder ?? idx + 1,
            required: q.required !== false,
            score: q.score ?? null,
            defaultValue: q.defaultValue ?? null,
            options: {
              create: (q.options || []).map((o: any, oidx: number) => ({
                label: String(o.label || ''),
                value: o.value ?? null,
                sortOrder: o.sortOrder ?? oidx + 1,
                score: o.score ?? null,
                abnormal: o.abnormal === true,
                abnormalPrompt: o.abnormalPrompt ?? null,
              })),
            },
          })),
        },
      },
      include: { questions: { include: { options: { orderBy: { sortOrder: 'asc' } } }, orderBy: { sortOrder: 'asc' } } },
    });
  });
}

export async function removeForm(id: number) {
  return prisma.$transaction(async (tx) => {
    await tx.formOption.deleteMany({ where: { question: { templateId: id } } });
    await tx.formQuestion.deleteMany({ where: { templateId: id } });
    return tx.formTemplate.delete({ where: { id } });
  });
}
