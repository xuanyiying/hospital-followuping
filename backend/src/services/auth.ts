import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/jwt';

export async function login(username: string, password: string) {
  const user = await prisma.user.findUnique({ where: { username }, include: { roles: true } });
  if (!user || !user.enabled) throw new Error('用户名或密码错误');

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error('用户名或密码错误');

  const token = generateToken(username);
  return { token, username, realName: user.realName };
}
