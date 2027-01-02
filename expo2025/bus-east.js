// 夢洲駅エレベーター側の東西シャトル乗車口。可動品は7月の朝の例。
import * as T from './lib/three.module.min.js'
import {fence,gateIndex,lights} from './bus-east-road.js'
import {at,lerp,dist,kit,pavement,tactile} from './bus-east-parts.js'
import {batch} from './scenery.js'
import {notice} from './bus-east-print.js'
const dark=0x232429,steel=0xb2b3b3,red=0xb22c44,blue=0x468bbb
// 車道を挟んで向かい側の outer-walk.js の網を変更しない。
function screen(S,F){
 // 隣り合う区間の折点も、門柱の上端も同一の腕に3本を結ぶ。
 const tops=fence.map(([x,q],i)=>{
  const a=fence[Math.max(0,i-1)],b=fence[Math.min(fence.length-1,i+1)],len=dist(a,b)
  return [x+(a[1]-b[1])*.24/len,q+(b[0]-a[0])*.24/len]
 })
 for(let i=0;i<fence.length-1;i++){
  const a=fence[i],b=fence[i+1],l=dist(a,b),n=Math.max(1,Math.round(l/2))
  const turn=Math.atan2(b[1]-a[1],b[0]-a[0])
  const pos=(t,y)=>{
   const p=lerp(a,b,t),tip=lerp(tops[i],tops[i+1],t)
   return at(...lerp(p,tip,Math.max(0,(y-2.39)/.48)),y)
  }
  if(i!==gateIndex){
   F.stop(a,b,.058)
   for(const h of [.098,1.205,1.245,2.39])F.along(a,b,h,.027,.028,dark)
   for(const h of [2.515,2.658,2.799])S.wire.bar(pos(0,h),pos(1,h),.006,dark)
   for(let j=1;j<23;j++)F.along(a,b,.098+2.292*j/23,.005,.005,dark,true)
   const m=n*38
   for(let j=1;j<m;j++)S.wire.bar(pos(j/m,.098),pos(j/m,2.39),.0045,dark)
  }
  for(let j=0;j<(i===gateIndex?1:n+Number(i===fence.length-2));j++){
   const [u,v]=lerp(a,b,j/n),end=!j&&(i===gateIndex||i===gateIndex+1)
   F.pole(u,v,1.221,end?.125:.068,2.427,dark)
   F.box(u,v,.064,.16,.185,.105,0xafaead,turn)
   F.shade(u,v,.158,.19)
   S.post.bar(pos(j/n,2.39),pos(j/n,2.87),end?.071:.046,dark)
   if(end)for(const h of [2.515,2.658,2.799]){
    const tip=pos(j/n,h)
    S.wire(tip.x,tip.y,tip.z,.081,.024,.081,0x4a4948)
   }
   for(const y of [.185,.787,1.225,1.82,2.341])F.fine(u,v,y,.094,.083,.031,0x3b3c41,turn)
  }
 }
 // 乗車中の引戸は網に沿って重なる。開口に衝突線や網線を残さない。
 for(const s of [-1,1]){
  const p=fence[s===1?gateIndex:gateIndex+1],x=p[0]+.089,q=p[1]-.017
  const r=[x+.366*s,q+2.18*s]
  for(const h of [.152,1.236,2.385])F.along([x,q],r,h,.044,.057,dark)
  // 7月7日、乗車側から見える引戸の縦框と戸当たり。開口を横断しない。
  const turn=Math.atan2(r[1]-q,r[0]-x)
  const a=lerp([x,q],r,.042)
  F.pole(...a,1.268,.093,2.508,0x202126)
  F.pole(...a,2.535,.075,.026,0x353638)
  for(const y of [.17,.76,1.225,1.92,2.362]){
   F.fine(...a,y,.11,.113,.037,0x393a3a,turn)
   F.fine(a[0]+.056,a[1]-.009,y,.058,.024,.025,0x131419,turn)
  }
  for(const y of [.215,1.173,1.29,2.319])F.along(a,r,y,.024,.019,0x36363a,true)
  for(let j=1;j<20;j++){
   const y=.152+j*.112
   if(Math.abs(y-1.236)>.092)F.along(a,r,y,.007,.006,dark,true)
  }
  F.pole(...r,1.26,.079,2.52,dark)
  F.stop([x,q],r,.058)
  for(let j=1;j<26;j++){
   const [u,v]=lerp([x,q],r,j/26)
   F.fine(u,v,1.281,.01,.011,2.21,dark)
  }
 }
}
function placards(F){
 function card(n,x,q,y,w,h,turn,label){
  const dx=Math.sin(turn),dq=-Math.cos(turn)
  F.fine(x,q,y,w+.01,.007,h+.014,0xdadce0,turn)
  F.sheet('東西シャトル・'+label,[x-.005*dx,q-.005*dq,y],turn,w,h,896,notice(n))
  for(const u of [-1,1])for(const j of [-1,1]){
   const tx=x+Math.cos(turn)*u*(w/2-.01)-.009*dx
   const tz=q+Math.sin(turn)*u*(w/2-.01)-.009*dq
   F.fine(tx,tz,y+j*h*.48,.031,.005,.007,0xe8e6dc,turn)
   F.fine(tx+.023*dx,tz+.023*dq,y+j*h*.48,.006,.047,.006,0xd8d8d7,turn)
  }
 }
 // 7月3日。案内紙5枚の上辺と中桟は別。門扉から何枚目かは近似。
 const x=116.918
 card(0,x,141.342,1.576,.444,.322,Math.PI/2,'片道とセット券')
 for(const [n,q,label] of [[1,140.747,'決済'],[2,141.199,'無料の条件'],[3,141.697,'運行範囲'],[4,142.19,'外周図']])
  card(n,x,q,.903,.419,.296,Math.PI/2,label)
 // 券種による列の振り分けは網に留めた縦長の別紙。注意書きは門の手前。
 card(8,116.785,143.61,.658,.624,.846,Math.PI/2+.115,'券種別の列')
 card(9,115.558,112.386,1.03,.297,.21,Math.PI/2-.171,'柵の注意書き')
 // 駅の裏の分岐。東発03、7月7日の緑色の掲示と下の案内図2枚。
 const turn=Math.atan2(-.11,14.02),row=x=>165.67+(x-78.5)*Math.tan(turn)-.021
 for(const [n,x,y,w,h,label] of [[5,91.58,1.583,.591,.418,'西ゲート行きバスルート'],
  [4,91.789,1.211,.408,.29,'分岐の配布図'],[3,91.368,1.211,.41,.29,'分岐の運行範囲'],
  [6,90.14,1.52,.609,.429,'西ゲート行き徒歩ルート']]){
  card(n,x,row(x),y,w,h,Math.PI+turn,label)
 }
 // 3日と7日の両方に写る、金網の下部の小さな赤い案内の白矢印。
 card(12,90.14,row(90.14),.307,.673,.304,Math.PI+turn,'分岐の下の矢印')
 // 7月3日の独立標識。バスと徒歩の分岐、隣の関係者表示の2本。
 for(const [x,id,key] of [[87.58,10,'西ゲート行'],[86.204,11,'関係者']]){
  const q=160.83
  F.box(x,q+.048,1.137,.064,.066,2.24,0xb1b2ae)
  F.box(x,q+.05,.095,.532,.402,.175,0x898986)
  F.box(x,q,2.235,1.074,.055,.766,0x313438)
  F.sheet('東西シャトル・'+key,[x,q-.032,2.235],Math.PI,.883,.626,752,notice(id))
  F.stop([x-.263,q+.063],[x+.263,q+.063],.193)
  F.shade(x,q,.522,.424)
  for(const y of [1.968,2.517])F.fine(x,q+.087,y,.589,.031,.049,steel)
 }
}
function waiting(S,F,cones,light){
 const posts=new Set()
 function belt(a,b,count,tone){
  for(let j=0;j<=count;j++){
   const [u,v]=lerp(a,b,j/count),key=u.toFixed(2)+' '+v.toFixed(2)
   if(posts.has(key))continue
   posts.add(key)
   F.pole(u,v,.026,.351,.032,dark)
   F.pole(u,v,.053,.283,.024,0x303239)
   F.pole(u,v,.444,.044,.758,dark)
   F.pole(u,v,.877,.079,.114,dark)
   F.pole(u,v,.938,.073,.009,0x9fa6b4);F.shade(u,v,.33,.33)
   const heading=Math.atan2(b[1]-a[1],b[0]-a[0])
   F.fine(u,v,.866,.103,.044,.075,0x35363e,heading)
  }
  // ベルトごとの小さなたわみ。衝突線は従来の一本を残す。
  for(let j=0;j<count;j++){
   const [x,q]=lerp(a,b,(j+.5)/count),m=at(x,q,.839)
   for(const k of [j,j+1]){
    const u=at(...lerp(a,b,k/count),.867)
    const dx=m.x-u.x,dz=m.z-u.z,heading=Math.atan2(dx,dz)
    S.bar((m.x+u.x)*.5,.853,(m.z+u.z)*.5,.014,.056,Math.hypot(dx,dz,.028),tone,heading,Math.atan2(.028,Math.hypot(dx,dz)))
   }
  }
  F.stop(a,b,.055)
 }
 // 駅裏の夜景。網と赤帯の間の赤いカラーコーンには横棒も白帯もない。
 const redShell=batch(S.plot,light.material(10,null,[1,1,1]),new T.CylinderGeometry(.034,.157,.634,16,1,true))
 for(const [x,q]of [[116.54,138.35],[116.54,133.91],[116.54,129.25],[116.54,124.91],[116.47,120.79],[115.76,116.39],[115.11,112.3]]){
  F.box(x,q,.034,.366,.366,.043,0x28262a)
  const p=at(x,q,.371)
  redShell(p.x,p.y,p.z,1,1,1,0xe3392e)
  F.pole(x,q,.064,.322,.024,0xb42e26)
  F.pole(x,q,.687,.069,.017,0xb23227)
  F.shade(x,q,.37,.37);F.stop([x,q],[x,q],.18)
 }
 redShell.add().name='駅側の網・赤いコーン'
 // 待機ベルトは車道沿いが赤。青列とともに屋根の手前で切れる。
 belt([115.69,140.19],[115.69,121.24],9,red)
 belt([115.69,121.24],[114.42,113.42],4,red)
 belt([113.4,140.1],[113.4,121.48],9,blue)
 belt([113.4,121.48],[112.29,114.22],4,blue)
 for(let i=0;i<5;i++){
  const q=123.6+i*2.08
  for(const u of [q,q+2]){
   F.pole(110.31,u,.542,.037,1.074,steel)
   F.box(110.31,u,.034,.542,.075,.047,steel)
  }
  for(const h of [.168,1.057])F.box(110.31,q+1,h,.035,2.036,.035,steel)
  for(let j=1;j<14;j++)F.fine(110.31,q+j/7,.609,.018,.018,.889,steel)
  F.stop([110.31,q],[110.31,q+2],.052)
 }
 cones(S,[[109.3,121],[109.3,123],[109.3,125],[109.3,127],[109.3,129]].map(p=>at(...p)),false,.009)
 cones(S,[[104.21,143],[104.21,146],[104.21,149],[104.21,152]].map(p=>at(...p)),true,.009)
 cones(S,[[102.18,160.7],[105.41,159.79],[107.54,157.99]].map(p=>at(...p)),true,.009)
 F.fine(109.29,127.96,.398,.502,.011,.354,0xf0eeee,Math.PI/2)
 for(const v of [127.759,128.161]){
  F.fine(109.29,v,.59,.011,.008,.103,0xededeb)
  F.fine(109.29,v,.636,.066,.008,.008,0xededeb)
  F.fine(109.322,v,.601,.008,.008,.076,0xededeb)
 }
 F.sheet('東西シャトル・チケット確認開始',[109.281,127.96,.398],Math.PI/2,.491,.347,832,notice(7))
}
function tents(S,F,light){
 // 7月7日の青い簡易上屋。支柱、重し、軒の縁、棟の斜材を独立。
 const pos=[],colors=[]
 function tri(a,b,c,k){
  const color=new T.Color(k).convertLinearToSRGB()
  for(const p of [a,b,c]){pos.push(p.x,p.y,p.z);colors.push(color.r,color.g,color.b)}
 }
 for(const [x,q,width,tone] of [[113.686,116.88,3.021,0x32518d],[110.582,116.56,2.938,0x46649f]]){
  const w=width/2,peak=at(x,q,3.071),corners=[[x-w,q-w],[x+w,q-w],[x+w,q+w],[x-w,q+w]]
  for(let i=0;i<4;i++){
   const p=corners[i],t=corners[(i+1)%4]
   // 駅側から見える二段の脚、黒い重しとその外縁。隣の脚の間隔はそのまま保つ。
   F.box(...p,.603,.04,.04,1.166,0xc7ccd0)
   F.box(...p,1.706,.049,.049,1.078,0xe8e8e2)
   F.fine(...p,1.165,.066,.066,.064,0xaeb3ba)
   F.fine(...p,2.058,.081,.081,.117,0xd4d6da)
   F.pole(...p,.066,.285,.112,0x363944)
   F.pole(...p,.137,.263,.03,0x262833)
   F.pole(...p,.175,.121,.05,0x383b44)
   F.shade(...p,.29,.29);F.stop(p,p,.133)
   S.wire.bar(at(...p,2.201),at(x,q,3.021),.03,steel)
   // 頂点から軒へ緩む青幕。四隅では隣の面と同じ座標を使い、裾までつなぐ。
   const edge=(j,r)=>{
    const f=j/12,[u,v]=lerp(p,t,f),wave=Math.sin(Math.PI*f)
    const fold=wave*(.017*Math.sin(6*Math.PI*f)+.009*Math.sin(14*Math.PI*f))
    const y=3.071-.825*r-r*wave*(.04+.103*(1-r))+fold*r
    return at(x+(u-x)*r,q+(v-q)*r,y)
   }
   const hem=j=>{
    const v=edge(j,1)
    v.y=2.051-.029*Math.sin(j*Math.PI/12)+.006*Math.sin(j*Math.PI/2)
    return v
   }
   const tape=new T.Color(tone).multiplyScalar(.76).getHex()
   for(let j=0;j<12;j++){
    let a=edge(j,.35),b=edge(j+1,.35)
    tri(peak,b,a,tone)
    for(const r of [.69,.93,1]){
     const m=edge(j,r),n=edge(j+1,r)
     tri(a,b,n,tone);tri(a,n,m,tone)
     a=m;b=n
    }
    const c=hem(j),d=hem(j+1)
    tri(a,b,d,tone);tri(a,d,c,tone)
    S.wire.bar(c,d,.012,tape)
   }
   S.wire.bar(edge(0,1),peak,.015,tape)
   for(let j=0;j<3;j++)for(const k of [0,1])
    S.wire.bar(at(...lerp(p,t,j/3),2.02+.18*k),at(...lerp(p,t,(j+1)/3),2.2-.18*k),.016,steel)
  }
  F.shade(x,q,width,width,.218,0,.68)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const m=light.material(10,null,[1,1,1],true);m.side=T.DoubleSide
 const roof=new T.Mesh(geo,m);roof.name='東西シャトル・確認列の二つの幕';S.plot.add(roof)
}
export function eastShuttle(section,light,cones){
 section('バス停・夢洲駅横の東西シャトル',S=>{
  const F=kit(S,light,lights)
  const walk=pavement(S,light,'交通路・駅と乗車口の間',false,lights)
  const walkY=.009
  // 建物側の端は、2025年の空中写真で濃い舗装が終わる線。その間の縁石と濃い舗装は approach-paving.js が塗る。
  const rim=q=>107.55-(q-80.86)*.00475
  // 色は広場の細かい粒の舗装（lighting.js の walkFine）と同じ値。空中写真でも施工写真でも、駅の両側に色の差はない。
  walk.area([...fence.slice(0,21),[rim(80.86),80.86],[rim(158.46),158.46],[78.5,158.34]],0x8289a1,walkY)
  walk.add()
  screen(S,F);placards(F);waiting(S,F,cones,light);tents(S,F,light)
  // 駅外周の明色の蓋と目地。既存の駅床を持ち上げない。
  for(let i=0;i<73;i++){
   const q=84.83+i,x0=rim(q)+.17
   F.box(x0,q,.015,.324,.992,.021,0xb8bcbd)
   for(const x of [x0-.14,x0+.14])F.fine(x,q,.027,.019,.982,.004,0x707678)
   for(const u of [-.4,.4])F.fine(x0+.10,q+u,.028,.039,.026,.005,0x494d54)
  }
  // 駅の西側から来る列の折れ（tactile.js）に、乗車口からの枝を突き合わせる。
  tactile(F,[105.88,159.43],[103.11,159.43],[2.62],walkY)
  // 背面の列は歩く面の上を通る。舗装の高さに置く tactile.js の線は隠れるので、ここで敷く。
  tactile(F,[103.11,159.42],[85.28,159.35],[.15,17.68],walkY)
  tactile(F,[102.96,158.47],[102.96,159.27],[],walkY)
  tactile(F,[85.43,159.2],[85.43,158.38],[],walkY)
 })
}
