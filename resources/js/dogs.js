/* Living dot-matrix meadow mascots: Ivan (40 lb male Shiba Inu) and Button (20 lb female Sheltie). */
(function () {
  "use strict";

  // Pre-baked side-profile silhouettes so Safari, Chrome, and Firefox render
  // identical dot lattices without runtime SVG rasterization.
  //   # = main coat   o = cream/white markings   t = tan cheek/brow
  //   d = dark fur accent   n = nose   . = empty/eye/smile
  const SHIBA_GRID = [
    "...........................#......#",
    "..........................##......#",
    "..........................#o#....##d",
    ".........................##o##...##d",
    ".........................#ooo######d",
    ".........................#ooo######dd",
    "........................##ooo########",
    ".............dd.........##########.##",
    "...........ddddd........#########..######",
    "..........dddddddd.....##################n",
    ".........dddddoooodd...##################n",
    "........d#####oooo##...#####ooooo##oo....o",
    ".......dd#####oooo##..#####ooooooo#oooooo",
    ".......dd#####..oo##.#######ooooooo#",
    ".......dd####...###.########oooooooo",
    ".......dd###....###############oooooo",
    ".......dd###.......############oooooo#",
    ".......dd####.....#############ooooooo",
    "........#oooo....##############ooooooo",
    "........#ooooo..###############ooooooo",
    "........#ooooo#################ooooooo",
    "........#ooooo#################ooooooo",
    ".........ooooo##################oooooo",
    "..........oooo###################oooo",
    "...........ooo####################o##",
    "............oo#######################",
    ".............o#######################",
    ".............########################",
    ".............########################",
    "..............#############.#########",
    "...............###########..#########",
    "................########oo..######oooo",
    "...................#####ooo..#ooooooooo"
  ];

  const BUTTON_GRID = [
    "....................d",
    "..............ddd..ddd##",
    ".............ddddd..dd##",
    ".............dddd...####",
    "..............####..####",
    "...............##########",
    "..............#tt########",
    "..............###########",
    "............###..########",
    ".......oooooo#############",
    ".......nooooo####tt#######",
    ".......no...o##ttttt######",
    ".......oooooo###tttt#######d",
    ".............oooooooo######dd",
    ".............oooooooo#####ddd#",
    "............ooooooooo####ddd###",
    "............ooooooooo####ddd####",
    "............ooooooooo###ddd######",
    "............ooooooooo##ddd#######d",
    "...........oooooooooo##ddd######ddd",
    "...........oooooooooo#ddd#######ddd#",
    "...........oooooooooo#dd######dddd###...........oo",
    "...........oooooooooo#dd######ddddd###.........oooo",
    "............ooooooooo########ddddddd##.......oooooo",
    ".............oooooooo########ddd#dddd#.....ooooooo",
    "..............ooooooo#######ddd###ddd######oooooo",
    "...............ooo.oo######dddd####ddd#####oooooo",
    "...............ooo.oo######ddd######d######oooooo",
    "..............oooo.oo######ddd######d######ooooo",
    "..............oooo.oo######dddd############ooo",
    ".............oooooooo#######dddd###.#oooooooo",
    "............ooooooooo#..#######.......oooo"
  ];

  const CYCLE_DURATION = 34;
  const ARC_DOTS = 88;
  const GRASS_DOTS = 36;
  const MOTE_DOTS = 14;
  const MAX_NODES = 88;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function fract(v) {
    return v - Math.floor(v);
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function springBounce(dt, freq, decay) {
    return dt > 0 ? smoothstep(0, 0.14, dt) * Math.exp(-decay * dt) * Math.sin(freq * dt) : 0;
  }

  function parseHex(hex, fallback) {
    let s = (hex || "").trim().replace(/^#/, "");
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    if (s.length !== 6) return fallback;
    const n = parseInt(s, 16);
    return isNaN(n) ? fallback : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // Peel silhouette layers inward so dots shade naturally from sunlit edge to plush core.
  function computeDepthMap(cells) {
    const depth = new Map();
    let frontier = new Set(cells.map(({gx, gy}) => gx + "," + gy));
    for (let d = 0; frontier.size; d++) {
      const next = new Set();
      for (const key of frontier) {
        const [x, y] = key.split(",").map(Number);
        if (
          frontier.has((x - 1) + "," + y) &&
          frontier.has((x + 1) + "," + y) &&
          frontier.has(x + "," + (y - 1)) &&
          frontier.has(x + "," + (y + 1))
        ) {
          next.add(key);
        } else {
          depth.set(key, d);
        }
      }
      frontier = next;
    }
    return depth;
  }

  // Pre-bake 64x64 quadratic-falloff radial glow sprite for crisp dark-mode halos.
  function makeGlowSprite(rgb) {
    const size = 64;
    const half = size / 2;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const octx = off.getContext("2d");
    const img = octx.createImageData(size, size);
    const data = img.data;
    const r = Math.round(rgb[0]);
    const g = Math.round(rgb[1]);
    const b = Math.round(rgb[2]);
    for (let y = 0; y < size; y++) {
      const dy = y + 0.5 - half;
      for (let x = 0; x < size; x++) {
        const dx = x + 0.5 - half;
        const t = 1 - Math.hypot(dx, dy) / half;
        const idx = (y * size + x) * 4;
        if (t > 0) {
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = Math.round(t * t * 255);
        }
      }
    }
    octx.putImageData(img, 0, 0);
    return off;
  }

  function parseDogGrid(rows, kind, facesRight) {
    const cells = [];
    const h = rows.length;
    const w = Math.max(...rows.map(r => r.length));
    for (let gy = 0; gy < h; gy++) {
      const r = rows[gy];
      for (let gx = 0; gx < r.length; gx++) {
        const ch = r.charAt(gx);
        if (ch === "#" || ch === "o" || ch === "d" || ch === "t" || ch === "n") {
          cells.push({gx, gy, ch});
        }
      }
    }
    const depthMap = computeDepthMap(cells);
    const maxY = h - 1;
    const cx = w / 2;
    return cells.map(c => {
      // Feet rest cleanly at ny = 0; silhouette centers on nx = 0.
      const nx = (c.gx + 0.5 - cx) / h;
      const ny = (c.gy + 0.5 - maxY) / h;
      const dp = Math.min(depthMap.get(c.gx + "," + c.gy) || 0, 5) / 5;
      const head = facesRight
        ? smoothstep(-0.02, 0.20, nx) * (1 - smoothstep(-0.56, -0.34, ny))
        : smoothstep(0.02, -0.20, nx) * (1 - smoothstep(-0.56, -0.34, ny));
      const chestBow = facesRight
        ? (1 - smoothstep(-0.24, -0.02, ny)) * smoothstep(-0.26, 0.20, nx)
        : (1 - smoothstep(-0.24, -0.02, ny)) * smoothstep(0.26, -0.20, nx);
      const tail = facesRight
        ? (1 - smoothstep(-0.26, -0.06, nx)) * (1 - smoothstep(-0.18, -0.04, ny))
        : smoothstep(0.22, 0.44, nx) * (1 - smoothstep(-0.26, -0.02, ny));
      const tailTip = facesRight
        ? clamp((-0.24 - nx) / 0.24, 0, 1) * tail
        : clamp((nx - 0.24) / 0.46, 0, 1) * tail;
      const ear = smoothstep(-0.74, -0.92, ny);
      const breathMask = smoothstep(-0.08, -0.34, ny) * (1 - smoothstep(-0.54, -0.74, ny));
      const along = facesRight
        ? clamp((nx - ny * 0.45 + 0.72) / 1.55, 0, 1)
        : clamp((-nx - ny * 0.45 + 0.72) / 1.55, 0, 1);
      const seed = fract(Math.sin(c.gx * 12.9898 + c.gy * 78.233) * 43758.5453);
      return {
        kind,
        ch: c.ch,
        nx,
        ny,
        depth: dp,
        along,
        head,
        chestBow,
        tail,
        tailTip,
        ear,
        breathMask,
        seed
      };
    });
  }

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    const dark = theme.matches;
    const shiba = {
      "#": parseHex(cs.getPropertyValue("--shiba-coat"), dark ? [216, 151, 99] : [168, 94, 46]),
      "o": parseHex(cs.getPropertyValue("--shiba-cream"), dark ? [244, 234, 217] : [222, 201, 170]),
      "d": parseHex(cs.getPropertyValue("--shiba-dark"), dark ? [120, 88, 66] : [79, 55, 40]),
      "t": parseHex(cs.getPropertyValue("--shiba-coat"), dark ? [216, 151, 99] : [168, 94, 46]),
      "n": dark ? [38, 32, 28] : [34, 28, 25]
    };
    const button = {
      "#": parseHex(cs.getPropertyValue("--button-merle"), dark ? [149, 177, 196] : [85, 111, 130]),
      "o": parseHex(cs.getPropertyValue("--button-white"), dark ? [238, 242, 245] : [184, 196, 204]),
      "t": parseHex(cs.getPropertyValue("--button-tan"), dark ? [203, 141, 95] : [159, 99, 58]),
      "d": parseHex(cs.getPropertyValue("--button-dark"), dark ? [82, 104, 120] : [50, 68, 82]),
      "n": dark ? [30, 34, 38] : [28, 32, 36]
    };
    const meadowMid = parseHex(cs.getPropertyValue("--meadow-mid"), dark ? [125, 155, 132] : [93, 122, 100]);
    const meadowLight = parseHex(cs.getPropertyValue("--meadow-light"), dark ? [178, 203, 182] : [130, 160, 137]);
    const dandelion = parseHex(cs.getPropertyValue("--dandelion"), dark ? [230, 203, 140] : [184, 140, 66]);
    const glow = parseFloat(cs.getPropertyValue("--dot-glow")) || 0;
    const sprites = glow > 0 ? {
      shiba: makeGlowSprite(shiba["#"]),
      cream: makeGlowSprite(shiba["o"]),
      merle: makeGlowSprite(button["#"]),
      white: makeGlowSprite(button["o"]),
      meadow: makeGlowSprite(meadowLight),
      dandelion: makeGlowSprite(dandelion)
    } : null;
    const linkTints = {
      cv: shiba["#"],
      intern: meadowMid,
      email: button["#"]
    };
    return {dark, shiba, button, meadowMid, meadowLight, dandelion, glow, sprites, linkTints};
  }

  // Exact analytical damped harmonic oscillator integrated over a frame,
  // with per-dot natural frequency for silky, organic spring follow-through.
  function advance(dot, tx, ty, tz, dt, pull, damping, coherent = false) {
    const frequency = pull * (coherent ? 1 : dot.rate);
    const decay = damping * frequency;
    const oscillation = frequency * Math.sqrt(1 - damping * damping);
    const envelope = Math.exp(-decay * dt);
    const sine = envelope * Math.sin(oscillation * dt) / oscillation;
    const cosine = envelope * Math.cos(oscillation * dt);
    const position = cosine + decay * sine;
    const velocity = cosine - decay * sine;
    const force = frequency * frequency * sine;
    const dx = dot.x - tx;
    const dy = dot.y - ty;
    const dz = dot.z - tz;
    dot.x = tx + position * dx + sine * dot.vx;
    dot.y = ty + position * dy + sine * dot.vy;
    dot.z = tz + position * dz + sine * dot.vz;
    dot.vx = velocity * dot.vx - force * dx;
    dot.vy = velocity * dot.vy - force * dy;
    dot.vz = velocity * dot.vz - force * dz;
  }

  function canvasScale(w, h) {
    const dpr = devicePixelRatio || 1;
    // Keep phones sharp at 3x DPR without downgrading 2x desktops or blowing up backing memory.
    return Math.max(Math.min(2, dpr), Math.min(3, dpr, Math.sqrt(6e6 / Math.max(1, w * h))));
  }

  const canvas = document.querySelector("canvas.living-dogs");
  const ctx = canvas?.getContext("2d");
  const intro = document.querySelector(".home-intro");
  const duo = document.querySelector(".hero-duo");
  const threadBand = document.querySelector(".home-thread");
  const button = document.querySelector(".dogs-motion");
  if (!ctx || !intro || !duo) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const theme = matchMedia("(prefers-color-scheme: dark)");
  const touchScreen = matchMedia("(pointer: coarse)");

  // Ivan sits left facing right; Button sits right facing left.
  const shibaCells = parseDogGrid(SHIBA_GRID, "shiba", true);
  const buttonCells = parseDogGrid(BUTTON_GRID, "button", false);
  const items = [];
  for (const c of shibaCells) items.push(c);
  for (const c of buttonCells) items.push(c);
  for (let i = 0; i < ARC_DOTS; i++) {
    const u = i / (ARC_DOTS - 1);
    items.push({kind: "arc", u, seed: fract(Math.sin((i + 7) * 57.19) * 43758.5453)});
  }
  for (let i = 0; i < GRASS_DOTS; i++) {
    const side = i < 14 ? -1 : i < 28 ? 1 : 0;
    const slot = side === -1 ? i : side === 1 ? i - 14 : i - 28;
    const count = side === 0 ? 8 : 14;
    items.push({kind: "grass", side, slot, count, seed: fract(Math.sin((i + 3) * 91.73) * 24634.63)});
  }
  for (let i = 0; i < MOTE_DOTS; i++) {
    items.push({
      kind: "mote",
      idx: i,
      hero: i < 3,
      seed: fract(Math.sin((i + 19) * 41.37) * 19283.47),
      phase: fract(i * 0.6180339)
    });
  }

  const TOTAL = items.length;
  const dots = items.map(cell => ({
    cell,
    x: 0, y: 0, z: 0,
    vx: 0, vy: 0, vz: 0,
    r: 1, alpha: 0, glow: 0,
    rgb: [150, 150, 150],
    rate: 0.82 + 0.36 * cell.seed,
    departAt: 0,
    seed: cell.seed
  }));

  const rX = new Float32Array(TOTAL);
  const rY = new Float32Array(TOTAL);
  const rZ = new Float32Array(TOTAL);
  const rR = new Float32Array(TOTAL);
  const rA = new Float32Array(TOTAL);
  const rGlow = new Float32Array(TOTAL);
  const rSprite = new Array(TOTAL);
  const rFill = new Array(TOTAL);
  const rColor = new Int32Array(TOTAL).fill(-1);
  const rOrder = new Array(TOTAL);
  for (let i = 0; i < TOTAL; i++) rOrder[i] = i;

  let palette = readPalette();
  let width = 0, height = 0, renderScale = 1, bufferCssH = 0, canvasShiftY = 0;
  let lastTransform = "", geom = null, boxes = null;
  let dirty = true, scrollDirty = true, resizeDirty = false, held = false, snap = true, recolor = false;
  let last = 0, time = 0, frame = 0, openingDone = false;
  let focusX = null, focusAmt = 0, focusKind = "", lookGoal = 0, look = 0;
  const wake = {x: 0, y: 0, vx: 0, vy: 0, strength: 0, touch: false, ts: 0};

  // Gentle rolling meadow contour cradling the circular portrait with a log1p softmax.
  function meadowY(x, b) {
    const dx = (x - b.cx) / b.R;
    const span = Math.max(2.2, b.halfSpan / b.R);
    const u = clamp(dx / span, -1, 1);
    let y = b.R * (0.14 - 0.16 * Math.cos(Math.PI * u) * Math.exp(-0.25 * u * u) + 0.02 * Math.sin(3.4 * u));
    const rClear = 1 + b.gap / b.R + 0.02;
    if (Math.abs(dx) < rClear * 1.15) {
      const inside = rClear * rClear - dx * dx;
      if (inside > 0) {
        const rimY = -b.R + b.R * Math.sqrt(inside);
        const diff = rimY - y;
        const k = 10 / b.R;
        y += diff > 0
          ? diff + Math.log1p(Math.exp(-k * diff)) / k
          : Math.log1p(Math.exp(k * diff)) / k;
      }
    }
    return b.baseY + y;
  }

  function measure() {
    const nextWidth = document.documentElement.clientWidth;
    const nextHeight = innerHeight;
    const nextScale = canvasScale(nextWidth, nextHeight);
    const widthChanged = nextWidth !== width;
    const scaleChanged = nextScale !== renderScale;
    if (widthChanged) snap = true;
    width = nextWidth;
    height = nextHeight;
    renderScale = nextScale;
    const pixelsX = Math.round(width * renderScale);
    const targetY = Math.round(height * renderScale);
    const toolbarChurn = touchScreen.matches && !widthChanged && !scaleChanged &&
      canvas.height >= targetY && canvas.height - targetY <= Math.round(180 * renderScale);
    const pixelsY = toolbarChurn ? canvas.height : targetY;
    if (canvas.width !== pixelsX || canvas.height !== pixelsY) {
      canvas.width = pixelsX;
      canvas.height = pixelsY;
    }
    bufferCssH = pixelsY / renderScale;
    const nextStyleH = bufferCssH + "px";
    if (canvas.style.height !== nextStyleH) canvas.style.height = nextStyleH;
    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    dirty = true;
    scrollDirty = true;
    resizeDirty = false;
  }

  function measureGeometry() {
    const sy0 = scrollY;
    const duoRect = duo.getBoundingClientRect();
    const tr = threadBand?.getBoundingClientRect();
    const cx = duoRect.left + duoRect.width * 0.5;
    const cy = duoRect.top + duoRect.height * 0.5;
    const R = duoRect.width * 0.5;

    // Ivan (40 lbs, taller russet Shiba) sits on the left crest; Button (20 lbs, smaller Sheltie) sits right.
    const leftRoom = Math.max(0, duoRect.left - 14);
    const rightRoom = Math.max(0, width - duoRect.right - 14);
    const flank = Math.min(leftRoom, rightRoom);
    const shibaSize = clamp(Math.min(flank / 1.46, duoRect.height * 0.90), 34, 128);
    const buttonSize = shibaSize * 0.84;
    const shibaX = clamp(duoRect.left - shibaSize * 0.72 - 12, shibaSize * 0.64 + 4, duoRect.left - shibaSize * 0.66 - 4);
    const buttonX = clamp(duoRect.right + buttonSize * 0.74 + 12, duoRect.right + buttonSize * 0.68 + 4, width - buttonSize * 0.74 - 4);
    const arcHalfSpan = Math.min(width * 0.46, Math.max(shibaX ? cx - shibaX + shibaSize * 0.98 : 0, buttonX - cx + buttonSize * 1.02));
    const meadow = {
      cx,
      docCy: cy + sy0,
      baseY: duoRect.bottom - 1,
      docBaseY: duoRect.bottom - 1 + sy0,
      R,
      gap: clamp(10.5, 6, 13),
      halfSpan: arcHalfSpan
    };
    const shibaFootY = meadowY(shibaX, meadow) + 1;
    const buttonFootY = meadowY(buttonX, meadow) + 1;

    geom = {
      cx,
      docCy: cy + sy0,
      R,
      shiba: {x: shibaX, docY: shibaFootY + sy0, size: shibaSize},
      button: {x: buttonX, docY: buttonFootY + sy0, size: buttonSize},
      meadow,
      docHeight: document.documentElement.scrollHeight,
      threadDoc: tr ? {
        left: tr.left,
        docTop: tr.top + sy0,
        right: tr.right,
        docBottom: tr.bottom + sy0,
        width: tr.width,
        height: tr.height
      } : null
    };
    dirty = false;
    scrollDirty = true;
  }

  function updateScrollLayout() {
    const sy = scrollY;
    const maxPageY = Math.max(0, geom.docHeight - bufferCssH);
    const rawPageY = touchScreen.matches ? clamp(sy, 0, maxPageY) : 0;
    const pageY = Math.round(rawPageY * renderScale) / renderScale;
    canvasShiftY = touchScreen.matches ? sy - pageY : 0;
    const nextTransform = pageY ? "translateY(" + pageY + "px)" : "";
    if (nextTransform !== lastTransform) {
      lastTransform = nextTransform;
      canvas.style.transform = nextTransform;
    }
    boxes = {
      cx: geom.cx,
      cy: geom.docCy - sy,
      R: geom.R,
      shiba: {x: geom.shiba.x, y: geom.shiba.docY - sy, size: geom.shiba.size},
      button: {x: geom.button.x, y: geom.button.docY - sy, size: geom.button.size},
      meadow: {
        cx: geom.meadow.cx,
        cy: geom.meadow.docCy - sy,
        baseY: geom.meadow.docBaseY - sy,
        R: geom.meadow.R,
        gap: geom.meadow.gap,
        halfSpan: geom.meadow.halfSpan
      },
      threadRect: geom.threadDoc ? {
        left: geom.threadDoc.left,
        top: geom.threadDoc.docTop - sy,
        right: geom.threadDoc.right,
        bottom: geom.threadDoc.docBottom - sy,
        width: geom.threadDoc.width,
        height: geom.threadDoc.height
      } : null
    };
    scrollDirty = false;
  }

  // Keep drifting dandelion motes and cursor-pushed particles safely clear of Lucy's portrait.
  function deflectPortrait(dot) {
    const dx = dot.x - boxes.cx;
    const dy = dot.y - boxes.cy;
    const dist = Math.hypot(dx, dy);
    const safe = boxes.R + 9;
    if (dist < safe) {
      const nx = dist > 0.5 ? dx / dist : 0;
      const ny = dist > 0.5 ? dy / dist : 1;
      dot.x = boxes.cx + nx * safe;
      dot.y = boxes.cy + ny * safe;
      const vn = dot.vx * nx + dot.vy * ny;
      if (vn < 0) {
        dot.vx -= 1.15 * vn * nx;
        dot.vy -= 1.15 * vn * ny;
      }
    }
  }

  // Quiet ~34-second choreography shared by both dogs and the meadow breeze.
  function storyState(t) {
    const tc = t % CYCLE_DURATION;
    // Breeze sweeps gently left -> right across grass, ruff, and tail plume.
    const breeze = 0.55 * Math.sin(t * 0.92) + 0.45 * Math.sin(t * 1.7 + 1.1);
    const gust = smoothstep(4.2, 6.2, tc) * (1 - smoothstep(8.2, 10.6, tc));

    // Ivan: occasional glance up toward Lucy, proud double tail-bob, calm ear perks.
    const shibaGlanceUp = -0.11 * smoothstep(4.8, 5.5, tc) * (1 - smoothstep(7.2, 8.0, tc));
    const shibaBob =
      (smoothstep(10.0, 10.35, tc) * (1 - smoothstep(12.2, 12.8, tc)) * Math.sin((tc - 10.0) * 8.2)) * 0.85 +
      (smoothstep(26.5, 26.85, tc) * (1 - smoothstep(28.3, 28.9, tc)) * Math.sin((tc - 26.5) * 7.8)) * 0.65;
    const shibaPerk =
      smoothstep(3.8, 4.1, tc) * (1 - smoothstep(4.6, 5.2, tc)) +
      0.85 * smoothstep(18.6, 19.0, tc) * (1 - smoothstep(19.6, 20.2, tc));

    // Button: dainty weight-shift dip (~14.5-17s) with damped meadow rebound, joyful perk on dandelion pass.
    const dipEnv = smoothstep(14.3, 14.85, tc) * (1 - smoothstep(15.65, 16.45, tc));
    const buttonRecoil = springBounce(tc - 15.85, 9.2, 3.0);
    const buttonBow = 0.095 * dipEnv - 0.025 * buttonRecoil;
    const buttonPerk =
      smoothstep(13.0, 13.4, tc) * (1 - smoothstep(14.1, 14.7, tc)) +
      1.15 * smoothstep(23.8, 24.3, tc) * (1 - smoothstep(25.4, 26.2, tc));
    const buttonWagBoost = 1 + 0.9 * smoothstep(23.2, 24.2, tc) * (1 - smoothstep(26.2, 27.4, tc)) + 0.6 * dipEnv;

    // Drifting hero dandelion puff (19s -> 26.8s) arcs delicately below/right of Lucy's portrait toward Button.
    const puffU = clamp((tc - 19.0) / 7.8, 0, 1);
    const puffActive = tc >= 19.0 && tc <= 26.8;
    const puffTrack = smoothstep(19.2, 20.1, tc) * (1 - smoothstep(25.8, 26.8, tc));
    const shibaTrack = puffTrack * (-0.07 + 0.14 * smoothstep(0.15, 0.72, puffU));
    const buttonTrack = puffTrack * (-0.11 + 0.16 * smoothstep(0.35, 0.85, puffU));

    return {
      tc, breeze, gust,
      shibaGlanceUp, shibaBob, shibaPerk, shibaTrack,
      buttonBow, buttonRecoil, buttonPerk, buttonWagBoost, buttonTrack,
      puffU, puffActive
    };
  }

  function evaluateTarget(dot, t, st, out) {
    const c = dot.cell;
    const {shiba, button: btn, meadow} = boxes;
    out.z = 0;
    out.shine = 0;
    out.glow = 0;
    out.sprite = null;

    if (c.kind === "arc") {
      const x = meadow.cx + (c.u * 2 - 1) * meadow.halfSpan;
      const dxS = Math.exp(-(((x - shiba.x) / (shiba.size * 0.55)) ** 2));
      const dxB = Math.exp(-(((x - btn.x) / (btn.size * 0.55)) ** 2));
      const bowDip = st.buttonRecoil * 2.2 * dxB + (st.buttonBow * 14) * dxB;
      const edge = Math.sin(Math.PI * c.u);
      out.x = x;
      out.y = meadowY(x, meadow) + bowDip + (dxS > 0.25 ? 0.5 : 0);
      out.z = -0.35;
      out.r = (0.72 + 0.52 * edge ** 0.7) * clamp(shiba.size / 118, 0.72, 1.04);
      out.alpha = (palette.dark ? 0.44 : 0.58) * (0.12 + 0.88 * edge ** 0.85);
      out.rgb = palette.meadowMid;
      return;
    }

    if (c.kind === "grass") {
      let anchorX, spread;
      if (c.side < 0) {
        anchorX = shiba.x;
        spread = shiba.size * 0.56;
      } else if (c.side > 0) {
        anchorX = btn.x;
        spread = btn.size * 0.60;
      } else {
        anchorX = meadow.cx;
        spread = meadow.halfSpan * 0.86;
      }
      const u = (c.slot / Math.max(1, c.count - 1)) * 2 - 1;
      const x = c.side === 0
        ? anchorX + (u < 0 ? -boxes.R - 18 + u * 26 : boxes.R + 18 + u * 26)
        : anchorX + u * spread;
      const base = meadowY(x, meadow) + 1;
      const tall = c.slot % 3 === 0 ? 5.2 + 3.6 * c.seed : (c.slot % 3 === 1 ? 2.6 + 2.0 * c.seed : 0.6);
      const scaleH = clamp(shiba.size / 115, 0.62, 1.0);
      const sway = (st.breeze * (0.9 + 1.3 * st.gust) + 0.45 * Math.sin(t * 2.1 + c.seed * 6.28)) * tall * 0.36;
      out.x = x + sway;
      out.y = base - tall * scaleH;
      out.z = -0.18;
      out.r = clamp(shiba.size * 0.0082, 0.58, 1.02) * (tall > 4 ? 1.06 : 0.88);
      out.alpha = tall > 4 ? 0.82 : 0.50;
      out.rgb = tall > 4 ? palette.meadowLight : palette.meadowMid;
      out.shine = tall > 4 ? 0.16 * st.gust : 0;
      out.glow = tall > 4 ? 0.18 * st.gust : 0;
      out.sprite = palette.sprites?.meadow || null;
      return;
    }

    if (c.kind === "mote") {
      if (c.hero) {
        // Three delicate hero dandelion seed specks arcing around the portrait rim from Ivan to Button.
        const off = c.idx * 0.04;
        const u = clamp(st.puffU - off, 0, 1);
        const startX = shiba.x + shiba.size * 0.25;
        const endX = btn.x + btn.size * 0.22;
        const mx = startX + (endX - startX) * u;
        const arc = Math.sin(Math.PI * u);
        const rawY = meadowY(mx, meadow) - 16 - 18 * arc + Math.sin(u * Math.PI * 3.5 + c.idx * 2.1) * 5.0;
        const dxP = mx - boxes.cx;
        const dyP = rawY - boxes.cy;
        const distP = Math.hypot(dxP, dyP);
        const safeP = boxes.R + 15;
        const pushY = distP < safeP ? Math.sqrt(Math.max(0, safeP * safeP - dxP * dxP)) + boxes.cy : rawY;
        out.x = mx + Math.cos(t * 1.6 + c.idx) * 2.2;
        out.y = Math.max(rawY, pushY) - (c.idx - 1) * 3.2;
        out.z = 0.28 + 0.16 * Math.sin(t * 2.4 + c.idx);
        const vis = st.puffActive ? smoothstep(0, 0.12, u) * (1 - smoothstep(0.86, 1.0, u)) : 0;
        out.r = (c.idx === 0 ? 1.8 : 1.15) * clamp(shiba.size / 110, 0.72, 1.08);
        out.alpha = vis * (c.idx === 0 ? 0.96 : 0.68);
        out.rgb = palette.dandelion;
        out.shine = 0.58 * vis;
        out.glow = vis * (c.idx === 0 ? 1.0 : 0.65);
        out.sprite = palette.sprites?.dandelion || null;
      } else {
        // Quiet ambient sunlit pollen motes drifting slowly across the meadow flanks.
        const cycle = fract(t * (0.018 + 0.014 * c.seed) + c.phase);
        const mx = meadow.cx + (cycle * 2 - 1) * meadow.halfSpan * 1.06;
        const driftY = meadow.baseY - 12 - (0.18 + 0.72 * c.seed) * shiba.size * 0.95
          + Math.sin(cycle * Math.PI * 2 + c.seed * 6.28) * 12;
        const edgeFade = Math.sin(Math.PI * cycle) ** 0.7;
        const distP = Math.hypot(mx - boxes.cx, driftY - boxes.cy);
        const clearPortrait = smoothstep(boxes.R + 6, boxes.R + 28, distP);
        out.x = mx;
        out.y = driftY;
        out.z = -0.25 + 0.35 * Math.sin(cycle * Math.PI * 2);
        out.r = (0.72 + 0.45 * c.seed) * clamp(shiba.size / 115, 0.7, 1.0);
        out.alpha = edgeFade * clearPortrait * (palette.dark ? 0.46 : 0.36);
        out.rgb = c.seed > 0.45 ? palette.dandelion : palette.meadowLight;
        out.glow = out.alpha * 0.75;
        out.sprite = c.seed > 0.45 ? palette.sprites?.dandelion : palette.sprites?.meadow;
      }
      return;
    }

    const isShiba = c.kind === "shiba";
    const dog = isShiba ? shiba : btn;
    const facing = isShiba ? 1 : -1;

    // Gentle coat sheen shimmer sweeping softly across each dog every ~13s.
    const sheenPhase = isShiba ? fract(t / 13.0) : fract(t / 13.0 + 0.46);
    const sheenWave = Math.exp(-(((c.along - 1.55 * sheenPhase + 0.24) * 6.8) ** 2));
    const breath = 0.011 * Math.sin(t * (isShiba ? 1.38 : 1.78) + (isShiba ? 0 : 1.15)) * c.breathMask;

    // Physically distinct tail motion:
    // - Ivan: proud curled Shiba tail gives crisp occasional double-bobs.
    // - Button: silky feathery Sheltie plume waves continuously with traveling tip lag.
    const tailX = isShiba
      ? (0.014 * Math.sin(t * 1.9 + c.ny * 1.5) + 0.040 * st.shibaBob) * c.tailTip
      : (0.026 * Math.sin(t * 2.75 * st.buttonWagBoost - c.nx * 5.2) + 0.018 * st.breeze * st.gust) * c.tail;
    const tailY = isShiba
      ? (-Math.abs(0.026 * st.shibaBob) + 0.008 * Math.cos(t * 1.9)) * c.tailTip
      : (0.014 * Math.sin(t * 2.75 * st.buttonWagBoost - c.nx * 5.2 + 0.8) - 0.022 * st.buttonBow * 6) * c.tail;

    const earPerk = (isShiba ? 0.022 * st.shibaPerk : 0.020 * st.buttonPerk) * c.ear;
    const idleTilt = 0.032 * Math.sin(t * 0.72 + (isShiba ? 0 : 2.1)) * Math.max(0, Math.sin(t * 0.34)) ** 5;
    const tilt = (
      idleTilt +
      look * 0.12 +
      (isShiba ? st.shibaGlanceUp + st.shibaTrack : st.buttonTrack + st.buttonBow * 1.6)
    ) * c.head;

    const bowShift = isShiba ? 0 : st.buttonBow * c.chestBow;
    const px = c.nx + tailX - (isShiba ? 0 : 0.18 * bowShift);
    const py = c.ny - breath - earPerk + tailY + bowShift;

    // Pivot the head smoothly around the neck while keeping feet planted.
    const headX = facing * 0.12;
    const headY = -0.54;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    const rx = headX + (px - headX) * cosT - (py - headY) * sinT;
    const ry = headY + (px - headX) * sinT + (py - headY) * cosT;

    const pal = isShiba ? palette.shiba : palette.button;
    const rgb = pal[c.ch] || pal["#"];
    // Airy jewel-like dot radius matching raven.js negative-space delicacy.
    const baseR = clamp(dog.size * 0.0086, 0.56, 1.18);
    const depthSize = 0.90 + 0.16 * c.depth + 0.14 * sheenWave;
    const accentR = c.ch === "o" ? 1.04 : c.ch === "n" ? 1.08 : c.ch === "d" ? 0.94 : 1.0;

    out.x = dog.x + rx * dog.size;
    out.y = dog.y + ry * dog.size + (isShiba ? 0 : st.buttonRecoil * 2.2);
    out.z = (c.depth * 0.18 + (c.ch === "o" ? 0.04 : 0) + (isShiba ? 0.02 : 0.01));
    out.r = baseR * depthSize * accentR;
    out.alpha = (c.ch === "d" ? 0.86 : 0.94) * (0.90 + 0.10 * c.depth);
    out.rgb = rgb;
    out.shine = 0.42 * sheenWave + (isShiba ? 0.12 * Math.abs(st.shibaBob) * c.tailTip : 0.10 * st.buttonPerk * c.ear);
    out.glow = palette.glow > 0 ? clamp(out.shine * 0.85, 0, 1) : 0;
    if (palette.sprites) {
      out.sprite = isShiba
        ? (c.ch === "o" ? palette.sprites.cream : palette.sprites.shiba)
        : (c.ch === "o" ? palette.sprites.white : palette.sprites.merle);
    }
  }

  function packColor(rgb) {
    const r = clamp(Math.round(rgb[0]), 0, 255);
    const g = clamp(Math.round(rgb[1]), 0, 255);
    const b = clamp(Math.round(rgb[2]), 0, 255);
    return (r << 16) | (g << 8) | b;
  }

  const target = {};

  function draw(now) {
    frame = 0;
    if (document.hidden) return;
    const dt = last && !held ? clamp((now - last) / 1000, 0, 0.05) : 0;
    last = now;
    const reduceMotion = reduced.matches;
    const still = reduceMotion || held;
    if (button && button.hidden !== reduceMotion) button.hidden = reduceMotion;
    if (!still) time += dt;
    if (resizeDirty) measure();
    if (dirty || !geom) measureGeometry();
    if (scrollDirty || !boxes) updateScrollLayout();

    // Initialize delicate opening mist arrival rising from the meadow horizon.
    if (!openingDone) {
      openingDone = true;
      if (reduceMotion || scrollY > 12) {
        snap = true;
      } else {
        for (let i = 0; i < TOTAL; i++) {
          const d = dots[i];
          const c = d.cell;
          const isShiba = c.kind === "shiba";
          const isBtn = c.kind === "button";
          const anchor = isShiba ? boxes.shiba : isBtn ? boxes.button : {x: boxes.meadow.cx, y: boxes.meadow.baseY, size: boxes.R * 2};
          const px = c.kind === "arc"
            ? boxes.meadow.cx + (c.u * 2 - 1) * boxes.meadow.halfSpan
            : anchor.x + (d.seed - 0.5) * anchor.size * (isShiba || isBtn ? 0.55 : 0.45);
          d.x = px;
          d.y = c.kind === "arc" ? meadowY(px, boxes.meadow) : anchor.y - 4 - d.seed * (isShiba || isBtn ? 22 : 8);
          d.z = (d.seed - 0.5) * 10;
          d.vx = (d.seed - 0.5) * 18;
          d.vy = isShiba || isBtn ? -16 - 18 * d.seed : 0;
          d.vz = 0;
          const pal = isShiba ? palette.shiba : isBtn ? palette.button : null;
          const rgb0 = pal ? (pal[c.ch] || pal["#"]) : (c.kind === "mote" ? palette.dandelion : palette.meadowMid);
          d.rgb[0] = rgb0[0];
          d.rgb[1] = rgb0[1];
          d.rgb[2] = rgb0[2];
          d.alpha = c.kind === "arc" ? 0.35 : c.kind === "grass" ? 0.22 : (c.kind === "mote" ? 0 : 0.08);
          d.departAt = c.kind === "arc" ? 0 : c.kind === "grass" ? 0.08 * d.seed : 0.02 + 0.20 * d.seed;
        }
        snap = false;
      }
    }

    look += (lookGoal - look) * (still ? 1 : 1 - Math.exp(-5 * dt));
    wake.strength *= Math.exp(-5.5 * dt);

    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    ctx.clearRect(0, 0, width, bufferCssH);
    if (canvasShiftY) ctx.translate(0, canvasShiftY);

    const anyVisible = boxes.meadow.baseY > -30 && boxes.meadow.baseY - boxes.shiba.size * 1.4 < height + 30;
    if (anyVisible) {
      const st = storyState(reduceMotion ? 0 : time);
      const useBloom = palette.glow > 0 && palette.sprites !== null;
      const haloScale = width < 520 ? 3.8 : 4.8;
      const haloAlpha = width < 520 ? 0.25 : 0.32;
      const highlightRgb = palette.dark ? [252, 246, 234] : [255, 250, 242];
      let rCount = 0;

      for (let i = 0; i < TOTAL; i++) {
        const dot = dots[i];
        const c = dot.cell;
        evaluateTarget(dot, reduceMotion ? 0 : time, st, target);

        const ready = snap || still || time >= dot.departAt;
        if (snap || still) {
          dot.x = target.x;
          dot.y = target.y;
          dot.z = target.z;
          dot.vx = dot.vy = dot.vz = 0;
        } else if (ready && dt > 0) {
          const isMote = c.kind === "mote";
          const isGrass = c.kind === "grass";
          const pull = isMote ? 2.4 : isGrass ? 9.5 : (c.kind === "arc" ? 5.2 : 6.4);
          const damping = isMote ? 0.88 : isGrass ? 0.62 : 0.82;
          advance(dot, target.x, target.y, target.z, dt, pull, damping, c.kind === "arc");
          if (wake.strength > 0.02 && c.kind !== "arc") {
            const dx = dot.x - wake.x;
            const dy = dot.y - wake.y;
            const dist = Math.hypot(dx, dy);
            const reach = wake.touch ? 44 : 62;
            if (dist < reach && dist > 0.5) {
              const imp = (1 - dist / reach) ** 2 * wake.strength * dt;
              const repel = 10 * reach / Math.max(1, dist);
              dot.vx += (dx * repel + wake.vx * 0.65) * imp;
              dot.vy += (dy * repel + wake.vy * 0.65) * imp;
            }
          }
          if (c.kind === "mote" || c.kind === "shiba" || c.kind === "button") {
            deflectPortrait(dot);
          }
        }

        const inkRate = snap || recolor ? 1 : clamp(dt * 8.5, 0, 1);
        dot.r += (target.r - dot.r) * inkRate;
        const goalAlpha = ready ? target.alpha : 0;
        dot.alpha += (goalAlpha - dot.alpha) * (c.kind === "mote" && !ready ? 1 : inkRate);
        dot.glow += (target.glow - dot.glow) * inkRate;
        const shine = target.shine || 0;
        for (let ch = 0; ch < 3; ch++) {
          const lit = target.rgb[ch] + (highlightRgb[ch] - target.rgb[ch]) * shine * 0.72;
          dot.rgb[ch] += (lit - dot.rgb[ch]) * inkRate;
        }

        if (dot.alpha < 0.008) continue;
        rX[i] = dot.x;
        rY[i] = dot.y;
        rZ[i] = dot.z;
        rR[i] = Math.max(0.32, dot.r * (1 + 0.14 * dot.z));
        rA[i] = clamp(dot.alpha, 0, 1);
        rGlow[i] = dot.glow;
        rSprite[i] = useBloom && dot.glow > 0.04 ? target.sprite : null;
        const packed = packColor(dot.rgb);
        if (rColor[i] !== packed) {
          rColor[i] = packed;
          rFill[i] = "rgb(" + ((packed >> 16) & 255) + "," + ((packed >> 8) & 255) + "," + (packed & 255) + ")";
        }
        rOrder[rCount++] = i;
      }

      // Sort back-to-front so meadow arc & ambient motes tuck delicately behind Ivan & Button.
      const slice = rOrder.slice(0, rCount);
      slice.sort((a, b) => (rZ[a] - rZ[b]) || (a - b));

      if (useBloom) {
        for (let k = 0; k < rCount; k++) {
          const idx = slice[k];
          const sprite = rSprite[idx];
          const glow = rGlow[idx];
          if (!sprite || glow <= 0.04) continue;
          const hr = rR[idx] * haloScale;
          ctx.globalAlpha = clamp(rA[idx] * glow * haloAlpha, 0, 1);
          ctx.drawImage(sprite, rX[idx] - hr, rY[idx] - hr, hr * 2, hr * 2);
        }
      }
      for (let k = 0; k < rCount; k++) {
        const idx = slice[k];
        ctx.globalAlpha = rA[idx];
        ctx.fillStyle = rFill[idx];
        ctx.beginPath();
        ctx.arc(rX[idx], rY[idx], rR[idx], 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    snap = false;
    recolor = false;
    if (!still) schedule();
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function invalidate() {
    dirty = true;
    schedule();
  }

  // Quiet damped 1D Kelvin-Voigt dotted ground thread beneath Lucy's bio.
  function mountDividerThread() {
    const linksWrap = document.querySelector(".home-links-wrap");
    if (!threadBand || threadBand.querySelector("canvas")) return;
    const tCanvas = document.createElement("canvas");
    threadBand.appendChild(tCanvas);
    const tCtx = tCanvas.getContext("2d");
    if (!tCtx) return;

    const nodes = Array.from({length: MAX_NODES}, () => ({dy: 0, vy: 0, glint: 0}));
    const vyPrev = new Float32Array(MAX_NODES);
    const wakeT = {x: 0, y: 0, vy: 0, strength: 0, ts: 0};
    let tw = 0, th = 0, tdpr = 1, tFrame = 0, tLast = 0, active = false;

    function nodeCount(len) {
      return clamp(Math.round(len / 7.6), 30, MAX_NODES);
    }

    function resizeThread() {
      const r = threadBand.getBoundingClientRect();
      if (!r.width || !r.height) return;
      tw = r.width;
      th = r.height;
      tdpr = canvasScale(tw, th);
      const nw = Math.round(tw * tdpr);
      const nh = Math.round(th * tdpr);
      if (tCanvas.width !== nw || tCanvas.height !== nh) {
        tCanvas.width = nw;
        tCanvas.height = nh;
      }
      tCtx.setTransform(tdpr, 0, 0, tdpr, 0, 0);
      drawThread(performance.now());
    }

    function inject(u, impulse, glintAdd) {
      const count = nodeCount(tw || 320);
      if (reduced.matches || held || count < 6) return;
      const center = clamp(u, 0.04, 0.96) * (count - 1);
      const rad = 0.08 * (count - 1);
      for (let i = Math.max(1, Math.floor(center - rad)); i <= Math.min(count - 2, Math.ceil(center + rad)); i++) {
        const d = (i - center) / rad;
        if (Math.abs(d) >= 1) continue;
        const w = (1 - d * d) ** 2 * Math.sin(Math.PI * i / (count - 1));
        nodes[i].vy = clamp(nodes[i].vy + impulse * w, -140, 140);
        nodes[i].glint = Math.min(1, nodes[i].glint + glintAdd * w);
      }
      active = true;
      scheduleThread();
    }

    function step(dt, count) {
      const lastIdx = count - 1;
      nodes[0].dy = nodes[0].vy = nodes[0].glint = 0;
      nodes[lastIdx].dy = nodes[lastIdx].vy = nodes[lastIdx].glint = 0;
      if (wakeT.strength > 0.02) {
        const rBrush = Math.min(44, tw * 0.1);
        for (let i = 1; i < lastIdx; i++) {
          const u = i / lastIdx;
          const dist = Math.hypot(u * tw - wakeT.x, th * 0.5 + nodes[i].dy - wakeT.y);
          if (dist < rBrush) {
            const w = (1 - dist / rBrush) ** 2 * Math.sin(Math.PI * u);
            nodes[i].vy += clamp(wakeT.vy * 1.4, -700, 700) * w * wakeT.strength * dt;
            nodes[i].glint = Math.min(1, nodes[i].glint + w * 0.28);
          }
        }
      }
      const c2 = (0.45 * lastIdx) ** 2;
      const visc = 4.2 * (lastIdx / (MAX_NODES - 1)) ** 2;
      const h = dt / 8;
      for (let s = 0; s < 8; s++) {
        for (let i = 0; i <= lastIdx; i++) vyPrev[i] = nodes[i].vy;
        for (let i = 1; i < lastIdx; i++) {
          const lapY = nodes[i - 1].dy - 2 * nodes[i].dy + nodes[i + 1].dy;
          const lapV = vyPrev[i - 1] - 2 * vyPrev[i] + vyPrev[i + 1];
          nodes[i].vy += (c2 * lapY + visc * lapV - 0.45 * nodes[i].vy) * h;
        }
        for (let i = 1; i < lastIdx; i++) {
          nodes[i].dy = clamp(nodes[i].dy + nodes[i].vy * h, -10, 10);
        }
      }
      const decay = Math.exp(-2.2 * dt);
      for (let i = 1; i < lastIdx; i++) nodes[i].glint *= decay;
    }

    function drawThread(now) {
      tFrame = 0;
      if (!tw || !th || document.hidden) return;
      const still = reduced.matches || held;
      const dt = tLast && !still ? clamp((now - tLast) / 1000, 0, 0.05) : 0;
      tLast = now;
      wakeT.strength *= Math.exp(-5.5 * dt);
      const goal = focusX !== null && !reduced.matches ? 1 : 0;
      focusAmt += (goal - focusAmt) * (reduced.matches ? 1 : 1 - Math.exp(-7 * dt));
      const count = nodeCount(tw);
      if (!still && dt > 0) step(dt, count);
      else if (reduced.matches) for (let i = 0; i < count; i++) nodes[i].dy = nodes[i].vy = nodes[i].glint = 0;

      const rest = palette.meadowMid;
      const tint = palette.linkTints[focusKind] || palette.dandelion;
      const sprite = focusKind === "cv" ? palette.sprites?.shiba
        : focusKind === "email" ? palette.sprites?.merle
        : palette.sprites?.meadow;
      let energy = 0;
      tCtx.clearRect(0, 0, tw, th);
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const edge = Math.sin(Math.PI * u) ** 1.6;
        const bell = focusX !== null && focusAmt > 0.01
          ? focusAmt * Math.exp(-(((u * 2 - 1 - focusX) / 0.15) ** 2))
          : 0;
        const n = nodes[i];
        energy = Math.max(energy, Math.abs(n.dy) + Math.abs(n.vy) * 0.03 + n.glint);
        const r = Math.max(0.75, (0.98 + 0.44 * edge) * (1 + 0.25 * n.glint + 0.16 * bell));
        const a = clamp((palette.dark ? 0.56 : 0.72) * (0.06 + 0.94 * edge) + n.glint * 0.35 + bell * 0.30, 0, 1);
        const mix = clamp(Math.max(bell * 0.78, n.glint * 0.65), 0, 1);
        const px = u * tw;
        const py = th * 0.5 - 3.5 * bell + n.dy;
        if (sprite && (n.glint > 0.08 || bell > 0.12)) {
          const hr = r * 4.2;
          tCtx.globalAlpha = clamp(Math.max(n.glint, bell) * 0.30, 0, 0.35);
          tCtx.drawImage(sprite, px - hr, py - hr, hr * 2, hr * 2);
        }
        const cr = Math.round(rest[0] + (tint[0] - rest[0]) * mix);
        const cg = Math.round(rest[1] + (tint[1] - rest[1]) * mix);
        const cb = Math.round(rest[2] + (tint[2] - rest[2]) * mix);
        tCtx.globalAlpha = a;
        tCtx.fillStyle = "rgb(" + cr + "," + cg + "," + cb + ")";
        tCtx.beginPath();
        tCtx.arc(px, py, r, 0, Math.PI * 2);
        tCtx.fill();
      }
      tCtx.globalAlpha = 1;
      active = energy > 0.02 || wakeT.strength > 0.02 || Math.abs(goal - focusAmt) > 0.005;
      if (!still && active) tFrame = requestAnimationFrame(drawThread);
    }

    function scheduleThread() {
      if (!tFrame && !document.hidden) tFrame = requestAnimationFrame(drawThread);
    }

    if (linksWrap) {
      const gaze = {cv: -0.9, intern: 0, email: 0.9};
      for (const [sel, kind] of [
        [".home-link--cv", "cv"],
        [".home-link--intern", "intern"],
        [".home-link--email", "email"]
      ]) {
        const el = linksWrap.querySelector(sel);
        if (!el) continue;
        const set = () => {
          const br = threadBand.getBoundingClientRect();
          const er = el.getBoundingClientRect();
          if (br.width > 0) focusX = clamp(((er.left + er.width * 0.5) - br.left) / (br.width * 0.5) - 1, -0.9, 0.9);
          focusKind = kind;
          lookGoal = gaze[kind];
          scheduleThread();
        };
        const clear = () => {
          if (focusKind === kind) { focusX = null; focusKind = ""; lookGoal = 0; scheduleThread(); }
        };
        el.addEventListener("pointerenter", e => { if (e.pointerType !== "touch" && !reduced.matches) set(); });
        el.addEventListener("pointerleave", clear);
        el.addEventListener("focus", () => { if (!reduced.matches) set(); });
        el.addEventListener("blur", clear);
      }
    }

    threadBand.addEventListener("pointermove", e => {
      if (held || reduced.matches) return;
      const r = threadBand.getBoundingClientRect();
      const dtM = Math.max(0.008, wakeT.ts > 0 ? (e.timeStamp - wakeT.ts) / 1000 : 1);
      wakeT.x = e.clientX - r.left;
      wakeT.y = e.clientY - r.top;
      wakeT.vy = clamp((e.movementY || 0) / dtM, -700, 700);
      wakeT.strength = 1;
      wakeT.ts = e.timeStamp;
      scheduleThread();
    });
    threadBand.addEventListener("pointerdown", e => {
      if (held || reduced.matches) return;
      const r = threadBand.getBoundingClientRect();
      if (r.width > 0) inject((e.clientX - r.left) / r.width, 46, 0.85);
    });
    if (window.ResizeObserver) new ResizeObserver(resizeThread).observe(threadBand);
    theme.addEventListener("change", () => { palette = readPalette(); recolor = true; tLast = 0; scheduleThread(); schedule(); });
    reduced.addEventListener("change", () => { tLast = 0; scheduleThread(); snap = true; schedule(); });
    if (button) button.addEventListener("click", () => { tLast = 0; scheduleThread(); });
    resizeThread();
    setTimeout(() => inject(0.5, 22, 0.45), 550);
  }

  if (button) {
    document.querySelector("nav#main")?.appendChild(button);
    button.addEventListener("click", () => {
      held = !held;
      button.setAttribute("aria-pressed", String(held));
      button.setAttribute("aria-label", held ? "Resume motion" : "Hold still");
      button.title = held ? "Resume motion" : "Hold still";
      last = 0;
      schedule();
    });
  }

  window.addEventListener("pointermove", e => {
    if (held || reduced.matches) return;
    const dtM = Math.max(0.008, wake.ts > 0 ? (e.timeStamp - wake.ts) / 1000 : 1);
    wake.x = e.clientX;
    wake.y = e.clientY;
    wake.vx = clamp((e.movementX || 0) / dtM, -900, 900);
    wake.vy = clamp((e.movementY || 0) / dtM, -900, 900);
    wake.touch = e.pointerType === "touch";
    wake.strength = 1;
    wake.ts = e.timeStamp;
  });
  window.addEventListener("resize", () => { resizeDirty = true; schedule(); });
  window.addEventListener("scroll", () => { scrollDirty = true; schedule(); }, {passive: true});
  touchScreen.addEventListener("change", () => { resizeDirty = true; invalidate(); });
  document.addEventListener("visibilitychange", () => { last = 0; invalidate(); });
  document.fonts.ready.then(invalidate);
  new ResizeObserver(invalidate).observe(document.getElementById("content") || intro);

  measure();
  mountDividerThread();
  schedule();
})();
