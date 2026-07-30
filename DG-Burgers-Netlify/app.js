let products = [
  {id:'simple',name:'DG Simple',desc:'Doble carne smash, cheddar, pepinillos y salsa DG.',price:7800,emoji:'🍔',style:''},
  {id:'doble',name:'DG Doble',desc:'Cuádruple carne smash, mucho cheddar y salsa especial.',price:10500,emoji:'🍔',style:''},
  {id:'combo',name:'Combo DG',desc:'DG Simple + papas crocantes + bebida.',price:11500,emoji:'🍔🍟',style:'combo'},
  {id:'papas',name:'Papas fritas',desc:'Papas doradas, crocantes y bien cargadas.',price:4200,emoji:'🍟',style:'fries'},
  {id:'nuggets',name:'Nuggets x6',desc:'Nuggets de pollo, ideales para compartir.',price:4500,emoji:'🍗',style:'nuggets'},
  {id:'bebida',name:'Bebida',desc:'Lata helada para acompañar tu burger.',price:2500,emoji:'🥤',style:'drink'}
];

const cart = Object.fromEntries(products.map(p => [p.id, 0]));
const custom = Object.fromEntries(products.map(p => [p.id, {meat:0, cheese:0, noPickles:false, noSauce:false}]));
const extras = {meat:{name:'Carne extra',price:2000}, cheese:{name:'Cheddar extra',price:800}};
const burgerIds = ['simple', 'doble', 'combo'];
const money = n => '$' + n.toLocaleString('es-AR');
const menu = document.querySelector('#menu');
const modal = document.querySelector('#cartModal');

function renderMenu() { menu.innerHTML = products.map(p => `<article class="card"><div class="food ${p.style || ''}">${p.emoji || '🍔'}</div><div class="card-body"><div class="name-row"><h3>${p.name}</h3><span class="price">${money(p.price)}</span></div><p>${p.desc || 'Hamburguesa DG preparada con ingredientes frescos.'}</p><div class="add"><span>Agregar</span><div class="qty"><button aria-label="Quitar ${p.name}" data-id="${p.id}" data-change="-1">−</button><output id="qty-${p.id}">0</output><button aria-label="Agregar ${p.name}" data-id="${p.id}" data-change="1">+</button></div></div></div></article>`).join(''); }
renderMenu();

function itemTotal(p) { const c = custom[p.id]; return p.price * cart[p.id] + (c.meat * extras.meat.price + c.cheese * extras.cheese.price) * cart[p.id]; }
function total() { return products.reduce((sum, p) => sum + itemTotal(p), 0); }
function update() { const units = products.reduce((sum, p) => sum + cart[p.id], 0); products.forEach(p => document.querySelector('#qty-' + p.id).textContent = cart[p.id]); document.querySelector('#total').textContent = money(total()); document.querySelector('#itemCount').textContent = units ? `${units} producto${units !== 1 ? 's' : ''} en tu pedido` : 'Tu pedido está vacío'; }
function quantityControls(id) { return `<div class="qty"><button aria-label="Quitar" data-id="${id}" data-change="-1">−</button><output>${cart[id]}</output><button aria-label="Agregar" data-id="${id}" data-change="1">+</button></div>`; }
function modifierControls(id, type) { return `<div class="qty"><button aria-label="Quitar extra" data-id="${id}" data-extra="${type}" data-change="-1">−</button><output>${custom[id][type]}</output><button aria-label="Agregar extra" data-id="${id}" data-extra="${type}" data-change="1">+</button></div>`; }
function renderCart() {
  const chosen = products.filter(p => cart[p.id]);
  document.querySelector('#cartItems').innerHTML = chosen.map(p => {
    const c = custom[p.id], canCustomize = burgerIds.includes(p.id);
    return `<div class="cart-line"><div class="cart-title"><span>${p.name}</span><span>${money(itemTotal(p))}</span></div><div class="modifier"><small>Cantidad</small>${quantityControls(p.id)}</div>${canCustomize ? `<div class="modifiers"><strong>Personalizá tu burger</strong><div class="modifier"><span>Carne extra <small>+${money(extras.meat.price)}</small></span>${modifierControls(p.id,'meat')}</div><div class="modifier"><span>Cheddar extra <small>+${money(extras.cheese.price)}</small></span>${modifierControls(p.id,'cheese')}</div><label class="switch"><input type="checkbox" data-id="${p.id}" data-remove="noPickles" ${c.noPickles ? 'checked' : ''}> Sin pepinillos</label><label class="switch"><input type="checkbox" data-id="${p.id}" data-remove="noSauce" ${c.noSauce ? 'checked' : ''}> Sin salsa</label></div>` : ''}</div>`;
  }).join('');
  document.querySelector('#cartTotal').textContent = money(total());
}
function showStep(step) { document.querySelector('#cartStep').classList.toggle('active', step === 'cart'); document.querySelector('#customerStep').classList.toggle('active', step === 'customer'); }
function openCart() { if (!products.some(p => cart[p.id])) { alert('Elegí al menos un producto para continuar.'); return; } renderCart(); showStep('cart'); modal.classList.add('open'); }
function closeCart() { modal.classList.remove('open'); }

menu.addEventListener('click', event => { const button = event.target.closest('button[data-change]'); if (!button) return; const id = button.dataset.id; cart[id] = Math.max(0, cart[id] + Number(button.dataset.change)); update(); });
document.querySelector('#checkout').addEventListener('click', openCart);
document.querySelector('#closeCart').addEventListener('click', closeCart);
document.querySelector('#continueShopping').addEventListener('click', closeCart);
document.querySelector('#confirmOrder').addEventListener('click', () => showStep('customer'));
document.querySelector('#backToCart').addEventListener('click', () => showStep('cart'));
document.querySelector('#cartItems').addEventListener('click', event => { const button = event.target.closest('button[data-change]'); if (!button) return; const id = button.dataset.id; if (button.dataset.extra) custom[id][button.dataset.extra] = Math.max(0, custom[id][button.dataset.extra] + Number(button.dataset.change)); else cart[id] = Math.max(0, cart[id] + Number(button.dataset.change)); update(); renderCart(); });
document.querySelector('#cartItems').addEventListener('change', event => { const input = event.target; if (!input.dataset.remove) return; custom[input.dataset.id][input.dataset.remove] = input.checked; });
document.querySelector('#sendWhatsapp').addEventListener('click', async () => {
  const form = document.querySelector('#customerForm');
  if (!form.reportValidity()) return;
  const items = products.filter(p => cart[p.id]).map(p => ({id:p.id,qty:cart[p.id],...custom[p.id]}));
  const customer = `Nombre: ${document.querySelector('#customerName').value}\nDirección: ${document.querySelector('#customerAddress').value}\nEntre calles: ${document.querySelector('#customerStreets').value}\nObservaciones: ${document.querySelector('#customerNotes').value || 'Sin observaciones'}`;
  const button = document.querySelector('#sendWhatsapp'); button.disabled = true; button.textContent = 'Registrando pedido…';
  try { const response = await fetch('/.netlify/functions/orders', {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({items,customer:{name:document.querySelector('#customerName').value,address:document.querySelector('#customerAddress').value,streets:document.querySelector('#customerStreets').value,notes:document.querySelector('#customerNotes').value}})}); const order = await response.json(); if (!response.ok) throw new Error(order.error || 'No se pudo registrar el pedido'); const detail = order.items.map(item => { const notes=[]; if(item.meat)notes.push(`${item.meat} carne extra`); if(item.cheese)notes.push(`${item.cheese} cheddar extra`); if(item.noPickles)notes.push('sin pepinillos'); if(item.noSauce)notes.push('sin salsa'); return `• ${item.qty} x ${item.name}${notes.length?' ('+notes.join(', ')+')':''} — ${money(item.subtotal)}`; }).join('\n'); const message = `¡Hola, DG Burgers! Quiero hacer este pedido:%0A%0A${encodeURIComponent(detail)}%0A%0A${encodeURIComponent('Total estimado: ' + money(order.total))}%0A%0A${encodeURIComponent(customer)}`; window.open('https://wa.me/5491151152865?text=' + message, '_blank'); } catch (error) { alert(error.message + '. Revisá la conexión e intentá nuevamente.'); } finally { button.disabled = false; button.textContent = 'Continuar en WhatsApp →'; }
});

fetch('/.netlify/functions/menu').then(response => response.ok ? response.json() : []).then(remoteProducts => { if (!remoteProducts.length) return; products = remoteProducts.map(product => ({...products.find(item => item.id === product.id), ...product})); products.forEach(product => { if (!(product.id in cart)) { cart[product.id] = 0; custom[product.id] = {meat:0,cheese:0,noPickles:false,noSauce:false}; } }); renderMenu(); update(); }).catch(() => {});
