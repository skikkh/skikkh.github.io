// EXPOホールの南の塔と、迎賓館の東の倉庫、離れて見るEXPOホール。
// 協会の360度実写 807-1・808-3（大屋根リングの上）で、塔と倉庫の壁はつや消しの黒に近い。
// 元の写し込みの壁は青い灰色で、空を映して光っていた。形は変えず、同じ面を貼り替える。
import * as T from './lib/three.module.min.js'
import {depot,ribs} from './ext-j-depot.js'

// 赤と青の差を .015 より小さく保ち、硝子扱い（空の映り込み）を避ける。
const black=[.2,.2,.206]
export function repaint(meshes,light,scene,{name,group,rgb,pick,extra,finish,up}){
 if(meshes.some(m=>m.name===name))return
 const P=[],C=[],V=[],J=[],U=[]
 let venue=0,taken=0
 const put=(k,...q)=>{
  const i=P.length/3
  const [a,b,c]=q,nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),l=Math.hypot(nx,nz)||1
  for(const p of q){P.push(...p);C.push(...k);V.push(venue);U.push(((p[0]-560)*-nz+(p[2]-440)*nx)/l,p[1])}
  J.push(i,i+1,i+2);if(q.length>3)J.push(i,i+2,i+3)
 }
 for(const m of meshes){
  const g=m.geometry,p=g?.attributes.position,I=g?.index?.array
  if(!I||!p?.array||m.isInstancedMesh||m.name.startsWith('倉庫街・'))continue
  const cut=[]
  for(let j=0;j<I.length;j+=3){
   if(I[j]===I[j+1])continue
   const q=[0,1,2].map(k=>{const n=I[j+k];return [p.getX(n),p.getY(n),p.getZ(n)]})
   const e=[0,1,2].map(k=>q[1][k]-q[0][k]),f=[0,1,2].map(k=>q[2][k]-q[0][k])
   const x=e[1]*f[2]-e[2]*f[1],y=e[2]*f[0]-e[0]*f[2],z=e[0]*f[1]-e[1]*f[0],l=Math.hypot(x,y,z)
   const hit=l>1e-6&&pick(q,y/l)
   if(!hit)continue
   if(!taken++)venue=g.attributes.venue?.getX(I[j])||0
   if(rgb&&hit!=='drop')put(up&&y/l>.8?up:rgb,...q)
   cut.push(j)
  }
  if(cut.length){for(const j of cut)I[j+1]=I[j+2]=I[j];g.index.needsUpdate=true}
 }
 if(!taken)return
 extra?.(put)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(J);g.computeVertexNormals()
 const mat=light.material(0,null,[1,1,1],true,true,group)
 if(finish)mat.fragmentShader=mat.fragmentShader.replace(read,read+finish)
 const m=new T.Mesh(g,mat)
 m.name=name;m.userData.group=group
 meshes.push(m)
 if(scene)scene.add(m)
}
const read='if(mapped)base=texture2D(tex,U).rgb;'
// 金属屋根の継ぎ目。立ち上がった合わせ目を、日の当たる側と陰の側の細い線で描く。線が画素より細い遠さでは、同じ割合の濃淡に薄める。
// 間隔は、空中写真（1画素約0.4m）に出た干渉縞の向きと周期から逆算した。ホールは0.446m、倉庫は0.283mの折板。
export const seam=`
    if(n.y>.5&&P.y>(venueGroup==64?5.:7.)){
      float along=0.,pitch=.446,side=0.,rust=0.;
      vec2 hub=P.xz-vec2(380.78,161.35);float reach=length(hub);
      // 塔と、屋根の上へ張り出す箱の天端
      if(venueGroup!=64&&(P.y>20.3||P.y>9.8&&P.y<15.)){along=dot(P.xz,vec2(.9568,.2907));reach=0.;}
      else if(venueGroup==64){pitch=.283;along=dot(P.xz,vec2(.7638,.6455));}
      else if(P.y<15.)along=dot(P.xz,vec2(.2907,-.9568));
      else if(reach<25.6)along=dot(P.xz,vec2(.9568,.2907));
      else{
        // 縁の輪は放射状。東西南北の4か所だけ、幅8mの平行な葺き方。
        if(abs(hub.x)<4.)along=hub.x;
        else if(abs(hub.y)<4.)along=hub.y;
        else{along=atan(hub.y,hub.x)*33.5;pitch=.4477;side=1.;}
      }
      if(P.y>15.){
        // 縁では、照り返しの記録が軒裏の金色を拾って茶色く寄る。その分だけ戻す。
        base*=mix(vec3(1.),vec3(1.03,1.065,1.11),smoothstep(23.,33.,reach));
        // 輪と円の境の茶色い汚れ。空中写真で濃い所だけ。
        float a=degrees(atan(hub.y,hub.x));
        float where=exp(-pow((a+118.)/9.,2.))+.8*exp(-pow((a+140.)/5.,2.))+exp(-pow((abs(a)-178.)/9.,2.))+.9*exp(-pow((a-153.)/8.,2.))+.8*exp(-pow((a-130.)/7.,2.))+.6*exp(-pow((a-114.)/5.,2.))+.8*exp(-pow((a-57.)/7.,2.))+.16;
        float flow=texture2D(grain,P.xz*.11).g;
        rust=where*(1.-smoothstep(.0,1.5,abs(reach-24.9-1.2*(flow-.5))))*smoothstep(.25,.7,flow+.15);
      }
      vec2 step1=side>.5?vec2(-hub.y,hub.x)/reach*33.5/reach:vec2(0.);
      if(side<.5){
        if(venueGroup==64)step1=vec2(.7638,.6455);
        else if(P.y<15.&&reach>0.)step1=vec2(.2907,-.9568);
        else if(reach<25.6)step1=vec2(.9568,.2907);
        else step1=abs(hub.x)<4.?vec2(1.,0.):vec2(0.,1.);
      }
      float px=max(abs(dot(step1,dFdx(P).xz))+abs(dot(step1,dFdy(P).xz)),.0005);
      float at=(fract(along/pitch)-.5)*pitch;
      float rib=venueGroup==64?.05:.02;
      float hold=clamp(rib*2./px,0.,1.),soft=max(px,.004);
      float lit=(1.-smoothstep(rib*.5,rib*.5+soft,abs(at-rib*.5)))*hold,dim=(1.-smoothstep(rib*.5,rib*.5+soft,abs(at+rib)))*hold;
      float panel=floor(along/pitch),tone=fract(sin(panel*12.9898)*43758.5453);
      base*=1.+.045*(tone-.5)*clamp(pitch/px,0.,1.)+.10*lit-.30*dim+.10*(texture2D(grain,P.xz*.017).g-.47);
      base=mix(base,vec3(.42,.315,.245),clamp(rust,0.,1.)*.36);
      // 倉庫の折板は、浅い角度では山の立ち上がりの陰しか見えず暗くなる（リングの上から2〜4度で見た公式VR 807番の1と、動画2本で確認）。上からは元の灰色。
      if(venueGroup==64)base*=mix(.62,1.,smoothstep(.045,.2,abs(normalize(cameraPosition-P).y)));
    }`
const slate=[.414,.431,.438]
const mid=(q,k)=>(q[0][k]+q[1][k]+q[2][k])/3
const top=q=>Math.max(q[0][1],q[1][1],q[2][1])
const HX=380.78,HZ=161.35,away=p=>Math.hypot(p[0]-HX,p[2]-HZ)

export function hallTower(meshes,light,scene){
 repaint(meshes,light,scene,{name:'EXPOホールの南の黒い塔',group:46,rgb:black,up:slate,finish:seam,pick(q){
  const x=mid(q,0),z=mid(q,2)
  // 塔の上から屋根の上へ張り出す箱
  if(q.every(p=>p[0]>382.2&&p[0]<390.2&&p[2]>178.8&&p[2]<194&&p[1]>20.05)&&top(q)>20.2)return true
  return x>383&&x<394.6&&z>189.4&&z<198.6&&q.every(p=>p[0]>382.9&&p[0]<394.7&&p[2]>189.3&&p[2]<198.7)&&top(q)>8.5&&top(q)<26&&!(top(q)<21.4&&q.every(p=>away(p)<34.4))
 }})
}
// 遠景を張り替える時に照明を控え、近景と「外形だけの近景」の両方を、形を読み終えた所（data.js）で同じ素材にする。
let lamp=null
export function warehouseShell(meshes){if(lamp){warehouseWalls(meshes,lamp);warehouseRoof(meshes,lamp)}}
export function warehouseWalls(meshes,light,scene){
 lamp=light
 repaint(meshes,light,scene,{name:'迎賓館の東の倉庫の黒い壁',group:64,rgb:black,finish:ribs,pick(q,up){
  const x=mid(q,0),z=mid(q,2)
  return Math.abs(up)<.3&&x>440&&x<627&&z>265&&z<431&&top(q)>-2.5&&top(q)<9.6
 }})
}
// 離れて見るEXPOホール。筒と段になっていた形を、近景（shine-porch.js）と同じ断面の回転体に替える。
export function hallFar(meshes,light,scene){
 repaint(meshes,light,scene,{name:'EXPOホールの遠景の形',group:46,pick(q){
  const y=top(q)
  return q.every(p=>away(p)<40)&&(y>4.95&&y<5.3||y>15&&y<21.6&&q.every(p=>away(p)<34.6))
 },finish:seam,extra(put){
  const wall=[.945,.933,.914],under=[.855,.702,.463],rim=[.78,.659,.533],roof=slate,sill=[.658,.671,.671],face=[.953,.941,.929]
  // 西が0度、南が正。
  const at=(a,r,y)=>[HX-r*Math.cos(a),y,HZ+r*Math.sin(a)],n=96
  const spin=(rgb,r,y,R,Y,a,b)=>{
   const q=[at(a,r,y),at(b,r,y),at(b,R,Y),at(a,R,Y)]
   put(rgb,...q);
  }
  const ring=[[31.493,-.03],[29.85,5.145],[25.96,17.335],[28.08,17.978],[31.36,19.005],[33.626,19.793],[33.635,19.986],[33.56,20.048],[25.31,20.048]]
  const tone=[wall,wall,under,under,under,rim,rim,roof]
  for(let j=0;j<n;j++){
   const a=j/n*Math.PI*2-Math.PI,b=(j+1)/n*Math.PI*2-Math.PI
   for(let i=1;i<ring.length;i++)spin(tone[i-1],...ring[i-1],...ring[i],a,b)
   put(roof,at(a,25.31,20.048),at(b,25.31,20.048),[HX,20.048,HZ])
  }
  // 正面のひさし。角度、外径、軒の高さは近景と同じ測点。
  const lip=[[-101,31.35,2.834],[-93,33.28,2.907],[-85,35.115,2.99],[-77,36.569,3.045],[-67,37.85,3.135],[-62,38.28,3.206],[-50,38.594,3.337],[-33,38.58,3.523],[-16.25,38.594,3.706],[0,38.608,3.531],[17,38.6,3.35],[23,38.547,3.286],[35,37.808,3.128],[41,37.074,3.07],[47,36.09,3.015],[55,34.47,2.945],[63,32.66,2.863],[66.5,31.684,2.821]]
  for(let j=1;j<lip.length;j++){
   const [d,p,y]=lip[j-1],[e,q,z]=lip[j],a=d*Math.PI/180,b=e*Math.PI/180
   put(sill,at(a,30.3,y+.34),at(a,p,y+.415),at(b,q,z+.415),at(b,30.3,z+.34))
   put(face,at(a,p,y),at(b,q,z),at(b,q,z+.415),at(a,p,y+.415))
   put(wall,at(a,30.5,y),at(b,30.5,z),at(b,q,z),at(a,p,y))
  }
 }})
}

// EXPOホールと倉庫の屋根。元の写し込みは、写真の干渉縞がれんが積みのような模様に写っていた。継ぎ目のある灰色の金属の屋根へ貼り替える。
export function hallRoof(meshes,light,scene){
 repaint(meshes,light,scene,{name:'EXPOホールの金属の屋根',group:46,rgb:slate,finish:seam,pick(q,up){
  const x=mid(q,0),z=mid(q,2),y=mid(q,1)
  if(up<.7||x<345||x>453||z<127||z>212)return false
  // 搬入口の上のくぼみにある白い設備の箱は残す。
  if(y>7.4&&y<9.6)return !(x>409&&x<434&&z>195.5&&z<211)
  return !scene&&y>19.9&&y<21.6&&q.every(p=>away(p)<34.6)&&'drop'
 },extra:scene?null:put=>{
  // 縁の輪。近景の形は輪の上面が淡い黄土色だったので、同じ高さのすぐ上に敷く。
  const at=(a,r,y)=>[HX-r*Math.cos(a),y,HZ+r*Math.sin(a)],n=192
  for(let j=0;j<n;j++){
   const a=j/n*Math.PI*2,b=(j+1)/n*Math.PI*2
   put(slate,at(a,33.56,20.062),at(b,33.56,20.062),[HX,20.075,HZ])
  }
 }})
}
export function warehouseRoof(meshes,light,scene){
 // 倉庫の並びの残り。3つの表示（遠景、近景、外形だけの近景）のどれでも、ここを必ず通る。
 depot(meshes,light,scene)
 repaint(meshes,light,scene,{name:'迎賓館の東の倉庫の屋根',group:64,rgb:slate,finish:seam,pick(q,up){
  const x=mid(q,0),z=mid(q,2),y=mid(q,1)
  return up>.7&&x>440&&x<627&&z>265&&z<431&&y>7.5&&y<9.8
 }})
}
