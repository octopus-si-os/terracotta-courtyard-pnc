// Sun-drenched Mediterranean Ligne-Claire & Gouache background painter for all 4 scenes + Brass Kiln Dial.

const INK = '#241815';

let cachedPaperPattern = null;

function getPaperPattern(ctx) {
  if (cachedPaperPattern) return cachedPaperPattern;
  const tile = document.createElement('canvas');
  tile.width = 96;
  tile.height = 96;
  const tctx = tile.getContext('2d');
  tctx.clearRect(0, 0, 96, 96);
  let s = 1337;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const x = rand() * 96;
    const y = rand() * 96;
    const a = 0.02 + rand() * 0.03;
    tctx.fillStyle = rand() > 0.5 ? `rgba(255,248,225,${a})` : `rgba(82,54,32,${a})`;
    tctx.fillRect(x, y, 2, 2);
  }
  cachedPaperPattern = ctx.createPattern(tile, 'repeat');
  return cachedPaperPattern;
}

function drawTerracottaRoof(ctx, x, y, w, h, rows = 3) {
  ctx.save();
  ctx.fillStyle = '#cf633a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + h);
  ctx.lineTo(x + 18, y);
  ctx.lineTo(x + w - 18, y);
  ctx.lineTo(x + w + 10, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const cols = Math.max(4, Math.floor(w / 28));
  for (let r = 0; r < rows; r++) {
    const ry = y + (r + 1) * (h / rows);
    ctx.strokeStyle = 'rgba(36,24,21,0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 2, ry);
    ctx.lineTo(x + w + 2, ry);
    ctx.stroke();
  }
  for (let c = 1; c < cols; c++) {
    const t = c / cols;
    const tx = x + 16 + t * (w - 32);
    const bx = x - 6 + t * (w + 12);
    ctx.strokeStyle = 'rgba(36,24,21,0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tx, y);
    ctx.lineTo(bx, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCheckeredPlaza(ctx, topY, botY, lightCol, accentCol) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, topY, 0, botY);
  grad.addColorStop(0, lightCol);
  grad.addColorStop(1, '#dfc08d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, topY, 1280, botY - topY);

  // Perspective flagstones
  const rows = 7;
  const cols = 14;
  for (let r = 0; r < rows; r++) {
    const t0 = r / rows;
    const t1 = (r + 1) / rows;
    const y0 = topY + Math.pow(t0, 1.18) * (botY - topY);
    const y1 = topY + Math.pow(t1, 1.18) * (botY - topY);
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 === 0) continue;
      const spread0 = 0.84 + t0 * 0.34;
      const spread1 = 0.84 + t1 * 0.34;
      const x0a = 640 + ((c / cols - 0.5) * 1280) * spread0;
      const x0b = 640 + (((c + 1) / cols - 0.5) * 1280) * spread0;
      const x1a = 640 + ((c / cols - 0.5) * 1280) * spread1;
      const x1b = 640 + (((c + 1) / cols - 0.5) * 1280) * spread1;
      ctx.fillStyle = accentCol;
      ctx.beginPath();
      ctx.moveTo(x0a, y0);
      ctx.lineTo(x0b, y0);
      ctx.lineTo(x1b, y1);
      ctx.lineTo(x1a, y1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(36, 24, 21, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.lineTo(1280, y0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCobaltTileBand(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(x, y, w, h);
  const step = h;
  for (let tx = x; tx < x + w; tx += step) {
    ctx.fillStyle = '#2456a4';
    ctx.beginPath();
    ctx.moveTo(tx + step / 2, y + 3);
    ctx.lineTo(tx + step - 3, y + step / 2);
    ctx.lineTo(tx + step / 2, y + step - 3);
    ctx.lineTo(tx + 3, y + step / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e7b95c';
    ctx.beginPath();
    ctx.arc(tx + step / 2, y + step / 2, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function drawBougainvilleaCluster(ctx, cx, cy, count, seed = 1) {
  ctx.save();
  let s = seed * 997;
  const rnd = () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < count; i++) {
    const ox = (rnd() - 0.5) * 145;
    const oy = (rnd() - 0.5) * 78;
    const rad = 11 + rnd() * 11;
    ctx.fillStyle = i % 3 === 0 ? '#2b7a4b' : i % 2 === 0 ? '#ca3169' : '#e6588c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawHoverOutline(ctx, hoveredHotspot, time) {
  if (!hoveredHotspot) return;
  const r = hoveredHotspot.rect;
  const pulse = 0.72 + Math.sin(time * 5) * 0.25;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 245, 200, ${pulse})`;
  ctx.lineWidth = 4.5;
  ctx.setLineDash([10, 6]);
  ctx.beginPath();
  ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
  ctx.stroke();

  ctx.strokeStyle = '#22549e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
  ctx.stroke();
  ctx.restore();
}

export function renderSceneBackground(ctx, sceneId, state, hoveredHotspot, time) {
  if (sceneId === 'courtyard') {
    paintCourtyardScene(ctx, state, time);
  } else if (sceneId === 'conservatory') {
    paintConservatoryScene(ctx, state, time);
  } else if (sceneId === 'kiln') {
    paintKilnScene(ctx, state, time);
  } else {
    paintLoggiaScene(ctx, state, time);
  }

  drawHoverOutline(ctx, hoveredHotspot, time);

  // Subtle gouache paper texture unifying the entire canvas
  ctx.save();
  ctx.fillStyle = getPaperPattern(ctx);
  ctx.fillRect(0, 0, 1280, 720);
  ctx.restore();
}

function paintCourtyardScene(ctx, state, time) {
  // 1. Radiant Mediterranean Morning Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 290);
  sky.addColorStop(0, '#5ea8df');
  sky.addColorStop(0.55, '#9ed1ee');
  sky.addColorStop(1, '#faecc8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 310);

  // Soft sunlit cumulus clouds
  ctx.fillStyle = '#fff9eb';
  for (const [cx, cy, rx, ry] of [
    [290, 88, 92, 26],
    [350, 76, 62, 22],
    [830, 72, 110, 28],
    [910, 84, 70, 20],
  ]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant cypress trees & terracotta bell-tower ridge
  ctx.fillStyle = '#2f6e52';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  for (const [tx, th] of [[420, 108], [462, 86], [855, 116], [898, 92]]) {
    ctx.beginPath();
    ctx.ellipse(tx, 206 - th / 2, 14, th / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#e7c38a';
  ctx.fillRect(580, 72, 86, 130);
  ctx.strokeRect(580, 72, 86, 130);
  drawTerracottaRoof(ctx, 574, 46, 98, 30, 2);
  // Bell arch silhouette on distant tower
  ctx.fillStyle = '#485b7c';
  ctx.beginPath();
  ctx.arc(623, 118, 17, Math.PI, 0);
  ctx.lineTo(640, 152);
  ctx.lineTo(606, 152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Courtyard Limestone Architecture (Left Kiln Wing, Center Arcade, Right Conservatory Wall)
  ctx.fillStyle = '#f5dfb6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.fillRect(0, 168, 1280, 254);
  ctx.strokeRect(-4, 168, 1288, 254);

  // Diagonal morning sunbeam highlight across upper courtyard wall
  ctx.fillStyle = 'rgba(255, 249, 222, 0.42)';
  ctx.beginPath();
  ctx.moveTo(310, 168);
  ctx.lineTo(940, 168);
  ctx.lineTo(1160, 422);
  ctx.lineTo(520, 422);
  ctx.closePath();
  ctx.fill();

  // Terracotta tiled eaves flanking both wings
  drawTerracottaRoof(ctx, -6, 122, 390, 52, 3);
  drawTerracottaRoof(ctx, 886, 122, 404, 52, 3);

  // Majolica cobalt tile frieze running across the courtyard wall
  drawCobaltTileBand(ctx, 376, 198, 514, 24);

  // Receding sunlit limestone wall alcoves & ceramic showcase plates
  ctx.save();
  for (const ax of [424, 536, 752, 864]) {
    ctx.fillStyle = '#e6c58e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(ax, 272, 34, Math.PI, 0);
    ctx.lineTo(ax + 34, 342);
    ctx.lineTo(ax - 34, 342);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Mounted majolica sunburst ceramic plate inside each niche
    ctx.fillStyle = ax % 2 === 0 ? '#255fb0' : '#cf633a';
    ctx.beginPath();
    ctx.arc(ax, 286, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5d276';
    ctx.beginPath();
    ctx.arc(ax, 286, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Perspective Sunlit Flagstone Floor
  drawCheckeredPlaza(ctx, 422, 720, '#f3dcb0', 'rgba(36, 86, 164, 0.14)');

  // Diagonal sunlit building cast shadow on left plaza
  ctx.fillStyle = 'rgba(58, 43, 84, 0.17)';
  ctx.beginPath();
  ctx.moveTo(0, 422);
  ctx.lineTo(318, 422);
  ctx.lineTo(190, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();

  // 4. Hotspot 1: Left Terracotta Kiln Arch
  ctx.save();
  ctx.fillStyle = '#c85a32';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(64, 432);
  ctx.lineTo(64, 286);
  ctx.arc(152, 286, 88, Math.PI, 0);
  ctx.lineTo(240, 432);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm glowing kiln interior
  const kilnGlow = ctx.createRadialGradient(152, 354, 14, 152, 344, 86);
  kilnGlow.addColorStop(0, '#f7b24a');
  kilnGlow.addColorStop(0.55, '#9d4324');
  kilnGlow.addColorStop(1, '#3b211a');
  ctx.fillStyle = kilnGlow;
  ctx.beginPath();
  ctx.moveTo(86, 432);
  ctx.lineTo(86, 294);
  ctx.arc(152, 294, 66, Math.PI, 0);
  ctx.lineTo(218, 432);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iron kiln bars + plaque
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  for (const bx of [118, 152, 186]) {
    ctx.beginPath();
    ctx.moveTo(bx, 232);
    ctx.lineTo(bx, 432);
    ctx.stroke();
  }
  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(108, 184, 88, 24);
  ctx.strokeRect(108, 184, 88, 24);
  ctx.fillStyle = INK;
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KILN ARCH', 152, 200);
  ctx.restore();

  // 5. Hotspot 2: Glaze Ledger Stand
  ctx.save();
  ctx.fillStyle = '#8b4d27';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.fillRect(298, 356, 16, 78);
  ctx.strokeRect(298, 356, 16, 78);
  ctx.fillRect(276, 424, 60, 12);
  ctx.strokeRect(276, 424, 60, 12);
  // Slanted lectern top + receipt sheet
  ctx.beginPath();
  ctx.moveTo(256, 346);
  ctx.lineTo(354, 324);
  ctx.lineTo(360, 358);
  ctx.lineTo(262, 376);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff9ec';
  ctx.beginPath();
  ctx.moveTo(270, 348);
  ctx.lineTo(342, 332);
  ctx.lineTo(346, 356);
  ctx.lineTo(274, 370);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Torn crimson ribbon dangling from ledger
  ctx.fillStyle = '#c43b59';
  ctx.fillRect(326, 354, 8, 22);
  ctx.strokeRect(326, 354, 8, 22);
  ctx.restore();

  // 6. FOCAL POINT (Hotspot 3): Ornate Cobalt-and-Ochre Tiered Fountain + Cistern Grate
  ctx.save();
  // Octagonal tiled fountain basin
  ctx.fillStyle = '#2456a4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(530, 346, 228, 76, 14);
  ctx.fill();
  ctx.stroke();

  // Ochre limestone rim
  ctx.fillStyle = '#f5dfb6';
  ctx.beginPath();
  ctx.ellipse(644, 348, 118, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sparkling turquoise water surface
  ctx.fillStyle = '#38a6b5';
  ctx.beginPath();
  ctx.ellipse(644, 348, 102, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Animated water ripples
  ctx.strokeStyle = '#d8f9fc';
  ctx.lineWidth = 2;
  const rip = (time * 16) % 24;
  ctx.beginPath();
  ctx.ellipse(644, 348, 28 + rip, 5 + rip * 0.16, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Central pedestal & upper sun-bowl
  ctx.fillStyle = '#e7c38a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.fillRect(630, 264, 28, 86);
  ctx.strokeRect(630, 264, 28, 86);
  ctx.fillStyle = '#2d68bd';
  ctx.beginPath();
  ctx.ellipse(644, 264, 52, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Finial sun orb
  ctx.fillStyle = '#e7b95c';
  ctx.beginPath();
  ctx.arc(644, 240, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Animated water arcs spouting from finial
  ctx.strokeStyle = '#d4f6fb';
  ctx.lineWidth = 3;
  for (const dir of [-1, 1]) {
    const wob = Math.sin(time * 5 + dir) * 2;
    ctx.beginPath();
    ctx.moveTo(644 + dir * 10, 248);
    ctx.quadraticCurveTo(644 + dir * 48, 248 + wob, 644 + dir * 66, 344);
    ctx.stroke();
  }

  // Front majolica tile diamonds on basin wall
  for (let tx = 548; tx <= 732; tx += 36) {
    ctx.fillStyle = '#e7b95c';
    ctx.beginPath();
    ctx.moveTo(tx, 372);
    ctx.lineTo(tx + 10, 386);
    ctx.lineTo(tx, 400);
    ctx.lineTo(tx - 10, 386);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Iron Cistern Grate on the front-left runoff with crimson/indigo Wax Seal glint!
  ctx.fillStyle = '#4a3d38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(616, 408, 56, 22, 4);
  ctx.fill();
  ctx.stroke();
  for (let gx = 626; gx <= 662; gx += 9) {
    ctx.beginPath();
    ctx.moveTo(gx, 408);
    ctx.lineTo(gx, 430);
    ctx.stroke();
  }
  if (!state.inventory.includes('waxSeal')) {
    ctx.fillStyle = '#d93d64';
    ctx.beginPath();
    ctx.arc(642, 419, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9d6';
    const glint = 0.5 + Math.sin(time * 6) * 0.5;
    ctx.globalAlpha = glint;
    ctx.beginPath();
    ctx.arc(642, 417, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // 7. Hotspot 4: Cracked Amphora Crate
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  // Wooden shipping crate
  ctx.fillStyle = '#c58749';
  ctx.fillRect(760, 396, 102, 54);
  ctx.strokeRect(760, 396, 102, 54);
  ctx.fillStyle = '#a86c36';
  ctx.fillRect(760, 414, 102, 16);
  ctx.strokeRect(760, 414, 102, 16);
  // Golden straw tuft
  ctx.fillStyle = '#f2cf70';
  ctx.beginPath();
  ctx.ellipse(811, 396, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Festival Cobalt Amphora sitting in crate
  ctx.fillStyle = '#255fb0';
  ctx.beginPath();
  ctx.ellipse(811, 376, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Amphora neck & twin handles
  ctx.fillStyle = '#3373c4';
  ctx.fillRect(799, 336, 24, 22);
  ctx.strokeRect(799, 336, 24, 22);
  ctx.beginPath();
  ctx.arc(788, 358, 12, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(834, 358, 12, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  // Unmistakable 840°C craze crack line!
  ctx.strokeStyle = '#fff2c9';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(800, 362);
  ctx.lineTo(814, 374);
  ctx.lineTo(805, 386);
  ctx.lineTo(820, 396);
  ctx.stroke();
  ctx.restore();

  // 8. Hotspot 6: Right Sunlit Botanical Conservatory Arch + Bougainvillea Pergola
  ctx.save();
  ctx.fillStyle = '#277952';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(1030, 434);
  ctx.lineTo(1030, 276);
  ctx.arc(1118, 276, 88, Math.PI, 0);
  ctx.lineTo(1206, 434);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Luminous emerald glass panes
  const glass = ctx.createLinearGradient(1040, 200, 1190, 420);
  glass.addColorStop(0, '#c6f0bd');
  glass.addColorStop(0.5, '#6ec385');
  glass.addColorStop(1, '#2b7d54');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(1048, 434);
  ctx.lineTo(1048, 282);
  ctx.arc(1118, 282, 70, Math.PI, 0);
  ctx.lineTo(1188, 434);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wrought-iron glass mullions
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(1118, 212);
  ctx.lineTo(1118, 434);
  ctx.moveTo(1048, 302);
  ctx.lineTo(1188, 302);
  ctx.moveTo(1048, 368);
  ctx.lineTo(1188, 368);
  ctx.stroke();

  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(1058, 174, 120, 24);
  ctx.strokeRect(1058, 174, 120, 24);
  ctx.fillStyle = INK;
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CONSERVATORY', 1118, 190);
  ctx.restore();

  // Bougainvillea Pergola crowning the right wall
  drawBougainvilleaCluster(ctx, 1085, 160, 22, 3);
  drawBougainvilleaCluster(ctx, 210, 152, 14, 7);
}

function paintConservatoryScene(ctx, state, time) {
  // 1. Sunlit Glasshouse Dome Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#8dd4b0');
  sky.addColorStop(0.5, '#d5efb9');
  sky.addColorStop(1, '#f7e5b4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 428);

  // Arched wrought-iron greenhouse ribs
  ctx.save();
  ctx.strokeStyle = '#244738';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 8; i++) {
    const x = i * 160;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 428);
    ctx.stroke();
  }
  for (const ry of [92, 186, 286]) {
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(1280, ry);
    ctx.stroke();
  }
  // Curved dome crown arch
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(640, 420, 610, Math.PI * 1.04, Math.PI * 1.96);
  ctx.stroke();
  ctx.restore();

  // Warm limestone dado wall + lush botanical canopy
  ctx.fillStyle = '#e9d3a3';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.fillRect(0, 336, 1280, 92);
  ctx.strokeRect(-4, 336, 1288, 92);

  // Hanging herb bundles & saffron foliage under dome
  ctx.save();
  for (const [bx, by, r] of [
    [188, 168, 52], [312, 122, 58], [486, 104, 62],
    [648, 96, 54], [792, 118, 56], [938, 146, 58],
  ]) {
    ctx.fillStyle = '#24784d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5ec272';
    ctx.beginPath();
    ctx.arc(bx - 12, by - 10, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    // Sunlit citrus fruit accents nestled in emerald canopy
    ctx.fillStyle = '#f2a922';
    ctx.beginPath();
    ctx.arc(bx + 12, by + 10, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Shelf of cobalt & amber glass pigment apothecary jars along dado wall
  for (const [jx, col] of [[218, '#2456a4'], [238, '#e5a432'], [446, '#2e8b57'], [464, '#c83c5b'], [814, '#2456a4'], [834, '#e5a432']]) {
    ctx.fillStyle = col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(jx, 306, 14, 28, 4);
    ctx.fill();
    ctx.stroke();
  }
  // Golden saffron blossoms
  for (const [fx, fy] of [[256, 326], [420, 318], [620, 316], [964, 324]]) {
    ctx.fillStyle = '#c85a32';
    ctx.strokeStyle = INK;
    ctx.fillRect(fx - 22, fy, 44, 28);
    ctx.strokeRect(fx - 22, fy, 44, 28);
    ctx.fillStyle = '#2d8455';
    ctx.beginPath();
    ctx.arc(fx, fy - 8, 22, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2b730';
    ctx.beginPath();
    ctx.arc(fx - 8, fy - 14, 5, 0, Math.PI * 2);
    ctx.arc(fx + 8, fy - 16, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Dramatic Slanted Golden Sunbeams pouring across glasshouse
  ctx.save();
  ctx.fillStyle = 'rgba(255, 245, 190, 0.28)';
  for (const sx of [210, 520, 820]) {
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 135, 0);
    ctx.lineTo(sx - 80, 480);
    ctx.lineTo(sx - 215, 480);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Floor: Emerald & Ochre Terracotta Tile Floor
  drawCheckeredPlaza(ctx, 428, 720, '#eed9ae', 'rgba(39, 121, 82, 0.16)');

  // Left Exit: Sunlit Courtyard Door
  ctx.save();
  ctx.fillStyle = '#f8e6bd';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(46, 434);
  ctx.lineTo(46, 266);
  ctx.arc(108, 266, 62, Math.PI, 0);
  ctx.lineTo(170, 434);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#74b8e6';
  ctx.fillRect(62, 232, 92, 68);
  ctx.fillStyle = '#d1693f';
  ctx.fillRect(62, 300, 92, 24);
  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(58, 184, 100, 24);
  ctx.strokeRect(58, 184, 100, 24);
  ctx.fillStyle = INK;
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COURTYARD', 108, 200);
  ctx.restore();

  // Hotspot: Steaming Indigo Vat
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.fillStyle = '#c25c35';
  ctx.beginPath();
  ctx.roundRect(262, 326, 138, 108, 18);
  ctx.fill();
  ctx.stroke();
  // Brass bands
  ctx.fillStyle = '#dfae4a';
  ctx.fillRect(260, 352, 142, 12);
  ctx.strokeRect(260, 352, 142, 12);
  ctx.fillRect(260, 392, 142, 12);
  ctx.strokeRect(260, 392, 142, 12);
  // Rich cobalt-indigo liquid surface
  ctx.fillStyle = '#1f4e99';
  ctx.beginPath();
  ctx.ellipse(331, 328, 66, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Animated pale-blue dye steam wisps
  ctx.strokeStyle = 'rgba(255, 250, 232, 0.72)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const sway = Math.sin(time * 2.4 + i * 1.7) * 8;
    ctx.beginPath();
    ctx.moveTo(300 + i * 30, 314);
    ctx.quadraticCurveTo(300 + i * 30 + sway, 286, 304 + i * 30 - sway, 260);
    ctx.stroke();
  }
  ctx.restore();

  // FOCAL POINT: Brass Pigment Press
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  // Heavy walnut & limestone press base
  ctx.fillStyle = '#7e4826';
  ctx.fillRect(488, 372, 138, 66);
  ctx.strokeRect(488, 372, 138, 66);
  // Brass twin uprights & arch frame
  ctx.fillStyle = '#e2ae48';
  ctx.fillRect(504, 274, 18, 98);
  ctx.strokeRect(504, 274, 18, 98);
  ctx.fillRect(592, 274, 18, 98);
  ctx.strokeRect(592, 274, 18, 98);
  ctx.fillRect(496, 260, 122, 20);
  ctx.strokeRect(496, 260, 122, 20);
  // Threaded screw & top wheel
  ctx.fillStyle = '#b98229';
  ctx.fillRect(550, 232, 14, 114);
  ctx.strokeRect(550, 232, 14, 114);
  ctx.fillStyle = '#e7b95c';
  ctx.beginPath();
  ctx.ellipse(557, 236, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Mortar crushing plate (shows cobalt chalk powder once tested!)
  ctx.fillStyle = state.flags.testedTemper ? '#2e68bc' : '#f2dfba';
  ctx.beginPath();
  ctx.ellipse(557, 366, 36, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Hotspot: Archivist Workbench & Torn Ledger Folio
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.fillStyle = '#995b31';
  ctx.fillRect(674, 356, 118, 16);
  ctx.strokeRect(674, 356, 118, 16);
  ctx.fillRect(684, 372, 14, 62);
  ctx.strokeRect(684, 372, 14, 62);
  ctx.fillRect(768, 372, 14, 62);
  ctx.strokeRect(768, 372, 14, 62);
  // Open leather ledger + torn cream folio
  ctx.fillStyle = '#fff9ec';
  ctx.beginPath();
  ctx.moveTo(690, 354);
  ctx.lineTo(776, 354);
  ctx.lineTo(768, 326);
  ctx.lineTo(698, 326);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!state.inventory.includes('folio')) {
    ctx.fillStyle = '#277952';
    ctx.fillRect(730, 326, 7, 34);
    ctx.strokeStyle = '#22549e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(742, 336);
    ctx.lineTo(762, 336);
    ctx.moveTo(742, 344);
    ctx.lineTo(760, 344);
    ctx.stroke();
  }
  ctx.restore();

  // Right Exits: Golden Loggia Stairs (upper) & Kiln Stairs (lower)
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  // Upper golden archway to Bell-Tower Loggia
  const loggiaGlow = ctx.createLinearGradient(1000, 170, 1140, 350);
  loggiaGlow.addColorStop(0, '#ffd485');
  loggiaGlow.addColorStop(1, '#f4a35d');
  ctx.fillStyle = loggiaGlow;
  ctx.beginPath();
  ctx.moveTo(1006, 352);
  ctx.lineTo(1006, 232);
  ctx.arc(1070, 232, 64, Math.PI, 0);
  ctx.lineTo(1134, 352);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Spiral steps
  ctx.fillStyle = '#e7c38a';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(1014 + i * 8, 332 - i * 16, 104 - i * 12, 12);
    ctx.strokeRect(1014 + i * 8, 332 - i * 16, 104 - i * 12, 12);
  }
  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(1018, 146, 104, 24);
  ctx.strokeRect(1018, 146, 104, 24);
  ctx.fillStyle = INK;
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TO LOGGIA', 1070, 162);

  // Lower stone staircase down to Kiln Chamber
  ctx.fillStyle = '#b44b2a';
  ctx.beginPath();
  ctx.roundRect(1062, 372, 154, 96, 10);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#d89c68' : '#c07e4a';
    ctx.fillRect(1074, 384 + i * 19, 130, 16);
    ctx.strokeRect(1074, 384 + i * 19, 130, 16);
  }
  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(1082, 354, 114, 22);
  ctx.strokeRect(1082, 354, 114, 22);
  ctx.fillStyle = INK;
  ctx.fillText('KILN STAIRS', 1139, 369);
  ctx.restore();
}

function paintKilnScene(ctx, state, time) {
  // 1. Warm Sunlit Vaulted Terracotta Chamber (high-key terracotta & golden clerestory shaft!)
  const wall = ctx.createLinearGradient(0, 0, 0, 440);
  wall.addColorStop(0, '#d88251');
  wall.addColorStop(0.5, '#ecb177');
  wall.addColorStop(1, '#f6d49f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 440);

  // Vaulted masonry ribs
  ctx.save();
  ctx.strokeStyle = '#6c3821';
  ctx.lineWidth = 4;
  for (const ax of [180, 640, 1100]) {
    ctx.beginPath();
    ctx.arc(ax, 440, 340, Math.PI, 0);
    ctx.stroke();
  }
  // Golden daylight shaft pouring from upper clerestory vent
  ctx.fillStyle = 'rgba(255, 245, 198, 0.36)';
  ctx.beginPath();
  ctx.moveTo(220, 0);
  ctx.lineTo(430, 0);
  ctx.lineTo(660, 480);
  ctx.lineTo(340, 480);
  ctx.closePath();
  ctx.fill();
  // Painted chalk firing-curve tally placard on kiln masonry
  ctx.fillStyle = '#3b241c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillRect(584, 152, 126, 46);
  ctx.strokeRect(584, 152, 126, 46);
  ctx.fillStyle = '#fff4d4';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COBALT CURVE', 647, 170);
  ctx.fillStyle = '#7ec8ff';
  ctx.fillText('840 · 980 · 1120°C', 647, 188);
  ctx.restore();

  // Warm Flagstone & Brick Kiln Floor
  drawCheckeredPlaza(ctx, 434, 720, '#e8c48d', 'rgba(180, 75, 42, 0.16)');

  // Left Exit: Sunlit Courtyard Arch
  ctx.save();
  ctx.fillStyle = '#f9e9c4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(48, 438);
  ctx.lineTo(48, 266);
  ctx.arc(108, 266, 60, Math.PI, 0);
  ctx.lineTo(168, 438);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(58, 184, 100, 24);
  ctx.strokeRect(58, 184, 100, 24);
  ctx.fillStyle = INK;
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COURTYARD', 108, 200);
  ctx.restore();

  // Hotspot: Stacked Glazed Amphorae Rack
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.fillStyle = '#8b4d27';
  ctx.fillRect(216, 266, 154, 14);
  ctx.strokeRect(216, 266, 154, 14);
  ctx.fillRect(216, 352, 154, 14);
  ctx.strokeRect(216, 352, 154, 14);
  ctx.fillRect(222, 266, 12, 170);
  ctx.strokeRect(222, 266, 12, 170);
  ctx.fillRect(352, 266, 12, 170);
  ctx.strokeRect(352, 266, 12, 170);
  // Authentic cobalt & ochre vitrified vessels
  for (const [vx, vy, col] of [
    [256, 326, '#2456a4'], [302, 322, '#e4b86b'], [338, 328, '#2b6fc0'],
    [260, 412, '#2d68bd'], [316, 408, '#c85a32'],
  ]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(vx, vy, 18, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(vx - 7, vy - 31, 14, 12);
    ctx.strokeRect(vx - 7, vy - 31, 14, 12);
  }
  ctx.restore();

  // FOCAL POINT: Beehive Terracotta Kiln Dome + Glowing Hearth + Brass Dial + Damper + Hidden Recess
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#cf633a';
  ctx.beginPath();
  ctx.moveTo(410, 438);
  ctx.quadraticCurveTo(426, 124, 646, 118);
  ctx.quadraticCurveTo(868, 124, 984, 438);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brick courses across kiln facade
  ctx.strokeStyle = 'rgba(36,24,21,0.32)';
  ctx.lineWidth = 1.8;
  for (let by = 178; by < 424; by += 34) {
    ctx.beginPath();
    ctx.moveTo(440, by);
    ctx.lineTo(956, by);
    ctx.stroke();
  }

  // Glowing Amber Firing Hearth Arch
  const pulse = 0.88 + Math.sin(time * 4.5) * 0.12;
  const hearth = ctx.createRadialGradient(622, 394, 16, 622, 384, 98);
  hearth.addColorStop(0, `rgba(255, 244, 174, ${pulse})`);
  hearth.addColorStop(0.45, '#f29f38');
  hearth.addColorStop(0.85, '#b84220');
  hearth.addColorStop(1, '#4c2015');
  ctx.fillStyle = hearth;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(548, 438);
  ctx.lineTo(548, 356);
  ctx.arc(622, 356, 74, Math.PI, 0);
  ctx.lineTo(696, 438);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Floating amber ember sparks
  ctx.fillStyle = '#fff3b8';
  for (let i = 0; i < 6; i++) {
    const ex = 576 + ((i * 21 + Math.sin(time * 2 + i) * 10) % 92);
    const ey = 426 - ((time * 28 + i * 26) % 90);
    ctx.beginPath();
    ctx.arc(ex, ey, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mounted Brass Firing Temperature Dial on Kiln Left Shoulder
  ctx.fillStyle = '#e4b34c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(496, 294, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbf2de';
  ctx.beginPath();
  ctx.arc(496, 294, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Needle pointing to state.flags.kilnTemp
  const angleMap = { 840: -2.25, 980: -1.57, 1120: -0.82 };
  const ang = angleMap[state.flags.kilnTemp] ?? -2.25;
  ctx.strokeStyle = '#c83e2b';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(496, 294);
  ctx.lineTo(496 + Math.cos(ang) * 29, 294 + Math.sin(ang) * 29);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(496, 294, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '800 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.flags.kilnTemp}°C`, 496, 318);

  // Soot-Stained Damper Wheel
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.fillStyle = '#6f5c52';
  ctx.beginPath();
  ctx.arc(756, 310, 42, 0, Math.PI * 2);
  ctx.stroke();
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(756 - Math.cos(a) * 40, 310 - Math.sin(a) * 40);
    ctx.lineTo(756 + Math.cos(a) * 40, 310 + Math.sin(a) * 40);
    ctx.stroke();
  }
  ctx.fillStyle = '#e4b34c';
  ctx.beginPath();
  ctx.arc(756, 310, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hidden Brick Flue Recess (closed vs. popped open with glowing Master Stamp!)
  ctx.fillStyle = state.flags.recessUnlocked ? '#3a2219' : '#b7522e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(852, 278, 98, 92, 8);
  ctx.fill();
  ctx.stroke();

  if (state.flags.recessUnlocked) {
    // Open brass hatch swung aside
    ctx.fillStyle = '#d49a3c';
    ctx.fillRect(948, 278, 16, 92);
    ctx.strokeRect(948, 278, 16, 92);
    if (!state.flags.stampCollected) {
      // Radiant Bronze Master Stamp gleaming inside!
      ctx.fillStyle = '#f5ca63';
      ctx.beginPath();
      ctx.ellipse(901, 344, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(892, 312, 18, 28, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2456a4';
      ctx.beginPath();
      ctx.arc(901, 320, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Iron flue catch bar
    ctx.fillStyle = '#4e413b';
    ctx.fillRect(862, 318, 78, 12);
    ctx.strokeRect(862, 318, 78, 12);
  }
  ctx.restore();

  // Right Exit: Stairs up to Conservatory (emerald glow)
  ctx.save();
  ctx.fillStyle = '#9fe0b0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(1080, 438);
  ctx.lineTo(1080, 276);
  ctx.arc(1140, 276, 60, Math.PI, 0);
  ctx.lineTo(1200, 438);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#e7c38a';
    ctx.fillRect(1088, 412 - i * 20, 104, 16);
    ctx.strokeRect(1088, 412 - i * 20, 104, 16);
  }
  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(1078, 184, 124, 24);
  ctx.strokeRect(1078, 184, 124, 24);
  ctx.fillStyle = INK;
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CONSERVATORY', 1140, 200);
  ctx.restore();
}

function paintLoggiaScene(ctx, state, time) {
  // 1. Radiant Golden-Hour Sunset Sky over Mediterranean Bay
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#5a94c9');
  sky.addColorStop(0.45, '#f0b673');
  sky.addColorStop(0.85, '#ffd78d');
  sky.addColorStop(1, '#ffeec2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 320);

  // Golden sun disc reflecting over turquoise bay
  ctx.fillStyle = '#fff5cf';
  ctx.beginPath();
  ctx.arc(640, 212, 46, 0, Math.PI * 2);
  ctx.fill();

  // Turquoise coastal bay
  const bay = ctx.createLinearGradient(0, 232, 0, 344);
  bay.addColorStop(0, '#3aa7b6');
  bay.addColorStop(1, '#246b94');
  ctx.fillStyle = bay;
  ctx.fillRect(0, 232, 1280, 114);

  // Distant sunlit Mediterranean coastal headland across the bay
  ctx.fillStyle = '#6da6a1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(190, 234);
  ctx.quadraticCurveTo(320, 196, 470, 234);
  ctx.moveTo(810, 234);
  ctx.quadraticCurveTo(960, 188, 1110, 234);
  ctx.fill();
  ctx.stroke();

  // Sun-glitter ripples on bay + two tiny crisp sails
  ctx.fillStyle = 'rgba(255, 243, 194, 0.72)';
  for (let i = 0; i < 5; i++) {
    const w = 68 - i * 10 + Math.sin(time * 2 + i) * 4;
    ctx.fillRect(640 - w / 2, 242 + i * 12, w, 4);
  }
  ctx.fillStyle = '#fff9eb';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  for (const [sx, sy] of [[420, 258], [892, 266]]) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 10, sy - 24);
    ctx.lineTo(sx + 18, sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Sunlit Terracotta Village Rooftops below loggia balustrade
  for (const [rx, ry, rw, rh] of [
    [130, 294, 180, 48], [320, 306, 150, 44],
    [770, 300, 168, 48], [948, 286, 190, 52],
  ]) {
    drawTerracottaRoof(ctx, rx, ry, rw, rh, 2);
  }

  // 2. Limestone Colonnade Arches & Balustrade
  ctx.save();
  ctx.fillStyle = '#f5dbb0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  // Upper frieze beam
  ctx.fillRect(0, 0, 1280, 74);
  ctx.strokeRect(-4, -2, 1288, 76);
  drawCobaltTileBand(ctx, 0, 54, 1280, 20);

  // Columns framing the vista
  for (const cx of [186, 424, 764, 1084]) {
    ctx.fillStyle = '#f1d29f';
    ctx.fillRect(cx, 74, 34, 344);
    ctx.strokeRect(cx, 74, 34, 344);
    // Column shadow facet
    ctx.fillStyle = 'rgba(130, 82, 54, 0.2)';
    ctx.fillRect(cx + 22, 74, 12, 344);
  }

  // Stone balustrade across overlook
  ctx.fillStyle = '#ecd09e';
  ctx.fillRect(174, 356, 944, 62);
  ctx.strokeRect(174, 356, 944, 62);
  for (let bx = 204; bx < 1094; bx += 42) {
    ctx.fillStyle = '#2456a4';
    ctx.fillRect(bx, 372, 16, 32);
    ctx.strokeRect(bx, 372, 16, 32);
  }
  ctx.restore();

  // 3. Warm Terracotta Loggia Floor with Golden-Hour Cast Shadows
  drawCheckeredPlaza(ctx, 418, 720, '#f4d39d', 'rgba(200, 90, 50, 0.16)');
  ctx.fillStyle = 'rgba(66, 40, 78, 0.14)';
  for (const cx of [186, 424, 764, 1084]) {
    ctx.beginPath();
    ctx.moveTo(cx, 418);
    ctx.lineTo(cx + 34, 418);
    ctx.lineTo(cx + 120, 520);
    ctx.lineTo(cx + 80, 520);
    ctx.closePath();
    ctx.fill();
  }

  // Left Exit: Stairs down to Conservatory
  ctx.save();
  ctx.fillStyle = '#b9e0b5';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(52, 424);
  ctx.lineTo(52, 268);
  ctx.arc(112, 268, 60, Math.PI, 0);
  ctx.lineTo(172, 424);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(54, 188, 118, 24);
  ctx.strokeRect(54, 188, 118, 24);
  ctx.fillStyle = INK;
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CONSERVATORY', 113, 204);
  ctx.restore();

  // Hotspot: Hanging Bronze Guild Vespers Bell
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  const swing = Math.sin(time * 1.8) * 0.04;
  ctx.translate(312, 118);
  ctx.rotate(swing);
  ctx.fillStyle = '#7e4826';
  ctx.fillRect(-38, -8, 76, 16);
  ctx.strokeRect(-38, -8, 76, 16);
  ctx.fillStyle = '#d49a3c';
  ctx.beginPath();
  ctx.moveTo(-26, 10);
  ctx.quadraticCurveTo(-30, 62, -44, 88);
  ctx.lineTo(44, 88);
  ctx.quadraticCurveTo(30, 62, 26, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8b5c22';
  ctx.beginPath();
  ctx.arc(0, 92, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // FOCAL POINT: Restored Sun-Tile Mosaic on Carved Limestone Plinth
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  // Plinth pedestal
  ctx.fillStyle = '#ecd09e';
  ctx.fillRect(512, 366, 164, 58);
  ctx.strokeRect(512, 366, 164, 58);
  // Mosaic frame
  ctx.fillStyle = '#fbf2de';
  ctx.beginPath();
  ctx.roundRect(490, 210, 208, 162, 12);
  ctx.fill();
  ctx.stroke();
  // Deep Cobalt Mosaic Field
  ctx.fillStyle = '#22549e';
  ctx.fillRect(504, 224, 180, 134);
  ctx.strokeRect(504, 224, 180, 134);
  // Radiant Golden & Terracotta Sunburst Rays
  const mcx = 594;
  const mcy = 291;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    ctx.fillStyle = i % 2 === 0 ? '#f0be52' : '#d6653b';
    ctx.beginPath();
    ctx.moveTo(mcx + Math.cos(a - 0.14) * 24, mcy + Math.sin(a - 0.14) * 24);
    ctx.lineTo(mcx + Math.cos(a) * 60, mcy + Math.sin(a) * 60);
    ctx.lineTo(mcx + Math.cos(a + 0.14) * 24, mcy + Math.sin(a + 0.14) * 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#f8d778';
  ctx.beginPath();
  ctx.arc(mcx, mcy, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2456a4';
  ctx.beginPath();
  ctx.arc(mcx, mcy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Bougainvillea terracotta urns crowning both outer pillars
  drawBougainvilleaCluster(ctx, 1140, 146, 14, 11);
}

export function renderKilnDialCanvas(canvas, selectedTemp, unlocked) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Warm hearth backing
  const bg = ctx.createRadialGradient(w / 2, h * 0.72, 16, w / 2, h * 0.68, 135);
  bg.addColorStop(0, unlocked ? '#499f73' : '#7b3922');
  bg.addColorStop(1, '#2b1a14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h - 30;
  const r = 104;

  // Brass bezel arc
  ctx.strokeStyle = '#e5b14a';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();

  // Enamel temperature zones (840 ochre, 980 terracotta, 1120 cobalt)
  const zones = [
    { start: Math.PI * 1.08, end: Math.PI * 1.36, color: '#e4b86b' },
    { start: Math.PI * 1.36, end: Math.PI * 1.64, color: '#cf633a' },
    { start: Math.PI * 1.64, end: Math.PI * 1.92, color: '#2b68bd' },
  ];
  for (const z of zones) {
    ctx.strokeStyle = z.color;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 13, z.start, z.end);
    ctx.stroke();
  }

  // Labels & notch ticks
  const marks = [
    { temp: 840, angle: Math.PI * 1.22, label: '840°C' },
    { temp: 980, angle: Math.PI * 1.5, label: '980°C' },
    { temp: 1120, angle: Math.PI * 1.78, label: '1120°C' },
  ];
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  for (const m of marks) {
    const lx = cx + Math.cos(m.angle) * (r - 36);
    const ly = cy + Math.sin(m.angle) * (r - 36);
    ctx.fillStyle = selectedTemp === m.temp ? '#fff8d4' : '#e7cfa2';
    ctx.fillText(m.label, lx, ly + 4);
  }

  // Copper needle
  const active = marks.find((m) => m.temp === selectedTemp) ?? marks[0];
  ctx.strokeStyle = '#ffdf88';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(active.angle) * (r - 20), cy + Math.sin(active.angle) * (r - 20));
  ctx.stroke();

  ctx.fillStyle = '#e5b14a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}
