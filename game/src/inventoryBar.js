// Illustrated Ligne-Claire inventory icon painter and bottom satchel strip renderer.

import { ITEM_DEFS } from './storyState.js';

const INK = '#241815';

export function paintItemIcon(canvas, itemId) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Subtle parchment medallion backdrop
  ctx.save();
  ctx.fillStyle = '#f3dfba';
  ctx.strokeStyle = 'rgba(36,24,21,0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(2, 2, w - 4, h - 4, 8);
  ctx.fill();
  ctx.stroke();

  if (itemId === 'loupe') {
    // Brass restorer's loupe with sky-blue glass lens and walnut handle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';

    ctx.fillStyle = '#8b4a26';
    ctx.beginPath();
    ctx.moveTo(28, 28);
    ctx.lineTo(39, 39);
    ctx.lineTo(34, 42);
    ctx.lineTo(24, 31);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e5b14a';
    ctx.beginPath();
    ctx.arc(19, 19, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8fd3df';
    ctx.beginPath();
    ctx.arc(19, 19, 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(15.5, 15.5, 3.4, 2, -0.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'shard') {
    // Cobalt glazed ceramic shard with visible 840°C craze cracks and terracotta edge
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#c85a32';
    ctx.beginPath();
    ctx.moveTo(9, 32);
    ctx.lineTo(15, 11);
    ctx.lineTo(34, 9);
    ctx.lineTo(38, 28);
    ctx.lineTo(22, 38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#255fb0';
    ctx.beginPath();
    ctx.moveTo(12, 29);
    ctx.lineTo(16, 13);
    ctx.lineTo(32, 11);
    ctx.lineTo(34, 26);
    ctx.lineTo(21, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunburst motif & craze lines
    ctx.strokeStyle = '#f8e6be';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(15, 18);
    ctx.lineTo(23, 21);
    ctx.lineTo(29, 15);
    ctx.moveTo(23, 21);
    ctx.lineTo(25, 30);
    ctx.stroke();
  } else if (itemId === 'waxSeal') {
    // Crimson-terracotta wax rosette stained with raw conservatory indigo
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#c43b59';
    ctx.beginPath();
    ctx.arc(22, 22, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Indigo dye smudge across right half
    ctx.fillStyle = '#214d96';
    ctx.beginPath();
    ctx.arc(27, 24, 9.5, -1.2, 1.9);
    ctx.fill();

    // Sun rosette stamp ring
    ctx.strokeStyle = '#f8df9c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(21, 21, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11, 28);
    ctx.lineTo(24, 15);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (itemId === 'folio') {
    // Torn cream ledger sheet with cobalt ink writing and emerald bookmark ribbon
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.fillStyle = '#fff9eb';
    ctx.beginPath();
    ctx.moveTo(10, 7);
    ctx.lineTo(33, 7);
    ctx.lineTo(35, 34);
    ctx.lineTo(28, 32);
    ctx.lineTo(22, 37);
    ctx.lineTo(15, 33);
    ctx.lineTo(9, 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#277952';
    ctx.fillRect(10, 7, 6, 26);

    ctx.strokeStyle = '#22549e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(19, 14);
    ctx.lineTo(30, 14);
    ctx.moveTo(19, 20);
    ctx.lineTo(31, 20);
    ctx.moveTo(19, 26);
    ctx.lineTo(27, 26);
    ctx.stroke();
  } else if (itemId === 'masterStamp') {
    // Cast bronze Master Stamp with turned handle and golden rosette face
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#d49a3c';
    ctx.beginPath();
    ctx.ellipse(22, 32, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e7b95c';
    ctx.beginPath();
    ctx.moveTo(14, 30);
    ctx.quadraticCurveTo(18, 22, 17, 15);
    ctx.arc(22, 13, 6.5, Math.PI * 0.85, Math.PI * 0.15, false);
    ctx.quadraticCurveTo(26, 22, 30, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22549e';
    ctx.beginPath();
    ctx.arc(22, 13, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderInventoryBar(state, containerEl, hintEl, counterEl, onSelectItem) {
  containerEl.innerHTML = '';
  const totalSlots = Math.max(5, state.inventory.length);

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
    hintEl.textContent = `Using ${ITEM_DEFS[state.selectedItemId].name} (Esc cancels)`;
  } else {
    hintEl.textContent = 'Click item to use · Right-click clears';
  }
  counterEl.textContent = `Clues: ${state.clues.size}/5`;
}
