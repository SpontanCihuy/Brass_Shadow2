
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ error: 'missing token' });
  return res.status(200).json({ ok: true, token });
}
