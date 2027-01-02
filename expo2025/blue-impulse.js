import * as T from './lib/three.module.min.js'

// 2025年7月13日。会場内の記録の5:00を起点に、前後の待機を含め約12分。
// 値は秒・m。個々の通過秒、機間、飛行高度、旋回半径は映像からの近似。
// 航跡の分からない場外の待機や移動は結ばない。
export const blueAct={
  title:'ブルーインパルス',label:'7月13日の展示飛行',duration:720,
  cues:[[0,'フェニックス・ローパス'],[74,'デルタ360°ターン'],[207,'サクラ'],
        [301,'レベルキューピッド'],[365,'720°ターン'],[482,'チェンジオーバーターン'],
        [593,'360°ターン'],[648,'レベルサンライズ']]
}
const tau=2*Math.PI,cos=Math.cos,sin=Math.sin
const saturate=x=>Math.max(0,Math.min(1,x))
function smooth(x){const d=saturate(x);return d*d*(3-2*d)}
const phoenix=[[0,0],[-12,13],[12,13],[0,65],[-40,23],[40,23]]
const delta=[[0,0],[-10.55,13],[10.55,13],[0,24.4],[-21.1,26],[21.1,26]]
const fan=[[0,0],[-14,15],[14,15],[-28,30],[28,30]]
// 演目ごとの白煙の区間。旋回後の白煙も、その演目に属する軌跡だけを残す。
const passes=[
  [0,35,6,39],[74,166,6,36],[207,260,6,91],[301,349,2,76],
  [365,428,1,83],[482,565,5,28],[593,630,1,49],[648,687,5,33]
]
// 飛行軸の正はウォータープラザからリングの内側へ。右が東側。
const east=cos(.284),north=sin(.284)
function point(out,r,s,h){
  out.x=east*r+north*s
  out.z=north*r-east*s
  out.y=h
  return out
}
// 旋回前後の区間は接線で延ばす。角速度には小さな変化をつけ、両端の時刻を保つ。
function orbit(out,angle,radius,ahead,h,extra=0,cr=0,cs=0){
  return point(out,cr+radius*cos(angle)-ahead*sin(angle),cs+radius*sin(angle)+ahead*cos(angle),h+extra)
}
function path(out,k,i,t){
  // 西ゲートから見た入口と分岐の方位を合わせるため、南からの直線を別軸にする。
  if(k===0){
    const [r,lag]=phoenix[i]
    out.x=r
    out.z=(19-t)*(134+.17*(t-19))+lag
    out.y=430-lag*.086
    return out
  }
  if(k===1||k===5||k===6){
    const solo=k===6,change=k===5
    const span=solo?31:change?72:82,rate=tau/span
    const R=solo?660:change?1440:1660
    const spread=change?smooth((t-5)/17):1
    const [r,lag]=solo?[0,0]:change?fan[i]:delta[i]
    const side=r*spread*(change?4.2:1)
    const back=change?(1-spread)*i*33+spread*lag*5.35:lag
    // 後続機も先頭と同じ接点を通って旋回。直線との接続で横向きに跳ねない。
    const orbitTime=t-(solo?3:5)-back/(R*rate),phase=Math.min(span,Math.max(0,orbitTime))
    const bank=Math.atan(R*rate*rate/9.81)*smooth(phase/6)*smooth((span-phase)/6)
    const turn=change||solo?-1:1
    const arc=phase*rate
    const angle=(turn<0?Math.PI:2.28)+turn*(arc+.026*(sin(arc)-.5*sin(2*arc)))
    const along=(orbitTime-phase)*rate*R
    return orbit(out,angle,R+turn*side*cos(bank),turn*along,
      solo?362:change?467:510,turn*side*sin(bank)-back*(change?.08:i===3?.137:.183))
  }
  if(k===2){
    // 7月13日の六輪は中央の一輪と五弁。各機の円弧は同じ向きにそろう。
    const a=(i-1)*tau/5+Math.PI*.5,phase=t*tau/53,offset=i?1270:0
    return orbit(out,Math.PI+phase+.032*sin(phase),866,0,1310+(i-2)*16,0,offset*cos(a),offset*sin(a))
  }
  if(k===3){
    // 5・6番機。谷から左右に分かれ、左右の円弧から接線で下端を交差。
    const sign=i?-1:1,r=748,d=.82,tCurve=27
    const frac=Math.min(t/tCurve,1),theta=frac*(Math.PI+d)+.02*sin(tau*frac)
    const tail=Math.max(0,t-tCurve)*(Math.PI+d+.02*tau)*r/tCurve
    const side=16+r*(1-cos(theta))+tail*sin(theta)
    return point(out,sign*side,r*sin(theta)+tail*cos(theta),1180+sign*14)
  }
  if(k===4){
    const second=t>=31.5,sign=second?-1:1,phase=tau*(second?t-31.5:t)/31.5,a=phase+.03*sin(phase)
    return point(out,sign*635*(1-cos(a)),635*sin(a),603)
  }
  // 水平の5方向に開く。外側から先にバンクし、各機はそのまま別の方角へ抜ける。
  const [r,lag]=fan[i],turn=(i===0?0:Math.sign(r)*(i>2?1.15:.56))
  const start=i>2?11.7:12.25,dt=Math.max(0,t-start),angle=turn*Math.min(1,dt/5)
  const extra=Math.max(0,dt-5),radius=turn?5*141/turn:0
  out.x=r+radius*(1-cos(angle))+extra*141*sin(angle)
  out.z=(18.35-t)*141+lag-(turn?radius*sin(angle)+extra*141*cos(angle)-dt*141:0)
  out.y=480-lag*.15
  return out
}

// 白煙を止めた瞬間にも機体は見えている。未確認の場外経路は作らず、
// 輪を閉じた端点も短い接線でつなぎ、遠ざかる間だけ機影を残す。
const edge={}
function track(out,k,i,time){
  const [start,end]=passes[k],u=Math.max(start,Math.min(end,time))
  path(out,k,i,u-start)
  if(time===u)return out
  const step=time<u?.02:-.02
  path(edge,k,i,u-start+step)
  const mul=(time-u)/step
  out.x+=(edge.x-out.x)*mul
  out.y+=(edge.y-out.y)*mul
  out.z+=(edge.z-out.z)*mul
  return out
}

// 同じ絶対秒から姿勢を求め、シーク時も直前の航跡を持ち越さない。
export function aircraftAt(out,k,i,time){
  track(out,k,i,time)
  const a=track(before,k,i,time-1.8),b=track(after,k,i,time+1.8)
  const dx=(b.x-a.x)/3.6,dz=(b.z-a.z)/3.6
  const speed=Math.hypot(dx,dz)
  const ax=(b.x+a.x-2*out.x)/3.24,az=(b.z+a.z-2*out.z)/3.24
  out.yaw=Math.atan2(-dx,-dz)
  out.pitch=Math.atan2((b.y-a.y)/3.6,speed)+.022
  out.roll=-Math.atan((dx*az-dz*ax)/(speed*9.81))
  // 8の字の左右を切り替える区間では徐々に水平へ戻す。
  if(k===4)out.roll*=smooth(Math.abs(time-passes[k][0]-31.5)/2.45)
  return out
}
const before={},after={}

function airframe(){
  // ブルーインパルス T-4(視覚鑑賞用・脚収納)。単位m、Y上、-Z機首。
  // 寸法枠: z=-7.0(ピトー管先端)〜6.0(水平尾翼端の後縁)、x=±4.95
  // 写真は直接参照せず、依頼文の観察記述から造形。実行による確認は未実施。
  // 主翼の青帯は下面にも及ぶと解釈。写真02と異なる場合は false にする。
  const LOWER_BAND = true;

  const pos = [], col = [];
  const { abs, sin, cos, sign, pow, max, min, exp, sqrt, hypot, PI } = Math;
  const clamp = x => min(1, max(0, x));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const win = (z, a, b) => ss(a - .4, a, z) * (1 - ss(b, b + .4, z));
  const gs = (x, c, w) => exp(-(((x - c) / w) ** 2));
  const nrm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  // ---- 塗料(linear RGB) s:艶 k:空の映り込み raw:陰影計算なし ----
  const WHITE = { c: [.95, .955, .96], s: .10, k: 0 };
  const NAVY  = { c: [.012, .030, .135], s: .10, k: .020 };
  const BLUE  = { c: [.012, .125, .50], s: .10, k: .020 };
  const DEEP  = { c: [.010, .050, .27], s: .09, k: .015 };
  const RED   = { c: [.70, .012, .022], s: .05, k: 0 };
  const GLASS = { c: [.050, .062, .080], s: .35, k: .07 };
  const FRAME = { c: [.62, .65, .69], s: .06, k: 0 };
  const DIVID = { c: [.19, .21, .24], s: .05, k: .03 };
  const SEAM  = { c: [.58, .61, .65], s: 0, k: 0 };
  const METAL = { c: [.20, .19, .18], s: .10, k: .02 };
  const LIP   = { c: [.34, .32, .30], s: .10, k: .02 };
  const GLINT = { c: [.86, .91, .96], raw: true };
  const GLIN2 = { c: [.34, .41, .49], raw: true };
  const DUCT  = { c: [.34, .36, .39], raw: true };
  const HOLE  = { c: [.050, .047, .044], raw: true };

  // ---- 焼き込み陰影: 太陽+空+地面+下からの照り返し ----
  const SUN = nrm([-.38, .86, -.34]), HALF = nrm([-.30, .92, -.25]), UNDER = nrm([.18, -.95, .25]);
  const GND = [.30, .35, .42], SKY = [.47, .53, .61];
  const SUNC = [.55, .505, .44], BNC = [.20, .20, .18], REF = [.5, .7, 1];
  function shade(m, v){
    const a = v[6], c = m.c;
    if (m.raw) return c.map(q => clamp(q * a));
    const n = nrm([v[3], v[4], v[5]]);
    const d = max(0, dot(n, SUN)), b = max(0, dot(n, UNDER)), up = .5 + .5 * n[1];
    const s = m.s * pow(max(0, dot(n, HALF)), 26), r = m.k * max(0, n[1]) ** 2;
    return c.map((q, i) => clamp(
      a * (q * (GND[i] + (SKY[i] - GND[i]) * up + SUNC[i] * d + BNC[i] * b) + s + r * REF[i])));
  }

  // ---- 三角形の出力(頂点 = [x,y,z,nx,ny,nz,遮蔽]) ----
  function tri(a, b, c, m){
    const g = cross(sub(b, a), sub(c, a));
    if (hypot(g[0], g[1], g[2]) < 1e-8) return;
    const f = g[0] * (a[3] + b[3] + c[3]) + g[1] * (a[4] + b[4] + c[4]) + g[2] * (a[5] + b[5] + c[5]);
    for (const v of (f < 0 ? [a, c, b] : [a, b, c])) {
      const q = shade(m, v);
      pos.push(v[0], v[1], v[2]);
      col.push(q[0], q[1], q[2]);
    }
  }
  function fan(q, m){ for (let i = 1; i < q.length - 1; i++) tri(q[0], q[i], q[i + 1], m); }

  // ---- 塗り分け: 面そのものを凸多角形で切り分ける(重ね貼りなし=ちらつきなし) ----
  function region(uv, pts, m, ok){
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - p[1] * q[0]; });
    const s = area > 0 ? 1 : -1;
    const e = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = s / hypot(dx, dy);
      return [-dy * l, dx * l, (dy * p[0] - dx * p[1]) * l];
    });
    return { uv, e, m, ok: ok || (() => true) };
  }
  function disc(cu, cv, r, n){
    const a = [];
    for (let i = 0; i < n; i++) a.push([cu + r * cos(2 * PI * i / n), cv + r * sin(2 * PI * i / n)]);
    return a;
  }
  function cut(poly, d){
    const A = [], B = [];
    poly.forEach((a, i) => {
      const k = (i + 1) % poly.length, b = poly[k], p = d[i], q = d[k];
      if (p >= 0) A.push(a);
      if (p <= 0) B.push(a);
      if (p * q < 0) {
        const t = p / (p - q), m = a.map((x, j) => x + (b[j] - x) * t);
        A.push(m); B.push(m);
      }
    });
    return [A.length > 2 ? A : null, B.length > 2 ? B : null];
  }
  function paint(poly, regs, k, m){
    for (; k < regs.length; k++) {
      const r = regs[k];
      if (!r.ok(poly)) continue;
      let rest = poly;
      const outs = [];
      for (const e of r.e) {
        const d = rest.map(v => {
          const u = r.uv(v), q = e[0] * u[0] + e[1] * u[1] + e[2];
          return abs(q) < 1e-6 ? 0 : q;
        });
        const [A, B] = cut(rest, d);
        if (B) outs.push(B);
        rest = A;
        if (!rest) break;
      }
      if (!rest) continue;
      fan(rest, r.m);
      for (const o of outs) paint(o, regs, k + 1, m);
      return;
    }
    fan(poly, m);
  }
  const uvTop = v => [v[0], v[2]], uvSpan = v => [abs(v[0]), v[2]], uvSide = v => [v[2], v[1]];

  // ---- 格子面: 滑らかな法線を差分で求めて出力 ----
  function sheet(P, o){
    const m = P.length, n = P[0].length, cl = o.closed;
    const V = P.map((R, i) => R.map((p, j) => {
      const a = P[max(i - 1, 0)][j], b = P[min(i + 1, m - 1)][j];
      const c = R[cl ? (j + n - 1) % n : max(j - 1, 0)], d = R[cl ? (j + 1) % n : min(j + 1, n - 1)];
      let q = nrm(cross(sub(b, a), sub(d, c)));
      if (dot(q, o.out(p, i)) < 0) q = [-q[0], -q[1], -q[2]];
      return [p[0], p[1], p[2], q[0], q[1], q[2], o.ao ? o.ao(p, q) : 1];
    }));
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < (cl ? n : n - 1); j++) {
      const k = (j + 1) % n;
      let Q = [V[i][j], V[i + 1][j], V[i + 1][k], V[i][k]];
      if (o.hide && Q.every(v => o.hide(v))) continue;
      const g = o.dim ? o.dim(i, j) : 1;
      if (g !== 1) Q = Q.map(v => [v[0], v[1], v[2], v[3], v[4], v[5], v[6] * g]);
      const [a, b, c, d] = Q, ac = sub(a, c), bd = sub(b, d);
      const ts = dot(ac, ac) <= dot(bd, bd) + 1e-9 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      for (const t of ts) paint(t, o.regs || [], 0, o.mat(i, j));
    }
  }

  // ---- 断面 [z, 中心x, 中心y, 半幅, 上高, 下高, 角の丸み指数, 前後傾斜] ----
  function ring(S, n, s){
    const [z, cx, cy, w, hu, hd, e, rk] = S, R = [];
    for (let k = 0; k < n; k++) {
      const c = cos(2 * PI * k / n), q = sin(2 * PI * k / n);
      const x = w * sign(c) * pow(abs(c), 2 / e);
      const y = (q > 0 ? hu : hd) * sign(q) * pow(abs(q), 2 / e);
      R.push([s * (cx + x), cy + y, z + rk * y]);
    }
    return R;
  }
  const outOf = (S, s) => (p, i) => [p[0] - s * S[i][1], p[1] - S[i][2], 0];
  // 他の胴体部品の内部に完全に埋まる面を省くための判定
  function within(S, p, s){
    const z = p[2];
    if (z <= S[0][0] + .6 || z >= S[S.length - 1][0]) return false;
    let i = 0;
    while (S[i + 1][0] < z) i++;
    const t = (z - S[i][0]) / (S[i + 1][0] - S[i][0]);
    const q = S[i].map((x, j) => x + (S[i + 1][j] - x) * t);
    const x = abs(p[0] * s - q[1]) / q[3], dy = p[1] - q[2], y = abs(dy) / (dy > 0 ? q[4] : q[5]);
    return pow(x, q[6]) + pow(y, q[6]) < .88;
  }

  // ================= 中央胴体 =================
  const BODY = [
    [-6.40, 0, -.140, .004, .004, .004, 2.0, 0],
    [-6.33, 0, -.140, .085, .085, .085, 2.0, 0],
    [-6.12, 0, -.135, .190, .185, .190, 2.0, 0],
    [-5.75, 0, -.115, .305, .300, .310, 2.05, 0],
    [-5.30, 0, -.085, .405, .410, .420, 2.1, 0],
    [-4.85, 0, -.055, .475, .490, .515, 2.2, 0],
    [-4.30, 0, -.025, .530, .530, .610, 2.3, 0],
    [-2.60, 0,  .025, .590, .600, .735, 2.5, 0],
    [-2.00, 0,  .040, .600, .690, .760, 2.5, 0],
    [-1.45, 0,  .050, .615, .920, .780, 2.4, 0],
    [-0.90, 0,  .055, .635, .965, .790, 2.4, 0],
    [ 0.10, 0,  .060, .640, .950, .790, 2.4, 0],
    [ 1.20, 0,  .070, .620, .900, .770, 2.4, 0],
    [ 2.30, 0,  .100, .555, .800, .720, 2.3, 0],
    [ 3.30, 0,  .160, .460, .690, .610, 2.2, 0],
    [ 4.10, 0,  .225, .360, .560, .490, 2.1, 0],
    [ 4.80, 0,  .300, .265, .430, .380, 2.0, 0],
    [ 5.40, 0,  .365, .165, .285, .240, 2.0, 0],
    [ 5.85, 0,  .420, .004, .004, .004, 2.0, 0]
  ];
  // ================= 左右の吸気口〜エンジン部 =================
  const NAC = [
    [-2.10, .865, -.020, .205, .375, .375, 3.0, -.20],
    [-2.02, .865, -.020, .225, .400, .400, 3.0, -.20],
    [-1.60, .840, -.030, .270, .430, .430, 3.0, -.08],
    [-0.90, .790, -.060, .340, .470, .470, 2.8, 0],
    [ 0.00, .730, -.100, .410, .510, .510, 2.7, 0],
    [ 1.00, .680, -.140, .450, .540, .540, 2.5, 0],
    [ 2.00, .620, -.180, .450, .540, .540, 2.4, 0],
    [ 2.90, .560, -.210, .420, .500, .500, 2.3, 0],
    [ 3.70, .500, -.230, .360, .430, .430, 2.2, 0],
    [ 4.30, .460, -.245, .300, .350, .350, 2.1, 0],
    [ 4.70, .435, -.250, .260, .285, .285, 2.1, 0]
  ];

  sheet(BODY.map(q => ring(q, 20, 1)), {
    closed: true, out: outOf(BODY, 1), mat: () => WHITE,
    hide: v => within(NAC, v, 1) || within(NAC, v, -1),
    ao: p => {
      const x = abs(p[0]), y = p[1], z = p[2];
      return 1 - .20 * win(z, -1.3, 1.3) * gs(y, .58, .20)               // 翼付け根
               - (y < -.15 ? .24 * win(z, -1, 4.2) * gs(x, .42, .16) : 0); // 腹側の谷
    },
    regs: [
      // 機首側面の小さな日の丸(左右)
      region(uvSide, disc(-4.60, -.10, .16, 14), RED),
      // 白い先端の後ろから風防までの濃紺
      region(uvSide, [[-6.05, -.13], [-5.40, -.02], [-4.75, .22], [-4.35, .46], [-4.35, 1.2], [-6.05, 1.2]], NAVY),
      // 背面の鮮やかな青のしずく形
      region(uvTop, [[-.30, -2.45], [.30, -2.45], [.50, -1.90], [.53, -1.20], [.46, -.30], [.30, .80],
        [0, 2.10], [-.30, .80], [-.46, -.30], [-.53, -1.20], [-.50, -1.90]], BLUE,
        q => q.reduce((s, v) => s + v[1], 0) > .2 * q.length)
    ]
  });

  // 機首の細い管
  const PITOT = [
    [-7.00, 0, -.14, .010, .010, .010, 2, 0],
    [-6.72, 0, -.14, .014, .014, .014, 2, 0],
    [-6.36, 0, -.14, .030, .030, .030, 2, 0]
  ];
  sheet(PITOT.map(q => ring(q, 6, 1)), { closed: true, out: outOf(PITOT, 1), mat: () => FRAME });

  // ================= 段付きバブルキャノピー [z, 半幅, 裾y, 頂y, 傾斜] =================
  const CAN = [
    [-5.000, .060, .30, .400, 0],
    [-4.820, .220, .28, .585, 0],
    [-4.550, .335, .27, .800, .05],
    [-4.250, .405, .27, .955, .12],
    [-4.200, .412, .27, .975, .12],
    [-3.800, .455, .28, 1.095, .07],
    [-3.100, .478, .31, 1.185, 0],
    [-3.055, .478, .31, 1.200, 0],
    [-2.750, .478, .34, 1.300, 0],
    [-2.350, .465, .40, 1.350, 0],
    [-1.950, .425, .50, 1.300, 0],
    [-1.600, .350, .65, 1.185, 0],
    [-1.300, .240, .82, 1.045, 0],
    [-1.080, .100, .90, .960, 0]
  ];
  const G1 = [[-.16, -4.05], [-.225, -3.60], [-.215, -3.20], [-.185, -3.60]];
  const G2 = [[-.20, -2.95], [-.245, -2.50], [-.20, -1.95], [-.19, -2.50]];
  const flip = a => a.map(p => [-p[0], p[1]]);
  sheet(CAN.map(([z, w, b, t, rk]) => {
    const R = [];
    for (let k = 0; k <= 10; k++) {
      const a = PI * k / 10, h = (t - b) * pow(max(0, sin(a)), .92);
      R.push([w * cos(a), b + h, z + rk * h]);
    }
    return R;
  }), {
    out: (p, i) => [p[0], p[1] - CAN[i][2] + .02, 0],
    mat: i => i === 3 ? FRAME : i === 6 ? DIVID : GLASS,
    regs: [
      region(uvTop, G1, GLINT), region(uvTop, G2, GLINT),
      region(uvTop, flip(G1), GLIN2), region(uvTop, flip(G2), GLIN2)
    ]
  });

  // ================= 翼型面(上下または左右の2面) 断面 [位置, 前縁z, 後縁z, 厚比] =================
  const yt = f => 5 * (.2969 * sqrt(f) - .126 * f - .3516 * f * f + .2843 * f ** 3 - .1036 * f ** 4);
  function foil(st, fr, place, dir, o){
    for (const g of [1, -1]) {
      sheet(st.map(([s, le, te, t]) => fr.map(f =>
        place(s, g * yt(f) * t * (te - le), le + (te - le) * f))), {
        out: () => [dir[0] * g, dir[1] * g, dir[2] * g],
        mat: o.mat, dim: o.dim, ao: o.ao, regs: o.regs ? o.regs(g) : []
      });
    }
  }

  // 主翼(下反角約7度、外翼前縁に段)
  const wl = x => -1.95 + .6207 * x - (x >= 3.1 ? .09 : 0), wt = x => 1.15 + .22 * x;
  const WING = [
    [.45, wl(.45), wt(.45), .110],
    [.90, wl(.90), wt(.90), .108],
    [1.45, wl(1.45), wt(1.45), .105],
    [2.05, wl(2.05), wt(2.05), .102],
    [3.09, wl(3.09), wt(3.09), .100],
    [3.10, wl(3.10), wt(3.10), .100],
    [4.50, wl(4.50), wt(4.50), .095],
    [4.86, wl(4.86) + .03, wt(4.86), .090],
    [4.95, wl(4.95) + .20, wt(4.95) - .04, 0]
  ];
  const sun = region(uvSpan, disc(3.55, 1.04, .40, 16), RED);
  const band = region(uvSpan, [[.88, -1.60], [1.35, -1.30], [2.78, 1.90], [1.76, 1.75]], BLUE);
  const split = region(uvSpan, [[2.935, 1.33], [2.960, 1.33], [2.960, 2.00], [2.935, 2.00]], SEAM);

  // 増槽
  const TANK = [[-1.75, .004], [-1.58, .09], [-1.15, .175], [-.50, .23], [.50, .235], [1.20, .195], [1.70, .12], [2.05, .004]]
    .map(([z, r]) => [z, 2.05, -.22, r, r, r, 2, 0]);

  // 吸気口の内側と排気口
  const INLET = [
    NAC[0],
    [-2.09, .865, -.02, .178, .345, .345, 3.0, -.20],
    [-1.45, .840, -.03, .165, .320, .320, 2.6, 0],
    [-1.45, .840, -.03, 0, 0, 0, 2, 0]
  ];
  const NOZZLE = [
    NAC[NAC.length - 1],
    [4.97, .430, -.255, .205, .212, .212, 2, 0],
    [4.96, .430, -.255, .175, .182, .182, 2, 0],
    [4.50, .435, -.250, 0, 0, 0, 2, 0]
  ];

  for (const s of [1, -1]) {
    // エンジン部外皮
    sheet(NAC.map(q => ring(q, 14, s)), {
      closed: true, out: outOf(NAC, s), mat: () => WHITE,
      hide: v => within(BODY, v, 1),
      ao: p => 1 - .22 * win(p[2], -1.1, 1.3) * ss(0, .35, p[1])
                 - (p[1] < -.2 ? .24 * win(p[2], -1, 4.2) * gs(abs(p[0]), .36, .15) : 0)
    });
    // 丸い唇から暗い奥へ
    sheet(INLET.map(q => ring(q, 14, s)), {
      closed: true, out: outOf(INLET, s), mat: i => i === 0 ? WHITE : DUCT,
      ao: p => p[2] > -1.6 ? .10 : 1
    });
    // 暗い金属の排気口
    sheet(NOZZLE.map(q => ring(q, 14, s)), {
      closed: true, out: outOf(NOZZLE, s), mat: i => i === 0 ? METAL : i === 1 ? LIP : HOLE,
      ao: p => p[2] < 4.6 ? .25 : 1
    });

    // 主翼
    foil(WING, [0, .02, .08, .22, .5, .755, .768, 1],
      (x, h, z) => [s * x, .56 - .1228 * x + h, z], [0, 1, 0], {
        mat: () => WHITE,
        dim: (i, j) => j === 5 && i < 6 ? .62 : 1, // 操縦面の細い境
        ao: (p, n) => {
          const x = abs(p[0]);
          return n[1] > 0 ? 1 - .14 * gs(x, .70, .35)
                          : 1 - .30 * gs(x, .95, .45) - .10 * gs(x, 2.05, .30);
        },
        regs: g => g > 0 || LOWER_BAND ? [sun, band, split] : [sun, split]
      });

    // 水平尾翼(翼端のみ青)
    foil([[.05, 3.73, 5.675, .080], [1.78, 4.93, 5.936, .075], [2.10, 5.17, 5.985, .070], [2.20, 5.36, 6.0, 0]],
      [0, .04, .18, .5, 1],
      (x, h, z) => [s * x, .30 - .10 * x + h, z], [0, 1, 0], {
        mat: i => i >= 1 ? DEEP : WHITE,
        ao: p => abs(p[0]) < .2 ? .84 : 1
      });

    // 増槽(上半分は白、下半分は濃い青)
    sheet(TANK.map(q => ring(q, 10, s)), {
      closed: true, out: outOf(TANK, s), mat: (i, j) => j < 5 ? WHITE : DEEP,
      ao: p => 1 - .22 * win(p[2], -.5, 1.4) * ss(-.20, 0, p[1])
    });
    // 増槽の支柱(上端は翼内、下端は増槽内に埋める)
    foil([[-.06, -.60, 1.05, .05], [.285, -.45, 1.15, .05]], [0, .08, .4, 1],
      (y, h, z) => [s * 2.05 + h, y, z], [1, 0, 0], {
        mat: () => WHITE, ao: p => p[1] > 0 ? .72 : .86
      });
  }

  // ================= 垂直尾翼(上部が濃青、方向舵の細い境) =================
  foil([[.60, 2.38, 5.175, .080], [2.05, 3.962, 5.666, .080], [2.70, 4.69, 5.885, .070], [2.80, 4.95, 5.915, 0]],
    [0, .03, .14, .4, .715, .728, 1],
    (y, h, z) => [h, y, z], [1, 0, 0], {
      mat: i => i >= 1 ? DEEP : WHITE,
      dim: (i, j) => j === 4 && i < 2 ? .62 : 1,
      ao: p => p[1] < .7 ? .86 : 1
    });

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return geo;
}

// 断面の中心から縁にかけて透明になる帯を交差させる。噴出直後に点を割き、
// 遠い部分は発生時刻の刻みを固定。シーク、停止、追従カメラから独立させる。
function smoke(lite){
  const layers=lite?2:3,steps=lite?92:175,close=lite?22:47,middle=lite?34:72,stride=layers*5
  const count=6*steps*stride
  const g=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(3*count),3)
  const colors=new T.BufferAttribute(new Float32Array(4*count),4)
  g.setAttribute('position',positions.setUsage(T.DynamicDrawUsage))
  g.setAttribute('color',colors.setUsage(T.DynamicDrawUsage))
  const faces=[]
  for(let i=0;i<6;i++)for(let j=1;j<steps;j++)for(let layer=0;layer<layers;layer++){
    const base=(i*steps+j)*stride+layer*5
    for(let e=0;e<4;e++){
      const a=base+e,b=a+1
      faces.push(a,b,a-stride,b,b-stride,a-stride)
    }
  }
  g.setIndex(faces)
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,
    forceSinglePass:true,depthWrite:false,toneMapped:false})
  const mesh=new T.Mesh(g,material)
  mesh.frustumCulled=false
  mesh.name='展示飛行の白煙'
  const p={},q={}
  function update(k,t){
    const [begin,end,n,lifetime]=passes[k]
    // 冒頭とデルタは6機・5本。写真では先頭機の後ろに発煙が見えない。
    const first=+(k===0||k===1),trails=n-first
    const start=begin-(k===0?4:0),cut=passes[k+1]?.[0]??blueAct.duration
    const dt=Math.min(end-start,lifetime)/(steps-middle-2)
    mesh.visible=t>start&&t<end+lifetime
    if(!mesh.visible)return
    g.setDrawRange(0,trails*(steps-1)*layers*24)
    for(let i=first;i<n;i++){
      const ign=start+.06*(i%3),off=end-.085*(i%4),head=Math.min(t,off)
      const fineStep=.17/(close-2),front=Math.floor(head/fineStep)*fineStep
      const near=front-(close-2)*fineStep,midStep=.85/(middle-close-1)
      const mid=Math.floor(near/midStep)*midStep,anchor=Math.floor((mid-.85)/dt)*dt
      for(let j=0;j<steps;j++){
        const at=Math.max(ign,j===0?head:j<close?front-(j-1)*fineStep:
          j<middle?mid-(j-close)*midStep:anchor-(j-middle)*dt)
        const age=Math.max(0,t-at),u=saturate(age/lifetime)
        track(p,k,i,at)
        track(q,k,i,at-.03)
        const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz),rx=dz/len,rz=-dx/len
        // 一条に見える機尾を起点に、古い部分ほど風に流れ、縁が崩れる。
        const seed=at*2.7+i*17.91,wave=sin(seed*.63),puff=sin(seed*2.63+.91*wave)
        const fringe=Math.max(0,1-(head-at)/.17)
        const fine=.39*Math.max(0,1-(head-at)/1.05)*sin(seed*21.74)
          +fringe*(.61*sin(seed*189.3+3.74*sin(seed*85.6))+.46*sin(seed*265.8+4.3*wave))
        const drift=age*(1.23+.107*wave),eddy=age*(.073*puff+.04*cos(seed*1.42))+.12*fine
        const x=p.x+dx*5.08/len+drift+rx*eddy,z=p.z+dz*5.08/len-.416*drift+rz*eddy
        const y=p.y-.32+(q.y-p.y)*5.08/len+age*(.084*sin(seed)+.06*puff-.035)+.13*fine
        const width=(.35+.79*(1-Math.exp(-age*38))+1.085*Math.sqrt(age)+age*.233)
          *(1+.103*wave+(.14+.24*u)*puff+.18*fine)
        const dissipate=1-smooth((u-.23)/.77)
        const scatter=.5+.5*sin(seed*1.9+wave)
        const fade=smooth((cut-t)/(9+10*scatter+i*.69))
        const density=(.926+.045*wave+.075*fine)*(1-smooth(age/53)*(.08+.815*scatter))
        const alpha=fade*dissipate*density*smooth((at-ign)/.52)*smooth((off-at)/.092)
        for(let layer=0;layer<layers;layer++){
          const a=layer*Math.PI/layers+.32+.14*wave+.07*puff+.19*fine
          const swirl=sin(seed*1.43+layer*2.5+fine*2.4)
          const radius=width*(1+.17*swirl),h=radius*cos(a),v=radius*sin(a)
          const curl=(.55*u+.083)*swirl+.13*fine
          const offset=((i-first)*steps+j)*stride+layer*5
          for(let e=0;e<5;e++){
            const d=e-2,scale=d===0?0:Math.sign(d)*(Math.abs(d)===1?.412:1)
            const glow=saturate(.87+.046*scale+.038*puff+.082*fine+.055*swirl)
            const opacity=d===0?(lite?.77:.655):Math.abs(d)===1?(lite?.53:.423)*(1+.19*swirl):0
            positions.setXYZ(offset+e,x+rx*h*(scale+curl),y+v*(scale+curl),z+rz*h*(scale+curl))
            colors.setXYZW(offset+e,glow*.977,glow*.991,glow,alpha*opacity)
          }
        }
      }
    }
    positions.needsUpdate=colors.needsUpdate=true
  }
  return {mesh,update}
}

export function blueImpulse(scene,lite,renderer){
  // 展開版の変換済み材質に合わせ、機体はRGBのインスタンス、煙はRGBAの一枚のメッシュ。
  const fleet=new T.InstancedMesh(airframe(),new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,toneMapped:false}),6)
  fleet.instanceMatrix.setUsage(T.DynamicDrawUsage)
  fleet.name='ブルーインパルス T-4'
  fleet.frustumCulled=false
  const plume=smoke(lite)
  const group=new T.Group()
  group.name='7月13日の展示飛行'
  group.add(fleet,plume.mesh)
  group.visible=false
  scene.add(group)
  let previous=-1
  const pose=new T.Object3D(),p={}
  function update(t){
    const k=passes.findLastIndex(([start])=>t>=start)
    group.visible=k>=0&&t<blueAct.duration&&t<passes[k][1]+passes[k][3]
    if(!group.visible||previous===t)return
    previous=t
    const [,end,n]=passes[k]
    fleet.visible=t<end+15
    fleet.count=n
    if(fleet.visible){
      for(let i=0;i<n;i++){
        aircraftAt(p,k,i,t)
        pose.position.set(p.x,p.y,p.z)
        pose.scale.setScalar(1-smooth((t-end-10)/5))
        pose.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
        pose.updateMatrix()
        fleet.setMatrixAt(i,pose.matrix)
      }
      fleet.instanceMatrix.needsUpdate=true
    }
    plume.update(k,t)
  }
  function dispose(){
    group.removeFromParent()
    renderer?.releaseDetails?.([fleet,plume.mesh])
    fleet.dispose()
    for(const obj of group.children){obj.geometry.dispose();obj.material.dispose()}
  }
  return {group,update,dispose}
}
