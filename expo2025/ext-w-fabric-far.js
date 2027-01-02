// トイレ3（W77）の離れて見る形。近くの形（fabric-hall.js の screen）と同じ寸法で、白い三段の傾いた板、黒い枠、淡い木の受け材を少ない面で描く。
// 元の離れて見る形は、写真面を外した跡が縦目地の灰色の壁で埋まり、白い板が見えなかった。
import {skin} from './ext-b-next-hall.js'
const cx=-356.722,cz=45.229,c=Math.cos(.2887),s=Math.sin(.2887)
const local=(x,z)=>[(x-cx)*c+(z-cz)*s,(z-cz)*c-(x-cx)*s]
const xy=([u,v])=>[-10.79+(u-27)*.03837,-6.355+(v-252)*.03827]
const lin=h=>[16,8,0].map(k=>{const v=(h>>k&255)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4})
const PANEL=lin(0xdcdfe2),FRAME=lin(0x23242a),PALE=lin(0xc6b49c),TURF=lin(0x56693a)
const A=[27,252],B=[571,252],C=[670,565],D=[27,565]
export const farScreens=[[A,[222,252],4],[[375,252],B,4],[B,[633,445],4],[[652.8,512.6],C,1],[C,[279,565],8],[[221,565],D,4],[D,A,6]]
const gaps=[[[222,252],[375,252]],[[633,445],[652.8,512.6]],[[279,565],[221,565]]]
// 白い板の足元に沿う、幅42cmの短い芝の帯。出入口の前には無い。角は隣の面の帯と留めで出合う。
// 根拠: 動画 nslOQHf1Igk（建設通信新聞、晴れた昼）と MB7nU7RRbug（ARCHI CAPTURE、開幕前の昼。北・東・西の3面）。南の面は写る資料が無いので作らない。
// 面ごとの [始点,終点,始まりが角か,終わりが角か] から、内と外の縁を返す。
export const turfWidth=.42
export function turfBands(sides){
 const S=sides.map(([[x,z],[u,v],e,f])=>{const L=Math.hypot(u-x,v-z);return {a:[x,z],b:[u,v],e,f,d:[(u-x)/L,(v-z)/L]}})
 const off=(s,p,d)=>[p[0]-s.d[1]*d,p[1]+s.d[0]*d]
 const meet=(s,t,d)=>{const p=off(s,s.a,d),q=off(t,t.a,d),k=s.d[0]*t.d[1]-s.d[1]*t.d[0],l=((q[0]-p[0])*t.d[1]-(q[1]-p[1])*t.d[0])/k;return [p[0]+s.d[0]*l,p[1]+s.d[1]*l]}
 return S.map((s,i)=>{const p=S[(i+S.length-1)%S.length],n=S[(i+1)%S.length]
  const at=d=>[s.e?meet(p,s,d):off(s,s.a,d),s.f?meet(s,n,d):off(s,s.b,d)]
  return [...at(.10),...at(-turfWidth).reverse()]}).filter((q,i)=>S[i].a[1]+S[i].b[1]<11)
}
export function turfEdge(kit,sides,place){
 let seed=3303;const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const T=[0x4f6433,0x647a41,0x7d8c52],S=T.map(()=>[[],[]])
 for(const [a,b,c,d]of turfBands(sides)){
  kit.slab([a,b,c,d].map(p=>place(...p)),0,.014,0x46552f,'普通')
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L*150)
  for(let i=0;i<n;i++){
   const u=(i+rnd())/n,v=.16+.82*rnd(),x=(a[0]+(b[0]-a[0])*u)*(1-v)+(d[0]+(c[0]-d[0])*u)*v,z=(a[1]+(b[1]-a[1])*u)*(1-v)+(d[1]+(c[1]-d[1])*u)*v
   const t=rnd()*6.283,h=.045+.05*rnd(),w=.006+.004*rnd(),e=.015+.035*rnd(),[P,F]=S[i%5<2?0:i%5<4?1:2],o=P.length
   const g=(q,r,y)=>{const [X,Z]=place(q,r);P.push([X,y,Z])}
   g(x-w*Math.sin(t),z+w*Math.cos(t),.012);g(x+w*Math.sin(t),z-w*Math.cos(t),.012);g(x+e*Math.cos(t),z+e*Math.sin(t),h);F.push(o,o+1,o+2,o,o+2,o+1)
  }
 }
 S.forEach(([P,F],k)=>kit.surface(P,F,T[k],'普通'))
}
// 塔屋より低い外周の壁だけを対象にする。屋根と塔屋の斜めの面は残す。
export const isFarWall=t=>{
 const u=t[1].map((v,k)=>v-t[0][k]),v=t[2].map((v,k)=>v-t[0][k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
 if(Math.abs(n[1])>.25*(Math.hypot(...n)||1))return false
 return t.every(([x,y,z])=>{const [a,b]=local(x,z);return y<4.4&&a>-12&&a<15&&b>-7.6&&b<7})
}
export function farQuads(q){
 const run=(p,r)=>{const [x,z]=xy(p),[u,v]=xy(r),L=Math.hypot(u-x,v-z),ux=(u-x)/L,uz=(v-z)/L
  return {L,at:(l,y,d)=>{const a=x+ux*l-uz*d,b=z+uz*l+ux*d;return [cx+c*a-s*b,y,cz+s*a+c*b]}}}
 const face=(col,at,l0,l1,y0,y1,d0,d1=d0)=>q.quad(col,at(l1,y0,d0),at(l0,y0,d0),at(l0,y1,d1),at(l1,y1,d1))
 for(const [p,r,n]of farScreens){
  const {L,at}=run(p,r),w=(L-.438)/n
  const e=[A,B,C,D].includes(p)?.27:0,f=[A,B,C,D].includes(r)?.27:0
  face(FRAME,at,e,L-f,.0,3.59,.17)
  for(let j=0;j<3;j++)face(PANEL,at,.219,L-.219,.129+j*.998,1.031+j*.998,-.042,.109)
  // 両端の柱と上端の枠は、板より外へ出る。
  for(const l of [0,L-.208])face(FRAME,at,l,l+.208,0,3.59,-.16)
  face(FRAME,at,0,L,3.50,3.58,-.10);q.quad(FRAME,at(0,3.58,.36),at(L,3.58,.36),at(L,3.58,-.10),at(0,3.58,-.10))
  for(let k=0;k<=2*n;k++)for(const e of k===0?[.05]:k===2*n?[-.05]:[-.081,.081]){const l=.224+(L-.448)*k/(2*n)+e;face(PALE,at,l-.022,l+.022,3.22,3.42,.03)}
 }
 for(const t of turfBands(farScreens.map(([p,r])=>[xy(p),xy(r),[A,B,C,D].includes(p),[A,B,C,D].includes(r)]))){const [a,b,g,h]=t.map(([x,z])=>[cx+c*x-s*z,.03,cz+s*x+c*z]);q.quad(TURF,a,b,g,h)}
 // 出入口の上の下がり壁と、奥の暗がり。
 for(const [p,r]of gaps){const {L,at}=run(p,r);face(FRAME,at,0,L,2.54,3.47,.12);face(FRAME,at,0,L,0,2.54,1.4)}
}
export function fabricFar(lo,light,scene){
 let removed=0
 for(const m of lo){
  const I=m.geometry?.index,P=m.geometry?.attributes.position;if(!I?.array||!P?.array)continue
  const a=I.array,o=m.position;let hit=0
  for(let i=0;i<a.length;i+=3){
   if(a[i]===a[i+1])continue
   if(isFarWall([0,1,2].map(k=>[P.getX(a[i+k])+o.x,P.getY(a[i+k])+o.y,P.getZ(a[i+k])+o.z]))){a[i+1]=a[i+2]=a[i];hit++}
  }
  if(hit){I.needsUpdate=true;removed+=hit}
 }
 const q=skin(86);farQuads(q)
 const m=q.mesh(light.material(10,null,[1,1,1],true,false,86),'トイレ3の離れて見る形',0)
 m.userData.removed=removed;lo.push(m);scene.add(m)
}
