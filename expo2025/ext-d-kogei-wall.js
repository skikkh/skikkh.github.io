// 「夜の地球」（C09）の東の壁。影ごと写った写真を貼っていた面を、黒い板、縦の見切り、窓、換気口、管、折板の軒先で作り直す。
// 位置は元の画像の正射影。姿は協会の360度実写 Sora-03・04 と、Wikimedia Commons の Earth at Night Pavilion at Expo 2025.jpg、Expo 2025 Earth at Night 01.JPG。
// 案内の字は Sora-03 と、協会の発表（2025年3月17日）の正式名称による。
import * as T from './lib/three.module.min.js'
import {maker,paneSkin} from './ext-d-prefab.js'
import {record,plate} from './ext-l-ink.js'
import outlines from './ext-l-glyphs.js'
import inside from './inside-type.js'
const bold=outlines['sans-700'];bold.儀??=inside['sans-700']?.儀
// o=外から見て左の足元、x=右向き、n=外向き。軒の面は壁の0.45m外。
const x=[.2362996,-.9716802],n=[.9716802,.2362996],o=[38.85-.45*n[0],-196.5-.45*n[1]],WIDE=34.363,TOP=7.2
const at=(u,y,d)=>[o[0]+x[0]*u+n[0]*d,y,o[1]+x[1]*u+n[1]*d]
const seam=k=>.085+1.8125*k // 縦の見切りの中心
const upper=[[9.13,1.80,0],[10.95,1.80,0],[12.76,1.76,1],[16.29,1.78,0],[18.10,1.78,0],[21.76,1.78,1],[23.57,1.76,0],[25.38,1.72,0]] // [左,幅,1=換気口]
const lower=[[3.80,1.66],[12.86,1.66],[20.00,1.66],[27.14,1.66]]
const pipes=[5.56,16.42,28.76]
export function kogeiWall(scene,light){
 const root=new T.Group(),wall=maker(),trim=maker(),glass=maker(),black=[.058,.058,.061],panel=[.092,.092,.096],sash=[.070,.070,.073]
 root.name='夜の地球・東の壁'
 const box=(u0,u1,y0,y1,d0,d1,t)=>{
  trim.quad(at(u0,y0,d1),at(u1,y0,d1),at(u1,y1,d1),at(u0,y1,d1),t);trim.quad(at(u0,y0,d0),at(u0,y0,d1),at(u0,y1,d1),at(u0,y1,d0),t);trim.quad(at(u1,y0,d1),at(u1,y0,d0),at(u1,y1,d0),at(u1,y1,d1),t)
  trim.quad(at(u0,y1,d1),at(u1,y1,d1),at(u1,y1,d0),at(u0,y1,d0),t);trim.quad(at(u0,y0,d0),at(u1,y0,d0),at(u1,y0,d1),at(u0,y0,d1),t)}
 const Y0=5.23,Y1=6.18,L0=.80,L1=2.14
 const open=[...upper.map(([u,w])=>[u,u+w,Y0,Y1]),...lower.map(([u,w])=>[u,u+w,L0,L1])],us=[...new Set([0,WIDE,...open.flatMap(q=>[q[0],q[1]])])].sort((a,b)=>a-b)
 for(let i=0;i+1<us.length;i++){const a=us[i],c=us[i+1];if(c-a<.004)continue
  let y=-.03;for(const [,,l,h]of [...open.filter(q=>q[0]<c-.002&&q[1]>a+.002).sort((p,q)=>p[2]-q[2]),[0,0,TOP,TOP]]){if(l>y+.004)wall.quad(at(a,y,0),at(c,y,0),at(c,l,0),at(a,l,0),[1,1,1],[a,y,c,y,c,l,a,l]);y=h}}
 // 見切り。窓と換気口の所は、枠の間を通る。
 for(let k=0;k<=19;k++){const u=Math.min(WIDE-.035,Math.max(.035,seam(k)));box(u-.0275,u+.0275,-.03,TOP,-.05,.032,black)}
 box(0,WIDE,.0,.08,-.02,.045,black)
 const frame=(u,w,b,t,r=.05)=>{for(const q of [[u,u+w,b,b+r],[u,u+w,t-r,t],[u,u+r,b,t],[u+w-r,u+w,b,t],[u+w/2-r*.6,u+w/2+r*.6,b,t]])box(...q,-.10,.026,sash);box(u-.02,u+w+.02,b-.03,b+.012,-.02,.055,sash)}
 for(const [u,w,vent]of upper){frame(u,w,Y0,Y1)
  for(const e of[0,1]){const a=u+.05+e*(w/2-.02),c=a+w/2-.08
   if(vent)for(let y=Y0+.06;y<Y1-.07;y+=.055){trim.quad(at(a,y,-.02),at(c,y,-.02),at(c,y+.045,-.07),at(a,y+.045,-.07),panel);trim.quad(at(a,y+.045,-.07),at(c,y+.045,-.07),at(c,y+.055,-.02),at(a,y+.055,-.02),[.010,.011,.013])}
   else trim.quad(at(a,Y0+.05,-.045),at(c,Y0+.05,-.045),at(c,Y1-.05,-.045),at(a,Y1-.05,-.045),panel)}} // 2階の窓は、壁と同じ色の板でふさがれている
 for(const [u,w]of lower){frame(u,w,L0,L1,.055)
  glass.quad(at(u+.05,L0+.05,-.07),at(u+w/2,L0+.05,-.07),at(u+w/2,L1-.05,-.07),at(u+.05,L1-.05,-.07),[.30,w/2,L1-L0],[.30,0,.70,0,.70,1,.30,1])
  glass.quad(at(u+w/2,L0+.05,-.05),at(u+w-.05,L0+.05,-.05),at(u+w-.05,L1-.05,-.05),at(u+w/2,L1-.05,-.05),[.80,w/2,L1-L0],[.45,0,.55,0,.55,1,.45,1])}
 for(const u of pipes){
  const tube=(p,q,R=.052)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d),f=d.map(v=>v/l),a=[1,0,0],b=[-0*f[2],f[2],-f[1]];for(let i=0;i<8;i++){const s=k=>{const t=k*Math.PI/4;return a.map((v,j)=>R*(Math.cos(t)*v+Math.sin(t)*b[j]))},g=(c,e)=>at(c[0]+e[0],c[1]+e[1],c[2]+e[2]);trim.quad(g(p,s(i)),g(p,s(i+1)),g(q,s(i+1)),g(q,s(i)),black)}}
  tube([u,.05,.10],[u,6.55,.10]);tube([u,6.55,.10],[u,7.08,.42]);for(let y=.7;y<6.6;y+=1.45)box(u-.075,u+.075,y,y+.04,-.01,.165,[.045,.048,.056])}
 // 折板の軒先。山と山の間から空が見える。
 const k=95,p=WIDE/k,y0=TOP+.10,y1=TOP+.38,D=1.02,B=.44,skin=[.115,.120,.130],back=[.070,.074,.082]
 for(let i=0;i<k;i++){const u=i*p,a=[[u,y0],[u+p*.18,y0],[u+p*.34,y1],[u+p*.66,y1],[u+p*.82,y0],[u+p,y0]];for(let j=0;j<5;j++)trim.quad(at(a[j][0],a[j][1],D),at(a[j+1][0],a[j+1][1],D),at(a[j+1][0],a[j+1][1],B),at(a[j][0],a[j][1],B),j%2?back:skin)}
 // 案内の矢印
 const blue=[.36,.66,.84],Y=2.135
 trim.quad(at(2.97,Y-.055,.036),at(3.30,Y-.055,.036),at(3.30,Y+.055,.036),at(2.97,Y+.055,.036),blue);trim.quad(at(3.30,Y-.105,.036),at(3.41,Y,.036),at(3.41,Y,.036),at(3.30,Y+.105,.036),blue)
 box(.36,3.46,1.90,2.28,-.01,.034,[.050,.052,.058])
 const m=light.material(10,null,panel);m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace('float lambert=sat(dot(n,sun));',`{ // kogeiPanel 平らな黒い板。約91cmごとの細い横の合わせ目
   float q=U.y/.905,a=max(fwidth(q),1e-4),l=abs(fract(q+.5)-.5);
   base=${`vec3(${panel.join(',')})`}*(.95+.08*fract(sin(floor(U.x/1.8125)*47.3+floor(q)*91.7)*43758.5))*(.94+.12*texture2D(grain,U*vec2(.21,.37)).g);
   base*=1.-.34*(1.-smoothstep(.004,.004+a,l))*min(1.,.012/a);gloss=.055;
  }
  float lambert=sat(dot(n,sun));`)
 const metal=light.material(10,null,[1,1,1],true);metal.side=T.DoubleSide
 root.add(wall.mesh('夜の地球・東の壁の板',m),trim.mesh('夜の地球・東の壁の窓枠と管と軒',metal),glass.mesh('夜の地球・東の壁の窓',paneSkin(light)))
 scene.add(root)
 // 案内の字
 const c=document.createElement('canvas');c.width=1550;c.height=190;const g=record(c),s=500;g.fillStyle='#e9ebec';g.textBaseline='alphabetic';g.textAlign='left'
 const line=(text,l,r,y,em)=>{g.font=`700 ${em*s}px sans-serif`;g.fillText(text,(l-.36)*s,(2.28-y)*s,(r-l)*s)}
 line('輪島塗大型地球儀「夜の地球 Earth at Night」',.40,2.87,2.095,.118);line('Wajima-nuri Large Globe',.885,2.365,1.955,.115)
 const L=at(.36,2.28,.036);plate(root,c,light,{at:L,right:[x[0]*3.10,0,x[1]*3.10],down:[0,-.38,0],name:'夜の地球・案内の字'})
}
// 写真を貼った元の壁を抜く。近景にも軽い形にも使う。
export function clearKogeiWall(meshes){
 for(const m of meshes){const g=m.geometry,p=g?.attributes.position,I=g?.index?.array;if(!p?.array||!I||m.userData.kogeiWall)continue
  const near=i=>{const a=p.getX(i)-o[0],c=p.getZ(i)-o[1],d=a*n[0]+c*n[1],u=a*x[0]+c*x[1];return Math.abs(d)<.16&&u>-.05&&u<WIDE+.05&&p.getY(i)<TOP+.03}
  let k=0;for(let t=0;t<I.length;t+=3){const [a,b,c]=[I[t],I[t+1],I[t+2]];if(a===b||b===c||!near(a)||!near(b)||!near(c))continue
   const e=[p.getX(b)-p.getX(a),p.getZ(b)-p.getZ(a)],f=[p.getX(c)-p.getX(a),p.getZ(c)-p.getZ(a)],h=[p.getY(b)-p.getY(a),p.getY(c)-p.getY(a)],N=[h[0]*f[1]-e[1]*h[1],e[1]*f[0]-e[0]*f[1],e[0]*h[1]-h[0]*f[0]],l=Math.hypot(...N)
   if(l>1e-9&&Math.abs(N[0]*n[0]+N[2]*n[1])/l>.9){I[t]=I[t+1]=I[t+2]=a;k++}}
  if(k){g.index.needsUpdate=true;m.userData.kogeiWall=k}}
}
