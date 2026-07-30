import { admin, getProducts, json, store } from './data.js';

export default async request => {
  if (request.method === 'GET') return json(await getProducts());
  if (request.method !== 'PUT') return json({ error: 'Método no permitido' }, 405);
  if (!admin(request)) return json({ error: 'No autorizado' }, 401);
  const products = await request.json();
  if (!Array.isArray(products) || products.some(p => !p.id || !p.name || !Number.isFinite(Number(p.price)) || !Number.isFinite(Number(p.cost)))) return json({ error: 'Productos inválidos' }, 400);
  await store().setJSON('menu.json', products.map(p => ({ id: String(p.id), name: String(p.name).slice(0,80), price: Number(p.price), cost: Number(p.cost) })));
  return json({ ok: true });
};
