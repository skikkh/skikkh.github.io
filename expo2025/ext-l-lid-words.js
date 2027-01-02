// 鋳鉄の丸い蓋の帯に浮き出た字。字は輪郭から作り、蓋と同じ面の三角形にして足す（画像は使わない）。
// 文面は協会の360度実写を真上から見た図に直して読んだ（157、206、459、686、689、696、700、704、888番）。
import {ShapeUtils,Vector2} from './lib/three.module.min.js'
import {glyphLoops} from './ext-l-ink.js'
const area=r=>r.reduce((s,a,i)=>{const b=r[(i+1)%r.length];return s+a[0]*b[1]-b[0]*a[1]},0)
const inside=([x,y],r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[e,f]=r[j];if(b>y!==f>y&&x<(e-a)*(y-b)/(f-b)+a)c=!c}return c}
const made=new Map()
// 1字を、中心が(0,0)で高さが1の三角形の並びにする。y は上。
function tiles(ch){
 if(made.has(ch))return made.get(ch)
 const loops=glyphLoops(ch,700).loops.map(q=>q.flatMap(c=>c[2]===(c[0]+c[4])/2&&c[3]===(c[1]+c[5])/2?[[c[0],c[1]]]:[0,.5].map(t=>{const u=1-t;return [u*u*c[0]+2*u*t*c[2]+t*t*c[4],u*u*c[1]+2*u*t*c[3]+t*t*c[5]]})))
 const all=loops.flat(),X=all.map(p=>p[0]),Y=all.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),k=1/(y1-y0),sets=[],out=[]
 for(const r of [...loops].sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)))){const host=sets.find(s=>inside(r[0],s[0]));host?host.push(r):sets.push([r])}
 for(const set of sets){
  const flat=set.flat().map(([a,b])=>[(a-(x0+x1)/2)*k,(b-(y0+y1)/2)*k]),ring=set.map(l=>l.map(p=>new Vector2(...p)))
  for(const t of ShapeUtils.triangulateShape(ring[0],ring.slice(1)))out.push(t.map(i=>flat[i]))
 }
 made.set(ch,out);return out
}
// 帯の中心の角度 mid、字の間の角度 step、半径 r、字の高さ size。字の足は蓋の外側を向く。
export function lidWord(b,text,{mid,step,r,size},layers){
 [...text].forEach((ch,i)=>{
  const f=mid+((text.length-1)/2-i)*step,c=Math.cos(f),s=Math.sin(f)
  for(const [du,dv,h,color]of layers)for(const t of tiles(ch))b.poly(t.map(([x,y])=>[r*c+s*x*size-c*y*size+du,r*s-c*x*size-s*y*size+dv]),h,color)
 })
}
