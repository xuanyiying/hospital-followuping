import { Router, Request, Response } from 'express';
import * as planService from '../services/plan';

export const planRouter = Router();

planRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const plans = await planService.listPlans();
    res.json({ success: true, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取计划列表失败' });
  }
});

planRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const plan = await planService.getPlanById(Number(req.params.id));
    if (!plan) return res.status(404).json({ success: false, message: '计划不存在' });
    res.json({ success: true, data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取计划信息失败' });
  }
});

planRouter.post('/', async (req: Request, res: Response) => {
  try {
    const plan = await planService.createPlan(req.body);
    res.status(201).json({ success: true, message: '计划创建成功', data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建计划失败' });
  }
});

planRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const plan = await planService.updatePlan(Number(req.params.id), req.body);
    res.json({ success: true, message: '计划更新成功', data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新计划失败' });
  }
});

planRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    await planService.removePlan(Number(req.params.id));
    res.json({ success: true, message: '计划删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除计划失败' });
  }
});