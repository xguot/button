/* Living dot-matrix mascots for button: a 40 lb male Shiba Inu and Button (20 lb female Sheltie). */
(function () {
  "use strict";

  // Pre-baked side-profile silhouettes so Safari, Chrome, and Firefox draw
  // identical dot grids without runtime SVG rasterization.
  //   # = main coat   o = cream/white markings   t = tan cheek/brow
  //   d = dark accent (tail tip, back ear, shadow)   n = nose   . = empty/eye
  const SHIBA_GRID = [
    "...........................#",
    "..........................#o#..dd",
    "..........................#oo..dd",
    "..........................#oo###d",
    ".........................########d",
    ".........................######.##",
    "........................#######.ooo",
    "........................####ooooooooon",
    "........dddd###.........###oooooooooon",
    "........ddddd###........##oooooooooo",
    ".......dddddooo#.......####ooooo",
    "........dddoooo#......######oooo",
    ".........##ooooo.....#######oooo",
    ".........###ooo.....#######oooooo",
    ".........####.....##########ooooo",
    "..........###....###########ooooo",
    "..........####.#############oooo",
    "...........##################ooo",
    ".............################ooo",
    ".............###################",
    ".............##################",
    ".............###########dd.####",
    "............##########..dd.####",
    "............##########..dd.####",
    "............##########..ddd##oo",
    ".............######oooooo#oooooo",
    "...............####oooo.oooooooo"
  ];

  const BUTTON_GRID = [
    "..............d#",
    "...........d.###",
    "..........ddd###",
    "..........dd####",
    "..........######",
    ".........########",
    "........oo.######",
    "....nnooooottt###",
    "....nnooooottt###",
    "......ooooo#t####",
    ".........oooooo###",
    "........oooooooo###",
    "........oooooooo#####",
    "........oooooooo######",
    "........oooooooo########",
    "........oooooooo######dd#",
    ".........ooooooo####dddddd",
    ".........oooooo#####dddddd#",
    "..........oooo######dddddd###",
    "..........oooo#oo######d######",
    "..........ooooooo..#############",
    "..........ooooooo..##############oo",
    "..........ooooooo..#############ooooo",
    "..........ooooooo..ooooo########ooooo",
    "..........ooooo....ooooo###....#oooo"
  ];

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

  function parseHex(hex, fallback) {
    let s = (hex || "").trim().replace(/^#/, "");
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    if (s.length !== 6) return fallback;
    const n = parseInt(s, 16);
    return isNaN(n) ? fallback : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function parseDogGrid(rows, kind, flipTailSide) {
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
    const maxY = h - 1;
    const cx = w / 2;
    return cells.map(c => {
      // Normalize so feet sit cleanly on y = 0 and dog centers on x = 0.
      const nx = (c.gx + 0.5 - cx) / h;
      const ny = (c.gy + 0.5 - maxY) / h;
      const head = flipTailSide
        ? smoothstep(0.08, 0.34, nx) * (1 - smoothstep(-0.62, -0.40, ny))
        : smoothstep(-0.08, -0.34, nx) * (1 - smoothstep(-0.62, -0.40, ny));
      const tail = flipTailSide
        ? smoothstep(-0.18, -0.46, nx) * (1 - smoothstep(-0.22, -0.02, ny))
        : smoothstep(0.18, 0.46, nx) * (1 - smoothstep(-0.22, -0.02, ny));
      const ear = smoothstep(-0.76, -0.92, ny);
      const breathMask = smoothstep(-0.10, -0.38, ny) * (1 - smoothstep(-0.60, -0.78, ny));
      return {
        kind,
        ch: c.ch,
        nx,
        ny,
        head,
        tail,
        ear,
        breathMask,
        seed: fract(Math.sin(c.gx * 12.9898 + c.gy * 78.233) * 43758.5453)
      };
    });
  }

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    const dark = theme.matches;
    return {
      dark,
      shiba: {
        "#": parseHex(cs.getPropertyValue("--shiba-coat"), dark ? [207, 137, 86] : [168, 95, 48]),
        "o": parseHex(cs.getPropertyValue("--shiba-cream"), dark ? [244, 232, 212] : [230, 211, 182]),
        "d": parseHex(cs.getPropertyValue("--shiba-dark"), dark ? [107, 82, 68] : [69, 51, 40]),
        "t": parseHex(cs.getPropertyValue("--shiba-coat"), dark ? [207, 137, 86] : [168, 95, 48]),
        "n": dark ? [30, 26, 26] : [24, 20, 20]
      },
      button: {
        "#": parseHex(cs.getPropertyValue("--button-merle"), dark ? [137, 160, 174] : [85, 106, 120]),
        "o": parseHex(cs.getPropertyValue("--button-white"), dark ? [238, 243, 241] : [220, 227, 225]),
        "t": parseHex(cs.getPropertyValue("--button-tan"), dark ? [201, 138, 91] : [158, 101, 61]),
        "d": parseHex(cs.getPropertyValue("--button-dark"), dark ? [74, 90, 100] : [44, 56, 64]),
        "n": dark ? [28, 30, 34] : [20, 22, 26]
      },
      grassMid: parseHex(cs.getPropertyValue("--grass-mid"), dark ? [116, 163, 143] : [78, 120, 102]),
      grassLight: parseHex(cs.getPropertyValue("--grass-light"), dark ? [165, 207, 192] : [122, 163, 145]),
      ball: parseHex(cs.getPropertyValue("--ball-accent"), dark ? [222, 122, 106] : [186, 88, 73]),
      linkTints: {
        resume: parseHex(cs.getPropertyValue("--shiba-coat"), [168, 95, 48]),
        intern: parseHex(cs.getPropertyValue("--grass-mid"), [78, 120, 102]),
        email: parseHex(cs.getPropertyValue("--button-merle"), [85, 106, 120])
      }
    };
  }

  function canvasScale(w, h) {
    const dpr = devicePixelRatio || 1;
    // Let phones render at native 3x without downgrading 2x desktops or
    // exceeding a ~6M-pixel backing store on large scaled displays.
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

  // Shiba faces right (tail on left); Button faces left (tail on right).
  const shibaCells = parseDogGrid(SHIBA_GRID, "shiba", true);
  const buttonCells = parseDogGrid(BUTTON_GRID, "button", false);
  const grassCount = 24;
  const allCells = [];
  for (const c of shibaCells) allCells.push(c);
  for (const c of buttonCells) allCells.push(c);
  for (let i = 0; i < grassCount; i++) {
    allCells.push({
      kind: "grass",
      side: i < grassCount / 2 ? -1 : 1,
      slot: i % (grassCount / 2),
      seed: fract(Math.sin((i + 1) * 91.73) * 24634.63)
    });
  }
  const TOTAL = allCells.length;
  const dots = allCells.map((cell, i) => ({
    cell,
    x: 0, y: 0, vx: 0, vy: 0,
    r: 1, alpha: 1,
    colorStr: "",
    packedColor: -1,
    seed: cell.seed,
    phase: (i * 0.37) % (Math.PI * 2)
  }));

  let palette = readPalette();
  let width = 0, height = 0, renderScale = 1, bufferCssH = 0, canvasShiftY = 0;
  let lastTransform = "", geom = null, boxes = null;
  let dirty = true, scrollDirty = true, resizeDirty = false, held = false, snap = true;
  let last = 0, time = 0, frame = 0;
  let focusX = null, focusAmt = 0, focusKind = "", lookGoal = 0, look = 0;
  const wake = {x: 0, y: 0, vx: 0, vy: 0, strength: 0, ts: 0};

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
    const introRect = intro.getBoundingClientRect();
    const nav = document.querySelector("nav#main")?.getBoundingClientRect();
    const tr = threadBand?.getBoundingClientRect();
    const navBottom = nav ? nav.bottom + 2 : 0;

    // Fit Shiba (40 lbs, taller/heavier) on the left and Button (20 lbs, smaller/fluffier) on the right.
    // Shiba width/height ratio is ~1.41; Button is ~1.48. Keep both clear of the avatars and edges.
    const leftRoom = Math.max(0, duoRect.left - 14);
    const rightRoom = Math.max(0, width - duoRect.right - 14);
    const flank = Math.min(leftRoom, rightRoom);
    const shibaSize = clamp(Math.min(flank / 1.54, duoRect.height * 0.86), 34, 122);
    const buttonSize = shibaSize * 0.82;
    const baseY = duoRect.bottom - 2;
    const shibaX = clamp(duoRect.left - shibaSize * 0.76 - 10, shibaSize * 0.72 + 4, duoRect.left - shibaSize * 0.72 - 4);
    const buttonX = clamp(duoRect.right + buttonSize * 0.78 + 10, duoRect.right + buttonSize * 0.74 + 4, width - buttonSize * 0.76 - 4);

    geom = {
      shiba: {x: shibaX, docY: baseY + sy0, size: shibaSize},
      button: {x: buttonX, docY: baseY + sy0, size: buttonSize},
      wideFlank: flank >= 76,
      docHeight: document.documentElement.scrollHeight,
      navBottom,
      introDocTop: introRect.top + sy0,
      introDocBottom: introRect.bottom + sy0,
      threadDoc: tr ? {left: tr.left, docTop: tr.top + sy0, right: tr.right, docBottom: tr.bottom + sy0, width: tr.width, height: tr.height} : null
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
      shiba: {x: geom.shiba.x, y: geom.shiba.docY - sy, size: geom.shiba.size},
      button: {x: geom.button.x, y: geom.button.docY - sy, size: geom.button.size},
      wideFlank: geom.wideFlank,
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

  function targetFor(dot, t) {
    const c = dot.cell;
    if (c.kind === "grass") {
      const dog = c.side < 0 ? boxes.shiba : boxes.button;
      const spread = dog.size * 0.52;
      const u = (c.slot / 11) * 2 - 1;
      const sway = Math.sin(t * 1.45 + c.seed * 6.28) * (1.2 + 1.8 * c.seed);
      const blade = c.slot % 3 === 0 ? -5 - 4 * c.seed : (c.slot % 3 === 1 ? -2 - 2 * c.seed : 0);
      return {
        x: dog.x + u * spread + (blade < 0 ? sway : 0),
        y: dog.y + blade + 1.5,
        r: clamp(dog.size * 0.011, 0.85, 1.35),
        alpha: blade < 0 ? 0.82 : 0.45,
        rgb: blade < 0 ? palette.grassLight : palette.grassMid
      };
    }

    const isShiba = c.kind === "shiba";
    const dog = isShiba ? boxes.shiba : boxes.button;
    const facing = isShiba ? 1 : -1;
    // Gentle dog-specific idle life: Shiba's curled tail bobs briskly; Button's plume sways softly.
    const breath = 0.012 * Math.sin(t * (isShiba ? 1.55 : 1.95) + (isShiba ? 0 : 1.1)) * c.breathMask;
    const tailWag = isShiba
      ? 0.048 * c.tail * Math.sin(t * 4.2 + c.seed * 0.4)
      : 0.055 * c.tail * Math.sin(t * 3.1 - c.ny * 1.8);
    const earPerk = 0.022 * c.ear * Math.max(0, Math.sin(t * 0.65 + (isShiba ? 0 : 2.3))) ** 10;
    const tilt = (0.045 * Math.sin(t * 0.8 + (isShiba ? 0 : 1.9)) * Math.max(0, Math.sin(t * 0.37)) ** 4 + look * 0.14) * c.head;

    const px = c.nx + (isShiba ? tailWag * 0.7 : tailWag * 0.9);
    const py = c.ny - breath - earPerk + (isShiba ? -Math.abs(tailWag) * 0.35 : tailWag * 0.25);
    const headX = facing * 0.08;
    const headY = -0.58;
    const rx = headX + (px - headX) * Math.cos(tilt) - (py - headY) * Math.sin(tilt);
    const ry = headY + (px - headX) * Math.sin(tilt) + (py - headY) * Math.cos(tilt);

    const pal = isShiba ? palette.shiba : palette.button;
    const rgb = pal[c.ch] || pal["#"];
    const baseR = clamp(dog.size * 0.0102, 0.72, 1.38);
    const accentR = c.ch === "o" ? 1.05 : c.ch === "n" ? 1.08 : 1.0;
    return {
      x: dog.x + rx * dog.size,
      y: dog.y + ry * dog.size,
      r: baseR * accentR,
      alpha: c.ch === "d" ? 0.90 : 0.96,
      rgb
    };
  }

  function packColor(rgb) {
    const r = clamp(Math.round(rgb[0]), 0, 255);
    const g = clamp(Math.round(rgb[1]), 0, 255);
    const b = clamp(Math.round(rgb[2]), 0, 255);
    return (r << 16) | (g << 8) | b;
  }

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

    look += (lookGoal - look) * (still ? 1 : 1 - Math.exp(-5 * dt));
    wake.strength *= Math.exp(-5.5 * dt);

    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    ctx.clearRect(0, 0, width, bufferCssH);
    if (canvasShiftY) ctx.translate(0, canvasShiftY);

    const anyVisible = boxes.shiba.y > -20 && boxes.shiba.y - boxes.shiba.size < height + 20;
    if (anyVisible) {
      const k = 12;
      const damp = 0.80;
      const springStep = Math.exp(-damp * k * dt);
      for (let i = 0; i < TOTAL; i++) {
        const dot = dots[i];
        const goal = targetFor(dot, reduceMotion ? 0 : time);
        if (snap || still) {
          dot.x = goal.x;
          dot.y = goal.y;
          dot.vx = dot.vy = 0;
        } else {
          const ax = (goal.x - dot.x) * (k * k);
          const ay = (goal.y - dot.y) * (k * k);
          dot.vx = (dot.vx + ax * dt) * springStep;
          dot.vy = (dot.vy + ay * dt) * springStep;
          if (wake.strength > 0.02) {
            const dx = dot.x - wake.x;
            const dy = dot.y - wake.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 48 && dist > 0.5) {
              const push = (1 - dist / 48) * wake.strength * 240 * dt;
              dot.vx += (dx / dist) * push + wake.vx * 0.04 * (1 - dist / 48) * dt;
              dot.vy += (dy / dist) * push + wake.vy * 0.04 * (1 - dist / 48) * dt;
            }
          }
          dot.x += dot.vx * dt;
          dot.y += dot.vy * dt;
        }
        dot.r = goal.r;
        dot.alpha = goal.alpha;
        const p = packColor(goal.rgb);
        if (dot.packedColor !== p) {
          dot.packedColor = p;
          dot.colorStr = "rgb(" + ((p >> 16) & 255) + "," + ((p >> 8) & 255) + "," + (p & 255) + ")";
        }
        ctx.globalAlpha = dot.alpha;
        ctx.fillStyle = dot.colorStr;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    snap = false;
    if (!still) schedule();
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function invalidate() {
    dirty = true;
    schedule();
  }

  // Quiet damped 1D Kelvin-Voigt dotted ground thread beneath the bio.
  function mountDividerThread() {
    const linksWrap = document.querySelector(".home-links-wrap");
    if (!threadBand || threadBand.querySelector("canvas")) return;
    const tCanvas = document.createElement("canvas");
    threadBand.appendChild(tCanvas);
    const tCtx = tCanvas.getContext("2d");
    if (!tCtx) return;

    const MAX_NODES = 88;
    const nodes = Array.from({length: MAX_NODES}, () => ({dy: 0, vy: 0, glint: 0}));
    const vyPrev = new Float32Array(MAX_NODES);
    const wakeT = {x: 0, y: 0, vy: 0, strength: 0, ts: 0};
    let tw = 0, th = 0, tdpr = 1, tFrame = 0, tLast = 0, active = false;

    function nodeCount(len) {
      return clamp(Math.round(len / 7.8), 30, MAX_NODES);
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
            nodes[i].glint = Math.min(1, nodes[i].glint + w * 0.25);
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

      const rest = palette.grassMid;
      const tint = palette.linkTints[focusKind] || palette.grassLight;
      let energy = 0;
      tCtx.clearRect(0, 0, tw, th);
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const edge = Math.sin(Math.PI * u) ** 1.6;
        const bell = focusX !== null && focusAmt > 0.01
          ? focusAmt * Math.exp(-(((u * 2 - 1 - focusX) / 0.14) ** 2))
          : 0;
        const n = nodes[i];
        energy = Math.max(energy, Math.abs(n.dy) + Math.abs(n.vy) * 0.03 + n.glint);
        const r = Math.max(0.75, (1.0 + 0.42 * edge) * (1 + 0.25 * n.glint + 0.14 * bell));
        const a = clamp((palette.dark ? 0.56 : 0.72) * (0.06 + 0.94 * edge) + n.glint * 0.35 + bell * 0.28, 0, 1);
        const mix = clamp(Math.max(bell * 0.75, n.glint * 0.65), 0, 1);
        const cr = Math.round(rest[0] + (tint[0] - rest[0]) * mix);
        const cg = Math.round(rest[1] + (tint[1] - rest[1]) * mix);
        const cb = Math.round(rest[2] + (tint[2] - rest[2]) * mix);
        tCtx.globalAlpha = a;
        tCtx.fillStyle = "rgb(" + cr + "," + cg + "," + cb + ")";
        tCtx.beginPath();
        tCtx.arc(u * tw, th * 0.5 - 3 * bell + n.dy, r, 0, Math.PI * 2);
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
      const gaze = {resume: -0.9, intern: 0, email: 0.9};
      for (const [sel, kind] of [
        [".home-link--resume", "resume"],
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
    theme.addEventListener("change", () => { palette = readPalette(); tLast = 0; scheduleThread(); schedule(); });
    reduced.addEventListener("change", () => { tLast = 0; scheduleThread(); snap = true; schedule(); });
    if (button) button.addEventListener("click", () => { tLast = 0; scheduleThread(); });
    resizeThread();
    // Subtle welcoming ripple right after load.
    setTimeout(() => inject(0.5, 22, 0.45), 350);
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
