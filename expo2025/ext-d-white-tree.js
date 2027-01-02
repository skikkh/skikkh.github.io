// トルコ館の前の白い木のオブジェ。元は測量から起こした灰色の折れた板だった。
// 幹の位置と高さは元の測量の形、枝は協会の360度実写485番(南東向き)と484番(西向き)の2方向から求めた。
import * as T from './lib/three.module.min.js'
// 立ち位置は、館の縦材の下端の表（turkiye-tips.js）から3地点とも解き直した（画面のずれ約3画素）。木の位置は3本の視線の交点で、ずれ5cm。
// 元の測量の形は1.5m東北に寄っていて、枝は縦に1.4倍伸びていた。高さは484番と486番の仰角（先端 2.93mと2.86m）に合わせた。
const X=22.2,Z=-299.08,OX=20.72,OZ=-298.95,D=8.6,E=27.7,TOP=.085
const F=[.528,.850],G=[-.9987,.051],FV=5200,LIFT=1.4,TILT=.047,STUB=.027
// 枝の点。[485番の横, 485番の縦, 484番の横, 半径]
const limbs=[
 [[748,905,830,.140],[738,845,836,.128],[720,788,847,.094],[668,722,885,.066],[600,662,925,.056],[535,620,956,.050],[470,570,985,.045],[412,532,1000,.040],[368,495,1012,.034],[338,455,1035,.026],[310,428,1055,.015]],
 [[372,500,1012,.030],[362,455,1022,.030],[376,410,1032,.028],[398,362,1062,.025],[424,325,1088,.021],[436,285,1105,.016],[446,250,1115,.010]],
 [[405,352,1066,.017],[440,335,1070,.015],[470,303,1064,.009]],
 [[364,435,1026,.018],[366,370,1014,.014],[372,310,1008,.009]],
 [[468,566,986,.030],[490,505,972,.027],[505,440,966,.024],[516,378,958,.013]],
 [[590,655,928,.034],[628,590,940,.031],[664,524,944,.029],[705,480,918,.025],[738,452,892,.020],[752,440,880,.010]],
 [[618,658,918,.032],[668,585,934,.031],[718,505,918,.027],[738,450,905,.022],[757,396,898,.012]],
 [[668,520,944,.017],[660,478,930,.014],[648,430,918,.009]],
 [[752,905,828,.140],[758,840,824,.122],[768,772,812,.086],[790,692,776,.062],[806,640,756,.056],[832,598,742,.053],[884,562,720,.050],[912,515,697,.048],[934,452,668,.048],[922,395,660,.047],[902,330,656,.044],[893,240,655,.040],[891,150,652,.036],[897,60,650,.032],[899,-20,648,.029],[903,-90,646,.026]],
 [[903,-90,646,.021],[893,-130,641,.018],[880,-152,634,.011]],[[903,-90,646,.022],[914,-140,652,.018],[929,-182,658,.010]],
 [[895,552,712,.030],[850,532,722,.028],[800,498,740,.025],[752,458,762,.022],[700,440,756,.018],[640,424,744,.010]],
 [[868,540,716,.026],[838,488,738,.024],[812,430,756,.020],[798,392,768,.016],[784,362,778,.010]],
 [[938,482,682,.030],[968,462,700,.028],[1004,436,732,.024],[1030,400,762,.018],[1041,366,784,.010]],
 [[926,440,668,.018],[908,418,676,.013],[898,400,682,.008]],
 [[815,905,800,.055],[868,858,782,.040],[912,808,768,.033],[950,752,758,.030],[974,690,752,.029],[978,630,750,.029],[962,570,742,.029],[942,520,712,.030],[936,470,682,.030]]]
const place=([a,b,c,r])=>{
 // 2本の視線が水平に交わる点。a・cは幹を0とした方位、枝先は丸く太いまま終わる
 const p=(a-745)/3465,q=(c-830)/6515,m=[-F[1]-p*F[0],F[0]-p*F[1]],n=[G[1]*-1-q*G[0],G[0]-q*G[1]],e=m[0]*n[1]-m[1]*n[0]
 const dx=(p*D*n[1]-m[1]*q*E)/e,dz=(m[0]*q*E-p*D*n[0])/e
 return [new T.Vector3(X+dx,LIFT+(D+dx*F[0]+dz*F[1])*((500-b)/FV+TILT),Z+dz),Math.max(r,STUB)]
}
const rnd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
const noise=(u,v,w)=>{const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,s=f*f*(3-2*f),t=g*g*(3-2*g),h=(a,b)=>rnd(((a%w)+w)%w,b);return (h(i,j)*(1-s)+h(i+1,j)*s)*(1-t)+(h(i,j+1)*(1-s)+h(i+1,j+1)*s)*t}
function maker(){
 const P=[],C=[],I=[]
 // 節の列に沿って筒を張る。roughは塗り材のこての跡
 const tube=(pts,sides,step,rough,cap)=>{
  const path=new T.CatmullRomCurve3(pts.map(p=>p[0]),false,'centripetal'),len=path.getLength(),n=Math.max(6,Math.ceil(len/step)),fr=new T.Vector3(1,0,0),base=P.length/3
  for(let i=0;i<=n;i++){
   const t=i/n,q=path.getPoint(t),d=path.getTangent(t),k=t*(pts.length-1),a=Math.min(pts.length-2,Math.floor(k)),r=pts[a][1]+(pts[a+1][1]-pts[a][1])*(k-a)
   fr.addScaledVector(d,-fr.dot(d)).normalize();const o=new T.Vector3().crossVectors(d,fr)
   for(let j=0;j<=sides;j++){
    const g=j/sides*Math.PI*2,dab=noise(j/sides*Math.round(sides/2.6),t*len/.024,Math.round(sides/2.6)),slow=noise(j/sides*4,t*len/.22+9,4),R=r*(1+.16*(slow-.5))+rough*(dab-.5)
    P.push(q.x+(fr.x*Math.cos(g)+o.x*Math.sin(g))*R,q.y+(fr.y*Math.cos(g)+o.y*Math.sin(g))*R,q.z+(fr.z*Math.cos(g)+o.z*Math.sin(g))*R)
    const e=.90+.10*dab;C.push(.80*e,.793*e,.778*e)
    if(i<n&&j<sides){const m=base+i*(sides+1)+j,w=m+sides+1;I.push(m,m+1,w,w,m+1,w+1)}
   }
  }
  if(cap){const q=pts.at(-1)[0].clone().addScaledVector(path.getTangent(1),pts.at(-1)[1]*.55),m=P.length/3;P.push(q.x,q.y,q.z);C.push(.74,.72,.69);const w=base+n*(sides+1);for(let j=0;j<sides;j++)I.push(w+j,w+j+1,m)}
 }
 return {P,C,I,tube}
}
// 元の板と幹を畳む。高さ15cmを超える分の数が違えば触らない。低い円い台は、中心から1.3m以内に収まる分だけ畳む。
const COUNT=78
function fold(ring){
 let total=0,low=0;const hits=[]
 for(const m of ring){
  if(m.userData.group!==205)continue
  const g=m.geometry,p=g.attributes.position,I=g.index?.array;if(!I||!p?.array)continue
  const hit=[]
  for(let t=0;t<I.length;t+=3){
   let x=0,z=0,top=-9,far=0
   for(let k=0;k<3;k++){const i=I[t+k];x+=p.getX(i)/3;z+=p.getZ(i)/3;top=Math.max(top,p.getY(i));far=Math.max(far,Math.hypot(p.getX(i)-OX,p.getZ(i)-OZ))}
   if(Math.hypot(x-20.5,z+299)>=4||I[t]===I[t+1])continue
   if(top>.15){hit.push(t);total++}else if(far<1.3){hit.push(t);low++}
  }
  if(hit.length)hits.push([g,I,hit])
 }
 if(total!==COUNT)return [total,low]
 for(const [g,I,hit]of hits){for(const t of hit)I[t+1]=I[t+2]=I[t];g.index.needsUpdate=true}
 return [total,low]
}
export function whiteTree(scene,light,ring){
 const cut=fold(ring)
 if(cut[0]!==COUNT){scene.userData.whiteTree=cut;console.warn('トルコ館の前の白い木: 元の形の数が違うため作り替えない',cut);return}
 const v=(x,y,z)=>new T.Vector3(X+x,y,Z+z),m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 // 近い形と、45mより先の粗い形。粗い形は節と角を減らすだけで、枝の位置と太さは同じ
 const shape=far=>{
  const b=maker(),k=far?.3:1,n=far?4:1
  b.tube([[v(0,TOP-.02,0),.250],[v(.004,.20,0),.226],[v(.008,.42,.004),.192],[v(.004,.70,.006),.168],[v(-.004,.95,.004),.164],[v(-.006,1.15,0),.176],[v(0,1.27,0),.180],[v(0,1.36,0),.160],[v(0,1.43,0),.120],[v(0,1.48,0),.04]],far?10:48,.012*n*2.5**(far?1:0),.017*k,true)
  for(const l of limbs){const q=l.map(place),big=q[0][1]>.04;b.tube(q,far?(big?6:4):big?18:9,(big?.022:.034)*n,(big?.010:.005)*k,true)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.P,3));g.setAttribute('color',new T.Float32BufferAttribute(b.C,3));g.setIndex(b.I);g.computeVertexNormals();return g
 }
 const tree=new T.LOD(),near=new T.Mesh(shape(false),m),coarse=new T.Mesh(shape(true),m)
 tree.position.set(X,2,Z)
 for(const [o,d]of [[near,0],[coarse,45]]){o.position.set(-X,-2,-Z);o.castShadow=o.receiveShadow=true;o.name='白い木の形';tree.addLevel(o,d,.04)}
 // 円い台。直径1.44m、角を小さく丸める
 const disc=new T.Mesh(new T.LatheGeometry([[0,TOP],[.700,TOP],[.714,TOP-.004],[.720,TOP-.012],[.720,.0]].map(p=>new T.Vector2(...p)).reverse(),96),light.material(9,null,[.80,.80,.785]))
 disc.position.set(X,0,Z);disc.material.side=T.DoubleSide
 tree.name='トルコ館の前の白い木のオブジェ';disc.name='トルコ館の前の白い木の円い台';tree.userData.cut=cut
 disc.castShadow=disc.receiveShadow=true;scene.add(tree,disc);tree.updateMatrix();tree.updateMatrixWorld(true)
}
