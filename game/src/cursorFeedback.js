// Contextual cursor badge, Ligne-Claire canvas reticle, and TAB hotspot pins.

import { ITEM_DEFS } from './storyState.js';

export function describeHoverAction(hotspot, selectedItemId, sceneName) {
  if (selectedItemId && ITEM_DEFS[selectedItemId]) {
    const itemName = ITEM_DEFS[selectedItemId].name;
    if (hotspot) {
      return { verb: 'USE', target: `${itemName} → ${hotspot.name}`, mode: 'mode-use' };
    }
    return { verb: 'USE', target: `${itemName} (click target)`, mode: 'mode-use' };
  }
  if (hotspot) {
    const mode =
      hotspot.kind === 'npc' ? 'mode-talk' : hotspot.kind === 'exit' ? 'mode-exit' : 'mode-examine';
    return { verb: hotspot.verb, target: hotspot.name, mode };
  }
  return { verb: 'WALK', target: sceneName, mode: 'mode-walk' };
}

export function updateCursorBadge(badgeEl, verbEl, targetEl, pointer, action) {
  if (!pointer.visible) {
    badgeEl.classList.add('hidden');
    return;
  }
  badgeEl.classList.remove('hidden', 'mode-use', 'mode-talk', 'mode-exit', 'mode-examine', 'mode-walk');
  badgeEl.classList.add(action.mode);
  verbEl.textContent = action.verb;
  targetEl.textContent = action.target;

  const estW = Math.max(180, (action.verb.length + action.target.length) * 9.5 + 48);
  const flipX = pointer.x > 740 ? -(estW + 18) : 20;
  const flipY = pointer.y < 110 ? 22 : -40;
  const x = Math.max(12, Math.min(1260 - estW, pointer.x + flipX));
  const y = Math.max(66, Math.min(506, pointer.y + flipY));
  badgeEl.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

export function drawCanvasCursor(ctx, pointer, hotspot, selectedItemId) {
  if (!pointer.visible) return;
  const x = pointer.x;
  const y = pointer.y;

  ctx.save();
  ctx.translate(x, y);

  if (hotspot || selectedItemId) {
    // Crisp brass-and-cobalt targeting diamond + Ligne-Claire pointer arrow
    ctx.strokeStyle = '#241815';
    ctx.fillStyle = selectedItemId ? '#3373c4' : hotspot.kind === 'npc' ? '#277952' : '#e4b86b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(36,24,21,0.35)';
    ctx.stroke();

    ctx.strokeStyle = '#241815';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(15, 9);
    ctx.lineTo(8, 12);
    ctx.lineTo(5, 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#fff9ec';
    ctx.strokeStyle = '#241815';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 8);
    ctx.lineTo(7, 11);
    ctx.lineTo(4, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawHotspotPins(ctx, hotspots, hoveredId, showAll, time) {
  for (const h of hotspots) {
    const isHovered = h.id === hoveredId;
    if (!showAll && !isHovered) continue;
    const px = h.pin.x;
    const py = h.pin.y + Math.sin(time * 3.2 + px * 0.02) * 2.5;

    ctx.save();
    ctx.translate(px, py);

    const fill =
      h.kind === 'npc' ? '#277952' : h.kind === 'exit' ? '#b83063' : '#e4b86b';
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#241815';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(10, 0);
    ctx.lineTo(0, 10);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    if (showAll) {
      ctx.font = '700 12px "Trebuchet MS", sans-serif';
      const label = h.name;
      const w = ctx.measureText(label).width + 14;
      ctx.fillStyle = 'rgba(251, 242, 222, 0.94)';
      ctx.strokeStyle = '#241815';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -33, w, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#241815';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, -23);
    }

    ctx.restore();
  }
}
