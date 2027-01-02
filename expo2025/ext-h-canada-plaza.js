// カナダ館の広場。青い水面に白い流氷が浮かぶゴムチップの床絵と、館名の左右の赤い木の椅子4脚。
// 形は、歩行動画2本（YouTube mZioMcUpKOw の1〜11秒、LGA2JUZCGQ4 の9〜42秒）のカメラ位置を館の角から解いて地面へ起こし、
// 大阪市の2025年の空中写真（1画素約0.4m）と重ねて読んだ。X241〜259・Z139〜165 は誤差30cm前後、その外側は空中写真だけで1m前後。
import * as T from './lib/three.module.min.js'
import {record,within} from './ext-l-ink.js'
import {accessMaterials} from './service-lanes.js'
import {workbench} from './facility-kit.js'
const yard=[[253.5,136],[259,133.3],[267.5,140.3],[247.7,174.3],[229,152.5],[234,150],[234,143],[238,136],[240,133],[246,131]]
const sea=[
 [237.7,136.8,240.3,136.2,240.5,139,243.5,139.7,246,138.5,248.5,138.5,250.3,139.4,251.1,140.6,251.3,141.9,251.9,143.2,253.8,143.1,254.2,142.5,253.2,141.6,252.6,140.9,253.1,140.2,252.3,139.1,253.8,139.5,256.9,142,258.3,143,257.1,143.1,258,144,257.6,145.2,258.2,145.8,257.8,147.1,259.3,148,259.6,147,261.5,149,261.6,152,260.5,154,259.6,156,257.8,158.2,255.8,159.4,256,162.6,254,164.4,251.6,165.2,251.8,168.9,249.5,168.2,246.8,166.6,244.4,164.2,243.2,162.2,242.6,161,241.5,159.6,238,159.8,235.8,157.8,234.4,156.2,234.6,154.2,238.2,153,239,150.5,241,149,241.7,147.3,243,146.5,244.2,145.8,243.8,143.8,240.5,143.6,238.4,142,236,141.2,237.5,139],
 [240.2,144.6,242,144.4,242.6,145.4,240.8,145.5]]
const floes=[
 [243.3,151.4,243.2,149.4,244.3,147.4,247.6,144.2,248.9,143.2,249.6,144.2,249.4,145.5,248.8,145.9,248.7,147,247.5,148.2,246.8,149.8,244.8,151.7],
 [247.1,149,247.7,149.3,247.6,149.9,246.4,150.6,245.9,150.1],[249,147.1,250.9,146.8,251.2,147.9,251.6,149.4,252,150.7,250.6,149.9,249.8,149,248.4,148.9],
 [249.1,149.4,249.6,149.2,250.2,150,250.6,151,250.3,152,249.5,152,249.1,151],[247.1,151.1,247.9,150.7,248.6,150.9,249.5,151.9,247.9,151.8],
 [250.6,150.6,251.4,150.8,252.4,151.4,252.8,151.95,251.9,151.9,251.2,151.3],[253,151.9,253.8,151.9,253.8,152.6,253.5,152.55],[247.7,152.1,248.2,152.7,247.3,153,247.1,152.7],
 [250.2,140.6,250.9,141,251.1,142,250.6,141.5],[250,143.9,250.6,143.6,250.9,144.1,250.3,144.4],[249.9,145,250.4,144.8,250.8,145,250.5,145.5,250,145.4],[249.1,146,249.6,145.8,250.6,146.5,249.4,146.8],
 [254,139.9,254.9,140,256.1,141.5,255.4,141.9,254.6,141.2],[255.8,145.95,256.5,145.9,256.6,146.6,256.1,146.8,255.7,146.4],[255.1,146.1,255.4,145.95,255.6,146.3,255.3,146.4],[256.9,147.4,257.3,147.3,257.5,147.7,257.2,148.1,256.95,147.9],
 [257.4,148.4,258.1,148.2,257.95,149],[258.2,148.3,259.1,148.2,259.6,148.8,258.7,149.2],[255.5,144.2,256,144,256.3,144.5,255.9,144.6],[257.8,147,258.2,146.2,259.6,146.1,259.2,147.9],
 [240.6,155,243.6,154.3,244.1,155.2,243.9,156,243.6,156.9,243.6,158.3,241.8,158.3,241.8,157,241.4,156.1],[242.2,158.4,243.2,158.4,243.5,159.2,243.2,160.2,243.7,161,242.2,161],
 [244.9,152,245.6,152.3,246.2,153.6,245.8,154.2,245,155.4,244,154.6,243.7,153.8,244.4,152.7],[244.9,155.3,246.1,154.6,245.7,155.8,244.6,155.9],
 [247.6,153.2,249.4,153.3,249.4,155.2,248.8,157,248.4,157.7,247.1,158,245.9,156.2,246.8,154.7],[244,156.8,244.9,156.2,245.7,156.4,247,158,245.4,159.1,244.8,158.6],[243.9,157.4,244.2,157.6,244.6,159.2,243.8,158.9],
 [245.2,159.5,246.5,158.8,248.2,158.3,249.6,158.7,250.5,159.2,249.9,160.2,249.3,161.6,249.2,163,248.4,164.9,247.3,164.8,246.6,163.4,245,162.5,246.9,161,245.3,160.4],
 [244.8,163.5,245.7,163.4,246.5,164.2,246.5,164.9,245.9,164.7],[243.9,160.9,244.6,160.9,244.7,161.8],[250.7,153.2,252,153.3,253,154.8,252.2,157.2,251.5,157.8,250.7,156.6,250.3,155],
 [252.6,157.6,253.8,157.4,253.4,159.6,252.5,161.6,251,163,250.2,164.1,249.4,164.3,250.8,161.4,251.4,159.8],[253.1,154.4,254.4,154.3,253.6,155.5],[249.9,164.7,250.7,164.6,250.4,165.3],[250.2,165.2,251.2,165.6,251.1,167.2,249.2,166.4],
 [236.2,155,237.3,155.6,236.6,156.8,235.6,156],[239,157.5,239.6,157.6,239.4,159,238.9,158.8],[241,141.2,243.6,141,243.5,141.7,241.2,141.9],[245.6,143,246.6,142.6,246.6,144,245.8,143.9]]
// 青の中の、わずかに濃い面。動画で読めた大きい物だけ。
const deep=[[251.5,141,255,142,256,144.5,253,145.2,251,144],[252.2,149,255.5,148,256.5,151,253.5,152.8],[244,139.4,248,139,248.5,141.5,245,142.2],[238.5,150.6,243,150.4,244.5,152.5,242.5,154.4,239.5,154.6],[251.8,155.8,252.9,155.4,251.6,160.5,250.2,162.6,250.9,159.6]]
const X0=228,Z0=131,SPAN=44
function artwork(){
 const page=document.createElement('canvas');page.width=page.height=1024
 const g=page.getContext('2d'),s=1024/SPAN
 const fill=(list,color,grow=0)=>{
  g.fillStyle=g.strokeStyle=color;g.lineJoin='miter'
  for(const l of list){
   g.beginPath();for(let i=0;i<l.length;i+=2)g.lineTo((l[i]-X0)*s,(l[i+1]-Z0)*s);g.closePath();g.fill()
   if(grow){g.lineWidth=2*grow*s;g.stroke()}
  }
 }
 // 赤=白い氷の割合、緑=氷のふちの淡い水色、青=濃い面。
 g.fillStyle='#f00';g.fillRect(0,0,1024,1024)
 fill(sea,'#000');fill(deep,'#00f')
 fill(floes.map(l=>l.map((v,i)=>v+(i%2?.05:.07))),'#0f0',.09);fill(floes,'#f00')
 const m=new T.CanvasTexture(page);m.flipY=false;m.anisotropy=8
 return m
}
// 椅子の位置と、座って向く角度。右の2脚は動画の影と一致。左の2脚は館名の軸から割り出した（誤差0.5m前後）。
const seats=[[250.15,143.65,.80],[251.05,142.55,.94],[243.55,151.35,.86],[242.6,152.4,.80]]
const facing=(x,z,a)=>(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]
export const canadaSeatBlocks=seats.map(([x,z,a])=>({points:[[-.38,-.42],[.38,-.42],[.38,.42],[-.38,.42],[-.38,-.42]].map(p=>facing(x,z,a)(...p)),h:.95}))
function chair(kit,x,z,a,y){
 const red=0xa81c29,at=facing(x,z,a)
 const board=(u,h,v,w,t,d,tilt=0,roll=0)=>{
  const q=new T.BoxGeometry(w,t,d);q.rotateZ(roll);q.rotateX(tilt);q.translate(u,h,v);q.rotateY(a);q.translate(x,y,z);kit.mesh(q,'普通',red)
 }
 // 前脚、後ろへ流れる側板、座の5枚。
 for(const s of[-1,1]){
  board(s*.305,.27,.36,.035,.54,.12)
  board(s*.27,.235,-.03,.03,.115,.90,.31)
  board(s*.36,.565,.03,.15,.026,.78)
  board(s*.335,.47,.31,.03,.16,.07)
  board(s*.30,.33,-.30,.03,.47,.07,-.22)
 }
 for(let i=0;i<5;i++)board(0,.392-.031*i,.37-.098*i,.55,.022,.088,.31)
 board(0,.33,.415,.55,.10,.022)
 // 扇形に開く背板7枚。上端は中央が高い。
 for(let i=-3;i<=3;i++){
  const h=.86-.022*i*i,r=-i*.028,m=.27+h*.5*Math.cos(.38)
  board(i*(.071+.011),m,-.13-h*.5*Math.sin(.38),.074,h,.02,-.38,r)
 }
 board(0,.40,-.235,.56,.07,.026,-.38);board(0,.70,-.36,.66,.06,.026,-.38)
}
// 白い鋼板の三角柱3本の面。左半分は入口の案内つき（東の1本の、南を向く面）、右半分は穴あき板だけ。
// 文字と葉の印は動画 LGA2JUZCGQ4 の18秒と30秒から。穴の間隔は約4cm。
const leaf=[[0,.19,.147,.157,.193,0,.076,0],[.126,.264,.349,.218,.361,0,.21,0],[.248,.396,.345,.39,.349,.235,.262,.25],
 [.374,0,.357,.217,.352,.385,.41,.40,.395,.47,.45,.465,.5,.60,.55,.465,.605,.47,.59,.40,.697,.385,.66,.155,.55,.12,.521,0],[.697,.262,.84,.295,.794,.193,.676,.163],[.559,.115,1,.218,.849,0,.538,0]]
function panels(){
 const page=document.createElement('canvas');page.width=1024;page.height=1280
 const g=record(page),k=1280/2.81,w=512
 g.fillStyle='#e9ecef';g.fillRect(0,0,1024,1280)
 g.fillStyle='#85898f'
 for(const o of[0,w])for(let i=1;i<27;i++)for(let j=4;j<69;j++){
  const x=i/27,y=j*.0405
  if(y>1.17&&y<1.99+.22*x||y>2.29+.44*x)continue
  g.beginPath();g.arc(o+x*w,1280-y*k,4.6,0,7);g.fill()
 }
 g.fillStyle='#dfe3e8'
 for(const o of[0,w]){g.beginPath();g.moveTo(o,1280-1.21*k);g.lineTo(o+w,1280-1.21*k);g.lineTo(o+w,1280-2.12*k);g.lineTo(o,1280-1.90*k);g.fill()}
 g.strokeStyle='#8a8e94';g.lineWidth=2.5
 for(const o of[0,w]){g.beginPath();g.moveTo(o,1280-1.90*k);g.lineTo(o+w,1280-2.12*k);g.stroke()}
 g.fillStyle='#17191c';g.font='700 33px "Helvetica Neue",Arial,"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif'
 for(const [t,y]of[['Canada Pavilion',1.76],['Pavillon du Canada',1.675],['カナダ館',1.59],['Entrance',1.475],['Entrée',1.39],['入口',1.305]])g.fillText(t,88,1280-y*k)
 g.font='700 30px Arial,sans-serif';g.fillText('←',50,1280-1.305*k)
 g.fillStyle='#d3202b'
 for(const q of leaf){g.beginPath();for(let i=0;i<q.length;i+=2)g.lineTo(288+q[i]*165,1280-1.27*k-q[i+1]*165);g.fill()}
 const m=new T.CanvasTexture(page);m.colorSpace=T.NoColorSpace;m.anisotropy=8
 return m
}
// 館名の台と三角柱は、灰緑の汚れた石に見えていた。形はそのまま、白い塗装の面へ移す。
function whiteStands(scene,light,ring){
 const src=ring.find(m=>m.userData.group===206&&m.geometry.index)
 if(!src)return
 const p=src.geometry.attributes.position,I=src.geometry.index.array,P=[],U=[],C=[],found=[]
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1])continue
  const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])]),c=[0,1,2].map(a=>(t[0][a]+t[1][a]+t[2][a])/3)
  if(c[0]>237.9&&c[0]<254.6&&c[2]>141.2&&c[2]<162.8&&c[1]<2.82)found.push([i,t,c])
 }
 if(found.length!==48)return
 for(const [i,t,c]of found){
  const stand=c[0]>243&&c[0]<250&&c[2]<151
  const e=t[1].map((v,k)=>v-t[0][k]),f=t[2].map((v,k)=>v-t[0][k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
  const flat=Math.abs(n[1])>.3*l,right=[n[2]/l,-n[0]/l],along=t.map(v=>v[0]*right[0]+v[2]*right[1]),low=Math.min(...along),wide=Math.max(...along)-low
  const side=c[0]>253&&n[2]/l>.9?0:.5
  t.forEach((v,k)=>{P.push(...v);C.push(1,1,1);if(stand||flat)U.push(3,0);else U.push(side+.5*Math.min(.998,Math.max(.002,(along[k]-low)/wide)),v[1]/2.81)})
  I[i+1]=I[i+2]=I[i]
 }
 src.geometry.index.needsUpdate=true
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(P.filter((v,i)=>i%3===0).map((v,i)=>i));g.computeVertexNormals()
 const m=light.material(9,null,[1,1,1],true)
 m.uniforms.panelArt={value:panels()}
 m.fragmentShader='uniform sampler2D panelArt;\n'+m.fragmentShader.replace('gloss=.168;',`
    vec3 plate=texture2D(panelArt,U).rgb;
    base=U.x>2.?vec3(.86,.87,.885)*(.97+.06*texture2D(grain,vec2(P.x+P.z,P.y)*.31).r):plate;
    gloss=.05;`)
 within(m,'panelArt',m.uniforms.panelArt.value.image)
 const o=new T.Mesh(g,m);o.name='カナダ館の館名の台と白い三角柱';scene.add(o)
}
export function canadaPlaza(scene,light,ground,ring){
 whiteStands(scene,light,ring)
 const P=[],U=[],C=[],N=[],J=[]
 for(const [x,z]of yard){P.push(x,ground(x,z)+.007,z);U.push(11+x*.001,z);C.push(1,1,1);N.push(0,1,0)}
 for(const [a,b,c]of T.ShapeUtils.triangulateShape(yard.map(p=>new T.Vector2(...p)),[])){
  const [p,q,r]=[yard[a],yard[b],yard[c]]
  J.push(a,...((q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0?[b,c]:[c,b]))
 }
 const g=new T.BufferGeometry()
 for(const [k,v,n]of[['position',P,3],['uv',U,2],['color',C,3],['normal',N,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
 g.setIndex(J)
 const m=accessMaterials(light).pavement,read='base*=.784+.167*aggregate.g+.246*grit+.091*coarse;'
 m.uniforms.floeArt={value:artwork()}
 m.fragmentShader='uniform sampler2D floeArt;\n'+m.fragmentShader.replace(read,`
    vec2 floeAt=(P.xz-vec2(${X0}.,${Z0}.))/${SPAN}.;
    float range=length(cameraPosition-P);
    float chipNear=1.-smoothstep(4.,17.,range);
    // ゴムチップ1粒は約1cm。粒の間の黒い隙間と粒ごとの濃淡を、繰り返しの出ない升目で作る。
    vec2 grainAt=P.xz*92.+.6*vec2(sin(P.z*131.),sin(P.x*127.));
    vec2 cell=floor(grainAt);float d1=9.,d2=9.;vec3 pick=vec3(.5);
    if(chipNear>.001)for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
      vec2 q=cell+vec2(i,j);vec3 h=fract(sin(vec3(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3)),dot(q,vec2(419.2,371.9))))*43758.5453);
      float d=length(q+.15+.7*h.xy-grainAt);
      if(d<d1){d2=d1;d1=d;pick=h;}else d2=min(d2,d);
    }
    vec3 floe=texture2D(floeArt,floeAt+chipNear*(pick.xy-.5)*.00035).rgb;
    float floeEdge=clamp(fwidth(floeAt.x)*300.,.12,.5);
    float ice=smoothstep(.5-floeEdge,.5+floeEdge,floe.r);
    vec3 water=mix(vec3(.31,.51,.745),vec3(.275,.47,.70),floe.b);
    water=mix(water,vec3(.27,.52,.755),floe.g*(1.-ice)*.7);
    base=mix(water,vec3(.738,.735,.732),ice);
    float pit=(1.-smoothstep(.02,.20,d2-d1))*step(.52,pick.z);
    base*=1.+chipNear*(.20*(pick.x-.5)-mix(.42,.55,ice)*pit+.05);
    base*=1.+.12*(texture2D(grain,P.xz*.037).g-.47)+.07*(texture2D(grain,mat2(.8,.6,-.6,.8)*P.xz*.23).r-.47);`)
 m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const floor=new T.Mesh(g,m);floor.name='カナダ館の広場の床絵';scene.add(floor)
 const kit=workbench(scene,light,'カナダ館の赤い椅子',247,147.5,12,ground)
 for(const [x,z,a]of seats)chair(kit,x,z,a,ground(x,z))
 // 左の開口の左上の、壁の白い監視カメラ（動画 LGA2JUZCGQ4 の20秒）。外壁の法線は (.932,.251,.262)。
 for(const [r,l,out,k,dy]of[[.055,.04,.02,0xe6e8ea,0],[.075,.26,.16,0xeef0f2,-.03],[.052,.02,.295,0x14171b,-.06]]){
  const q=new T.CylinderGeometry(r,r,l,14);q.rotateX(Math.PI/2);if(dy)q.rotateX(.22);q.rotateY(Math.atan2(.932,.262));q.translate(233.69+out*.963,3.26+dy,150.35+out*.27);kit.mesh(q,'普通',k)
 }
 return kit.end()
}
