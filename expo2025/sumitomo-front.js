// 住友館の前庭。街路の石張りとの境から、二段・スロープ・東の誘導路の下りまで。
// 寸法は協会の360度実写137・138・162・163の姿勢を解いて逆投影した値と、会場点群（0.1m格子）による。
// 段上の前庭の東端を高さ0とする。床の形・歩く高さ・当たりはすべて ground() を参照する。
import * as T from './lib/three.module.min.js'
const V=(...p)=>new T.Vector3(...p),up=V(0,1,0)
const {clamp}=T.MathUtils,pi=Math.PI
const steel=4,road=6,lamp=5
export const asphalt=37,concrete=38
export const lower=-.289
const tone=0x959a9e,cast=0xcac3b9,iron=0x55565a,stainless=0xbab5ad
// 前庭の範囲。外側は会場共通の石張り。
export const yard={west:45.2,east:-4,north:10}
const between=(list,x)=>{
 for(let i=1;i<list.length;i++){
   const [a,h]=list[i-1],[b,k]=list[i]
   if(x<=b)return h+(k-h)*clamp((x-a)/(b-a),0,1)
 }
 return list.at(-1)[1]
}
// 壁際の地盤は西へ上がる。点群の0.15m層の境から、スロープの上端で床が揃うように通した。
const rise=[[6.36,0],[10,.045],[14.5,.15],[18.3,.211],[20,.235],[28.5,.345],[36,.44],[41.02,.5]]
// 会場共通の街路は水平なので、実物の横断は街路側の端で共通の高さへ戻す。
const across=[[5,1],[6.5,.8],[8,.45],[10,0]]
// 東の誘導路。北の街路から約4%で下り、建物の角で段下の床と同じ高さになる。
export const descent=[[0,lower],[2.4,-.25],[3.75,-.2],[5,-.145],[6.5,-.08],[8,0],[10,0]]
export const rampStart=8.3,rampEnd=18.3
export const rampY=x=>x<rampStart?lower:x<rampEnd?lower+.05*(x-rampStart):between(rise,x)
// 06OC95894Eの西側は地盤が連続。会場モデルの平坦な通りには庇の手前ですり付ける。
export const service=-6.49
function terrace(x,z){
 const west=x>41.02?1-clamp((x-41.02)/(yard.west-41.02),0,1):1
 const south=x>=41.02?clamp((z-service)/(-1.1-service),0,1):1
 return between(rise,x)*between(across,z)*west*south
}
// 段とスロープと腰壁の平面。uは西向き、vは街路向き。
export const left={x0:1,x1:1.3,z0:1.9,z1:3.5},right={x0:6.08,x1:6.36,z0:1.9,z1:3.5}
export const flight=[[2.1,-.1445],[2.46,0]]
const corner={x0:-.42,x1:-.05,z0:1.85,z1:3.75},arm={x0:-.42,x1:1,z0:1.85,z1:2.2}
export const rampWall={x0:6.05,x1:19.7,z0:1.82,z1:2.18}
// 白い縁石の外面。北端は案内板の脇、南へ約4度開いて芝の幅が広がる。
export const edge=z=>-3.95-.0671*clamp(3.48-z,0,11.48)
export const bank=(x,z)=>{
 const a=z<3.5?edge(z)+.16:-4,b=between([[3.3,-3.399],[4.2,-2.9]],z)
 return clamp((x-a)/(b-a),0,1)
}
// 東の誘導路と前庭のすり付け。腰壁の先端で始まり、北へ扇形に広がる。
export function lane(x,z){
 const e=between(descent,z)*bank(x,z)
 if(z<corner.z1)return x>corner.x1?0:e
 const f=clamp((z-corner.z1)/1.6,0,1),a=corner.x0-.8*f,b=corner.x1+1.25*f
 const t=clamp((x-a)/(b-a),0,1)
 return e+(terrace(Math.max(0,x),z)-e)*t*t*(3-2*t)
}
// 前庭と軒下の外部床。範囲外は undefined。奥の誘導路と館内は sumitomo.js 側が受け持つ。
export function ground(x,z){
 if(x<(z<3.48?edge(z):yard.east)||x>yard.west||z>yard.north)return
 if(z>corner.z1)return x<1.2?lane(x,z):terrace(x,z)
 if(x<corner.x1&&z>=0)return z>corner.z0&&x>corner.x0?lane(corner.x0,z):lane(x,z)
 if(x<left.x0&&x>=corner.x1&&z>=arm.z1-.18)return 0
 if(z>=flight[0][0]){
   if(x<right.x1)return z<flight[1][0]?flight[0][1]:0
   return z>=2?terrace(x,z):undefined
 }
 if(x>=41.02)return z>=service?terrace(x,z):undefined
 if(x>=right.x0){
   if(z>=2)return terrace(x,z)
   if(z>=-.947)return rampY(x)
 }
 return x<right.x1&&z>=0?lower:undefined
}
// 共通の地面に開ける穴の北側。sumitomoOpening の輪郭へ差し込む。
export const rim=[[16.27,-1.1],[41.02,-1.1],[41.02,service],[yard.west,service],[yard.west,yard.north],[yard.east,yard.north],[yard.east,3.48],[edge(3.48),3.48],[edge(-8),-8]]
// 芝の内側4列は元の断面を保ち、通路側の一列は舗装と頂点を合わせる。
const turfEnd=-3.3,turfZ=[0,1.2,2.4,3.3]
const turf=turfZ.map(z=>{
 const start=edge(z)+.1,span=-3.37-edge(z)
 const row=[0,.25,.5,.75].map(t=>{
   const x=start+span*t
   return V(x,lane(x,z)+.045*(1-t)+.006,z)
 })
 row.push(V(turfEnd,lane(turfEnd,z),z))
 return row
})
// 葉の根元は地盤の式から再計算せず、quad と同じ対角線 a-c で区切った面から測る。
export function turfLevel(x,z){
 const i=z<turfZ[1]?0:z<turfZ[2]?1:2
 const lo=turf[i],hi=turf[i+1],t=(z-turfZ[i])/(turfZ[i+1]-turfZ[i])
 const at=(a,b)=>a+(b-a)*t
 for(let j=0;j<4;j++){
   const a=lo[j],b=hi[j],c=hi[j+1],d=lo[j+1]
   if(j<3&&x>at(d.x,c.x))continue
   const dx=x-at(a.x,c.x)
   return at(a.y,c.y)+dx*(dx<0?(c.y-b.y)/(c.x-b.x):(d.y-a.y)/(d.x-a.x))
 }
}
export function surfaces(B){
 // 折れ線の位置を格子に含めて、歩く高さと面を一致させる。
 const patch=(xs,zs,f)=>{
   const id=zs.map(z=>xs.map(x=>B.vertex(V(x,f(x,z),z),tone,asphalt)))
   for(let j=1;j<zs.length;j++)for(let i=1;i<xs.length;i++)B.face(id[j-1][i-1],id[j-1][i],id[j][i],id[j][i-1])
 }
 const zs=[3.75,4.15,4.6,5,5.35,6.5,8,10]
 const east=[-4,-3.7,-3.399,-2.9,-2.4,-1.6,-1.22,-.82,-.42,-.235,-.05,.3,.6,.9,1.2]
 patch(east,zs,lane)
 patch([turfEnd,-2.9,-2.4,-1.6,-.82,-.42],[...turfZ,3.75],lane)
 for(let i=1;i<turf.length;i++)for(let j=0;j<4;j++){
   const lo=turf[i-1],hi=turf[i]
   B.quad(lo[j],hi[j],hi[j+1],lo[j+1],0x657036,29)
 }
 patch([-4,-3.7,-3.3],[3.3,3.75],(x,z)=>lane(x,Math.max(z,3.5)))
 patch([1.2,right.x1,8.3,10,14.5,18.3,20,24,28.5,32,36,41.02,41.62,43.4,yard.west],[5,6.5,8,10],terrace)
 patch([1.2,right.x1,8.3,10,14.5,18.3,20,24,28.5,32,36,41.02,41.62,43.4,yard.west],[3.75,5],terrace)
 patch([right.x1,8.3,10,14.5,18.3,20,24,28.5,32,36,41.02,41.62,43.4,yard.west],[2,3.75],terrace)
 patch([corner.x1,left.x0,1.2],[2.02,3.75],()=>0)
 // 壁際。スロープの上端より西は前庭と同じ勾配で続く。
 patch([right.x0,rampStart,10,14.5,rampEnd,20,24,28.5,32,36,41.02],[-1.1,0,2],rampY)
 patch([41.02,41.62,43.4,yard.west],[-1.1,0,2],terrace)
 const sweep=Array.from({length:13},(_,i)=>41.02+(yard.west-41.02)*i/12)
 patch(sweep,Array.from({length:15},(_,i)=>service-(service+1.1)*i/14),terrace)
 // 段下の床と二段。段鼻と蹴上げは別の面。
 patch([corner.x0,left.x0,right.x0],[0,arm.z0+.05],()=>lower)
 patch([left.x0,right.x0],[arm.z0+.05,flight[0][0]],()=>lower)
 const a=left.x1-.02,b=right.x0+.02
 let y=lower,z=flight[0][0]
 for(let i=0;i<2;i++){
   const [v,h]=flight[i],end=i?3.75:flight[1][0]
   B.quad(V(a,y,v),V(b,y,v),V(b,h,v),V(a,h,v),0xafa69c,concrete)
   // 段は二段とも白い打放し。上の段は幅0.17mだけ見え、そこから粗い舗装に替わる（入場映像23.14秒）。
   const lip=i?v+.17:end
   B.quad(V(a,h,v),V(b,h,v),V(b,h,lip),V(a,h,lip),0xd2cac0,concrete)
   if(i)B.quad(V(a,h,lip),V(b,h,lip),V(b,h,end),V(a,h,end),tone,asphalt)
   y=h;z=end
 }
 patch([left.x0,left.x1],[left.z1-.02,3.75],()=>0)
 patch([right.x0-.01,right.x1],[2.1,3.75],()=>0)
 // 石張りとの境の細い見切り。
 const line=(p,q,n)=>{
   for(let i=0;i<n;i++){
     const a=p.clone().lerp(q,i/n),b=p.clone().lerp(q,(i+1)/n)
     const d=b.clone().sub(a).normalize(),s=V(-d.z,0,d.x).multiplyScalar(.024)
     a.y=ground(a.x,a.z)+.004;b.y=ground(b.x,b.z)+.004
     B.quad(a.clone().add(s),b.clone().add(s),b.clone().sub(s),a.clone().sub(s),0xc7c6c2,concrete)
   }
 }
 line(V(-4,0,9.97),V(45.17,0,9.97),1)
 line(V(45.17,0,9.97),V(45.17,0,service),9)
 line(V(-4,0,9.97),V(-4,0,4.6),5)
}
// 面取りのある打放しの腰壁。上端・足元とも両端で高さを変えられる。
function parapet(B,{x0,x1,z0,z1},top,foot,bevel=.022){
 const c=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],m=[(x0+x1)/2,(z0+z1)/2]
 const inset=([x,z])=>[x+Math.sign(m[0]-x)*bevel,z+Math.sign(m[1]-z)*bevel]
 const p=(q,y)=>V(q[0],y(q[0],q[1]),q[1])
 for(let i=0;i<4;i++){
   const a=c[i],b=c[(i+1)%4],shoulder=(x,z)=>top(x,z)-bevel
   B.quad(p(a,foot),p(b,foot),p(b,shoulder),p(a,shoulder),cast,concrete,1)
   const ai=inset(a),bi=inset(b)
   B.quad(p(a,shoulder),p(b,shoulder),p(bi,top),p(ai,top),0xd7cfc4,concrete,1)
 }
 B.quad(...c.map(q=>p(inset(q),top)),0xd5cdc3,concrete,1)
}
export function walls(B){
 const low=()=>lower-.12
 parapet(B,corner,()=>.3,low)
 // 南の脚は段の袖へ向けてわずかに下がる。
 parapet(B,{...arm,x0:corner.x1-.02},x=>.3-.08*clamp((x-corner.x1)/(arm.x1-corner.x1),0,1),low)
 parapet(B,left,()=>.14,low)
 parapet(B,right,()=>.14,low)
 // スロープの北。床の線に沿って上がり、上端のすぐ西で終わる。
 const top=x=>rampY(x)+.45,cuts=[rampWall.x0,rampStart,rampEnd,rampWall.x1]
 for(let i=1;i<cuts.length;i++){
   const [a,b]=[cuts[i-1],cuts[i]],{z0,z1}=rampWall,e=.022
   const s=[[z0,-.42,0],[z0,-e,0],[z0+e,0,1],[z1-e,0,1],[z1,-e,0],[z1,-.6,0]]
   for(let j=1;j<s.length;j++){
     const [z,h]=s[j-1],[w,k]=s[j]
     const y=(x,d)=>d===-.42||d===-.6?rampY(x)-.6:top(x)+d
     B.quad(V(a,y(a,h),z),V(b,y(b,h),z),V(b,y(b,k),w),V(a,y(a,k),w),j===2||j===4?0xd7cfc4:cast,concrete,1)
   }
   for(const x of [i===1?a:null,i===cuts.length-1?b:null])if(x!==null)
     B.quad(V(x,rampY(x)-.6,z0),V(x,rampY(x)-.6,z1),V(x,top(x),z1),V(x,top(x),z0),cast,concrete,1)
 }
}
// 一本の丸パイプ。端は下へ曲げて止める。点列の角は小さい半径で丸める。
function pipe(B,points,r,mobile,color=stainless){
 const path=[points[0]]
 for(let i=1;i<points.length-1;i++){
   const p=points[i],a=points[i-1].clone().sub(p),b=points[i+1].clone().sub(p)
   const d=Math.min(.09,a.length()*.46,b.length()*.46)
   const s=p.clone().addScaledVector(a.normalize(),d),e=p.clone().addScaledVector(b.normalize(),d)
   const n=mobile?2:4
   for(let j=0;j<=n;j++){const t=j/n;path.push(s.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(p,2*t*(1-t)).addScaledVector(e,t*t))}
 }
 path.push(points.at(-1))
 for(let i=1;i<path.length;i++)B.rod(path[i-1],path[i],r,color,steel,mobile?6:9)
}
const post=(B,x,z,foot,head,mobile,color=stainless,r=.017)=>{
 B.rod(V(x,foot,z),V(x,head,z),r,color,steel,mobile?5:8)
 B.rod(V(x,foot,z),V(x,foot+.008,z),.036,0x77777a,steel,mobile?6:10)
}
export const wallRail={u:6.184,v:-.828,end:19.77}
export const eastRail={u:-3.2,north:3.86}
export function rails(B,mobile,level,gaps){
 // 段の両脇。前庭側は水平、段に沿って下がり、下の床の柱に取り付く。
 for(const x of [(left.x0+left.x1)/2,(right.x0+right.x1)/2]){
   pipe(B,[V(x,.52,3.43),V(x,.73,3.43),V(x,.73,2.69),V(x,.45,2.18),V(x,.45,1.75),V(x,lower,1.75)],.019,mobile)
   for(const [z,h]of [[3.29,.725],[2.92,.725],[2.33,.53]])post(B,x,z,.14,h,mobile)
 }
 // スロープの北側。腰壁の内側の床に柱を立てる（入場映像20.94・23.14秒）。床から0.80m。
 const ramp=(x,h)=>V(x,rampY(x)+h,1.72)
 pipe(B,[ramp(6.62,.56),ramp(6.62,.8),ramp(rampStart,.8),ramp(rampEnd,.8),ramp(19.6,.8),ramp(19.6,.56)],.019,mobile)
 for(let i=0;i<14;i++){const x=6.72+i*.985;post(B,x,1.72,rampY(x),rampY(x)+.79,mobile)}
 // 壁際。点群の柱列と同じ間隔。
 const inner=(x,h)=>V(x,rampY(x)+h,wallRail.v)
 pipe(B,[inner(wallRail.u-.09,.57),inner(wallRail.u-.09,.83),inner(rampStart,.83),inner(rampEnd,.83),inner(wallRail.end,.83),inner(wallRail.end,.57)],.019,mobile,0x76605a)
 for(let i=0;i<14;i++){const x=wallRail.u+.97*i+.04;post(B,x,wallRail.v,rampY(x),rampY(x)+.82,mobile)}
 // 芝との境の一段の柵。細い柱を約0.93mごとに立て、笠木の北端だけ下へ折る。
 const u=eastRail.u,h=.68
 const line=(p,q,bend)=>{
   const n=Math.max(1,Math.round(p.distanceTo(q)/.93)),at=t=>{const a=p.clone().lerp(q,t);a.y=level(a.x,a.z);return a}
   const marks=[]
   for(let i=0;i<=n;i++){const a=at(i/n);marks.push(a.clone().setY(a.y+h));B.rod(a,a.clone().setY(a.y+h-.01),.0145,0xb4b5b3,steel,mobile?4:7)}
   for(let i=1;i<marks.length;i++)B.rod(marks[i-1],marks[i],.019,0x6f6a66,steel,mobile?6:9)
   if(bend){
     const a=marks[0],d=p.clone().sub(q).setY(0).normalize()
     pipe(B,[a,a.clone().addScaledVector(d,.17),a.clone().addScaledVector(d,.17).setY(a.y-.24)],.019,mobile,0x6f6a66)
   }
 }
 for(const [a,b,bend]of gaps(u,eastRail.north-.17))line(a,b,bend)
}
// 屋外用の筒形の投光器。壁や軒へ向け、足元の小さな受けに立てる。
function flood(B,x,z,y,dir,mobile,stand=.2){
 const p=V(x,y,z),head=p.clone().setY(y+stand+.04),n=mobile?7:12
 const d=V(...dir).normalize(),b=head.clone().addScaledVector(d,-.11),f=head.clone().addScaledVector(d,.13)
 B.box(x,y+.012,z,.12,.024,.12,0x5d5c59,steel)
 B.rod(p,p.clone().setY(y+stand),.016,0xb8b7b1,steel,mobile?5:8)
 B.rod(b,f,.056,0xd9d8d3,steel,n)
 B.rod(f,f.clone().addScaledVector(d,.004),.05,0x36383c,steel,n)
}
function cable(B,points,mobile){
 const curve=new T.CatmullRomCurve3(points.map(p=>V(...p))),n=(mobile?3:7)*(points.length-1)
 const p=curve.getPoints(n)
 for(let i=1;i<p.length;i++)B.rod(p[i-1],p[i],.008,0x1d1e20,0,mobile?3:5)
}
export function equipment(B,mobile,level){
 // 腰壁の内側。協会実写137・162に写る投光器・配線・小箱。
 flood(B,.12,2.93,0,[.35,.72,-.75],mobile,.3)
 cable(B,[[.12,.02,2.93],[.24,.01,2.75],[.42,.01,2.6],[.61,.01,2.52],[.43,.02,2.41],[.7,.01,2.44],[.56,.02,2.31]],mobile)
 B.box(.52,.07,2.29,.09,.1,.07,0xe9e8e3)
 for(const [x,d]of [[10,.31],[13.7,.3]]){
   // 腰壁の街路側に黒い受けを付け、天端の上に筒を出して壁と軒を照らす。
   const y=ground(x,2.5),top=rampY(x)+.45
   B.box(x,top-.12,2.2,.07,.24,.045,0x2b2b2d,steel)
   flood(B,x,2.13,top,[0,.62,-.8],mobile,.13)
   B.box(x+d,y+.055,2.36,.1,.11,.07,0xe9e8e3)
 }
 cable(B,[[6.62,.01,2.5],[6.9,.01,2.42],[6.72,.01,2.33],[7.2,.012,2.36],[8.4,.01,2.33],[10,ground(10,2.35)+.008,2.35],[11.8,ground(11.8,2.33)+.008,2.33],[13.7,ground(13.7,2.35)+.008,2.35]],mobile)
 // 芝の上から東の壁と軒へ向く列。
 for(const [x,z]of [[-3.67,2.9],[-3.95,-3.4],[-4,-4.85],[-4.15,-6.9]])flood(B,x,z,level(x,z),[.55,.8,-.05],mobile,.17)
}
// 点字の鋲。並びと列数は実写で読める範囲。
export function studs(B,mobile){
 const dot=(x,z)=>{
   const y=ground(x,z)
   if(mobile){const p=V(x,y+.005,z),a=V(.0145,0,0),b=V(0,0,.0145);B.quad(p.clone().add(a),p.clone().add(b),p.clone().sub(a),p.clone().sub(b),0x5c5955,6)}
   else B.rod(V(x,y,z),V(x,y+.006,z),.0145,0x5c5955,6,6,.0105)
 }
 const field=(x0,x1,z0,rows,step=.0575)=>{for(let x=x0;x<=x1;x+=step)for(let i=0;i<rows;i++)dot(x,z0+i*step)}
 field(1.5,5.9,3.27,5)
 field(1.42,5.95,1.57,5)
 field(-2.6,-1.15,4.27,5)
 field(-3.72,-3.52,4.12,6)
 // 段下の排水格子。
 // 入場映像23.14・24.23秒。銀色の格子の板に細い明るい線が二本通り、床との境に白い縁が付く。
 B.box((left.x1+right.x0)/2,lower+.002,1.985,right.x0-left.x1,.006,.2,0xa9adb0,steel)
 for(const [z,w]of [[2.025,.009],[1.955,.009]])B.box((left.x1+right.x0)/2,lower+.006,z,right.x0-left.x1,.005,w,0xf0efeb)
 B.box((left.x1+right.x0)/2,lower+.005,1.888,right.x0-left.x1,.008,.02,0xe9e6df)
 // 案内板の脇の溝蓋。四本の細い溝が誘導路を横切る向き。
 const lid=[[-3.43,3.95],[-3,4.17],[-2.98,4.53],[-3.45,4.5]].map(([x,z])=>V(x,ground(x,z)+.005,z))
 B.quad(...lid,0x7f8285,steel)
 for(let i=0;i<4;i++){
   const t=(i+.5)/4,p=lid[0].clone().lerp(lid[3],t),q=lid[1].clone().lerp(lid[2],t),w=lid[3].clone().sub(lid[0]).normalize().multiplyScalar(.014)
   p.y+=.002;q.y+=.002
   B.quad(p.clone().sub(w),q.clone().sub(w),q.clone().add(w),p.clone().add(w),0x303236,steel)
 }
 // 段の西の点検蓋。
 const y=ground(6.5,4.5)+.003
 B.quad(V(6.22,y,4.25),V(6.78,y,4.25),V(6.78,y,4.74),V(6.22,y,4.74),0x7d8184,asphalt)
 for(const [x,z,w,d]of [[6.5,4.25,.56,.012],[6.5,4.74,.56,.012],[6.22,4.495,.012,.49],[6.78,4.495,.012,.49]])B.box(x,y+.001,z,w,.003,d,0x55585b,steel)
}
// 芝の外側の白い縁石。約1.05mごとの継ぎと天端の面取り。北端は案内板の台へ寄せて終わる。
export function kerb(B,low,high){
 const end=3.47,start=-27.4,n=Math.round((end-start)/1.05)
 const section=z=>{const x=edge(z),y=.11;return [[x,-.12],[x,y-.03],[x+.03,y],[x+.13,y],[x+.16,y-.03],[x+.16,-.2]]}
 for(let i=0;i<n;i++){
   // 東の扉へ渡る舗装の所では縁石が切れる。
   let a=start+(end-start)*i/n+.004,b=start+(end-start)*(i+1)/n-.004
   if(a>=low&&b<=high)continue
   if(a<low&&b>low)b=low-.001
   if(a<high&&b>high)a=high+.001
   if(b-a<.004)continue
   const p=section(a),q=section(b)
   const shade=[0xdcd8d0,0xd5d1c8,0xe0dcd5][i*7%3]
   for(let j=1;j<p.length;j++)B.quad(V(p[j-1][0],p[j-1][1],a),V(q[j-1][0],q[j-1][1],b),V(q[j][0],q[j][1],b),V(p[j][0],p[j][1],a),shade,concrete,1)
   for(const [s,z]of [[p,a],[q,b]]){
     B.quad(V(...s[0],z),V(...s[1],z),V(...s[4],z),V(...s[5],z),shade,concrete,.9)
     B.quad(V(...s[1],z),V(...s[2],z),V(...s[3],z),V(...s[4],z),shade,concrete,.9)
   }
 }
}
// 独立した案内板。協会162（北東側）と137（北西側）で見える幅がほぼ同じなので、建物と平行に街路を向く。幅0.50m、高さ1.55m。
export const board={x:-3.6,z:3.6,u:V(1,0,0),n:V(0,0,1),y:.045}
export function signpost(B,mark){
 const {u,n}=board,at=(s,y,d=0)=>V(board.x+s*u.x+d*n.x,board.y+y,board.z+s*u.z+d*n.z)
 // 白い台座は石張りとの境に沿う不整形。
 const slab=[[-.39,-.2],[-.31,.245],[.17,.4],[.36,.12],[.36,-.25]].map(([s,d])=>at(s,0,d))
 B.quad(slab[0],slab[1],slab[2],slab[3],0xdfdcd6,concrete,1)
 B.idx.push(...[0,3,4].map(i=>B.vertex(slab[i],0xdfdcd6,concrete)))
 for(let i=0;i<5;i++){const a=slab[i],b=slab[(i+1)%5];B.quad(a,b,b.clone().setY(-.3),a.clone().setY(-.3),0xcfccc5,concrete,1)}
 // 白木の芯。足元の中央は薄く切り欠き、黒い面材の下端は左下で折れて右上へ上がる。
 const w=.25,h=1.555,t=.09
 const wood=(s0,s1,y0,y1)=>B.block(at((s0+s1)/2,(y0+y1)/2,-t/2),u.clone().multiplyScalar(s1-s0),V(0,y1-y0,0),n.clone().multiplyScalar(t),0xddbf9f,34,1)
 wood(-w,w,.055,h-.004)
 wood(-w,.014,0,.055);wood(.17,w,0,.055)
 const skin=[[-w+.012,h],[w+.002,h],[w+.002,.47],[-.113,.142],[-w+.012,.21]]
 for(const [d,r]of [[.006,1],[-t-.006,-1]]){
   const p=skin.map(([s,y])=>at(s*r,y,d))
   B.quad(p[0],p[1],p[2],p[3],0x2e2c33,steel)
   B.idx.push(...[0,3,4].map(i=>B.vertex(p[i],0x2e2c33,steel)))
   for(let i=0;i<5;i++){const a=p[i],b=p[(i+1)%5],k=n.clone().multiplyScalar(-r*.006);B.quad(a,b,b.clone().add(k),a.clone().add(k),0x3b383d,steel)}
 }
 // 表面の図と文字は近くで入口専用の印刷面を作る。
 mark(at,u,n)
}
const inside=({x0,x1,z0,z1},x,z,r)=>x>x0-r&&x<x1+r&&z>z0-r&&z<z1+r
// 腰壁・手すり・設備との当たり。余白は歩く人の半径の下限。
export function obstructed(x,z){
 const r=.2
 if(inside(corner,x,z,r)||inside(arm,x,z,r)||inside(left,x,z,r)||inside(right,x,z,r)||inside(rampWall,x,z,r))return true
 // 段の袖の手すりは段下の柱まで続く。
 if(z>1.65&&z<2&&(Math.abs(x-1.15)<.22||Math.abs(x-6.22)<.22))return true
 if(x>wallRail.u-.32&&x<wallRail.end+.2&&z<wallRail.v+.23&&z>-.95)return true
 if(z>-.95&&z<-.72&&x>6.2&&x<41.1)return true
 // 腰壁に囲まれた投光器の場所へは入れない。
 if(x>corner.x1&&x<left.x0&&z>arm.z1&&z<3.2)return true
 if(z<4&&z>-9.717&&x>edge(z)-.18&&x<eastRail.u+.2)return true
 const s=clamp((x+3.3585)*1.165-(z-4.041)*1.216,0,1)
 if((x+3.3585-.412*s)**2+(z-4.041+.429*s)**2<.247**2)return true
 return Math.abs((x-board.x)*board.u.x+(z-board.z)*board.u.z)<.42&&Math.abs((x-board.x)*board.n.x+(z-board.z)*board.n.z)<.3
}
