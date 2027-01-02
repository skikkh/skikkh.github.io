// 休憩所3（19-1、19-0）の展望台の床裏の小梁と、階段の塔の白い格子の囲い。区域G。
// 資料: 設計者の竣工写真（曇りの夕方）と、来場者の写真（2025年8月、FOREST の矢印の手前から）。どちらも床裏に白い鉄の小梁が細かく並ぶ。
// 小梁は約0.9m間隔。向きは来場者の写真1枚を平面に起こした値（南北、誤差は約20度）で、区画ごとの向きの違いは出していない。
import * as T from './lib/three.module.min.js'
// [X, 端のZ, 端のZ]。床の外形（組19の床裏の面）で切った
const joists=[[69.0,-72.72,-69.66],[69.9,-73.93,-66.1],[70.8,-74.06,-65.42],[71.7,-73.76,-64.98],[72.6,-73.47,-64.55],[73.5,-73.17,-65.21],[74.4,-72.87,-66.02],[75.3,-72.47,-66.54],[76.2,-71.9,-65.97],[77.1,-71.5,-65.39],[78.0,-71.73,-65.92],[78.9,-71.96,-66.54],[79.8,-72.2,-66.76],[80.7,-72.43,-66.43],[81.6,-72.67,-65.54],[82.5,-72.9,-62.74],[83.4,-72.17,-67.08],[84.3,-71.39,-70.02]]
const steel=[.84,.815,.795],white=[.78,.79,.785],shade=[.055,.055,.06],lilac=[.76,.71,.96],blue=[.33,.68,.94]
export function restDeck(scene,light){
 const P=[],C=[]
 const quad=(a,b,c,d,k)=>{for(const p of [a,b,c,a,c,d]){P.push(...p);C.push(...k)}}
 // 小梁。下のつばと両側の腹
 for(const [x,a,b]of joists){const y=7.78,t=7.955,w=.045
  quad([x-w,y,a],[x+w,y,a],[x+w,y,b],[x-w,y,b],steel)
  for(const s of [-1,1]){const e=x+s*.012;s>0?quad([e,y,b],[e,y,a],[e,t,a],[e,t,b],steel):quad([e,y,a],[e,y,b],[e,t,b],[e,t,a],steel)}}
 // 塔の二面。a→b、外向き n
 const bar=(p,q,n,w,k)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],up=Math.abs(d[1])>Math.hypot(d[0],d[2]),s=up?[n[1]*w/2,0,-n[0]*w/2]:[0,w/2,0],o=[n[0]*.05,0,n[1]*.05]
  const A=p.map((v,i)=>v-s[i]+o[i]),B=p.map((v,i)=>v+s[i]+o[i]),D=q.map((v,i)=>v-s[i]+o[i]),E=q.map((v,i)=>v+s[i]+o[i])
  up?quad(B,A,D,E,k):quad(A,D,E,B,k)
  const i=p.map((v,j)=>v+s[j]),h=q.map((v,j)=>v+s[j]),l=p.map((v,j)=>v-s[j]),m=q.map((v,j)=>v-s[j]);quad(i,B,E,h,k);quad(l,m,D,A,k)}
 for(const [a,b,low]of [[[82.94,-63.87],[82.01,-61.36],2.6],[[82.94,-63.87],[86.38,-62.59],.05]]){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/L,(b[1]-a[1])/L];let n=[e[1],-e[0]];if(n[0]*(a[0]-84.2)+n[1]*(a[1]+62)<0)n=[-n[0],-n[1]]
  const at=(s,y,o=0)=>[a[0]+e[0]*s+n[0]*o,y,a[1]+e[1]*s+n[1]*o],m=Math.round(L/.9),top=12.05
  for(let i=0;i<=m;i++)bar(at(L*i/m,low,.01),at(L*i/m,top,.01),n,i&&i<m?.05:.09,white)
  for(let y=low;y<top+.01;y+=(top-low)/Math.round((top-low)/.62))bar(at(0,y,.01),at(L,y,.01),n,y<low+.1?.12:.05,white)
  if(low>1){const q=[at(0,0,.02),at(L,0,.02),at(L,low,.02),at(0,low,.02)];quad(...q,shade);quad(q[1],q[0],q[3],q[2],shade)
   bar(at(L*.22,0,.03),at(L*.22,low,.03),n,.14,lilac);for(const o of [0,.42])bar(at(L*.3,.9+o,.03),at(L*.98,2.05+o,.03),n,.09,blue)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals()
 const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
 const m=new T.Mesh(g,mat);m.name='休憩所3の床裏の小梁と塔の格子';m.castShadow=false;m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)
}
