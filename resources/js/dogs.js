/* Living dot-matrix meadow mascots: Ivan (40 lb male Shiba Inu) and Button (20 lb female Sheltie). */
(function () {
  "use strict";

  // Pre-baked side-profile silhouettes so Safari, Chrome, and Firefox render
  // identical dot lattices without runtime SVG rasterization.
  //   # = main coat   o = cream/white markings   t = tan cheek/brow
  //   d = dark fur accent   n = nose   . = empty/eye/smile
  const SHIBA_GRID = [
    ".......................#o",
    "......................oo#...d#",
    "......................#oo..d##",
    ".....................d##od####",
    ".....................d##o#####",
    "....................od#########",
    "....................#d######tt#",
    "...................#########nn##",
    "...................#####ooo#######",
    "...................####oooooooooonn",
    "..................o####oooooooooooo",
    "..................#####oooooonooon",
    ".................#####d#ooooooooo",
    ".................d#######ooooo",
    "................#d#######ooooo",
    "...............#d######o#ooooo",
    "..............##d#####ooo#oooo",
    ".............##########oooooo",
    "............#############oooo",
    "...........############o##oooo",
    "..........o############oooooo",
    "..........#############oooooo",
    ".........##############oooooo",
    "........################oooo",
    "..oooo..################ooo#",
    "..#################o####oo##",
    "oo############o####o####o##o",
    "oo##d##########o##oo#######",
    "oo#dod#d#######oooooo######",
    "o##dd.d#########ooo.o##o###",
    "oo##dd#########oo##.o##oo##",
    ".oo############o###.ooo..##",
    "..ooo#########oo##...oo..##",
    "...oooo#######o#####.ooo.###",
    ".......#######ooo###.ooooo###",
    ".........#####oooo....ooo"
  ];

  const BUTTON_GRID = [
    ".....d.......dd",
    "....d#d.....d#d",
    "....do#dd.dd###",
    "....##d###ddo###",
    "....##oo##dd####",
    "....##o###dd##o##",
    "....##ott##dd##d",
    "....#o####dd###d#",
    "....o#.ne#dd###d",
    "..ooot####dd#####",
    ".oooottttttttd###",
    "nnooottttttttdd##",
    "ooooottttttttdd#oo",
    "..##ooto#tttdd###o",
    ".....o##oot#dd#oooo",
    "....oo#ooot#d##oooo",
    "....ooooooo##oooooo",
    "...oooooooo#oooooo##.............oo",
    "...oooooooooooooood###.........ooo",
    "...ooooooooooooo##d##d........oooo",
    "...ooooooooooooo#dd#ddd......ooooo",
    "....ooooooooo#######ddd......oooooo",
    "....oooooooo#########d##.....ooooooo",
    "...ooooooooo####d##d###do....ooooooo",
    "....ooooooooo#####dd###d#.....##oooo",
    ".....ooooooo###########d##....###ooo",
    ".....ooooooo#d##d###d######...#####o",
    ".......ooo#o#########dd##d#...#######",
    ".......#ooo#o####d#d#######...dd#d###",
    ".......#ooo#ooooodd####d###d..d#####",
    ".......#o#oooooodd###d#####dddd#d###o",
    ".......oo#ooooooo#o#######ddddd#####",
    ".......oooo.ooooo#oo####d##dddd#####",
    ".......oo#.ooooo##oo##d#####d#####",
    ".......oo..oooo####oo#######d#####",
    ".....oooo..ooo#####o#o######.do##",
    ".....ooo..oooo...oooooo#####",
    ".........oooo.....oo"
  ];

  const IVAN_BOW_GRID = [
    ".........ooo",
    "......dddooo",
    ".....ddddoooo",
    ".....ddddoooo",
    ".....dddd..###",
    ".....###....#",
    ".....####",
    ".....ooo###",
    "......oo####",
    "......oo###########",
    ".......o############...........#....d",
    "........##############.........##...d",
    ".........##############........o#..#dd",
    ".........########d######......#oo##ttd",
    ".........########dd######.....#####t##",
    "..........#######dd########...######n##",
    "..........#######dd#########..######n#####",
    "..........#######dd######################nn",
    "..........######ddd###########oooooo#oooooo",
    "..........######ddd###########oooooooooooo",
    ".........#######dd############oooooo",
    ".........#######dd############ooooo",
    ".........######ddd###########ooooo#",
    ".........######ddd..#########ooooo",
    "..........####ddd.....########oooo",
    "..........###.ddd........#####oooo",
    "..........###.ddd.........#####ooddd",
    "..........###.dd...........#######oooooo",
    "..........#ooodooo..........######oooooooo",
    "..........oooooooo..........###.##ooooooo",
    ""
  ];
  const IVAN_BOW_GRID_MOUTH = [0.6355, -0.3419];

  const BUTTON_BOW_GRID = [
    "..................................ooo",
    "..................................oooooo",
    "..................................oooooo",
    "...................................oooooo",
    "..................................ooooooo",
    "..................................oooooo",
    "..................................######",
    ".................................#######",
    "................................#######",
    "...............................########",
    "........................#####.#########",
    "......d....d..........################",
    "......dd...#.........################",
    "......##..###.......######dd########",
    ".....##t#######....######dddd######",
    ".....##t########..######dddd######",
    ".....#ne#######.#######dd########",
    ".....o#e######.#####dd#ddd#######",
    "nooooottttooo######ddddddd######",
    "nooooottttoooo#####dddd#dd#######",
    "oooooo#ttoooooo#####dd##dd#######",
    ".......#ooooooo##dd#####ddd##dd##",
    "........ooooooo##dd#####ddd##dd##",
    "........ooooooo#########ddd#######",
    "........ooooooo##########dd######",
    "........ooooooo########..ddd#####",
    "........ooooooo####.......ddd####",
    "........ooooooo###........ddd####",
    "...oooooooooooo##.........ddd####",
    ".oooooooooooooo..........ooooooo#",
    "..ooooooooo.###..........ooooooo#",
    ""
  ];
  const BUTTON_BOW_GRID_MOUTH = [-0.5906, -0.3313];

  const IVAN_LAY_GRID = [
    ".................######",
    ".............##############",
    "........#...################",
    "....ddd###.#####################...d",
    "...dddd#########################...d",
    "...###########################oo###d",
    "...################################dd",
    "...###############################tt##",
    "...oooooooo########################t##",
    "...ooooooooo######################nnn##",
    "...ooooooooo##############oooooooo#nnn##",
    ".....ooooooo#############ooooooooooo######",
    "......##ooo##############oooooooooooooooonn",
    ".......########oooooo#ooooooooooooo#ooooonn",
    ".........#####ooooooo#ooooooooooooo#ooooo",
    "................ooo....ooooooooooo",
    ""
  ];

  const BUTTON_LAY_GRID = [
    "....................###########",
    "...............oooo##############",
    ".............oooooooo##############",
    "............oooooooooodd############......ooo",
    "...........oooooooooooddd###########.....oooo",
    "..........#oooooooooooddd#############...ooooo",
    ".........##ooooooooooo#####dddd########.oooooo",
    "........#ttooooooooooo####ddddd#dddd#########",
    ".......##ttooooooooooo#####ddd##dddd#########",
    ".......#nn#####oooooooooo####################",
    ".......#nnnttttoooooooooodd##################",
    "......ooo#tttttoooooooooodd##################",
    "....ooooo#tttt#ooooooooo####################",
    "..nnooooo####..ooooooooooooooooo#########",
    "..nnooooo##....ooooooooooooooooo######",
    "...oo..........oooooooooo..ooo..###",
    ""
  ];

  const IVAN_SNIFF_GRID = [
    ".......d#ooo",
    "......dd#oooo",
    ".....ddd#oooo",
    ".....ddd#.oo",
    ".....ddd#",
    ".....ddd#",
    ".....ddd###",
    "......dd####",
    ".......d######...#####",
    ".......d##################",
    "........######################",
    ".........#######################.#",
    "........##########################...d",
    ".........##########################..d",
    ".........#####dd##################o##d",
    "..........####dd############ooo###o##dd",
    "..........###ddd############ooo#####tt#",
    "..........###ddd........####od#######n#",
    "..........###ddd........####dd#######n##",
    "..........###ddd........###ddd.#oooo####",
    ".........####dd.........###.dd..ooooo####",
    ".........####dd.........###.ddd...ooo#ooooo",
    ".........####dd.........###.ddd........oooon",
    ".........####dd.........###.ddd.........oonn",
    ".........####dd........####.ddd...........o",
    ".........#oooooo.......#oooodoooo",
    ".........#oooooo........oooo.dd",
    ""
  ];

  const BUTTON_SNIFF_GRID = [
    "......................######..####",
    "...................################......ooo",
    "...............oooo#########d########...ooooo",
    ".............oooooo###d####ddd##########ooooo",
    ".......d...d.oooooo#dddd###ddd##########ooooo",
    ".......##.##ooooooo#dddd################oooo",
    ".......##.##ooooooo###d########dd#######ooo",
    ".......#####ooooooo##########dddd#######o",
    ".......#t####oooooo##########ddd###..###o",
    "......#######oooooo#########.ddd###",
    "......#ne#####ooooo##........ddd###",
    ".....oo#ttt####doo###........ddd###",
    "....oootttt###.######........######",
    "..ooooo#tt#....oooooo.........######",
    "onoooo.........oo.ooo.........######",
    "nnoo..........ooo.oooo........######",
    "..............ooo.oooo........######",
    ".............ooooooooo.......oooooo#",
    "...............o.ooooo.......oooooo#",
    ""
  ];

  const CYCLE_DURATION = 44;
  const ARC_DOTS = 72;
  const MOTE_DOTS = 12;

  // Build delicate woven floor cushions in normalized dog-height units (feet sit on oy = 0).
  function buildIvanCushion() {
    const pts = [];
    const w = 1.06, h = 0.115;
    for (let i = 0; i < 24; i++) {
      const u = i / 23;
      const x = (u * 2 - 1) * w * 0.5;
      const sag = 0.008 * (1 - (u * 2 - 1) ** 2);
      pts.push({kind: "cushion", dog: "shiba", ox: x, oy: -0.008 + sag * 0.5, tone: "trim", rad: 0.72, alpha: 0.62, seed: fract(i * 0.37)});
      pts.push({kind: "cushion", dog: "shiba", ox: x, oy: h + sag * 0.85, tone: "border", rad: 0.84, alpha: 0.74, seed: fract(i * 0.53)});
    }
    for (const side of [-1, 1]) {
      pts.push({kind: "cushion", dog: "shiba", ox: side * (w * 0.5 + 0.016), oy: h * 0.46, tone: "gold", rad: 0.96, alpha: 0.82, seed: side > 0 ? 0.2 : 0.7});
      pts.push({kind: "cushion", dog: "shiba", ox: side * (w * 0.5 + 0.036), oy: h * 0.28, tone: "cream", rad: 0.68, alpha: 0.60, seed: 0.4});
      pts.push({kind: "cushion", dog: "shiba", ox: side * (w * 0.5 + 0.038), oy: h * 0.72, tone: "cream", rad: 0.68, alpha: 0.60, seed: 0.8});
    }
    const cols = 11;
    for (let j = 0; j < cols; j++) {
      const u = (j + 0.5) / cols;
      const x = (u * 2 - 1) * w * 0.42;
      pts.push({kind: "cushion", dog: "shiba", ox: x, oy: h * 0.32, tone: j % 2 === 0 ? "motif" : "sub", rad: 0.64, alpha: j % 2 === 0 ? 0.64 : 0.42, seed: fract(j * 0.29)});
      pts.push({kind: "cushion", dog: "shiba", ox: x, oy: h * 0.68, tone: j % 2 === 0 ? "sub" : "motif", rad: 0.64, alpha: j % 2 === 0 ? 0.42 : 0.64, seed: fract(j * 0.61)});
      if (j < cols - 1) {
        const xm = x + (w * 0.84 / cols) * 0.5;
        pts.push({kind: "cushion", dog: "shiba", ox: xm, oy: h * 0.50, tone: j % 2 === 0 ? "gold" : "cream", rad: 0.70, alpha: 0.68, seed: fract(j * 0.43)});
      }
    }
    return pts;
  }

  function buildButtonPillow() {
    const pts = [];
    const w = 1.08, h = 0.125;
    for (let i = 0; i < 24; i++) {
      const u = i / 23;
      const x = (u * 2 - 1) * w * 0.5;
      const puff = Math.sin(Math.PI * u) ** 0.7;
      pts.push({kind: "cushion", dog: "button", ox: x, oy: -0.012 - 0.008 * puff, tone: "trim", rad: 0.72, alpha: 0.62, seed: fract(i * 0.41)});
      pts.push({kind: "cushion", dog: "button", ox: x, oy: h + 0.016 * puff, tone: "border", rad: 0.86, alpha: 0.74, seed: fract(i * 0.59)});
    }
    for (const side of [-1, 1]) {
      pts.push({kind: "cushion", dog: "button", ox: side * (w * 0.5 + 0.014), oy: h * 0.14, tone: "gold", rad: 0.92, alpha: 0.80, seed: 0.25});
      pts.push({kind: "cushion", dog: "button", ox: side * (w * 0.5 + 0.014), oy: h * 0.86, tone: "gold", rad: 0.92, alpha: 0.80, seed: 0.65});
      pts.push({kind: "cushion", dog: "button", ox: side * (w * 0.5 + 0.036), oy: h * 0.42, tone: "cream", rad: 0.72, alpha: 0.62, seed: 0.45});
      pts.push({kind: "cushion", dog: "button", ox: side * (w * 0.5 + 0.042), oy: h * 0.92, tone: "cream", rad: 0.68, alpha: 0.56, seed: 0.85});
      pts.push({kind: "cushion", dog: "button", ox: side * (w * 0.5 + 0.028), oy: -0.006, tone: "cream", rad: 0.64, alpha: 0.54, seed: 0.15});
    }
    // Three delicate 4-petal floral rosettes + tiny framing trellis dots
    for (const cxU of [-0.28, 0.0, 0.28]) {
      const mx = cxU * w;
      const my = h * 0.52;
      pts.push({kind: "cushion", dog: "button", ox: mx, oy: my, tone: "gold", rad: 0.86, alpha: 0.82, seed: fract(cxU + 0.5)});
      for (let a = 0; a < 4; a++) {
        const ang = a * Math.PI * 0.5;
        pts.push({kind: "cushion", dog: "button", ox: mx + Math.cos(ang) * 0.046, oy: my + Math.sin(ang) * 0.030, tone: "cream", rad: 0.68, alpha: 0.66, seed: fract(a * 0.23)});
      }
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          pts.push({kind: "cushion", dog: "button", ox: mx + sx * 0.084, oy: my + sy * 0.024, tone: "sub", rad: 0.56, alpha: 0.44, seed: 0.5});
        }
      }
    }
    return pts;
  }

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
        if (ch === "#" || ch === "o" || ch === "d" || ch === "t" || ch === "n" || ch === "e") {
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
        ? (1 - smoothstep(-0.34, -0.18, nx)) * (1 - smoothstep(-0.18, -0.04, ny))
        : smoothstep(0.20, 0.36, nx) * (1 - smoothstep(-0.10, 0.02, ny));
      const tailTip = facesRight
        ? clamp((-0.24 - nx) / 0.24, 0, 1) * tail
        : clamp((nx - 0.20) / 0.30, 0, 1) * tail;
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
      "t": parseHex(cs.getPropertyValue("--shiba-brow"), dark ? [240, 212, 174] : [228, 192, 146]),
      "n": dark ? [38, 32, 28] : [34, 28, 25]
    };
    const button = {
      "#": parseHex(cs.getPropertyValue("--button-merle"), dark ? [149, 177, 196] : [85, 111, 130]),
      "o": parseHex(cs.getPropertyValue("--button-white"), dark ? [238, 242, 245] : [184, 196, 204]),
      "t": parseHex(cs.getPropertyValue("--button-tan"), dark ? [203, 141, 95] : [159, 99, 58]),
      "d": parseHex(cs.getPropertyValue("--button-dark"), dark ? [82, 104, 120] : [50, 68, 82]),
      "e": parseHex(cs.getPropertyValue("--button-eye"), dark ? [118, 212, 250] : [50, 152, 212]),
      "n": dark ? [30, 34, 38] : [28, 32, 36]
    };
    const meadowMid = parseHex(cs.getPropertyValue("--meadow-mid"), dark ? [125, 155, 132] : [93, 122, 100]);
    const meadowLight = parseHex(cs.getPropertyValue("--meadow-light"), dark ? [178, 203, 182] : [130, 160, 137]);
    const dandelion = parseHex(cs.getPropertyValue("--dandelion"), dark ? [230, 203, 140] : [184, 140, 66]);
    const toy = {
      y: parseHex(cs.getPropertyValue("--toy-yellow"), dark ? [228, 192, 84] : [196, 154, 42]),
      r: parseHex(cs.getPropertyValue("--toy-red"), dark ? [200, 88, 76] : [172, 68, 58]),
      b: shiba["d"],
      w: dark ? [244, 239, 228] : [206, 198, 184],
      k: dark ? [30, 26, 22] : [30, 26, 22]
    };
    const glow = parseFloat(cs.getPropertyValue("--dot-glow")) || 0;
    const sprites = glow > 0 ? {
      shiba: makeGlowSprite(shiba["#"]),
      cream: makeGlowSprite(shiba["o"]),
      merle: makeGlowSprite(button["#"]),
      white: makeGlowSprite(button["o"]),
      meadow: makeGlowSprite(meadowLight),
      dandelion: makeGlowSprite(dandelion),
      toyYellow: makeGlowSprite(toy.y),
      toyRed: makeGlowSprite(toy.r)
    } : null;
    const linkTints = {
      cv: shiba["#"],
      email: meadowMid,
      linkedin: button["#"]
    };
    return {dark, shiba, button, meadowMid, meadowLight, dandelion, toy, glow, sprites, linkTints};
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
  function attachBowTargets(sitCells, bowRows, kind, facesRight, mouthNorm) {
    const bowCells = parseDogGrid(bowRows, kind, facesRight);
    const key = c => (facesRight ? c.nx : -c.nx) * 1.4 - c.ny * 0.6;
    const sitOrder = sitCells.map((_, i) => i).sort((a, b) => key(sitCells[a]) - key(sitCells[b]));
    const bowSorted = [...bowCells].sort((a, b) => key(a) - key(b));
    for (let k = 0; k < sitOrder.length; k++) {
      const sc = sitCells[sitOrder[k]];
      if (k < bowSorted.length) {
        sc.bow = bowSorted[k];
        sc.bowPrimary = true;
      } else {
        // Extra dots hide softly during play-bow and unfurl during the jump up to the cushion.
        sc.bow = bowSorted[Math.floor(k * bowSorted.length / sitOrder.length)];
        sc.bowPrimary = false;
      }
      sc.bowMouthX = mouthNorm[0];
      sc.bowMouthY = mouthNorm[1];
    }
  }
  attachBowTargets(shibaCells, IVAN_BOW_GRID, "shiba", true, IVAN_BOW_GRID_MOUTH);
  attachBowTargets(buttonCells, BUTTON_BOW_GRID, "button", false, BUTTON_BOW_GRID_MOUTH);

  // Attach dedicated lay (39.jpg curled loaf) and sniff/wander poses scaled to each dog's true sitting size.
  function attachPose(sitCells, poseRows, kind, facesRight, refH, propName) {
    const raw = parseDogGrid(poseRows, kind, facesRight);
    const scale = poseRows.length / refH;
    const poseCells = raw.map(c => ({...c, nx: c.nx * scale, ny: c.ny * scale}));
    const key = c => (facesRight ? c.nx : -c.nx) * 1.35 - c.ny * 0.65;
    const sitOrder = sitCells.map((_, i) => i).sort((a, b) => key(sitCells[a]) - key(sitCells[b]));
    const sorted = [...poseCells].sort((a, b) => key(a) - key(b));
    for (let k = 0; k < sitOrder.length; k++) {
      const sc = sitCells[sitOrder[k]];
      if (k < sorted.length) {
        sc[propName] = sorted[k];
        sc[propName + "Primary"] = true;
      } else {
        sc[propName] = sorted[Math.floor(k * sorted.length / sitOrder.length)];
        sc[propName + "Primary"] = false;
      }
    }
  }
  attachPose(shibaCells, IVAN_LAY_GRID, "shiba", true, SHIBA_GRID.length, "lay");
  attachPose(buttonCells, BUTTON_LAY_GRID, "button", false, BUTTON_GRID.length, "lay");
  attachPose(shibaCells, IVAN_SNIFF_GRID, "shiba", true, SHIBA_GRID.length, "sniff");
  attachPose(buttonCells, BUTTON_SNIFF_GRID, "button", false, BUTTON_GRID.length * 0.78, "sniff");
  const items = [];
  for (const c of shibaCells) items.push(c);
  for (const c of buttonCells) items.push(c);
  for (let i = 0; i < ARC_DOTS; i++) {
    const u = i / (ARC_DOTS - 1);
    items.push({kind: "arc", u, seed: fract(Math.sin((i + 7) * 57.19) * 43758.5453)});
  }
  for (const pt of buildIvanCushion()) items.push(pt);
  for (const pt of buildButtonPillow()) items.push(pt);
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
  // Shared tug-of-war state locking both dogs' poses to the hippo's continuous mouth-to-butt rope.
  const tug = {active: false, pullL: 0, pullR: 0, shakeY: 0, shakeV: 0, ballSlide: 0, releasedAt: 3.8};
  const PLAY_TUG = true;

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
    const shibaSize = clamp(Math.min(flank / 1.24, duoRect.height * 0.94), 38, 134);
    const buttonSize = shibaSize * 0.89;
    const shibaX = clamp(duoRect.left - shibaSize * 0.62 - 14, shibaSize * 0.56 + 4, duoRect.left - shibaSize * 0.56 - 4);
    const buttonX = clamp(duoRect.right + buttonSize * 0.64 + 14, duoRect.right + buttonSize * 0.58 + 4, width - buttonSize * 0.58 - 4);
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
    const shibaFootY = meadowY(shibaX, meadow) - 1;
    const buttonFootY = meadowY(buttonX, meadow) - 1;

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

    // Staggered looping behaviors (smoothly blended weights in 0..1):
    // Ivan:   0-8 sit -> 8-16 wander/sniff -> 16-24 lick paw -> 24-36 lay down -> 36-44 sit
    const shibaSniffW = smoothstep(7.6, 8.8, tc) * (1 - smoothstep(15.2, 16.4, tc));
    const shibaLickW  = smoothstep(16.2, 17.1, tc) * (1 - smoothstep(22.6, 23.5, tc));
    const shibaLayW   = smoothstep(23.8, 25.0, tc) * (1 - smoothstep(35.0, 36.2, tc));
    const shibaWalkU = clamp((tc - 8.2) / 7.6, 0, 1);
    const shibaWalkX = -Math.sin(Math.PI * shibaWalkU) * 0.18;
    const shibaTurnOut = 1 - smoothstep(0.47, 0.53, shibaWalkU);
    const shibaFaceYaw = shibaSniffW > 0.01 ? Math.PI * shibaTurnOut : 0;

    // Button: 0-10 sit -> 10-21 lay down (39.jpg) -> 21-29 lick paw -> 29-39 wander/sniff -> 39-44 sit
    const btnLayW   = smoothstep(9.8, 11.0, tc) * (1 - smoothstep(20.0, 21.2, tc));
    const btnLickW  = smoothstep(21.4, 22.3, tc) * (1 - smoothstep(27.8, 28.7, tc));
    const btnSniffW = smoothstep(29.0, 30.2, tc) * (1 - smoothstep(38.0, 39.2, tc));
    const btnWalkU = clamp((tc - 29.6) / 9.0, 0, 1);
    const btnWalkX = Math.sin(Math.PI * btnWalkU) * 0.18;
    const btnTurnOut = 1 - smoothstep(0.47, 0.53, btnWalkU);
    const btnFaceYaw = btnSniffW > 0.01 ? Math.PI * btnTurnOut : 0;

    const btnPillowSquish = buttonBow * (1 - btnLayW - btnSniffW) + 0.10 * btnLayW;
    const shibaMatSquish = 0.08 * shibaLayW;

    return {
      tc, breeze, gust,
      shibaGlanceUp: shibaGlanceUp * (1 - Math.max(shibaSniffW, shibaLickW, shibaLayW)),
      shibaBob: shibaBob * (1 - Math.max(shibaSniffW, shibaLickW, shibaLayW)),
      shibaPerk, shibaTrack: shibaTrack * (1 - Math.max(shibaSniffW, shibaLickW, shibaLayW)),
      buttonBow: buttonBow * (1 - Math.max(btnSniffW, btnLickW, btnLayW)),
      buttonRecoil: buttonRecoil * (1 - Math.max(btnSniffW, btnLickW, btnLayW)),
      buttonPerk, buttonWagBoost, buttonTrack: buttonTrack * (1 - Math.max(btnSniffW, btnLickW, btnLayW)),
      shibaSniffW, shibaLickW, shibaLayW, shibaWalkX, shibaFaceYaw, shibaMatSquish,
      btnSniffW, btnLickW, btnLayW, btnWalkX, btnFaceYaw, btnPillowSquish,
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
      out.z = -0.45;
      out.r = (0.64 + 0.42 * edge ** 0.7) * clamp(shiba.size / 118, 0.72, 1.04);
      out.alpha = (palette.dark ? 0.30 : 0.40) * (0.08 + 0.92 * edge ** 0.85);
      out.rgb = palette.meadowMid;
      return;
    }

    if (c.kind === "cushion") {
      const isShiba = c.dog === "shiba";
      const dog = isShiba ? boxes.shiba : boxes.button;
      const squish = isShiba ? st.shibaMatSquish : (st.btnPillowSquish * 1.35 - st.buttonRecoil * 0.35);
      const yScale = 1 - clamp(squish, -0.18, 0.24);
      const xSpread = 1 + clamp(squish, -0.10, 0.14) * 0.22;
      const px = dog.x + c.ox * dog.size * xSpread;
      const py = dog.y + c.oy * dog.size * yScale + (squish > 0 ? squish * dog.size * 0.03 : 0);
      const shimmer = c.tone === "gold"
        ? 0.26 * (0.5 + 0.5 * Math.sin(t * 1.35 + c.seed * 6.28))
        : 0;
      const col = isShiba
        ? (c.tone === "trim" ? palette.shiba["#"]
          : c.tone === "border" ? palette.shiba["d"]
          : c.tone === "gold" ? palette.dandelion
          : c.tone === "cream" ? palette.shiba["o"]
          : c.tone === "motif" ? palette.shiba["t"]
          : palette.meadowMid)
        : (c.tone === "trim" ? palette.button["#"]
          : c.tone === "border" ? palette.button["d"]
          : c.tone === "gold" ? palette.dandelion
          : c.tone === "cream" ? palette.button["o"]
          : palette.meadowMid);
      out.x = px;
      out.y = py;
      out.z = -0.28 + (c.tone === "gold" || c.tone === "cream" ? 0.04 : 0);
      out.r = c.rad * clamp(dog.size * 0.0092, 0.62, 1.18);
      out.alpha = c.alpha * (palette.dark ? 1.0 : 0.96);
      out.rgb = col;
      out.shine = shimmer;
      out.glow = palette.glow > 0 ? (c.tone === "gold" ? 0.34 + shimmer * 0.5 : c.tone === "cream" ? 0.10 : 0) : 0;
      out.sprite = palette.sprites ? (c.tone === "gold" ? palette.sprites.dandelion : isShiba ? palette.sprites.cream : palette.sprites.white) : null;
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
    const lickW = isShiba ? st.shibaLickW : st.btnLickW;
    const lickBeat = lickW > 0.01 ? Math.max(0, Math.sin(t * 4.8 + (isShiba ? 0 : 1.4))) ** 1.4 : 0;
    const lickTilt = facing * lickW * (0.28 + 0.14 * lickBeat);
    const tilt = (
      idleTilt +
      look * 0.12 +
      (isShiba ? st.shibaGlanceUp + st.shibaTrack : st.buttonTrack + st.buttonBow * 1.6) +
      lickTilt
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
    // Crisp, friendly dot radius matching the cuter lower-row silhouettes.
    const baseR = clamp(dog.size * 0.0084, 0.56, 1.16);
    const depthSize = 0.90 + 0.16 * c.depth + 0.14 * sheenWave;
    const accentR = c.ch === "e" ? 1.24 : c.ch === "o" ? 1.02 : c.ch === "n" ? 1.10 : c.ch === "d" ? 0.92 : 1.0;

    // --- Gentle paw-licking lift: outer front paw arcs cleanly up to meet the nodded muzzle ---
    let lickOffsetX = 0, lickOffsetY = 0;
    if (lickW > 0.01) {
      const isOuterFrontPaw = (c.ch === "o") && (c.ny > -0.14) && (isShiba ? (c.nx > 0.09 && c.nx < 0.25) : c.nx < -0.21);
      if (isOuterFrontPaw) {
        lickOffsetX += facing * lickW * (isShiba ? 0.14 : 0.10);
        lickOffsetY -= lickW * (0.31 + 0.05 * lickBeat);
      }
    }

    let finalX = dog.x + (rx + lickOffsetX) * dog.size;
    let finalY = dog.y + (ry + lickOffsetY) * dog.size + (isShiba ? 0 : st.buttonRecoil * 2.2);
    let finalZ = c.depth * 0.18 + (c.ch === "o" ? 0.04 : 0) + (isShiba ? 0.02 : 0.01);
    let finalR = baseR * depthSize * accentR;
    let finalAlpha = (c.ch === "d" ? 0.86 : 0.94) * (0.90 + 0.10 * c.depth);
    let finalRgb = rgb;

    // --- Smoothly blend into LAYING DOWN (39.jpg curled sleepy loaf) ---
    const layW = isShiba ? st.shibaLayW : st.btnLayW;
    if (layW > 0.004 && c.lay) {
      const lc = c.lay;
      const sleepBreath = 0.018 * Math.sin(t * 1.15 + (isShiba ? 0 : 1.5)) * smoothstep(-0.08, -0.34, lc.ny);
      const lx = dog.x + lc.nx * dog.size;
      const ly = dog.y + (lc.ny - sleepBreath + 0.015) * dog.size;
      const lRgb = pal[lc.ch] || pal["#"];
      const lAlpha = c.layPrimary ? (lc.ch === "d" ? 0.88 : 0.95) : 0;
      const lR = baseR * (lc.ch === "n" ? 1.06 : lc.ch === "o" ? 1.04 : 0.98);
      finalX += (lx - finalX) * layW;
      finalY += (ly - finalY) * layW;
      finalZ += (lc.depth * 0.18 - finalZ) * layW;
      finalR += (lR - finalR) * layW;
      finalAlpha += (lAlpha - finalAlpha) * layW;
      finalRgb = [
        finalRgb[0] + (lRgb[0] - finalRgb[0]) * layW,
        finalRgb[1] + (lRgb[1] - finalRgb[1]) * layW,
        finalRgb[2] + (lRgb[2] - finalRgb[2]) * layW
      ];
    }

    // --- Smoothly blend into WANDER / SNIFF AROUND (walking quadruped with nose low & coherent turn) ---
    const sniffW = isShiba ? st.shibaSniffW : st.btnSniffW;
    if (sniffW > 0.004 && c.sniff) {
      const sc = c.sniff;
      const yaw = isShiba ? st.shibaFaceYaw : st.btnFaceYaw;
      const face = Math.cos(yaw);
      const turnFade = smoothstep(0.16, 0.56, Math.abs(face));
      const walkLim = width < 520 ? 0.08 : 1.0;
      const sniffScale = width < 520 ? 0.82 : 1.0;
      const sniffOutX = width < 520 ? -facing * 0.12 * dog.size : 0;
      const walkShift = (isShiba ? st.shibaWalkX : st.btnWalkX) * dog.size * walkLim + sniffOutX;
      const isLeg = sc.ny > -0.22;
      const stepPhase = t * 6.8 + (sc.nx > 0 ? 0 : Math.PI);
      const stepLift = isLeg ? Math.max(0, Math.sin(stepPhase)) * 0.045 * smoothstep(-0.22, -0.02, sc.ny) : 0;
      const sniffBob = smoothstep(0.18, 0.44, sc.nx * facing) * 0.024 * Math.sin(t * 9.0);
      const sx = dog.x + walkShift + face * sc.nx * dog.size * sniffScale;
      const sy = dog.y + (sc.ny - stepLift + sniffBob + 0.01) * dog.size * sniffScale;
      const sRgb = pal[sc.ch] || pal["#"];
      const sAlpha = c.sniffPrimary ? (sc.ch === "d" ? 0.88 : 0.95) * (0.25 + 0.75 * turnFade) : 0;
      const sR = baseR * (sc.ch === "e" ? 1.24 : sc.ch === "n" ? 1.08 : 1.0);
      finalX += (sx - finalX) * sniffW;
      finalY += (sy - finalY) * sniffW;
      finalZ += (sc.depth * 0.18 * Math.abs(face) - finalZ) * sniffW;
      finalR += (sR - finalR) * sniffW;
      finalAlpha += (sAlpha - finalAlpha) * sniffW;
      finalRgb = [
        finalRgb[0] + (sRgb[0] - finalRgb[0]) * sniffW,
        finalRgb[1] + (sRgb[1] - finalRgb[1]) * sniffW,
        finalRgb[2] + (sRgb[2] - finalRgb[2]) * sniffW
      ];
    }

    out.x = finalX;
    out.y = finalY;
    out.z = finalZ;
    out.r = finalR;
    out.alpha = finalAlpha;
    out.rgb = finalRgb;
    out.shine = 0.42 * sheenWave + (isShiba ? 0.12 * Math.abs(st.shibaBob) * c.tailTip : 0.10 * st.buttonPerk * c.ear);
    out.glow = palette.glow > 0 ? clamp(out.shine * 0.85, 0, 1) : 0;
    if (palette.sprites) {
      out.sprite = isShiba
        ? (c.ch === "o" ? palette.sprites.cream : palette.sprites.shiba)
        : (c.ch === "e" ? palette.sprites.white : c.ch === "o" ? palette.sprites.white : palette.sprites.merle);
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

    // Update opening tug-of-war clock (0..3.6s tug on hippo rope, 3.6..5.8s arc up to cushions).
    const tugDuration = tug.releasedAt;
    const tr = boxes.threadRect;
    const inOpeningTug = PLAY_TUG && !reduceMotion && tr && tr.width > 40 && time < tugDuration + 2.4;
    if (!openingDone) {
      openingDone = true;
      if (reduceMotion || scrollY > 12 || !tr || tr.width <= 40 || !PLAY_TUG) {
        tug.active = false;
        time = Math.max(time, tugDuration + 3.0);
        snap = true;
      } else {
        tug.active = true;
        // Start both dogs right beside the ends of the hippo tug toy on frame 0.
        snap = true;
      }
    }
    if (!reduceMotion && tr && tr.width > 40 && time < tugDuration) {
      tug.active = true;
      // Alternating playful tug-of-war: Ivan pulls butt-rope left, Button pulls balls right, then quick double-shake.
      const pL1 = smoothstep(0.25, 0.85, time) * (1 - smoothstep(1.15, 1.55, time));
      const pR1 = smoothstep(1.35, 1.95, time) * (1 - smoothstep(2.25, 2.65, time));
      const pSh = smoothstep(2.60, 2.85, time) * (1 - smoothstep(3.30, 3.58, time));
      const shk = Math.sin((time - 2.60) * 18.0) * pSh;
      tug.pullL = -10.5 * pL1 + 2.2 * pR1 - 5.5 * pSh + shk * 2.2;
      tug.pullR = -2.8 * pL1 + 11.5 * pR1 + 5.8 * pSh + shk * 2.2;
      tug.shakeY = shk * 2.8;
      // Red balls slide cleanly from Button's end (0) all the way across the rope to Ivan's end (1) and back!
      tug.ballSlide = clamp(
        smoothstep(0.28, 1.05, time) * (1 - smoothstep(1.38, 2.15, time)) +
        0.55 * smoothstep(2.55, 2.95, time) * (1 - smoothstep(3.25, 3.65, time)),
        0, 1
      );
    } else if (tug.active && time >= tugDuration) {
      tug.active = false;
      tug.pullL = tug.pullR = tug.shakeY = tug.ballSlide = 0;
    }

    look += (lookGoal - look) * (still ? 1 : 1 - Math.exp(-5 * dt));
    wake.strength *= Math.exp(-5.5 * dt);

    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    ctx.clearRect(0, 0, width, bufferCssH);
    if (canvasShiftY) ctx.translate(0, canvasShiftY);

    const anyVisible = boxes.meadow.baseY > -30 && boxes.meadow.baseY - boxes.shiba.size * 1.4 < height + 30;
    if (anyVisible) {
      const tScene = reduceMotion ? 0 : Math.max(0, time - (tugDuration + 1.6));
      const st = storyState(tScene);
      const useBloom = palette.glow > 0 && palette.sprites !== null;
      const haloScale = width < 520 ? 3.8 : 4.8;
      const haloAlpha = width < 520 ? 0.25 : 0.32;
      const highlightRgb = palette.dark ? [252, 246, 234] : [255, 250, 242];
      let rCount = 0;

      // Compute opening tug poses with BOTH dogs' mouths clamped directly onto the rope ends!
      const ropeYNow = tug.ropeY || (tr ? tr.top + tr.height * 0.52 : boxes.shiba.y);
      const tugLeftEdge = tug.leftEnd || (tr ? tr.left + tr.width * 0.14 : boxes.shiba.x);
      const tugRightEdge = tug.rightEnd || (tr ? tr.right - tr.width * 0.14 : boxes.button.x);
      // Size the play-bow dogs so both fit comfortably alongside the hippo rope on desktop AND mobile!
      const tugLeftRoom = Math.max(20, (tug.actualLeftEnd ?? tugLeftEdge) - 6);
      const tugRightRoom = Math.max(20, width - (tug.actualRightEnd ?? tugRightEdge) - 6);
      const tugMaxFlank = Math.min(tugLeftRoom, tugRightRoom);
      const tugDogS = clamp(Math.min(tugMaxFlank / 1.44, width < 520 ? 52 : 76), 34, 76);
      const tugDogB = tugDogS * 0.90;
      const ivanMouthX = tug.actualLeftEnd ?? (tugLeftEdge + tug.pullL);
      const btnMouthX = tug.actualRightEnd ?? (tugRightEdge + tug.pullR);
      const mouthY = tug.actualRopeY ?? (ropeYNow + tug.shakeY * 0.65);

      for (let i = 0; i < TOTAL; i++) {
        const dot = dots[i];
        const c = dot.cell;
        const isDog = c.kind === "shiba" || c.kind === "button";
        evaluateTarget(dot, tScene, st, target);

        // During opening tug (0..3.8s) and graceful arc-up (3.8..5.7s), show the crisp 4-paw play-bow grids!
        let tugOverride = false;
        let climbPull = 0;
        if (inOpeningTug && isDog && c.bow) {
          const isShiba = c.kind === "shiba";
          const uRaw = (time - (tugDuration + dot.seed * 0.34)) / 1.55;
          const u = smoothstep(0, 1, uRaw);
          if (u < 1) {
            tugOverride = true;
            const dSize = isShiba ? tugDogS : tugDogB;
            const b = c.bow;
            const anchorX = isShiba ? ivanMouthX : btnMouthX;
            // Subtle tail wag & playful backward head-tug pull (ALL 4 paws stay anchored on floor!).
            const backDist = clamp((isShiba ? (-0.28 - b.nx) : (b.nx - 0.28)) / 0.36, 0, 1);
            const wagMask = backDist * smoothstep(-0.48, -0.78, b.ny);
            const wagX = (isShiba ? 0.025 : 0.036) * Math.sin(time * 9.5 + (isShiba ? 0 : 1.7)) * wagMask;
            const wagY = (isShiba ? 0.015 : 0.022) * Math.cos(time * 9.5 + (isShiba ? 0 : 1.7)) * wagMask;
            // Tiny backward pull rock on torso/head while ALL 4 paws (ny > -0.05) stay planted on floor y=0!
            const pullFactor = isShiba ? clamp(-tug.pullL / 12, -0.2, 1.0) : clamp(tug.pullR / 12, -0.2, 1.0);
            const pawPin = smoothstep(-0.04, -0.22, b.ny);
            const leanBack = (isShiba ? -1 : 1) * 0.024 * pullFactor * pawPin;
            const tx0 = anchorX + (b.nx - c.bowMouthX + wagX + leanBack) * dSize;
            const ty0 = mouthY + (b.ny - c.bowMouthY + wagY) * dSize + tug.shakeY * 0.35 * pawPin;
            const palBow = isShiba ? palette.shiba : palette.button;
            const bowRgb = palBow[b.ch] || palBow["#"];
            const bowR = clamp(dSize * 0.0102, 0.50, 0.96) * (b.ch === "e" ? 1.24 : b.ch === "n" ? 1.10 : b.ch === "d" ? 0.92 : 1.0);
            const bowAlpha = c.bowPrimary ? (b.ch === "d" ? 0.88 : 0.95) : 0;
            if (u <= 0) {
              target.x = tx0;
              target.y = ty0;
              target.z = b.depth * 0.16 + 0.08;
              target.r = bowR;
              target.alpha = bowAlpha;
              target.rgb = bowRgb;
              target.glow = palette.glow > 0 && b.ch === "e" ? 0.35 : 0;
            } else {
              // Sweeping curved ribbon leap well outside the heading & subtitle up to each cushion!
              const arc = Math.sin(Math.PI * u);
              const flare = (isShiba ? -1 : 1) * (width < 520 ? 34 : 138) * arc;
              const swirl = (dot.seed - 0.5) * 14 * arc;
              target.x = tx0 + (target.x - tx0) * u + flare + swirl;
              target.y = ty0 + (target.y - ty0) * u - 26 * arc;
              target.z = 0.15 + 0.25 * arc * Math.sin(u * Math.PI * 2 + dot.seed * 6.28);
              target.r = bowR * (1 - u) + target.r * u;
              target.alpha = bowAlpha * (1 - u) + target.alpha * u;
              target.rgb = [
                bowRgb[0] + (target.rgb[0] - bowRgb[0]) * u,
                bowRgb[1] + (target.rgb[1] - bowRgb[1]) * u,
                bowRgb[2] + (target.rgb[2] - bowRgb[2]) * u
              ];
              target.shine = Math.max(target.shine || 0, 0.42 * arc);
              target.glow = palette.glow > 0 ? Math.max(target.glow, 0.65 * arc) : 0;
              climbPull = 7.4;
            }
          }
        } else if (inOpeningTug && (c.kind === "cushion" || c.kind === "arc")) {
          // Softly fade cushions & floor arc in as the dogs climb up to rest on them.
          const rev = smoothstep(tugDuration + 0.35, tugDuration + 1.55, time);
          target.alpha *= rev;
          target.glow *= rev;
        }

        const ready = snap || still || tugOverride || time >= dot.departAt;
        if (snap || still) {
          dot.x = target.x;
          dot.y = target.y;
          dot.z = target.z;
          dot.vx = dot.vy = dot.vz = 0;
        } else if (ready && dt > 0) {
          const isMote = c.kind === "mote";
          const isCushion = c.kind === "cushion";
          const pull = climbPull || (isMote ? 2.4 : isCushion ? 8.2 : (c.kind === "arc" ? 5.2 : 6.4));
          const damping = isMote ? 0.88 : isCushion ? 0.80 : 0.82;
          advance(dot, target.x, target.y, target.z, dt, pull, damping, c.kind === "arc");
          if (wake.strength > 0.02 && c.kind !== "arc" && c.kind !== "cushion") {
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
        dot.alpha += (goalAlpha - dot.alpha) * (snap || (c.kind === "mote" && !ready) ? 1 : inkRate);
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
      // Delicate pink tongue dot during paw-licking + faint scent speck near nose while sniffing!
      if (!inOpeningTug && !reduceMotion) {
        const tongueRgb = palette.dark ? "rgb(238,164,172)" : "rgb(206,118,128)";
        const scentRgb = palette.dark ? "rgb(230,203,140)" : "rgb(148,136,112)";
        for (const [isShiba, lw, sw, dog, walkX, yaw] of [
          [true, st.shibaLickW, st.shibaSniffW, boxes.shiba, st.shibaWalkX, st.shibaFaceYaw],
          [false, st.btnLickW, st.btnSniffW, boxes.button, st.btnWalkX, st.btnFaceYaw]
        ]) {
          if (lw > 0.25) {
            const flick = Math.max(0, Math.sin(tScene * 4.8 + (isShiba ? 0 : 1.4))) ** 1.4;
            if (flick >= 0.15) {
              const f = isShiba ? 1 : -1;
              ctx.globalAlpha = clamp(lw * (0.35 + 0.65 * flick), 0, 0.95);
              ctx.fillStyle = tongueRgb;
              ctx.beginPath();
              ctx.arc(
                dog.x + f * ((isShiba ? 0.39 : 0.41) + 0.03 * flick) * dog.size,
                dog.y + (-0.46 + 0.05 * flick) * dog.size,
                clamp(dog.size * 0.014, 1.0, 1.85),
                0,
                Math.PI * 2
              );
              ctx.fill();
            }
          }
          if (sw > 0.3) {
            const walkLim = width < 520 ? 0.08 : 1.0;
            const sniffScale = width < 520 ? 0.82 : 1.0;
            const sniffOutX = width < 520 ? -(isShiba ? 1 : -1) * 0.12 * dog.size : 0;
            const noseDir = (isShiba ? 1 : -1) * Math.cos(yaw);
            const nx = dog.x + walkX * dog.size * walkLim + sniffOutX + noseDir * dog.size * 0.54 * sniffScale;
            const ny = dog.y - dog.size * 0.08 * sniffScale;
            ctx.fillStyle = scentRgb;
            for (let k = 0; k < 2; k++) {
              const u = fract(tScene * 0.9 + k * 0.5);
              ctx.globalAlpha = sw * Math.sin(Math.PI * u) * 0.45;
              ctx.beginPath();
              ctx.arc(nx + noseDir * (4 + 8 * u), ny - 10 * u + Math.sin(u * 6 + k) * 2, 0.95, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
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

  // Hasbro Hungry Hungry Hippo plush rope tug-toy (Ivan pulls hippo left, Button pulls red balls right).
  const HIPPO_GRID = [
    "....................yy",
    "................yyy.yy",
    "................ybyyyyyyy...yy",
    "................yybyyywyyyyyyyyy",
    ".......yyyyyyy...yyyyywkyyyyyyyy",
    "......yyyyyyyyyyyyyyyywkyyyyyyyyy",
    "...yyyyyyyyyyyyyyyyyyyyyyyyyyyyyy",
    "..yyyyyyyyyyyyyyyyyyyyyyyyyyyyyy",
    "yy.yyyyyyyyyyyyyyyyyyyyyyyyyyyyw....rrrrr......rrrr",
    "yy.yyyyyyyyyyyyyyyyyyyyyyww..w.....rrrrrr.....rrrrrr",
    "...yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyrrrrrryyyyyrrrrryyyyyy",
    "...yyyyyyyyyyyyyyyyyyyyyyyyw.wyyyyyyrrrrrryyyyrrrrrrywyyyy",
    ".yyyyyyyyyyyyyyyyyyyyyyyyyyywww.....rrrrr.....rrrrrr",
    "ybyyyyyyyyyyyyyyyyyyyybyyyyyyyy......rrr.......rrrr",
    "bbyyyyyyyyyyyyyyyyyyyybb...yy",
    "ybyyyyyyyyyyyyyyyyyyyyby",
    ".yyyyy............yyyyb"
  ];

  function mountDividerThread() {
    const linksWrap = document.querySelector(".home-links-wrap");
    if (!threadBand || threadBand.querySelector("canvas")) return;
    const tCanvas = document.createElement("canvas");
    threadBand.appendChild(tCanvas);
    const tCtx = tCanvas.getContext("2d");
    if (!tCtx) return;

    const H = HIPPO_GRID.length;
    const W = Math.max(...HIPPO_GRID.map(r => r.length));
    const cells = [];
    for (let gy = 0; gy < H; gy++) {
      const row = HIPPO_GRID[gy];
      for (let gx = 0; gx < row.length; gx++) {
        const ch = row.charAt(gx);
        if (ch === "y" || ch === "r" || ch === "b" || ch === "w" || ch === "k") {
          // Keep red balls as distinct sliding objects along the continuous butt-to-mouth-to-tip rope!
          const uRope = clamp(gx / Math.max(1, W - 1), 0, 1);
          const isTail = gx <= 4;
          const isBall = ch === "r";
          cells.push({
            gx, gy, ch, uRope, isTail,
            isBall,
            ballIdx: isBall ? (gx < 45 ? 0 : 1) : -1,
            isRope: (gy >= 9 && gy <= 12 && (gx <= 3 || gx >= 29)),
            isThrough: false,
            nx: (gx + 0.5 - W * 0.5) / W,
            ny: (gy + 0.5 - H * 0.5) / H,
            seed: fract(Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453)
          });
        }
      }
    }

    // Continuous straight braided rope threading straight THROUGH the hippo and under the sliding balls!
    for (let gx = -10; gx <= -1; gx++) {
      cells.push({
        gx, gy: 10.5, ch: gx % 2 === 0 ? "y" : "w",
        uRope: clamp((gx + 10) / (W + 13), 0, 0.16),
        isTail: false, isBall: false, isRope: true, isThrough: true,
        nx: (gx + 0.5 - W * 0.5) / W,
        ny: (10.5 - H * 0.5) / H,
        seed: fract(Math.sin(gx * 17.3 + 41.7) * 43758.5453)
      });
    }
    // Unbroken braided rope behind the hippo body and behind the sliding red ball slots (gx = 0..W+3).
    for (let gx = 0; gx <= W + 2; gx++) {
      const exposedRight = gx >= 30;
      if (!exposedRight && gx % 2 !== 0) continue;
      cells.push({
        gx, gy: 10.5, ch: exposedRight ? (gx % 2 === 0 ? "y" : "w") : (gx % 4 === 0 ? "b" : "w"),
        uRope: clamp((gx + 10) / (W + 13), 0, 1),
        isTail: false, isBall: false, isRope: true, isThrough: true,
        nx: (gx + 0.5 - W * 0.5) / W,
        ny: (10.5 - H * 0.5) / H,
        seed: fract(Math.sin(gx * 29.1 + 13.7) * 43758.5453)
      });
    }
    for (let gx = W; gx <= W + 3; gx++) {
      cells.push({
        gx, gy: 10.5, ch: gx % 2 === 0 ? "y" : "w",
        uRope: clamp((gx + 10) / (W + 13), 0.85, 1),
        isTail: false, isBall: false, isRope: true, isThrough: true,
        nx: (gx + 0.5 - W * 0.5) / W,
        ny: (10.5 - H * 0.5) / H,
        seed: fract(Math.sin(gx * 19.7 + 71.3) * 43758.5453)
      });
    }
    const wakeT = {x: 0, y: 0, vy: 0, strength: 0, ts: 0};
    let tw = 0, th = 0, tdpr = 1, tFrame = 0, tLast = 0, tClock = 0;
    let pullL = 0, pullLv = 0, pullR = 0, pullRv = 0, shakeY = 0, shakeV = 0, dragSide = 0, dragAmt = 0;
    let glintL = 0, glintR = 0, glintM = 0;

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
      if (reduced.matches || held) return;
      shakeV = clamp(shakeV + impulse * 0.55, -80, 80);
      if (u < 0.48) { pullLv -= 24; glintL = Math.min(1, glintL + glintAdd); }
      else if (u > 0.62) { pullRv += 24; glintR = Math.min(1, glintR + glintAdd); }
      else { pullLv -= 14; pullRv += 14; glintM = Math.min(1, glintM + glintAdd); }
      scheduleThread();
    }

    function step(dt) {
      tClock += dt;
      // Gentle unhurried alternating tug-of-war: Ivan pulls the yellow hippo left, Button pulls the red balls right.
      let goalL, goalR;
      if (tug.active) {
        // Locked directly to Ivan & Button during the opening tug-of-war!
        goalL = tug.pullL;
        goalR = tug.pullR;
      } else {
        const tugPhase = tClock % 11.0;
        const autoL = -3.4 * smoothstep(1.2, 1.9, tugPhase) * (1 - smoothstep(2.6, 3.5, tugPhase));
        const autoR = 4.2 * smoothstep(6.2, 6.9, tugPhase) * (1 - smoothstep(7.6, 8.5, tugPhase));
        const linkPullL = focusKind === "cv" ? -4.8 * focusAmt : 0;
        const linkPullR = focusKind === "linkedin" ? 5.2 * focusAmt : 0;
        goalL = autoL + linkPullL + (dragSide < 0 ? dragAmt : 0);
        goalR = autoR + linkPullR + (dragSide > 0 ? dragAmt : 0);
      }

      const kAx = 28, dAx = 7.2;
      pullLv += ((goalL - pullL) * kAx - dAx * pullLv) * dt;
      pullL = clamp(pullL + pullLv * dt, -9, 3);
      pullRv += ((goalR - pullR) * kAx - dAx * pullRv) * dt;
      pullR = clamp(pullR + pullRv * dt, -3, 10);

      shakeV += (-58 * shakeY - 6.8 * shakeV) * dt;
      shakeY = clamp(shakeY + shakeV * dt, -6, 6);

      const decay = Math.exp(-2.8 * dt);
      glintL *= decay;
      glintR *= decay;
      glintM *= decay;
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
      if (!still && dt > 0) step(dt);
      else if (reduced.matches) {
        pullL = pullR = pullLv = pullRv = shakeY = shakeV = 0;
        glintL = glintR = glintM = 0;
      }

      const drawW = Math.min(tw * 0.66, th * 0.74 * (W / H));
      const drawH = drawW * (H / W);
      const cx = tw * 0.53;
      const cy = th * 0.48;
      const stepPx = drawW / W;
      const dotR = clamp(stepPx * 0.34, 0.62, 1.38);
      const tRectNow = threadBand.getBoundingClientRect();
      // Publish exact rendered rope-end coordinates (including live elastic pull & shake)
      // so both Ivan's and Button's jaws stay clamped 0px onto the moving rope tips every frame!
      const tipL = pullL * (1 - 0) + pullR * 0;
      const tipR = pullL * 0 + pullR * 1;
      const liveBounce = (shakeY + (tug.active ? tug.shakeY : 0));
      tug.leftEnd = tRectNow.left + cx + (-10 + 0.5 - W * 0.5) / W * drawW;
      tug.rightEnd = tRectNow.left + cx + (W + 3.5 - W * 0.5) / W * drawW;
      tug.ropeY = tRectNow.top + cy + (10.5 - H * 0.5) / H * drawH;
      tug.actualLeftEnd = tug.leftEnd + tipL;
      tug.actualRightEnd = tug.rightEnd + tipR;
      tug.actualRopeY = tug.ropeY + liveBounce * 0.65;

      const hlL = focusKind === "cv" ? focusAmt : 0;
      const hlM = focusKind === "email" ? focusAmt : 0;
      const hlR = focusKind === "linkedin" ? focusAmt : 0;
      const spY = palette.sprites?.toyYellow || null;
      const spR = palette.sprites?.toyRed || null;

      // Compute sliding ball offset from right end (0) all the way across the rope to left end (1)!
      // During opening tug it tracks tug.ballSlide; afterward it gently glides once per idle tug cycle.
      const idleSlide = !tug.active
        ? smoothstep(1.2, 2.5, tClock % 11.0) * (1 - smoothstep(5.5, 7.2, tClock % 11.0)) * 0.92
        : 0;
      const slideU = tug.active ? tug.ballSlide : clamp(idleSlide + hlL * 0.85 - hlR * 0.15, 0, 1);
      const slideSpanPx = drawW * 0.78;

      tCtx.clearRect(0, 0, tw, th);
      // Paint static hippo & continuous rope first, then sliding red balls on top so they visibly travel end-to-end!
      for (const passBalls of [false, true]) {
        for (let i = 0; i < cells.length; i++) {
          const c = cells[i];
          if (c.isBall !== passBalls) continue;
          const ropePull = pullL * (1 - c.uRope) + pullR * c.uRope;
          const ballShift = c.isBall
            ? -slideU * slideSpanPx + (c.ballIdx === 0 ? 0.0 : -0.02 * slideU * slideSpanPx)
            : 0;
          const sideShift = c.isBall
            ? ropePull * 0.85 + ballShift
            : c.isRope ? ropePull : (pullL * 0.65 + pullR * 0.30);
          const tailSway = c.isTail && !still
            ? Math.sin(tClock * 3.4 + c.gy * 0.6) * (0.9 + Math.abs(pullL) * 0.22)
            : 0;
          const bounce = (shakeY + (tug.active ? tug.shakeY : 0)) * (c.isBall ? 0.92 : c.isRope ? (0.5 + 0.6 * c.uRope) : 0.42);
          const lift = -2.2 * (c.uRope > 0.32 ? hlR : c.uRope > 0 ? hlM : hlL);
          let px = cx + c.nx * drawW + sideShift;
          let py = cy + c.ny * drawH + bounce + tailSway + lift;

          if (wakeT.strength > 0.04 && !still) {
            const dx = px - wakeT.x;
            const dy = py - wakeT.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 30 && dist > 0.5) {
              const push = (1 - dist / 30) * wakeT.strength * 2.4;
              py += clamp(wakeT.vy * 0.008, -2.5, 2.5) * push;
            }
          }

          const rgb = palette.toy[c.ch] || palette.toy.y;
          const r = dotR * (c.isThrough ? 0.88 : c.ch === "k" ? 1.08 : c.ch === "w" ? 1.04 : c.ch === "r" ? 1.06 : 0.98);
          const hl = c.isBall ? Math.max(hlR, glintR, slideU > 0.05 && slideU < 0.95 ? 0.35 : 0) : c.uRope > 0 ? Math.max(hlM, glintM) : Math.max(hlL, glintL);
          const alpha = clamp((c.isThrough ? 0.88 : c.isBall ? 0.96 : c.ch === "k" ? 0.96 : c.ch === "w" ? 0.92 : 0.88) + hl * 0.12, 0, 1);

          if (palette.glow > 0 && hl > 0.12) {
            const sp = c.isBall ? spR : spY;
            if (sp) {
              const hr = r * 3.8;
              tCtx.globalAlpha = clamp(hl * 0.24, 0, 0.28);
              tCtx.drawImage(sp, px - hr, py - hr, hr * 2, hr * 2);
            }
          }
          tCtx.globalAlpha = alpha;
          tCtx.fillStyle = "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")";
          tCtx.beginPath();
          tCtx.arc(px, py, r, 0, Math.PI * 2);
          tCtx.fill();
        }
      }
      tCtx.globalAlpha = 1;
      if (!still) tFrame = requestAnimationFrame(drawThread);
    }

    function scheduleThread() {
      if (!tFrame && !document.hidden) tFrame = requestAnimationFrame(drawThread);
    }

    if (linksWrap) {
      const gaze = {cv: -0.9, email: 0, linkedin: 0.9};
      for (const [sel, kind] of [
        [".home-link--cv", "cv"],
        [".home-link--email", "email"],
        [".home-link--linkedin", "linkedin"]
      ]) {
        const el = linksWrap.querySelector(sel);
        if (!el) continue;
        const set = () => {
          focusX = gaze[kind] * 0.82;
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
      if (r.width > 0) {
        const u = (e.clientX - r.left) / r.width;
        dragSide = u < 0.48 ? -1 : u > 0.62 ? 1 : 0;
        dragAmt = dragSide * 6.5;
        inject(u, 42, 0.85);
        setTimeout(() => { dragSide = 0; dragAmt = 0; }, 220);
      }
    });
    if (window.ResizeObserver) new ResizeObserver(resizeThread).observe(threadBand);
    theme.addEventListener("change", () => { palette = readPalette(); recolor = true; tLast = 0; scheduleThread(); schedule(); });
    reduced.addEventListener("change", () => { tLast = 0; scheduleThread(); snap = true; schedule(); });
    if (button) button.addEventListener("click", () => { tLast = 0; scheduleThread(); });
    resizeThread();
    if (!PLAY_TUG || reduced.matches || scrollY > 12) setTimeout(() => inject(0.55, 18, 0.45), 650);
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
