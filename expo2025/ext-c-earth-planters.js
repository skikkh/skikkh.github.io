// トイレ4「土の峡谷」（浜田晶則建築設計事務所）の前庭。土の3Dプリンターで積んだ鉢兼用の腰掛け、壁と屋根の上の草、茶色い舗装。
// 平面: 設計者の平面図（architecturephoto.net 231463、028）をなぞった。高さ: 立面図（025、026）と完成写真（003、030、031、104、107）。
// 位置: 平面図を既存の建物の座標に合わせ、大阪市の2025年の空中写真と0.5m以内で一致。中央の輪（中心 -234,-252）は測量点群から作った park-seats.js の物を残す。
// 草木の種類と一株ごとの位置は、写真の密度に合わせた近似。株の形は会場共通の下草を使う。
import {part,registerPart,road} from './ext-c-one.js'
import {canyonBed} from './park-seats.js'
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {workbench} from './facility-kit.js'
import {plant,random as dice} from './measured-canopy.js'
const X=-241.128207,Z=-282.416934,a=.026356506,b=.017168276
const world=(u,v)=>[X+a*u-b*v,Z+b*u+a*v]
// 平面図の読み取り画面（3倍、縮尺1.183、左上の図面座標つき）から会場座標へ。
const read=(x0,y0,list)=>{const out=[];for(let i=0;i<list.length;i+=2){const x=x0+list[i]/3.55,y=y0+list[i+1]/3.55;out.push(world(29+(1.183*x-399)*.9907,220+(1.183*(y+48.3)-139)*.99))}return out}
// h は [起点の図上座標, 高さ] を2〜4点。間は距離の逆2乗でならす。
const bodies=[
 {o:[620,450],h:[[100,250,1.02],[250,100,1.5],[450,110,1.36],[590,320,1.2],[430,520,.95],[200,480,1.08]],
  foot:[200,72,270,60,345,52,430,65,460,95,475,150,530,205,580,260,598,310,590,360,555,430,525,440,520,480,495,530,435,550,405,545,395,505,412,460,440,425,470,385,497,315,484,245,410,208,345,183,290,195,210,225,185,260,178,310,188,375,250,440,252,470,205,560,175,565,140,475,100,432,50,425,25,380,60,335,120,250,132,180,160,110],
  soil:[[140,215,165,165,195,100,285,85,340,115,400,145,425,172,410,182,340,145,270,155,205,200,165,240,148,258,138,245],[68,405,95,350,118,325,150,380,235,460,230,480,190,540,165,535,140,445,125,428],[525,298,543,320,538,360,500,425,484,430,512,350],[420,490,440,475,480,465,470,500,450,520,425,520]],
  seat:[[.5,[50,425,100,432,140,475,175,565,150,562,90,500]],[.62,[72,200,95,145,140,115,165,105,132,180,120,250,66,325,70,290]],[.46,[410,208,484,245,497,315,470,385,425,430,440,310,435,260]]]},
 {o:[920,70],h:[[90,150,1.1],[380,100,1.42],[180,480,1.2],[110,300,1.0]],
  foot:[60,140,110,125,155,80,240,45,345,27,395,65,425,130,415,170,360,185,285,176,205,170,150,190,140,225,165,335,195,395,230,455,225,500,190,540,150,545,95,520,70,470,68,370,85,310,75,240,50,160],
  soil:[[112,145,180,118,250,85,342,55,385,110,385,140,360,152,290,150,205,142,150,165,122,200,135,300,165,380,212,450,205,485,160,515,125,505,95,445,88,360,115,290,106,200]],
  seat:[[.48,[205,170,285,176,360,185,350,193,285,190,215,200,175,270,163,330,140,225,150,190]]]},
 {o:[920,70],h:[[500,240,1.02],[400,460,.86]],
  foot:[410,250,430,235,500,228,525,245,520,300,490,395,455,435,420,470,392,474,378,455,385,425,430,375,435,340,412,300],
  soil:[[452,262,470,253,495,265,478,380,410,455,395,440,455,385,465,320]],
  seat:[[.45,[500,228,510,215,550,225,560,245,540,310,515,390,470,445,440,480,400,482,420,470,455,435,490,395,520,300,525,245]]]},
 {o:[750,620],h:[[870,80,1.2],[740,300,1.32],[900,520,1.12]],shift:0,
  foot:[860,50,900,70,930,110,915,165,855,205,830,235,800,275,775,310,790,365,840,410,925,455,943,500,920,545,885,550,840,515,810,470,735,450,715,395,655,300,700,262,760,200,775,150,800,100],
  soil:[[800,150,880,85,905,108,830,185,775,255,750,315,765,375,860,430,907,495,905,515,885,522,830,455,760,420,725,350,712,310,755,240]],
  seat:[[.52,[655,300,655,235,670,205,760,155,772,152,760,200,700,262]],[.5,[735,450,810,470,840,515,885,550,855,568,800,563]],[.62,[830,235,855,205,830,260,808,320,815,370,870,410,840,410,790,365,775,310,800,275]]]},
 {o:[750,620],h:[[1110,180,1.36],[1050,440,1.05]],
  foot:[1080,165,1105,150,1140,155,1165,185,1172,240,1150,310,1148,350,1112,410,1100,470,1070,490,1035,480,995,445,1005,405,1060,360,1085,330,1065,280,1062,210],
  soil:[[1092,190,1110,177,1135,190,1128,240,1135,335,1095,400,1085,460,1070,470,1028,452,1030,430,1090,375,1110,330,1095,260]],
  seat:[[.46,[1172,240,1177,245,1160,310,1163,375,1130,450,1105,525,1085,535,1050,510,1010,460,1035,480,1070,490,1100,470,1112,410,1148,350,1150,310]]]},
 {o:[780,335],h:[[90,190,1.25],[190,110,.95]],
  foot:[60,150,100,145,170,85,200,78,220,140,180,220,155,243,70,245,52,220],
  soil:[[72,165,110,160,150,120,185,105,198,130,160,200,140,225,75,227]],
  seat:[[.5,[178,82,210,50,258,80,218,140,205,95]]]}
].map(B=>{
 // 前庭の下の組だけは画面の左端が607。
 const left=B.o[0]===750?607:0,at=l=>read(...B.o,l.map((v,i)=>i%2?v:v-left))
 const marks=B.h.map(([x,y,h])=>[...at([x,y])[0],h])
 const level=(x,z)=>{let s=0,w=0;for(const [p,q,h] of marks){const k=1/((x-p)**2+(z-q)**2+.08);s+=k*h;w+=k}return s/w}
 return {foot:at(B.foot),soil:B.soil.map(at),seat:B.seat.map(([h,l])=>({h,foot:at(l)})),level}
})
const blocks=bodies.flatMap(B=>[B.foot,...B.seat.map(s=>s.foot)])
const inside=(ring,x,z)=>{let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [u,v]=ring[i],[p,q]=ring[j];if((v>z)!==(q>z)&&x<u+(p-u)*(z-v)/(q-v))hit=!hit}return hit}
const away=(ring,x,z)=>{let d=1e9;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [u,v]=ring[j],m=ring[i][0]-u,n=ring[i][1]-v,k=Math.max(0,Math.min(1,((x-u)*m+(z-v)*n)/(m*m+n*n||1)));d=Math.min(d,Math.hypot(x-u-k*m,z-v-k*n))}return d}
export function earthPlanterBlocked(x,z,margin=.22){
 if(x< -249||x> -217||z< -272||z> -238)return false
 return blocks.some(r=>inside(r,x,z)||away(r,x,z)<margin)
}
// 前庭の植え込みと誤認した地表を、鉢の内側と縁でだけ外す。
export function clearEarthBeds(cells,key){
 for(let i=-32;i<=-28;i++)for(let j=-35;j<=-30;j++){
  const t=cells.get(key(i,j))
  if(!t?.interior)continue
  for(let k=0;k<1600;k++)if(earthPlanterBlocked(t.x+k%40*.2,t.z+Math.floor(k/40)*.2,.4)){t.interior[k]=2;t.data.fill(0,4*k,4*k+4)}
 }
 for(const p of rows()){
  const a=Math.floor(p[0]/8),b=Math.floor(p[2]/8),id=key(a,b)
  let t=cells.get(id)
  if(!t){t={x:a*8,z:b*8,data:new Uint8Array(6400),contact:new Uint8Array(1600),interior:new Uint8Array(1600)};cells.set(id,t)}
  if(t.shadowOnly){t.data=t.data.slice();t.interior??=new Uint8Array(1600);t.shadowOnly=false}
  ;(t.bank??=[]).push(...p)
 }
}
// 下草の行 [x,高さ,z,広がり,丈,向き,明るさ2,株の型0か1]。鉢は一面に、屋根は低い草の間に背丈ほどの茂みが立つ（協会の360度実写538-1）。
let plants
function rows(){
 if(plants)return plants
 plants=[];let seed=2583
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sow=(ring,step,level,tall,grow=1)=>{
  const x0=Math.min(...ring.map(p=>p[0])),x1=Math.max(...ring.map(p=>p[0])),z0=Math.min(...ring.map(p=>p[1])),z1=Math.max(...ring.map(p=>p[1]))
  for(let x=x0;x<=x1;x+=step)for(let z=z0;z<=z1;z+=step){
   const u=x+(random()-.5)*step*.8,v=z+(random()-.5)*step*.8,big=random()<tall
   if(!inside(ring,u,v))continue
   const g=.82+random()*.26
   plants.push([u,level(u,v)-.05,v,big?(.34+random()*.12)*(.6+.4*grow):.17+random()*.12,big?(.75+random()*.6)*grow:.16+random()*.24,random()*6.283,.91*g,.94*g,big?1:0])
  }
 }
 for(const B of bodies)for(const s of B.soil)sow(s,.34,B.level,.34,.45)
 for(const r of roofs())sow(r.ring,.62,r.level,.34,1.45)
 return plants
}
// 低木が茂る範囲。弧の屋根の全部と、南西の屋根の広場側の端5m。at は縁の草の株で、[X, Z, 縁の外か]。
function thickets(){
 const [,flat,bow]=roofs(),R=.0314549,at=[],end=[]
 for(let i=0;i<=50;i++){const t=-1.571+4.261*i/50;for(const [r,far] of [[116,0],[124.5,1]])at.push([...world(561+r*Math.cos(t),335+r*Math.sin(t)),far])}
 const u0=405,ring=[world(u0,510),world(561,510),world(561,613),world(u0,613)]
 for(let i=0;i<=15;i++)for(const [v,far] of [[609,0],[616.5,1]])end.push([...world(u0+10.4*i,v),far])
 for(let i=0;i<=10;i++)for(const [u,far] of [[557,0],[564.5,1]])end.push([...world(u,510+10.4*i),far])
 const O=world(561,335),A=world(561,560),B=world(461,560),K=world(461,660),un=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [(q[0]-p[0])/l,(q[1]-p[1])/l]}
 return [{ring:bow.ring,level:bow.level,at,flow:(x,z)=>un(O,[x,z])},{ring,level:flat.level,at:end,flow:(x,z)=>Math.abs((x-A[0])*(A[0]-B[0])+(z-A[1])*(A[1]-B[1]))/Math.hypot(A[0]-B[0],A[1]-B[1])<.4?un(B,A):un(B,K)}]
}
// 木の根元に隙間なく茂る低木と、壁の縁から外へ垂れる草（協会の360度実写538、539、536。設計者の春の写真031、103、104では芽吹き）。
// 会場共通の下草は約30m離れると描かれず、リングの下から見ると屋根が裸になるため、この茂みは別に描く。
// 行は [X, 高さ, Z, 広がり, 丈, 向き, 種類(0低木 1垂れる草)]。
export function thicketRows(){
 const random=dice(4471),out=[]
 for(const {ring,level,at,flow} of thickets()){
  const x0=Math.min(...ring.map(p=>p[0])),x1=Math.max(...ring.map(p=>p[0])),z0=Math.min(...ring.map(p=>p[1])),z1=Math.max(...ring.map(p=>p[1]))
  for(let x=x0;x<=x1;x+=.38)for(let z=z0;z<=z1;z+=.38){
   const u=x+(random()-.5)*.3,v=z+(random()-.5)*.3
   if(inside(ring,u,v))out.push([u,level(u,v)-.06,v,.36+random()*.16,.50+random()*.55,random()*6.283,0])
  }
  for(const [u,v,far] of at)if(far){const [i,k]=flow(u,v);out.push([u-.12*i,level(u,v)+.02,v-.12*k,.85+random()*.35,.85+random()*.5,Math.atan2(-k,i)+(random()-.5)*.5,1])}
 }
 // 広場の鉢の低い株。リングの下（540、541。約25〜35m先）からも、鉢の縁の上に緑が続いて見える。丈は約0.2〜0.5mで、ところどころ途切れる。
 for(const B of bodies)for(const ring of B.soil){
  const x0=Math.min(...ring.map(p=>p[0])),x1=Math.max(...ring.map(p=>p[0])),z0=Math.min(...ring.map(p=>p[1])),z1=Math.max(...ring.map(p=>p[1]))
  for(let x=x0;x<=x1;x+=.27)for(let z=z0;z<=z1;z+=.27){
   const u=x+(random()-.5)*.22,v=z+(random()-.5)*.22,thick=.5+.5*Math.sin(u*2.1+1.7*Math.sin(v*1.3))*Math.cos(v*1.9),l=random()
   if(!inside(ring,u,v)||l>.42+.58*thick)continue
   out.push([u,B.level(u,v)-.10,v,.17+.13*random(),.22+.30*thick*random()+.06*random(),random()*6.283,0])
  }
 }
 // 中央の輪の鉢。丈は測量の緑の高さ。
 for(const [u,h,v,l,top] of canyonBed())out.push([u,h-.04,v,Math.min(l*.36,.34),Math.max(.2,top*.85),random()*6.283,0])
 return out
}
// 葉の束。低木は根元から上へ開き、垂れる草は+Xの側へ弧を描いて落ちる。葉1枚は三角2枚。
export function leaves(seed,count,hang,tones){
 const r=dice(seed),P=[],N=[],C=[]
 for(let i=0;i<count;i++){
  const tone=tones[Math.floor(r()*tones.length)],g=.85+.3*r();let o,m,t,w,f
  if(hang){
   const a=(r()-.5)*2.2,c=Math.cos(a),s=Math.sin(a),l=.10+.22*r(),d=.18+.34*r()
   o=[-.06-.1*r(),.02+.06*r(),(r()-.5)*.34];m=[o[0]+c*l,.10+.12*r(),o[2]+s*l*.7];t=[m[0]+c*l*.6,m[1]-d,m[2]+s*l*.35];w=.011+.009*r();f=[-s,c]
  }else{
   const a=i*2.39996,b=a+(r()-.5)*1.2,q=.72*Math.sqrt(r()),y=.12+.80*Math.sqrt(r()),l=.12+.13*r(),c=Math.cos(b),s=Math.sin(b)
   o=[q*Math.cos(a)*(1.15-.4*y),y,q*Math.sin(a)*(1.15-.4*y)];m=[o[0]+c*l*.5,y+.05,o[2]+s*l*.5];t=[o[0]+c*l,y+.03-.09*r(),o[2]+s*l];w=.05+.03*r();f=[-s,c]
  }
  const shade=hang?.9:.5+.6*o[1],put=(p,k)=>{P.push(...p);N.push(-f[1]*-.35,.9,f[0]*-.35);C.push(...tone.map(v=>v*g*k*shade))}
  const L=[m[0]+f[0]*w,m[1],m[2]+f[1]*w],R=[m[0]-f[0]*w,m[1],m[2]-f[1]*w]
  put(o,.7);put(L,.95);put(R,.95);put(L,.95);put(t,1.1);put(R,.95)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 return g
}
function thicket(scene,light){
 const mid=[-235,3,-261],leaf=light.material(5,null,[1,1,1],true),green=[[.20,.31,.12],[.26,.38,.15],[.33,.43,.20]],far=new T.LOD()
 leaf.side=T.DoubleSide
 const near=new T.Group(),m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size=new T.Vector3(),rows=thicketRows()
 for(const kind of [0,1]){
  const list=rows.filter(p=>p[6]===kind),mesh=new T.InstancedMesh(leaves(7311+kind,kind?90:170,kind,green),leaf,list.length)
  list.forEach(([x,y,z,w,h,a],i)=>mesh.setMatrixAt(i,m.compose(at.set(x-mid[0],y-mid[1],z-mid[2]),q.setFromAxisAngle(up,a),size.set(w,h,w))))
  mesh.computeBoundingSphere();mesh.name=kind?'土の峡谷の縁から垂れる草':'土の峡谷の屋根の低木';near.add(mesh)
 }
 far.position.set(...mid);far.addLevel(near,0);far.addLevel(new T.Object3D(),150);far.name='土の峡谷の屋根の茂み';scene.add(far)
}
// 屋根の若い木。[図上のu, v, 樹高]。並びは538と539の二方向、広場側の端と弧の上に立つことは設計者の写真103でも確かめた。
// 樹高は538の画の梢（地面から約5.8m）から。1本ごとの枝ぶりと根元の位置は近似で、樹種は未確認。
const saplings=[...[[-1.25,84,2.5],[-.72,100,2.9],[-.18,82,3.1],[.36,101,2.8],[.9,84,3.2],[1.42,99,2.9],[1.94,82,2.8],[2.42,98,2.5]].map(([t,r,h])=>[561+r*Math.cos(t),335+r*Math.sin(t),h]),[537,543,2.9],[528,586,2.7],[483,560,3.0],[430,574,2.4]]
export const roofTrees=()=>{const [,flat,bow]=roofs();return saplings.map(([u,v,h],i)=>{const [x,z]=world(u,v);return [x,(i<8?bow:flat).level(x,z)-.03,z,h]})}
// 鉢の木。[X, 根元の高さ, Z, 樹高, 細いほど1]。点群の判定では幹の太い木になっていた所で、実物は葉のまばらな若木と低い株立ち（538、図面103）。
export const potTrees=[[-233.1,.98,-252.85,2.7,1],[-233.8,1.05,-253.67,1.7,1],[-234.95,1.1,-256.4,2.0,0],[-227.35,1.3,-259.85,1.7,0],[-241.2,1.3,-255.1,1.3,1],[-242.4,1.2,-247,1.2,1]]
// 根元から分かれ、細い枝を横へ広げる株。枝先を減らして空が透けるようにする。
function sapling(seed,top,thin){
 const r=dice(seed),parent=[],xyz=[],girth=[],light=[]
 const put=(p,x,y,z,w,l=0)=>{parent.push(p);xyz.push(x,y,z);girth.push(w);light.push(l);return parent.length-1}
 const n=thin?1:2+Math.floor(r()*1.6),turn=r()*6.283
 for(let i=0;i<n;i++){
  const a=turn+i*6.283/n+(r()-.5)*.8,c=Math.cos(a),s=Math.sin(a),h=top*(.78+.22*r()),out=thin?.12:.3+.35*r(),w=(.012+.006*r())*Math.sqrt(top/2)
  let last=put(-1,.06*c,-.05,.06*s,w*1.25),spin=r()*6.283
  for(let k=1;k<=8;k++){
   const t=k/8,x=.06*c+c*out*t**1.3+.05*Math.sin(t*5+i),z=.06*s+s*out*t**1.3+.05*Math.cos(t*4+i*2),y=h*t
   last=put(last,x,y,z,Math.max(.004,w*(1-.82*t)),k===8?.6:0)
   if(t<(thin?.3:.45)||k===8)continue
   spin+=2.39996;const l=(thin?.5:1.05-.45*t)*(.7+.5*r())*Math.min(1,top/2.4),u=Math.cos(spin),v=Math.sin(spin),e=l*(.2+.25*r())
   const b=put(last,x+u*l*.5,y+e*.6,z+v*l*.5,.006),q=put(b,x+u*l,y+e,z+v*l,.004,.42)
   if(!thin){const g=spin+.6+.4*r(),o=l*(.35+.2*r());put(b,x+u*l*.5+Math.cos(g)*o,y+e*.7,z+v*l*.5+Math.sin(g)*o,.003,.34)}
  }
 }
 return {n:parent.length,parent:Int16Array.from(parent),xyz:Float32Array.from(xyz),r:Float32Array.from(girth),light:Float32Array.from(light),id:seed,low:.4}
}
// 草の載る屋根。既存の屋根の傾きと同じ面を6cm持ち上げる。
function roofs(){
 const plane=(u0,u1,v0,v1,y0,y1)=>({ring:[world(u0,v0),world(u1,v0),world(u1,v1),world(u0,v1)],level:(x,z)=>{const v=((z-Z)*a-(x-X)*b)/(a*a+b*b);return y0+(y1-y0)*(v-v0)/(v1-v0)+.06}})
 const arc=[],C=world(561,335),R=.0314549
 const at=(r,t)=>world(561+r*Math.cos(t),335+r*Math.sin(t))
 for(let i=0;i<=26;i++)arc.push(at(123,-1.571+4.261*i/26))
 for(let i=26;i>=0;i--)arc.push(at(42,-1.571+4.261*i/26))
 return [plane(29,525,220,312,2.547,3.15),plane(173,563,508,615,3.656,2.904),
  {ring:arc,strip:27,level:(x,z)=>3.50-.80*Math.max(0,Math.min(1,(Math.hypot(x-C[0],z-C[1])/R-40)/84))+.07}]
}
registerPart('積層',`
      // 土を約3cmずつ積んだ、丸みのある筋。遠くでは平均の明るさへ移す。
      float ribAt=(P.y+.006*(texture2D(grain,vec2(P.x*.31+P.z*.27,P.y*.4)).g-.5))/.031;
      float ribNear=1.-smoothstep(.22,.75,fwidth(ribAt));
      float rib=abs(fract(ribAt)-.5)*2.;
      float clayGrain=texture2D(grain,vec2(P.x*.81+P.z*.75,P.y*.69)).r,clayBroad=texture2D(grain,vec2(P.x*.09+P.z*.07,P.y*.21)).g;
      base*=.80+.30*clayGrain+.22*(clayBroad-.5);
      // 数段ごとの濃淡と、積み直した所の細い明るい筋。横へ長く続き、約30m先でも見える（540、541）。
      if(abs(n.y)<.75){
       float layer=texture2D(grain,vec2(P.y*1.7,(P.x+P.z)*.013)).r-texture2D(grain,vec2(P.y*.21+.37,(P.x+P.z)*.013)).r;
       float lift=abs(fract((P.y+.012*sin(P.x*.9+P.z*.7))/.41+.18)-.5)*.82,seamPix=max(fwidth(P.y),.004);
       base*=1.+clamp(layer*.55,-.16,.16)+.20*(1.-smoothstep(.008,.008+seamPix,lift))*(1.-smoothstep(.05,.14,seamPix));
      }
      if(abs(n.y)<.75)base*=1.-ribNear*.46*smoothstep(.45,1.,rib)+ribNear*.09;
      gloss=.03;`)
registerPart('草',`
      vec3 roofGrass=texture2D(grass,P.xz*.61).rgb;float roofPatch=texture2D(grain,P.xz*.13).r;
      base*=.50+1.0*roofGrass.g;base=mix(base,vec3(.30,.235,.17)*(.7+.6*roofGrass.r),smoothstep(.52,.74,roofPatch)*.6);
      gloss=.0;`)
export function earthForecourt(scene,light,ground){
 const kit=workbench(scene,light,'土の峡谷の前庭の鉢',-234,-256,24,ground),V=p=>new T.Vector2(...p)
 ;[...roofTrees(),...potTrees].forEach(([x,y,z,h,thin],i)=>{const seed=893100+i;let tree;plant(scene,{x,y,z,name:'土の峡谷の若い木'+(i+1),seed,tree:()=>tree??=sapling(seed,h,thin),trim:null,dry:.2,warm:.2})});thicket(scene,light)
 const clay=0x8d6a56,cap=0xa88571,soil=0x4a3a2e,joint=0x4d3a30
 const wind=r=>T.ShapeUtils.isClockWise(r.map(V))?r.slice().reverse():r
 // 裾が広く、上へ細くなる積層の胴。曲がり角ごとに内側へ寄せる。
 const inset=(r,d)=>r.map((p,i)=>{
  const q=r[(i+r.length-1)%r.length],s=r[(i+1)%r.length],m=[p[0]-q[0],p[1]-q[1]],n=[s[0]-p[0],s[1]-p[1]],l=Math.hypot(...m)||1,k=Math.hypot(...n)||1
  const x=-m[1]/l-n[1]/k,z=m[0]/l+n[0]/k,w=Math.max(1,(x*x+z*z)/2)
  return [p[0]+x*d/w,p[1]+z*d/w]
 })
 const round=r=>r.flatMap((p,i)=>{const q=r[(i+1)%r.length];return [[p[0]*.78+q[0]*.22,p[1]*.78+q[1]*.22],[p[0]*.22+q[0]*.78,p[1]*.22+q[1]*.78]]})
 const body=(foot,level,holes=[])=>{
  const r=round(round(round(wind(foot)))),H=r.map(p=>level(...p)),steps=[[-.02,0,0],[.35,.03,0],[.93,.085,0],[1,.115,.0]]
  const P=[],F=[],n=r.length
  steps.forEach(([k,d])=>inset(r,d).forEach((p,i)=>P.push([p[0],ground(...p)+Math.max(-.02,H[i]*k),p[1]])))
  for(let s=0;s<steps.length-1;s++)for(let i=0;i<n;i++){const j=(i+1)%n,o=s*n;F.push(o+i,o+n+i,o+j,o+j,o+n+i,o+n+j)}
  kit.surface(P,F,clay,'積層')
  const top=inset(r,.115),hole=holes.map(h=>wind(h)),all=[...top,...hole.flat()]
  const y=p=>ground(...p)+level(...p),tri=T.ShapeUtils.triangulateShape(top.map(V),hole.map(h=>h.map(V)))
  const face=(pts,list,dy,c,kind)=>{const G=[];for(const [i,j,k] of list){const up=(pts[j][1]-pts[i][1])*(pts[k][0]-pts[i][0])-(pts[j][0]-pts[i][0])*(pts[k][1]-pts[i][1]);G.push(...(up>0?[i,j,k]:[i,k,j]))}kit.surface(pts.map(p=>[p[0],y(p)+dy,p[1]]),G,c,kind)}
  face(all,tri,0,cap,'積層')
  for(const h of hole){
   face(h,T.ShapeUtils.triangulateShape(h.map(V),[]),-.07,soil,'普通')
   const Q=[],G=[];h.forEach(p=>Q.push([p[0],y(p),p[1]],[p[0],y(p)-.08,p[1]]));h.forEach((p,i)=>{const j=(i+1)%h.length;G.push(2*i,2*i+1,2*j,2*j,2*i+1,2*j+1)});kit.surface(Q,G,clay,'積層')
  }
 }
 for(const B of bodies){body(B.foot,B.level,B.soil);for(const s of B.seat)body(s.foot,()=>s.h)}
 // 屋根の草の面と、その切り口。
 for(const {ring,level,strip} of roofs()){
  // 弧の屋根は内と外の弧を帯でつなぎ、下の屋根の傾きから外れないようにする。
  const r=strip?ring:wind(ring),tri=strip?ring.slice(0,strip-1).flatMap((_,i)=>[[i,i+1,2*strip-2-i],[i,2*strip-2-i,2*strip-1-i]]):T.ShapeUtils.triangulateShape(r.map(V),[]),G=[]
  for(const [i,j,k] of tri){const up=(r[j][1]-r[i][1])*(r[k][0]-r[i][0])-(r[j][0]-r[i][0])*(r[k][1]-r[i][1]);G.push(...(up>0?[i,j,k]:[i,k,j]))}
  const n=r.length,P=[...r.map(p=>[p[0],level(...p),p[1]]),...r.map(p=>[p[0],level(...p)-.09,p[1]])]
  for(let i=0;i<n;i++){const j=(i+1)%n;G.push(i,i+n,j,j,i+n,j+n)}
  kit.surface(P,G,0x4b5833,'草')
 }
 // 12角の大屋根の上面は淡い肌色。中央へ向けてわずかに高い（立面図025の +3100、+580）。
 {const P=[world(330,399)];P[0]=[P[0][0],3.68,P[0][1]];const G=[]
  for(let i=0;i<12;i++){const t=Math.PI/12+i*Math.PI/6,p=world(330+115*Math.cos(t),399+115*Math.sin(t));P.push([p[0],3.585,p[1]])}
  for(let i=0;i<12;i++){const p=P[i+1];P.push([p[0],3.5,p[2]])}
  for(let i=0;i<12;i++){const j=(i+1)%12;G.push(0,1+j,1+i,1+i,1+j,13+i,1+j,13+j,13+i)}
  kit.surface(P,G,0xc4a896)}
 // 積層壁の継ぎ目。南西の壁は0.95m幅で13枚、弧の壁は16枚、どちらも中ほどに水平の継ぎ目がある。
 const R=.0314549
 for(let i=0;i<=13;i++){const p=world(175+376*i/13,612+.2/R);kit.box(p[0],1.35,p[1],.018,2.7,.02,Math.atan2(b,a),joint)}
 kit.strip(world(175,612+.2/R),world(551,612+.2/R),1.255,1.272,.018,joint)
 const rim=114+.004/R
 for(let i=0;i<=16;i++){const t=-1.571+4.261*i/16,p=world(551+rim*Math.cos(t),339+rim*Math.sin(t));kit.box(p[0],1.29,p[1],.02,2.57,.02,Math.atan2(b,a)+t,joint)}
 for(let i=0;i<43;i++){const q=k=>{const t=-1.571+4.261*k/43;return world(551+rim*Math.cos(t),339+rim*Math.sin(t))};kit.strip(q(i),q(i+1),1.255,1.272,.018,joint)}
 // 足元の円い車止め灯（写真031、101）
 for(const [x,z] of [[-232.4,-258.7],[-238.7,-250.6],[-226.4,-257.1]]){const y=ground(x,z);kit.pipe([x,y,z],[x,y+.5,z],.055,0x1f2022,'普通',12);kit.pipe([x,y+.5,z],[x,y+.62,z],.055,0xd9d8d2,'足元灯',12);kit.pipe([x,y+.62,z],[x,y+.66,z],.058,0x1f2022,'普通',12)}
 const item=kit.end()
 for(const m of item.group.children){
  if(['積層','草','足元灯'].includes(m.name))part(m.material,m.name)
 }
 return [item,floor(scene,light,ground)]
}
// 茶色い舗装の範囲と、リングから入口への誘導ブロック。境は空中写真。
const court=[[-253.3,-283],[-250.2,-273.5],[-248.4,-265],[-247,-259],[-245.7,-250],[-245.4,-238.6],[-244.4,-238],[-237,-244.2],[-229,-251.6],[-220.2,-259.2],[-219.2,-260.6],[-223,-262.7],[-229,-266.7],[-231,-268.1],[-246,-277.7]]
const guide=[[-227.6,-252.3],[-230.2,-255.4],[-234.7,-258],[-235.6,-259.3]]
function floor(scene,light,ground){
 const P=[],C=[],U=[],J=[],put=(x,z,y,k)=>{P.push(x,ground(x,z)+y,z);C.push(...k);U.push(11+x*.001,z);return P.length/3-1}
 const V=p=>new T.Vector2(...p),brown=[.478,.436,.424],yellow=[.64,.505,.285],pale=[.70,.565,.335]
 // 2m格子に刻み、地面の起伏に沿わせる。
 const tri=T.ShapeUtils.triangulateShape(court.map(V),[]),cut=(A,B,D,n)=>{const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];if(!n){const s=(B[1]-A[1])*(D[0]-A[0])-(B[0]-A[0])*(D[1]-A[1]),i=[A,B,D].map(p=>put(...p,.012,brown));J.push(i[0],...(s>0?[i[1],i[2]]:[i[2],i[1]]));return}const u=m(A,B),v=m(B,D),w=m(D,A);cut(A,u,w,n-1);cut(u,B,v,n-1);cut(w,v,D,n-1);cut(u,v,w,n-1)}
 for(const t of tri)cut(...t.map(i=>court[i]),3)
 const quad=(p,q,o,w,y,k)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),e=[(q[0]-p[0])/l,(q[1]-p[1])/l],s=(t,d)=>put(p[0]+e[0]*t-e[1]*d,p[1]+e[1]*t+e[0]*d,y,k),n=Math.ceil(l/1.5);for(let i=0;i<n;i++){const A=s(l*i/n,o-w/2),B=s(l*(i+1)/n,o-w/2),D=s(l*(i+1)/n,o+w/2),E=s(l*i/n,o+w/2);J.push(A,D,B,A,E,D)}}
 for(let i=1;i<guide.length;i++){quad(guide[i-1],guide[i],0,.6,.018,yellow);for(let j=0;j<8;j++)quad(guide[i-1],guide[i],-.2625+j*.075,.026,.023,pale)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
 const m=accessMaterials(light).pavement
 // C01と同じ、骨材の繰り返しを消す作り方。
 road(m,.26,.18)
 m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const f=new T.Mesh(g,m);f.name='土の峡谷の前庭の舗装';scene.add(f)
 return f
}
