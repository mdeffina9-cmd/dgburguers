import { admin, getProducts, json, store } from './data.js';

const clean = (value, max = 180) => String(value || '').trim().slice(0, max);
export default async request => {
  const db = store();
  if (request.method === 'GET') {
    if (!admin(request)) return json({ error: 'No autorizado' }, 401);
    const { blobs } = await db.list({ prefix: 'orders/', consistency: 'strong' });
    const orders = await Promise.all(blobs.map(blob => db.get(blob.key, { type: 'json', consistency: 'strong' })));
    return json(orders.filter(Boolean).sort((a,b) => b.createdAt.localeCompare(a.createdAt)));
  }
  if (request.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  const body = await request.json();
  const customer = body.customer || {};
  if (!clean(customer.name) || !clean(customer.address) || !clean(customer.streets) || !Array.isArray(body.items) || !body.items.length) return json({ error: 'Faltan datos del pedido' }, 400);
  const menu = await getProducts();
  const menuById = Object.fromEntries(menu.map(item => [item.id, item]));
  let total = 0, cost = 0;
  const items = body.items.map(item => {
    const product = menuById[item.id], qty = Math.min(20, Math.max(1, Number(item.qty) || 1));
    if (!product) throw new Error('Producto no encontrado');
    const meat = Math.min(5, Math.max(0, Number(item.meat) || 0)), cheese = Math.min(5, Math.max(0, Number(item.cheese) || 0));
    const itemPrice = (product.price + meat * 2000 + cheese * 800) * qty;
    const itemCost = (product.cost + meat * 1000 + cheese * 350) * qty;
    total += itemPrice; cost += itemCost;
    return { name: product.name, qty, meat, cheese, noPickles: !!item.noPickles, noSauce: !!item.noSauce, subtotal: itemPrice };
  });
  const order = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), date: new Date().toLocaleDateString('es-AR'), customer: { name: clean(customer.name), address: clean(customer.address), streets: clean(customer.streets), notes: clean(customer.notes, 500) }, items, total, cost, status: 'Nuevo' };
  await db.setJSON(`orders/${order.id}.json`, order);
  return json(order, 201);
};
