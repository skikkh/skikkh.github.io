import {record,outline,sheet} from './ext-l-ink.js'
// 055 北の軒・柱・鏡面。北面と西面の鋼管・膜と同時に組む。
// 06OC95894E・06OC95990E・06OC96900A、East-058～060、GBRC 202 p35-36。
import * as T from './lib/three.module.min.js'
import {nomoCloth,nomoFoot} from './nomo-shell.js'
import {nomoLowerNorth,northPoint,downlights,columns,capturing,columnCut,eave,SOFFIT,ROOF,westWall,eastSheet} from './nomo-lower.js'
import {southSkirt} from './nomo-steps.js'
const forks=[[486.71,3.81],[486.47,12.89],[486.11,21.92]]

// 地形の格子では壁面まで入れる箇所がある。館内と同じ半径26cmに、鏡面の見切りの出を加える。
function nearWall(x,z,points,r){
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],dx=points[i][0]-a,dz=points[i][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  if((x-a-dx*t)**2+(z-b-dz*t)**2<r*r)return true
 }
 return false
}
export function nomoFanBlocked(x,z){
 if(x>503&&x<514&&z> -9&&z<8&&nearWall(x,z,eastSheet,.26))return true
 if(x>485&&x<488&&z>2&&z<15&&nearWall(x,z,westWall,.288))return true
 if(x>484&&x<492&&z>30&&z<46&&nearWall(x,z,southSkirt,.288))return true
 if(x>473.69&&x<476.94&&z> -15.8&&z< -12.16){
  const u=-.695*(x-475.26)+.719*(z+13.93),d=-.719*(x-475.26)-.695*(z+13.93)
  if(Math.abs(d)<.315&&Math.abs(u)<1.71)return true
 }
 for(const [u,v]of columns)if((x-u)**2+(z-v)**2<.262)return true
 for(const [u,v]of forks)if((x-u)**2+(z-v)**2<.1225)return true
 return nomoFoot(x,z)
}
export function nomoFan(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-46-0'),b=meshes.find(o=>o.userData.group===46&&o.userData.label==='')
 if(!m||!b||meshes.some(o=>o.name==='添付1 北のアーチ'))return
 const source=m.material.uniforms.nomoRGB
 if(!source||m.geometry.attributes.position.count!==34752)return
 // 会期中の gX1Ikgll3Zg。色の変化と位相は既存の60秒に追随させる。
 // 膜の重なりで黄橙が赤、青が紫に寄るため、外装の投光と照り返しで中間色だけを補う。
 const rgb=new T.Vector3()
 const cue={get value(){
  const {x:r,y:g,z:b}=source.value,hi=Math.max(.0001,r,g,b)
  const x=r/hi,y=g/hi,z=b/hi
  const yellow=x*Math.min(1,3.4*y)*(1.-z)
  const green=y*(1.-x)*(1.-z)
  const violet=x*z*(1.-y)
  return rgb.set(Math.pow(x,.74-.267*green),Math.pow(y,.76-.481*yellow-.268*z),Math.pow(z,.666+.181*green-.411*violet)).multiplyScalar(hi)
 }}
 const P=[],C=[],U=[],J=[],cuts=[]
 const V=(...a)=>new T.Vector3(...a),mix=(a,b,t)=>a.clone().lerp(b,t)
 function emit(p,c,k,t=0){
  P.push(p.x,p.y,p.z);C.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255);U.push(k,t)
  return U.length/2-1
 }
 function quad(a,b,c,d,col,k=0){
  const i=emit(a,col,k)
  emit(b,col,k);emit(c,col,k)
  J.push(i,i+1,i+2)
  if(d){emit(d,col,k);J.push(i,i+2,i+3)}
 }
 // 元の面番号は組み換えがあるため、頂点番号と件数の両方で制限する。
 const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a)
 function strip(mesh,indices,trim,expected){
  const p=mesh.geometry.attributes.position,I=mesh.geometry.index.array,kill=new Set(indices),edges=new Set(trim)
  const fold=new Set((mesh===m?[[29985,30014,30046],[29985,30046,30047],[30046,30048,30049],[30046,30047,30049]]:
   [[4497,4498,4515],[4498,4515,4517],[4515,4517,4531],[4515,4530,4531]]).map(t=>t.join('/')))
  let full=0
  for(let j=0;j<I.length;j+=3){
   const i=I[j],a=I[j+1],b=I[j+2]
   if(i===a||a===b||b===i)continue
   if(((mesh===m?i>=29985:i>=4497)&&fold.has([i,a,b].sort((u,v)=>u-v).join('/')))||(mesh===m&&((i===29953&&a===29954&&b===29955)||(i===30035&&a===30045&&b===30046)||(i===30014&&a===30035&&b===30046)))||
      (mesh!==m&&((i===4515&&a===4489&&b===4497)||(i===4489&&a===4515&&b===4516)||(i===4528&&a===4516&&b===4515)||(i===4530&&a===4528&&b===4515)))){
    cuts.push([I,j]);full++;continue
   }
   if(kill.has(i)&&kill.has(a)&&kill.has(b)){
    if(i===4529&&a===4528&&b===4540)continue
    cuts.push([I,j]);full++
   }else if(edges.has(i)&&edges.has(a)&&edges.has(b)){
    const pts=[i,a,b].map(i=>V().fromBufferAttribute(p,i))
    const dist=q=>.851*(q.z+8.69)+.525*(q.x-504)
    if(pts.every(q=>dist(q)>=-.002))continue
    const kept=[]
    for(let k=0;k<3;k++){
     const u=pts[k],v=pts[(k+1)%3],d=dist(u),e=dist(v)
     if(d>=0)kept.push(u)
     if((d<0)!==(e<0))kept.push(mix(u,v,d/(d-e)))
    }
    if(kept.length>=3)quad(...kept.slice(0,3),kept[3],0xc7c6c6,4)
    cuts.push([I,j])
   }
  }
  return full===expected
 }
 if(!strip(m,[29542,29545,29547,29548,29549,29855,29858,...seq(29860,29892),...seq(29935,29947),...seq(29956,29984),...seq(30020,30029),30035,30044,30045],
 [29533,29534,29535,29536,29537,...seq(29539,29547),29565,29566,29567,29570],70))return
 if(!strip(b,[4477,4483,4484,4489,4511,4512,4513,4514,4516,...seq(4523,4529),4540,4541,4542],[4408,4420,4430,4449,4450,4451],28))return
 const up=V(0,1,0)
 function tube(pts,r,col,k,num,closed=false){
  const origin=P.length/3,N=pts.length
  for(let i=0;i<N;i++){
   const z=pts[closed?(i+1)%N:Math.min(i+1,N-1)].clone().sub(pts[closed?(i+N-1)%N:Math.max(i-1,0)]).normalize()
   const a=z.clone().cross(closed?V(-.6,0,-.8):V(1,0,0)).normalize(),b=z.clone().cross(a)
   for(let n=0;n<num;n++){
    const t=2*Math.PI*n/num
    emit(pts[i].clone().addScaledVector(a,r*Math.cos(t)).addScaledVector(b,r*Math.sin(t)),col,k)
    if(!closed&&i===N-1)continue
    const j=origin+i*num,l=origin+(i+1)%N*num,h=(n+1)%num
    J.push(j+n,l+n,j+h,j+h,l+n,l+h)
   }
  }
 }
 const metal=0x888791
 const frame=nomoCloth(m,b,light,cue)
 if(!frame)return
 const {arch,ties}=frame
 shadeBetween(frame.veil,light)
 for(const [a,b,r]of ties)tube([a,b],r,metal,0,6)
 // 西の三本は06OC95894E等の分岐採寸。枝先は点群の支持位置に最も近い鋼管へ。
 const heads=[[[483.839,7.368,3.934],[488.316,8.547,3.762]],
  [[484.379,5.539,12.671],[487.708,7.704,12.645]],
  [[483.269,7.854,21.917],[487.669,9.928,22.032]]]
 for(const [i,[x,z]]of forks.entries()){
  const joint=V(x,4.146,z)
  tube([V(x,-.032,z),joint],.147,0xa8a9ad,0,12)
  for(const q of heads[i])tube([joint,V(...q)],.129,0xafb2b8,0,10)
  tube([V(x,4.06,z),V(x,4.19,z)],.171,0x747783,0,12)
 }
 // 壁・入口・軒天の鏡面は nomo-lower.js が受け持つ。
 // 館内側（hall-e06.js）が開口の合図として照合する奥の三角だけを、同じ座標でここに残す。
 const u=(a,h,d=0)=>V(...northPoint(a,h,d))
 quad(u(3.45,-.04,-.28),u(4.53,-.04,-.28),u(3.63,2.61,-.28),null,0x100f16)
 // 庇は軒天の下端7.38m、鼻隠し1.23m。東面は本体の折板と同じ高さで続く（East-060、夜の東正面）。
 const edge=[eave.A,eave.B,eave.C,eave.D]
 for(const j of [0,1,3]){
  const [a,d]=edge[j],[c,e]=edge[(j+1)%4]
  quad(u(a,SOFFIT-.012,d),u(c,SOFFIT-.012,e),u(c,ROOF,e),u(a,ROOF,d),0xacaeb5,4)
 }
 quad(...edge.map(([a,d])=>u(a,ROOF,d)),0xbcbac0,0)
 // 二階の外壁に沿って西へ細くなる軒。円弧との干渉を避け、上端は8.08mに抑える。
 const tail=[eave.C,[20.28,-7.45],[19.35,-8.03]]
 for(let j=0;j<2;j++)quad(u(tail[j][0],SOFFIT-.012,tail[j][1]),u(tail[j+1][0],SOFFIT-.012,tail[j+1][1]),u(tail[j+1][0],8.08,tail[j+1][1]),u(tail[j][0],8.08,tail[j][1]),0xacaeb5,4)
 quad(u(14.55,8.08,0),u(eave.C[0],8.08,eave.C[1]),u(20.28,8.08,-7.45),u(19.35,8.08,-8.03),0xbcbac0,0)
 // 公式動画 TsKHUxbsGLg 9秒。暖色のダウンライトは発光面、縁、鏡面天井を分ける。
 // 夜の正対写真で見える灯の位置を軒天の面へ逆投影した（nomo-lower.js）。
 const down=downlights.map(q=>{const [x,,z]=northPoint(q[0],0,q[1]);return [x,z]})
 for(const [x,z]of down){
  const disc=(r,a,dy)=>V(x+r*Math.cos(a),SOFFIT-dy,z+r*Math.sin(a))
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,b=(i+1)*Math.PI/4
   quad(disc(.067,a,.002),disc(.067,b,.002),disc(.046,b,.016),disc(.046,a,.016),0x5a534b)
   quad(disc(.046,a,.013),disc(.046,b,.013),V(x,SOFFIT-.013,z),null,0xeeece3,7)
  }
 }
 for(const [x,z]of columns){
  // 正対写真の柱幅は約0.33m。規格の外径318.5mmとした。
  tube([V(x,-.04,z),V(x,SOFFIT+.01,z)],.15925,0xa09fa3,0,18)
  tube([V(x,-.04,z),V(x,.02,z)],.2,0x71737c,0,18)
 }
 // 庇上の支柱、二股の分岐と外向きの投光。視認できた範囲に限る。
 for(const [x,z]of columns){
  const root=V(x,ROOF,z),joint=V(x,9.62,z)
  tube([root,joint],.103,0x858490,1,8)
  for(const s of [-1,1])tube([joint,arch(x>495?(s>0?0:.167):(s>0?.7:.917),x>495?14:16,0)],.091,0x898893,1,8)
 }
 for(const t of [.075,.285,.495,.705,.915]){
  const base=u(eave.B[0]*t,ROOF,eave.A[1]-(eave.A[1]-eave.B[1])*t-.3)
  const axis=V(-.484,.541,-.681),a=base.clone().addScaledVector(up,.143)
  tube([base,a],.047,0x25252e,0,6)
  for(const s of [-1,1]){
   const h=a.clone().add(V(.096*s,0,-.072*s)),tip=h.clone().addScaledVector(axis,.13)
   tube([h,tip],.088,0x292834,0,8)
   tube([tip,tip.clone().addScaledVector(axis,.023)],.079,0xd0c8bf,5,8)
   const dx=V(.062,0,-.044),dy=V().crossVectors(axis,dx)
   quad(tip.clone().sub(dx).sub(dy),tip.clone().add(dx).sub(dy),tip.clone().add(dx).add(dy),tip.clone().sub(dx).add(dy),0xe2dfd0,5)
  }
 }
 // 三和施工写真、Panasonic img_09 の角型フード。長手の西側は会期夜の2列のうち壁肩で位置を読める列。
 function flood(x,y,z){
  const center=V(x,y,z)
  const axis=V(-.834,.552,0),rise=V(.552,.834,0)
  function corners(depth,s){
   return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>center.clone().addScaledVector(axis,depth).addScaledVector(rise,a*s).add(V(0,0,b*s)))
  }
  const root=corners(-.092,.123),lip=corners(.117,.134),face=corners(.058,.115)
  tube([V(x,4.9,z),center],.031,0x686a71,0,6)
  quad(...root,0x565963)
  quad(...face,0xe0dfd9,5)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   quad(root[i],root[j],lip[j],lip[i],0x686a70)
  }
 }
 for(let i=0;i<11;i++){
  const z=3.04+i*2.27
  flood(z<13?486.42-.024*z:487.98-.024*z,5.128,z)
 }
 // East-059の白いアーチ型館名板。左右の見付から位置を逆投影。
 const u0=(w,h,d)=>V(471.8-.695*w-.719*d,h,-17.15+.719*w-.695*d)
 const layer=document.createElement('canvas')
 // 上半分が表、下半分が裏。座標は公式152を正面に起こした画像（板の幅1600、天端238、足元998）。
 layer.width=1024;layer.height=1024
 const ctx=record(layer)
 ctx.fillStyle='#f9f8f7';ctx.fillRect(0,0,1024,1024)
 const word=(text,x,y,w,h,font,color)=>{
  ctx.font=font;ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='alphabetic'
  const q=ctx.measureText(text)
  ctx.save();ctx.translate(x,y);ctx.scale(w/(q.actualBoundingBoxLeft+q.actualBoundingBoxRight),h/(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent))
  ctx.fillText(text,q.actualBoundingBoxLeft,q.actualBoundingBoxAscent);ctx.restore()
 }
 ctx.save();ctx.scale(1024/1600,512/760);ctx.translate(0,-238)
 word('Panasonic Group Pavilion',566,390,488,41,'400 60px "Helvetica Neue",Arial,sans-serif','#2a469f')
 // 「The Land of NOMO」は太さのそろった丸い線の書体（公式152）。大文字の高さ1、線の太さ約1/6の骨組みで描く。
 {
  const K={T:[.74,'M0 0H.74M.37 0V1'],h:[.58,'M0 0V1M0 .62Q.05 .32 .3 .32Q.58 .32 .58 .62V1'],e:[.64,'M.02 .66H.62Q.6 .32 .32 .32Q0 .34 0 .66Q0 1 .34 1Q.52 1 .6 .87'],
   L:[.54,'M0 0V1H.54'],a:[.54,'M.05 .42Q.14 .32 .3 .32Q.54 .32 .54 .56V1M.54 .62H.26Q0 .63 0 .81Q0 1 .24 1Q.46 1 .54 .82'],n:[.56,'M0 .32V1M0 .62Q.05 .32 .3 .32Q.56 .32 .56 .62V1'],
   d:[.64,'M.64 0V1M.64 .66A.32 .34 0 1 0 0 .66A.32 .34 0 1 0 .64 .66'],o:[.68,'M.68 .66A.34 .34 0 1 0 0 .66A.34 .34 0 1 0 .68 .66'],f:[.38,'M.38 0Q.16 -.04 .16 .24V1M0 .34H.36'],
   N:[.7,'M0 1V0L.7 1V0'],O:[.96,'M.96 .5A.48 .5 0 1 0 0 .5A.48 .5 0 1 0 .96 .5'],M:[.84,'M0 1V0L.42 .6L.84 0V1']}
  const gap=.26,line=[...'The Land of NOMO'];let x=0;const put=[]
  for(const c of line){if(c===' '){x+=.26;continue}put.push([x,K[c][1]]);x+=K[c][0]+gap}
  const wide=685-5,k=wide/(x-gap)
  ctx.save();ctx.translate(471.5,855);ctx.strokeStyle='#2443a4';ctx.lineWidth=8.4;ctx.lineCap='round';ctx.lineJoin='round'
  for(const [at,path]of put)outline(ctx,path,'#2443a4',{wide:8.4,map:(x,y)=>[k*.94*x+at*k,52*y]})
  ctx.restore()
 }
 // 「ノモの国」は細い線で編んだ帯。[横,縦,幅の半分]で、幅の符号が変わる所が帯のねじれ。
 const wire='#5d5d66',ribbon=list=>{
  const P=[]
  for(let i=0;i+1<list.length;i++){
   const [p0,p1,p2,p3]=[list[Math.max(0,i-1)],list[i],list[i+1],list[Math.min(list.length-1,i+2)]]
   for(let k=0;k<12;k++){const t=k/12;P.push(p1.map((v,j)=>.5*(2*v+(p2[j]-p0[j])*t+(2*p0[j]-5*v+4*p2[j]-p3[j])*t*t+(3*v-p0[j]-3*p2[j]+p3[j])*t*t*t)))}
  }
  P.push(list[list.length-1])
  const E=P.map(([x,y,w],i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [x,y,-(b[1]-a[1])/l*w,(b[0]-a[0])/l*w]})
  // 帯の中は塗らず、縦に並ぶ10本の線だけ。金属の線なので、写り込みの赤や青（写真ごとに違う）は素材の色にしない。
  for(let k=0;k<10;k++){
   const s=Math.cos(k*Math.PI/9);ctx.strokeStyle=wire;ctx.lineWidth=k%9?1.5:2;ctx.beginPath()
   for(const [x,y,u,v]of E)ctx.lineTo(x+u*s,y+v*s)
   ctx.stroke()
  }
  for(const [e,n]of [[E[0],E[1]],[E[E.length-1],E[E.length-2]]]){
   const r=Math.hypot(e[2],e[3]),g=Math.atan2(e[1]-n[1],e[0]-n[0]);if(r<4)continue
   ctx.strokeStyle=wire
   for(let k=0;k<5;k++){const q=Math.cos(k*Math.PI/9)*r;ctx.lineWidth=k?1.5:2;ctx.beginPath();ctx.ellipse(e[0],e[1],q*.8,q,g,-Math.PI/2,Math.PI/2);ctx.stroke()}
  }
 }
 ribbon([[464,538,34],[452,585,40],[432,640,38],[408,690,27],[384,722,9],[368,733,0],[345,741,-12],[318,746,-21],[290,749,-22]])
 ribbon([[576,532,24],[612,531,25],[650,533,16],[692,535,0],[728,533,-11],[768,531,-15]])
 ribbon([[622,568,37],[626,615,43],[638,665,38],[655,700,22],[674,716,5],[684,723,0],[704,735,-13],[730,744,-22],[760,748,-23]])
 ribbon([[566,626,14],[596,626,14],[640,626,0],[680,625,-13],[722,623,-22],[758,622,-24]])
 ribbon([[946,692,18],[954,655,22],[944,616,23],[920,592,17],[888,585,9],[862,599,3],[848,624,0],[845,650,-4],[856,672,-11],[874,679,-14],[896,672,-17]])
 ribbon([[1079,572,20],[1063,615,28],[1059,660,29],[1070,700,18],[1090,727,4],[1099,735,0],[1120,750,-14],[1165,759,-21],[1226,756,-20]])
 ribbon([[1132,518,19],[1172,511,19],[1212,514,16],[1242,526,8],[1266,542,0],[1284,570,-16],[1296,615,-29],[1296,660,-30],[1286,700,-22]])
 // 国の中は横長の輪3つと小さな丸。どれも縦の線で編み、輪どうしは線がすぼまってつながる。
 const lens=(x,y,a,b,t)=>{ctx.save();ctx.translate(x,y);ctx.rotate(t);ctx.strokeStyle=wire
  for(let k=0;k<=4;k++){const q=a*(k?Math.cos(k*Math.PI/8):1);ctx.lineWidth=k?1.5:2;ctx.beginPath();ctx.ellipse(0,0,Math.max(.01,q),b,0,0,Math.PI*2);ctx.stroke()}ctx.restore()}
 lens(1185,588,52,20,-.2);lens(1161,635,27,20,0);lens(1173,686,55,21,-.06);lens(1228,642,15,16,0)
 for(const [y,k]of [[611,1],[659,-1]]){ctx.strokeStyle=wire;ctx.lineWidth=1.5;for(let e=-3;e<4;e++){ctx.beginPath();ctx.moveTo(1165+e*7,y-7*k);ctx.lineTo(1164+e*1.5,y);ctx.lineTo(1163+e*6,y+7*k);ctx.stroke()}}
 ctx.restore()
 // 裏は公式151。中ほどより少し上に1行だけ。
 word('Panasonic Group',354,735,317,26,'400 60px "Helvetica Neue",Arial,sans-serif','#2a469f')
 const letters=new T.CanvasTexture(layer);letters.anisotropy=4
 // 輪郭は半円ではなく肩の張った形（公式152の左右の縁から、指数2.8）。
 const lip=i=>{const a=i*Math.PI/40,k=v=>Math.sign(v)*Math.abs(v)**(2/2.8);return [1.47*k(Math.cos(a)),i%40?1.4*k(Math.sin(a)):0]}
 const rim=(i,s)=>{const [x,h]=lip(i);return emit(u0(x,h,.098*s),s>0?0xffffff:0xeae9ed,9.5+s*x/2.944,(s>0?.5:1)-h/2.8)}
 const center=emit(u0(0,0,.098),0xffffff,9.5,.5),back=emit(u0(0,0,-.098),0xeae9ed,9.5,1)
 for(let i=0;i<=40;i++){
  const [x,h]=lip(i),front=rim(i,1),rear=rim(i,-1)
  if(i>0){
   J.push(center,front-2,front,back,rear,rear-2)
   const a=V().fromArray(P,(front-2)*3),b=V().fromArray(P,(rear-2)*3)
   quad(a,b,u0(x,h,-.098),u0(x,h,.098),0xd8d5d4)
   if(i!==40){rim(i,1);rim(i,-1)}
  }
 }
 // 公式 East-061 154-0、三和 pana_004。東から左がP、庇の白い折板に独立した青い文字。
 const type=document.createElement('canvas')
 type.width=1024;type.height=152
 const pen=record(type)
 pen.fillStyle='rgb(12,64,174)';pen.font='900 181px "Arial Black",Arial,sans-serif'
 pen.textAlign='center';pen.fillText('Panasonic',512,142,1000)
 const eastText=new T.CanvasTexture(type);eastText.anisotropy=4
 function fascia(s,y){return V(504.06-.529*s+.027,y,-8.70-.849*s-.017)}
 // 東正面の写真で、壁側の余白1.12m・角側1.3m、下の余白0.15m。
 const ix=emit(fascia(1.12,SOFFIT+.15),0xffffff,11,0)
 emit(fascia(6.95,SOFFIT+.15),0xffffff,12,0)
 emit(fascia(6.95,SOFFIT+1.01),0xffffff,12,1)
 emit(fascia(1.12,SOFFIT+1.01),0xffffff,11,1)
 J.push(ix,ix+1,ix+2,ix,ix+2,ix+3)
 const geo=new T.BufferGeometry()
 for(const [key,list,n]of [['position',P,3],['color',C,3],['uv',U,2]])geo.setAttribute(key,new T.Float32BufferAttribute(list,n))
 geo.setIndex(J)
 const mat=light.material(0,null,[1,1,1],true)
 mat.uniforms.nomoCapture=capturing;mat.uniforms.northRGB=cue;mat.uniforms.eastText={value:eastText};mat.uniforms.northSign={value:letters}
 const hook='vec3 base=tint*col;',end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 // Panasonic 建築設計REPORT 54 p.11 の点灯例。閉場表示は会期動画35秒の暗い例。切替時刻は未特定。
 mat.uniforms.northEntry={get value(){return light.closing?0:1}}
 mat.fragmentShader='uniform sampler2D eastText;uniform float northEntry,nomoCapture;uniform sampler2D northSign;uniform vec3 northRGB;\n'+mat.fragmentShader.replace('void main(){','void main(){'+columnCut).replace(hook,hook+`
   // 鼻隠しの折板。夜の東正面の自己相関で、平らな帯0.117mごとに細い溝が入る。
   if(U.x>3.5&&U.x<4.5&&P.y>7.3&&P.y<8.63&&abs(n.y)<.18){
    float t=dot(P.xz,vec2(n.z,-n.x)),w=max(fwidth(t),.0003),d=abs(fract(t/.117+.5)-.5)*.117;
    base=vec3(.675,.682,.71)*(1.-.68*(1.-smoothstep(.006-.5*w,.006+.5*w+.0004,d))*min(1.,.012/w));
    gloss=.06;
   }
   float northWord=0.;
   if(U.x>10.5){
    northWord=texture2D(eastText,vec2(U.x-11.,U.y)).a;
    if(northWord<.33)discard;
    base=vec3(.047,.251,.682);
   }else if(U.x>8.5){
    base=texture2D(northSign,vec2(U.x-9.,1.-U.y)).rgb;
    float line=smoothstep(.122,.1425,U.y)*(1.-smoothstep(.359,.377,U.y));
    northWord=line*clamp((.97255-base.g)*2.72,0.,1.);
   }else if(U.x>4.5&&U.x<8.5){
    base=vec3(.813);
   }else if(U.x>3.5&&U.x<4.5&&!(P.y>7.3&&P.y<8.63)){
    float q=dot(P.xz,vec2(-.851,.525))/.117;
    float amp=1.-smoothstep(.135,.48,fwidth(q));
    base*=.948-.054*cos(q*6.28318)*amp;
    gloss=.041;
   }else if(U.x>.5){
    float edge=pow(1.-abs(dot(n,view)),2.);
    base=mix(base,vec3(.93,.91,.94),.41*edge);
    gloss=.117;
   }`).replace(end,`
   float on=max(night,after);
   float entryOn=northEntry*on;
   float fixture=1.-smoothstep(.03,1.75,P.y);
   if(U.x>4.5&&U.x<5.5)result+=northRGB*on*9.46;\n   float incidence=.35+.65*abs(dot(n,normalize(vec3(.39,-.81,.45))));
   if(U.x>6.5&&U.x<7.5){
    result+=entryOn*vec3(4.8,2.56,.973);
   }else if(U.x>10.5){
    // 夜は文字の面が白く、縁だけ青い（b15、b17）。
    result+=on*northWord*mix(vec3(.12,.5,2.2),vec3(1.75,2.02,2.45),smoothstep(.62,.97,northWord));
   }else if(U.x>8.5){
    result+=entryOn*northWord*vec3(.59,1.48,1.66);
   }else if(U.x>.5&&U.x<2.5){
    float film=step(1.5,U.x);
    float fold=.45+.55*abs(dot(n,view));
    float gain=mix(.47,.62,film)*(.6+.4*fold)*(.78+.22*U.y);
    result+=northRGB*on*(gain+.35*fixture)*incidence;
   }else if(U.x>3.5&&U.x<4.5&&P.y>7.3&&P.y<8.63){
    // b15・b17。文字の周囲は生成り、正面側は外皮の光を受ける。折板の溝は残す。
    float eastFace=abs(dot(n.xz,vec2(.851,-.525)));
    result+=entryOn*base*mix(vec3(.21,.224,.245)+.095*northRGB,vec3(.51,.41,.305),eastFace);
   }else if(U.x<.5&&P.y<7.38){
    // b15・b36・b37。柱は床側の暖色と外皮側の投光を分け、円周の明暗を残す。
    float nearPost=min(length(P.xz-vec2(499.32,-14.3)),length(P.xz-vec2(492.34,-7.83)));
    if(nearPost<.22){
     float inward=.5+.5*dot(n.xz,vec2(.525,.851));
     result+=entryOn*base*(vec3(.18,.17,.162)+vec3(.41,.264,.128)*inward
      +.27*northRGB*(1.-inward)+.17*pow(max(0.,1.-abs(dot(n,view))),3.));
    }
   }
  `+end)
 const part=new T.Mesh(geo,mat)
 mat.addEventListener('dispose',()=>{letters.dispose();eastText.dispose()})
 part.name='添付1 北のアーチ';part.userData.group=46
 // 夜は文字の面が白い（b15、b17）。
 sheet(part,type,light,{uv:(u,v)=>u>10.5?[u-11,v]:null,tail:'result+=max(night,after)*vec3(1.75,2.02,2.45);',name:'添付1 東の庇のPanasonicの字'})
 sheet(part,layer,light,{uv:(u,v)=>u>8.4&&u<10.5?[u-9,1-v]:null,tail:'result+=max(night,after)*vec3(.3,.75,.84);',name:'添付1 館名板の字'})
 // 奥の庇と裏側に回り込んだ旧版の色を除く。
 for(const src of [m,b]){
  const mat=src.material,mark='fixtures=facadeLight(P,n,view,base,sampleGrit);'
  if(mat.fragmentShader.includes(mark))mat.fragmentShader=mat.fragmentShader.replace(mark,mark+`
    if(P.x>479. && P.x<505. && P.z<29. && P.z> -20. && P.y>5.){
      float shield=(1.-smoothstep(27.5,29.,P.z))*smoothstep(5.,5.8,P.y);
      fixtures*=1.-.971*shield;
    }
    // 旧外皮の投影が西の扉脇に残るのを止める。鏡面と開口自体は残す。
    if(P.x>485.3&&P.x<491.8&&P.z>12.73&&P.z<29.&&P.y<=5.13)fixtures*=.072;
    // 東の折板壁の小庇。夜の東正面では色の付いた光を受けていない。
    if(P.x>503.&&P.x<509.&&P.z> -9.&&P.z< -1.&&P.y>2.8&&P.y<3.3)fixtures*=.03;`)
 }
 for(const [a,j]of cuts)a[j+1]=a[j+2]=a[j]
 b.geometry.index.needsUpdate=m.geometry.index.needsUpdate=true
 meshes.push(frame.mist,part,...nomoLowerNorth(light,cue),frame.pipes,frame.veil)
}

// 055の膜だけ。取付順ではなく実在するインスタンス中心から上下の近接面を選ぶ。
// 空き枠を遮光に使わず、頂点が風で動いた分だけ受け側の影が変化する。
function shadeBetween(veil,light){
 const geo=veil.geometry,mat=veil.material,M=veil.instanceMatrix.array
 const mark='P=world.xyz;',band='result=result*.67+(1.-on)*(.185+.25*beam)*sheen*base;'
 if(!mat.vertexShader.includes(mark)||!mat.fragmentShader.includes(band))return
 const n=veil.count
 const upper=new Float32Array(4*n),lower=new Float32Array(4*n)
 const centres=[]
 for(let i=0;i<n;i++){
   const k=16*i,h=Math.hypot(M[k],M[k+1],M[k+2])
   const v=Math.hypot(M[k+4],M[k+5],M[k+6])
   centres.push([M[k+12],M[k+13],M[k+14],.469*Math.sqrt(h*v)])
 }
 for(let i=0;i<n;i++){
   const [x,y,z,r]=centres[i]
   let up=4.21*r,down=up
   for(let k=0;k<n;k++){
     const centre=centres[k],dy=centre[1]-y
     if(Math.abs(dy)<.41*r||Math.abs(dy)>3.4*r)continue
     const dx=centre[0]-x,dz=centre[2]-z
     const distance=(dx*dx+dz*dz)*1.4+dy*dy
     if(distance>3.51*(r+centre[3])**2)continue
     const score=distance/(r+centre[3])
     if(dy>0&&score<up){upper.set(centre,4*i);up=score}
     if(dy<0&&score<down){lower.set(centre,4*i);down=score}
   }
 }
 geo.setAttribute('nomoAbove',new T.InstancedBufferAttribute(upper,4))
 geo.setAttribute('nomoBelow',new T.InstancedBufferAttribute(lower,4))
 mat.vertexShader=`
   attribute vec4 nomoAbove,nomoBelow;
   uniform vec3 sun;
   varying vec2 nomoShade;
   float nomoFilter(vec3 p,vec4 other,vec3 lightDir){
     if(other.w<=.02)return 0.;
     vec3 ray=other.xyz-p;
     float along=dot(ray,lightDir);
     float miss=length(ray-lightDir*along);
     float r=other.w;
     return (1.-smoothstep(.36*r,1.25*r,miss))*smoothstep(.02,r,along)
       *(1.-smoothstep(1.7*r,4.4*r,along));
   }
 `+mat.vertexShader.replace(mark,mark+`
   vec3 lamp=normalize(vec3(.31,-.843,.471));
   float local=1.-smoothstep(24.,55.,length(cameraPosition-P));
   nomoShade=local*vec2(nomoFilter(P,nomoAbove,sun),nomoFilter(P,nomoBelow,lamp));
 `)
 mat.uniforms.nomoOpen={get value(){return light.closing?0:1}}
 // b15・b27では足元の膜と折り目の白い反射が、投光の色が変わっても残る。
 mat.fragmentShader='uniform float nomoOpen;varying vec2 nomoShade;\n'+mat.fragmentShader.replace(band,
   band+`
   result*=1.-.236*nomoShade.x*(1.-on);
   result+=on*nomoOpen*sheen*(1.-.274*nomoShade.y)
    *(.52*toe*(.38+.62*beam)+(.17+.46*toe)*edge+.41*glitter*lightBand);`)
   .replace('result+=nomoLight*on*(.329+.526*beam+.402*toe+.214*led)',
            'result+=nomoLight*on*(.329+(.526*beam+.402*toe+.214*led)*(1.-.274*nomoShade.y))')
}
