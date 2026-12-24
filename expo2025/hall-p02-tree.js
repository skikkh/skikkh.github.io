// 吹き抜けの曲線階段と、調和の樹。
// 根拠: 乃村工藝社の施工写真3・4、会期写真b8・b11〜b13・b17、TSWORKSの施工記録、設計者の各階平面と断面。
import {Y1,Y2,VOID,DRUM,ring,treads,lip} from './hall-p02-plan.js'
import {PAINT,LAMP,PRINT,PLASTER,METAL,BAMBOO,LEAF,NET,SKY,WEAVE} from './hall-p02-parts.js'
const tau=Math.PI*2,white=0xf0ede6,rail=0xe9e8e4
let seed=31
const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const oval=(a,b,t)=>[VOID.u+a*Math.cos(t*Math.PI/180),VOID.v-b*Math.sin(t*Math.PI/180)]
const span=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n))
export function hollow(b,g,fine){
 seed=31
 b.floor(0)
 const n=fine?64:36
 // 外側の漆喰壁。東の開口を残して1階を囲い、北東だけ2階天井まで続く。
 b.strip(span(23,338,n,t=>ring(1.005,t)),Y1,Y2-.02,0,PLASTER,white)
 b.strip(span(23,90,16,t=>ring(1.005,t)),Y2-.02,8.25,0,PLASTER,white);b.strip(span(23,90,16,t=>ring(1.035,t)),Y2,8.25,0,PAINT,0x22252e)
 for(const t of [23,90]){const p=ring(1.005,t),q=ring(1.035,t);b.quad([p[0],Y2,p[1]],[q[0],Y2,q[1]],[q[0],8.25,q[1]],[p[0],8.25,p[1]],white,PLASTER)}
 // 1階の店側と裏側から見える外面。
 b.strip(span(95,281,34,t=>oval(8.54,5.32,t)),Y1,4.6,0,PAINT,0x51403a)
 // 2階床の縁と手摺
 const edge=[...span(90,281,fine?56:30,t=>ring(1.005,t)),...[...lip].reverse().slice(1).map(([v,u])=>[u,v]),ring(0,23)]
 const inner=lip.map(([v,u])=>[u,v]).reverse()
 b.strip([ring(1.005,281),...inner],4.56,Y2+.14,0,PLASTER,white);b.strip(span(90,281,fine?56:30,t=>ring(1.015,t)),Y2-.02,Y2+.12,0,PLASTER,white)
 guard(b,g,edge.map(([u,v])=>[u,Y2,v]),fine)
 // 階段。白い踏面、蹴込み、裏側の鋼板、内側の桁。
 const thick=.055
 for(const [i,[a,c,h]] of treads.entries()){
  const wide=Math.abs(c-a)>20?8:2,top=k=>span(a,c,wide,t=>{const p=ring(k,t);return [p[0],h,p[1]]})
  b.loft(top(.015),top(.995),0xeeebe4,PLASTER)
  const prev=i?treads[i-1][2]:Y2,p=ring(.015,a),q=ring(.995,a),nose=.022
  b.quad([p[0],h,p[1]],[q[0],h,q[1]],[q[0],prev-thick*.4,q[1]],[p[0],prev-thick*.4,p[1]],0xd9d5cc,PLASTER)
  // 段鼻の細い影
  const p2=ring(.02,a+.5),q2=ring(.99,a+.5);b.quad([p[0],prev-nose,p[1]],[q[0],prev-nose,q[1]],[q2[0],prev-nose-.012,q2[1]],[p2[0],prev-nose-.012,p2[1]],0xa9a59c,PAINT)
  b.loft(span(a,c,wide,t=>{const p=ring(.015,t);return [p[0],Math.max(Y1,h-.3),p[1]]}),span(a,c,wide,t=>{const p=ring(.995,t);return [p[0],Math.max(Y1,h-.3),p[1]]}),0xd2cec5,PLASTER)
 }
 const slope=t=>{for(const [a,c,h] of treads)if(t>=a&&t<=c)return Math.abs(c-a)>20?h:h+(1-(t-a)/(c-a))*.1525;return t<23?Y2:Y1}
 for(const [a,c] of [[23,163],[163,197],[197,339]]){
  const m=fine?26:14,line=span(a,c,a===163?6:m,t=>t)
  b.loft(line.map(t=>{const p=ring(0,t);return [p[0],Math.max(Y1,slope(t)-.34),p[1]]}),line.map(t=>{const p=ring(0,t);return [p[0],slope(t)+.06,p[1]]}),white,PLASTER)
  b.loft(line.map(t=>{const p=ring(.018,t);return [p[0],Math.max(Y1,slope(t)-.34),p[1]]}),line.map(t=>{const p=ring(.018,t);return [p[0],slope(t)+.06,p[1]]}),white,PLASTER)
 }
 guard(b,g,span(23,339,fine?72:42,t=>{const p=ring(.004,t);return [p[0],slope(t),p[1]]}),fine)
 // 円環。外は濃紺、内は白。下端の明るい縁。
 const outer=span(0,360,fine?72:40,t=>oval(DRUM.A,DRUM.B,t)),in1=span(0,360,fine?72:40,t=>oval(DRUM.A-.12,DRUM.B-.12,t))
 b.strip(outer,8.1,10.06,0,PAINT,0x1f2a52);b.strip(in1,8.1,10.5,0,PLASTER,white)
 b.loft(outer.map(([u,v])=>[u,8.1,v]),in1.map(([u,v])=>[u,8.1,v]),0xd8c4a0,PLASTER)
 // 白い天井の折板と梁、楕円の天窓。
 const cut=span(0,360,fine?72:40,t=>[28.95+4.05*Math.cos(t*Math.PI/180),12.33-2.12*Math.sin(t*Math.PI/180)])
 b.loft(in1.map(([u,v])=>[u,10.05,v]),cut.map(([u,v])=>[u,10.05,v]),0xe9e4d8,PLASTER)
 b.strip(cut,10.05,10.56,0,PLASTER,0xf4f1ea)
 b.poly(cut.slice(0,-1),[],10.56,0xffffff,SKY)
 for(let i=1;i<9;i++){const u=24.9+i*.9,k=Math.sqrt(Math.max(0,1-((u-28.95)/4.05)**2))*2.12;b.beam([u,10.5,12.33-k],[u,10.5,12.33+k],.05,.09,0xf4f2ec,PLASTER)}
 for(const z of [-1.25,-.42,.42,1.25]){const k=Math.sqrt(1-(z/2.12)**2)*4.05;b.beam([28.95-k,10.5,12.33+z],[28.95+k,10.5,12.33+z],.05,.09,0xf4f2ec,PLASTER)}
 for(let u=21.4;u<36.8;u+=fine?.38:.76){const k=Math.sqrt(Math.max(0,1-((u-28.86)/8.36)**2))*5.1,c=Math.abs(u-28.95)<4.05?Math.sqrt(1-((u-28.95)/4.05)**2)*2.12:0;if(k<.3)continue;for(const s of [-1,1])b.beam([u,10.03,12.33+s*c],[u,10.03,12.33+s*k],.12,.03,0xf1ede3,PLASTER)}
 for(const [p,q] of [[[21.6,9.92,9.4],[36,9.92,15.2]],[[21.6,9.92,15.2],[36,9.92,9.4]]])b.beam(p,q,.1,.14,0xeeeae0,PLASTER)
 // 天井の丸い灯。壁の丸い開口。
 for(let i=0;i<14;i++){const p=oval(6.9,4.15,i*25.7+8);b.rod([p[0],10.02,p[1]],[p[0],9.78,p[1]],.055,0xf2f0ea,PLASTER,8);b.disc(p[0],9.775,p[1],.045,0xfff0d4,LAMP,8)}
 for(const [t,y] of [[44,8.7],[58,8.95],[74,8.6],[99.5,2.47],[86,2.47]]){const p=ring(1,t),c=[VOID.u-p[0],0,VOID.v-p[1]],l=Math.hypot(c[0],c[2]),d=[c[0]/l,0,c[2]/l],o=[p[0]+d[0]*.03,y,p[1]+d[2]*.03];b.rod(o,[o[0]+d[0]*.05,y,o[2]+d[2]*.05],.1,0xbfb9ae,METAL,12);b.rod([o[0]+d[0]*.051,y,o[2]+d[2]*.051],[o[0]+d[0]*.055,y,o[2]+d[2]*.055],.075,0x302d2a,PAINT,12)}
 // 1階北壁、上り階段の下の題名板。施工写真4の画角から位置と大きさを逆算。
 {const f=ring(.992,99.25),e=ring(.992,90.75)
  b.sign([f[0],.53,f[1]],[e[0],.53,e[1]],Math.hypot(e[0]-f[0],e[1]-f[1])*260/190,'tree',PRINT)}
 // 赤い綱と支柱
 const posts=span(-48,150,8,t=>oval(3.02,2.2,t))
 posts.forEach(([u,v],i)=>{b.lathe(u,v,[[.16,Y1],[.16,Y1+.035],[.03,Y1+.05],[.022,Y1+.9],[.03,Y1+.92],[0,Y1+.95]],0x1b1b1d,METAL,8)
  if(i){const [p,q]=posts[i-1];b.pipe(Array.from({length:7},(_,j)=>{const f=j/6;return [p+(u-p)*f,Y1+.86-.3*4*f*(1-f)*.75,q+(v-q)*f]}),.017,0xb8232c,PAINT,5)}})
 tree(b,g,fine)
}
// 白い鋼の手摺と菱形の網。
export function guard(b,g,line,fine){
 const up=h=>line.map(([u,y,v])=>[u,y+h,v])
 b.pipe(up(1.1),.03,rail,METAL,fine?7:5);b.pipe(up(.14),.015,rail,METAL,4);b.pipe(up(.96),.01,rail,METAL,4)
 g.loft(up(.14),up(.96),0xd9dbda,NET)
 let run=0,next=0
 line.forEach(([u,y,v],i)=>{if(i){const [p,,q]=line[i-1];run+=Math.hypot(u-p,v-q)}if(run>=next||i===line.length-1){b.rod([u,y-.02,v],[u,y+1.09,v],.021,rail,METAL,5);next=run+1.15}})
}
function tree(b,g,fine){
 const cu=28.86,cv=12.33
 // 灰色の塚。縁は少し不揃い。
 const m=fine?40:22,mound=[[2.02,.0],[1.96,.12],[1.8,.27],[1.55,.35],[1.2,.38],[0,.39]],rows=mound.map(([a,y],j)=>Array.from({length:m+1},(_,i)=>{const t=tau*(i%m)/m,w=a*(1+.045*Math.sin(t*2+.7)+.03*Math.sin(t*3+2));return [cu+Math.cos(t)*w,Y1+y,cv+Math.sin(t)*w*.92]}))
 for(let j=1;j<rows.length;j++)b.loft(rows[j-1],rows[j],[0x8f8b86,0x8a8782,0x9a958e,0xa39d95,0xb0a89e][j-1],PLASTER)
 // 幹。八枚の簾が同じ向きに捩れ、片側の縁だけが外へ重なる。
 const y0=.42,y1=6.75,turn=1.95
 const radius=f=>.98-.2*Math.sin(Math.min(1,f*2.6)*Math.PI/2)+.2*Math.sin(Math.PI*Math.min(1,Math.max(0,(f-.2)/.5)))-.34*Math.max(0,(f-.62)/.38)**1.3
 const at=(i,f,o)=>{const t=(i+o)*tau/8+turn*f,a=radius(f)+(.5-o)*.2;return [cu+Math.cos(t)*a,y0+(y1-y0)*f,cv+Math.sin(t)*a]}
 const count=fine?84:44
 for(let i=0;i<8;i++){
  const top=[1,.93,.98,.9,1,.94,.97,.91][i]
  for(const [o,q,c] of [[0,.03,0xcda678],[1.12,.024,0xbd9468]])b.pipe(Array.from({length:19},(_,k)=>at(i,k/18*top,o)),q,c,BAMBOO,fine?7:5)
  // 内側に沿う白熱色の線状照明
  b.pipe(Array.from({length:19},(_,k)=>{const p=at(i,k/18*top,.12);return [cu+(p[0]-cu)*.9,p[1],cv+(p[2]-cv)*.9]}),.012,0xffcf9a,LAMP,4)
  for(let k=1;k<count*top;k++){const f=k/count,p=at(i,f,-.05),q=at(i,f,1.17);b.rod(p,q,.0165,[0xdfbf98,0xd6b389,0xe6c9a4,0xcfa97d][(k+i)%4],BAMBOO,fine?5:4,.0165,fine)}
 }
 b.rod([cu,.4,cv],[cu,6.9,cv],.13,0x9d8f83,METAL,10)
 // 枝。幹の上端から外へ反り、赤・黄緑・青の編んだ葉と金の折板を支える。
 const ends=[],branches=fine?34:22
 for(let i=0;i<branches;i++){
  const t=i*2.39996+.3,q=(i+.5)/branches,h=6.0+3.6*Math.pow(q,.85),reach=(4.05-1.9*Math.pow(q,2.4))*(.86+.2*r()),s=.42*(1-.3*q)
  const a=[cu+Math.cos(t)*s,5.25+.9*q,cv+Math.sin(t)*s],e=[cu+Math.cos(t+.12)*reach,h,cv+Math.sin(t+.12)*reach*.84],line=[]
  for(let k=0;k<=8;k++){const f=k/8;line.push([a[0]+(e[0]-a[0])*Math.pow(f,1.28),a[1]+(e[1]-a[1])*(1-Math.pow(1-f,1.7)),a[2]+(e[2]-a[2])*Math.pow(f,1.28)])}
  b.pipe(line,line.map((_,k)=>.024-.0018*k),0xb98358,BAMBOO,5)
  ends.push([line,q])
 }
 const palette=[[0xc4796c],[0xb3b36a],[0xcf9c84],[0x93a972],[0x6786ad]]
 let k=0
 for(const [line,q] of ends)for(const f of [.42,.58,.74,.88,1]){
  const j=Math.min(7,Math.floor(f*8)),h=f*8-j,p=[0,1,2].map(n=>line[j][n]+(line[Math.min(8,j+1)][n]-line[j][n])*h),t=Math.atan2(p[2]-cv,p[0]-cu)+(r()-.5)*1.5,d=.26+r()*.28
  const c=[p[0]+Math.cos(t)*d,p[1]+.1+(r()-.42)*.34,p[2]+Math.sin(t)*d*.9]
  if(k%7!==6||fine)b.pipe([p,[(p[0]+c[0])/2,(p[1]+c[1])/2+.05,(p[2]+c[2])/2],c],.008,0xb98358,BAMBOO,4)
  const lower=c[1]<6.9,tone=palette[lower?[0,2,0,4,1][k%5]:c[1]>8.6?[4,3,1][k%3]:[1,3,2,0,4][k%5]]
  leaf(b,c,t,.42+r()*.15,tone,fine,k++)
  if(k%5<2)fold(b,[p[0]+Math.cos(t+1.7)*.36,p[1]+.02+r()*.16,p[2]+Math.sin(t+1.7)*.34],t+1.2+r(),.2+r()*.09)
 }
}
// 編んだ葉。反った一枚の面に、経緯の太い色糸と細い生成りの糸を式で編む。縁では糸の端だけが飛び出す。
function leaf(b,c,t,s,tone,fine,id){
 // 先が下がる向きの傾きと左右のひねり。施工写真3・b11の葉は寝かせた面より立った面が多い。
 const tilt=(id*.618034)%1*1.5-.3,roll=.75*Math.sin(id*2.3),ca=Math.cos(tilt),sa=Math.sin(tilt),up=[Math.cos(t)*sa,ca,Math.sin(t)*sa],x=[Math.cos(t)*ca,-sa,Math.sin(t)*ca],z=[-Math.sin(t)*Math.cos(roll)+up[0]*Math.sin(roll),up[1]*Math.sin(roll),Math.cos(t)*Math.cos(roll)+up[2]*Math.sin(roll)],n=fine?6:4,m=1.18,j=[]
 for(let a=0;a<=n;a++)for(let e=0;e<=n;e++){
  const p=(2*a/n-1)*m,q=(2*e/n-1)*m,h=.17*(1-p*p-q*q)*s*2.1-.05*p*s+.05*s*Math.sin(p*3+id)*q
  j.push(b.point([c[0]+(x[0]*p+z[0]*q)*s+up[0]*h,c[1]+(x[1]*p+z[1]*q)*s+up[1]*h,c[2]+(x[2]*p+z[2]*q)*s+up[2]*h],tone[0],WEAVE+id%4,a/n,e/n))
 }
 for(let a=0;a<n;a++)for(let e=0;e<n;e++){const k=a*(n+1)+e;b.face(j[k],j[k+1],j[k+n+2]);b.face(j[k],j[k+n+2],j[k+n+1])}
}
// 金色の折板
function fold(b,c,t,s){
 const x=[Math.cos(t)*s,.05,Math.sin(t)*s],z=[-Math.sin(t)*s,.09,Math.cos(t)*s],a=[c[0]-x[0]*1.3,c[1]-.05,c[2]-x[2]*1.3],e=[c[0]+x[0]*1.1,c[1]+.05,c[2]+x[2]*1.1],l=[c[0]-z[0],c[1]-z[1],c[2]-z[2]],m=[c[0]+z[0],c[1]-z[1]*.8,c[2]+z[2]]
 b.tri(a,l,e,0xdcab5c,METAL);b.tri(a,m,e,0xcb9444,METAL)
}
