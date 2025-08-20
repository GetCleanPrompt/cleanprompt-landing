import { sql } from '@vercel/postgres';

function isValidEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { email, use } = req.body || {};
    if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email' });

    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0]?.trim() || '';
    const ua = req.headers['user-agent'] || '';

    await sql`
      INSERT INTO signups (email, use_case, user_agent, ip)
      VALUES (${email}, ${use || null}, ${ua}, ${ip})
      ON CONFLICT (email) DO NOTHING
    `;

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
