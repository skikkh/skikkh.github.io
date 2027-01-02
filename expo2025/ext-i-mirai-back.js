// 三菱未来館（46-9）の道路側。元の3Dでは4面とも同じ板だったが、設計者の資料（TECTURE MAG 2025-07-11）では、
// 外壁は半透明の折板、鋼製の足場板、ALC板の3種類。道路側の2面は縦に並べた穴あきの足場板で、板を1枚おきに抜いた窓が2段並ぶ。
// 位置と高さは国の3D都市モデル（PLATEAU、2025年）の壁の写真、板の並びと細部は wood.jp の昼の写真 P1211105・1108 で合わせた。
// 本体のALC板は、広場側の2面が淡い土色（ext-mirai-body.js）、道路側の2面が濃い灰色（PLATEAU と wood.jp の両方で確認）。
import * as T from './lib/three.module.min.js'
const PLANK=.245,JOINT=3.7
const ZINC=[.50,.52,.54],RIB=[.60,.62,.64],GAP=[.10,.105,.115],ALC=[.37,.375,.385],WHITE=[.72,.725,.73],BOX=[.30,.305,.315]
// 角の実測値。a から b へ、外から見て左から右。top は両端の高さ、slot は両端の窓の高さ。
export const faces=[
 {name:'南',a:[540.45,10.47],b:[578.04,5.43],low:1.345,top:[10.21,8.52],slot:[1.65,.40],door:[15.4,17.6]},
 {name:'東',a:[578.04,5.43],b:[551.89,-22.24],low:1.36,top:[8.52,11.08],slot:[.40,1.35]}]
const body=[
 {a:[524.94,-6.36],b:[563.11,7.17],low:-.02,top:[13.6,16.2],joint:[11.0,13.2]},
 {a:[563.11,7.17],b:[567.56,-5.39],low:-.03,top:[16.2,13.67],joint:[13.2,11.0]}]
const lights=[[528.63,530.86],[536.64,538.87],[549.26,551.49],[557.27,559.51]]
for(const f of [...faces,...body]){
 const x=f.b[0]-f.a[0],z=f.b[1]-f.a[1];f.l=Math.hypot(x,z);f.e=[x/f.l,z/f.l];f.n=[-z/f.l,x/f.l]
}
const top=(f,s)=>f.top[0]+(f.top[1]-f.top[0])*s/f.l
const GLSL=`
float imH(float a){return fract(sin(a*91.7+3.1)*4375.85);}
vec3 imSkin(vec2 u,vec3 b){
 float w=max(fwidth(u.x),fwidth(u.y));
 if(u.x>=0.&&u.x<1.){ // 足場板の丸い穴。3列、上下0.1mごと。
  vec2 c=vec2(abs(u.x-.1225)<.03?0.:abs(abs(u.x-.1225)-.0625),mod(u.y+(abs(u.x-.1225)<.03?.05:0.),.10)-.05);
  if(abs(u.x-.1225)<.03)c.x=u.x-.1225;
  float r=length(c),near=1.-smoothstep(.006,.022,w);
  return b*mix(.965,1.-.62*(1.-smoothstep(.0075-w*.5,.0075+w*.5+.001,r)),near);
 }
 if(u.x<-5.){ // ALC板。幅0.6mの縦の目地と、横の目地1本（面ごとの高さは頂点で渡す）。
  float s=-u.x-10.,q=abs(mod(s,.6)-.3),near=1.-smoothstep(.02,.12,w);
  float v=1.+.05*(imH(floor(s/.6))-.5)-.20*smoothstep(.293-w,.297,q)*near;
  return b*v*(1.-.22*(1.-smoothstep(.008,.012+w,abs(u.y)))*(1.-smoothstep(.03,.2,w)));
 }
 return b;
}`
export function miraiBack(meshes,light,scene){
 const name='三菱未来館の道路側の足場板と本体'
 if(meshes.some(m=>m.name===name))return
 let count=0,id=0
 const near=!scene,on=(f,x,z)=>Math.abs((x-f.a[0])*f.n[0]+(z-f.a[1])*f.n[1])
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==46||near&&m.userData.label!=='3-46-0')continue
  let hit=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const x=p.getX(I[i]),z=p.getZ(I[i])
   if(x<524||x>579||z< -23||z>11)continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   const e=t[1].map((q,k)=>q-t[0][k]),h=t[2].map((q,k)=>q-t[0][k])
   const nx=e[1]*h[2]-e[2]*h[1],nz=e[0]*h[1]-e[1]*h[0],l=Math.hypot(nx,e[2]*h[0]-e[0]*h[2],nz)
   if(l<1e-6)continue
   const fit=f=>nx*f.n[0]+nz*f.n[1]>(near?.995:.97)*l&&t.every(q=>on(f,q[0],q[2])<(near?.09:.45))&&t.every(q=>{const s=(q[0]-f.a[0])*f.e[0]+(q[2]-f.a[1])*f.e[1];return s>(near?-.1:-.6)&&s<f.l+(near?.1:.6)})
   if(![...faces,...body].some(fit))continue
   id=g.attributes.venue?.getX(I[i])||id;I[i+1]=I[i+2]=I[i];hit++
  }
  if(hit){g.index.needsUpdate=true;count+=hit}
 }
 if(!count)return
 const P=[],C=[],U=[]
 const put=(f,s,y,o)=>[f.a[0]+f.e[0]*s+f.n[0]*o,y,f.a[1]+f.e[1]*s+f.n[1]*o]
 const tri=(a,b,c,k,u)=>{P.push(...a,...b,...c);for(let i=0;i<3;i++){C.push(...k);U.push(...(u?u[i]:[-1,0]))}}
 const quad=(a,b,c,d,k,u)=>{tri(a,b,c,k,u&&[u[0],u[1],u[2]]);tri(a,c,d,k,u&&[u[0],u[2],u[3]])}
 // s0..s1、高さは両端ごと。o は面からの出。
 const flat=(f,s0,s1,y0,y1,o0,o1,k,u)=>quad(put(f,s0,y0[0],o0),put(f,s1,y0[1],o1),put(f,s1,y1[1],o1),put(f,s0,y1[0],o0),k,u)
 const box=(f,s0,s1,y0,y1,o0,o1,k)=>{
  flat(f,s0,s1,[y0,y0],[y1,y1],o1,o1,k)
  quad(put(f,s0,y0,o0),put(f,s0,y0,o1),put(f,s0,y1,o1),put(f,s0,y1,o0),k)
  quad(put(f,s1,y0,o1),put(f,s1,y0,o0),put(f,s1,y1,o0),put(f,s1,y1,o1),k)
  quad(put(f,s0,y1,o1),put(f,s1,y1,o1),put(f,s1,y1,o0),put(f,s0,y1,o0),k)
  quad(put(f,s0,y0,o0),put(f,s1,y0,o0),put(f,s1,y0,o1),put(f,s0,y0,o1),k)
 }
 for(const f of faces){
  const size=s=>f.slot[0]+(f.slot[1]-f.slot[0])*s/f.l,rows=[4.55,6.6],n=Math.floor(f.l/PLANK),w=f.l/n
  // 板の裏の影。窓と目地の奥に見える。
  if(f.door){
   const [d0,d1]=f.door
   flat(f,0,d0,[f.low,f.low],[top(f,0),top(f,d0)],-.05,-.05,GAP);flat(f,d1,f.l,[f.low,f.low],[top(f,d1),top(f,f.l)],-.05,-.05,GAP)
   flat(f,d0,d1,[4.35,4.35],[top(f,d0),top(f,d1)],-.05,-.05,GAP)
  }else flat(f,0,f.l,[f.low,f.low],[top(f,0),top(f,f.l)],-.05,-.05,GAP)
  for(let i=0;i<n;i++){
   const s0=i*w,s1=s0+w,mid=s0+w/2,door=f.door&&mid>f.door[0]&&mid<f.door[1],beside=f.door&&mid>f.door[0]-.3&&mid<f.door[1]+.3
   const open=i%2===1&&!beside&&i>1&&i<n-2,h=size(mid),low=door?4.35:f.low
   const cuts=[low];if(i%2&&!door)cuts.push(JOINT-.006,JOINT+.006)
   if(open)for(const y of rows)cuts.push(y,y+h)
   cuts.push(null)
   const tone=1+.07*(((i*.618034)%1)-.5)
   const zinc=ZINC.map(v=>v*tone),rib=RIB.map(v=>v*tone)
   for(let j=0;j<cuts.length;j+=2){
    const y0=cuts[j],y1=cuts[j+1],t0=y1??top(f,s0),t1=y1??top(f,s1)
    if(scene){flat(f,s0,s1,[y0,y0],[t0,t1],0,0,zinc);continue}
    const g=0,r=.020
    flat(f,s0+r,s1-r,[y0,y0],[t0,t1],0,0,zinc,[[r,y0],[w-r,y0],[w-r,t1],[r,t0]])
    flat(f,s0+g,s0+r,[y0,y0],[t0,t0],-.007,0,rib);flat(f,s1-r,s1-g,[y0,y0],[t1,t1],0,-.007,rib)
    // 切り口の厚み
    if(j){flat(f,s0+r,s1-r,[y0,y0],[y0,y0],0,-.04,rib)}
   }
  }
  if(f.door){
   // 扉の奥まり。左の袖壁は明るい鋼板、奥は暗い。
   const [d0,d1]=f.door,k=-.33
   quad(put(f,d0,2.08,k),put(f,d1,2.08,k),put(f,d1,4.35,k),put(f,d0,4.35,k),[.13,.135,.145])
   quad(put(f,d0,2.08,0),put(f,d0,2.08,k),put(f,d0,4.35,k),put(f,d0,4.35,0),ZINC)
   quad(put(f,d1,2.08,k),put(f,d1,2.08,0),put(f,d1,4.35,0),put(f,d1,4.35,k),[.20,.205,.215])
   quad(put(f,d0,2.08,0),put(f,d1,2.08,0),put(f,d1,2.08,k),put(f,d0,2.08,k),[.45,.455,.46])
   quad(put(f,d0,4.35,k),put(f,d1,4.35,k),put(f,d1,4.35,0),put(f,d0,4.35,0),[.16,.165,.17])
  }
 }
 // 角の幅0.15mの見切り。東の先端と、ほかの板との取り合い。
 const [S,E]=faces
 for(const [f,s0,s1] of [[S,S.l-.15,S.l+.02],[E,-.02,.15],[S,0,.08],[E,E.l-.08,E.l]])flat(f,s0,s1,[f.low-.02,f.low-.02],[top(f,s0)+.02,top(f,s1)+.02],.012,.012,RIB)
 for(const f of body){
  const j=s=>f.joint[0]+(f.joint[1]-f.joint[0])*s/f.l
  flat(f,0,f.l,[f.low,f.low],[f.top[0],f.top[1]],0,0,ALC,near?[[-10,f.low-j(0)],[-10-f.l,f.low-j(f.l)],[-10-f.l,f.top[1]-j(f.l)],[-10,f.top[0]-j(0)]]:null)
 }
 const B=body[0],along=x=>(x-B.a[0])/B.e[0]
 for(const [x0,x1] of lights){
  const s0=along(x0),s1=along(x1)
  flat(B,s0,s1,[11.11,11.11],[11.96,11.96],.012,.012,[.06,.065,.08])
  if(near){
   for(const [a,b,c,d] of [[s0-.05,s1+.05,11.06,11.11],[s0-.05,s1+.05,11.96,12.01],[s0-.05,s0,11.11,11.96],[s1,s1+.05,11.11,11.96],[(s0+s1)/2-.025,(s0+s1)/2+.025,11.11,11.96]])box(B,a,b,c,d,0,.045,[.20,.205,.215])
  }
 }
 if(near){
  // 屋上へのはしご2本。背かごの輪と縦の棒。
  for(const x of [541.5,546.1]){
   const s=along(x),y1=top(B,s)+1.1,y0=8.7,o=.16
   for(const d of [-.22,.22])box(B,s+d-.018,s+d+.018,y0,y1,o,o+.036,[.55,.56,.57])
   for(let y=y0+.2;y<y1-.1;y+=.3)box(B,s-.22,s+.22,y-.012,y+.012,o+.006,o+.03,[.55,.56,.57])
   const ring=[...Array(9)].map((_,i)=>{const a=Math.PI*i/8;return [s-Math.cos(a)*.36,o+.04+Math.sin(a)*.62]})
   for(let y=y0+2;y<=y1;y+=.8)for(let i=1;i<9;i++){
    const [a,b]=ring[i-1],[c,d]=ring[i]
    for(const q of [1,-1]){const A=[put(B,a,y,b),put(B,c,y,d),put(B,c,y+.045,d),put(B,a,y+.045,b)];if(q<0)A.reverse();quad(...A,[.55,.56,.57])}
   }
   for(const i of [1,3,5,7]){const [a,b]=ring[i];box(B,a-.018,a+.018,y0+2,y1+.02,b-.004,b+.004,[.55,.56,.57])}
  }
  // 扉の前の踊り場と、壁に沿って西へ下りる段。位置は写真のカメラを解いて読んだ（誤差0.2m前後）。
  const f=S,W=1.25,L0=14.4,L1=18.4,D=2.08,out=.06,foot=.80
  box(f,L0,L1,D-.32,D,out,out+W,WHITE)
  for(const s of [14.9,18.0])box(f,s-.06,s+.06,.0,D-.32,out+W-.25,out+W-.13,[.42,.425,.435])
  const N=7,rise=(D-foot)/N,run=.50
  for(let i=1;i<N;i++)box(f,L0-i*run,L0-(i-1)*run,D-i*rise-.05,D-i*rise,out+.06,out+W-.06,WHITE)
  const end=L0-N*run
  const slope=(y0,y1,h,o)=>{for(const q of [1,-1]){const A=[put(f,end,y0,o),put(f,L0,y1,o),put(f,L0,y1+h,o),put(f,end,y0+h,o)];if(q<0)A.reverse();quad(...A,WHITE)}}
  for(const o of [out+.03,out+W-.03])slope(foot-.12,D-.24,.26,o)
  const post=(s,o,y)=>box(f,s-.021,s+.021,y,y+1.1,o-.021,o+.021,WHITE)
  for(const s of [14.45,15.75,17.05,18.35])post(s,out+W-.03,D)
  for(const s of [14.45,15.2])post(s,out+.03,D)
  post(18.35,out+.03,D)
  for(const h of [.55,1.06]){
   box(f,L0,L1,D+h,D+h+.036,out+W-.05,out+W-.014,WHITE);box(f,L0,15.3,D+h,D+h+.036,out+.012,out+.048,WHITE)
   box(f,18.33,18.37,D+h,D+h+.036,out+.03,out+W-.03,WHITE)
   for(const o of [out+.012,out+.048,out+W-.05,out+W-.014])slope(foot+h,D+h,.036,o)
   for(const o of [out+.03,out+W-.032])for(const y of [0,.036]){const A=[put(f,end,foot+h+y,o-.018),put(f,L0,D+h+y,o-.018),put(f,L0,D+h+y,o+.018),put(f,end,foot+h+y,o+.018)];if(!y)A.reverse();A.reverse();quad(...A,WHITE)}
  }
  for(const o of [out+.03,out+W-.03])for(const k of [0,.5])post(end+.06+k*(L0-end),o,foot+k*(D-foot))
  // 段の手前の灰色の盤（消火設備の赤い丸灯つき）
  box(f,13.4,14.95,.80,2.58,1.65,2.10,BOX);box(f,13.37,14.98,2.58,2.62,1.62,2.13,[.36,.365,.375])
  box(f,14.13,14.23,2.36,2.46,2.10,2.12,[.70,.08,.07])
  // 東の先端の監視カメラ2台
  for(const [g,s] of [[S,S.l-1.25],[E,1.25]]){box(g,s-.05,s+.05,5.98,6.05,0,.26,WHITE);box(g,s-.075,s+.075,6.05,6.19,.05,.42,[.80,.80,.79])}
 }
 const n=P.length/3,g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(id),1))
 g.setIndex(Array.from({length:n},(_,i)=>i));g.computeVertexNormals()
 const mat=light.material(0,null,[1,1,1],true,true,46),a='vec3 base=tint*col;'
 if(mat.fragmentShader?.includes(a))mat.fragmentShader=mat.fragmentShader.replace('void main(',GLSL+'\nvoid main(').replace(a,a+'\n base=imSkin(U,base);')
 else console.warn('三菱未来館の道路側 材質の式が変わりました')
 const m=new T.Mesh(g,mat);m.name=name;m.userData.group=46;m.userData.count=count
 meshes.push(m)
 if(scene)scene.add(m)
}
