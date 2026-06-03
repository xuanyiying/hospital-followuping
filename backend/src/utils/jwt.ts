import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}
const JWT_EXPIRATION: string | number = process.env.JWT_EXPIRATION
  ? /^\d+$/.test(process.env.JWT_EXPIRATION)
    ? parseInt(process.env.JWT_EXPIRATION, 10)
    : process.env.JWT_EXPIRATION
  : '1d';

const secret: jwt.Secret = JWT_SECRET;

export function generateToken(username: string): string {
  return jwt.sign({ username }, secret, { expiresIn: JWT_EXPIRATION as jwt.SignOptions['expiresIn'] });
}

export function verifyToken(token: string): { username: string } | null {
  try {
    return jwt.verify(token, secret) as { username: string };
  } catch {
    return null;
  }
}