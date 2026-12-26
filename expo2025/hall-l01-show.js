// L01の什器と展示の配置。2025年10月9日の美術展で写真から位置と大きさを読めた物だけを置く。
// 作品は写さず、額・台・外形と平均の色だけにする。
import {site} from './wind-forms.js'
import {small,large,partitions,trailers,bench,reception,courtBench,stools,notice,barrier,worktable,plinth,smallTables,columns,level,leaves} from './hall-l01-plan.js'
import {PAINT,WOOD,METAL,CLOTH} from './hall-l01-kit.js'
const birch=0xcbb08a,maple=0x7d4324,pale=0xe9e4da,black=0x26262a
export function show(kit,glass,ground){
 const {box,block,rod,round,face,sheet,wall}=kit
 // 足元の影。[中心, 幅a, 幅b, 濃さ, 向き]
 const soil=(c,a,b,k,u=[1,0],soft=.5)=>{
  const at=(x,y)=>{const p=[c[0]+u[0]*x*a/2-u[1]*y*b/2,c[1]+u[1]*x*a/2+u[0]*y*b/2];return [...p,level(...p)+.006]}
  ground.add([at(-1,-1),at(1,-1),at(1,1),at(-1,1)],[[-1,-1],[1,-1],[1,1],[-1,1]],[k,soft,soft])
 }
 // A字の脚二組に天板。longは天板の長い向き。
 function trestle({c,a,b,h},wood,top,long){
  const f=level(...c),L=long==='b'?b:a,W=long==='b'?a:b,at=(l,w,y)=>long==='b'?[c[0]+w,c[1]+l,f+y]:[c[0]+l,c[1]+w,f+y]
  block(c,a,b,f+h-.032,f+h,top,WOOD,{step:.6,bottom:true})
  for(const s of [-1,1]){const l=s*(L/2-.30)
   for(const w of [-1,1])for(const e of [-1,1])rod(at(l+e*.045,w*.06,h-.035),at(l+e*.24,w*(W/2-.075),0),.024,wood,WOOD)
   for(const e of [-1,1]){rod(at(l+e*.045,-(W/2-.09),h-.055),at(l+e*.045,W/2-.09,h-.055),.022,wood,WOOD);rod(at(l+e*.17,-W*.33,.27),at(l+e*.17,W*.33,.27),.018,wood,WOOD)}
  }
  soil(c,a+.5,b+.5,.42)
 }
 trestle(bench,pale,0xefebe2,'b');trestle(courtBench,birch,0xe3d6bf,'a');trestle(worktable,0xc09a6c,0xc39d78,'a')
 trestle(smallTables[0],birch,0xd8c6a8,'a');trestle(smallTables[1],birch,0xd2bf9f,'b')
 // 三本脚の丸椅子。赤茶と白木の二色。
 for(const [a,b,k]of stools){
  const f=level(a,b),c=k?maple:birch;round([a,b],.172,.176,f+.405,f+.442,c,WOOD,14,{top:k?0x8a4c2a:0xdac5a2});soil([a,b],.62,.62,.38,[1,0],.7)
  for(let i=0;i<3;i++){const t=i*2.0944+a*3,x=Math.cos(t),y=Math.sin(t);rod([a+x*.115,b+y*.115,f+.40],[a+x*.168,b+y*.168,f+.36],.017,c,WOOD);rod([a+x*.168,b+y*.168,f+.372],[a+x*.185,b+y*.185,f],.017,c,WOOD)}
 }
 // 受付の折り畳み机。
 {const {c,a,b,h}=reception,f=level(...c);block(c,a,b,f+h-.028,f+h,0x5a4b3e,WOOD,{step:.6,bottom:true});for(const y of [-1,1]){const e=c[1]+y*(b/2-.14);for(const x of [-1,1])rod([c[0]+x*.17,e,f+h-.03],[c[0]+x*.19,e,f],.013,black,METAL);rod([c[0]-.19,e,f+.06],[c[0]+.19,e,f+.06],.012,black,METAL);rod([c[0],e,f+.32],[c[0],e-y*.42,f+h-.04],.010,black,METAL)}soil(c,a+.5,b+.4,.35)}
 // 側面が開く小型の牽引車。桃色と緑の帯のある白い箱。
 for(const t of trailers){
  const {c,u,length:l,width:w,hue,base}=t,f=level(...c),at=(x,y,h)=>[c[0]+u[0]*x-u[1]*y,c[1]+u[1]*x+u[0]*y,f+h],dir=(x,y,z=0)=>[u[0]*x-u[1]*y,u[1]*x+u[0]*y,z]
  const top=2.62,r=.30,shell=0xe6e2da,X=l/2,Y=w/2
  // 前後の角を丸めた横断面を、幅いっぱいに通す。
  const outline=[[-X,base+.02],[-X,top-r]];for(let i=1;i<=5;i++){const k=i*Math.PI/10;outline.push([-X+r*(1-Math.cos(k)),top-r+r*Math.sin(k)])}
  for(let i=0;i<=5;i++){const k=Math.PI/2-i*Math.PI/10;outline.push([X-r*(1-Math.cos(k)),top-r+r*Math.sin(k)])}outline.push([X,base+.02])
  const band=top-r
  for(let i=1;i<outline.length;i++){const [x,y]=outline[i-1],[p,q]=outline[i],n=dir(y-q>0?1:y-q<0?-1:0,0,Math.abs(p-x)>.001?1:0);face([at(x,-Y,y),at(p,-Y,q),at(p,Y,q),at(x,Y,y)],Math.max(y,q)>band+.001?hue:shell,PAINT,n)}
  face([at(-X,-Y,base+.02),at(X,-Y,base+.02),at(X,Y,base+.02),at(-X,Y,base+.02)],0x3a3a3c,METAL,[0,0,-1])
  for(const e of [-1,1]){
   const n=dir(0,e),y=e*Y
   face([at(-X,y,base+.02),at(X,y,base+.02),at(X,y,band),at(-X,y,band)],shell,PAINT,n)
   face(outline.slice(1,-1).map(([x,h])=>at(x,y,h)),hue,PAINT,n)
   face([at(-X,y*1.003,band-.012),at(X,y*1.003,band-.012),at(X,y*1.003,band+.012),at(-X,y*1.003,band+.012)],0xc3c2be,METAL,n)
   // 跳ね上げる窓の縁と錠。
   for(const [p,q]of [[-1.40,-.08],[.08,1.40]]){for(const h of [1.42,2.18])rod(at(p,y*1.004,h),at(q,y*1.004,h),.007,0xb7b5af,METAL);for(const x of [p,q])rod(at(x,y*1.004,1.42),at(x,y*1.004,2.18),.007,0xb7b5af,METAL);rod(at((p+q)/2,y*1.002,1.56),at((p+q)/2,y*1.02,1.56),.045,0x55524e,METAL,8)}
   // 車輪と泥よけ。
   const wheel=s=>Array.from({length:14},(_,i)=>{const k=i*Math.PI/7;return at(.05+s*Math.cos(k),y*1.02,.30+s*Math.sin(k))})
   const outer=wheel(.30),hub=wheel(.16);face(outer,0x232324,PAINT,n);face(hub.map((v,i)=>v.map((q,j)=>q+n[j]*.006)),0xbfbdb8,METAL,n)
   const inner=outer.map(v=>v.map((q,j)=>q-n[j]*.19));for(let i=0;i<14;i++)face([outer[i],outer[(i+1)%14],inner[(i+1)%14],inner[i]],0x1d1d1e,PAINT)
  }
  for(const x of [-X+.18,X-.18])for(const y of [-Y+.12,Y-.12])rod(at(x,y,base+.02),at(x,y,0),.022,0x8d8b87,METAL)
  rod(at(X,-.35,base),at(X+.75,0,base-.02),.028,0x55534f,METAL);rod(at(X,.35,base),at(X+.75,0,base-.02),.028,0x55534f,METAL);rod(at(X+.70,0,base+.10),at(X+.70,0,0),.026,0x77746f,METAL)
  soil(c,l+.55,w+.55,.62,u,.42)
 }
 // 背面側だけに残る青い手すり。写真で見える一区間。
 for(let i=0;i<barrier.length;i++){const [a,b]=barrier[i],f=level(a,b);rod([a,b,f],[a,b,f+.95],.022,0x222650,PAINT,8);rod([a-.19,b,f+.02],[a+.19,b,f+.02],.026,0x222650);if(i)for(const y of [.33,.62,.93])rod([...barrier[i-1],level(...barrier[i-1])+y],[a,b,f+y],.021,0x222650,PAINT,6)}
 // 当日の案内板の枠と水入りの台。
 {const {c,w,h}=notice,f=level(...c),x=c[0],b=c[1]
  block([x+.05,b],.42,.66,f,f+.11,black,PAINT);for(const e of [-1,1]){box([x-.012,b+e*w/2],[x+.022,b+e*w/2],.035,f+.09,f+h,0xd9d9d6,METAL);rod([x+.30,b+e*.24,f+.10],[x+.03,b+e*.24,f+h-.12],.012,0xb5b5b2,METAL)}
  for(const y of [.16,h-.035])box([x+.005,b-w/2],[x+.005,b+w/2],.034,f+y,f+y+.035,0xd9d9d6,METAL);box([x+.008,b-w/2],[x+.008,b+w/2],.016,f+.18,f+h-.03,0xe4e4e0);soil([x+.05,b],.75,.95,.4)}

 // 額。planeは[起点, 横の向き, 手前の向き]、床から下端・上端。
 function framed([o,s,n],from,to,lo,hi,floor,rim,mat,pic,margin=.05){
  const p=(d,y,e)=>[o[0]+s[0]*d+n[0]*e,o[1]+s[1]*d+n[1]*e,floor+y],q=(d0,d1,y0,y1,e,c,k)=>face([p(d0,y0,e),p(d1,y0,e),p(d1,y1,e),p(d0,y1,e)],c,k,[...n,0])
  const a=[o[0]+s[0]*from+n[0]*.013,o[1]+s[1]*from+n[1]*.013],b=[o[0]+s[0]*to+n[0]*.013,o[1]+s[1]*to+n[1]*.013]
  box(a,b,.026,floor+lo,floor+hi,rim,WOOD,{step:3,bottom:true})
  if(mat!==null)q(from+.018,to-.018,lo+.018,hi-.018,.0275,mat,PAINT)
  q(from+margin,to-margin,lo+margin,hi-margin,.029,pic,CLOTH)
 }
 // 仕切り1の額五点。左右は仕切りの右端から測った位置。
 {const w=partitions[0],o=[[w.p[0],w.p[1]-w.w/2],[1,0],[0,-1]],f=large.floor
  for(const [s,e,lo,hi,c]of [[1.67,2.09,1.42,1.91,0xc9c8bd],[.99,1.47,1.42,1.91,0x54644d],[.22,.80,1.03,1.64,0xc3c9ce],[1.69,2.09,.77,1.29,0xc4bcae],[1.01,1.49,.74,1.27,0xc7bfb2]])framed(o,s,e,lo,hi,f,0x8f8a80,0xefece4,c,.075)}
 // 仕切り2に掛かる色布。写真で色が読める範囲だけの、模様のない布の升目。
 {const w=partitions[1],tones=[0x7c2f2d,0x9c8236,0x2b4168,0x2c5b48,0x5d3459,0x93532f,0x25262c,0x87405a,0x44697c,0x63713a],b=w.p[1]-w.w/2-.010
  let n=5;for(let i=0;i<9;i++)for(let j=0;j<8;j++){n=(n*7+i*3+j)%31;const a=w.p[0]+.16+i*.30,y=large.floor+.52+j*.30;face([[a,b,y],[a+.30,b,y],[a+.30,b,y+.30],[a,b,y+.30]],tones[n%tones.length],CLOTH,[0,-1,0])}}
 // 背面の壁。隅から順に白い額三点、札、画二点、差込口。
 {const o=[[large.a1,large.back],[0,1],[-1,0]],f=large.floor
  framed(o,1.10,2.00,1.02,1.68,f,0xd9d4c9,0xe9e5db,0xcfcabf,.10);framed(o,2.43,3.02,1.02,1.68,f,0x9f9a90,0xe9e5db,0xcac6bb,.07);framed(o,3.18,3.67,1.01,1.67,f,0x9f9a90,0xe9e5db,0xc6c2b6,.06)
  framed(o,4.06,4.18,1.18,1.27,f,0xe6e2d8,null,0xf0ede6,.006)
  framed(o,4.22,4.97,1.04,1.67,f,0x35363a,null,0x575851,.012);framed(o,5.31,6.70,.86,1.77,f,0x3a2a1c,null,0x844e1c,.012)
  framed(o,6.33,6.41,.08,.19,f,0xe2ded4,null,0xd0ccc2,.012)}
 {const o=[[large.a1,large.back],[-1,0],[0,1]],f=large.floor
  framed(o,.69,1.68,1.42,1.67,f,0xa98a5e,null,0x8c7350,.03);framed(o,2.40,2.90,1.02,1.62,f,0x9f9a90,0xe9e5db,0xc3bfb4,.06)}
 // 台の上の立体は外形の箱だけ、透明箱の中も低い塊だけにする。
 {const [a,b]=worktable.c,y=large.floor+worktable.h;block([a,b],.92,.30,y,y+.075,0x5c4738,CLOTH,{bottom:false})}
 {const {c,a,b,h}=plinth,f=large.floor;block(c,a,b,f,f+h,0xe4e0d6,PAINT,{step:.5});block(c,.17,.17,f+h,f+h+.16,0x8d8375,CLOTH);soil(c,a+.45,b+.45,.4)
  const s=.19,z0=f+h,z1=f+h+.40,v=[[-s,-s],[s,-s],[s,s],[-s,s]].map(([x,y])=>[c[0]+x,c[1]+y])
  for(let i=0;i<4;i++){const p=v[i],q=v[(i+1)%4];glass.add([[...p,z0],[...q,z0],[...q,z1],[...p,z1]],[[0,0],[1,0],[1,1],[0,1]],[0,0,0])}
  glass.add(v.map(p=>[...p,z1]),[[0,0],[1,0],[1,1],[0,1]],[.2,0,0])}
 for(const w of partitions)soil([(w.p[0]+w.q[0])/2,w.p[1]],w.q[0]-w.p[0]+.5,.62,.42,[1,0],.75)
 // 小さい展示室。奥と左の壁の細長い吊り飾りは、つなぎの数と色だけ。
 {const f=small.floor,tint=[0xb0494a,0xd2a94e,0x5f8f6e,0x47698f,0xc98757,0x8b5a86,0xd9d1bf]
  const strand=(x,y,n,top,len,k)=>{const m=Math.round(len/.17);rod([x+n[0]*.012,y+n[1]*.012,top+.05],[x+n[0]*.012,y+n[1]*.012,top-len],.005,0x8c8478,CLOTH);for(let i=0;i<m;i++){const h=top-i*len/m,w=.055+.018*((i*5+k)%3),s=[n[1],n[0]];face([[x+n[0]*.02-s[0]*w,y+n[1]*.02-s[1]*w,h-len/m*.92],[x+n[0]*.02+s[0]*w,y+n[1]*.02+s[1]*w,h-len/m*.92],[x+n[0]*.02+s[0]*w,y+n[1]*.02+s[1]*w,h],[x+n[0]*.02-s[0]*w,y+n[1]*.02-s[1]*w,h]],tint[(i*3+k)%7],CLOTH,[...n,0])}}
  ;[[1.60,3.45,1.75],[2.14,3.55,1.35],[2.70,3.78,2.05],[3.40,3.50,1.55],[3.90,3.62,1.70]].forEach(([a,t,l],k)=>strand(a,small.b0,[0,1],t,l,k))
  ;[[97.7,2.95,.95],[96.8,3.0,1.15],[96.2,2.55,.45]].forEach(([b,t,l],k)=>strand(small.a0,b,[1,0],t,l,k+2))
  const [t0,t1]=smallTables
  // 作業台の上の輪飾りと、奥の台の赤い布。
  const y=f+t0.h;block([t0.c[0]+.30,t0.c[1]],.30,.22,y,y+.03,0x4c7f5c,PAINT);rod([t0.c[0]+.30,t0.c[1],y+.03],[t0.c[0]+.30,t0.c[1],y+.46],.014,0x4c7f5c,PAINT,6);[0x9c5450,0x6d5f8a,0xb58494,0x5d859a].forEach((c,i)=>block([t0.c[0]-.42+i*.17,t0.c[1]+(i%2?.12:-.10)],.12,.16,y,y+.05+.02*i,c,CLOTH))
  block(t1.c,.46,1.05,f+t1.h,f+t1.h+.06,0x8c3a35,CLOTH)}
 // 角の柱は室外なので、足元の影だけ。
 for(const [a,b,r]of columns.slice(0,2))soil([a,b],r*4.2,r*4.2,.4,[1,0],.8)
 for(const l of leaves)soil([l.p[0],(l.p[1]+l.q[1])/2],.4,Math.abs(l.q[1]-l.p[1])+.25,.4,[1,0],.9)
}
