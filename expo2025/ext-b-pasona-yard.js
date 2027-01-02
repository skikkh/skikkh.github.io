// パソナ館（PASONA NATUREVERSE）の前庭。青い幕の日よけ10張、赤い切り文字の台、列をつくる柵の柱、食事場所の卓と畳んだ傘、
// 長い板石の床と縁の溝蓋。3Dには床の色分けしかなかった。
// 日よけ、白い天幕、床の縁の位置と向きは大阪市の2025年の空中写真（1画素約0.4m）から。誤差は0.5m前後。
// 形と高さ、文字の台は協会の360度実写 936-0・1・4、937-0・1・4 から。文字の位置は937の立ち位置を貝殻の先と端から逆算して置いた（誤差1m前後）。
// 柵の柱、卓、畳んだ傘の1本ごとの位置は写真の並びからの推定。
// 人物像2体とその円い台、売店の正面と看板、立て看板の文字は、正確な資料がないか別の担当の範囲なので置かない。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {accessMaterials} from './service-lanes.js'
const deg=Math.PI/180
const turn=(x,z,a)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return (u,v)=>[x+u*c-v*s,z+u*s+v*c]}
// 日よけ: 中心X, 中心Z, 長手の向き（度）
const shades=[[-397.05,-147.1,-30.5],[-395.9,-144.15,-25],[-399.9,-142,-32.5],[-388.5,-151.25,-24],[-387.1,-148.2,-24],[-383.9,-152.4,-8.5],[-382.5,-149.5,-8.5],[-378.3,-149.4,107.8],[-375.15,-148.5,107.8],[-371.95,-147.55,107.8]]
const L=4,W=3.1,H=3
const floor=[[-404.6,-146.9],[-398.1,-149.3],[-394.8,-151.3],[-386.7,-154.6],[-379.4,-153.3],[-370,-150.4],[-362.2,-147.2],[-358.9,-145.6],[-360,-137],[-364.6,-135.6],[-369.5,-137.8],[-390,-139.4],[-403.6,-133.6],[-407.3,-138.2]]
const letters=turn(-374.6,-151.35,17.8)
const drain=floor.slice(0,8)
const along=(P,step)=>P.slice(1).flatMap((b,i)=>{const a=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/step));return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])})
// 柵の柱: 列の両端と本数
const queues=[[[-403,-145.6],[-399.6,-147.4],3],[[-399.6,-139.3],[-396.3,-141.4],3],[[-403.4,-143.4],[-402.2,-140.5],2]]
// 936-0・1の写真から床へ戻した位置（立ち位置は日よけの柱7本の足元で解いた。誤差0.5m前後）
const single=[[-386.96,-152.6],[-383.82,-151.96],[-381.7,-152.26],[-377.23,-150.35],[-381.24,-149.65],[-382.67,-149.41],[-384.54,-149.53],[-381.51,-152.96],[-395.88,-147.66],[-397.01,-144.1],[-396.12,-141.97],[-397.75,-145.2]]
const poles=queues.flatMap(([a,b,n])=>Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)])).concat(single)
const bundles=[[-388.85,-154.0,5,62],[-390.45,-153.25,6,62],[-391.1,-153.0,5,62],[-395.38,-151.17,3,150],[-396.85,-149.95,3,62],[-378.75,-153.0,4,197]]
// 使わない柱は、前庭の縁に1列へ寄せてある。台が順に重なる（936-0・1）。
for(const [x,z,n,a]of bundles)for(let i=0;i<n;i++)poles.push([x+.105*i*Math.cos(a*deg),z+.105*i*Math.sin(a*deg),i*.0075,a*deg])
const tables=[[-377.3,-146.9,18],[-374.3,-146.4,18],[-373.7,-148.9,18],[-371.4,-145.6,18],[-370.6,-148.4,20],[-368.6,-146.7,30],[-367.7,-148.3,20]]
const parasols=[[-376,-147.6],[-371.3,-146.75],[-369.7,-147.2],[-367.6,-147],[-366.2,-147.4],[-364.6,-146.7]]
const tents=[[-368.6,-143.3,42,3.1],[-366,-142.1,30,2.7],[-363.6,-138.6,-38,2.4]]
const ring=(at,p,q)=>[[-p,-q],[p,-q],[p,q],[-p,q],[-p,-q]].map(e=>at(...e))
const legs=[[-1,-1],[1,-1],[1,1],[-1,1]]
const legAt=([x,z,a])=>{const at=turn(x,z,a);return legs.map(([s,t])=>at(s*(L/2-.06),t*(W/2-.06)))}
export const pasonaBlocks=[
 {points:ring(letters,4.3,.5),h:1.5},
 ...shades.flatMap(s=>legAt(s).map(([x,z])=>({points:ring(turn(x,z,s[2]),.17,.17),h:.5}))),
 ...tables.map(([x,z,a])=>({points:ring(turn(x,z,a),.9,.4),h:.72})),
 ...parasols.map(([x,z])=>({points:ring(turn(x,z,0),.25,.25),h:.4})),
 ...bundles.map(([x,z,n,a])=>({points:ring(turn(x+.0525*(n-1)*Math.cos(a*deg),z+.0525*(n-1)*Math.sin(a*deg),a),.0525*(n-1)+.17,.17),h:.95}))]
const white=0xe9ecee,steel=0xa9adaf,black=0x17191b,blue=0x1c78c8,red=0xd9261c,plank=0xa5784f,cream=0xf0ecdf
function ground2(scene,light,ground){
 const P=[],U=[],C=[],J=[]
 const outer=floor.map(p=>new T.Vector2(...p))
 // 起伏に沿わせるため、面を細かい升で切らず、縁の点の高さで張る（この前庭は平ら）。
 for(const [x,z]of floor){P.push(x,ground(x,z)+.007,z);U.push(11+x*.001,z);C.push(1,1,1)}
 for(const [a,b,c]of T.ShapeUtils.triangulateShape(outer,[])){
  const p=[a,b,c].map(j=>floor[j]),up=(p[1][1]-p[0][1])*(p[2][0]-p[0][0])-(p[1][0]-p[0][0])*(p[2][1]-p[0][1])
  J.push(a,...(up>0?[b,c]:[c,b]))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3))
 const m=accessMaterials(light).pavement
 // 板石は約20×40cm。長手は文字の台と平行。936-0・4。ところどころに淡い肌色の石が混じる。色は共通のなめらかな床の値を使い、石ごとに同じ倍率で濃淡を付ける。
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    // 館の入口へ続く点字ブロックを隠さない。
    vec2 plate=P.xz-vec2(-392.942,-146.353);
    // 床を抜くのは、tactile.js の「前庭」の列（幅0.45m）と、溝の手前の横3枚、入口の横2枚の所だけ。
    float sideB=abs(dot(plate,vec2(.9217,-.388))),alongB=dot(plate,vec2(.388,.9217));
    if(sideB<.223&&alongB>-4.7&&alongB<6.2||sideB<.523&&abs(alongB+4.7)<.223||sideB<.298&&abs(alongB-6.155)<.148)discard;
    vec2 slab=vec2(dot(P.xz,vec2(.9521,.3057)),dot(P.xz,vec2(-.3057,.9521)))/vec2(.4,.2);
    float course=floor(slab.y);
    slab.x+=fract(course*.5);
    vec2 cellB=vec2(floor(slab.x),course);
    float seedB=fract(sin(dot(cellB,vec2(12.9898,78.233)))*43758.5453);
    vec2 wideB=max(vec2(.0002),fwidth(slab)*vec2(.4,.2));
    vec2 seamB=abs(fract(slab+.5)-.5)*vec2(.4,.2);
    vec2 lineB=(1.-smoothstep(max(vec2(0.),.002-wideB*.5),.003+wideB*.5,seamB))*min(vec2(1.),.005/wideB);
    float nearB=1.-smoothstep(.05,.2,wideB.y);
    base=walkFine*mix(vec3(1.),vec3(1.07,1.,.93),step(.955,seedB)*nearB)*(1.10+.09*(seedB-.5)*nearB)*(.93+.14*grit*nearB+.07*coarse);
    // 点字ブロックの両脇は、幅約0.2mの灰色の石（936-0・1の高精細と空中写真）。
    if(sideB<.35&&alongB>-4.7&&alongB<6.2||sideB<.65&&abs(alongB+4.7)<.35)base*=.73;
    base*=1.-.34*max(lineB.x,lineB.y);
    // 夜は、街灯の光がかからない隣の敷石と明るさと色をそろえる（床だけが茶色く浮かないように）。
    base*=mix(vec3(1.),vec3(.09,.13,.18),max(after,night));`)
 m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const mesh=new T.Mesh(g,m);mesh.name='パソナ館の前庭の板石';scene.add(mesh)
}
// 字の足の下の黒い受け（937-0・4: Pは縦の棒の下に1つ、Aは2本の足の下）。字の中心からの横の位置
const FEET={P:[-.28],A:[-.4,.4],S:[0],O:[0],N:[-.33,.33]}
// 切り文字。幅と太さは937-0から。高さ1.15m、奥行き0.3m。
function glyph(c){
 const h=1.15,s=new T.Shape(),poly=p=>{p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s}
 const hole=p=>{const q=new T.Path();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();s.holes.push(q)}
 if(c==='P'){
  s.moveTo(-.42,0);s.lineTo(-.14,0);s.lineTo(-.14,.36);s.lineTo(.06,.36);s.absarc(.06,.755,.395,-Math.PI/2,Math.PI/2,false);s.lineTo(-.42,h);s.closePath()
  const q=new T.Path();q.moveTo(-.14,.6);q.lineTo(-.14,.91);q.lineTo(.05,.91);q.absarc(.05,.755,.155,Math.PI/2,-Math.PI/2,true);q.closePath();s.holes.push(q);return s
 }
 if(c==='A'){poly([[-.55,0],[-.26,0],[-.185,.21],[.185,.21],[.26,0],[.55,0],[.15,h],[-.15,h]]);hole([[-.11,.42],[0,.77],[.11,.42]]);return s}
 if(c==='N')return poly([[-.46,0],[-.2,0],[-.2,.7],[.2,0],[.46,0],[.46,h],[.2,h],[.2,.45],[-.2,h],[-.46,h]])
 if(c==='O'){s.absarc(0,.575,.6,0,2*Math.PI,false);const q=new T.Path();q.absarc(0,.575,.38,0,2*Math.PI,true);s.holes.push(q);return s}
 // S は中心線に太さを付ける。
 const k=[[.33,.9],[.2,1.0],[0,1.03],[-.2,.98],[-.28,.84],[-.2,.7],[0,.6],[.2,.5],[.29,.34],[.2,.17],[0,.12],[-.2,.15],[-.34,.27]]
 const line=new T.CatmullRomCurve3(k.map(([x,y])=>new T.Vector3(x,y,0))).getPoints(48),l=[],r=[]
 line.forEach((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(48,i+1)],d=Math.hypot(b.x-a.x,b.y-a.y),u=-(b.y-a.y)/d*.125,v=(b.x-a.x)/d*.125;l.push([p.x+u,p.y+v]);r.unshift([p.x-u,p.y-v])})
 return poly([...l,...r])
}
function structures(scene,light,ground){
 const kit=workbench(scene,light,'パソナ館の前庭の日よけと文字',-383,-146,60,ground)
 for(const s of shades){
  const [x,z,a]=s,at=turn(x,z,a),y=ground(x,z)
  legAt(s).forEach(([X,Z],i)=>{
   kit.box(X,y+H/2,Z,.12,H,.12,a*deg,white);kit.box(X,y+.02,Z,.2,.04,.2,a*deg,steel)
   kit.box(X,y+1.52,Z,.135,.05,.135,a*deg,black)
   // 足元の黒い重しの輪。写真では内側の柱に重なって付く。
   for(let k=0;k<4;k++)kit.pipe([X,y+.05+k*.095,Z],[X,y+.13+k*.095,Z],.17,black,'普通',10)
   // 柱の頭の斜めの受け
   const [p,q]=legs[i]
   for(const [e,f]of [[-p*.26,0],[0,-q*.26]])for(const [g,b]of [[.09,.2],[.17,.13],[.26,.07]]){const B=at(p*(L/2-.06)+e*g/.52,q*(W/2-.06)+f*g/.52);kit.box(B[0],y+H-.13-b/2,B[1],e?g:.07,b,f?g:.07,a*deg,white)}
  })
  const c=legs.map(([p,q])=>at(p*(L/2-.06),q*(W/2-.06)))
  for(let i=0;i<4;i++)kit.strip(c[i],c[(i+1)%4],y+H-.13,y+H,.1,white)
  // 幕の両脇の受けの棒と、細かいひだの入った青い幕。ほぼ平らに張る（937-4）
  for(const v of [-W/2+.16,W/2-.16])kit.strip(at(-L/2+.1,v),at(L/2-.1,v),y+2.7,y+2.74,.04,white)
  const P=[],F=[],n=56,w=W-.4
  for(const b of [0,1])for(let i=0;i<=n;i++){
   const t=i/n,v=(t-.5)*w,h=y+2.7-.035*Math.abs(Math.sin(t*14*Math.PI))-.05*Math.sin(t*Math.PI)-b*.008
   for(const u of [-L/2+.12,L/2-.12]){const [X,Z]=at(u,v);P.push([X,h,Z])}
   if(i<n){const k=P.length-2,m=k+2;F.push(...(b?[k,k+1,m+1,k,m+1,m]:[k,m+1,k+1,k,m,m+1]))}
  }
  // 長手の縁の短い垂れ
  for(const v of [-w/2,w/2])for(const b of [-1,1]){
   const k=P.length;for(const u of [-L/2+.12,L/2-.12])for(const h of [2.72,2.6]){const [X,Z]=at(u,v+b*.004);P.push([X,y+h,Z])}
   F.push(...(b>0?[k,k+1,k+3,k,k+3,k+2]:[k,k+3,k+1,k,k+2,k+3]))
  }
  kit.surface(P,F,blue)
 }
 // 文字の台。木目調の箱を6つ並べる。
 {
  const a=17.8,y=ground(-374.6,-151.35)
  for(let i=0;i<5;i++){
   const [x,z]=letters((i-2)*1.72,0)
   kit.box(x,y+.085,z,1.712,.15,.98,a*deg,plank);kit.box(x,y+.245,z,1.712,.16,.98,a*deg,plank)
  }
  const [cx,cz]=letters(0,.01);kit.box(cx,y+.163,cz,8.56,.02,.95,a*deg,0x4a3526)
  // 北（道の側）から読む向き。左が東。
  ;[...'PASONA'].forEach((c,i)=>{
   const [x,z]=letters((2.5-i)*1.41,.05)
   const g=new T.ExtrudeGeometry(glyph(c),{depth:.3,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:20})
   g.translate(0,0,-.15).rotateY(Math.PI-a*deg).translate(x,y+.355,z)
   kit.mesh(g,'普通',red)
   for(const s of FEET[c]){const [X,Z]=letters((2.5-i)*1.41-s,.05);kit.box(X,y+.342,Z,.17,.035,.2,a*deg,black)}
  })
 }
 // 白い天幕
 for(const [x,z,a,s]of tents){
  const at=turn(x,z,a),y=ground(x,z),h=s/2,P=[],F=[]
  for(const b of [0,1])for(let i=0;i<4;i++){
   const A=at(legs[i][0]*h,legs[i][1]*h),B=at(legs[(i+1)%4][0]*h,legs[(i+1)%4][1]*h),k=P.length
   P.push([A[0],y+2.25-b*.01,A[1]],[B[0],y+2.25-b*.01,B[1]],[x,y+3.05-b*.01,z],[A[0],y+2.02,A[1]],[B[0],y+2.02,B[1]])
   F.push(...(b?[k,k+1,k+2]:[k,k+2,k+1]),...(b?[k,k+4,k+1,k,k+3,k+4]:[k,k+1,k+4,k,k+4,k+3]))
  }
  kit.surface(P,F,cream)
  for(const [p,q]of legs){const [X,Z]=at(p*(h-.05),q*(h-.05));kit.box(X,y+1.1,Z,.05,2.2,.05,a*deg,white)}
 }
 // 縁の溝蓋
 for(let i=1;i<drain.length;i++){
  const a=drain[i-1],b=drain[i],y=ground(...a)
  kit.strip(a,b,y,y+.012,.27,0x3f4549)
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],P=[],F=[]
  // 細い格子蓋（936-1の高精細）: 両脇と中央の長い枠の間に、横向きの細い桟が並ぶ
  for(const [o,w]of [[-.125,.02],[0,.018],[.125,.02]])kit.strip([a[0]-t[1]*o,a[1]+t[0]*o],[b[0]-t[1]*o,b[1]+t[0]*o],y,y+.019,w,0x9aa1a5)
  for(let d=.02;d<l-.03;d+=.034){
   const k=P.length;for(const [e,o]of [[0,-.12],[0,.12],[.015,.12],[.015,-.12]])P.push([a[0]+t[0]*(d+e)-t[1]*o,y+.0175,a[1]+t[1]*(d+e)+t[0]*o])
   F.push(k,k+1,k+2,k,k+2,k+3)
  }
  kit.surface(P,F,0x9aa1a5)
 }
 return kit.end()
}
function furniture(scene,light,ground){
 const kit=workbench(scene,light,'パソナ館の前庭の柵と卓',-383,-146,60,ground)
 // 材質は日よけの柱と同じ。「鋼板」は夜の街灯の色を受けて、柱だけが生成り色に光る。
 // 巻き取り式の帯の付いた柱（936-1の高精細）。円い薄い台、磨いた管、黒い頭と四方の差し込み口。
 poles.forEach(([x,z,lift=0,a=.5])=>{
  const y=ground(x,z)+lift
  kit.pipe([x,y,z],[x,y+.007,z],.176,0xb4b8ba,'普通',20);kit.pipe([x,y+.007,z],[x,y+.016,z],.06,0xb4b8ba,'普通',12)
  kit.pipe([x,y+.01,z],[x,y+.885,z],.034,0xb4b8ba,'普通',12);kit.pipe([x,y+.868,z],[x,y+.885,z],.039,0xc6cacc,'普通',12)
  kit.pipe([x,y+.885,z],[x,y+.968,z],.037,black,'普通',12);kit.pipe([x,y+.968,z],[x,y+.976,z],.031,black,'普通',12)
  for(let k=0;k<4;k++)kit.box(x+.043*Math.cos(a+k*Math.PI/2),y+.924,z+.043*Math.sin(a+k*Math.PI/2),.026,.062,.05,a+k*Math.PI/2,black)
 })
 for(const [x,z,a]of tables){
  const at=turn(x,z,a),y=ground(x,z)
  kit.box(x,y+.725,z,1.5,.035,.75,a*deg,black)
  for(const q of [-.31,.31]){const [X,Z]=at(0,q);kit.box(X,y+.67,Z,1.36,.075,.03,a*deg,black)}
  for(const p of [-.68,.68]){const [X,Z]=at(p,0);kit.box(X,y+.67,Z,.03,.075,.62,a*deg,black)}
  for(const [p,q]of legs){const [X,Z]=at(p*.665,q*.295);kit.box(X,y+.355,Z,.085,.71,.085,a*deg,black)}
  for(const p of [-.4,.4])for(const q of [-.68,.68])stool(kit,turn(...at(p,q),a),y,a)
 }
 parasols.forEach(([x,z],i)=>parasol(kit,x,ground(x,z),z,i===3))
 return kit.end()
}
// 白い鋼板の腰掛け（937-0・4の高精細）。茶色の木の座、折った鋼板の下枠、上が広く下が細い、外へ開いた4本の脚。
function stool(kit,at,y,a){
 const [X,Z]=at(0,0);kit.box(X,y+.457,Z,.325,.022,.325,a*deg,0x8a5c3c);kit.box(X,y+.434,Z,.318,.026,.318,a*deg,white)
 const P=[],F=[],quad=q=>{for(const b of [0,1]){const k=P.length;for(const [u,h,v]of q){const [e,f]=at(u,v);P.push([e,y+h,f])}F.push(...(b?[k,k+2,k+1,k,k+3,k+2]:[k,k+1,k+2,k,k+2,k+3]))}}
 for(const [p,q]of legs){
  const t=.153,f=.205
  quad([[p*t,.43,q*t],[p*(t-.105),.43,q*t],[p*(t-.036),.31,q*(t+.014)],[p*(t+.014),.31,q*(t+.014)]]);quad([[p*(t+.014),.31,q*(t+.014)],[p*(t-.036),.31,q*(t+.014)],[p*(f-.028),.008,q*f],[p*f,.008,q*f]])
  quad([[p*t,.43,q*t],[p*t,.43,q*(t-.105)],[p*(t+.014),.31,q*(t-.036)],[p*(t+.014),.31,q*(t+.014)]]);quad([[p*(t+.014),.31,q*(t+.014)],[p*(t+.014),.31,q*(t-.036)],[p*f,.008,q*(f-.028)],[p*f,.008,q*f]])
  const [e,g]=at(p*(f-.012),q*(f-.012));kit.box(e,y+.006,g,.034,.012,.034,a*deg,black)
 }
 kit.surface(P,F,white)
 // 座の下で脚をつなぐ斜めの筋交い
 for(const [p,q]of [[1,1],[1,-1]]){const A=at(-p*.165,-q*.165),B=at(p*.165,q*.165);kit.pipe([A[0],y+.27,A[1]],[B[0],y+.27,B[1]],.008,white,'普通',5)}
}
// 生成りの日傘。木の柱と円い黒い台。half=半開きで裾が広がった物（937-0の左）、ほかは畳んだ物。
function parasol(kit,x,y,z,half){
 kit.pipe([x,y,z],[x,y+.055,z],.27,black,'普通',20);kit.pipe([x,y+.05,z],[x,y+.32,z],.032,black,'普通',10);kit.pipe([x,y+.05,z],[x,y+2.45,z],.021,0xc9a876,'普通',10)
 const P=[],F=[],n=32,rows=half?[[2.40,.025],[2.30,.10],[2.0,.27],[1.62,.47],[1.52,.50]]:[[2.42,.025],[2.30,.075],[2.0,.115],[1.5,.17],[1.12,.235],[1.05,.225]]
 rows.forEach(([h,r],j)=>{for(let i=0;i<n;i++){const t=i/n*2*Math.PI,deep=half?.05+.025*j:.10+.05*j,k=r*(1-deep*(i%4===2?1:i%2?.45:0)),last=j===rows.length-1;P.push([x+k*Math.cos(t),y+h+(last&&half?.055*(i%4===2?1:0):0),z+k*Math.sin(t)])}})
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;F.push(a,b,b+n,a,b+n,a+n)}
 const m=P.length;for(let i=0;i<m;i++)P.push([...P[i]]);for(let k=0,l=F.length;k<l;k+=3)F.push(F[k]+m,F[k+2]+m,F[k+1]+m)
 kit.surface(P,F,cream)
}
export function pasonaYard(scene,light,ground){
 ground2(scene,light,ground)
 const yard=structures(scene,light,ground).group
 const near=furniture(scene,light,ground).group
 // 150mより遠くでは、床の面だけを残して日よけ、文字、柵の柱を描かない。
 return {update(p){const d=Math.hypot(p.x+383,p.z+146,p.y);yard.visible=d<150;near.visible=d<95}}
}
