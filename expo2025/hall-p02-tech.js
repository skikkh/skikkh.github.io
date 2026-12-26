// 2階東側。技術展示の映像壁と光の帯、都市模型。
// 根拠: 乃村工藝社の施工写真2・5、SAYSの70aa、会期写真b16、来場者6月20日の都市模型、設計者の2階平面。
import {Y2,walls2,columns2,techWall,fins,region2,lip,ring} from './hall-p02-plan.js'
import {PAINT,LAMP,PRINT,SCREEN,FLOOR,METAL,CITY,GLASS,LATTICE,WAVE,crop} from './hall-p02-parts.js'
import {services} from './hall-p02-culture.js'
const tau=Math.PI*2
let seed=91
const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
// 床まで届く青白い光の帯。床の映り込みも同じ位置を使う。
export const bars=[[20.55,10.36],[19.58,13.68],[21.13,15.94],[17.07,19.37],[13.86,15.94],[13.8,15.69],[20.1,18.85],[20.66,20.1],[28.86,19.76],[36.05,14.66],[40.55,17.7],[41.15,17.7]]
// 北から順に、白・緑・無人機・STEM・黄。並びは施工写真5、北端の1枚は施工写真1。
export const portraits=[10.3,14.5,16.69,18.54,19.6]
export function tech(b,g,fine){
 seed=91
 b.floor(Y2)
 for(const w of walls2)if(!(Math.max(w[0],w[2])<=13.6||w[1]===2.5&&w[3]===2.5))b.wall(w)
 for(const [u,v] of columns2)if(u>13)b.box(u,0,v,.6,5.1,.6,0x4d556f)
 // 2階の床と天井。床の仕上げは位置で塗り分ける。
 // 吹き抜けは北側の外周に接するため、穴ではなく外形の切れ込みとして縁をたどる。
 const rim=[...Array.from({length:40},(_,i)=>ring(1,92+189*i/39)),...[...lip].reverse().slice(1).map(([v,u])=>[u,v]),ring(1,23)]
 const field=[[.4,7.5],[10.4,7.5],[10.4,2.4],[28.6,2.4],...rim,[46.4,10.47],[46.4,25.65],[43.64,28.35],[38.76,28.35],[32.32,22.82],[28.66,20.52],[21.3,20.52],[13.6,22.86],[12.42,22.86],[12.42,22.6],[.4,22.6]]
 b.poly(field,[],0,0x6d6a66,FLOOR);b.poly(field,[],-.36,0x33302e,PAINT)
 const eye=Array.from({length:44},(_,i)=>{const t=(92+288*i/43)*Math.PI/180;return [28.86+8.5*Math.cos(t),12.33-5.25*Math.sin(t)]})
 b.poly([...region2.slice(0,4),...eye,...region2.slice(5)],[],5.11,0x101116,PAINT)
 // 湾曲した映像壁
 b.strip(techWall,0,5.1,0,PAINT,0x343a52);b.strip(techWall.map(([u,v],i)=>{const a=techWall[Math.max(0,i-1)],c=techWall[Math.min(techWall.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]);return [u+(c[1]-a[1])/l*.014,v-(c[0]-a[0])/l*.014]}),0,.09,0,PAINT,0x0d0f16)
 const near=v=>{let i=1;while(i<techWall.length-1&&techWall[i][1]<v)i++;const [a,p]=techWall[i-1],[c,q]=techWall[i],f=(v-p)/(q-p),l=Math.hypot(c-a,q-p);return [a+(c-a)*f,v,(q-p)/l,-(c-a)/l]}
 portraits.forEach((v,i)=>{
  const [u,z,x,y]=near(v),w=.47,t=[-y,x],o=.05,p=s=>[u+x*o+t[0]*s,0,z+y*o+t[1]*s]
  const back=s=>[u+x*(o-.008)+t[0]*s,0,z+y*(o-.008)+t[1]*s],lift=(q,h)=>[q[0],h,q[2]]
  b.quad(lift(back(w+.05),.72),lift(back(-w-.05),.72),lift(back(-w-.05),2.62),lift(back(w+.05),2.62),0x0b0c11)
  b.sign(lift(p(w),.77),lift(p(-w),.77),1.8,crop('stem',(4-i)/5+.006,.004,.188,.992),SCREEN)
 })
 // 二枚の縦型画面の間の解説。濃い紫の帯が壁に沿い、左端に籠目が入る。帯は床から0.76〜1.95m、文と挿絵は1.13〜1.59m。
 {const on=(v,o)=>{const [u,z,x,y]=near(v);return [u+x*o,z+y*o]},from=13.62,to=10.93,n=11,at=(i,h,o)=>{const [u,v]=on(from+(to-from)*i/n,o);return [u,h,v]},ids=Array.from({length:n+1},(_,i)=>i)
  b.loft(ids.map(i=>at(i,.76,.022)),ids.map(i=>at(i,1.95,.022)),0x3b3350)
  const run=[[13.1,0]];for(let v=13.1;run.at(-1)[1]<2.25&&v>10.95;){const p=on(v,.03),q=on(v-.05,.03);v-=.05;run.push([v,run.at(-1)[1]+Math.hypot(q[0]-p[0],q[1]-p[1])])}
  const all=run.at(-1)[1],high=all*.457/2.25,find=s=>{let i=1;while(i<run.length-1&&run[i][1]<s)i++;const [a,p]=run[i-1],[c,q]=run[i];return a+(c-a)*(s-p)/(q-p)}
  for(let i=0;i<8;i++){const p=on(find(all*i/8),.03),q=on(find(all*(i+1)/8),.03);b.sign([p[0],1.13,p[1]],[q[0],1.13,q[1]],high,crop('pillars',i/8,0,1/8,1))}
  // 籠目。二方向の斜めの線を帯の左端だけに引く。
  for(let k=-2;k<5;k++)for(const s of [1,-1]){const line=[];for(let j=0;j<=6;j++){const f=j/6,v=13.6-(k*.13+(s>0?f:1-f)*.3);if(v>13.61||v<13.22+.1*(1-f))continue;const p=on(v,.028);line.push([p[0],.78+1.15*f,p[1]])}if(line.length>1)b.pipe(line,.0065,0x7470c0,PAINT,3)}}
 bars.forEach(([u,v],i)=>{const h=i===6?3.45:4.3;b.box(u,.02,v,.075,h,.075,0x9fcfff,LAMP);b.box(u,.02,v,.11,h+.02,.05,0x3a4160,PAINT)})
 for(const f of fins)b.wall([...f,0x7c8494,METAL])
 // 南壁。州・企業の三段の小画面、その下の籠目。
 // 一枚の横長の画面。下から籠目、三段の小画面、暗い余白。高さは施工写真2・5、割合は会期中のSAYS 70aa。
 b.slab(21.62,20.3,28.66,20.345,.83,2.43,0x08090d);b.quad([28.6,1.93,20.293],[21.68,1.93,20.293],[21.68,2.4,20.293],[28.6,2.4,20.293],0x4a4560)
 for(const [i,p] of [[0,28.6],[1,26.293],[0,23.987]])b.sign([p,1.43,20.29],[p-2.307,1.43,20.29],.5,crop('state',0,i/2,1,.5),SCREEN)
 b.quad([28.6,.86,20.29],[21.68,.86,20.29],[21.68,1.43,20.29],[28.6,1.43,20.29],0x2c2c44,LATTICE)
 // 裏方の口と、奥に見える案内画面・光る棚
 b.sign([36.49,1.3,18.85],[36.49,1.3,20.45],.63,'screen',SCREEN,0xd8dce4);b.slab(36.42,18.8,36.5,20.5,1.26,1.97,0x0b0c11)
 for(const y of [1.2,1.62]){b.slab(36.1,21.2,36.52,22.6,y,y+.03,0x232530);b.box(36.3,y+.05,21.9,.34,.02,1.3,0xffcf8f,LAMP)}
 b.box(30.54,3.3,18.62,.05,.44,.46,0x0f6f4b);b.sign([30.5,3.31,18.41],[30.5,3.31,18.83],.42,'exit',SCREEN);b.sign([20.98,3.35,19.6],[20.98,3.35,19.2],.4,'exit',SCREEN)
 g.sign([26.6,2.3,7.225],[22,2.3,7.225],2.5,'waves',WAVE)
 // 昇降機の筒
 b.slab(43.1,14.05,46.3,17.6,0,5.1,0x1d202a);b.slab(43.06,15.1,43.1,16.6,0,2.2,0x8f959c,METAL);b.box(43.05,0,15.85,.012,2.2,.02,0x33363c)
 services(b,[[14.6,20.4,7.5,20],[29.5,36,16.8,20],[37,45.8,17.9,27.6],[37,45.8,10.9,13.8]],[[14.9,9,22,8,.24],[16.5,20.6,22.5,18.9,.24],[30,18.9,45,18.9,.26],[38,26.6,45.6,26.6,.2],[37,12.2,46,12.2,.22]],fine)
 city(b,g,fine)
}
function city(b,g,fine){
 const u0=38.95,u1=44.25,v0=20.05,v1=25.15,top=.78
 b.slab(u0,v0,u1,v1,0,top-.03,0x14161d);b.slab(u0-.03,v0-.03,u1+.03,v1+.03,top-.06,top,0x2a2e39,METAL)
 for(const [a,c,d,e] of [[u0,v0,u1,v0],[u1,v0,u1,v1],[u1,v1,u0,v1],[u0,v1,u0,v0]]){g.quad([a,top,c],[d,top,e],[d,top+.38,e],[a,top+.38,c],0xd4e8f0,GLASS);b.beam([a,top+.385,c],[d,top+.385,e],.014,.014,0xa9bac4,METAL)}
 b.floor(Y2+top)
 b.quad([u0+.03,.006,v0+.03],[u1-.03,.006,v0+.03],[u1-.03,.006,v1-.03],[u0+.03,.006,v1-.03],0xcfd6da,CITY)
 const cx=41.55,cz=22.2,road=(x,z)=>Math.min(Math.abs(z-(24.1-.42*Math.sin((x-39)*.8))),Math.abs((x-43)*.7+(z-22.4)*.7),Math.abs(Math.hypot(x-41.5,z-22.3)-1.55))
 // 低い街区。道路と公園を避けて敷き詰める。
 const step=fine?.084:.17
 for(let x=u0+.12;x<u1-.1;x+=step)for(let z=v0+.12;z<v1-.1;z+=step){
  const p=x+(r()-.5)*step*.5,q=z+(r()-.5)*step*.5
  if(road(p,q)<.09||Math.hypot(p-42.9,q-20.95)<.34||Math.hypot((p-39.9)/.9,(q-24.55)/.32)<1)continue
  const d=Math.hypot(p-cx,q-cz),h=.018+.03*r()+.05*Math.exp(-d*1.3)*r(),t=.7*Math.sin(p*1.3+1)+.6*Math.cos(q*1.7),n=r(),w=step*(n>.8?1.05:.34+.42*r()),l=step*(n<.25?.95:.3+.4*r())
  if(r()<.1)continue
  b.prism([p,.006+h/2,q],[w*Math.cos(t),0,w*Math.sin(t)],[0,h,0],[-l*Math.sin(t),0,l*Math.cos(t)],0xc9d2d8,CITY,2)
 }
 for(let i=0;i<(fine?230:110);i++){
  const t=r()*tau,d=Math.pow(r(),.75)*1.75,x=cx+Math.cos(t)*d,z=cz+Math.sin(t)*d*.92,h=(.10+.34*r()*r())*(1.2-.42*d)+.045,w=.032+r()*.04
  if(h<.05||road(x,z)<.07||x>u1-.15||z>v1-.15)continue
  b.box(x,.006,z,w,h,w*(.7+.6*r()),0xd3dbe0,CITY);if(i%3===0)b.box(x,.006+h,z,w*.55,h*.12,w*.5,0xd3dbe0,CITY)
 }
 // 名の分かる高層。双塔、通信塔、ムルデカ118、TRX。模型は無彩色で、色は投影による。
 for(const s of [-.055,.055]){b.lathe(41.5+s,21.55,[[.043,0],[.043,.3],[.037,.3],[.037,.37],[.028,.38],[.024,.43],[.012,.46],[.004,.53],[0,.55]],0xf2f4ee,CITY,8)}
 b.box(41.5,.19,21.55,.07,.018,.02,0xf2f4ee,CITY)
 b.lathe(40.75,21.95,[[.03,0],[.018,.05],[.014,.36],[.045,.4],[.05,.43],[.03,.46],[.008,.48],[.003,.6],[0,.6]],0xdfe5e6,CITY,9)
 {const x=40.35,z=23.15,a=[[-.085,-.07],[.07,-.085],[.085,.07],[-.07,.085]],c=[[-.045,-.025],[.03,-.05],[.05,.02],[-.02,.045]];for(let i=0;i<4;i++){const p=a[i],q=a[(i+1)%4],s=c[i],t=c[(i+1)%4];b.tri([x+p[0],0,z+p[1]],[x+q[0],0,z+q[1]],[x+s[0],.72,z+s[1]],0xf4e93c,CITY);b.tri([x+q[0],0,z+q[1]],[x+t[0],.72,z+t[1]],[x+s[0],.72,z+s[1]],0xf4e93c,CITY)}b.rod([x+.004,.7,z],[x+.004,.98,z],.012,0xf4e93c,CITY,5,.003)}
 {const x=42.35,z=23.2;b.box(x,.006,z,.13,.55,.13,0xeef0dc,CITY);b.box(x,.55,z,.11,.05,.11,0xeef0dc,CITY)}
 b.floor(Y2)
 // 解説壁
 b.sign([46.19,1.18,18.1],[46.19,1.18,21.85],.79,'smart');b.sign([46.19,1.18,21.85],[46.19,1.18,24.76],.79,'path')
 b.slab(42,17.6,42.95,17.62,0,2.1,0x20232c)
 // 操作卓
 b.box(38.35,0,22.4,.34,.98,.5,0x1b1d25);b.quad([38.17,1,22.2],[38.17,1,22.62],[38.5,1.08,22.62],[38.5,1.08,22.2],0x6fa9d9,LAMP)
}
