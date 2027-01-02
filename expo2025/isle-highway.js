// 夢洲の道路・夢舞大橋・夢咲トンネル夢洲側 (three.js 用の独立した部品)
// 使い方: const 道 = 道路と橋を作る(THREE, データ, {軽量:false}); scene.add(道.群); 毎フレーム 道.更新(秒, カメラ); 夜の強さは 道.夜(0〜1)
// 座標: x=東, y=高さ(T.P.), z=-北。リング中心が原点、メートル。
export function 道路と橋を作る(THREE, D, 設定 = {}) {
  const 軽量 = !!設定.軽量, 除く = new Set(設定.除く || []), 除く擁壁 = 設定.除く擁壁 || [], 除く桁 = 設定.除く桁 || [], 灯の間隔 = 40;
  // 今の3Dに入れるための設定。だけ: 出す区間と交差点の名前 / 範囲(東,北): 残す所 / 高さ(東,北,T.P.): 入れ先の高さ / 掘割の蓋: 後から描く平らな地面を掘割の上だけ見えなくする
  if (設定.だけ) for (const k of [...Object.keys(D.区間), ...D.交差点.map(j => j.id)]) if (!設定.だけ.includes(k)) 除く.add(k);
  const 高 = 設定.高さ, 残す = 設定.範囲;
  const 台数 = 設定.車の台数 ?? (軽量 ? 70 : 150);
  const 群 = new THREE.Group(); 群.name = '道路と橋';
  const 捨て = [];
  const col = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const 色 = { 舗装: col('#8d8d8f'), 白: col('#d9d9d4'), コンクリ: col('#b9b6ad'), 壁: col('#a8a498'), 縁石: col('#c4c1b8'), 歩道: col('#9b9890'), 緑歩道: col('#5f9a5c'), 橋白: col('#e6e9e8'), 橋影: col('#c9cfd0'), 桁青: col('#a6e2f2'), 桁赤: col('#eebfb8'), 帯緑: col('#58b394'), 草: col('#7d7f56'), 柵: col('#c9cfcc'), 高欄柵: col('#8d9396'), 黒: col('#4a4b4c'), 青板: col('#1f56b0'), 台: col('#d2cdbc'), 中央柵: col('#a99f90'), 坑内: col('#cfc9b8') };

  // ===== 模様の画像(車線1本ぶんずつの帯が8段)。繰り返しは進行方向15m
  const TW = 512, RH = 軽量 ? 64 : 128, PAD = RH / 16;
  function 模様() {
    const c = document.createElement('canvas'); c.width = TW; c.height = RH * 8; const g = c.getContext('2d');
    g.fillStyle = '#7b7b7c'; g.fillRect(0, 0, TW, c.height);
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < (軽量 ? 4000 : 14000); i++) { const v = 98 + rnd() * 52 | 0; g.fillStyle = `rgba(${v},${v},${v + 1},.35)`; g.fillRect(rnd() * TW, rnd() * c.height, 1 + rnd() * 3, 1 + rnd() * 2); }
    const H = RH - PAD * 2, px = H / 3.4, w = '#f4f4ef';
    for (let k = 0; k < 7; k++) { // わだちの濃淡
      const y = k * RH + PAD; g.fillStyle = 'rgba(60,60,62,.13)'; g.fillRect(0, y + H * .16, TW, H * .2); g.fillRect(0, y + H * .64, TW, H * .2);
    }
    const 線 = (k, 上, 実) => { g.fillStyle = w; const h = .1 * px + PAD, y = 上 ? k * RH : (k + 1) * RH - h; g.fillRect(0, y, 実 ? TW : TW * 6 / 15, h); };
    線(1, 1, 0); 線(1, 0, 0); 線(2, 1, 1); 線(2, 0, 0); 線(3, 1, 0); 線(3, 0, 1); 線(4, 1, 1); 線(4, 0, 1);
    { // 5: 導流帯(斜め線)
      const y = 5 * RH; g.save(); g.beginPath(); g.rect(0, y, TW, RH); g.clip(); g.strokeStyle = w; g.lineWidth = TW / 15 * .45;
      for (let i = -3; i < 18; i++) { const x = i * TW / 10; g.beginPath(); g.moveTo(x, y + RH); g.lineTo(x + TW / 10 * 1.4, y); g.stroke(); }
      g.fillStyle = w; g.fillRect(0, y, TW, PAD + 4); g.fillRect(0, y + RH - PAD - 4, TW, PAD + 4); g.restore();
    }
    線(6, 1, 0); 線(6, 0, 0); g.fillStyle = w; // 6: 減速を促す破線つき
    for (let i = 0; i < 10; i++) for (const q of [.1, .84]) { const y = 6 * RH + PAD + H * q, x = i * TW / 10 + 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + TW / 20, y); g.lineTo(x + TW / 20 + 6, y + H * .06); g.lineTo(x + 6, y + H * .06); g.fill(); }
    g.fillStyle = '#fff'; g.fillRect(0, 7 * RH, TW, RH); // 7: 無地(頂点の色をそのまま使う)
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 軽量 ? 4 : 8; 捨て.push(t); return t;
  }
  // ===== 灯りの分布(進行方向は灯1つぶんを繰り返し)。段0=片側灯, 1=両側灯, 2=ほぼ暗い, 3=坑内の橙色
  function 灯りの分布() {
    const W = 64, R = 32, d = new Uint8Array(W * R * 4 * 4);
    for (let k = 0; k < 4; k++) for (let j = 0; j < R; j++) for (let i = 0; i < W; i++) {
      const lat = ((j + .5) / R - .5) * 44; let v = 0;
      const p = q => { let s = 0; for (const n of [-1, 0, 1]) { const x = ((i + .5) / W - .5 + n) * 灯の間隔, r2 = (x * x * .55 + (lat - q) ** 2) / 100; s += 1 / Math.pow(1 + r2, 2); } return s; };
      if (k === 0) v = p(-11); else if (k === 1) v = p(-9) + p(9); else if (k === 2) v = .06; else { const x = ((i + .5) / W * 4) % 1 - .5; v = .62 + .3 * Math.cos(x * 6.283); }
      const c = k === 3 ? [1, .66, .3] : [1, .93, .8], o = ((k * R + j) * W + i) * 4;
      for (let m = 0; m < 3; m++) d[o + m] = Math.min(255, v * c[m] * 185); d[o + 3] = 255;
    }
    const t = new THREE.DataTexture(d, W, R * 4); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.channel = 1; t.needsUpdate = true; 捨て.push(t); return t;
  }
  const 灯v = (段, 横) => (段 + Math.min(.97, Math.max(.03, 横 / 44 + .5))) / 4;
  const 図 = 模様(), 灯図 = 灯りの分布();
  const 路材 = new THREE.MeshLambertMaterial({ map: 図, vertexColors: true, lightMap: 灯図, lightMapIntensity: 0 });
  const 坑材 = new THREE.MeshBasicMaterial({ map: 図, vertexColors: true, lightMap: 灯図, lightMapIntensity: 3.0 });
  捨て.push(路材, 坑材);

  // ===== 形をためる入れ物
  class 箱 {
    constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.l = []; this.i = []; }
    v(x, y, z, n, c, u, v, a, b) { this.p.push(x, y, z); this.n.push(n[0], n[1], n[2]); this.c.push(c[0], c[1], c[2]); this.u.push(u, v); this.l.push(a, b); return this.p.length / 3 - 1; }
    面(q, c, la = 0, lb = 灯v(2, 0)) { // 4点(反時計回りが表)
      const a = q[0], b = q[1], d = q[q.length - 1], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const m = Math.hypot(...n) || 1; n = n.map(x => x / m);
      const k = q.map(p => this.v(p[0], p[1], p[2], n, c, .5, .06, la, lb)); for (let j = 1; j < k.length - 1; j++) this.i.push(k[0], k[j], k[j + 1]);
    }
    メッシュ(材, 名) {
      if (残す) { const p = this.p, j = []; for (let k = 0; k < this.i.length; k += 3) { const [a, b, c] = [this.i[k] * 3, this.i[k + 1] * 3, this.i[k + 2] * 3]; if (残す((p[a] + p[b] + p[c]) / 3, -(p[a + 2] + p[b + 2] + p[c + 2]) / 3)) j.push(this.i[k], this.i[k + 1], this.i[k + 2]); }
        const 番 = new Map(), q = { p: [], n: [], c: [], u: [], l: [] }, 幅 = { p: 3, n: 3, c: 3, u: 2, l: 2 }; this.i = j.map(v => { if (!番.has(v)) { 番.set(v, 番.size); for (const k in q) for (let m = 0; m < 幅[k]; m++) q[k].push(this[k][v * 幅[k] + m]); } return 番.get(v); }); Object.assign(this, q); }
      if (高) for (let k = 0; k < this.p.length; k += 3) this.p[k + 1] = 高(this.p[k], -this.p[k + 2], this.p[k + 1]);
      const g = new THREE.BufferGeometry(), N = this.p.length / 3; if (!N) return null;
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(this.n, x => Math.round(x * 127)), 3, true));
      g.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(this.c, x => Math.round(Math.min(1, x) * 255)), 3, true));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.u), 2));
      g.setAttribute('uv1', new THREE.BufferAttribute(new Float32Array(this.l), 2));
      g.setIndex(N > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
      g.computeBoundingSphere(); const m = new THREE.Mesh(g, 材); m.name = 名; m.matrixAutoUpdate = false; 捨て.push(g); 群.add(m); return m;
    }
  }
  const 塊 = {}, 塊を = k => 塊[k] || (塊[k] = new 箱()), 坑 = new 箱(), 坑奥 = new 箱(), 蓋 = new 箱();
  const 柵箱 = new 箱(), 灯 = [], 信号 = [], 光点 = [];

  // ===== 中心線を扱う
  class 線 {
    constructor(p) {
      this.p = p; this.s = [0]; for (let i = 1; i < p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
      this.L = this.s[p.length - 1]; this.n = p.map((q, i) => {
        const f = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], m = Math.hypot(x, y) || 1; return [-y / m, x / m]; };
        const a = i ? f(p[i - 1], q) : null, b = i < p.length - 1 ? f(q, p[i + 1]) : null; if (!a) return b; if (!b) return a;
        const x = a[0] + b[0], y = a[1] + b[1], k = 2 / (x * x + y * y); return [x * k, y * k];
      });
    }
    位(s) {
      let a = 0, b = this.s.length - 1; while (b - a > 1) { const m = a + b >> 1; if (this.s[m] <= s) a = m; else b = m; }
      const t = (s - this.s[a]) / (this.s[b] - this.s[a] || 1), P = this.p[a], Q = this.p[b], N = this.n[a], M = this.n[b];
      return { s, p: [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t, P[2] + (Q[2] - P[2]) * t], n: [N[0] + (M[0] - N[0]) * t, N[1] + (M[1] - N[1]) * t] };
    }
    間(a, b, 足す = []) { const r = [a]; for (const s of [...this.s, ...(this.切 || []), ...足す].sort((x, y) => x - y)) if (s > r[r.length - 1] + .3 && s < b - .3) r.push(s); r.push(b); return r.map(s => this.位(s)); }
  }
  const 値 = (f, s) => typeof f === 'function' ? f(s) : f;
  // 断面の面を中心線に沿って伸ばす。a→bは「進行方向に見て左から右」で上向きが表
  function 伸ばす(B, 標, 面, 段, 灯横 = 0, 灯段 = 0) {
    for (const f of 面) {
      const [a, b, c, row = 7, rev] = f, v0 = 1 - (row * RH + PAD) / (RH * 8), v1 = 1 - ((row + 1) * RH - PAD) / (RH * 8), 無地 = row === 7;
      let pa, pb; const lr = f[5] ?? 灯段;
      標.forEach((q, i) => {
        const A = 値(a, q.s), E = 値(b, q.s), dl = A[0] - E[0], dz = A[1] - E[1], m = Math.hypot(dl, dz) || 1, nl = -dz / m, nu = dl / m, h = Math.hypot(...q.n) || 1;
        const n = [q.n[0] / h * nl, nu, -q.n[1] / h * nl], P = d => [q.p[0] + q.n[0] * d[0], q.p[2] + d[1], -(q.p[1] + q.n[1] * d[0])];
        const x = P(A), y = P(E), u = 無地 ? .5 : (rev ? -1 : 1) * q.s / 15, s = q.s / 灯の間隔;
        const ca = 値(c, q.s), k = lr === 0 ? d => 灯v(0, (灯横 - d) - 11) : lr === 1 ? d => 灯v(1, d) : () => 灯v(lr, 0), 暗 = Math.min(1, .35 + .65 * Math.max(0, nu));
        const i0 = B.v(...x, n, ca, u, 無地 ? .06 : rev ? v1 : v0, s, k(A[0])), i1 = B.v(...y, n, ca, u, 無地 ? .06 : rev ? v0 : v1, s, k(E[0]));
        if (i) B.i.push(pa, pb, i1, pa, i1, i0); pa = i0; pb = i1;
      });
    }
  }
  const 柱 = (B, x, z, y0, y1, a, b, 角, c) => { // 四角い柱。角=長辺(a)の向き
    const cs = Math.cos(角), sn = Math.sin(角), P = [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]].map(([u, v]) => [x + u * cs - v * sn, -(z + u * sn + v * cs)]);
    for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4]; B.面([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], c); }
    B.面(P.map(p => [p[0], y1, p[1]]), c); return P;
  };
  function 棒(B, p, q, w, h, c, 横) { // 2点を結ぶ角材。横=幅方向の単位ベクトル
    const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), 余 = w > 1.4 ? .16 * h : 0; p = p.map((x, i) => x - d.getComponent(i) * 余); q = q.map((x, i) => x + d.getComponent(i) * 余); const r = new THREE.Vector3(...横), u = new THREE.Vector3().crossVectors(r, d).normalize();
    const C = (o, a, b) => [o[0] + r.x * a * w / 2 + u.x * b * h / 2, o[1] + r.y * a * w / 2 + u.y * b * h / 2, o[2] + r.z * a * w / 2 + u.z * b * h / 2];
    const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const a = K[i], b = K[(i + 1) % 4]; B.面([C(p, ...b), C(p, ...a), C(q, ...a), C(q, ...b)], c); }
  }
  const 柵を = (標, 横, 高, c = 色.柵, 段 = 2, 縦 = 0) => { // 柵は半透明でなく抜き模様の薄い面
    let k0; const N = [0, 1, 0]; 標.forEach((q, i) => {
      const [d, z0] = 値(横, q.s), x = q.p[0] + q.n[0] * d, z = -(q.p[1] + q.n[1] * d), y = q.p[2] + z0;
      const a = 柵箱.v(x, y, z, N, c, q.s / 2, 縦 ? .505 : 0, q.s / 灯の間隔, 灯v(段, 0)), b = 柵箱.v(x, y + 高, z, N, c, q.s / 2, 縦 ? .995 : .495, q.s / 灯の間隔, 灯v(段, 0));
      if (i) 柵箱.i.push(k0, a, b, k0, b, k0 + 1); k0 = a;
    });
  };
  const 列に = a => !a ? [] : typeof a[0] === 'number' ? [a] : a, 内か = (a, s) => 列に(a).some(q => s > q[0] && s < q[1]); // 区間 [始, 終] か、その並び
  const 灯を置く = (L, a, b, 横, 向き, 型, 高 = 10, 抜く) => { for (let s = Math.ceil((a - 20) / 灯の間隔) * 灯の間隔 + 20; s < b; s += 灯の間隔) { if (抜く && 内か(抜く, s)) continue; const q = L.位(s), [d, z] = 値(横, s), h = Math.hypot(...q.n); 灯.push({ x: q.p[0] + q.n[0] * d, y: q.p[2] + z, z: -(q.p[1] + q.n[1] * d), 角: Math.atan2(q.n[1] * 向き, q.n[0] * 向き), 型, 高 }); } };

  // 片側の車線群を左端から右へ: 路肩, 車線×n, 路肩。逆向き=進行方向が線と逆
  function 車線の面(左, 右, n, 逆, 減速, 幅 = 3.25) {
    const f = [], 余 = (左 - 右) - n * 幅, 外 = Math.max(余 * .6, 余 - .5), 内 = 余 - 外;
    const [l, r] = 逆 ? [内, 外] : [外, 内]; let x = 左; const z = 0;
    if (l > .02) f.push([[x, z], [x - l, z], 色.舗装地, 0]); x -= l;
    for (let i = 0; i < n; i++) { const 左端 = i === 0, 右端 = i === n - 1; let row = 左端 && 右端 ? 4 : 左端 ? 2 : 右端 ? 3 : 1; if (減速 && !左端 && !右端) row = 6; if (逆 && row === 2) row = 3; else if (逆 && row === 3) row = 2; f.push([[x, z], [x - 幅, z], 色.舗装地, row, 逆]); x -= 幅; }
    if (r > .02) f.push([[x, z], [右, z], 色.舗装地, 0]); return f;
  }
  色.舗装地 = col('#cfcfd0'); const 口の舗装 = col('#666667');
  const 路 = {}; for (const k in D.区間) 路[k] = new 線(D.区間[k].線); for (const k in 設定.切れ目 || {}) if (路[k]) 路[k].切 = [設定.切れ目[k]]; // 範囲で切る所に頂点の列を足し、まっすぐ切る
  const 塊名 = k => /本線|舞洲/.test(k) ? '橋' : /トンネル|坑口|南端/.test(k) ? '南' : /外周/.test(k) ? '外周' : /東側|東北|東南/.test(k) ? '東' : '中央';

  // ===== 地上の道
  function 地上(k, S) {
    if (S.型 === '帯') { const L = 路[k], w = S.左右[0]; 伸ばす(塊を(塊名(k)), L.間(0, L.L), [[[w, -.02], [-w, -.02], 色.歩道]], 0, 0, 2); return; }
    if(設定.接続断面 && k==='坑口側道'){
      const len=路[k].L
      S={...S,右口:[len-31,len+1],右空:[len-31,len+1],左口:[len-15,len+1],左空:[len-15,len+1]}
    }
    const L = 路[k], B = 塊を(塊名(k)), 標 = L.間(0, L.L, [...(S.歩左始 ? [S.歩左始 - .5, S.歩左始] : []), ...[S.左空, S.右空, S.左口, S.右口].flatMap(列に).flatMap(a => [a[0], a[0] + .5, a[1] - .5, a[1]]).filter(x => x > 0 && x < L.L), ...(S.法左 ? [0, 8, 16, 25].flatMap(d => [S.法左[0] + d, S.法左[1] - d]) : [])]), [l, r] = S.左右, [n, m] = S.車線, 双 = m > 0; let f = [];
    const 逆列 = l * 2;
    if (双) {
      let 中 = .35; if (S.中 === 'ゼブラ') 中 = S.中幅 || Math.max(1.2, l + r - (n + m) * 3.25 - 3.2);
      f.push(...車線の面(l, 中 / 2, n, false)); f.push([[中 / 2, 0], [-中 / 2, 0], 色.舗装地, S.中 === 'ゼブラ' ? 5 : 7]); if (S.中 !== 'ゼブラ') f[f.length - 1][2] = 色.白;
      f.push(...車線の面(-中 / 2, -r, m, true));
    } else f.push(...車線の面(l, -r, n, false));
    const 端 = (d, 符, 歩) => { // 縁石、歩道、のり
      const e = [], q = (a, b, c, g, 灯) => e.push(符 > 0 ? [b, a, c, g] : [a, b, c, g]); let x = d; const 始x = d + .2, 歩始 = 符 > 0 ? S.歩左始 : 0;
      const 口 = 符 > 0 ? S.左口 : S.右口, 縁 = s => 内か(口, s) ? .01 : .15, x1 = x; q([符 * x1, 0], s => [符 * x1, 縁(s)], 色.縁石); q(s => [符 * x1, 縁(s)], s => [符 * (x1 + .2), 縁(s)], 色.縁石); x += .2; // 左口: 縁石を切り下げた出入口
      if (歩) { q(s => [符 * 始x, s < 歩始 ? -.2 : 符 < 0 && 内か(口, s) ? .01 : .15], s => [符 * (始x + 歩), s < 歩始 ? -.2 : 符 < 0 && 内か(口, s) ? .01 : .17], 符 < 0 && 口 ? s => 内か(口, s) ? 口の舗装 : 色.歩道 : 色.歩道); x += 歩; }
      const 空 = 符 > 0 ? S.左空 : S.右空, 法 = 符 > 0 ? S.法左 : null, x0 = x, 沈 = s => 内か(空, s) ? -.6 : 0, 底 = s => 法 ? 滑3((s - 法[0]) / 25) * 滑3((法[1] - s) / 25) * Math.max(0, L.位(s).p[2] - 1.4 - 法[2]) : 0;
      q(s => [符 * x0, .15 + 沈(s)], s => [符 * (x0 + 1.2), .02 + 沈(s)], 色.草); q(s => [符 * (x0 + 1.2), .02 + 沈(s)], s => [符 * (x0 + 3.4 + 底(s) * 1.6), -1.4 - 底(s)], 色.草); return e;
    };
    f.push(...端(l, 1, S.歩左 || 0), ...端(r, -1, S.歩右 || 0)); const 両 = 双 && l > 6;
    伸ばす(B, 標, f, 0, l + 1, 両 ? 1 : 0);
    const 新 = /北行|外周|駅前/.test(k) ? '新' : '旧'; 灯を置く(L, 8, L.L - 8, [l + .6, .15], -1, 新, 10, S.左口); if (両) 灯を置く(L, 8, L.L - 8, [-r - .6, .15], 1, 新);
  }
  // 取付部の高欄のコンクリート: 5mごとの継ぎ目、打ち放しのむら、天端からの雨だれ(カルバートの部品の高欄と並ぶ所)
  let 壁材メ = null; const 壁材 = () => { if (壁材メ) return 壁材メ; const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'); let r = 23; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; g.fillStyle = '#bab8b1'; g.fillRect(0, 0, 1024, 128);
    for (let i = 0; i < 150; i++) { const x = rnd() * 1024, y = rnd() * 128, w = 20 + rnd() * 70, h = 8 + rnd() * 26, 明 = rnd() < .5; for (const o of [-1024, 0, 1024]) { const q = g.createRadialGradient(0, 0, 0, 0, 0, 1), z = 明 ? '225,223,215' : '140,138,132'; q.addColorStop(0, `rgba(${z},.16)`); q.addColorStop(1, `rgba(${z},0)`); g.save(); g.translate(x + o, y); g.scale(w, h); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); } }
    for (let i = 0; i < 170; i++) { const x = rnd() * 1024, l = 15 + rnd() * rnd() * 110, q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, `rgba(78,76,70,${.10 + rnd() * .16})`); q.addColorStop(1, 'rgba(78,76,70,0)'); g.fillStyle = q; g.fillRect(x, 0, 1 + rnd() * 4, l); }
    for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() < .5 ? 'rgba(90,88,84,.12)' : 'rgba(235,233,226,.12)'; g.fillRect(rnd() * 1024, rnd() * 128, 1, 1); }
    for (let i = 0; i < 3; i++) { const x = (i + .5) * 1024 / 3; g.fillStyle = 'rgba(48,47,45,.75)'; g.fillRect(x, 0, 1.6, 128); g.fillStyle = 'rgba(80,78,74,.18)'; g.fillRect(x - 4, 0, 10, 128); } g.fillStyle = 'rgba(70,68,64,.35)'; g.fillRect(0, 122, 1024, 6);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 軽量 ? 4 : 8; 壁材メ = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, lightMap: 灯図, lightMapIntensity: 0 }); 捨て.push(t, 壁材メ); return 壁材メ; };
  // ===== 高架橋(夢洲北・南)
  function 高架(k, S) {
    const L = 路[k], B = 塊を(塊名(k)), w = S.左右[0], 桁 = S.桁色 === '赤' ? 色.桁赤 : 色.桁青, [b0, b1] = S.橋, 標 = L.間(0, L.L, [b0, b1]), f = [], 外面 = [], 抜 = 除く桁.includes(k), 白地 = [1, 1, 1];
    f.push(...車線の面(w - .45, .75, 2, false), [[.75, 0], [-.75, 0], 色.舗装地, 0], ...車線の面(-.75, -w + .45, 2, true));
    for (const 符 of [1, -1]) { const q = (a, b, c) => f.push(符 > 0 ? [b, a, c] : [a, b, c]); q([符 * (w - .45), 0], [符 * (w - .3), 1], 色.コンクリ); 外面.push(...[[[符 * (w - .3), 1], [符 * w, 1]], [[符 * w, 1], [符 * w, -.5]]].map(([a, b]) => 符 > 0 ? [b, a, 抜 ? 白地 : 色.橋白, 抜 ? 0 : 7] : [a, b, 抜 ? 白地 : 色.橋白, 抜 ? 0 : 7])); }
    伸ばす(B, 標, f, 0, 0, 1); const O = 抜 ? new 箱() : B; for (const [a, b] of 抜 ? [[0, b0], [b1, L.L]] : [[0, L.L]]) 伸ばす(O, L.間(a, b, [b0, b1].filter(s => s > a && s < b)), 外面, 0, 0, 1); if (抜) { const v0 = 1 - PAD / (RH * 8), v1 = 1 - (RH - PAD) / (RH * 8); for (let i = 1; i < O.u.length; i += 2) O.u[i] = Math.min(.98, Math.max(.02, (O.u[i] - v1) / (v0 - v1))); O.メッシュ(壁材(), '取付部の高欄'); } // 除く桁: 橋の区間の桁、高欄の外側、橋脚、b0側の橋台を出さない(別の部品が作る時)
    for (const 符 of [1, -1]) 柵を(標, () => [符 * (w - .15), 1], 1.05, 色.高欄柵, 1, 1);
    if (!抜) { const 橋 = L.間(b0, b1), g = []; // 水色の鋼桁: 張り出し、腹板、底
    for (const 符 of [1, -1]) { const q = (a, b, c) => g.push(符 > 0 ? [b, a, c, 7, 0, 2] : [a, b, c, 7, 0, 2]); q([符 * w, -.5], [符 * (w - 2.6), -.75], 桁); q([符 * (w - 2.6), -.75], [符 * (w - 3.4), -2.5], 桁); }
    g.push([[-(w - 3.4), -2.5], [w - 3.4, -2.5], 桁, 7, 0, 2]); 伸ばす(B, 橋, g);
    if (!軽量) for (let s = b0 + 3; s < b1 - 2; s += 4) { const q = L.位(s); for (const 符 of [1, -1]) { const P = (d, z) => [q.p[0] + q.n[0] * d * 符, q.p[2] + z, -(q.p[1] + q.n[1] * d * 符)], a = P(w - .1, -.5), b = P(w - 2.6, -.75), c = P(w - 2.75, -1.35); B.面([a, b, c], 桁); B.面([c, b, a], 桁); } } }
    for (const [a, b, 面] of [[0, b0, 0], [b1, L.L, 1]]) { // 取付部の擁壁
      const h = L.間(a, b), z = s => -Math.max(.4, L.位(s).p[2] - 5.0);
      const e = []; if (!除く擁壁.includes(k + '左')) e.push([s => [w, z(s)], [w, -.5], 色.コンクリ, 7, 0, 2]); if (!除く擁壁.includes(k + '右')) e.push([[-w, -.5], s => [-w, z(s)], 色.コンクリ, 7, 0, 2]); 伸ばす(B, h, e);
    }
    for (const s of 抜 ? [] : 除く擁壁.includes(k + '左') ? [b0] : [b0, b1]) { const q = L.位(s), P = (d, z) => [q.p[0] + q.n[0] * d, z, -(q.p[1] + q.n[1] * d)], y = q.p[2] - .4; const Q = [P(w, 4.6), P(-w, 4.6), P(-w, y), P(w, y)]; B.面(Q, 色.コンクリ); B.面(Q.reverse(), 色.コンクリ); }
    if (!抜) for (const x of S.脚) { if (x.外形) { 壁脚(B, L, x); continue; } const q = L.位(b0 + x), 角 = Math.atan2(q.n[1], q.n[0]), y = q.p[2] - 2.5; 柱(B, q.p[0], q.p[1], 4.4, y - 1.5, 4.5, 2.2, 角, 色.コンクリ); 柱(B, q.p[0], q.p[1], y - 1.5, y, 9, 2.4, 角, 色.コンクリ); }
    灯を置く(L, 8, L.L - 6, [w - .15, 1], -1, '新', 9); 灯を置く(L, 8, L.L - 6, [-w + .15, 1], 1, '新', 9);
  }
  // 地図の外形どおりの壁の橋脚と、桁との間の支承
  function 壁脚(B, L, o) {
    let K = o.外形; if (K.reduce((a, p, i) => { const q = K[(i + 1) % 4]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) K = K.slice().reverse();
    B.面(K.map(p => [p[0], o.天, -p[1]]), 色.コンクリ); K.forEach((p, i) => { const q = K[(i + 1) % 4]; B.面([[p[0], 4.4, -p[1]], [q[0], 4.4, -q[1]], [q[0], o.天, -q[1]], [p[0], o.天, -p[1]]], 色.コンクリ); });
    const c = [0, 1].map(i => K.reduce((a, p) => a + p[i], 0) / 4); let m = L.p[0]; for (const p of L.p) if (Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(m[0] - c[0], m[1] - c[1])) m = p;
    const e = K.map((p, i) => [K[(i + 1) % 4][0] - p[0], K[(i + 1) % 4][1] - p[1]]).sort((a, b) => Math.hypot(...b) - Math.hypot(...a))[0], h = Math.hypot(...e); for (const v of [-3.2, 3.2]) 柱(B, c[0] + e[0] / h * v, c[1] + e[1] / h * v, o.天, m[2] - 2.45, 1.4, 1.4, Math.atan2(e[1], e[0]), 色.橋影);
  }
  // ===== 本線と夢舞大橋
  function 本線(k, S) {
    const L = 路[k], B = 塊を('橋'), C = S.中央, 標 = L.間(0, L.L, [C - 439, C - 397, C - 375, C - 275, C - 205, C - 190, C - 165, C - 150, C, C + 150, C + 165, C + 190, C + 205, C + 275, C + 312, C + 334, C + 439]);
    const ab = s => Math.abs(s - C), 滑 = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const r = 10.95; // 車道の外端
    const 線面 = (減) => [...車線の面(r, .45, 3, false, 減), ...車線の面(-.45, -r, 3, true, 減)];
    // 桁の継ぎ目の前後は減速を促す破線
    for (const [a, b, d] of [[0, C - 275, 1], [C - 275, C - 140, 1], [C - 140, C + 140, 0], [C + 140, C + 300, 1], [C + 300, L.L, 0]]) 伸ばす(B, L.間(Math.max(0, a), Math.min(L.L, b)), 線面(d), 0, 0, 1);
    伸ばす(B, 標, [[[.45, 0], [.2, .55], 色.中央柵], [[.2, .55], [-.2, .55], 色.中央柵], [[-.2, .55], [-.45, 0], 色.中央柵]], 0, 0, 1); 柵を(標, () => [0, .55], .5, 色.中央柵, 1);
    // 橋の部分: 主構の帯、歩道、側面、桁
    const 外 = s => { const x = ab(s); return x > 205 ? 16 : 16 + 3.2 * (1 - 滑(x, 165, 200)); }, 内 = s => { const x = ab(s); return x > 205 ? 11.6 : 11.6 + 2.7 * (1 - 滑(x, 150, 175)); };
    const 橋 = L.間(Math.max(0, C - 397), C + 334, [C - 275, C - 205, C - 190, C - 180, C - 165, C - 150, C, C + 150, C + 165, C + 180, C + 190, C + 205, C + 275]), f = [], g = [];
    const 深 = s => ab(s) < 205 ? 3 : 2.4;
    for (const v of [1, -1]) {
      const q = (T, a, b, c, l = 1) => T.push(v > 0 ? [b, a, c, 7, 0, l] : [a, b, c, 7, 0, l]);
      q(f, [v * r, 0], [v * (r + .2), .25], 色.コンクリ); q(f, [v * (r + .2), .25], s => [v * 内(s), .25], 色.橋影); q(f, s => [v * 内(s), .2], s => [v * (外(s) - .3), .2], 色.緑歩道);
      q(f, s => [v * (外(s) - .3), .3], s => [v * 外(s), .3], 色.帯緑); q(f, s => [v * 外(s), .3], s => [v * 外(s), -.35], 色.帯緑, 0); q(g, s => [v * 外(s), -.35], s => [v * (外(s) - .6), -1.0], 色.橋白, 2); q(g, s => [v * (外(s) - .6), -1.0], s => [v * (外(s) - 4.5), -深(s)], 色.橋影, 2);
      柵を(橋, s => [v * (外(s) - .15), .3], 1.1); 柵を(橋, s => [v * (r + .25), .25], .75, 色.中央柵, 1);
    }
    g.push([s => [-(外(s) - 4.5), -深(s)], s => [外(s) - 4.5, -深(s)], 色.橋影, 7, 0, 2]); 伸ばす(B, 橋, f, 0, 0, 1); 伸ばす(B, 橋, g);
    // 歩道なしの区間の地覆と、盛土部の擁壁
    for (const [a, b] of [[0, C - 397], [C + 334, L.L]]) { const h = L.間(a, b, [C - 439, C + 439, C + 525, C + 535, C + 545]), e = []; for (const v of [1, -1]) { const q = (p, t, c) => e.push(v > 0 ? [t, p, c] : [p, t, c]); const 縁 = s => .15 + .65 * (1 - 滑(s - C, 525, 545)); q([v * r, 0], s => [v * (r + .15), 縁(s)], 色.コンクリ); q(s => [v * (r + .15), 縁(s)], s => [v * (r + .5), 縁(s)], 色.橋白); q(s => [v * (r + .5), 縁(s)], s => [v * (r + .5), Math.min(-.5, (ab(s) > 438 ? 4.8 : 7.6) - L.位(s).p[2])], 色.コンクリ); } 伸ばす(B, h, e, 0, 0, 1); }
    { const h = L.間(C - 439, C - 397), h2 = L.間(C + 334, C + 439), 裏 = [[[-r - .5, -2], [r + .5, -2], 色.橋影, 7, 0, 2]]; 伸ばす(B, h, 裏); 伸ばす(B, h2, 裏); }
    // 橋脚と取付部の歩道スロープ
    const 脚 = (x, 広, 細) => { const q = L.位(C + x), 角 = Math.atan2(q.n[1], q.n[0]), y = q.p[2] - 2.4, G = x < 0 ? 4.6 : 5.2, 水 = Math.abs(x) < 250 ? -4 : G; if (細) { for (const v of [-8.5, 8.5]) { const X = q.p[0] + q.n[0] * v, Y = q.p[1] + q.n[1] * v; 柱(B, X, Y, 水, y, 2.2, 2.2, 角, 色.橋影); } return; } 柱(B, q.p[0], q.p[1], 水, y - 2, 広 * .6, 2.6, 角, 色.コンクリ); 柱(B, q.p[0], q.p[1], y - 2, y, 広, 2.8, 角, 色.コンクリ); };
    for (const x of [-385, -329, -275, 275, 357]) 脚(x, Math.abs(x) > 390 ? 20 : 25); 脚(-245, 0, 1); 脚(245, 0, 1);
    for (const x of [-439, 439]) { const q = L.位(C + x), P = (d, y) => [q.p[0] + q.n[0] * d, y, -(q.p[1] + q.n[1] * d)], Q = [P(11.4, 4.6), P(-11.4, 4.6), P(-11.4, q.p[2] - .3), P(11.4, q.p[2] - .3)]; B.面(Q, 色.コンクリ); B.面(Q.slice().reverse(), 色.コンクリ); }
    if (!除く.has('歩道スロープ')) for (const [x0, x1, 向] of [[-397, -478, -1], [334, 453, 1]]) for (const v of [1, -1]) {
      const a = C + x0 - 向 * 22, b = Math.min(L.L - 1, Math.max(1, C + x1)), lo = Math.min(a, b), hi = Math.max(a, b), t = s => 滑(Math.abs(s - a), 0, 24), u = s => Math.min(1, Math.max(0, (Math.abs(s - a) - 20) / (Math.abs(b - a) - 20)));
      const h0 = L.位(C + x0).p[2] + .2, z = s => (h0 + (5.4 - h0) * u(s)) - L.位(s).p[2], d = s => 14 + 7.2 * t(s), h = L.間(lo, hi, [...Array(12)].map((_, i) => lo + (hi - lo) * i / 11)), e = [];
      e.push([s => [v * d(s) + 1.7, z(s)], s => [v * d(s) - 1.7, z(s)], 色.緑歩道, 7, 0, 1], [s => [v * d(s) + 1.7, z(s) - .7], s => [v * d(s) + 1.7, z(s)], 色.帯緑, 7, 0, 2], [s => [v * d(s) - 1.7, z(s)], s => [v * d(s) - 1.7, z(s) - .7], 色.帯緑, 7, 0, 2], [s => [v * d(s) - 1.7, z(s) - .7], s => [v * d(s) + 1.7, z(s) - .7], 色.橋影, 7, 0, 2]);
      伸ばす(B, h, e); 柵を(h, s => [v * d(s) + 1.7, z(s)], 1.1, 色.帯緑); 柵を(h, s => [v * d(s) - 1.7, z(s)], 1.1, 色.帯緑);
      for (let i = 1; i < 5; i++) { const s = a + (b - a) * (i / 5.5 + .12), q = L.位(s), y = q.p[2] + z(s) - .7; if (y > 6) 柱(B, q.p[0] + q.n[0] * v * d(s), q.p[1] + q.n[1] * v * d(s), 4.6, y, .7, .7, 0, 色.橋影); }
    }
    灯を置く(L, 4, L.L - 8, s => [r + .5, .3], -1, '橋'); 灯を置く(L, 4, L.L - 8, s => [-r - .5, .3], 1, '橋');
    主橋(B, L, C);
  }
  function 主橋(B, L, C) {
    const o = L.位(C), h = Math.hypot(...o.n), n = [o.n[0] / h, o.n[1] / h], t = [n[1], -n[0]]; // n=左(西), t=舞洲向き
    const P = (x, d, y) => { const q = L.位(C + x), k = Math.hypot(...q.n); return [q.p[0] + q.n[0] / k * d, y, -(q.p[1] + q.n[1] / k * d)]; }, 横 = [n[0], 0, -n[1]], 面高 = x => L.位(C + x).p[2];
    const 補 = T => x => { x = Math.abs(x); let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; const [a, b] = [T[i], T[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
    // 一般図の読み取り: 中央からの距離 -> 高さ(T.P.)。上の弧は中心線、下の弧は台船の中央から立ち上がり桁を貫いて合流
    const 上 = x => { x = Math.abs(x); const a = 149, z0 = 25.6, z1 = 57.4; const u = x / a; return z0 + (z1 - z0) * (1 - Math.pow(u, 1.92)); };
    const 下T = [[51, 50.2], [71, 45.4], [95, 37.6], [108, 32.6], [118, 27.6], [127, 18.6], [138, 6.2]], 下 = 補(下T), D0 = 13.0, rib = 軽量 ? 16 : 28;
    for (const v of [1, -1]) {
      const d = v * D0; let a = null;
      for (let i = 0; i <= rib; i++) { const x = -149 + 298 * i / rib, q = P(x, d, 上(x)); if (a) 棒(B, a, q, 1.7, 2.6, 色.橋白, 横); a = q; }
      for (const e of [-1, 1]) {
        for (let i = 1; i < 下T.length; i++) 棒(B, P(e * 下T[i - 1][0], d, 下T[i - 1][1] + 0), P(e * 下T[i][0], d, 下T[i][1]), 1.6, 2.4, 色.橋白, 横);
        // 台船の上の柱と斜材
        for (const x of [118.5, 140, 161]) 棒(B, P(e * x, d, 2.6), P(e * x, d, 面高(e * x) - 1), 2, x === 140 ? 2.6 : 3.2, 色.橋白, 横);
        棒(B, P(e * 142, d, 5), P(e * 174, d, 17.6), 1.6, 2.6, 色.橋白, 横); 棒(B, P(e * 174, d, 17.6), P(e * 203, d, 面高(203) - 2.2), 1.6, 2.4, 色.橋白, 横);
        for (const x of [118.5, 161]) if (v > 0) 棒(B, P(e * x, D0, 14), P(e * x, -D0, 14), 1.8, 1.8, 色.橋白, [t[0], 0, -t[1]]);
      }
      for (let i = -5; i <= 5; i++) { const x = i * 23.7, y = 上(x) - 1; if (Math.abs(x) < 125) 棒(B, P(x, d, 面高(x)), P(x, d, y), 1.5, 1.7, 色.橋白, 横); }
    }
    // 上の横つなぎ: 11.85mごとの横材と、中央へ向かうK形の斜材
    const m = 9; for (let i = -m; i <= m; i++) { const x = i * 11.85, y = 上(x) + .2; 棒(B, P(x, D0, y), P(x, -D0, y), 1, 1.1, 色.橋白, [t[0], 0, -t[1]]); if (i < m) { const s = i < 0 ? 1 : 0, a = i + s, b = i + 1 - s, X = a * 11.85, Y = b * 11.85; for (const v of [1, -1]) 棒(B, P(X, 0, 上(X)), P(Y, v * D0, 上(Y)), .8, .8, 色.橋白, [t[0], 0, -t[1]]); } }
    for (const e of [-1, 1]) {
      // 台船 58×58×8m、角丸
      const K = [], R = 14; for (let c = 0; c < 4; c++) for (let j = 0; j <= 4; j++) { const w = (c + j / 4) * Math.PI / 2, x = Math.cos(w), y = Math.sin(w); K.push([e * 140 + Math.sign(Math.round(Math.cos(w + (j === 4 ? -.01 : .01)) * 1e3)) * (29 - R) + x * R, Math.sign(Math.round(Math.sin(w + (j === 4 ? -.01 : .01)) * 1e3)) * (29 - R) + y * R]); }
      const Q = (k, y) => P(k[0], k[1], y); const 上面 = K.map(k => Q(k, 3)), u = new THREE.Vector3(); let 向 = 0; for (let i = 0; i < K.length; i++) { const a = 上面[i], b = 上面[(i + 1) % K.length]; 向 += a[0] * b[2] - b[0] * a[2]; }
      if (向 > 0) K.reverse(); B.面(K.map(k => Q(k, 3)), 色.台);
      for (let i = 0; i < K.length; i++) { const a = K[i], b = K[(i + 1) % K.length]; B.面([Q(a, .7), Q(b, .7), Q(b, 3), Q(a, 3)], 色.橋影); B.面([Q(a, -1), Q(b, -1), Q(b, .7), Q(a, .7)], 色.黒); }
      // 反力壁(中央から190.5m)
      for (const v of [1, -1]) { const q = P(e * 190.5, v * 23.6, 0), 角 = Math.atan2(t[1], t[0]); 柱(B, q[0], -q[2], -4, 4.2, 20, 11, 角, 色.台); 柱(B, q[0], -q[2], 4.2, 27, 9, 6.4, 角, 色.橋白); const w = P(e * 190.5, v * 18.6, 0); 柱(B, w[0], -w[2], 面高(190) - 4.4, 面高(190) - .4, 5, 4.6, 角, 色.橋影); }
      // 緩衝桁との継ぎ目の印
    }
  }
  // ===== 夢咲トンネル
  function トンネル(k, S) {
    const L = 路[k], B = 塊を('南'), [m0, m1] = S.坑口, 半 = s => { const T = S.半間隔.filter(q => S.寄せた || q[0] >= 160); if (s <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (s <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };
    const w = 3.9, 明 = 除く.has('咲洲取付') ? [[0, m0]] : [[0, m0], [m1, L.L]];
    const 路面 = (T) => { for (const v of [1, -1]) { const q = [s => [v * 半(s) + w, 0], s => [v * 半(s) + 3.25, 0], s => [v * 半(s), 0], s => [v * 半(s) - 3.25, 0], s => [v * 半(s) - w, 0]], 逆 = v < 0; T.push([q[0], q[1], 色.舗装地, 0], [q[1], q[2], 色.舗装地, 逆 ? 3 : 2, 逆], [q[2], q[3], 色.舗装地, 逆 ? 2 : 3, 逆], [q[3], q[4], 色.舗装地, 0]); } };
    明.forEach(([a, b], i) => {
      const 標 = L.間(a, b, [...[...Array(24)].map((_, j) => a + (b - a) * j / 24), ...(i ? [] : [S.左壁始 - .4, S.左壁始])]), f = [], 地 = i ? 4.6 : 11, 天0 = s => Math.max(.9, 地 - L.位(s).p[2]), 天 = 天0, 中 = s => Math.max(.3, 半(s) - w), 中高 = s => .2 + .1 * 滑3((s - a) / 200); 路面(f);
      for (const v of [1, -1]) { const q = (p, t, c, l = 1) => f.push(v > 0 ? [t, p, c, 7, 0, l] : [p, t, c, 7, 0, l]), e = s => 半(s) + w, 出 = (s, d) => v < 0 && !i && S.寄せた ? 1 + (d - 1) * Math.max(.05, 滑3((s - 25) / 60)) : d, 天 = s => v > 0 && !i && s < S.左壁始 ? .27 : 天0(s); q(s => [v * e(s), 0], s => [v * e(s), .25], 色.縁石); q(s => [v * e(s), .25], s => [v * (e(s) + 1), .25], 色.歩道); q(s => [v * (e(s) + 1), .25], s => [v * (e(s) + 出(s, 1.5)), 天(s)], 色.壁); q(s => [v * (e(s) + 出(s, 1.5)), 天(s)], s => [v * (e(s) + 出(s, 2.1)), 天(s)], 色.白); q(s => [v * (e(s) + 出(s, 2.1)), 天(s)], s => [v * (e(s) + 出(s, 2.1)), 天(s) - .5], 色.壁, 2); q(s => [v * (e(s) + 出(s, 2.1)), 天(s) - .5], s => [v * (e(s) + 出(s, 7)), 天(s) - .6], 色.草, 2); q(s => [v * (e(s) + 出(s, 7)), 天(s) - .6], s => [v * (e(s) + 出(s, 13)), 天(s) - 2.2], 色.草, 2); }
      f.push([s => [中(s), 0], s => [中(s), .3], 色.縁石], [s => [中(s), .3], s => [-中(s), .3], 色.コンクリ], [s => [-中(s), .3], s => [-中(s), 0], 色.縁石]);
      伸ばす(B, 標, f, 0, 0, 1); for (const v of [1, -1]) 柵を(標, s => [v * (中(s) - .15), .3], .9, 色.柵, 1);
      if (!軽量) for (let s = Math.max(a + 4, S.左壁始 + 10); s < b - 3 && !i; s += 11) for (const v of [1, -1]) for (let j = 0; j < 3; j++) { // 壁の縦の帯
        const q = L.位(s + j * .9), q2 = L.位(s + j * .9 + .4), H = 天(s) - .6, e = 半(s) + w; if (H < 2) continue; const X = (q, d, z) => [q.p[0] + q.n[0] * d, q.p[2] + z, -(q.p[1] + q.n[1] * d)], o = .06, 幅 = z => v * (e + 1 + .5 * (z - .25) / (天(s) - .25) - o), A = [X(q, 幅(.5), .5), X(q2, 幅(.5), .5), X(q2, 幅(H), H), X(q, 幅(H), H)]; B.面(v > 0 ? A : A.reverse(), 色.黒, s / 灯の間隔, 灯v(1, 12)); }
      灯を置く(L, a + 10, b - 6, s => [中(s) * .5, .3], -1, '旧'); 灯を置く(L, a + 10, b - 6, s => [-中(s) * .5, .3], 1, '旧');
      // 坑口の正面
      const s = i ? m1 : m0, q = L.位(s), 半s = 半(s), P = (d, z) => [q.p[0] + q.n[0] * d, q.p[2] + z, -(q.p[1] + q.n[1] * d)], H = 天(s), 外 = 半s + w + 1.5, 口 = 5.0, F = (a, b, z0, z1, c = 色.壁) => { const A = [P(a, z0), P(b, z0), P(b, z1), P(a, z1)]; B.面(i ? A.reverse() : A, c, .5, 灯v(1, 6)); };
      F(外, -外, 口, H); F(外, 半s + w + .2, 0, 口); F(半s - w - .2, -半s + w + .2, 0, 口); F(-半s - w - .2, -外, 0, 口);
      { const z = 口 + .7, A = [[半s + 2.6, z], [半s - 2.6, z], [半s - 2.6, z + 1.2], [半s + 2.6, z + 1.2]].map(([d, y]) => { const x = P(d, y), g = L.位(s + (i ? .3 : -.3)); return [x[0] + g.p[0] - q.p[0], x[1], x[2] - (g.p[1] - q.p[1])]; }); if (!i) B.面(A, 色.白, .5, 灯v(1, 6)); }
      if (!i) { const U = L.位(s + 30), 角 = Math.atan2(q.n[1], q.n[0]); 柱(B, U.p[0] - U.n[0] * 15, U.p[1] - U.n[1] * 15, 10.4, 15.5, 7, 6, 角, 色.壁); }
    });
    if (S.上の地面 && !除く.has('坑口の上の地面')) { // 坑口の上から側道までの地面
      const V = S.上の地面.map(p => new THREE.Vector2(p[0], p[1])), F = THREE.ShapeUtils.triangulateShape(V, []), z = 10.92, 表 = THREE.ShapeUtils.area(V) > 0; for (const f of F) { const [a, b, c] = f.map(i => V[i]); B.面(((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0 ? f : f.slice().reverse()).map(i => [V[i].x, z, -V[i].y]), 色.草); }
      V.forEach((a, i) => { const b = V[(i + 1) % V.length]; if (Math.hypot(a.x - b.x, a.y - b.y) > 14) { const Q = [[a.x, z, -a.y], [b.x, z, -b.y], [b.x, z - 3.2, -b.y], [a.x, z - 3.2, -a.y]]; B.面(表 ? Q.reverse() : Q, 色.草); } });
    }
    // 坑内(夢洲側の箱形部から咲洲側まで)
    const 境 = Math.min(m1, m0 + 160), T = []; 路面(T); for (const v of [1, -1]) T.push([s => [v * 半(s) + w + .2, 0], s => [v * 半(s) + w, 0], 色.白], [s => [v * 半(s) - w, 0], s => [v * 半(s) - w - .2, 0], 色.白]); T.forEach(x => x[5] = 3);
    for (const v of [1, -1]) { const h = 5.0, e = w + .2, A = s => v * 半(s) + e, E = s => v * 半(s) - e; T.push([s => [A(s), h], s => [A(s), 0], 色.坑内, 7, 0, 3], [s => [E(s), 0], s => [E(s), h], 色.坑内, 7, 0, 3], [s => [E(s), h], s => [A(s), h], 色.壁, 7, 0, 3]); }
    伸ばす(坑, L.間(m0, 境), T, 0, 0, 3); 伸ばす(坑奥, L.間(境, m1), T, 0, 0, 3);
    for (let s = m0 + 4; s < m1; s += s < m0 + 120 || s > m1 - 120 ? 5 : 10) { const q = L.位(s); for (const v of [1, -1]) for (const g of [-1, 1]) { const d = v * 半(s) + g * 3.4; { const X = (a, z) => { const o = L.位(Math.min(m1, s + a)); return [o.p[0] + o.n[0] * (d + z), o.p[2] + 4.9, -(o.p[1] + o.n[1] * (d + z))]; }; (s < 境 ? 坑 : 坑奥).面([X(0, -.18), X(0, .18), X(1.6, .18), X(1.6, -.18)], [1, 1, 1], .125, 灯v(3, 0)); } } }
    for (const [s, 裏] of [[m0, 0], [m1, 1]]) { const q = L.位(s); for (const v of [1, -1]) { const P = (d, z) => [q.p[0] + q.n[0] * d, q.p[2] + z, -(q.p[1] + q.n[1] * d)], a = v * 半(s) + w + .2, b = v * 半(s) - w - .2, A = [P(a, 0), P(b, 0), P(b, 5), P(a, 5)]; 蓋.面(裏 ? A.reverse() : A, 色.黒); } }
  }
  function 坑内か(p) { // カメラが箱形の坑内にあるか。trueの間は組み込み先の海と地面を隠す
    const L = 路.トンネル, S = D.区間.トンネル; if (!L || (!高 && p.y > 12) || 除く.has('トンネル')) return false; let b = 1e9, bs = 0; for (let i = 0; i < L.p.length; i++) { const d = Math.hypot(L.p[i][0] - p.x, L.p[i][1] + p.z); if (d < b) { b = d; bs = i; } }
    for (const i of [bs - 1, bs]) { if (i < 0 || i >= L.p.length - 1) continue; const a = L.p[i], c = L.p[i + 1], m = L.s[i + 1] - L.s[i], tx = (c[0] - a[0]) / m, ty = (c[1] - a[1]) / m, u = (p.x - a[0]) * tx + (-p.z - a[1]) * ty, w = Math.abs(-(p.x - a[0]) * ty + (-p.z - a[1]) * tx), s = L.s[i] + u; if (u > -.5 && u < m + .5 && w < 16 && s > S.坑口[0] && s < S.坑口[1]) { const q = L.位(s).p, y = 高 ? 高(...q) : q[2]; return p.y > y - 1 && p.y < y + 5.2; } } return false;
  }
  function 滑3(t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }

  // ===== 組み立て
  for (const [k, S] of Object.entries(D.区間)) if (!除く.has(k)) (S.型 === '本線' ? 本線 : S.型 === '高架' ? 高架 : S.型 === 'トンネル' ? トンネル : 地上)(k, S);
  for (const J of D.交差点) {
    if (除く.has(J.id)) continue; const B = 塊を(塊名(J.id)), v = 1 - (PAD + RH * .5) / (RH * 8), l = 灯v(1, 0), N = [0, 1, 0];
    const K = J.点.map(p => B.v(p[0], p[2] - .02, -p[1], N, 色.舗装地, p[0] / 15, v, .5, l)); for (const t of J.面) B.i.push(K[t[0]], K[t[1]], K[t[2]]);
  }
  // 停止線・横断歩道(地図に載る交差点だけ)と信号
  const 札 = new 箱(); const 塗 = (L, s0, s1, a, b) => { const p = L.位(s0), q = L.位(s1), X = (o, d) => [o.p[0] + o.n[0] * d, o.p[2] + .03, -(o.p[1] + o.n[1] * d)]; 札.面([X(p, a), X(p, b), X(q, b), X(q, a)], 色.白, s0 / 灯の間隔, 灯v(1, 7)); };
  const 流入 = (k, e) => { const S = D.区間[k], [l, r] = S.左右, 双 = S.車線[1] > 0; if (e) return 双 ? [l - .6, .3] : [l - .6, -r + .4]; return 双 ? [-.3, -r + .6] : null; };
  for (const J of D.交差点) if (J.信号 && !除く.has(J.id)) for (const [k, e] of J.口) {
    const L = 路[k], S = D.区間[k]; if (!L || 除く.has(k) || /側道/.test(k)) continue; const f = 流入(k, e), at = x => e ? L.L - x : x;
    if (f) 塗(L, Math.min(at(6.5), at(6.05)), Math.max(at(6.5), at(6.05)), f[0], f[1]);
    if (/横断北|幹線..2|本線/.test(k)) for (let d = S.左右[0] - .8; d > -S.左右[1] + .8; d -= .9) 塗(L, Math.min(at(1), at(5)), Math.max(at(1), at(5)), d, d - .45);
    if (f) { const q = L.位(at(7)), d = e ? S.左右[0] + .9 : -S.左右[1] - .9, n = Math.hypot(...q.n), g = e ? 1 : -1; 信号.push({ x: q.p[0] + q.n[0] * d, y: q.p[2], z: -(q.p[1] + q.n[1] * d), 角: Math.atan2(q.n[1] / n * -g, q.n[0] / n * -g), 組: /幹線|本線/.test(k) ? 0 : 1 }); }
  }
  // 案内標識: 文字は判読できた資料がないため無地の青板。位置は会期直前の車載写真にある北高架の分岐手前
  const 標識 = (k, s, d, 向) => { const L = 路[k]; if (!L || 除く.has(k)) return; const q = L.位(s), B = 塊を(塊名(k)), n = Math.hypot(...q.n), h = [q.n[0] / n, q.n[1] / n], X = (a, z, f = 0) => [q.p[0] + h[0] * (d + a) + h[1] * f * 向, q.p[2] + z, -(q.p[1] + h[1] * (d + a) - h[0] * f * 向)], b = X(0, 0); 柱(B, b[0], -b[2], b[1], b[1] + 7, .3, .3, 0, 色.黒);
    const g = -Math.sign(d); 棒(B, X(0, 6.4), X(g * 5.2, 6.4), .16, .16, 色.黒, [h[1], 0, h[0]]); const Q = [X(g * 1.6, 5.2, -.15), X(g * 5.4, 5.2, -.15), X(g * 5.4, 7.4, -.15), X(g * 1.6, 7.4, -.15)]; const F = (g * 向 > 0) ? Q.reverse() : Q; B.面(F, 色.青板, .5, 灯v(1, 9)); B.面(F.slice().reverse(), 色.コンクリ); };
  標識('本線', 62, -11.9, -1); 標識('幹線北行2', 路['幹線北行2'] ? 路['幹線北行2'].L - 60 : 0, 7.6, 1);

  if (設定.掘割の蓋) { // 上から見た時だけ効く、色の無い面。先に描き、後から描く平らな地面を抜く
    const 面高 = 10.66, 帯 = (L, a, b, 左, 右) => { const q = L.間(a, b); for (let i = 1; i < q.length; i++) { const X = (o, d) => [o.p[0] + o.n[0] * d, 面高, -(o.p[1] + o.n[1] * d)], [a0, a1] = [q[i - 1], q[i]]; 蓋.面([X(a0, 左(a0.s)), X(a0, -右(a0.s)), X(a1, -右(a1.s)), X(a1, 左(a1.s))], 色.黒); } };
    if (!除く.has('トンネル')) { const S = D.区間.トンネル, w = s => 半値(S, s) + 6; 帯(路.トンネル, 0, S.坑口[0], w, S.寄せた ? s => 半値(S, s) + 4.9 + 1.1 * Math.max(.05, 滑3((s - 25) / 60)) : w); }
    if (!除く.has('坑口側道')) 帯(路.坑口側道, 0, 110, () => 5.4, () => 4.8);
    for (const J of D.交差点) if (J.id === 'J側道分岐' && !除く.has(J.id)) for (const t of J.面) 蓋.面(t.map(i => [J.点[i][0], 面高, -J.点[i][1]]), 色.黒);
  }
  for (const 列 of [灯, 信号]) { if (残す) { const x = 列.filter(o => 残す(o.x, -o.z)); 列.length = 0; 列.push(...x); } if (高) for (const o of 列) o.y = 高(o.x, -o.z, o.y); }
  const 個 = {}; for (const k in 塊) 個[k] = 塊[k].メッシュ(路材, '道路と橋_' + k);
  const 坑メ = 坑.メッシュ(坑材, '夢咲トンネル_坑内');
  const 坑奥メ = 坑奥.メッシュ(坑材, '夢咲トンネル_坑内の奥'); if (坑奥メ) 坑奥メ.renderOrder = -10; // 海の下。中か、入口をのぞく低い位置からだけ描く
  if (坑メ) 坑メ.renderOrder = -10; const 蓋材 = new THREE.MeshBasicMaterial({ colorWrite: false, ...(設定.掘割の蓋 ? { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8 } : {}) }); 捨て.push(蓋材); const 蓋メ = 蓋.メッシュ(蓋材, '坑口の見えない蓋'); if (蓋メ) 蓋メ.renderOrder = -9;
  const 札材 = new THREE.MeshLambertMaterial({ map: 図, vertexColors: true, lightMap: 灯図, lightMapIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); 捨て.push(札材);
  // 柵の抜き模様
  const 柵材 = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.clearRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.save(); g.translate(0, 64); g.scale(2, 1); g.fillRect(0, 0, 64, 9); g.fillRect(0, 30, 64, 5); g.fillRect(0, 50, 64, 5); g.fillRect(0, 0, 6, 64); for (let i = 1; i < 6; i++) g.fillRect(i * 11, 0, 2, 64); g.restore(); /* 上半分: 高架の高欄の上の柵。2mごとの柱と細い縦の棒 */ g.fillRect(0, 0, 128, 3); g.fillRect(0, 58, 128, 2); g.fillRect(0, 0, 5, 64); for (let i = 1; i < 16; i++) g.fillRect(i * 8 + 1, 0, 1.3, 60); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; 捨て.push(t); const m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, lightMap: 灯図, lightMapIntensity: 0, alphaTest: .35, side: THREE.DoubleSide }); 捨て.push(m); return m; })();
  const 柵メ = 柵箱.メッシュ(柵材, '柵');

  // ===== 街路灯(繰り返し描画)
  const M = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V = new THREE.Vector3(), S3 = new THREE.Vector3(1, 1, 1), 上軸 = new THREE.Vector3(0, 1, 0);
  function 小形(作る) { const b = new 箱(); 作る(b); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.n), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(b.c), 3)); g.setIndex(b.i); 捨て.push(g); return g; }
  const 物材 = new THREE.MeshLambertMaterial({ vertexColors: true }); 捨て.push(物材);
  const 並べる = (g, 列, 名, 材 = 物材) => { if (!列.length) return null; const m = new THREE.InstancedMesh(g, 材, 列.length); 列.forEach((o, i) => { M.compose(V.set(o.x, o.y, o.z), Q4.setFromAxisAngle(上軸, o.角), S3.set(1, (o.高 || 10) / 10, 1)); m.setMatrixAt(i, M); }); S3.set(1, 1, 1); m.computeBoundingSphere(); m.name = 名; 群.add(m); return m; };
  const 銀 = col('#b4bbbd'), 焦 = col('#3a3634'); const 灯形 = (c, 腕) => 小形(b => { 柱(b, 0, 0, 0, 9.6, .17, .17, 0, c); 棒(b, [0, 9.5, 0], [腕, 10, 0], .1, .1, c, [0, 0, 1]); 柱(b, 腕 + .25, 0, 9.93, 10.08, .8, .3, 0, c); });
  並べる(灯形(焦, .7), 灯.filter(o => o.型 === '新'), '街路灯_新'); 並べる(灯形(銀, 1.8), 灯.filter(o => o.型 !== '新'), '街路灯_旧と橋');
  for (const o of 灯) { const a = o.型 === '新' ? .95 : 2.05; 光点.push([o.x + Math.cos(o.角) * a, o.y + (o.高 || 10) - .1, o.z - Math.sin(o.角) * a, 0]); }
  // 信号機
  const 信形 = 小形(b => { const c = col('#8a8f90'); 柱(b, 0, 0, 0, 6.2, .22, .22, 0, c); 棒(b, [0, 5.7, 0], [4.2, 5.9, 0], .13, .13, c, [0, 0, 1]); 柱(b, 3.6, 0, 5.4, 5.85, 1.35, .3, 0, col('#55585a')); }); 並べる(信形, 信号, '信号機');
  const 信光 = new Float32Array(信号.length * 3), 信色 = new Float32Array(信号.length * 3);

  // ===== 発光点(1回の描画): 灯具・坑内灯・信号・車の前後灯
  const 丸 = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, 'rgba(255,255,255,.75)'); r.addColorStop(.5, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); 捨て.push(t); return t; })();
  const 点材 = (大) => { const m = new THREE.PointsMaterial({ size: 大, map: 丸, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, opacity: 0, fog: false }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize = max(gl_PointSize, 2.2);\n#include <logdepthbuf_vertex>'); }; 捨て.push(m); return m; };
  const 点群 = (列, 大, 名) => { const g = new THREE.BufferGeometry(), p = new Float32Array(列.length * 3), c = new Float32Array(列.length * 3); 列.forEach((o, i) => { p.set(o.slice(0, 3), i * 3); c.set(o[3] === 2 ? [1, .55, .18] : [1, .9, .72], i * 3); }); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); 捨て.push(g); const m = new THREE.Points(g, 点材(大)); m.name = 名; m.renderOrder = 5; 群.add(m); return m; };
  const 灯点 = 点群(光点.filter(o => o[3] !== 2), 5, '灯具の光'); 灯点.visible = false;

  // ===== 走る車(軽い箱形)
  const 車形 = [
    小形(b => { const c = col('#ffffff'), k = col('#3b4046'); 柱(b, 0, 0, .28, .95, 4.3, 1.72, 0, c); 柱(b, -.2, 0, .95, 1.5, 2.3, 1.5, 0, k); }),
    小形(b => { const c = col('#ffffff'), k = col('#43484d'); 柱(b, 6.2, 0, .5, 3, 2.2, 2.4, 0, k); 柱(b, -1, 0, 1.2, 3.8, 11.8, 2.44, 0, c); 柱(b, -1, 0, .45, 1.2, 10.5, 2.1, 0, k); }),
    小形(b => { const c = col('#ffffff'), k = col('#30363c'); 柱(b, 0, 0, .35, 1.35, 11, 2.48, 0, c); 柱(b, 0, 0, 1.35, 2.5, 10.95, 2.44, 0, k); 柱(b, 0, 0, 2.5, 3.1, 11, 2.48, 0, c); })];
  const 車長 = [2.15, 7.3, 5.5], 車色 = [['#e8e8e6', '#cfd2d3', '#2b2d30', '#7e8488', '#7c2323', '#27405f'], ['#b23a30', '#2f5e8e', '#3f7f55', '#c9c9c4', '#c57a2c', '#8a8f92'], ['#e9ebea', '#dfe3e2']].map(a => a.map(col));
  const 面の高さ = (J, p) => { for (const t of J.面) { const [a, b, c] = t.map(i => J.点[i]), d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-6) continue; const u = ((b[1] - c[1]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[1])) / d, v = ((c[1] - a[1]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[1])) / d; if (u >= -.001 && v >= -.001 && u + v <= 1.001) return u * a[2] + v * b[2] + (1 - u - v) * c[2]; } return null; };
  const 道筋 = []; const 筋 = (名, 列, 横, 速, 種) => {
    const P = []; for (const [k, 逆] of 列) { const L = 路[k]; if (!L || 除く.has(k)) return; const S = D.区間[k], n = Math.max(2, Math.ceil(L.L / 8)); for (let i = 0; i <= n; i++) { const s = 逆 ? L.L * (1 - i / n) : L.L * i / n, q = L.位(s), d = 横(k, s, S) * (逆 ? -1 : 1); P.push([q.p[0] + q.n[0] * d, q.p[1] + q.n[1] * d, q.p[2]]); } }
    // つなぎ目を滑らかに
    for (let r = 0; r < 3; r++) for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i + 1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 17) P[i] = P[i].map((x, j) => x * .5 + (a[j] + b[j]) * .25); }
    { // 交差点の中は路面の三角形から高さを取る
      const R = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], m = Math.hypot(b[0] - a[0], b[1] - a[1]), n = m > 10 ? Math.ceil(m / 5) : 1; for (let k = 1; k <= n; k++) R.push(a.map((x, t) => x + (b[t] - x) * k / n)); }
      for (const p of R) for (const J of D.交差点) { if (/J外周|J幹線|J南端|J橋南|J東|J舞洲/.test(J.id)) { const z = 面の高さ(J, p); if (z !== null && Math.abs(z - p[2]) < 1.6) p[2] = z; } }
      P.length = 0; P.push(...R);
    }
    if (高) for (const p of P) p[2] = 高(...p);
    const l = { 名, 線: new 線(P), 速, 種 }; { const [k0] = 列[列.length - 1]; if (k0 === 'トンネル') { const e = l.線.L - 路.トンネル.L; l.坑始 = e; } } 道筋.push(l);
  };
  const 車横 = (列) => (k, s, S) => { if (S.型 === 'トンネル') { const h = 半値(S, s); return h + (列 ? -1.62 : 1.62); } if (S.型 === '本線') return 10.5 - 3.25 * (列 + .5); if (S.型 === '高架') return 7.25 - 3.25 * (Math.min(1, 列) + .5); const [l] = S.左右; if (S.車線[1]) return (S.中幅 || .35) / 2 + .5 + 3.25 * (S.車線[0] - 1 - Math.min(S.車線[0] - 1, 列) + .5); const 余 = l + S.左右[1] - S.車線[0] * 3.25; return l - Math.max(余 * .6, 余 - .5) - 3.25 * (Math.min(S.車線[0] - 1, 列) + .5); };
  function 半値(S, s) { const T = S.半間隔.filter(q => S.寄せた || q[0] >= 160); if (s <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (s <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; }
  const 北 = [['トンネル', 1], ['幹線北行1', 0], ['幹線北行2', 0], ['幹線北行3', 0], ['本線', 0]], 南 = [['本線', 1], ['幹線南行3', 0], ['幹線南行2', 0], ['幹線南行1', 0], ['トンネル', 0]];
  for (const j of [0, 1]) { 筋('北行' + j, 北, 車横(j), 13.5 + j * 1.5, [0, 1, 1, 0]); 筋('南行' + j, 南, (k, s, S) => 車横(j)(k, s, S), 13.5 + j * 1.5, [1, 0, 1, 0]); }
  筋('会場へ', [['本線', 1], ['北高架', 1], ['外周駅側', 0], ['南高架', 1], ['トンネル', 0]], 車横(2), 15, [2, 2, 0]); 筋('会場から', [['トンネル', 1], ['南高架', 0], ['外周', 0], ['北高架', 0], ['本線', 0]], 車横(2), 15, [2, 0, 2]);
  const 誘導 = [北, 南, [['本線', 1], ['北高架', 1], ['外周駅側', 0], ['南高架', 1], ['トンネル', 0]], [['トンネル', 1], ['南高架', 0], ['外周', 0], ['北高架', 0], ['本線', 0]], [['東側道路曲', 0], ['東側道路南', 0], ['東側道路北', 0]], [['東側道路北', 1], ['東側道路南', 1], ['東側道路曲', 1]]];
  筋('臨港北', [['東側道路曲', 0], ['東側道路南', 0], ['東側道路北', 0]], 車横(1), 10, [1]); 筋('臨港南', [['東側道路北', 1], ['東側道路南', 1], ['東側道路曲', 1]], 車横(1), 10, [1]);
  { // 交差点の中の誘導線: 走る筋どうしを車線の線でつなぐ
    const 済 = new Set(), 点 = (k, s, S, d) => { const q = 路[k].位(s); return [q.p[0] + q.n[0] * d, q.p[1] + q.n[1] * d, q.p[2]]; };
    for (const 列 of 誘導) for (let i = 1; i < 列.length; i++) {
      const [a, ra] = 列[i - 1], [b, rb] = 列[i]; if (!路[a] || !路[b] || 除く.has(a) || 除く.has(b) || 済.has(a + b)) continue; 済.add(a + b);
      const A = 路[a], Bq = 路[b], 相手 = { [a]: b, [b]: a }, 端 = (k, L, r, 出) => { const S = D.区間[k], s = r === 出 ? 0 : L.L, s2 = r === 出 ? 6 : L.L - 6; return [s, s2].map(x => [0, 1].map(c => 車横(c + (k === '本線' && 相手[k] === '北高架' ? 1 : 0))(k, x, S) * (r ? -1 : 1)).map(d => [x, d])); };
      const Ea = 端(a, A, ra, 1), Eb = 端(b, Bq, rb, 0), 合 = /橋南/.test(D.交差点.find(J => J.口.some(o => o[0] === a) && J.口.some(o => o[0] === b))?.id || '');
      for (const w of [0, .5, 1]) {
        const g = (k, E, 向) => { const f = i => { const [[s, d0], [, d1]] = E[i], sg = Math.sign(d0 - d1) || 1; return 点(k, s, 0, d0 + (d1 - d0) * w + (w === 0 ? 1.62 : w === 1 ? -1.62 : 0) * sg); }; const p = f(0), q = f(1); return [p, [(p[0] - q[0]) / 6 * 向, (p[1] - q[1]) / 6 * 向]]; };
        const [p, u] = g(a, Ea, 1), [q, v] = g(b, Eb, -1), D2 = Math.hypot(q[0] - p[0], q[1] - p[1]); if (D2 < 2 || D2 > 130) continue;
        const C2 = t => { const t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = 3 * t2 - 2 * t3, h4 = t3 - t2; return [h1 * p[0] + h2 * u[0] * D2 + h3 * q[0] + h4 * v[0] * D2, h1 * p[1] + h2 * u[1] * D2 + h3 * q[1] + h4 * v[1] * D2, p[2] + (q[2] - p[2]) * t]; };
        const 実 = 合 && w !== .5, n = Math.max(2, Math.round(D2 / (実 ? 5 : 2))); for (let i = 0; i < n; i++) { if (!実 && i % 2) continue; const x = C2(i / n), y = C2((i + 1) / n), m = Math.hypot(y[0] - x[0], y[1] - x[1]) || 1, nx = -(y[1] - x[1]) / m * .08, ny = (y[0] - x[0]) / m * .08; 札.面([[x[0] + nx, x[2] + .05, -(x[1] + ny)], [x[0] - nx, x[2] + .05, -(x[1] - ny)], [y[0] - nx, y[2] + .05, -(y[1] - ny)], [y[0] + nx, y[2] + .05, -(y[1] + ny)]], 色.白, .5, 灯v(1, 7)); }
      }
    }
    札.メッシュ(札材, '停止線と横断歩道');
  }
  const 車 = []; { let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, 全 = 道筋.reduce((a, l) => a + l.線.L, 0), 間 = 全 / 台数, 基 = 道筋.find(l => l.名 === '南行1'); for (const l of 道筋) { const n = Math.ceil(l.線.L / 間); l.周 = n * 間; l.間 = 間; l.位相 = l.名 === '会場へ' && 基 ? ((l.坑始 - 基.坑始) / 間 + .5) * 間 : l.名 === '会場から' ? 間 / 2 : 0; for (let i = 0; i < n; i++) { const 種 = l.種[rnd() * l.種.length | 0]; 車.push({ l, s: (((i + (rnd() - .5) * .3) * 間 + l.位相) % l.周 + l.周) % l.周, 種, 色: 車色[種][rnd() * 車色[種].length | 0] }); } } }
  const 車群 = 車形.map((g, t) => { const 列 = 車.filter(c => c.種 === t); 列.forEach((c, i) => c.番 = i); if (!列.length) return null; const m = new THREE.InstancedMesh(g, 物材, 列.length); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); 列.forEach((c, i) => m.setColorAt(i, new THREE.Color(...c.色))); m.frustumCulled = false; m.renderOrder = -9.5; m.name = ['車_乗用', '車_トラック', '車_バス'][t]; 群.add(m); return m; });
  const 動点 = 車.length * 4 + 信号.length, 動p = new Float32Array(動点 * 3), 動c = new Float32Array(動点 * 3), 動g = new THREE.BufferGeometry(); 動g.setAttribute('position', new THREE.BufferAttribute(動p, 3).setUsage(THREE.DynamicDrawUsage)); 動g.setAttribute('color', new THREE.BufferAttribute(動c, 3).setUsage(THREE.DynamicDrawUsage)); 捨て.push(動g);
  車.forEach((_, i) => { for (let j = 0; j < 4; j++) 動c.set(j < 2 ? [1, .97, .88] : [.9, .06, .04], (i * 4 + j) * 3); });
  const 動 = new THREE.Points(動g, 点材(1.7)); 動.name = '車と信号の光'; 動.frustumCulled = false; 動.renderOrder = 6; 群.add(動); 動.material.opacity = .25;
  信号.forEach((o, i) => { const a = 3.6; 動p.set([o.x + Math.cos(o.角) * a, o.y + 5.62, o.z - Math.sin(o.角) * a], (車.length * 4 + i) * 3); });

  const 結果 = { 坑内: false }; let 時 = 0, 夜値 = 0, 前相 = -1; const X4 = new THREE.Matrix4();
  function 更新(dt, カメラ, 走行秒) {
    時 = Number.isFinite(走行秒) ? ((走行秒%240)+240)%240 : 時 + Math.min(dt, .1);
    if (カメラ) { const p = カメラ.position; 結果.坑内 = 坑内か(p); const 近 = p.x > 350 && p.x < 2500 && p.z > -150 && p.z < 1250 && p.y < 60; if (坑メ) 坑メ.visible = 近; if (坑奥メ) 坑奥メ.visible = 結果.坑内 || D.区間.トンネル.坑口.some((s, i) => { const q = 路.トンネル.位(s).p, y = 高 ? 高(...q) : q[2]; return Math.hypot(q[0] - p.x, q[1] + p.z) < (i ? 300 : 450) && p.y < y + (i ? 9 : 14); }); if (蓋メ) 蓋メ.visible = (近 || !!設定.掘割の蓋) && !結果.坑内; 柵メ.visible = p.y < 260; }
    車.forEach((c, i) => {
      c.s += c.l.速 * Math.min(dt, .1); if (c.s > c.l.周) c.s -= c.l.周; if (c.s > c.l.線.L) { X4.makeScale(0, 0, 0); 車群[c.種].setMatrixAt(c.番, X4); for (let j = 0; j < 4; j++) 動p[(i * 4 + j) * 3 + 1] = -500; return; } const q = c.l.線.位(c.s), h = Math.hypot(...q.n), nx = q.n[0] / h, ny = q.n[1] / h, tx = ny, ty = -nx, e = X4.elements;
      // x軸=前, y=上, z=右
      e[0] = tx; e[1] = 0; e[2] = -ty; e[3] = 0; e[4] = 0; e[5] = 1; e[6] = 0; e[7] = 0; e[8] = -nx; e[9] = 0; e[10] = ny; e[11] = 0; e[12] = q.p[0]; e[13] = q.p[2]; e[14] = -q.p[1]; e[15] = 1; 車群[c.種].setMatrixAt(c.番, X4);
      const L = 車長[c.種] + .1, w = c.種 ? 1 : .65, y = q.p[2] + (c.種 ? .85 : .68); for (let j = 0; j < 4; j++) { const f = j < 2 ? L : -L, d = j & 1 ? w : -w, o = (i * 4 + j) * 3; 動p[o] = q.p[0] + tx * f + nx * d; 動p[o + 1] = y; 動p[o + 2] = -(q.p[1] + ty * f + ny * d); }
    });
    for (const m of 車群) if (m) m.instanceMatrix.needsUpdate = true; 動g.attributes.position.needsUpdate = true;
    const u = 時 % 80, 相 = u < 40 ? 0 : u < 43 ? 1 : u < 46 ? 2 : u < 72 ? 3 : u < 75 ? 4 : 5;
    if (相 !== 前相) { 前相 = 相; const 青 = [.05, 1, .6], 黄 = [1, .62, .05], 赤 = [1, .08, .05]; 信号.forEach((o, i) => 動c.set(o.組 === 0 ? (相 === 0 ? 青 : 相 === 1 ? 黄 : 赤) : (相 === 3 ? 青 : 相 === 4 ? 黄 : 赤), (車.length * 4 + i) * 3)); 動g.attributes.color.needsUpdate = true; }
  }
  // 夜の強さ 0=昼, 1=夜。全体の環境光・太陽光は組み込み先が決める
  function 夜(v) { 夜値 = v; const k = v * (設定.夜の明るさ ?? 1); 路材.lightMapIntensity = 3.2 * k; 札材.lightMapIntensity = 3.2 * k; if (壁材メ) 壁材メ.lightMapIntensity = 3.2 * k; 柵材.lightMapIntensity = 2.4 * k; 灯点.visible = v > .02; 灯点.material.opacity = v; 動.material.opacity = .25 + .75 * v; }
  if (設定.掘割の蓋) 群.traverse(o => { if (o.isMesh && o.renderOrder === 0) o.renderOrder = -10; });
  // 会場の yumeshima-road.js の夢舞大橋終端で両車道の端を合わせる。
  // 橋の中心線方向と平面直角座標の北の差を戻してから、約26 m で元の線に戻す。
  if(設定.接続断面){
    const A=12.906/Math.hypot(12.906,23.716),B=23.716/Math.hypot(12.906,23.716)
    const C=Math.cos(.006103),S=Math.sin(.006103),k=1.0000815
    群.traverse(m=>{
      const v=m.geometry?.attributes?.position
      if(!v||m.isInstancedMesh||!['道路と橋_橋','柵'].includes(m.name))return
      let hit=false
      for(let i=0;i<v.count;i++){
        const x=v.getX(i),z=v.getZ(i),y=v.getY(i)
        if(z> -1300||z< -1400||x<1560||x>1680)continue
        const e=(x*C+z*S)*k-1379.2,n=(x*S-z*C)*k-911.9
        const s=e*A+n*B-489.25,u=e*B-n*A
        const ds=s-(.5101+.011876*u)
        if(Math.abs(u)>16.6||ds<-.015||ds>26||y<10.8)continue
        const t=Math.max(0,ds/26),w=1.-t*t*(3.-2.*t)
        const a=489.25+s-w*(Math.abs(ds)<.012?s:.5101+.011876*u)
        // 横断面ごとに中央分離帯・車道・歩道の各外縁を対応させる。
        const side=u<-.071? -1:u<.829?0:1
        const q=side===0?(u+.071)*1.25/.9-1.425:
          side===1?.33+(u-.829)*(11.27-.33)/10.5002:
          -1.425+(u+.071)*(12.87-1.425)/10.5001
        const b=u+(q-u)*w,E=1379.2+a*A+b*B,N=-911.9-a*B+b*A
        v.setXYZ(i,(E*C-N*S)/k,y+.0215*w,(E*S+N*C)/k)
        hit=true
      }
      if(hit){v.needsUpdate=true;m.geometry.computeBoundingSphere()}
    })
  }

  夜(0); 更新(0);
  function 片づける() { for (const x of 捨て) x.dispose(); 群.traverse(o => o.isInstancedMesh && o.dispose()); 群.removeFromParent(); }
  Object.assign(結果, { 群, 更新, 夜, 片づける, 路, 道筋, 数: { 街路灯: 灯.length, 信号: 信号.length, 車: 車.length } }); return 結果;
}

/** 今の3Dの幹線の南の端（西と東の車道の終わり）へ、夢咲トンネルの取付道路の始まりを寄せた 道路.json の写しを返す。
 *  始まりから 長さ m の間で、なだらかに元の線へ戻す。坑口・壁・掘割の位置は変わらない */
export function 今の3Dの幹線へ寄せる(D, { 西 = [532.9, -106.8], 東 = [559.8, -114.4], 長さ = 135, 側道の端 = -108 } = {}) {
  const E = structuredClone(D), T = E.区間.トンネル, L = T.線, 滑 = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  const 位 = s => { let i = 1; while (i < L.length - 1 && S[i] < s) i++; const a = L[i - 1], b = L[i], t = (s - S[i - 1]) / (S[i] - S[i - 1]), q = Math.max(0, i - 2), r = Math.min(L.length - 1, i + 1), x = L[r][0] - L[q][0], y = L[r][1] - L[q][1], l = Math.hypot(x, y); return { p: [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * t), n: [-y / l, x / l], d: [x / l, y / l] }; };
  const 測 = q => { let m = [1e9]; for (let s = 0; s < 80; s += .25) { const { p, n } = 位(s), x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y); if (l < m[0]) m = [l, s, x * n[0] + y * n[1]]; } return m; };
  const w = 測(西), e = 測(東), s0 = Math.min(w[1], e[1]), ずれ = (w[2] + e[2]) / 2, 半 = Math.abs(w[2] - e[2]) / 2, H = T.半間隔.filter(a => a[0] >= 160), h = s => { if (s <= H[0][0]) return H[0][1]; let i = 1; while (i < H.length - 1 && H[i][0] < s) i++; return H[i - 1][1] + (H[i][1] - H[i - 1][1]) * (s - H[i - 1][0]) / (H[i][0] - H[i - 1][0]); };
  const h0 = h(s0), 残 = s => 1 - 滑((s - s0) / 長さ), 新 = []; for (let s = s0; s < s0 + 長さ; s += 5) { const { p, n } = 位(s), k = ずれ * 残(s); 新.push([p[0] + n[0] * k, p[1] + n[1] * k, p[2]]); }
  const 終 = s0 + 長さ, 旧 = L.filter((_, i) => S[i] > 終 + .5); 新.push(位(終).p); let l2 = 0; for (let i = 1; i < 新.length; i++) l2 += Math.hypot(新[i][0] - 新[i - 1][0], 新[i][1] - 新[i - 1][1]);
  const 差 = l2 - 終, 直 = s => +(s < 終 ? (s - s0) * l2 / 長さ : s + 差).toFixed(2), 幅 = []; for (let s = s0; s < 終; s += 9) 幅.push([直(s), +(h(s) + (半 - h0) * 残(s)).toFixed(2)]);
  T.線 = [...新.map(p => p.map(x => +x.toFixed(3))), ...旧]; T.半間隔 = [...幅, [直(終), h(終)], ...H.filter(a => a[0] > 終 + 1).map(a => [直(a[0]), a[1]])]; T.坑口 = T.坑口.map(直); T.明り始 = 直(T.明り始); T.左壁始 = 直(T.左壁始); T.長さ += 差; T.寄せた = 1;
  const G = E.区間.坑口側道.線; let 前 = null; while (G.length > 9 && G[G.length - 1][1] > 側道の端) 前 = G.pop(); if (前) { const a = G[G.length - 1], t = (側道の端 - a[1]) / (前[1] - a[1]); if (t > .05) G.push(a.map((x, i) => x + (前[i] - x) * t)); } return E; // 側道は、今の西側の車道の端で止める
}

/** 今の3D（島の地面が Y=0、海面が Y=−1.15）に無い区間だけを出す設定。夢咲トンネルと掘割、坑口の側道、舞洲側の交差点まわり。
 *  o.橋の終わり: 今の3Dの橋が終わる所（本線の始まりからの距離m）。そこから先の本線だけを足す。初めの値は今の3Dの橋の端（X 1612.4, Z −1342.0, 路面 Y 13.86）に合わせてある
 *  o.継ぎ目の差: その端で今の橋の路面が08より低い分(m)。橋の上だけを下げ、地上に近づくほど0へ戻す */
export function 今の3Dに無い区間(D, o = {}) {
  const T = D.区間.トンネル.線, 本 = D.区間.本線, 滑 = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, a = [745, -405], b = [2026, -1083], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, 台 = o.台地 ?? -10.5, 対 = o.対岸 ?? -1.15;
  const 終 = o.橋の終わり ?? 本.中央 + 291, 差 = o.継ぎ目の差 ?? 2.58, L = 本.線; let s = 0, 端 = L[L.length - 1], 向 = [0, 1]; for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (s + d >= 終) { const t = (終 - s) / d; 端 = [0, 1].map(j => L[i - 1][j] + (L[i][j] - L[i - 1][j]) * t); 向 = [0, 1].map(j => (L[i][j] - L[i - 1][j]) / d); break; } s += d; }
  return { 接続断面:true, だけ: ['トンネル', '坑口側道', 'J側道分岐', '本線', 'J舞洲', '舞洲側道西', '舞洲側道東', '歩道スロープ'], 除く: ['咲洲取付'], 掘割の蓋: true, 車の台数: 0, 切れ目: { 本線: 終 },
    範囲: (e, n) => n < 0 || (e - 端[0]) * 向[0] + (n - 端[1]) * 向[1] > -.05,
    高さ: (e, n, z) => z - .067*滑((175+n)/54) * (n<0?1:0) + (n > 900 ? 対 - 差 * Math.min(1, Math.max(0, (z - 6.4) / 11.2)) : 台 + (対 - 台) * 滑((((e - a[0]) * (b[0] - a[0]) + (n - a[1]) * (b[1] - a[1])) / l - .1) / .8)) };
}
