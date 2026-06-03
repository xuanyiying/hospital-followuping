import { Router, Request, Response } from 'express';
import * as diseaseService from '../services/disease';

export const diseaseRouter = Router();

diseaseRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { name, enabled } = req.query;
    const diseases = await diseaseService.listDiseases(
      name as string | undefined,
      enabled !== undefined ? enabled === 'true' : undefined,
    );
    res.json({ success: true, data: diseases });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取病种列表失败' });
  }
});

diseaseRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const disease = await diseaseService.getDiseaseById(Number(req.params.id));
    if (!disease) return res.status(404).json({ success: false, message: '病种不存在' });
    res.json({ success: true, data: disease });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取病种信息失败' });
  }
});

diseaseRouter.post('/', async (req: Request, res: Response) => {
  try {
    const disease = await diseaseService.createDisease(req.body);
    res.status(201).json({ success: true, message: '病种创建成功', data: disease });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建病种失败' });
  }
});

diseaseRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const disease = await diseaseService.updateDisease(Number(req.params.id), req.body);
    res.json({ success: true, message: '病种更新成功', data: disease });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新病种失败' });
  }
});

diseaseRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    await diseaseService.removeDisease(Number(req.params.id));
    res.json({ success: true, message: '病种删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除病种失败' });
  }
});
