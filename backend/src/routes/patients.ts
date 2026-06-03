import { Router, Request, Response } from 'express';
import * as patientService from '../services/patient';

export const patientRouter = Router();

patientRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { keyword, gender, tag } = req.query;
    const patients = await patientService.listPatients({
      keyword: keyword as string | undefined,
      gender: gender as string | undefined,
      tag: tag as string | undefined,
    });
    res.json({ success: true, data: patients });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取患者列表失败' });
  }
});

patientRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const patient = await patientService.getPatient(Number(req.params.id));
    if (!patient) return res.status(404).json({ success: false, message: '患者不存在' });
    res.json({ success: true, data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取患者信息失败' });
  }
});

patientRouter.post('/', async (req: Request, res: Response) => {
  try {
    const patient = await patientService.createPatient(req.body);
    res.status(201).json({ success: true, message: '患者创建成功', data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建患者失败' });
  }
});

patientRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const patient = await patientService.updatePatient(Number(req.params.id), req.body);
    res.json({ success: true, message: '患者更新成功', data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新患者失败' });
  }
});

patientRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    await patientService.deletePatient(Number(req.params.id));
    res.json({ success: true, message: '患者删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除患者失败' });
  }
});

// Patient Tags
patientRouter.get('/:patientId/tags', async (req: Request, res: Response) => {
  try {
    const tags = await patientService.listTagsByPatient(Number(req.params.patientId));
    res.json({ success: true, data: tags });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取标签失败' });
  }
});

patientRouter.post('/:patientId/tags', async (req: Request, res: Response) => {
  try {
    const tag = await patientService.createTag({ ...req.body, patientId: Number(req.params.patientId) });
    res.status(201).json({ success: true, message: '标签创建成功', data: tag });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建标签失败' });
  }
});

patientRouter.delete('/tags/:tagId', async (req: Request, res: Response) => {
  try {
    await patientService.removeTag(Number(req.params.tagId));
    res.json({ success: true, message: '标签删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除标签失败' });
  }
});