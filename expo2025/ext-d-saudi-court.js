// サウジアラビア館の前庭、リング側の植え床3つ（通り沿い、入口側の角、中央の東）。
// 外形と高さは元の3D（timber.datの看板の群）のまま。白い台だった天端と側面へ、石の縁、砂利、草木、足元灯を足す。
// 撮影位置は床の角から解き直した: リング内側30番 X-69.1 Z-297.4（ずれ0.16度）、31番 X-91.8 Z-291.3（ずれ0.31度）。草木はその2地点の方位と高さから置いた。
// 形と材質の2つ目の資料は、テクチャーマガジンの竣工写真（FP951597、FP951598）と2025年の空中写真。木とヤシは共通部品の担当Sの分なので置かない。
import * as T from './lib/three.module.min.js'
import {agave,cycad,mound,clump,yucca,store,mul,gravelMaterial} from './ext-d-small-blocks.js'
import {westBeds} from './ext-common-s-saudi-west.js'
const lush=[[.25,.39,.10],[.31,.45,.13],[.20,.33,.09]],dark=[[.15,.26,.09],[.20,.31,.12]],soft=[[.23,.36,.16],[.29,.41,.19]],pale=[[.33,.43,.20],[.27,.37,.16]]
// 外周は反時計・時計のどちらでもよい。rimは辺ごとの縁の幅
const beds=[
 {name:'入口側の角',top:.83,out:[[-71.53,-282.51],[-73.35,-289.55],[-75.08,-288.34],[-74.36,-283.04]],rim:[.36,.62,.34,.34],lamp:[[-73.05,-287.2],[-72.3,-284.35],[-74.25,-284.6]],
  plant(k,y,l){const n=l?.3:1,g=l?2:1
   agave(k,-72.85,y,-284.3,1.02,l?18:30,31,l?3:7);agave(k,-73.25,y,-285.05,.62,l?12:22,32,l?3:6);agave(k,-72.35,y,-283.4,.38,l?10:18,33,l?2:5)
   mound(k,-73.45,y,-286.25,.62,.56,Math.round(3000*n),41,lush,.075*g);mound(k,-73.05,y,-285.55,.42,.36,Math.round(1200*n),42,dark,.07*g)
   mound(k,-73.95,y,-288.0,.33,.27,Math.round(2400*n),44,soft,.042*g);mound(k,-74.35,y,-287.05,.24,.46,Math.round(600*n),45,lush,.09*g)
   cycad(k,-73.9,y,-287.35,51,l?16:34,l?9:26)}},
 {name:'通り沿い',top:.64,out:[[-81.44,-290.71],[-81.31,-291.38],[-75.72,-292.86],[-75.48,-291.08],[-77.86,-289.53]],rim:[.3,.36,.7,.4,.36],lamp:[[-76.55,-291.15],[-79.3,-290.45]],
  plant(k,y,l){const n=l?.3:1,g=l?2:1
   agave(k,-77.05,y,-291.55,.86,l?16:28,71,l?3:7);agave(k,-77.75,y,-290.95,.55,l?12:20,72,l?3:6)
   mound(k,-77.75,y,-291.65,.30,.28,Math.round(1500*n),73,soft,.05*g);mound(k,-80.0,y,-290.65,.33,.40,Math.round(1300*n),74,lush,.065*g);mound(k,-79.75,y,-291.2,.34,.22,Math.round(1500*n),75,dark,.05*g)
   yucca(k,-78.15,y,-290.3,.62,.10,l?26:64,76);yucca(k,-79.35,y,-290.95,.50,.05,l?24:56,77)
   clump(k,-78.75,y,-290.5,.36,2.1,5,Math.round(760*n),78,pale,.06*g)}},
 {name:'中央の東',top:.94,out:[[-86.4,-285.57],[-82.12,-289.51],[-78.84,-288.43],[-79.37,-283.75],[-80.4,-283.17],[-84.63,-283.62]],rim:[.5,.42,.36,.36,.42,.8],lamp:[[-84.75,-286.05],[-82.6,-287.95],[-80.1,-285.2],[-82.6,-284.35]],
  plant(k,y,l){const n=l?.3:1,g=l?2:1
   for(const [i,x,z,s]of[[0,-82.75,-287.35,.62],[1,-83.25,-286.85,.66],[2,-82.5,-286.6,.58],[3,-81.75,-287.0,.60],[4,-82.95,-286.1,.52]])agave(k,x,y,z,s,l?12:24,81+i,l?3:6)
   cycad(k,-81.25,y,-286.2,86,l?16:34,l?9:26)
   yucca(k,-83.75,y,-286.2,.62,.32,l?28:70,87);yucca(k,-84.55,y,-285.75,.58,.24,l?26:66,88);yucca(k,-84.25,y,-285.1,.54,.38,l?26:62,89)
   mound(k,-85.2,y,-285.35,.31,.34,Math.round(1500*n),90,soft,.05*g);mound(k,-83.3,y,-284.6,.44,.62,Math.round(1600*n),91,dark,.07*g);mound(k,-81.0,y,-284.4,.50,.55,Math.round(1700*n),92,lush,.075*g);mound(k,-80.2,y,-285.9,.42,.46,Math.round(1400*n),93,dark,.07*g)
   clump(k,-82.0,y,-285.3,.42,2.3,5,Math.round(900*n),94,pale,.06*g)}}
]
// 側面だけを石にする植え床。角は元の3D（timber.dat の看板の群）のまま
export const faced=[
 {name:'中央の西',top:.863,out:[[-93.757,-281.911],[-91.682,-284.79],[-88.02,-285.031],[-85.657,-282.466],[-88.119,-279.62],[-92.873,-280.327]]},
 {name:'路地の角',top:1.201,out:[[-87.235,-277.931],[-84.926,-280.617],[-82.527,-279.435],[-82.356,-277.32],[-86.243,-275.647]]},
 {name:'路地の奥',top:1.201,out:[[-86.153,-271.193],[-83.781,-270.164],[-83.429,-263.876],[-84.674,-263.867],[-87.308,-270.083]]}
]
// 縁の幅だけ内側へ寄せる。辺ごとに幅が違ってよい（どの床も凸の多角形）
function inset(R,w){
 const n=R.length,c=R.reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n],[0,0])
 const L=R.map((p,i)=>{const q=R[(i+1)%n],d=Math.hypot(q[0]-p[0],q[1]-p[1]);let x=(q[1]-p[1])/d,z=-(q[0]-p[0])/d;if((c[0]-p[0])*x+(c[1]-p[1])*z<0){x=-x;z=-z}return [x,z,x*p[0]+z*p[1]+w[i]]})
 return L.map((b,i)=>{const a=L[(i+n-1)%n],D=a[0]*b[1]-a[1]*b[0];return [(a[2]*b[1]-a[1]*b[2])/D,(a[0]*b[2]-a[2]*b[0])/D]})
}
function up(k,p,y,c){for(let i=1;i+1<p.length;i++){const a=[p[0],p[i],p[i+1]].map(q=>[q[0],y,q[1]]),f=(a[1][2]-a[0][2])*(a[2][0]-a[0][0])-(a[1][0]-a[0][0])*(a[2][2]-a[0][2])<0;k.tri(a[0],a[f?2:1],a[f?1:2],c)}}
function stoneMaterial(light){
 const m=light.material(9,null,[1,1,1],true),at='float lambert=sat(dot(n,sun));';m.side=T.DoubleSide
 if(m.fragmentShader.includes(at))m.fragmentShader=m.fragmentShader.replace(at,`
  { // 側面は荒い叩き仕上げ、天端は平らな石
   #define SAUDI_COURT
   base*=.955+.05*texture2D(grain,P.xz*.11+P.y*.13).g;
   if(abs(n.y)<.7){
    vec3 tgB=normalize(vec3(-n.z,0.,n.x)+1e-5);vec2 qB=vec2(dot(P,tgB),P.y);float nB=1.-smoothstep(5.,26.,dist),nC=1.-smoothstep(.25,.9,length(fwidth(P))/.07);
    base*=1.+nB*.08*(texture2D(grain,qB*6.1+.17).b-.5);
    if(nC>.01)for(int k=0;k<3;k++){vec2 wB=qB/(k==0?.13:k==1?.055:.024)+float(k)*7.3;wB+=.4*sin(wB.yx*1.7);vec2 iB=floor(wB),fB=fract(wB),uB=fB*fB*(3.-2.*fB),duB=6.*fB*(1.-fB);
     vec4 hB=fract(sin(vec4(dot(iB,vec2(127.1,311.7)),dot(iB+vec2(1.,0.),vec2(127.1,311.7)),dot(iB+vec2(0.,1.),vec2(127.1,311.7)),dot(iB+1.,vec2(127.1,311.7))))*43758.5453);
     float vB=mix(mix(hB.x,hB.y,uB.x),mix(hB.z,hB.w,uB.x),uB.y),aK=k==0?1.:k==1?.8:.5;
     vec2 gB=duB*vec2(mix(hB.y-hB.x,hB.w-hB.z,uB.y),mix(hB.z-hB.x,hB.w-hB.y,uB.x));
     n=normalize(n-nC*aK*.24*(tgB*gB.x+vec3(0.,1.,0.)*gB.y));base*=1.+nC*aK*.11*(vB-.5);}
   }
   gloss=.02;
  }
  ${at}`)
 // 日陰の側面も、砂色の床の照り返しを受ける（館の壁の saudiBounce と同じ値）
 const lit='vec3 result=base*(light*occ+key*direct);';if(m.fragmentShader.includes(lit))m.fragmentShader=m.fragmentShader.replace(lit,lit+`if(abs(n.y)<.7)result+=base*vec3(.066,.030,.016)*(1.-.8*direct)*(1.-after); // courtBounce
  `)
 return m
}
// 黒い足元灯。細い柱の上に小さな笠
function lamps(k,list,y){
 const c=[.045,.045,.048]
 for(const [x,z]of list)for(let i=0;i<10;i++){
  const a=i/10*6.28318,b=(i+1)/10*6.28318,p=(r,h,t)=>[x+Math.cos(t)*r,y+h,z+Math.sin(t)*r]
  k.quad(p(.010,-.02,a),p(.010,.25,a),p(.010,.25,b),p(.010,-.02,b),c,c);k.quad(p(.06,.245,a),p(.06,.262,a),p(.06,.262,b),p(.06,.245,b),c,c)
  k.tri(p(0,.268,0),p(.06,.262,b),p(.06,.262,a),c);k.tri(p(0,.245,0),p(.06,.245,a),p(.06,.245,b),c)
 }
}
export function saudiCourt(scene,light){
 const root=new T.Group();root.name='サウジアラビア館の前庭の植え床';scene.add(root)
 const rock=store(),soil=store(),iron=store(),white=[.70,.674,.657],stone=[.44,.429,.413],leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 for(const b of [...beds,...westBeds]){
  // 元の天端が透けないよう、砂利は11mm、縁は24mm上に置く
  const O=inset(b.out,b.out.map(()=>-.012)),I=inset(b.out,b.rim),y=b.top+.024,n=O.length
  for(let i=0;i<n;i++){
   const j=(i+1)%n,p=O[i],q=O[j],u=I[i],v=I[j]
   rock.quad([p[0],-.03,p[1]],[p[0],y,p[1]],[q[0],y,q[1]],[q[0],-.03,q[1]],white,white)
   up(rock,[p,q,v,u],y,mul(white,1.02))
   rock.quad([u[0],y-.035,u[1]],[u[0],y,u[1]],[v[0],y,v[1]],[v[0],y-.035,v[1]],mul(white,.9),mul(white,.9))
  }
  up(soil,I,y-.013,stone);lamps(iron,b.lamp,y-.013)
  const X=(Math.min(...b.out.map(p=>p[0]))+Math.max(...b.out.map(p=>p[0])))/2,Z=(Math.min(...b.out.map(p=>p[1]))+Math.max(...b.out.map(p=>p[1])))/2,lod=new T.LOD();lod.name='サウジアラビア館の前庭の植え床・植物';lod.position.set(X,b.top,Z)
  for(const [l,d]of[[0,0],[1,38]]){const k=store();b.plant(k,y-.013,l);const g=k.geometry();g.translate(-X,-b.top,-Z);const o=new T.Mesh(g,leaf);o.name=lod.name;o.castShadow=o.receiveShadow=true;lod.addLevel(o,d,.04)}
  lod.addLevel(new T.Object3D(),190,.04);root.add(lod)
 }
 // 砂利と草木が館の近景（saudi-visit.js）にある3つは、無地だった側面と縁の角だけを同じ石で包む
 for(const {top,out}of faced){
  const O=inset(out,out.map(()=>-.012)),I=inset(out,out.map(()=>.05)),y=top+.014
  for(let i=0;i<O.length;i++){const j=(i+1)%O.length,p=O[i],q=O[j]
   rock.quad([p[0],-.03,p[1]],[p[0],y,p[1]],[q[0],y,q[1]],[q[0],-.03,q[1]],white,white);up(rock,[p,q,I[j],I[i]],y,mul(white,1.02))}
 }
 for(const [name,k,m]of[['石の縁と側面',rock,stoneMaterial(light)],['砂利',soil,gravelMaterial(light)],['足元灯',iron,light.material(5,null,[1,1,1],true)]]){m.side=T.DoubleSide;const o=new T.Mesh(k.geometry(),m);o.name='サウジアラビア館の前庭の植え床・'+name;o.castShadow=o.receiveShadow=true;root.add(o)}
 root.updateMatrixWorld(true)
 return root
}
