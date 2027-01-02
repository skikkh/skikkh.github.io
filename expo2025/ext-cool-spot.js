// 進歩の広場、氷のクールスポット（82-0）の東。自販機の列の裏の黒い塀と、入口への淡い通路。芝の床。
// 協会の360度実写 866-0・1・4、870-1・2 と、大阪市の2025年の空中写真（1画素約0.4m）から。
// 塀の位置と高さは写真の角と目の高さからの計算で、0.5m前後の誤差がある。裏の機器は見えないため置かない。
import * as T from './lib/three.module.min.js'
import {plant,commonTree} from './measured-canopy.js'
import {pebbleEdge} from './ext-f-pebbles.js'

// 自販機の列の中心と向き（vending.js の「進歩」と同じ）。u は正面から見て右、w は通路側。
const X=-238.75,Z=55.9,A=17.95*Math.PI/180,c=Math.cos(A),s=Math.sin(A)
const at=(u,w)=>[X+u*c+w*s,Z-u*s+w*c]
// 塀は自販機の列とほぼ同じ長さの約9.4m、5枚。西の角は866から読み、会場点群の柱とも0.4m以内で合う。東の端は866の方位97度。
export const coolFence=[at(-4.5,-3.45),at(4.9,-3.45)]
// 入口への通路。協会の実写866の立ち位置を、入口の角と大阪市の2025年の空中写真の通路の縁から (-244.40,50.05) に解き直し、真上へ直した図で読んだ（空中写真との差は約0.3m以内）。
// 道の側から入口の前へ下り、建物に沿って南へ折れる。コンクリートの縁を時計回りに。
const pathEdge=[[-240.35,46.1],[-239.3,48.15],[-240.16,48.75],[-243.66,50.78],[-245.62,51.97],[-246.67,52.74],[-246.97,53.16],[-246.91,54.14],[-246.8,55.96],[-246.85,58],[-247,59.9],[-249.3,60.1],[-250.55,58.9],[-249.68,56.87],[-249.9,54.55],[-250.5,53.75],[-248.98,52.74],[-248.21,51.41],[-247.86,50.92],[-244.5,48.68]]
// 玉石の縁（帯の中心）
export const coolPebbles=[[[-250.05,53.3],[-249.1,52.55],[-248.38,51.35],[-247.95,50.77],[-244.6,48.53],[-240.75,46.12]],[[-240.05,48.95],[-243.58,50.93],[-245.53,52.12],[-246.45,52.8],[-246.79,53.2],[-246.74,54.14],[-246.62,55.96],[-246.68,58],[-246.8,59.7]]]
export const coolRails=[[[-241,46.65],[-243.03,47.81],[-244.85,48.86],[-246.46,49.94],[-247.9,50.96],[-248.45,51.97]],[[-240.09,48.55],[-242.09,49.72],[-243.8,50.72],[-245.45,51.72],[-246.9,52.85]]]
const within=(L,x,z)=>{let h=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const [a,b]=L[i],[p,q]=L[j];if(b>z!==q>z&&x<a+(p-a)*(z-b)/(q-b))h=!h}return h}
const toward=(L,x,z)=>{let m=9;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[p,q]=L[i],u=p-a,v=q-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a-u*t,z-b-v*t))}return m}
export const coolPaved=(x,z)=>x>-251.5&&x<-238.5&&z>45.5&&z<60.5&&(within(pathEdge,x,z)||coolPebbles.some(l=>toward(l,x,z)<.06))
// 通路の両側の芝。前の3Dの通路は向きが約10度違い、芝の所を通っていた。
const lawns=[[[-250.6,53.2],[-249.2,52.6],[-248,50.7],[-244.6,48.5],[-240.8,46.1],[-242.2,46],[-244,46.3],[-246,46.7],[-248.2,47.3],[-250.4,51]],[[-240.1,49],[-243.6,51],[-245.5,52.2],[-246.8,53.2],[-246.7,54.2],[-246.6,56],[-246.7,59.3],[-245.3,59],[-244.3,54.2],[-241,53.2],[-238,52.3],[-238.5,49]]]
export function coolBeds(cells){
 for(const t of cells.values()){
  if(t.x+8<-251.5||t.x>-237||t.z+8<45.5||t.z>60.5)continue
  if(t.shadowOnly){t.data=t.data.slice();t.shadowOnly=false}
  for(let i=0;i<1600;i++){
   const x=t.x+i%40/5+.1,z=t.z+Math.floor(i/40)/5+.1
   if(coolPaved(x,z)){if(t.data[4*i])(t.interior??=new Uint8Array(1600))[i]=2;t.data[4*i]=0;if(t.grass)t.grass[i]=0}
   else if(!t.data[4*i]&&lawns.some(l=>within(l,x,z))){t.data[4*i]=4;t.data[4*i+1]=t.data[4*i+2]=t.data[4*i+3]=0;if(t.interior)t.interior[i]=0}
  }
 }
}
// 会場点群から木と数えられていた座標のうち、手すりと塀の柱（9点）と、実写866・869の同じ方位に幹が無い2点。最後の4点は、866の方位と通路の縁に合わせて0.9〜1.5m動かし、coolSpotYard で植え直す。
const posts=[[-245.33,47.96],[-243.83,48.35],[-245.22,49.06],[-245.4,52.36],[-247,52.87],[-244.4,53.25],[-244.19,54.25],[-237.4,52.31],[-242.2,52.54],[-253.25,61.61],[-253.64,62.91],[-241.62,50.34],[-246.39,53.86],[-247.07,57.37],[-242.91,51.64]]
export const coolNonTree=(x,z)=>x>-254&&x<-237&&posts.some(([a,b])=>Math.abs(a-x)<.012&&Math.abs(b-z)<.012)
const area=(x,z)=>x>-262.5&&x<-229.5&&z>45.5&&z<65.5
// 実物は低木の茂みではなく、刈った芝に細い木が立つ。床の範囲と木は変えず、株だけを外して芝の葉にする。
export function coolLawn(cells){
 for(const t of cells.values()){
  if(t.shadowOnly||t.x+8<-262.5||t.x>-229.5||t.z+8<45.5||t.z>65.5)continue
  const grass=t.grass?t.grass.slice():new Uint8Array(1600)
  let any=false
  for(let i=0;i<1600;i++)if(area(t.x+i%40/5+.1,t.z+Math.floor(i/40)/5+.1)&&t.data[4*i]&&t.interior?.[i]!==2){grass[i]=2<<5|2;any=true}
  if(!any)continue
  t.grass=grass
  const limit=t.bankLimit
  t.bankLimit=rows=>{
   if(limit)rows=limit(rows)
   const keep=[]
   for(let i=0;i<rows.length;i+=9)if(!area(rows[i],rows[i+2])||rows[i+4]<.2&&!coolPaved(rows[i],rows[i+2]))for(let j=0;j<9;j++)keep.push(rows[i+j])
   return keep.length===rows.length?rows:new Float32Array(keep)
  }
 }
}
export function coolSpotYard(scene,light,ground){
 const P=[],N=[],C=[],J=[]
 // a から b への棒。幅 w は水平、h は上下、y は下端。
 function bar(a,b,y,h,w,tone,dy=0){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l
  const p=(e,k,t)=>[a[0]+dx*e+nx*k*w/2,y+dy*e+t*h,a[1]+dz*e+nz*k*w/2]
  for(const [q,n] of [
   [[p(0,1,0),p(1,1,0),p(1,1,1),p(0,1,1)],[nx,0,nz]],[[p(1,-1,0),p(0,-1,0),p(0,-1,1),p(1,-1,1)],[-nx,0,-nz]],
   [[p(0,1,1),p(1,1,1),p(1,-1,1),p(0,-1,1)],[0,1,0]],[[p(0,-1,0),p(0,1,0),p(0,1,1),p(0,-1,1)],[-dx/l,0,-dz/l]],
   [[p(1,1,0),p(1,-1,0),p(1,-1,1),p(1,1,1)],[dx/l,0,dz/l]]]){
   const k=P.length/3;for(const v of q){P.push(...v);N.push(...n);C.push(...tone)}J.push(k,k+1,k+2,k,k+2,k+3)
  }
 }
 const dark=[.128,.131,.135],pale=[.591,.590,.586],black=[.11,.112,.116]
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 const [f,g]=coolFence,base=ground((f[0]+g[0])/2,(f[1]+g[1])/2)
 bar(mix(f,g,-.015),mix(f,g,1.015),base-.05,.17,.22,pale)
 for(let i=0;i<5;i++)for(let j=0;j<14;j++)bar(mix(f,g,i/5+.004),mix(f,g,(i+1)/5-.004),base+.17+j*.161,.146,.03,dark)
 for(let i=0;i<5;i++)bar(mix(f,g,i/5+.004),mix(f,g,(i+1)/5-.004),base+.17,2.24,.008,black)
 for(let i=0;i<=5;i++){const m=mix(f,g,i/5);bar([m[0]-.045*c,m[1]+.045*s],[m[0]+.045*c,m[1]-.045*s],base+.08,2.40,.09,black)}
 // 丸い管。両側とも上下2段で、端は上下を輪でつなぐ。柱は1本ずつ（866-0・180）。
 function pipe(line,r,m=7){
  const curve=new T.CatmullRomCurve3(line.map(v=>new T.Vector3(...v)),false,'centripetal'),n=Math.max(2,line.length*3),tube=new T.TubeGeometry(curve,n,r,m),k=P.length/3
  P.push(...tube.attributes.position.array);N.push(...tube.attributes.normal.array);for(let i=0;i<tube.attributes.position.count;i++)C.push(...black);for(const v of tube.index.array)J.push(k+v);tube.dispose()
 }
 for(const l of coolRails){
  const e=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]);return [b[0]+(b[0]-a[0])/d*.26,b[1]+(b[1]-a[1])/d*.26]},ends=[e(l[1],l[0]),e(l.at(-2),l.at(-1))]
  for(const p of l){const y=ground(...p);pipe([[p[0],y-.02,p[1]],[p[0],y+.45,p[1]],[p[0],y+.9,p[1]]],.021)}
  for(const h of [.7,.9]){const w=[ends[0],...l,ends[1]];for(let i=1;i<w.length;i++)pipe([w[i-1],[(w[i-1][0]+w[i][0])/2,(w[i-1][1]+w[i][1])/2],w[i]].map(q=>[q[0],ground(...q)+h,q[1]]),.018)}
  for(const [q,p] of [[ends[0],l[0]],[ends[1],l.at(-1)]]){const y=ground(...q),d=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/d*.1,(q[1]-p[1])/d*.1];pipe([[q[0],y+.7,q[1]],[q[0]+u[0]*.75,y+.73,q[1]+u[1]*.75],[q[0]+u[0],y+.8,q[1]+u[1]],[q[0]+u[0]*.75,y+.87,q[1]+u[1]*.75],[q[0],y+.9,q[1]]],.018)}
 }
 // 点字ブロック3か所（道の口、入口の前、南への折れ）。約1.2×0.3m、丸い突起。色は会場共通の値。
 const tone=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]
 for(const [x,z,a] of [[-240.3,47.42,69.8],[-247.79,52.63,29.4],[-247.3,56.13,6.5]]){
  const p=Math.cos(a*Math.PI/180),q=Math.sin(a*Math.PI/180),y=ground(x,z)
  for(let i=0;i<4;i++){const u=(i-1.5)*.3,X=x+p*u,Z=z+q*u
   bar([X-p*.148,Z-q*.148],[X+p*.148,Z+q*.148],y+.026,.016,.296,tone(0xb29372))
   for(const d of [-.1,-.033,.033,.1])for(const w of [-.1,-.033,.033,.1]){const X1=X+p*d-q*w,Z1=Z+q*d+p*w;bar([X1-p*.012,Z1-q*.012],[X1+p*.012,Z1+q*.012],y+.042,.005,.024,tone(0xb99a78))}}
 }
 const g0=new T.BufferGeometry()
 g0.setAttribute('position',new T.Float32BufferAttribute(P,3));g0.setAttribute('normal',new T.Float32BufferAttribute(N,3));g0.setAttribute('color',new T.Float32BufferAttribute(C,3));g0.setIndex(J)
 const m=light.material(5,null,[1,1,1],true);m.side=T.DoubleSide
 const fence=new T.Mesh(g0,m);fence.name='クールスポット横の黒い塀と手すり';scene.add(fence)
 // 通路は路面に重ねる薄い面。両脇は砂利の帯。
 const Q=[],K=[],E=[]
 {const k=Q.length/3;for(const [x,z] of pathEdge){Q.push(x,ground(x,z)+.012,z);K.push(.527,.530,.531)}
  for(const f of T.ShapeUtils.triangulateShape(pathEdge.map(p=>new T.Vector2(...p)),[]))E.push(...f.map(i=>k+i))}
 pebbleEdge(scene,light,ground,coolPebbles,'クールスポットの通路の玉石の縁',.42,[.590,.566,.543],.4)
 for(const [i,[x,z,h]] of [[-240.25,50.43,5],[-245.55,53.55,5.1],[-246.2,57.37,4.2],[-241.9,51.75,4.8]].entries()){let tree;plant(scene,{x,y:ground(x,z)-.02,z,name:'クールスポットの芝の木 '+(i+1),seed:771900+i,tree:()=>tree??=commonTree(x,z,h),trim:null,dry:.2,warm:.2})}
 const g1=new T.BufferGeometry()
 g1.setAttribute('position',new T.Float32BufferAttribute(Q,3));g1.setAttribute('normal',new T.Float32BufferAttribute(Q.map((v,i)=>i%3===1?1:0),3));g1.setAttribute('color',new T.Float32BufferAttribute(K,3));g1.setIndex(E)
 const paint=light.material(5,null,[1,1,1],true);paint.side=T.DoubleSide;paint.polygonOffset=true;paint.polygonOffsetFactor=-2;paint.polygonOffsetUnits=-12
 const path=new T.Mesh(g1,paint);path.name='クールスポットへの淡い通路';scene.add(path)
}
