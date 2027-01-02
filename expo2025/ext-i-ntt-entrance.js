// NTT（エヌ・ティ・ティ）館の北の棟（ZONE3）、出口のある北東の面。布のひさし、館名、柱を受ける金具、床まで張った紐と結んだ布。
// 寸法は公式VR 158番と159番の画素を、棟の壁の面（v=-8）へ投影して交わらせた。2地点の食い違いは0.3m以内。
// 出口の仕切りの鎖と帯は閉館後の姿なので足さない。壁の足元の苔の植え床は植栽の担当へ依頼した。
export const canopy={u:[5.27,9.02],v:[-8,-12.4],beam:[2.83,2.97],hook:2.73,sag:.17,pitch:.55}
export const sign={u:4.36,y:1.65,k:.00167,starts:[0,.30,.59],from:3,shift:1.04,spread:1.05,mark:2.96,markScale:1.15}
export const plates={y:[4.22,4.58],half:.15,out:.12}
// 紐: 床の点 u,v と、布を結んだ高さ
export const cords=[[11.34,-9.04,[1.87,1.10,.91]],[10.37,-9.15,[1.97,1.30,1.14,.58]],[9.30,-9.25,[2.0,.88,.54]],[7.20,-9.43,[2.14,1.34,.86]],
  [3.40,-9.97,[.70]],[8.54,-10.81,[1.09,.61,.36]],[8.31,-11.53,[1.58,1.28,.51]],[9,-12.32,[1.91,1.58,1.18]]]
const steel=0xcccac6,cloth=0xdcdeda,cord=0xebeae5
export function nttEntrance(o,plain,detail,letters,shapes,chiffon){
  const p=o.space,h=o.h
  const box=(b,u,U,y,Y,v,V,c)=>{
    const q=(i,j,k)=>p(i?U:u,j?Y:y,k?V:v)
    b.quad(q(0,0,0),q(1,0,0),q(1,0,1),q(0,0,1),c);b.quad(q(0,1,0),q(1,1,0),q(1,1,1),q(0,1,1),c)
    for(const k of [0,1]){b.quad(q(0,0,k),q(1,0,k),q(1,1,k),q(0,1,k),c);b.quad(q(k,0,0),q(k,0,1),q(k,1,1),q(k,1,0),c)}
  }
  // ひさしの枠。左右と先の溝形の梁、中ほどの垂木、斜めの引き線。
  const {u:[a,b],v:[near,tip],beam:[y,Y],hook,sag,pitch}=canopy,t=.012
  for(const u of [a,b-.06]){
    box(plain,u,u+.06,Y-t,Y,tip,near,steel);box(plain,u,u+.06,y,y+t,tip,near,steel);box(plain,u===a?u:u+.06-t,u===a?u+t:u+.06,y,Y,tip,near,steel)
  }
  box(plain,a,b,y,Y,tip,tip+.06,steel);box(plain,a,b,y,Y,near-.05,near,steel);box(plain,7.12,7.17,y+.02,Y,tip,near,steel)
  for(const [l,r]of [[a,7.12],[7.17,b]]){detail.bar(p(l,y+.07,tip),p(r,y+.07,near),.008,steel,4);detail.bar(p(r,y+.07,tip),p(l,y+.07,near),.008,steel,4)}
  // 布。約0.55mごとの金具から下がり、間がたるむ。
  const waves=Math.round((near-tip-.1)/pitch),n=waves*6,at=i=>{const f=i/n;return [near-.05-(near-tip-.1)*f,hook-sag*Math.abs(Math.sin(Math.PI*waves*f))]}
  for(let i=0;i<n;i++){const [v,s]=at(i),[V,S]=at(i+1);plain.quad(p(a+.07,s,v),p(b-.07,s,v),p(b-.07,S,V),p(a+.07,S,V),cloth)}
  for(let i=0;i<=waves;i++){const [v]=at(i*6);for(const u of [a+.05,b-.05])detail.bar(p(u,hook-.01,v),p(u,y+.02,v),.012,cord,5)}
  // 屋根の腕を受ける、壁の白い金具。
  for(let i=0;i<=6;i++){const u=Math.max(-h+plates.half,Math.min(h-plates.half,-h+2*h*i/6));box(plain,u-plates.half,u+plates.half,...plates.y,-h-plates.out,-h,0xebeae5)}
  // 館名。西の面と同じ字の輪郭で、NTTの字間だけ広い。
  let pen=0;const k=sign.k
  const put=(x,y)=>p(sign.u-x,y,-h-.012)
  letters.forEach(([width,loops],i)=>{
    const start=pen;pen+=.00155*(width+38);if(!loops.length)return
    const j=letters.slice(0,i).filter(l=>l[1].length).length,x0=j<sign.from?sign.starts[j]:sign.shift+sign.spread*(start-.83)
    const pts=loops.flat().map(([x,y])=>detail.pt(put(x0+x*k,sign.y+sign.k*102-y*k),0x38363a))
    for(const [a,b,c]of shapes(loops))detail.ids.push(pts[a],pts[b],pts[c])
  })
  for(const [x,dy,r]of [[0,0,.17],[.218,0,-.28],[.045,-.219,-.43],[.281,-.208,.45]]){
    const s=sign.markScale,q=(a,b)=>put(sign.mark+(x+.072+a*Math.cos(r)-b*Math.sin(r))*s,2.05+(dy+b*Math.cos(r)+a*Math.sin(r))*s)
    detail.quad(q(-.072,-.085),q(.072,-.085),q(.072,.085),q(-.072,.085),0x39373b)
  }
  // 紐と、結んだ薄布。色はこの館の布の色の表に、公式VR 158番のこの紐で目立つ青緑、緑、青を足して選ぶ（足した4色は推定。公式の説明では全部で30色）。
  let seed=4099;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
  const vivid=chiffon.filter(c=>{const m=[c>>16&255,c>>8&255,c&255];return Math.max(...m)-Math.min(...m)>44}).concat(...Array(5).fill([0x6fbfbb,0x7cc7a0,0x86a6d8,0x93d2d0]))
  for(const [u,v,knots]of cords){
    const d=Math.max(Math.abs(u),Math.abs(v))-h
    if(u!==9)detail.bar(p(u,0,v),p(u,Math.min(5.9,o.H+.36*d),v),.009,cord,5)
    detail.bar(p(u,0,v),p(u,.016,v),.045,steel,10)
    for(const y of knots){
      detail.bar(p(u,y-.03,v),p(u,y+.03,v),.026,vivid[Math.floor(r()*vivid.length)],6)
      for(let i=0,m=5+Math.floor(r()*4);i<m;i++){
        const c=vivid[Math.floor(r()*vivid.length)],f=r()*Math.PI*2,L=.16+.30*r(),w=.018+.026*r(),out=.05+.11*r(),e=[Math.cos(f),Math.sin(f)],g=[-e[1],e[0]]
        const line=[0,.33,.68,1].map(s=>[out*Math.sin(s*2.1),y+.02-L*s*(.72+.28*s),w*(.45+1.1*s*(1-.45*s)),(r()-.5)*.03])
        for(let j=1;j<4;j++){
          const E=(q,s)=>p(u+e[0]*q[0]+g[0]*(s*q[2]+q[3]),q[1],v+e[1]*q[0]+g[1]*(s*q[2]+q[3])),A=line[j-1],B=line[j]
          detail.quad(E(A,-1),E(A,1),E(B,1),E(B,-1),c)
        }
      }
    }
  }
}
