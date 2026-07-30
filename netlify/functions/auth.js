import { json } from './data.js';
export default async request => {
  if (request.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  const { password } = await request.json();
  if (!process.env.ADMIN_PASSWORD) return json({ error: 'Falta configurar ADMIN_PASSWORD en Netlify' }, 503);
  return password === process.env.ADMIN_PASSWORD ? json({ ok: true }) : json({ error: 'Clave incorrecta' }, 401);
};
