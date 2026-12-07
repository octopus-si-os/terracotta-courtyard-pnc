// Expressive Ligne-Claire & Gouache character renderer and dialogue portraits for Ines, Mateo, and Pilar.

const INK = '#241815';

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
  ctx.save();
  ctx.fillStyle = 'rgba(48, 34, 68, 0.24)';
  ctx.beginPath();
  ctx.ellipse(facing * 8, 2, 34 * scale, 10 * scale, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.scale(facing * scale, scale);
  const breath = Math.sin(time * 2.6 + (id === 'mateo' ? 1.4 : id === 'pilar' ? 2.8 : 0)) * 1.4;
  const stride = opts.walking ? Math.sin(walkPhase) : 0;
  const bob = opts.walking ? Math.abs(Math.cos(walkPhase)) * -5 : breath;

  if (id === 'ines') {
    drawInesBody(ctx, stride, bob, time, talking, holdingLoupe);
  } else if (id === 'mateo') {
    drawMateoBody(ctx, bob, time, talking);
  } else if (id === 'pilar') {
    drawPilarBody(ctx, bob, time, talking);
  }

  ctx.restore();
}

function drawInesBody(ctx, stride, bob, time, talking, holdingLoupe) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;

  // Back leg & dark leather boot
  ctx.fillStyle = '#3b2c27';
  ctx.beginPath();
  ctx.roundRect(-12 - stride * 12, -36 + bob * 0.2, 12, 34, 4);
  ctx.fill();
  ctx.stroke();

  // Front leg & boot
  ctx.fillStyle = '#4f382f';
  ctx.beginPath();
  ctx.roundRect(1 + stride * 12, -36 + bob * 0.2, 12, 34, 4);
  ctx.fill();
  ctx.stroke();

  // Cream linen trench coat flaring at hem
  ctx.fillStyle = '#fbf1d7';
  ctx.beginPath();
  ctx.moveTo(-18, -112 + bob);
  ctx.lineTo(18, -112 + bob);
  ctx.lineTo(29 + stride * 4, -28 + bob * 0.4);
  ctx.quadraticCurveTo(0, -20 + bob * 0.4, -27 - stride * 4, -28 + bob * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sunlit shadow fold on left half of coat
  ctx.fillStyle = 'rgba(182, 146, 98, 0.34)';
  ctx.beginPath();
  ctx.moveTo(-18, -110 + bob);
  ctx.lineTo(-2, -110 + bob);
  ctx.lineTo(-4, -24 + bob * 0.4);
  ctx.lineTo(-26 - stride * 4, -28 + bob * 0.4);
  ctx.closePath();
  ctx.fill();

  // Cobalt scarf & coat lapel
  ctx.fillStyle = '#255fb0';
  ctx.beginPath();
  ctx.moveTo(-11, -114 + bob);
  ctx.lineTo(12, -114 + bob);
  ctx.lineTo(5, -92 + bob);
  ctx.lineTo(-7, -92 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Coat belt
  ctx.fillStyle = '#8d4d27';
  ctx.beginPath();
  ctx.roundRect(-20, -78 + bob, 40, 8, 3);
  ctx.fill();
  ctx.stroke();

  // Crossbody leather satchel
  ctx.strokeStyle = '#6c371c';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-14, -110 + bob);
  ctx.lineTo(15, -62 + bob);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.fillStyle = '#a4572c';
  ctx.beginPath();
  ctx.roundRect(-27, -70 + bob, 20, 22, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e7b95c';
  ctx.fillRect(-20, -61 + bob, 6, 5);

  // Front arm (raised with brass loupe when inspecting or talking)
  const armLift = holdingLoupe ? -24 : talking ? Math.sin(time * 8) * -6 - 8 : stride * -7;
  ctx.fillStyle = '#f6e7c5';
  ctx.beginPath();
  ctx.moveTo(10, -106 + bob);
  ctx.lineTo(28, -82 + bob + armLift * 0.5);
  ctx.lineTo(22, -73 + bob + armLift * 0.5);
  ctx.lineTo(5, -94 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hand & Brass Loupe
  const hx = 28;
  const hy = -78 + bob + armLift * 0.55;
  ctx.fillStyle = '#e8b58f';
  ctx.beginPath();
  ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (holdingLoupe) {
    ctx.fillStyle = '#e5b14a';
    ctx.beginPath();
    ctx.arc(hx + 10, hy - 9, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#97dde8';
    ctx.beginPath();
    ctx.arc(hx + 10, hy - 9, 5.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head & expressive profile
  ctx.fillStyle = '#efc09b';
  ctx.beginPath();
  ctx.ellipse(2, -128 + bob, 13, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Chestnut hair bob peeking below hat
  ctx.fillStyle = '#47281e';
  ctx.beginPath();
  ctx.arc(-6, -126 + bob, 11, 0.7, 3.8);
  ctx.fill();
  ctx.stroke();

  // Eye & mouth
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(8, -130 + bob, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  if (talking) {
    ctx.ellipse(8, -121 + bob, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.moveTo(5, -121 + bob);
    ctx.quadraticCurveTo(9, -119 + bob, 12, -122 + bob);
    ctx.stroke();
  }

  // Iconic broad-brimmed Cobalt Sun-Hat with flowing Ochre Ribbon
  const flutter = Math.sin(time * 3.4) * 3;
  ctx.fillStyle = '#e5b14a';
  ctx.beginPath();
  ctx.moveTo(-24, -136 + bob);
  ctx.quadraticCurveTo(-38, -128 + bob + flutter, -45, -116 + bob + flutter);
  ctx.lineTo(-36, -113 + bob + flutter);
  ctx.quadraticCurveTo(-29, -125 + bob, -18, -132 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#22549e';
  ctx.beginPath();
  ctx.ellipse(0, -138 + bob, 34, 9.5, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2d68bd';
  ctx.beginPath();
  ctx.arc(0, -140 + bob, 16, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm sunlit rim highlight on cobalt sun-hat crown
  ctx.strokeStyle = '#97c7ff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(2, -140 + bob, 13.5, Math.PI * 1.12, Math.PI * 1.85);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  // Ochre hatband
  ctx.fillStyle = '#e7b95c';
  ctx.fillRect(-15, -145 + bob, 30, 5.5);
  ctx.strokeRect(-15, -145 + bob, 30, 5.5);
}

function drawMateoBody(ctx, bob, time, talking) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;

  // Heavy boots & dark trousers
  ctx.fillStyle = '#3b332f';
  ctx.beginPath();
  ctx.roundRect(-18, -42, 15, 42, 4);
  ctx.roundRect(4, -42, 15, 42, 4);
  ctx.fill();
  ctx.stroke();

  // Broad-shouldered cream rolled-sleeve shirt
  ctx.fillStyle = '#f6ebd2';
  ctx.beginPath();
  ctx.roundRect(-30, -122 + bob, 60, 56, 14);
  ctx.fill();
  ctx.stroke();

  // Clay-dusted forearms
  const gesture = talking ? Math.sin(time * 7.5) * 4 : 0;
  ctx.fillStyle = '#d99e77';
  ctx.beginPath();
  ctx.roundRect(-35, -96 + bob, 13, 30, 6);
  ctx.roundRect(22, -96 + bob - gesture, 13, 28, 6);
  ctx.fill();
  ctx.stroke();

  // Terracotta canvas potter's apron
  ctx.fillStyle = '#c85a32';
  ctx.beginPath();
  ctx.moveTo(-18, -116 + bob);
  ctx.lineTo(18, -116 + bob);
  ctx.lineTo(26, -30 + bob * 0.4);
  ctx.lineTo(-26, -30 + bob * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sunlit ochre rim stroke on terracotta apron
  ctx.strokeStyle = '#f6b180';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(15, -112 + bob);
  ctx.lineTo(22, -36 + bob * 0.4);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  // Apron pocket & clay smudge
  ctx.fillStyle = '#9c3f20';
  ctx.fillRect(-14, -74 + bob, 28, 16);
  ctx.strokeRect(-14, -74 + bob, 28, 16);
  ctx.fillStyle = 'rgba(245, 232, 206, 0.55)';
  ctx.beginPath();
  ctx.ellipse(9, -48 + bob, 8, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Glazed cobalt bowl tucked in hand
  ctx.fillStyle = '#255fb0';
  ctx.beginPath();
  ctx.arc(28, -72 + bob - gesture, 12, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head & weathered features
  ctx.fillStyle = '#dfa37b';
  ctx.beginPath();
  ctx.ellipse(0, -138 + bob, 16, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Thick charcoal handlebar mustache
  ctx.fillStyle = '#2a201d';
  ctx.beginPath();
  ctx.moveTo(-13, -130 + bob);
  ctx.quadraticCurveTo(0, -136 + bob, 14, -129 + bob);
  ctx.quadraticCurveTo(6, -122 + bob, 0, -127 + bob);
  ctx.quadraticCurveTo(-7, -122 + bob, -13, -130 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eyes & brow
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(6, -141 + bob, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Potter's olive-ochre cap
  ctx.fillStyle = '#6f5c39';
  ctx.beginPath();
  ctx.ellipse(-2, -152 + bob, 21, 9, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawPilarBody(ctx, bob, time, talking) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;

  // Tall slate-indigo dress skirt
  ctx.fillStyle = '#2d4769';
  ctx.beginPath();
  ctx.moveTo(-15, -96 + bob);
  ctx.lineTo(15, -96 + bob);
  ctx.lineTo(24, -4);
  ctx.lineTo(-24, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ivory archivist bodice
  ctx.fillStyle = '#faf0d7';
  ctx.beginPath();
  ctx.roundRect(-16, -124 + bob, 32, 36, 8);
  ctx.fill();
  ctx.stroke();

  // Sweeping Emerald Shawl with gold botanical hem
  ctx.fillStyle = '#247850';
  ctx.beginPath();
  ctx.moveTo(-22, -122 + bob);
  ctx.quadraticCurveTo(0, -132 + bob, 22, -122 + bob);
  ctx.lineTo(29, -62 + bob);
  ctx.quadraticCurveTo(2, -48 + bob, -28, -68 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sunlit emerald sheen along shawl drape
  ctx.strokeStyle = '#7de0a5';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(18, -118 + bob);
  ctx.lineTo(24, -72 + bob);
  ctx.stroke();

  ctx.strokeStyle = '#e7b95c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, -71 + bob);
  ctx.quadraticCurveTo(2, -53 + bob, 27, -65 + bob);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;

  // Leather pigment ledger held in hand
  const lift = talking ? Math.sin(time * 7) * 3 : 0;
  ctx.fillStyle = '#8b4128';
  ctx.beginPath();
  ctx.roundRect(10, -96 + bob - lift, 18, 25, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(14, -93 + bob - lift, 10, 19);

  // Poised head & silver chignon bun
  ctx.fillStyle = '#d7dadf';
  ctx.beginPath();
  ctx.arc(-13, -148 + bob, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Brass hairpin
  ctx.strokeStyle = '#e5b14a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-22, -156 + bob);
  ctx.lineTo(-4, -142 + bob);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;

  ctx.fillStyle = '#f0c5a0';
  ctx.beginPath();
  ctx.ellipse(2, -142 + bob, 13, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Silver hair sweep
  ctx.fillStyle = '#cfd4db';
  ctx.beginPath();
  ctx.arc(0, -146 + bob, 13, Math.PI * 0.95, Math.PI * 1.95);
  ctx.fill();
  ctx.stroke();

  // Gold wire spectacles
  ctx.strokeStyle = '#d89b28';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(8, -143 + bob, 4.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(8.5, -143 + bob, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSpeakerPortrait(canvas, speakerId) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Warm Mediterranean tile backdrop unique per speaker
  const bg = speakerId === 'mateo' ? '#f3cca0' : speakerId === 'pilar' ? '#cde6cf' : '#c9e0f5';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Decorative tile arch line
  ctx.strokeStyle = 'rgba(36,24,21,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.65, 36, Math.PI, 0);
  ctx.stroke();

  ctx.save();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (speakerId === 'ines') {
    // Cream shoulders + cobalt scarf
    ctx.fillStyle = '#fbf1d7';
    ctx.beginPath();
    ctx.ellipse(48, 92, 34, 24, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#255fb0';
    ctx.beginPath();
    ctx.moveTo(32, 72);
    ctx.lineTo(64, 72);
    ctx.lineTo(48, 90);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hair & face
    ctx.fillStyle = '#47281e';
    ctx.beginPath();
    ctx.arc(46, 52, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#efc09b';
    ctx.beginPath();
    ctx.ellipse(50, 54, 18, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes & smile
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(44, 52, 2.5, 0, Math.PI * 2);
    ctx.arc(58, 52, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(45, 63);
    ctx.quadraticCurveTo(51, 67, 57, 63);
    ctx.stroke();

    // Broad cobalt sun-hat & ochre band
    ctx.fillStyle = '#22549e';
    ctx.beginPath();
    ctx.ellipse(48, 34, 42, 11, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2d68bd';
    ctx.beginPath();
    ctx.arc(48, 32, 22, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e7b95c';
    ctx.fillRect(28, 25, 40, 7);
    ctx.strokeRect(28, 25, 40, 7);
  } else if (speakerId === 'mateo') {
    // Broad terracotta apron shoulders
    ctx.fillStyle = '#f6ebd2';
    ctx.beginPath();
    ctx.ellipse(48, 94, 40, 26, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c85a32';
    ctx.fillRect(28, 74, 40, 22);
    ctx.strokeRect(28, 74, 40, 22);

    // Face
    ctx.fillStyle = '#dfa37b';
    ctx.beginPath();
    ctx.ellipse(48, 52, 21, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brows, eyes, big mustache
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(40, 48, 2.6, 0, Math.PI * 2);
    ctx.arc(56, 48, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(34, 42);
    ctx.lineTo(44, 43);
    ctx.moveTo(52, 43);
    ctx.lineTo(62, 42);
    ctx.stroke();

    ctx.lineWidth = 2.4;
    ctx.fillStyle = '#2a201d';
    ctx.beginPath();
    ctx.moveTo(27, 61);
    ctx.quadraticCurveTo(48, 51, 69, 61);
    ctx.quadraticCurveTo(58, 70, 48, 63);
    ctx.quadraticCurveTo(38, 70, 27, 61);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Olive potter's cap
    ctx.fillStyle = '#6f5c39';
    ctx.beginPath();
    ctx.ellipse(46, 29, 28, 12, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Doña Pilar emerald shawl shoulders
    ctx.fillStyle = '#247850';
    ctx.beginPath();
    ctx.ellipse(48, 94, 38, 26, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#e7b95c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(48, 94, 28, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;

    // Silver chignon & hair
    ctx.fillStyle = '#cfd4db';
    ctx.beginPath();
    ctx.arc(24, 34, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f0c5a0';
    ctx.beginPath();
    ctx.ellipse(50, 54, 18, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d7dadf';
    ctx.beginPath();
    ctx.arc(48, 43, 19, Math.PI * 0.95, Math.PI * 2.02);
    ctx.fill();
    ctx.stroke();

    // Gold spectacles & poised expression
    ctx.strokeStyle = '#d89b28';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(43, 52, 6, 0, Math.PI * 2);
    ctx.arc(58, 52, 6, 0, Math.PI * 2);
    ctx.moveTo(49, 52);
    ctx.lineTo(52, 52);
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(43, 52, 2.2, 0, Math.PI * 2);
    ctx.arc(58, 52, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.moveTo(45, 64);
    ctx.quadraticCurveTo(51, 66, 57, 63);
    ctx.stroke();
  }

  ctx.restore();
}
