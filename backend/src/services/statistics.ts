import { prisma } from '../lib/prisma';

// 仪表盘概览
export const dashboardOverview = async () => {
  const [patientCount, pendingTasks, abnormalTasks, todayCalls] = await Promise.all([
    prisma.patient.count(),
    prisma.followUpTask.count({ where: { status: 'PENDING' } }),
    prisma.followUpTask.count({ where: { abnormal: true } }),
    prisma.callRecord.count({
      where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
    }),
  ]);
  return { patientCount, pendingTasks, abnormalTasks, todayCalls };
};

// 随访率统计
export const followUpRate = async (startDate: string, endDate: string) => {
  const tasks = await prisma.followUpTask.findMany({
    where: { scheduledDate: { gte: new Date(startDate), lte: new Date(endDate) } },
    select: { status: true, result: true, scheduledDate: true },
  });
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
  const abnormal = tasks.filter((t) => t.result === 'ABNORMAL').length;
  const pending = tasks.filter((t) => t.status === 'PENDING').length;
  const overdue = tasks.filter((t) => t.status === 'PENDING' && new Date(t.scheduledDate) < new Date()).length;
  return { total, completed, abnormal, pending, overdue, rate: total > 0 ? ((completed / total) * 100).toFixed(1) : '0.0' };
};

// 满意度统计
export const satisfactionRate = async (startDate: string, endDate: string) => {
  const tasks = await prisma.surveyTask.findMany({
    where: { scheduledDate: { gte: new Date(startDate), lte: new Date(endDate) } },
    select: { status: true, result: true },
  });
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
  const abnormal = tasks.filter((t) => t.result === 'ABNORMAL').length;
  const normal = completed - abnormal;
  return { total, completed, normal, abnormal, rate: total > 0 ? ((completed / total) * 100).toFixed(1) : '0.0' };
};

// 电话状态统计
export const phoneStatus = async (startDate: string, endDate: string) => {
  const records = await prisma.callRecord.findMany({
    where: { createdAt: { gte: new Date(startDate), lte: new Date(endDate) } },
    select: { callType: true, duration: true, category: true, direction: true },
  });
  const total = records.length;
  const incoming = records.filter((r) => r.direction === 'INBOUND').length;
  const outgoing = records.filter((r) => r.direction === 'OUTBOUND').length;
  const avgDuration = total > 0 ? Math.round(records.reduce((sum, r) => sum + (r.duration || 0), 0) / total) : 0;
  const categories: Record<string, number> = {};
  for (const r of records) {
    if (r.category) categories[r.category] = (categories[r.category] || 0) + 1;
  }
  return { total, incoming, outgoing, avgDuration, categories };
};

// 表单完成情况统计
export const formCompletion = async () => {
  const templates = await prisma.formTemplate.findMany({
    where: { enabled: true },
    select: { id: true, name: true, formType: true, questions: { select: { id: true } } },
  });
  return templates.map((t) => ({
    id: t.id,
    name: t.name,
    formType: t.formType,
    questionCount: t.questions.length,
  }));
};

// 个人工作量统计
export const personalWorkload = async (startDate: string, endDate: string) => {
  const [tasks, calls] = await Promise.all([
    prisma.followUpTask.findMany({
      where: { completedDate: { gte: new Date(startDate), lte: new Date(endDate) } },
      select: { operator: true },
    }),
    prisma.callRecord.findMany({
      where: { createdAt: { gte: new Date(startDate), lte: new Date(endDate) } },
      select: { operator: true },
    }),
  ]);
  const map: Record<string, { followUpCount: number; callCount: number }> = {};
  for (const t of tasks) {
    const op = t.operator || '未分配';
    if (!map[op]) map[op] = { followUpCount: 0, callCount: 0 };
    map[op].followUpCount++;
  }
  for (const c of calls) {
    const op = c.operator || '未分配';
    if (!map[op]) map[op] = { followUpCount: 0, callCount: 0 };
    map[op].callCount++;
  }
  return Object.entries(map).map(([operator, counts]) => ({
    operator,
    followUpCount: counts.followUpCount,
    callCount: counts.callCount,
    total: counts.followUpCount + counts.callCount,
  })).sort((a, b) => b.total - a.total);
};