const $ = id => document.getElementById(id);
const money = n => '₹' + n.toFixed(2);
const key = code => 'cartshare:' + code;
let user = null; // {name, code}; sessionStorage keeps it separate for each tab

const load = code => JSON.parse(localStorage.getItem(key(code)));
const save = (code, room) => localStorage.setItem(key(code), JSON.stringify(room));

// Always re-read before changing, so other tabs' changes are not overwritten
function update(message, change) {
  const room = load(user.code);
  change(room);
  room.log.unshift(`${new Date().toLocaleTimeString()} – ${user.name} ${message}`);
  room.log = room.log.slice(0, 50);
  save(user.code, room);
  render();
}

function el(tag, text, className = '') {
  const node = document.createElement(tag);
  node.textContent = text; // textContent prevents HTML injection
  node.className = className;
  return node;
}

function render() {
  const room = user && load(user.code);
  $('login').hidden = !!room;
  $('room').hidden = !room;
  if (!room) return;

  $('roomCode').textContent = user.code;
  $('who').textContent = user.name;
  $('stamp').textContent = `Room ${user.code} · ${new Date().toLocaleString()}`;

  let total = 0;
  const split = {};
  $('items').replaceChildren(...room.items.map(i => {
    const line = i.qty * i.price;
    total += line;
    split[i.by] = (split[i.by] || 0) + line;
    const row = el('tr', '');
    row.append(...[i.name, i.by, i.qty, money(i.price), money(line)].map(v => el('td', v)));
    const button = el('button', '✕', 'btn btn-sm btn-outline-danger');
    button.ariaLabel = 'Remove ' + i.name;
    button.onclick = () => update(`removed ${i.name}`, r => r.items = r.items.filter(x => x.id !== i.id));
    const cell = el('td', '', 'no-print');
    cell.append(button);
    row.append(cell);
    return row;
  }));

  $('total').textContent = money(total);
  $('split').replaceChildren(...Object.entries(split).map(([n, amount]) =>
    el('li', `${n}: ${money(amount)}`, 'list-group-item')));

  const t = room.threshold;
  if (document.activeElement !== $('threshold')) $('threshold').value = t;
  $('bar').style.width = (t ? Math.min(100, total / t * 100) : 100) + '%';
  $('delivery').textContent = total >= t ? 'Free delivery unlocked 🎉' : `Add ${money(t - total)} more for free delivery`;
  $('log').replaceChildren(...room.log.map(entry => el('li', entry, 'border-bottom py-1')));
}

function enter(name, code) {
  user = { name, code };
  sessionStorage.setItem('cartshare-user', JSON.stringify(user));
}

$('loginForm').onsubmit = e => {
  e.preventDefault();
  const name = $('name').value.trim();
  let code = $('code').value.trim().toUpperCase();
  if (!name) return;
  if (code && !load(code)) {
    $('error').textContent = 'Room not found. Leave the code blank to create one.';
    return;
  }
  if (!code) {
    do code = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, 'X'); while (load(code));
    save(code, { items: [], log: [], threshold: 500 });
  }
  $('error').textContent = '';
  enter(name, code);
  update('joined the room', () => {});
};

$('itemForm').onsubmit = e => {
  e.preventDefault();
  const name = $('item').value.trim();
  if (!name) return;
  const item = { id: Date.now() + '-' + Math.random(), name, qty: +$('qty').value, price: +$('price').value, by: user.name };
  update(`added ${item.qty} × ${name}`, r => r.items.push(item));
  e.target.reset();
};

$('threshold').onchange = e => update('changed the delivery target', r => r.threshold = Math.max(0, +e.target.value));
$('print').onclick = () => { render(); window.print(); };
$('leave').onclick = () => {
  update('left the room', () => {});
  sessionStorage.removeItem('cartshare-user');
  user = null;
  $('loginForm').reset();
  render();
};

// Fires in OTHER tabs whenever localStorage changes: this is the live sync
window.addEventListener('storage', render);

user = JSON.parse(sessionStorage.getItem('cartshare-user'));
render();
