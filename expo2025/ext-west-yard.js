// 西ゲートの西端の棟（44-2）と店舗棟（44-8）の、裏と側面と裏庭。
// 北西の側面は協会の360度実写 Kaze-44（289-0）から、棟の四隅で立ち位置を解いて測った（残差9cm）。
// 裏庭の黒い舗装、白い床、受電設備の箱の平面は、大阪市の2025年の空中写真と重ねた。
// 裏（南西）は、側面から見える上段の張り出しと奥まった壁を棟の全長に続けた推定。窓と扉は写真がないので足さない。
// 盤の札、貼り紙、仮置きの箱、三角の標識は入れない。
import * as T from './lib/three.module.min.js'
import {farFronts,layer,side} from './ext-grey-halls.js'
import {accessMaterials} from './service-lanes.js'
const NAME='西ゲート 裏と側面'
// 棟の座標。u は北西、v は北東の正面へ。
const halls=[
 {X:-694.2,Z:-257.7,n:[.5547,-.832],l:-27.33,r:27.375,front:4.722,back:-7.62,h:5.72,wall:-6.94,low:3.95},
 {X:-630.229,Z:-214.599,n:[.55529,-.83166],l:-48.12,r:48.12,front:5.057,back:-7.98,h:5.315,wall:-7.3,low:3.75}
]
const WALL=[.24,.245,.262],DARK=[.062,.063,.066],EDGE=[.075,.076,.08],GREY=[.42,.435,.45],SLATE=[.13,.15,.16],CREAM=[.55,.555,.565],SEAM=[.12,.12,.118],BETON=[.47,.475,.49],FRAME=[.72,.715,.705],PANE=[.12,.135,.155],ZINC=[.52,.54,.56],PALE=[.68,.68,.67]
let ribs
function ribbing(){
 if(ribs)return ribs
 const n=64,a=new Uint8Array(n*4)
 for(let i=0;i<n;i++){const t=i/n,v=215*(t<.06?.62:t<.12?.82:t<.52?.98:t<.57?1.07:t<.61?.88:.94);a.set([v,v,v,255],i*4)}
 ribs=new T.DataTexture(a,n,1);ribs.wrapS=T.RepeatWrapping;ribs.magFilter=T.LinearFilter;ribs.minFilter=T.LinearMipmapLinearFilter
 ribs.generateMipmaps=true;ribs.anisotropy=8;ribs.needsUpdate=true
 return ribs
}
// scene を渡すと、離れて見る軽い形。四面と上端、正面のひさしだけを同じ寸法で作る。
export function westYard(meshes,light,scene){
 if(meshes.some(m=>m.name.startsWith(NAME)))return
 const far=!!scene,clad=layer(),t=layer()
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array,own=m.name==='西ゲート 西端の棟 外壁'||m.name==='西ゲート 店舗棟の上部 外壁'
  if(!p?.array||!I||m.isInstancedMesh||m.name&&!own)continue
  let cut=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   for(const b of halls){
    const [a,c]=b.n;let u0=99,u1=-99,v0=99,v1=-99,y1=-9
    for(let k=0;k<3;k++){const x=p.getX(I[i+k])-b.X,z=p.getZ(I[i+k])-b.Z,u=x*c-z*a,v=x*a+z*c,y=p.getY(I[i+k]);u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);y1=Math.max(y1,y)}
    if(u0<b.l-.06||u1>b.r+.06||v0<b.back-.08||v1>b.front+.08||y1>b.h+.06)continue
    // 裏の面、両端の面。離れて見る形では正面も。
    if(v1<b.back+.08||u1-u0<.05&&(u1>b.r-.06||u0<b.l+.06)||far&&v0>b.front-.08){I[i+1]=I[i+2]=I[i];cut++;break}
   }
  }
  if(cut)g.index.needsUpdate=true
 }
 let W
 for(const b of halls){
  const [a,c]=b.n,P=(u,v)=>[b.X+u*c+v*a,b.Z-u*a+v*c],un=[c,-a],vn=[a,c],minus=v=>v.map(x=>-x)
  const back=side(P(0,0),un,minus(vn)),front=side(P(0,0),un,vn),right=side(P(b.r,0),vn,un),left=side(P(b.l,0),vn,minus(un))
  const rib=(s,l,r,y,h,q)=>clad.put([s.at(l,y,q),s.at(r,y,q),s.at(r,h,q),s.at(l,h,q)],s.nw,WALL,[[l/.182,.5],[r/.182,.5],[r/.182,.5],[l/.182,.5]])
  rib(back,b.l,b.r,b.low,b.h,-b.back);rib(back,b.l,b.r,-.03,b.low,-b.wall)
  t.put([back.at(b.l,b.low,-b.wall),back.at(b.r,b.low,-b.wall),back.at(b.r,b.low,-b.back),back.at(b.l,b.low,-b.back)],[0,-1,0],DARK)
  for(const s of [left,right]){rib(s,b.back,b.front,b.low,b.h,.004);rib(s,b.wall,b.front,-.03,b.low,.004);s.box(t,EDGE,b.back-.02,b.front+.02,b.h-.045,b.h+.008,-.09,.02)}
  back.box(t,EDGE,b.l,b.r,b.h-.045,b.h+.008,-b.back-.09,-b.back+.02)
  if(far){
   rib(front,b.l,b.r,-.03,b.h,b.front)
   if(b===halls[0])for(const [l,r]of [[-26.3,-18.07],[-16.87,-8.6]])front.quad(t,PANE,l,r,0,2.86,b.front+.02)
  }else{
   back.box(t,PALE,b.l,b.r,-.03,.05,-b.wall-.01,-b.wall+.02)
   for(const s of [left,right])s.box(t,PALE,b.wall,b.front,-.03,.05,0,.02)
  }
  if(b===halls[0])W=right
 }
 if(!far){
  const B=(c,l,r,y,h,q0,q1)=>W.box(t,c,l,r,y,h,q0,q1)
  // 引き違いの窓、灯り、スイッチ。
  W.quad(t,PANE,-6.25,-4.16,1.22,2.81,.02)
  for(const [l,r,y,h]of [[-6.25,-4.16,1.22,1.29],[-6.25,-4.16,2.75,2.81],[-6.25,-6.19,1.22,2.81],[-4.22,-4.16,1.22,2.81],[-5.24,-5.17,1.22,2.81]])B(FRAME,l,r,y,h,0,.055)
  B(GREY,-4.13,-3.93,1.8,2.02,0,.12);B(PALE,-6.55,-6.45,2.38,2.48,0,.03);B(PALE,-6.56,-6.46,.42,.56,0,.05)
  // 丸い頭の換気口4つ。
  for(const v of [2.62,1.18,-4.77,-5.93]){
   B(GREY,v-.135,v+.135,3.28,3.44,0,.24)
   for(let i=0;i<5;i++){const w=.135*Math.cos((i+.5)*Math.PI/10),y=3.44+.135*Math.sin(i*Math.PI/10);B(GREY,v-w,v+w,y,3.44+.135*Math.sin((i+1)*Math.PI/10),0,.24)}
   W.quad(t,DARK,v-.11,v+.11,3.27,3.31,.243)
  }
  // 配線の覆い。上の箱、壁に沿う縦の覆い、受け金物。
  B(DARK,3.03,4.35,3.19,3.72,0,.42);B(EDGE,3.27,4.19,.16,3.19,0,.24);B(DARK,3.27,4.19,.1,.26,0,.3)
  for(const y of [3.06,.98])B(ZINC,2.98,4.4,y,y+.05,0,.06)
  // 盤。両開きの扉、取っ手、白い札。
  B(BETON,1.92,3.13,.0,.12,0,.62);B(SLATE,1.99,3.06,.12,1.89,.06,.52);B(EDGE,1.96,3.09,1.89,1.92,.04,.55)
  B(SEAM,2.518,2.532,.16,1.85,.52,.523);for(const v of [2.44,2.6])B(ZINC,v-.02,v+.02,.98,1.18,.52,.55);B(PALE,2.68,2.9,1.76,1.81,.52,.524)
  // 白い床と、床の上の配線の樋。
  t.put([W.at(1.15,.035,.02),W.at(4.62,.035,.02),W.at(4.62,.035,3.8),W.at(1.15,.035,3.8)],[0,1,0],BETON)
  B(ZINC,3.4,4.1,.16,.28,.3,2.45);B(ZINC,.62,4.1,.16,.28,1.95,2.45)
  for(const [v,q]of [[3.75,.9],[3.75,2.2],[2.2,2.2],[1.1,2.2]])B(BETON,v-.12,v+.12,.035,.16,q-.12,q+.12)
  // 受電設備の箱。コンクリートの台、3枚の扉、吊り輪。
  B(BETON,-2.98,.63,-.05,.84,1.55,4.18);B(BETON,.34,.6,.84,.95,1.6,4.1)
  B(CREAM,-2.87,.48,.84,2.95,1.8,4);B(CREAM,-2.92,.53,2.95,3.07,1.74,4.06);B(SEAM,-2.87,.48,.84,.9,3.98,4.004)
  const cuts=[-2.87,-1.69,-.65,.48]
  for(const v of cuts){if(v>-2.8&&v<.4)B(SEAM,v-.012,v+.012,.88,2.95,4,4.006);const w=Math.max(-2.86,Math.min(.47,v));B(CREAM,w-.06,w+.06,2.93,3.12,3.95,4.09);for(const e of [-.13,.13])if(w+e>-2.9&&w+e<.5){B(PALE,w+e-.045,w+e+.045,3.07,3.1,3.9,3.94);B(PALE,w+e-.045,w+e+.045,3.16,3.19,3.9,3.94);for(const s of [-.045,.02])B(PALE,w+e+s,w+e+s+.025,3.1,3.16,3.9,3.94)}}
  for(let i=0;i<3;i++){
   const l=cuts[i],r=cuts[i+1],m=(l+r)/2,k=[.50,.505,.515]
   for(const [a,b,y,h]of [[m-.28,m+.28,2.17,2.185],[m-.28,m+.28,2.735,2.75],[m-.28,m-.265,2.17,2.75],[m+.265,m+.28,2.17,2.75]])B(k,a,b,y,h,4,4.004)
   B(ZINC,r-.17,r-.12,1.7,1.86,4,4.035)
  }
 }
 for(const m of [clad.mesh(light.material(10,ribbing(),[1,1,1],true),NAME+' 縦波の壁',44),t.mesh(light.material(10,null,[1,1,1],true),NAME+' 設備と金物',44)]){meshes.push(m);if(scene)scene.add(m)}
 if(far)farFronts(meshes,light,scene,44)
}
// 裏庭と、二棟の裏に続く細い通路の黒い舗装。車路との境のふちまで。
export function westYardFloor(scene,light,ground){
 const b=halls[0],[a,c]=b.n,P=(u,v)=>[b.X+u*c+v*a,b.Z-u*a+v*c],pos=[],uv=[],col=[],nor=[],J=[]
 const strip=(u0,u1,v0,v1,k,y)=>{
  const n=Math.max(1,Math.round((u1-u0)/4)),m=Math.max(1,Math.round((v1-v0)/4)),s=pos.length/3
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const [x,z]=P(u0+(u1-u0)*i/n,v0+(v1-v0)*j/m);pos.push(x,ground(x,z)+y,z);uv.push(11+x*.001,z);col.push(...k);nor.push(0,1,0)}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=s+i*(m+1)+j,r=q+m+1;J.push(q,r,r+1,q,r+1,q+1)}
 }
 const tar=[.174,.186,.203]
 strip(27.4,32.45,-12.5,4.75,tar,.006);strip(-128,27.4,-12.5,-6.9,tar,.006)
 const v=(i,k)=>pos[3*i+k];for(let i=0;i<J.length;i+=3){const [p,q,r]=J.slice(i,i+3);if((v(q,2)-v(p,2))*(v(r,0)-v(p,0))-(v(q,0)-v(p,0))*(v(r,2)-v(p,2))<0){J[i+1]=r;J[i+2]=q}}
 const g=new T.BufferGeometry(),set=(k,x,n)=>g.setAttribute(k,new T.Float32BufferAttribute(x,n))
 set('position',pos,3);set('uv',uv,2);set('color',col,3);set('normal',nor,3);g.setIndex(J)
 const m=accessMaterials(light).pavement
 // 広い面で骨材の画像の繰り返しが見えないよう、近くだけ粒を出す（49件目の舞台裏と同じ計算）。
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    float yardFar=smoothstep(2.,11.,length(cameraPosition-P));
    vec2 yardTurn=mat2(.829,.559,-.559,.829)*P.xz;
    base*=1.+(1.-yardFar)*(.30*(grit-.548)+.12*(texture2D(grain,yardTurn*.71).g-.47))+.16*(.6*texture2D(grain,yardTurn*.0231).g+.4*texture2D(grain,yardTurn.yx*.0587).r-.47);`)
 m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const floor=new T.Mesh(g,m);floor.name=NAME+' 黒い舗装';scene.add(floor);return floor
}
