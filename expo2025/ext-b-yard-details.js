// 南西の外の区画（86・90・41の周り）に無かった物: 道路の南の護岸の帯（砂利、茂み、道路ぎわの白い筋）、折板屋根の中央の継ぎ目の覆い、白い平屋の屋根の点。
// 位置と茂みの濃さは大阪市の2025年の空中写真（out/orthB.jpg、1画素0.2m）を帯に沿って0.8m×0.75mで読んだ値。
// 色は新しく作らず、ext-b-west-verge.js（同じ道路の北の続き）と ext-b-warehouses.js の値を使う。高さは写真に写らず推定。
import * as T from './lib/three.module.min.js'
import {skin} from './ext-b-next-hall.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {longTuft} from './ext-common-s-turf.js'
const A=[-480.0, 67.829],E=[0.958278, 0.285837],O=[-E[1],E[0]],STEP=.8,ROWS=9
// 白い筋から水ぎわの手前までの幅
const width=[5.85,5.75,5.65,5.75,5.85,5.85,5.85,5.85,6.05,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.05,6.05,6.05,6.05,5.85,5.85,5.85,5.85,5.85,5.85,5.85,5.85,5.85,5.85,5.85,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.65,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.65,5.65,5.85,5.85,5.85,5.85,5.85,5.85,5.85,5.85,6.05,6.05,6.05,6.05,6.05,6.05,6.05,6.05,6.05,6.05,6.05,6.05,6.05,6.05,6.05,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.25,6.05,6.05,6.05,6.05,6.05,6.05,6.05,5.85,5.85,5.85,5.85,5.85,5.85,5.85,5.85,5.85,5.85,5.65,5.65,5.65,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.45,5.25,5.25,5.25,5.25,5.25,5.25,5.25,5.25,5.25,5.25,5.35,5.45,5.45,5.45]
// 茂みの濃さ 0〜7。西の端から、道路側から池側へ9つずつ。
const dense='122000000312000000314220000366540000134210000431000000113000000313000000100000000231000000110000000122100000215400000145500000235540000244440000134310000234000000244000000342000000345420000345300000345310000235200000223352000131010000254100000164330000256420000331000000243000000465200000366540000565400000564200000442000000442100000231000000442000000243300000254210000353120000252200000355220000254340000320000000321020000331120000332230000311000000356531000346530000254220000355310000222240000344020000154040000354000000253000000365200000455220000344220000354220000456430000354340000464240000341031000420020000144121000252130000355000000463000000463020000463300000464110000364120000444130000453120000565330000565320000563020000663220000663041000664110000563023000253032000564120000354341000253150000464241000465121000243420000355561000366552000466654000145252000342030000322220000353210000364251000365263000465240000463220000453110000254020000364011000564042000365010000353011000324421000425555000325562000115600000256655000136653000235432000255540000355452000365553000355332000343000000343000000310000000310000000101010000423100000123000000233000000144332000045210000233232000231010000210000000224320000025543000111010000030010000221000000443000000553010000453111000633100000201000000100000000200000000000000000300000000100000000000000000000001000000000000001100000101210000113210000201220000011200000301000000000000000000012000100001000000000000000000000100000000100000000100000000200000000200100000200000000200000000200000000200000000200000000200000000200000000100000000200000000101000000200120000301030000200250000100010000200000000200000000200000000200000000300001000200000000400330000100250000212250000200150000210010000321000000121000000'
export const band={A,E,O,STEP,ROWS,width,dense}
const GRAVEL=[142,143,137],EDGE=[122,121,109],SCRUB=[56,70,46],GRASS=[68,81,55],WHITE=[.77,.785,.79],JOINT=[.47,.49,.51]
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
const at=(s,t)=>[A[0]+E[0]*s+O[0]*t,A[1]+E[1]*s+O[1]*t]
// 東の端は白い筋の影が道路側の1列に濃く写るので、その列は読まない。
const cell=(i,m)=>(m===0&&i>146)||i<0||m<0||m>=ROWS||i>=width.length?0:+dense[i*ROWS+m]
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const level=(ground,x,z)=>{const y=ground?.(x,z);return Number.isFinite(y)?y:0}
const tone=(i,m)=>{const g=cell(i,m)/7;return g<.3?mix(GRAVEL,EDGE,g/.3):g<.6?mix(EDGE,GRASS,(g-.3)/.3):mix(GRASS,SCRUB,(g-.6)/.4)}
export function bankMesh(ground){
 const pos=[],col=[],index=[],M=10
 width.forEach((w,i)=>{
  for(let k=0;k<=M;k++){
   const t=.32+(w-.32)*k/M,[x,z]=at(i*STEP,t+(k===M?(hash(i,3)-.5)*.5:0)),c=tone(i,Math.min(ROWS-1,Math.max(0,Math.round((t-.5)/.75))))
   pos.push(x,level(ground,x,z)+.018,z);col.push(...c.map(v=>v/255))
  }
  if(i)for(let k=0;k<M;k++){const a=(i-1)*(M+1)+k,b=a+M+1;index.push(a,a+1,b+1,a,b+1,b)}
 })
 // 道路ぎわの白い筋。幅0.2m。縁石か塗装かは写真から決められないので平らに置く。
 width.forEach((_,i)=>{for(const t of [-.1,.1]){const [x,z]=at(i*STEP,t);pos.push(x,level(ground,x,z)+.022,z);col.push(...WHITE)}
  if(i){const b=pos.length/3-2,a=b-2;index.push(a,a+1,b+1,a,b+1,b)}})
 return {pos,col,index}
}
export function bankPlants(){
 const out=[],far=(x,z,r)=>out.every(p=>!p.bush||(p.x-x)**2+(p.z-z)**2>r*r)
 for(let i=0;i<width.length;i++)for(let m=0;m<ROWS;m++){
  const g=cell(i,m),t=.5+m*.75+(hash(i,m)-.5)*.5
  if(g<2)continue
  const [x,z]=at(i*STEP+(hash(m,i)-.5)*.6,Math.max(.75,Math.min(width[i]-.5,t))),turn=hash(i+7,m)*6.283
  if(g>=5&&far(x,z,1.05))out.push({bush:true,x,z,turn,r:.42+.06*g+.14*hash(i,m+9),h:.42+.05*g+.25*hash(i+3,m)})
  else if(g<5||hash(i,m+4)>.5)out.push({bush:false,x,z,turn,r:.28+.05*g,h:.2+.05*g})
 }
 // 幹や葉が白い筋を越えて道路へ出ないよう、道路から半径の分だけ離す。
 for(const p of out){const t=(p.x-A[0])*O[0]+(p.z-A[1])*O[1],k=Math.max(0,p.r*(p.bush?1:1.7)+.12-t);p.x+=O[0]*k;p.z+=O[1]*k}
 return out
}
export function plantMesh(ground){
 const pos=[],nor=[],col=[],uv=[],index=[],shape=[longTuft(false),shrubTuft(0)]
 for(const p of bankPlants()){
  const g=shape[+p.bush],a=g.attributes,n=a.position.count,base=pos.length/3,c=Math.cos(p.turn),s=Math.sin(p.turn),y0=level(ground,p.x,p.z)-(p.bush?.17*p.h:.02),v=.86+.28*hash(p.x,p.z)
  for(let i=0;i<n;i++){
   const x=a.position.getX(i)*p.r,z=a.position.getZ(i)*p.r,u=a.normal.getX(i),w=a.normal.getZ(i)
   pos.push(p.x+x*c+z*s,y0+a.position.getY(i)*p.h,p.z-x*s+z*c);nor.push(u*c+w*s,a.normal.getY(i),-u*s+w*c)
   col.push(a.color.getX(i)*v,a.color.getY(i)*v,a.color.getZ(i)*v);uv.push(a.uv.getX(i),a.uv.getY(i))
  }
  for(let i=0;i<g.index.count;i++)index.push(base+g.index.getX(i))
 }
 return {pos,nor,col,uv,index}
}
// 折板屋根の中央の白い筋。[起点,進む向きの端,幅の向きの端,幅方向の位置,屋根の高さ]
export const SEAMS=[[[-400.1,43.81],[-407.98,70.26],[-372.93,51.9],14.5,4.92],[[-483.15,11.8],[-493.66,46.87],[-455.92,19.97],13.7,5.93]]
// 白い平屋の屋根の濃い点。0.35m角の低い板として置く（部品の種類は不明）。[起点,端,幅の端,高さ,点の列]
export const DOTS=[
 [[-374.03,67.61],[-378.04,81.01],[-367.28,72.01],2.58,[[2.4,1.75],[2.4,3.1],[2.4,4.75],[4.75,1.25],[4.75,2.5],[4.75,3.75],[4.75,5.1],[4.75,6.6],[7.1,1.4],[7.1,2.9],[7.1,4.4],[7.1,5.5],[9.5,2.5],[9.5,3.6],[9.5,5],[9.5,6.6],[11.8,2.9],[11.8,4.2],[11.8,5.4]]],
 [[-369.15,49.49],[-372.45,60.67],[-360.04,52.18],2.54,[[2.5,2.25],[2.5,3.6],[2.5,5],[2.5,6.45],[4.75,1.5],[4.75,2.8],[4.75,4.25],[9.4,1.5],[9.4,2.75]]]]
const frame=(a,b,c)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/l,(b[1]-a[1])/l],k=Math.sign((c[0]-a[0])*-e[1]+(c[1]-a[1])*e[0]);return {l,at:(s,d)=>[a[0]+e[0]*s-e[1]*d*k,a[1]+e[1]*s+e[0]*d*k]}}
export function roofBits(S){
 const lid=(c,f,s0,s1,d0,d1,y0,y1)=>{
  let r=[f(s0,d0),f(s1,d0),f(s1,d1),f(s0,d1)]
  if((r[1][0]-r[0][0])*(r[2][1]-r[0][1])-(r[1][1]-r[0][1])*(r[2][0]-r[0][0])<0)r=r.reverse()
  S.quad(c,...[3,2,1,0].map(i=>[r[i][0],y1,r[i][1]]))
  for(let i=0;i<4;i++){const p=r[i],q=r[(i+1)%4];S.quad(c,[p[0],y1,p[1]],[q[0],y1,q[1]],[q[0],y0,q[1]],[p[0],y0,p[1]])}
 }
 for(const [a,b,c,d,h] of SEAMS){const f=frame(a,b,c);lid(WHITE,f.at,-.15,f.l+.15,d-.24,d+.24,h+.05,h+.17)}
 for(const [a,b,c,h,list] of DOTS){const f=frame(a,b,c);for(const [s,d] of list)lid(JOINT,f.at,s-.17,s+.17,d-.17,d+.17,h-.01,h+.04)}
}
export function yardDetails(scene,light,ground){
 const name='南西の外の護岸の帯'
 if(scene.getObjectByName(name))return
 const add=(d,m,n)=>{const g=new T.BufferGeometry(),set=(k,a,s)=>g.setAttribute(k,new T.Float32BufferAttribute(a,s));set('position',d.pos,3);set('color',d.col,3);if(d.uv)set('uv',d.uv,2);g.setIndex(d.index);if(d.nor)set('normal',d.nor,3);else g.computeVertexNormals();const o=new T.Mesh(g,m);o.name=n;o.matrixAutoUpdate=false;scene.add(o);return o}
 const m=light.material(17,null,[1,1,1],true),key='float lambert=sat(dot(n,sun));'
 const was=m.fragmentShader
 m.fragmentShader=was.replace(key,`{float stone=smoothstep(.30,.42,col.b);
  float pix=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
  float broad=texture2D(grain,P.xz*.061).g+texture2D(grain,P.xz*.17).r-1.;
  float fine=(texture2D(grain,P.xz*.83).r-.5)*(1.-smoothstep(.08,.5,pix));
  base=tint*col*(1.+mix(.5,.24,stone)*clamp(broad,-.6,.6)+mix(.4,.24,stone)*fine);}
  `+key)
 if(m.fragmentShader===was)throw Error('護岸のむらの差し込み先がありません')
 m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-6
 add(bankMesh(ground),m,name)
 const leaf=light.material(10,null,[1,1,1],true);leaf.side=T.DoubleSide
 add(plantMesh(ground),leaf,name+'の茂み')
 const S=skin(86);roofBits(S)
 const r=S.mesh(light.material(10,null,[1,1,1],true),'南西の外の屋根の継ぎ目と点',0);r.matrixAutoUpdate=false;scene.add(r)
}
