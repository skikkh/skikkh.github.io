// 東ゲートの改札の前の、車輪つきの置き看板（夢洲駅の出口、障がい者用駐車場、バスとタクシーの案内）。
// 同じ列の奥の細い柱2本の青い「再入場口」の札も置く。
// 文面、寸法、向き: 協会の360度実写94（VRの方位-25〜36度、5〜9.5m。立ち位置は門の細い柱4本から解いた (584.23,-101.85)、向きの補正43.4度、残差0.07度）。同じ形の置き看板は gate-notices.js の退場側の札で、同じ列（門の局所座標 z=-13）に並ぶ。板の色はその値。
// 空けた所（最大の細かさでも読めない）: 地図の中の駅と駐車場の名前、絵の印、現在地の赤い札の字。二次元コードは描かない。裏の面は写っていない。1枚の写真だけなので、会期中ずっと有ったかは未確認。
import * as T from './lib/three.module.min.js'
import {outline} from './ext-l-ink.js'
import {fit,one} from './ext-l-serbia.js'
const X=587.76,Z=-105.39,A=Math.atan2(.63085,.77591),u=[Math.cos(A),Math.sin(A)],n=[-u[1],u[0]]
const W=.6,TOP=2.04,LOW=.224,S=1.5
const body=0x34343f,ink='#333a45',white='#eef1f4',red='#d0213a',grey='#484857'
const poly=(c,q,col)=>outline(c,q.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join('')+'Z',col)
const rect=(c,l,t,r,b,col)=>poly(c,[[l,t],[r,t],[r,b],[l,b]],col)
const round=(c,l,t,r,b,k,col)=>{const q=k*.4477;outline(c,`M${l+k} ${t}H${r-k}C${r-q} ${t} ${r} ${t+q} ${r} ${t+k}V${b-k}C${r} ${b-q} ${r-q} ${b} ${r-k} ${b}H${l+k}C${l+q} ${b} ${l} ${b-q} ${l} ${b-k}V${t+k}C${l} ${t+q} ${l+q} ${t} ${l+k} ${t}Z`,col)}
const disc=(c,x,y,r,col)=>round(c,x-r,y-r,x+r,y+r,r,col)
// 1mm=1.5画素。原点は板の左上。
const face=p=>{const {c}=p
 // 夢洲駅の出口
 rect(c,35,57,885,700,white);rect(c,46,69,874,689,'#d8504f')
 poly(c,[[50,372],[300,90],[300,234],[367,234],[367,521],[300,521],[300,655]],white)
 fit(p,'夢洲駅',402,848,268,140,white,800);fit(p,'Yumeshima',412,845,350,66,white,700);fit(p,'station',587,842,407,66,white,700)
 one(p,'出',574,553,138,white,800);one(p,'口',786,553,138,white,800);fit(p,'Exit',712,838,622,66,white,700)
 // 障がい者用駐車場
 poly(c,[[184,733],[738,733],[778,773],[778,1147],[738,1187],[184,1187],[144,1147],[144,773]],white)
 fit(p,'夢洲障がい者用',183,740,820,80,ink,700);fit(p,'駐車場',343,578,917,80,ink,700);fit(p,'Yumeshima Disabled Parking',188,736,998,42,ink,400)
 poly(c,[[178,1050],[653,1050],[653,1010],[733,1091],[653,1175],[653,1132],[178,1132]],'#3aa48f')
 // 東ゲートの地図
 const map=e=>outline(c,`M${146-e} ${1250-e}H${766+e}Q${796+e} ${1250-e} ${796+e} ${1280-e}V${1888+e}H${610-e}V${1795+e}H${290+e}V${1868+e}H${146-e}Q${122-e} 1790 ${118-e} 1700V${1280-e}Q${118-e} ${1250-e} ${146-e} ${1250-e}Z`,e?white:'#dfe5ec')
 map(7);map(0)
 const dark='#43434f';rect(c,150,1307,228,1460,dark);round(c,158,1350,220,1412,8,white)
 outline(c,'M613 1347V1290M602 1306L613 1288L624 1306',ink,{wide:5})
 rect(c,126,1696,172,1699,ink);rect(c,172,1607,273,1697,dark);rect(c,625,1620,778,1697,dark)
 rect(c,172,1697,271,1810,red);rect(c,622,1697,776,1785,red);rect(c,287,1700,610,1782,red);rect(c,620,1820,762,1856,red)
 fit(p,'東ゲート',392,496,1741,34,white,700);fit(p,'East Gate',394,506,1769,26,white,600)
 disc(c,451,1831,33,white);disc(c,451,1831,29,red);rect(c,449,1864,453,1905,red)
 round(c,284,1905,613,1997,14,white);round(c,289,1910,608,1992,10,red)
 // バスとタクシー
 rect(c,46,2052,868,2390,grey);rect(c,44,2390,866,2550,'#50505d')
 outline(c,'M118 2157H206M152 2122L118 2157L152 2192',white,{wide:13})
 round(c,229,2104,335,2212,10,white);round(c,343,2104,449,2212,10,white)
 const blue='#2c62a0',car=(x,w,col)=>{for(const s of [-.3,.3])disc(c,x+w*s,2176,w*.085,col)}
 outline(c,'M248 2136H318Q324 2136 325 2142L328 2174H243V2142Q243 2136 248 2136Z',blue);for(const k of [0,1,2,3])rect(c,250+k*19,2143,265+k*19,2157,white);car(285,84,blue)
 fit(p,'TAXI',358,434,2136,30,ink,700);outline(c,'M368 2178V2164L376 2160L383 2149H410L417 2160L425 2164V2178Z',ink);poly(c,[[384,2160],[388,2153],[405,2153],[409,2160]],white);car(396,58,ink)
 fit(p,'バス・タクシーは西ゲート',114,734,2280,56,white,600);fit(p,'Bus and Taxi is at the West Gate',113,729,2337,38,white,600)
 fit(p,'最新の交通情報はこちら',112,573,2469,44,white,600);fit(p,'Transportation information',113,474,2510,26,white,500)
 rect(c,698,2422,791,2520,white)}
// 門の細い柱（gate-arms.js、8.58m の列）の札。[局所座標x, 横のずれ, 上の高さ, 矢印が有るか]。1mm=1画素
const again=[[-48.6,.006,2.128,true],[-53.59,-.024,1.935,false]]
const spot=(x,a,b)=>[556.63-.77591*x-.63085*8.58+u[0]*a+n[0]*b,-147.41-.63085*x+.77591*8.58+u[1]*a+n[1]*b]
const sheet=arrow=>p=>{const {c}=p
 if(arrow){rect(c,20,53,320,78,white);poly(c,[[306,28],[376,65],[306,102]],white);fit(p,'再入場口',20,386,200,92,white,800);return fit(p,'Re-entrance',33,370,258,44,white,600)}
 rect(c,0,0,420,6,white);rect(c,0,291,420,297,white);rect(c,0,0,6,297,white);rect(c,414,0,420,297,white)
 fit(p,'再入場口',20,388,152,94,white,800);fit(p,'Re-entrance',40,375,221,46,white,600)
 // 下の白い紙は字が読めないので、地と黒い帯だけ。
 rect(c,8,312,412,358,'#2b2f36')}
// 字は紙の材質で描く（9は色を読まず、全部白くなる）。紙は夜に屋根の明かりを受けないので、その分だけ足す。
const lit='result+=power*base*vec3(1.02,.84,.6);'
export const eastStand=site=>{let y=0
 const at=(a,b)=>[X+u[0]*a+n[0]*b,Z+u[1]*a+n[1]*b],[sx,sz]=at(0,.005)
 const made=site('東ゲートの改札前の置き看板',X,Z,1,ground=>{y=ground(X,Z)||0;const [x,z]=at(-W/2,.0285);return [{at:[x,y+TOP,z],right:[u[0]*W,0,u[1]*W],down:[0,LOW-TOP,0],size:[W*1000*S,Math.round((TOP-LOW)*1000*S)],tail:lit,draw:face},...again.map(([x,a,t,arrow])=>{const [X1,Z1]=spot(x,a-.21,.088);return {at:[X1,y+t,Z1],right:[u[0]*.42,0,u[1]*.42],down:[0,arrow?-.297:-.9,0],size:[420,arrow?297:900],tail:lit,draw:sheet(arrow)}})]},k=>{
  for(const [x,a,t,arrow]of again){const [X1,Z1]=spot(x,a,.081);k.box(X1,y+t-.1485,Z1,.42,.297,.006,A,0x1683d2);if(!arrow)k.box(X1,y+t-.6,Z1,.42,.594,.006,A,0xe9ecee)}
  // 板は角の丸い一枚物。
  const s=new T.Shape(),h=TOP-LOW,w=W/2,r=.03
  s.moveTo(-w+r,0);s.lineTo(w-r,0);s.absarc(w-r,r,r,-Math.PI/2,0);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,Math.PI/2);s.lineTo(-w+r,h);s.absarc(-w+r,h-r,r,Math.PI/2,Math.PI);s.lineTo(-w,r);s.absarc(-w+r,r,r,Math.PI,1.5*Math.PI)
  k.mesh(new T.ExtrudeGeometry(s,{depth:.044,bevelEnabled:false,curveSegments:5}).translate(0,0,-.022).rotateY(-A).translate(X,y+LOW,Z),'普通',body)
  // 台車
  const [dx,dz]=at(.02,.06);k.box(dx,y+.095,dz,.66,.03,.62,A,0x8d9095)
  for(const a of [-.2,.2]){const [x,z]=at(a,0);k.box(x,y+.15,z,.05,.08,.04,A,0x55575f)}
  for(const a of [-.26,.3])for(const b of [-.2,.32]){const [x,z]=at(a,b),e=[u[0]*.012,u[1]*.012];k.pipe([x-e[0],y+.032,z-e[1]],[x+e[0],y+.032,z+e[1]],.032,0x2a2c33,'普通',14);k.box(x,y+.066,z,.03,.028,.045,A,0x7d8087)}
  for(const a of [-.14,.2]){const [x,z]=at(a,.34);k.pipe([x,y+.012,z],[x,y+.082,z],.006,0xb5b8bc);k.pipe([x,y+.002,z],[x,y+.014,z],.018,0xb5b8bc,'普通',12)}
  // 重しの赤い袋。板の下から手前へ。
  const g=new T.SphereGeometry(1,28,14),q=g.getAttribute('position'),f=(t,e)=>Math.sign(t)*Math.abs(t)**e
  for(let i=0;i<q.count;i++){const a=q.getX(i),b=q.getY(i),d=q.getZ(i);q.setXYZ(i,.275*f(a,.55)+.008*Math.sin(d*9+b*5),.052*f(b,.7)*(1+.14*Math.sin(a*6+d*3))+.004*Math.sin(a*17),.17*f(d,.6)+.006*Math.sin(a*11))}
  const [bx,bz]=at(0,.15);k.mesh(g.rotateY(-A).translate(bx,y+.162,bz),'普通',0xb3222f)
  k.collide(at(-.3,.06),at(.34,.06),.6)
 })
 // 門の柱と同じ材質（9）。夜に屋根の明かりを受けるのはこの材質だけで、普通の材質では看板だけが黒く沈む。
 return {build(scene,light,ground){const m=made.build(scene,light,ground);m.group.traverse(o=>{if(o.isMesh&&o.name==='普通')o.material=light.material(9,null,[1,1,1],true)});return m}}}
