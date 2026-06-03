import { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../utils/jwt';

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ success: false, message: '未提供认证令牌' });

  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ success: false, message: '认证令牌无效' });

  (req as any).user = payload;
  next();
}