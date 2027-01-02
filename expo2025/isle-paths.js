// 車が走る線を作る道具。three.js(スリージェイエス)に依存しない
// 線の形: { 名, 点:[[x,y,z],...], 停止:[{s, 組}], 坑内:[[始,終]], 速さ, 上限?:(s)=>m/s }
//   x=東 y=高さ z=南(=−北)、メートル。点の並び順=進む向き。どんな道でも、この形にすれば走らせられる
export class 線 {
  constructor(点, 刻み = 2) { // 等間隔に取り直す。位(s) は表引きだけなので軽い
    const S = [0]; for (let i = 1; i < 点.length; i++) S.push(S[i - 1] + Math.hypot(点[i][0] - 点[i - 1][0], 点[i][2] - 点[i - 1][2]));
    this.長 = S[S.length - 1]; this.n = Math.max(2, Math.ceil(this.長 / 刻み) + 1); this.刻 = this.長 / (this.n - 1); this.p = new Float32Array(this.n * 3);
    for (let i = 0, k = 0; i < this.n; i++) { const s = Math.min(this.長, i * this.刻); while (k < S.length - 2 && S[k + 1] < s) k++; const t = (s - S[k]) / (S[k + 1] - S[k] || 1); for (let c = 0; c < 3; c++) this.p[i * 3 + c] = 点[k][c] + (点[k + 1][c] - 点[k][c]) * t; }
  }
  位(s, o) { // 端の外は、端の向きのまま延ばす
    const f = s / this.刻, i = f < 0 ? 0 : f >= this.n - 1 ? this.n - 2 : f | 0, t = f - i, p = this.p, a = i * 3; o[0] = p[a] + (p[a + 3] - p[a]) * t; o[1] = p[a + 1] + (p[a + 4] - p[a + 1]) * t; o[2] = p[a + 2] + (p[a + 5] - p[a + 2]) * t; return o;
  }
  近い(x, z) { let b = 1e18, k = 0; for (let i = 0; i < this.n; i++) { const d = (this.p[i * 3] - x) ** 2 + (this.p[i * 3 + 2] - z) ** 2; if (d < b) { b = d; k = i; } } return { s: k * this.刻, 離: Math.sqrt(b) }; }
  曲がり(s, 幅 = 8) { const a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0]; s = Math.min(this.長 - 幅, Math.max(幅, s)); this.位(s - 幅, a); this.位(s, b); this.位(s + 幅, c); const u = Math.atan2(b[2] - a[2], b[0] - a[0]), v = Math.atan2(c[2] - b[2], c[0] - b[0]); return Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))) / 幅; }
  坂(s) { const a = [0, 0, 0], b = [0, 0, 0]; this.位(s - 10, a); this.位(s + 10, b); return (b[1] - a[1]) / 20; }
}
const ならす = (P, 半径, 列) => { const n = P.length, w = []; for (let k = -半径; k <= 半径; k++) w.push(Math.exp(-2 * (k / 半径) ** 2)); return P.map((p, i) => { const r = Math.min(半径, i, n - 1 - i), q = p.slice(); if (r < 1) return q; for (const c of 列) { let v = 0, m = 0; for (let k = -r; k <= r; k++) { const g = w[k + 半径]; v += P[i + k][c] * g; m += g; } q[c] = v / m; } return q; }); };
export const 取り直す = (点, 刻み) => { const L = new 線(点, 刻み), r = []; for (let i = 0; i < L.n; i++) r.push([...L.p.subarray(i * 3, i * 3 + 3)]); return r; };

// 切れ切れの車線をつなぐ。すき間は、両側の向きに合わせた曲線で渡す。高さ(x,z,見込み)があれば、すき間の高さはそれで決める
export function つなぐ(片, 高さ) {
  let P = 片[0].slice(); const 間 = [];
  for (let i = 1; i < 片.length; i++) {
    const A = P, B = 片[i], 端 = (Q, a, b) => { const d = [Q[b][0] - Q[a][0], Q[b][2] - Q[a][2]], m = Math.hypot(...d) || 1; return [d[0] / m, d[1] / m]; }, n = A.length, p = A[n - 1], q = B[0], u = 端(A, Math.max(0, n - 3), n - 1), v = 端(B, 0, Math.min(2, B.length - 1)), D = Math.hypot(q[0] - p[0], q[2] - p[2]), 点 = [];
    const N = Math.max(1, Math.round(D / 2)); for (let k = 1; k < N; k++) { const t = k / N, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = 3 * t2 - 2 * t3, e = t3 - t2, x = a * p[0] + b * u[0] * D + c * q[0] + e * v[0] * D, z = a * p[2] + b * u[1] * D + c * q[2] + e * v[1] * D, y = p[1] + (q[1] - p[1]) * t; 点.push([x, 高さ?.(x, z, y) ?? y, z]); }
    間.push([p, q]); P = P.concat(点, B);
  }
  P = 取り直す(P, 2); P = ならす(P, 5, [0, 2]); P = ならす(P, 3, [1]); return { 点: P, 間 };
}

// 08-道路と橋/道路.json から、幹線を走る4本の線(北行と南行、2車線ずつ)を作る
export function 道路の線(D, 設定 = {}) {
  const 路 = {}; const 中 = k => 路[k] ||= (() => { const p = D.区間[k].線, s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, s, L: s[s.length - 1] }; })();
  const 位 = (R, s) => { let i = 0; while (i < R.s.length - 2 && R.s[i + 1] <= s) i++; const t = (s - R.s[i]) / (R.s[i + 1] - R.s[i] || 1), a = R.p[i], b = R.p[i + 1], f = j => { const u = R.p[Math.max(0, j)], v = R.p[Math.min(R.p.length - 1, j + 1)], m = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / m, (v[0] - u[0]) / m]; }, 前 = f(i - 1), 今 = f(i), 次 = f(i + 1), h = t < .5 ? .5 + t : 1, w = t < .5 ? 前 : 今, w2 = t < .5 ? 今 : 次, g = t < .5 ? t + .5 : t - .5, n = [w[0] + (w2[0] - w[0]) * g, w[1] + (w2[1] - w[1]) * g], m = Math.hypot(...n) || 1; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], n: [n[0] / m, n[1] / m] }; };
  const 半 = (S, s) => { const T = S.寄せた ? S.半間隔 : S.半間隔.filter(q => q[0] >= 160); if (s <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (s <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };
  // 路面に描かれた車線の真ん中(進む向きの左が正)。08の「車線の面」と同じ割り付け
  const 幅 = 3.25, 横 = (S, j, s) => { if (S.型 === 'トンネル') return 半(S, s) + 幅 / 2 - 幅 * j; const [左, 右, n] = S.型 === '本線' ? [10.95, .45, 3] : S.車線[1] ? [S.左右[0], (S.中幅 || .35) / 2, S.車線[0]] : [S.左右[0], -S.左右[1], S.車線[0]], 余 = 左 - 右 - n * 幅, 外 = Math.max(余 * .6, 余 - .5); return 左 - 外 - 幅 * (Math.min(n - 1, j) + .5); };
  const 面 = (x, z, 見込み) => { const p = [x, -z]; let r = null; for (const J of D.交差点) for (const t of J.面) { const [a, b, c] = t.map(i => J.点[i]), d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-6) continue; const u = ((b[1] - c[1]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[1])) / d, v = ((c[1] - a[1]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[1])) / d; if (u >= -.001 && v >= -.001 && u + v <= 1.001) { const y = u * a[2] + v * b[2] + (1 - u - v) * c[2]; if (Math.abs(y - 見込み) < 1.6 && (r === null || Math.abs(y - 見込み) < Math.abs(r - 見込み))) r = y; } } return r; };
  const 北 = [['トンネル', 1], ['幹線北行1', 0], ['幹線北行2', 0], ['幹線北行3', 0], ['本線', 0]], 南 = [['本線', 1], ['幹線南行3', 0], ['幹線南行2', 0], ['幹線南行1', 0], ['トンネル', 0]];
  const 出 = [], 舞 = D.交差点.find(J => J.id === 'J舞洲'), 芯 = 舞 && 舞.周.reduce((a, p) => [a[0] + p[0] / 舞.周.length, a[1] + p[1] / 舞.周.length], [0, 0]);
  for (const [向, 列] of [['北行', 北], ['南行', 南]]) for (const j of [0, 1]) {
    const 片 = 列.map(([k, 逆]) => { const R = 中(k), S = D.区間[k], n = Math.max(2, Math.ceil(R.L / 3)), P = []; for (let i = 0; i <= n; i++) { const s = 逆 ? R.L * (1 - i / n) : R.L * i / n, q = 位(R, s), d = 横(S, j, s) * (逆 ? -1 : 1); P.push([q.p[0] + q.n[0] * d, q.p[2], -(q.p[1] + q.n[1] * d)]); } return P; });
    { const Q = 向 === '北行' ? 片[片.length - 1] : 片[0], a = 向 === '北行' ? Q[Q.length - 1] : Q[0], b = 向 === '北行' ? Q[Q.length - 4] : Q[3], m = Math.hypot(a[0] - b[0], a[2] - b[2]), 延 = []; for (const d of [4, 8, 12, 16, 20, 24, 28, 32]) { const x = a[0] + (a[0] - b[0]) / m * d, z = a[2] + (a[2] - b[2]) / m * d; 延.push([x, 面(x, z, a[1]) ?? a[1], z]); } if (向 === '北行') Q.push(...延); else 片[0] = 延.reverse().concat(Q); } // 舞洲側の交差点の中まで
    const { 点 } = つなぐ(片, 面); // 交差点の面に段差があっても路面に埋まらないよう、面より低い所を持ち上げ、前後はゆるい坂でつなぐ
    点.forEach(p => { const y = 面(p[0], p[2], p[1]); if (y !== null && y > p[1] + .02) p[1] = y; }); for (let i = 1; i < 点.length; i++) 点[i][1] = Math.max(点[i][1], 点[i - 1][1] - .25); for (let i = 点.length - 2; i >= 0; i--) 点[i][1] = Math.max(点[i][1], 点[i + 1][1] - .25);
    const L = new 線(点), 停止 = [], 坑内 = [];
    // 停止線: 08の道路に描いてある所(区間の端から6.5m)の手前0.8m
    const 止 = (k, 終) => { const R = 中(k), s = 終 ? R.L - 6.5 : 6.5, q = 位(R, s), d = 横(D.区間[k], j, s) * (終 ? 1 : -1), a = L.近い(q.p[0] + q.n[0] * d, -(q.p[1] + q.n[1] * d)); if (a.離 < 3) 停止.push({ s: a.s - .8, 組: 0, 所: k }); };
    for (const J of D.交差点) if (J.信号) for (const [k, e] of J.口) { const i = 列.findIndex(([n]) => n === k); if (i < 0) continue; const 逆 = 列[i][1]; if (e !== (逆 ? 0 : 1)) continue; 止(k, e); }
    停止.sort((a, b) => a.s - b.s);
    { const R = 中('トンネル'), S = D.区間.トンネル, 所 = S.坑口.map(s => { const q = 位(R, s), d = 横(S, j, s) * (向 === '北行' ? -1 : 1); return L.近い(q.p[0] + q.n[0] * d, -(q.p[1] + q.n[1] * d)).s; }).sort((a, b) => a - b); 坑内.push(所); }
    出.push({ 名: 向 + (j + 1), 向き: 向, 車線: j, 点, 停止, 坑内 });
  }
  return 出;
}
// 中心線しかない道(今の3Dなど)から車線を作る。横=進む向きの左が正(m)。逆=中心線と逆向きに走る
export function 車線を作る(中心線, 横, 逆 = false) {
  const P = 取り直す(逆 ? 中心線.slice().reverse() : 中心線, 3); return ならす(P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], x = b[0] - a[0], z = b[2] - a[2], m = Math.hypot(x, z) || 1; return [p[0] + z / m * 横, p[1], p[2] - x / m * 横]; }), 2, [0, 1, 2]);
}
