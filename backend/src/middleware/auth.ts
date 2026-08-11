import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    role?: string;
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'medimate_super_secret_key_12345';

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization header missing or invalid' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Check if it's a simulated Google/Firebase OAuth token
    if (token.startsWith('google-oauth-token-')) {
      const mockEmail = token.replace('google-oauth-token-', '');
      req.user = {
        id: 'google-user-id-' + mockEmail.split('@')[0],
        email: mockEmail,
        name: mockEmail.split('@')[0].charAt(0).toUpperCase() + mockEmail.split('@')[0].slice(1),
        role: 'PATIENT'
      };
      return next();
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; name: string; role?: string };
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token is invalid or expired' });
  }
};
