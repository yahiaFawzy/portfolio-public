/* =============================================
   Drawn covers: a project without a picture gets a small pixel scene instead of an empty
   gradient. The scene is picked from the project's own words (VR, AR, multiplayer...).
   A real cover image or video always replaces it.
   ============================================= */

const COVER_W = 96, COVER_H = 54;   // pixels of the drawing; the middle 36 rows are visible on wide cards
const COVER_INK = {
  l: '#ffffff|.92', m: '#ffffff|.5', s: '#ffffff|.2', d: '#000000|.32', D: '#050510|.8',
  a: '#ffd23f|1', r: '#ff5a5f|1', t: '#4be0c8|1'
};

/* first match wins, so the specific subjects come before the general ones */
const COVER_KINDS = [
  ['learning', /quran|islam|mosque/i], ['safety', /safety|osha/i], ['target', /shooting|shooter|archery/i],
  ['lab', /\blabs?\b|chemistry|physics lab|science/i], ['ar', /\bAR\b|vuforia|arkit|arcore/], ['world', /metaverse|webgl|nft|open world/i],
  ['versus', /multiplayer|pvp|1v1|co-?op/i], ['vr', /\bVR\b|\bXR\b|quest|oculus/i]
];
function coverKind(p) {
  const text = [p && p.title, p && p.genre, ...((p && p.tags) || []), p && p.description].filter(Boolean).join(' | ');
  return (COVER_KINDS.find(([, re]) => re.test(text)) || ['pad'])[0];
}

/* a grid of ink letters with a few drawing helpers */
function coverGrid() {
  const g = Array.from({ length: COVER_H }, () => Array(COVER_W).fill(''));
  const set = (x, y, k) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < COVER_W && y < COVER_H) g[y][x] = k; };
  const rect = (x, y, w, h, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, k); };
  const frame = (x, y, w, h, k) => { rect(x, y, w, 1, k); rect(x, y + h - 1, w, 1, k); rect(x, y, 1, h, k); rect(x + w - 1, y, 1, h, k); };
  // test(dx, dy) limits the disc, for half discs and domes
  const disc = (cx, cy, r, k, test) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6 && (!test || test(x, y))) set(cx + x, cy + y, k);
  };
  const orbit = (cx, cy, rx, ry, turn, k) => {
    for (let a = 0; a < 360; a += 3) {
      const q = a * Math.PI / 180, x = rx * Math.cos(q), y = ry * Math.sin(q);
      set(cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn), k);
    }
  };
  const sprite = (x, y, rows, swap, flip) => rows.forEach((row, j) => [...row].forEach((c, i) => {
    if (c !== ' ' && c !== '.') set(x + (flip ? row.length - 1 - i : i), y + j, (swap && swap[c]) || c);
  }));
  return { g, set, rect, frame, disc, orbit, sprite };
}

const COVER_PERSON = ['.lll.', '.lll.', '..l..', 'bbbbb', 'bbbbb', '.bbb.', '.b.b.'];
const COVER_FIGHTER = [
  '...llll...', '...llll...', '...llll...', '....ll....', '..bbbbbb..', '.bbbbbbbl.', '.b.bbbb.ll',
  '.l.bbbb...', '...bbbb...', '...bbbb...', '..bb..bb..', '..bb..bb..', '..ll..ll..'
];

const COVER_SCENES = {
  learning(c) {
    c.rect(0, 43, COVER_W, 11, 'd');
    [22, 70].forEach(x => { c.rect(x, 20, 4, 23, 'm'); c.rect(x - 1, 19, 6, 1, 'l'); c.rect(x + 1, 15, 2, 4, 'm'); c.set(x + 1, 29, 'a'); c.set(x + 2, 29, 'a'); });
    c.rect(33, 31, 30, 12, 'm'); c.disc(47.5, 30, 10, 'm', (x, y) => y <= 0);
    c.disc(47, 14, 3, 'a'); c.disc(48.5, 13, 2, '');
    c.rect(39, 34, 18, 9, 'D');
    c.sprite(41, 36, ['.lllll..lllll.', 'lllllll.llllll', 'lmmmmmlmmmmmll', 'llllllllllllll', '.aaaaaaaaaaaa.']);
    [[8, 'a'], [15, 't'], [76, 'r'], [83, 'a']].forEach(([x, b]) => c.sprite(x, 37, COVER_PERSON, { b }));
    c.rect(8, 30, 9, 4, 'l'); c.set(10, 34, 'l'); [10, 12, 14].forEach(x => c.set(x, 32, 'D'));
  },
  lab(c) {
    c.rect(0, 44, COVER_W, 1, 'l'); c.rect(0, 45, COVER_W, 9, 'd');
    for (let y = 0; y <= 18; y++) {   // flask
      const h = 2 + Math.round(y * 0.62);
      c.rect(48 - h, 25 + y, h * 2, 1, y > 7 ? 't' : 'd'); c.set(48 - h - 1, 25 + y, 'l'); c.set(48 + h, 25 + y, 'l');
    }
    c.rect(45, 15, 1, 10, 'l'); c.rect(50, 15, 1, 10, 'l'); c.rect(43, 14, 10, 1, 'l'); c.rect(46, 15, 4, 10, 'd');
    [[45, 36], [50, 39], [48, 34], [47, 29], [48, 21], [52, 35]].forEach(([x, y]) => c.rect(x, y, 2, 2, 'l'));
    [[12, 'r', 6], [19, 'a', 10], [26, 't', 8]].forEach(([x, k, fill]) => { c.frame(x, 25, 5, 18, 'm'); c.rect(x + 1, 42 - fill, 3, fill, k); c.rect(x - 1, 24, 7, 1, 'l'); });
    c.rect(9, 33, 25, 2, 'm');
    [0, Math.PI / 3, -Math.PI / 3].forEach(q => c.orbit(76, 28, 13, 4.5, q, 'm'));
    c.disc(76, 28, 2, 'a'); c.rect(88, 27, 2, 2, 'l'); c.rect(69, 16, 2, 2, 'l'); c.rect(69, 38, 2, 2, 'l');
  },
  ar(c) {
    for (let x = 4; x < COVER_W; x += 8) c.rect(x, 46, 4, 1, 's');
    c.rect(34, 9, 28, 38, 'l'); c.rect(35, 11, 26, 33, 'D'); c.rect(45, 45, 6, 1, 'D');
    for (let y = 0; y < 9; y++) {   // cube: top, then the two sides
      const h = 9 - Math.abs(4 - y) * 2;
      c.rect(48 - h, 19 + y, h * 2, 1, 'l');
    }
    for (let x = 0; x < 9; x++) { const y = Math.floor(x / 2); c.rect(39 + x, 24 + y, 1, 9, 'a'); c.rect(56 - x, 24 + y, 1, 9, 't'); }
    [[36, 14, 1, 1], [59, 14, -1, 1], [36, 41, 1, -1], [59, 41, -1, -1]].forEach(([x, y, h, v]) => { for (let i = 0; i < 4; i++) { c.set(x + i * h, y, 'l'); c.set(x, y + i * v, 'l'); } });
    [[14, 22, 'a'], [76, 18, 't']].forEach(([x, y, k]) => { c.disc(x + 3, y + 3, 4, k); c.disc(x + 3, y + 3, 1, 'D'); c.rect(x + 2, y + 8, 3, 1, k); c.set(x + 3, y + 9, k); c.set(x + 3, y + 10, k); });
    c.rect(12, 38, 10, 1, 's'); c.rect(74, 34, 10, 1, 's');
  },
  versus(c) {
    c.rect(0, 43, COVER_W, 1, 'l'); c.rect(0, 44, COVER_W, 10, 'd');
    [[10, 'r', 22], [56, 't', 26]].forEach(([x, k, hp]) => { c.frame(x, 16, 30, 4, 'l'); c.rect(k === 'r' ? x + 1 : x + 29 - hp, 17, hp, 2, k); });
    c.sprite(23, 30, COVER_FIGHTER, { b: 'r' }); c.sprite(63, 30, COVER_FIGHTER, { b: 't' }, true);
    c.sprite(41, 25, ['a.....a.aaaaa', 'a.....a.a....', 'a.....a.a....', '.a...a..aaaaa', '.a...a......a', '..a.a.......a', '...a....aaaaa']);
    [[8, 'r'], [15, 'r'], [76, 't'], [83, 't']].forEach(([x, b]) => c.sprite(x, 36, COVER_PERSON, { b, l: 'm' }));
  },
  target(c) {
    [[20, 6], [76, 6]].forEach(([x, r]) => { c.disc(x, 27, r, 'm'); c.disc(x, 27, r - 2, 'd'); c.disc(x, 27, r - 4, 'm'); c.rect(x, 34, 1, 11, 's'); });
    c.rect(0, 45, COVER_W, 9, 'd'); c.rect(47, 41, 3, 5, 'm');
    [[15, 'l'], [12, 'r'], [9, 'l'], [6, 'r'], [2, 'a']].forEach(([r, k]) => c.disc(48, 27, r, k));
    [[43, 22], [54, 30], [50, 25]].forEach(([x, y]) => c.rect(x, y, 2, 2, 'D'));
    c.rect(27, 27, 12, 1, 'a'); c.rect(58, 27, 12, 1, 'a'); c.rect(48, 9, 1, 9, 'a'); c.rect(48, 37, 1, 9, 'a');
  },
  safety(c) {
    for (let y = 0; y < 5; y++) for (let x = 0; x < COVER_W; x++) c.set(x, 41 + y, (x + y) % 10 < 5 ? 'a' : 'D');
    c.rect(0, 46, COVER_W, 8, 'd');
    c.disc(48, 32, 14, 'a', (x, y) => y <= 0); c.rect(46, 16, 5, 16, 'l'); c.rect(40, 21, 1, 11, 'D'); c.rect(56, 21, 1, 11, 'D');
    c.rect(30, 33, 37, 3, 'a'); c.rect(30, 35, 37, 1, 'l');
    for (let y = 0; y < 14; y++) { const h = Math.round(y * 0.6); c.rect(16 - h, 20 + y, h * 2 + 1, 1, 'l'); }
    c.rect(16, 25, 1, 5, 'D'); c.set(16, 32, 'D');
    c.disc(80, 27, 7, 't'); [[76, 27], [77, 28], [78, 29], [79, 30], [80, 29], [81, 28], [82, 27], [83, 26], [84, 25]].forEach(([x, y]) => c.rect(x, y - 1, 1, 2, 'D'));
  },
  world(c) {
    c.disc(48, 34, 17, 'a', (x, y) => y <= 0 && !(y > -9 && y % 3 === 0));
    c.rect(0, 35, COVER_W, 19, 'd'); c.rect(0, 35, COVER_W, 1, 'l');
    [38, 42, 47].forEach(y => c.rect(0, y, COVER_W, 1, 's'));
    for (let i = -4; i <= 4; i++) for (let y = 36; y < COVER_H; y++) {
      const at = v => Math.round(48 + i * (4 + (v - 35) * 0.75)), a = at(y - 1), b = at(y);
      c.rect(Math.min(a, b), y, Math.max(1, Math.abs(b - a)), 1, 's');
    }
    [[4, 12, 9], [14, 20, 7], [22, 9, 6], [68, 11, 7], [76, 21, 8], [85, 14, 8]].forEach(([x, h, w]) => {
      c.rect(x, 35 - h, w, h, 'D'); for (let y = 37 - h; y < 34; y += 3) for (let i = 1; i < w - 1; i += 2) if ((x + y + i) % 4) c.set(x + i, y, 't');
    });
    for (let y = 0; y < 12; y++) { const h = y < 4 ? 3 + y : Math.round((12 - y) * 0.85); c.rect(48 - h, 19 + y, h, 1, 'l'); c.rect(48, 19 + y, h, 1, 'm'); }
    c.rect(42, 23, 12, 1, 'D');
  },
  vr(c) {
    c.rect(0, 45, COVER_W, 9, 'd');
    c.rect(20, 22, 56, 5, 'm'); c.rect(27, 16, 42, 23, 'l'); c.rect(26, 18, 44, 19, 'l'); c.rect(29, 19, 38, 14, 'D');
    c.disc(38, 26, 5, 't'); c.disc(58, 26, 5, 't'); c.disc(37, 25, 1, 'l'); c.disc(57, 25, 1, 'l'); c.rect(44, 35, 8, 4, 'D');
    [[10, 26], [80, 26]].forEach(([x, y]) => { c.orbit(x + 3, y, 5, 4, 0, 'l'); c.rect(x + 1, y + 4, 5, 10, 'l'); c.rect(x + 2, y + 6, 3, 2, 'a'); });
  },
  pad(c) {
    c.rect(0, 45, COVER_W, 9, 'd');
    c.rect(28, 19, 40, 16, 'l'); c.disc(29, 29, 9, 'l'); c.disc(67, 29, 9, 'l');
    c.rect(32, 22, 3, 9, 'D'); c.rect(29, 25, 9, 3, 'D');
    [[62, 21, 'r'], [66, 25, 'a'], [58, 25, 't'], [62, 29, 'a']].forEach(([x, y, k]) => c.rect(x, y, 3, 3, k));
    c.rect(44, 25, 3, 1, 'm'); c.rect(49, 25, 3, 1, 'm');
  }
};

/* -> <svg>, one path per colour (runs of pixels in a row are one box) */
function coverArt(p) {
  const c = coverGrid();
  let n = [...String((p && (p.id || p.title)) || '')].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);   // same stars every time
  for (let i = 0; i < 26; i++) { n = (n * 1103515245 + 12345) >>> 0; c.set((n >>> 8) % COVER_W, (n >>> 20) % 34, 's'); }
  COVER_SCENES[coverKind(p)](c);
  const paths = {};
  c.g.forEach((row, y) => {
    for (let x = 0; x < COVER_W;) {
      const k = row[x]; let w = 1;
      while (x + w < COVER_W && row[x + w] === k) w++;
      if (k) paths[k] = (paths[k] || '') + `M${x} ${y}h${w}v1h-${w}z`;
      x += w;
    }
  });
  return `<svg class="cover-art" viewBox="0 0 ${COVER_W} ${COVER_H}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true">${
    Object.entries(paths).map(([k, d]) => { const [fill, op] = COVER_INK[k].split('|'); return `<path fill="${fill}" fill-opacity="${op}" d="${d}"/>`; }).join('')}</svg>`;
}
