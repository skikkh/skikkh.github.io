// 水飲み台の手本と置き場所。豆形の白い受け皿、灰色の円い柱、立形の飲み口、押し栓、横の蛇口、足元の格子の受け。
// 形は公式VR（128、153、362、412、413）と、2025年7月の記事の写真。根拠と未確認は統合.md
// 局所座標: 円柱の中心が原点、x=受け皿の細い端の向き、y=上。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const TAU=Math.PI*2,BOWL=0xebe7e0,POST=0xa8b3bd,STEEL=0x9aa1a5,DARK=0x3a3e41
// [円柱のX,Z,細い端の向き(rad、東から南へ),足元の格子の受けが見えるか]
export const spots=[[-80.130,-92.492,-1.100,false], /* 412 413 空中写真 */
  [483.211,-63.264,2.356,true], /* 128 153 */
  [22.67,-163.49,-3.097,true] /* 362 */,
  [-280.76,79.59,2.89,true] /* 871。868にも同じ形と足元の受けが写る */,
  [296.96,170.09,-1.92,false] /* 673 87。ごみ箱の列の回収機の隣 */]
export const TOP=.87,LENGTH=.70

// 円い大きい端と細い端をつなぐ輪郭。s=縁からの内向きの寄せ
function outline(s,n){
  const A=.18-s,a=.115-s,x0=0,x1=.405,k=[]
  for(let i=0;i<=n;i++){const t=Math.PI/2+i*Math.PI/n;k.push([x0+A*Math.cos(t),A*Math.sin(t)])}
  // 大きい端から細い端へのくびれ
  const neck=(sg)=>[.3,.6].map(u=>{const e=u*u*(3-2*u);return [x0+(x1-x0)*u,sg*(A+(a-A)*e-.012*Math.sin(Math.PI*u))]})
  k.push(...neck(-1))
  for(let i=0;i<=n;i++){const t=-Math.PI/2+i*Math.PI/n;k.push([x1+a*Math.cos(t),a*Math.sin(t)])}
  k.push(...neck(1).reverse())
  return k
}
function geometry(fine,drain){
  const P=[],C=[],col=new T.Color()
  const tri=(a,b,c,h)=>{col.set(h).convertLinearToSRGB();for(const q of[a,b,c]){P.push(...q);C.push(col.r,col.g,col.b)}}
  const quad=(a,b,c,d,h)=>{tri(a,b,c,h);tri(a,c,d,h)}
  // 輪を下から上へ重ねる。外から見て表になる向き
  const loft=(rings,h)=>{for(let j=0;j+1<rings.length;j++){const p=rings[j],q=rings[j+1],n=p.length;for(let i=0;i<n;i++){const k=(i+1)%n;quad(p[i],q[i],q[k],p[k],Array.isArray(h)?h[j]:h)}}}
  const cap=(r,h)=>{const n=r.length,c=[0,1,2].map(j=>r.reduce((s,p)=>s+p[j],0)/n);for(let i=0;i<n;i++)tri(c,r[(i+1)%n],r[i],h)}
  const disc=(x,y,z,r,n)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*TAU/n),y,z+r*Math.sin(i*TAU/n)])
  // 折れ線に沿う管
  const pipe=(pts,r,n,h)=>{
    const v=pts.map(p=>new T.Vector3(...p)),up=new T.Vector3(0,0,1)
    const rings=v.map((p,i)=>{const d=v[Math.min(i+1,v.length-1)].clone().sub(v[Math.max(i-1,0)]).normalize(),a=(Math.abs(d.z)>.9?new T.Vector3(1,0,0):up).clone().cross(d).normalize(),b=d.clone().cross(a);return Array.from({length:n},(_,k)=>p.clone().addScaledVector(a,-r*Math.cos(k*TAU/n)).addScaledVector(b,r*Math.sin(k*TAU/n)).toArray())})
    loft(rings,h);cap(rings.at(-1),h);cap(rings[0].slice().reverse(),h)
  }
  const box=(x0,x1,y0,y1,z0,z1,h)=>{const r=y=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];loft([r(y0),r(y1)],h);cap(r(y1),h)}
  const n=fine?9:4,m=fine?20:8,at=(s,y)=>outline(s,n).map(([x,z])=>[x,y,z])
  // 円柱
  loft([disc(0,0,0,.095,m),disc(0,TOP-.10,0,.095,m)],POST)
  // 受け皿の下: 縁の輪郭から円柱の寸法へすぼめる
  const low=at(.03,TOP-.062),neck=low.map(([x,,z])=>[x*.42,TOP-.105,z*.62])
  loft([neck,low],BOWL);cap(neck.slice().reverse(),BOWL)
  loft(fine?[low,at(.008,TOP-.052),at(0,TOP-.035),at(0,TOP-.014),at(.007,TOP-.003),at(.018,TOP),at(.032,TOP-.004),at(.05,TOP-.022),at(.08,TOP-.03)]:[low,at(0,TOP-.03),at(.01,TOP),at(.045,TOP-.02)],BOWL)
  cap(at(fine?.08:.045,TOP-(fine?.03:.02)),BOWL)
  // 足元の格子の受け。蛇口の下
  if(drain){
    box(-.6,-.1,0,.004,-.25,.25,STEEL);box(-.575,-.125,.004,.0055,-.225,.225,DARK)
    if(fine)for(let i=1;i<12;i++){const u=-.575+i*.45/12;box(u-.004,u+.004,.0055,.008,-.225,.225,STEEL)}
  }
  if(fine){
    // 点検の扉の縦の継ぎ目
    for(const t of [.75]){const q=(d,y,r)=>[r*Math.cos(t+d),y,r*Math.sin(t+d)];quad(q(-.012,.10,.0956),q(-.012,.74,.0956),q(.012,.74,.0956),q(.012,.10,.0956),0x555b5e)}
    // 排水口
    cap(disc(.03,TOP-.0285,.03,.024,10),STEEL);cap(disc(.03,TOP-.0275,.03,.015,8),DARK)
    // 立形の飲み口。台座、胴、曲がった口、ハンドル
    const y=TOP-.03,x=-.11
    pipe([[x,y-.004,0],[x,y+.028,0]],.036,12,BOWL);pipe([[x,y+.03,0],[x,y+.105,0]],.013,8,STEEL)
    pipe([[x,y+.075,0],[x+.035,y+.095,0],[x+.06,y+.088,0],[x+.068,y+.07,0]],.008,6,STEEL)
    pipe([[x,y+.105,0],[x,y+.12,0]],.018,8,STEEL);pipe([[x,y+.115,-.03],[x,y+.115,.03]],.006,6,STEEL)
    // 細い端の押し栓
    pipe([[.43,y,0],[.43,y+.045,0]],.013,8,STEEL);pipe([[.43,y+.045,0],[.43,y+.058,0]],.017,8,STEEL)
  }
  // 円柱の横の蛇口。細い端と反対の側
  const f=fine?6:3
  pipe([[-.09,.52,0],[-.165,.52,0],[-.195,.505,0],[-.205,.47,0]],.011,f,STEEL)
  if(fine){pipe([[-.145,.525,0],[-.145,.565,0]],.008,6,STEEL);pipe([[-.145,.565,-.028],[-.145,.565,.028]],.006,6,STEEL);pipe([[-.173,.565,0],[-.117,.565,0]],.006,6,STEEL)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();smooth(g);return g
}
// 角の浅い面だけ法線をならす
function smooth(g){
  const p=g.attributes.position,n=g.attributes.normal,m=new Map(),N=[]
  for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join();(m.get(k)??m.set(k,[]).get(k)).push(i);N.push([n.getX(i),n.getY(i),n.getZ(i)])}
  for(const l of m.values())for(const i of l){const s=[0,0,0];for(const j of l){const d=N[i][0]*N[j][0]+N[i][1]*N[j][1]+N[i][2]*N[j][2];if(d>.72)for(let k=0;k<3;k++)s[k]+=N[j][k]}const r=Math.hypot(...s)||1;n.setXYZ(i,s[0]/r,s[1]/r,s[2]/r)}
}
export const fountainGeometry=geometry
const FAR=70,NEAR=12
export function fountains(scene,light,list=spots){
  const mat=light.material(10,null,[1.22,1.177,1.143],true);mat.vertexColors=true
  const items=list.map(([x,z,t,drain])=>({x,z,t,drain,g:null})),shape={}
  return p=>{for(const e of items){
    const d=Math.hypot(p.x-e.x,p.y,p.z-e.z),on=d<FAR
    if(on&&!e.g){
      const [fine,far]=shape[e.drain]??=[geometry(true,e.drain),geometry(false,e.drain)]
      e.g=new T.Group();e.g.name='水飲み台';e.g.position.set(e.x,0,e.z);e.g.rotation.y=-e.t
      e.a=new T.Mesh(fine,mat);e.b=new T.Mesh(far,mat);e.g.add(e.a,e.b)
      const ao=contacts(e.g);ao(0,0,.17,.17,.4,0,.009,.16);ao.add();scene.add(e.g)
    }
    if(e.g){e.g.visible=on;e.a.visible=d<NEAR;e.b.visible=!e.a.visible}
  }}
}
