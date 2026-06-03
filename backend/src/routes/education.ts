import { Router, Request, Response } from 'express';
import * as educationService from '../services/education';

export const educationRouter = Router();

// 发送记录 - 必须在 /:id 之前
educationRouter.get('/logs/list', async (req: Request, res: Response) => {
  try {
    const { educationId, patientId, sendStatus } = req.query;
    const logs = await educationService.listEducationLogs({
      educationId: educationId ? Number(educationId) : undefined,
      patientId: patientId ? Number(patientId) : undefined,
      sendStatus: sendStatus as string | undefined,
    });
    res.json({ success: true, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取发送记录失败' });
  }
});

educationRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const list = await educationService.listEducation();
    res.json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取宣教列表失败' });
  }
});

educationRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const item = await educationService.getEducationById(Number(req.params.id));
    if (!item) return res.status(404).json({ success: false, message: '宣教内容不存在' });
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取宣教内容失败' });
  }
});

educationRouter.post('/', async (req: Request, res: Response) => {
  try {
    const item = await educationService.createEducation(req.body);
    res.status(201).json({ success: true, message: '宣教内容创建成功', data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建宣教内容失败' });
  }
});

educationRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const item = await educationService.updateEducation(Number(req.params.id), req.body);
    res.json({ success: true, message: '宣教内容更新成功', data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新宣教内容失败' });
  }
});

educationRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    await educationService.removeEducation(Number(req.params.id));
    res.json({ success: true, message: '宣教内容删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除宣教内容失败' });
  }
});

// 发送宣教
educationRouter.post('/:id/send', async (req: Request, res: Response) => {
  try {
    const { patientIds } = req.body;
    if (!patientIds || !Array.isArray(patientIds) || patientIds.length === 0) {
      return res.status(400).json({ success: false, message: '请选择接收患者' });
    }
    await educationService.sendEducation(Number(req.params.id), patientIds);
    res.json({ success: true, message: '宣教发送成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '发送宣教失败' });
  }
});