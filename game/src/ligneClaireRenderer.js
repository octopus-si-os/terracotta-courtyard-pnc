// Sun-drenched Mediterranean Ligne-Claire & Gouache background painter for all 6 rooms + Brass Kiln Dial & Sluice Gauge.

const INK = '#241815';
let cachedPaperPattern = null;

function getPaperPattern(ctx) {
  if (cachedPaperPattern) return cachedPaperPattern;
  const tile = document.createElement('canvas');
  tile.width = 96; tile.height = 96;
  const tctx = tile.getContext('2d');
  let s = 1337;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 420; i++) {
    const a = 0.02 + rand() * 0.03;
    tctx.fillStyle = rand() > 0.5 ? `rgba(255,248,225,${a})` : `rgba(82,54,32,${a})`;
    tctx.fillRect(rand() * 96, rand() * 96, 2, 2);
  }
  cachedPaperPattern = ctx.createPattern(tile, 'repeat');
  return cachedPaperPattern;
}

function box(ctx, x, y, w, h, fill, stroke = INK, lw = 2.4) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); }
}

function pill(ctx, x, y, w, h, r, fill, stroke = INK, lw = 2.4) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function oval(ctx, x, y, rx, ry, fill, stroke = INK, lw = 2.4) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function poly(ctx, pts, fill, stroke = INK, lw = 2.4) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function signPlaque(ctx, cx, y, w, text) {
  box(ctx, cx - w / 2, y, w, 24, '#fbf2de', INK, 2.2);
  ctx.fillStyle = INK;
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, y + 16);
}

function archPortal(ctx, cx, botY, r, archY, fill, label, labelY = archY - r - 28, lw = 2.6) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(cx - r, botY); ctx.lineTo(cx - r, archY);
  ctx.arc(cx, archY, r, Math.PI, 0);
  ctx.lineTo(cx + r, botY); ctx.closePath();
  ctx.fill(); ctx.stroke();
  if (label) signPlaque(ctx, cx, labelY, Math.max(96, label.length * 9 + 18), label);
}

function drawTerracottaRoof(ctx, x, y, w, h, rows = 3) {
  ctx.save();
  poly(ctx, [[x - 10, y + h], [x + 18, y], [x + w - 18, y], [x + w + 10, y + h]], '#cf633a');
  const cols = Math.max(4, Math.floor(w / 28));
  ctx.strokeStyle = 'rgba(36,24,21,0.45)'; ctx.lineWidth = 1.6;
  for (let r = 0; r < rows; r++) {
    const ry = y + (r + 1) * (h / rows);
    ctx.beginPath(); ctx.moveTo(x - 2, ry); ctx.lineTo(x + w + 2, ry); ctx.stroke();
  }
  for (let c = 1; c < cols; c++) {
    const t = c / cols;
    ctx.beginPath(); ctx.moveTo(x + 16 + t * (w - 32), y); ctx.lineTo(x - 6 + t * (w + 12), y + h); ctx.stroke();
  }
  ctx.restore();
}

function drawCheckeredPlaza(ctx, topY, botY, lightCol, accentCol, botCol = '#dfc08d') {
  ctx.save();
  const grad = ctx.createLinearGradient(0, topY, 0, botY);
  grad.addColorStop(0, lightCol); grad.addColorStop(1, botCol);
  ctx.fillStyle = grad; ctx.fillRect(0, topY, 1280, botY - topY);
  const rows = 7; const cols = 14;
  for (let r = 0; r < rows; r++) {
    const t0 = r / rows; const t1 = (r + 1) / rows;
    const y0 = topY + Math.pow(t0, 1.18) * (botY - topY);
    const y1 = topY + Math.pow(t1, 1.18) * (botY - topY);
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 === 0) continue;
      const s0 = 0.84 + t0 * 0.34; const s1 = 0.84 + t1 * 0.34;
      poly(ctx, [
        [640 + ((c / cols - 0.5) * 1280) * s0, y0],
        [640 + (((c + 1) / cols - 0.5) * 1280) * s0, y0],
        [640 + (((c + 1) / cols - 0.5) * 1280) * s1, y1],
        [640 + ((c / cols - 0.5) * 1280) * s1, y1],
      ], accentCol, null);
    }
    ctx.strokeStyle = 'rgba(36, 24, 21, 0.22)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(1280, y0); ctx.stroke();
  }
  ctx.restore();
}

function drawCobaltTileBand(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#fbf2de'; ctx.fillRect(x, y, w, h);
  for (let tx = x; tx < x + w; tx += h) {
    poly(ctx, [[tx + h / 2, y + 3], [tx + h - 3, y + h / 2], [tx + h / 2, y + h - 3], [tx + 3, y + h / 2]], '#2456a4', null);
    oval(ctx, tx + h / 2, y + h / 2, 3.2, 3.2, '#e7b95c', null);
  }
  box(ctx, x, y, w, h, null, INK, 2);
  ctx.restore();
}

function drawBougainvilleaCluster(ctx, cx, cy, count, seed = 1) {
  ctx.save();
  let s = seed * 997;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) {
    const col = i % 3 === 0 ? '#2b7a4b' : i % 2 === 0 ? '#ca3169' : '#e6588c';
    oval(ctx, cx + (rnd() - 0.5) * 145, cy + (rnd() - 0.5) * 76, 11 + rnd() * 11, 11 + rnd() * 11, col, INK, 1.8);
  }
  ctx.restore();
}

function drawHoverOutline(ctx, hoveredHotspot, time) {
  if (!hoveredHotspot) return;
  const r = hoveredHotspot.rect;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 245, 200, ${0.72 + Math.sin(time * 5) * 0.25})`;
  ctx.lineWidth = 4.5;
  ctx.setLineDash([10, 6]);
  ctx.beginPath(); ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12); ctx.stroke();
  ctx.strokeStyle = '#22549e'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12); ctx.stroke();
  ctx.restore();
}

export function renderSceneBackground(ctx, sceneId, state, hoveredHotspot, time) {
  if (sceneId === 'courtyard') paintCourtyardScene(ctx, state, time);
  else if (sceneId === 'conservatory') paintConservatoryScene(ctx, state, time);
  else if (sceneId === 'scriptorium') paintScriptoriumScene(ctx, state, time);
  else if (sceneId === 'cistern') paintCisternScene(ctx, state, time);
  else if (sceneId === 'kiln') paintKilnScene(ctx, state, time);
  else paintLoggiaScene(ctx, state, time);

  drawHoverOutline(ctx, hoveredHotspot, time);
  ctx.save();
  ctx.fillStyle = getPaperPattern(ctx);
  ctx.fillRect(0, 0, 1280, 720);
  ctx.restore();
}

function paintCourtyardScene(ctx, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 290);
  sky.addColorStop(0, '#59a6de'); sky.addColorStop(0.55, '#9dd2ef'); sky.addColorStop(1, '#faecc8');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 310);

  for (const [cx, cy, rx, ry] of [[290, 88, 92, 26], [350, 76, 62, 22], [830, 72, 110, 28], [910, 84, 70, 20]]) {
    oval(ctx, cx, cy, rx, ry, '#fff9eb', null);
  }
  for (const [tx, th] of [[420, 108], [462, 86], [855, 116], [898, 92]]) {
    oval(ctx, tx, 206 - th / 2, 14, th / 2, '#2f6e52', INK, 2);
  }
  box(ctx, 580, 72, 86, 130, '#e7c38a', INK, 2.2);
  drawTerracottaRoof(ctx, 574, 46, 98, 30, 2);
  archPortal(ctx, 623, 152, 17, 118, '#485b7c', null, 0, 2);

  // Courtyard limestone walls + sunlit morning shaft
  box(ctx, -4, 168, 1288, 254, '#f5dfb6', INK, 2.6);
  poly(ctx, [[310, 168], [940, 168], [1160, 422], [520, 422]], 'rgba(255,249,222,0.44)', null);
  drawTerracottaRoof(ctx, -6, 122, 390, 52, 3);
  drawTerracottaRoof(ctx, 886, 122, 404, 52, 3);
  drawCobaltTileBand(ctx, 376, 198, 514, 24);

  for (const ax of [424, 536, 752, 864]) {
    archPortal(ctx, ax, 342, 34, 272, '#e6c58e', null, 0, 2.1);
    oval(ctx, ax, 286, 16, 16, ax % 2 === 0 ? '#255fb0' : '#cf633a', INK, 2);
    oval(ctx, ax, 286, 7, 7, '#f5d276', null);
  }

  // Flagstone plaza + dappled olive & wing shadows
  drawCheckeredPlaza(ctx, 422, 720, '#f3dcb0', 'rgba(36, 86, 164, 0.14)');
  poly(ctx, [[0, 422], [318, 422], [190, 560], [0, 560]], 'rgba(58,43,84,0.16)', null);
  for (const [sx, sy, rx, ry] of [[970, 474, 62, 14], [1084, 492, 74, 16], [1142, 462, 48, 12]]) {
    oval(ctx, sx, sy, rx, ry, 'rgba(46,72,58,0.15)', null);
  }

  // Left Terracotta Kiln Arch
  archPortal(ctx, 148, 432, 86, 286, '#c85a32', 'KILN ARCH', 184);
  const kilnGlow = ctx.createRadialGradient(148, 354, 14, 148, 344, 84);
  kilnGlow.addColorStop(0, '#f7b24a'); kilnGlow.addColorStop(0.55, '#9d4324'); kilnGlow.addColorStop(1, '#3b211a');
  archPortal(ctx, 148, 432, 64, 294, kilnGlow, null, 0, 2.4);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  for (const bx of [116, 148, 180]) { ctx.beginPath(); ctx.moveTo(bx, 232); ctx.lineTo(bx, 432); ctx.stroke(); }

  // Glaze Ledger Stand
  box(ctx, 294, 356, 16, 78, '#8b4d27'); box(ctx, 272, 424, 60, 12, '#8b4d27');
  poly(ctx, [[252, 346], [350, 324], [356, 358], [258, 376]], '#8b4d27');
  poly(ctx, [[266, 348], [338, 332], [342, 356], [270, 370]], '#fff9ec');
  box(ctx, 322, 354, 8, 22, '#c43b59', INK, 2);
  ctx.strokeStyle = '#22549e'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(276, 350); ctx.lineTo(318, 341); ctx.moveTo(278, 358); ctx.lineTo(316, 350); ctx.stroke();

  // Rainwater Cistern Steps Hatch (cobalt-bordered stone descent)
  poly(ctx, [[392, 444], [412, 392], [500, 392], [492, 444]], '#2456a4');
  poly(ctx, [[406, 438], [420, 400], [488, 400], [482, 438]], '#277c8c');
  for (let i = 0; i < 3; i++) box(ctx, 418 + i * 2, 405 + i * 11, 64 - i * 4, 8, '#d9c195', INK, 1.8);
  signPlaque(ctx, 448, 366, 84, 'CISTERN');

  // Centerpiece Majolica Fountain + Iron Cistern Grate
  pill(ctx, 528, 346, 220, 76, 14, '#2456a4', INK, 2.6);
  oval(ctx, 638, 348, 114, 26, '#f5dfb6', INK, 2.6);
  oval(ctx, 638, 348, 98, 18, '#38a6b5', INK, 2.2);
  const rip = (time * 16) % 24;
  oval(ctx, 638, 348, 26 + rip, 5 + rip * 0.16, null, '#d8f9fc', 2);
  box(ctx, 624, 264, 28, 86, '#e7c38a', INK, 2.5);
  oval(ctx, 638, 264, 52, 14, '#2d68bd', INK, 2.5);
  oval(ctx, 638, 240, 14, 14, '#e7b95c', INK, 2.5);
  ctx.strokeStyle = '#d4f6fb'; ctx.lineWidth = 3;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(638 + dir * 10, 248);
    ctx.quadraticCurveTo(638 + dir * 46, 248 + Math.sin(time * 5 + dir) * 2, 638 + dir * 64, 344);
    ctx.stroke();
  }
  for (let tx = 548; tx <= 728; tx += 36) {
    poly(ctx, [[tx, 372], [tx + 10, 386], [tx, 400], [tx - 10, 386]], '#e7b95c', INK, 2);
  }
  pill(ctx, 610, 408, 56, 22, 4, '#4a3d38', INK, 2.2);
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  for (let gx = 620; gx <= 656; gx += 9) { ctx.beginPath(); ctx.moveTo(gx, 408); ctx.lineTo(gx, 430); ctx.stroke(); }
  if (!state.inventory.includes('waxSeal')) {
    oval(ctx, 636, 419, 5.5, 5.5, '#d93d64', null);
    ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(time * 6) * 0.5;
    oval(ctx, 636, 417, 3, 3, '#fff9d6', null);
    ctx.restore();
  }

  // Cracked Amphora Crate
  box(ctx, 762, 396, 100, 54, '#c58749'); box(ctx, 762, 414, 100, 16, '#a86c36');
  oval(ctx, 812, 396, 42, 10, '#f2cf70');
  oval(ctx, 812, 376, 25, 30, '#255fb0');
  box(ctx, 800, 336, 24, 22, '#3373c4');
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(789, 358, 12, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(835, 358, 12, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.strokeStyle = '#fff2c9'; ctx.lineWidth = 2.3;
  ctx.beginPath(); ctx.moveTo(801, 362); ctx.lineTo(815, 374); ctx.lineTo(806, 386); ctx.lineTo(821, 396); ctx.stroke();
  oval(ctx, 804, 366, 4.5, 9, 'rgba(255,250,230,0.55)', null);

  // Right Conservatory Arch + Bougainvillea Pergola
  archPortal(ctx, 1118, 434, 88, 276, '#277952', 'CONSERVATORY', 174);
  const glass = ctx.createLinearGradient(1040, 200, 1190, 420);
  glass.addColorStop(0, '#c6f0bd'); glass.addColorStop(0.5, '#6ec385'); glass.addColorStop(1, '#2b7d54');
  archPortal(ctx, 1118, 434, 70, 282, glass, null, 0, 2.4);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(1118, 212); ctx.lineTo(1118, 434);
  ctx.moveTo(1048, 302); ctx.lineTo(1188, 302); ctx.moveTo(1048, 368); ctx.lineTo(1188, 368); ctx.stroke();

  drawBougainvilleaCluster(ctx, 1085, 158, 22, 3);
  drawBougainvilleaCluster(ctx, 210, 152, 14, 7);
  // Warm hanging brass lanterns framing Courtyard focal points
  for (const [lx, ly] of [[248, 214], [1006, 206]]) {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(lx, ly - 32); ctx.lineTo(lx, ly); ctx.stroke();
    pill(ctx, lx - 10, ly, 20, 26, 6, '#f6c85f', INK, 2.2);
    oval(ctx, lx, ly + 13, 5, 7, '#fff9df', null);
  }
}

function paintConservatoryScene(ctx, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#8dd4b0'); sky.addColorStop(0.5, '#d5efb9'); sky.addColorStop(1, '#f7e5b4');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 428);

  ctx.strokeStyle = '#244738'; ctx.lineWidth = 4;
  for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(i * 160, 0); ctx.lineTo(i * 160, 428); ctx.stroke(); }
  for (const ry of [92, 186, 286]) { ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(1280, ry); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(640, 420, 610, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();

  box(ctx, -4, 336, 1288, 92, '#e9d3a3');
  for (const [bx, by, r] of [[188, 168, 52], [312, 122, 58], [486, 104, 62], [648, 96, 54], [792, 118, 56], [938, 146, 58]]) {
    oval(ctx, bx, by, r, r, '#24784d', INK, 2);
    oval(ctx, bx - 12, by - 10, r * 0.55, r * 0.55, '#5ec272', null);
    oval(ctx, bx + 12, by + 10, 6.5, 6.5, '#f2a922', INK, 1.8);
  }
  for (const [jx, col] of [[218, '#2456a4'], [238, '#e5a432'], [446, '#2e8b57'], [464, '#c83c5b'], [814, '#2456a4'], [834, '#e5a432']]) {
    pill(ctx, jx, 306, 14, 28, 4, col, INK, 1.8);
  }
  for (const sx of [210, 520, 820]) {
    poly(ctx, [[sx, 0], [sx + 145, 0], [sx - 76, 480], [sx - 220, 480]], 'rgba(255,244,180,0.34)', null);
  }

  drawCheckeredPlaza(ctx, 428, 720, '#eed9ae', 'rgba(39, 121, 82, 0.16)');
  // Terracotta botanical planters framing the Brass Pigment Press
  for (const px of [444, 650]) {
    poly(ctx, [[px - 18, 434], [px - 14, 404], [px + 14, 404], [px + 18, 434]], '#c85a32', INK, 2.2);
    oval(ctx, px, 392, 18, 13, '#277952', INK, 2);
    oval(ctx, px + 6, 388, 6, 6, '#f2a922', INK, 1.6);
  }
  archPortal(ctx, 108, 434, 62, 266, '#f8e6bd', 'COURTYARD', 184);
  box(ctx, 62, 232, 92, 68, '#74b8e6', null); box(ctx, 62, 300, 92, 24, '#d1693f', null);

  // Steaming Indigo Vat
  pill(ctx, 262, 326, 138, 108, 18, '#c25c35', INK, 2.6);
  box(ctx, 260, 352, 142, 12, '#dfae4a'); box(ctx, 260, 392, 142, 12, '#dfae4a');
  oval(ctx, 331, 328, 66, 17, '#1f4e99', INK, 2.6);
  ctx.strokeStyle = 'rgba(255,250,232,0.72)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const sway = Math.sin(time * 2.4 + i * 1.7) * 8;
    ctx.beginPath(); ctx.moveTo(300 + i * 30, 314);
    ctx.quadraticCurveTo(300 + i * 30 + sway, 286, 304 + i * 30 - sway, 260); ctx.stroke();
  }

  // Brass Pigment Press
  box(ctx, 488, 372, 138, 66, '#7e4826', INK, 2.6);
  box(ctx, 504, 274, 18, 98, '#e2ae48', INK, 2.6); box(ctx, 592, 274, 18, 98, '#e2ae48', INK, 2.6);
  box(ctx, 496, 260, 122, 20, '#e2ae48', INK, 2.6); box(ctx, 550, 232, 14, 114, '#b98229', INK, 2.6);
  oval(ctx, 557, 236, 44, 10, '#e7b95c', INK, 2.6);
  oval(ctx, 557, 366, 36, 11, state.flags.testedTemper ? '#2e68bc' : '#f2dfba', INK, 2.6);

  // Archivist Workbench & Torn Ledger Folio
  box(ctx, 674, 356, 118, 16, '#995b31'); box(ctx, 684, 372, 14, 62, '#995b31'); box(ctx, 768, 372, 14, 62, '#995b31');
  poly(ctx, [[690, 354], [776, 354], [768, 326], [698, 326]], '#fff9ec');
  if (!state.inventory.includes('folio')) {
    box(ctx, 730, 326, 7, 34, '#277952', null);
    ctx.strokeStyle = '#22549e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(742, 336); ctx.lineTo(762, 336); ctx.moveTo(742, 344); ctx.lineTo(760, 344); ctx.stroke();
  }

  // Upper arch to Glaze Scriptorium + lower stairs to Kiln
  const scGlow = ctx.createLinearGradient(1000, 170, 1140, 350);
  scGlow.addColorStop(0, '#9bd0f5'); scGlow.addColorStop(1, '#f4c77b');
  archPortal(ctx, 1070, 352, 64, 232, scGlow, 'SCRIPTORIUM', 146);
  for (let i = 0; i < 4; i++) box(ctx, 1014 + i * 8, 332 - i * 16, 104 - i * 12, 12, '#e7c38a', INK, 2);

  pill(ctx, 1062, 372, 154, 96, 10, '#b44b2a', INK, 2.5);
  for (let i = 0; i < 4; i++) box(ctx, 1074, 384 + i * 19, 130, 16, i % 2 === 0 ? '#d89c68' : '#c07e4a', INK, 2);
  signPlaque(ctx, 1139, 354, 114, 'KILN STAIRS');
}

function paintScriptoriumScene(ctx, state, time) {
  // Vaulted sunlit cobalt-and-ochre Scriptorium with cedar sun-shutter louver, cipher desk, and apothecary cabinet
  const wall = ctx.createLinearGradient(0, 0, 0, 434);
  wall.addColorStop(0, '#e9c890'); wall.addColorStop(0.55, '#f5e1b6'); wall.addColorStop(1, '#ecd09b');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, 1280, 434);

  // Arched vault ribs & cobalt azulejo frieze
  ctx.strokeStyle = '#8b5e36'; ctx.lineWidth = 4.5;
  for (const ax of [240, 640, 1040]) { ctx.beginPath(); ctx.arc(ax, 434, 310, Math.PI, 0); ctx.stroke(); }
  drawCobaltTileBand(ctx, 0, 74, 1280, 22);

  // Sunlit arched window + Cedar Louver Shutter (interactive!)
  const winSky = ctx.createLinearGradient(250, 130, 250, 320);
  winSky.addColorStop(0, '#5ea8df'); winSky.addColorStop(1, '#fff1c4');
  archPortal(ctx, 326, 320, 72, 204, winSky, null, 0, 2.8);
  // Distant emerald cypress tops framed in window
  oval(ctx, 296, 292, 14, 34, '#2b7a4b', INK, 1.8);
  oval(ctx, 354, 286, 16, 40, '#247850', INK, 1.8);

  if (state.flags.shutterOpen) {
    // Open cedar shutters swung outward + dramatic golden Raking Sunlight shaft across Cipher Desk!
    box(ctx, 212, 180, 38, 140, '#99552d', INK, 2.4);
    box(ctx, 402, 180, 38, 140, '#99552d', INK, 2.4);
    poly(ctx, [[262, 198], [396, 198], [678, 428], [452, 428]], 'rgba(255, 232, 140, 0.34)', null);
  } else {
    // Closed louvered cedar blinds with thin sunlit slats
    box(ctx, 260, 198, 132, 122, '#8b4d27', INK, 2.4);
    for (let sy = 212; sy <= 306; sy += 16) box(ctx, 268, sy, 116, 4, '#ffe9a8', null);
  }
  signPlaque(ctx, 326, 108, 114, state.flags.shutterOpen ? 'SHUTTER OPEN' : 'SUN SHUTTER');

  // Checkered cobalt-and-limestone Scriptorium floor
  drawCheckeredPlaza(ctx, 430, 720, '#f3dfb4', 'rgba(34, 84, 158, 0.16)');

  // Left Exit: Conservatory Door
  archPortal(ctx, 110, 434, 62, 266, '#9fe0b0', 'CONSERVATORY', 182);

  // Centerpiece: Cobalt Cipher Ledger Drafting Desk
  box(ctx, 464, 356, 186, 18, '#7e4424', INK, 2.6);
  box(ctx, 478, 374, 18, 62, '#6c381c', INK, 2.4); box(ctx, 616, 374, 18, 62, '#6c381c', INK, 2.4);
  poly(ctx, [[478, 356], [634, 356], [622, 314], [490, 314]], '#fff9ec', INK, 2.4);
  // Blue ledger ink columns + golden raking-light cipher watermark when shutter open/decoded!
  ctx.strokeStyle = '#22549e'; ctx.lineWidth = 2;
  for (const ly of [324, 334, 344]) {
    ctx.beginPath(); ctx.moveTo(500, ly); ctx.lineTo(548, ly); ctx.moveTo(564, ly); ctx.lineTo(612, ly); ctx.stroke();
  }
  if (state.flags.shutterOpen) {
    const glow = 0.65 + Math.sin(time * 4.5) * 0.25;
    ctx.fillStyle = state.flags.cipherDecoded ? '#e59f24' : `rgba(235,175,54,${glow})`;
    ctx.font = '900 13px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.flags.cipherDecoded ? 'HIGH · LOW · MID' : '☀ CIPHER GRID ☀', 556, 304);
  }
  // Brass inkwell & crimson seal weight
  box(ctx, 624, 336, 16, 20, '#22549e', INK, 2);
  oval(ctx, 488, 344, 8, 5, '#c43b59', INK, 1.8);

  // Saffron Solvent Apothecary Cabinet
  box(ctx, 692, 238, 120, 194, '#8b4d27', INK, 2.6);
  box(ctx, 702, 248, 100, 174, '#4e2e1d', INK, 2);
  for (const sy of [292, 340, 388]) box(ctx, 702, sy, 100, 8, '#a66235', INK, 1.8);
  const jars = [[716, 266, '#2456a4'], [742, 262, '#c85a32'], [770, 266, '#277952'], [716, 314, '#d88a28'], [772, 314, '#2456a4']];
  for (const [jx, jy, col] of jars) pill(ctx, jx, jy, 18, 26, 4, col, INK, 1.8);
  if (!state.inventory.includes('saffronOil')) {
    // Glowing golden Saffron Solvent vial on center shelf
    pill(ctx, 744, 310, 20, 30, 5, '#f5ba38', INK, 2.2);
    oval(ctx, 754, 322, 4, 4, '#fffbe0', null);
  }
  signPlaque(ctx, 752, 208, 108, 'SOLVENTS');

  // Right Exit: Golden Stairs to Bell-Tower Loggia
  const lgGlow = ctx.createLinearGradient(1040, 196, 1200, 420);
  lgGlow.addColorStop(0, '#ffd485'); lgGlow.addColorStop(1, '#f4a35d');
  archPortal(ctx, 1126, 434, 78, 272, lgGlow, 'TO LOGGIA', 172);
  for (let i = 0; i < 5; i++) box(ctx, 1058 + i * 8, 412 - i * 20, 134 - i * 14, 15, '#e7c38a', INK, 2);
}

function paintCisternScene(ctx, state, time) {
  // Luminous turquoise Mediterranean Rainwater Cistern vaulted aqueduct
  const wall = ctx.createLinearGradient(0, 0, 0, 438);
  wall.addColorStop(0, '#4f9aa8'); wall.addColorStop(0.55, '#86c5c8'); wall.addColorStop(1, '#d6e3cc');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, 1280, 438);

  // Vaulted limestone aqueduct arches & animated caustic light bands
  for (const ax of [190, 540, 890, 1180]) {
    ctx.strokeStyle = '#2d5c69'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(ax, 438, 240, Math.PI, 0); ctx.stroke();
  }
  // Overhead courtyard sun-grate shaft pouring down into the cistern
  poly(ctx, [[540, 0], [720, 0], [830, 440], [490, 440]], 'rgba(220, 255, 248, 0.24)', null);
  for (let i = 0; i < 6; i++) {
    const cx = 240 + i * 165 + Math.sin(time * 2.2 + i) * 14;
    oval(ctx, cx, 130 + (i % 2) * 32, 46, 8, 'rgba(224,255,252,0.22)', null);
  }

  // Flagstone walkway with turquoise tile trim
  drawCheckeredPlaza(ctx, 434, 720, '#d9d4b8', 'rgba(42, 138, 152, 0.2)', '#bfd1c2');
  drawCobaltTileBand(ctx, 0, 326, 1280, 18);

  // Left Exit: Sunlit Courtyard Steps
  archPortal(ctx, 114, 436, 62, 266, '#f8e6bd', 'COURTYARD', 176);
  for (let i = 0; i < 4; i++) box(ctx, 64, 412 - i * 20, 100, 16, '#e4c794', INK, 2);

  // Carved Aqueduct Relief Frieze (SUN=HIGH, WAVE=LOW, CLAY=MID visual clue!)
  pill(ctx, 218, 192, 192, 116, 10, '#f3e3c2', INK, 2.6);
  const glyphs = [
    { x: 256, label: 'SUN', lvl: 'HIGH', cy: 224, col: '#f0b63a' },
    { x: 314, label: 'WAVE', lvl: 'LOW', cy: 266, col: '#2c8fa8' },
    { x: 372, label: 'CLAY', lvl: 'MID', cy: 245, col: '#c85a32' },
  ];
  for (const g of glyphs) {
    box(ctx, g.x - 18, 206, 36, 74, '#e5d0a4', INK, 1.8);
    oval(ctx, g.x, g.cy, 11, 11, g.col, INK, 2);
    ctx.fillStyle = INK; ctx.font = '800 10px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(g.label, g.x, 296);
  }

  // Brass Sluice Pressure Valve Manifold (3 live wheels!)
  pill(ctx, 444, 244, 168, 162, 12, '#7b4d32', INK, 2.6);
  box(ctx, 456, 276, 144, 14, '#d49a3c', INK, 2.2);
  const vals = state.flags.sluiceValves;
  const vCols = { LOW: '#3aa7b6', MID: '#e7b95c', HIGH: '#cf633a' };
  const vNames = ['SUN', 'WAVE', 'CLAY'];
  for (let i = 0; i < 3; i++) {
    const vx = 480 + i * 48;
    const vy = 328;
    oval(ctx, vx, vy, 20, 20, vCols[vals[i]] ?? '#e7b95c', INK, 2.4);
    oval(ctx, vx, vy, 7, 7, '#fbf2de', INK, 2);
    ctx.fillStyle = '#fff5dc'; ctx.font = '800 10px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(vNames[i], vx, 266);
    ctx.fillText(vals[i], vx, 372);
  }

  // Turquoise Runoff Basin (full water vs. drained floor with Bronze Flue Pin!)
  pill(ctx, 636, 344, 180, 92, 14, '#2456a4', INK, 2.6);
  if (state.flags.cisternDrained) {
    pill(ctx, 648, 356, 156, 68, 10, '#d8cba4', INK, 2.2);
    if (!state.inventory.includes('flueKey')) {
      // Gleaming Bronze Flue Pin revealed on drained tiles!
      oval(ctx, 720, 390, 12, 12, '#e5b14a', INK, 2.2);
      box(ctx, 728, 386, 26, 8, '#d49a3c', INK, 2);
    }
  } else {
    pill(ctx, 648, 356, 156, 68, 10, '#2aa3b0', INK, 2.2);
    const rw = (time * 18) % 28;
    oval(ctx, 726, 390, 22 + rw, 6 + rw * 0.14, null, '#d8f9fc', 2);
    // Faint submerged bronze glint
    oval(ctx, 730, 394, 5, 5, 'rgba(255,220,120,0.65)', null);
  }

  // Right Exit: Iron Grate Conduit to Kiln Chamber
  archPortal(ctx, 1132, 436, 68, 286, '#9d4324', 'KILN FLUE', 194);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  for (const gx of [1096, 1132, 1168]) { ctx.beginPath(); ctx.moveTo(gx, 224); ctx.lineTo(gx, 436); ctx.stroke(); }
}

function paintKilnScene(ctx, state, time) {
  const wall = ctx.createLinearGradient(0, 0, 0, 440);
  wall.addColorStop(0, '#d88251'); wall.addColorStop(0.5, '#ecb177'); wall.addColorStop(1, '#f6d49f');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, 1280, 440);

  ctx.strokeStyle = '#6c3821'; ctx.lineWidth = 4;
  for (const ax of [180, 640, 1100]) { ctx.beginPath(); ctx.arc(ax, 440, 340, Math.PI, 0); ctx.stroke(); }
  poly(ctx, [[220, 0], [430, 0], [660, 480], [340, 480]], 'rgba(255,245,198,0.36)', null);

  box(ctx, 584, 152, 126, 46, '#3b241c', INK, 2.2);
  ctx.font = '800 12px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff4d4'; ctx.fillText('COBALT CURVE', 647, 170);
  ctx.fillStyle = '#7ec8ff'; ctx.fillText('840 · 980 · 1120°C', 647, 188);

  drawCheckeredPlaza(ctx, 434, 720, '#e8c48d', 'rgba(180, 75, 42, 0.16)');
  archPortal(ctx, 108, 438, 60, 266, '#f9e9c4', 'COURTYARD', 184);

  // Stacked Glazed Amphorae Rack
  box(ctx, 212, 266, 154, 14, '#8b4d27'); box(ctx, 212, 352, 154, 14, '#8b4d27');
  box(ctx, 218, 266, 12, 170, '#8b4d27'); box(ctx, 348, 266, 12, 170, '#8b4d27');
  for (const [vx, vy, col] of [[252, 326, '#2456a4'], [298, 322, '#e4b86b'], [334, 328, '#2b6fc0'], [256, 412, '#2d68bd'], [312, 408, '#c85a32']]) {
    oval(ctx, vx, vy, 18, 24, col); box(ctx, vx - 7, vy - 31, 14, 12, col);
  }

  // Beehive Terracotta Kiln Dome
  ctx.fillStyle = '#cf633a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(410, 438); ctx.quadraticCurveTo(426, 124, 646, 118);
  ctx.quadraticCurveTo(868, 124, 984, 438); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(36,24,21,0.3)'; ctx.lineWidth = 1.8;
  for (let by = 178; by < 424; by += 34) { ctx.beginPath(); ctx.moveTo(440, by); ctx.lineTo(956, by); ctx.stroke(); }

  // Glowing Amber Firing Hearth + Charred Ash Trough
  const pulse = 0.88 + Math.sin(time * 4.5) * 0.12;
  const hearth = ctx.createRadialGradient(622, 394, 16, 622, 384, 98);
  hearth.addColorStop(0, `rgba(255,244,174,${pulse})`); hearth.addColorStop(0.45, '#f29f38');
  hearth.addColorStop(0.85, '#b84220'); hearth.addColorStop(1, '#4c2015');
  archPortal(ctx, 622, 438, 74, 356, hearth, null, 0, 3);
  for (let i = 0; i < 6; i++) {
    oval(ctx, 576 + ((i * 21 + Math.sin(time * 2 + i) * 10) % 92), 426 - ((time * 28 + i * 26) % 90), 2.5, 2.5, '#fff3b8', null);
  }
  pill(ctx, 572, 424, 108, 18, 4, '#5e4b44', INK, 2);
  oval(ctx, 616, 432, 7, 4, '#2b68bd', null); oval(ctx, 642, 433, 6, 3, '#c85a32', null);

  // Brass Firing Temperature Dial
  oval(ctx, 496, 294, 46, 46, '#e4b34c', INK, 2.6);
  oval(ctx, 496, 294, 36, 36, '#fbf2de', INK, 2.4);
  const ang = { 840: -2.25, 980: -1.57, 1120: -0.82 }[state.flags.kilnTemp] ?? -2.25;
  ctx.strokeStyle = '#c83e2b'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(496, 294); ctx.lineTo(496 + Math.cos(ang) * 29, 294 + Math.sin(ang) * 29); ctx.stroke();
  oval(ctx, 496, 294, 5, 5, INK, null);
  ctx.fillStyle = INK; ctx.font = '800 11px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`${state.flags.kilnTemp}°C`, 496, 318);

  // Soot-Stained Damper Wheel (shows gleaming Bronze Flue Pin once inserted!)
  oval(ctx, 756, 310, 42, 42, null, INK, 4);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 4;
    ctx.beginPath(); ctx.moveTo(756 - Math.cos(a) * 40, 310 - Math.sin(a) * 40);
    ctx.lineTo(756 + Math.cos(a) * 40, 310 + Math.sin(a) * 40); ctx.stroke();
  }
  oval(ctx, 756, 310, 11, 11, state.flags.fluePinInserted ? '#f5ca63' : '#6f5c52', INK, 2.4);
  if (state.flags.fluePinInserted) oval(ctx, 756, 310, 4.5, 4.5, '#3aa7b6', null);

  // Hidden Brick Flue Recess
  pill(ctx, 852, 278, 98, 92, 8, state.flags.recessUnlocked ? '#3a2219' : '#b7522e', INK, 2.6);
  if (state.flags.recessUnlocked) {
    box(ctx, 948, 278, 16, 92, '#d49a3c');
    if (!state.flags.stampCollected) {
      oval(ctx, 901, 344, 22, 10, '#f5ca63');
      pill(ctx, 892, 312, 18, 28, 7, '#f5ca63');
      oval(ctx, 901, 320, 5, 5, '#2456a4', null);
    }
  } else {
    box(ctx, 862, 318, 78, 12, '#4e413b');
  }

  // Right Exit: Conservatory Stairs
  archPortal(ctx, 1140, 438, 60, 276, '#9fe0b0', 'CONSERVATORY', 184);
  for (let i = 0; i < 4; i++) box(ctx, 1088, 412 - i * 20, 104, 16, '#e7c38a', INK, 2);
}

function paintLoggiaScene(ctx, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#5a94c9'); sky.addColorStop(0.45, '#f0b673');
  sky.addColorStop(0.85, '#ffd78d'); sky.addColorStop(1, '#ffeec2');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 320);
  oval(ctx, 640, 212, 46, 46, '#fff5cf', null);

  const bay = ctx.createLinearGradient(0, 232, 0, 344);
  bay.addColorStop(0, '#3aa7b6'); bay.addColorStop(1, '#246b94');
  ctx.fillStyle = bay; ctx.fillRect(0, 232, 1280, 114);

  ctx.fillStyle = '#6da6a1'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(190, 234); ctx.quadraticCurveTo(320, 196, 470, 234);
  ctx.moveTo(810, 234); ctx.quadraticCurveTo(960, 188, 1110, 234);
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = 'rgba(255,243,194,0.72)';
  for (let i = 0; i < 5; i++) {
    const w = 68 - i * 10 + Math.sin(time * 2 + i) * 4;
    ctx.fillRect(640 - w / 2, 242 + i * 12, w, 4);
  }
  for (const [sx, sy] of [[420, 258], [892, 266]]) poly(ctx, [[sx, sy], [sx + 10, sy - 24], [sx + 18, sy]], '#fff9eb', INK, 1.6);
  for (const [rx, ry, rw, rh] of [[130, 294, 180, 48], [320, 306, 150, 44], [770, 300, 168, 48], [948, 286, 190, 52]]) {
    drawTerracottaRoof(ctx, rx, ry, rw, rh, 2);
  }

  box(ctx, -4, -2, 1288, 76, '#f5dbb0', INK, 2.6);
  drawCobaltTileBand(ctx, 0, 54, 1280, 20);
  for (const cx of [186, 412, 728, 1144]) {
    box(ctx, cx, 74, 34, 344, '#f1d29f', INK, 2.6);
    box(ctx, cx + 22, 74, 12, 344, 'rgba(130,82,54,0.2)', null);
  }
  box(ctx, 174, 356, 984, 62, '#ecd09e', INK, 2.6);
  for (let bx = 204; bx < 1134; bx += 42) box(ctx, bx, 372, 16, 32, '#2456a4', INK, 2);

  drawCheckeredPlaza(ctx, 418, 720, '#f4d39d', 'rgba(200, 90, 50, 0.16)');
  for (const cx of [186, 412, 728, 1144]) {
    poly(ctx, [[cx, 418], [cx + 34, 418], [cx + 120, 520], [cx + 80, 520]], 'rgba(66,40,78,0.14)', null);
  }

  // Left Exit: Scriptorium Stairs
  archPortal(ctx, 112, 424, 60, 268, '#b9dcf0', 'SCRIPTORIUM', 188);

  // Hanging Bronze Guild Vespers Bell
  ctx.save();
  ctx.translate(304, 118); ctx.rotate(Math.sin(time * 1.8) * 0.04);
  box(ctx, -38, -8, 76, 16, '#7e4826', INK, 2.6);
  ctx.fillStyle = '#d49a3c'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-26, 10); ctx.quadraticCurveTo(-30, 62, -44, 88);
  ctx.lineTo(44, 88); ctx.quadraticCurveTo(30, 62, 26, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  oval(ctx, 0, 92, 9, 9, '#8b5c22', INK, 2.4);
  ctx.restore();

  // Centerpiece: Restored Sun-Tile Mosaic
  box(ctx, 498, 366, 164, 58, '#ecd09e', INK, 2.8);
  pill(ctx, 476, 210, 208, 162, 12, '#fbf2de', INK, 2.8);
  box(ctx, 490, 224, 180, 134, '#22549e', INK, 2.6);
  const mcx = 580; const mcy = 291;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    poly(ctx, [
      [mcx + Math.cos(a - 0.14) * 24, mcy + Math.sin(a - 0.14) * 24],
      [mcx + Math.cos(a) * 60, mcy + Math.sin(a) * 60],
      [mcx + Math.cos(a + 0.14) * 24, mcy + Math.sin(a + 0.14) * 24],
    ], i % 2 === 0 ? '#f0be52' : '#d6653b', INK, 2);
  }
  oval(ctx, mcx, mcy, 25, 25, '#f8d778', INK, 2.6);
  oval(ctx, mcx, mcy, 9, 9, '#2456a4', null);
  drawBougainvilleaCluster(ctx, 1188, 146, 14, 11);
}

export function renderKilnDialCanvas(canvas, selectedTemp, unlocked) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width; const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createRadialGradient(w / 2, h * 0.72, 16, w / 2, h * 0.68, 135);
  bg.addColorStop(0, unlocked ? '#499f73' : '#7b3922'); bg.addColorStop(1, '#2b1a14');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

  const cx = w / 2; const cy = h - 30; const r = 104;
  ctx.strokeStyle = '#e5b14a'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();

  for (const [s, e, col] of [[1.08, 1.36, '#e4b86b'], [1.36, 1.64, '#cf633a'], [1.64, 1.92, '#2b68bd']]) {
    ctx.strokeStyle = col; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r - 13, Math.PI * s, Math.PI * e); ctx.stroke();
  }
  const marks = [
    { temp: 840, angle: Math.PI * 1.22, label: '840°C' },
    { temp: 980, angle: Math.PI * 1.5, label: '980°C' },
    { temp: 1120, angle: Math.PI * 1.78, label: '1120°C' },
  ];
  ctx.font = '900 13px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  for (const m of marks) {
    ctx.fillStyle = selectedTemp === m.temp ? '#fff8d4' : '#e7cfa2';
    ctx.fillText(m.label, cx + Math.cos(m.angle) * (r - 36), cy + Math.sin(m.angle) * (r - 36) + 4);
  }
  const active = marks.find((m) => m.temp === selectedTemp) ?? marks[0];
  ctx.strokeStyle = '#ffdf88'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(active.angle) * (r - 20), cy + Math.sin(active.angle) * (r - 20)); ctx.stroke();
  oval(ctx, cx, cy, 13, 13, '#e5b14a', INK, 2.5);
}

export function renderSluiceGaugeCanvas(canvas, valves, drained) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width; const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = drained ? '#1e525c' : '#183c4c';
  ctx.fillRect(0, 0, w, h);

  const labels = ['SUN', 'WAVE', 'CLAY'];
  const heightMap = { LOW: 34, MID: 68, HIGH: 102 };
  const colMap = { LOW: '#3aa7b6', MID: '#e7b95c', HIGH: '#cf633a' };
  for (let i = 0; i < 3; i++) {
    const x = 36 + i * 76;
    box(ctx, x, 24, 34, 108, '#28201d', '#e5b14a', 2);
    const fillH = heightMap[valves[i]] ?? 34;
    box(ctx, x + 3, 130 - fillH, 28, fillH - 2, colMap[valves[i]] ?? '#3aa7b6', null);
    ctx.fillStyle = '#fff5dc'; ctx.font = '800 11px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(labels[i], x + 17, 16);
    ctx.fillText(valves[i], x + 17, 148);
  }
}
