// The three hunts. Every difference is data: where it sits in the 640x480
// scene, how generous its tap ring is, and the words shown when it is found.
// scenes.js reads the same ids to paint the changed panel, so a difference
// can never drift away from the artwork it describes.

export const SCENE_W = 640;
export const SCENE_H = 480;

export const LEVELS = [
  {
    id: "market",
    name: "Level 1 · Night Market",
    tagline: "Lanterns, dumplings and one very smug cat.",
    seconds: 90,
    hints: 3,
    differences: [
      { id: "lantern-color", x: 128, y: 96, r: 34, label: "The big lantern changed colour" },
      { id: "cat-gone", x: 528, y: 398, r: 36, label: "The cat on the crates vanished" },
      { id: "sign-word", x: 322, y: 188, r: 40, label: "The stall sign lost a letter" },
      { id: "moon-star", x: 542, y: 74, r: 38, label: "A star appeared beside the moon" },
      { id: "kite-tail", x: 448, y: 168, r: 40, label: "The kite grew a longer tail" },
    ],
  },
  {
    id: "harbor",
    name: "Level 2 · Harbor at Dawn",
    tagline: "Sails, gulls and a lighthouse that blinks twice.",
    seconds: 105,
    hints: 3,
    differences: [
      { id: "sail-stripe", x: 214, y: 278, r: 36, label: "The big sail lost its stripe" },
      { id: "lighthouse-band", x: 548, y: 232, r: 38, label: "A lighthouse band turned teal" },
      { id: "gull-extra", x: 402, y: 92, r: 32, label: "An extra gull joined the flock" },
      { id: "barrel-count", x: 104, y: 402, r: 42, label: "One barrel rolled away" },
      { id: "flag-flip", x: 322, y: 150, r: 36, label: "The harbour flag flipped direction" },
      { id: "buoy-light", x: 462, y: 356, r: 34, label: "The buoy lamp went out" },
      { id: "window-lit", x: 118, y: 300, r: 30, label: "A cottage window lit up" },
    ],
  },
  {
    id: "garden",
    name: "Level 3 · Moon Garden",
    tagline: "Ten quiet changes hide among the fireflies.",
    seconds: 120,
    hints: 3,
    differences: [
      { id: "owl-eyes", x: 112, y: 150, r: 30, label: "The owl opened its eyes" },
      { id: "fountain-drop", x: 320, y: 268, r: 34, label: "The fountain lost a water arc" },
      { id: "rose-color", x: 500, y: 404, r: 30, label: "One rose turned violet" },
      { id: "bench-hat", x: 178, y: 372, r: 32, label: "A hat appeared on the bench" },
      { id: "mushroom-count", x: 566, y: 430, r: 30, label: "A third mushroom sprouted" },
      { id: "gate-lantern", x: 430, y: 196, r: 30, label: "The gate lantern shrank" },
      { id: "pond-fish", x: 252, y: 438, r: 32, label: "A koi surfaced in the pond" },
      { id: "vine-flower", x: 64, y: 262, r: 28, label: "A vine flower bloomed" },
      { id: "clock-hand", x: 540, y: 140, r: 34, label: "The tower clock jumped an hour" },
      { id: "firefly-pair", x: 376, y: 128, r: 30, label: "Two fireflies paired up" },
    ],
  },
];

export function levelByIndex(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}

// Nearest unfound difference whose ring contains the tap, or null.
export function differenceAt(level, foundIds, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of level.differences) {
    if (foundIds.has(diff.id)) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

export function unfoundDifferences(level, foundIds) {
  return level.differences.filter((diff) => !foundIds.has(diff.id));
}
