// 大阪のれんめぐりの部品。店ごとの向きに合わせる座標、壁の切抜き、灯籠・円盤などの形。
import * as T from './lib/three.module.min.js'
import {world,plan} from './market-west-visit-plan.js'
import {at} from './hall-n03-plan.js'
import {Q} from './hall-n03-light.js'
// 店の座標。u は客から見て右、v は店の奥。b は [s,t] の原点と向きを持つ。
export function frame(B,p,b){
  const c=Math.cos(b.a),e=Math.sin(b.a),P=([u,y,v])=>{const q=at(b,u,v);return [q[0],y,q[1]]},N=([x,y,z])=>[x*c-z*e,y,x*e+z*c]
  return {
    at:(u,v)=>at(b,u,v),
    // 中心 u,v、下端・上端、幅、奥行。faces は 1手前 2右 4奥 8左 16上 32下。
    box(u,v,l,h,w,d,col,k=0,m=0,faces=63,r=0){const q=at(b,u,v);B.box(q[0],q[1],l,h,w,d,col,k,m,b.a+r,faces)},
    quad(q,col,k=0,m=0,n){B.quad(...q.map(P),col,k,m,n&&n.map(N))},
    cyl(u,v,l,h,r,q,col,k=0,m=0,n=12,cap=3){const o=at(b,u,v);B.cyl(o[0],o[1],l,h,r,q,col,k,m,n,cap)},
    rod(a,z,r,col,k=6,m=0,n=6,q=r){B.rod(P(a),P(z),r,col,k,m,n,q)},
    line(list,r,col,k=6,m=0,n=6){B.line(list.map(P),r,col,k,m,n)},
    ball(u,y,v,x,h,z,col,k=Q.washi,m=1,n=10,j=6,r=0){const q=at(b,u,v);B.ball(q[0],y,q[1],x,h,z,col,k,m,n,j,b.a+r)},
    // 手前を向く円盤。輪郭 f(角) で楕円や波形にできる。厚みの側面を持つ。
    disc(u,y,v,rx,ry,thick,col,k=Q.washi,m=1,{n=28,tilt=0,side=col,f=()=>1,back=true}={}){
      const pt=(i,z)=>{const w=i/n*Math.PI*2,g=f(w),x=Math.cos(w)*rx*g,h=Math.sin(w)*ry*g;return [u+x*Math.cos(tilt)-h*Math.sin(tilt),y+x*Math.sin(tilt)+h*Math.cos(tilt),v+z]}
      for(let i=0;i<n;i++){this.quad([[u,y,v],pt(i,0),pt(i+1,0),[u,y,v]],col,k,m,[0,1,2,3].map(()=>[0,0,-1]));this.quad([pt(i,0),pt(i,thick),pt(i+1,thick),pt(i+1,0)],side,k,m*.8)
        if(back)this.quad([[u,y,v+thick],pt(i+1,thick),pt(i,thick),[u,y,v+thick]],side,k,m*.7,[0,1,2,3].map(()=>[0,0,1]))}
    },
    // 版面。見る側から左→右。
    hang(r,u0,u1,l,h,v,off=.012,glow=0,level=1,single=1){if(r)p.hang(r,at(b,u0,v),at(b,u1,v),l,h,off,glow,level,single)},
    // 前へ傾けた板と版面。下端が奥、上端が手前。
    lean(r,u0,u1,l,h,v,d,glow=0,level=1){const q=[[u0,l,v],[u1,l,v],[u1,h,v-d],[u0,h,v-d]].map(P);p.lay(r,q,N([0,-.3,-1]),glow,level)}
  }
}
// 一枚の大きな壁の三角形から、長方形の範囲だけを抜く。外側は元の画像座標のまま張り直すので、上階や隣の区画の見え方は変わらない。
// walls: [{k:面に垂直な軸(0=s,2=t), v:位置, x0,x1:沿う軸の範囲, y0,y1}]
export function punch(mesh,walls){
  // 壁に上張りした板（userData.clad）があれば、同じ範囲を一緒に切る。
  const g=mesh?.geometry;if(!g?.index)return []
  if(mesh.userData.clad)punch(mesh.userData.clad,walls)
  const p=g.attributes.position,names=Object.keys(g.attributes),ix=Array.from(g.index.array),extra=names.map(()=>[]),count=walls.map(()=>0)
  const read=i=>names.map(n=>{const a=g.attributes[n];return Array.from({length:a.itemSize},(_,j)=>a.array[i*a.itemSize+j])}),at=names.indexOf('position')
  const mix=(a,b,f)=>a.map((q,i)=>q.map((x,j)=>x+(b[i][j]-x)*f))
  let next=p.count
  for(let j=0,m=ix.length;j<m;j+=3){
    if(ix[j]===ix[j+1])continue
    for(const [w,o] of walls.entries()){
      const V=[0,1,2].map(i=>read(ix[j+i])),L=q=>{const [s,t]=plan(q[at][0],q[at][2]);return [o.k?s:t,q[at][1],o.k?t:s]},v=V.map(L)
      if(!v.every(q=>Math.abs(q[2]-o.v)<.05)||Math.max(...v.map(q=>q[0]))<o.x0||Math.min(...v.map(q=>q[0]))>o.x1||Math.max(...v.map(q=>q[1]))<o.y0||Math.min(...v.map(q=>q[1]))>o.y1)continue
      const clip=(poly,a,sign,limit)=>{const r=[];poly.forEach((q,i)=>{const z=poly[(i+1)%poly.length],d=sign*(L(q)[a]-limit),e=sign*(L(z)[a]-limit);if(d>=0)r.push(q);if((d>=0)!==(e>=0))r.push(mix(q,z,d/(d-e)))});return r}
      const keep=[clip(V,0,-1,o.x0),clip(V,0,1,o.x1)];let mid=clip(clip(V,0,1,o.x0),0,-1,o.x1);keep.push(clip(mid,1,-1,o.y0),clip(mid,1,1,o.y1))
      ix[j+1]=ix[j+2]=ix[j];count[w]++
      for(const poly of keep){if(poly.length<3)continue;for(const q of poly)q.forEach((a,i)=>extra[i].push(...a));for(let i=1;i<poly.length-1;i++)ix.push(next,next+i,next+i+1);next+=poly.length}
      break
    }
  }
  if(!count.some(Boolean))return count
  names.forEach((n,i)=>{const a=g.attributes[n],b=new a.array.constructor(next*a.itemSize);b.set(a.array);const more=extra[i];for(let j=0;j<more.length;j++)b[a.array.length+j]=a.array.constructor===Float32Array?more[j]:Math.round(more[j]);g.setAttribute(n,new T.BufferAttribute(b,a.itemSize,a.normalized))})
  g.setIndex(new T.BufferAttribute(next>65535?new Uint32Array(ix):new Uint16Array(ix),1))
  return count
}
// 繰り返し置く物の行列。平面の向き a、倍率は縦だけ別に取れる。
const O=world(0,0,0),dir=(s,t)=>{const q=world(s,0,t),x=q[0]-O[0],z=q[2]-O[2],m=Math.hypot(x,z);return [x/m,z/m]}
export function place(s,y,t,a=0,k=1,h=k){const c=Math.cos(a),e=Math.sin(a),[x,z]=dir(c,e),[u,w]=dir(-e,c),q=world(s,y,t);return new T.Matrix4().set(x*k,0,u*k,q[0],0,h,0,q[1],z*k,0,w*k,q[2],0,0,0,1)}
// 手前を向く板。輪郭 list は [u,y]。厚みは奥へ取る。
export function plate(F,list,v,thick,col,{k=Q.washi,m=1,side=col,sideM=m*.8}={}){
  const n=[[0,0,-1],[0,0,-1],[0,0,-1],[0,0,-1]]
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(list.map(([x,y])=>new T.Vector2(x,y)),[]))F.quad([a,b,c,c].map(i=>[list[i][0],list[i][1],v]),col,k,m,n)
  list.forEach((a,i)=>{const b=list[(i+1)%list.length];F.quad([[a[0],a[1],v],[b[0],b[1],v],[b[0],b[1],v+thick],[a[0],a[1],v+thick]],side,k,sideM)})
}
// 太さの変わる管。
export const tube=(F,list,radii,col,k=Q.washi,m=1,n=7)=>{for(let i=1;i<list.length;i++)F.rod(list[i-1],list[i],radii[i-1],Array.isArray(col)?col[i-1]:col,k,m,n,radii[i])}
// 滑らかな曲線を点の列に分ける。
export function curve(list,n){const c=new T.CatmullRomCurve3(list.map(p=>new T.Vector3(...p)));return c.getPoints(n).map(p=>[p.x,p.y,p.z])}
// 回転体。奥行だけ別の倍率。
export function lathe(F,u,y,v,profile,z,col,k=Q.washi,m=1,n=18){
  const at=(i,j)=>{const w=i/n*Math.PI*2,[r,h]=profile[j];return [u+Math.cos(w)*r,y+h,v+Math.sin(w)*r*z]},no=i=>{const w=i/n*Math.PI*2;return [Math.cos(w),-.2,Math.sin(w)]}
  for(let i=0;i<n;i++)for(let j=1;j<profile.length;j++)F.quad([at(i,j-1),at(i+1,j-1),at(i+1,j),at(i,j)],Array.isArray(col)?col[j-1]:col,k,m,[no(i),no(i+1),no(i+1),no(i)])
}
