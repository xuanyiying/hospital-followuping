import { Router, Request, Response } from 'express';
import * as groupService from '../services/groups';

export const groupRouter = Router();

groupRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const groups = await groupService.listGroups();
    res.json({ success: true, data: groups });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取分组列表失败' });
  }
});

groupRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const group = await groupService.getGroupById(Number(req.params.id));
    if (!group) return res.status(404).json({ success: false, message: '分组不存在' });
    res.json({ success: true, data: group });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取分组失败' });
  }
});

groupRouter.post('/', async (req: Request, res: Response) => {
  try {
    const group = await groupService.createGroup(req.body);
    res.status(201).json({ success: true, message: '分组创建成功', data: group });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建分组失败' });
  }
});

groupRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const group = await groupService.updateGroup(Number(req.params.id), req.body);
    res.json({ success: true, message: '分组更新成功', data: group });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新分组失败' });
  }
});

groupRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    await groupService.removeGroup(Number(req.params.id));
    res.json({ success: true, message: '分组删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除分组失败' });
  }
});

// 成员管理
groupRouter.post('/:groupId/members/:patientId', async (req: Request, res: Response) => {
  try {
    const member = await groupService.addMember(Number(req.params.groupId), Number(req.params.patientId));
    res.status(201).json({ success: true, message: '成员添加成功', data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: '添加成员失败' });
  }
});

groupRouter.delete('/:groupId/members/:patientId', async (req: Request, res: Response) => {
  try {
    await groupService.removeMember(Number(req.params.groupId), Number(req.params.patientId));
    res.json({ success: true, message: '成员移除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: '移除成员失败' });
  }
});