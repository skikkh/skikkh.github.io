// 風の広場マーケットプレイスDの棟（25-2、グランドフードコートとトイレ）の外側。
// 協会の360度実写 Kaze-19〜23・25 で、縦の継ぎ目がある黒い金属板、黒い庇と吊り棒、銀色の窓枠、北東へ張り出した上の壁を確かめた。
// 平面の線は大阪市の2025年の空中写真、窓の割りは b25-grand-plan.js の表。店内、戸、貼り紙、図記号には触れない。
import * as T from './lib/three.module.min.js'
import {mullions,door,facade,hall,fromFront,worldAt} from './b25-grand-plan.js'
import {grandMark} from './ext-w-grand-mark.js'
import {northDoor,northTop} from './ext-w-grand-toilet.js'
const NAME='グランドフードコートの棟 黒い金属板',TOP=5.6,SOFFIT=3.35,PITCH=.18
// u は南東、v は南西が正。
const W=(u,v,y)=>[-650+u*.8327-v*.5538,y,-543+u*.5538+v*.8327]
const local=(x,z)=>[(x+650)*.8327+(z+543)*.5538,-(x+650)*.5538+(z+543)*.8327]
let plate
function seams(){
 if(plate)return plate
 const n=64,a=new Uint8Array(n*4)
 for(let i=0;i<n;i++){const t=i/n,v=t<.05?.66:t<.1?.84:t<.16?1.07:1;a.set([v*56,v*58,v*62,255],i*4)}
 plate=new T.DataTexture(a,n,1);plate.wrapS=T.RepeatWrapping;plate.magFilter=T.LinearFilter;plate.minFilter=T.LinearMipmapLinearFilter
 plate.generateMipmaps=true;plate.anisotropy=8;plate.needsUpdate=true
 return plate
}
function layer(venue){
 const P=[],N=[],C=[],U=[],J=[]
 return {
  // 外向きの法線を渡し、表裏をそれにそろえる。
  put(q,n,rgb=[1,1,1],uv){
   const e=q[1].map((v,k)=>v-q[0][k]),f=q[2].map((v,k)=>v-q[0][k])
   if((e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2]<0){q=[...q].reverse();uv=uv&&[...uv].reverse()}
   const i=P.length/3;q.forEach((p,k)=>{P.push(...p);N.push(...n);C.push(...rgb);U.push(uv?uv[k]:0,.5)})
   for(let k=2;k<q.length;k++)J.push(i,i+k-1,i+k)
  },
  geometry(){
   const g=new T.BufferGeometry(),set=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n))
   set('position',P,3);set('normal',N,3);set('color',C,3);set('uv',U,2)
   g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue),1));g.setIndex(J);g.computeBoundingSphere();return g
  }
 }
}
// 壁に沿う面の組。a は壁に沿い、q は外への出。o は a=0 の点、d は進む向き、n は外向き（どちらも u,v）。
function side(o,d,n){
 const nw=[n[0]*.8327-n[1]*.5538,0,n[0]*.5538+n[1]*.8327],dw=[d[0]*.8327-d[1]*.5538,0,d[0]*.5538+d[1]*.8327],neg=v=>v.map(x=>-x)
 const at=(a,y,q=0)=>W(o[0]+d[0]*a+n[0]*q,o[1]+d[1]*a+n[1]*q,y)
 return {
  at,nw,
  wall:(t,l,r,b,h,q=0,pitch=PITCH)=>t.put([at(l,b,q),at(r,b,q),at(r,h,q),at(l,h,q)],nw,[1,1,1],[l/pitch,r/pitch,r/pitch,l/pitch]),
  box(t,c,l,r,b,h,q0,q1){
   t.put([at(l,b,q1),at(r,b,q1),at(r,h,q1),at(l,h,q1)],nw,c)
   t.put([at(l,b,q0),at(l,b,q1),at(l,h,q1),at(l,h,q0)],neg(dw),c);t.put([at(r,b,q0),at(r,b,q1),at(r,h,q1),at(r,h,q0)],dw,c)
   t.put([at(l,h,q0),at(r,h,q0),at(r,h,q1),at(l,h,q1)],[0,1,0],c);t.put([at(l,b,q0),at(r,b,q0),at(r,b,q1),at(l,b,q1)],[0,-1,0],c)
  }
 }
}
function rod(t,c,a,b,r,m=6){
 const D=b.map((v,i)=>v-a[i]),l=Math.hypot(...D);D.forEach((_,i)=>D[i]/=l)
 const X=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
 let s=X(D,Math.abs(D[1])>.95?[1,0,0]:[0,1,0]);const k=Math.hypot(...s);s=s.map(v=>v/k);const w=X(D,s)
 const e=i=>{const h=i*2*Math.PI/m;return s.map((v,j)=>v*Math.cos(h)+w[j]*Math.sin(h))},o=(p,n)=>p.map((v,j)=>v+n[j]*r)
 for(let i=0;i<m;i++){const x=e(i),y=e(i+1);t.put([o(a,x),o(b,x),o(b,y),o(a,y)],e(i+.5),c)}
}
const BLACK=[.13,.13,.135],DARK=[.085,.087,.092],EDGE=[.52,.52,.53],SILVER=[.60,.595,.585],GLASS=[.085,.095,.11],HIGH=[.12,.135,.155],WHITE=[.72,.72,.72]
// 正面（北西）は壁の線が斜め。a=0 はガラスの左の端、b25-grand-plan.js と同じ数え方。
export const front=(()=>{
 const p=a=>{const [x,z]=worldAt(...fromFront(a,facade.q));return local(x,z)},o=p(0),e=p(10),d=[(e[0]-o[0])/10,(e[1]-o[1])/10],l=Math.hypot(...d);d[0]/=l;d[1]/=l
 return side(o,d,[-d[1],d[0]])
})()
// 銀色の枠とガラス。戸の口は店内の側が開け閉めするため、近景では抜いたままにする。
function glazing(t,s,list,l,r,{gates=[],louvres=[],sashes=[],hole}={}){
 const pane=(a,b,y,h,c)=>s.box(t,c,a,b,y,h,-.02,.004),box=(a,b,y,h,q=.05)=>s.box(t,SILVER,a,b,y,h,0,q)
 const shut=u=>gates.some(([a,b])=>u>a+.1&&u<b-.1)
 for(const [a,b]of hole?[[l,hole[0]],[hole[1],r]]:[[l,r]])pane(a,b,.02,2.3,GLASS)
 pane(l,r,2.3,facade.top,HIGH)
 const runs=[];let u=l;for(const [a,b]of gates){runs.push([u,a]);u=b}runs.push([u,r])
 for(const [a,b]of runs)box(a,b,.02,.11)
 box(l,r,2.3,2.365,.055);box(l,r,2.945,3.02,.055)
 for(const m of list)box(m-.034,m+.034,shut(m)?2.36:.02,3.0,.06)
 for(const [a,b]of gates){
  for(const m of [a,b])box(m-.045,m+.045,.02,2.31,.07)
  if(hole&&a===hole[0])continue
  const m=(a+b)/2;box(a,b,.02,.26,.04);box(a,b,2.2,2.31,.04);for(const k of [a+.07,m-.04,m+.04,b-.07])box(k-.03,k+.03,.02,2.31,.045)
  for(const k of [m-.11,m+.11])rod(t,SILVER,s.at(k,.9,.09),s.at(k,1.25,.09),.014,6)
 }
 for(const [a,b]of louvres){box(a+.03,b-.03,2.36,2.95,.006);for(let y=2.39;y<2.93;y+=.052)s.box(t,[.40,.40,.395],a+.04,b-.04,y,y+.03,.006,.045)}
 for(const [a,b]of sashes){for(const y of [2.38,2.89])box(a+.05,b-.05,y,y+.045,.045);for(const k of [a+.05,b-.095])box(k,k+.045,2.38,2.93,.045)}
}
export function grandCourt(meshes,light,scene){
 if(meshes.some(m=>m.name===NAME))return
 let count=0,glazed
 for(const m of [...meshes]){
  if(m.isInstancedMesh||m.userData.group!==25&&!scene)continue
  if(m.name==='B25-2 正面のガラスの外観'){glazed=m;continue}
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array||null,id=g?.attributes?.venue
  if(!p?.array||!id||!m.material.uniforms?.tex?.value)continue
  const L=I?I.length:p.count,cut=[]
  for(let i=0;i<L;i+=3){
   const j=[0,1,2].map(k=>I?I[i+k]:i+k)
   if(j[0]===j[1]||id.getX(j[0])!==0)continue
   const t=j.map(k=>[p.getX(k),p.getY(k),p.getZ(k)]),uv=t.map(q=>local(q[0],q[2]))
   if(uv.some(([u,v])=>u< -22.8||u>12.5||v< -15||v>24.5)||t.some(q=>q[1]>5.7))continue
   // 屋根の上面は残す。
   if(t.every(q=>q[1]>5.4))continue
   cut.push(j)
  }
  if(!cut.length)continue
  if(I){for(let i=0,k=0;i<L&&k<cut.length;i+=3)if(I[i]===cut[k][0]&&I[i+1]===cut[k][1]&&I[i+2]===cut[k][2]){I[i+1]=I[i+2]=I[i];k++}g.index.needsUpdate=true}
  else{for(const j of cut)for(const k of j)p.setXYZ(k,0,-50,0);p.needsUpdate=true}
  count+=cut.length
 }
 if(!count)return
 const wall=layer(0),trim=layer(0),near=!scene
 const slope=(-11.2+21.3)/35.8
 const ne=side([-21.3,-14.6],[1,0],[0,-1]),se=side([12.3,-14.6],[0,1],[1,0]),sw=side([-11.2,21.2],[1,0],[0,1])
 const L=facade.a0,R=facade.a1
 // 北西の壁。左はトイレの側の無地、右は庇より上だけ。
 front.wall(wall,L,-1.1,.0,TOP);front.wall(wall,-1.15,.05,0,TOP,-.012);front.wall(wall,0,R,facade.top,TOP)
 front.box(trim,BLACK,L,-1.1,3.14,3.17,0,.018);front.box(trim,DARK,-1.13,-1.07,0,3.1,0,.03)
 // 北東。下の壁は奥、上の壁は0.9m張り出す。戸の口はトイレの入口。
 const OUT=.9,DOOR=northDoor,H=northTop
 ne.wall(wall,0,DOOR[0],0,SOFFIT);ne.wall(wall,DOOR[0],DOOR[1],H,SOFFIT);ne.wall(wall,DOOR[1],33.6,0,SOFFIT)
 ne.wall(wall,-OUT*slope,33.6,SOFFIT,TOP,OUT,.11)
 trim.put([ne.at(0,SOFFIT,0),ne.at(33.6,SOFFIT,0),ne.at(33.6,SOFFIT,OUT),ne.at(-OUT*slope,SOFFIT,OUT)],[0,-1,0],DARK)
 trim.put([ne.at(0,TOP-.004,0),ne.at(33.6,TOP-.004,0),ne.at(33.6,TOP-.004,OUT),ne.at(-OUT*slope,TOP-.004,OUT)],[0,1,0],[.30,.32,.34])
 wall.put([ne.at(0,SOFFIT),ne.at(-OUT*slope,SOFFIT,OUT),ne.at(-OUT*slope,TOP,OUT),ne.at(0,TOP)],front.nw,[1,1,1],[0,OUT/PITCH,OUT/PITCH,0])
 wall.put([ne.at(33.6,SOFFIT),ne.at(33.6,SOFFIT,OUT),ne.at(33.6,TOP,OUT),ne.at(33.6,TOP)],se.nw,[1,1,1],[0,OUT/PITCH,OUT/PITCH,0])
 for(const y of [SOFFIT-.005,TOP-.05])ne.box(trim,BLACK,-OUT*slope,33.6,y,y+.06,OUT,OUT+.03)
 // 南東と南西。南西の下段はガラスの並びの外だけ壁。
 se.wall(wall,0,35.8,0,TOP);const g0=local(...worldAt(hall.right,8.36))[0]+11.2,g1=local(...worldAt(hall.right,hall.glassEnd))[0]+11.2,[gl,gr]=[Math.min(g0,g1),Math.max(g0,g1)]
 sw.wall(wall,0,23.5,facade.top,TOP);sw.wall(wall,0,gl,0,facade.top);sw.wall(wall,gr,23.5,0,facade.top)
 // 屋根の縁の細い見切り、足元の水切り。
 for(const [s,l,r]of [[front,L,R],[se,0,35.8],[sw,0,23.5]]){s.box(trim,[.17,.17,.175],l,r,TOP-.05,TOP+.015,-.05,.03)}
 for(const [s,l,r]of [[front,L,0],[se,0,35.8],[ne,DOOR[1],33.6]])s.box(trim,[.27,.27,.275],l,r,0,.07,0,.022)
 // 庇。先は薄く、雨切りの線が明るい。
 const inner=[[-19.55,-8.5],[-11.2,21.2],[3.9,21.2]],outer=[[-22.4,-7.8],[-13.65,24.15],[3.9,24.15]]
 for(let i=0;i<2;i++){
  const [a,b,c,d]=[inner[i],inner[i+1],outer[i+1],outer[i]],n=i?sw.nw:front.nw
  trim.put([W(...a,3.02),W(...b,3.02),W(...c,3.10),W(...d,3.10)],[0,-1,0],DARK);trim.put([W(...a,3.26),W(...b,3.26),W(...c,3.2),W(...d,3.2)],[0,1,0],[.16,.165,.175])
  trim.put([W(...d,3.10),W(...c,3.10),W(...c,3.185),W(...d,3.185)],n,BLACK);trim.put([W(...d,3.185),W(...c,3.185),W(...c,3.2),W(...d,3.2)],n,EDGE)
 }
 for(const [a,b,n]of [[inner[0],outer[0],ne.nw],[inner[2],outer[2],se.nw]])trim.put([W(...a,3.02),W(...b,3.10),W(...b,3.2),W(...a,3.26)],n,BLACK)
 // 庇を吊る棒と、壁の白い受け。角は長い受けから三方へ。
 const hang=(s,a)=>{rod(trim,BLACK,s.at(a,4.9,.04),s.at(a,3.22,2.15),.032);s.box(trim,WHITE,a-.075,a+.075,4.83,5.0,0,.012);s.box(trim,BLACK,a-.04,a+.04,4.86,4.95,.012,.08)}
 for(let a=R-1;a>.3;a-=1.9)hang(front,a)
 for(let a=1.9;a<15;a+=1.9)hang(sw,a)
 front.box(trim,WHITE,R-.42,R-.02,4.95,5.11,0,.02)
 for(const [u,v]of [[-13.2,23.3],[-12.6,23.7],[-13.6,22.6]])rod(trim,BLACK,front.at(R-.04,4.98,.05),W(u,v,3.21),.032)
 // 竪樋は正面のガラスに沿う黒い管と、北東の壁の灰色の管。
 for(const a of [2.254,4.641,9.147,11.527,13.743,16.06,19.55,21.784,27.144])front.box(trim,[.07,.07,.075],a-.045,a+.045,.05,3.02,.06,.15)
 // 北東の壁の竪樋、管、覆い、入口の奥の近景は ext-w-grand-toilet.js。
 if(!near)rod(trim,[.24,.24,.25],ne.at(2.45,.03,.155),ne.at(2.45,SOFFIT,.155),.09,8)
 grandMark(trim,front)
 if(near){
  // トイレの側の換気フード二つ。
  for(const [s,a,y,w]of [[front,-2.97,3.42,.13],[front,-1.8,3.40,.1]]){
   s.box(trim,BLACK,a-w,a+w,y-.12,y+.15-w,0,.17)
   // 上は半円。前の面と、丸い背。
   const at=(i,q)=>s.at(a+w*Math.cos(i*Math.PI/10),y+.15-w+w*Math.sin(i*Math.PI/10),q),mid=s.at(a,y+.15-w,.17)
   for(let i=0;i<10;i+=2)trim.put([mid,at(i,.17),at(i+1,.17),at(i+2,.17)],s.nw||front.nw,BLACK)
   for(let i=0;i<10;i++){const t=(i+.5)*Math.PI/10,o=s.at(0,0,0),e=s.at(1,0,0),c=Math.cos(t);trim.put([at(i,0),at(i,.17),at(i+1,.17),at(i+1,0)],[(e[0]-o[0])*c,Math.sin(t),(e[2]-o[2])*c],BLACK)}
  }
  // 奥の室外機と、その上の換気の覆い。数と間隔は Kaze-20 から、奥行きは近似。
  for(let i=0;i<4;i++){
   const l=11.4+i*2.1
   ne.box(trim,[.55,.56,.57],l,l+.95,.1,1.72,.12,.5);ne.box(trim,[.36,.37,.38],l+.08,l+.87,.25,.86,.5,.515);ne.box(trim,[.36,.37,.38],l+.08,l+.87,.95,1.58,.5,.515)
   ne.box(trim,[.50,.51,.52],l-.1,l+.85,2.3,2.95,0,.62)
  }
 }
 // 正面のガラス。店内がある近景では、店内に入ると休む面の形だけを入れ替える。
 const panes=layer(0),second=[mullions[5],mullions[7]],gates=[second,[door.a0,door.a1]]
 glazing(panes,front,mullions,0,R,{gates,hole:glazed&&[door.a0,door.a1],louvres:[[0,1.04],[1.04,2.254],[19.55,20.696],[20.696,21.784]],sashes:[[2.254,3.471],[3.471,4.641],[16.06,17.273],[17.273,18.426],[27.144,28.212]]})
 glazing(trim,sw,Array.from({length:11},(_,i)=>gl+(gr-gl)*i/10),gl,gr)
 const paint=()=>light.material(0,null,[1,1,1],true,true,25)
 if(glazed){glazed.geometry.dispose();glazed.geometry=panes.geometry();glazed.material=paint()}
 const list=[[wall,light.material(0,seams(),undefined,false,true,25),NAME],[trim,paint(),'グランドフードコートの棟 庇と建具']]
 if(!glazed)list.push([panes,paint(),'グランドフードコートの棟 正面のガラス'])
 for(const [l,m,name]of list){const o=new T.Mesh(l.geometry(),m);o.name=name;o.userData.group=25;meshes.push(o);if(scene)scene.add(o)}
}
