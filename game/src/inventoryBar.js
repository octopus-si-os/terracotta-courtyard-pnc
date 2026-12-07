// Illustrated Ligne-Claire inventory icon painter (8 items) and 8-slot satchel strip renderer.

import { ITEM_DEFS } from './storyState.js';

const INK = '#241815';

function poly(ctx, pts, fill, stroke = INK, lw = 2.1) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function circ(ctx, x, y, r, fill, stroke = INK, lw = 2.1) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function paintItemIcon(canvas, itemId) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.fillStyle = '#f3dfba';
  ctx.strokeStyle = 'rgba(36,24,21,0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(2, 2, w - 4, h - 4, 8);
  ctx.fill();
  ctx.stroke();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (itemId === 'loupe') {
    poly(ctx, [[27, 27], [38, 38], [33, 41], [23, 30]], '#8b4a26');
    circ(ctx, 19, 19, 12.5, '#e5b14a');
    circ(ctx, 19, 19, 8.4, '#8fd3df');
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(15.5, 15.5, 3.2, 1.9, -0.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'shard') {
    poly(ctx, [[9, 32], [15, 11], [34, 9], [38, 28], [22, 38]], '#c85a32');
    poly(ctx, [[12, 29], [16, 13], [32, 11], [34, 26], [21, 34]], '#255fb0');
    ctx.strokeStyle = '#f8e6be';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(15, 18); ctx.lineTo(23, 21); ctx.lineTo(29, 15);
    ctx.moveTo(23, 21); ctx.lineTo(25, 30);
    ctx.stroke();
  } else if (itemId === 'waxSeal') {
    circ(ctx, 22, 22, 13.5, '#c43b59');
    ctx.fillStyle = '#214d96';
    ctx.beginPath();
    ctx.arc(27, 24, 9.2, -1.2, 1.9);
    ctx.fill();
    circ(ctx, 21, 21, 6.8, null, '#f8df9c', 1.8);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(11, 28); ctx.lineTo(24, 15); ctx.stroke();
  } else if (itemId === 'folio') {
    poly(ctx, [[10, 7], [33, 7], [35, 34], [28, 32], [22, 37], [15, 33], [9, 36]], '#fff9eb');
    ctx.fillStyle = '#277952';
    ctx.fillRect(10, 7, 6, 26);
    ctx.strokeStyle = '#22549e';
    ctx.lineWidth = 1.8;
    for (const ly of [14, 20, 26]) {
      ctx.beginPath(); ctx.moveTo(19, ly); ctx.lineTo(30, ly); ctx.stroke();
    }
  } else if (itemId === 'saffronOil') {
    // Glass vial with glowing golden saffron solvent & cork stopper
    poly(ctx, [[18, 7], [26, 7], [26, 13], [18, 13]], '#8b4a26');
    poly(ctx, [[16, 13], [28, 13], [33, 35], [11, 35]], '#e8f5fa');
    poly(ctx, [[14, 22], [30, 22], [32, 34], [12, 34]], '#f0a92b', INK, 1.8);
    ctx.fillStyle = '#fff9d6';
    ctx.fillRect(16, 24, 3, 8);
  } else if (itemId === 'sealRubbing') {
    // Clean crimson wax rosette revealing gold crescent apprentice notch
    circ(ctx, 22, 22, 13.5, '#c8425e');
    circ(ctx, 22, 22, 8.5, '#e8be58', INK, 1.6);
    circ(ctx, 24.5, 22, 5.2, '#c8425e', null);
    ctx.strokeStyle = '#22549e';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(14, 34); ctx.lineTo(30, 34); ctx.stroke();
  } else if (itemId === 'flueKey') {
    // Notched bronze counterweight pin with turquoise patina ring
    circ(ctx, 15, 16, 7.5, '#e5b14a');
    circ(ctx, 15, 16, 3.2, '#3aa7b6', INK, 1.5);
    poly(ctx, [[20, 19], [36, 35], [32, 39], [27, 34], [24, 37], [21, 34], [24, 31], [17, 23]], '#d49a3c');
  } else if (itemId === 'masterStamp') {
    ctx.fillStyle = '#d49a3c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.ellipse(22, 32, 13, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e7b95c';
    ctx.beginPath();
    ctx.moveTo(14, 30);
    ctx.quadraticCurveTo(18, 22, 17, 15);
    ctx.arc(22, 13, 6.5, Math.PI * 0.85, Math.PI * 0.15, false);
    ctx.quadraticCurveTo(26, 22, 30, 30);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    circ(ctx, 22, 13, 3, '#22549e', null);
  }
  ctx.restore();
}

export function renderInventoryBar(state, containerEl, hintEl, counterEl, onSelectItem) {
  containerEl.innerHTML = '';
  const totalSlots = Math.max(6, state.inventory.length);

  for (let i = 0; i < totalSlots; i++) {
    const itemId = state.inventory[i];
    if (!itemId) {
      const empty = document.createElement('div');
      empty.className = 'inv-slot empty';
      empty.setAttribute('role', 'listitem');
      empty.textContent = '·';
      containerEl.appendChild(empty);
      continue;
    }

    const def = ITEM_DEFS[itemId];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'inv-slot' + (state.selectedItemId === itemId ? ' selected' : '');
    btn.dataset.itemId = itemId;
    btn.title = `${def.name}: ${def.inspect}`;

    const icon = document.createElement('canvas');
    icon.className = 'inv-icon-canvas';
    icon.width = 44;
    icon.height = 44;
    paintItemIcon(icon, itemId);

    const copy = document.createElement('span');
    copy.className = 'inv-slot-copy';
    const nameEl = document.createElement('span');
    nameEl.className = 'inv-slot-name';
    nameEl.textContent = def.name;
    const subEl = document.createElement('span');
    subEl.className = 'inv-slot-sub';
    subEl.textContent = def.sub;
    copy.appendChild(nameEl);
    copy.appendChild(subEl);

    btn.appendChild(icon);
    btn.appendChild(copy);
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      onSelectItem(itemId);
    });
    containerEl.appendChild(btn);
  }

  if (state.selectedItemId && ITEM_DEFS[state.selectedItemId]) {
    hintEl.textContent = `Using ${ITEM_DEFS[state.selectedItemId].name} · Click target or item`;
  } else {
    hintEl.textContent = 'Click item to use or combine';
  }
  counterEl.textContent = `Clues: ${state.clues.size}/6 · Alibi`;
}
