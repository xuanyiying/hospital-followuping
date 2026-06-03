import { Router, Request, Response } from 'express';
import * as surveyService from '../services/survey';

export const surveyRouter = Router();

// Survey Plans
surveyRouter.get('/plans', async (_req: Request, res: Response) => {
  try {
    const plans = await surveyService.listPlans();
    res.json({ success: true, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取调查计划列表失败' });
  }
});

surveyRouter.get('/plans/:id', async (req: Request, res: Response) => {
  try {
    const plan = await surveyService.getPlanById(Number(req.params.id));
    if (!plan) return res.status(404).json({ success: false, message: '调查计划不存在' });
    res.json({ success: true, data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取调查计划失败' });
  }
});

surveyRouter.post('/plans', async (req: Request, res: Response) => {
  try {
    const plan = await surveyService.createPlan(req.body);
    res.status(201).json({ success: true, message: '调查计划创建成功', data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建调查计划失败' });
  }
});

surveyRouter.put('/plans/:id', async (req: Request, res: Response) => {
  try {
    const plan = await surveyService.updatePlan(Number(req.params.id), req.body);
    res.json({ success: true, message: '调查计划更新成功', data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新调查计划失败' });
  }
});

surveyRouter.delete('/plans/:id', async (req: Request, res: Response) => {
  try {
    await surveyService.removePlan(Number(req.params.id));
    res.json({ success: true, message: '调查计划删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除调查计划失败' });
  }
});

// Survey Tasks
surveyRouter.get('/tasks', async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const tasks = await surveyService.listTasks({ status: status as string | undefined });
    res.json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取调查任务列表失败' });
  }
});

surveyRouter.get('/tasks/abnormal', async (_req: Request, res: Response) => {
  try {
    const tasks = await surveyService.listAbnormalTasks();
    res.json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取异常调查任务失败' });
  }
});

surveyRouter.get('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const task = await surveyService.getTaskById(Number(req.params.id));
    if (!task) return res.status(404).json({ success: false, message: '调查任务不存在' });
    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取调查任务失败' });
  }
});

surveyRouter.post('/tasks', async (req: Request, res: Response) => {
  try {
    const task = await surveyService.createTask(req.body);
    res.status(201).json({ success: true, message: '调查任务创建成功', data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建调查任务失败' });
  }
});

surveyRouter.put('/tasks/:id/execute', async (req: Request, res: Response) => {
  try {
    const { result, notes, operator } = req.body;
    if (!result || !operator) return res.status(400).json({ success: false, message: '缺少必要参数' });
    const task = await surveyService.executeTask(Number(req.params.id), result, notes || '', operator);
    res.json({ success: true, message: '调查任务执行成功', data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: '执行调查任务失败' });
  }
});

surveyRouter.put('/tasks/:id/abnormal', async (req: Request, res: Response) => {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ success: false, message: '请填写异常原因' });
    const task = await surveyService.markAbnormal(Number(req.params.id), reason);
    res.json({ success: true, message: '标记异常成功', data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: '标记异常失败' });
  }
});

surveyRouter.delete('/tasks/:id', async (req: Request, res: Response) => {
  try {
    await surveyService.removeTask(Number(req.params.id));
    res.json({ success: true, message: '调查任务删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除调查任务失败' });
  }
});