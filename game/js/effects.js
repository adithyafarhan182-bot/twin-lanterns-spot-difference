// Everything drawn over a scene: found rings, the hint pulse, wrong-tap
// crosses, floating score popups and the keyboard twin reticle.

export function drawFoundRing(ctx, diff, bornAt, now) {
  const age = now - bornAt;
  const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.45 : 1;
  const r = Math.max(24, diff.r * 0.82) * pop;
  ctx.save();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(20,60,30,.55)";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#37e08b";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r + 6, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,217,138,.9)";
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -now * 22;
  ctx.stroke();
  ctx.setLineDash([]);
  // Little check badge at the ring's shoulder.
  const bx = diff.x + r * 0.72;
  const by = diff.y - r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = "#37e08b";
  ctx.fill();
  ctx.strokeStyle = "#0d3b22";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1.5, by + 4);
  ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.strokeStyle = "#07331c";
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

export function drawHintPulse(ctx, diff, startedAt, now) {
  const age = now - startedAt;
  if (age > 2.4) return false;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const phase = (age * 0.85 + i / 3) % 1;
    const r = 18 + phase * 74;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,217,138,${(1 - phase) * 0.95})`;
    ctx.lineWidth = 4.5 - phase * 2.5;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, 15 + Math.sin(now * 9) * 2.5, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd98a";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  return true;
}

export function drawWrongCross(ctx, mark, now) {
  const age = now - mark.at;
  if (age > 0.8) return false;
  const alpha = 1 - age / 0.8;
  const s = 15;
  ctx.save();
  ctx.strokeStyle = `rgba(230,57,70,${alpha})`;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(mark.x - s, mark.y - s);
  ctx.lineTo(mark.x + s, mark.y + s);
  ctx.moveTo(mark.x + s, mark.y - s);
  ctx.lineTo(mark.x - s, mark.y + s);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mark.x, mark.y, 24 + age * 26, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(230,57,70,${alpha * 0.6})`;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  return true;
}

export function drawScorePopup(ctx, popup, now) {
  const age = now - popup.at;
  if (age > 1.15) return false;
  const rise = age * 46;
  ctx.save();
  ctx.font = "900 25px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.globalAlpha = 1 - Math.max(0, age - 0.7) / 0.45;
  ctx.lineWidth = 5;
  ctx.strokeStyle = "rgba(30,18,60,.85)";
  ctx.strokeText(popup.text, popup.x, popup.y - 34 - rise);
  ctx.fillStyle = popup.color;
  ctx.fillText(popup.text, popup.x, popup.y - 34 - rise);
  ctx.restore();
  return true;
}

// Confetti burst over a ring the moment it lands, for the satisfying pop.
export function drawFindBurst(ctx, diff, bornAt, now) {
  const age = now - bornAt;
  if (age > 0.65) return;
  ctx.save();
  const colors = ["#ffd166", "#37e08b", "#ef6f9c", "#7bd3c3"];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + bornAt;
    const dist = 16 + age * 95;
    const x = diff.x + Math.cos(a) * dist;
    const y = diff.y + Math.sin(a) * dist + age * age * 60;
    ctx.globalAlpha = 1 - age / 0.65;
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(x - 3, y - 2, 6, 4);
  }
  ctx.restore();
}

// The keyboard reticle is mirrored on both panels so eyes can compare.
export function drawReticle(ctx, x, y, now) {
  const r = 26 + Math.sin(now * 4) * 2;
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,.95)";
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = now * 18;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 3;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * (r + 4), y + dy * (r + 4));
    ctx.lineTo(x + dx * (r + 14), y + dy * (r + 14));
    ctx.stroke();
  }
  ctx.restore();
}
