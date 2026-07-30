import { getStore } from '@netlify/blobs';

export const defaultProducts = [
  { id: 'simple', name: 'DG Simple', price: 7800, cost: 3900 },
  { id: 'doble', name: 'DG Doble', price: 10500, cost: 5400 },
  { id: 'combo', name: 'Combo DG', price: 11500, cost: 6200 },
  { id: 'papas', name: 'Papas fritas', price: 4200, cost: 1500 },
  { id: 'nuggets', name: 'Nuggets x6', price: 4500, cost: 1900 },
  { id: 'bebida', name: 'Bebida', price: 2500, cost: 850 }
];
export const store = () => getStore({ name: 'dg-burgers', consistency: 'strong' });
export const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
export const admin = request => Boolean(process.env.ADMIN_PASSWORD) && request.headers.get('x-admin-password') === process.env.ADMIN_PASSWORD;
export async function getProducts() { return await store().get('menu.json', { type: 'json', consistency: 'strong' }) || defaultProducts; }
