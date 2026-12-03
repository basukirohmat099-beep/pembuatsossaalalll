// Vercel serverless function: menerbitkan index.html ke Vercel memakai token milik pengguna.
// Token dikirim per permintaan lewat header dan TIDAK disimpan atau dicatat.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metode tidak diizinkan' });
  const token = req.headers['x-vercel-token'];
  if (!token) return res.status(401).json({ error: 'Token Vercel wajib diisi' });
  const { html, name } = req.body || {};
  if (typeof html !== 'string' || html.length < 100 || html.length > 4_000_000)
    return res.status(400).json({ error: 'HTML tidak valid' });
  const pname = String(name || 'soal-studio').toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').slice(0, 50) || 'soal-studio';
  try {
    const r = await fetch('https://api.vercel.com/v13/deployments', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: pname,
        target: 'production',
        files: [{ file: 'index.html', data: html }],
        projectSettings: { framework: null },
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(r.status).json({ error: (j.error && j.error.message) || 'Deploy gagal' });
    return res.status(200).json({ url: 'https://' + j.url });
  } catch (e) {
    return res.status(500).json({ error: 'Gagal menghubungi Vercel' });
  }
}
