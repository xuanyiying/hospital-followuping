import { Router, Request, Response } from 'express';
import * as taskService from '../services/task';

export const taskRouter = Router();

taskRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { status, abnormal } = req.query;
    const tasks = await taskService.listTasks({
      status: status as string | undefined,
      abnormal: abnormal === 'true',
    });
    res.json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取任务列表失败' });
  }
});

taskRouter.get('/abnormal', async (_req: Request, res: Response) => {
  try {
    const tasks = await taskService.listAbnormalTasks();
    res.json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取异常任务列表失败' });
  }
});

taskRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const task = await taskService.getTaskById(Number(req.params.id));
    if (!task) return res.status(404).json({ success: false, message: '任务不存在' });
    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取任务信息失败' });
  }
});

taskRouter.post('/', async (req: Request, res: Response) => {
  try {
    const task = await taskService.createTask(req.body);
    res.status(201).json({ success: true, message: '任务创建成功', data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建任务失败' });
  }
});

taskRouter.put('/:id/execute', async (req: Request, res: Response) => {
  try {
    const { result, notes, operator } = req.body;
    if (!result || !operator) return res.status(400).json({ success: false, message: '缺少必要参数' });
    const task = await taskService.executeTask(Number(req.params.id), result, notes || '', operator);
    res.json({ success: true, message: '任务执行成功', data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: '执行任务失败' });
  }
});

taskRouter.put('/:id/abnormal', async (req: Request, res: Response) => {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ success: false, message: '请填写异常原因' });
    const task = await taskService.markAbnormal(Number(req.params.id), reason);
    res.json({ success: true, message: '标记异常成功', data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: '标记异常失败' });
  }
});

taskRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    await taskService.removeTask(Number(req.params.id));
    res.json({ success: true, message: '任务删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除任务失败' });
  }
});