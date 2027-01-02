// U12 英国館（71-0、館の番号41）の屋上。灰色の防水の床、まわりの白い笠木、置き式の手すり、設備が1枚の写真で平らに貼ってあった。
// 床は一定の色に、笠木と手すりと設備は立体にして置く。平面の位置は写真を真上へ正射影した図（1m=27.5画素、左上がX-199・Z80）と近い形の頂点。高さはすべて推定。
import {sheet,skin} from './ext-common-u-skin.js'
const NAME='U12 英国館の屋上の手すりと設備',H=13.7,L=8.7
const g='(1.+.07*(texture2D(grain,P.xz*.11).g-.5)+.05*(texture2D(grain,P.xz*.9).r-.5))'
export const ukRoof=[
 [`n.y>.95&&abs(P.y-${H})<.06`,'raw',[`vec3(.518,.569,.588)*${g}`]],
 [`n.y>.95&&abs(P.y-${L})<.06`,'raw',[`vec3(.515,.567,.600)*${g}`]],
 // 2階のテラスの床（y9.5）。茶色の板。写っていた傘と影は床に残さない
 ["n.y>.95&&abs(P.y-9.5)<.05&&dot(P.xz-vec2(-159.6,103.6),vec2(.9586,.2849))>-.1&&dot(P.xz-vec2(-159.6,103.6),vec2(-.2849,.9586))>-.1&&dot(P.xz-vec2(-159.6,103.6),vec2(-.2849,.9586))<10.",'raw',["vec3(.47,.425,.41)*(1.-.18*(1.-smoothstep(.004,.004+max(fwidth(dot(P.xz,vec2(-.2849,.9586))),.002),abs(fract(dot(P.xz,vec2(-.2849,.9586))/.145)-.5)*.145))*(1.-smoothstep(.02,.1,fwidth(dot(P.xz,vec2(-.2849,.9586))))))"]]]
const W={kind:skin.paint,color:[.90,.925,.925]},R={kind:skin.paint,color:[.80,.83,.835]},M={kind:skin.paint,color:[.70,.73,.735]},B={kind:skin.paint,color:[.71,.715,.675]}
const upper=[[-169.7,99.9],[-166.9,90.5],[-147,96.4],[-150,106.5],[-159.6,103.6],[-162.5,113.5],[-182.4,107.5],[-179.3,97]]
const lower=[[-170.2,91.8],[-167.6,92.6]],lower2=[[-180,97.7],[-192.6,104.6],[-197.7,95.1],[-175.1,82.8],[-170.2,91.8]]
const px=([x,y])=>[-199+x/27.5,80+y/27.5]
const railUp=[[930,374],[1332,492],[1296,628],[1040,556],[1030,556],[955,808],[553,690],[607,512],[652,522],[645,567],[853,630],[930,374]].map(px)
const railLow=[[575,425],[550,380],[210,558],[147,432],[625,175],[792,478]].map(px)
// A から B への角材。w=幅、y=下端、h=高さ、off=進む向きの右へずらす量
export const barOn=s=>(A,B2,w,y,h,k,off=0)=>{
 const dx=B2[0]-A[0],dz=B2[1]-A[1],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,q=(e,j,t)=>[A[0]+(e?dx:0)-uz*(off+j*w/2),t?y+h:y,A[1]+(e?dz:0)+ux*(off+j*w/2)]
 const f=(a,b,c,d)=>s.quad(a,b,c,d,[0,0],[1,0],[1,1],[0,1],k)
 f(q(0,1,1),q(1,1,1),q(1,-1,1),q(0,-1,1));f(q(0,1,0),q(1,1,0),q(1,1,1),q(0,1,1));f(q(1,1,0),q(1,-1,0),q(1,-1,1),q(1,1,1));f(q(1,-1,0),q(0,-1,0),q(0,-1,1),q(1,-1,1));f(q(0,-1,0),q(0,1,0),q(0,1,1),q(0,-1,1))
}
export function ukRoofParts(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-71-0')
 if(!m||m.getObjectByName(NAME))return
 const s=sheet()
 const bar=barOn(s)
 const inside=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[d,e]=poly[j];if(b>p[1]!==e>p[1]&&p[0]<(d-a)*(p[1]-b)/(e-b)+a)c=!c}return c}
 const curb=(P,y,closed)=>{for(let i=0;i<P.length-(closed?0:1);i++){const A=P[i],C=P[(i+1)%P.length],dx=C[0]-A[0],dz=C[1]-A[1],l=Math.hypot(dx,dz),t=[(A[0]+C[0])/2-dz/l*.3,(A[1]+C[1])/2+dx/l*.3];bar(A,C,.28,y-.01,.16,W,closed&&!inside(t,P)?-.14:.14)}}
 curb(upper,H,true);curb(lower,L);curb(lower2,L)
 // 置き式の手すり: 上と中の横棒、約2.9mごとの柱と、内と外へ伸びる重りの足
 const rail=(P,y)=>{for(let i=1;i<P.length;i++){const A=P[i-1],C=P[i],dx=C[0]-A[0],dz=C[1]-A[1],l=Math.hypot(dx,dz);if(l<.5)continue
  bar(A,C,.05,y+1.05,.05,R);bar(A,C,.045,y+.55,.045,R)
  const n=Math.max(1,Math.round(l/2.9)),ux=dx/l,uz=dz/l
  for(let k=0;k<=n;k++){const x=A[0]+dx*k/n,z=A[1]+dz*k/n;bar([x-.025*ux,z-.025*uz],[x+.025*ux,z+.025*uz],.05,y,1.08,R);bar([x+uz*.5,z-ux*.5],[x-uz*.5,z+ux*.5],.12,y,.08,R)}}}
 rail(railUp,H+.005);rail(railLow,L+.005)
 // 低いほうの屋根の設備: 塔屋、3台の室外機、壁ぎわの2本のダクト。高いほうの屋根の端の白い箱
 bar(px([566,452]),px([636,472]),1.35,L,1.5,W);for(const [a,b]of [[[587,400],[582,424]],[[603,403],[598,430]]])bar(px(a),px(b),.42,L,.7,M);bar(px([610,427]),px([636,434]),.42,L,.7,M)
 bar(px([648,480]),px([800,522]),.75,L,.4,B);bar(px([840,358]),px([800,500]),.65,L,.4,B);bar(px([1364,481]),px([1412,495]),.6,H,.5,W)
 const o=s.mesh(light,NAME);o.userData.group=71;m.add(o)
}
