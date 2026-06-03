import { Router, Request, Response } from 'express';
import * as statsService from '../services/statistics';

export const statsRouter = Router();

// 随访率统计
statsRouter.get('/followup-rate', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await statsService.followUpRate(
      (startDate as string) || new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10),
      (endDate as string) || new Date().toISOString().slice(0, 10),
    );
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取随访率统计失败' });
  }
});

// 电话状态统计
statsRouter.get('/phone-status', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await statsService.phoneStatus(
      (startDate as string) || new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10),
      (endDate as string) || new Date().toISOString().slice(0, 10),
    );
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取电话状态统计失败' });
  }
});

// 表单完成情况统计
statsRouter.get('/form-completion', async (_req: Request, res: Response) => {
  try {
    const data = await statsService.formCompletion();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取表单统计失败' });
  }
});

// 个人工作量统计
statsRouter.get('/personal-workload', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await statsService.personalWorkload(
      (startDate as string) || new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10),
      (endDate as string) || new Date().toISOString().slice(0, 10),
    );
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取工作量统计失败' });
  }
});

// 仪表盘概览
statsRouter.get('/dashboard', async (_req: Request, res: Response) => {
  try {
    const data = await statsService.dashboardOverview();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取仪表盘数据失败' });
  }
});

// 满意度统计
statsRouter.get('/satisfaction-rate', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await statsService.satisfactionRate(
      (startDate as string) || new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10),
      (endDate as string) || new Date().toISOString().slice(0, 10),
    );
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取满意度统计失败' });
  }
});
