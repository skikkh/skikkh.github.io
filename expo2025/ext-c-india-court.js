// インド館の前庭に置かれた物の位置と形。館の座標（x が大きい側がインドネシア館、街路は z の負の側）。
// 協会の360度実写494の撮影位置を、館名の両端と旗竿で解き直して床へ落とした（残差0.02m）。丸い水盤と鉢の姿は、
// 撮影者の違う来場者の写真2枚（2025-06-20、2025-09-30）と、リングの上からの動画（読売テレビ、2025-10-06、499秒）で照らした。493から読んだ奥の物だけは±0.5mを見込む。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
const pi=Math.PI
export const pool={x:8.1,z:-30.05,r:2.6,rim:.22,h:.24,water:.17}
// 黒い腰掛け。手前の弧、左右の端の順。
export const seats=[[1.32,-30.34],[.68,-30.57],[.14,-30.71],[-.46,-30.93],[-1.02,-31.15],[-1.56,-30.94],[-2.06,-30.55],[-2.53,-30.06],[-2.85,-29.58],[-3.16,-28.88],[1.82,-29.89],[2.24,-29.36],[2.66,-28.53],[2.87,-27.79],[2.95,-27.04],[3.12,-26.11],[2.22,-27.2],[-2.72,-27.4],[-3.17,-26.56]]
export const stools=[1.75,1.26,.79,.31,-.18,-.69,-1.21,-1.7,-2.19].map(x=>[x,-27.0])
// 館名の下の黒い石と、歩行の高さに出る岩。x、z、幅、高さ、奥行き、向き、色。
export const rocks=[[3.94,-32.66,.64,.5,.5,.4,0x8f8577],[4.53,-32.9,.24,.17,.2,1.2,0x7d6f5c],[4.22,-31.75,.54,.44,.48,.2,0x9a6a5c],[5.02,-30.62,.62,.44,.46,1.1,0x9a6a5c],[12.05,-32.27,.72,.72,.62,.7,0x7e776c],[11.15,-30.1,.72,.62,.6,2.1,0x8a8275],[-6.6,-29.0,.62,.4,.5,.5,0x9a6a5c],[-6.12,-29.75,.56,.38,.46,1.7,0x9a6a5c],[-8.8,-30.0,1.2,.68,.8,.35,0xb3b1ab],[-13.0,-29.45,1.3,.6,.95,.2,0x6f7276],[-4.25,-31.98,.4,.3,.36,.3,0x24262a],[-4.68,-31.98,.34,.24,.3,1.3,0x24262a],[7.1,-26.72,.62,.34,.42,.3,0x24262a]]
// 鉢。形、x、z、幅、高さ、植え方。
export const pots=[['bowl',6.08,-32.56,.46,.5,'sword'],['bowl',5.85,-31.85,.6,.52,'sword'],['tall',5.2,-32.49,.36,.7,'bush'],['tall',5.42,-29.3,.4,.76,'bush'],['bowl',12.28,-30.71,.5,.46,'sword'],['bowl',11.35,-25.85,.5,.46,'sword'],['tall',-5.86,-30.88,.36,.66,'dry'],['bowl',-6.72,-30.42,.5,.46,'sword'],['bowl',-8.3,-29.35,.5,.46,'sword'],['bowl',-10.2,-30.2,.52,.46,'sword'],['bowl',-10.8,-30.35,.52,.46,'sword'],['bowl',-11.75,-28.75,.5,.46,'sword'],['bowl',-12.1,-29.85,.5,.46,'sword'],['bowl',-13.25,-30.3,.52,.46,'dry'],['round',-7.25,-28.75,.56,.46,'tree'],['round',2.5,-23.33,.72,.66,'shrub']]
// 花びらの足元の、淡い石の長い鉢。中心、向き。
export const planters=[[4.0,-24.65,1.3,-.45],[-3.52,-25.72,1.2,0],[8.85,-24.5,1.2,-.92],[12.4,-23.7,1.2,-.92]]
// 黒い案内台。足元、上の板が倒れる向き、柱の高さ、板の長さ。
export const signs=[[5.6,-28.34,-.6,1.2,.55],[-3.57,-26.45,.155,1.25,.55],[-5.16,-30.74,-2.35,1.0,.5]]
export const posts=[[4.16,-30.67],[-3.97,-31.73],[2.55,-32.2]]
export const screen=[-7.18,-22.85,.95,2.55]
// 右の扉の左半分に立つ黒い板。535と534の実写の交わりから置いた（奥行きは±1m）。扉の右側1.5mは通れる。
export const board=[-3.72,-22.05,1.5,3.05]
const near=(u,v,x,z,r)=>Math.hypot(u-x,v-z)<r
export function courtBlocked(u,v){
 if(near(u,v,pool.x,pool.z,pool.r+.15))return true
 for(const [x,z] of seats)if(near(u,v,x,z,.5))return true
 for(const [x,z] of stools)if(near(u,v,x,z,.42))return true
 for(const [x,z,w,h] of rocks)if(h>.3&&near(u,v,x,z,w*.5+.16))return true
 for(const [,x,z,w] of pots)if(near(u,v,x,z,w*.5+.18))return true
 for(const [x,z] of [...signs,...posts])if(near(u,v,x,z,.24))return true
 for(const [x,z,l,a] of planters){const dx=u-x,dz=v-z,c=Math.cos(a),s=Math.sin(a);if(Math.abs(dx*c-dz*s)<l/2+.15&&Math.abs(dx*s+dz*c)<.42)return true}
 if(Math.abs(u-board[0])<board[2]/2+.12&&Math.abs(v-board[1])<.2)return true
 return near(u,v,screen[0],screen[1],.55)
}
export function indiaCourt(g,clay,floor){
 const all=[],set=(name,geo)=>{const b=batch(g,clay,geo);all.push([b,name]);return b}
 const box=set('前庭の台と鉢の箱'),drum=set('前庭の丸い柱',new T.CylinderGeometry(.5,.5,1,20))
 const ball=set('前庭の刈り込み',new T.IcosahedronGeometry(.5,2)),leaf=set('前庭の葉',new T.ConeGeometry(.5,1,4))
 // 面ごとに少しずれた岩。丸い石と割れた石を同じ形から寸法で作り分ける。
 const lump=new T.SphereGeometry(.5,36,24),p=lump.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.13*Math.sin(x*7.1+y*3.3)+.1*Math.sin(z*8.7-y*5.9+1.7)+.035*Math.sin(x*23+z*19)*Math.cos(y*21)
  p.setXYZ(i,x*k,y*k,z*k)
 }
 lump.computeVertexNormals()
 const rock=set('前庭の岩',lump)
 for(const [x,z,w,h,d,a,c] of rocks)rock(x,h*.44,z,w,h,d,c,a,.08,.05)
 // 桃色の岩の下の、平らな灰色の丸い石
 for(const [x,z] of[[4.22,-31.75],[-6.6,-29.0]])drum(x,.045,z,.86,.035,.86,0x6d7275)
 // 玉石。水盤の縁に沿う黒い石と、砂利に散る灰色の石。
 for(let i=0;i<90;i++){const a=i*2.39996,r=pool.r+.1+.3*((i*7)%10)/10;rock(pool.x+r*Math.cos(a),.055,pool.z+r*Math.sin(a),.08+.05*(i%3),.05,.08+.04*(i%4),i%3?0x3a3c3f:0x55595b,a)}
 for(let i=0;i<76;i++){
  const a=(i*.61803)%1,b=(i*.7549)%1,left=i%2,x=left?2.9+a*2.2:-13.6+a*8.6,edge=left?-32.95+.02*x:Math.min(-31.95-(x+5.4)*.16,-30.55)
  rock(x,.055,edge+.12+b*(left?.5+(x-2.9)*.45:1.5),.08+.1*b,.06,.08+.09*a,i%3?0x6f7679:0x4c5052,i)
 }
 // 縁の丸い水盤
 const {x:X,z:Z,r:R,rim,h:H,water}=pool
 const ring=new T.LatheGeometry([[R,.02],[R,H-.02],[R-.02,H],[R-rim+.02,H],[R-rim,H-.02],[R-rim,.05]].map(q=>new T.Vector2(...q)),96)
 const edge=set('インド館の丸い水盤の縁',ring);edge(X,0,Z,1,1,1,0xa99f90)
 // 水面は、土間の塗りの中の高さ0.1mより上の枝で描く（塗りの式を増やさない）。
 const disc=new T.CircleGeometry(R-rim+.005,72);disc.rotateX(-pi/2);disc.translate(X,water,Z)
 const m=new T.Mesh(disc,floor);m.name='インド館の丸い水盤の水面';g.add(m)
 for(let i=0;i<6;i++){const a=i*pi/3+.3;drum(X+1.85*Math.cos(a),water+.05,Z+1.85*Math.sin(a),.09,.02,.09,0x1f2123);drum(X+1.85*Math.cos(a),water+.13,Z+1.85*Math.sin(a),.035,.18,.035,0x1f2123)}
 // 鉢と植栽
 const greens=[0x35542c,0x466a34,0x2b4726,0x58763d]
 const tuft=(x,y,z,w,h,n,seed,colors)=>{ // 刈り込み。芯の周りに葉を立てる。
  ball(x,y+h/2,z,w*.86,h*.86,w*.86,colors[2])
  for(let j=0;j<n;j++){const a=j*2.39996+seed,t=1-1.85*(j+.5)/n,s=Math.sqrt(1-t*t);leaf(x+Math.cos(a)*s*w*.46,y+h/2+t*h*.46,z+Math.sin(a)*s*w*.46,.045,.13,.02,colors[j%4],a,.6+.7*(1-t))}
 }
 const square=set('四角い素焼きの鉢',(()=>{const q=new T.CylinderGeometry(.7071,.5,1,4,1);q.rotateY(pi/4);return q})())
 const cone=set('丸い鉢',new T.LatheGeometry([[0,-.5],[.34,-.5],[.42,-.3],[.485,.1],[.5,.42],[.53,.44],[.53,.5],[.46,.5],[.45,.4],[0,.4]].map(q=>new T.Vector2(...q)),28))
 pots.forEach(([kind,x,z,w,h,plant],i)=>{
  const c=kind==='bowl'||kind==='trough'?0x7c3526:0xb07a5e
  if(kind==='tall'){square(x,h/2+.03,z,w,h,w,c,.5+i*.3);box(x,h+.02,z,w*.86,.02,w*.86,0x3b2f26,.5+i*.3)}
  else if(kind==='trough'){box(x,h/2+.03,z,w,h,.32,c,.16);box(x,h+.035,z,w-.05,.02,.27,0x3b2f26,.16)}
  else cone(x,h/2+.03,z,w,h,w,c)
  if(plant==='sword')for(let j=0;j<24;j++){const a=j*2.39996+i,r=.04+.13*((j*7+i)%10)/10,l=.26+.3*((j*3+i*5)%9)/9,k=kind==='trough'?1.9:1;leaf(x+Math.cos(a)*r*k,h+l*.46,z+Math.sin(a)*r,.075,l,.014,greens[j%4],a,.12+r*2.2)}
  else if(plant==='bush')tuft(x,h,z,.52,.44,150,i,greens)
  else if(plant==='dry')tuft(x,h-.02,z,.54,.4,150,i,[0x5a3a30,0x6d4638,0x3f2a24,0x4d342b])
  else{const tall=plant==='tree'?1.25:1.35,n=plant==='tree'?190:300,s=plant==='tree'?.78:.86
   for(let k=0;k<5;k++){const a=k*1.26+i;box.bar(new T.Vector3(x,h,z),new T.Vector3(x+Math.cos(a)*s*.3,h+tall*(.62+.07*k),z+Math.sin(a)*s*.3),.022,0x5b4a3a)}
   for(let j=0;j<n;j++){const a=j*2.39996,t=(j+.5)/n,q=Math.sqrt((j*.618)%1),r=s*.5*q*Math.sin(pi*(.12+.8*t));leaf(x+Math.cos(a)*r,h+tall*(.28+.72*t),z+Math.sin(a)*r,.11,.19,.012,greens[j%4],a,1.1+.6*((j*5)%7)/7)}
  }
 })
 planters.forEach(([x,z,l,a],i)=>{
  const c=Math.cos(a),s=Math.sin(a)
  for(const o of[-.21,.21])box(x+s*o,.24,z+c*o,l,.44,.05,0xb5ab99,a)
  for(const o of[-1,1])box(x+c*o*(l/2-.025),.24,z-s*o*(l/2-.025),.05,.44,.38,0xb5ab99,a)
  box(x,.36,z,l-.1,.05,.37,0x4a4239,a)
  for(let j=0;j<18;j++){const o=(((j*.618)%1)-.5)*(l-.25),q=(((j*.754)%1)-.5)*.25,h=.14+.16*((j*3)%7)/7;leaf(x+c*o+s*q,.38+h/2,z-s*o+c*q,.05,h,.012,greens[(j+i)%4],j,.3)}
 })
 // 黒い案内台。板の字は文字の担当へ渡す。
 for(const [x,z,a,h,l] of signs){
  const c=Math.cos(a),s=Math.sin(a),t=.62;box(x,h/2+.02,z,.34,h,.055,0x24272b,-a+pi/2)
  box(x+c*Math.sin(t)*l/2,h+Math.cos(t)*l/2,z+s*Math.sin(t)*l/2,.34,l,.045,0x24272b,-a+pi/2,t)
 }
 posts.forEach(([x,z],i)=>{drum(x,.36,z,.11,.68,.11,0x3a3d40);if(i===2)box(x,.05,z,.5,.03,.5,0x26282a,.3)})
 // 館名の右下の、扉の付いた小さい木の箱
 box(-5.36,.24,-30.86,.3,.42,.26,0xa39b7c,.5);box(-5.36,.46,-30.86,.36,.03,.32,0xa39b7c,.5)
 // 右の口の奥の、黒い縦長の幕。隣の扉は空けておく。
 {const [x,z,w,h]=screen;box(x,h/2+.02,z,w,h,.12,0x17181a,.36)}
 {const [x,z,w,h]=board;box(x,h/2+.02,z,w,h,.08,0x17181a)}
 for(const [b,name] of all)b.add().name=name
}
