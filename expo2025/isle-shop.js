// 夢洲の会場外コンビニ（セブン-イレブン 大阪夢洲店）  three.js 用の独立部品。車の形だけ 車/yumeshima-cars.js から読む。
// 使い方:  const shop = createYumeshimaKonbini(THREE, { quality:'high'|'low' });  scene.add(shop.group);
//          shop.setNight(0..1);   shop.dispose();
// 世界座標: x=東, y=標高(TP m), z=-北。原点はリング中心（平面直角座標第VI系 X=-149699.1, Y=-56514.6）。
// 内部座標: u=店の正面に沿い幹線道路側の角から南東へ, v=正面から北東(駐車場)へ, h=高さ。
import { createParkedCars } from './isle-models.js';
export const KONBINI_SITE = {
  name: 'セブン-イレブン 大阪夢洲店',
  originNE: [402.48, 1011.06], // 店舗の北の角 [北, 東]
  axisU_NE: [-0.65478, 0.75582], axisV_NE: [0.75582, 0.65478], frontAzimuthDeg: 40.9,
  groundTP: 5.32, // 08-道路と橋/基準.json の前面道路(5.27〜5.30)に合わせた値。国の5m標高では4.8〜5.0
};

function rng(s) { return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s), s ^= s + Math.imul(s ^ (s >>> 7), 61 | s), (s ^ (s >>> 14)) >>> 0) / 4294967296); }

// lift: 下にある地面（今の3Dの Y=0 の平面や車道）と同じ高さで重なってちらつくのを防ぐ持ち上げ量(m)
export function createYumeshimaKonbini(THREE, opts = {}) {
  const o = Object.assign({ quality: 'high', vehicles: true, sidewalk: true, baseY: KONBINI_SITE.groundTP, lift: 0.05, offset: [0, 0, 0], lod: [150, 650] }, opts);
  const low = o.quality === 'low';
  const C = (hex) => new THREE.Color(hex);
  const trash = [];
  const keep = (x) => (trash.push(x), x);

  // ---------- 絵（看板・店内・遠景用正面）を1枚にまとめる ----------
  const S = 1024, R = {};
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const cv = mk(S, S), g = cv.getContext('2d'), ev = mk(S, S), e = ev.getContext('2d');
  e.fillStyle = '#000'; e.fillRect(0, 0, S, S); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
  const OR = '#f0803c', GR = '#0b7a55', RD = '#d8202f', ST_RD = '#a51f3a';
  const reg = (n, x, y, w, h, fn, em = 0) => {
    R[n] = [x, y, w, h]; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); fn(g, w, h); g.restore();
    if (em) { e.globalAlpha = em; e.drawImage(cv, x, y, w, h, x, y, w, h); e.globalAlpha = 1; }
  };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  // 7の印。x,y,幅,高さ
  const seven = (c, x, y, w, h, word = true) => {
    const P = (a) => { c.beginPath(); a.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](x + p[0] * w, y + p[1] * h)); c.closePath(); c.fill(); };
    c.fillStyle = OR; P([[0.03, 0], [0.62, 0], [0.42, 0.24], [0.03, 0.24]]);
    c.fillStyle = RD; c.beginPath(); c.moveTo(x + w * 0.66, y); c.lineTo(x + w * 0.99, y);
    c.quadraticCurveTo(x + w * 0.97, y + h * 0.18, x + w * 0.74, y + h * 0.42); c.lineTo(x + w * 0.34, y + h * 0.42); c.quadraticCurveTo(x + w * 0.42, y + h * 0.22, x + w * 0.66, y); c.fill();
    P([[0.3, 0.74], [0.62, 0.74], [0.6, 1], [0.3, 1]]);
    if (word) { c.fillStyle = '#0a6b4a'; c.font = `900 ${h * 0.27}px Arial,Helvetica,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(x + w * 0.5, y + h * 0.59); const m = c.measureText('ELEVEn').width; c.scale(w * 1.06 / m, 1); c.fillText('ELEVEn', 0, 0); c.restore(); }
  };
  reg('white', 0, 0, 32, 32, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 32, 32); });
  R.white = [12, 12, 8, 8];
  reg('glow', 32, 0, 32, 32, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 32, 32); }, 1); R.glow = [44, 12, 8, 8];
  // 正面の帯（上から白・橙・白・緑・白・赤・白）
  reg('band', 64, 0, 64, 128, (c, w, h) => { c.fillStyle = '#f1f2f0'; c.fillRect(0, 0, w, h); c.fillStyle = OR; c.fillRect(0, h * 0.09, w, h * 0.18); c.fillStyle = GR; c.fillRect(0, h * 0.37, w, h * 0.24); c.fillStyle = ST_RD; c.fillRect(0, h * 0.73, w, h * 0.13); }, 1);
  R.band = [80, 2, 32, 124];
  reg('logo', 136, 0, 248, 128, (c, w, h) => { c.fillStyle = '#eef2f4'; c.fillRect(0, 0, w, h); seven(c, w * 0.335, h * 0.07, w * 0.33, h * 0.86); }, 1);
  reg('roofSign', 0, 136, 768, 192, (c, w, h) => {
    c.fillStyle = '#f7f6ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#23825a'; c.fillRect(0, h * 0.83, w, h * 0.17);
    c.beginPath(); c.arc(82, 80, 65, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(35, 33); c.lineTo(129, 33); c.lineTo(114, 132); c.lineTo(50, 132); c.fill(); seven(c, 48, 38, 70, 90);
    const T = (x, w2, col, t) => { c.fillStyle = col; rr(c, x, 20, w2, 120, 8); c.fill(); c.fillStyle = '#fff'; c.font = '900 86px "Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans CJK JP","Noto Sans JP",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const m = c.measureText(t).width, k = Math.min(1, (w2 - 14) / m); c.save(); c.translate(x + w2 / 2, 84); c.scale(k, 1); c.fillText(t, 0, 0); c.restore(); };
    T(162, 296, '#cf2a45', 'イートインコーナー'); T(466, 176, '#cf2a45', 'たばこ'); T(650, 98, '#2a3f8f', 'P');
  }, 0.9);
  reg('pole', 776, 0, 244, 244, (c, w, h) => {
    c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, w, h); seven(c, 40, 44, 118, 128, false);
    c.strokeStyle = '#23825a'; c.lineCap = 'butt';
    c.fillStyle = '#23825a'; c.beginPath(); c.moveTo(24, 178); c.quadraticCurveTo(70, 205, 118, 172); c.quadraticCurveTo(142, 155, 156, 132); c.lineTo(164, 142); c.quadraticCurveTo(140, 196, 88, 218); c.quadraticCurveTo(48, 232, 24, 212); c.fill();
    c.beginPath(); c.ellipse(196, 46, 15, 11, -0.4, 0, 7); c.fill(); c.beginPath(); c.moveTo(174, 92); c.quadraticCurveTo(182, 74, 206, 74); c.quadraticCurveTo(200, 92, 184, 96); c.fill();
    c.lineWidth = 15; c.beginPath(); c.moveTo(170, 134); c.quadraticCurveTo(186, 158, 216, 134); c.stroke();
  }, 1);
  // 下段。左側の文字は写真で判読できないため文字を入れない
  reg('poleSub', 776, 250, 244, 78, (c, w, h) => { c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, w, h); c.fillStyle = '#d2304a'; c.fillRect(6, 6, 112, h - 12); c.fillRect(124, 6, 114, h - 12); c.fillStyle = '#fff'; c.font = '900 54px Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ATM', 181, h / 2 + 3); }, 1);
  const r1 = rng(7);
  const goods = (c, x, y, w, h, pal, sw) => { for (let i = x; i < x + w - 1; i += sw) { const hh = h * (0.72 + r1() * 0.26); c.fillStyle = pal[(r1() * pal.length) | 0]; c.fillRect(i, y + h - hh, sw - 1, hh); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(i, y + h - hh * 0.6, sw - 1, hh * 0.22); } };
  const DR = ['#5b8f3a', '#c9d6d8', '#7a4a22', '#e0c25a', '#2f6fa8', '#b43a2c', '#dfe6e2', '#3e7d4c', '#d98b2e'], FD = ['#c33a2c', '#e6b03a', '#d9d2c0', '#7b4a2a', '#3a70a8', '#e07a3a', '#5a8a3e', '#efe6d6'];
  reg('fridge', 0, 336, 256, 256, (c, w, h) => { c.fillStyle = '#23262a'; c.fillRect(0, 0, w, h); for (let d = 0; d < 4; d++) { const x = d * 64 + 5; c.fillStyle = '#eef4f4'; c.fillRect(x, 10, 54, 222); for (let s = 0; s < 7; s++) { goods(c, x + 3, 13 + s * 31, 48, 27, DR, 6); c.fillStyle = '#d8dcdc'; c.fillRect(x, 40 + s * 31, 54, 3); } c.fillStyle = '#fff'; c.fillRect(x, 10, 3, 222); } });
  reg('gondola', 264, 336, 256, 128, (c, w, h) => { c.fillStyle = '#7d7266'; c.fillRect(0, 0, w, h); for (let s = 0; s < 5; s++) { goods(c, 2, 1 + s * 24, w - 4, 21, FD, 5); goods(c, 5, 8 + s * 24, w - 8, 14, FD, 7); c.fillStyle = '#c8c6be'; c.fillRect(0, 22 + s * 24, w, 3); } });
  reg('counter', 264, 472, 256, 120, (c, w, h) => { c.fillStyle = '#ece9e2'; c.fillRect(0, 0, w, h); goods(c, 60, 14, 110, 20, DR, 5); goods(c, 60, 38, 110, 18, FD, 5); c.fillStyle = '#4a4c50'; c.fillRect(14, 22, 38, 26); c.fillStyle = '#b8372e'; c.fillRect(182, 14, 50, 14); c.fillStyle = '#8a5a34'; c.fillRect(0, 74, w, 46); c.fillStyle = '#efece6'; c.fillRect(0, 68, w, 7); c.fillStyle = '#3a3c40'; c.fillRect(80, 54, 18, 14); c.fillRect(170, 54, 18, 14); });
  reg('tile', 528, 336, 128, 128, (c, w, h) => { c.fillStyle = '#cbb79b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8d7a62'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.strokeRect(i * 32, 0, 0.1, h); c.strokeRect(0, i * 32, w, 0.1); } });
  reg('notice', 664, 336, 64, 128, (c, w, h) => { c.fillStyle = '#e9ecec'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { c.fillStyle = ['#b9c6cf', '#d3a09a', '#c5cbc6'][i % 3]; c.fillRect(7, 22 + i * 11, 50, 6); } c.fillStyle = GR; c.fillRect(6, 6, 22, 8); });
  reg('louver', 736, 336, 64, 64, (c, w, h) => { c.fillStyle = '#c9c8bf'; c.fillRect(0, 0, w, h); c.fillStyle = '#7f7f78'; for (let i = 4; i < 62; i += 7) c.fillRect(4, i, 56, 3); });
  reg('fan', 808, 336, 64, 64, (c, w, h) => { c.fillStyle = '#d5d4cb'; c.fillRect(0, 0, w, h); c.strokeStyle = '#77776f'; c.lineWidth = 2; for (let r = 5; r < 28; r += 5) { c.beginPath(); c.arc(32, 32, r, 0, 7); c.stroke(); } });
  reg('bin', 880, 336, 64, 96, (c, w, h) => { c.fillStyle = '#8f9599'; c.fillRect(0, 0, w, h); c.fillStyle = '#5b6064'; c.fillRect(0, 0, w, 26); c.fillStyle = '#1b1d1f'; c.beginPath(); c.arc(32, 14, 9, 0, 7); c.fill(); c.fillStyle = '#dde2e2'; c.fillRect(14, 36, 36, 26); });
  // 遠景用の正面（窓の割付は近景と同じ）。u=26.5→0 を左→右に
  const FW = 768, uw = (u) => (26.5 - u) / 26.75 * FW;
  reg('far', 0, 600, FW, 116, (c, w, h) => {
    const y = (m) => h - m / 3.95 * h; c.fillStyle = '#b98f68'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d9dcda'; c.fillRect(uw(19.7), 0, w, y(3.42)); c.fillStyle = '#26282a'; c.fillRect(0, 0, w, 3);
    for (const [a, b] of [[19, 13.26], [12.9, 6.07], [5.65, 0.8]]) { c.fillStyle = '#cfcdb9'; c.fillRect(uw(a), y(2.72), uw(b) - uw(a), y(0.45) - y(2.72)); goods(c, uw(a) + 2, y(1.7), uw(b) - uw(a) - 4, y(0.5) - y(1.7), FD, 9); }
    c.fillStyle = '#40352b'; c.fillRect(uw(24.25), y(2.1), 28, y(0) - y(2.1));
    c.drawImage(cv, 80, 2, 32, 124, uw(19.7), y(3.42), w - uw(19.7), y(2.74) - y(3.42)); c.drawImage(cv, 136, 0, 248, 128, uw(9.35), y(3.42), uw(8) - uw(9.35), y(2.74) - y(3.42));
  });
  { const y0 = 600, h = 116, y = (m) => y0 + h - m / 3.95 * h; e.drawImage(cv, 0, y(3.42), FW, y(2.74) - y(3.42), 0, y(3.42), FW, y(2.74) - y(3.42)); e.fillStyle = '#000'; e.fillRect(0, y0, uw(19.7), h); for (const [a, b] of [[19, 13.26], [12.9, 6.07], [5.65, 0.8]]) e.drawImage(cv, uw(a), y(2.72), uw(b) - uw(a), y(0.45) - y(2.72), uw(a), y(2.72), uw(b) - uw(a), y(0.45) - y(2.72)); }

  const aniso = low ? 2 : 8;
  const tex = (c, srgb = true) => { const t = keep(new THREE.CanvasTexture(c)); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const shrink = (c, w, h) => { const d = mk(w, h); d.getContext('2d').drawImage(c, 0, 0, w, h); return d; };
  const tAtlas = tex(cv), tEm = tex(shrink(ev, 512, 512));

  // ---------- 形を集める道具 ----------
  class B {
    constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.i = []; }
    // 4点は表から見て左下・右下・右上・左上（u,v,h）
    q(a, b, c, d, r = 'white', col = 0xffffff, rep) {
      const P = [a, b, c, d].map(([u, v, h]) => [u, h, -v]), k = this.p.length / 3;
      const e1 = P[1].map((x, i) => x - P[0][i]), z3 = P[3].every((x, i) => Math.abs(x - P[0][i]) < 1e-6) ? P[2] : P[3], e2 = z3.map((x, i) => x - P[0][i]);
      let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const L = Math.hypot(...n) || 1; n = n.map((x) => x / L);
      let uv; if (rep) uv = [[0, 0], [rep[0], 0], [rep[0], rep[1]], [0, rep[1]]]; else { const [x, y, w, h] = R[r || 'white'], q = 0.75; uv = [[x + q, y + h - q], [x + w - q, y + h - q], [x + w - q, y + q], [x + q, y + q]].map(([s, t]) => [s / S, 1 - t / S]); }
      const cc = Array.isArray(col) ? col : (() => { const z = C(col); return [z.r, z.g, z.b]; })();
      P.forEach((x, j) => { this.p.push(...x); this.n.push(...n); this.t.push(...uv[j]); this.c.push(...cc); });
      this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); return this;
    }
    // 直方体。f: 面ごとの絵 {v1:正面, v0:背面, u0, u1, top}。skip で省く
    box(u0, u1, v0, v1, h0, h1, col = 0xffffff, f = {}, skip = 'b') {
      const F = (k) => f[k] || 'white', s = (k) => !skip.includes(k);
      if (s('f')) this.q([u1, v1, h0], [u0, v1, h0], [u0, v1, h1], [u1, v1, h1], F('v1'), col);
      if (s('r')) this.q([u0, v0, h0], [u1, v0, h0], [u1, v0, h1], [u0, v0, h1], F('v0'), col);
      if (s('w')) this.q([u0, v1, h0], [u0, v0, h0], [u0, v0, h1], [u0, v1, h1], F('u0'), col);
      if (s('e')) this.q([u1, v0, h0], [u1, v1, h0], [u1, v1, h1], [u1, v0, h1], F('u1'), col);
      if (s('t')) this.q([u0, v0, h1], [u1, v0, h1], [u1, v1, h1], [u0, v1, h1], F('top'), col);
      if (s('b')) this.q([u0, v1, h0], [u1, v1, h0], [u1, v0, h0], [u0, v0, h0], 'white', col); return this;
    }
    cyl(u, v, h0, h1, r0, r1, col, seg = 6, r = 'white') { for (let i = 0; i < seg; i++) { const a = i / seg * 6.2832, b = (i + 1) / seg * 6.2832; this.q([u + r0 * Math.cos(a), v + r0 * Math.sin(a), h0], [u + r0 * Math.cos(b), v + r0 * Math.sin(b), h0], [u + r1 * Math.cos(b), v + r1 * Math.sin(b), h1], [u + r1 * Math.cos(a), v + r1 * Math.sin(a), h1], r, col); } return this; }
    bar(a, b, w, col, r = 'white') { // 2点を結ぶ細い四角柱
      const d = b.map((x, i) => x - a[i]), L = Math.hypot(...d), f = d.map((x) => x / L), up = Math.abs(f[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      const X = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; let s = X(f, up); const l = Math.hypot(...s); s = s.map((x) => x / l * w / 2); const t = X(s, f).map((x) => x);
      const K = [[1, 1], [-1, 1], [-1, -1], [1, -1]], at = (p, k) => p.map((x, i) => x + s[i] * k[0] + t[i] * k[1]);
      for (let i = 0; i < 4; i++) { const m = K[i], n = K[(i + 1) % 4]; this.q(at(a, m), at(b, m), at(b, n), at(a, n), r, col); } return this;
    }
    geo() { const G = keep(new THREE.BufferGeometry()); G.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); G.setIndex(this.i); G.computeBoundingSphere(); return G; }
  }

  // ---------- 材質（昼夜は setNight で強さだけ変える） ----------
  const mAtlas = keep(new THREE.MeshLambertMaterial({ map: tAtlas, emissiveMap: tEm, emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true }));
  const mIn = keep(new THREE.MeshBasicMaterial({ map: tAtlas, vertexColors: true }));
  const mGlass = keep(new THREE.MeshBasicMaterial({ color: 0x8fa3ad, transparent: true, opacity: 0.3, depthWrite: false }));
  const mSolid = keep(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const mVeg = keep(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  const bk = mk(128, 128); { const c = bk.getContext('2d'), r = rng(3); c.fillStyle = '#b59a80'; c.fillRect(0, 0, 128, 128); for (let y = 0; y < 16; y++) for (let x = -1; x < 4; x++) { const k = r() * 26 - 13; c.fillStyle = `rgb(${212 + k},${178 + k},${146 + k})`; c.fillRect(x * 32 + (y % 2) * 16 + 1, y * 8 + 1, 30, 6.4); } }
  const tBrick = tex(bk); tBrick.wrapS = tBrick.wrapT = THREE.RepeatWrapping; const mBrick = keep(new THREE.MeshLambertMaterial({ map: tBrick, vertexColors: true }));
  const fc = mk(64, 64); { const c = fc.getContext('2d'); c.strokeStyle = '#5da78a'; c.lineWidth = 7; c.beginPath(); for (const k of [-64, 0, 64]) { c.moveTo(k, 0); c.lineTo(k + 64, 64); c.moveTo(k + 64, 0); c.lineTo(k, 64); } c.stroke(); }
  const tF = tex(fc); tF.wrapS = tF.wrapT = THREE.RepeatWrapping; const mFence = keep(new THREE.MeshLambertMaterial({ map: tF, transparent: true, side: THREE.DoubleSide, depthWrite: false }));

  // ---------- 建物 ----------
  const b = new B(), br = new B(), inn = new B(), gl = new B();
  const D = 10.85, GV = -0.75, W1 = 0xf0eee6, DK = 0x2b2622;
  const brickQ = (a, bb, h0, h1, col = 0xffffff) => { const L = Math.hypot(a[0] - bb[0], a[1] - bb[1]); br.q([...a, h0], [...bb, h0], [...bb, h1], [...a, h1], 0, col, [L / 0.92, (h1 - h0) / 1.2]); };
  // 南東の煉瓦の棟（倉庫・便所側）
  brickQ([26.5, -0.55], [19.45, -0.55], 0.1, 3.62); brickQ([26.5, -D], [26.5, -0.55], 0, 3.62);
  b.box(19.6, 26.6, -0.7, -0.47, 3.62, 3.74, DK);
  b.box(23.28, 24.22, -0.55, -0.5, 0.12, 2.12, 0x4a3b2e); b.box(23.36, 24.14, -0.5, -0.485, 0.14, 2.06, 0x5a4938); b.box(23.44, 23.5, -0.485, -0.42, 1.0, 1.14, 0xb9bcc0);
  b.box(22.95, 24.65, -0.55, 0.1, 2.32, 2.4, 0x6e5644);
  b.box(20.35, 21.0, -0.55, -0.5, 1.0, 2.2, 0xffffff, { v1: 'notice' });
  b.box(26.15, 26.3, -0.55, -0.25, 2.85, 2.97, 0xd8dadb); b.box(22.75, 22.87, -0.55, -0.43, 1.95, 2.1, 0xe6e6e0); // 防犯カメラ・灯具
  // 正面の煉瓦柱と腰壁
  for (const [u1, u0] of [[19.45, 19.0], [13.26, 12.9], [6.07, 5.65], [0.8, 0.25]]) { brickQ([u1, 0], [u0, 0], 0.1, 2.76); brickQ([u1, GV], [u1, 0], 0.1, 2.76); brickQ([u0, 0], [u0, GV], 0.1, 2.76); }
  for (const [u1, u0] of [[19.0, 13.26], [12.9, 10.6], [7.15, 6.07], [5.65, 0.8]]) { brickQ([u1, GV + 0.1], [u0, GV + 0.1], 0.1, 0.5); b.box(u0, u1, GV, GV + 0.13, 0.5, 0.55, 0x4a4a48, {}, 'br'); }
  // 窓枠
  const mull = (u, h0 = 0.5) => b.box(u - 0.035, u + 0.035, GV - 0.05, GV + 0.06, h0, 2.76, 0x3a3634, {}, 'bt');
  [19, 17.5, 16.1, 14.7, 13.26, 12.9, 11.75, 10.6, 7.15, 6.07, 5.65, 4.05, 2.4, 0.8].forEach((u) => mull(u)); [10.6, 9.9, 7.9, 7.15].forEach((u) => mull(u, 0.1)); mull(8.9, 0.1);
  b.box(7.15, 10.6, GV - 0.04, GV + 0.07, 2.16, 2.26, 0x3a3634); b.box(0.8, 19, GV - 0.04, GV + 0.05, 2.7, 2.78, 0x3a3634, {}, 'bt'); b.box(13.26, 19, GV - 0.03, GV + 0.04, 1.82, 1.87, 0x3a3634);
  gl.q([19, GV, 0.5], [0.8, GV, 0.5], [0.8, GV, 2.76], [19, GV, 2.76]); gl.q([0.24, GV - 0.15, 0.85], [0.24, -2.75, 0.85], [0.24, -2.75, 2.6], [0.24, GV - 0.15, 2.6]);
  for (const [u1, u0] of [[19, 13.26], [12.9, 6.07], [5.65, 0.8]]) for (let u = u1 - 0.12; u > u0 + 0.12; u -= 0.24) b.q([u, GV + 0.012, 1.14], [u - 0.13, GV + 0.012, 1.14], [u - 0.18, GV + 0.012, 1.21], [u - 0.05, GV + 0.012, 1.21], 'white', 0xe4e7e6); // 衝突防止の帯
  // 庇・帯看板・上の幕板
  const FV = 0.28;
  b.q([19.7, FV, 2.74], [9.35, FV, 2.74], [9.35, FV, 3.42], [19.7, FV, 3.42], 'band'); b.q([8.0, FV, 2.74], [-0.25, FV, 2.74], [-0.25, FV, 3.42], [8.0, FV, 3.42], 'band');
  b.box(8.0, 9.35, FV - 0.1, FV + 0.05, 2.72, 3.45, 0xffffff, { v1: 'logo' });
  b.q([-0.25, FV, 2.74], [-0.25, -0.95, 2.74], [-0.25, -0.95, 3.42], [-0.25, FV, 3.42], 'band'); b.q([19.7, -0.55, 2.74], [19.7, FV, 2.74], [19.7, FV, 3.42], [19.7, -0.55, 3.42], 'band');
  b.q([-0.25, FV, 2.74], [19.7, FV, 2.74], [19.7, GV, 2.74], [-0.25, GV, 2.74], 'white', 0xd9d9d2);
  b.q([-0.25, -0.3, 3.42], [19.7, -0.3, 3.42], [19.7, FV, 3.42], [-0.25, FV, 3.42], 'white', 0xcfd1cf);
  b.box(-0.12, 19.62, -0.42, 0.02, 3.42, 3.86, 0xd5d8d7, {}, 'bt'); b.box(-0.17, 19.68, -0.47, 0.07, 3.86, 3.95, DK);
  // 屋根・側面・背面
  b.q([0, -D, 3.52], [26.5, -D, 3.52], [26.5, -0.5, 3.6], [0, -0.5, 3.6], 'white', 0xa9adb0);
  b.q([0, -2.85, 0], [0, -D, 0], [0, -D, 3.55], [0, -2.85, 3.8], 'white', W1); b.q([0.24, GV, 0], [0.24, -2.85, 0], [0.24, -2.85, 0.85], [0.24, GV, 0.85], 'white', W1); b.q([0.24, GV, 2.6], [0.24, -2.85, 2.6], [0.24, -2.85, 3.8], [0.24, GV, 3.8], 'white', W1);
  b.q([0, -D, 0], [26.5, -D, 0], [26.5, -D, 3.5], [0, -D, 3.5], 'white', 0xebe5d2);
  b.box(-0.1, 26.6, -D - 0.12, -D, 3.42, 3.58, 0x8b8d8c); b.bar([0.35, -D - 0.08, 0], [0.35, -D - 0.08, 3.4], 0.1, 0xd4d0c0); b.bar([14.1, -D - 0.08, 0], [14.1, -D - 0.08, 3.4], 0.1, 0xd4d0c0);
  for (const u of [3.2, 4.0, 4.7, 10.2, 10.9, 11.4]) b.box(u, u + 0.2, -D - 0.16, -D, 2.85, 3.08, 0xc9c9c4);
  // 裏の看板
  b.box(0.6, 6.0, -D + 0.05, -D + 0.17, 3.72, 5.07, 0xffffff, { v0: 'roofSign' }, 'b'); for (const u of [0.7, 3.3, 5.9]) b.bar([u, -D + 0.17, 5.0], [u, -D + 1.3, 3.55], 0.06, 0x4a4a48);
  // 裏の設備と物置
  b.box(1.4, 2.3, -12.0, -11.3, 0.1, 1.9, 0xffffff, { v0: 'louver' }); b.box(3.9, 4.9, -12.0, -11.2, 0.1, 1.35, 0xffffff, { v0: 'fan' }); b.box(5.7, 6.7, -12.0, -11.2, 0.1, 1.35, 0xffffff, { v0: 'fan' });
  b.box(4.0, 4.8, -11.9, -11.3, 1.5, 2.9, 0xffffff, { v0: 'louver' }); b.box(5.8, 6.6, -11.9, -11.3, 1.5, 2.9, 0xffffff, { v0: 'louver' }); b.box(7.2, 7.8, -11.9, -11.3, 0.1, 1.3, 0xd5d4cb);
  b.box(8.3, 13.6, -12.8, -11.1, 0, 2.3, 0xaeb0ae); b.box(8.2, 13.7, -12.9, -11.0, 2.3, 2.38, 0x77797a); for (let u = 9.35; u < 13.5; u += 1.05) b.box(u, u + 0.03, -12.82, -12.8, 0.05, 2.25, 0x6d6f6e);

  // 店内（外から見える分だけ。棚の向きと冷蔵棚の位置は2019年の店内写真）
  const Q = (a, bb, c, d, r, col) => inn.q(a, bb, c, d, r, col);
  for (let u = 0.3; u < 19; u += 3.2) for (let v = -9.9; v < -0.8; v += 3.05) Q([u, v, 0.12], [Math.min(u + 3.2, 19.4), v, 0.12], [Math.min(u + 3.2, 19.4), Math.min(v + 3.05, GV), 0.12], [u, Math.min(v + 3.05, GV), 0.12], 'tile', 0xd8d4cc);
  Q([0.3, GV, 2.78], [19.4, GV, 2.78], [19.4, -9.9, 2.78], [0.3, -9.9, 2.78], 'white', 0xc9c9c4);
  for (const v of [-2.0, -4.3, -6.6, -8.7]) Q([1, v, 2.76], [18.8, v, 2.76], [18.8, v - 0.1, 2.76], [1, v - 0.1, 2.76], 'white', [1.6, 1.6, 1.55]);
  for (let u = 18.6; u > 7; u -= 3.4) Q([u, -9.4, 0.15], [u - 3.4, -9.4, 0.15], [u - 3.4, -9.4, 2.15], [u, -9.4, 2.15], 'fridge', 0xffffff);
  Q([19.4, -9.4, 2.15], [0.3, -9.4, 2.15], [0.3, -9.4, 2.78], [19.4, -9.4, 2.78], 'white', 0xe9e6de); Q([5.1, -9.4, 0.12], [0.3, -9.4, 0.12], [0.3, -9.4, 2.15], [5.1, -9.4, 2.15], 'counter', 0xffffff);
  Q([19.4, -9.9, 0.12], [19.4, GV, 0.12], [19.4, GV, 2.78], [19.4, -9.9, 2.78], 'white', 0x9a9890); inn.i.splice(-6, 6, ...(() => { const k = inn.p.length / 3 - 4; return [k, k + 2, k + 1, k, k + 3, k + 2]; })());
  Q([0.3, -2.85, 0.12], [0.3, -9.9, 0.12], [0.3, -9.9, 2.78], [0.3, -2.85, 2.78], 'white', 0xdedbd2); inn.i.splice(-6, 6, ...(() => { const k = inn.p.length / 3 - 4; return [k, k + 2, k + 1, k, k + 3, k + 2]; })());
  const shelf = (u0, u1, v, h) => { const n = Math.max(1, Math.round((u1 - u0) / 2.6)), d = (u1 - u0) / n; for (let i = 0; i < n; i++) { Q([u0 + d * (i + 1), v + 0.4, 0.15], [u0 + d * i, v + 0.4, 0.15], [u0 + d * i, v + 0.4, h], [u0 + d * (i + 1), v + 0.4, h], 'gondola', 0xf2f2f2); } Q([u0, v + 0.4, 0.15], [u0, v - 0.4, 0.15], [u0, v - 0.4, h], [u0, v + 0.4, h], 'gondola', 0xd0d0d0); Q([u1, v - 0.4, 0.15], [u1, v + 0.4, 0.15], [u1, v + 0.4, h], [u1, v - 0.4, h], 'gondola', 0xd0d0d0); Q([u0, v - 0.4, h], [u1, v - 0.4, h], [u1, v + 0.4, h], [u0, v + 0.4, h], 'white', 0xd8d6ce); };
  shelf(11, 18.4, -3.4, 1.5); shelf(11, 18.4, -5.5, 1.5); shelf(6.6, 9.9, -4.6, 1.35); inn.box(6.6, 10.2, -7.4, -6.5, 0.15, 0.95, 0xe4e0cc); shelf(13.6, 18.6, -1.45, 1.05); // 窓際の雑誌棚
  inn.box(1.0, 4.6, -6.2, -5.6, 0.12, 1.0, 0x9a6a42); inn.box(3.6, 4.4, -2.4, -1.5, 0.12, 1.25, 0xdfe2e4); inn.box(4.9, 5.5, -2.2, -1.5, 0.12, 1.5, 0xc9ced2); inn.box(0.45, 2.6, -2.75, -2.1, 0.12, 0.9, 0xc8c0b2); // カウンター・複写機・ATM・カウンター席

  // 前の土間・車止め・ごみ箱
  b.box(-0.1, 26.5, -0.75, 1.75, 0, 0.12, 0xa98a78); b.box(-0.1, 26.5, 1.75, 1.88, 0, 0.12, 0xb5b3ac);
  for (const [a, c] of [[17.4, 15.8], [14.5, 12.8], [12, 10.4], [7.5, 5.9], [5.3, 3.7], [2.9, 1.3]]) { const v = 1.35, m = 0xc4c8ca; b.bar([a, v, 0.1], [a, v, 0.72], 0.07, m).bar([c, v, 0.1], [c, v, 0.72], 0.07, m).bar([a, v, 0.72], [a - 0.13, v, 0.84], 0.07, m).bar([c, v, 0.72], [c + 0.13, v, 0.84], 0.07, m).bar([a - 0.13, v, 0.84], [c + 0.13, v, 0.84], 0.07, m); }
  for (let i = 0; i < 5; i++) b.box(10.75 + i * 0.44, 11.17 + i * 0.44, -0.45, 0.05, 0.12, 0.98, 0xffffff, { v1: 'bin' });
  // 大看板（北の植込み。高さ約12mは写真からの推定）
  const P0 = [2.5, 88.2], pv = 0.17;
  b.cyl(P0[0], P0[1], 0, 9.1, 0.2, 0.17, 0xeceeec, 8);
  b.box(P0[0] - 1.17, P0[0] + 1.17, P0[1] - pv, P0[1] + pv, 9.85, 12.2, 0xffffff, { v0: 'pole', v1: 'pole' }, ''); b.box(P0[0] - 1.17, P0[0] + 1.17, P0[1] - pv, P0[1] + pv, 9.05, 9.8, 0xffffff, { v0: 'poleSub', v1: 'poleSub' }, '');
  // 電柱・携帯基地局（建物の裏）
  const PC = 0x8d8b84, poles = [[36.1, -0.6, 9.4], [28, -13.2, 9.2], [16, -13.2, 9.2]];
  poles.forEach(([u, v, h]) => b.cyl(u, v, 0, h, 0.17, 0.12, PC, 7)); b.cyl(23, -13.2, 0, 14.2, 0.2, 0.15, 0x4c4b48, 7);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4, du = Math.cos(a) * 0.42, dv = Math.sin(a) * 0.42; b.box(23 + du - 0.11, 23 + du + 0.11, -13.2 + dv - 0.09, -13.2 + dv + 0.09, 13.6, 15.6, 0xdcdedd, {}, ''); b.box(23 + du * 0.8 - 0.12, 23 + du * 0.8 + 0.12, -13.2 + dv * 0.8 - 0.1, -13.2 + dv * 0.8 + 0.1, 11.6, 12.5, 0xc9cbca, {}, ''); }
  b.bar([23, -13.2, 14.1], [23, -13.2, 15.7], 0.12, 0x6b6b68);
  // 照明柱（歩道側。位置は推定）と縁石まわり
  const lamps = [[-7.6, -9, 1], [-7.6, 28, 1], [-7.6, 72, 1], [13, 99, 0]];
  if (o.sidewalk) lamps.forEach(([u, v]) => { b.cyl(u, v, 0, 11.6, 0.11, 0.07, 0x4a3c33, 6); b.bar([u, v, 11.6], [u - (u < 0 ? 1.0 : 0), v + (u < 0 ? 0 : 1.0), 11.75], 0.09, 0x4a3c33); const a = u < 0 ? u - 1.2 : u, c = u < 0 ? v : v + 1.2; b.box(a - 0.35, a + 0.35, c - 0.17, c + 0.17, 11.66, 11.82, 0x5a5048, {}, ''); b.q([a - 0.3, c + 0.13, 11.65], [a + 0.3, c + 0.13, 11.65], [a + 0.3, c - 0.13, 11.65], [a - 0.3, c - 0.13, 11.65], 'glow', 0xffe6c0); });
  if (o.sidewalk) { // 車道側の横断防止柵
    const rail = (v0, v1) => { for (let v = v0; v <= v1 + 0.01; v += 2) b.box(-8.16, -8.08, v - 0.04, v + 0.04, 0, 0.8, 0x33302d, {}, 'b'); for (const h of [0.4, 0.72]) b.bar([-8.12, v0, h], [-8.12, v1, h], 0.05, 0x33302d); }; rail(-26, 12); rail(26, 42); rail(68, 84);
    for (const v of [45, 48.5, 61, 64.5]) b.cyl(-8.0, v, 0, 0.85, 0.07, 0.07, 0x4a3c33, 6);
  }
  // 橙の視線誘導標・車輪止め・駐車場の縁
  for (const [u, v] of [[8.2, 21], [10.4, 21], [22.4, 21.2], [23.2, 24.2], [22.6, 27.4], [23.4, 30.6]]) { b.cyl(u, v, 0, 0.8, 0.045, 0.04, 0xf0622c, 6); b.cyl(u, v, 0.5, 0.57, 0.052, 0.052, 0xf2f2ee, 6); b.cyl(u, v, 0.65, 0.72, 0.052, 0.052, 0xf2f2ee, 6); b.cyl(u, v, 0, 0.05, 0.13, 0.1, 0xf0622c, 6); }
  for (let i = 0; i < 4; i++) { const v = 8.5 + i * 2.7; for (const k of [-0.55, 0.55]) b.box(33.3, 33.45, v + k - 0.3, v + k + 0.3, 0, 0.12, 0xbab8b0); }
  b.box(36.5, 36.65, -13.8, 96.6, 0, 0.13, 0xb8b6ae); b.box(-0.75, -0.6, -14, 13.5, 0, 0.05, 0xb8b6ae); b.box(-0.75, -0.6, 24.5, 45, 0, 0.05, 0xb8b6ae);
  b.box(2.2, 11.2, 95.6, 95.8, 0, 0.42, 0xaaa79e); b.bar([-0.7, 82.4, 0.07], [5.5, 82.4, 0.07], 0.14, 0xb8b6ae);
  // 迷惑駐車の注意看板は文字が読み切れないため省略

  const near = new THREE.Group(); near.name = 'near';
  const add = (geo, mat, name, parent = near, sh = true) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = sh; m.receiveShadow = sh; parent.add(m); return m; };
  add(b.geo(), mAtlas, '建物と看板'); add(br.geo(), mBrick, '煉瓦'); add(inn.geo(), mIn, '店内', near, false); const gm = add(gl.geo(), mGlass, '窓', near, false); gm.renderOrder = 2;
  // 金網（裏と南東の境）
  const fb = new B(), post = new B(); const fence = (a, c, h) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]); fb.q([...a, 0.05], [...c, 0.05], [...c, h], [...a, h], 0, 0xffffff, [L / 0.1, h / 0.1]); };
  for (const [a, c, h] of [[[-0.6, -13.6], [36.4, -13.6], 1.75], [[-0.6, -25.9], [-0.6, -11.0], 1.85], [[36.4, -13.6], [36.4, 60], 1.75]]) { fence(a, c, h); const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 2.5); for (let i = 0; i <= n; i++) { const u = a[0] + (c[0] - a[0]) * i / n, v = a[1] + (c[1] - a[1]) * i / n; post.box(u - 0.03, u + 0.03, v - 0.03, v + 0.03, 0, h, 0x55a084, {}, 'b'); } post.bar([...a, h], [...c, h], 0.05, 0x55a084); }
  const fm = add(fb.geo(), mFence, '金網', near, false); fm.renderOrder = 1; add(post.geo(), mSolid, '金網の柱');
  // 電線
  { const pts = [], ln = (a, c, s) => { let q = null; for (let i = 0; i <= 8; i++) { const t = i / 8, p = [a[0] + (c[0] - a[0]) * t, a[2] + (c[2] - a[2]) * t - s * 4 * t * (1 - t), -(a[1] + (c[1] - a[1]) * t)]; if (q) pts.push(...q, ...p); q = p; } };
    for (const h of [0.2, 1.3]) { ln([62, 1, 9.4 - h], [36.1, -0.6, 9.3 - h], 0.4); ln([36.1, -0.6, 9.3 - h], [28, -13.2, 9.1 - h], 0.15); ln([28, -13.2, 9.1 - h], [16, -13.2, 9.1 - h], 0.15); }
    const G = keep(new THREE.BufferGeometry()); G.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); const l = new THREE.LineSegments(G, keep(new THREE.LineBasicMaterial({ color: 0x3b3d40, transparent: true, opacity: 0.8 }))); l.name = '電線'; near.add(l); }

  // ---------- 車（形と色は一般化。社名・番号は描かない） ----------
  const rv = rng(21), trucks = [], cars = [];
  if (o.vehicles) {
    [20, 23.4, 26.9, 30.5, 34.2, 41, 44.5, 48, 55.2, 58.8, 62.3, 69, 72.6, 80.2, 84].forEach((v, i) => trucks.push([30.3 + (rv() - 0.5), v, Math.PI + 0.1, i]));
    [29, 32.8, 36.6, 40.4, 66.5, 70.1, 77.3].forEach((v, i) => trucks.push([5.4 + (rv() - 0.5), v, 0.1, i + 3]));
// 現地写真で店の前に並んでいた4台（銀のワゴン、黒の大型ミニバン、白の小型車、黄の小型車）と、ほか3台
    [[13.8, 1, 'wagon', 0xa3a8ab], [16.5, 1, 'minivan', 0x0a0b0d], [19.2, 1, 'compact', 0xe9eae9], [21.9, 1, 'sport', 0xe2b400], [5.25, -1, 'compact', 0x59626b]].forEach(([u, d, n, c]) => cars.push([u - 1.35, 4.55, d * Math.PI / 2, n, c])); cars.push([31.4, 9.85, 0, 'wagon', 0xe6e7e6], [31.4, 15.25, 0, 'minivan', 0xdcdcd8]);
  }
  const TR = [0xf2f2f0, 0x1c6fae, 0xaeb4b8, 0xf5f5f2, 0x21407a, 0xe4e7e7, 0x2f7ab4, 0x8f969a];
  const parked = createParkedCars(THREE, [...trucks.map(([u, v, r, i]) => ({ name: 'truck', x: u, z: -v, r, color: TR[i % 8] })), ...cars.map(([u, v, r, name, color]) => ({ name, x: u, z: -v, r, color }))], low ? { near: 6, mid: 20, far: 34, count: 1, midCount: 4 } : { near: 14, mid: 34, far: 70, count: 2, midCount: 8 }); near.add(parked.group);

  // ---------- 地面（舗装・白線・影・夜の照り返しを1枚に） ----------
  const U0 = -9, U1 = 37, V0 = -26, V1 = 101, VH = V1 - V0, K = low ? 11 : 22, gw = Math.round((U1 - U0) * K), gh = Math.round((V1 - V0) * K);
  const gc = mk(gw, gh), G = gc.getContext('2d'); G.setTransform(K, 0, 0, K, -U0 * K, -V0 * K); // 描く座標=(u,v)m
  const poly = (c, a) => { c.beginPath(); a.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); };
  const outline = [[-8.4, -26], [37, -26], [37, 98.2], [31.1, 100.4], [4.5, 100.4], [0.5, 99.4], [-3.5, 96.6], [-6.8, 92], [-8.3, 86], [-8.4, 80]];
  { const r = rng(11); G.fillStyle = '#77777a'; G.fillRect(U0, V0, U1 - U0, V1 - V0); // 歩道
    G.fillStyle = '#69696b'; G.fillRect(-0.7, -26, 37.7, 12); G.fillStyle = '#9d9b93'; G.fillRect(-0.4, -17.6, 37, 0.45); G.fillRect(-0.4, -13.7, 37, 0.3); G.fillStyle = '#616164'; poly(G, [[-0.7, -14], [36.5, -14], [36.5, 96.5], [12.9, 96.5], [-0.7, 82.4]]); G.fill();
    G.fillStyle = '#9b9991'; for (const [a, c] of [[13.5, 24.5], [45, 65]]) { poly(G, [[-8.4, a - 0.6], [-8.4, c + 0.6], [-0.7, c], [-0.7, a]]); G.fill(); } poly(G, [[17, 96.5], [31, 96.5], [31.4, 100.6], [16.6, 100.6]]); G.fill();
    G.fillStyle = '#75773f'; poly(G, [[-0.6, 82.5], [5.5, 82.5], [5.6, 88.5], [11.2, 94], [11.2, 95.6], [2.2, 95.6], [-0.6, 86]]); G.fill(); G.fillStyle = '#7f7a58'; G.fillRect(36.6, -13.6, 0.5, 115); G.fillRect(-0.6, -14, 0.5, 3);
    // 舗装の粒・染み・ひび
    for (let i = 0; i < (low ? 9000 : 45000); i++) { const k = r(); G.fillStyle = k < 0.5 ? 'rgba(30,30,32,.07)' : 'rgba(205,203,196,.06)'; const s = 0.045 + r() * 0.03; G.fillRect(U0 + r() * 46, V0 + r() * VH, s, s); }
    const blob = (u, v, a, c, al) => { G.save(); G.translate(u, v); G.scale(a, c); const q = G.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(22,22,24,${al})`); q.addColorStop(1, 'rgba(22,22,24,0)'); G.fillStyle = q; G.fillRect(-1, -1, 2, 2); G.restore(); };
    for (let i = 0; i < 90; i++) blob(r() * 36, 3 + r() * 90, 0.5 + r() * 2.4, 0.3 + r() * 1.1, 0.04 + r() * 0.08); for (let i = 0; i < 26; i++) blob(14 + r() * 9, 22 + i * 2.8, 0.35, 3.5, 0.13);
    const Wt = '#dcdcd6', Oe = '#dd8648', ln = (a, c, w, col) => { G.strokeStyle = col; G.lineWidth = w; G.beginPath(); G.moveTo(...a); G.lineTo(...c); G.stroke(); };
    const pin = (u, v0, v1, w = 0.34) => { G.strokeStyle = Wt; G.lineWidth = 0.11; G.beginPath(); G.moveTo(u - w / 2, v0); G.lineTo(u - w / 2, v1 - w / 2); G.arc(u, v1 - w / 2, w / 2, Math.PI, 0, true); G.lineTo(u + w / 2, v0); G.stroke(); };
    for (const u of [2.5, 5.2, 7.9, 10.6, 13.8, 16.5, 19.2, 21.9, 24.6, 27.3, 30]) pin(u, 2.1, 7);
    const pinU = (v, u1, u0, w = 0.4) => { G.strokeStyle = Wt; G.lineWidth = 0.12; G.beginPath(); G.moveTo(u1, v - w / 2); G.lineTo(u0 + w / 2, v - w / 2); G.arc(u0 + w / 2, v, w / 2, -Math.PI / 2, Math.PI / 2, true); G.lineTo(u1, v + w / 2); G.stroke(); };
    for (let v = 8.5; v < 19.5; v += 2.7) pinU(v, 34.8, 28.3); for (let v = 21.6; v < 88; v += 3.55) pinU(v, 36.2, 25.2); for (const v of [27.2, 30.9, 34.7, 38.5, 42.3, 68.3, 71.9, 75.5, 79.1]) { G.save(); G.translate(10.8, 0); G.scale(-1, 1); pinU(v, 11, 0.2); G.restore(); }
    // 入口前の斜線と、黄色の誘導線・車いす区画
    for (let v = 2.6; v < 7; v += 0.62) ln([8.1, v], [10.4, v + 0.45], 0.13, Wt); G.strokeStyle = '#d9b54a'; G.lineWidth = 0.3; G.beginPath(); G.moveTo(9, -0.6); G.lineTo(9, 7.6); G.lineTo(-0.5, 7.6); G.stroke();
    G.strokeStyle = Wt; G.lineWidth = 0.1; G.beginPath(); G.arc(12.2, 5.1, 0.42, 0.2, 4.2); G.stroke(); ln([12.2, 5.7], [12.2, 4.9], 0.11, Wt); ln([12.2, 4.95], [12.65, 4.85], 0.11, Wt); G.fillStyle = Wt; G.beginPath(); G.arc(12.2, 5.95, 0.13, 0, 7); G.fill();
    // 出入口の橙の斜線帯・矢印・橙の区切り
    for (let v = 45.5; v < 65; v += 1.9) { ln([0.2, v], [6.6, v + 0.7], 0.14, Oe); ln([12.5, v], [20, v + 0.5], 0.12, Oe); } ln([0.2, 45], [20, 45], 0.14, Oe); ln([0, 45], [0, 65], 0.14, Oe); ln([22.8, 20], [22.8, 34], 0.14, Oe); ln([12.5, 24], [12.5, 43], 0.12, Oe);
    const arrow = (u, v, d) => { G.save(); G.translate(u, v); G.scale(1, d); G.fillStyle = Oe; poly(G, [[-0.13, 0], [-0.13, 2.4], [-0.45, 2.4], [0, 4.4], [0.45, 2.4], [0.13, 2.4], [0.13, 0]]); G.fill(); G.restore(); }; arrow(17.5, 26, -1); arrow(20.2, 24, 1); arrow(17.5, 39, -1); arrow(20.2, 35, 1);
    for (let i = 0; i < 34; i++) { G.fillStyle = i % 2 ? '#8e8c84' : '#3f464c'; G.fillRect(14.2, 21 + i * 1.05, 0.5, 1.03); } ln([-0.67, -14], [-0.67, 13.5], 0.14, '#b5b2a8');
    // 固定の接地影（建物・車）
    // ぼかしは重ね塗りで作る（Safariは canvas の filter が使えないため）
    const soft = (x, y, w, h, al) => { for (let i = 0; i < 6; i++) { const k = 0.32 - i * 0.09; G.fillStyle = `rgba(18,18,20,${al})`; rr(G, x - k, y - k, w + 2 * k, h + 2 * k, 0.3); G.fill(); } };
    soft(-0.2, -11, 26.9, 11, 0.12); for (const [u, v, a] of trucks) { G.save(); G.translate(u, v); G.rotate(a); soft(-5.9, -1.3, 12, 2.6, 0.12); G.restore(); } for (const [u, v, a] of cars) { G.save(); G.translate(u, v); G.rotate(a); soft(-2.05, -0.78, 4.1, 1.56, 0.12); G.restore(); } }
  const lc = mk(128, 320), L = lc.getContext('2d'); { L.fillStyle = '#000'; L.fillRect(0, 0, 128, 320); L.setTransform(128 / 46, 0, 0, 320 / VH, -U0 * 128 / 46, -V0 * 320 / VH); L.globalCompositeOperation = 'lighter';
    const pool = (u, v, a, c, col, al) => { L.save(); L.translate(u, v); L.scale(a, c); const q = L.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${col},${al})`); q.addColorStop(0.45, `rgba(${col},${al * 0.36})`); q.addColorStop(1, `rgba(${col},0)`); L.fillStyle = q; L.fillRect(-1, -1, 2, 2); L.restore(); };
    for (const u of [2.6, 6, 9.2, 12.5, 16]) pool(u, 1.2, 6.5, 11, '198,196,176', 0.34); pool(9, 1, 14, 20, '150,150,136', 0.2); pool(-1, 1, 7, 7, '170,168,150', 0.2); if (o.sidewalk) for (const [u, v] of lamps) pool(u < 0 ? u - 1 : u, v, 21, 21, '168,140,104', 0.8); pool(2.5, 87, 7, 7, '120,122,112', 0.28); }
  const mGround = keep(new THREE.MeshLambertMaterial({ map: tex(gc), emissiveMap: tex(lc), emissive: 0xffffff, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  const mFar = keep(mAtlas.clone()); mFar.polygonOffset = true; mFar.polygonOffsetFactor = -2; mFar.polygonOffsetUnits = -8;
  const gGeo = (() => { const s = new THREE.Shape(outline.map(([u, v]) => new THREE.Vector2(u, v))), q = keep(new THREE.ShapeGeometry(s)), p = q.attributes.position, t = q.attributes.uv; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i); t.setXY(i, (u - U0) / 46, 1 - (v - V0) / VH); p.setXYZ(i, u, 0, -v); q.attributes.normal.setXYZ(i, 0, 1, 0); } q.computeBoundingSphere(); return q; })();
  add(gGeo, mGround, '舗装と白線').castShadow = false;
  // 草（植込み・柵ぎわ）
  { const P = [], CC = [], r = rng(5), tuft = (u, v, h) => { for (let k = 0; k < 7; k++) { const a = r() * 6.28, w = 0.014 + r() * 0.022, l = h * (0.6 + r() * 0.6), x = u + (r() - 0.5) * 0.5, y = v + (r() - 0.5) * 0.5, c = C([0x5f7a34, 0x7d8a42, 0x9a9150, 0x4e6b2e][(r() * 4) | 0]); P.push(x - Math.cos(a) * w, 0, -(y - Math.sin(a) * w), x + Math.cos(a) * w, 0, -(y + Math.sin(a) * w), x + (r() - 0.5) * l * 0.6, l, -(y + (r() - 0.5) * l * 0.6)); CC.push(c.r * 0.5, c.g * 0.5, c.b * 0.5, c.r * 0.5, c.g * 0.5, c.b * 0.5, c.r, c.g, c.b); } };
    const m = low ? 0.5 : 1; for (let i = 0; i < 260 * m; i++) { const u = -0.3 + r() * 10.5, v = 83 + r() * 12.2; if (v < 82.7 + Math.max(0, u - 5.4) * 1.05 + (u > 5.4 ? 5.6 : 0) || v > 86.5 + (u + 0.6) * 3.2) continue; tuft(u, v, 0.45); } for (let i = 0; i < 150 * m; i++) tuft(36.8, -13 + r() * 108, 0.5); for (let i = 0; i < 60; i++) tuft(-0.75, -24 + r() * 13, 0.22); for (let i = 0; i < 90 * m; i++) tuft(-7.7, [-14 + r() * 25, 27 + r() * 15, 68 + r() * 15][i % 3], 0.35);
    const q = keep(new THREE.BufferGeometry()); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(CC, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); add(q, mVeg, '草').castShadow = false; }
  // 夜の光のにじみ（加算1枚。昼は描かない）
  const hc = mk(64, 64); { const c = hc.getContext('2d'), q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }
  const mHalo = keep(new THREE.MeshBasicMaterial({ map: tex(hc), vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const hb = new B(), halo = (u, v, h, w, hh, col) => { hb.q([u + w, v, h - hh], [u - w, v, h - hh], [u - w, v, h + hh], [u + w, v, h + hh], 0, col, [1, 1]); }; halo(9.5, 0.5, 2.3, 15, 4, [0.2, 0.2, 0.17]); halo(P0[0], P0[1] + 0.25, 10.8, 3.4, 3.4, [0.24, 0.24, 0.22]); halo(P0[0], P0[1] - 0.25, 10.8, 3.4, 3.4, [0.24, 0.24, 0.22]); halo(3.3, -D - 0.1, 4.4, 5, 2.2, [0.16, 0.17, 0.15]);
  if (o.sidewalk) for (const [u, v] of lamps) { const a = u < 0 ? u - 1.2 : u, c = u < 0 ? v : v + 1.2; halo(a, c, 11.6, 1.5, 1.5, [0.8, 0.62, 0.4]); hb.q([a, c - 1.5, 10.1], [a, c + 1.5, 10.1], [a, c + 1.5, 13.1], [a, c - 1.5, 13.1], 0, [0.8, 0.62, 0.4], [1, 1]); }
  const hg = hb.geo(), hNear = add(hg, mHalo, '夜のにじみ', near, false); hNear.renderOrder = 3; hNear.visible = false;

  // ---------- 遠景用 ----------
  const f1 = new B(); const farShop = (B0) => { B0.q([26.5, 0.1, 0], [-0.25, 0.1, 0], [-0.25, 0.1, 3.95], [26.5, 0.1, 3.95], 'far'); B0.q([-0.1, 0.1, 0], [-0.1, -D, 0], [-0.1, -D, 3.6], [-0.1, 0.1, 3.9], 'white', W1); B0.q([26.5, -D, 0], [26.5, 0.1, 0], [26.5, 0.1, 3.9], [26.5, -D, 3.6], 'white', 0xb98f68); B0.q([0, -D, 0], [26.5, -D, 0], [26.5, -D, 3.6], [0, -D, 3.6], 'white', 0xddd8c6); B0.q([0, -D, 3.6], [26.5, -D, 3.6], [26.5, 0.1, 3.9], [0, 0.1, 3.9], 'white', 0xa9adb0); B0.box(0.6, 6, -D + 0.05, -D + 0.17, 3.7, 5.07, 0xffffff, { v0: 'roofSign' }); B0.box(P0[0] - 1.17, P0[0] + 1.17, P0[1] - pv, P0[1] + pv, 9.05, 12.2, 0xffffff, { v0: 'pole', v1: 'pole' }, ''); B0.box(P0[0] - 0.18, P0[0] + 0.18, P0[1] - 0.18, P0[1] + 0.18, 0, 9.05, 0xeceeec, {}, 'bt'); };
  farShop(f1); f1.box(22.9, 23.1, -13.3, -13.1, 0, 15.4, 0x55544f, {}, 'b'); for (const [u, v] of o.sidewalk ? lamps : []) f1.box(u - 0.08, u + 0.08, v - 0.08, v + 0.08, 0, 11.7, 0x4a3c33, {}, 'b');
  trucks.forEach(([u, v, r], i) => { const s = Math.cos(r) > 0 ? 1 : -1, f = u + s * 6; f1.box(Math.min(u - s * 5.9, u + s * 3.7), Math.max(u - s * 5.9, u + s * 3.7), v - 1.24, v + 1.24, 0.7, 3.72, 0xd3d5d5); f1.box(Math.min(u + s * 3.85, f), Math.max(u + s * 3.85, f), v - 1.23, v + 1.23, 0.6, 3.1, [0xf2f2f0, 0x1f7fbf, 0xb9bec2, 0x2a4f8a][i % 4]); });
  const mid = new THREE.Group(); mid.name = 'mid'; add(gGeo, mGround, '舗装と白線', mid, false); add(f1.geo(), mAtlas, '簡略形', mid, false); const hMid = add(hg, mHalo, '夜のにじみ', mid, false); hMid.visible = false;
  const f2 = new B(); farShop(f2); f2.q([-0.7, -14, 0.3], [36.5, -14, 0.3], [36.5, 96, 0.3], [-0.7, 96, 0.3], 'white', 0x616164); const far = new THREE.Group(); far.name = 'far'; add(f2.geo(), mFar, '最簡略形', far, false);

  // ---------- 配置 ----------
  const lod = new THREE.LOD(); lod.name = '会場外コンビニ'; lod.addLevel(near, 0); lod.addLevel(mid, o.lod[0]); lod.addLevel(far, o.lod[1], 0.02);
  const [N0, E0] = KONBINI_SITE.originNE, cu = 13, cv0 = 40; // LODの距離は敷地の中ほどから測る
  [near, mid, far].forEach((x) => x.position.set(-cu, 0, cv0));
  const uN = KONBINI_SITE.axisU_NE, vN = KONBINI_SITE.axisV_NE;
  const toWorld = (u, v, h = 0) => new THREE.Vector3(E0 + u * uN[1] + v * vN[1] + o.offset[0], o.baseY + o.lift + h + o.offset[1], -(N0 + u * uN[0] + v * vN[0]) + o.offset[2]);
  lod.position.copy(toWorld(cu, cv0)); lod.rotation.y = -Math.asin(-uN[0]);
  let night = 0; parked.material.userData.uniforms.uWarm.value.copy(toWorld(0, 0)).sub(toWorld(0, 10)).normalize(); // 夜、店の明かりが車体に映る向き
  const setNight = (n) => {
    night = n = Math.min(1, Math.max(0, n)); mFar.emissiveIntensity = mAtlas.emissiveIntensity = 0.03 + n * 0.8; mGround.emissiveIntensity = n * 0.95; mIn.color.setScalar(0.4 + n * 0.5); mGlass.opacity = 0.36 - n * 0.28; mGlass.color.setHex(0x8fa3ad).multiplyScalar(1 - n * 0.75);
    parked.setNight(n); mHalo.opacity = n; hNear.visible = hMid.visible = n > 0.02;
  };
  setNight(0);
  return { group: lod, setNight, get night() { return night; }, toWorld, levels: { near, mid, far }, lampsWorld: lamps.map(([u, v]) => toWorld(u, v, 11.6)), dispose() { lod.removeFromParent(); parked.dispose(); trash.forEach((x) => x.dispose && x.dispose()); } };
}
