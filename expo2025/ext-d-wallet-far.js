// デジタルウォレットパークの離れて見る形。近くの形（hall-c06*.js）は棟4の近景と一緒にしか出ないため、
// 150m（携帯は88m）より離れるか、近くに読み込む棟が多いと、白いテント2棟、木の床、小さな天幕が消えて灰色の床だけになっていた。
// 位置、寸法、色は近くの形と同じ値。位置は大阪市の2025年の空中写真とも合う。
import * as T from './lib/three.module.min.js'
import {deckLevel as D,west,westEnd,rest} from './hall-c06-floor.js'
const frame=(x,z,a)=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);return {at:(u,y,v)=>[x+u*c-v*s,y,z+u*s+v*c],inside:(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]}}
const F=frame(95.55,-257.62,9.2),R=frame(95.08,-234.85,18.7)
const cream=[.985,.975,.945],gable=[.71,.735,.74],alu=[.70,.715,.72],plank=[.80,.575,.395],side=[.66,.47,.33],white=[.965,.965,.96],wood=[.90,.735,.54],turf=[.44,.50,.28]
let shared
function shape(){
 if(shared)return shared
 const P=[],N=[],C=[]
 // 面は裏からも見えるので、向きを変えて両面を置く
 const face=(f,q,t,both=true)=>{
  const p=q.map(e=>f.at(...e)),a=p[0],b=p[1],c=p[2],u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l)
  for(let i=1;i<p.length-1;i++)for(const [tri,s]of [[[a,p[i],p[i+1]],1],[[a,p[i+1],p[i]],-1]]){if(s<0&&!both)continue;for(const v of tri){P.push(...v);N.push(...n.map(e=>e*s));C.push(...t)}}
 }
 const box=(f,u0,u1,y0,y1,v0,v1,t)=>{
  for(const q of [[[u0,y1,v0],[u0,y1,v1],[u1,y1,v1],[u1,y1,v0]],[[u0,y0,v0],[u0,y1,v0],[u1,y1,v0],[u1,y0,v0]],[[u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1]],[[u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0]],[[u1,y0,v0],[u1,y1,v0],[u1,y1,v1],[u1,y0,v1]]])face(f,q,t,false)}
 // 切妻のテント。妻の幕は下端がまっすぐ
 const tent=(f,bays,base,bottom)=>{
  const half=4.95,o=half+.26,E=3.40,T0=5.135,k=(5.10-E)/half,low=T0-o*k,end=bays*5
  for(const s of [-1,1]){
   face(f,s>0?[[0,T0,-.13],[0,T0,end+.13],[o,low,end+.13],[o,low,-.13]]:[[0,T0,-.13],[-o,low,-.13],[-o,low,end+.13],[0,T0,end+.13]],cream)
   face(f,[[s*o,low,-.13],[s*o,low,end+.13],[s*o,low-.24,end+.13],[s*o,low-.24,-.13]],cream)
   for(let i=0;i<=bays;i++){const v=i*5;box(f,s*half-.09,s*half+.09,base,E,v-.07,v+.07,alu)}
  }
  for(const [v,b]of [[-.13,bottom],[end+.13,3.05]])face(f,[[-o,b,v],[o,b,v],[o,low,v],[0,T0,v],[-o,low,v]],gable)
 }
 tent(F,2,0,3);tent(R,4,D,3.05)
 for(const v of [0,10])box(F,-.06,.06,0,4.9,v-.06,v+.06,alu)
 // 人工芝、木の床、床の立ち上がり、西の手すり
 const flat=(f,q,y,t)=>face(f,q.map(([u,v])=>[u,y,v]).reverse(),t,false)
 flat(F,[[-5.25,-4.8],[4.98,-4.8],[4.98,9.12],[-5.25,9.12]],.06,turf)
 const toF=(u,v)=>{const p=R.at(u,0,v);return F.inside(p[0],p[2])},ne=[8.12,23.37],nw=toF(-4.95,0),sw=toF(-4.95,20.1),se=toF(4.95,20.1),kw=toF(rest.u[0],rest.v[0]),ke=toF(rest.u[1],rest.v[0]),kn=toF(rest.u[0],22.88)
 for(const q of [[[2.23,-.55],[5.6,-.55],[5.6,10.95],[2.23,10.95]],[[west(10),10],[2.23,10],[2.23,20.6],[west(20.6),20.6]],[[west(20.6),20.6],[8.98,20.6],ne,nw,[west(nw[1]),nw[1]]],[[west(nw[1]),nw[1]],nw,kw,kn,[west(westEnd),westEnd]],[nw,ne,se,sw],[sw,se,ke,kw]])flat(F,q,D,plank)
 const skirt=(a,b)=>face(F,[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],D,b[1]],[a[0],D,a[1]]],side)
 skirt([2.23,-.55],[2.23,10]);skirt([west(10),10],[2.23,10]);skirt([west(10),10],[west(westEnd),westEnd]);skirt([2.23,-.55],[5.6,-.55]);skirt([8.98,20.4],ne);skirt(ne,se);skirt(se,ke)
 for(const [h,g]of [[1.05,.1],[.62,.05],[.12,.05]])face(F,[[west(10),D+h,10],[west(westEnd),D+h,westEnd],[west(westEnd),D+h-g,westEnd],[west(10),D+h-g,10]],wood)
 for(let v=10;v<westEnd;v+=1.1)box(F,west(v)-.035,west(v)+.035,D,D+1.03,v-.035,v+.035,wood)
 // 四角錐の小さな天幕（床の西に3張、北の通り側に1張）
 for(const [u,v,s,b,e,p]of [[-.12,13.02,2.96,D,D+2.12,D+2.95],[-.12,16.05,2.96,D,D+2.12,D+2.95],[-.12,19.08,2.96,D,D+2.12,D+2.95],[4.42,-3.62,2.05,0,2.28,2.92]]){
  const h=s/2+.03,c=[[u-h,v-h],[u+h,v-h],[u+h,v+h],[u-h,v+h]]
  for(let i=0;i<4;i++){const a=c[i],q=c[(i+1)%4];face(F,[[q[0],e,q[1]],[a[0],e,a[1]],[u,p,v]],white);face(F,[[a[0],e,a[1]],[q[0],e,q[1]],[q[0],e-.24,q[1]],[a[0],e-.24,a[1]]],white);box(F,a[0]-.03,a[0]+.03,b,e,a[1]-.03,a[1]+.03,alu)}
 }
 // 西のフィルムの大枠、館名の柵、フィルムの像、溝蓋の帯（近い形は ext-d-wallet-front.js）
 {
  const grey=[.52,.50,.52],pale=[.98,.95,.94],hue=[[.46,.36,.32],[.29,.39,.39],[.46,.47,.32]]
  for(const [a,b]of [[.05,.33],[1.30,1.50],[2.50,2.70]])box(F,-5.35,-5.25,a,b,.2,10.7,grey)
  for(let i=0;i<=4;i++){const c=.2+i*2.625;box(F,-5.35,-5.25,.33,2.50,c-(i?.16:0),c+(i<4?.2:0),grey)}
  for(let i=0;i<4;i++)for(const [a,b]of [[.38,1.24],[1.55,2.44]])for(let j=0;j<3;j++){const p=.47+i*2.625+j*.71;face(F,[[-5.3,a,p],[-5.3,a,p+.71],[-5.3,b,p+.71],[-5.3,b,p]],hue[(i+j)%3])}
  face(F,[[-6.35,.1,-3.5],[-6.35,.1,13.5],[-6.35,.79,13.5],[-6.35,.79,-3.5]],pale);face(F,[[-3.44,.1,-5.95],[-.48,.1,-5.95],[-.48,.79,-5.95],[-3.44,.79,-5.95]],pale)
  flat(F,[[-6.2,-5.7],[5,-5.7],[5,-5.24],[-6.2,-5.24]],.012,[.06,.06,.065]);flat(F,[[-6.2,-5.24],[5,-5.24],[5,-4.8],[-6.2,-4.8]],.014,[.42,.41,.39])
  const u=-4.92,v=-4.72;box(F,u-.14,u+.14,.2,3.18,v-.14,v+.14,grey);box(F,u-1.2,u+1.2,0,.2,v-1.2,v+1.2,grey)
  for(let q=0;q<4;q++){const a=Math.PI/4+q*Math.PI/2,c=Math.cos(a),s=Math.sin(a);for(const y of [.62,1.22,1.86,2.50])face(F,[[u+c*.84,y-.24,v+s*.84],[u+c*1.75,y-.24,v+s*1.75],[u+c*1.75,y+.24,v+s*1.75],[u+c*.84,y+.24,v+s*.84]],[.13,.24,.33])}
 }
 const g=new T.BufferGeometry();for(const [k,v]of [['position',P],['normal',N],['color',C]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeBoundingSphere();return shared=g
}
let mat
// 棟4の軽い形と、外形だけの近景に付ける。近くの形が出ると一緒に隠れる
export function walletFar(meshes,light,keep=false){
 const o=meshes?.find(m=>m.isMesh&&m.geometry);if(!o||meshes.some(m=>m.getObjectByName?.('デジタルウォレットパーク・遠景')))return
 mat??=light.material(0,null,[1,1,1],true)
 const m=new T.Mesh(keep?shape():shape().clone(),keep?mat:light.material(0,null,[1,1,1],true));m.name='デジタルウォレットパーク・遠景';m.castShadow=m.receiveShadow=true;o.add(m)
}
