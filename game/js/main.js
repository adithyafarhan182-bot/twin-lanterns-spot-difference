// Twin Lanterns game loop: state, input, timer, hints and scoring.
// Two canvases show the same procedural scene; the right one carries the
// differences. A tap on either panel marks both.

import { LEVELS, levelByIndex, differenceAt, unfoundDifferences, SCENE_W, SCENE_H } from "./differences.js";
import { paintScene } from "./scenes.js";
import { drawFoundRing, drawFindBurst, drawHintPulse, drawWrongCross, drawScorePopup, drawReticle } from "./effects.js";
import { playFound, playWrong, playHint, playTick, playWin, playLose, playLevelStart } from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvasLeft = $("canvas-left");
const canvasRight = $("canvas-right");
const ctxLeft = canvasLeft.getContext("2d");
const ctxRight = canvasRight.getContext("2d");

const state = {
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  hintsLeft: 3,
  hint: null, // { diff, at }
  wrongMarks: [],
  popups: [],
  secondsLeft: 90,
  playing: false,
  paused: false,
  finished: false,
  reticle: { x: SCENE_W / 2, y: SCENE_H / 2, shown: false },
  lastTickSecond: -1,
  startedAt: performance.now(),
};

// Screenshot staging (?shot=cover|harbor|garden|win): a frozen mid-hunt
// moment rendered by the real game, so the cover shows the hunt in flight.
const shotMode = new URLSearchParams(location.search).get("shot");
const SHOTS = {
  cover: { level: 0, found: ["lantern-color", "cat-gone"], seconds: 63, score: 475, streak: 2, hints: 3 },
  harbor: { level: 1, found: ["sail-stripe", "gull-extra", "barrel-count"], seconds: 71, score: 1240, streak: 3, hints: 2, hint: "lighthouse-band" },
  garden: { level: 2, found: ["owl-eyes", "bench-hat", "rose-color", "pond-fish"], seconds: 24, score: 2180, streak: 4, hints: 1 },
  win: { level: 0, found: "all", seconds: 41, score: 1515, streak: 5, hints: 2 },
};

function level() {
  return levelByIndex(state.levelIndex);
}

function startLevel(index, keepScore) {
  state.levelIndex = index;
  const lv = level();
  state.found = new Set();
  state.foundAt = new Map();
  state.hint = null;
  state.wrongMarks = [];
  state.popups = [];
  state.streak = 0;
  state.hintsLeft = lv.hints;
  state.secondsLeft = lv.seconds;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  $("overlay").hidden = true;
  $("last-find").textContent = lv.tagline;
  $("btn-pause").innerHTML = "⏸ Pause <kbd>P</kbd>";
  refreshHud();
  toast(`${lv.name} — find ${lv.differences.length} differences!`);
}

function refreshHud() {
  const lv = level();
  const remain = lv.differences.length - state.found.size;
  $("level-name").textContent = lv.name;
  $("remain-num").textContent = remain;
  $("found-dots").textContent =
    "●".repeat(state.found.size) + "○".repeat(remain);
  $("score").textContent = state.score.toLocaleString("en-US");
  $("streak").textContent = `×${state.streak}`;
  $("hints").textContent = state.hintsLeft > 0 ? "💡".repeat(state.hintsLeft) : "—";
  $("btn-hint").disabled = state.hintsLeft <= 0 || !state.playing || state.paused;
  const total = lv.seconds;
  const pct = Math.max(0, Math.min(100, (state.secondsLeft / total) * 100));
  const fill = $("timer-fill");
  fill.style.width = `${pct}%`;
  fill.classList.toggle("low", state.secondsLeft <= 20);
  const s = Math.max(0, Math.ceil(state.secondsLeft));
  $("timer-text").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  $("timer-text").style.color = state.secondsLeft <= 20 ? "#ff8c8c" : "";
}

let toastTimer = 0;
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

function nowSeconds() {
  return (performance.now() - state.startedAt) / 1000;
}

function markAt(x, y) {
  if (!state.playing || state.paused || state.finished) return;
  const lv = level();
  const diff = differenceAt(lv, state.found, x, y);
  const now = nowSeconds();
  if (diff) {
    state.found.add(diff.id);
    state.foundAt.set(diff.id, now);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 200 + (state.streak - 1) * 50;
    state.score += gained;
    state.popups.push({ x: diff.x, y: diff.y, at: now, text: `+${gained}`, color: "#8ef0c1" });
    if (state.hint && state.hint.diff.id === diff.id) state.hint = null;
    $("last-find").textContent = `✓ ${diff.label}`;
    playFound(state.streak);
    refreshHud();
    if (state.found.size === lv.differences.length) winLevel();
  } else {
    state.streak = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - 5);
    state.wrongMarks.push({ x, y, at: now });
    state.popups.push({ x, y, at: now, text: "−5s", color: "#ff9d9d" });
    for (const panel of [$("panel-left"), $("panel-right")]) {
      panel.classList.remove("shake");
      void panel.offsetWidth;
      panel.classList.add("shake");
    }
    playWrong();
    refreshHud();
    if (state.secondsLeft <= 0) loseLevel();
  }
}

function useHint() {
  if (!state.playing || state.paused || state.finished) return;
  if (state.hintsLeft <= 0) {
    toast("No hints left — trust your eyes!");
    return;
  }
  const open = unfoundDifferences(level(), state.found);
  if (!open.length) return;
  const diff = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 150);
  state.hint = { diff, at: nowSeconds() };
  toast("💡 Watch for the golden pulse… (−150)");
  playHint();
  refreshHud();
}

function winLevel() {
  state.finished = true;
  state.playing = false;
  const bonus = Math.ceil(state.secondsLeft) * 10;
  state.score += bonus;
  playWin();
  refreshHud();
  const lv = level();
  const isLast = state.levelIndex >= LEVELS.length - 1;
  $("overlay-title").textContent = isLast ? "🏆 Master of Twin Lanterns!" : "🎉 Level clear!";
  $("overlay-body").innerHTML =
    `All ${lv.differences.length} differences found in <b>${lv.name.split("· ")[1]}</b>.<br>` +
    `Time bonus <b>+${bonus}</b> · Best streak <b>×${state.bestStreak}</b> · Score <b>${state.score.toLocaleString("en-US")}</b>`;
  $("overlay-btn").textContent = isLast ? "Play again from Level 1 ↺" : `Next: ${LEVELS[state.levelIndex + 1].name.split("· ")[1]} →`;
  $("overlay").hidden = false;
}

function loseLevel() {
  state.finished = true;
  state.playing = false;
  playLose();
  const lv = level();
  const remain = lv.differences.length - state.found.size;
  $("overlay-title").textContent = "⏰ Time's up!";
  $("overlay-body").innerHTML =
    `${remain} difference${remain === 1 ? "" : "s"} stayed hidden in <b>${lv.name.split("· ")[1]}</b>.<br>` +
    `Score <b>${state.score.toLocaleString("en-US")}</b> — the lanterns believe in you.`;
  $("overlay-btn").textContent = "Try this level again ↺";
  $("overlay").hidden = false;
}

function togglePause() {
  if (!state.playing || state.finished) return;
  state.paused = !state.paused;
  $("btn-pause").innerHTML = state.paused ? "▶ Resume <kbd>P</kbd>" : "⏸ Pause <kbd>P</kbd>";
  if (state.paused) {
    $("overlay-title").textContent = "⏸ Paused";
    $("overlay-body").textContent = "The twins wait patiently. No peeking while paused!";
    $("overlay-btn").textContent = "Resume ▶";
    $("overlay").hidden = false;
  } else {
    $("overlay").hidden = true;
  }
  refreshHud();
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

for (const canvas of [canvasLeft, canvasRight]) {
  canvas.addEventListener("pointerdown", (event) => {
    const p = canvasPoint(canvas, event);
    state.reticle = { x: p.x, y: p.y, shown: false };
    markAt(p.x, p.y);
  });
}

$("btn-hint").addEventListener("click", useHint);
$("btn-pause").addEventListener("click", togglePause);
$("btn-restart").addEventListener("click", () => startLevel(state.levelIndex, state.levelIndex > 0));
$("overlay-btn").addEventListener("click", () => {
  if (state.paused) return togglePause();
  playLevelStart();
  if (state.finished && state.found.size === level().differences.length) {
    const next = state.levelIndex + 1;
    startLevel(next >= LEVELS.length ? 0 : next, next < LEVELS.length);
  } else {
    startLevel(state.levelIndex, state.levelIndex > 0);
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 42 : 16;
  if (key === "h") return useHint();
  if (key === "r") return startLevel(state.levelIndex, state.levelIndex > 0);
  if (key === "p" || key === " ") {
    event.preventDefault();
    return togglePause();
  }
  if (["1", "2", "3"].includes(key)) return startLevel(Number(key) - 1, false);
  const moves = {
    arrowleft: [-step, 0], arrowright: [step, 0],
    arrowup: [0, -step], arrowdown: [0, step],
    a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    state.reticle.shown = true;
    state.reticle.x = Math.max(10, Math.min(SCENE_W - 10, state.reticle.x + moves[key][0]));
    state.reticle.y = Math.max(10, Math.min(SCENE_H - 10, state.reticle.y + moves[key][1]));
  } else if (key === "enter") {
    state.reticle.shown = true;
    markAt(state.reticle.x, state.reticle.y);
  }
});

function drawPanel(ctx, changed, now) {
  paintScene(ctx, level().id, changed, shotMode ? 2.4 : now);
  for (const diff of level().differences) {
    if (state.found.has(diff.id)) {
      const bornAt = state.foundAt.get(diff.id) ?? now - 1;
      drawFoundRing(ctx, diff, bornAt, now);
      drawFindBurst(ctx, diff, bornAt, now);
    }
  }
  if (state.hint && !drawHintPulse(ctx, state.hint.diff, state.hint.at, now)) {
    state.hint = null;
  }
  state.wrongMarks = state.wrongMarks.filter((mark) => drawWrongCross(ctx, mark, now));
  state.popups = state.popups.filter((popup) => drawScorePopup(ctx, popup, now));
  if (state.reticle.shown && state.playing && !state.paused) {
    drawReticle(ctx, state.reticle.x, state.reticle.y, now);
  }
  if (state.paused) {
    ctx.fillStyle = "rgba(13,10,36,.72)";
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    ctx.fillStyle = "#ffd98a";
    ctx.font = "900 34px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("⏸ PAUSED", SCENE_W / 2, SCENE_H / 2);
  }
}

let lastFrame = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.1, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (state.playing && !state.paused && !state.finished && !shotMode) {
    state.secondsLeft -= dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      refreshHud();
      loseLevel();
    } else {
      refreshHud();
    }
  }
  const now = shotMode ? 6 : nowSeconds();
  drawPanel(ctxLeft, false, now);
  drawPanel(ctxRight, true, now);
  requestAnimationFrame(frame);
}

function stageShot(name) {
  const shot = SHOTS[name];
  if (!shot) return false;
  startLevel(shot.level, false);
  const lv = level();
  const foundIds = shot.found === "all" ? lv.differences.map((d) => d.id) : shot.found;
  for (const id of foundIds) {
    state.found.add(id);
    state.foundAt.set(id, 4.6);
  }
  state.secondsLeft = shot.seconds;
  state.score = shot.score;
  state.streak = shot.streak;
  state.bestStreak = shot.streak;
  state.hintsLeft = shot.hints;
  if (shot.hint) {
    const diff = lv.differences.find((d) => d.id === shot.hint);
    state.hint = { diff, at: 5.55 };
  }
  const last = lv.differences.find((d) => d.id === foundIds[foundIds.length - 1]);
  if (last) $("last-find").textContent = `✓ ${last.label}`;
  $("toast").hidden = true;
  if (name === "win") {
    state.finished = false;
    state.playing = true;
    winLevel(); // adds the time bonus to the staged score, HUD and card agree
    refreshHud();
  } else {
    refreshHud();
  }
  return true;
}

if (!stageShot(shotMode)) startLevel(0, false);
requestAnimationFrame(frame);
