// ベルギー館〔Belgium〕の西の前庭。2色の花こう岩の舗装、丸い植え込みの鉢と木の座面の腰掛け、案内の塔、館の壁に映像を映す白い機器。
// 位置: 協会の360度実写561（北東の端の壁、扉の縦枠が3Dの壁と合う立ち位置）の画素を床と壁へ起こし、560と大阪市の2025年の空中写真で確かめた。
// 形と色: 来場者の写真「Expo 2025 Grand Ring20250716j.jpg」（2025-07-16、晴れ、輪の上から）と360度実写560・561。写真は貼らない。
// 舗装の輪の側の縁は、会場の中心から302.6mの円弧（561の3点が0.2m以内で一致）。
// 実物の床は館の前で広場より約0.5m高いが、館内の床が0.16mで作られているため、館の際は館内の高さに合わせた。
import * as T from './lib/three.module.min.js'
import {registerPart} from './ext-c-one.js'
import {random as dice} from './measured-canopy.js'
import {leaves} from './ext-c-earth-planters.js'
export const wall={o:[-268.296,-106.898],e:[-.2865,.9581]}
registerPart('花こう岩',`
      base=tint*col;gloss=.06;
      // 60×40cmの板。館の壁に沿って長手を置き、列ごとに半分ずらす。寸法は写真の人の背丈との比で、1割ほどの誤差がある。
      if(n.y>.7){
        vec2 graAt=vec2(dot(P.xz,vec2(-.2865,.9581)),dot(P.xz,vec2(.9581,.2865)))/vec2(.60,.40);graAt.x+=.5*mod(floor(graAt.y),2.);
        vec2 graPx=max(fwidth(graAt),vec2(.0004)),graIn=(.5-abs(fract(graAt)-.5)),graGap=clamp((vec2(.0045,.0068)+.5*graPx-graIn)/graPx,0.,1.);
        float graFar=1.-smoothstep(.12,.5,max(graPx.x,graPx.y)),graTone=fract(sin(dot(floor(graAt),vec2(12.9898,78.233)))*43758.5453);
        base*=(1.-.30*graFar*max(graGap.x,graGap.y))*(1.+.07*graFar*(graTone-.5));
        base*=.95+.10*texture2D(grain,P.xz*1.9).r*(1.-smoothstep(.004,.02,max(fwidth(P.x),fwidth(P.z))))+.05*smoothstep(.004,.02,max(fwidth(P.x),fwidth(P.z)));
      }
      base*=.965+.07*texture2D(grain,P.xz*.13).r;`)
export const colors={pale:0xb2b1ae,mid:0x8d8c89,line:0x5a5a59}
const rim=302.6,arc=(z0,z1,n)=>Array.from({length:n+1},(_,i)=>{const z=z0+(z1-z0)*i/n;return [-Math.sqrt(rim*rim-z*z),z]})
// 2色の境（水路の細い線）。輪の側の縁から案内の塔を通って壁まで。
export const seam=[[-283.93,-104.5],[-275.4,-102],[-270.2,-100.52]]
// 館の壁の足元。食堂の口の丸い角まで。
const foot=[[-270.2,-100.52],[-271.34,-96.72],[-271.42,-95.9],[-271.1,-95.2],[-271.0,-93.0],[-272.0,-92.35],[-272.65,-92.2],[-273.07,-90.93],[-273.85,-88.3]]
export const planter={c:[-283.3,-101.4],r:1.26,h:.42},seat={c:[-283.09,-101.95],r:1.45,in:1.0,h:.47},board=[-275.64,-101.5]
export const machines=[[-278.2,-116.85],[-281.75,-107.75],[-284.5,-97.6]]
export function belgiumWest(kit){
 // 舗装。輪の側から館の際まで、ゆるく上がる面。
 const lay=(a,b,ya,yb,color)=>{const P=[],F=[],N=Math.max(a.length,b.length)-1,at=(q,t)=>{const s=t*(q.length-1),i=Math.min(q.length-2,Math.floor(s)),f=s-i;return [q[i][0]+(q[i+1][0]-q[i][0])*f,q[i][1]+(q[i+1][1]-q[i][1])*f]}
  for(let i=0;i<=N*2;i++){const t=i/(N*2),p=at(a,t),q=at(b,t);for(let j=0;j<=4;j++){const f=j/4;P.push([p[0]+(q[0]-p[0])*f,ya+(yb-ya)*f,p[1]+(q[1]-p[1])*f])}if(i)for(let j=0;j<4;j++){const k=i*5+j;F.push(k-5,k,k-4,k-4,k,k+1)}}
  kit.surface(P,F,color,'花こう岩')}
 lay(arc(seam[0][1],-88.3,8),foot,.032,.15,colors.pale)
 // 境の線と、輪の側の縁の細い溝ぶた。
 kit.surface([[seam[0][0],.034,seam[0][1]-.07],[seam[0][0],.034,seam[0][1]+.07],[seam[1][0],.112,seam[1][1]+.07],[seam[1][0],.112,seam[1][1]-.07]],[0,1,2,0,2,3],colors.line)
 {const q=arc(-121.7,-88.3,24);for(let i=0;i<24;i++)kit.strip(q[i],q[i+1],-.03,.034,.13,colors.line)}
 // 鉢。濃い茶の鋼板の輪と土。
 {const {c:[x,z],r,h}=planter,n=40,pt=(q,y,a)=>[x+q*Math.cos(a),y,z+q*Math.sin(a)],P=[],F=[]
  for(let i=0;i<=n;i++){const a=2*Math.PI*i/n;P.push(pt(r,.02,a),pt(r,h,a),pt(r,h,a),pt(r-.02,h,a),pt(r-.02,h,a),pt(r-.02,h-.12,a));if(i){const k=i*6;for(const j of[0,2,4])F.push(k+j-6,k+j-5,k+j,k+j,k+j-5,k+j+1)}}
  kit.surface(P,F,0x4b403d,'素地')
  const D=[[x,h-.07,z]],G=[];for(let i=0;i<=n;i++){D.push(pt(r-.02,h-.07,2*Math.PI*i/n));if(i)G.push(0,i+1,i)}kit.surface(D,G,0x3d3229,'普通')}
 // 腰掛け。白い側板と、放射状に張った淡い木の座面。鉢と重なる所は作らない。
 {const {c:[x,z],r,h}=seat,s=seat.in,free=a=>[r,s].every(q=>Math.hypot(x+q*Math.cos(a)-planter.c[0],z+q*Math.sin(a)-planter.c[1])>planter.r+.01),n=96,tones=[0xd9c6a3,0xd2bd98,0xdfcdac]
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n;if(!free(a)||!free(b))continue
   const q=(d,y,t)=>[x+d*Math.cos(t),y,z+d*Math.sin(t)],g=.0035,A=a+g,B=b-g
   kit.surface([q(s-.02,h,A),q(r+.02,h,A),q(r+.02,h,B),q(s-.02,h,B)],[0,2,1,0,3,2],tones[i*7%3],'素地')
   kit.surface([q(r+.02,h,A),q(r+.02,h-.045,A),q(r+.02,h-.045,B),q(r+.02,h,B)],[0,2,1,0,3,2],tones[i*7%3],'素地')
   kit.surface([q(r,.02,a),q(r,h-.045,a),q(r,h-.045,b),q(r,.02,b)],[0,1,2,0,2,3],0xe9e8e3,'素地')
   kit.surface([q(s,.02,a),q(s,h-.045,a),q(s,h-.045,b),q(s,.02,b)],[0,2,1,0,3,2],0xe9e8e3,'素地')
  }}
 // 腰掛けと鉢の間の土。
 {const {c:[x,z]}=seat,D=[[x,.33,z]],G=[];for(let i=0;i<=40;i++){const a=Math.PI*i/20;D.push([x+(seat.in+.01)*Math.cos(a),.33,z+(seat.in+.01)*Math.sin(a)]);if(i)G.push(0,i+1,i)}kit.surface(D,G,0x3d3229,'普通')}
 // 案内の塔。白い板。字は文字の担当。
 kit.box(board[0],1.32,board[1],.57,2.43,.12,Math.atan2(wall.e[1],wall.e[0]),0xf1f3f3,'素地')
 kit.box(board[0],.1,board[1],.63,.03,.2,Math.atan2(wall.e[1],wall.e[0]),0xc9cccb,'素地')
}
// 館の外皮へ映像を映す機器。角柱の上に先細りの胴、その上に角を落とした長い頭が載る。頭の長手は輪の半径の向き。
export function machine(kit,x,z){
 const turn=Math.atan2(-z,-x),c=Math.cos(turn),s=Math.sin(turn),white=0xeceeed,at=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
 const loft=(rings,color,cap)=>{const n=rings[0].length;for(let k=1;k<rings.length;k++)for(let i=0;i<n;i++){const j=(i+1)%n;kit.surface([rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i]].map(p=>at(...p)),[0,2,1,0,3,2],color,'素地')}
  if(cap){const q=rings[rings.length-1];kit.surface(q.map(p=>at(...p)),Array.from({length:n-2},(_,i)=>[0,i+2,i+1]).flat(),color,'素地')}
  const q=rings[0];kit.surface(q.map(p=>at(...p)),Array.from({length:n-2},(_,i)=>[0,i+1,i+2]).flat(),color,'素地')}
 const oct=(u0,u1,w,e,y)=>[[u0+e,y,-w],[u1-e,y,-w],[u1,y,-w+e],[u1,y,w-e],[u1-e,y,w],[u0+e,y,w],[u0,y,w-e],[u0,y,-w+e]]
 kit.box(x,.93,z,.42,1.86,.42,turn,0xe3e5e4,'素地')
 // 胴。下が広い。輪の側は口が開き、中に機械が見える。
 loft([oct(-.40,.40,.41,.12,1.85),oct(-.29,.29,.36,.10,2.66)],white,false)
 // 頭。館の側の上の角を大きく落とす。
 loft([oct(-.80,.84,.47,.10,2.61),oct(-.82,.86,.50,.12,2.98),oct(-.78,.62,.43,.16,3.18)],white,true)
 // 側面の斜めの細い溝、胴の銘板と留め金、下の口。
 for(const v of[-1,1]){
  const w=v*.503,a=at(-.66,2.72,w*.985),b=at(.70,2.93,w);kit.pipe(a,b,.007,0x2c2e2f,'普通',4)
  kit.box(...at(0,2.47,v*.385),.24,.018,.012,turn,0x9b9d9c,'素地')
  for(const u of[-.13,.13])kit.box(...at(u,2.58,v*.378),.09,.022,.02,turn,0x2c2e2f,'素地')
  for(const u of[-.2,0,.2])kit.box(...at(u,1.9,v*.41),.03,.02,.012,turn,0x55585a,'素地')
  kit.box(...at(.1,1.55,v*.2115),.12,.07,.004,turn,0x3a3d40,'素地')
 }
 for(const [y,h]of[[2.34,.34],[2.0,.16]]){kit.box(...at(-.36,y,0),.10,h,.50,turn,0xb9c3c7,'素地');kit.box(...at(-.405,y+h/2+.02,0),.04,.03,.56,turn,white,'素地')}
}
// 鉢の低木。高さ約1.1m。株の数と枝ぶりは写真の茂り方に合わせた近似で、樹種は未確認。
export function belgiumBush(scene,light){
 const r=dice(4701),[x,z]=planter.c,list=[]
 for(let i=0;i<26;i++){const a=i*2.39996,d=.92*Math.sqrt((i+.5)/26);list.push([x+d*Math.cos(a),.33,z+d*Math.sin(a),.36+.10*r(),.60+.20*r()-.12*d,r()*6.283])}
 const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
 const m=new T.InstancedMesh(leaves(4702,210,0,[[.19,.30,.12],[.25,.36,.14],[.33,.42,.18]]),mat,list.length),M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 list.forEach(([a,y,b,w,h,t],i)=>m.setMatrixAt(i,M.compose(new T.Vector3(a-x,y,b-z),q.setFromAxisAngle(up,t),new T.Vector3(w,h,w))))
 const g=new T.LOD();m.computeBoundingSphere();m.name='ベルギー館の鉢の低木';g.position.set(x,0,z);g.addLevel(m,0);g.addLevel(new T.Object3D(),190);g.name=m.name;scene.add(g);return m
}
