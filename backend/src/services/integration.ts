import { prisma } from '../lib/prisma';

// 短信发送（预留对接）
export const sendSms = async (phone: string, content: string) => {
  // TODO: 对接短信平台（阿里云/腾讯云短信SDK）
  console.log(`[SMS] 发送短信到 ${phone}: ${content}`);
  return { success: true, message: '短信发送成功（模拟）', phone, content };
};

// 批量短信发送
export const sendSmsBatch = async (phones: string[], content: string) => {
  // TODO: 对接短信平台批量发送
  console.log(`[SMS] 批量发送短信到 ${phones.length} 个号码: ${content}`);
  return { success: true, message: `批量短信发送成功（模拟），共 ${phones.length} 条`, count: phones.length };
};

// 微信公众号消息推送（预留对接）
export const sendWechatMessage = async (openId: string, templateId: string, data: Record<string, string>) => {
  // TODO: 对接微信公众号模板消息API
  console.log(`[WeChat] 发送微信消息到 ${openId}, 模板: ${templateId}`);
  return { success: true, message: '微信消息发送成功（模拟）', openId, templateId };
};

// AI外呼（预留对接）
export const aiOutboundCall = async (phone: string, scriptId: string) => {
  // TODO: 对接AI外呼平台
  console.log(`[AI Outbound] AI外呼到 ${phone}, 话术: ${scriptId}`);
  return { success: true, message: 'AI外呼任务创建成功（模拟）', phone, scriptId };
};

// HIS数据同步（预留对接）
export const syncHisPatients = async (department?: string) => {
  // TODO: 对接HIS系统患者数据接口
  console.log(`[HIS Sync] 同步HIS患者数据, 科室: ${department || '全部'}`);
  return { success: true, message: 'HIS数据同步成功（模拟）', department, syncCount: 0 };
};

// LIS数据同步（预留对接）
export const syncLisResults = async (patientId?: number) => {
  // TODO: 对接LIS系统检验结果接口
  console.log(`[LIS Sync] 同步LIS检验结果, 患者ID: ${patientId || '全部'}`);
  return { success: true, message: 'LIS数据同步成功（模拟）', patientId, syncCount: 0 };
};
