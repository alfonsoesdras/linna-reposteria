'use strict';

/* Edita esta sección para cambiar precios, nombres o agregar nuevos productos.
   Las cantidades, filtros y mensajes se actualizan automáticamente. */
const CATALOGO = [
  { id: 'durazno', categoria: 'pastel', nombre: 'Linna’s Cheesecake (Durazno)', precio: 600 },
  { id: 'frutos', categoria: 'pastel', nombre: 'Cheesecake de frutos rojos', precio: 600 },
  { id: 'fresa', categoria: 'pastel', nombre: 'Cheesecake de fresa', precio: 600 },
  { id: 'berry', categoria: 'pastel', nombre: 'Cheesecake Berry Much', precio: 850 },
  { id: 'zanahoria', categoria: 'panque', nombre: 'Panqué de zanahoria', precio: 120 },
  { id: 'platano', categoria: 'panque', nombre: 'Panqué de plátano', precio: 120 },
  { id: 'marmoleado', categoria: 'panque', nombre: 'Panqué marmoleado', precio: 120 },
  { id: 'chocoflan', categoria: 'postre', nombre: 'Chocoflan', precio: 350 },
  { id: 'flan', categoria: 'postre', nombre: 'Flan napolitano', precio: 250 }
];

const CATEGORIAS = [
  { id: 'pastel', titulo: 'Cheesecakes', detalle: 'Porciones de 8–10 personas' },
  { id: 'panque', titulo: 'Panqués', detalle: 'Panqué de la casa' },
  { id: 'postre', titulo: 'Postres', detalle: 'Porciones de 8–10 personas' }
];

const WHATSAPP = '526692549565'; // 52 + número de 10 dígitos
const STORAGE_KEY = 'linna-reposteria-seleccion-v1';
const productById = new Map(CATALOGO.map(product => [product.id, product]));
const money = value => '$' + Number(value).toLocaleString('es-MX') + ' MXN';
const $ = selector => document.querySelector(selector);
const dialog = $('#selection-dialog');
const dateInput = $('#requested-date');
const noteInput = $('#order-note');
const cart = Object.create(null);
let toastTimeout;
let lastTrigger;

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  if (saved && typeof saved === 'object') {
    for (const [id, qty] of Object.entries(saved)) {
      if (productById.has(id) && Number.isInteger(qty) && qty > 0) cart[id] = Math.min(qty, 99);
    }
  }
} catch (_) { /* Funciona también sin almacenamiento local. */ }

function elem(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content !== undefined) el.textContent = content;
  return el;
}

function renderMenu() {
  const grid = $('#menu-grid');
  grid.replaceChildren();
  for (const cat of CATEGORIAS) {
    const group = elem('section', 'menu-group');
    group.dataset.category = cat.id;
    group.setAttribute('aria-label', cat.titulo);
    const header = elem('div', 'menu-group-header');
    header.append(elem('h3', '', cat.titulo), elem('p', '', cat.detalle));
    group.append(header);
    for (const p of CATALOGO.filter(item => item.categoria === cat.id)) {
      const row = elem('div', 'menu-item');
      const button = elem('button', 'round-add', '+');
      button.type = 'button';
      button.dataset.add = p.id;
      button.setAttribute('aria-label', 'Agregar ' + p.nombre + ' a mi selección');
      row.append(elem('span', 'menu-item-name', p.nombre), elem('span', 'menu-item-price', '$' + p.precio.toLocaleString('es-MX')), button);
      group.append(row);
    }
    grid.append(group);
  }
  // Sin duplicar precios entre el menú editable y los destacados.
  document.querySelectorAll('.featured-card').forEach(card => {
    const product = productById.get(card.querySelector('[data-add]').dataset.add);
    if (product) card.querySelector('.featured-info strong').textContent = money(product.precio);
  });
  const berry = productById.get('berry');
  if (berry) $('.hero-caption-price strong').textContent = '$' + berry.precio.toLocaleString('es-MX');
}

function setCategory(category) {
  document.querySelectorAll('.filter').forEach(button => {
    const active = button.dataset.filter === category;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  $('#menu-grid').classList.toggle('filtered', category !== 'todos');
  document.querySelectorAll('.menu-group').forEach(group => {
    group.hidden = category !== 'todos' && group.dataset.category !== category;
  });
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (_) {}
}
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 2400);
}

function updateCart(id, change, notify = false) {
  if (!productById.has(id)) return;
  const old = cart[id] || 0;
  const next = Math.min(99, Math.max(0, old + change));
  if (next === 0) delete cart[id]; else cart[id] = next;
  save();
  renderCart();
  if (notify) showToast(next === old ? 'Cantidad máxima: 99 por producto.' : productById.get(id).nombre + ' agregado a tu selección.');
}

function renderCart() {
  let total = 0;
  let count = 0;
  const list = $('#selection-items');
  list.replaceChildren();
  for (const p of CATALOGO) {
    const qty = cart[p.id] || 0;
    if (!qty) continue;
    total += p.precio * qty;
    count += qty;
    const item = elem('div', 'selection-line');
    const top = elem('div', 'selection-row');
    top.append(elem('span', '', p.nombre), elem('strong', '', money(p.precio * qty)));
    const controls = elem('div', 'quantity-row');
    const minus = elem('button', '', '−');
    minus.type = 'button';
    minus.dataset.cartAction = 'minus'; minus.dataset.id = p.id;
    minus.setAttribute('aria-label', 'Disminuir cantidad de ' + p.nombre);
    const plus = elem('button', '', '+');
    plus.type = 'button';
    plus.dataset.cartAction = 'plus'; plus.dataset.id = p.id;
    plus.disabled = qty >= 99;
    plus.setAttribute('aria-label', 'Aumentar cantidad de ' + p.nombre);
    const remove = elem('button', 'remove', 'Quitar');
    remove.type = 'button';
    remove.dataset.cartAction = 'remove'; remove.dataset.id = p.id;
    remove.setAttribute('aria-label', 'Quitar ' + p.nombre);
    controls.append(minus, elem('span', '', qty), plus, remove);
    item.append(top, controls);
    list.append(item);
  }
  if (!count) list.append(elem('p', 'empty-selection', 'Todavía no tienes productos seleccionados. Explora nuestra carta y agrega lo que más se te antoje.'));
  $('#bag-count').textContent = count;
  $('#bag-count').setAttribute('aria-label', count + (count === 1 ? ' producto' : ' productos'));
  $('.bag-button').setAttribute('aria-label', 'Mi selección, ' + count + (count === 1 ? ' producto' : ' productos'));
  $('#selection-total').textContent = money(total);
  $('#send-selection').disabled = count === 0;
  $('#copy-selection').disabled = count === 0;
  $('#copy-status').textContent = '';
}

function buildMessage() {
  const lines = ['¡Hola, Linna Repostería! Me gustaría consultar la disponibilidad de:', ''];
  let total = 0;
  for (const p of CATALOGO) {
    const qty = cart[p.id] || 0;
    if (!qty) continue;
    lines.push('• ' + qty + ' × ' + p.nombre + ' — ' + money(p.precio * qty));
    total += qty * p.precio;
  }
  lines.push('', 'Subtotal estimado: ' + money(total));
  if (dateInput.value) {
    const [y, m, d] = dateInput.value.split('-');
    lines.push('Fecha deseada: ' + d + '/' + m + '/' + y);
  }
  if (noteInput.value.trim()) lines.push('Comentarios: ' + noteInput.value.trim());
  lines.push('', '¿Me podrían confirmar disponibilidad y forma de entrega? ¡Gracias!');
  return lines.join('\n');
}

function openSelection(trigger) {
  lastTrigger = trigger;
  renderCart();
  if (!dialog.open) dialog.showModal();
  $('#close-selection').focus();
}
function closeSelection() { if (dialog.open) dialog.close(); }
dialog.addEventListener('close', () => { if (lastTrigger) lastTrigger.focus(); });
dialog.addEventListener('click', e => { if (e.target === dialog) closeSelection(); });
$('#close-selection').addEventListener('click', closeSelection);
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add) updateCart(add.dataset.add, 1, true);
  const filter = e.target.closest('[data-filter]');
  if (filter) setCategory(filter.dataset.filter);
  const opener = e.target.closest('[data-open-selection]');
  if (opener) openSelection(opener);
  const cartAction = e.target.closest('[data-cart-action]');
  if (cartAction) {
    const { id, cartAction: action } = cartAction.dataset;
    updateCart(id, action === 'plus' ? 1 : action === 'minus' ? -1 : -(cart[id] || 0));
    const selector = '[data-cart-action="' + action + '"][data-id="' + id + '"]';
    const replacement = document.querySelector(selector);
    (replacement && !replacement.disabled ? replacement : $('#close-selection')).focus();
  }
});
$('#send-selection').addEventListener('click', () => {
  if (!Object.keys(cart).length || !dateInput.reportValidity()) return;
  window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(buildMessage()), '_blank', 'noopener,noreferrer');
});
$('#copy-selection').addEventListener('click', async () => {
  if (!Object.keys(cart).length || !dateInput.reportValidity()) return;
  const message = buildMessage();
  try {
    await navigator.clipboard.writeText(message);
    $('#copy-status').textContent = 'Consulta copiada.';
  } catch (_) {
    const area = elem('textarea', '', message);
    area.setAttribute('aria-label', 'Consulta lista para copiar');
    area.rows = 6;
    area.readOnly = true;
    $('#copy-status').replaceChildren(area);
    area.focus(); area.select();
  }
});
const toggle = $('#menu-toggle');
const navigation = $('#navigation');
toggle.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
navigation.addEventListener('click', e => {
  if (e.target.closest('a')) {
    navigation.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
});
toggle.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    navigation.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
});
const now = new Date();
dateInput.min = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
$('#year').textContent = now.getFullYear();
renderMenu();
renderCart();
