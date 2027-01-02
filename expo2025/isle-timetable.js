// 車の動き。最初に1周期ぶん(240秒)だけ計算し、あとは表を引くだけ。three.js に依存しない
// 位置は「秒」だけで決まる(積み上げない)ので、止めても、時刻を飛ばしても、戻っても、同じ秒なら同じ場所にいる
import { 線 as 道線 } from './isle-paths.js';
export const 周期 = 240, 信号周期 = 80, 刻 = .2;
// 08-道路と橋の信号と同じ割り: 組0(幹線)は0〜40秒が青、43秒から赤。組1は46〜72秒が青
export const 信号の色 = (秒, 組) => { const u = ((秒 % 信号周期) + 信号周期) % 信号周期; return 組 === 0 ? (u < 40 ? 0 : u < 43 ? 1 : 2) : (u >= 46 && u < 72 ? 0 : u >= 72 && u < 75 ? 1 : 2); };
// 長さなどは一般的な大きさ(推定)。前=前端から前輪、輪=前輪から後輪(複数なら中央)、後=後輪から後端
export const 車種 = {
  乗用: { 前: .85, 輪: 2.6, 後: .85, 幅: 1.7, 高: 1.5, 加: 1.5, 減: 1.9, 間: 1.3, 率: 1.0 },
  ミニバン: { 類: '乗用', 前: .9, 輪: 3.0, 後: 1.06, 幅: 1.85, 高: 1.97, 加: 1.4, 減: 1.9, 間: 1.35, 率: 1.0 },
  ワゴン: { 類: '乗用', 前: .86, 輪: 2.6, 後: .96, 幅: 1.7, 高: 1.48, 加: 1.5, 減: 1.9, 間: 1.3, 率: 1.0 },
  小型: { 類: '乗用', 前: .81, 輪: 2.6, 後: .73, 幅: 1.7, 高: 1.53, 加: 1.5, 減: 1.9, 間: 1.3, 率: 1.0 },
  小型2: { 類: '乗用', 前: .83, 輪: 2.45, 後: .65, 幅: 1.74, 高: 1.5, 加: 1.6, 減: 1.9, 間: 1.25, 率: 1.01 },
  バン: { 前: 1.05, 輪: 2.57, 後: 1.075, 幅: 1.7, 高: 1.98, 加: 1.3, 減: 1.8, 間: 1.4, 率: .98 },
  中型: { 前: 1.14, 輪: 3.4, 後: 1.66, 幅: 2.02, 高: 2.98, 加: .95, 減: 1.6, 間: 1.6, 率: .95 },
  大型: { 前: 1.38, 輪: 7.85, 後: 2.78, 幅: 2.49, 高: 3.78, 加: .75, 減: 1.5, 間: 1.8, 率: .92 },
  けん引: { 前: 1.4, 輪: 3.6, 後: 0, 幅: 2.49, 高: 4.05, 連: .5, 台輪: 8.9, 台後: 2.4, 加: .6, 減: 1.4, 間: 2.0, 率: .9 } };
for (const k in 車種) { const v = 車種[k]; v.名 = k; v.類 ||= k; v.長 = v.連 !== undefined ? v.前 + v.輪 - v.連 + v.台輪 + v.台後 : v.前 + v.輪 + v.後; v.大 = v.高 > 2.5; }
// 大きい車の約半分がけん引車: 夢洲に出入りするコンテナ車の推計 約9,800台/日 ÷ 調査した2か所の大型車 合計20,817台/日。ほかの内訳は推定
export const 車種の比 = { 小型: .12, ミニバン: .09, ワゴン: .05, 小型2: .05, バン: .14, 中型: .11, 大型: .15, けん引: .29 };
const 乱 = 種 => { let r = 種 % 2147483646 + 1; for (let i = 0; i < 3; i++) r = r * 16807 % 2147483647; return () => (r = r * 16807 % 2147483647) / 2147483647; };

export function 動きを作る(線たち, 設定 = {}) {
  const 比 = 設定.車種の比 || 車種の比, 台 = 設定.一車線の台数 || 28, 種名 = Object.keys(比);
  return 線たち.map((l, li) => {
    const 路 = new 道線(l.点), n = l.台数 ?? 台, r = 乱(977 + li * 131), 速さ = l.速さ || 設定.速さ || 13.9, 端 = 路.長;
    // 曲がりと上り坂での速さの上限(4mごと)。手前から緩められるよう、後ろ向きに均す
    const M = Math.ceil(端 / 4) + 2, 限小 = new Float32Array(M), 限大 = new Float32Array(M);
    for (let i = 0; i < M; i++) { const s = i * 4, k = 路.曲がり(s), g = 路.坂(s), c = Math.sqrt(1.5 / Math.max(k, 1e-5)); 限小[i] = Math.min(速さ, c, l.上限?.(s) ?? 99); 限大[i] = Math.min(速さ * (1 - Math.max(0, Math.min(.06, g)) * 5), c * .9, l.上限?.(s) ?? 99); }
    for (const a of [限小, 限大]) for (let i = M - 2; i >= 0; i--) a[i] = Math.min(a[i], Math.sqrt(a[i + 1] ** 2 + 2 * .9 * 4));
    // 車種の並びは、比をほぼ守るように配ってから混ぜる
    let 列 = []; { let 和 = 0, 済 = 0; for (const k of 種名) { 和 += 比[k]; const m = Math.round(和 * n); while (済 < m) { 列.push(k); 済++; } } for (let i = 列.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [列[i], 列[j]] = [列[j], 列[i]]; } }
    let t0 = r() * 5; const 隔 = 列.map(() => .35 + r() * 1.3), 計 = 隔.reduce((a, b) => a + b, 0); const 車 = 列.map((k, i) => { const v = { 種: 車種[k], 出: t0, 差: .94 + r() * .12, 番: i, 印: li * 1000 + i }; t0 += 隔[i] / 計 * 周期; return v; });
    const 走 = (v, 先, 先ずれ) => { // 先=前の車の表。先ずれ=表の時刻の差
      const K = v.種, 限 = K.大 ? 限大 : 限小, S = [], 前 = 先 && (t => { const u = (t - 先.出 + 先ずれ) / 刻; if (u < 0) return null; const i = u | 0, P = 先.細; if (i >= P.length - 1) return null; return [P[i] + (P[i + 1] - P[i]) * (u - i), (P[i + 1] - P[i]) / 刻]; });
      let t = v.望 ?? (v.望 = v.出), s = 0, w = Math.min(限[0], 9); // 出口がふさがっていれば待ってから出す
      for (let i = 0; 前 && i < 600; i++) { const q = 前(t); if (!q || q[0] - 先.種.長 > 6 + w * K.間) break; t += 刻; }
      v.出 = t; const 済 = new Set();
      let 余 = 0; for (let i = 0; i < 6000 && 余 < 16; i++) { // 端を抜けてからも3秒ほど余分に計算し、表の終わりで動きが乱れないようにする
        if (s >= 端 + K.長 + 2) 余++; S.push(s); const v0 = Math.max(2, 限[Math.min(M - 1, Math.max(0, s / 4 | 0))] * v.差 * K.率); let a = K.加 * (1 - (w / v0) ** 4); if (w > v0) a = Math.max(a, -1.2);
        const 詰 = (間, 相手) => { const d = 2.6 + Math.max(0, w * K.間 + w * (w - 相手) / (2 * Math.sqrt(K.加 * K.減))); return K.加 * (1 - (w / v0) ** 4 - (d / Math.max(.3, 間)) ** 2); };
        const q = 前 && 前(t); if (q) a = Math.min(a, 詰(q[0] - 先.種.長 - s, q[1]));
        for (const p of l.停止 || []) { const d = p.s - s; if (d < -.5 || d > 160) continue; const 色 = 信号の色(t, p.組); if (色 === 0) continue; if (済.has(p)) continue; if (w * w / (2 * Math.max(.05, d)) > 3 && w > 1) { 済.add(p); continue; } a = Math.min(a, 詰(d + 2.1, 0)); }
        a = Math.max(-6, a); const w1 = Math.max(0, w + a * 刻); s += (w + w1) / 2 * 刻; w = w1; t += 刻;
      }
      const 変 = !v.細 || v.細.length !== S.length || Math.abs(v.細[v.細.length >> 1] - S[S.length >> 1]) > .02; v.細 = S; return 変;
    };
    // 先頭は1周期前の最後尾に続く。変わらなくなるまで繰り返す
    let 回 = 0; for (; 回 < 6; 回++) { let 変 = 0; 車.forEach((v, i) => { const 先 = i ? 車[i - 1] : 回 ? 車[n - 1] : null; if (走(v, 先, i ? 0 : 周期)) 変++; }); if (回 && !変) break; }
    // 1秒ごとの表に縮める
    for (const v of 車) { const m = Math.ceil((v.細.length - 1) * 刻) + 1; v.表 = new Float32Array(m + 2); v.制 = new Uint8Array(m + 2); const at = t => { const u = Math.min(v.細.length - 1.001, Math.max(0, t / 刻)), i = u | 0; return v.細[i] + (v.細[i + 1] - v.細[i]) * (u - i); }; for (let i = 0; i < m + 2; i++) { v.表[i] = at(i); const a = at(i) - at(i - .6), b = at(i + .6) - at(i); v.制[i] = i > 1 && ((b - a) / .36 < -.55 || b < .2) ? 1 : 0; } v.寿 = (v.細.length - 1 - 15) * 刻; v.細 = null; }
    return { 線: l, 路, 車, 収束: 回 };
  });
}
// 表から位置を読む。age=出てからの秒
export function 進み(v, age) { const P = v.表, i = Math.min(P.length - 3, age | 0), t = age - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[i + 2], u = c - b, m0 = Math.min(i ? (c - a) / 2 : u, 3 * u, i ? 3 * (b - a) : 9e9), m1 = Math.min((d - b) / 2, 3 * u, 3 * (d - c)), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c + (t3 - t2) * m1; }
