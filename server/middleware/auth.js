import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const verify = (token) => jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });

export function requireAuth(req, res, next) {
  try {
    req.user = verify(req.headers.authorization?.replace(/^Bearer /, ''));
    next();
  } catch {
    res.status(401).json({ error: 'Please log in again' });
  }
}
