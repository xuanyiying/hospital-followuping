import { Router, Request, Response } from 'express';
import * as callService from '../services/call';

export const callRouter = Router();

// Call Records
callRouter.get('/records', async (req: Request, res: Response) => {
  try {
    const { patientId, callType, startDate, endDate } = req.query;
    const records = await callService.listCallRecords({
      patientId: patientId ? Number(patientId) : undefined,
      callType: callType as string | undefined,
      startDate: startDate as string | undefined,
      endDate: endDate as string | undefined,
    });
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取通话记录失败' });
  }
});

callRouter.get('/records/:id', async (req: Request, res: Response) => {
  try {
    const record = await callService.getCallRecord(Number(req.params.id));
    if (!record) return res.status(404).json({ success: false, message: '通话记录不存在' });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取通话记录失败' });
  }
});

callRouter.post('/records', async (req: Request, res: Response) => {
  try {
    const record = await callService.createCallRecord(req.body);
    res.status(201).json({ success: true, message: '通话记录创建成功', data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建通话记录失败' });
  }
});

callRouter.put('/records/:id', async (req: Request, res: Response) => {
  try {
    const record = await callService.updateCallRecord(Number(req.params.id), req.body);
    res.json({ success: true, message: '通话记录更新成功', data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新通话记录失败' });
  }
});

callRouter.delete('/records/:id', async (req: Request, res: Response) => {
  try {
    await callService.deleteCallRecord(Number(req.params.id));
    res.json({ success: true, message: '通话记录删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除通话记录失败' });
  }
});

// Knowledge Base
callRouter.get('/knowledge', async (_req: Request, res: Response) => {
  try {
    const items = await callService.listKnowledge();
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取知识库失败' });
  }
});

callRouter.get('/knowledge/:id', async (req: Request, res: Response) => {
  try {
    const item = await callService.getKnowledge(Number(req.params.id));
    if (!item) return res.status(404).json({ success: false, message: '知识条目不存在' });
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取知识条目失败' });
  }
});

callRouter.post('/knowledge', async (req: Request, res: Response) => {
  try {
    const item = await callService.createKnowledge(req.body);
    res.status(201).json({ success: true, message: '知识条目创建成功', data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建知识条目失败' });
  }
});

callRouter.put('/knowledge/:id', async (req: Request, res: Response) => {
  try {
    const item = await callService.updateKnowledge(Number(req.params.id), req.body);
    res.json({ success: true, message: '知识条目更新成功', data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新知识条目失败' });
  }
});

callRouter.delete('/knowledge/:id', async (req: Request, res: Response) => {
  try {
    await callService.deleteKnowledge(Number(req.params.id));
    res.json({ success: true, message: '知识条目删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除知识条目失败' });
  }
});