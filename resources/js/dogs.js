/* Living dot-matrix meadow mascots: Ivan (40 lb male Shiba Inu) and Button (20 lb female Sheltie). */
(function () {
  "use strict";

  // Pre-baked side-profile silhouettes so Safari, Chrome, and Firefox render
  // identical dot lattices without runtime SVG rasterization.
  //   # = main coat   o = cream/white markings   t = tan cheek/brow
  //   d = dark fur accent   n = nose or eye   . = empty/smile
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
    "....o#onn#dd###d",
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

  // Seconds after landing. Both tracks wrap at the same point so two
  // visits to the same activity can never drift into sync. Each dog has
  // its own order, pauses and turns, even on the second pass.
  const ROUTINE_SECONDS = 240;
  const ROUTINES = {
    shiba: {
      turns: [34, 96, 163.7, 212],
      visits: [
        ["catch", 9.4, 16.6], ["water", 18.8, 32], ["chew", 38, 65],
        ["sleep", 69, 94, "side"], ["kong", 100, 118],
        ["treat", 123, 137], ["kong", 142, 161], ["water", 168, 181],
        ["catch", 182.5, 188.6], ["chew", 190, 210], ["sleep", 216, 238, "stretch"]
      ]
    },
    button: {
      turns: [0.52, 59.5, 116.5, 193],
      visits: [
        ["catch", 2.55, 8.35], ["chew", 9.55, 27], ["sleep", 31, 56, "back"], ["kong", 64, 81],
        ["catch", 86, 93.5], ["water", 102, 114],
        ["chew", 120, 146], ["water", 150, 163], ["sleep", 166, 191, "side"],
        ["kong", 197.5, 215], ["treat", 220, 232]
      ]
    }
  };
  const MOTE_DOTS = 12;

  const TREAT_GRID = [
    "oo.....oo",
    "oyy...yyo",
    ".yyyyyyy.",
    "oyy...yyo",
    "oo.....oo"
  ];
  const SNACKS = [
    TREAT_GRID,
    [".rr.rr.", "rorrhhr", "rhhhhhr", ".rhhhr.", "..rhr..", "...r..."],
    ["..yyy...y", ".oyyyy.yy", "ybbyyyyyy", ".yyyyy.yy", "..yyy...y"]
  ];
  // Sample once per page. The routine clock selects each throw, so pausing
  // or resizing in flight cannot change the biscuit or its arrival time.
  const snackSeed = Math.random();

  const ANTLER_GRID = [
    ".t..t...t.",
    ".i..i..i..",
    "..iiiii...",
    "b.ii..ii..",
    "biiiii.t..",
    ".bb......."
  ];
  const WOOD_GRID = [
    "..ww...w..",
    "bbwwwwbbbb",
    "bwbbwwwbbb",
    "bbbbwwbbbb",
    "..b...bb.."
  ];
  const KONG_GRID = [
    "..pp...",
    ".pkkp..",
    "..kk...",
    ".kkkk..",
    ".khhk..",
    "kkkkkk.",
    "khhhhk.",
    ".kkkk.."
  ];
  const BOWL_GRID = [
    ".waaaaaw.",
    "wccccccww",
    "wccssccww",
    ".wcccccw.",
    "..wwwww.."
  ];
  const WINTER_BOWL_GRID = [
    ".gaaaaag.",
    "ggggggggg",
    "smlmmlmms",
    ".smlmmms.",
    "..ggggg.."
  ];
  const Z_SMALL = [
    "zzzz",
    "..z.",
    ".z..",
    "zzzz"
  ];

  function buildPropGrid(grid, scene, dog, cellScale, flipX = false, extra = {}) {
    const pts = [];
    const h = grid.length;
    const w = Math.max(...grid.map(r => r.length));
    for (let gy = 0; gy < h; gy++) {
      const row = grid[gy];
      for (let gx = 0; gx < row.length; gx++) {
        const ch = row.charAt(gx);
        if (ch === "." || ch === " ") continue;
        const fx = flipX ? (w - 1 - gx) : gx;
        const px = ((fx + 0.5) - w * 0.5) * cellScale;
        const py = (gy + 0.5 - h) * cellScale;
        pts.push({
          kind: "prop",
          scene,
          dog,
          ch,
          lx: px,
          ly: py,
          sub: extra.sub || "",
          idx: extra.idx || 0,
          seed: fract(Math.sin((gx * 19 + gy * 37 + (dog === "shiba" ? 3 : 11)) * 12.9898) * 43758.5453)
        });
      }
    }
    return pts;
  }

  function buildDailyProps() {
    const pts = [];
    for (const dog of ["shiba", "button"]) {
      // Center the airborne biscuits on their spin axis, unlike the props
      // that rest on the pillow with their bottom row at the anchor.
      SNACKS.forEach((grid, idx) => {
        const step = 0.027;
        for (const pt of buildPropGrid(grid, "catch", dog, step, false, {idx})) {
          pt.ly += grid.length * step / 2;
          pts.push(pt);
        }
      });
      // 1. Golden bone biscuit near the mouth and three crumbs
      for (const p of buildPropGrid(TREAT_GRID, "treat", dog, 0.024, false)) pts.push(p);
      for (let i = 0; i < 3; i++) {
        pts.push({kind: "prop", scene: "treat", dog, ch: i === 0 ? "o" : "y", lx: 0, ly: 0, sub: "crumb", idx: i, seed: fract(0.23 + i * 0.31)});
      }
      // 2. Ivan: forked elk antler chew · Button: chunky natural wood chew stick (anchored dynamically to live paws/muzzle!)
      if (dog === "shiba") {
        for (const p of buildPropGrid(ANTLER_GRID, "chew", dog, 0.036, false)) pts.push(p);
      } else {
        for (const p of buildPropGrid(WOOD_GRID, "chew", dog, 0.036, true)) pts.push(p);
      }
      // 3. Classic red rubber peanut-butter Kong
      for (const p of buildPropGrid(KONG_GRID, "kong", dog, 0.032, false)) pts.push(p);
      // 4. Ivan's ceramic bowl and Winter's yellow-trimmed steel bowl.
      const bowl = dog === "shiba" ? BOWL_GRID : WINTER_BOWL_GRID;
      for (const p of buildPropGrid(bowl, "water", dog, 0.033)) pts.push(p);
      for (let i = 0; i < 3; i++) {
        pts.push({kind: "prop", scene: "water", dog, ch: "a", lx: (i - 1) * 0.055, ly: 0, sub: "drop", idx: i, seed: fract(0.17 + i * 0.29)});
      }
      pts.push({kind: "prop", scene: "water", dog, ch: "r", lx: 0, ly: 0, sub: "tongue", idx: 0, seed: 0.5});
      // 5. Two delicate drifting dotted 'z' glyphs floating lazily above each sleeping head
      for (const p of buildPropGrid(Z_SMALL, "sleep", dog, 0.024, false, {sub: "z0", idx: 0})) pts.push(p);
      for (const p of buildPropGrid(Z_SMALL, "sleep", dog, 0.030, false, {sub: "z1", idx: 1})) pts.push(p);
    }
    return pts;
  }

  // Build richly filled, delicately woven floor cushions modeled on the two reference pillows:
  //   - Ivan: warm brown/caramel/cream tartan plaid with espresso & slate-blue pinstripes.
  //   - Button: woven ivory needlepoint pillow with slate-indigo scrollwork, sky-blue cross & corner pips, and taupe accents.
  function buildIvanCushion() {
    const pts = [];
    // Spacious 11 x 51 tartan plaid cushion matching the reference pillow and full lying body length.
    const cols = 51, rows = 11;
    const w = 1.38, h = 0.285;
    for (let ry = 0; ry < rows; ry++) {
      const v = ry / (rows - 1);
      const edgeTrim = (ry === 0 || ry === rows - 1) ? 2 : (ry === 1 || ry === rows - 2) ? 1 : 0;
      for (let cx = edgeTrim; cx < cols - edgeTrim; cx++) {
        const u = cx / (cols - 1);
        const sag = 0.011 * (1 - (u * 2 - 1) ** 2);
        const ox = (u * 2 - 1) * w * 0.5;
        const oy = -0.016 + v * h + sag * (0.35 + 0.65 * v);

        const hCream = ry === 2 || ry === 8;
        const hDark  = ry === 3 || ry === 7;
        const hSlate = ry === 5;
        const vCream = cx === 7 || cx === 8 || cx === 24 || cx === 26 || cx === 42 || cx === 43;
        const vDark  = cx === 5 || cx === 10 || cx === 18 || cx === 32 || cx === 40 || cx === 45;
        const vSlate = cx === 13 || cx === 25 || cx === 37;
        const isBorder = ry === 0 || ry === rows - 1 || cx === edgeTrim || cx === cols - edgeTrim - 1;

        let tone = "base", rad = 0.99, alpha = 0.95;
        if (isBorder) {
          tone = ry === rows - 1 ? "dark" : "mid"; rad = 1.02; alpha = 0.96;
        } else if (hCream && vCream) {
          tone = "cream"; rad = 1.06; alpha = 1.0;
        } else if (hSlate && vSlate) {
          tone = "slate"; rad = 1.04; alpha = 0.98;
        } else if (hDark && vDark) {
          tone = "dark"; rad = 1.00; alpha = 0.98;
        } else if (hCream || vCream) {
          tone = (hDark || vDark) ? "mid" : "cream"; rad = 1.02; alpha = 0.97;
        } else if (hDark || vDark) {
          tone = "dark"; rad = 0.96; alpha = 0.96;
        } else if (hSlate || vSlate) {
          tone = (cx + ry) % 2 === 0 ? "slate" : "mid"; rad = 0.98; alpha = 0.94;
        } else if ((cx >= 19 && cx <= 31) && (ry >= 4 && ry <= 6)) {
          tone = "mid"; rad = 1.00; alpha = 0.94;
        } else if ((cx >= 19 && cx <= 31) || (ry >= 4 && ry <= 6)) {
          tone = (cx + ry) % 2 === 0 ? "base" : "mid"; rad = 0.99; alpha = 0.94;
        }
        pts.push({kind: "cushion", dog: "shiba", ox, oy, tone, rad, alpha, seed: fract((cx * 13 + ry * 29) * 0.137)});
      }
    }
    return pts;
  }

  function buildButtonPillow() {
    const pts = [];
    // Spacious symmetric 11 x 51 embroidered needlepoint tapestry matching the reference pillow:
    //   i=ivory ground, n=slate-indigo scrollwork, a=sky-blue cross & corner pips,
    //   t=warm taupe stitch rays, b=stitched indigo-slate border trim.
    const leftHalf = [
      "..bbbbbbbbbbbbbbbbbbbbbbb",
      ".binnnibinninbinnibinibii",
      "binibnbniinbiniaaitiiaiaa",
      "bninbibnninbiniaaitiiaiaa",
      "biinbbninibinnibiiitiaaaa",
      "bninbinnnibinnibiiitiaaaa",
      "biinbbninibinnibiiitiaaaa",
      "bninbibnninbiniaaitiiaiaa",
      "binibnbniinbiniaaitiiaiaa",
      ".binnnibinninbinnibinibii",
      "..bbbbbbbbbbbbbbbbbbbbbbb"
    ];
    // Mirror the 25 stitches on either side of the center column.
    const centers = "biaaaaaaaib";
    const rows = leftHalf.length;
    const cols = 51;
    const w = 1.38, h = 0.285;
    for (let ry = 0; ry < rows; ry++) {
      const v = ry / (rows - 1);
      const lh = leftHalf[ry];
      const rh = lh.split("").reverse().join("");
      const row = lh + centers.charAt(ry) + rh;
      for (let cx = 0; cx < cols; cx++) {
        const ch = row.charAt(cx);
        if (ch === ".") continue;
        const u = cx / (cols - 1);
        const puff = Math.sin(Math.PI * u) ** 0.75;
        const ox = (u * 2 - 1) * w * 0.5;
        const oy = -0.016 - 0.008 * puff + v * h + 0.012 * v * puff;
        let tone = "ivory", rad = 0.99, alpha = 0.93;
        if (ch === "b") { tone = "trim"; rad = 1.03; alpha = 0.96; }
        else if (ch === "n") { tone = "indigo"; rad = 1.04; alpha = 0.98; }
        else if (ch === "a") { tone = "aqua"; rad = 1.06; alpha = 1.0; }
        else if (ch === "t") { tone = "taupe"; rad = 0.98; alpha = 0.94; }
        pts.push({kind: "cushion", dog: "button", ox, oy, tone, rad, alpha, seed: fract((cx * 17 + ry * 31) * 0.193)});
      }
    }
    for (const side of [-1, 1]) {
      pts.push({kind: "cushion", dog: "button", ox: side * (w * 0.5 + 0.016), oy: h * 0.17, tone: "indigo", rad: 1.08, alpha: 0.96, seed: side > 0 ? 0.2 : 0.7});
      pts.push({kind: "cushion", dog: "button", ox: side * (w * 0.5 + 0.016), oy: h * 0.80, tone: "indigo", rad: 1.08, alpha: 0.96, seed: side > 0 ? 0.5 : 0.9});
      pts.push({kind: "cushion", dog: "button", ox: side * (w * 0.5 + 0.032), oy: h * 0.48, tone: "aqua", rad: 1.00, alpha: 0.95, seed: 0.35});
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

  // Work in dog heights, with +x always pointing toward the nose.
  function dogPart(gx, gy, x, y, shiba) {
    if (shiba ? gx < 7 && gy >= 24 : gx >= 28 && gy >= 17) return "tail";
    if (gy < (shiba ? 5 : 4)) return gx < (shiba ? 26 : 10) ? "earL" : "earR";
    if (x >= 0.29 && (shiba ? gy === 12 : gy === 13)) return "jaw";
    if (y < -0.665 || (x > 0.235 && y < -0.59)) return "head";
    if (y < -0.53) return "neck";
    if (y >= -0.21 && x > (shiba ? 0.072 : 0.09)) return y >= -0.075 ? "paw" : "fore";
    if (y >= -0.21 || (x < -0.14 && y > -0.345)) return "rump";
    if (x > 0.08 && (y > -0.39 || x > 0.29)) return "upper";
    if (y > -0.418 - 0.10 * x) return "waist";
    return "chest";
  }

  // Diffuse joint weights over the connected grid once. This keeps the
  // coat continuous without linking dots across empty space between legs.
  function bindCoat(cells, w, h) {
    const index = new Int16Array(w * h).fill(-1);
    cells.forEach((c, i) => { index[c.gy * w + c.gx] = i; });
    const neighbors = cells.map(({gx, gy}) => {
      const j = gy * w + gx;
      return [gx > 0 ? index[j - 1] : -1, gx + 1 < w ? index[j + 1] : -1,
        index[j - w], index[j + w]].filter(i => i >= 0);
    });

    // Keep the paws planted and the grip locked to the rigid muzzle.
    const fixed = cells.map((c, i) =>
      c.y === 0 || (c.y >= -0.03 && (c.x > 0.2 || c.x < -0.04)) ||
      c.part === "jaw" || (c.part === "head" && (c.x > 0.35 || c.isEye)) ||
      c.y < -0.91 || !neighbors[i].length);
    const parts = new Set(cells.map(c => c.part));
    for (const part of parts) {
      let weight = Float32Array.from(cells, c => {
        // Button’s long leg fur joins the forepaws to the haunch in the grid.
        if (c.y === 0 && c.kind === "button" && (part === "paw" || part === "rump")) {
          const front = clamp((c.x + 0.03) / 0.21, 0, 1);
          return part === "paw" ? front : 1 - front;
        }
        return Number(c.part === part);
      });
      let next = weight.slice();
      for (let pass = 0; pass < 44; pass++) {
        for (let i = 0; i < cells.length; i++) {
          if (fixed[i]) continue;
          let sum = 0;
          for (const j of neighbors[i]) sum += weight[j];
          next[i] = 0.25 * weight[i] + 0.75 * sum / neighbors[i].length;
        }
        [weight, next] = [next, weight];
      }
      for (let i = 0; i < cells.length; i++) {
        if (weight[i] > 0.001) cells[i].skin.push({part, weight: weight[i]});
      }
    }
    for (const c of cells) {
      const total = c.skin.reduce((s, b) => s + b.weight, 0);
      for (const b of c.skin) b.weight /= total;
    }
    return cells;
  }

  function coatPoint(pose, c) {
    let x = 0, y = 0;
    for (const b of c.skin) {
      const p = applyDogFK(pose[b.part], c.x, c.y);
      x += b.weight * p.x;
      y += b.weight * p.y;
    }
    return {x, y};
  }

  // Bind the long guard hairs to the sloping back and chest of the
  // seated grid. These weights stay with each dot through every pose.
  function bindFur(x, y, part) {
    const back = smoothstep(0.42, 0, x + 0.68 * y + 0.415)
      * smoothstep(-0.14, -0.43, y) * smoothstep(-0.80, -0.54, y) * smoothstep(-0.32, -0.155, x);
    const bib = smoothstep(0.01, 0.34, x) * smoothstep(-0.15, -0.375, y) * smoothstep(-0.66, -0.52, y);
    const elbow = smoothstep(0.07, 0.24, x) * smoothstep(-0.36, -0.21, y) * smoothstep(0, -0.14, y);
    const ruff = back * smoothstep(-0.48, -0.65, y);
    const nape = part === "tail" ? 0 : smoothstep(0.29, 0.04, x) * smoothstep(-0.38, -0.72, y);
    const ribs = smoothstep(-0.08, -0.34, y) * smoothstep(-0.61, -0.41, y);
    return {back, bib, elbow, ruff, nape, ribs};
  }

  function parseDogGrid(rows, kind, facesRight) {
    const cells = [];
    const h = rows.length;
    const w = Math.max(...rows.map(r => r.length));
    for (let gy = 0; gy < h; gy++) {
      for (let gx = 0; gx < rows[gy].length; gx++) {
        const ch = rows[gy][gx];
        if (ch !== ".") cells.push({gx, gy, ch});
      }
    }
    const depthMap = computeDepthMap(cells);
    return bindCoat(cells.map(({gx, gy, ch}) => {
      const x = (gx + 0.5 - w / 2) / h * (facesRight ? 1 : -1);
      const y = (gy + 1 - h) / h;
      const part = dogPart(gx, gy, x, y, facesRight);
      const leg = part === "tail" || y < -0.245 ? -1
        : x < -0.116 ? 0 : x < 0.069 ? 1 : x < 0.193 ? 2 : 3;
      const depth = Math.min(depthMap.get(gx + "," + gy) || 0, 5) / 5;
      const coat = bindFur(x, y, part);
      // A fixed depth sample per grid dot keeps the coat stable through turns and rolls.
      const lateral = 2 * fract(gx * 0.618034 + gy * 0.414214) - 1;
      const z = lateral * (0.07 + 0.13 * Math.sqrt(depth));
      return {
        kind, ch, part, x, y, gx, gy, z, lateral, leg, coat, skin: [],
        depth,
        along: clamp((x - y * 0.45 + 0.72) / 1.55, 0, 1),
        isEye: ch === "n" && gy === (facesRight ? 7 : 8),
        seed: fract(Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453)
      };
    }), w, h);
  }

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    const dark = theme.matches;
    const shiba = {
      "#": parseHex(cs.getPropertyValue("--shiba-coat"), dark ? [216, 151, 99] : [153, 79, 36]),
      "o": parseHex(cs.getPropertyValue("--shiba-cream"), dark ? [244, 234, 217] : [181, 146, 100]),
      "d": parseHex(cs.getPropertyValue("--shiba-dark"), dark ? [120, 88, 66] : [79, 55, 40]),
      "t": parseHex(cs.getPropertyValue("--shiba-brow"), dark ? [240, 212, 174] : [191, 145, 92]),
      "n": dark ? [38, 32, 28] : [34, 28, 25]
    };
    const button = {
      "#": parseHex(cs.getPropertyValue("--button-merle"), dark ? [149, 177, 196] : [65, 93, 114]),
      "o": parseHex(cs.getPropertyValue("--button-white"), dark ? [238, 242, 245] : [130, 152, 168]),
      "t": parseHex(cs.getPropertyValue("--button-tan"), dark ? [203, 141, 95] : [159, 99, 58]),
      "d": parseHex(cs.getPropertyValue("--button-dark"), dark ? [82, 104, 120] : [48, 66, 80]),
      "n": dark ? [30, 34, 38] : [28, 32, 36]
    };
    const aqua = parseHex(cs.getPropertyValue("--meadow-aqua"), dark ? [134, 194, 223] : [51, 120, 152]);
    const meadowLight = parseHex(cs.getPropertyValue("--meadow-light"), dark ? [178, 203, 182] : [130, 160, 137]);
    const dandelion = parseHex(cs.getPropertyValue("--dandelion"), dark ? [230, 203, 140] : [184, 140, 66]);
    const toy = {
      y: parseHex(cs.getPropertyValue("--toy-yellow"), dark ? [228, 192, 84] : [173, 128, 22]),
      r: parseHex(cs.getPropertyValue("--toy-red"), dark ? [200, 88, 76] : [172, 68, 58]),
      b: shiba["d"],
      w: dark ? [244, 239, 228] : [177, 162, 132],
      k: [30, 26, 22]
    };
    // Carry the site's slate, linen and coat colors into the woven patterns.
    const slate = parseHex(cs.getPropertyValue("--primary"), button["#"]);
    const plaid = {
      base:  dark ? [156, 102, 66] : [148, 96, 62],
      mid:   dark ? [124, 78, 48]  : [118, 74, 46],
      cream: dark ? [242, 228, 202]: [206, 183, 147],
      dark:  dark ? [72, 46, 30]   : [58, 38, 26],
      slate
    };
    const needle = {
      ivory:  dark ? [214, 210, 200]: [193, 181, 163],
      indigo: button["#"],
      aqua,
      taupe:  dark ? [168, 152, 136]: [150, 136, 122],
      trim:   parseHex(cs.getPropertyValue("--secondary"), slate)
    };
    const props = {
      y: dark ? [224, 176, 108] : [186, 128, 60],   // toasted biscuit gold
      o: dark ? [246, 232, 200] : [224, 198, 152],  // biscuit cream highlight
      i: dark ? [232, 222, 204] : [172, 150, 122],  // elk antler ivory
      t: dark ? [176, 144, 110] : [114, 84, 56],    // antler tine tip
      b: dark ? [116, 84, 62]   : [92, 64, 44],     // antler burl / wood bark
      w: dark ? [214, 168, 120] : [168, 122, 78],   // split wood chew grain
      k: toy.r,                                    // classic Kong red rubber
      h: dark ? [232, 118, 102] : [208, 94, 80],    // Kong rubber highlight ring
      p: dark ? [228, 178, 104] : [184, 128, 58],   // peanut butter swirl
      c: slate,                                    // ceramic bowl body
      s: dark ? [168, 188, 202] : [132, 156, 174],  // ceramic glaze stripe
      g: dark ? [255, 218, 110] : [216, 161, 26],  // yellow rim and foot
      m: dark ? [197, 211, 220] : [142, 157, 169],  // brushed steel
      l: dark ? [245, 249, 250] : [186, 199, 208],  // reflected light
      a: aqua,                                     // cool shimmering water
      r: dark ? [228, 130, 130] : [206, 98, 106],   // pink lapping tongue
      z: dark ? [224, 214, 186] : [132, 118, 100]   // sleepy z glyphs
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
    return {dark, shiba, button, meadowLight, dandelion, toy, plaid, needle, props, glow, sprites};
  }

  // Exact analytical damped harmonic oscillator integrated over a frame,
  // with per-dot natural frequency for silky, organic spring follow-through.
  function advance(dot, tx, ty, tz, dt, pull, damping) {
    const frequency = pull * dot.rate;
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
  for (const pt of buildIvanCushion()) items.push(pt);
  for (const pt of buildButtonPillow()) items.push(pt);
  for (const pt of buildDailyProps()) items.push(pt);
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
    brushX: 0, brushY: 0,
    r: 1, alpha: 0, glow: 0,
    rgb: [150, 150, 150],
    rate: 0.82 + 0.36 * cell.seed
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
  let focusAmt = 0, focusKind = "", lookGoal = 0, look = 0;
  const wake = {x: 0, y: 0, vx: 0, vy: 0, strength: 0, touch: false, ts: 0};
  const PAW_TRAVEL = 0.108;
  const DESKTOP_DOG_SIZE = 128;
  const RELEASE = 4.65;
  const FLIGHT = 0.40;
  const BUTTON_START = RELEASE + 1.46;
  const IVAN_START = RELEASE + 2.67;
  const GLIDE = 5.45;
  const STAGGER = 1.38;
  const LANDED = IVAN_START + GLIDE + STAGGER;
  const SLIP = -2.5;
  const KNOT = -24.2, INNER_BALL = 17.6, OUTER_BALL = 25.6;
  let paintThread;

  function tugMotion(t) {
    const after = t - RELEASE;
    if (after >= 0) {
      const decay = Math.exp(-3.8 * after);
      return {
        slide: SLIP * decay * Math.cos(12 * after),
        shake: 3.2 * decay * Math.sin(15 * after)
      };
    }
    const pull = (a, b, c, d) => quintic((t - a) / (b - a)) * (1 - quintic((t - c) / (d - c)));
    const ivan = pull(0.14, 0.82, 1.05, 1.72);
    const button = pull(1.43, 2.12, 2.28, 2.88);
    const shake = pull(2.55, 2.91, 3.18, 3.64) * Math.sin(17 * (t - 2.55));
    const heave = quintic((t - 3.26) / 0.72);
    const tire = quintic((t - 4.03) / 0.62);
    return {
      slide: -3.45 * ivan + 3.45 * button + 1.2 * shake - 3.55 * heave + (3.55 + SLIP) * tire,
      shake: -1.8 * ivan + 1.6 * button + 2.8 * shake + 3.4 * (heave - tire)
    };
  }

  // Both canvases sample this geometry in the same frame, including on
  // resize. The knot and both balls have fixed distances along the braid.
  function ropeGeometry(tr) {
    const step = Math.min(tr.width * 0.74 / 58, (width < 520 ? 44 : 54) / HIPPO_GRID.length);
    return {step, x: tr.left + tr.width / 2, y: tr.top + tr.height * 0.38 + 2 * step};
  }

  function openingDog(shiba, t, rope, motion, size) {
    const f = shiba ? 1 : -1;
    const bite = shiba ? IVAN_BITE : BUTTON_BITE;
    const after = Math.max(0, t - RELEASE);
    const slide = after > 0 ? SLIP : motion.slide;
    const grip = rope.x + ((shiba ? KNOT : OUTER_BALL) + slide) * rope.step;
    const floor = rope.y + 0.50 * size;
    if (!shiba) size *= 0.90;

    // Solve the two joint angles to meet the grip. Both feet stay on a
    // common floor. Give ground a little at the end of each strong pull.
    const give = f * slide * 0.015;
    const reach = 0.498 + give;
    const dx = reach - HIP.x;
    const dy = (rope.y + (after > 0 ? 0 : motion.shake) - floor) / size - HIP.y;
    let [spine, pitch] = jointAngles(HIP, NECK, bite, dx, dy, 1);
    let x = grip - f * reach * size, y = floor;
    // Counter the shift of the hips with the front legs until release.
    const brace = clamp(0.36 + (give - f * slide * rope.step / size) / PAW_TRAVEL, 0.04, 0.92);
    let fold = brace, pawLift = 0, ears = -0.14, tilt = 0;
    const effort = 1 - smoothstep(0, 0.42, after);
    const fatigue = shiba ? smoothstep(3.7, RELEASE, t) : 0;
    const wag = (shiba ? 0.08 : 0.14) * Math.sin(t * (shiba ? 7.4 : 9.6)) * effort * (1 - fatigue);
    ears -= 0.12 * fatigue * effort;
    if (shiba) {
      const watch = quintic((after - 0.43) / 0.64);
      const exhale = smoothstep(0, 0.25, after) * (1 - watch);
      fold *= 1 - 0.8 * watch;
      spine += 0.05 * exhale - 0.10 * watch;
      x -= size * 0.092 * smoothstep(0, 0.28, after);
      pitch += 0.10 * exhale - (pitch + 0.17) * watch;
      ears += 0.16 * watch + 0.09 * Math.sin(after * 13) * watch;
    } else {
      // Launch backward, land rump first, then let the front paws catch up.
      const air = Math.min(after, FLIGHT);
      const gravity = 10.4;
      const speed = 1.36;
      const brake = clamp((after - FLIGHT) / 0.16, 0, 1);
      x += size * speed * (air + 0.16 * brake * (1 - 0.5 * brake));
      y += size * 0.5 * gravity * air * (air - FLIGHT);
      const lift = quintic(air / FLIGHT);
      const impact = after - FLIGHT;
      const land = smoothstep(0.04, 0.23, impact) * (1 - smoothstep(0.23, 0.67, impact));
      const arc = 4 * air * (FLIGHT - air) / (FLIGHT * FLIGHT);
      const tip = smoothstep(0, 0.34, air) * (1 - quintic(impact / 0.24));
      spine += (0.12 - spine) * lift + 0.29 * land;
      pitch += (0.08 - pitch) * lift - 0.10 * arc + 0.25 * land;
      fold += (0.20 - brace) * lift + 0.42 * land;
      pawLift = 0.058 * arc;
      ears += 0.14 * lift - 0.19 * arc + 0.15 * land;
      tilt = -0.44 * tip;
    }
    const root = joint(-0.25, 0, tilt);
    const arrival = t - (shiba ? IVAN_START : BUTTON_START) - GLIDE;
    const sink = 0.034 * size *
      smoothstep(-0.16, 0.34, arrival) * (1 - smoothstep(0.34, STAGGER, arrival));
    return {x, y, f, size, root, sink, pose: dogPose(shiba, spine, pitch, fold, wag, ears, {pawLift})};
  }

  // The first stitches travel ahead of the dogs on the same arc.
  // Depart sideways, climb clear of the text, then settle from above.
  function glide(start, x, y, u, seed, out) {
    const margin = Math.max(10, width / 2 - 302);
    const spread = clamp(margin * 0.5, 6, 32);
    const edge = margin + (seed * 2 - 1) * spread;
    const lane = start.f > 0 ? edge : width - edge;
    const rise = quintic((u - 0.06) / 0.86);
    const leave = quintic(u / 0.39);
    const arrive = quintic((u - 0.54) / 0.46);
    const arc = 4 * u * (1 - u);
    out.x = x + (lane - x) * leave + (out.x - lane) * arrive;
    out.y = y + (out.y - y) * rise - arc * arc * (21 + 20 * seed);
    out.shine += 0.25 * arc;
    if (palette.glow > 0) out.glow += 0.4 * arc;
  }

  function openingTarget(c, start, t, out) {
    const local = coatPoint(start.pose, c);
    const p = applyDogFK(start.root, local.x, local.y);
    const x = start.x + start.f * p.x * start.size;
    const y = start.y + p.y * start.size;
    const delay = STAGGER * (0.65 * c.seed + 0.35 * (1 + c.y));
    const u = clamp((t - delay) / GLIDE, 0, 1);
    out.y += start.sink;
    glide(start, x, y, u, c.seed, out);
    out.alpha *= 1 - 0.38 * Math.sin(Math.PI * u) ** 2;
    const r = clamp(start.size * 0.0086, palette.dark ? 0.56 : 0.64, 1.08);
    out.r = r + (out.r - r) * quintic(u);
  }

  function weavePillow(c, start, t, out) {
    // Follow the leading thread from the outside seam across the weave.
    const column = (start.f * c.ox + 0.73) / 1.46;
    const delay = STAGGER * (column * 0.88 + c.oy * 0.52 + c.seed * 0.13);
    const u = clamp((t - delay) / (GLIDE * 0.73), 0, 1);
    const x = start.x + start.size * (c.seed - 0.5) * 0.5;
    const y = start.y - start.size * (0.18 + 0.45 * c.seed);
    glide(start, x, y, u, c.seed, out);
    // Give under the dog without moving the bottom or the corner tassels.
    out.y += start.sink * (1 - smoothstep(0, 0.26, c.oy)) * (1 - smoothstep(0.36, 0.73, Math.abs(c.ox)));
    const woven = smoothstep(0.77, 1, u);
    out.alpha *= smoothstep(0.05, 0.32, u) * (0.32 + 0.68 * woven);
    out.r *= 0.67 + 0.33 * woven;
    out.shine += 0.42 * Math.sin(Math.PI * woven);
  }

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
    // Keep the cushions and extended paws clear of the portrait and viewport edges.
    const shibaSize = clamp(Math.min(flank / (width < 520 ? 1.58 : 1.50), duoRect.height * 0.92), 38, DESKTOP_DOG_SIZE);
    const buttonSize = shibaSize * 0.90;
    const shibaX = clamp(duoRect.left - shibaSize * (width < 520 ? 0.74 : 0.78) - (width < 520 ? 10 : 18), shibaSize * 0.71 + 6, duoRect.left - shibaSize * 0.71 - 6);
    const buttonX = clamp(duoRect.right + buttonSize * (width < 520 ? 0.76 : 0.80) + (width < 520 ? 10 : 18), duoRect.right + buttonSize * 0.71 + 6, width - buttonSize * 0.71 - 6);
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

  // Keep drifting dandelion motes and cursor-pushed particles safely clear of the portrait.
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

  function quintic(x) {
    const s = clamp(x, 0, 1);
    return s * s * s * (s * (s * 6 - 15) + 10);
  }

  const HIP = {x: -0.035, y: -0.235};
  const NECK = {x: 0.16, y: -0.62};
  const IVAN_BITE = {x: 16 / 36, y: -24 / 36};
  const BUTTON_BITE = {x: 16 / 38, y: -24 / 38};

  // Cache the rigid transforms once per pose. The muzzle, ears and every
  // coat dot use the same parent joints, even during the opening tug.
  function joint(x, y, angle, parent) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const p = parent ? applyDogFK(parent, x, y) : {x, y};
    return {cos, sin, x: p.x - x * cos + y * sin, y: p.y - x * sin - y * cos};
  }

  function applyDogFK(bone, x, y) {
    return {x: bone.x + x * bone.cos - y * bone.sin, y: bone.y + x * bone.sin + y * bone.cos};
  }

  // Solve a two-link chain for a contact point relative to its root.
  // The signed bend chooses the anatomical side of the joint.
  function jointAngles(root, pivot, tip, dx, dy, side) {
    const ax = pivot.x - root.x, ay = pivot.y - root.y;
    const bx = tip.x - pivot.x, by = tip.y - pivot.y;
    const a = Math.hypot(ax, ay), b = Math.hypot(bx, by);
    const bend = side * Math.acos(clamp((dx * dx + dy * dy - a * a - b * b) / (2 * a * b), -1, 1));
    const base = Math.atan2(dy, dx) - Math.atan2(b * Math.sin(bend), a + b * Math.cos(bend));
    return [base - Math.atan2(ay, ax), base + bend - Math.atan2(by, bx)];
  }

  const SHOULDER = {x: 0.13, y: -0.315};
  const ELBOW = {x: 0.13, y: -0.196};
  const WRIST = {x: 0.18, y: -0.06};

  function dogPose(shiba, spine, pitch, fold, wag, ears, options = {}) {
    const {pawLift = 0, jawOpen = 0, bend = 0, settle = 0} = options;
    const chest = joint(HIP.x, HIP.y, spine);
    const waist = joint(-0.17, -0.35, 0.27 * spine);
    const upper = joint(0.018, -0.30, 0.36 * spine + 0.08 * fold);
    // Lower the head on a neck hinged at the withers. The muzzle, ears
    // and jaw all inherit the same shoulder movement.
    const withers = joint(0.005, -0.38, spine + bend, chest);
    withers.x += 0.027 * settle;
    withers.y += 0.085 * settle;
    const neck = joint(NECK.x, NECK.y, (spine + bend + pitch) / 2, withers);
    const head = joint(NECK.x, NECK.y, pitch, withers);
    const jaw = joint(0.29, -0.675, pitch + jawOpen, head);
    const earL = joint(shiba ? 0.17 : 0.32, -0.87, pitch + ears, head);
    const earR = joint(shiba ? 0.31 : 0.13, -0.87, pitch + 0.75 * ears, head);
    const tail = joint(-0.27, -0.15, wag);
    const rump = joint(0, 0, 0);

    const scapula = joint(HIP.x, HIP.y, 0.48 * fold ** 1.65);
    const shoulder = applyDogFK(scapula, SHOULDER.x, SHOULDER.y);
    const [armAngle, foreAngle] = jointAngles(SHOULDER, ELBOW, WRIST,
      WRIST.x + PAW_TRAVEL * fold - shoulder.x, WRIST.y - pawLift - shoulder.y, -1);
    const arm = joint(SHOULDER.x, SHOULDER.y, armAngle, scapula);
    const fore = joint(ELBOW.x, ELBOW.y, foreAngle, arm);
    const paw = joint(WRIST.x, WRIST.y, 0, fore);
    const bite = shiba ? IVAN_BITE : BUTTON_BITE;
    const mouth = applyDogFK(head, bite.x, bite.y);
    return {upper, waist, chest, neck, paw, head, jaw, earL, earR, tail, rump, fore, mouth};
  }

  // Work in the dog's resting frame. The chest and ruff share a cylindrical
  // cross section, tapering at the muzzle and the base of the tail.
  function rollPoint(ds, c, x, y, tail) {
    const axis = -0.214;
    const radius = 0.222 - 0.107 * tail - 0.118 * smoothstep(0.5, 0.69, x);
    const halfWidth = Math.sqrt(Math.max(0.0016, radius ** 2 - (y - axis) ** 2));
    let z = c.lateral * halfWidth * (1 - 0.65 * smoothstep(-0.58, -0.77, c.y));
    if (c.part === "tail") z = 0.074 * c.lateral;
    if (c.part === "earL") z = -0.086;
    if (c.part === "earR") z = 0.086;

    // Bend the limbs locally before rotating the whole dog. The neck,
    // ears and muzzle use exactly the same rotation as the ribs and hips.
    if (c.leg >= 0) {
      const leg = ds.legs[c.leg];
      const length = c.y + 0.245;
      const bend = Math.max(0, length - 0.13);
      x += length * leg.swing + bend * leg.curl;
      y += length * leg.extend - bend * leg.fold;
      z += smoothstep(-0.245, -0.04, c.y) * (leg.z - 0.74 * z);
    }
    const depth = (y - axis) * ds.rollSin + z * ds.rollCos;
    y = axis + (y - axis) * ds.rollCos - z * ds.rollSin + ds.support;
    x += 0.095 * ds.rollSin * depth;

    // The tail drapes over the seam and the ears fold against the fabric.
    y += tail * (0.026 * ds.side + 0.13 * ds.belly);
    y += ds.belly * smoothstep(-0.08, -0.31, x) * clamp(-y, 0, 0.112);
    if (y > -0.05 && ds.belly) {
      const pad = y + 0.05;
      y -= ds.belly * (pad - 0.06 * Math.tanh(pad / 0.06));
    }
    return {x, y, depth};
  }

  function pillowPoint(ds, c) {
    const p = coatPoint(ds.pose, c);
    let x = p.x, y = p.y, depth = 0;
    if (ds.toss) y -= ds.toss.lift;
    const {side, stretch, fold} = ds;
    const fur = c.coat;
    if (fold) {
      // The elbows tuck under the ribs. Let the ruff fan out around
      // the shoulders, keeping the lower edge of the bib on the pillow.
      x += fold * (0.021 * fur.bib - 0.034 * fur.elbow - 0.033 * fur.back);
      y += fold * (0.042 * fur.elbow - ds.loft * fur.back);
      y += fold * fur.bib * Math.min(-y, 0.071 + 0.01 * stretch);
    }
    if (stretch) {
      const tail = smoothstep(-0.23, -0.46, x);
      x -= stretch * (0.041 * fur.ruff + 0.042 * fur.nape);
      y += stretch * (0.014 * tail + 0.065 * fur.ribs + 0.019 * fur.elbow
        - 0.073 * fur.ruff - 0.058 * fur.nape);
      // Keep the ruff level with the back all the way to the skull.
      const crest = smoothstep(0.09, 0.31, x) * smoothstep(0.47, 0.33, x);
      y -= stretch * crest * smoothstep(-0.08, -0.34, y) * 0.099 * smoothstep(-0.94, -0.78, c.y);
      if (side) return rollPoint(ds, c, x, y, tail);
    }
    if (ds.turn) {
      // Lead with the head. Lift each paw on its own half of the pivot.
      const lead = ds.turnSin * (smoothstep(-0.15, -0.72, c.y) - 0.5) * 0.64;
      const yaw = ds.yaw + lead;
      depth = Math.sin(yaw) * (x - 0.1);
      x = 0.1 + (x - 0.1) * Math.cos(yaw) + c.z * Math.sin(yaw);
      if (c.leg >= 0) {
        const step = c.leg % 2 ? ds.turn : ds.turn - 0.5;
        y -= 0.041 * smoothstep(-0.18, -0.03, c.y) * Math.max(0, Math.sin(2 * Math.PI * step)) ** 2;
      }
    }
    return {x, y, depth};
  }

  function catchMotion(shiba, outward, visit, tc) {
    const seed = fract(snackSeed + visit * 0.618034);
    const age = tc - (2.05 + 0.65 * seed);
    const flight = outward ? 1.32 : 1.02;
    const u = clamp(1 + age / flight, 0, 1);
    const hop = shiba ? 0 : outward ? 0.115 : 0.047;
    const air = clamp((age + 0.20) / 0.40, 0, 1);
    const lift = 4 * air * (1 - air) * hop;
    const load = smoothstep(-0.67, -0.39, age) * (1 - smoothstep(-0.39, -0.20, age));
    const land = smoothstep(0.2, 0.34, age) * (1 - smoothstep(0.34, 0.78, age));
    const tuck = (shiba ? 0.05 : 0.16) * (load + 0.86 * land);
    const track = smoothstep(0.06, 0.80, u) * (1 - quintic((age - 0.07) / 0.68));
    const rise = smoothstep(-0.39, -0.06, age) * (1 - smoothstep(0.06, 0.33, age));
    const snap = smoothstep(-0.29, -0.04, age) * (1 - smoothstep(0, 0.12, age));
    const chew = smoothstep(0.12, 0.46, age) * (1 - smoothstep(1.65, 2.43, age));
    const pitch = outward ? -0.48 : -0.67;
    const spine = shiba ? -0.065 : -0.14;
    return {
      age, u, outward, lift, tuck, track, rise, snap, chew, pitch, spine,
      snack: Math.floor(seed * SNACKS.length),
      spin: (1 - u) * (seed < 0.5 ? -1 : 1) * (2.4 + 2.8 * seed),
      // Solve the landing point at peak reach, independent of the live
      // head while it is still tracking the incoming biscuit.
      aim: dogPose(shiba, spine, pitch, 0, 0, 0).mouth,
      peak: hop
    };
  }

  function dogSchedule(dog, t) {
    const isShiba = dog === "shiba";
    const routine = ROUTINES[dog];
    const clock = t % ROUTINE_SECONDS;
    let facing = isShiba ? 1 : -1, turn = 0;
    for (const start of routine.turns) {
      if (clock < start) break;
      if (clock < start + 1.66) {
        turn = quintic((clock - start) / 1.66);
        break;
      }
      facing *= -1;
    }

    const visit = routine.visits.find(([, start, end]) => clock >= start && clock < end);
    const [activity, start, end, style] = visit || ["idle", 0, 0];
    const tc = clock - start;
    const duration = end - start;
    const toss = activity === "catch"
      ? catchMotion(isShiba, facing === (isShiba ? -1 : 1), t - tc, tc) : null;
    const winEnv = (a, b, fade) => smoothstep(a, a + fade, tc) * (1 - smoothstep(b - fade, b, tc));

    // Let the object settle and the ears prick before the elbows fold.
    // Keep the bite and lap rhythms independent of the length of a visit.
    const visible = winEnv(0, duration, 0.93);
    const chewAmt = activity === "chew" ? visible : 0;
    const kongAmt = activity === "kong" ? visible : 0;
    const waterAmt = activity === "water" ? visible : 0;
    const treatAmt = activity === "treat" ? visible : 0;
    const lower = (chewAmt ? 3.15 : 2.54) * (isShiba ? 1 : 0.91);
    const down = Math.max(chewAmt, kongAmt, waterAmt) * quintic((tc - 1.58) / lower)
      * (1 - quintic((tc - duration + 3.12) / 2.18));
    const contact = winEnv(1.48 + lower, duration - 2.85, 0.85);
    const chewPause = winEnv(8.8, 11.4, 0.89) + winEnv(duration - 8.6, duration - 6.8, 0.76);
    const swallow = winEnv(6.08, 7.77, 0.71);
    const chewGnaw = chewAmt * contact * (1 - 0.78 * chewPause);
    const kongPlay = kongAmt * contact * (1 - 0.53 * winEnv(8.25, 10.56, 1.03));
    const waterLap = waterAmt * contact * (1 - 0.77 * swallow);

    const take = isShiba ? 4.66 : 4.19;
    const pickup = smoothstep(take - 0.15, take + 0.13, tc);
    const reach = treatAmt * quintic((tc - take + 2.88) / 2.78) * (1 - quintic((tc - take - 0.33) / 1.94));
    const crumbs = tc - take - 2.65;
    const treatMunch = treatAmt * winEnv(take + 1.22, duration - 0.65, 0.86)
      * (1 - 0.92 * winEnv(take + 3.82, take + 5.12, 0.53));
    const treatEat = smoothstep(take + 2.65, duration - 1.32, tc);

    const nap = activity === "sleep" ? tc : 0;
    const wakeAt = duration - 3.25;
    const rest = quintic(nap / 2.88) * (1 - quintic((nap - wakeAt) / 3.12));
    const sleepTuck = quintic((nap - 1.71) / 2.48) * (1 - quintic((nap - wakeAt) / 1.88));
    const sleepAmt = smoothstep(2.85, 4.65, nap) * (1 - smoothstep(wakeAt - 0.47, wakeAt + 0.83, nap));
    const lie = Math.max(reach, down, rest, toss ? toss.tuck : 0);
    const side = style === "side" || style === "back" ? winEnv(6.62, wakeAt - 0.24, 2.48) : 0;
    const belly = style === "back" ? winEnv(11.42, 18.62, 2.24) : 0;

    // Settle through the elbows before lowering the head. Breathing is a
    // small rotation of the rib cage, with the feet and haunches at rest.
    const phase = t * (isShiba ? 1.42 : 1.67) + (isShiba ? 0 : 1.15);
    const breath = (1 - sleepTuck) * Math.sin(phase) + sleepTuck * Math.sin(phase * 0.63);
    const quiet = 1 - Math.max(chewGnaw, kongPlay, waterLap, sleepTuck, reach);
    const notice = Math.max(chewAmt, kongAmt, waterAmt, treatAmt * (1 - pickup)) * (1 - lie);
    const chewPhase = t * (isShiba ? 7.4 : 9.1) + 0.52 * Math.sin(t * 2.2);
    const bite = 0.5 + 0.5 * Math.cos(chewPhase);
    const sniff = Math.sin(t * (isShiba ? 3.4 : 4.1));
    const lapPhase = t * (isShiba ? 3.1 : 3.55) + 0.095 * Math.sin(phase);
    const lap = 0.5 - 0.5 * Math.cos(2 * Math.PI * lapPhase);
    const munch = 0.5 + 0.5 * Math.sin(t * (isShiba ? 9.3 : 11.5) + 0.74 * Math.sin(phase));
    const bend = sleepTuck * (isShiba ? 0.12 : 0.19);
    let spine = 0.83 * lie + 0.295 * sleepTuck + 0.24 * reach + 0.008 * breath
      + 0.096 * chewGnaw + 0.062 * waterLap + 0.055 * kongPlay;
    let pitch = 0.235 * lie + 0.12 * notice + quiet * (0.03 * Math.sin(t * 0.81) + look * 0.09)
      + treatMunch * (0.05 + 0.08 * munch)
      + chewGnaw * (0.355 + 0.065 * bite)
      + kongPlay * (0.25 + 0.027 * sniff)
      + waterLap * (0.325 + 0.025 * lap)
      + sleepTuck * (isShiba ? 0.162 : 0.075) + 0.56 * reach;
    let wag = ((isShiba ? 0.04 : 0.075) * Math.sin(t * (isShiba ? 2.1 : 2.9))
      + (treatAmt * 0.12 + kongPlay * 0.08) * Math.sin(t * (isShiba ? 6.8 : 8.3)))
      * (1 - sleepTuck);
    const ears = 0.09 * notice + 0.05 * treatAmt - 0.58 * sleepTuck - 0.07 * side - 0.09 * belly + 0.035 * sniff * quiet;
    let jawOpen = 0.085 * (treatMunch * (1 - munch) + chewGnaw * (1 - bite)) + 0.09 * waterLap * lap;
    let pawLift = 0;
    if (toss) {
      // Keep the hindquarters planted during the windup. The front paws
      // fold at the elbows as the chest rises, then reach for the cushion.
      spine += (toss.spine - spine) * toss.rise;
      pitch += (toss.pitch - pitch) * toss.track + 0.105 * toss.chew * munch;
      jawOpen += 0.22 * toss.snap + 0.085 * toss.chew * (1 - munch);
      pawLift = (isShiba ? 0.018 : 0.093) * toss.rise;
      wag += 0.15 * (toss.track + toss.chew) * Math.sin(8.4 * t);
    }
    const tail = wag - (isShiba ? 0.13 : 0.82) * sleepTuck;
    const pose = dogPose(isShiba, spine, pitch, lie, tail, ears, {jawOpen, bend, pawLift, settle: sleepTuck});
    const yaw = Math.PI * turn;
    // Roll onto a flank, then optionally onto the back. Return by
    // reversing the same motion before pushing up through the elbows.
    const flank = side - belly;
    const roll = 0.38 * flank + Math.PI * belly;
    const legs = side ? [[0.045, -0.04], [0.25, 0.02], [0.18, -0.25], [0.51, 0.12]].map(([splay, tuck], i) => {
      const front = i >= 2;
      const twitch = i === 2 ? winEnv(14.7, 15.35, 0.31) : 0;
      return {
        swing: splay * flank + tuck * belly,
        curl: (front ? -0.71 : 0.67) * belly + 0.17 * twitch,
        extend: (i % 2 ? 0.60 : 0.78) * belly,
        fold: (i % 2 ? 0.39 : 0.24) * belly + 0.1 * twitch,
        z: (i % 2 ? -0.24 : -0.21) * flank + (i % 2 ? -0.086 : 0.086) * belly
      };
    }) : null;
    const blink = smoothstep(0.984, 1, Math.cos(t * (isShiba ? 1.29 : 1.63) + Math.sin(t * 0.43) + 2));
    const state = {
      facing, pickup, toss, turn, side, belly, legs, stretch: sleepTuck,
      rollCos: Math.cos(roll), rollSin: Math.sin(roll), support: 0, fold: lie,
      loft: (isShiba ? 0.083 : 0.116) - 0.041 * sleepTuck + 0.008 * breath,
      yaw, turnSin: Math.sin(yaw),
      crumbs, pose, bite, sniff, lap, lapPhase, eyeClose: Math.max(blink, sleepAmt),
      treatAmt, treatEat, chewAmt, chewGnaw,
      kongAmt, kongPlay, waterAmt, waterLap: smoothstep(0.78, 1, waterLap), sleepAmt
    };
    // Anchor the load-bearing surface, allowing paws to hang over the seam.
    // Neither a long ear nor the plume of the tail should lift the torso.
    if (side) {
      let bottom = -Infinity;
      for (const c of isShiba ? shibaCells : buttonCells) {
        if (c.part === "tail" || c.part.startsWith("ear")) continue;
        const clearance = c.leg >= 0 ? 0.065 * flank : 0;
        bottom = Math.max(bottom, pillowPoint(state, c).y - clearance);
      }
      state.support = -bottom * side;
    }
    return state;
  }

  // Use a ballistic path to a fixed intercept. After contact the biscuit
  // travels with the muzzle through the landing and disappears on the bite.
  function placeSnack(ds, dog) {
    const a = ds.toss;
    const f = ds.facing;
    const {u, age, aim} = a;
    const x = f * (aim.x - 0.10), y = aim.y - 0.029 - a.peak;
    const room = (f > 0 ? width - dog.x : dog.x) / dog.size;
    const fromX = a.outward ? f * Math.min(3.6, room + 0.16) : x + 0.22 * f;
    const fromY = a.outward ? -0.59 : (boxes.cy - boxes.R - 23 - dog.y) / dog.size;
    const arc = a.outward ? 0.39 : 0.22 * (y - fromY);
    a.x = age < 0 ? fromX + (x - fromX) * u : f * (ds.pose.mouth.x - 0.10);
    a.y = age < 0 ? fromY + (y - fromY) * u - 4 * arc * u * (1 - u)
      : ds.pose.mouth.y - 0.029 - a.lift;
    a.eaten = smoothstep(0.02, 0.62, age);
    a.alpha = smoothstep(0, 0.09, u) * (1 - a.eaten);
  }

  function storyState(t) {
    const shiba = dogSchedule("shiba", t);
    const button = dogSchedule("button", t);
    if (shiba.toss) placeSnack(shiba, boxes.shiba);
    if (button.toss) placeSnack(button, boxes.button);
    const tc = t % 38;
    const puffU = clamp((tc - 16.0) / 7.8, 0, 1);
    const puffActive = tc >= 16.0 && tc <= 23.8;
    return {shiba, button, puffU, puffActive};
  }

  function evaluateTarget(dot, t, st, out) {
    const c = dot.cell;
    const {shiba, button: btn, meadow} = boxes;
    out.z = 0;
    out.shine = 0;
    out.glow = 0;
    out.sprite = null;

    if (c.kind === "prop") {
      const isShiba = c.dog === "shiba";
      const dog = isShiba ? shiba : btn;
      const ds = isShiba ? st.shiba : st.button;
      const f = ds.facing;

      const mouthX = f * (ds.pose.mouth.x - 0.10);
      const mouthY = ds.pose.mouth.y - 0.029;
      let vis = 0, ax = mouthX, ay = -0.020, dx = 0, dy = 0, scale = 1, glowBoost = 0, shine = 0;
      let angle = 0;
      if (c.scene === "catch") {
        const a = ds.toss;
        if (a && a.snack === c.idx) {
          ax = a.x;
          ay = a.y;
          vis = a.alpha;
          angle = f * a.spin;
          scale = 1 - 0.64 * a.eaten;
          shine = 0.12 * vis;
        }
      } else if (c.sub === "crumb" && ds.toss) {
        const age = clamp((ds.toss.age - 0.16 - c.idx * 0.12) / 0.54, 0, 1);
        ax = ds.toss.x;
        ay = ds.toss.y;
        dx = f * (0.04 + c.idx * 0.05) * age;
        dy = -0.18 * age + 0.46 * age ** 2;
        vis = Math.sin(Math.PI * age);
      } else if (c.scene === "treat") {
        const plate = isShiba ? 0.56 : 0.52;
        ax = f * plate + (mouthX + f * 0.038 - f * plate) * ds.pickup;
        ay += (mouthY + 0.072 - ay) * ds.pickup;
        if (c.sub === "crumb") {
          const u = clamp((ds.crumbs - c.idx * 0.84) / 0.48, 0, 1);
          vis = ds.treatAmt * Math.sin(Math.PI * u);
          dx = f * (c.idx - 1) * 0.085 * u;
          dy = -0.06 - 0.14 * u + 0.44 * u * u;
          scale = 0.72;
          glowBoost = 0.35 * vis;
        } else {
          vis = ds.treatAmt * (1 - smoothstep(0.65, 1, ds.treatEat));
          scale = 1 - 0.48 * ds.treatEat;
          dx = -f * 0.04 * ds.treatEat;
          dy = -0.055 * ds.treatEat;
          shine = 0.22 * ds.treatAmt;
        }
      } else if (c.scene === "chew") {
        // Rest one end between the paws. Only the free end tips up on a bite.
        ax = f * (isShiba ? 0.446 : 0.425);
        vis = ds.chewAmt;
        angle = -f * ds.chewGnaw * (0.085 - 0.07 * ds.bite);
        dy = -0.13 * Math.abs(angle);
      } else if (c.scene === "kong") {
        ax = f * (isShiba ? 0.55 : 0.52);
        vis = ds.kongAmt;
        angle = f * 0.10 * ds.kongPlay * ds.sniff;
        dy = -0.05 * Math.abs(angle);
        shine = c.ch === "p" ? 0.18 * ds.kongAmt : 0;
      } else if (c.scene === "water") {
        ax = f * 0.522;
        if (c.sub === "tongue") {
          ax = mouthX;
          ay = mouthY + (-0.174 - mouthY) * ds.lap;
          vis = ds.waterLap * smoothstep(0.12, 0.55, ds.lap);
        } else if (c.sub === "drop") {
          const age = fract((ds.lapPhase - 0.5 + c.idx) / 3);
          const u = clamp(age * 3.5, 0, 1);
          vis = ds.waterLap * Math.sin(Math.PI * u);
          ay = -0.166 - (0.17 + 0.13 * c.seed) * u * (1 - u);
          dx = (c.idx - 1) * 0.035 * u;
          scale = 0.8;
          glowBoost = 0.42 * vis;
        } else {
          vis = ds.waterAmt;
          if (c.ch === "a") {
            shine = 0.28 * ds.lap * ds.waterLap;
            glowBoost = 0.24 * ds.waterAmt;
          }
        }
      } else if (c.scene === "sleep") {
        const zPhase = fract(t * 0.23 + (isShiba ? 0 : 0.35) + c.idx * 0.46);
        ax = mouthX - f * (0.24 - c.idx * 0.13);
        ay = -0.54 - 0.11 * ds.belly - c.idx * 0.12;
        vis = ds.sleepAmt * smoothstep(0, 0.18, zPhase) * (1 - smoothstep(0.68, 1, zPhase));
        dx = f * 0.14 * zPhase + 0.024 * Math.sin(zPhase * Math.PI * 2);
        dy = -0.22 * zPhase;
        scale = 0.78 + 0.28 * zPhase;
        glowBoost = 0.25 * vis;
      }

      const cos = Math.cos(angle), sin = Math.sin(angle);
      out.x = dog.x + (ax + dx + scale * (c.lx * cos - c.ly * sin)) * dog.size;
      out.y = dog.y + (ay + dy + scale * (c.lx * sin + c.ly * cos)) * dog.size;
      out.z = c.scene === "sleep" ? 0.36 : 0.29;
      out.r = clamp(dog.size * 0.0102, 0.56, 1.32) * (c.scene === "sleep" ? 0.88 : 1.0) * (c.sub ? 0.86 : 1.0);
      out.alpha = clamp(vis * (c.scene === "sleep" ? 0.72 : 0.96), 0, 1);
      out.rgb = palette.props[c.ch] || palette.props.y;
      out.shine = shine;
      out.glow = palette.glow > 0 ? clamp(glowBoost, 0, 1) : 0;
      out.sprite = palette.sprites
        ? (c.ch === "k" || c.ch === "h" ? palette.sprites.toyRed
          : c.ch === "a" ? palette.sprites.white
          : palette.sprites.dandelion)
        : null;
      return;
    }

    if (c.kind === "cushion") {
      const isShiba = c.dog === "shiba";
      const dog = isShiba ? boxes.shiba : boxes.button;
      const col = isShiba
        ? (palette.plaid[c.tone] || palette.plaid.base)
        : (palette.needle[c.tone] || palette.needle.ivory);
      out.x = dog.x + c.ox * dog.size;
      out.y = dog.y + c.oy * dog.size;
      out.z = -0.34 + (c.tone === "aqua" || c.tone === "cream" ? 0.03 : 0);
      out.r = c.rad * clamp(dog.size * 0.0094, 0.62, 1.18);
      out.alpha = c.alpha * (palette.dark ? 0.94 : 0.97);
      out.rgb = col;
      out.shine = c.tone === "aqua" ? 0.14 * (0.5 + 0.5 * Math.sin(t * 1.2 + c.seed * 6.28)) : 0;
      out.glow = palette.glow > 0 && c.tone === "aqua" ? 0.18 : 0;
      out.sprite = palette.sprites ? (c.tone === "aqua" ? palette.sprites.white : null) : null;
      return;
    }

    if (c.kind === "mote") {
      if (c.hero) {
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
    const ds = isShiba ? st.shiba : st.button;
    const pal = isShiba ? palette.shiba : palette.button;

    // Gentle coat sheen shimmer sweeping softly across each dog every ~13s.
    const sheenPhase = isShiba ? fract(t / 13.0) : fract(t / 13.0 + 0.46);
    const sheenWave = Math.exp(-(((c.along - 1.55 * sheenPhase + 0.24) * 6.8) ** 2));
    const {x, y, depth} = pillowPoint(ds, c);
    const f = ds.facing;
    const baseRgb = pal[c.ch] || pal["#"];
    const eyeClose = c.isEye ? ds.eyeClose : 0;
    const lidA = pal["#"], lidB = pal["d"];
    const rgb = eyeClose > 0.01
      ? [
          baseRgb[0] + ((lidA[0] * 0.55 + lidB[0] * 0.45) - baseRgb[0]) * eyeClose,
          baseRgb[1] + ((lidA[1] * 0.55 + lidB[1] * 0.45) - baseRgb[1]) * eyeClose,
          baseRgb[2] + ((lidA[2] * 0.55 + lidB[2] * 0.45) - baseRgb[2]) * eyeClose
        ]
      : baseRgb;

    const baseR = clamp(dog.size * 0.0084, palette.dark ? 0.56 : 0.64, 1.16);
    const depthSize = 0.90 + 0.16 * c.depth + 0.14 * sheenWave;
    const accentR = c.ch === "o" ? 1.02 : c.ch === "n" ? 1.10 : c.ch === "d" ? 0.92 : 1.0;

    out.x = dog.x + f * (x - 0.10) * dog.size;
    out.y = dog.y + (y - 0.029) * dog.size;
    out.z = depth + (c.depth * 0.18 + (c.ch === "o" ? 0.04 : 0) + (isShiba ? 0.02 : 0.01));
    out.r = baseR * depthSize * accentR * (1 + ds.fold * (0.26 * c.coat.back + 0.12 * c.coat.bib + 0.10 * ds.rollSin));
    out.alpha = (c.ch === "d" ? 0.86 : 0.94) * (0.90 + 0.10 * c.depth);
    out.rgb = rgb;
    out.shine = 0.42 * sheenWave + (c.part.startsWith("ear") ? 0.10 * ds.treatAmt : 0);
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

    const tr = boxes.threadRect;
    if (reduceMotion || !tr || tr.width <= 40 || (!openingDone && scrollY > 12)) {
      time = Math.max(time, LANDED);
    }
    openingDone = true;
    const opening = time < LANDED;
    const motion = time < RELEASE + 1.9 ? tugMotion(time) : null;
    const rope = tr && ropeGeometry(tr);
    if (rope && paintThread) paintThread(still, still ? 0 : dt, rope, motion);

    if (!still) look += (lookGoal - look) * (1 - Math.exp(-5 * dt));
    wake.strength = still ? 0 : wake.strength * Math.exp(-7 * dt);
    const reach = wake.touch ? 44 : 62;
    const brushRate = still || snap ? 1 : 1 - Math.exp(-18 * dt);

    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    ctx.clearRect(0, 0, width, bufferCssH);
    if (canvasShiftY) ctx.translate(0, canvasShiftY);

    const bottom = opening ? tr.bottom : boxes.meadow.baseY + boxes.shiba.size * 0.6;
    const anyVisible = bottom > -30 && boxes.meadow.baseY - boxes.shiba.size * 1.4 < height + 30;
    if (anyVisible) {
      const tScene = reduceMotion ? 0 : Math.max(0, time - LANDED);
      const st = storyState(tScene);
      const useBloom = palette.glow > 0 && palette.sprites !== null;
      const haloScale = width < 520 ? 3.8 : 4.8;
      const haloAlpha = width < 520 ? 0.25 : 0.32;
      const highlightRgb = palette.dark ? [252, 246, 234] : [255, 250, 242];
      let rCount = 0;

      let starts;
      if (opening) {
        // Reserve room for the full arc of Winter's tail, including on phones.
        const room = Math.min(rope.x, width - rope.x) - (OUTER_BALL + SLIP) * rope.step - 7;
        const size = Math.min(width < 520 ? 74 : DESKTOP_DOG_SIZE, room / 1.53, tr.height * 1.16);
        starts = {
          shiba: openingDog(true, time, rope, motion, size),
          button: openingDog(false, time, rope, motion, size)
        };
      }

      for (let i = 0; i < TOTAL; i++) {
        const dot = dots[i];
        const c = dot.cell;
        if (c.scene === "catch" && st[c.dog].toss?.snack !== c.idx) continue;
        const isDog = c.kind === "shiba" || c.kind === "button";
        evaluateTarget(dot, tScene, st, target);

        if (opening) {
          const elapsed = time - ((isDog ? c.kind : c.dog) === "shiba" ? IVAN_START : BUTTON_START);
          if (isDog) openingTarget(c, starts[c.kind], elapsed, target);
          if (c.kind === "cushion") weavePillow(c, starts[c.dog], elapsed, target);
          if (c.kind === "prop") target.alpha = 0;
        }

        // Only free motes have inertia. Keep all joint positions exact.
        if (snap || still || c.kind !== "mote") {
          dot.x = target.x;
          dot.y = target.y;
          dot.z = target.z;
          dot.vx = dot.vy = dot.vz = 0;
        } else if (dt > 0) {
          advance(dot, target.x, target.y, target.z, dt, 2.4, 0.88);
          if (wake.strength > 0.02) {
            const dx = dot.x - wake.x;
            const dy = dot.y - wake.y;
            const dist = Math.hypot(dx, dy);
            if (dist < reach && dist > 0.5) {
              const imp = (1 - dist / reach) ** 2 * wake.strength * dt;
              const repel = 10 * reach / Math.max(1, dist);
              dot.vx += (dx * repel + wake.vx * 0.65) * imp;
              dot.vy += (dy * repel + wake.vy * 0.65) * imp;
            }
          }
          deflectPortrait(dot);
        }

        const inkRate = snap || recolor || c.kind !== "mote" ? 1 : clamp(dt * 8.5, 0, 1);
        dot.r += (target.r - dot.r) * inkRate;
        dot.alpha += (target.alpha - dot.alpha) * inkRate;
        dot.glow += (target.glow - dot.glow) * inkRate;
        const shine = target.shine * (palette.dark ? 1 : 0.50);
        for (let ch = 0; ch < 3; ch++) {
          const lit = target.rgb[ch] + (highlightRgb[ch] - target.rgb[ch]) * shine * 0.72;
          dot.rgb[ch] += (lit - dot.rgb[ch]) * inkRate;
        }

        if (dot.alpha < 0.008) {
          dot.brushX = dot.brushY = 0;
          continue;
        }
        // A soft, local displacement follows the stroke. Apply it only
        // at paint time so the coat always returns to the current pose.
        let brushX = 0, brushY = 0;
        if (wake.strength > 0.01 && c.kind !== "mote") {
          const dx = dot.x - wake.x, dy = dot.y - wake.y;
          const d2 = (dx * dx + dy * dy) / (reach * reach);
          if (d2 < 1) {
            const weight = wake.strength * (1 - d2) ** 2;
            brushX = weight * (0.34 * dx + 0.008 * wake.vx);
            brushY = weight * (0.34 * dy + 0.008 * wake.vy);
          }
        }
        dot.brushX += (brushX - dot.brushX) * brushRate;
        dot.brushY += (brushY - dot.brushY) * brushRate;
        rX[i] = dot.x + dot.brushX;
        rY[i] = dot.y + dot.brushY;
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

    snap = !anyVisible;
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

  // Hasbro Hungry Hungry Hippo plush rope tug-toy:
  //   LEFT (butt/tail): yellow rope knot + frayed tassel (Ivan bites here)
  //   CENTER: yellow hippo plush (rope slides straight through its body)
  //   RIGHT (mouth): TWO red plush balls fixed along the yellow rope (Button bites the outer ball)
  const HIPPO_GRID = [
    "....................yy",
    "................yyy.yy",
    "................ybyyyyyyy...yy",
    "................yybyyywyyyyyyyyy",
    ".......yyyyyyy...yyyyywkyyyyyyyy",
    "......yyyyyyyyyyyyyyyywkyyyyyyyyy",
    "...yyyyyyyyyyyyyyyyyyyyyyyyyyyyyy",
    "..yyyyyyyyyyyyyyyyyyyyyyyyyyyyyy",
    "...yyyyyyyyyyyyyyyyyyyyyyyyyyyyw",
    "...yyyyyyyyyyyyyyyyyyyyyyww..w",
    "...yyyyyyyyyyyyyyyyyyyyyyyyyyyyy",
    "...yyyyyyyyyyyyyyyyyyyyyyyyw.wyy",
    ".yyyyyyyyyyyyyyyyyyyyyyyyyyywww",
    "ybyyyyyyyyyyyyyyyyyyyybyyyyyyyy",
    "bbyyyyyyyyyyyyyyyyyyyybb...yy",
    "ybyyyyyyyyyyyyyyyyyyyyby",
    ".yyyyy............yyyyb"
  ];

  const knotDots = [
    [-0.5,-1.5,"y"],[0.5,-1.5,"b"],
    [-1.3,-0.6,"y"],[-0.3,-0.6,"w"],[0.7,-0.6,"y"],[1.4,-0.6,"b"],
    [-1.5,0.3,"b"],[-0.5,0.3,"y"],[0.5,0.3,"w"],[1.5,0.3,"y"],
    [-1.1,1.2,"y"],[-0.1,1.2,"b"],[0.9,1.2,"y"],
    [-0.4,1.9,"y"],[0.4,1.9,"w"]
  ];

  const tasselStrands = [
    [-1.8, 1.4, "y"], [-2.5, 2.2, "y"], [-3.1, 2.9, "w"],
    [-1.3, 2.2, "y"], [-1.9, 3.1, "y"], [-2.3, 3.9, "y"],
    [-0.6, 2.5, "b"], [-0.9, 3.4, "y"], [-1.2, 4.1, "w"],
    [-2.2, 0.8, "y"], [-3.0, 1.4, "y"], [-3.7, 1.9, "y"]
  ];

  const ballOffsets = [
    [0,-2],[1,-2],[-1,-2],
    [-2,-1],[-1,-1],[0,-1],[1,-1],[2,-1],
    [-2.4,0],[-1.4,0],[-0.4,0],[0.4,0],[1.4,0],[2.4,0],
    [-2,1],[-1,1],[0,1],[1,1],[2,1],
    [-1,2],[0,2],[1,2]
  ];

  function mountDividerThread() {
    const linksWrap = document.querySelector(".home-links-wrap");
    if (!threadBand || threadBand.querySelector("canvas")) return;
    const tCanvas = document.createElement("canvas");
    threadBand.appendChild(tCanvas);
    const tCtx = tCanvas.getContext("2d");
    if (!tCtx) return;

    const H = HIPPO_GRID.length;
    const cells = [];
    for (let gy = 0; gy < H; gy++) {
      const row = HIPPO_GRID[gy];
      for (let gx = 0; gx < row.length; gx++) {
        const ch = row.charAt(gx);
        if (ch !== ".") cells.push({gx, gy, ch});
      }
    }

    let tw = 0, th = 0, tClock = 0;
    let shakeY = 0, shakeV = 0, drag = 0, dragV = 0;
    let glintL = 0, glintR = 0, glintM = 0;

    function resizeThread() {
      const r = threadBand.getBoundingClientRect();
      if (!r.width || !r.height) return;
      tw = r.width;
      th = r.height;
      const tdpr = canvasScale(tw, th);
      const nw = Math.round(tw * tdpr);
      const nh = Math.round(th * tdpr);
      if (tCanvas.width !== nw || tCanvas.height !== nh) {
        tCanvas.width = nw;
        tCanvas.height = nh;
      }
      tCtx.setTransform(tdpr, 0, 0, tdpr, 0, 0);
      invalidate();
    }

    function inject(u, impulse, glintAdd) {
      if (reduced.matches || held) return;
      shakeV = clamp(shakeV + impulse * 0.55, -80, 80);
      if (u < 0.48) { dragV -= 28; glintL = Math.min(1, glintL + glintAdd); }
      else if (u > 0.62) { dragV += 28; glintR = Math.min(1, glintR + glintAdd); }
      else glintM = Math.min(1, glintM + glintAdd);
      schedule();
    }

    function step(dt) {
      tClock += dt;
      dragV += (-35 * drag - 7.2 * dragV) * dt;
      drag += dragV * dt;
      shakeV += (-58 * shakeY - 6.8 * shakeV) * dt;
      shakeY = clamp(shakeY + shakeV * dt, -6, 6);

      const decay = Math.exp(-2.8 * dt);
      glintL *= decay;
      glintR *= decay;
      glintM *= decay;
    }

    // Rope friction drives the rocking motion of the plush.
    let prevSlideCols = 0;
    let hippoX = 0, hippoXV = 0;
    let hippoY = 0, hippoYV = 0;
    let hippoTilt = 0, hippoTiltV = 0;

    paintThread = function (still, dt, rope, motion) {
      if (!tw || !th) return;
      const goal = focusKind && !reduced.matches ? 1 : 0;
      focusAmt += (goal - focusAmt) * (reduced.matches ? 1 : 1 - Math.exp(-7 * dt));
      if (!still && dt > 0) step(dt);
      else if (reduced.matches) {
        drag = dragV = shakeY = shakeV = 0;
        glintL = glintR = glintM = 0;
      }

      const stepPx = rope.step;
      const midCol = 20;
      const cx = tw / 2;
      const cy = th * 0.38;
      const dotR = clamp(stepPx * 0.34, 0.62, 1.38);
      const liveBounce = motion ? motion.shake : shakeY;
      const hlL = !motion && focusKind === "cv" ? focusAmt : 0;
      const hlM = !motion && focusKind === "email" ? focusAmt : 0;
      const hlR = !motion && focusKind === "linkedin" ? focusAmt : 0;
      const spY = palette.sprites?.toyYellow || null;
      const spR = palette.sprites?.toyRed || null;

      // Keep both grips outside the plush as the rope slides.
      const idlePhase = reduced.matches ? 0 : Math.max(0, time - LANDED) % 11;
      const idleSlideCols = !motion
        ? (-4.8 * smoothstep(1.2, 2.3, idlePhase) * (1 - smoothstep(3.2, 4.4, idlePhase)) +
           4.8 * smoothstep(6.0, 7.1, idlePhase) * (1 - smoothstep(8.0, 9.2, idlePhase)))
        : 0;
      const slideCols = motion ? motion.slide : clamp(idleSlideCols + drag - hlL * 4 + hlR * 4, -3.6, 3.6);
      // Rope velocity drives the plush through damped springs.
      if (!still && dt > 0) {
        const ropeVel = clamp((slideCols - prevSlideCols) / Math.max(dt, 0.008), -40, 40);
        prevSlideCols = slideCols;
        const targetX = slideCols * 0.16;
        hippoXV += ((ropeVel * 0.52) + (-42 * (hippoX - targetX) - 3.4 * hippoXV)) * dt;
        hippoX = clamp(hippoX + hippoXV * dt, -3.4, 3.4);
        const shudder = Math.abs(ropeVel) * 0.52 * Math.sin(tClock * 24.0);
        hippoYV += (shudder + (-145 * hippoY - 5.0 * hippoYV)) * dt;
        hippoY = clamp(hippoY + hippoYV * dt, -3.8, 3.8);
        hippoTiltV += ((ropeVel * 0.18) + (-66 * hippoTilt - 3.8 * hippoTiltV)) * dt;
        hippoTilt = clamp(hippoTilt + hippoTiltV * dt, -0.15, 0.15);
      } else if (reduced.matches) {
        prevSlideCols = hippoX = hippoXV = hippoY = hippoYV = hippoTilt = hippoTiltV = 0;
      }
      const hippoShiftX = hippoX * stepPx;
      const bodyLeftX = cx + (2.4 - midCol) * stepPx + hippoShiftX;
      const bodyRightX = cx + (30.4 - midCol) * stepPx + hippoShiftX;
      const ropeYCenter = cy + 2 * stepPx + liveBounce;
      const knotLeftX = cx + (KNOT + slideCols) * stepPx;
      const ball1X = cx + (INNER_BALL + slideCols) * stepPx;
      const ball2X = cx + (OUTER_BALL + slideCols) * stepPx;

      tCtx.clearRect(0, 0, tw, th);

      // Hide the section of braid passing through the plush.
      const braidSpan = stepPx * 1.15;
      for (let i = 0; i * braidSpan <= ball2X - knotLeftX; i++) {
        const x = knotLeftX + i * braidSpan;
        if (x > bodyLeftX && x < bodyRightX) continue;
        const u = (x - knotLeftX) / (ball2X - knotLeftX);
        const stripe = i % 4;
        const colCh = stripe === 2 ? "w" : stripe === 3 ? "b" : "y";
        const rgb = palette.toy[colCh];
        const lift = -2.2 * (u > 0.62 ? hlR : u > 0.34 ? hlM : hlL);
        tCtx.globalAlpha = 0.92;
        tCtx.fillStyle = "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")";
        tCtx.beginPath();
        tCtx.arc(x, ropeYCenter + lift, dotR * 0.90, 0, Math.PI * 2);
        tCtx.fill();
      }

      const pointerX = wake.x - boxes.threadRect.left;
      const pointerY = wake.y - boxes.threadRect.top;
      // All plush dots share the same pivot and rotation.
      const hCx = cx + (16.4 - midCol) * stepPx + hippoShiftX;
      const hCy = cy + liveBounce * 0.42 + hippoY - 2.2 * hlM;
      const cosH = Math.cos(hippoTilt), sinH = Math.sin(hippoTilt);
      const hl = Math.max(hlM, glintM);
      for (const c of cells) {
        const lx = (c.gx + 0.5 - 16.4) * stepPx;
        const ly = (c.gy + 0.5 - H / 2) * stepPx;
        const px = hCx + lx * cosH - ly * sinH;
        let py = hCy + lx * sinH + ly * cosH;
        if (wake.strength > 0.04 && !still) {
          const dx = px - pointerX;
          const dy = py - pointerY;
          const dist = Math.hypot(dx, dy);
          if (dist < 30 && dist > 0.5) {
            py += clamp(wake.vy * 0.008, -2.5, 2.5) * (1 - dist / 30) * wake.strength * 2.4;
          }
        }
        const rgb = palette.toy[c.ch] || palette.toy.y;
        const r = dotR * (c.ch === "k" ? 1.08 : c.ch === "w" ? 1.04 : 0.98);
        if (palette.glow > 0 && hl > 0.12 && spY) {
          const hr = r * 3.8;
          tCtx.globalAlpha = clamp(hl * 0.22, 0, 0.26);
          tCtx.drawImage(spY, px - hr, py - hr, hr * 2, hr * 2);
        }
        tCtx.globalAlpha = clamp((c.ch === "k" ? 0.96 : c.ch === "w" ? 0.92 : 0.89) + hl * 0.10, 0, 1);
        tCtx.fillStyle = "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")";
        tCtx.beginPath();
        tCtx.arc(px, py, r, 0, Math.PI * 2);
        tCtx.fill();
      }

      // Ivan grips the yellow knot at the tasseled end.
      const kCy = ropeYCenter - 2.2 * hlL;
      const kHl = Math.max(hlL, glintL);
      if (palette.glow > 0 && kHl > 0.12 && spY) {
        const hr = dotR * 11;
        tCtx.globalAlpha = clamp(kHl * 0.22, 0, 0.26);
        tCtx.drawImage(spY, knotLeftX - hr, kCy - hr, hr * 2, hr * 2);
      }
      tCtx.globalAlpha = clamp(0.95 + kHl * 0.05, 0, 1);
      for (const [ox, oy, ch] of knotDots) {
        const rgb = palette.toy[ch];
        tCtx.fillStyle = "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")";
        tCtx.beginPath();
        tCtx.arc(knotLeftX + ox * stepPx * 0.90, kCy + oy * stepPx * 0.90, dotR * 1.00, 0, Math.PI * 2);
        tCtx.fill();
      }
      // Subtle frayed tassel strands hanging left/down from the yellow rope knot
      const tasselSway = !reduced.matches ? Math.sin(tClock * 3.8) * (0.45 + Math.abs(slideCols) * 0.12) : 0;
      tCtx.globalAlpha = 0.88;
      for (const [ox, oy, ch] of tasselStrands) {
        const rgb = palette.toy[ch];
        const droop = Math.max(0, oy - 1.0) * 0.35;
        tCtx.fillStyle = "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")";
        tCtx.beginPath();
        tCtx.arc(knotLeftX + (ox + tasselSway * droop) * stepPx * 0.92, kCy + oy * stepPx * 0.92, dotR * 0.82, 0, Math.PI * 2);
        tCtx.fill();
      }

      // Both balls stay fixed to the rope. Button grips the outer one.
      const ballSpecs = [
        {bCx: ball1X, hl: Math.max(hlR * 0.7, glintM * 0.6), lift: -2.2 * hlR},
        {bCx: ball2X, hl: Math.max(hlR, glintR), lift: -2.2 * hlR}
      ];
      const ballRgb = palette.toy.r;
      const seamRgb = [Math.max(0, ballRgb[0] - 42), Math.max(0, ballRgb[1] - 28), Math.max(0, ballRgb[2] - 24)];
      for (const b of ballSpecs) {
        const bCy = ropeYCenter + b.lift;
        if (palette.glow > 0 && b.hl > 0.12 && spR) {
          const hr = dotR * 12;
          tCtx.globalAlpha = clamp(b.hl * 0.22, 0, 0.26);
          tCtx.drawImage(spR, b.bCx - hr, bCy - hr, hr * 2, hr * 2);
        }
        tCtx.globalAlpha = clamp(0.96 + b.hl * 0.04, 0, 1);
        for (const [ox, oy] of ballOffsets) {
          // Subtle recessed stitched seam down the middle of each plush red ball
          const rgb = (Math.abs(ox) <= 0.5 && Math.abs(oy) >= 1) ? seamRgb : ballRgb;
          tCtx.fillStyle = "rgb(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ")";
          tCtx.beginPath();
          tCtx.arc(b.bCx + ox * stepPx * 0.94, bCy + oy * stepPx * 0.94, dotR * 1.04, 0, Math.PI * 2);
          tCtx.fill();
        }
      }
      tCtx.globalAlpha = 1;
    };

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
          focusKind = kind;
          lookGoal = gaze[kind];
          schedule();
        };
        const clear = () => {
          if (focusKind === kind) { focusKind = ""; lookGoal = 0; schedule(); }
        };
        el.addEventListener("pointerenter", e => { if (e.pointerType !== "touch" && !reduced.matches) set(); });
        el.addEventListener("pointerleave", clear);
        el.addEventListener("focus", () => { if (!reduced.matches) set(); });
        el.addEventListener("blur", clear);
      }
    }

    threadBand.addEventListener("pointerdown", e => {
      if (held || reduced.matches) return;
      const r = threadBand.getBoundingClientRect();
      if (r.width > 0) {
        const u = (e.clientX - r.left) / r.width;
        inject(u, 42, 0.85);
      }
    });
    if (window.ResizeObserver) new ResizeObserver(resizeThread).observe(threadBand);
    theme.addEventListener("change", () => { palette = readPalette(); recolor = true; schedule(); });
    reduced.addEventListener("change", () => { last = 0; snap = true; schedule(); });
    resizeThread();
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

  function brush(x, y, dx, dy, timestamp, touch) {
    const dt = Math.max(0.008, (timestamp - wake.ts) / 1000);
    wake.x = x;
    wake.y = y;
    wake.vx = clamp(dx / dt, -900, 900);
    wake.vy = clamp(dy / dt, -900, 900);
    wake.touch = touch;
    wake.strength = 1;
    wake.ts = timestamp;
    schedule();
  }

  window.addEventListener("pointermove", e => {
    if (e.pointerType === "touch" || held || reduced.matches) return;
    brush(e.clientX, e.clientY, e.movementX, e.movementY, e.timeStamp, false);
  });

  // Browsers cancel pointer events once a pan starts. Passive touch
  // samples keep the brush under the finger during native scrolling.
  let finger = null;
  function touchBrush(e) {
    if (held || reduced.matches || e.touches.length !== 1 || e.target.closest?.("a, button")) {
      finger = null;
      return;
    }
    const {identifier, clientX: x, clientY: y} = e.touches[0];
    if (e.type === "touchstart") finger = {identifier, x, y};
    if (!finger || finger.identifier !== identifier) return;
    brush(x, y, x - finger.x, y - finger.y, e.timeStamp, true);
    finger.x = x;
    finger.y = y;
  }
  window.addEventListener("touchstart", touchBrush, {passive: true});
  window.addEventListener("touchmove", touchBrush, {passive: true});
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
