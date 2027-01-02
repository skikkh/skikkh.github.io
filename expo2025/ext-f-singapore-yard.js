// シンガポール館の北。大屋根リング側の芝の休憩所（白い上屋、長椅子）。黒い小屋は元からあると、その東のアスファルトの庭。
// 根拠: 協会の360度実写 570-0、572-0・1（リング下から東を見る）と大阪市の2025年の空中写真（1画素約0.4m）。
// 上屋の軒の高さと格子は、写真の立ち位置を(-316,1.65,-31.4)と解いて測った。誤差は平面約1m、高さ約0.3m。
// 庭の建物の位置と大きさは空中写真。形は来場者の写真（Wikimedia Commons「シンガポール館2025.jpg」、2025-06-21 11:57、晴れ、リングの屋上から）で直した。
// 白い箱3つは丸い屋根のテント、ユニット棟の屋根の折り目は長手方向、棟の間は亜鉛色の樋、南側に黒い塀と室外機、西の端に生成り色の水槽。
// 庭に向く面の幅の広い暗い戸、西の棟の高窓、テントの北の口が開いていることは、協会のリング上の360度実写 RU-in53（朝）で読んだ。
// 扉の位置、テントの高さ（約2.7m）、水槽の高さ（約1.9m）は推定。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {accessMaterials} from './service-lanes.js'

// 上屋。Uは長手（ほぼ南）、Vは妻（ほぼ東）。
const o=[-294.4,-37],e1=[-.0867,.9962],e2=[.9962,.0867],L=15.5,W=10.7
const at=(u,v)=>[o[0]+u*e1[0]+v*e2[0],o[1]+u*e1[1]+v*e2[1]]
const angU=Math.atan2(e1[1],e1[0]),angV=Math.atan2(e2[1],e2[0])
const bays=[.25,5.25,10.25,15.25],sides=[.35,W-.35]
const fence=[[-282.7,-39.4],[-282.9,-28],[-283.2,-16.35]]
// 屋根の外形 [西,北,東,南,棟の数,棟を並べる向き,壁の色]
const units=[[-281.5,-34.2,-275.3,-24.3,4,'z',0xe8dfd0],[-278.2,-22.6,-268.8,-16.6,4,'x',0xe8dfd0],[-263,-21.4,-258.3,-15.6,2,'x',0xe8dfd0]]
// 白いテント [西,北,東,南,桁の数,北の口が開いているか]。南の端は開いている。
const tents=[[-268.4,-21.7,-264.4,-16.1,4,1],[-257.6,-21.8,-253.9,-16.1,4,1],[-282.4,-22,-279.8,-18.8,3,0]]
const tank=[-282.3,-18.35,-280.2,-17.1],south=[[-283.2,-16.35],[-254,-14.75]]
// 最南段の西の2列は、元からある若木と重なるので置かない。
const seats=[]
for(const [z,x,n]of [[-30,-300.25,1],[-26.8,-300.5,2],[-22.7,-300.8,2],[-19.2,-301.1,1]])for(let c=0;c<3+(z>-20?2:0);c++)for(let k=0;k<n;k++)for(const s of[-.215,.215])if(z< -20||c>1)
 seats.push([x+c*1.62+s,z+(k-(n-1)/2)*1.82+.04*c])
export const yardFBlocks=[
 {points:fence,h:2},{points:south,h:2},
 ...[...tents,tank].map(([a,b,c,d])=>({points:[[a,d],[a,b],[c,b],[c,d]],h:2.5})),
 ...units.map(([a,b,c,d])=>({points:[[a,b],[c,b],[c,d],[a,d],[a,b]],h:2.7})),
 {points:[at(bays[0],.35),at(bays[1],.35)],h:.95},{points:[at(bays[2],.35),at(bays[3],.35)],h:.95},
 ...bays.flatMap(u=>sides.map(v=>({points:[at(u-.08,v),at(u+.08,v)],h:3})))]
export function yardFSeat(x,z){return x> -302.5&&x< -292.5&&z> -32.5&&z< -17&&seats.some(([a,b])=>Math.abs(x-a)<.42&&Math.abs(z-b)<1.1)}

export function singaporeYard(scene,light,ground){
 const lawn=workbench(scene,light,'シンガポール館の北の上屋',-290,-28,16,ground)
 const base=(x,z)=>ground(x,z)
 const white=0xf2f2ef,al=0xc6c9ca,dark=0x232527
 const eave=3.05,peak=4.95,roofY=v=>peak-(peak-eave)*Math.abs(v-W/2)/(W/2)
 const xyz=(u,y,v)=>{const p=at(u,v);return [p[0],y,p[1]]}
 // 膜は桁ごとに張り、桁と桁の間がわずかにたるむ。両面を作る。
 for(const s of[0,1]){
  const P=[],J=[],nu=24,nv=6
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
   const u=L*i/nu,v=s?W/2+W/2*j/nv:W/2-W/2*j/nv,t=((u-.25)/5%1+1)%1
   P.push(xyz(u,roofY(v)-.055*Math.sin(Math.PI*t)*Math.sin(Math.PI*j/nv),v))
  }
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1,f=[a,a+1,b,b,a+1,b+1];if(!s)f.reverse();J.push(...f)}
  lawn.surface(P,J,white)
  lawn.surface(P.map(([x,y,z])=>[x,y-.02,z]),J.slice().reverse(),0xe6e6e1)
  // 軒先の垂れ幕
  const v=s?W:0;lawn.strip(at(0,v),at(L,v),eave-.36,eave+.01,.03,white)
  lawn.strip(at(0,sides[s]),at(L,sides[s]),eave-.27,eave-.1,.1,al)
 }
 // 妻の三角の幕
 for(const u of[.02,L-.02]){const P=[xyz(u,eave-.3,0),xyz(u,eave-.3,W),xyz(u,eave,W),xyz(u,peak,W/2),xyz(u,eave,0)],J=[0,1,2,0,2,3,0,3,4];lawn.surface(P,J,white);lawn.surface(P,J.slice().reverse(),white)}
 for(const u of bays){
  for(const v of sides){
   const [x,z]=at(u,v),g=base(x,z)
   lawn.box(x,g+eave/2-.05,z,.12,eave-.1,.18,angU,al)
   lawn.box(x,g+.03,z,.36,.06,.36,angU,0x8f9496)
  }
  for(const s of[0,1])lawn.pipe(xyz(u,roofY(sides[s])-.13,sides[s]),xyz(u,peak-.15,W/2),.05,al,'普通',6)
  lawn.pipe(xyz(u,4.05,2.95),xyz(u,4.05,W-2.95),.035,al,'普通',6)
 }
 for(const v of[W*.25,W/2,W*.75])lawn.pipe(xyz(bays[0],roofY(v)-.13,v),xyz(bays[3],roofY(v)-.13,v),.03,al,'普通',6)
 // 筋交いは端の桁間だけ
 for(const v of sides)for(const [a,b]of [[bays[2],bays[3]],[bays[0],bays[1]]]){lawn.pipe(xyz(a,.5,v),xyz(b,2.75,v),.011,0xa9adae,'普通',5);lawn.pipe(xyz(a,2.75,v),xyz(b,.5,v),.011,0xa9adae,'普通',5)}
 // 西の端の桁間にある木の格子の低い囲い。中央の桁間が出入口。
 for(const [a,b]of [[bays[2],bays[3]],[bays[0],bays[1]]]){
  const v=.2,wood=[0xa36a40,0xba8450]
  lawn.strip(at(a,v),at(b,v),.86,.93,.07,wood[1]);lawn.strip(at(a,v),at(b,v),.04,.11,.05,wood[0])
  for(let u=a;u<=b+.01;u+=1)lawn.box(...[at(u,v)[0],.47,at(u,v)[1]],.06,.86,.06,angU,wood[0])
  for(let j=-5;j<30;j++)for(const d of[-1,1]){
   const s0=a+j*.17,lo=Math.max(0,a-s0),hi=Math.min(.75,b-s0);if(hi-lo<.03)continue
   const y1=d>0?lo+.11:.86-lo,y2=d>0?hi+.11:.86-hi,w=v+d*.014
   const q=[xyz(s0+lo,y1-.024,w),xyz(s0+hi,y2-.024,w),xyz(s0+hi,y2+.024,w),xyz(s0+lo,y1+.024,w)]
   lawn.surface(q,[0,1,2,0,2,3],wood[d>0?0:1]);lawn.surface(q,[2,1,0,3,2,0],wood[d>0?0:1])
  }
 }
 // 入口の白い案内。文面は読めないため無地で、上の桃色の帯だけ写す。
 {const [x,z]=at(5.6,-.5);lawn.box(x,.9,z,.05,1.74,.52,angV,0xf1f2f3);lawn.box(x-.028,1.62,z,.006,.2,.34,angV,0xd8587c);lawn.box(x,.025,z,.4,.05,.56,angV,0x9a9fa2)}
 lawn.end()

 const front=workbench(scene,light,'シンガポール館の北の長椅子',-298,-27,12,ground)
 for(const [x,z]of seats){
  const g=base(x,z)
  for(const d of[-.137,0,.137])front.box(x+d,g+.395,z,.13,.07,1.78,.0867,0xd9c4a6)
  for(const e of[-.8,.8]){for(const d of[-.17,.17])front.box(x+d,g+.18,z+e,.03,.36,.045,0,dark);front.box(x,g+.015,z+e,.37,.03,.045,0,dark);front.box(x,g+.35,z+e,.37,.02,.045,0,dark)}
 }
 front.end()

 const yard=workbench(scene,light,'シンガポール館の北の庭',-270,-27,20,ground)
 // 芝と庭を分ける黒い板塀。上端は目の高さより少し上。
 for(const [a,b]of[[fence[0],fence[1]],[fence[1],fence[2]],south]){
  const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.8)
  for(let j=0;j<n;j++){
   const p=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],q=[a[0]+(b[0]-a[0])*(j+.985)/n,a[1]+(b[1]-a[1])*(j+.985)/n]
   yard.strip(p,q,.06,1.96,.04,0x1c1d1f);yard.strip(p,q,.99,1.03,.06,0x2c2e31);yard.box(p[0]+.06,1,p[1],.06,2,.06,0,0x2c2e31)
  }
 }
 for(const [x0,z0,x1,z1,n,axis,color]of units){
  const w=x1-x0,d=z1-z0,h=2.6
  yard.box((x0+x1)/2,.09,(z0+z1)/2,w-.1,.1,d-.1,0,0x6d7072)
  for(let i=0;i<n;i++){
   const cx=axis==='x'?x0+w*(i+.5)/n:(x0+x1)/2,cz=axis==='z'?z0+d*(i+.5)/n:(z0+z1)/2,a=axis==='x'?w/n:w,b=axis==='z'?d/n:d
   yard.box(cx,h/2+.14,cz,a-.07,h-.02,b-.07,0,color)
   yard.box(cx,h+.2,cz,a-.02,.12,b-.02,0,0xdedcd2)
   for(const sx of[-1,1])for(const sz of[-1,1])yard.box(cx+sx*(a/2-.06),h/2+.14,cz+sz*(b/2-.06),.1,h,.1,0,0xcfcdc4)
   // 屋根の浅い折り目
   const long=a>b
   for(let k=1;k<6;k++)yard.box(long?cx:cx-a/2+a*k/6,h+.27,long?cz-b/2+b*k/6:cz,long?a-.06:.035,.03,long?.035:b-.06,0,0xd8d7cd)
   // 隣の棟との間の樋
   if(i)yard.box(axis==='x'?cx-a/2:cx,h+.275,axis==='z'?cz-b/2:cz,axis==='x'?.13:a+.05,.04,axis==='z'?.13:b+.05,0,0xb4bbc1)
   // 並びの両端の壁に見える、約90cmごとの板の継ぎ目。
   for(let k=1;k<7;k++)for(const s of[-1,1])if(s<0?i===0:i===n-1)yard.box(axis==='x'?cx+s*(a/2-.034):cx-a/2+a*k/7,h/2+.14,axis==='x'?cz-b/2+b*k/7:cz+s*(b/2-.034),axis==='x'?.008:.014,h-.1,axis==='x'?.014:.008,0,0xb7ae9f)
   // 南の壁ぎわの室外機
   if(axis==='x'){const z=cz+b/2+.28,x=cx-.35;yard.box(x,.38,z,.80,.58,.30,0,0xd9dad7);yard.box(x-.10,.38,z+.152,.50,.50,.008,0,0x3a3c3e);for(let k=0;k<7;k++)yard.box(x-.10,.17+k*.07,z+.158,.50,.012,.008,0,0xd9dad7);yard.box(x,.05,z,.70,.08,.24,0,0x6d7072)}
   // 庭に向く面の戸。銀の枠に、上は暗い硝子、下は茶の板。位置は近似。
   if(axis==='x'){const z=cz-b/2+.02
    yard.box(cx,1.2,z,1.46,2.06,.05,0,0xc9ccce);yard.box(cx,1.62,z-.024,1.34,1.10,.02,0,0x1d1f22);yard.box(cx,.62,z-.024,1.34,.84,.02,0,0x3d2822);yard.box(cx,1.2,z-.03,.05,2.0,.03,0,0x6d6660)
    if(!i&&n===4)for(const [u,y,q]of[[-.34,1.62,.26],[.22,1.36,.2]])yard.box(cx+u,y,z-.037,.24,q*1.25,.006,0,0xe9ebec)
    yard.box(cx+a*.36,2.46,z-.04,.12,.1,.08,0,0xe4e6e4)}
   else{
    // 西の棟: 東に戸、西の中の2区画に横長の高窓、北の端に四角い窓。
    const x=cx+a/2-.02;yard.box(x,1.18,cz-.3,.05,1.96,.86,0,0xc9ccce);yard.box(x+.03,1.12,cz,.05,.05,.05,0,0x55595c)
    const p=cx-a/2+.02;yard.box(p-.04,2.44,cz-.95,.08,.1,.12,0,0xe4e6e4)
    if(i===1||i===2){yard.box(p,2.1,cz,.05,.56,1.46,0,0xc9ccce);yard.box(p-.022,2.1,cz,.02,.48,1.38,0,0x1d1f22);yard.box(p-.03,2.1,cz,.02,.48,.04,0,0xb9bcbd)}
    if(!i){const z=cz-b/2+.02;yard.box(cx+.3,1.62,z,1.02,1.1,.05,0,0xc9ccce);yard.box(cx+.3,1.62,z-.022,.94,1.02,.02,0,0x1d1f22);yard.box(cx+.3,1.62,z-.03,.04,1.02,.02,0,0xb9bcbd)}
   }
  }
 }
 // テント。丸い屋根の白い膜を桁ごとに張り、桁の間がたるむ。
 for(const [x0,z0,x1,z1,n,open]of tents){
  const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,g=base(cx,(z0+z1)/2),nu=n*6,nv=16,side=1.95,rise=.75,P=[],J=[]
  // t は0〜16で、西の裾から棟を越えて東の裾まで。
  const cut=(t,k)=>{
   if(t<=4)return [x0+.06*k,t/4*side];if(t>=12)return [x1-.06*k,(16-t)/4*side]
   const a=Math.PI*(t-4)/8;return [cx-Math.cos(a)*(w/2-.06*k),side+Math.sin(a)*(rise-.09*k)]}
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const [x,y]=cut(j,Math.sin(Math.PI*(i%6)/6));P.push([x,g+y+.02,z0+d*i/nu])}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;J.push(a,b,a+1,a+1,b,b+1)}
  yard.surface(P,J,0xf1f2f1);yard.surface(P.map(([x,y,z])=>[x+(cx-x)*.012,y-.02,z]),J.slice().reverse(),0xd5d7d7)
  // 北の端の幕。開いている棟は、上の半月と、両脇に寄せた幕だけ。
  const E=[],F=[],A=open?4:0,B=open?12:nv;for(let j=A;j<=B;j++){const [x,y]=cut(j,0);E.push([x,g+y+.02,z0+.01])}E.push([cx,g+(open?side:1),z0+.01])
  for(let j=0;j<B-A;j++)F.push(j,j+1,B-A+1)
  yard.surface(E,F,0xf1f2f1);yard.surface(E,F.slice().reverse(),0xd5d7d7)
  if(open)for(const e of[-1,1])for(let k=0;k<4;k++)yard.box((e<0?x0:x1)-e*(.08+k*.1),g+side/2+.02,z0+.05+(k%2)*.07,.11,side,.03,0,k%2?0xdfe1e0:0xeff0ef)
  for(let i=0;i<=n;i++){const z=z0+.03+(d-.06)*i/n,q=t=>{const [x,y]=cut(t,0);return [x+(cx-x)*.03,g+y-.03,z]};for(let j=0;j<nv;j+=2)yard.pipe(q(j),q(j+2),.021,0xaeb2b4,'普通',5)}
 }
 // 水槽。生成り色の板、縦の帯、下の台。
 {const [a,b,c,d]=tank,x=(a+c)/2,z=(b+d)/2,g=base(x,z)
  yard.box(x,g+.07,z,c-a+.1,.14,d-b+.1,0,0x6d7072);yard.box(x,g+1.02,z,c-a,1.76,d-b,0,0xe6dcc3);yard.box(x,g+1.92,z,c-a+.06,.05,d-b+.06,0,0xece4cf)
  for(const s of[-.32,.32])yard.box(a-.012,g+1.02,z+s,.02,1.8,.035,0,0x6f7580)}
 yard.end()

 // 27件目の車路の西の端から黒い板塀までの、残りのアスファルト
 const ring=[[-282.4,-39.5],[-277,-37.95],[-277,-18.5],[-254,-14.5],[-253.6,-15.3],[-282.8,-15.8]],P=[],U=[],C=[],J=[]
 const v=ring.map(p=>new T.Vector2(...p))
 for(const [x,z]of ring){P.push(x,ground(x,z)+.007,z);U.push(11+x*.001,z);C.push(.353,.370,.384)}
 for(const [a,b,c]of T.ShapeUtils.triangulateShape(v,[])){const up=(v[b].y-v[a].y)*(v[c].x-v[a].x)-(v[b].x-v[a].x)*(v[c].y-v[a].y);J.push(a,...(up>0?[b,c]:[c,b]))}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J);g.computeVertexNormals()
 const m=accessMaterials(light).pavement
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    float roadFar=smoothstep(2.,11.,length(cameraPosition-P));
    vec2 turned=mat2(.829,.559,-.559,.829)*P.xz;
    float roadStain=.6*texture2D(grain,turned*.0231).g+.4*texture2D(grain,turned.yx*.0587).r-.47;
    base*=1.+(1.-roadFar)*(.05*(grit-.548)+(.20*(noise2(P.xz*83.)-.5)+.12*(noise2(turned*37.)-.5))*(1.-smoothstep(.006,.03,fwidth(P.x)+fwidth(P.z))))+.24*roadStain;`)
 m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const road=new T.Mesh(g,m);road.name='シンガポール館の北の庭のアスファルト';scene.add(road)
}
