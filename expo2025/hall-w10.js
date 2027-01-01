// W10 よしもとwaraii myraii館「タマー」の館内。既設の球体・丘・手すりは残し、仮の直線通路だけを外して
// 円い展示室、赤い膜の返し、四つの作品と照明を組む。出典と測点は第167回 W10 の返却資料を参照。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {printW10,regions} from './hall-w10-prints.js'
import {origin,axis,floorY,roomR,westStart,westEnd,westAt,nw,sw,se,ne,standing,fan,cabinets,hallFloor,toWorld} from './hall-w10-route.js'
const pi=Math.PI,tau=2*pi,cos=Math.cos,sin=Math.sin
const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
const sub=(a,b)=>add(a,b,-1)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.max(0,Math.min(1,t))
const tone=(a,b,t)=>{const f=s=>Math.round(mix((a>>s)&255,(b>>s)&255,clamp(t)));return f(16)<<16|f(8)<<8|f(0)}
// 壁の塗り分け。明・中・濃・墨の四色を、幅約55cmの列ごとに積む。
const light=0x3f9fe0,mid=0x2164a8,deep=0x1c447f,black=0x171a28,corridor=0x55534f,steel=0x34373c,ink=0x17191e
// 仕上げの番号
const PAINT=0,LEEK=1,FLOOR=2,CLOTH=3,GLOW=4,PRINT=5,SCREEN=6,GLOSS=7,CARPET=8,WOOD=9,CHIN=10,ROOT=11,CHALK=12,LAMP=13
function builder(){
  const P=[],N=[],U=[],C=[],I=[]
  function vertex(p,n,col,k,u=0,w=0){
    const [x,z]=toWorld(p[0],p[2])
    P.push(x,p[1],z)
    N.push(axis[1]*n[0]+axis[0]*n[2],n[1],-axis[0]*n[0]+axis[1]*n[2])
    U.push(u,w);C.push(col>>16,(col>>8)&255,col&255,k)
    return P.length/3-1
  }
  function quad(a,b,c,d,col,k=PAINT,uv){
    const n=unit(cross(sub(b,a),sub(d,a)))
    const j=[a,b,c,d].map((p,i)=>vertex(p,n,col,k,uv?.[2*i],uv?.[2*i+1]))
    I.push(j[0],j[1],j[2],j[0],j[2],j[3])
  }
  const area=([x,y,w,h])=>[x/2048,1-(y+h)/1024,(x+w)/2048,1-(y+h)/1024,(x+w)/2048,1-y/1024,x/2048,1-y/1024]
  // 左下・右下・右上・左上の順
  const sign=(a,b,c,d,id,k=PRINT)=>quad(a,b,c,d,0xffffff,k,area(regions[id]))
  function box(o,w,h,d,col,k=PAINT,yaw=0,pitch=0){
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch)
    const X=[cy,0,-sy],Z=[sy*cp,-sp,cy*cp],Y=[sy*sp,cp,cy*sp]
    const at=(a,b,c)=>add(add(add(o,X,a*w/2),Y,b*h/2),Z,c*d/2)
    const v=(s)=>at(...s)
    for(const f of [[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]])quad(...f.map(v),col,k)
  }
  // 滑らかな面。隣の点との差から法線を作る。
  function grid(A,B,fn,col,k=PAINT,loop=false,uv){
    const n=A+1,p=[]
    for(let j=0;j<=B;j++)for(let i=0;i<n;i++)p.push(fn(i/A,j/B))
    const get=(i,j)=>p[j*n+(loop?(i%A+A)%A:Math.max(0,Math.min(A,i)))]
    const first=P.length/3
    for(let j=0;j<=B;j++)for(let i=0;i<n;i++){
      const du=sub(get(i+1,j),get(i-1,j)),dv=sub(get(i,Math.min(B,j+1)),get(i,Math.max(0,j-1)))
      const q=p[j*n+i],w=uv?uv(i/A,j/B):[i/A,j/B]
      // 一点へ集まる段では、隣の段の向きを使う。
      let normal=cross(du,dv);if(Math.hypot(...normal)<1e-9){const h=j?j-1:1;normal=cross(sub(get(i+1,h),get(i-1,h)),dv)}
      vertex(q,unit(normal),typeof col==='function'?col(i/A,j/B,q):col,k,...w)
      if(i&&j){const e=first+j*n+i;I.push(e-n-1,e-n,e,e-n-1,e,e-1)}
    }
  }
  function rod(a,b,r,col,k=GLOSS,s=r,sides=10,caps=false){
    const t=unit(sub(b,a)),x=unit(cross(Math.abs(t[1])>.96?[1,0,0]:[0,1,0],t)),y=cross(t,x)
    const at=(p,q,l)=>add(add(p,x,cos(q)*l),y,sin(q)*l)
    grid(sides,1,(u,v)=>at(v?b:a,u*tau,v?s:r),col,k,true)
    if(caps)for(const [p,l,d] of [[a,r,-1],[b,s,1]])grid(sides,1,(u,v)=>at(p,d*u*tau,l*(1-v)+.0001),col,k,true)
  }
  const disk=(o,r,col,k,inner=0,sides=28,rise=0)=>grid(sides,1,(u,v)=>[o[0]+cos(-u*tau)*mix(r,inner,v),o[1]+rise*v,o[2]+sin(-u*tau)*mix(r,inner,v)],col,k,true)
  function cord(points,r,col,k,sides=6,steps=9,colour){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    const frames=Array.from({length:steps+1},(_,j)=>{
      const p=curve.getPoint(j/steps).toArray(),t=curve.getTangent(j/steps).toArray()
      const x=unit(cross(Math.abs(t[1])>.96?[1,0,0]:[0,1,0],t));return [p,x,cross(t,x)]
    })
    grid(sides,steps,(u,v)=>{
      const [p,x,y]=frames[Math.round(v*steps)],l=typeof r==='function'?r(v,u*tau):r
      return add(add(p,x,cos(u*tau)*l),y,sin(u*tau)*l)
    },colour||col,k,true,(u,v)=>[u,v])
  }
  function mesh(name,mat){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
    g.setAttribute('finish',new T.Uint8BufferAttribute(C,4))
    g.setIndex(I);g.computeBoundingSphere()
    const m=new T.Mesh(g,mat);m.name='W10 '+name
    return m
  }
  return {vertex,quad,sign,box,grid,rod,disk,cord,mesh}
}
// 列ごとの壁。at(s)は弧長または直線上の位置、列は[左,右,上端,上端の形,[下端の高さ,色,形]...]。
function wallColumns(m,at,columns,inward){
  for(const [a,b,top,crown,...bands] of columns){
    const n=14,half=(b-a)/2,c=(a+b)/2
    const edge=(h,shape,s)=>{
      const q=Math.sqrt(Math.max(0,half*half-(s-c)**2))
      return shape==='arch'?h-half+q:shape==='drip'?h+half-q:shape==='dip'?h+half-q:h
    }
    const place=(s,y,l=0)=>{const [u,v]=at(s),[x,z]=inward(s);return [u+x*l,y,v+z*l]}
    let upper=[top,crown]
    for(const [low,col,shape] of bands){
      const from=upper
      m.grid(n,1,(t,v)=>{const s=mix(a,b,t);return place(s,v?edge(from[0],from[1],s):edge(low,shape,s))},col,PAINT)
      upper=[low,shape]
    }
    // 切り抜かれた上端の小口
    m.grid(n,1,(t,v)=>{const s=mix(a,b,t);return place(s,edge(top,crown,s),v?0:-.045)},bands[0][1],PAINT)
  }
}
// 列は北から南へ。X=0 は北西の袖。上端は7244・6399・来場動画の三方向、低い模様は同じ正射図から。
const w=.549
const westColumns=[
  [0,.47,5.76,'arch',[3.60,mid,'arch'],[0,black]],
  [.47,1.02,5.47,'arch',[2.33,mid,'drip'],[0,black]],
  [1.02,1.57,5.33,'arch',[1.75,mid,'drip'],[0,black]],
  [1.57,2.12,6.19,'arch',[3.44,mid,'dip'],[0,deep]],
  [2.12,2.70,5.77,'arch',[2.62,mid,'dip'],[0,tone(mid,deep,.45)]],
  [2.70,3.30,5.21,'flat',[0,mid]],
  [3.30,3.86,5.90,'arch',[1.90,mid,'arch'],[0,black]],
  [3.86,4.42,5.56,'arch',[0,mid]],
  [4.42,4.92,5.93,'arch',[0,mid]],
  [4.92,5.45,5.78,'arch',[2.51,mid,'arch'],[0,black]],
  [5.45,6.02,5.27,'flat',[2.08,mid,'drip'],[0,tone(mid,light,.32)]],
  [6.02,6.57,6.43,'arch',[1.98,mid,'drip'],[0,tone(mid,light,.32)]],
  [6.57,7.12,5.90,'arch',[0,mid]],
  [7.12,7.76,5.31,'flat',[0,mid]],
  // ここから南は北口の外から撮った写真の正射図。垂れの下端と床際の黒い山は同じ割付に載る。
  [7.76,8.32,5.56,'arch',[2.18,mid,'drip'],[0,light]],
  [8.32,8.89,5.27,'arch',[2.42,mid,'drip'],[.75,light,'arch'],[0,black]],
  [8.89,9.46,5.50,'arch',[2.90,mid,'drip'],[1.28,light,'arch'],[0,black]],
  [9.46,10.02,5.30,'arch',[1.94,mid,'drip'],[1.66,light,'arch'],[0,black]],
  [10.02,10.58,5.96,'arch',[2.26,mid,'drip'],[1.05,light,'arch'],[0,black]],
  [10.58,10.72,5.40,'flat',[2.40,mid],[0,light]]
]
// 北の開口の上。角は真北から西へ正。東端は平らな壁の裏へ入る。
const northColumns=[
  [-2.78,-1.0,5.17,'flat',[4.02,mid,'drip'],[3.58,black]],
  [-1.0,-.45,5.17,'flat',[4.08,mid,'drip'],[3.58,black]],
  [-.45,.30,5.17,'flat',[4.05,mid,'drip'],[3.58,black]],
  [.30,.80,5.17,'flat',[3.81,light,'drip'],[3.58,black]],
  [.80,1.38,5.48,'arch',[3.98,mid,'drip'],[3.58,black]],
  [1.38,1.95,5.17,'flat',[3.67,mid,'drip'],[3.58,black]],
  [1.95,2.53,5.48,'arch',[3.07,light]],
  [2.53,3.24,5.55,'arch',[3.07,mid]]
]
// 南は北側から見た来場者写真1枚の範囲。上の凹凸は読めるが、奥の低い段は暗く、境だけを合わせる。
const southColumns=[
  [-3.32,-2.62,5.55,'arch',[3.07,mid]],
  [-2.62,-2.05,5.92,'arch',[3.58,mid]],
  [-2.05,-1.47,5.34,'arch',[3.58,mid]],
  [-1.47,-.72,5.17,'flat',[3.58,mid]],
  [-.72,.10,5.17,'flat',[3.58,mid]],
  [.10,.95,5.17,'flat',[3.58,mid]],
  [.95,1.62,5.17,'flat',[3.58,mid]],
  [1.62,2.18,5.17,'flat',[3.58,mid]],
  [2.18,3.32,5.17,'flat',[3.07,black]]
]
const dusk1=tone(mid,deep,.42)
// 北東の平らな壁（折れ目0から）と、続く東の弧。仮名の落ちる面。
const flatColumns=[
  [0,.12,5.15,'flat',[2.78,mid],[0,light]],
  [.12,.68,5.15,'flat',[2.78,mid,'drip'],[0,light]],
  [.68,1.22,5.15,'flat',[1.64,mid,'drip'],[0,light]],
  [1.22,1.80,5.15,'flat',[2.30,mid,'drip'],[0,light]],
  [1.80,2.34,5.15,'flat',[2.70,mid,'drip'],[0,light]],
  [2.34,2.92,5.15,'flat',[1.86,dusk1,'drip'],[0,light]]
]
const eastColumns=[
  [-.012,.55,5.15,'flat',[.92,dusk1,'drip'],[0,light]],
  [.55,1.08,5.15,'flat',[2.63,mid,'drip'],[0,light]],
  [1.08,1.62,5.15,'flat',[1.22,deep,'drip'],[0,light]],
  [1.62,2.15,5.15,'flat',[1.60,deep,'drip'],[0,light]],
  [2.15,2.72,5.15,'flat',[2.60,deep,'drip'],[0,light]],
  // 2.7〜7.0mは写った写真がなく無地。南端の四列は南を見上げた来場者写真による。
  [2.72,7.03,5.15,'flat',[0,deep]],
  [7.03,7.58,6.10,'arch',[3.55,mid,'drip'],[0,black]],
  [7.58,8.08,5.20,'flat',[4.0,mid,'drip'],[0,black]],
  [8.08,8.63,5.20,'flat',[2.35,mid,'drip'],[0,black]],
  [8.63,8.80,5.20,'flat',[0,black]]
]
// 開口の上の膜は中央が低く、両脇へ上がる。北口正面の写真で測った持ち上がり（軸からの角、m）。
const lift=a=>2.58*a*a*(1-clamp((a-.47)/.15))
const sphere=9.581,sphereY=10.191,onSphere=y=>Math.sqrt(sphere**2-(sphereY-y)**2)
const skirt=(y,a)=>y+lift(a)*clamp((3.9-y)/1.514)
function room(m){
  // 床。灰色の調子と継ぎ目は材質側で付け、通路の両端で既設の舗装へ重ねる。
  m.grid(40,3,(t,v)=>{const a=-t*tau,r=(1-v)*5.62;return [r*cos(a),floorY,r*sin(a)]},0x77797c,FLOOR,true)
  for(const s of [-1,1])m.quad([-3.0,floorY,s*6.60],[3.0,floorY,s*6.60],[2.35,floorY,s*3.6],[-2.35,floorY,s*3.6],0x77797c,FLOOR)
  const west=s=>westAt(s),inward=s=>{const [u,v]=westAt(s,1);return [-u,-v]}
  wallColumns(m,west,westColumns,inward)
  // 丸と長円の抜き色は塗り分けの上に4mm浮かせる。
  const patch=(s,y,rx,ry,col)=>m.grid(32,1,(t,v)=>{
    const a=(t+.5/32)*tau,l=1-v,straight=ry-rx,x=cos(a)*rx*l,q=(sin(a)*rx+Math.sign(sin(a))*straight)*l
    const [u,z]=westAt(s-x,roomR-.004);return [u,y+q,z]
  },col,PAINT,true)
  patch(4.105,3.18,.275,.46,black);patch(6.82,2.42,.28,.28,black)
  const ring=(k)=>s=>{const t=k+s/roomR;return [-roomR*sin(t),-roomR*cos(t)]}
  const face=(k)=>s=>{const t=k+s/roomR;return [sin(t),cos(t)]}
  wallColumns(m,ring(0),northColumns,face(0));wallColumns(m,ring(pi),southColumns,face(pi))
  // 北東の平らな壁。折れ目から南東の弧まで。
  const L=Math.hypot(ne.corner[0]-ne.fold[0],ne.corner[1]-ne.fold[1]),e=[(ne.corner[0]-ne.fold[0])/L,(ne.corner[1]-ne.fold[1])/L]
  wallColumns(m,s=>[ne.fold[0]+e[0]*(L-s),ne.fold[1]+e[1]*(L-s)],flatColumns.map(([a,b,...q])=>[Math.max(0,L-b),L-a,...q]).reverse(),()=>[-e[1],e[0]])
  const te=Math.atan2(ne.corner[1],ne.corner[0]),tz=Math.atan2(se.arc[1],se.arc[0]),r1=Math.hypot(...ne.corner),total=(tz-te)*r1
  const east=s=>{const t=tz-s/r1,r=mix(Math.hypot(...se.arc),r1,s/total);return [r*cos(t),r*sin(t)]}
  wallColumns(m,east,eastColumns.map(([a,b,...q])=>[total-Math.min(b,total),total-a,...q]).reverse(),s=>{const t=tz-s/r1;return [-cos(t),-sin(t)]})
  // 管の下の張り出し。明るい縦の縁と、中色の一列。
  const N=ne.nose,F=ne.fold,B=ne.back,l2=Math.hypot(F[0]-N[0],F[1]-N[1]),d=[(F[0]-N[0])/l2,(F[1]-N[1])/l2]
  wallColumns(m,s=>[F[0]-d[0]*s,F[1]-d[1]*s],[[0,.2,5.15,'flat',[0,light]],[.2,.75,5.15,'flat',[2.12,mid,'drip'],[0,light]],[.75,l2,5.15,'flat',[0,light]]],()=>[-d[1],d[0]])
  const K=ne.knee
  m.quad([B[0],0,B[1]],[N[0],0,N[1]],[N[0],5.15,N[1]],[B[0],5.15,B[1]],corridor,PAINT)
  m.quad([K[0],0,K[1]],[B[0],0,B[1]],[B[0],5.15,B[1]],[K[0],5.15,K[1]],corridor,PAINT)
  // 三つの袖。室内側は青、通路側は灰色。上端は床から3.07m。
  for(const [q,blue] of [[nw,mid],[sw,light],[se,mid]]){
    // 弧との継ぎ目は壁の裏へ4cm差し込む。
    const l0=Math.hypot(...q.arc),p={...q,arc:q.arc.map(v=>v*(l0+.04)/l0)}
    const s=q===sw?-1:1,H=3.07
    const wall=(a,b,h,col)=>s>0?m.quad([b[0],0,b[1]],[a[0],0,a[1]],[a[0],h,a[1]],[b[0],h,b[1]],col):m.quad([a[0],0,a[1]],[b[0],0,b[1]],[b[0],h,b[1]],[a[0],h,a[1]],col)
    if(q===sw){
      // 南西の袖は二面とも垂れの柄を持つ。先端側の一本だけ途中で終わり、細い明色が間に残る。
      const face=(a,b,columns,n)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);wallColumns(m,s=>[mix(b[0],a[0],s/l),mix(b[1],a[1],s/l)],columns.map(([p,q,...v])=>[l*(1-q),l*(1-p),...v]).reverse(),()=>n)}
      face(p.inner,p.tip,[[0,.455,H,'flat',[0,mid]],[.455,.515,H,'flat',[0,light]],[.515,1,H,'flat',[2.12,mid,'drip'],[0,light]]],[-.55,-.835])
      face(p.arc,p.inner,[[0,.5,H,'flat',[2.12,deep,'drip'],[1.0,light,'arch'],[0,black]],[.5,1,H,'flat',[2.16,deep,'drip'],[1.0,mid,'arch'],[0,black]]],[.84,.54])
    }else{wall(p.arc,p.inner,H,q===nw?black:deep);wall(p.inner,p.tip,H,blue)}
    // 通路の側壁。丘の切り口まで続き、赤い膜の裏まで立ち上がる。
    const far=[mix(p.tip[0],p.out[0],.47),mix(p.tip[1],p.out[1],.47)]
    wall(p.tip,far,H,corridor);wall(far,p.out,4.05,corridor)
    m.quad([p.arc[0],H,p.arc[1]],[p.inner[0],H,p.inner[1]],[p.tip[0],H,p.tip[1]],[far[0],H,far[1]],corridor)
  }
  const far=[mix(K[0],ne.out[0],.3),mix(K[1],ne.out[1],.3)]
  m.quad([K[0],0,K[1]],[far[0],0,far[1]],[far[0],3.58,far[1]],[K[0],3.58,K[1]],corridor)
  m.quad([far[0],0,far[1]],[ne.out[0],0,ne.out[1]],[ne.out[0],4.05,ne.out[1]],[far[0],4.05,far[1]],corridor)
  // 巾木と側壁の戸。袖のすぐ外、把手のない板戸の見切りだけを見せる。
  for(const p of [nw,sw,se]){
    const v=[p.out[0]-p.tip[0],p.out[1]-p.tip[1]],l=Math.hypot(...v),q=[v[0]/l,v[1]/l],side=Math.sign(-p.tip[0]),nrm=[side*Math.abs(q[1]),-q[0]*Math.sign(q[1])*side]
    const at=(a,y,z)=>[p.tip[0]+q[0]*a+nrm[0]*z,y,p.tip[1]+q[1]*a+nrm[1]*z],yaw=-Math.atan2(q[1],q[0])
    m.box(at(l/2,.085,.012),l,.1,.022,ink,GLOSS,yaw)
    for(const a of [.95,1.86])m.box(at(a,1.06,.003),.008,2.06,.006,0x1c1d20,PAINT,yaw)
    m.box(at(1.405,2.09,.003),.918,.008,.006,0x1c1d20,PAINT,yaw)
  }
  for(const [a,b] of [[B,K],[K,ne.out]]){
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),q=[(b[0]-a[0])/l,(b[1]-a[1])/l]
    m.box([(a[0]+b[0])/2+q[1]*.012,.085,(a[1]+b[1])/2-q[0]*.012],l,.1,.022,ink,GLOSS,-Math.atan2(q[1],q[0]))
  }
  // 丘の切り口との見切り柱。平面図にある白い角柱の位置。
  for(const s of [-1,1])for(const t of [-1,1])m.box([t*2.56,1.98,s*6.66],.62,3.96,.40,corridor,PAINT,-s*t*.4)
  // 袖の先端に渡るアゴバルーン。外の球面から続き、内側で上へ戻る。
  const section=[[5.60,2.405],[5.42,2.33],[5.22,2.30],[5.00,2.32],[4.82,2.43],[4.71,2.62],[4.69,2.86],[4.78,3.10],[4.97,3.33],[5.22,3.52],[5.58,3.66]]
  const curve=new T.CatmullRomCurve3(section.map(([r,y])=>new T.Vector3(r,y,0)))
  for(const s of [0,pi])m.grid(44,20,(t,v)=>{
    const b=mix(.47,-.47,t),a=s+b,p=curve.getPoint(v),pleat=.012*sin(a*61+.5*sin(v*9))*sin(v*pi)
    const y0=skirt(2.405,Math.abs(b)),y=v<1e-6?y0:p.y+lift(Math.abs(b))*clamp((3.66-p.y)/1.3),r=p.x+(onSphere(y0)-5.60)*clamp((p.x-4.7)/.9)+pleat
    return [-r*sin(a),y+pleat*.6,-r*cos(a)]
  },0xc63f2a,CHIN)
}
function ceiling(m){
  // 内側の布。球体と同心の半径8.42mは断面図の躯体線、環の間隔は見上げ写真2枚から約13度。
  const R=8.42,cy=10.19,at=(a,b,l=0)=>[(R-l)*sin(a)*cos(b),cy+(R-l)*cos(a),(R-l)*sin(a)*sin(b)]
  m.grid(72,40,(t,v)=>at(mix(2.36,.0004,v),t*tau),0x74757b,CLOTH,true)
  for(let i=1;i<=9;i++){
    const a=i*.2275,r=i<4?.115:.05
    m.grid(72,6,(t,v)=>{const q=v*pi,b=t*tau;return at(a+(cos(q)*r)/R,b,sin(q)*r*.78)},i<4?0x63646a:0x6b6c72,CLOTH,true)
  }
  // 頂部の環をつなぐ四本。二本は三番目の環の外まで延びる。
  for(const [b,from,to] of [[1.91,1,2],[.33,1,2],[3.71,1,3],[5.24,1,4]])
    m.grid(6,14,(t,v)=>{const q=t*pi,a=mix(from,to,v)*.2275;return at(a,b+cos(q)*.1/(R*sin(a)),sin(q)*.085)},0x5e5f65,CLOTH)
}
function lighting(m){
  // 壁の裏を一周する二段の管と、そこから立つ柱。灯は上段の先に付く。
  const R=5.86,p=(t,y,r=R)=>[-r*sin(t),y,-r*cos(t)]
  for(const y of [5.95,5.12])for(let i=0;i<64;i++)m.rod(p(i/64*tau,y),p((i+1)/64*tau,y),.024,ink,GLOSS,.024,6)
  const lamps=[],west=[.6,1.5,2.4,3.25,4.1,5.12,5.95,7.0,7.9,8.72,9.6].map(s=>westStart+s/roomR)
  for(const s of [.42,1.02,1.62])lamps.push([s/roomR,0xfff2df,1])
  west.forEach((t,i)=>lamps.push([t,i<3||i===10?0x7f86ff:i===8||i===9?0xff4f9a:0xe9e4ff,0]))
  for(const t of [2.95,3.25,3.55,4.2,4.75,5.35])lamps.push([t,0xe9e4ff,0])
  for(const [t,col,long] of lamps){
    m.rod(p(t,4.7),p(t+.01,long?6.32:6.0),.021,ink,GLOSS,.021,6)
    // 斜めの腕と、内向きに伏せたLED灯。七つの小さな発光面を持つ。
    const a=p(t+.035,6.40,5.98),b=p(t-.03,6.10,5.60)
    m.rod(a,b,.017,ink,GLOSS,.017,6)
    const o=add(a,sub(b,a),.62),dir=unit(sub([o[0]*.12,.8,o[2]*.12],o)),tip=add(o,dir,.21)
    m.rod(add(o,dir,-.03),tip,.071,ink,GLOSS,.088,12,true)
    const x=unit(cross([0,1,0],dir)),y=cross(dir,x)
    for(let i=0;i<7;i++){
      const q=i*tau/6,l=i<6?.052:0,c=add(add(add(tip,dir,.004),x,cos(q)*l),y,sin(q)*l)
      m.grid(8,1,(u,v)=>add(add(c,x,cos(u*tau)*.02*(1-v)),y,sin(u*tau)*.02*(1-v)),col,LAMP,true)
    }
  }
  // 非常灯の二灯とスピーカー
  for(const s of [.42,5.62,7.78]){
    const t=westStart+s/roomR,o=p(t,5.86,5.70)
    m.box(o,.44,.2,.13,0x303239,GLOSS,t+pi)
    for(const d of [-.1,.1]){const c=[o[0]+cos(t)*d+sin(t)*.075,5.86,o[2]-sin(t)*d+cos(t)*.075];m.rod(c,[c[0]+sin(t)*.012,5.86,c[2]+cos(t)*.012],.066,0xfff6e4,LAMP,.066,14,true)}
  }
  for(const [s,r] of [[3.02,.27],[5.72,.26],[7.4,.25],[8.58,.25]]){
    const t=westStart+s/roomR,o=p(t,5.62,5.78),d=[sin(t),-.32,cos(t)]
    m.rod(o,add(o,d,.17),r*.72,ink,GLOSS,r,22,true);m.rod(add(o,d,.172),add(o,d,.165),r*.45,0x08090c,GLOSS,r*.1,18,true)
  }
  for(const s of [1.34,2.05]){const t=westStart+s/roomR;m.box(p(t,5.66,5.76),.52,.46,.36,0x202227,GLOSS,t+pi,.2)}
  // 南東の二段の管の間に下がる箱と、その西の二灯。
  m.box(p(3.916,5.62,5.76),.52,.40,.34,0x202227,GLOSS,3.916+pi)
  {const t=3.68,o=p(t,5.86,5.70);m.box(o,.44,.2,.13,0x303239,GLOSS,t+pi);for(const d of [-.1,.1]){const c=[o[0]+cos(t)*d+sin(t)*.075,5.86,o[2]-sin(t)*d+cos(t)*.075];m.rod(c,[c[0]+sin(t)*.012,5.86,c[2]+cos(t)*.012],.066,0xfff6e4,LAMP,.066,14,true)}}
  // 北西の袖の上、架台に載る投影機。レンズは頂部から天井を向く。
  const yaw=.52,o=[-2.36,3.07,-4.08],q=(a,y,z)=>[o[0]+cos(yaw)*a+sin(yaw)*z,o[1]+y,o[2]-sin(yaw)*a+cos(yaw)*z]
  for(const a of [-.36,.36])for(const z of [-.26,.26])m.rod(q(a,0,z),q(a,.70,z),.021,steel,GLOSS,.021,6)
  for(const y of [.03,.68]){for(const z of [-.26,.26])m.rod(q(-.36,y,z),q(.36,y,z),.019,steel,GLOSS,.019,6);for(const a of [-.36,.36])m.rod(q(a,y,-.26),q(a,y,.26),.019,steel,GLOSS,.019,6)}
  m.box(q(0,1.05,0),.94,.66,.72,0x17181c,GLOSS,yaw);m.box(q(0,1.40,0),.98,.045,.76,0x232529,GLOSS,yaw)
  m.rod(q(.02,1.42,0),q(.02,1.57,0),.10,ink,GLOSS,.115,18,true);m.rod(q(.02,1.571,0),q(.02,1.578,0),.082,0xc9d6ff,LAMP,.082,18,true)
}
function pipes(m){
  // 塗りの管。上に向けて暗く沈み、口は返しの付いた輪になる。
  const pipe=(u,z,low,high,r=.41)=>{
    const shade=(t,v)=>tone(mid,black,clamp((mix(low,high,v)-low-1.15)/1.5))
    m.grid(36,12,(t,v)=>[u+cos(-t*tau)*r,mix(low+.2,high,v),z+sin(-t*tau)*r],shade,PAINT,true)
    const prof=[[r,.26],[r+.052,.235],[r+.06,.20],[r+.06,.03],[r+.045,0],[r-.05,0],[r-.065,.03],[r-.065,.9]]
    m.grid(36,prof.length-1,(t,v)=>{const [a,h]=prof[Math.round(v*(prof.length-1))];return [u+cos(t*tau)*a,low+h,z+sin(t*tau)*a]},(t,v)=>v>.8?0x0c1222:tone(light,mid,.62),PAINT,true)
    m.disk([u,low+.9,z],r-.06,0x070a12,PAINT,.001,24)
  }
  pipe(1.55,-2.93,2.52,6.08);pipe(3.32,-3.26,4.23,7.25)
  // 中央の一本は壁の裏から立ち、下端は見えない。
  m.grid(32,8,(t,v)=>[2.42+cos(-t*tau)*.36,mix(4.6,6.95,v),-3.98+sin(-t*tau)*.36],(t,v)=>tone(mid,black,(v-.18)*1.35),PAINT,true)
  // 仮名を映す面の二つの箱。赤い光点が正面にある。
  const yaw=-.1791
  for(const [u,y,z] of [[3.45,3.14,-3.25],[2.06,4.94,-3.43]]){
    m.box([u,y,z],.25,.25,.22,0x16171b,GLOSS,yaw)
    const c=[u+sin(yaw)*.113,y+.005,z+cos(yaw)*.113];m.rod(c,[c[0]+sin(yaw)*.012,c[1],c[2]+cos(yaw)*.012],.034,0xff2b33,LAMP,.028,16,true)
  }
  // 赤と青の押しボタンを載せた、黒い鏡面の台
  const o=[3.17,0,-2.96],at=(a,y,z)=>[o[0]+cos(yaw)*a+sin(yaw)*z,y,o[2]-sin(yaw)*a+cos(yaw)*z]
  m.box(at(0,.365,0),.42,.66,.32,0x1b1c20,GLOSS,yaw)
  for(const [a,col] of [[-.095,0xff2230],[.095,0x4b3cff]]){m.rod(at(a,.695,.02),at(a,.712,.02),.058,0x101114,GLOSS,.056,20,true);m.rod(at(a,.712,.02),at(a,.730,.02),.046,col,LAMP,.038,20,true)}
}
// 立つネギ。6399の実焦点距離から読んだ高さごとの半径と芯のずれ。
const profile=[[.03,.15,0],[.09,.37,0],[.23,.443,0],[.47,.479,0],[.77,.466,-.03],[1.17,.424,-.09],[1.70,.389,-.13],[2.25,.370,-.134],[2.83,.355,-.12],[3.43,.349,-.087],[3.83,.343,-.06],[4.40,.338,-.02]]
function sample(h){
  let i=1;while(i<profile.length-1&&profile[i][0]<h)i++
  const a=profile[i-1],b=profile[i],t=clamp((h-a[0])/(b[0]-a[0])),s=t*t*(3-2*t)
  return [mix(a[1],b[1],i<3?Math.sqrt(t):s),mix(a[2],b[2],s)]
}
const cream=0xf1efdd,lime=0xb9d267,leaf=0x4c8c36,dark=0x2c6428
function leek(m){
  const [cu,cz]=standing
  // 切り口は東南東が高い斜め。
  const cut=(a)=>4.09+.235*cos(a-.40)
  const rib=a=>1+.011*cos(a*23)+.006*cos(a*41+1.3)
  const skin=(a,h,k=1)=>{const [r,o]=sample(h);return [cu+o+cos(a)*r*k*rib(a),floorY+h,cz+sin(a)*r*k*rib(a)]}
  const colour=h=>h<1.75?cream:tone(cream,0x9fc64a,(h-1.75)/3)
  m.grid(92,34,(t,v)=>{const a=-t*tau,h=mix(.03,cut(a),v**.86);return skin(a,h)},(t,v,p)=>colour(p[1]),LEEK,true,(t,v)=>[t*2.9,v*4.2])
  m.grid(60,2,(t,v)=>{const a=-t*tau;return skin(a,cut(a)-.004*v,1-.07*v)},0xeaf2c4,LEEK,true)
  m.grid(60,6,(t,v)=>{const a=-t*tau;return skin(a,cut(a)-v*.62,.925)},0x8cb63c,LEEK,true,(t,v)=>[t*2.9,v])
  m.grid(48,2,(t,v)=>{const a=-t*tau;return skin(a,cut(a)-.16,(1-v*.12)*.74)},0xe6efc0,LEEK,true)
  m.grid(48,2,(t,v)=>{const a=-t*tau;return skin(a,cut(a)-.17-.3*v,.65*(1-v*.99))},0xb7cf6a,LEEK,true)
  // 根。根元から床へ這い、先端だけ少し持ち上がる。並びは写真の密度に合わせた固定配置。
  let seed=733
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<58;i++){
    const a=(i+rnd()*.8)*tau/58,l=.42+rnd()*.64+(i%5===0?.22:0),turn=(rnd()-.5)*.9,pts=[]
    for(let j=0;j<=6;j++){
      const t=j/6,r=.10+t*l,b=a+turn*t*t+.13*sin(j*1.9+i*2.3)*t
      pts.push([cu+cos(b)*r,floorY+.016+.105*(1-t)**2+.035*Math.abs(sin(j*1.35+i))*(1-t*.3)+(j===6?rnd()*.075:0),cz+sin(b)*r])
    }
    m.cord(pts,v=>.0185*(1-v*.45),0xe5ddc4,ROOT,6,11)
  }
  // 横たわる約4m。北に斜めの切り口を持つ茎が、三本の中空の葉に分かれる。
  const stem=[[-.21,.415,-1.52],[-.36,.41,-.98],[-.56,.385,-.32]]
  const tube=(points,r0,r1,col0,col1)=>m.cord(points,(v,a)=>mix(r0,r1,v**.8)*(1+.012*cos(a*19)),0,LEEK,34,22,(t,v)=>tone(col0,col1,v*1.35))
  const lower=[...stem,[-.82,.35,.60],[-1.18,.32,1.97],[-1.44,.315,3.25]]
  const rear=[[-.44,.41,-.80],[-.78,.385,-.22],[-1.30,.365,.50],[-1.98,.355,1.25],[-2.66,.35,1.93]]
  const raised=[[-.38,.47,-.86],[-.64,.55,-.24],[-1.05,.72,.56],[-1.57,.97,1.40],[-2.06,1.25,2.13]]
  // 茎の北端を斜めに切る。輪切りの面は同心の層を持つ。
  const C=new T.CatmullRomCurve3(lower.map(p=>new T.Vector3(...p)))
  const n=30,frames=Array.from({length:n+1},(_,j)=>{const p=C.getPoint(j/n).toArray(),t=C.getTangent(j/n).toArray(),x=unit(cross([0,1,0],t));return [p,x,cross(t,x),t]})
  const slope=a=>.52*sin(a-.28)
  const body=(a,j,k=1)=>{const [p,x,y,t]=frames[j],v=j/n,r=(v<.32?mix(.385,.285,(v/.32)**1.5):mix(.285,.305,(v-.32)/.68))*(1+.012*cos(a*19))*k,s=Math.max(0,1-j/8)*slope(a)*k;return add(add(add(p,x,cos(a)*r),y,sin(a)*r),t,s)}
  m.grid(40,n,(t,v)=>body(t*tau,Math.round(v*n)),(t,v)=>v<.2?tone(0xdbe5a8,0xa6c758,v*5):tone(0xa6c758,leaf,(v-.2)*2),LEEK,true,(t,v)=>[t*2.9,v*4])
  for(const [a,b,col] of [[1,.93,0x8fb04c],[.93,.72,0xdde8bd],[.72,.67,0x9dbb58],[.67,.38,0xe3ecce],[.38,.34,0xabc570],[.34,.001,0xe9f0da]])m.grid(40,1,(t,v)=>body(-t*tau,0,v?b:a),col,LEEK,true)
  tube(rear,.25,.34,0x86b043,dark)
  // 持ち上がった葉は筒の下側が開いた一枚の巻き。切れ目は南へ行くほど広がる。
  const R=new T.CatmullRomCurve3(raised.map(p=>new T.Vector3(...p))),leafFrames=Array.from({length:25},(_,j)=>{const p=R.getPoint(j/24).toArray(),t=R.getTangent(j/24).toArray(),x=unit(cross([0,1,0],t));return [p,x,cross(t,x),t]})
  const curl=(a,j,k=1,z=0)=>{
    const v=j/24,[p,x,y,t]=leafFrames[j],gap=.44*clamp((v-.42)/.58)**1.4,q=3.75+gap/2+(tau-gap)*a,r=mix(.25,.345,v**.8)*(1+.012*cos(q*19))*k*(1+.10*clamp((v-.3)/.7)*(a-.5)**3*8)
    return add(add(add(p,x,cos(q)*r),y,sin(q)*r),t,z)
  }
  m.grid(48,24,(t,v)=>curl(t,Math.round(v*24)),(t,v)=>v<.4?tone(0x9cc04f,leaf,v*2.5):tone(leaf,dark,(v-.4)*1.5),LEEK,false,(t,v)=>[t*2.9,v*4])
  m.grid(48,16,(t,v)=>curl(1-t,8+Math.round(v*16),.90),0x55872f,LEEK,false,(t,v)=>[t*2.9,v*3])
  m.grid(48,2,(t,v)=>curl(t,24,[1,.95,.90][Math.round(v*2)],[0,.014,0][Math.round(v*2)]),0xdfe8c0,LEEK)
  for(const a of [0,1])m.grid(16,1,(t,v)=>curl(a,8+Math.round(t*16),v?.90:1),0xc9dba0,LEEK)
  // 南の端。白い外輪、奥まった内側の葉、点灯したままの赤い回転灯。
  for(const [pts,r] of [[lower,.302,1],[rear,.34,1]]){
    const e=pts[pts.length-1],t=unit(sub(e,pts[pts.length-2])),x=unit(cross([0,1,0],t)),y=cross(t,x)
    const ring=(a,l,z)=>add(add(add(e,x,cos(a)*l),y,sin(a)*l),t,z)
    m.grid(40,3,(u,v)=>{const l=[1,1.0,.83,.82][Math.round(v*3)],z=[0,.012,.012,0][Math.round(v*3)];return ring(u*tau,r*l,z)},0xf0f3e4,LEEK,true)
    m.grid(40,8,(u,v)=>ring(-u*tau,r*.825,-v*.42),0xe4ecd0,LEEK,true,(u,v)=>[u*2.9,v*2])
      m.grid(36,2,(u,v)=>ring(u*tau,r*mix(.70,.56,v),-.09),0xdfeaa8,LEEK,true)
      m.grid(36,1,(u,v)=>ring(u*tau,r*(v?.70:.70),v?-.09:-.42),0xc6d987,LEEK,true)
      m.grid(36,5,(u,v)=>ring(-u*tau,r*.56,-.09-v*.33),0xeef2e2,LEEK,true)
      m.grid(30,1,(u,v)=>ring(u*tau,r*.83*(1-v)+.0001,-.42),0x343c26,LEEK,true)
      m.rod(ring(0,0,-.42),ring(0,0,-.05),.014,ink,GLOSS,.014,8);m.rod(ring(0,0,-.06),ring(0,0,.015),.048,ink,GLOSS,.048,18,true)
      m.rod(ring(0,0,.015),ring(0,0,.10),.046,0xe01218,LAMP,.046,18);m.grid(18,5,(u,v)=>{const q=v*pi/2;return ring(u*tau,.046*cos(q)+.0001,.10+.034*sin(q))},0xe01218,LAMP,true)
  }
  // 茎を支える黒い受け
  for(const [u,z] of [[-.27,-1.30],[-.66,-.05]])m.box([u,.06,z],.36,.10,.12,ink,GLOSS,.35)
}
function floorPrints(m){
  const y=floorY+.003
  // 石けり。10の端から1の端へ4.4m。
  const d=[.532,-.847],e=[.847,.532],o=[.19,2.56],m0=4.6/1240,[,,W,H]=regions.hop
  const at=(s,l)=>[o[0]+d[0]*s+e[0]*l,y+.002,o[1]+d[1]*s+e[1]*l],a=-12*m0,b=(W-12)*m0,q=H*m0/2
  m.sign(at(a,q),at(b,q),at(b,-q),at(a,-q),'hop',CHALK)
  // 立つネギの影を模した黒い床シート。胴は南へ、根は東側へ分かれる。
  const spine=[[.05,-.02],[.02,.55],[.07,1.25],[.17,2.05],[.21,2.85],[.16,3.52]],wide=[.36,.40,.34,.29,.30,.30]
  const curve=new T.CatmullRomCurve3(spine.map(([u,v],i)=>new T.Vector3(u,wide[i],v)))
  m.grid(8,26,(t,v)=>{const p=curve.getPoint(v),q=curve.getTangent(v),l=Math.hypot(q.x,q.z);const s=mix(-1,1,t)*p.y;return [p.x-q.z/l*s,y,p.z+q.x/l*s+(v===1?.16*s:0)]},0x1c1c20,CARPET)
  let seed=91;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<17;i++){
    const a=-1.15+i*.105+rnd()*.05,l=.95+rnd()*.42,bend=(rnd()-.5)*.5
    m.grid(1,8,(t,v)=>{const b=a+bend*v*v,r=.28+v*l,h=(t-.5)*(v>.97?.02:.052);return [standing[0]+cos(b)*r-sin(b)*h,y+.0006+i*.00002,standing[1]+sin(b)*r+cos(b)*h]},0x1c1c20,CARPET)
  }
  // 筐体側の黒いカーペットと、北口の足拭き。角は動画と全景写真の逆算。
  const pts=[[-.45,-1.22],[-2.42,-3.11],[-2.57,-3.72]];for(let i=0;i<=22;i++){const [u,v]=westAt(i/22*(westEnd-westStart)*roomR,roomR-.01);pts.push([u,v])}
  pts.push([-2.31,3.33],[-1.62,3.42],[-1.02,1.6],[-.48,-.35])
  const tri=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[])
  for(const [i,j,k] of tri){const p=[i,j,k].map(n=>[pts[n][0],y,pts[n][1]]),f=cross(sub(p[1],p[0]),sub(p[2],p[0]))[1]>0;m.quad(p[0],f?p[1]:p[2],f?p[2]:p[1],f?p[2]:p[1],0x18181b,CARPET)}
  m.quad([-1.80,y+.006,-3.10],[.66,y+.006,-2.67],[.91,y+.006,-4.14],[-1.55,y+.006,-4.57],0x5d6068,CARPET)
}
// 落ちた仮名。白い厚みのある文字が壁際に散る。1字だけ壁に立てかかる。
function kana(m){
  const [x,y,,h]=regions.kana,yaw=-.1791
  const put=(o,i,turn,size=.115,stand=false)=>{
    const c=cos(turn)*size,s=sin(turn)*size,u0=(x+i*128)/2048,u1=(x+i*128+128)/2048,v0=1-(y+h)/1024,v1=1-y/1024
    for(let l=0;l<4;l++){
      const g=stand?[[-c,0,s*.2],[c,0,-s*.2],[c,2*size,-.05],[-c,2*size,-.05]].map(p=>add(add(o,p),[sin(yaw)*l*.006,0,cos(yaw)*l*.006]))
        :[[-c-s,0,s-c],[c-s,0,-s-c],[c+s,0,-s+c],[-c+s,0,s+c]].reverse().map(p=>add(o,[p[0],.006+l*.005,p[2]]))
      m.quad(...g,l===3?0xf4f6f8:0xc3cad4,CHALK,[u0,v0,u1,v0,u1,v1,u0,v1])
    }
  }
  const spots=[[2.02,-3.36],[2.33,-3.30],[2.44,-3.18],[2.58,-3.27],[2.72,-3.20],[2.78,-3.31],[2.88,-3.24],[2.70,-3.08],[3.42,-3.22],[3.55,-3.12],[3.68,-3.19],[4.16,-2.98],[4.28,-2.90],[4.45,-2.66]]
  spots.forEach(([u,v],i)=>put([u,floorY,v],(i*5)%8,i*2.17))
  put([2.23,floorY+.01,-3.50],5,yaw,.075,true)
  // 壁を落ちていく途中の三文字。4月の取材写真で読めた並びと高さで止める。
  const L=Math.hypot(ne.corner[0]-ne.fold[0],ne.corner[1]-ne.fold[1]),e=[(ne.corner[0]-ne.fold[0])/L,(ne.corner[1]-ne.fold[1])/L]
  const at=(s,Y)=>[ne.fold[0]+e[0]*s-e[1]*.012,Y,ne.fold[1]+e[1]*s+e[0]*.012]
  ;[[0,3.50],[1,3.22],[2,2.92]].forEach(([i,Y])=>{const u0=(x+i*128)/2048,u1=u0+128/2048,v0=1-(y+h)/1024,v1=1-y/1024;m.quad(at(1.43,Y-.095),at(1.61,Y-.095),at(1.61,Y+.095),at(1.43,Y+.095),0x9fd0ff,CHALK,[u0,v0,u1,v0,u1,v1,u0,v1])})
}
// 来場者用の筐体。横に張る木の側板、傾いた操作盤、くぼんだ画面、光る題名。
function arcade(m){
  const frame=c=>{
    const t=westStart+c.s/roomR,o=[-roomR*sin(t),-roomR*cos(t)],x=[-cos(t),sin(t)],n=[sin(t),cos(t)]
    // a: 正面から見て右、z: 壁から手前
    return {t,at:(a,y,z)=>[o[0]-x[0]*a+n[0]*z,floorY+y,o[1]-x[1]*a+n[1]*z],yaw:t}
  }
  const side=[[.05,0],[.70,0],[.70,.66],[.86,.86],[.86,.94],[.54,1.06],[.46,1.40],[.80,1.70],[.80,1.90],[.05,1.90]]
  for(const c of cabinets){
    const {at,yaw}=frame(c),H=c.w/2
    const panel=(p,q,b,col,k,id)=>{
      const v=[at(-b,p[1],p[0]),at(b,p[1],p[0]),at(b,q[1],q[0]),at(-b,q[1],q[0])]
      id?m.sign(...v,id,k):m.quad(...v,col,k)
    }
    if(['liminal','interstice','final'].includes(c.kind)){
      const faces=T.ShapeUtils.triangulateShape(side.map(p=>new T.Vector2(...p)),[])
      for(const s of [-1,1])for(const l of [H,H-.028])for(const f of faces){
        const p=f.map(i=>at(s*l,side[i][1],side[i][0]));m.quad(p[0],p[1],p[2],p[2],0x8a5836,WOOD)
      }
      for(const s of [-1,1])side.slice(1,-1).forEach((p,i)=>{const q=side[i+2],a=s>0?H-.028:-H,b=a+.028;m.quad(at(a,p[1],p[0]),at(b,p[1],p[0]),at(b,q[1],q[0]),at(a,q[1],q[0]),0x5a3623,WOOD)})
      const b=H-.03
      panel([.66,.03],[.66,.62],b,0x18191d,GLOSS)
      panel([.665,.20],[.665,.60],b*.94,c.kind==='interstice'?0xe5c6a4:c.kind==='final'?0x5b87b6:0x7c4d2f,c.kind==='liminal'?PRINT:PAINT,c.kind==='liminal'?'bubbles':null)
      panel([.67,.64],[.83,.85],b,0x1b1c20,GLOSS);panel([.84,.87],[.52,1.045],b,0x22242a,GLOSS)
      panel([.50,1.07],[.40,1.42],b,0x08090c,GLOSS)
      panel([.492,1.115],[.415,1.395],b*.72,0xffffff,SCREEN,{final:'planet',interstice:'lanes',liminal:'order'}[c.kind])
      panel([.42,1.44],[.77,1.70],b,0x15161a,GLOSS);panel([.785,1.71],[.785,1.885],b,0xffffff,SCREEN,c.kind)
      m.quad(at(-H,1.9,.80),at(H,1.9,.80),at(H,1.9,.05),at(-H,1.9,.05),0x4c2e1e,WOOD)
      if(c.kind==='liminal'){
        // 左の側板の吹き出し「MAYBE THE BUTTON WAS YOU」と、画面へ続く三つの丸。
        const l=-H-.004,dot=(z,y,a,b,e)=>{for(let i=0;i<28;i++){const q=t=>at(e,y+sin(t*tau/28)*b,z+cos(t*tau/28)*a);m.quad(at(e,y,z),q(i),q(i+1),q(i+1),0xeceae6,PAINT)}}
        for(const [z,y,a,b] of [[.27,1.36,.105,.085],[.36,1.245,.018,.015],[.385,1.205,.012,.010],[.405,1.175,.008,.007]]){for(let i=0;i<28;i++){const q=(t,k)=>at(l+.001,y+sin(t*tau/28)*(b+k),z+cos(t*tau/28)*(a+k));m.quad(at(l+.001,y,z),q(i,.004),q(i+1,.004),q(i+1,.004),0x28231f,PAINT)}dot(z,y,a,b,l)}
        m.sign(at(l-.001,1.31,.198),at(l-.001,1.31,.342),at(l-.001,1.41,.342),at(l-.001,1.41,.198),'maybe')
      }
      // 操作棒とボタン
      const j=at(-.16,.965,.72);m.rod(j,at(-.16,1.07,.735),.008,0xb9bcc2,GLOSS,.008,8);m.rod(at(-.16,1.055,.735),at(-.16,1.10,.74),.021,c.kind==='final'?0x3a86d8:0xd7392f,GLOSS,.017,12,true)
      for(const [a,z] of [[.04,.72],[.12,.69],[.20,.66]])m.rod(at(a,.985-(z-.66)*.38,z),at(a,1.003-(z-.66)*.38,z),.017,0xd8d9da,GLOSS,.015,12,true)
    }else if(c.kind==='push'){
      m.box(at(0,.43,.31),c.w-.12,.86,.50,0x121317,GLOSS,yaw);m.box(at(0,.872,.31),c.w-.10,.024,.52,0xa7abb1,GLOSS,yaw)
      panel([.20,.93],[.20,1.72],.43,0xffffff,SCREEN,'led');m.box(at(0,1.32,.175),.88,.83,.03,0x111216,GLOSS,yaw)
      m.rod(at(.02,.884,.44),at(.02,.906,.44),.078,0x1c1d21,GLOSS,.072,28,true);m.rod(at(.02,.906,.44),at(.02,.925,.44),.062,0xf51a20,LAMP,.05,28,true)
      // 解説板と仕切りの柱
      const [u,,v]=at(.78,0,.74),post=at(.78,1.0,.74),tilt=yaw
      m.rod([u,floorY,v],[u,floorY+.012,v],.15,0x7f8388,GLOSS,.15,26,true);m.rod([u,floorY,v],post,.013,0x8b8f94,GLOSS,.013,10)
      const f=(a,b)=>add([u+cos(tilt)*a,floorY+1.0+b*.62,v-sin(tilt)*a],[sin(tilt),0,cos(tilt)],-b*.78)
      m.sign(f(-.17,-.17),f(.17,-.17),f(.17,.17),f(-.17,.17),'caption')
      m.quad(...[f(.17,-.17),f(-.17,-.17),f(-.17,.17),f(.17,.17)].map(p=>add(p,[sin(tilt)*.4,.6,cos(tilt)*.4],-.012)),0x1f2024,GLOSS)
    }else if(c.kind==='steps'){
      // 段のある透明ケースの中の発光面。輪郭は取材写真の七段、赤は来場動画の状態。
      m.box(at(0,.36,.30),.62,.64,.36,0x101115,GLOSS,yaw)
      const [X,Y,W,Q]=regions.steps
      for(const [a,b,y0,y1] of [[-.44,.44,1.36,1.60],[-.50,.50,1.18,1.36],[-.34,.34,.92,1.18],[-.40,.40,.80,.92],[-.30,.30,.70,.80]]){
        const uv=[(X+W*(a+.5))/2048,1-(Y+Q*(1.6-y0)/.9)/1024,(X+W*(b+.5))/2048,1-(Y+Q*(1.6-y0)/.9)/1024,(X+W*(b+.5))/2048,1-(Y+Q*(1.6-y1)/.9)/1024,(X+W*(a+.5))/2048,1-(Y+Q*(1.6-y1)/.9)/1024]
        m.box(at((a+b)/2,(y0+y1)/2,.285),b-a,y1-y0,.21,0x101115,GLOSS,yaw)
        m.quad(at(a,y0,.40),at(b,y0,.40),at(b,y1,.40),at(a,y1,.40),0xffffff,SCREEN,uv)
      }
    }else{
      // 南端の透明ケースと黒い発光面。写真で読めた青白い二文字だけを灯す。作品名は未確認。
      m.box(at(0,.42,.62),.70,.80,.40,0x111216,GLOSS,yaw);m.box(at(0,1.26,.655),.86,.84,.03,0x0d0e12,GLOSS,yaw)
      panel([.674,.88],[.674,1.65],.41,0xffffff,SCREEN,'monitor')
    }
  }
  // 仕切りの柱と細い横棒。桃色に光る床際の線は一台目と三台目の間に見える。
  for(const s of [1.62,2.98,4.38,6.72]){
    const t=westStart+s/roomR,[u,v]=westAt(s,roomR-.98)
    m.rod([u,floorY,v],[u,floorY+.014,v],.16,0x8a8e94,GLOSS,.15,26,true);m.rod([u,floorY,v],[u,floorY+.93,v],.02,0xb9bcc0,GLOSS,.02,12,true)
    const [a,b]=westAt(s-.23,roomR-.98);m.rod([u,floorY+.80,v],[a,floorY+.80,b],.009,0xb9bcc0,GLOSS,.009,8,true)
  }
  // 南西の隅を閉じる二本の柱と緑の帯。北口の外から撮った写真の床位置。
  const posts=[[-3.22,2.93],[-4.04,4.22]]
  for(const [u,v] of posts){m.rod([u,floorY,v],[u,floorY+.014,v],.16,0x8a8e94,GLOSS,.15,26,true);m.rod([u,floorY,v],[u,floorY+.93,v],.024,0xb9bcc0,GLOSS,.024,14,true);m.rod([u,floorY+.84,v],[u,floorY+.95,v],.031,0x26282c,GLOSS,.031,14,true)}
  const [[a,b],[c,d]]=posts
  m.quad([a,floorY+.865,b],[c,floorY+.865,d],[c,floorY+.915,d],[a,floorY+.915,b],0x2f9c5c,CARPET)
}
function stands(m){
  // 撮影の案内。仕切りの柱に載る緑の札と、黒い板。場所は来場者写真1枚からの推定。
  {
    const [u,v]=[-1.38,3.92],y=floorY
    m.rod([u,y,v],[u,y+.014,v],.16,0x8a8e94,GLOSS,.15,26,true);m.rod([u,y,v],[u,y+.93,v],.024,0xb9bcc0,GLOSS,.024,14,true);m.rod([u,y+.84,v],[u,y+.95,v],.031,0x26282c,GLOSS,.031,14,true)
    m.box([u,y+1.155,v],.27,.37,.03,0x5d655f,GLOSS,0);m.sign([u-.112,y+.99,v+.017],[u+.112,y+.99,v+.017],[u+.112,y+1.32,v+.017],[u-.112,y+1.32,v+.017],'photo')
    const [a,b]=[-1.74,4.45];m.rod([a,y,b],[a,y+.02,b],.13,ink,GLOSS,.12,24,true);m.rod([a,y,b],[a,y+.95,b],.011,ink,GLOSS,.011,8);m.box([a,y+1.12,b],.36,.42,.012,0x211d1c,GLOSS,0);m.sign([a-.17,y+.92,b+.008],[a+.17,y+.92,b+.008],[a+.17,y+1.32,b+.008],[a-.17,y+1.32,b+.008],'spot')
  }
  // 作品札。白い面の文言は動画では読めないため、行の配置だけを残す。
  for(const [u,v,yaw,y] of [[.61,-.81,.75,1.18],[2.16,-3.30,-.18,1.17]]){
    m.rod([u,floorY,v],[u,floorY+.03,v],.13,ink,GLOSS,.12,24,true);m.rod([u,floorY,v],[u,floorY+y,v],.011,ink,GLOSS,.011,8)
    const x=[cos(yaw),0,-sin(yaw)],n=[sin(yaw),0,cos(yaw)],o=add([u,floorY+y+.05,v],n,.014)
    const f=(a,b)=>add(add(o,x,a),[0,b,0]);m.sign(f(-.12,-.13),f(.12,-.13),f(.12,.13),f(-.12,.13),'lines')
    m.box([u,floorY+y+.05,v],.25,.27,.018,0x33463f,GLOSS,yaw)
  }
}
// 北口の内側、東の壁に寄せた三脚の送風機。黒い網の覆い、橙の四枚羽根、銀の軸。
function blower(m){
  const c=[1.43,1.29,-4.90],n=unit([-.10,.03,-1]),x=unit(cross([0,1,0],n)),y=cross(n,x),R=.285
  const at=(a,r,z)=>add(add(add(c,x,cos(a)*r),y,sin(a)*r),n,z)
  for(const [r,z] of [[R,0],[R*.985,.045],[R*.985,-.045],[R*.62,.085],[R*.62,-.085]])m.grid(36,4,(t,v)=>{const a=t*tau,b=v*tau;return at(a,r+cos(b)*.006,z+sin(b)*.006)},ink,GLOSS,true)
  for(const s of [-1,1])for(let i=0;i<40;i++){
    const a=i*tau/40;m.grid(4,1,(t,v)=>{const r=mix(.055,R*.985,t),z=s*mix(.10,.045,t**2.2);return at(a+(v-.5)*.0036/r,r,z)},0x25262a,GLOSS)
  }
  m.grid(36,1,(t,v)=>at(t*tau,R*1.01,mix(-.05,.05,v)),0x2a2b2e,CARPET,true)
  for(let i=0;i<4;i++)m.grid(10,5,(t,v)=>{const r=mix(.05,R*.86,v),w=.70*(1-.12*v)*sin(Math.min(1,.55+v)*pi*.5),a=.42+i*tau/4+(t-.5)*2*w*.86;return at(a,r,(t-.5)*-.075*(1-.35*v))},0xf26a35,GLOSS)
  m.rod(at(0,0,-.09),at(0,0,.098),.058,0x4a4c50,GLOSS,.05,20,true);m.rod(at(0,0,.098),at(0,0,.106),.047,0xc9ccd0,GLOSS,.044,20,true)
  m.rod(at(0,0,-.24),at(0,0,-.09),.062,ink,GLOSS,.07,18,true)
  const [u,v]=fan,top=[u,1.04,v];m.rod([u,.56,v],top,.022,ink,GLOSS,.02,10);m.rod(top,add(c,n,-.17),.02,ink,GLOSS,.02,8);m.rod([u,.60,v],[u,.68,v],.036,ink,GLOSS,.036,12,true)
  for(const [a,b] of [[1.56,-5.32],[1.03,-4.70],[1.62,-4.74]])m.rod([u,.66,v],[a,floorY+.012,b],.016,ink,GLOSS,.016,8,true)
}
function material(lightRig,ink){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...lightRig.uniforms,w10Ink:{value:ink},w10Pulse:{value:1}},
    vertexShader:`
      attribute vec4 finish;
      varying vec3 P,N0;
      varying vec4 paint;
      varying vec2 sheet;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        P=world.xyz;N0=mat3(modelMatrix)*normal;sheet=uv;paint=finish;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:air+`
      uniform float captureFloor,w10Pulse;
      uniform sampler2D grain,wood,w10Ink;
      varying vec3 P,N0;
      varying vec4 paint;
      varying vec2 sheet;
      const vec2 origin=vec2(${origin[0].toFixed(4)},${origin[1].toFixed(4)});
      const vec2 axisW=vec2(${axis[0].toFixed(8)},${axis[1].toFixed(8)});
      float sq(float x){return x*x;}
      vec3 key(vec3 Q,vec3 N,vec3 from,vec3 aim,vec3 rgb,float cone){
        vec3 d=from-Q;float r=length(d);d/=max(r,.001);
        float spot=smoothstep(cone,mix(cone,1.,.55),dot(-d,normalize(aim-from)));
        return rgb*spot*max(0.,dot(N,d)*.82+.18)/(1.+.045*r*r);
      }
      void main(){
        if(P.y<captureFloor)discard;
        float k=floor(paint.w*1.+.5);
        vec2 d=P.xz-origin;
        vec3 Q=vec3(dot(d,vec2(axisW.y,-axisW.x)),P.y,dot(d,axisW));
        vec3 V=normalize(cameraPosition-P),N=normalize(N0);
        if(dot(N,V)<0.)N=-N;
        // 法線も館の軸へ回し、灯の位置と同じ座標で計算する。
        vec3 L=vec3(dot(N.xz,vec2(axisW.y,-axisW.x)),N.y,dot(N.xz,axisW));
        vec3 base=paint.rgb/255.;base*=base;
        float eve=max(night,smoothstep(.1,.85,after)),r=length(Q.xz);
        vec2 face=abs(L.y)>.7?Q.xz:vec2(abs(L.x)>abs(L.z)?Q.z:Q.x,Q.y);
        vec3 grit=texture2D(grain,face*.61).rgb;
        // 両口からの昼光。床と袖に強く、奥の壁では弱い。
        vec2 mouthN=(Q.xz-vec2(-.35,-5.4))*vec2(.55,.36),mouthS=(Q.xz-vec2(0.,5.4))*vec2(.5,.36);
        float gateN=exp(-dot(mouthN,mouthN))*(.35+.65*max(0.,-L.z*.8+L.y*.55)),gateS=exp(-dot(mouthS,mouthS))*(.35+.65*max(0.,L.z*.8+L.y*.55));
        float low=1.-smoothstep(1.6,4.4,Q.y);
        vec3 dayGlow=mix(vec3(1.35,1.32,1.24),vec3(1.12,.76,.5),dusk)*(1.-eve);
        vec3 lit=vec3(.225,.232,.246)+dayGlow*(gateN+gateS)*(.35+.65*low);
        lit+=vec3(.36,.31,.24)*eve*(gateN*.35+gateS*.7)*low;
        // 袖より外は屋外の明るさへつなぐ。
        float porch=smoothstep(3.9,6.3,abs(Q.z))*low;
        lit+=porch*(dayGlow*(.34+.50*max(0.,L.y))+vec3(.20,.17,.13)*eve);
        lit+=key(Q,L,vec3(-.45,6.25,-5.6),vec3(.05,2.1,0.),vec3(2.25,2.18,2.02),.90);
        lit+=key(Q,L,vec3(4.6,6.2,3.5),vec3(0.,1.7,0.),vec3(1.65,1.62,1.58),.88);
        lit+=key(Q,L,vec3(-4.9,6.2,2.7),vec3(1.4,.0,1.2),vec3(1.10,1.06,1.42),.84);
        lit+=key(Q,L,vec3(-1.2,6.2,5.5),vec3(3.35,2.7,-3.2),vec3(2.0,2.12,2.36),.90);
        lit+=key(Q,L,vec3(-5.,6.2,-1.),vec3(4.8,2.,1.),vec3(.82,.90,1.08),.72);
        lit+=key(Q,L,vec3(4.9,6.2,.4),vec3(-5.,1.9,.6),vec3(.66,.73,.95),.72);
        // 筐体の裏から壁へ回る青紫。
        float ws=(atan(-Q.x,-Q.z)-${westStart.toFixed(6)})*${roomR.toFixed(3)};
        if(Q.x<0.&&r>3.6&&Q.y<2.9){
          float u5=exp(-sq((ws-6.15)/.62))+exp(-sq((ws-5.05)/.62))+exp(-sq((ws-2.25)/.62))+.6*exp(-sq((ws-3.75)/.7));
          lit+=mix(vec3(.05,.09,1.25),vec3(.62,.05,.95),smoothstep(5.2,5.7,ws)*(1.-smoothstep(5.7,6.2,ws)))*u5*smoothstep(3.8,5.4,r)*exp(-sq((Q.y-1.25)/.72));
        }
        // 接地の暗がり
        float ground=1.;
        if(k==2.||k==8.||k==12.){
          vec2 a=Q.xz-vec2(.05,-.05);
          ground*=1.-.46*exp(-2.6*dot(a,a));
          vec2 b=vec2(-1.44,3.25)-vec2(-.15,-1.85),c=Q.xz-vec2(-.15,-1.85);float t=clamp(dot(c,b)/dot(b,b),0.,1.);c-=b*t;ground*=1.-.6*exp(-6.*dot(c,c));
          ground*=1.-.38*smoothstep(4.7,5.5,r)*step(abs(Q.x)*.9+.2,abs(Q.x)+.6);
        }
        vec3 color;
        float gloss=.03,rough=26.;
        if(k==0.){
          color=base*(.955+.09*grit.g);
          color*=mix(1.,.60,smoothstep(3.6,6.2,Q.y))*(1.-.24*exp(-Q.y*3.4));
        }else if(k==1.){
          // ネギの筋。周方向に細い濃淡、長手に途切れる刷毛目。
          float a=sheet.x,h=sheet.y;
          float vein=texture2D(grain,vec2(a*1.9,h*.043)).g,fine=texture2D(grain,vec2(a*5.3,h*.11+.3)).r;
          float green=clamp((base.g-base.b)*3.1,0.,1.);
          color=base*mix(1.,.62+.76*vein,.16+.72*green)*(.93+.14*fine);
          color=mix(color,color*vec3(1.35,1.24,.78),green*smoothstep(.55,.92,fine)*.6);
          float thread=pow(abs(sin(3.14159*(a*13.+.35*fine))),22.)*(.35+.65*vein)*(1.-smoothstep(.02,.09,fwidth(a)));
          color*=mix(vec3(1.),vec3(.70,.84,.58),thread);
          gloss=mix(.13,.19*vein*vein,green);rough=52.;
        }else if(k==2.){
          vec3 wide=texture2D(grain,Q.xz*.087).rgb,cloud=texture2D(grain,Q.zx*.31+.4).rgb;
          float joint=min(abs(fract((Q.x*.95+Q.z*.3)/1.82)-.5),abs(fract((Q.z*.95-Q.x*.3)/3.64)-.5));
          color=base*(.74+.27*wide.g+.20*cloud.r+.07*grit.b)*(1.-.30*(1.-smoothstep(.0006,.0018+fwidth(joint),joint)));
          gloss=.115;rough=34.;
        }else if(k==3.){
          float a=atan(Q.z,Q.x),gore=abs(fract(a*3.8197)-.5);
          color=base*(.90+.16*grit.r)*(1.-.17*(1.-smoothstep(.002,.006+fwidth(gore),gore)));
        }else if(k==5.||k==6.||k==12.){
          vec4 art=texture2D(w10Ink,sheet);
          if(k==12.){
            float crumb=texture2D(grain,Q.xz*2.7).r*.55+texture2D(grain,Q.zx*7.1).g*.45;
            float keep=art.a-(.18+.5*smoothstep(.45,.95,crumb))*step(Q.y,.0405);
            if(keep<.30)discard;
            color=base*vec3(.80,.81,.84);
          }else color=art.rgb*art.rgb;
        }else if(k==8.){
          color=base*(.55+.9*grit.g);
        }else if(k==9.){
          vec3 plank=texture2D(wood,face.yx*vec2(.31,1.13)).rgb;
          color=base*(.52+.92*plank.g);gloss=.05;
        }else if(k==10.){
          // 送風膜。細い皺と縫い目、外から透ける昼の赤。
          float az=atan(Q.x,abs(Q.z)),crease=sin(az*173.+sin(Q.y*4.1)*2.2+sin(az*61.)*1.7)*(1.-smoothstep(.004,.02,fwidth(az)));
          float seam=1.-smoothstep(.004,.012+fwidth(Q.y),abs(Q.y-2.86-.02*sin(az*7.)));
          float outside=smoothstep(4.75,5.35,r);
          color=base*(.93+.045*crease+.10*grit.r)*(1.-.22*seam)*mix(.62,1.,outside);
          lit+=(vec3(.62,.36,.30)*(1.-eve)*(1.-.45*dusk)+vec3(.30,.14,.10)*eve)*mix(.12,1.,outside);gloss=.045;
        }else if(k==11.){
          color=base*(.84+.26*grit.g);gloss=.09;rough=40.;
        }else color=base*(.88+.22*grit.g);
        if(k==7.){gloss=.34;rough=70.;}
        vec3 result;
        if(k==4.)result=base*1.9;
        else if(k==13.)result=paint.rgb/255.*mix(2.1,2.6,eve);
        else if(k==6.)result=color*mix(1.45,1.7,eve)*w10Pulse;
        else{
          result=color*lit*ground;
          vec3 H=normalize(V+normalize(vec3(.2,1.,.15)));
          float fres=sq(sq(1.-clamp(dot(N,V),0.,1.)));
          result+=gloss*(vec3(.92,.94,1.)*pow(max(0.,dot(N,H)),rough)*1.7+fres*vec3(.24,.27,.36))*(.55+.45*length(lit));
          // 床は口の明るさを低い角度で映す。
          if(k==2.)result+=dayGlow*(gateN+gateS)*.16*fres*4.;
        }
        if(k==3.){
          // 天井の投影は独自の静止した光の輪と点だけ。両口の側は影で切れる。
          float a=acos(clamp((Q.y-10.19)/8.42,-1.,1.)),b=atan(Q.z,Q.x);
          float halo=exp(-sq((a-.79)/.055))+.45*exp(-sq((a-.69)/.03));
          vec2 cell=vec2(b*6.7,a*11.3),id=floor(cell),f=fract(cell)-.5;
          float h=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453);
          float star=step(.73,h)*exp(-dot(f*vec2(1.,1.6),f*vec2(1.,1.6))*mix(90.,420.,fract(h*17.)))*(1.-smoothstep(1.02,1.2,a));
          float wedge=smoothstep(.16,.21,abs(abs(b)-1.5708)*1.);
          result+=vec3(.86,.93,.90)*(halo*.36*wedge+star*.85)*mix(.62,1.,eve);
        }
        // 会場の色調へ渡す前の明るさ。暗部を潰さず、青の彩度を保つ。
        result=sqrt(max(result,vec3(0.)))*1.02;
        gl_FragColor=vec4(haze(result,P),1.);
      }`})
}
function glass(lightRig){
  return new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...lightRig.uniforms},
    vertexShader:`varying vec3 P,N0;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N0=normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:air+`
      uniform float captureFloor;
      varying vec3 P,N0;
      void main(){
        if(P.y<captureFloor)discard;
        vec3 V=normalize(cameraPosition-P);float f=1.-min(1.,abs(dot(normalize(N0),V)));f*=f*f;
        gl_FragColor=vec4(haze(vec3(.42,.58,.63)*(.55+f),P),.07+.40*f);
      }`})
}
function cases(m){
  const shell=(s,a,b,y0,y1,z0,z1)=>{
    const t=westStart+s/roomR,o=[-roomR*sin(t),-roomR*cos(t)],x=[cos(t),-sin(t)],n=[sin(t),cos(t)],at=(u,y,z)=>[o[0]+x[0]*u+n[0]*z,floorY+y,o[1]+x[1]*u+n[1]*z]
    m.quad(at(a,y0,z1),at(b,y0,z1),at(b,y1,z1),at(a,y1,z1),0,0)
    for(const u of [a,b])m.quad(at(u,y0,z1),at(u,y0,z0),at(u,y1,z0),at(u,y1,z1),0,0)
    m.quad(at(a,y1,z1),at(b,y1,z1),at(b,y1,z0),at(a,y1,z0),0,0)
  }
  const s=k=>cabinets.find(c=>c.kind===k).s
  shell(s('push'),-.49,.49,.885,1.80,.10,.55)
  shell(s('monitor'),-.45,.45,.84,1.70,.62,.84)
  for(const [a,b,y0,y1] of [[-.44,.44,1.36,1.60],[-.50,.50,1.18,1.36],[-.34,.34,.92,1.18],[-.40,.40,.80,.92],[-.30,.30,.70,.80]])shell(s('steps'),a,b,y0,y1,.14,.50)
}
// 既設の仮通路（中央の白い柱、直線の側壁、低い天井）と、展示室へ入り込む丘・球底だけを外す。
// 元の配列を控え、離れるときに戻す。外から見える球体、丘、手すり、投光器には触れない。
function openShell(scene){
  const shell=scene?.children.find(o=>o.name==='庇と入口　W10')
  if(!shell)return null
  const undo=[]
  const rules={
    '左右の丘':(u,y,v)=>Math.hypot(u,v)<6.35,
    '客用通路の側壁':(u,y,v)=>Math.abs(v)<6.70,
    // 開口の縁だけは残し、壁の裏へ回る裾は東の壁（半径5.6m）の外まで外す。
    '球面膜と裾の返し':(u,y,v)=>y<2.85&&Math.hypot(u,v)<(Math.atan2(Math.abs(u),Math.abs(v))>.62?5.86:5.55),
    '通路の赤い膜天井':(u,y,v)=>Math.abs(v)<5.62
  }
  for(const m of shell.children){
    if(m.isInstancedMesh){
      const a=m.instanceMatrix.array
      if(!a)continue
      const kept=[]
      for(let i=0;i<m.count;i++){
        const u=a[16*i+12],y=a[16*i+13],v=a[16*i+14]
        if(Math.abs(u)>3.4||Math.abs(v)>7.8||y>3.2)continue
        kept.push([16*i,a.slice(16*i,16*i+12)]);a.fill(0,16*i,16*i+12)
      }
      if(kept.length){m.instanceMatrix.needsUpdate=true;undo.push(()=>{for(const [i,v] of kept)a.set(v,i);m.instanceMatrix.needsUpdate=true})}
      continue
    }
    const rule=rules[m.name],index=m.geometry?.index,p=m.geometry?.attributes.position
    if(!rule||!index?.array||!p?.array)continue
    const kept=[]
    for(let i=0;i<index.count;i+=3){
      const [a,b,c]=[index.array[i],index.array[i+1],index.array[i+2]]
      const f=n=>(p.array[3*a+n]+p.array[3*b+n]+p.array[3*c+n])/3
      if(!rule(f(0),f(1),f(2)))continue
      kept.push([i,b,c]);index.array[i+1]=index.array[i+2]=a
    }
    // 開口の裾だけを球面に沿って持ち上げ、内側の返しと同じ縁にする。
    if(m.name==='球面膜と裾の返し'){
      const old=[]
      for(let i=0;i<p.count;i++){
        const u=p.array[3*i],y=p.array[3*i+1],v=p.array[3*i+2],a=Math.atan2(Math.abs(u),Math.abs(v)),r=Math.hypot(u,v)
        if(y>3.9||r<5.55||a>.62)continue
        const h=skirt(y,a),k=onSphere(h)/r
        old.push([3*i,u,y,v]);p.array[3*i]=u*k;p.array[3*i+1]=h;p.array[3*i+2]=v*k
      }
      if(old.length){p.needsUpdate=true;undo.push(()=>{for(const [i,...q] of old)p.array.set(q,i);p.needsUpdate=true})}
    }
    if(kept.length){index.needsUpdate=true;undo.push(()=>{for(const [i,b,c] of kept){index.array[i+1]=b;index.array[i+2]=c}index.needsUpdate=true})}
  }
  return ()=>{for(const f of undo)f()}
}
export function buildW10(){
  const m=builder(),g=builder()
  room(m);ceiling(m);lighting(m);pipes(m);leek(m);floorPrints(m);kana(m);arcade(m);stands(m);blower(m)
  cases(g)
  return {solid:m,clear:g}
}
export function installHall({meshes,light:rig,mobile}){
  const print=printW10(mobile),parts=buildW10()
  const solid=parts.solid.mesh('館内',material(rig,print)),clear=parts.clear.mesh('展示ケース',glass(rig))
  clear.renderOrder=3
  meshes.push(solid,clear)
  let restore=null,closed=false
  const [cx,cz]=toWorld(0,0)
  return {
    floor:hallFloor,
    update(camera,seconds){
      if(closed)return
      // シーンへ加わった直後の一度だけ、同じ座標の既設部材を探す。
      if(!restore&&solid.parent)restore=openShell(solid.parent)
      const near=Math.hypot(camera.position.x-cx,camera.position.z-cz)<16
      clear.visible=near
      // 文字のちらつきは作品解説の「ちらつき、揺らぎ」に沿う弱い変化。周期は実測ではない。
      if(near)solid.material.uniforms.w10Pulse.value=.965+.035*sin(seconds*5.1)*sin(seconds*1.7)
    },
    dispose(){
      if(closed)return
      closed=true
      restore?.();restore=null
      print.dispose()
    }
  }
}
