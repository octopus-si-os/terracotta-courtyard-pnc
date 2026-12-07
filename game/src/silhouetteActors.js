// Expressive 2.8px-inked Ligne-Claire character renderer & portraits for Ines, Mateo, Pilar, Tomás, and Lucia.

const INK = '#241815';

function pill(ctx, x, y, w, h, r, fill, stroke = INK, lw = 2.8) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function oval(ctx, x, y, rx, ry, fill, stroke = INK, lw = 2.8, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function poly(ctx, pts, fill, stroke = INK, lw = 2.8) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function drawActor(ctx, id, x, y, opts = {}) {
  const scale = opts.scale ?? 1;
  const facing = opts.facing ?? 1;
  const walkPhase = opts.walking ? opts.walkPhase ?? 0 : 0;
  const time = opts.time ?? 0;
  const talking = Boolean(opts.talking);
  const holdingLoupe = Boolean(opts.holdingLoupe);

  ctx.save();
  ctx.translate(x, y);
  // Diagonal sunlit cast shadow on flagstones
  ctx.fillStyle = 'rgba(48, 34, 68, 0.24)';
  ctx.beginPath();
  ctx.ellipse(facing * 8, 2, 34 * scale, 10 * scale, -0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const offset = { ines: 0, mateo: 1.4, pilar: 2.8, tomas: 4.1, lucia: 5.3 }[id] ?? 0;
  const breath = Math.sin(time * 2.6 + offset) * 1.4;
  const stride = opts.walking ? Math.sin(walkPhase) : 0;
  const bob = opts.walking ? Math.abs(Math.cos(walkPhase)) * -5 : breath;

  if (id === 'ines') drawInesBody(ctx, stride, bob, time, talking, holdingLoupe);
  else if (id === 'mateo') drawMateoBody(ctx, bob, time, talking);
  else if (id === 'pilar') drawPilarBody(ctx, bob, time, talking);
  else if (id === 'tomas') drawTomasBody(ctx, bob, time, talking);
  else if (id === 'lucia') drawLuciaBody(ctx, bob, time, talking);

  ctx.restore();
}

function drawInesBody(ctx, stride, bob, time, talking, holdingLoupe) {
  pill(ctx, -12 - stride * 12, -36 + bob * 0.2, 12, 34, 4, '#3b2c27');
  pill(ctx, 1 + stride * 12, -36 + bob * 0.2, 12, 34, 4, '#4f382f');

  // Cream linen trench coat flaring at hem + rim light
  ctx.fillStyle = '#fbf1d7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-18, -112 + bob); ctx.lineTo(18, -112 + bob);
  ctx.lineTo(29 + stride * 4, -28 + bob * 0.4);
  ctx.quadraticCurveTo(0, -20 + bob * 0.4, -27 - stride * 4, -28 + bob * 0.4);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  poly(ctx, [[-18, -110 + bob], [-2, -110 + bob], [-4, -24 + bob * 0.4], [-26 - stride * 4, -28 + bob * 0.4]], 'rgba(182,146,98,0.34)', null);
  poly(ctx, [[-11, -114 + bob], [12, -114 + bob], [5, -92 + bob], [-7, -92 + bob]], '#255fb0');
  pill(ctx, -20, -78 + bob, 40, 8, 3, '#8d4d27');

  // Crossbody leather satchel
  ctx.strokeStyle = '#6c371c';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(-14, -110 + bob); ctx.lineTo(15, -62 + bob); ctx.stroke();
  pill(ctx, -27, -70 + bob, 20, 22, 4, '#a4572c', INK, 2.4);
  ctx.fillStyle = '#e7b95c';
  ctx.fillRect(-20, -61 + bob, 6, 5);

  // Front arm + Brass Loupe
  const armLift = holdingLoupe ? -24 : talking ? Math.sin(time * 8) * -6 - 8 : stride * -7;
  poly(ctx, [[10, -106 + bob], [28, -82 + bob + armLift * 0.5], [22, -73 + bob + armLift * 0.5], [5, -94 + bob]], '#f6e7c5');
  const hx = 28;
  const hy = -78 + bob + armLift * 0.55;
  oval(ctx, hx, hy, 5.5, 5.5, '#e8b58f');
  if (holdingLoupe) {
    oval(ctx, hx + 10, hy - 9, 8.5, 8.5, '#e5b14a');
    oval(ctx, hx + 10, hy - 9, 5.2, 5.2, '#97dde8', null);
  }

  // Head, hair bob, face
  oval(ctx, 2, -128 + bob, 13, 15, '#efc09b');
  ctx.fillStyle = '#47281e';
  ctx.beginPath(); ctx.arc(-6, -126 + bob, 11, 0.7, 3.8); ctx.fill(); ctx.stroke();
  oval(ctx, 8, -130 + bob, 2.2, 2.2, INK, null);
  if (talking) oval(ctx, 8, -121 + bob, 3, 2, INK, null);
  else {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(5, -121 + bob); ctx.quadraticCurveTo(9, -119 + bob, 12, -122 + bob); ctx.stroke();
  }

  // Broad cobalt sun-hat with flowing ochre ribbon & rim light
  const flutter = Math.sin(time * 3.4) * 3;
  ctx.fillStyle = '#e5b14a';
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-24, -136 + bob);
  ctx.quadraticCurveTo(-38, -128 + bob + flutter, -45, -116 + bob + flutter);
  ctx.lineTo(-36, -113 + bob + flutter);
  ctx.quadraticCurveTo(-29, -125 + bob, -18, -132 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  oval(ctx, 0, -138 + bob, 34, 9.5, '#22549e', INK, 2.8, -0.08);
  ctx.fillStyle = '#2d68bd';
  ctx.beginPath(); ctx.arc(0, -140 + bob, 16, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#97c7ff'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(2, -140 + bob, 13.5, Math.PI * 1.12, Math.PI * 1.85); ctx.stroke();
  pill(ctx, -15, -145 + bob, 30, 5.5, 1, '#e7b95c', INK, 2.2);
}

function drawMateoBody(ctx, bob, time, talking) {
  pill(ctx, -18, -42, 15, 42, 4, '#3b332f');
  pill(ctx, 4, -42, 15, 42, 4, '#3b332f');
  pill(ctx, -30, -122 + bob, 60, 56, 14, '#f6ebd2');
  const gesture = talking ? Math.sin(time * 7.5) * 4 : 0;
  pill(ctx, -35, -96 + bob, 13, 30, 6, '#d99e77');
  pill(ctx, 22, -96 + bob - gesture, 13, 28, 6, '#d99e77');
  poly(ctx, [[-18, -116 + bob], [18, -116 + bob], [26, -30 + bob * 0.4], [-26, -30 + bob * 0.4]], '#c85a32');

  // Sunlit rim light on apron
  ctx.strokeStyle = '#f6b180'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(15, -112 + bob); ctx.lineTo(22, -36 + bob * 0.4); ctx.stroke();
  pill(ctx, -14, -74 + bob, 28, 16, 2, '#9c3f20', INK, 2.4);
  oval(ctx, 9, -48 + bob, 8, 5, 'rgba(245,232,206,0.55)', null, 0, 0.3);

  // Cobalt bowl in hand
  ctx.fillStyle = '#255fb0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(28, -72 + bob - gesture, 12, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();

  oval(ctx, 0, -138 + bob, 16, 17, '#dfa37b');
  ctx.fillStyle = '#2a201d';
  ctx.beginPath();
  ctx.moveTo(-13, -130 + bob); ctx.quadraticCurveTo(0, -136 + bob, 14, -129 + bob);
  ctx.quadraticCurveTo(6, -122 + bob, 0, -127 + bob);
  ctx.quadraticCurveTo(-7, -122 + bob, -13, -130 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  oval(ctx, 6, -141 + bob, 2.3, 2.3, INK, null);
  oval(ctx, -2, -152 + bob, 21, 9, '#6f5c39', INK, 2.8, -0.1);
}

function drawPilarBody(ctx, bob, time, talking) {
  poly(ctx, [[-15, -96 + bob], [15, -96 + bob], [24, -4], [-24, -4]], '#2d4769');
  pill(ctx, -16, -124 + bob, 32, 36, 8, '#faf0d7');

  // Sweeping Emerald Shawl with golden trim & sunlit rim
  ctx.fillStyle = '#247850'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-22, -122 + bob); ctx.quadraticCurveTo(0, -132 + bob, 22, -122 + bob);
  ctx.lineTo(29, -62 + bob); ctx.quadraticCurveTo(2, -48 + bob, -28, -68 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#7de0a5'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(18, -118 + bob); ctx.lineTo(24, -72 + bob); ctx.stroke();
  ctx.strokeStyle = '#e7b95c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-26, -71 + bob); ctx.quadraticCurveTo(2, -53 + bob, 27, -65 + bob); ctx.stroke();

  const lift = talking ? Math.sin(time * 7) * 3 : 0;
  pill(ctx, 10, -96 + bob - lift, 18, 25, 3, '#8b4128', INK, 2.4);
  ctx.fillStyle = '#fbf2de'; ctx.fillRect(14, -93 + bob - lift, 10, 19);

  oval(ctx, -13, -148 + bob, 10, 10, '#d7dadf');
  ctx.strokeStyle = '#e5b14a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-22, -156 + bob); ctx.lineTo(-4, -142 + bob); ctx.stroke();
  oval(ctx, 2, -142 + bob, 13, 15, '#f0c5a0');
  ctx.fillStyle = '#cfd4db'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, -146 + bob, 13, Math.PI * 0.95, Math.PI * 1.95); ctx.fill(); ctx.stroke();
  oval(ctx, 8, -143 + bob, 4.2, 4.2, null, '#d89b28', 2);
  oval(ctx, 8.5, -143 + bob, 1.8, 1.8, INK, null);
}

function drawTomasBody(ctx, bob, time, talking) {
  // Agile apprentice silhouette: rolled slate trousers, cobalt-splattered ochre smock, saffron headband, glaze paddle
  pill(ctx, -13, -38, 11, 38, 4, '#3c4e66');
  pill(ctx, 3, -38, 11, 38, 4, '#3c4e66');
  poly(ctx, [[-19, -108 + bob], [19, -108 + bob], [23, -34 + bob * 0.4], [-22, -34 + bob * 0.4]], '#e7b95c');
  // Cobalt glaze splatters & sunlit rim on ochre smock
  oval(ctx, -6, -64 + bob, 8, 5, '#255fb0', null, 0, -0.3);
  oval(ctx, 9, -52 + bob, 5, 4, '#3aa7b6', null);
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(16, -104 + bob); ctx.lineTo(20, -40 + bob * 0.4); ctx.stroke();

  const gest = talking ? Math.sin(time * 8.5) * 4 : 0;
  pill(ctx, 14, -92 + bob - gest, 11, 26, 5, '#e6b189', INK, 2.4);
  // Wooden glaze paddle in hand
  pill(ctx, 21, -108 + bob - gest, 7, 34, 3, '#8b4d27', INK, 2.2);
  pill(ctx, 19, -112 + bob - gest, 11, 12, 3, '#255fb0', INK, 2);

  oval(ctx, 1, -124 + bob, 12.5, 14, '#eab892');
  // Tousled dark curls + bright saffron bandana
  oval(ctx, -4, -133 + bob, 14, 9, '#322019');
  pill(ctx, -12, -133 + bob, 25, 5.5, 2, '#c85a32', INK, 2);
  oval(ctx, 7, -126 + bob, 2.1, 2.1, INK, null);
}

function drawLuciaBody(ctx, bob, time, talking) {
  // Tall poised Guild Notary: ivory robe, crimson mantle with gold rim, flat notary cap with cobalt tassel, scroll case
  poly(ctx, [[-16, -106 + bob], [16, -106 + bob], [25, -4], [-25, -4]], '#faf1db');
  poly(ctx, [[-22, -126 + bob], [22, -126 + bob], [27, -46 + bob], [-26, -54 + bob]], '#a62c48');
  // Gold Guild stole + rim light
  pill(ctx, -6, -124 + bob, 12, 74, 3, '#e5b14a', INK, 2.2);
  ctx.strokeStyle = '#ff9cb0'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(19, -120 + bob); ctx.lineTo(24, -52 + bob); ctx.stroke();

  const lift = talking ? Math.sin(time * 6.5) * 3 : 0;
  // Brass scroll cylinder & white notary quill
  pill(ctx, 14, -96 + bob - lift, 11, 30, 4, '#d49a3c', INK, 2.4);
  poly(ctx, [[22, -100 + bob - lift], [34, -122 + bob - lift], [26, -98 + bob - lift]], '#fffaf0', INK, 1.8);

  oval(ctx, 1, -144 + bob, 12.5, 15, '#efc19d');
  oval(ctx, -6, -142 + bob, 9, 12, '#2d1f1b');
  oval(ctx, 7, -145 + bob, 2.1, 2.1, INK, null);

  // Iconic flat crimson Notary Cap + cobalt tassel
  poly(ctx, [[-23, -155 + bob], [25, -155 + bob], [18, -165 + bob], [-16, -165 + bob]], '#8e223d');
  ctx.strokeStyle = '#3373c4'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-20, -155 + bob); ctx.lineTo(-24, -138 + bob); ctx.stroke();
}

export function drawSpeakerPortrait(canvas, speakerId) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const bgs = { ines: '#c9e0f5', mateo: '#f3cca0', pilar: '#cde6cf', tomas: '#bfe8e6', lucia: '#f4c8d2' };
  ctx.fillStyle = bgs[speakerId] ?? '#c9e0f5';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(36,24,21,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(w / 2, h * 0.65, 36, Math.PI, 0); ctx.stroke();

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  if (speakerId === 'ines') {
    oval(ctx, 48, 92, 34, 24, '#fbf1d7');
    poly(ctx, [[32, 72], [64, 72], [48, 90]], '#255fb0');
    oval(ctx, 46, 52, 23, 23, '#47281e');
    oval(ctx, 50, 54, 18, 21, '#efc09b');
    oval(ctx, 44, 52, 2.5, 2.5, INK, null); oval(ctx, 58, 52, 2.5, 2.5, INK, null);
    ctx.beginPath(); ctx.moveTo(45, 63); ctx.quadraticCurveTo(51, 67, 57, 63); ctx.stroke();
    oval(ctx, 48, 34, 42, 11, '#22549e', INK, 2.6, -0.06);
    ctx.fillStyle = '#2d68bd';
    ctx.beginPath(); ctx.arc(48, 32, 22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    pill(ctx, 28, 25, 40, 7, 1, '#e7b95c', INK, 2.2);
  } else if (speakerId === 'mateo') {
    oval(ctx, 48, 94, 40, 26, '#f6ebd2');
    pill(ctx, 28, 74, 40, 22, 2, '#c85a32');
    oval(ctx, 48, 52, 21, 23, '#dfa37b');
    oval(ctx, 40, 48, 2.6, 2.6, INK, null); oval(ctx, 56, 48, 2.6, 2.6, INK, null);
    ctx.fillStyle = '#2a201d';
    ctx.beginPath();
    ctx.moveTo(27, 61); ctx.quadraticCurveTo(48, 51, 69, 61);
    ctx.quadraticCurveTo(58, 70, 48, 63); ctx.quadraticCurveTo(38, 70, 27, 61);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    oval(ctx, 46, 29, 28, 12, '#6f5c39', INK, 2.6, -0.08);
  } else if (speakerId === 'pilar') {
    oval(ctx, 48, 94, 38, 26, '#247850');
    ctx.strokeStyle = '#e7b95c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(48, 94, 28, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    oval(ctx, 24, 34, 13, 13, '#cfd4db');
    oval(ctx, 50, 54, 18, 21, '#f0c5a0');
    ctx.fillStyle = '#d7dadf'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(48, 43, 19, Math.PI * 0.95, Math.PI * 2.02); ctx.fill(); ctx.stroke();
    oval(ctx, 43, 52, 6, 6, null, '#d89b28', 2.2); oval(ctx, 58, 52, 6, 6, null, '#d89b28', 2.2);
    oval(ctx, 43, 52, 2.2, 2.2, INK, null); oval(ctx, 58, 52, 2.2, 2.2, INK, null);
    ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(45, 64); ctx.quadraticCurveTo(51, 66, 57, 63); ctx.stroke();
  } else if (speakerId === 'tomas') {
    oval(ctx, 48, 94, 34, 24, '#e7b95c');
    oval(ctx, 36, 86, 7, 5, '#255fb0', null);
    oval(ctx, 48, 46, 22, 22, '#322019');
    oval(ctx, 49, 55, 17, 19, '#eab892');
    pill(ctx, 27, 36, 44, 8, 3, '#c85a32', INK, 2.2);
    oval(ctx, 43, 54, 2.4, 2.4, INK, null); oval(ctx, 56, 54, 2.4, 2.4, INK, null);
    ctx.beginPath(); ctx.moveTo(44, 64); ctx.quadraticCurveTo(50, 62, 56, 65); ctx.stroke();
  } else {
    // Guild Notary Lucia
    oval(ctx, 48, 94, 38, 25, '#a62c48');
    pill(ctx, 40, 72, 16, 24, 2, '#e5b14a', INK, 2.2);
    oval(ctx, 46, 54, 22, 22, '#2d1f1b');
    oval(ctx, 49, 55, 17, 20, '#efc19d');
    oval(ctx, 43, 53, 2.4, 2.4, INK, null); oval(ctx, 56, 53, 2.4, 2.4, INK, null);
    ctx.beginPath(); ctx.moveTo(44, 65); ctx.lineTo(56, 64); ctx.stroke();
    poly(ctx, [[16, 36], [80, 36], [70, 22], [26, 22]], '#8e223d');
    ctx.strokeStyle = '#3373c4'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(22, 36); ctx.lineTo(18, 56); ctx.stroke();
  }
  ctx.restore();
}
