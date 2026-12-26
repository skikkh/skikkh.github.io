// 西端2館の共通部品。壁・天井の鉄骨・空調・灯りのレール・配管と、繰り返しの家具。
import * as T from './lib/three.module.min.js'
import {world} from './market-west-visit-plan.js'
import {K,builder} from './market-west-visit-kit.js'
import {FD,CEIL,pin} from './hall-n05-plan.js'
export {K,T,builder}
export const Y=v=>FD+v
export const wall=(b,x,y,l,h,col,k=0,p=0)=>b.quad([x[0],l,x[1]],[y[0],l,y[1]],[y[0],h,y[1]],[x[0],h,x[1]],col,k,p)
const STEEL=0x7d8083
// 露出した鉄骨とデッキプレート、灯りのレール。rail はレールと灯具の色。
export function overhead(b,room,[l,r,a,z],{rail,roof,beam},mobile){
  b.poly(room,CEIL,roof,K.roof,0,-1)
  const ok=(s,t)=>pin(room,s,t),span=(f,from,to,draw)=>{let s=null;for(let u=from;u<=to+.2;u+=.2){const on=u<=to&&f(u);if(on&&s===null)s=u;if(!on&&s!==null){if(u-.2-s>.5)draw(s,u-.2);s=null}}}
  for(let s=l+2.2;s<r;s+=4.4)span(t=>ok(s,t),a+.1,z-.1,(x,y)=>{b.box(s,(x+y)/2,9.28,9.30,.2,y-x,beam);b.box(s,(x+y)/2,9.30,9.72,.03,y-x,beam,0,0,0,15)})
  for(let t=a+1.6;t<z;t+=mobile?4.8:2.4)span(s=>ok(s,t),l+.1,r-.1,(x,y)=>b.box((x+y)/2,t,9.52,9.74,y-x,.09,beam,0,0,0,37))
  for(let t=a+2.1;t<z-.6;t+=3.6)span(s=>ok(s,t),l+.5,r-.5,(x,y)=>{b.box((x+y)/2,t,8.80,8.84,y-x,.04,rail);for(let s=x+.6;s<y;s+=mobile?3.6:1.9){b.cyl(s,t+.05,8.56,8.76,.046,.046,rail,0,0,8,0);b.cyl(s,t+.05,8.552,8.562,.043,.043,0xfff3df,K.glow,1.45,8,2)}for(let s=x+1;s<y;s+=4)b.rod([s,8.84,t],[s,9.6,t],.006,STEEL,0,0,3)})
}
export function cassette(b,s,t,y=8.5){b.box(s,t,y,y+.05,.95,.95,0xf3f3f1);b.box(s,t,y+.05,y+.3,.84,.84,0xb9bcbd);b.box(s,t,y-.004,y,.5,.5,0xc9cbcb,K.grid,.03);for(const [x,z,w,d] of [[0,.36,.6,.07],[0,-.36,.6,.07],[.36,0,.07,.6],[-.36,0,.07,.6]])b.box(s+x,t+z,y-.006,y,w,d,0x55585a);for(const x of [-.4,.4])b.rod([s+x,y+.3,t+x],[s+x,9.5,t+x],.006,STEEL,0,0,3)}
// 銀色の保温材を巻いた丸い配管。つなぎ目の帯を付ける。
export function duct(b,q,r,c=0xb6b9ba){b.line(q,r,c,K.metal,0,10);for(let i=1;i<q.length;i++){const a=q[i-1],d=q[i],n=Math.floor(Math.hypot(d[0]-a[0],d[2]-a[2])/1.6);for(let j=1;j<=n;j++){const u=j/(n+1),e=[0,1,2].map(k=>a[k]+(d[k]-a[k])*u),h=[0,1,2].map(k=>e[k]+(d[k]-a[k])*.012);b.rod(e,h,r*1.05,0x9da1a3,0,0,10)}}}
// 平面の向き a の家具を置く行列。
const O=world(0,0,0),axis=(s,t)=>{const p=world(s,0,t),x=p[0]-O[0],z=p[2]-O[2],m=Math.hypot(x,z);return [x/m,z/m]}
export function place(s,y,t,a=0,k=1){const c=Math.cos(a),e=Math.sin(a),[x,z]=axis(c,e),[u,w]=axis(-e,c),p=world(s,y,t);return new T.Matrix4().set(x*k,0,u*k,p[0],0,k,0,p[1],z*k,0,w*k,p[2],0,0,0,1)}
export function many(draw,list,solid,name,tint){
  const b=builder(true);draw(b);const m=new T.InstancedMesh(b.geometry(),solid,list.length);m.name='西市場 '+name
  list.forEach((q,i)=>m.setMatrixAt(i,q));if(tint){const c=new T.Color();tint.forEach((v,i)=>m.setColorAt(i,c.setRGB((v>>16&255)/255,(v>>8&255)/255,(v&255)/255)))}
  m.computeBoundingSphere();return m
}
// SOLEIL の椅子。内と外で色の違う包み形の背、細い黒い脚。背は +x 側。
export const shell=(inn,out,fine)=>b=>{
  const L=0x1b1b1d,n=fine?8:5,at=(i,y,r)=>{const a=(i/n-.5)*Math.PI*1.12;return [Math.cos(a)*r*(1+.12*(y-.45)),y,Math.sin(a)*r*1.06]},top=i=>.58+.255*(1-Math.abs(i/n*2-1)**3.4)
  for(let i=0;i<n;i++)for(const [r,c] of [[.232,inn],[.252,out]])b.quad(at(i,.42,r*.86),at(i+1,.42,r*.86),at(i+1,top(i+1),r),at(i,top(i),r),c,K.cloth)
  for(let i=0;i<n;i++)b.quad(at(i,top(i),.232),at(i+1,top(i+1),.232),at(i+1,top(i+1),.252),at(i,top(i),.252),out,K.cloth)
  b.box(-.03,0,.41,.475,.44,.43,inn,K.cloth);b.box(-.03,0,.385,.41,.36,.36,L)
  for(const [x,z] of [[-.2,-.17],[-.2,.17],[.16,-.17],[.16,.17]])fine?b.rod([x*.8,.39,z*.8],[x*1.15,0,z*1.15],.0105,L,0,0,4):b.box(x,z,0,.39,.018,.018,L,0,0,0,15)
}
export const table=(top,w=1.2,d=.75)=>b=>{const L=0x19191b;b.box(0,0,.705,.735,w,d,top,K.wood);b.box(0,0,.698,.706,w-.02,d-.02,0x9b7a45);b.box(0,0,.03,.70,.07,.07,L,0,0,0,15);b.box(0,0,0,.03,.52,.40,L,K.metal,0,0,31)}
// 遊んでい館の木の椅子。
export const wooden=b=>{const c=0xcaa168;b.box(0,0,.40,.425,.38,.38,c,K.wood);for(const [x,z] of [[-.17,-.17],[-.17,.17],[.17,-.17],[.17,.17]])b.box(x,z,0,x>0?.74:.40,.03,.03,c,K.wood,1,0,31);for(const y of [.55,.68])b.box(.17,0,y,y+.06,.02,.31,c,K.wood);b.box(0,0,.18,.20,.34,.02,c,K.wood)}
// 門形の木の腰掛け。
export const arch=b=>{const c=0xd2ab74;b.box(0,0,.33,.42,.42,.36,c,K.wood);for(const x of [-.155,.155])b.box(x,0,0,.33,.11,.36,c,K.wood,1);b.box(0,.02,.0,.33,.2,.24,0xb98f58,K.wood,1)}
// 花びら形の皿の吊り灯り。縁が波打ち、中央の電球が光る。原点は皿の中心。
export const flower=n=>b=>{const p=(i,r,y)=>{const a=i/n*Math.PI*2;return [Math.cos(a)*r,y+.022*Math.cos(a*5)*(r/.2),Math.sin(a)*r]};for(let i=0;i<n;i++){b.quad(p(i,.05,.045),p(i+1,.05,.045),p(i+1,.135,.02),p(i,.135,.02),0xfff0d0,K.glow,.92);b.quad(p(i,.135,.02),p(i+1,.135,.02),p(i+1,.205,-.006),p(i,.205,-.006),0xffffff,K.glow,.62)}b.cyl(0,0,-.055,.03,.028,.036,0xfff6df,K.glow,1.5,6,2);b.cyl(0,0,.03,.10,.034,.022,0x2a2a2c,0,0,6,1);b.rod([0,.1,0],[0,1.35,0],.004,0x1c1c1e,0,0,3)}
