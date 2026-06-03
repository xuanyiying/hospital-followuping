import { Router, Request, Response } from 'express';
import * as authService from '../services/auth';

export const authRouter = Router();

authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: '请输入用户名和密码' });
    }
    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ success: false, message: '参数格式错误' });
    }
    const data = await authService.login(username, password);
    res.json({ success: true, message: '登录成功', data: { token: data.token, type: 'Bearer', username: data.username, realName: data.realName } });
  } catch (error: any) {
    const status = error.message === '用户名或密码错误' ? 401 : 500;
    res.status(status).json({ success: false, message: status === 401 ? error.message : '服务器错误' });
  }
});

authRouter.post('/logout', (_req: Request, res: Response) => {
  res.json({ success: true, message: '登出成功' });
});