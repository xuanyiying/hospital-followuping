import { Router, Request, Response } from 'express';
import * as formService from '../services/form';

export const formRouter = Router();

formRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { formType } = req.query;
    const forms = await formService.listForms(formType as string | undefined);
    res.json({ success: true, data: forms });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取表单列表失败' });
  }
});

formRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const form = await formService.getFormById(Number(req.params.id));
    if (!form) return res.status(404).json({ success: false, message: '表单不存在' });
    res.json({ success: true, data: form });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取表单信息失败' });
  }
});

formRouter.post('/', async (req: Request, res: Response) => {
  try {
    const form = await formService.createForm(req.body);
    res.status(201).json({ success: true, message: '表单创建成功', data: form });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建表单失败' });
  }
});

formRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const form = await formService.updateForm(Number(req.params.id), req.body);
    res.json({ success: true, message: '表单更新成功', data: form });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新表单失败' });
  }
});

formRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    await formService.removeForm(Number(req.params.id));
    res.json({ success: true, message: '表单删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除表单失败' });
  }
});
