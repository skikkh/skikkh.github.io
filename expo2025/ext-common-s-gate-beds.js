// 東ゲートの広場の植え床9つ（S57）。低い芝の盛り土に、膝から腰下の低木の茂みと株立ちの木。
// 根拠: 公式VR 122・126・154・156。会場の方位 = VRの向き + 立ち位置の表の値 − 90度（122 は 101.6、126 は 94.7、154 は 74.7）。床の輪郭と低木のある所は測量、丈と芝との割合は写真。
// 茂みの細かい並び、枝の数、樹種は近似。色は会場共通の手本のまま。
import * as T from './lib/three.module.min.js'
import {plant,commonTree} from './measured-canopy.js'
import {plantBeds} from './ext-common-s-bed.js'
import {stool} from './ext-common-s-lawn-isle.js'
import {inGate} from './ext-common-s-gate-isles.js'
import {eastPlazaBenches,eastPlazaNorthBenches,eastPlazaParasols,eastPlazaNorthParasols} from './ext-east-plaza-seats.js'
const N=40
// 名前, X0, Z0, X1, Z1, 盛り土の高さ(m), 低木の割合（0〜1）, 低木が縁に沿う床か
export const beds=[['広場の南東',513.6,-54,530.4,-42.2,.55,.52],['広場の南西',498,-57.4,511.2,-45,.32,.62],['広場の中央',505.5,-72.6,529,-62.2,.30,.62],['広場の西',494,-67,503.6,-60.4,.25,.55],['案内所の東',521,-86.2,532.8,-75,.28,.5],['竹の壁の奥',537.4,-86.7,544.9,-79.6,.25,.45],['東ゲートの前',543.2,-96,553.2,-84.7,.28,.45],['案内所の北西',486.2,-108,501.6,-99.6,.4,.62,1],['案内所の北東',504,-107.4,523.4,-89.9,.55,.62,1]]
export const bedOf=(x,z)=>inGate(x,z)||wallFoot(x,z)?-1:beds.findIndex(b=>x>b[1]&&x<b[3]&&z>b[2]&&z<b[4])
const near=t=>t.x<554&&t.x+8>486&&t.z<-42&&t.z+8>-108
const ring=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]],id=(u,v)=>(u+4096)*8192+v+4096
const wave=(x,z)=>.5+.22*Math.sin(x*1.35+z*.62)+.2*Math.sin(z*1.7-x*.48+1.1)+.13*Math.sin(x*2.9+z*2.3)
// K は床の組（beds、bedOf、near、株をよける clearOf）。別の広場の床にも、同じ形の表を渡して使える。
export function gateBedCells(cells,K=gatePlot()){
  const {beds,bedOf,near}=K
  const hit=[...cells.values()].filter(t=>!t.shadowOnly&&near(t)),tiles=new Map(hit.map(t=>[t.x+','+t.z,t]))
  const spot=(u,v)=>{const t=tiles.get(8*Math.floor(u/N)+','+8*Math.floor(v/N));return t?[t,u-t.x*5+N*(v-t.z*5)]:null}
  const filled=(u,v)=>{const s=spot(u,v);return !!s&&s[0].data[4*s[1]]>0&&s[0].interior?.[s[1]]!==2}
  const inside=(u,v)=>bedOf(u/5+.1,v/5+.1)>=0
  const depth=new Map();let front=[]
  // 幹の跡などの小さな穴（1.6m2まで）を埋める。
  const looked=new Set()
  for(const [,x0,z0,x1,z1] of beds)for(let u=Math.ceil(x0*5);u<x1*5;u++)for(let v=Math.ceil(z0*5);v<z1*5;v++){
    if(looked.has(id(u,v))||filled(u,v)||!inside(u,v))continue
    const hole=[[u,v]];looked.add(id(u,v));let shut=true
    for(let i=0;i<hole.length&&i<600;i++)for(const [a,b] of ring.slice(0,4)){const x=hole[i][0]+a,z=hole[i][1]+b;if(looked.has(id(x,z))||filled(x,z))continue;looked.add(id(x,z));if(inside(x,z))hole.push([x,z]);else shut=false}
    if(shut&&hole.length<=40)for(const [x,z] of hole){const s=spot(x,z);if(s&&s[0].interior?.[s[1]]!==2){s[0].data[4*s[1]]=1;s[0].data[4*s[1]+1]=30}}
  }
  for(const t of hit)for(let i=0;i<N*N;i++){const u=t.x*5+i%N,v=t.z*5+Math.floor(i/N);if(filled(u,v)&&inside(u,v)&&ring.some(([a,b])=>!filled(u+a,v+b))){depth.set(id(u,v),1);front.push([u,v])}}
  for(let d=2;d<15;d++){const next=[];for(const [u,v] of front)for(const [a,b] of ring)if(filled(u+a,v+b)&&!depth.has(id(u+a,v+b))){depth.set(id(u+a,v+b),d);next.push([u+a,v+b])}front=next}
  for(const t of hit){
    for(let i=0;i<N*N;i++){
      const u=t.x*5+i%N,v=t.z*5+Math.floor(i/N),x=u/5+.1,z=v/5+.1,k=4*i,b=bedOf(x,z)
      if(b<0||!filled(u,v))continue
      const edge=depth.get(id(u,v))??15,q=(edge-1)/14,g=(Math.imul(u,73856093)^Math.imul(v,19349663))>>>0
      // 測量で丈のある所を、低木のある所として控える。案内所の2つの床は、写真で低木が縁から約1.5mに沿う。
      if(beds[b][7]?edge>1&&edge<8:t.data[k+1]>42&&edge>1)(t.bushy??=new Uint8Array(N*N))[i]=1
      if(t.grass)t.grass[i]=0
      const inner=t.interior??=new Uint8Array(N*N)
      t.data[k]=60<<2|3;t.data[k+1]=Math.round(9+9*wave(x*1.7,z*1.7)*(.55+.45*(g%97)/96));t.data[k+2]=Math.round(3+100*beds[b][5]*q*q*(3-2*q));t.data[k+3]=20
      inner[i]=1
    }
    if(t.bank){const keep=[];for(let i=0;i<t.bank.length;i+=9)if(bedOf(t.bank[i],t.bank[i+2])<0&&!(K.keepOff??wallFoot)(t.bank[i],t.bank[i+2]))for(let j=0;j<9;j++)keep.push(t.bank[i+j]);t.bank=keep}
  }
}
// 1.5m2に満たない離れ小島は、長椅子や葉を植え床と読み違えたもの。写真では舗装なので、舗装へ戻す（clearPots の後、repaveBeds の前に呼ぶ）。
// 竹の壁の長椅子4つ（reed-positions.js の [526.96,-67.90]・[544.12,-74.36]・[522.41,-64.71]・[539.21,-80.50]）の足元も、測量が竹を植え床と読み違えている。写真では舗装の上に立つ。
export const wallFoot=(x,z)=>x>520.2&&x<525&&z>-67&&z<-64.4||x>525.2&&x<529.6&&z>-69.95&&z<-67.4||x>537.2&&x<541.8&&(z>-81.1&&z<-79.4||x<540.8&&z>-82.3&&z<-79.4)||x>542.6&&x<546.6&&z>-76.4&&z<-73.2
// 広場の南西の床（X464〜482、Z-43〜-35）の北の縁。測量は木の葉まで植え床と読み、長椅子2台（X471.05・473.80）が草に埋もれた。実写129番では長椅子の足元は砂利と舗装。
// 西の続き（X462.5〜469.7）は斜めの縁。長椅子2台（467.42,-40.43）（465.00,-39.15）の後ろまで。
export const seatEdge=(x,z)=>x>462.5&&x<475&&z>-44&&z<-41.2+.5*Math.max(0,469.7-x)
export function gateStray(cells){
  for(const t of cells.values())if(!t.shadowOnly&&t.x<475&&t.x+8>462.5&&t.z<-37.6&&t.z+8>-44)for(let i=0;i<N*N;i++)if(t.data[4*i]&&seatEdge((t.x*5+i%N)/5+.1,(t.z*5+Math.floor(i/N))/5+.1))(t.repave??=[]).push(i)
  const hit=[...cells.values()].filter(t=>!t.shadowOnly&&near(t)),tiles=new Map(hit.map(t=>[t.x+','+t.z,t])),seen=new Set()
  const spot=(u,v)=>{const t=tiles.get(8*Math.floor(u/N)+','+8*Math.floor(v/N));if(!t)return null;const k=u-t.x*5+N*(v-t.z*5);return t.data[4*k]?[t,k]:null}
  for(const t of hit)for(let i=0;i<N*N;i++){
    const u=t.x*5+i%N,v=t.z*5+Math.floor(i/N);if(t.data[4*i]&&wallFoot(u/5+.1,v/5+.1)){(t.repave??=[]).push(i);seen.add(id(u,v));continue}
    if(seen.has(id(u,v))||!t.data[4*i]||bedOf(u/5+.1,v/5+.1)<0)continue
    const lump=[[u,v]];seen.add(id(u,v))
    for(let k=0;k<lump.length;k++)for(const [a,b] of ring){const x=lump[k][0]+a,z=lump[k][1]+b;if(!seen.has(id(x,z))&&spot(x,z)){seen.add(id(x,z));lump.push([x,z])}}
    if(lump.length<38&&lump.every(([x,z])=>bedOf(x/5+.1,z/5+.1)>=0))for(const [x,z] of lump){const [o,k]=spot(x,z);(o.repave??=[]).push(k)}
  }
}
const open=(count,spread,limbs,foot)=>(x,z,h)=>stool(x,z,h,count,spread,limbs,foot),big=(limbs,d)=>(x,z,h)=>commonTree(x,z,h,limbs,d)
// 写真で位置を決めた木 [X, Z, 高さ, 形]
export const trees=[
  [528.1,-49.5,7.6,open(5,1,.8,.26)],[527.8,-52,7.3,big(1.9,.21)],[525.1,-50.7,6.2,big(1.2,.12)],[523.9,-50.8,6.1,open(3,.6,.9,.2)],[521.3,-50.1,5.8,big(1.05,.1)],[521.5,-48.2,7.8,big(1.7,.16)],[516.4,-50.9,7.6,big(2.2,.18)],
  [501.7,-48.9,6.2,open(4,.8,.7,.22)],[503,-47.9,6,big(1.3,.12)],[505.4,-49,8,open(3,.6,1,.22)],[506.8,-53.4,7.6,open(5,1.1,.8,.26)],
  [537.8,-48.1,7.5,open(4,.8,.8,.24)],[536.9,-47.3,7.6,open(4,.9,.8,.24)]]
// 測量の幹のうち外す物: 上で置き直す床の幹と、案内所の東・竹の壁の奥・東ゲートの前の、丈4.5m以下の若木（写真では低木）。
export const bedGone=(x,z,h)=>{const b=bedOf(x,z);return b===0||b===1&&x<511||b>3&&b<7&&h<4.6}
const gatePlot=()=>({beds,bedOf,near,clearOf})
const twist=n=>{let s=n;return ()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296}
const seats=[...eastPlazaBenches,...eastPlazaNorthBenches],posts=[...eastPlazaParasols,...eastPlazaNorthParasols]
// 165・125では、単独の長椅子とコの字の長椅子の間（X509.6、Z-62.7）は敷石だけ。
export const clearOf=(x,z,w)=>Math.hypot(x-509.6,z+62.7)>1&&posts.every(([a,b])=>Math.hypot(x-a,z-b)>.62+w)&&seats.every(([a,b,g])=>{const c=Math.cos(g*Math.PI/180),s=Math.sin(g*Math.PI/180),u=(x-a)*c+(z-b)*s,v=-(x-a)*s+(z-b)*c;return Math.hypot(Math.max(0,Math.abs(u)-.89),Math.max(0,Math.abs(v)-.2))>w})
// 公式ストアの西の床（S56）の、広場側の低木。126から見えて、S56で見ていなかった側。最後の4つは南東の床の南の縁（154から見える）。[X, Z, 半径, 丈, 株の数]
export const back=[[537.3,-56.6,.6,.6,9],[538.6,-57,.5,.5,7],[537.6,-55.2,.7,.55,10],[538,-53.6,.6,.7,10],[537.5,-52,.5,.5,7],[538.6,-51,.6,.7,9],[537.2,-49.6,.5,.45,7],[536.3,-47.2,.5,.45,6],
  [528.6,-46.6,.7,.65,11],[529.1,-48.4,.6,.65,9],[527.4,-44.8,.7,.6,10],[525.3,-46,.5,.5,7]]
export function backRows(cells,ground){
  const r=twist(57077),out=[],tiles=new Map();for(const t of cells.values())if(!t.shadowOnly&&near(t))tiles.set(t.x+','+t.z,t)
  for(const [x,z,wide,h,n] of back)for(let i=0;i<n;i++){
    const a=i*2.39996+r(),q=wide*Math.sqrt((i+.4)/n),X=x+q*Math.cos(a),Z=z+q*Math.sin(a),tall=h*(1-.3*(q/wide)**2)*(.85+.3*r()),w=Math.min(.42,.2+.24*tall)*(.9+.25*r()),t=tiles.get(8*Math.floor(X/8)+','+8*Math.floor(Z/8)),turn=r()*6.283,v=.86+.24*r(),hue=.95+.12*r()
    if(t&&t.data[4*(Math.floor((X-t.x)*5)+N*Math.floor((Z-t.z)*5))]===243)out.push([X,ground(X,Z)-.03,Z,w,tall,turn,v,hue])
  }
  return out
}
// ground は盛り土の高さを含む（gateBedCells の後に呼ぶ）。
export function bedRows(cells,ground,K=gatePlot()){
  const {beds,bedOf,near,clearOf,seed=57031}=K,r=twist(seed),out=beds.map(()=>({shrub:[],lawn:[]})),tiles=new Map();for(const t of cells.values())if(!t.shadowOnly&&near(t))tiles.set(t.x+','+t.z,t)
  const at=(x,z)=>{const t=tiles.get(8*Math.floor(x/8)+','+8*Math.floor(z/8));if(!t)return 0;const k=Math.floor((x-t.x)*5)+N*Math.floor((z-t.z)*5);return t.data[4*k]!==243?0:t.bushy?.[k]?2:1}
  beds.forEach(([,x0,z0,x1,z1,,share,rim],b)=>{
    const step=.47
    for(let i=0;x0+i*step<x1;i++)for(let j=0;z0+j*step<z1;j++){
      const x=x0+(i+.5+(r()-.5)*.8)*step,z=z0+(j+.5+(r()-.5)*.8)*step,k=at(x,z),n=wave(x,z),a=r(),turn=r()*6.283,v=.86+.24*r(),hue=.95+.12*r()
      if(!k||bedOf(x,z)!==b)continue
      const push=n-(1-share)-(k===1?rim?.42:.16:0)
      if(push>0){const h=(.42+.5*Math.min(1,push/.3))*(.85+.3*a),w=Math.min(.42,.2+.24*h)*(.9+.25*r());if(clearOf(x,z,.86*w))out[b].shrub.push([x,ground(x,z)-.03,z,w,h,turn,v,hue])}
      else if(push>-.09&&a<.6||a<.07){const h=.3+.25*r(),w=.26+.14*r();if(clearOf(x,z,.86*w))out[b].lawn.push([x,ground(x,z)-.03,z,w,h,turn,v,hue])}
    }
  })
  return out
}
// 案内所の北東の床の先の木に添えた丸太の支柱（122から約5.5m）。4本の足と、高さ1.35mの横木4本。寸法は写真の幹の太さと距離から。色は近似。
export const stakes=[506.1,-105.95,30*Math.PI/180]
export function stakeMesh(light,ground){
  const [x,z,a]=stakes,c=Math.cos(a),s=Math.sin(a),at=(u,y,v)=>{const X=x+u*c-v*s,Z=z+u*s+v*c;return new T.Vector3(X,y,Z)},base=ground(x,z),P=[],Q=[],K=[],J=[]
  const log=(p,q,r,tone)=>{
    const d=q.clone().sub(p),l=d.length(),g=new T.CylinderGeometry(r*.92,r,l,9).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).translate((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2),n=P.length/3
    P.push(...g.attributes.position.array);Q.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)K.push(.58*tone,.47*tone,.36*tone);for(const i of g.index.array)J.push(i+n)
  }
  const foot=[[-.7,-.5],[.7,-.5],[.7,.5],[-.7,.5]],lean=(u,v,y)=>{const t=(y+.1)/1.75;return at(u*(1-.6*t),base+y,v*(1-.66*t))}
  foot.forEach(([u,v],i)=>log(lean(u,v,-.1),lean(u,v,1.65),.042,.94+.04*i))
  for(let i=0;i<4;i++){const p=lean(...foot[i],1.33+.05*(i%2)),q=lean(...foot[(i+1)%4],1.33+.05*(i%2)),d=q.clone().sub(p).normalize().multiplyScalar(.1);log(p.sub(d),q.add(d),.034,1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(J)
  const m=new T.Mesh(g,light.material(5,null,[1,1,1],true));m.name='案内所の北東の木の丸太の支柱';m.castShadow=m.receiveShadow=true;return m
}
export function bedTrees(scene,ground,light){
  scene.add(stakeMesh(light,ground))
  trees.forEach(([x,z,h,form],i)=>{let tree;plant(scene,{x,y:ground(x,z)-.05,z,name:'東ゲートの広場の木 '+(i+1),seed:782000+i,tree:()=>tree??=form(x,z,h),trim:null,dry:.12,warm:.15})})
}
export function plazaBeds(scene,material,skyView,cells,ground,mobile){
  let show=null
  return p=>{
    if(!show){
      if(p.y>60||Math.hypot(p.x-515,p.z+75)>150)return
      const rows=bedRows(cells,ground),list=[];rows.forEach((o,i)=>{for(const kind of ['shrub','lawn'])list.push({name:beds[i][0]+'の植え床の'+(kind==='shrub'?'低木':'草'),kind,rows:o[kind]})})
      list.push({name:'広場の縁の低木',kind:'shrub',rows:backRows(cells,ground)})
      show=plantBeds(scene,material,skyView,list,mobile,mobile?50:110)
    }
    show(p)
  }
}
