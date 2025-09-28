import { Request, Response, NextFunction } from 'express';
import { authAdmin } from './firestore.js';
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ') ? hdr.substring(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try { const decoded = await authAdmin.verifyIdToken(token); (req as any).uid = decoded.uid; next(); }
  catch { res.status(401).json({ error: 'Invalid token' }); }
}
