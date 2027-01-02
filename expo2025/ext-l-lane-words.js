// 土の峡谷の東の車路の路面の「止まれ」。リングへ向かって来る運転者から読む向きで、「止」が停止線の側。
// 360度実写536（リングの内側から見ると逆さ）を路面の真上から見た図に直して読んだ。位置は大阪市の2025年の空中写真（中心の誤差は約0.3m）。
import {ShapeUtils,Vector2} from './lib/three.module.min.js'
import {glyphLoops} from './ext-l-ink.js'
const words=[['止',[-220.8,-265.8]],['ま',[-223.5,-267.7]],['れ',[-226.3,-269.6]]]
const up=[.823,.568],right=[-up[1],up[0]],wide=1.15,tall=2.25
const inside=([x,y],r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[e,f]=r[j];if(b>y!==f>y&&x<(e-a)*(y-b)/(f-b)+a)c=!c}return c}
const area=r=>r.reduce((s,a,i)=>{const b=r[(i+1)%r.length];return s+a[0]*b[1]-b[0]*a[1]},0)
// 会場座標の点の並びと、上を向いた三角形の番号。
export function laneWords(){
 const pts=[],faces=[]
 for(const [ch,[x,z]]of words){
  const loops=glyphLoops(ch,700).loops.map(q=>q.flatMap(c=>c[2]===(c[0]+c[4])/2&&c[3]===(c[1]+c[5])/2?[[c[0],c[1]]]:[0,.25,.5,.75].map(t=>{const u=1-t;return [u*u*c[0]+2*u*t*c[2]+t*t*c[4],u*u*c[1]+2*u*t*c[3]+t*t*c[5]]})))
  const all=loops.flat(),X=all.map(p=>p[0]),Y=all.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y)
  const sets=[];for(const r of [...loops].sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)))){const host=sets.find(s=>inside(r[0],s[0]));host?host.push(r):sets.push([r])}
  for(const set of sets){
   const o=pts.length,ring=set.map(l=>l.map(p=>new Vector2(...p)))
   const flat=[]
   // 三角形に分ける関数は、外側と穴の回る向きを問わない（点の順は渡したまま）。
   for(const r of set)for(const [a,b]of r){const u=((a-x0)/(x1-x0)-.5)*wide,v=((b-y0)/(y1-y0)-.5)*tall;flat.push([x+right[0]*u+up[0]*v,z+right[1]*u+up[1]*v])}
   pts.push(...flat)
   for(const t of ShapeUtils.triangulateShape(ring[0],ring.slice(1))){const [p,q,s]=t.map(i=>flat[i]),turn=(q[0]-p[0])*(s[1]-p[1])-(q[1]-p[1])*(s[0]-p[0]);faces.push(...(turn<0?t:[t[0],t[2],t[1]]).map(i=>o+i))}
  }
 }
 return {pts,faces}
}
