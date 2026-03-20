import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const router = Router();

router.post('/login', async (req, res) => {
  const { secret } = req.body;

  if (!secret) return res.status(401).json({ error: 'Invalid secret' });

  const valid = await bcrypt.compare(secret, process.env.DASHBOARD_SECRET_HASH);
  if (!valid) return res.status(401).json({ error: 'Invalid secret' });

  const token = jwt.sign({ authenticated: true }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  });

  res.json({ token });
});

export default router;
