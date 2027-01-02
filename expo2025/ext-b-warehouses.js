// リングの南西の外に並ぶ膜の倉庫4張と波板屋根の倉庫3棟、白い平屋の仮設棟（86・90・41群）。元は粗い写真を貼った箱だった。
// 協会の360度実写のうちリング上の26〜32番で、生成りの幕、丸い肩、2.4mごとの継ぎ目、壁の間柱、銀色の波板屋根を確認。
// 平面、軒高、棟高は元の形のまま。写真に写らない壁の割り付けは同じ型からの推定。開口は確かめられないので描かない。
import {skin,along} from './ext-b-next-hall.js'
const CLOTH=[.765,.785,.80],HEM=[.57,.58,.585],GAP=[.16,.16,.165],SHEET=[.665,.69,.705],WHITE=[.77,.785,.79],JOINT=[.47,.49,.51],DARK=[.127,.127,.128]
// a→b は片側の壁の線で、進む向きの左手が棟の内側になるように並べる。wは内側へ測った幅。
const TENTS={
 86:[{a:[-434.95,65.28],b:[-421.5,19.23],w:14.8,h:7.67},{a:[-414.99,71.31],b:[-401.3,25.2],w:19.8,h:8.5,vents:[[29,7.1],[41.5,8.4]]},{a:[-400.09,41.14],b:[-371.21,49.53],w:14.73,h:7.46}],
 90:[{a:[-450.49,60.8],b:[-436.7,14.71],w:14.76,h:7.67}]
}
const DECKS={
 86:[{plan:[[-400.1,43.81],[-407.98,70.26],[-380.81,78.35],[-372.93,51.9]],h:4.92}],
 90:[{plan:[[-483.15,11.8],[-493.66,46.87],[-466.44,55.03],[-455.92,19.97]],h:5.93}],
 41:[{plan:[[-412.11,-73.05],[-433.31,-79.36],[-436.13,-69.87],[-414.93,-63.57]],h:4.11,open:3}]
}
const HUTS={86:[
 {plan:[[-374.03,67.61],[-378.04,81.01],[-370.64,83.23],[-367.28,72.01],[-369.09,71.47],[-368.47,69.22]],h:2.58},
 {plan:[[-369.15,49.49],[-372.45,60.67],[-366.84,62.33],[-366.18,60.11],[-364.44,60.63],[-363.79,58.4],[-362.02,58.92],[-360.04,52.18]],h:2.54}
]}
const cornersOf=t=>{const [p,e,o,l]=along(t.a,t.b),g=(s,d)=>[p[0]+e[0]*s+o[0]*d,p[1]+e[1]*s+o[1]*d];return [g(0,0),g(l,0),g(l,-t.w),g(0,-t.w)]}
// planの内側（外へ0.3mまで）に3点とも入り、高さtop以下の、写真を貼った面だけを外す。
export function clearPlan(meshes,plan,top,test){
 const near=(x,z)=>{
  let c=false
  for(let i=0,j=plan.length-1;i<plan.length;j=i++){
   const [ax,az]=plan[i],[bx,bz]=plan[j],vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz)))
   if(Math.hypot(x-ax-t*vx,z-az-t*vz)<.3)return true
   if((az>z)!==(bz>z)&&x<vx*(z-az)/vz+ax)c=!c
  }
  return c
 }
 // 窓を立体にした壁では、開口のまわりの写真面が子の形に分かれている。番号を持たない形なので、頂点を1点に寄せて消す。
 for(const m of meshes)for(const root of m.children||[]){
  if(!root.isGroup)continue
  for(const o of root.children){
   const q=o.geometry?.attributes?.position;if(!o.isMesh||o.isInstancedMesh||o.geometry.index||!(q?.array||o.userData.photo)||o.material!==m.material||o.material.uniforms?.kind?.value!==0)continue
   root.updateMatrix()
   // この形は再訪でも使い回されるので、元の頂点を控え、棟を読み直すたびにそこから数え直す。
   const keep=o.userData.photo||(o.userData.photo={at:q.array.slice()});if(keep.from!==m.uuid){keep.from=m.uuid;keep.done=new Set()}
   const e=root.matrix.elements,at=keep.at;let hit=0
   for(let i=0;3*i+8<at.length;i+=3){
    if(keep.done.has(i))continue
    const t=[0,1,2].map(k=>{const j=3*(i+k),x=at[j],z=at[j+2];return [e[0]*x+e[8]*z+e[12],at[j+1]+o.position.y,e[2]*x+e[10]*z+e[14]]})
    if(!t.every(v=>v[1]<top&&near(v[0],v[2]))||test&&!test(t))continue
    keep.done.add(i);if(q.array)for(let k=1;k<3;k++)q.setXYZ(i+k,at[3*i],at[3*i+1],at[3*i+2]);hit=1
   }
   if(hit&&q.array)q.needsUpdate=true
  }
 }
 for(const m of meshes){
  const x=m.geometry?.index,q=m.geometry?.attributes?.position;if(!x?.array||!q?.array||m.isInstancedMesh||m.material?.uniforms?.kind?.value!==0)continue
  const I=x.array;let hit=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1]||I[i]===I[i+2])continue
   let ok=true;for(let k=0;k<3&&ok;k++){const j=I[i+k];ok=q.getY(j)<top&&near(q.getX(j),q.getZ(j))}
   if(!ok||test&&!test([0,1,2].map(k=>[q.getX(I[i+k]),q.getY(I[i+k]),q.getZ(I[i+k])])))continue
   I[i+1]=I[i+2]=I[i];hit=1
  }
  if(hit)x.needsUpdate=true
 }
}
function tent(S,t){
 const [p,e,o,l]=along(t.a,t.b),w=t.w,W=w/2,g=(s,d,y)=>[p[0]+e[0]*s+o[0]*d,y,p[1]+e[1]*s+o[1]*d]
 const side=[[0,-.03],[0,5.05],[.13,5.55],[.5,5.98],[1.35,6.38],[W,t.h]],prof=[...side,...side.slice(0,-1).reverse().map(([d,y])=>[w-d,y])]
 const n=Math.round(l/2.4),bay=l/n
 for(let k=0;k<prof.length-1;k++){
  const [d,y]=prof[k],[c,z]=prof[k+1],wall=k===0||k===prof.length-2
  for(let i=0;i<n;i++){
   const v=1-.035*((i*7+k*3)%5)/4,q=CLOTH.map(x=>x*v),s0=i*bay,s1=s0+bay
   S.quad(q,g(s0,-d,y),g(s1,-d,y),g(s1,-c,z),g(s0,-c,z))
   // 継ぎ目。屋根は細い重ね、壁は間柱の黒い筋。
   if(i){
    const f=wall?.035:.022,r=.014,sg=k<prof.length/2-1?1:-1,nx=z-y,ny=c-d,m=Math.hypot(nx,ny)||1,ax=nx/m*r,ay=ny/m*r
    S.quad(wall?GAP:HEM,g(s0-f,-d+ax,y+ay),g(s0+f,-d+ax,y+ay),g(s0+f,-c+ax,z+ay),g(s0-f,-c+ax,z+ay))
   }
  }
 }
 // 屋根の小さな暗い換気口。
 for(const [s,d]of t.vents||[]){
  const y=x=>6.38+(t.h-6.38)*(x-1.35)/(W-1.35)+.05
  S.quad(GAP,g(s-.45,-d+.17,y(d-.17)),g(s+.45,-d+.17,y(d-.17)),g(s+.45,-d-.17,y(d+.17)),g(s-.45,-d-.17,y(d+.17)))
  S.quad(HEM,g(s-.55,-d+.25,y(d-.25)-.02),g(s+.55,-d+.25,y(d-.25)-.02),g(s+.55,-d-.25,y(d+.25)-.02),g(s-.55,-d-.25,y(d+.25)-.02))
 }
 // 妻の幕。中央から外へ縦に割り、足元に押さえの帯。
 for(const end of [0,1]){
  const s=end?l:0,at=(d,y)=>g(s,-d,y),yAt=d=>{const u=Math.min(d,w-d);for(let i=1;i<side.length-1;i++)if(u<=side[i+1][0])return side[i][1]+(side[i+1][1]-side[i][1])*(u-side[i][0])/(side[i+1][0]-side[i][0]);return t.h}
  const D=[0,.13,.5,1.35,W*.42,W*.72,W,w-W*.72,w-W*.42,w-1.35,w-.5,w-.13,w]
  for(let i=0;i<D.length-1;i++){const a=D[i],b=D[i+1],q=[at(a,-.03),at(b,-.03),at(b,yAt(b)),at(a,yAt(a))];S.quad(CLOTH.map(x=>x*.97),...(end?q:q.reverse()))}
  const u=end?.012:-.012,G=(d,y)=>g(s+u,-d,y)
  for(const d of [W*.42,W*.72,W,w-W*.72,w-W*.42]){const q=[G(d-.02,.1),G(d+.02,.1),G(d+.02,yAt(d)-.05),G(d-.02,yAt(d)-.05)];S.quad(HEM,...(end?q:q.reverse()))}
  const q=[G(0,-.03),G(w,-.03),G(w,.12),G(0,.12)];S.quad(GAP,...(end?q:q.reverse()))
 }
}
// 折板の屋根。山はplan[0]→plan[1]の向きに走り、ピッチ0.5m。
export function deck(S,plan,h,color=SHEET,out=.18){
 const [p,e,o,l]=along(plan[0],plan[1]),w=Math.hypot(plan[3][0]-plan[0][0],plan[3][1]-plan[0][1]),sg=Math.sign((plan[3][0]-plan[0][0])*o[0]+(plan[3][1]-plan[0][1])*o[1])
 const g=(s,d,y)=>[p[0]+e[0]*s+o[0]*d*sg,y,p[1]+e[1]*s+o[1]*d*sg],n=Math.round((w+2*out)/.5),t=(w+2*out)/n
 const Q=(c,a,b,x,y)=>sg>0?S.quad(c,b,a,y,x):S.quad(c,a,b,x,y)
 for(let i=0;i<n;i++){
  const d=-out+i*t,v=1-.05*((i*5)%7)/6,c=color.map(x=>x*v),low=color.map(x=>x*.74),k=[[d,h],[d+t*.3,h],[d+t*.46,h+.13],[d+t*.84,h+.13],[d+t,h]]
  for(let j=0;j<4;j++){const [a,y]=k[j],[b,z]=k[j+1];Q(j===0?low:c,g(-out,a,y),g(l+out,a,y),g(l+out,b,z),g(-out,b,z))}
 }
}
// 倉庫の間に立つ黒い携帯電話の基地局の柱。位置はリング上の30・32番の向きと空中写真の点、高さ14.35mは30番の角度から。機器の奥行きは推定。
function mast(S,X,Z){
 const K=[.047,.048,.049],C=[.137,.137,.137]
 const at=(q,c,r,w,d,y0,y1,lean=0)=>{
  const e=[Math.cos(q),Math.sin(q)],o=[-e[1],e[0]],g=(u,v,y)=>[X+e[0]*u+o[0]*v,y,Z+e[1]*u+o[1]*v],k=[[-w,r-d],[w,r-d],[w,r+d],[-w,r+d]]
  for(let i=0;i<4;i++){const [a,b]=k[i],[m,n]=k[(i+1)%4];S.quad(c,g(a,b,y0),g(m,n,y0),g(m,n+lean,y1),g(a,b+lean,y1))}
  S.quad(c,...k.map(([a,b])=>g(a,b+lean,y1)))
 }
 for(const q of [.4,1.185])at(q,K,0,.2,.2,-.03,13.9)
 at(.4,C,0,.34,.34,-.03,.35);at(.4,K,0,.02,.02,13.9,15)
 for(const q of [.4,2.5,4.6]){
  at(q,K,.62,.25,.09,12.35,14.35,.18);at(q,K,.52,.22,.08,9.65,11.5,.12)
  for(const y of [12.8,13.8,10,11.1])at(q,C,.35,.03,.3,y,y+.05)
  at(q+.9,C,.24,.05,.05,.4,12)
 }
 for(let y=1.2;y<12;y+=1.1)at(.4,C,0,.25,.25,y,y+.06)
}
function shed(S,{plan,h,open}){
 for(let i=0;i<4;i++){
  const [p,e,o,l]=along(plan[i],plan[(i+1)%4]),b=(c,...k)=>S.box(c,p,e,o,...k)
  b(JOINT,-.2,l+.2,h-.17,h+.02,-.04,.2)
  if(i===open){
   b(DARK,0,l,-.03,h-.17,-4.2,-4.14);b(DARK,0,l,h-.6,h-.17,-.16,.0)
   for(let k=0;k<=4;k++){const s=Math.min(l-.12,Math.max(.12,l*k/4));b([.209,.21,.21],s-.1,s+.1,-.03,h-.6,-.2,.0)}
   continue
  }
  const c=open==null?[.622,.63,.627]:[.27,.27,.272],m=c.map(x=>x*.7),n=Math.round(l/.9)
  b(c,-.01,l+.01,-.03,h-.1,-.05,.015);b(GAP,-.02,l+.02,-.03,.14,0,.035)
  for(let k=1;k<n;k++)b(m,l*k/n-.011,l*k/n+.011,.14,h-.17,.015,.032)
 }
 deck(S,plan,h)
}
function hut(S,{plan,h}){
 const n=plan.length
 for(let i=0;i<n;i++){
  const [p,e,o,l]=along(plan[i],plan[(i+1)%n]),b=(c,...k)=>S.box(c,p,e,o,...k)
  b(WHITE,-.01,l+.01,.1,h-.14,-.05,.012);b(GAP,-.01,l+.01,-.03,.1,-.05,.0);b([.83,.845,.85],-.05,l+.05,h-.16,h+.03,-.06,.05)
  for(let s=.92;s<l-.3;s+=.92)b(JOINT,s-.007,s+.007,.1,h-.16,.012,.018)
 }
 // 屋根は扇形に張る。凹みは角の三角形が外へ出ないよう、耳を順に切る。
 const I=plan.map((_,i)=>i),x=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),area=plan.reduce((s,a,i)=>{const b=plan[(i+1)%n];return s+a[0]*b[1]-b[0]*a[1]},0),sg=Math.sign(area)
 for(let guard=0;I.length>2&&guard<60;guard++)for(let i=0;i<I.length;i++){
  const a=plan[I[(i+I.length-1)%I.length]],b=plan[I[i]],c=plan[I[(i+1)%I.length]]
  if(sg*x(a,b,c)<=0||I.some(k=>{const q=plan[k];return q!==a&&q!==b&&q!==c&&sg*x(a,b,q)>=0&&sg*x(b,c,q)>=0&&sg*x(c,a,q)>=0}))continue
  const v=([X,Z])=>[X,h,Z],q=sg>0?[v(c),v(b),v(a),v(a)]:[v(a),v(b),v(c),v(c)];S.quad([.80,.815,.82],...q);I.splice(i,1);break
 }
}
// scene を渡すと、離れて見るときの軽い形も同じ物に替える。
export function warehouses(key,meshes,light,scene){
 const name='南西の外の倉庫 '+key,base=meshes.find(m=>m.geometry?.attributes?.venue)||meshes[0]
 if(!base||meshes.some(m=>m.name===name))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0,S=skin(+key)
 for(const t of TENTS[key]||[]){clearPlan(meshes,cornersOf(t),t.h+.4);tent(S,t)}
 for(const t of DECKS[key]||[]){clearPlan(meshes,t.plan,t.h+.4);shed(S,t)}
 for(const t of HUTS[key]||[]){clearPlan(meshes,t.plan,t.h+.2);hut(S,t)}
 if(+key===86)mast(S,-401.7,43.8)
 const m=S.mesh(light.material(10,null,[1,1,1],true,false,+key),name,id)
 meshes.push(m);if(scene)scene.add(m)
}
