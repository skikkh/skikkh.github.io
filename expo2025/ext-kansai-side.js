// 関西パビリオン（1-5）の西と北の壁、赤茶の前庭、北隣の3階建て（1-3）。
// 協会の360度実写 RL-out21・22 で壁の色と扉、窓の並びを、大阪市の2025年空中写真で屋根の文字と舗装の境を確認した。
// 正面の切り絵と東の側面は既設のまま。壁の形と高さも変えない。
import {kansaiLift} from './ext-e-kansai.js'
import {kansaiRear,rearWall,westDoors} from './ext-e-kansai-rear.js'
import * as T from './lib/three.module.min.js'

const WHITE=[.71,.735,.79],TAN=[.545,.485,.425]
// 西の壁: u は南の角から北へ。隣の棟: u は北西の角から東へ、v は南へ。
const K={x:275.07,z:-216.33,a:.2872,b:-.9579},N={x:292.27,z:-273.54,a:.9582,b:.2863}
const at=(o,x,z)=>[(x-o.x)*o.a+(z-o.z)*o.b,(x-o.x)*-o.b+(z-o.z)*o.a]
// 空中写真を 0.4×0.6m の升目で読んだ屋根の文字。
const LETTERS=[
'.....#######........#######.........####.......###.......###.......####.......',
'....#########.....###########.....#######.....#####.....####......######......',
'...####....####..#####....###.....########.....###....####.......########.....',
'.####........####..####...........########....####...####........########.....',
'.####........####...#####.......#####..####....########.........####..####....',
'.####........####.....####......####...#####..#########........####....####...',
'.####........####......####.....############...####..####......############...',
'...###.....####..####....####...####...#####...###....####.....####....####...',
'....####..####....####...####..#####....#####.#####....####...#####....#####..',
'.....########......########...####........####.###.......###.####........####.']
function build(){
 const P=[],C=[],V=[],J=[]
 return {
  P,
  put(q,rgb,venue){
   const i=P.length/3
   for(const p of q){P.push(...p);C.push(...rgb);V.push(venue)}
   for(let k=2;k<q.length;k++)J.push(i,i+k-1,i+k)
  },
  mesh(material,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
   g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
   g.setIndex(J);g.computeVertexNormals()
   const m=new T.Mesh(g,material)
   m.name=name;m.userData.group=1
   return m
  }
 }
}
// scene を渡すと、離れて見るときの軽い形を同じ色にそろえる（扉と窓は近景だけ）。
export function kansaiWest(meshes,light,scene){
 const name='関西パビリオン 西の壁と隣の棟'
 if(meshes.some(m=>m.name===name))return
 const o=build();let main=0,near=0,rear=0
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==1||!scene&&m.userData.label!=='3-1-0')continue
  const cut=[],venue=g.attributes.venue
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   const x=(t[0][0]+t[1][0]+t[2][0])/3,z=(t[0][2]+t[1][2]+t[2][2])/3
   // 正面の右に続く低い棟の南と、段の上がり。687、688-0・1では、日よけの奥に白い無地の壁が続く。
   if(t.every(q=>q[0]>290.2&&q[0]<312&&q[2]> -205.5&&q[2]< -189)){
    const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
    const nx=e[1]*f[2]-e[2]*f[1],ny=e[2]*f[0]-e[0]*f[2],nz=e[0]*f[1]-e[1]*f[0],l=Math.hypot(nx,ny,nz)
    if(l>1e-6&&Math.abs(ny)<.1*l&&nx<.5*l){o.put(t.map(([X,Y,Z])=>[X+nx/l*.01,Y,Z+nz/l*.01]),WHITE,venue?.getX(I[i])||0);cut.push(i)}
    continue
   }
   if(x<274||x>347||z< -276||z> -215)continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
   const nx=e[1]*f[2]-e[2]*f[1],ny=e[2]*f[0]-e[0]*f[2],nz=e[0]*f[1]-e[1]*f[0],l=Math.hypot(nx,ny,nz)
   if(l<1e-6||Math.abs(ny)>.3*l)continue
   // 裏の黒い棟、白い倉庫、XD HALL の壁は ext-e-kansai-rear.js が張り直す。
   if(rearWall(t,nx/l,nz/l)){cut.push(i);rear++;continue}
   if(x>325)continue
   const id=venue?.getX(I[i])||0,k=t.map(q=>at(K,q[0],q[2])),n=t.map(q=>at(N,q[0],q[2]))
   const white=k.every(([u,v])=>u>-.05&&u<33.5&&Math.abs(v)<.5)&&nx/l< -.8||t.every(([X,,Z])=>Math.abs((X-284.63)*.2872-(Z+248.21)*.9579)<.6)&&nz/l< -.8
   const grey=n.every(([u,v])=>u>-.4&&u<33.4&&v>-.4&&v<21.6)
   if(!white&&!grey)continue
   if(white){main=id;cut.push(i);continue}
   if(white)main=id;else near=id
   // 館内の器具の端が壁から少し出るため、白い壁は3cm外へ出す。
   o.put(white?t.map(([X,Y,Z])=>[X+nx/l*.03,Y,Z+nz/l*.03]):t,white||nz/l<.8?WHITE:TAN,id);cut.push(i)
  }
  if(cut.length){for(const i of cut)I[i+1]=I[i+2]=I[i];g.index.needsUpdate=true}
 }
 if(!o.P.length)return
 const pt=(f,u,y,v)=>[f.x+u*f.a-v*f.b,y,f.z+u*f.b+v*f.a]
 // 屋根。北は文字のある灰色、中央は白、南は灰色の波板。
 const roof=(rgb,l,r,b,t,y)=>o.put([pt(N,l,y,b),pt(N,l,y,t),pt(N,r,y,t),pt(N,r,y,b)],rgb,near)
 roof([.70,.72,.73],.1,32.8,.1,7.75,7.69);roof([.86,.87,.87],.1,32.8,8,13,8.07);roof([.68,.70,.71],.1,32.8,13.1,20.95,7.69)
 LETTERS.forEach((row,j)=>{for(const m of row.matchAll(/#+/g))roof([.215,.235,.262],1.3+m.index*.4,1.3+(m.index+m[0].length)*.4,.55+j*.6,1.15+j*.6,7.73)})
 if(!scene){
  // 壁の外は西。u は北へ進む。
  const box=(f,rgb,l,r,b,t,d,e,id)=>{
   const w=f===K?(u,y,q)=>pt(K,u,y,-q-.03):(u,y,q)=>pt(N,-q,y,u)
   const flip=f===K
   const put=(q,k=1)=>o.put(flip?q:q.reverse(),rgb.map(n=>n*k),id)
   put([w(r,b,e),w(l,b,e),w(l,t,e),w(r,t,e)])
   put([w(l,b,e),w(l,b,d),w(l,t,d),w(l,t,e)],.9);put([w(r,b,d),w(r,b,e),w(r,t,e),w(r,t,d)],.9)
   put([w(l,t,d),w(r,t,d),w(r,t,e),w(l,t,e)]);put([w(l,b,e),w(r,b,e),w(r,b,d),w(l,b,d)],.6)
  }
  // 南寄りの扉と庇、札、壁の継ぎ目。奥の扉と設備箱は位置の誤差が大きく置かない。
  const pale=[.70,.70,.69]
  box(K,pale,1.45,2.45,.05,2.25,0,.03,main)
  for(const [l,r]of [[1.38,1.45],[2.45,2.52]])box(K,[.6,.6,.6],l,r,0,2.32,0,.06,main)
  box(K,[.6,.6,.6],1.38,2.52,2.25,2.32,0,.06,main);box(K,[.8,.8,.79],1.25,2.75,2.45,2.51,0,.8,main)
  box(K,[.36,.37,.38],.75,1.22,4.35,4.85,0,.02,main);box(K,WHITE,.86,1.11,4.46,4.74,.02,.024,main)
  box(K,[.675,.70,.755],0,21.3,3.13,3.17,0,.012,main)
 }
 // 西の壁は、南から21.4mまでが白い。その先は黒い金属板の棟（749番、690-0、627-1）。館内の器具の端が壁から少し出るため3cm外へ出す。
 const w=(u,y)=>pt(K,u,y,-.03)
 o.put([w(21.42,0),w(0,0),w(0,5.4),w(21.42,5.4)],WHITE,main)
 westDoors((q,rgb)=>o.put(q,rgb,main))
 const m=o.mesh(kansaiLift(light.material(0,null,[1,1,1],true,false,1)),name)
 meshes.push(m)
 if(scene)scene.add(m)
 if(!rear)console.error('E09 裏の棟の面が見つからない')
 const r=kansaiRear(light,!!scene);meshes.push(r);if(scene)scene.add(r)
}
// 正面の赤茶の舗装。境は空中写真、大屋根リング側は床の外周に沿う。
export function kansaiYard(scene,light){
 // 687-4、688-1・4。赤茶の面は柱際の側溝（半径337.86m）に接し、南は飲食席の日よけの下まで続く。
 const R=340.65,arc=[] // 実写688-4、689-2: 赤茶の縁は半径340.52の側溝の外側に付く
 for(let i=0;i<=24;i++){const a=.9205+(1.0500-.9205)*(1-i/24);arc.push([R*Math.sin(a),-R*Math.cos(a)])}
 const ring=[[275.07,-216.33],[290.28,-200.19],[291.18,-200.41],[295.47,-189.37],[309.2,-193.6],[308.6,-189],[306.8,-183],[306,-177.5],...arc]
 const tri=T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),[]),P=[],C=[]
 const face=(q,y,rgb)=>{
  if((q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])>0)q=[q[0],q[2],q[1]]
  for(const [x,z]of q){P.push(x,y,z);C.push(...rgb)}
 }
 for(const t of tri)face(t.map(i=>ring[i]),.0035,[1,1,1])
 // 西の境の側溝の蓋。
 const a=ring[0],b=arc.at(-1),l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l*.17,nz=-(b[0]-a[0])/l*.17
 // 689番では、幅約0.27mの明るい鋼の格子と、その店側に幅約0.4mの濃い茶色の骨材の帯。[長さ方向の範囲, 横の範囲]
 const side=(s0,s1,t0,t1,y,rgb)=>{const at=(s,t)=>[a[0]+(b[0]-a[0])*s/l+nx/.17*t,a[1]+(b[1]-a[1])*s/l+nz/.17*t],q=[at(s0,t0),at(s1,t0),at(s1,t1),at(s0,t1)];face([q[0],q[1],q[2]],y,rgb);face([q[0],q[2],q[3]],y,rgb)}
 const steel=[.60,.77,.88]
 side(0,l,-.40,0,.005,[.70,.67,.62]);side(0,l-.5,0,.27,.006,[.20,.24,.25])
 for(const [t0,t1]of [[0,.022],[.125,.145],[.248,.27]])side(0,l-.5,t0,t1,.009,steel)
 for(let s=.05;s<l-.5;s+=.11)side(s,s+.026,.022,.248,.008,steel)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.computeVertexNormals()
 const mat=light.material(17,null,[.645,.55,.548],true)
 mat.polygonOffset=true;mat.polygonOffsetFactor=-2;mat.polygonOffsetUnits=-12
 const m=new T.Mesh(g,mat)
 m.name='関西パビリオン 赤茶の前庭'
 // 白い壁とリングの軒からの照り返し。日陰だけに足し、日なたには掛けない（店先の床と同じ値）。
 mat.fragmentShader=mat.fragmentShader.replace('  vec3 result=base*(',`  light+=vec3(.776,.765,.707)*(1.-dusk)*(1.-after)*(1.-rain*.74)*(1.-.79*direct)*(.69+.31*ambientLight);
  float yardPix=max(fwidth(P.x),fwidth(P.z));
  // 骨材の粒。隣の北の店先の床と同じ式。
  base*=1.+.27*(noise2(P.xz*97.)-.5)*(1.-smoothstep(.006,.030,yardPix))+.12*(noise2(P.xz*31.+7.)-.5)*(1.-smoothstep(.02,.11,yardPix))+.035*(noise2(P.xz*.37)-.5);
  // 前庭の石の渦巻き。施工記録の写真、空中写真（中心と半径）、688-0の柵の奥で同じ模様を確認。細い石を横に並べ、両側を淡い石で縁取る。
  {
    vec2 q=P.xz-vec2(282.64,-196.0);float rr=length(q),turn=atan(q.y,q.x);
    // 外へ向かって時計回り（真上から見て）。半周ごとに約1.55倍。
    float lap=(log(max(rr,.05)/2.65)/.1395-turn)/6.2831853+.5;
    float arm=(floor(lap)*6.2831853+turn),mid=2.65*exp(.1395*arm),w=.075+.048*mid;
    float off=rr-mid;
    float on=(1.-smoothstep(w-yardPix*.6,w+yardPix*.6,abs(off)))*step(arm,2.2)*step(-17.5,arm);
    float rim=smoothstep(w-.045-yardPix*.5,w-.045+yardPix*.5,abs(off));
    float run=mid/.1395*1.0097/.062,slip=fract(run),row=floor(run);
    float gap=(1.-smoothstep(.10,.22,min(slip,1.-slip)))*(1.-smoothstep(.012,.035,yardPix));
    vec3 stone=vec3(.455,.455,.462)*(.86+.34*fract(sin(row*12.9898)*43758.5453));
    stone=mix(stone,vec3(.25,.248,.25),gap*.75);
    stone=mix(stone,vec3(.62,.61,.60),rim);
    base=mix(base,stone,on);
  }
  vec3 result=base*(`)
 scene.add(m)
}
