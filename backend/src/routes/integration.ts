import { Router, Request, Response } from 'express';
import * as integrationService from '../services/integration';

export const integrationRouter = Router();

// 短信发送
integrationRouter.post('/sms', async (req: Request, res: Response) => {
  try {
    const { phone, content } = req.body;
    const data = await integrationService.sendSms(phone, content);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: '短信发送失败' });
  }
});

// 批量短信
integrationRouter.post('/sms/batch', async (req: Request, res: Response) => {
  try {
    const { phones, content } = req.body;
    const data = await integrationService.sendSmsBatch(phones, content);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: '批量短信发送失败' });
  }
});

// 微信消息推送
integrationRouter.post('/wechat', async (req: Request, res: Response) => {
  try {
    const { openId, templateId, data: msgData } = req.body;
    const data = await integrationService.sendWechatMessage(openId, templateId, msgData);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: '微信消息发送失败' });
  }
});

// AI外呼
integrationRouter.post('/ai-outbound', async (req: Request, res: Response) => {
  try {
    const { phone, scriptId } = req.body;
    const data = await integrationService.aiOutboundCall(phone, scriptId);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'AI外呼任务创建失败' });
  }
});

// HIS数据同步
integrationRouter.post('/his/sync', async (req: Request, res: Response) => {
  try {
    const { department } = req.body;
    const data = await integrationService.syncHisPatients(department);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'HIS数据同步失败' });
  }
});

// LIS数据同步
integrationRouter.post('/lis/sync', async (req: Request, res: Response) => {
  try {
    const { patientId } = req.body;
    const data = await integrationService.syncLisResults(patientId);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'LIS数据同步失败' });
  }
});
