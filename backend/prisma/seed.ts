import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始播种数据...');

  // 清理现有数据（按外键依赖顺序）
  console.log('🧹 清理现有数据...');
  await prisma.healthEducationLog.deleteMany();
  await prisma.healthEducation.deleteMany();
  await prisma.callRecord.deleteMany();
  await prisma.callKnowledge.deleteMany();
  await prisma.surveyTask.deleteMany();
  await prisma.surveyPlan.deleteMany();
  await prisma.followUpTask.deleteMany();
  await prisma.followUpPlan.deleteMany();
  await prisma.formOption.deleteMany();
  await prisma.formQuestion.deleteMany();
  await prisma.formTemplate.deleteMany();
  await prisma.patientGroupMember.deleteMany();
  await prisma.patientGroup.deleteMany();
  await prisma.patientTag.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.disease.deleteMany();
  // User-Role 多对多：先断开关系再删
  const users = await prisma.user.findMany();
  for (const u of users) {
    await prisma.user.update({ where: { id: u.id }, data: { roles: { set: [] } } });
  }
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  console.log('✅ 数据清理完成');

  // ===== 1. 角色与用户 =====
  const adminRole = await prisma.role.create({ data: { name: 'ADMIN', description: '系统管理员' } });
  const doctorRole = await prisma.role.create({ data: { name: 'DOCTOR', description: '医生' } });
  const nurseRole = await prisma.role.create({ data: { name: 'NURSE', description: '护士' } });
  const operatorRole = await prisma.role.create({ data: { name: 'OPERATOR', description: '随访专员' } });

  const passwordHash = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.create({
    data: { username: 'admin', password: passwordHash, realName: '系统管理员', phone: '13800000001', email: 'admin@hospital.com', enabled: true, roles: { connect: { id: adminRole.id } } },
  });
  const doctor1 = await prisma.user.create({
    data: { username: 'doctor1', password: passwordHash, realName: '张医生', phone: '13800000002', email: 'zhang@hospital.com', enabled: true, roles: { connect: { id: doctorRole.id } } },
  });
  const doctor2 = await prisma.user.create({
    data: { username: 'doctor2', password: passwordHash, realName: '李医生', phone: '13800000003', email: 'li@hospital.com', enabled: true, roles: { connect: { id: doctorRole.id } } },
  });
  const nurse1 = await prisma.user.create({
    data: { username: 'nurse1', password: passwordHash, realName: '王护士', phone: '13800000004', enabled: true, roles: { connect: { id: nurseRole.id } } },
  });
  const nurse2 = await prisma.user.create({
    data: { username: 'nurse2', password: passwordHash, realName: '赵护士', phone: '13800000005', enabled: true, roles: { connect: { id: nurseRole.id } } },
  });
  const operator1 = await prisma.user.create({
    data: { username: 'operator1', password: passwordHash, realName: '刘专员', phone: '13800000006', enabled: true, roles: { connect: { id: operatorRole.id } } },
  });

  console.log('✅ 用户与角色创建完成');

  // ===== 2. 病种管理 =====
  const diseases = await Promise.all([
    prisma.disease.create({ data: { name: '高血压', department: '心内科', description: '原发性高血压患者的随访管理', followUpMethod: 'PHONE', frequencyDays: 30, enabled: true } }),
    prisma.disease.create({ data: { name: '2型糖尿病', department: '内分泌科', description: '2型糖尿病患者血糖监测及随访', followUpMethod: 'PHONE', frequencyDays: 14, enabled: true } }),
    prisma.disease.create({ data: { name: '冠心病', department: '心内科', description: '冠心病术后及药物治疗随访', followUpMethod: 'PHONE', frequencyDays: 30, enabled: true } }),
    prisma.disease.create({ data: { name: '脑卒中', department: '神经内科', description: '脑卒中恢复期随访管理', followUpMethod: 'PHONE', frequencyDays: 30, enabled: true } }),
    prisma.disease.create({ data: { name: '慢性肾病', department: '肾内科', description: '慢性肾病3-5期随访管理', followUpMethod: 'PHONE', frequencyDays: 60, enabled: true } }),
    prisma.disease.create({ data: { name: ' COPD', department: '呼吸科', description: '慢性阻塞性肺疾病随访', followUpMethod: 'PHONE', frequencyDays: 30, enabled: true } }),
    prisma.disease.create({ data: { name: '骨折术后', department: '骨科', description: '骨折术后康复随访', followUpMethod: 'PHONE', frequencyDays: 14, enabled: true } }),
    prisma.disease.create({ data: { name: '恶性肿瘤', department: '肿瘤科', description: '恶性肿瘤术后及化疗随访', followUpMethod: 'PHONE', frequencyDays: 14, enabled: true } }),
  ]);

  console.log('✅ 病种数据创建完成');

  // ===== 3. 患者数据 =====
  const patients = await Promise.all([
    prisma.patient.create({ data: { name: '陈大明', gender: '男', birthDate: new Date('1955-03-15'), idCard: '310101195503151234', phone: '13900001001', address: '上海市黄浦区南京东路100号', contactName: '陈小明', contactPhone: '13900001002', contactRelation: '父子', medicalInsuranceNo: 'SH20210001', remark: '高血压10年病史' } }),
    prisma.patient.create({ data: { name: '王秀兰', gender: '女', birthDate: new Date('1962-08-20'), idCard: '310102196208201234', phone: '13900002001', address: '上海市徐汇区淮海西路50号', contactName: '张伟', contactPhone: '13900002002', contactRelation: '配偶', medicalInsuranceNo: 'SH20210002' } }),
    prisma.patient.create({ data: { name: '李建国', gender: '男', birthDate: new Date('1948-11-05'), idCard: '310103194811051234', phone: '13900003001', address: '上海市浦东新区陆家嘴环路200号', contactName: '李娜', contactPhone: '13900003002', contactRelation: '父女', medicalInsuranceNo: 'SH20210003', remark: '冠心病术后3个月' } }),
    prisma.patient.create({ data: { name: '张美华', gender: '女', birthDate: new Date('1970-05-12'), idCard: '310104197005121234', phone: '13900004001', address: '上海市静安区北京西路300号', contactName: '张建国', contactPhone: '13900004002', contactRelation: '兄妹', medicalInsuranceNo: 'SH20210004', remark: '2型糖尿病' } }),
    prisma.patient.create({ data: { name: '刘志强', gender: '男', birthDate: new Date('1960-01-28'), idCard: '310105196001281234', phone: '13900005001', address: '上海市长宁区中山公园旁', contactName: '刘丽', contactPhone: '13900005002', contactRelation: '父女', medicalInsuranceNo: 'SH20210005' } }),
    prisma.patient.create({ data: { name: '孙丽芳', gender: '女', birthDate: new Date('1975-09-03'), idCard: '310106197509031234', phone: '13900006001', address: '上海市虹口区四川北路88号', contactName: '周明', contactPhone: '13900006002', contactRelation: '配偶', medicalInsuranceNo: 'SH20210006' } }),
    prisma.patient.create({ data: { name: '周国平', gender: '男', birthDate: new Date('1953-12-18'), idCard: '310107195312181234', phone: '13900007001', address: '上海市杨浦区控江路150号', contactName: '周婷', contactPhone: '13900007002', contactRelation: '父女', medicalInsuranceNo: 'SH20210007', remark: '脑卒中恢复期' } }),
    prisma.patient.create({ data: { name: '吴秀英', gender: '女', birthDate: new Date('1968-04-25'), idCard: '310108196804251234', phone: '13900008001', address: '上海市闵行区莘庄镇', contactName: '吴刚', contactPhone: '13900008002', contactRelation: '母子', medicalInsuranceNo: 'SH20210008' } }),
    prisma.patient.create({ data: { name: '郑伟民', gender: '男', birthDate: new Date('1958-07-10'), idCard: '310109195807101234', phone: '13900009001', address: '上海市宝山区牡丹江路60号', contactName: '郑婷', contactPhone: '13900009002', contactRelation: '父女', medicalInsuranceNo: 'SH20210009', remark: '慢性肾病3期' } }),
    prisma.patient.create({ data: { name: '黄丽娟', gender: '女', birthDate: new Date('1980-02-14'), idCard: '310110198002141234', phone: '13900010001', address: '上海市松江区新城路88号', contactName: '黄强', contactPhone: '13900010002', contactRelation: '母女', medicalInsuranceNo: 'SH20210010' } }),
    prisma.patient.create({ data: { name: '马国庆', gender: '男', birthDate: new Date('1951-06-30'), idCard: '310111195106301234', phone: '13900011001', address: '上海市嘉定区博乐路100号', contactName: '马丽', contactPhone: '13900011002', contactRelation: '父女', medicalInsuranceNo: 'SH20210011', remark: 'COPD' } }),
    prisma.patient.create({ data: { name: '何淑芬', gender: '女', birthDate: new Date('1965-10-08'), idCard: '310112196510081234', phone: '13900012001', address: '上海市金山区石化街道', contactName: '何军', contactPhone: '13900012002', contactRelation: '配偶', medicalInsuranceNo: 'SH20210012', remark: '乳腺癌术后' } }),
    prisma.patient.create({ data: { name: '林志明', gender: '男', birthDate: new Date('1972-03-22'), idCard: '310113197203221234', phone: '13900013001', address: '上海市青浦区盈港东路', contactName: '林敏', contactPhone: '13900013002', contactRelation: '兄妹', medicalInsuranceNo: 'SH20210013', remark: '骨折术后' } }),
    prisma.patient.create({ data: { name: '赵玉华', gender: '女', birthDate: new Date('1957-08-16'), idCard: '310114195708161234', phone: '13900014001', address: '上海市奉贤区南桥镇', contactName: '赵刚', contactPhone: '13900014002', contactRelation: '母子', medicalInsuranceNo: 'SH20210014' } }),
    prisma.patient.create({ data: { name: '徐建华', gender: '男', birthDate: new Date('1945-01-03'), idCard: '310115194501031234', phone: '13900015001', address: '上海市崇明区城桥镇', contactName: '徐明', contactPhone: '13900015002', contactRelation: '父子', medicalInsuranceNo: 'SH20210015', remark: '高血压、冠心病' } }),
  ]);

  console.log('✅ 患者数据创建完成');

  // ===== 4. 患者标签 =====
  await Promise.all([
    prisma.patientTag.create({ data: { patientId: patients[0].id, name: '重点关注', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[0].id, name: '高血压', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[1].id, name: '糖尿病', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[2].id, name: '术后', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[2].id, name: '重点关注', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[3].id, name: '糖尿病', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[6].id, name: '脑卒中', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[8].id, name: '肾病', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[10].id, name: '呼吸系统', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[11].id, name: '术后', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[11].id, name: '肿瘤', status: 'ACTIVE' } }),
    prisma.patientTag.create({ data: { patientId: patients[14].id, name: '多病种', status: 'ACTIVE' } }),
  ]);

  console.log('✅ 患者标签创建完成');

  // ===== 5. 患者分组 =====
  const group1 = await prisma.patientGroup.create({ data: { name: '高血压管理组', description: '高血压患者定期随访', criteria: '高血压', managedBy: '张医生' } });
  const group2 = await prisma.patientGroup.create({ data: { name: '糖尿病管理组', description: '糖尿病患者血糖监测随访', criteria: '2型糖尿病', managedBy: '李医生' } });
  const group3 = await prisma.patientGroup.create({ data: { name: '术后康复组', description: '各类术后康复期患者', criteria: '术后', managedBy: '王护士' } });
  const group4 = await prisma.patientGroup.create({ data: { name: '老年慢性病组', description: '65岁以上多种慢性病患者', criteria: '老年+慢性病', managedBy: '赵护士' } });

  // 分组成员
  await prisma.patientGroupMember.createMany({ data: [
    { groupId: group1.id, patientId: patients[0].id },
    { groupId: group1.id, patientId: patients[4].id },
    { groupId: group1.id, patientId: patients[14].id },
    { groupId: group2.id, patientId: patients[1].id },
    { groupId: group2.id, patientId: patients[3].id },
    { groupId: group3.id, patientId: patients[2].id },
    { groupId: group3.id, patientId: patients[11].id },
    { groupId: group3.id, patientId: patients[12].id },
    { groupId: group4.id, patientId: patients[0].id },
    { groupId: group4.id, patientId: patients[6].id },
    { groupId: group4.id, patientId: patients[8].id },
    { groupId: group4.id, patientId: patients[10].id },
  ]});

  console.log('✅ 患者分组创建完成');

  // ===== 6. 随访计划与任务 =====
  const today = new Date();
  const daysAgo = (d: number) => new Date(today.getTime() - d * 86400000);
  const daysLater = (d: number) => new Date(today.getTime() + d * 86400000);

  const plan1 = await prisma.followUpPlan.create({ data: { name: '高血压常规随访', description: '高血压患者每月电话随访', planType: 'REGULAR', method: 'PHONE', startDate: daysAgo(90), endDate: daysLater(180), frequencyDays: 30, department: '心内科', disease: '高血压', status: 'ACTIVE' } });
  const plan2 = await prisma.followUpPlan.create({ data: { name: '糖尿病随访', description: '2型糖尿病患者每两周随访', planType: 'REGULAR', method: 'PHONE', startDate: daysAgo(60), endDate: daysLater(180), frequencyDays: 14, department: '内分泌科', disease: '2型糖尿病', status: 'ACTIVE' } });
  const plan3 = await prisma.followUpPlan.create({ data: { name: '冠心病术后随访', description: '冠心病术后3-6个月随访', planType: 'POST_SURGERY', method: 'PHONE', startDate: daysAgo(90), endDate: daysLater(90), frequencyDays: 30, department: '心内科', disease: '冠心病', surgery: '冠脉搭桥', status: 'ACTIVE' } });
  const plan4 = await prisma.followUpPlan.create({ data: { name: '脑卒中恢复期随访', description: '脑卒中出院后随访', planType: 'REGULAR', method: 'PHONE', startDate: daysAgo(60), endDate: daysLater(120), frequencyDays: 30, department: '神经内科', disease: '脑卒中', status: 'ACTIVE' } });
  const plan5 = await prisma.followUpPlan.create({ data: { name: '骨折术后随访', description: '骨折术后康复随访', planType: 'POST_SURGERY', method: 'PHONE', startDate: daysAgo(30), endDate: daysLater(60), frequencyDays: 14, department: '骨科', disease: '骨折术后', surgery: '股骨内固定', status: 'ACTIVE' } });
  const plan6 = await prisma.followUpPlan.create({ data: { name: '肿瘤术后随访', description: '恶性肿瘤术后化疗随访', planType: 'POST_SURGERY', method: 'PHONE', startDate: daysAgo(30), endDate: daysLater(180), frequencyDays: 14, department: '肿瘤科', disease: '恶性肿瘤', surgery: '乳腺切除', status: 'ACTIVE' } });
  const plan7 = await prisma.followUpPlan.create({ data: { name: '慢性肾病随访', description: '慢性肾病3期定期随访', planType: 'REGULAR', method: 'PHONE', startDate: daysAgo(60), endDate: daysLater(180), frequencyDays: 60, department: '肾内科', disease: '慢性肾病', status: 'ACTIVE' } });
  const plan8 = await prisma.followUpPlan.create({ data: { name: 'COPD随访', description: 'COPD患者定期随访', planType: 'REGULAR', method: 'PHONE', startDate: daysAgo(90), endDate: daysLater(90), frequencyDays: 30, department: '呼吸科', disease: 'COPD', status: 'ACTIVE' } });

  console.log('✅ 随访计划创建完成');

  // 随访任务 - 混合状态
  const followUpTasks = await prisma.followUpTask.createMany({ data: [
    // 已完成 - 正常
    { planId: plan1.id, patientId: patients[0].id, scheduledDate: daysAgo(60), completedDate: daysAgo(58), status: 'COMPLETED', result: 'NORMAL', notes: '血压控制良好，130/85mmHg，继续用药', operator: '刘专员', abnormal: false },
    { planId: plan1.id, patientId: patients[0].id, scheduledDate: daysAgo(30), completedDate: daysAgo(28), status: 'COMPLETED', result: 'NORMAL', notes: '血压平稳，125/80mmHg', operator: '刘专员', abnormal: false },
    { planId: plan1.id, patientId: patients[4].id, scheduledDate: daysAgo(45), completedDate: daysAgo(43), status: 'COMPLETED', result: 'NORMAL', notes: '血压140/90mmHg，建议调整用药', operator: '刘专员', abnormal: false },
    { planId: plan2.id, patientId: patients[1].id, scheduledDate: daysAgo(45), completedDate: daysAgo(44), status: 'COMPLETED', result: 'NORMAL', notes: '空腹血糖6.8mmol/L，控制尚可', operator: '刘专员', abnormal: false },
    { planId: plan2.id, patientId: patients[3].id, scheduledDate: daysAgo(28), completedDate: daysAgo(26), status: 'COMPLETED', result: 'NORMAL', notes: '血糖7.2mmol/L，饮食控制良好', operator: '王护士', abnormal: false },
    { planId: plan3.id, patientId: patients[2].id, scheduledDate: daysAgo(60), completedDate: daysAgo(58), status: 'COMPLETED', result: 'NORMAL', notes: '术后恢复良好，复查心电图正常', operator: '刘专员', abnormal: false },
    { planId: plan4.id, patientId: patients[6].id, scheduledDate: daysAgo(30), completedDate: daysAgo(28), status: 'COMPLETED', result: 'NORMAL', notes: '肢体功能恢复良好，可独立行走', operator: '刘专员', abnormal: false },

    // 已完成 - 异常
    { planId: plan1.id, patientId: patients[14].id, scheduledDate: daysAgo(30), completedDate: daysAgo(27), status: 'COMPLETED', result: 'ABNORMAL', notes: '血压170/100mmHg，明显高于目标值', operator: '刘专员', abnormal: true, abnormalReason: '血压控制不佳，需调整方案' },
    { planId: plan2.id, patientId: patients[1].id, scheduledDate: daysAgo(14), completedDate: daysAgo(12), status: 'COMPLETED', result: 'ABNORMAL', notes: '空腹血糖12.5mmol/L，明显升高', operator: '刘专员', abnormal: true, abnormalReason: '血糖控制不佳，需调整胰岛素用量' },
    { planId: plan7.id, patientId: patients[8].id, scheduledDate: daysAgo(30), completedDate: daysAgo(28), status: 'COMPLETED', result: 'ABNORMAL', notes: '血肌酐升高至280μmol/L', operator: '王护士', abnormal: true, abnormalReason: '肾功能恶化，需住院评估' },
    { planId: plan6.id, patientId: patients[11].id, scheduledDate: daysAgo(14), completedDate: daysAgo(12), status: 'COMPLETED', result: 'ABNORMAL', notes: '白细胞偏低2.1×10^9/L', operator: '刘专员', abnormal: true, abnormalReason: '化疗后骨髓抑制，需调整化疗方案' },

    // 待执行
    { planId: plan1.id, patientId: patients[0].id, scheduledDate: daysLater(0), status: 'PENDING' },
    { planId: plan1.id, patientId: patients[4].id, scheduledDate: daysLater(0), status: 'PENDING' },
    { planId: plan1.id, patientId: patients[14].id, scheduledDate: daysLater(2), status: 'PENDING' },
    { planId: plan2.id, patientId: patients[1].id, scheduledDate: daysLater(0), status: 'PENDING' },
    { planId: plan2.id, patientId: patients[3].id, scheduledDate: daysLater(3), status: 'PENDING' },
    { planId: plan3.id, patientId: patients[2].id, scheduledDate: daysLater(0), status: 'PENDING' },
    { planId: plan4.id, patientId: patients[6].id, scheduledDate: daysLater(5), status: 'PENDING' },
    { planId: plan5.id, patientId: patients[12].id, scheduledDate: daysLater(0), status: 'PENDING' },
    { planId: plan6.id, patientId: patients[11].id, scheduledDate: daysLater(7), status: 'PENDING' },
    { planId: plan7.id, patientId: patients[8].id, scheduledDate: daysLater(14), status: 'PENDING' },
    { planId: plan8.id, patientId: patients[10].id, scheduledDate: daysLater(5), status: 'PENDING' },

    // 已逾期
    { planId: plan1.id, patientId: patients[4].id, scheduledDate: daysAgo(3), status: 'PENDING' },
    { planId: plan4.id, patientId: patients[6].id, scheduledDate: daysAgo(2), status: 'PENDING' },
  ]});

  console.log('✅ 随访任务创建完成');

  // ===== 7. 满意度调查计划与任务 =====
  const surveyPlan1 = await prisma.surveyPlan.create({ data: { name: '住院患者满意度调查（5月）', description: '5月份住院患者出院满意度调查', method: 'PHONE', startDate: daysAgo(30), endDate: daysLater(0), department: '全院', status: 'ACTIVE' } });
  const surveyPlan2 = await prisma.surveyPlan.create({ data: { name: '门诊患者满意度调查（5月）', description: '5月份门诊就诊患者满意度调查', method: 'SMS', startDate: daysAgo(30), endDate: daysLater(0), department: '门诊', status: 'ACTIVE' } });
  const surveyPlan3 = await prisma.surveyPlan.create({ data: { name: '住院患者满意度调查（6月）', description: '6月份住院患者出院满意度调查', method: 'PHONE', startDate: daysLater(0), endDate: daysLater(30), department: '全院', status: 'ACTIVE' } });

  await prisma.surveyTask.createMany({ data: [
    // 已完成 - 满意
    { planId: surveyPlan1.id, patientId: patients[0].id, scheduledDate: daysAgo(25), completedDate: daysAgo(23), status: 'COMPLETED', result: 'NORMAL', notes: '对医生服务满意', operator: '刘专员', abnormal: false },
    { planId: surveyPlan1.id, patientId: patients[1].id, scheduledDate: daysAgo(20), completedDate: daysAgo(18), status: 'COMPLETED', result: 'NORMAL', notes: '整体满意', operator: '刘专员', abnormal: false },
    { planId: surveyPlan1.id, patientId: patients[2].id, scheduledDate: daysAgo(15), completedDate: daysAgo(13), status: 'COMPLETED', result: 'NORMAL', notes: '手术效果好，医护服务好', operator: '王护士', abnormal: false },
    { planId: surveyPlan1.id, patientId: patients[4].id, scheduledDate: daysAgo(18), completedDate: daysAgo(16), status: 'COMPLETED', result: 'NORMAL', notes: '满意', operator: '刘专员', abnormal: false },
    { planId: surveyPlan1.id, patientId: patients[5].id, scheduledDate: daysAgo(12), completedDate: daysAgo(10), status: 'COMPLETED', result: 'NORMAL', notes: '护士态度好', operator: '王护士', abnormal: false },
    { planId: surveyPlan1.id, patientId: patients[7].id, scheduledDate: daysAgo(10), completedDate: daysAgo(8), status: 'COMPLETED', result: 'NORMAL', notes: '满意', operator: '刘专员', abnormal: false },
    { planId: surveyPlan1.id, patientId: patients[9].id, scheduledDate: daysAgo(8), completedDate: daysAgo(6), status: 'COMPLETED', result: 'NORMAL', notes: '整体满意', operator: '刘专员', abnormal: false },
    { planId: surveyPlan2.id, patientId: patients[3].id, scheduledDate: daysAgo(15), completedDate: daysAgo(13), status: 'COMPLETED', result: 'NORMAL', notes: '门诊流程满意', operator: '刘专员', abnormal: false },
    { planId: surveyPlan2.id, patientId: patients[6].id, scheduledDate: daysAgo(10), completedDate: daysAgo(8), status: 'COMPLETED', result: 'NORMAL', notes: '基本满意', operator: '王护士', abnormal: false },

    // 已完成 - 不满意
    { planId: surveyPlan1.id, patientId: patients[8].id, scheduledDate: daysAgo(14), completedDate: daysAgo(12), status: 'COMPLETED', result: 'ABNORMAL', notes: '等待时间长，病房环境需改善', operator: '刘专员', abnormal: true, abnormalReason: '患者对等待时间和病房环境不满' },
    { planId: surveyPlan1.id, patientId: patients[11].id, scheduledDate: daysAgo(7), completedDate: daysAgo(5), status: 'COMPLETED', result: 'ABNORMAL', notes: '化疗副作用处理不及时', operator: '刘专员', abnormal: true, abnormalReason: '患者对化疗副作用管理不满意' },
    { planId: surveyPlan2.id, patientId: patients[10].id, scheduledDate: daysAgo(8), completedDate: daysAgo(6), status: 'COMPLETED', result: 'ABNORMAL', notes: '门诊排队时间过长', operator: '王护士', abnormal: true, abnormalReason: '门诊等候超过2小时' },

    // 待执行
    { planId: surveyPlan1.id, patientId: patients[12].id, scheduledDate: daysAgo(5), status: 'PENDING' },
    { planId: surveyPlan1.id, patientId: patients[13].id, scheduledDate: daysAgo(3), status: 'PENDING' },
    { planId: surveyPlan3.id, patientId: patients[0].id, scheduledDate: daysLater(5), status: 'PENDING' },
    { planId: surveyPlan3.id, patientId: patients[1].id, scheduledDate: daysLater(7), status: 'PENDING' },
    { planId: surveyPlan3.id, patientId: patients[2].id, scheduledDate: daysLater(10), status: 'PENDING' },
  ]});

  console.log('✅ 满意度调查创建完成');

  // ===== 8. 表单模板 =====
  const form1 = await prisma.formTemplate.create({ data: { name: '高血压随访表', description: '高血压患者常规随访表', formType: 'FOLLOW_UP', scoringEnabled: false, enabled: true, questions: { create: [
    { title: '本次血压测量值（收缩压/舒张压 mmHg）', questionType: 'TEXT', sortOrder: 1, required: true },
    { title: '是否有头晕、头痛症状', questionType: 'SINGLE_CHOICE', sortOrder: 2, required: true, options: { create: [
      { label: '无', value: 'NO', sortOrder: 1, abnormal: false },
      { label: '偶尔', value: 'OCCASIONAL', sortOrder: 2, abnormal: false },
      { label: '经常', value: 'FREQUENT', sortOrder: 3, abnormal: true, abnormalPrompt: '建议调整降压方案' },
    ]}},
    { title: '是否按时服药', questionType: 'SINGLE_CHOICE', sortOrder: 3, required: true, options: { create: [
      { label: '完全按时', value: 'FULL', sortOrder: 1 },
      { label: '偶尔漏服', value: 'OCCASIONAL_MISS', sortOrder: 2 },
      { label: '经常漏服', value: 'FREQUENT_MISS', sortOrder: 3, abnormal: true, abnormalPrompt: '了解漏服原因，加强用药教育' },
    ]}},
    { title: '近期是否有以下情况', questionType: 'MULTI_CHOICE', sortOrder: 4, required: false, options: { create: [
      { label: '胸痛', value: 'CHEST_PAIN', sortOrder: 1, abnormal: true, abnormalPrompt: '需排除心绞痛' },
      { label: '气短', value: 'SHORTNESS_BREATH', sortOrder: 2, abnormal: true, abnormalPrompt: '评估心功能' },
      { label: '视物模糊', value: 'BLURRED_VISION', sortOrder: 3, abnormal: true, abnormalPrompt: '需眼底检查' },
      { label: '水肿', value: 'EDEMA', sortOrder: 4, abnormal: true, abnormalPrompt: '评估肾功能' },
      { label: '以上均无', value: 'NONE', sortOrder: 5, abnormal: false },
    ]}},
    { title: '医嘱与建议', questionType: 'TEXT', sortOrder: 5, required: false },
  ]}}});

  const form2 = await prisma.formTemplate.create({ data: { name: '糖尿病随访表', description: '2型糖尿病患者常规随访表', formType: 'FOLLOW_UP', scoringEnabled: false, enabled: true, questions: { create: [
    { title: '空腹血糖值（mmol/L）', questionType: 'NUMBER', sortOrder: 1, required: true, score: null },
    { title: '餐后2小时血糖（mmol/L）', questionType: 'NUMBER', sortOrder: 2, required: false, score: null },
    { title: '糖化血红蛋白（%）', questionType: 'NUMBER', sortOrder: 3, required: false, score: null },
    { title: '低血糖发生情况', questionType: 'SINGLE_CHOICE', sortOrder: 4, required: true, options: { create: [
      { label: '无', value: 'NONE', sortOrder: 1, abnormal: false },
      { label: '偶尔（≤2次/月）', value: 'OCCASIONAL', sortOrder: 2, abnormal: false },
      { label: '频繁（>2次/月）', value: 'FREQUENT', sortOrder: 3, abnormal: true, abnormalPrompt: '需调整降糖方案' },
    ]}},
    { title: '饮食控制情况', questionType: 'SINGLE_CHOICE', sortOrder: 5, required: true, options: { create: [
      { label: '严格控制', value: 'STRICT', sortOrder: 1 },
      { label: '基本控制', value: 'MODERATE', sortOrder: 2 },
      { label: '控制不佳', value: 'POOR', sortOrder: 3, abnormal: true, abnormalPrompt: '加强饮食教育' },
    ]}},
    { title: '其他症状', questionType: 'TEXT', sortOrder: 6, required: false },
  ]}}});

  const form3 = await prisma.formTemplate.create({ data: { name: '住院患者满意度调查表', description: '出院患者满意度调查', formType: 'SATISFACTION', scoringEnabled: true, totalScore: 50, enabled: true, questions: { create: [
    { title: '您对医生的诊疗水平是否满意', questionType: 'SINGLE_CHOICE', sortOrder: 1, required: true, score: 10, options: { create: [
      { label: '非常满意', value: '5', sortOrder: 1, score: 10 },
      { label: '满意', value: '4', sortOrder: 2, score: 8 },
      { label: '一般', value: '3', sortOrder: 3, score: 6 },
      { label: '不满意', value: '2', sortOrder: 4, score: 4, abnormal: true, abnormalPrompt: '医生服务需改进' },
      { label: '非常不满意', value: '1', sortOrder: 5, score: 2, abnormal: true, abnormalPrompt: '医生服务需重点改进' },
    ]}},
    { title: '您对护士的护理服务是否满意', questionType: 'SINGLE_CHOICE', sortOrder: 2, required: true, score: 10, options: { create: [
      { label: '非常满意', value: '5', sortOrder: 1, score: 10 },
      { label: '满意', value: '4', sortOrder: 2, score: 8 },
      { label: '一般', value: '3', sortOrder: 3, score: 6 },
      { label: '不满意', value: '2', sortOrder: 4, score: 4, abnormal: true, abnormalPrompt: '护理服务需改进' },
      { label: '非常不满意', value: '1', sortOrder: 5, score: 2, abnormal: true, abnormalPrompt: '护理服务需重点改进' },
    ]}},
    { title: '您对病房环境是否满意', questionType: 'SINGLE_CHOICE', sortOrder: 3, required: true, score: 10, options: { create: [
      { label: '非常满意', value: '5', sortOrder: 1, score: 10 },
      { label: '满意', value: '4', sortOrder: 2, score: 8 },
      { label: '一般', value: '3', sortOrder: 3, score: 6 },
      { label: '不满意', value: '2', sortOrder: 4, score: 4, abnormal: true },
      { label: '非常不满意', value: '1', sortOrder: 5, score: 2, abnormal: true },
    ]}},
    { title: '您对医疗设备是否满意', questionType: 'SINGLE_CHOICE', sortOrder: 4, required: true, score: 10, options: { create: [
      { label: '非常满意', value: '5', sortOrder: 1, score: 10 },
      { label: '满意', value: '4', sortOrder: 2, score: 8 },
      { label: '一般', value: '3', sortOrder: 3, score: 6 },
      { label: '不满意', value: '2', sortOrder: 4, score: 4, abnormal: true },
      { label: '非常不满意', value: '1', sortOrder: 5, score: 2, abnormal: true },
    ]}},
    { title: '您对饮食服务是否满意', questionType: 'SINGLE_CHOICE', sortOrder: 5, required: true, score: 10, options: { create: [
      { label: '非常满意', value: '5', sortOrder: 1, score: 10 },
      { label: '满意', value: '4', sortOrder: 2, score: 8 },
      { label: '一般', value: '3', sortOrder: 3, score: 6 },
      { label: '不满意', value: '2', sortOrder: 4, score: 4, abnormal: true },
      { label: '非常不满意', value: '1', sortOrder: 5, score: 2, abnormal: true },
    ]}},
  ]}}});

  const form4 = await prisma.formTemplate.create({ data: { name: '术后随访表', description: '手术后患者随访通用表', formType: 'FOLLOW_UP', scoringEnabled: false, enabled: true, questions: { create: [
    { title: '伤口恢复情况', questionType: 'SINGLE_CHOICE', sortOrder: 1, required: true, options: { create: [
      { label: '愈合良好', value: 'GOOD', sortOrder: 1, abnormal: false },
      { label: '愈合较慢', value: 'SLOW', sortOrder: 2, abnormal: false },
      { label: '有感染迹象', value: 'INFECTION', sortOrder: 3, abnormal: true, abnormalPrompt: '需来院检查' },
      { label: '伤口裂开', value: 'DEHISCENCE', sortOrder: 4, abnormal: true, abnormalPrompt: '需立即就医' },
    ]}},
    { title: '疼痛程度（0-10分）', questionType: 'SCALE', sortOrder: 2, required: true, options: { create: [
      { label: '0', value: '0', sortOrder: 0 }, { label: '1', value: '1', sortOrder: 1 }, { label: '2', value: '2', sortOrder: 2 },
      { label: '3', value: '3', sortOrder: 3 }, { label: '4', value: '4', sortOrder: 4 }, { label: '5', value: '5', sortOrder: 5 },
      { label: '6', value: '6', sortOrder: 6, abnormal: true, abnormalPrompt: '中度疼痛，需评估止痛方案' },
      { label: '7', value: '7', sortOrder: 7, abnormal: true }, { label: '8', value: '8', sortOrder: 8, abnormal: true },
      { label: '9', value: '9', sortOrder: 9, abnormal: true }, { label: '10', value: '10', sortOrder: 10, abnormal: true, abnormalPrompt: '剧烈疼痛，需立即处理' },
    ]}},
    { title: '是否按时复查', questionType: 'SINGLE_CHOICE', sortOrder: 3, required: true, options: { create: [
      { label: '按时复查', value: 'ON_TIME', sortOrder: 1 },
      { label: '延迟复查', value: 'DELAYED', sortOrder: 2, abnormal: false },
      { label: '未复查', value: 'NOT_YET', sortOrder: 3, abnormal: true, abnormalPrompt: '提醒尽快复查' },
    ]}},
    { title: '备注', questionType: 'TEXT', sortOrder: 4, required: false },
  ]}}});

  const form5 = await prisma.formTemplate.create({ data: { name: '门诊患者满意度调查表', description: '门诊就诊患者满意度调查', formType: 'SATISFACTION', scoringEnabled: true, totalScore: 40, enabled: true, questions: { create: [
    { title: '您对门诊等候时间是否满意', questionType: 'SINGLE_CHOICE', sortOrder: 1, required: true, score: 10, options: { create: [
      { label: '非常满意', value: '5', sortOrder: 1, score: 10 }, { label: '满意', value: '4', sortOrder: 2, score: 8 },
      { label: '一般', value: '3', sortOrder: 3, score: 6 }, { label: '不满意', value: '2', sortOrder: 4, score: 4, abnormal: true },
      { label: '非常不满意', value: '1', sortOrder: 5, score: 2, abnormal: true, abnormalPrompt: '门诊流程需优化' },
    ]}},
    { title: '您对医生诊疗服务是否满意', questionType: 'SINGLE_CHOICE', sortOrder: 2, required: true, score: 10, options: { create: [
      { label: '非常满意', value: '5', sortOrder: 1, score: 10 }, { label: '满意', value: '4', sortOrder: 2, score: 8 },
      { label: '一般', value: '3', sortOrder: 3, score: 6 }, { label: '不满意', value: '2', sortOrder: 4, score: 4, abnormal: true },
      { label: '非常不满意', value: '1', sortOrder: 5, score: 2, abnormal: true },
    ]}},
    { title: '您对收费/医保服务是否满意', questionType: 'SINGLE_CHOICE', sortOrder: 3, required: true, score: 10, options: { create: [
      { label: '非常满意', value: '5', sortOrder: 1, score: 10 }, { label: '满意', value: '4', sortOrder: 2, score: 8 },
      { label: '一般', value: '3', sortOrder: 3, score: 6 }, { label: '不满意', value: '2', sortOrder: 4, score: 4, abnormal: true },
      { label: '非常不满意', value: '1', sortOrder: 5, score: 2, abnormal: true },
    ]}},
    { title: '您对药房服务是否满意', questionType: 'SINGLE_CHOICE', sortOrder: 4, required: true, score: 10, options: { create: [
      { label: '非常满意', value: '5', sortOrder: 1, score: 10 }, { label: '满意', value: '4', sortOrder: 2, score: 8 },
      { label: '一般', value: '3', sortOrder: 3, score: 6 }, { label: '不满意', value: '2', sortOrder: 4, score: 4, abnormal: true },
      { label: '非常不满意', value: '1', sortOrder: 5, score: 2, abnormal: true },
    ]}},
  ]}}});

  console.log('✅ 表单模板创建完成');

  // ===== 9. 通话记录 =====
  await prisma.callRecord.createMany({ data: [
    { patientId: patients[0].id, callType: 'FOLLOW_UP', direction: 'OUTBOUND', phone: '13900001001', duration: 180, notes: '高血压随访，血压控制良好', operator: '刘专员', category: '随访', createdAt: daysAgo(58) },
    { patientId: patients[0].id, callType: 'FOLLOW_UP', direction: 'OUTBOUND', phone: '13900001001', duration: 150, notes: '常规随访', operator: '刘专员', category: '随访', createdAt: daysAgo(28) },
    { patientId: patients[1].id, callType: 'FOLLOW_UP', direction: 'OUTBOUND', phone: '13900002001', duration: 240, notes: '糖尿病随访，血糖偏高', operator: '刘专员', category: '随访', createdAt: daysAgo(44) },
    { patientId: patients[2].id, callType: 'FOLLOW_UP', direction: 'OUTBOUND', phone: '13900003001', duration: 200, notes: '冠心病术后随访，恢复良好', operator: '刘专员', category: '随访', createdAt: daysAgo(58) },
    { patientId: patients[4].id, callType: 'FOLLOW_UP', direction: 'OUTBOUND', phone: '13900005001', duration: 160, notes: '随访，血压140/90', operator: '刘专员', category: '随访', createdAt: daysAgo(43) },
    { patientId: patients[6].id, callType: 'FOLLOW_UP', direction: 'OUTBOUND', phone: '13900007001', duration: 220, notes: '脑卒中随访', operator: '刘专员', category: '随访', createdAt: daysAgo(28) },
    { patientId: patients[8].id, callType: 'FOLLOW_UP', direction: 'OUTBOUND', phone: '13900009001', duration: 300, notes: '肾病随访，肌酐升高', operator: '王护士', category: '随访', createdAt: daysAgo(28) },
    { patientId: patients[10].id, callType: 'FOLLOW_UP', direction: 'OUTBOUND', phone: '13900011001', duration: 120, notes: 'COPD随访', operator: '刘专员', category: '随访', createdAt: daysAgo(5) },
    { patientId: patients[11].id, callType: 'FOLLOW_UP', direction: 'OUTBOUND', phone: '13900012001', duration: 250, notes: '肿瘤术后随访', operator: '刘专员', category: '随访', createdAt: daysAgo(12) },
    { patientId: patients[14].id, callType: 'FOLLOW_UP', direction: 'OUTBOUND', phone: '13900015001', duration: 280, notes: '血压明显升高，建议来院', operator: '刘专员', category: '随访', createdAt: daysAgo(27) },
    // 满意度调查通话
    { patientId: patients[0].id, callType: 'SURVEY', direction: 'OUTBOUND', phone: '13900001001', duration: 120, notes: '满意度调查', operator: '刘专员', category: '满意度', createdAt: daysAgo(23) },
    { patientId: patients[1].id, callType: 'SURVEY', direction: 'OUTBOUND', phone: '13900002001', duration: 90, notes: '满意度调查', operator: '刘专员', category: '满意度', createdAt: daysAgo(18) },
    { patientId: patients[8].id, callType: 'SURVEY', direction: 'OUTBOUND', phone: '13900009001', duration: 180, notes: '满意度调查，患者有不满', operator: '刘专员', category: '满意度', createdAt: daysAgo(12) },
    // 来电
    { patientId: patients[0].id, callType: 'INQUIRY', direction: 'INBOUND', phone: '13900001001', duration: 60, notes: '咨询用药问题', operator: '王护士', category: '咨询', createdAt: daysAgo(3) },
    { patientId: patients[3].id, callType: 'INQUIRY', direction: 'INBOUND', phone: '13900004001', duration: 45, notes: '咨询血糖监测', operator: '王护士', category: '咨询', createdAt: daysAgo(5) },
    { patientId: null, callType: 'INQUIRY', direction: 'INBOUND', phone: '13900999001', duration: 30, notes: '咨询就诊流程', operator: '赵护士', category: '咨询', createdAt: daysAgo(1) },
  ]});

  console.log('✅ 通话记录创建完成');

  // ===== 10. 知识库 =====
  await prisma.callKnowledge.createMany({ data: [
    { title: '高血压用药指导', content: '常用降压药包括ACEI类（依那普利）、ARB类（缬沙坦）、CCB类（氨氯地平）、利尿剂（氢氯噻嗪）等。嘱患者按时服药，不可自行停药或减量。', category: '用药指导', keywords: '高血压,降压药,ACEI,ARB,CCB', enabled: true },
    { title: '糖尿病用药指导', content: '2型糖尿病常用药物：二甲双胍、磺脲类、DPP-4抑制剂、SGLT2抑制剂、胰岛素等。胰岛素需冷藏保存，注射部位轮换。', category: '用药指导', keywords: '糖尿病,降糖药,胰岛素,二甲双胍', enabled: true },
    { title: '术后伤口护理', content: '保持伤口清洁干燥，观察有无红肿热痛。术后2周拆线（具体遵医嘱），洗澡时避免浸湿伤口。如有发热、伤口渗液，需及时就诊。', category: '术后护理', keywords: '术后,伤口,护理,拆线', enabled: true },
    { title: '门诊就诊流程', content: '挂号→候诊→就诊→缴费→取药。医保患者请携带医保卡和病历本。门诊时间：周一至周五 8:00-17:00。', category: '就诊流程', keywords: '门诊,挂号,就诊,医保', enabled: true },
    { title: '脑卒中康复指导', content: '肢体功能锻炼：每日2-3次，每次30分钟。语言训练：从简单发音开始，逐步增加难度。注意预防跌倒，家属需陪同。', category: '康复指导', keywords: '脑卒中,康复,肢体锻炼,语言训练', enabled: true },
    { title: '化疗注意事项', content: '化疗期间注意：1.饮食清淡易消化 2.多饮水 3.避免人群聚集防感染 4.定时复查血常规 5.白细胞<3.0需就诊', category: '化疗护理', keywords: '化疗,注意事项,血常规,感染', enabled: true },
    { title: '慢性肾病饮食指导', content: '低盐（<5g/天）、低蛋白（0.6-0.8g/kg/天）、限钾限磷。避免高嘌呤食物。控制液体入量，记录24小时尿量。', category: '饮食指导', keywords: '肾病,饮食,低盐,低蛋白', enabled: true },
    { title: 'COPD居家护理', content: '戒烟。规律使用吸入药物。呼吸训练：缩唇呼吸、腹式呼吸。适度活动。注意保暖防感冒。血氧监测SpO2<90%需就诊。', category: '康复指导', keywords: 'COPD,呼吸训练,戒烟,吸入药物', enabled: true },
  ]});

  console.log('✅ 知识库创建完成');

  // ===== 11. 健康宣教 =====
  const edu1 = await prisma.healthEducation.create({ data: { title: '高血压患者日常管理', content: '1.每日监测血压并记录\n2.低盐低脂饮食，每日盐<6g\n3.规律运动，每周5次，每次30分钟\n4.按时服药，不自行调药\n5.保持情绪稳定，充足睡眠\n6.定期复查，每月至少1次', category: '慢性病管理', sendMethod: 'SMS', status: 'PUBLISHED' } });
  const edu2 = await prisma.healthEducation.create({ data: { title: '糖尿病患者饮食指南', content: '1.控制总热量，均衡营养\n2.定时定量进餐\n3.主食粗细搭配\n4.增加蔬菜摄入\n5.限制水果，选择低糖水果\n6.避免含糖饮料\n7.饮酒需谨慎', category: '饮食指导', sendMethod: 'SMS', status: 'PUBLISHED' } });
  const edu3 = await prisma.healthEducation.create({ data: { title: '术后康复注意事项', content: '1.遵医嘱活动，循序渐进\n2.保持伤口清洁干燥\n3.按时服药和复查\n4.饮食注意营养均衡\n5.出现发热、伤口红肿需及时就诊\n6.保持良好心态', category: '术后护理', sendMethod: 'SMS', status: 'PUBLISHED' } });
  const edu4 = await prisma.healthEducation.create({ data: { title: '脑卒中预防与康复', content: '1.控制高血压、糖尿病等危险因素\n2.规律服药，不自行停药\n3.坚持康复训练\n4.合理膳食，低盐低脂\n5.戒烟限酒\n6.定期体检', category: '康复指导', sendMethod: 'SMS', status: 'PUBLISHED' } });
  const edu5 = await prisma.healthEducation.create({ data: { title: '冬季呼吸道疾病预防', content: '1.注意保暖，避免受凉\n2.勤洗手，戴口罩\n3.室内通风，湿度适宜\n4.增强免疫力，适当锻炼\n5.流感疫苗建议接种\n6.出现症状及时就医', category: '季节性健康', sendMethod: 'SMS', status: 'PUBLISHED' } });
  const edu6 = await prisma.healthEducation.create({ data: { title: '化疗患者居家护理', content: '1.注意个人卫生\n2.饮食清淡易消化\n3.多饮水促进代谢\n4.避免去人群密集场所\n5.定时监测体温\n6.白细胞低时注意防护', category: '化疗护理', sendMethod: 'SMS', status: 'DRAFT' } });

  // 宣教发送记录
  await prisma.healthEducationLog.createMany({ data: [
    { educationId: edu1.id, patientId: patients[0].id, sendMethod: 'SMS', sendStatus: 'SENT', sentAt: daysAgo(30) },
    { educationId: edu1.id, patientId: patients[4].id, sendMethod: 'SMS', sendStatus: 'SENT', sentAt: daysAgo(30) },
    { educationId: edu1.id, patientId: patients[14].id, sendMethod: 'SMS', sendStatus: 'SENT', sentAt: daysAgo(30) },
    { educationId: edu2.id, patientId: patients[1].id, sendMethod: 'SMS', sendStatus: 'SENT', sentAt: daysAgo(20) },
    { educationId: edu2.id, patientId: patients[3].id, sendMethod: 'SMS', sendStatus: 'SENT', sentAt: daysAgo(20) },
    { educationId: edu3.id, patientId: patients[2].id, sendMethod: 'SMS', sendStatus: 'SENT', sentAt: daysAgo(15) },
    { educationId: edu3.id, patientId: patients[11].id, sendMethod: 'SMS', sendStatus: 'SENT', sentAt: daysAgo(15) },
    { educationId: edu3.id, patientId: patients[12].id, sendMethod: 'SMS', sendStatus: 'FAILED', sentAt: daysAgo(15) },
    { educationId: edu4.id, patientId: patients[6].id, sendMethod: 'SMS', sendStatus: 'SENT', sentAt: daysAgo(10) },
    { educationId: edu5.id, patientId: patients[10].id, sendMethod: 'SMS', sendStatus: 'PENDING' },
  ]});

  console.log('✅ 健康宣教数据创建完成');

  console.log('\n🎉 种子数据播种完成！');
  console.log('📋 数据概览：');
  console.log('   - 用户: 6 (admin/doctor1/doctor2/nurse1/nurse2/operator1)，密码均为 123456');
  console.log('   - 角色: 4 (ADMIN/DOCTOR/NURSE/OPERATOR)');
  console.log('   - 病种: 8');
  console.log('   - 患者: 15');
  console.log('   - 随访计划: 8, 任务: ~25');
  console.log('   - 调查计划: 3, 任务: ~17');
  console.log('   - 表单模板: 5');
  console.log('   - 通话记录: ~16');
  console.log('   - 知识库: 8');
  console.log('   - 健康宣教: 6');
  console.log('   - 患者分组: 4');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });