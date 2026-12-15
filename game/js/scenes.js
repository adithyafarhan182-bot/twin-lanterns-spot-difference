// Procedural picture-book scenes. Each painter draws one 640x480 panel;
// `changed` is false for the original and true for its twin, and the only
// branches on it are the differences listed in differences.js.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}
// Deterministic scatter so both panels share every star, stone and sparkle.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function stars(ctx, count, seed, maxY) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * 640;
    const y = rnd() * maxY;
    const r = 0.8 + rnd() * 1.7;
    circle(ctx, x, y, r, `rgba(255,244,200,${0.35 + rnd() * 0.6})`);
  }
}
function lantern(ctx, x, y, r, body, rib) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6);
  glow.addColorStop(0, "rgba(255,190,90,.5)");
  glow.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.6;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(k) * r * 1.5 + 1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rr(ctx, x - r * 0.34, y - r - 5, r * 0.68, 7, 2);
  ctx.fillStyle = "#7a4a12";
  ctx.fill();
  line(ctx, x, y + r + 2, x, y + r + 16, "#e8b34b", 2.5);
  circle(ctx, x, y + r + 19, 3.4, "#e8b34b");
}
function person(ctx, x, y, scale, coat, hat) {
  circle(ctx, x, y - 44 * scale, 10 * scale, "#f2c79b");
  poly(ctx, [[x - 13 * scale, y], [x - 8 * scale, y - 36 * scale], [x + 8 * scale, y - 36 * scale], [x + 13 * scale, y]], coat);
  rr(ctx, x - 13 * scale, y - 56 * scale, 26 * scale, 7 * scale, 3 * scale);
  ctx.fillStyle = hat;
  ctx.fill();
  rr(ctx, x - 8 * scale, y - 68 * scale, 16 * scale, 13 * scale, 3 * scale);
  ctx.fill();
}
function cat(ctx, x, y, fur) {
  ctx.beginPath();
  ctx.ellipse(x, y, 26, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = fur;
  ctx.fill();
  circle(ctx, x + 24, y - 12, 13, fur);
  poly(ctx, [[x + 14, y - 20], [x + 18, y - 32], [x + 24, y - 21]], fur);
  poly(ctx, [[x + 26, y - 22], [x + 33, y - 32], [x + 35, y - 19]], fur);
  ctx.beginPath();
  ctx.arc(x - 30, y - 8, 15, Math.PI * 0.9, Math.PI * 1.9);
  ctx.strokeStyle = fur;
  ctx.lineWidth = 7;
  ctx.stroke();
  circle(ctx, x + 20, y - 13, 2.2, "#22203a");
  circle(ctx, x + 29, y - 13, 2.2, "#22203a");
  line(ctx, x + 33, y - 7, x + 44, y - 9, "rgba(255,255,255,.8)", 1.4);
  line(ctx, x + 33, y - 5, x + 44, y - 3, "rgba(255,255,255,.8)", 1.4);
}
function stall(ctx, x, y, w, awning, trim) {
  rr(ctx, x, y, w, 108, 4);
  ctx.fillStyle = "#6b4226";
  ctx.fill();
  rr(ctx, x + 8, y + 14, w - 16, 62, 3);
  ctx.fillStyle = "#3d2716";
  ctx.fill();
  line(ctx, x + 4, y - 30, x + 4, y + 84, "#4a3220", 6);
  line(ctx, x + w - 4, y - 30, x + w - 4, y + 84, "#4a3220", 6);
  for (let i = 0; i < 6; i++) {
    const sx = x - 10 + (i * (w + 20)) / 6;
    const sw = (w + 20) / 6;
    poly(ctx, [[sx + 6, y - 38], [sx + sw - 6, y - 38], [sx + sw, y + 2], [sx, y + 2]], i % 2 ? trim : awning);
    ctx.beginPath();
    ctx.arc(sx + sw / 2, y + 2, sw / 2, 0, Math.PI);
    ctx.fillStyle = i % 2 ? trim : awning;
    ctx.fill();
  }
  rr(ctx, x - 10, y + 72, w + 20, 12, 3);
  ctx.fillStyle = "#8a5a33";
  ctx.fill();
}
function jar(ctx, x, y, color) {
  rr(ctx, x - 11, y - 26, 22, 26, 6);
  ctx.fillStyle = color;
  ctx.fill();
  rr(ctx, x - 8, y - 32, 16, 8, 3);
  ctx.fillStyle = "#5b3a1e";
  ctx.fill();
  circle(ctx, x - 4, y - 16, 3, "rgba(255,255,255,.55)");
}

/* ---------------------------------------------------------- Night Market */
function drawMarket(ctx, changed, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, "#1d1850");
  sky.addColorStop(0.55, "#472b6e");
  sky.addColorStop(1, "#8a4a5e");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 480);
  stars(ctx, 70, 11, 210);
  // Moon, plus (on the twin) its new companion star.
  circle(ctx, 566, 58, 30, "#f7e7b4");
  circle(ctx, 554, 50, 26, "#241c5c");
  if (changed) {
    ctx.save();
    ctx.translate(528, 88);
    ctx.fillStyle = "#ffe98a";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 ? 6 : 15;
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Rooftop silhouettes.
  poly(ctx, [[0, 300], [0, 190], [70, 150], [150, 190], [150, 300]], "#382c6e");
  poly(ctx, [[470, 300], [470, 205], [555, 162], [640, 205], [640, 300]], "#382c6e");
  for (const [wx, wy] of [[36, 220], [92, 238], [510, 232], [586, 246]]) {
    rr(ctx, wx - 3, wy - 3, 26, 32, 3);
    ctx.fillStyle = "#241c4e";
    ctx.fill();
    rr(ctx, wx, wy, 20, 26, 2);
    ctx.fillStyle = "#ffcf7a";
    ctx.fill();
    line(ctx, wx + 10, wy, wx + 10, wy + 26, "#382c6e", 2.4);
    line(ctx, wx, wy + 13, wx + 20, wy + 13, "#382c6e", 2.4);
  }
  // Strings of small lanterns with a gentle sway.
  for (const [y0, sag] of [[58, 34], [104, 28]]) {
    ctx.beginPath();
    ctx.moveTo(-10, y0);
    ctx.quadraticCurveTo(320, y0 + sag * 2, 650, y0 - 8);
    ctx.strokeStyle = "rgba(20,14,50,.85)";
    ctx.lineWidth = 2;
    ctx.stroke();
    const cols = ["#ff8a5c", "#ffd166", "#ef6f9c", "#7bd3c3", "#ffb35c"];
    for (let i = 0; i < 9; i++) {
      const u = 0.06 + i * 0.11;
      const x = (1 - u) * (1 - u) * -10 + 2 * (1 - u) * u * 320 + u * u * 650;
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * (y0 - 8);
      const sway = Math.sin(t * 1.3 + i * 1.7 + y0) * 2.5;
      lantern(ctx, x + sway, y + 17, 12, cols[i % cols.length], "rgba(90,40,20,.45)");
    }
  }
  // The hero lantern: amber here, teal on the twin.
  line(ctx, 128, 30, 128, 62, "rgba(20,14,50,.9)", 3);
  lantern(ctx, 128, 96, 33, changed ? "#2ec4b6" : "#ffab4a", "rgba(90,40,20,.5)");
  // Kite with a bow tail; the twin's tail runs longer.
  const kx = 452, ky = 112 + Math.sin(t * 0.9) * 4;
  poly(ctx, [[kx, ky - 30], [kx + 24, ky], [kx, ky + 34], [kx - 24, ky]], "#ef476f");
  poly(ctx, [[kx, ky - 30], [kx + 24, ky], [kx, ky]], "#ffd166");
  line(ctx, kx, ky + 34, kx - 14, ky + 74, "rgba(255,240,210,.85)", 1.8);
  const bows = changed ? 6 : 3;
  for (let i = 0; i < bows; i++) {
    const bx = kx - 4 - i * 3.4;
    const by = ky + 44 + i * 13;
    poly(ctx, [[bx, by], [bx - 11, by - 6], [bx - 11, by + 6]], "#7bd3c3");
    poly(ctx, [[bx, by], [bx + 11, by - 6], [bx + 11, by + 6]], "#ffd166");
  }
  // Ground and cobbles.
  ctx.fillStyle = "#33254f";
  ctx.fillRect(0, 392, 640, 88);
  const rnd = seeded(7);
  for (let i = 0; i < 46; i++) {
    ctx.beginPath();
    ctx.ellipse(rnd() * 640, 402 + rnd() * 70, 14 + rnd() * 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(190,170,240,${0.08 + rnd() * 0.1})`;
    ctx.fill();
  }
  // Three stalls; the middle sign reads DUMPLINGS, then DUMPLNGS.
  stall(ctx, 26, 292, 168, "#e4572e", "#f7e7b4");
  stall(ctx, 236, 282, 176, "#2a9d8f", "#f7e7b4");
  stall(ctx, 446, 292, 168, "#7b5ea7", "#ffd166");
  for (let i = 0; i < 4; i++) jar(ctx, 58 + i * 38, 364, ["#e63946", "#f4a261", "#2a9d8f", "#e9c46a"][i]);
  for (let i = 0; i < 4; i++) jar(ctx, 478 + i * 38, 364, ["#7bd3c3", "#ef6f9c", "#ffd166", "#8ecae6"][i]);
  // Steamer baskets on the middle counter.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(282 + i * 46, 348, 20, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#d9a05b";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(282 + i * 46, 340, 17, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#eec27f";
    ctx.fill();
    for (let s = 0; s < 3; s++) {
      ctx.beginPath();
      ctx.arc(274 + i * 46 + s * 8, 322 - ((t * 14 + s * 9) % 18), 3.4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,.4)";
      ctx.fill();
    }
  }
  rr(ctx, 252, 162, 140, 40, 8);
  ctx.fillStyle = "#fdf3d8";
  ctx.fill();
  ctx.strokeStyle = "#b3541e";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#8a2f12";
  ctx.font = "900 25px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(changed ? "DUMPLNGS" : "DUMPLINGS", 322, 191);
  // Shoppers and the cat who may or may not be on duty.
  person(ctx, 214, 446, 1.05, "#3a86ff", "#ffd166");
  person(ctx, 432, 452, 0.95, "#ef6f9c", "#2a9d8f");
  person(ctx, 96, 456, 0.8, "#8338ec", "#ffbe0b");
  rr(ctx, 486, 408, 84, 44, 4);
  ctx.fillStyle = "#8a5a33";
  ctx.fill();
  line(ctx, 486, 430, 570, 430, "#6b4226", 3);
  line(ctx, 528, 408, 528, 452, "#6b4226", 3);
  if (!changed) cat(ctx, 516, 398, "#f4a261");
  else {
    circle(ctx, 512, 400, 9, "#e63946");
    circle(ctx, 534, 402, 8, "#ffd166");
    circle(ctx, 523, 392, 8, "#7bd3c3");
  }
}

/* ------------------------------------------------------- Harbor at Dawn */
function gull(ctx, x, y, s, flap) {
  ctx.beginPath();
  ctx.arc(x - 11 * s, y + flap, 11 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 11 * s, y + flap, 11 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.strokeStyle = "#33415c";
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();
}
function boat(ctx, x, y, hull, sail, stripe) {
  poly(ctx, [[x - 62, y], [x + 62, y], [x + 42, y + 30], [x - 42, y + 30]], hull);
  rr(ctx, x - 62, y - 8, 124, 10, 3);
  ctx.fillStyle = "#8a5a33";
  ctx.fill();
  line(ctx, x, y - 6, x, y - 118, "#5b3a1e", 5);
  poly(ctx, [[x + 6, y - 114], [x + 6, y - 14], [x + 56, y - 14]], sail);
  if (stripe) poly(ctx, [[x + 6, y - 62], [x + 6, y - 40], [x + 33, y - 40], [x + 24, y - 62]], "#e63946");
  poly(ctx, [[x - 6, y - 100], [x - 6, y - 14], [x - 44, y - 14]], "#fdf3d8");
  circle(ctx, x - 26, y + 12, 6, "#fdf3d8");
  circle(ctx, x, y + 14, 6, "#fdf3d8");
  circle(ctx, x + 26, y + 12, 6, "#fdf3d8");
}
function drawHarbor(ctx, changed, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, "#7fb2e0");
  sky.addColorStop(0.6, "#f6c99b");
  sky.addColorStop(1, "#ffd9a0");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 330);
  circle(ctx, 96, 84, 34, "#fff3c4");
  circle(ctx, 96, 84, 46, "rgba(255,230,160,.35)");
  for (const [cx, cy, s] of [[210, 66, 1], [470, 52, 0.8], [590, 110, 0.65]]) {
    ctx.fillStyle = "rgba(255,250,240,.92)";
    for (const [ox, oy, r] of [[0, 0, 24], [24, 4, 18], [-24, 5, 17], [6, -10, 17]]) {
      ctx.beginPath();
      ctx.ellipse(cx + ox * s, cy + oy * s, r * s * 1.35, r * s * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const flap = Math.sin(t * 5) * 3;
  gull(ctx, 330, 78, 1, flap);
  gull(ctx, 368, 104, 0.8, -flap);
  gull(ctx, 436, 70, 0.9, flap);
  if (changed) gull(ctx, 402, 92, 1.05, -flap);
  // Distant headland and cottages; one window lights up on the twin.
  poly(ctx, [[0, 330], [0, 262], [120, 232], [250, 268], [300, 330]], "#5d7d6a");
  for (const [hx, hy, roof] of [[52, 282, "#b3541e"], [128, 268, "#8a4a5e"], [196, 288, "#b3541e"]]) {
    rr(ctx, hx, hy, 52, 40, 2);
    ctx.fillStyle = "#fdf3d8";
    ctx.fill();
    poly(ctx, [[hx - 6, hy + 2], [hx + 26, hy - 22], [hx + 58, hy + 2]], roof);
    rr(ctx, hx + 18, hy + 14, 16, 26, 2);
    ctx.fillStyle = "#6b4226";
    ctx.fill();
  }
  rr(ctx, 108, 292, 20, 18, 2);
  ctx.fillStyle = changed ? "#ffd166" : "#33415c";
  ctx.fill();
  if (changed) circle(ctx, 118, 301, 26, "rgba(255,209,102,.35)");
  // Lighthouse on its rock; the middle band changes colour.
  poly(ctx, [[492, 348], [520, 292], [584, 292], [616, 348]], "#6c757d");
  const bands = ["#e63946", changed ? "#2a9d8f" : "#e63946", "#e63946"];
  for (let i = 0; i < 3; i++) {
    const y = 196 + i * 34;
    const wTop = 21 + i * 3;
    const wBot = 24 + i * 3;
    poly(ctx, [[548 - wTop, y], [548 + wTop, y], [548 + wBot, y + 34], [548 - wBot, y + 34]], i % 2 ? bands[1] : "#fdf3d8");
    if (i === 0) poly(ctx, [[548 - wTop, y], [548 + wTop, y], [548 + wBot, y + 34], [548 - wBot, y + 34]], bands[0]);
    if (i === 2) poly(ctx, [[548 - wTop, y], [548 + wTop, y], [548 + wBot, y + 34], [548 - wBot, y + 34]], bands[2]);
  }
  rr(ctx, 528, 168, 40, 30, 4);
  ctx.fillStyle = "#33415c";
  ctx.fill();
  circle(ctx, 548, 183, 10, "#ffe98a");
  poly(ctx, [[522, 170], [548, 146], [574, 170]], "#b3541e");
  const beam = 0.10 + 0.05 * Math.sin(t * 1.6);
  poly(ctx, [[540, 183], [392, 150], [392, 214]], `rgba(255,233,138,${beam})`);
  // Harbour flag on the signal mast; it flips with the wind on the twin.
  line(ctx, 322, 238, 322, 128, "#5b3a1e", 5);
  const dir = changed ? -1 : 1;
  const wave = Math.sin(t * 4) * 4;
  poly(ctx, [[322, 132], [322 + dir * 46, 142 + wave], [322, 158]], "#e63946");
  poly(ctx, [[322, 132], [322 + dir * 46, 142 + wave], [322, 145]], "#ffd166");
  // Sea.
  const sea = ctx.createLinearGradient(0, 330, 0, 480);
  sea.addColorStop(0, "#2a7f9e");
  sea.addColorStop(1, "#175d7d");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, 640, 150);
  const rnd = seeded(23);
  for (let i = 0; i < 42; i++) {
    const x = rnd() * 640;
    const y = 342 + rnd() * 128;
    const w = 16 + rnd() * 30;
    line(ctx, x, y, x + w, y, `rgba(255,255,255,${0.14 + rnd() * 0.25})`, 2.4);
  }
  // Boats: the big sail keeps its stripe only in the original.
  boat(ctx, 196, 330, "#b3541e", "#fdf3d8", !changed);
  boat(ctx, 392, 362, "#2a6f97", "#ffe9bb", true);
  // Buoy with a lamp that goes out.
  poly(ctx, [[442, 392], [482, 392], [472, 366], [452, 366]], "#e63946");
  rr(ctx, 452, 378, 20, 7, 2);
  ctx.fillStyle = "#fdf3d8";
  ctx.fill();
  line(ctx, 462, 366, 462, 348, "#33415c", 4);
  circle(ctx, 462, 342, 8, changed ? "#5b6b7f" : "#ffe98a");
  if (!changed) circle(ctx, 462, 342, 18, "rgba(255,233,138,.4)");
  ctx.beginPath();
  ctx.ellipse(462, 398, 34, 6, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,.5)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // Dock, barrels (three, then two) and crates.
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(0, 424, 300, 16);
  for (let i = 0; i < 6; i++) ctx.fillRect(14 + i * 52, 440, 12, 40);
  const barrels = changed ? 2 : 3;
  for (let i = 0; i < barrels; i++) {
    const bx = 64 + i * 40;
    rr(ctx, bx - 16, 376, 32, 48, 9);
    ctx.fillStyle = "#9c6644";
    ctx.fill();
    line(ctx, bx - 16, 390, bx + 16, 390, "#5b3a1e", 3.4);
    line(ctx, bx - 16, 410, bx + 16, 410, "#5b3a1e", 3.4);
  }
  rr(ctx, 206, 386, 52, 38, 3);
  ctx.fillStyle = "#b07d4f";
  ctx.fill();
  line(ctx, 206, 386, 258, 424, "#7a5230", 3);
  line(ctx, 258, 386, 206, 424, "#7a5230", 3);
  person(ctx, 282, 424, 0.85, "#e4572e", "#33415c");
}

/* --------------------------------------------------------- Moon Garden */
function tree(ctx, x, y, s, leaf) {
  poly(ctx, [[x - 9 * s, y], [x - 4 * s, y - 90 * s], [x + 5 * s, y - 90 * s], [x + 10 * s, y]], "#4a3220");
  for (const [ox, oy, r] of [[0, -128, 52], [-42, -100, 38], [42, -102, 40], [0, -88, 44]]) {
    circle(ctx, x + ox * s, y + oy * s, r * s, leaf);
  }
  const rnd = seeded(Math.round(x));
  for (let i = 0; i < 16; i++) {
    circle(ctx, x + (rnd() - 0.5) * 110 * s, y - (80 + rnd() * 90) * s, 3.2 * s, "rgba(190,240,200,.5)");
  }
}
function flower(ctx, x, y, petal, s = 1) {
  line(ctx, x, y, x, y - 16 * s, "#2f7d4f", 2.4 * s);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 7 * s, y - 20 * s + Math.sin(a) * 7 * s, 6 * s, petal);
  }
  circle(ctx, x, y - 20 * s, 4.4 * s, "#ffd166");
}
function drawGarden(ctx, changed, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, "#101c3f");
  sky.addColorStop(0.6, "#1d3358");
  sky.addColorStop(1, "#27504a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 480);
  stars(ctx, 90, 41, 240);
  circle(ctx, 86, 66, 27, "#f7e7b4");
  circle(ctx, 98, 58, 23, "#14244c");
  // Clock tower; its hands jump an hour on the twin.
  rr(ctx, 508, 108, 64, 210, 4);
  ctx.fillStyle = "#31456e";
  ctx.fill();
  poly(ctx, [[500, 112], [540, 62], [580, 112]], "#1d2c4e");
  circle(ctx, 540, 140, 27, "#fdf3d8");
  ctx.beginPath();
  ctx.arc(540, 140, 27, 0, Math.PI * 2);
  ctx.strokeStyle = "#8a6d2f";
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 540 + Math.sin(a) * 21, 140 - Math.cos(a) * 21, 540 + Math.sin(a) * 24.5, 140 - Math.cos(a) * 24.5, "#4a3a10", 2);
  }
  const hourA = ((changed ? 10 : 9) / 12) * Math.PI * 2;
  line(ctx, 540, 140, 540 + Math.sin(hourA) * 14, 140 - Math.cos(hourA) * 14, "#22203a", 4.4);
  line(ctx, 540, 140, 540, 140 - 21, "#22203a", 3);
  circle(ctx, 540, 140, 3.4, "#b3541e");
  rr(ctx, 526, 196, 28, 40, 12);
  ctx.fillStyle = "#ffd98a";
  ctx.fill();
  // Trees and the owl, eyes shut here, open on the twin.
  tree(ctx, 112, 330, 1.15, "#1e4d3a");
  tree(ctx, 452, 322, 0.9, "#265c43");
  tree(ctx, 620, 340, 1.0, "#1e4d3a");
  line(ctx, 74, 196, 152, 186, "#4a3220", 9);
  ctx.beginPath();
  ctx.ellipse(112, 160, 21, 27, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#8a6642";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(112, 170, 13, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#d9b98a";
  ctx.fill();
  poly(ctx, [[94, 140], [98, 124], [108, 138]], "#8a6642");
  poly(ctx, [[130, 140], [126, 124], [116, 138]], "#8a6642");
  if (changed) {
    circle(ctx, 103, 152, 6.4, "#fff");
    circle(ctx, 121, 152, 6.4, "#fff");
    circle(ctx, 103, 152, 3.2, "#22203a");
    circle(ctx, 121, 152, 3.2, "#22203a");
  } else {
    ctx.beginPath(); ctx.arc(103, 152, 6, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = "#3a2a16"; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(121, 152, 6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }
  poly(ctx, [[107, 160], [117, 160], [112, 167]], "#f59e3c");
  // Iron gate with a lantern that shrinks.
  for (let i = 0; i < 7; i++) line(ctx, 386 + i * 15, 318, 386 + i * 15, 232, "#22293f", 4);
  line(ctx, 380, 246, 482, 246, "#22293f", 5);
  line(ctx, 380, 300, 482, 300, "#22293f", 5);
  line(ctx, 430, 232, 430, 208, "#22293f", 4);
  lantern(ctx, 430, 196, changed ? 13 : 21, "#ffd166", "rgba(120,70,10,.5)");
  // Vine on the left wall; one flower blooms on the twin.
  ctx.beginPath();
  ctx.moveTo(38, 420);
  ctx.bezierCurveTo(70, 340, 30, 300, 64, 220);
  ctx.strokeStyle = "#2f7d4f";
  ctx.lineWidth = 5;
  ctx.stroke();
  const rndV = seeded(9);
  for (let i = 0; i < 12; i++) {
    const y = 240 + i * 15;
    const x = 48 + Math.sin(i * 1.4) * 18 + rndV() * 8;
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 6, i, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? "#35a05f" : "#2f7d4f";
    ctx.fill();
  }
  if (changed) flower(ctx, 64, 282, "#ef6f9c", 1.25);
  // Lawn, path and pond.
  ctx.fillStyle = "#1d4a38";
  ctx.fillRect(0, 318, 640, 162);
  poly(ctx, [[286, 480], [330, 352], [372, 352], [430, 480]], "#c9b48a");
  ctx.beginPath();
  ctx.ellipse(196, 442, 118, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#1d5f7a";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(196, 438, 104, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#2a7f9e";
  ctx.fill();
  for (const [lx, ly] of [[140, 436], [258, 448], [196, 428]]) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, 15, 6, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = "#35a05f";
    ctx.fill();
  }
  if (changed) {
    ctx.beginPath();
    ctx.ellipse(252, 438, 17, 7, -0.25, 0, Math.PI * 2);
    ctx.fillStyle = "#f4843c";
    ctx.fill();
    poly(ctx, [[267, 438], [280, 430], [280, 447]], "#f4843c");
    circle(ctx, 242, 436, 2.2, "#22203a");
    ctx.beginPath();
    ctx.ellipse(252, 442, 26, 9, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Fountain: three arcs, then two.
  ctx.beginPath();
  ctx.ellipse(320, 352, 62, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#5d7d8a";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(320, 347, 54, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#7fd4e8";
  ctx.fill();
  rr(ctx, 312, 296, 16, 52, 4);
  ctx.fillStyle = "#5d7d8a";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(320, 296, 30, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#7fd4e8";
  ctx.fill();
  circle(ctx, 320, 282, 7, "#aee9f5");
  if (!changed) {
    // The centre jet the twin loses: a tall plume over the basin.
    ctx.beginPath();
    ctx.moveTo(320, 282);
    ctx.quadraticCurveTo(313, 238, 320, 226);
    ctx.quadraticCurveTo(327, 238, 320, 282);
    ctx.strokeStyle = "rgba(174,233,245,.9)";
    ctx.lineWidth = 3.6;
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.9 + i * 0.2) % 1;
      circle(ctx, 320 + Math.sin(u * 9 + i) * 5, 282 - u * 54, 2.8, "rgba(220,248,255,.95)");
    }
  }
  const arcs = [-1, 1];
  for (const dir of arcs) {
    ctx.beginPath();
    ctx.moveTo(320, 280);
    ctx.quadraticCurveTo(320 + dir * 34, 246, 320 + dir * 48, 344);
    ctx.strokeStyle = "rgba(174,233,245,.85)";
    ctx.lineWidth = 3.4;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const u = ((t * 0.7 + i * 0.25) % 1);
      const x = (1 - u) * (1 - u) * 320 + 2 * (1 - u) * u * (320 + dir * 34) + u * u * (320 + dir * 48);
      const y = (1 - u) * (1 - u) * 280 + 2 * (1 - u) * u * 246 + u * u * 344;
      circle(ctx, x, y, 2.6, "rgba(220,248,255,.9)");
    }
  }
  // Bench, with a hat left on it only on the twin.
  for (let i = 0; i < 3; i++) {
    rr(ctx, 128, 348 + i * 13, 104, 8, 3);
    ctx.fillStyle = "#7a5230";
    ctx.fill();
  }
  rr(ctx, 124, 390, 112, 9, 3);
  ctx.fillStyle = "#8a5a33";
  ctx.fill();
  line(ctx, 136, 399, 136, 420, "#22293f", 5);
  line(ctx, 224, 399, 224, 420, "#22293f", 5);
  if (changed) {
    ctx.beginPath();
    ctx.ellipse(178, 386, 24, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#e63946";
    ctx.fill();
    rr(ctx, 164, 364, 28, 22, 6);
    ctx.fillStyle = "#e63946";
    ctx.fill();
    rr(ctx, 164, 378, 28, 7, 2);
    ctx.fillStyle = "#ffd166";
    ctx.fill();
  }
  // Flower beds; one rose turns violet.
  const bed = seeded(31);
  for (let i = 0; i < 14; i++) {
    flower(ctx, 452 + bed() * 170, 416 + bed() * 44, ["#ef6f9c", "#ffd166", "#f4843c", "#c77dff"][i % 4], 0.9);
  }
  flower(ctx, 500, 424, changed ? "#9d4edd" : "#e63946", 1.5);
  for (let i = 0; i < 8; i++) flower(ctx, 24 + bed() * 90, 436 + bed() * 34, ["#ffd166", "#ef6f9c"][i % 2], 0.85);
  // Mushrooms by the path: two, then three.
  const shrooms = changed ? [[548, 446], [580, 452], [566, 432]] : [[548, 446], [580, 452]];
  for (const [mx, my] of shrooms) {
    rr(ctx, mx - 5, my - 14, 10, 15, 3);
    ctx.fillStyle = "#fdf3d8";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mx, my - 13, 15, Math.PI, 0);
    ctx.fillStyle = "#e63946";
    ctx.fill();
    circle(ctx, mx - 6, my - 20, 2.8, "#fff");
    circle(ctx, mx + 5, my - 24, 2.2, "#fff");
  }
  // Fireflies; a matched pair hovers together on the twin.
  const rndF = seeded(53);
  for (let i = 0; i < 22; i++) {
    const x = rndF() * 640;
    const y = 120 + rndF() * 300;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + i * 2.1));
    circle(ctx, x, y, 6, `rgba(255,240,150,${0.16 * glow})`);
    circle(ctx, x, y, 2.2, `rgba(255,244,180,${glow})`);
  }
  if (changed) {
    for (const [fx, fy] of [[366, 122], [388, 134]]) {
      circle(ctx, fx, fy, 13, "rgba(255,240,150,.4)");
      circle(ctx, fx, fy, 3.6, "#fff6b8");
    }
  }
}

const PAINTERS = { market: drawMarket, harbor: drawHarbor, garden: drawGarden };

export function paintScene(ctx, levelId, changed, timeSeconds) {
  const paint = PAINTERS[levelId] || drawMarket;
  ctx.save();
  paint(ctx, changed, timeSeconds);
  vignette(ctx);
  ctx.restore();
}

// A soft vignette finishes each panel like a picture-book plate.
function vignette(ctx) {
  const g = ctx.createRadialGradient(320, 230, 240, 320, 240, 470);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(8,6,28,.34)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 480);
}

export const SCENE_TITLES = {
  market: "Night Market",
  harbor: "Harbor at Dawn",
  garden: "Moon Garden",
};
