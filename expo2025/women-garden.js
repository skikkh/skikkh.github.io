// E09。日本建築総合試験所 No.011 図3・4、06OC95990Dの南面。
// 10cm方眼、15cm層。各列は手前の歩道と芝・敷材の高さ。株は群落の代表点。
// 樹種・個々の小枝、落葉、石粒、芝の密度や色の揺れは描画近似。
import * as T from './lib/three.module.min.js'
const bank='DhAQEBAPDw4ODg4ODhAQEBAPDw4ODg4ODRAQEBAQEBAPDw4ODRAQEA8PDg4ODg4NDRAQEA8ODg4NDQ0NDRAQEA8PDg4NDQ0NDRAQEBAPDw4NDQ0NDRAQEBAPDg4NDQ0NDRAQEBAPDg4NDQ0NDRAQEBAPDg4NDQ0NDRAQEA8PDg4NDQ0NDBAQEA8PDg4NDQ0MDBAQEA8ODg4MDAwMDBAQDw4ODQwMDAwMDBAQDw8ODQ0NDQwMDBAQEA8PDg0NDAwMDBAQEA8PDg0MDAwMCxAQEA8ODg0MDAwLCxAQEA8ODg0MDAsLCxAQDw8ODg0MDAsLCxAQDw8ODg0MDAsLCxAQEA8ODg0MCwsLChAQEA8ODg0MCwsKChAQEA8PDg0MCwsKChAQEA8PDg0MCwsKChAQEA8ODg0MCwoKChAQEA8ODQ0MCwoKChAQEA8ODQ0LCwoKCRAQEA8ODQwLCwoJCRAQEA8ODQwLCgoJCRAQEA8ODQwLCgoJCRAQEA8ODQwLCgoJCRAQEA8ODQwLCwsJCRAQEA8ODQ0MCwsJCBAQEA8ODQ0MCwsICBAQEA8ODQ0MCwsICBAQEA8ODQwLCwoICBAQEA8ODQwLCwoICBAQEA8ODQwLCwoICBAQEA8ODQwLCwoICBAQEA8ODQwLCgoICBAQEA8ODQwLCgoICBAQEA8ODQwLCgoIBxAQDw8ODQwLCgoHBxAQDw8ODQwLCgoHBxAQDw8ODQwLCgoHBxAQDw8ODQwLCgoHBxAQDw8ODQwLCgkHBxAQDw8ODQwLCgkHBxAQDw8ODQwLCgkHBxAQDw8ODQwLCgkHBhAQDw8ODQwLCgkGBhAQDw8ODQwLCgkGBhAQDw8ODQwLCgkGBhAQDw8ODQwKCgkGBhAQEA8ODQsKCgkGBhAQEA8ODQsKCgkG'
const stock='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'
const tau=2*Math.PI,C=Math.cos,S=Math.sin
const zones=[[364.94,376.8],[379.24,422.04]]
const localZ=(x,z)=>z+.00467*(x-380)
const globalZ=(x,v)=>v-.00467*(x-380)
const stems=[[368.97,28.63,2.7,0.04,-0.06],[373.28,28.95,2.7,-0.02,0.0],[409.26,29.14,2.1,-0.08,0.09],[420.69,28.58,2.1,0.0,-0.04],[408.47,29.19,1.95,-0.05,-0.05],[394.22,29.07,1.95,0.02,-0.01],[395.03,29.09,2.1,0.03,0.18],[382.21,28.89,1.5,0.1,-0.03],[418.14,28.98,1.5,-0.04,0.07],[415.86,28.75,1.5,0.09,-0.14],[396.64,28.78,1.35,-0.2,0.17]]
const az=[28.78,29.27,29.55,29.81,30.04,30.26,30.49,30.73,30.92,31.1,31.3]
const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
const mix=(a,b,t)=>a+(b-a)*t
function source(s){
 const raw=atob(s)
 const get=i=>raw.charCodeAt(i)
 get.size=raw.length
 return get
}
function field(base){
 const T=source(bank)
 function row(i,k){return T((i<379?i-365:i-366)*12+k)}
 // 06OC95990Dの各断面を街路の縦断に載せる。芝と敷材の比高は保つ。
 function heightAt(x,v){
  const a=x<378?365:379,b=x<378?377:422
  const t=limit(x,a,b),u=Math.min(Math.floor(t),b-1)
  function sample(k){
   const interp=i=>.6*row(i,k)+.2*(row(Math.max(i-1,a),k)+row(Math.min(i+1,b),k))
   return mix(interp(u),interp(u+1),t-u)
  }
  let j=1
  while(j<az.length-1&&v>az[j])j++
  const f=limit((v-az[j-1])/(az[j]-az[j-1]),0,1)
  const floor=sample(0)
  const smooth=k=>k===11?floor:k<=2?sample(k):.5*sample(k)+.25*(sample(k-1)+sample(k===10?0:k+1))
  const layer=mix(smooth(j),smooth(j+1),f)
  const fraction=limit((v-29.34)/(31.3-29.34),0,1)
  const line=mix(16,floor,fraction)
  const descent=mix(layer,line,.52*limit((v-29.3)/1.52,0,1))
  return base(x)+.15*Math.max(0,descent-floor)+.006+.014*limit((31.3-v)/.31,0,1)
 }
 return heightAt
}
export function womenSouthBed(x,z){
 if(x<364.94||x>422.04||x>376.80&&x<379.24||clearance(x,z)<0)return false
 const v=localZ(x,z)
 return v>=27.82&&v<31.15
}
function seed(first){
 let i=first
 return ()=>((i=Math.imul(i,1664525)+1013904223|0)>>>0)/4294967296
}
function section(){
 const pos=[],colors=[],idx=[]
 function v(x,y,z,c,s=1){
  pos.push(x,y,z)
  for(let j=16;j>=0;j-=8)colors.push(limit(Math.round((c>>j&255)*s),0,255))
  return pos.length/3-1
 }
 function quad(a,b,c,d){idx.push(a,b,c,a,c,d)}
 function geo(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  g.setIndex(idx)
  return g
 }
 return {v,quad,geo,idx}
}
// 水盤側から芝、外側に向く砂利、横断、砂利、芝。GR断面と会期の外観に沿う。
function finishAt(x,z){
 const turn=limit((x-364.96-.79*limit((z-30.14)/.86,0,1))/.88,0,1)
 const green=limit((z-29.31+.048*S(2.8*x))/.51,0,1)*Math.max(1-turn,limit((x-380.41)/1.72,0,1))
 const gravel=limit((z-30.01+.127*S(x*1.76))/.48,0,1)*turn*limit((381.66-x)/.98,0,1)
 return [green,gravel]
}
// 測量輪郭W-P1南と西庭植樹床の東縁。正値は南通路の植込み側。
// 曲がり目の前後は面を分ける。通路の座標にある上層の反射を地面の幹として複製しない。
const southOfPool=(x,z)=>z-30.318+.047/17.921*(x-367.088)
const eastOfBed=(x,z)=>x-366.333
const eastOfTurn=(x,z)=>(x-366.333-.758/1.016*(z-29.3))*.801
function clearance(x,z){
 if(x>378)return x-379.24
 return Math.min(376.8-x,Math.max(southOfPool(x,z),Math.min(eastOfBed(x,z),eastOfTurn(x,z))))
}
function cutBeds(g,base){
 const p=g.attributes.position.array,col=g.attributes.color.array,idx=g.index.array
 const P=Array.from(p),C=Array.from(col),J=[]
 function height(fn,i){return fn(P[i*3],P[3*i+2])}
 function trim(row,fn,s=1){
  const result=[]
  for(let i=0;i<row.length;i++){
   const a=row[i],b=row[(i+1)%row.length],x=height(fn,a)*s,y=height(fn,b)*s
   if(x>=0)result.push(a)
   if(x*y>=0)continue
   const t=x/(x-y),j=P.length/3
   for(let k=0;k<3;k++){
    P.push(mix(P[3*a+k],P[3*b+k],t))
    C.push(Math.round(mix(C[3*a+k],C[3*b+k],t)))
   }
   result.push(j)
  }
  return result
 }
 function emit(row){
  for(let j=2;j<row.length;j++)J.push(row[0],row[j-1],row[j])
  // 庭の輪郭を切った箇所だけ同じ接点から土の側面を下ろす。
  for(let i=0;i<row.length;i++){
   const a=row[i],b=row[(i+1)%row.length]
   if(P[3*a+1]<=base(P[3*a])||P[3*b+1]<=base(P[3*b])||Math.abs(height(clearance,a))>.00002||Math.abs(height(clearance,b))>.00002)continue
   if(Math.hypot(P[3*a]-P[3*b],P[3*a+2]-P[3*b+2])<.0001)continue
   const q=P.length/3
   for(const j of [a,b]){P.push(P[j*3],base(P[j*3])-.014,P[j*3+2]);C.push(53,43,31)}
   J.push(a,b,q,q,b,q+1)
  }
 }
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2]
  if(Math.min(p[a*3],p[b*3],p[c*3])>=367.11){J.push(a,b,c);continue}
  const face=[a,b,c]
  emit(trim(face,southOfPool))
  emit(trim(trim(trim(face,southOfPool,-1),eastOfBed),eastOfTurn))
 }
 // 未参照の切断前頂点は座標・色とも配信しない。
 const ids=new Int32Array(P.length/3),out=[],rgb=[]
 const map=j=>{
  if(!ids[j]){
   for(let k=0;k<3;k++){out.push(P[3*j+k]);rgb.push(C[3*j+k])}
   ids[j]=out.length/3
  }
  return ids[j]-1
 }
 const indices=J.map(map)
 g.setAttribute('position',new T.Float32BufferAttribute(out,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
 g.setIndex(indices);g.computeBoundingSphere()
 return g
}

// 06OC95990C/D の水盤南。高低差は15cm層からの補間。東端は南樹床の同じ断面に接続。
const poolX=[350.5,351,352,353,354,355,356,357,358,359,360,361,362,363,364,364.94]
const turfLevel=[2,19,42,60,49,27,19,38,36,78,52,33,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,15,15,15,15,15,15,49,49,49,49,49,44,83,83,82,83,104,0,117,117,182,89,11,0,150,150,150,21,0,0,182,182,176,33,32,32,214,214,177,65,64,63,246,246,234,96,95,57,278,278,277,130,127,67,301,301,299,156,150,83]
const poolZ=(x,j)=>j?globalZ(x,az[j+4]):30.31803-.047/17.921*(x-367.088)
let turf
function poolPoint(i,j,base){
 const x=poolX[i],z=poolZ(x,j)
 if(i===15){
  turf??=field(()=>0)
  return base(x)+turf(x,localZ(x,z))
 }
 return base(x)+.006+(j===6?0:.001*turfLevel[i*6+j])
}
// 沿道3本の根・芝・木陰の接地を描画面と同じ対角線で補間する。
export function womenPoolLevel(x,z,base){
 if(x<350.5||x>=364.94||z<poolZ(x,0)||z>poolZ(x,6))return
 const i=limit(Math.floor(x)-350,0,14),a=poolX[i],b=poolX[i+1],u=(x-a)/(b-a)
 let j=1
 while(j<6&&z>poolZ(x,j))j++
 const t=poolZ(a,j-1),s=poolZ(b,j-1),p=poolZ(a,j),q=poolZ(b,j)
 const dz=z-mix(t,s,u)
 const y=poolPoint(i,j-1,base),Y=poolPoint(i+1,j,base)
 return dz<=(q-s)*u?mix(y,poolPoint(i+1,j-1,base),u)+(Y-poolPoint(i+1,j-1,base))*dz/(q-s):
  mix(poolPoint(i,j,base),Y,u)+(y-poolPoint(i,j,base))*(mix(p,q,u)-z)/(p-t)
}
function waterEdge(v,quad,base){
 let prior
 for(let i=0;i<poolX.length;i++){
  const x=poolX[i],edge=[]
  for(let j=0;j<=6;j++){
   const z=poolZ(x,j),h=poolPoint(i,j,base)
   edge.push(v(x,h,z,j===0?0x38331e:0x394e23,.98+.069*S(i*31+j*2.2)))
   if(i&&j)quad(prior[j-1],edge[j-1],edge[j],prior[j])
  }
  edge.push(v(x,base(x)-.051,poolZ(x,6),0x403021),v(x,base(x)-.051,poolZ(x,0),0x403021))
  if(i){
   quad(prior[6],edge[6],edge[7],prior[7])
   quad(prior[8],edge[8],edge[0],prior[0])
  }
  prior=edge
 }
}
// 旧20cm植樹床上の2つの島だけが別の床より上に残る。乱数を消費した後、同じ南の床に属する旧草のみを退ける。
export function womenBedOverlap(cells,key){
 // 679-0、06OC95990C。案内前の芝を既存の被覆面と同じ高さでつなぐ。
 const green=atob('SQ0PSg0SShoaSw4SSxcXSxkaTA4TTBYbTQ4bTg0bTwwcUAwcUQwcUgsdUwsdVAseVQseVgseVwsfWAsfWQsgWgsgWwsgXAsgXQwgXg4gXw4gYB4f')
 for(const u of [42,43]){
  const t=cells.get(key(u,3))
  if(!t?.interior||t.monaco||t.local||t.guide||t.school||t.shadowOnly)continue
  const original=t.data.slice(),lawn=new Uint8Array(1600)
  for(let k=0;k<green.length;k+=3){
   const v=60+green.charCodeAt(k)-t.z*5
   const first=1690+green.charCodeAt(k+1)-t.x*5,last=1690+green.charCodeAt(k+2)-t.x*5
   for(let i=Math.max(0,first);i<=Math.min(39,last);i++){
    const j=i+40*v
    if(t.interior[j]===2)continue
    lawn[j]=1
    t.data[4*j]=255
    t.data[4*j+1]=0
   }
  }
  // 地被だけを刈り込み、植込みとの境を保つ。乱数は変更前の並びで消費する。
  t.monaco=(sample,ground,low)=>{
   const rows=sample({...t,data:original,monaco:null},ground)
   for(let i=0;i<rows.length;i+=9){
    const x=rows[i],z=rows[i+2],u=Math.round((x-t.x)*5),v=Math.round((z-t.z)*5)
    if(u<0||u>=40||v<0||v>=40||!lawn[u+40*v])continue
    rows[i+3]=Math.min(rows[i+3],.075)
    rows[i+4]=Math.min(rows[i+4],.039)
    rows[i+8]=low?2:0
   }
   return rows
  }
 }
 for(let u=43;u<=52;u++){
  const t=cells.get(key(u,3))
  if(!t||t.shadowOnly)continue
  if(u===45||u===48){
   for(let i=0;i<1600;i++){
    if(!t.data[4*i+2])continue
    const x=t.x+(i%40)/5,z=t.z+Math.floor(i/40)/5
    if((x>=365.4&&x<=366.8&&z>=30.4&&z<=30.8)||(x>=384.8&&x<=385.2&&z>=30&&z<=30.2))t.data[4*i+2]=0
   }
  }
  const existing=t.bankLimit
  t.bankLimit=rows=>{
   if(existing)rows=existing(rows)
   let n=0
   for(let j=0;j<rows.length;j+=9){
    const x=rows[j],z=rows[j+2]
    // W-P1の三辺。旧格子の揺らぎで水面・縁石内に落ちた中心のみを除く。
    if(x>=349.167&&x<=367.088&&z<=30.316-.047/17.921*(x-367.088)&&
       z>=21.337+(x-358.118)*8.979/8.97&&z>=21.337-(x-358.118)*9.026/8.951)continue
    if(womenSouthBed(x,z)||x>=364.94&&x<=422.04&&(x<=376.8||x>=379.24)&&localZ(x,z)>=31.15&&localZ(x,z)<31.3)continue
    if(n!==j)for(let k=0;k<9;k++)rows[n+k]=rows[j+k]
    n+=9
   }
   return n===rows.length?rows:rows.slice(0,n)
  }
 }
}

function slope(y,base){
 const {v,quad,geo}=section(),rand=seed(54252)
 const parts=[[27.82,-1,27.82,.026,0xac9377],[27.82,.026,27.89,.026,0xd4c2a8],[27.89,.026,27.89,0,0x87694b],[27.89,0,28.15,0,0x948268],[28.15,0,28.78,0,0x5c4931],[28.78,0,29.27,0,0x413729]]
 for(const [start,end]of zones){
  const segments=Math.ceil(((start<377?377.03:end)-start)/.22)
  for(const [kind,[z1,d1,z2,d2,c]]of [...parts,...az.slice(1,-1).map((z,i)=>[z,0,az[i+2],0,0])].entries()){
   let l,r
   for(let i=0;i<=segments;i++){
    const x=mix(start,end,i/segments)
    function point(z,d){
     const [grass,gravel]=finishAt(x,z)
     const q=c||((69-9*grass+42*gravel)<<16|(52+29*grass+47*gravel)<<8|32+2*grass+55*gravel)
     const tint=(.92+.155*rand())*(kind>=3&&kind<7?.75+.08*S(x*3)+.05*C(x*9):1)
     return v(x,d<0?base(x)-.05:y(x,z)+d,globalZ(x,z),q,tint)
    }
    const a=point(z1,d1),b=point(z2,d2)
    if(i)quad(l,a,b,r)
    if((!i||i===segments)&&z2>z1){
     const c=v(x,base(x)-.05,globalZ(x,z2),0x433324),d=v(x,base(x)-.05,globalZ(x,z1),0x433324)
     quad(a,b,c,d)
    }
    l=a;r=b
   }
  }
  // 横断口の見切り。外向きの断面は通路と平行、側縁の上面は左右の盛土に追従。
  const side=start<377?-1:1,wall=side<0?end:start
  let prev
  for(const z of [27.82,28.15,...az]){
   const x=wall-side*.004,t=x+side*.107,k=globalZ(x,z),h=y(wall,z)+.074
   const p=[v(x,base(x)-.052,k,0x65594a),v(x,h,k,0xb6aea1),v(t,h,globalZ(t,z),0xc6c0b1),v(t,h-.17,globalZ(t,z),0x948774)]
   if(prev)for(let j=0;j<3;j++)quad(prev[j],p[j],p[j+1],prev[j+1])
   if(z===27.82||z===31.3)quad(...p)
   prev=p
  }
  let l,r
  for(let i=0;i<=segments;i++){
   const x=mix(start,end,i/segments),z=globalZ(x,31.3)
   const a=v(x,y(x,31.3),z,0x725837),b=v(x,base(x)-.05,z,0x473122)
   if(i)quad(l,a,b,r)
   l=a;r=b
  }
 }
 waterEdge(v,quad,base)
 return cutBeds(geo(),base)
}
function sprig(near){
 const {v,quad,geo}=section(),rand=seed(716)
 function branch(a,b,r,s){
  let i
  for(const [p,w]of [[a,r],[b,s]])for(let j=0;j<3;j++){
   const n=v(p[0]+C(j*tau/3)*w,p[1],p[2]+S(j*tau/3)*w,0x604326,.64+.2*j)
   if(p===a&&!j)i=n
  }
  for(let j=0;j<3;j++)quad(i+j,i+(j+1)%3,i+(j+1)%3+3,i+j+3)
 }
 function leaf(p,angle,wide,height,tone,shade){
  const u=C(angle),w=S(angle)
  const a=v(...p,tone,.54*shade)
  const e=p[0]+wide*u*.48,k=p[2]+wide*w*.48
  const y=p[1]+height*.61+wide*.063
  const b=v(e-w*wide*.208,y,k+u*wide*.208,tone,shade)
  const c=v(p[0]+wide*u,p[1]+height,p[2]+wide*w,tone,shade*1.2)
  const d=v(e+w*wide*.201,y-wide*.074,k-u*wide*.201,tone,shade*.89)
  quad(a,b,c,d)
 }
 const root=[0,-.014,0],stem=[.03,.47,-.019],point=[-.053,.925,.021]
 branch(root,stem,.019,.012);branch(stem,point,.012,.004)
 for(let j=0;j<11;j++){
  const a=j*2.39996+rand()*.43,f=.11+.87*j/11
  const s=f<.47?root:stem,t=f<.47?stem:point
  const p=s.map((val,i)=>mix(val,t[i],(f-s[1])/(t[1]-s[1])))
  const length=(.57-.29*f)*(.64+.48*rand()),e=[p[0]+length*C(a),f+.113+rand()*.09,p[2]+length*S(a)]
  const tone=[0x4a6528,0x53682c,0x486026,0x6c7430][j%4]
  const visible=near||j%2===0
  if(visible)branch(p,e,.008,.002)
  for(let k=0;k<11;k++){
   const q=p.map((val,i)=>mix(val,e[i],.13+.86*(k/10)))
   const angle=a+(k%2?1:-1)*(.18+rand()*1.52)
   const w=.155+.147*rand(),h=-.046+.14*rand(),shade=(.63+.43*f)*(.74+.44*rand())
   if(visible&&(near?k%4!==1:k%3===0))leaf(q,angle,near?w*1.13:w*1.5,h,tone,shade)
  }
 }
 return geo()
}
function meadow(){
 const {v,idx,geo}=section(),rand=seed(850)
 for(let i=0;i<12;i++){
  const a=tau*rand(),u=C(a),d=S(a),x=.64*rand()*u,z=.64*rand()*d
  const h=.50+.58*rand(),c=[0x627e32,0x4f6326,0x7b853f][i%3]
  const p=v(x,-.22,z,c,.57),q=v(x-.056*d+.04*u,.19,z+.056*u+.04*d,c,.85)
  idx.push(p,q,v(x+.2*u,h,z+.2*d,c,1.21))
 }
 return geo()
}
// 西庭の砂利は褐色の粒が斜面に半ば埋もれる。上面にわずかな傾斜を付ける。粒形は描画近似。
function chips(){
 const {v,idx,geo}=section(),rand=seed(602)
 for(let i=0;i<10;i++){
  const x=rand()-.5,z=rand()-.5,h=.48+rand()*.21,a=tau*rand(),l=.08+rand()*.093
  const hue=[0xad9981,0xb8aa9a,0xa59177,0xc7b497][i%4],tint=.74+rand()*.38
  const p=v(x+l*.48*C(a),h,z+l*.48*S(a),hue,tint)
  for(let j=1;j<3;j++)v(x+l*.54*C(a+j*tau/3),h*(j===1?.90:.83),z+l*.46*S(a+j*tau/3),hue,tint*(j===1?.92:.96))
  const f=.19*rand()
  for(let j=0;j<3;j++)v(x+l*1.23*C(a+f+j*tau/3),-.52,z+l*1.1*S(a+f+j*tau/3),0x8c795d,.74+.31*rand())
  idx.push(p,p+2,p+1)
  for(let j=0;j<3;j++){
   const q=p+j,r=p+(j+1)%3
   idx.push(q,r,r+3,q,r+3,q+3)
  }
 }
 return geo()
}
function sunlight(scene,light){
 const mat=light.material(5,null,[1,1,1],true)
 const meshes=[]
 function add(m,name,level=0){
  m.name='ウーマンズ・'+name
  m.userData.lod=level
  meshes.push(m);scene.add(m)
  return m
 }
 function instances(name,shape,rows,far=null,level=0){
  if(!rows.length)return
  const obj=new T.Object3D(),ink=new T.Color()
  const m=add(new T.InstancedMesh(shape,mat,rows.length),name,level)
  for(let i=0;i<rows.length;i++){
   const [x,y,z,w,h,a,r,g,b,t=w,tilt=0]=rows[i]
   obj.position.set(x,y,z);obj.rotation.set(tilt,a,0,'XYZ')
   obj.scale.set(w,h,t)
   obj.updateMatrix();m.setMatrixAt(i,obj.matrix)
   m.setColorAt(i,ink.setRGB(r,g,b))
  }
  m.computeBoundingSphere()
  if(far){m.userData.near=shape;m.userData.far=far}
  return m
 }
 function update(p){
  const d=Math.hypot(Math.max(Math.abs(p.x-393.5)-28.6,0),p.z-29.55,p.y-1)
  for(const m of meshes){
   const vc=m.userData.lod||134
   const box=m.userData.run
   const local=box?Math.hypot(Math.max(0,p.x-box[1],box[0]-p.x),p.z-29.55,p.y-1):d
   m.visible=local<vc
   if(m.userData.far)m.geometry=local<(m.geometry===m.userData.near?16:14)?m.userData.near:m.userData.far
  }
 }
 return {mat,add,instances,update}
}
export function womenGarden(scene,light,{base=()=>0}={}){
 let update
 function start(){
  const y=field(base)
  const {mat,add,instances,update}=sunlight(scene,light)
  // 会場の草地と同じ素材。表土・砂利・芝の色と凹凸に限り既存の繊維を共有。
  const bankMat=light.material(5,null,[1,1,1],true)
  if(bankMat.fragmentShader)bankMat.fragmentShader=bankMat.fragmentShader.replace('vec3 base=tint*col;',`vec3 base=tint*col;
    vec2 bedPoint=P.xz+P.yy*vec2(.19,-.45);
    vec3 fibers=texture2D(grass,bedPoint*.448).rgb;
    vec3 soilNoise=texture2D(grain,bedPoint*1.35).rgb;
    float greenBed=smoothstep(.005,.047,base.g-base.r);
    float shadeF=clamp((fibers.g-.36)*4.8,-.45,.32);
    vec3 slant=vec3(.78,.87,.95)+vec3(.32,.42,.21)*shadeF;
    float roughStone=smoothstep(.20,.343,base.b)*(1.-smoothstep(.43,.51,base.b))*(1.-greenBed)*smoothstep(.70,.96,abs(n.y))*(1.-smoothstep(4.,13.,dist));
    if(roughStone>.001){
      vec2 uvStone=bedPoint*.163+.012*soilNoise.rb;
      vec3 lumps=texture2D(grain,uvStone).rgb;
      vec3 bits=texture2D(grain,mat2(.19,-.31,.31,.19)*bedPoint).rgb;
      float dry=clamp((lumps.r-.49)*2.45+(bits.r-.48)*1.08,-.39,.38);
      base*=1.+dry*roughStone;
    }
    base*=mix(vec3(.97,.99,.98),slant,greenBed);
    base*=clamp(.88+shadeF*.48+.37*(soilNoise.g-.5),.49,1.31);
  `)
  add(new T.Mesh(slope(y,base),bankMat),'南面の植樹帯')
  const code=source(stock),bushes=[],grass=[],stone=[],rand=seed(539358)
  // 11群は格子との位置を照合した上層・下層の反射重心。原簿の独立木には加えない。
  for(const [x,v,h,u,t]of stems){
   const z=globalZ(x,v),w=.336+.141*h
   bushes.push([x,y(x,v)-.014,z,w,h,Math.atan2(t,-u),.86,.98,.92,w*.83])
  }
  for(let i=0;i<code.size;i+=5){
   const x=364+(code(i)*256+code(i+1))*.01,v=27.95+code(i+2)/80
   const h=code(i+3)/80,green=(code(i+4)-127)/128
   const w=Math.min(limit(.182+h*.37,.24,.68),Math.max(.08,Math.abs(x-378.12)-1.20),Math.max(.055,v-27.78))
   if(Math.abs(x-378.12)<1.22)continue
   if(bushes.some((q,j)=>Math.hypot(x-q[0],globalZ(x,v)-q[2])<(j<stems.length?.345:Math.min(.51,.315+h*.102))))continue
   bushes.push([x,y(x,v)-.014,globalZ(x,v),w,h,tau*rand(),.9+.23*rand()-.17*green,.96+.26*rand()+.43*green,.93+.26*rand()])
  }
  for(const [start,end]of [[364.94,377.03],[379.24,422.04]]){
   for(let x=start+.15;x<=end-.1;x+=.24){
    stone.push([x,y(x,28)-.003,globalZ(x,28.02),.24,.015+.01*rand(),0,.94,1,1.12,.185])
    if(x<382){
     for(let k=0;k<5;k++){
      const z=30.19+k*.231+.036*rand()
      const incline=Math.atan((y(x,z-.09)-y(x,z+.09))/.18)
      if(finishAt(x,z)[1]>.27)stone.push([x,y(x,z)-.0062,globalZ(x,z),.215,.021+rand()*.016,0,.86,.86,.92,.19,incline])
     }
     continue
    }
    for(let i=0;i<7;i++){
     const u=x+(rand()-.5)*.19,v=29.67+.21*i+.13*rand()
     const incline=Math.atan((y(u,v-.105)-y(u,v+.105))/.21)
     grass.push([u,y(u,v)-.004,globalZ(u,v),.153,.019+rand()*.029,rand()*tau,.94,1,.91,.135,incline])
    }
   }
  }
  // 三つの区間で形状だけを交換。移動中は行列を転送し直さない。
  const dense=sprig(true),spare=sprig(false)
  for(const [a,b]of [[364,382],[382,402],[402,423]]){
   const within=[]
   for(const q of bushes){
    if(q[0]<a||q[0]>=b)continue
    const room=clearance(q[0],q[2])
    if(room<.064)continue
    if(q[0]<377&&room<q[3]*.76){
     const f=Math.min(1,room/.76/q[3])
     q[3]*=f
     if(q[9]!==undefined)q[9]*=f
    }
    within.push(q)
   }
   const m=instances('南面の低木',dense,within,spare)
   if(m)m.userData.run=[a,b]
  }
  instances('南面の芝',meadow(),grass,null,29)
  instances('見切りの砂利',chips(),stone.filter(q=>clearance(q[0],q[2])>.139),null,20)
  return update
 }
 return p=>{
  if(!update&&p.x>280&&p.x<508&&Math.abs(p.z-30)<100&&p.y<88)update=start()
  if(update)update(p)
 }
}
