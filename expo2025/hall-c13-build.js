// C13 スペイン館の館内。寸法は hall-c13-plan.js、文字面は hall-c13-print.js。
import {TOP,MID,LOW,HALF,BASE,line,cutsA,cutsB,cutsD,rampA,rampB,rampC,rampD,wallR,wallL,faceR,shelfR,faceTV,globe,plinth,info,counter,islands,DC,DS,dineTo,dineTurn,paneB,paneU,dineEnd,screenA,screenB,privateB,niche,barFront,lattice,shopDoor,frontDoor,tableRows,roundTables,booth,waiting,windowOpen,barTo,terraceTables,posts,terracePosts} from './hall-c13-plan.js'
import {postcardCount} from './hall-c13-print.js'
const tau=Math.PI*2
// 材の種類。シェーダーの分岐と同じ番号。
export const K={plain:0,wood:1,light:2,print:3,card:4,sea:5,glyph:6,globe:7,sun:8,orange:9,ceil:10,metal:11,liquid:12,glass:13,tile:14,warm:15,deep:16,oak:17,pane:18}
export function builder(T,map){
 const P=[],U=[],F=[],I=[]
 const put=(p,col,k,u=0,w=0)=>{P.push(p[0],p[1],p[2]);U.push(u,w);F.push(col>>16,(col>>8)&255,col&255,k);return P.length/3-1}
 function quad(a,b,c,d,col,k=0,uv){
  const j=P.length/3
  put(a,col,k,uv?.[0]??0,uv?.[1]??0);put(b,col,k,uv?.[2]??0,uv?.[3]??0);put(c,col,k,uv?.[4]??0,uv?.[5]??0);put(d,col,k,uv?.[6]??0,uv?.[7]??0)
  I.push(j,j+1,j+2,j,j+2,j+3)
 }
 // 回転を持つ直方体。a は水平面内で u 軸から -v 軸へ。
 function box(x,y,z,w,h,d,col,k=0,a=0){
  const c=Math.cos(a),s=Math.sin(a),v=[]
  for(const j of [-1,1])for(const [p,q] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const e=p*w/2,f=q*d/2;v.push(put([x+e*c+f*s,y+j*h/2,z-e*s+f*c],col,k))}
  for(const [e,f,g,i] of [[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])I.push(v[e],v[f],v[g],v[e],v[g],v[i])
 }
 function bar(a,b,r,col,k=0,n=6,r2=r,caps=false){
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,t=d.map(x=>x/l)
  const s=Math.abs(t[1])>.99?[1,0,0]:[0,1,0]
  let p=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]];const pl=Math.hypot(...p);p=p.map(x=>x/pl)
  const q=[t[1]*p[2]-t[2]*p[1],t[2]*p[0]-t[0]*p[2],t[0]*p[1]-t[1]*p[0]],j=P.length/3
  for(let i=0;i<n;i++){const e=tau*i/n+Math.PI/n,x=Math.cos(e),y=Math.sin(e)
   put(a.map((v,m)=>v+(p[m]*x+q[m]*y)*r),col,k,i/n,0);put(b.map((v,m)=>v+(p[m]*x+q[m]*y)*r2),col,k,i/n,1)
   const f=j+2*i,g=j+2*((i+1)%n);I.push(f,g,g+1,f,g+1,f+1)}
  if(caps)for(let i=1;i<n-1;i++)I.push(j,j+2*i,j+2*i+2,j+1,j+2*i+3,j+2*i+1)
 }
 // 角断面のパイプ・ワイヤー。
 const rod=(a,b,r,col,k=0)=>bar(a,b,r*1.25,col,k,4)
 // 印刷面。原点は左下、right と up は長さを含む。
 function sign(name,o,right,up,k=K.print,col=0xffffff){
  const r=map[name];if(!r)throw Error('印刷面がありません '+name)
  const [x,y,w,h]=r,b=o.map((v,i)=>v+right[i]),c=b.map((v,i)=>v+up[i]),d=o.map((v,i)=>v+up[i])
  quad(o,b,c,d,col,k,[x,1-y-h,x+w,1-y-h,x+w,1-y,x,1-y])
 }
 function disc(name,c,r,right,up,k=K.print,col=0xffffff){
  const m=map[name],j=P.length/3,n=28
  const at=(a,b)=>c.map((v,i)=>v+right[i]*a*r+up[i]*b*r)
  put(c,col,k,m[0]+m[2]/2,1-m[1]-m[3]/2)
  for(let i=0;i<=n;i++){const t=tau*i/n,x=Math.cos(t),y=Math.sin(t);put(at(x,y),col,k,m[0]+m[2]*(.5+x*.498),1-m[1]-m[3]*(.5-y*.498));if(i)I.push(j,j+i,j+i+1)}
 }
 function flat(points,y,col,k=0){const j=P.length/3;for(const [u,v] of points)put([u,y,v],col,k);const f=points.map(p=>new T.Vector2(...p));for(const t of T.ShapeUtils.triangulateShape(f,[]))I.push(j+t[0],j+t[1],j+t[2])}
 function lathe(x,y,z,profile,col,k,n=14,cap=true){
  const j=P.length/3
  for(const [r,h] of profile)for(let i=0;i<=n;i++)put([x+r*Math.cos(tau*i/n),y+h,z+r*Math.sin(tau*i/n)],col,k,i/n,h)
  for(let a=0;a<profile.length-1;a++)for(let i=0;i<n;i++){const e=j+a*(n+1)+i,f=e+n+1;I.push(e,e+1,f+1,e,f+1,f)}
  if(cap){const a=put([x,y+profile.at(-1)[1],z],col,k),e=j+(profile.length-1)*(n+1);for(let i=0;i<n;i++)I.push(a,e+i,e+i+1)}
 }
 function sphere(x,y,z,r,col,k,n=48,m=26){
  const j=P.length/3
  for(let a=0;a<=m;a++)for(let i=0;i<=n;i++){const t=Math.PI*a/m,p=tau*i/n;put([x+r*Math.sin(t)*Math.cos(p),y+r*Math.cos(t),z+r*Math.sin(t)*Math.sin(p)],col,k,i/n,1-a/m)}
  for(let a=0;a<m;a++)for(let i=0;i<n;i++){const e=j+a*(n+1)+i;I.push(e,e+1,e+n+2,e,e+n+2,e+n+1)}
 }
 // v方向に伸びる床・壁。境目で必ず切り、勾配の折れを残す。
 function cuts(a,b,extra,step=2){const s=new Set([a,b]);for(let v=Math.ceil(a/step)*step;v<b;v+=step)if(v>a)s.add(v);for(const v of extra)if(v>a&&v<b)s.add(v);return [...s].sort((x,y)=>x-y)}
 function strip(a,b,extra,p,q,col,k=0,step=2){const s=cuts(a,b,extra,step);for(let i=1;i<s.length;i++){const v=s[i-1],w=s[i];quad(p(v),p(w),q(w),q(v),col,k,[v,0,w,0,w,1,v,1])}}
 function mesh(material,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('finish',new T.Uint8BufferAttribute(F,4))
  g.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1))
  g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,material);m.name='C13 スペイン館・'+name;return m
 }
 const face=(a,b,c,d)=>I.push(a,b,c,a,c,d)
 return {quad,box,bar,rod,sign,disc,flat,lathe,sphere,strip,mesh,put,face,count:()=>I.length/3}
}
// レストランの軸(a=外の口へ、b=窓へ)で面・箱・縦の色変化を置く。
function frame(b){
 const at=(a,B,y)=>{const [u,v]=dineTo(a,B);return [u,y,v]}
 return {at,
  sheet:(a,B,A,C,y,Y,col,k=0)=>b.quad(at(a,B,y),at(A,C,y),at(A,C,Y),at(a,B,Y),col,k),
  block:(a,B,y,wa,h,wb,col,k=0)=>{const [u,v]=dineTo(a,B);b.box(u,y,v,wb,h,wa,col,k,dineTurn)},
  // 下端と上端で色の違う発光面。
  glow:(a,B,A,C,y,Y,low,high,k=K.light)=>{const i=b.put(at(a,B,y),low,k),j=b.put(at(A,C,y),low,k),m=b.put(at(A,C,Y),high,k),n=b.put(at(a,B,Y),high,k);b.face(i,j,m,n)}}
}
// 太陽の広場。外殻の仮の前壁を開いたあとに、図面の奥壁(v=-9.9)とLED(v=-8)まで床を続ける。
export function plaza(b){
 const yellow=0xd3bb72,cedar=0x9a5c34,side=v=>v>-4.2?11.65:11.2+(v+9.9)*.08
 b.strip(-9.9,-4.15,[],v=>[-side(v),TOP+.002,v],v=>[side(v),TOP+.002,v],yellow,K.tile)
 b.quad([-2.62,TOP+.002,-4.2],[2.62,TOP+.002,-4.2],[2.62,TOP+.002,.12],[-2.62,TOP+.002,.12],yellow,K.tile)
 // 奥の杉板壁。扉口は u=2.35〜4.33。
 const z=-9.88,h=16.15
 const board=(a,c,y,Y)=>b.quad([a,y,z],[c,y,z],[c,Y,z],[a,Y,z],cedar,K.wood)
 board(-11.2,2.35,TOP,h);board(4.33,11.2,TOP,h);board(2.35,4.33,TOP+2.5,h)
 b.box(2.31,TOP+1.27,z+.02,.08,2.54,.16,0x3c2a20);b.box(4.37,TOP+1.27,z+.02,.08,2.54,.16,0x3c2a20);b.box(3.34,TOP+2.54,z+.02,2.14,.08,.16,0x3c2a20)
 b.quad([-11.6,16.18,-9.9],[11.6,16.18,-9.9],[11.7,16.18,-3.3],[-11.7,16.18,-3.3],0xa56a3e,K.wood)
 for(const v of [-8,-6,-4])b.box(0,15.65,v,22.9,1.05,.2,0x9a6137,K.wood)
 // LED 16.5×7m。背面の鉄骨トラス、縁、正面の表示。
 const W=16.5,L=-.1,Y=TOP+.1,H=7
 b.box(L,Y+H/2,-8.16,W+.04,H+.04,.17,0x15161a,K.metal)
 b.quad([L-W/2,Y,-8.02],[L+W/2,Y,-8.02],[L+W/2,Y+H,-8.02],[L-W/2,Y+H,-8.02],0xffffff,K.sun,[0,0,1,0,1,1,0,1])
 // 図面の破線7本。奥壁から持ち出す水平材と斜材で、裏の通路の頭上2.6mより上だけに渡す。
 for(const x of [-7.39,-5.44,-2.85,-.24,2.35,4.93,7.1])for(const y of [2.6,4.7,6.8]){b.rod([x,TOP+y,-9.86],[x,TOP+y,-8.2],.05,0x3a3d43,K.metal);if(y>3)b.rod([x,TOP+y-2.1,-9.84],[x,TOP+y,-8.22],.032,0x3a3d43,K.metal)}
 for(const y of [2.6,4.7,6.8])b.rod([L-W/2+.1,TOP+y,-8.26],[L+W/2-.1,TOP+y,-8.26],.045,0x3a3d43,K.metal)
 desk(b)
 b.sign('logo',[L-1.35,Y+3.15,-7.995],[2.7,0,0],[0,2.83,0],K.glyph);b.sign('social',[L-W/2+.24,Y+6.42,-7.995],[1.6,0,0],[0,.29,0],K.glyph)
 // 黒い低い舞台と吊り・自立の音響。2025-09-23 14:52の配置。
 b.box(-.4,TOP+.17,-6.1,8.2,.34,3,0x17181b)
 for(const x of [-6.3,-4.9,5.35]){const y=TOP;for(const a of [-1,1])b.rod([x,y+.05,-5.9],[x+a*.38,y+.02,-5.55],.02,0x191a1d,K.metal);b.rod([x,y,-5.9],[x,y+1.75,-5.9],.03,0x191a1d,K.metal);for(let i=0;i<(x===-4.9?1:2);i++){b.box(x,y+1.62+i*.33,-5.9,.72,.31,.42,0x101113);for(let j=0;j<5;j++)b.box(x,y+1.52+i*.33+j*.05,-5.68,.66,.012,.006,0x3a3b3e,K.metal)}}
 // 折りたたみ椅子と金属柵。床判定でも同じ範囲を塞ぐ。
 for(let r=0;r<4;r++)for(let i=0;i<13;i++){const x=-3.95+i*.58,v=-3.5+r*.92;b.box(x,TOP+.44,v,.42,.03,.4,0x1c1d20);b.box(x,TOP+.72,v+.2,.4,.26,.025,0x1c1d20);for(const s of [-1,1]){b.rod([x+s*.2,TOP,v-.18],[x+s*.2,TOP+.86,v+.21],.011,0x55585d,K.metal);b.rod([x+s*.2,TOP,v+.2],[x+s*.2,TOP+.44,v-.15],.011,0x55585d,K.metal)}}
 const fence=(x,v,X,V)=>{const n=Math.max(1,Math.round(Math.hypot(X-x,V-v)/2));for(let i=0;i<n;i++){const at=(t,y)=>[x+(X-x)*(i+t)/n,TOP+y,v+(V-v)*(i+t)/n];b.rod(at(.03,1.05),at(.97,1.05),.018,0xb8bcbe,K.metal);b.rod(at(.03,.2),at(.97,.2),.014,0xb8bcbe,K.metal);for(const t of [.03,.97])b.rod(at(t,.03),at(t,1.05),.018,0xb8bcbe,K.metal);for(let j=1;j<13;j++)b.rod(at(j/13,.2),at(j/13,1.05),.007,0xb8bcbe,K.metal)}}
 fence(-4.35,1.25,3.45,1.25);fence(-4.35,1.25,-4.35,-4.2)
 // 右脇へ導く帯柱。
 const posts=[[4.6,3.4],[5.6,1.3],[6.4,-1],[7.1,-3.4],[7.7,-5.8]]
 posts.forEach(([x,v],i)=>{b.lathe(x,TOP,v,[[.16,0],[.16,.025],[.025,.05],[.025,.93],[.035,.98]],0xb6b9b8,K.metal,10);if(i){const [a,c]=posts[i-1];b.quad([a,TOP+.87,c],[x,TOP+.87,v],[x,TOP+.92,v],[a,TOP+.92,c],0x20365f)}})
}
// 発光面の右端に置く案内台。奥が開いた円筒形で、左前に赤い楕円の案内記号が付く。
function desk(b){
 const [x,v,r]=info,n=30,orange=0xe88a34,at=(a,q)=>[x+Math.sin(a)*q,v+Math.cos(a)*q],a0=-2.35,a1=2.35
 for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,c=a0+(a1-a0)*(i+1)/n,[p,q]=at(a,r),[s,t]=at(c,r),[P,Q]=at(a,r-.09),[S,U]=at(c,r-.09),[g,h]=at(a,r-.42),[k,l]=at(c,r-.42)
  b.quad([p,TOP+.02,q],[s,TOP+.02,t],[s,TOP+1.02,t],[p,TOP+1.02,q],orange);b.quad([S,TOP+.02,U],[P,TOP+.02,Q],[P,TOP+1.02,Q],[S,TOP+1.02,U],0xb9682a)
  b.quad([p,TOP+1.02,q],[s,TOP+1.02,t],[S,TOP+1.02,U],[P,TOP+1.02,Q],0xf09a44);b.quad([P,TOP+.76,Q],[S,TOP+.76,U],[k,TOP+.76,l],[g,TOP+.76,h],0xc67a38)}
 const c=-.72,wide=.17,tall=.235,m=14
 for(let i=0;i<m;i++){const t=-1+2*i/m,k=-1+2*(i+1)/m,[p,q]=at(c+t*wide/r,r+.008),[s,o]=at(c+k*wide/r,r+.008),e=tall*Math.sqrt(1-t*t),f=tall*Math.sqrt(Math.max(0,1-k*k));b.quad([p,TOP+.62-e,q],[s,TOP+.62-f,o],[s,TOP+.62+f,o],[p,TOP+.62+e,q],0xd8241c)}
 for(const [y,h,w] of [[.49,.2,.022],[.74,.045,.024]]){const [p,q]=at(c-w/r,r+.014),[s,t]=at(c+w/r,r+.014);b.quad([p,TOP+y,q],[s,TOP+y,t],[s,TOP+y+h,t],[p,TOP+y+h,q],0xf6e2c6)}
}
export function ocean(b,mobile){
 const navy=0x12131f,black=0x08080e,floor=0x1a1b26
 const R=v=>line(v,faceR),S=v=>line(v,shelfR),L=v=>line(v,wallL),ya=v=>v<-44.06?MID:line(v,rampA),yb=v=>v<-44.06?MID:v>-15.9?LOW:line(v,rampB)
 const cap=15.7
 // 入口の小部屋と、最初の床。
 b.quad([2.35,TOP+.002,-9.9],[4.33,TOP+.002,-9.9],[4.33,TOP+.002,-13.25],[2.35,TOP+.002,-13.25],floor)
 for(const u of [2.35,4.33])b.quad([u,TOP,-9.86],[u,TOP,-13.25],[u,TOP+2.75,-13.25],[u,TOP+2.75,-9.86],navy)
 b.quad([2.35,TOP+2.75,-9.86],[4.33,TOP+2.75,-9.86],[4.33,TOP+2.75,-13.25],[2.35,TOP+2.75,-13.25],black)
 b.strip(-46.8,-13.2,cutsA,v=>[.86,ya(v),v],v=>[R(v),ya(v),v],floor)
 b.strip(-46.8,-15.9,cutsB,v=>[L(v),yb(v),v],v=>[v<-44.06?.86:-.09,yb(v),v],floor)
 b.quad([-.09,MID,-46.8],[.86,MID,-46.8],[.86,MID,-44.06],[-.09,MID,-44.06],floor)
 // 二つのスロープを隔てる細長い台。上面は1本目の床に連続する。
 b.strip(-44.06,-15.9,[...cutsA,...cutsB],v=>[-.09,ya(v)+.03,v],v=>[.86,ya(v)+.03,v],black)
 b.strip(-44.06,-15.9,[...cutsA,...cutsB],v=>[-.09,yb(v),v],v=>[-.09,ya(v)+.03,v],navy)
 // 右の展示台と両壁、奥・手前の壁、屋根のトラス。
 b.strip(-46.7,-16,[-34.37,...cutsA],v=>[S(v),ya(v),v],v=>[S(v),ya(v)+.3,v],black);b.strip(-46.7,-16,[-34.37,-42.3,...cutsA],v=>[S(v),ya(v)+.3,v],v=>[R(v),ya(v)+.3,v],black)
 b.strip(-46.8,-13.2,[-42.3],v=>[R(v),ya(v),v],v=>[R(v),cap,v],navy);b.strip(-46.8,-13.2,[-39.2,-25.6],v=>[L(v),yb(v),v],v=>[L(v),cap,v],navy)
 b.quad([L(-46.8),MID,-46.8],[R(-46.8),MID,-46.8],[R(-46.8),cap,-46.8],[L(-46.8),cap,-46.8],navy)
 const front=(a,c,y,Y,v=-13.2)=>b.quad([a,y,v],[c,y,v],[c,Y,v],[a,Y,v],navy)
 front(.86,2.35,TOP,cap);front(4.33,9.65,TOP,cap);front(2.35,4.33,TOP+2.6,cap);front(-9.9,.86,LOW,cap)
 b.quad([-10,cap,-46.8],[10,cap,-46.8],[10,cap,-13.2],[-10,cap,-13.2],black)
 for(let v=-46;v<-13.3;v+=2){const l=L(v),r=line(v,wallR);b.box((l+r)/2,15.55,v,r-l,.2,.16,0x101019);b.box((l+r)/2,14.25,v,r-l,.2,.16,0x101019);const n=Math.round((r-l)/1.3);for(let i=0;i<n;i++){const x=l+(r-l)*i/n,X=l+(r-l)*(i+1)/n;b.rod([x,i%2?15.45:14.35,v],[X,i%2?14.35:15.45,v],.045,0x101019)}}
 // 入口側の衝立・間仕切りと、下段へ抜ける開口。
 b.box(3.32,TOP+1.8,-16.04,4.92,3.6,.28,navy);b.box(.86,TOP+1.8,-17.8,.1,3.6,4,navy);b.box(.86,TOP+1.8,-14.6,.1,3.6,2.7,navy)
 b.box(-2.63,(LOW+13.4)/2,-16.04,6.64,13.4-LOW,.28,navy);b.quad([-9.9,LOW+2.6,-16],[-5.95,LOW+2.6,-16],[-5.95,cap,-16],[-9.9,cap,-16],navy)
 b.quad([-5.95,LOW+2.6,-16],[-9.9,LOW+2.6,-16],[-9.9,LOW+2.6,-13.2],[-5.95,LOW+2.6,-13.2],black)
 b.quad([-9.9,LOW+.002,-15.9],[-5.95,LOW+.002,-15.9],[-5.95,LOW+.002,-13.2],[-9.9,LOW+.002,-13.2],floor)
 b.quad([-9.9,LOW,-16],[-9.9,LOW,-13.2],[-9.9,LOW+2.6,-13.2],[-9.9,LOW+2.6,-16],navy)
 // 地球。平面の円は中心(2.24,-25.1)、直径2.04m。台の輪郭も図面どおり。
 // 台の上面は床から約0.82m。奥へ向かって下がり、色板の列の先で細くなる(145610・145618の俯角から)。
 const y=ya(globe[1]),flatTop=y+.82,outer=v=>line(v,[[-34.37,1.66],[-25.88,3.67],[-24.37,3.67],[-20.7,.91]]),edge=v=>line(v,[[-34.37,ya(-34.37)+.3],[-31.1,7.2],[-25.88,flatTop]]),ridge=v=>line(v,[[-34.37,ya(-34.37)+.3],[-31.15,7.36],[-25.88,flatTop]])
 b.strip(-34.37,-20.7,[-31.15,-31.1,-25.88,-24.37],v=>[.4,ridge(v),v],v=>[outer(v),edge(v),v],black);b.strip(-34.37,-20.7,[-31.1,-25.88,-24.37,...cutsA],v=>[outer(v),ya(v),v],v=>[outer(v),edge(v),v],black)
 b.strip(-34.37,-20.7,[-31.15,-25.88,...cutsA,...cutsB],v=>[-.09,ya(v)+.03,v],v=>[-.09,ridge(v),v],black);b.strip(-34.37,-20.7,[-31.15,-25.88],v=>[-.09,ridge(v),v],v=>[.4,ridge(v),v],black);b.quad([-.09,ya(-20.7),-20.7],[.91,ya(-20.7),-20.7],[.91,flatTop,-20.7],[-.09,flatTop,-20.7],black)
 b.lathe(globe[0],flatTop,globe[1],[[.3,0],[.22,.04],[.13,.14]],0x14141a,K.metal,16);b.sphere(globe[0],flatTop+1.13,globe[1],globe[2],0xffffff,K.globe,mobile?48:72,mobile?26:40)
 // 1本目・2本目の黒い手すり。
 const rail=(a,c,u,f)=>{const s=[];for(let v=a;v<c;v+=1.25)s.push(v);s.push(c);s.forEach((v,i)=>{b.rod([u(v),f(v),v],[u(v),f(v)+.86,v],.018,0x202127,K.metal);if(i){const w=s[i-1];b.rod([u(w),f(w)+.88,w],[u(v),f(v)+.88,v],.021,0x24252c,K.metal);b.rod([u(w),f(w)+.45,w],[u(v),f(v)+.45,v],.01,0x24252c,K.metal)}})}
 rail(-43.9,-34.5,()=>1.2,ya);rail(-20.4,-16.4,()=>1.2,ya)
 // 三つの大きい吊り画面と、図面の帯状スクリーン。高さは24mm写真の消失点から復元。
 const screen=(p,q,y,Y,back)=>{const m=Math.hypot(q[0]-p[0],q[1]-p[1]);b.quad([p[0],y,p[1]],[q[0],y,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]],0x2238b8,K.deep,[0,0,m,0,m,Y-y,0,Y-y]);b.box((p[0]+q[0])/2,Y+.03,(p[1]+q[1])/2,m,.05,.09,black,0,Math.atan2(-(q[1]-p[1]),q[0]-p[0]))}
 screen([-4.07,-32.5],[0,-32.15],yb(-32.3)+.35,12.3);screen([2.76,-46.02],[6.59,-45.98],MID+.95,13);screen([.5,-16.24],[-3.57,-16.24],LOW+.95,12.9)
 b.sign('rays',[-3.95,7.9,-32.43],[3.8,0,.327],[0,4.1,0],K.glyph,0xb9cdf0);b.sign('rays',[-.12,7.9,-32.22],[-3.8,0,-.327],[0,4.1,0],K.glyph,0xb9cdf0);b.sign('ocean1',[4.46,10.86,-45.95],[2.05,0,.02],[0,.98,0],K.glyph);b.sign('ocean2',[3.02,7.78,-45.96],[1.45,0,.015],[0,.72,0],K.glyph,0xb8c2f0)
 b.box(-6.12,(yb(-25)+7.7)/2,-25.2,4.15,7.7-yb(-25),.3,navy,0,.155)
 // 3階平面の斜め壁。下は2本目が通るので、帯の下端より上だけに下げる。
 for(const [p,q] of [[[.86,-19.55],[-3.24,-20.36]],[[-3.24,-20.36],[-7.66,-25.3]]])b.quad([p[0],7.7,p[1]],[q[0],7.7,q[1]],[q[0],cap,q[1]],[p[0],cap,p[1]],navy)
 function ribbon(p,low,high,words){
  const top=v=>low(v)+(typeof high==='number'?high:line(v,high))
  let s=0;const seg=[]
  for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],d=Math.hypot(c[0]-a[0],c[1]-a[1]);b.quad([a[0],low(a[1]),a[1]],[c[0],low(c[1]),c[1]],[c[0],top(c[1]),c[1]],[a[0],top(a[1]),a[1]],0x3341cc,K.sea,[s,0,s+d,0,s+d,2.15,s,2.15]);seg.push([s,d,a,c]);s+=d
   b.rod([a[0],top(a[1])+.03,a[1]],[c[0],top(c[1])+.03,c[1]],.03,black)}
  for(const [name,at,size,up,w] of words){const g=seg.find(([o,d])=>at>=o&&at+size<=o+d);if(!g)throw Error('帯の文字位置 '+name+' '+at);const [o,d,a,c]=g,e=[(c[0]-a[0])/d,(c[1]-a[1])/d]
   // 帯の内側へ2cm。進行方向の左側が室内。
   const x=a[0]+e[0]*(at-o)-e[1]*.02,z=a[1]+e[1]*(at-o)+e[0]*.02,slope=(low(c[1])-low(a[1]))/d,y0=low(a[1])+slope*(at-o)+up
   b.sign(name,[x,y0,z],[e[0]*size,slope*size,e[1]*size],[0,w,0],K.glyph)}
  return s
 }
 // 文字は進行方向（左壁では奥へ、奥壁では右へ、右壁では手前へ）に読む。
 const la=v=>line(v,[[-46.3,8.25],[-42.6,8.28],[-32.5,7.78],[-19.7,7.75]]),lr=v=>line(v,[[-46.3,8.5],[-42.3,8.75],[-16,10.35]])
 ribbon([[.69,-19.75],[-3.2,-20.45],[-7.6,-25.4],[-6.6,-39.2],[-1.75,-46.3],[6.45,-46.3]],la,[[-46.3,1.95],[-42.6,2.02],[-32.5,2.22]],[['drift7',12.5,2.3,1,.48],['drift0',16,5.4,.55,.66],['drift8',28,1.9,.8,.23],['drift2',35,4.4,.75,.54],['drift6',39.5,1.6,1.3,.2]])
 ribbon([[6.6,-46.2],[7.22,-42.3],[9.36,-16]],lr,2.25,[['drift5',5,3.6,1,.44],['drift3',10,3.4,.9,.7],['drift0',16,6,.6,.74],['drift1',23.6,5.8,.7,.71]])
 ribbon([[.69,-19.8],[-3.2,-20.5],[-7.55,-25.4],[-7.1,-33],[-6.6,-39.2],[-4.4,-42.55]],v=>line(v,[[-42.6,10.38],[-32.5,10.6]]),[[-42.6,1.52],[-32.5,2.25]],[['drift4',12,3.2,.6,.66],['drift9',19.4,3.3,.55,.68]])
 // 1本目の右側: 御宿の救助、慶長使節、深海の資料。
 const face=(v,d=.03)=>R(v)-d
 const g0=ya(-20)+.02,sv=-20.1,su=face(sv)-.62
 b.box(su,g0+.5,sv,.5,.98,.9,0x0c0c12);b.box(su,g0+1.04,sv,.92,.09,1.95,0x6b4aa8);
 for(let i=0;i<16;i++)b.box(su,g0+1.092,sv-.91+i*.1213,.86,.014,.011,0xa98be0);for(let i=0;i<7;i++)b.box(su-.38+i*.127,g0+1.092,sv,.011,.014,1.86,0xa98be0)
 ship(b,su,g0+1.23,sv)
 b.disc('portraitB',[face(-21.9),g0+1.92,-21.9],.42,[0,0,1],[0,1,0])
 for(const [i,k,v,h,t] of [[0,2,-20.95,.42,.25],[1,0,-20.75,.62,.1],[2,1,-20.45,.34,-.12],[3,0,-20.15,.68,.05],[4,2,-19.9,.36,.16],[5,3,-19.62,.5,-.1],[6,1,-19.3,.6,.12]]){
  const u=S(v)-.02+(i%3)*.07,c=[u,g0+h,v],w=.2,H=.31,l=.55,ri=[Math.sin(t)*.1,0,1],up=[.42,.9,0]
  b.rod([u+.18,g0,v],[u+.09,g0+h+.12,v],.012,0x202127,K.metal);b.sign('diver'+k,[c[0]-.012,c[1],v-w/2],[ri[0]*w,0,w],[up[0]*H,up[1]*H,0]);b.quad([c[0]-.004,c[1]-.012,v-w/2-.014],[c[0]-.004+ri[0]*w,c[1]-.012,v+w/2+.014],[c[0]+up[0]*H,c[1]+up[1]*H+.012,v+w/2+.014],[c[0]+up[0]*H,c[1]+up[1]*H+.012,v-w/2-.014],0x0b0b0e)
 }
 trumpet(b,'rescueJP',S(-17.62)+.02,g0+.02,-17.62,.82,.33);trumpet(b,'rescueEN',S(-17.2)+.3,g0+.02,-17.2,1.3,.21);trumpet(b,'rescueES',S(-18.15)+.28,g0+.02,-18.15,1.1,.21)
 const g1=ya(-28.4)
 b.disc('portraitA',[face(-28.7),g1+2.05,-28.7],.42,[0,0,1],[0,1,0]);b.disc('portraitB',[face(-29.75),g1+1.95,-29.75],.4,[0,0,1],[0,1,0])
 trumpet(b,'legacyJP',S(-28.55),g1+.02,-28.55,.84,.32);trumpet(b,'legacyEN',S(-28.95)+.28,g1+.02,-28.95,1.26,.2)
 for(const [v,h,r,k] of [[-29.35,.9,.17,1],[-29.8,1.08,.15,2],[-30.15,.8,.17,3],[-30.45,1.15,.14,1],[-27.15,.98,.15,4],[-24.2,1.1,.16,2],[-23.7,.86,.17,3],[-23.3,1.18,.15,4],[-22.95,.95,.16,1]])trumpet(b,'discPlain',S(v)+.12+(k%3)*.09,ya(v)+.02,v,h,r,[0xf2edc8,0xe8f0d0,0xbfe5cc,0xf4e2b4][k-1])
 for(const [name,h,w,H] of [['screenLetter',1.62,.5,.32],['screenShip',.98,.66,.42]]){const u=S(-27.9)+.16,v=-27.9,z=g1+h;b.box(u+.05,z+H/2,v,.11,H+.22,w+.24,0x2f9a55,K.light);b.box(u+.035,z+H/2,v,.11,H+.1,w+.12,0x0a120c);b.sign(name,[u-.028,z,v-w/2],[0,0,w],[0,H,0])}
 b.rod([S(-27.9)+.21,g1,-27.9],[S(-27.9)+.21,g1+1.6,-27.9],.05,0x22332a,K.metal)
 ;[['panelLong',-32.2,.52,1.8],['panelGreen',-33.05,.48,1.66],['panelBlue',-33.8,.62,1.45],['panelBlue',-35.1,.62,1.45],['panelLong',-36.1,.5,1.7],['panelGreen',-37,.48,1.6],['panelBlue',-40,.62,1.45],['panelLong',-41,.5,1.7]].forEach(([n,v,w,h],i)=>{const u=S(v)+.18+(i%3)*.11,y=ya(v)+.32,a=(i%2?-.18:.14);b.box(u+.045,y+h/2+.22,v,.06,h+.05,w+.05,0x111119);b.sign(n,[u+.012,y+.22,v-w/2],[a*.1,0,w],[0,h,0]);b.rod([u+.06,ya(v),v],[u+.06,y+.24,v],.025,0x202127,K.metal)})
 // 段々に育つ色の柱から、大きい本形の柱へ。
 // 145618で数えられる色板。間隔は約0.28m、5枚目だけ高い。先頭の1枚は人に隠れるため推定。
 const small=[[0x8fc0ac,.5],[0xe0d9a0,.52],[0x5f9c86,.51],[0xdccb8e,.5],[0xe59f74,.49],[0xdcdc90,.72],[0xd2bd3c,.44],[0x3f8f78,.66],[0x5aa588,.65]]
 small.forEach(([c,h],i)=>{const v=-28.65-i*.285,z=ridge(v);b.box(.4,z+h/2,v,.3,h,.12,c,K.light);b.box(.4,z+h+.012,v,.31,.024,.13,black)})
 const pillar=(v,w,d,h,front,side)=>{const y=ya(v)+.03,x=.4,l=x-w/2,z=v+d/2;b.box(x,y+h/2,v,w,h,d,0x141a4a);b.box(x,y+h+.025,v,w+.02,.05,d+.02,black)
  b.sign(front,[l+.004,y,z+.004],[w-.008,0,0],[0,h,0]);if(side)b.sign(side,[x+w/2+.004,y,z-.004],[0,0,-(d-.008)],[0,h,0])}
 pillar(-31.3,.72,.3,2.2,'introJP');pillar(-32.35,.72,.3,2.05,'introEN');pillar(-33.4,.72,.3,2.05,'introES')
 ;[['sinking','comicSinking',2.1],['pirates','comicPirates',2.25],['owner','comicOwner',2.05],['trial','comicPirates',2.35],['proof','',2.2],['victory','',2.15],['treasure','',2.05],['back','',2.2]].forEach(([n,s,h],i)=>pillar(-34.6-i*1.22,.52,.74,h,'band-'+n,n==='trial'?'':s))
 // 2本目: 鯨類の航路、洋上風力、海藻。位置は写真の前後関係からの推定を含む。
 b.box(-2.7,8.35,-41.02,4.3,1.75,.07,black);b.sign('whales',[-.58,7.5,-41.065],[-4.24,0,0],[0,1.7,0]);for(const u of [-.9,-4.5])b.rod([u,9.2,-41],[u,14.2,-41],.012,0x24252c,K.metal)
 const table=(name,v,w)=>{const y=yb(v)+.74;b.box(-1.18,(y+yb(v))/2,v,1.16,y-yb(v)-.03,w,0x0c0c12);b.sign(name,[-1.79,y+.004,v-w/2],[0,0,w],[1.26,.05,0])}
 table('demosath',-39.05,1.62);table('tableB',-37.75,.9);table('tableC',-36.6,.9);table('tableC',-35.55,.9);table('tableB',-34.5,.9)
 ;[[-39.3,1.5,1],[-37.9,1.78,4],[-36.6,1.46,4],[-35.2,1.66,3],[-34,1.5,2]].forEach(([v,h,n],i)=>{const y=yb(v)+h,x=-.42;b.rod([x,yb(v),v],[x,y-.32,v],.02,0x15161a,K.metal);b.box(x,yb(v)+.02,v,.24,.04,.24,0x15161a,K.metal)
  const c=0xdfeaff,wire=0x4b83d8
  for(let j=0;j<(mobile?14:26);j++){const a=j*2.4,r=.25*Math.sqrt((j+.5)/26),a2=(j+5)*2.4,r2=.25*Math.sqrt(((j+5)%26+.5)/26);b.rod([x+Math.cos(a)*r,y-.12-.05*Math.sin(j*1.7),v+Math.sin(a)*r],[x+Math.cos(a2)*r2,y-.12-.05*Math.sin(j*2.9),v+Math.sin(a2)*r2],.0016,wire,K.light)}
  for(let k=0;k<n;k++){const a=k*tau/n+.7,r=n===1?0:.12,p=[x+Math.cos(a)*r,y-.1,v+Math.sin(a)*r];b.rod(p,[p[0],p[1]+.19,p[2]],.004,c,K.light);for(let q=0;q<3;q++){const t=q*tau/3+k*.8+i;b.rod([p[0],p[1]+.19,p[2]],[p[0],p[1]+.19+Math.sin(t)*.085,p[2]+Math.cos(t)*.085],.0032,c,K.light)}}
 })
 algae(b,L,yb,mobile)
}
// 展示の説明を載せる、内側から光る漏斗形の筒。
function trumpet(b,name,u,y,v,h,r,col=0xf3f1cf){
 const n=16,up=[.72,.69,0],nrm=[-.69,.72,0],c=[u-.05,y+h,v],j=[]
 const profile=[[.055,0,0],[.05,.45,0],[.06,.68,.08],[.13,.88,.5],[.8,.97,.92],[1,1,1]]
 for(const [k,t,s] of profile){const rr=k<1&&k<.7?Math.max(.035,k*.9):k*r,ring=[];const base=[u+.2*(1-t)*.35,y,v],cc=[base[0]+(c[0]-base[0])*t,y+h*t,v];for(let i=0;i<=n;i++){const a=tau*i/n,X=Math.cos(a)*rr,Y=Math.sin(a)*rr,flat=[X*(-1),0,Y],tilt=[up[0]*X,up[1]*X,Y];const p=[0,1,2].map(m=>cc[m]+flat[m]*(1-s)+tilt[m]*s);ring.push(b.put(p,t<.5?0x4fa98c:col,K.light,i/n,t))}j.push(ring)}
 for(let a=1;a<j.length;a++)for(let i=0;i<n;i++)b.face(j[a-1][i],j[a-1][i+1],j[a][i+1],j[a][i])
 b.disc(name,c.map((x,i)=>x+nrm[i]*.006),r,[0,0,1],up)
}
// サン・フランシスコ号の展示模型。実物の船体線図は未入手で、写真の輪郭からの推定形。
function ship(b,x,y,z){
 const hull=0x5b4332,deck=0xb17a4a,rig=0x8a6b48,rows=[];const n=18
 for(let i=0;i<=n;i++){const t=i/n,s=-0.72+t*1.38,w=.17*Math.pow(Math.sin(Math.PI*Math.min(.94,Math.max(.03,t*.9+.03))),.55),top=.23+.17*Math.pow(t,3)+.07*Math.pow(1-t,3),ring=[];for(let k=0;k<=8;k++){const a=k/8*Math.PI,cx=-Math.cos(a)*w*(k===0||k===8?.86:1),cy=Math.max(0,1-Math.sin(a));ring.push(b.put([x+cx,y+.02+(top)*Math.pow(cy,.62)+.06*Math.abs(t-.5),z+s],k%3===1?0x6d4d36:hull,0))}rows.push(ring)
  if(i<n&&t>.08){b.quad([x-w*.8,y+top*.86,z+s],[x+w*.8,y+top*.86,z+s],[x+w*.8,y+top*.87,z+s+1.38/n],[x-w*.8,y+top*.87,z+s+1.38/n],deck)}}
 for(let i=1;i<=n;i++)for(let k=0;k<8;k++)b.face(rows[i-1][k],rows[i-1][k+1],rows[i][k+1],rows[i][k])
 b.box(x,y+.38,z+.55,.24,.1,.2,0x2e4a35);for(let i=0;i<5;i++)b.box(x,y+.35+i*.02,z+.664,.2,.008,.01,0xc6a24a)
 for(const s of [-.32,.3]){b.box(x,y-.04,z+s,.2,.12,.045,0xa8743c)}
 const mast=[[-.42,.92,.36],[.02,1.12,.44],[.42,.8,.26]]
 for(const [s,h,w] of mast){b.rod([x,y+.22,z+s],[x,y+h,z+s],.009,rig);for(const [t,k] of [[.52,1],[.76,.72]]){const Y=y+h*t+.05;b.rod([x-w*k,Y,z+s],[x+w*k,Y,z+s],.007,rig);b.box(x,Y-.012,z+s+.01,w*k*1.7,.028,.026,0xc9b590)}b.lathe(x,y+h*.6,z+s,[[.02,0],[.032,.03],[.034,.045]],rig,0,8)
  for(const e of [-1,1])for(let i=0;i<4;i++){const q=s-.09+i*.06;b.rod([x+e*.155,y+.27,z+q],[x,y+h*.6,z+s],.0016,0xb39a74)}for(const e of [-1,1])for(let i=1;i<6;i++){const t=i/7;b.rod([x+e*.155*(1-t),y+.27+(h*.6-.27)*t,z+s-.09*(1-t)],[x+e*.155*(1-t),y+.27+(h*.6-.27)*t,z+s+.09*(1-t)],.0012,0xb39a74)}}
 b.rod([x,y+.32,z-.68],[x,y+.6,z-.95],.008,rig);for(const [a,c] of [[[-.95,.6],[-.42,.9]],[[-.42,.92],[.02,1.1]],[[.02,1.12],[.42,.8]],[[.42,.78],[.7,.44]],[[-.72,.34],[-.42,.72]],[[-.42,.6],[.02,.72]]])b.rod([x,y+a[1],z+a[0]],[x,y+c[1],z+c[0]],.0016,0xb39a74)
}
function algae(b,L,yb,mobile){
 const tube=(u,y,v,r,h,col)=>{b.lathe(u,y,v,[[r*.93,0],[r*.93,h*.86]],col,K.liquid,12);b.lathe(u,y-.13,v,[[r*1.12,0],[r*1.12,.13]],0x15161a,K.metal,12,false);b.lathe(u,y+h*.985,v,[[r*1.02,0],[r*1.02,.015]],0xaab2a0,K.metal,12);for(let i=0;i<5;i++)b.rod([u+Math.cos(i*2)*r*.2,y+.02,v+Math.sin(i*2)*r*.2],[u+Math.cos(i*2.6)*r*.72,y+.06+h*.12*(i+1)*.6,v+Math.sin(i*2.6)*r*.72],.006,[0x4f8f2e,0xa24a24,0x3a6d2b][i%3])}
 for(let k=0;k<3;k++){
  const v=-23.2+k*2.25,u=L(v)+.05,y=yb(v)
  b.sign(k%2?'algaeB':'algae',[u+.04,y+.78,v+.3],[0,0,-.6],[0,1.1,0]);b.box(u-.0,y+1.33,v,.07,1.14,.64,0x0c0d10)
  const w=v+1.02,h=y+1.42
  // 黄色い培養液の水槽。水面、縁、配管を別の形にする。
  b.box(u+.24,h+.22,w,.24,.4,.86,0xd9a51c,K.liquid);b.box(u+.24,h-.03,w,.3,.07,.92,0x15161a,K.metal);for(const s of [-.43,.43])for(const e of [.12,.36])b.rod([u+e,h,w+s],[u+e,h+.62,w+s],.006,0xc5c9b6,K.metal)
  for(const s of [-.43,.43])b.rod([u+.12,h+.62,w+s],[u+.36,h+.62,w+s],.006,0xc5c9b6,K.metal)
  const stand=(v,e)=>{b.rod([u+e,yb(v),v],[u+e,yb(v)+2.1,v],.014,0x4a5a48,K.metal);for(let q=0;q<3;q++)b.rod([u+e,yb(v)+.2,v],[u+e+.2*Math.cos(q*2.09),yb(v)+.02,v+.2*Math.sin(q*2.09)],.011,0x303a30,K.metal)}
  for(const [d,e,o,r,l,c] of [[-.52,.42,.72,.07,.62,0xe9e6c2],[-.78,.3,1.62,.075,.55,0xd7d58e],[.42,.5,.42,.075,.6,0xe6cfa4],[1.62,.46,.55,.08,.66,0xe9c59a],[1.42,.34,1.72,.07,.5,0xdfe0a0]]){const z=v+d;stand(z+.13,e);tube(u+e,yb(z)+o,z,r,l,c);b.rod([u+e,yb(z)+o+l*.6,z],[u+e,yb(z)+o+l*.6,z+.13],.009,0x26282a,K.metal)
   let p=[u+e,yb(z)+o+l,z];for(let i=1;i<=6;i++){const a=i/6*Math.PI,q=[u+e,yb(z)+o+l+.16*Math.sin(a),z+.07-.07*Math.cos(a)];b.rod(p,q,.006,0xc9b98a);p=q}}
 }
 // 水槽の右に続く説明板。並びは来場者の写真1枚から、間隔と高さは推定。
 for(const [name,v] of [['livingEN',-24.75],['livingJP',-26.15]]){const u=L(v)+.09,y=yb(v)+.42;b.box(u-.045,y+.97,v,.08,1.99,1.05,0x0c0d10);b.sign(name,[u+.004,y,v+.5],[0,0,-1],[0,1.94,0])}
}
// Greetings from Spain。3本目の細い下りと、4本目の広い下り。
export function greetings(b,mobile,rnd){
 const o=0xf0752a,deep=0xd9621f,R=v=>line(v,wallR),W=v=>line(v,faceTV),y3=v=>v>-15.9?LOW:v<-44.06?HALF:line(v,rampC),y4=v=>v>-16.94?BASE:v<-44.35?HALF:line(v,rampD),roof=v=>(v<-44.06?MID:v>-15.9?TOP:line(v,rampA))-.3
 b.strip(-46.8,-13.2,cutsA,v=>[1.08,y3(v)+(v<-44.06?.001:0),v],v=>[3.08,y3(v)+(v<-44.06?.001:0),v],o,K.orange)
 b.strip(-46.8,-13.2,cutsD,v=>[3,y4(v),v],v=>[W(v),y4(v),v],o,K.orange)
 b.quad([-5.95,LOW+.004,-15.9],[1.1,LOW+.004,-15.9],[1.1,LOW+.004,-13.2],[-5.95,LOW+.004,-13.2],o,K.orange)
 b.strip(-46.8,-15.9,cutsA,v=>[1.08,y3(v),v],v=>[1.08,roof(v),v],o,K.orange)
 b.quad([-5.95,LOW,-13.24],[3.05,LOW,-13.24],[3.05,roof(-13.2),-13.24],[-5.95,roof(-13.2),-13.24],o,K.orange);b.quad([-5.95,LOW,-15.86],[1.08,LOW,-15.86],[1.08,TOP-.4,-15.86],[-5.95,TOP-.4,-15.86],o,K.orange)
 b.quad([-5.95,TOP-.4,-15.9],[1.1,TOP-.4,-15.9],[1.1,TOP-.4,-13.2],[-5.95,TOP-.4,-13.2],0xffc27a,K.ceil)
 b.strip(-43.6,-13.2,[...cutsA,...cutsD],v=>[3.02,y4(v),v],v=>[3.02,Math.max(y4(v),y3(v)),v],o,K.orange);b.strip(-43.6,-13.2,cutsA,v=>[3.02,y3(v)-.0,v],v=>[3.1,y3(v),v],deep,K.orange)
 // 発光天井は1本目の床下に平行。2m間隔の梁の間だけが光る。
 b.strip(-46.8,-13.2,cutsA,v=>[1.08,roof(v)-.06,v],v=>[R(v),roof(v)-.06,v],0xffc27a,K.ceil)
 for(let v=-46;v<-13.3;v+=2){b.box((1.08+R(v))/2,roof(v)-.29,v,R(v)-1.08,.46,.24,deep,K.orange);if(v<-14&&v>-44.5)b.box(3.07,(roof(v)-.3+y4(v))/2,v,.12,roof(v)-.3-y4(v),.12,deep,K.orange)}
 // 画面を掛ける壁。上部は躯体の斜材が見える。
 const crown=v=>Math.min(roof(v)-.55,y4(v)+4.6)
 b.strip(-46.8,-13.2,[-38,-14.9,...cutsD],v=>[W(v),y4(v),v],v=>[W(v),crown(v),v],o,K.orange);b.strip(-46.8,-13.2,cutsA,v=>[W(v)+.42,crown(v)-.1,v],v=>[W(v)+.42,roof(v),v],deep,K.orange)
 for(let v=-32;v<-14;v+=4){b.rod([W(v)+.12,crown(v),v],[W(v+2)+.3,roof(v+2),v+2],.07,deep,K.orange);b.rod([W(v)+.3,roof(v),v],[W(v+2)+.12,crown(v+2),v+2],.07,deep,K.orange)}
 // 絵葉書立ての針金。版面の寸法は葉書の長辺を0.148mとして復元。
 const px=.165,py=.125,a0=-43.4,a1=-16.2,un=3.17,cols=Math.floor((a1-a0)/px),wire=0xf08a3a
 const high=v=>Math.min(roof(v)-.56,y4(v)+5.2)
 for(let i=0;i<=cols;i+=mobile?2:1){const v=a0+i*px;b.quad([un,y4(v)+.12,v-.0022],[un,y4(v)+.12,v+.0022],[un,high(v),v+.0022],[un,high(v),v-.0022],wire,K.orange)}
 for(let r=1;r<42;r++)for(let i=0;i<cols;i+=10){const v=a0+i*px,w=Math.min(a1,v+10*px),y=y4(v)+r*py,z=y4(w)+r*py;if(y>high(v)||(mobile&&r%2))continue;b.quad([un,y-.002,v],[un,z-.002,w],[un,z+.002,w],[un,y+.002,v],wire,K.orange)}
 const patches=[-18.7,-22.6,-26.4,-30.2,-34,-37.8,-41.4]
 for(let i=0;i<cols;i++)for(let r=0;r<41;r++){
  const v=a0+i*px,y=y4(v)+.16+r*py;if(y+.11>high(v))break
  const dense=patches.some(p=>Math.abs(v+px/2-p)<1.08)&&r>6&&r<21,q=rnd()
  if(!dense&&q>.22)continue
  if(!dense&&mobile&&q>.11)continue
  const slope=(y4(v+px)-y4(v))/px*.148,name=q<.012?'sabor':q<.02?'provecho':'postcard'+Math.floor(rnd()*postcardCount)
  if(dense)b.sign(name,[un+.006,y+slope,v+.155],[0,-slope,-.148],[.014,.103,0],K.card)
  else b.quad([un+.004,y,v+.008],[un+.004,y+slope,v+.156],[un+.018,y+slope+.103,v+.156],[un+.018,y+.103,v+.008],0xf6954a,K.orange)
  if(dense&&!mobile)for(const [e,f,g,h] of [[.03,.0,.03,.055],[.03,.055,.125,.055],[.125,.055,.125,.0]]){const p=[un+.022,y+f,v+e],s=[un+.022,y+h,v+g];b.quad([p[0],p[1]-(f===h?.0018:0),p[2]-(f===h?0:.0018)],[s[0],s[1]-(f===h?.0018:0),s[2]-(f===h?0:.0018)],[s[0],s[1]+(f===h?.0018:0),s[2]+(f===h?0:.0018)],[p[0],p[1]+(f===h?.0018:0),p[2]+(f===h?0:.0018)],0xf7a545,K.orange)}
 }
 // 25画面。大小・縦横と文字は写真に写る組合せ、奥の数台の位置は推定。
 const tv=[['card0',-18.2,3.1,.72,1.22],['card1',-19.7,2.75,1.3,.74],['card2',-18.9,1.35,1.55,.88],['card0',-21.4,1.28,.62,1.1],['card4',-22.6,1.24,.62,1.1],['card3',-22.4,2.9,1.02,.58],['card5',-24.2,1.5,1.05,.6],['cardArte',-25,2.75,1.2,.68],['card6',-26.1,1.45,1.3,.74],['cardViolet',-26.4,2.75,.6,1],['cardBeauty',-27.9,1.95,1.22,.69],['cardBeautyEN',-29.4,1.9,.9,.51],['card2',-30.5,1.35,1.05,.6],['cardBlue',-29.8,2.7,.5,.86],['card3',-31.6,2.45,.9,.51],['card0',-32.2,1.2,.5,.88],['cardViolet',-33.3,1.55,.95,.54],['card1',-33.7,2.4,.9,.51],['card4',-34.6,1.2,.5,.88],['cardBlue',-35.6,1.5,.9,.51],['card5',-36.6,2.2,.85,.48],['card6',-37.3,1.35,1,.57],['card0',-38.6,1.2,.48,.84],['card2',-39.7,1.6,.9,.51],['card3',-41,1.5,.85,.48]]
 for(const [n,v,y,w,h] of tv){const p=y4(v)+y,x=W(v),t=(W(v+w/2)-W(v-w/2));b.box(x-.055,p+h/2,v,.075,h+.045,w+.045,0x111012,0,Math.atan2(t,w));b.sign(n,[x-.098-t/2,p,v-w/2],[t,0,w],[0,h,0])}
 // 赤い見出しは出口の両開き扉の上。壁は葉書大の小片が不揃いに出る。
 const end=(a,c,y,Y)=>b.quad([a,y,-13.22],[c,y,-13.22],[c,Y,-13.22],[a,Y,-13.22],o,K.orange)
 end(3.02,5.2,0,roof(-13.2));end(8.2,9.8,0,roof(-13.2));end(5.2,8.2,2.25,roof(-13.2))
 for(let i=0;i<38;i++)for(let j=0;j<(mobile?24:50);j++){const u=3.12+i*.156,y=.1+j*(mobile?.22:.107);if(u>9||(u>5.05&&u<8.2&&y<2.32)||rnd()<.42)continue;const d=.012+rnd()*.045;b.box(u+.07,y+.047,-13.22-d/2,.146,.094,d,rnd()<.5?0xf57c2c:0xe96d22,K.orange)}
 b.sign('greetings',[8.42,2.3,-13.285],[-3.35,0,0],[0,1.1,0],K.glyph,0xe0301f)
 b.quad([1.08,HALF,-46.72],[5.6,HALF,-46.72],[5.6,roof(-46.7),-46.72],[1.08,roof(-46.7),-46.72],o,K.orange)
 for(const u of [2.3,3.35])b.sign('notice',[u,HALF+1.25,-46.69],[.8,0,0],[0,.52,0],K.card)
 const rail=(u,f,a,c,h=.86)=>{let p;for(let v=a;v<=c+.01;v+=1.15){const q=[u(v),f(v),v];b.rod(q,[q[0],q[1]+h,q[2]],.019,wire,K.orange);if(p){b.rod([p[0],p[1]+h,p[2]],[q[0],q[1]+h,q[2]],.024,0xf59a52,K.orange);b.rod([p[0],p[1]+h*.5,p[2]],[q[0],q[1]+h*.5,q[2]],.012,wire,K.orange)}p=q}}
 rail(()=>3.58,y4,-43.8,-15.2);rail(v=>W(v)-.45,y4,-45.4,-14.2);rail(()=>2.86,y3,-43.8,-16.2)
 b.strip(-44,-16.2,cutsA,v=>[1.17,y3(v)+.82,v],v=>[1.17,y3(v)+.86,v],wire,K.orange)
 // 踊り場の点状ブロック。
 for(const [v,u0,u1,f] of [[-34.45,3.9,6.8,y4],[-36.4,3.9,6.6,y4],[-24.8,3.9,7.4,y4],[-26.8,3.9,7.2,y4]])for(let i=0;i<Math.floor((u1-u0)/.1);i++)for(let j=0;j<3;j++)b.box(u0+i*.1,f(v)+.003,v+j*.09,.045,.006,.026,0xd9672a,K.orange)
 // 出口の前室。
 b.quad([5.2,BASE,-9.86],[8.2,BASE,-9.86],[8.2,BASE,-13.25],[5.2,BASE,-13.25],0xc6b9a4,K.warm);for(const u of [5.2,8.2])b.quad([u,0,-9.86],[u,0,-13.25],[u,2.5,-13.25],[u,2.5,-9.86],0xd8cdbb,K.warm);b.quad([5.2,2.5,-9.86],[8.2,2.5,-9.86],[8.2,2.5,-13.25],[5.2,2.5,-13.25],0xd8cdbb,K.warm)
 for(const v of [-13.17,-9.9])for(const [u,a] of [[5.2,1],[8.2,-1]])b.box(u+a*.045,1.12,v+(v<-12?-.62:.62),.055,2.2,1.35,v<-12?o:0x6a6258,v<-12?K.orange:K.metal)
}
// 地上の売場と、レストラン・講堂の間を外へ抜ける通路。
export function market(b,mobile,rnd){
 const bronze=0x6f6253,pale=0xf4f1e8,steel=0xb9aa92,ceil=0x8d8172
 const area=[[-11.3,-9.86],[11.3,-9.86],[11.6,-8.4],[10.9,-8],[-1.9,.3],[8.5,16.2],[5.3,18.3],[-6.6,-.2],[-11.3,-8]]
 b.flat(area,BASE,0xbeb6a8,K.warm);b.flat(area,3.2,ceil,K.metal)
 // 上の階の床下。隅が既存の外殻に重なる側は、外殻の軒裏を残す。
 const wall=(a,c,y,Y,col=0xd8d2c6,k=K.warm)=>b.quad([a[0],y,a[1]],[c[0],y,c[1]],[c[0],Y,c[1]],[a[0],Y,a[1]],col,k)
 wall([-8.2,-9.88],[5.2,-9.88],0,3.2,0xcdbfa6);wall([8.2,-9.88],[11,-9.88],0,3.2,0xcdbfa6);wall([5.2,-9.88],[8.2,-9.88],2.4,3.2,0xcdbfa6)
 passageWalls(b)
 // 直線のLEDは売場で向きを変え、通路では壁に沿わせる。
 for(const [x,v,l,a] of [[-4.6,-8.2,2.3,.3],[-1.2,-7.8,1.9,-.55],[2.4,-7.2,2.4,.2],[6.2,-8.3,2,-.3],[-3.5,-5.2,2.2,.75],[.6,-4.5,2.1,-.2],[-2.6,-2.5,2,.5],[-5.7,-5.9,1.7,-.6],[3.2,-5.2,1.5,.9]])b.box(x,3.17,v,l,.035,.045,0xffe6b8,K.light,a)
 for(let i=0;i<6;i++){const t=(i+.6)/6.4,x=-4.1+11*t,v=.4+16.6*t;b.box(x,3.17,v,.045,.035,1.7,0xffe6b8,K.light,.575)}
 for(const [u,v] of posts)b.bar([u,0,v],[u,3.2,v],.055,0xeae6dc,K.warm,10)
 const labels=['labelA','labelB','labelC','labelD']
 const bottle=(x,y,z,kind,a=0)=>{
  const c=[0x16221a,0x1f4b2f,0x54511c,0x121214,0xc9ba62,0x2b56b8][kind],w=kind===3?.036:.037,h=kind===3?.24:.31
  b.lathe(x,y,z,[[w,0],[w,h*.6],[w*.36,h*.78],[w*.36,h]],c,K.metal,mobile?6:9);b.lathe(x,y+h*.83,z,[[w*.42,0],[w*.42,h*.18]],[0x3b1319,0x8fd0c8,0xc9c4a8,0x111113,0x2f6bb0,0x2f6bb0][kind],0,mobile?6:8)
  const n=labels[kind===1?1:kind===2?2:kind===3?3:0],t=[Math.cos(a),0,-Math.sin(a)],f=[Math.sin(a),0,Math.cos(a)],W=kind===2?.035:.05,H=kind===2?.1:.075;b.sign(n,[x-t[0]*W/2+f[0]*(w+.002),y+h*.16,z-t[2]*W/2+f[2]*(w+.002)],[t[0]*W,0,t[2]*W],[0,H,0],K.card)
 }
 // 棚。腰下は褐色の金属扉と丸い錠、上は白い発光棚とガラス。
 function cabinet(x,v,l,a,double,kinds){
  const c=Math.cos(a),s=Math.sin(a),at=(e,f)=>[x+e*c+f*s,v-e*s+f*c],d=double?.72:.56,n=Math.max(2,Math.round(l/1.02))
  b.box(x,.43,v,l,.8,d,bronze,K.metal,a);b.box(x,.05,v,l-.06,.1,d-.08,0x2a2622,0,a);b.box(x,.87,v,l+.03,.07,d+.03,steel,K.metal,a);b.box(x,.915,v,l-.03,.02,d-.04,pale,K.light,a)
  for(const y of [1.42,1.88])b.box(x,y,v,l-.04,.022,d-.08,pale,K.warm,a);b.box(x,2.34,v,l+.03,.08,d+.03,steel,K.metal,a);if(!double){const p=at(0,-d/2+.02);b.box(p[0],1.62,p[1],l-.04,1.4,.02,pale,K.light,a)}
  for(let i=0;i<=n;i++){const e=-l/2+l*i/n;for(const f of double?[-1,1]:[1]){const p=at(e,f*(d/2-.02));b.box(p[0],1.6,p[1],.045,1.42,.04,steel,K.metal,a);if(i<n){const q=at(e+l/n/2,f*(d/2+.004));b.box(q[0],.43,q[1],l/n-.02,.72,.006,0x7d705f,K.metal,a);const r=at(e+l/n*.86,f*(d/2+.012));b.box(r[0],.71,r[1],.032,.032,.014,0xd3cbb9,K.metal,a+.6)}}
   if(i&&i<n){const p=at(e,double?0:-d/2+.05);b.box(p[0],1.62,p[1],.012,1.36,.012,0xffffff,K.light,a)}}
  const step=mobile?.28:.115
  for(const f of double?[-1,1]:[1])for(let r=0;r<3;r++)for(let e=-l/2+.12;e<l/2-.08;e+=step*(1+.3*rnd())){if(rnd()<.12)continue;const k=kinds[Math.floor((e+l/2)/l*kinds.length*.999)],p=at(e,f*(.06+rnd()*.1+(double?.08:.02)));bottle(p[0],[.927,1.433,1.893][r],p[1],k,f>0?a:a+Math.PI)}
 }
 cabinet(2.65,-9.52,3.5,0,false,[3,3,5]);cabinet(-3.85,-9.52,6.3,0,false,[0,4,1,2,0])
 for(const [p,q] of islands){const x=(p[0]+q[0])/2,v=(p[1]+q[1])/2;cabinet(x,v,Math.hypot(q[0]-p[0],q[1]-p[1]),Math.atan2(-(q[1]-p[1]),q[0]-p[0]),true,p[0]>2?[4,0,1]:[3,3,0])}
 // C形の会計台と長円の展示台。平面図の位置・形。
 const ring=(r,R,y,h,a,c,col,k)=>{const n=22;for(let i=0;i<n;i++){const s=a+(c-a)*i/n,t=a+(c-a)*(i+1)/n,p=(q,w,z)=>[counter[0]+Math.cos(q)*w,z,counter[1]+Math.sin(q)*w];b.quad(p(s,R,y),p(t,R,y),p(t,R,y+h),p(s,R,y+h),col,k);b.quad(p(s,r,y),p(t,r,y),p(t,r,y+h),p(s,r,y+h),col,k);b.quad(p(s,r,y+h),p(t,r,y+h),p(t,R,y+h),p(s,R,y+h),steel,K.metal)}}
 ring(.95,1.5,.02,1.0,-1.95,1.95,bronze,K.metal);ring(.9,1.56,1.02,.05,-1.95,1.95,pale,K.warm)
 for(const s of [-.7,.7]){const x=counter[0]+Math.cos(s)*1.2,v=counter[1]+Math.sin(s)*1.2;b.box(x,1.24,v,.3,.22,.03,0x18191c,0,-s+1.57);b.box(x,1.1,v,.05,.09,.05,0x18191c)}
 b.box(-.1,.44,-6.68,.62,.84,2.1,bronze,K.metal,-.8);b.box(-.1,.88,-6.68,.7,.05,2.18,pale,K.warm,-.8)
}
// 通り抜けの両壁。左(出口へ向かって)は2段の大きな映像、右は講堂の暗いガラス(03_035)。
function passageWalls(b){
 const {sheet,block,glow,at}=frame(b),cream=0xd8cdb4,steel=0xb9aa92,[d0,d1,d2]=shopDoor,end=19.52
 // 売場との境は、枠の付いたガラス。幕はレストラン側の壁沿いに引く。
 for(let i=0;i<7;i++)block(0,.05+i*2.36,1.6,.07,3.2,.09,cream,K.warm)
 for(const y of [.05,3.15])block(0,7.6,y,.08,.1,15.2,cream,K.warm)
 // 通り抜けから客席へ入る口。
 sheet(0,0,d0,0,0,3.2,cream,K.warm);sheet(d0,0,d2,0,2.52,3.2,cream,K.warm);sheet(d2,0,end,0,0,3.2,cream,K.warm)
 for(const a of [d0,d2])block(a,0,1.26,.06,2.52,.12,steel,K.metal);block((d0+d2)/2,0,2.52,d2-d0,.06,.12,steel,K.metal)
 // 映像の写真は転写せず、写っていた画面の割付けと、各画面の上・下の色だけを光らせる。
 const L=2.62,R=18.42,low=.16,high=3.02,mid=(low+high)/2
 block((L+R)/2,-.035,mid,R-L+.08,high-low+.08,.05,0x141414)
 const rows=[[mid,high,[[1.5,0x33507a,0x6a5038],[3.1,0x2f7fd0,0x3f6b34],[1.25,0x3c3a44,0x241c18],[1.5,0x7a5a44,0x3a2a22],[1.7,0xd08a4a,0x2c3f63],[2.4,0x4a8fd0,0xb8a27c],[1.9,0x5a86b8,0x4d6b3c],[2.45,0x2f6fb8,0x8c7a5e]]],[low,mid,[[1.2,0x2e6fae,0x3b3f42],[2.6,0x8f8478,0x6b4a30],[1.35,0x4a92d4,0x9a5a48],[2,0xa9744c,0x4a3226],[1.6,0x3f8fc8,0x2d5d78],[2.6,0x7a8a4a,0x4d4a2c],[2,0xc89a62,0x6d3f2a],[2.45,0x3f7fc0,0x5b6e50]]]]
 for(const [y,Y,list] of rows){let a=L;const k=(R-L)/list.reduce((n,p)=>n+p[0],0);for(const [w,top,foot] of list){glow(a+.006,-.066,a+w*k-.006,-.066,y+.006,Y-.006,foot,top);a+=w*k}}
 // 講堂側。2.36mごとの方立と、閉じた両開き扉。
 const p=[-6.6,-.2],q=[5.46,18.55],l=Math.hypot(q[0]-p[0],q[1]-p[1]),g=t=>[p[0]+(q[0]-p[0])*t/l,p[1]+(q[1]-p[1])*t/l],turn=Math.atan2(-(q[1]-p[1]),q[0]-p[0])
 const flat=(t,T,y,Y,col,k)=>{const a=g(t),c=g(T);b.quad([a[0],y,a[1]],[c[0],y,c[1]],[c[0],Y,c[1]],[a[0],Y,a[1]],col,k)}
 flat(0,2.1,0,3.2,cream,K.warm);flat(2.1,l,0,.09,steel,K.metal);flat(2.1,l,.09,3.1,0x3a342c,K.metal);flat(2.1,l,3.1,3.2,cream,K.warm)
 const posts=[2.12,4.4,6.76,9.12,10.02,10.92,13.28,15.64,18,20.3,l-.04]
 for(const t of posts){const [u,v]=g(t);b.box(u,1.6,v,.05,3.1,.1,steel,K.metal,turn)}
 for(const t of [9.94,10.1]){const [u,v]=g(t),n=[(q[1]-p[1])/l*.1,-(q[0]-p[0])/l*.1];b.rod([u+n[0],.85,v+n[1]],[u+n[0],1.45,v+n[1]],.014,0xd5d6d2,K.metal)}
}
// レストラン etxolamar(会期中の来場者写真と1階平面)と、売場横のテラスカフェ。
export function dining(b,mobile){
 const {at,sheet,block,glow}=frame(b)
 const cream=0xd9cfae,panel=0xcdbfa2,green=0x17332f,oak=0xc2966a,beam=0xb27a4a,floor=0xc6b68c,steel=0xb9b6ac,roof=6.72,low=3.0
 // 床と天井。前面は外階段の段裏に沿って下げる。
 const kink=[-.165,.3,15,16.24],left=(v,B)=>{const e=dineTo(0,B)[1];return v<e?dineTo(0,B)[0]-(v-e)*DC/DS:dineTo(0,B)[0]+(v-e)*DS/DC}
 const front=v=>v<16.24?paneU(v)-.03:13.22-(v-16.24)*1.633,foot=v=>v<18.3?front(v):left(v,0),sky=v=>v<15?roof:roof-(v-15)*.33
 b.strip(-8.35,18.3,kink,v=>[Math.min(left(v,0),foot(v)),BASE,v],v=>[foot(v),BASE,v],floor,K.warm)
 b.strip(-8.35,18.25,kink,v=>[Math.min(left(v,niche),front(v)),sky(v),v],v=>[front(v),sky(v),v],0xd3c5a4,K.warm)
 // 2m間隔の集成材の梁。
 for(let v=-6.09;v<16.5;v+=2){const l=left(v,niche)+.02,r=front(v)-.12,h=v>15?.5:.86;if(r-l>.6)b.box((l+r)/2,sky(v)-h/2,v,r-l,h,.24,beam,K.oak)}
 // 上階の壁。売場の上と、カウンターの上。目地と換気口は01_005。
 sheet(0,niche,0,paneB(0),3.2,roof,panel,K.warm);sheet(.02,niche,dineEnd-.06,niche,low,sky(18),panel,K.warm);sheet(.02,niche,14.6,niche,sky(18),roof,panel,K.warm)
 for(let i=0;i<9;i++){const a=2.9+i*1.24;sheet(a,niche+.006,a+.012,niche+.006,low+.12,roof,0x9d917b);sheet(a,niche+.006,a+1.24,niche+.006,i%2?4.32:5.02,i%2?4.332:5.032,0x9d917b)}
 for(let i=0;i<5;i++){const p=at(4.2+i*2.05,niche+.012,6.18);b.disc('white',p,.13,[DS,0,DC],[0,1,0],K.card,0x4a463d);b.disc('white',p.map((x,j)=>x+[DC,0,-DS][j]*.004),.07,[DS,0,DC],[0,1,0],K.card,0x17150f)}
 b.quad(at(.02,.02,low),at(2.6,.02,low),at(2.6,niche,low),at(.02,niche,low),panel,K.warm)
 // カウンター背後の棚。4つの凹みのうち端の1つは機器、残りは瓶とグラス。
 const back=.14,bays=[2.65,5,7.4,9.75,12.1,13.3]
 sheet(2.6,back,14.1,back,0,low,0xa9b3a6,K.warm);b.quad(at(2.6,back,low-.02),at(14.1,back,low-.02),at(14.1,niche,low-.02),at(2.6,niche,low-.02),0xbfe3e6,K.light)
 for(const y of [1.26,1.56,1.86,2.16,2.46,2.76])sheet(5,back+.005,13.3,back+.005,y,y+.008,0x7f8a80)
 for(const a of bays)block(a,(back+niche)/2,low/2,.2,low,niche-back,panel,K.warm)
 block(7.98,.52,.46,10.5,.92,.62,0x4b4a44,K.metal);block(3.8,.48,1.15,1.9,2.1,.6,0x15171a,K.metal);block(3.8,.49,2.36,1.2,.28,.5,0x8f8f8a,K.metal)
 for(const [i,j] of [[1,2],[2,3],[3,4],[4,5]]){const a=bays[i]+.1,c=bays[j]-.1;for(const y of [1.5,2.02])block((a+c)/2,.36,y,c-a,.028,.36,0xcdebea,K.light)
  const n=Math.floor((c-a-.2)/(mobile?.24:.13));for(let m=0;m<n;m++){const [u,,v]=at(a+.16+m*(c-a-.32)/Math.max(1,n-1),.34+.05*(m%2),0),kind=Math.floor(m/3+i)%4
   if((m*7+i)%11)b.lathe(u,2.034,v,[[.037,0],[.037,.19],[.014,.24],[.014,.31]],[0x1a2a1c,0x141416,0x5a4a1c,0x26171a][kind],K.metal,mobile?5:8)
   if(m%2)b.lathe(u,1.514,v,[[.03,0],[.005,.01],[.005,.09],[.036,.13],[.032,.2]],0xc7dcd9,K.warm,mobile?5:8,false)}}
 // 濃緑の人造石のカウンター。売場側の端は木の天板の受付(04_025)。
 block(8.82,2.5,.53,8.96,1.06,.5,green);block(8.82,2.5,1.08,9,.045,.72,0x1d3d3a);block(3.5,2.48,.5,1.68,1,.62,oak,K.oak);block(3.5,2.48,1.02,1.76,.045,.78,0xcda070,K.oak)
 block(3.1,2.42,1.17,.26,.2,.3,0x17181b);block(3.02,2.3,1.33,.05,.24,.32,0x1f2125);block(3.86,2.36,1.13,.2,.16,.2,0x26282b)
 // 赤い吊り金具の細い照明。
 for(const [y,h,c] of [[3.05,.026,0xd8382c],[3.02,.024,0xffe6dc]])block(7.8,2.62,y,10.2,h,.05,c,K.light);for(let a=3;a<13;a+=2.4)b.rod(at(a,2.62,3.06),at(a,2.62,roof),.004,0xb8302a)
 const seat=(u,v,t,h,shell,leg,top,k=K.warm)=>{const c=Math.cos(t),s=Math.sin(t),p=(x,z)=>[u+x*c+z*s,v-x*s+z*c],[x,z]=p(0,.19);b.box(u,h,v,.42,.045,.4,shell,k,t);b.box(x,h+.05+top/2,z,.42,top,.035,shell,k,t);for(const i of [-.17,.17])for(const j of [-.15,.16]){const [e,f]=p(i,j),[E,G]=p(i*1.18,j*1.18);b.rod([e,h-.02,f],[E,.016,G],.01,leg,K.metal)}}
 const face=(da,dB)=>{const [u,v]=dineTo(da,dB),[x,z]=dineTo(0,0);return Math.atan2(u-x,v-z)}
 for(let i=0;i<11;i++){const [u,v]=dineTo(7.2+.547*i,3.15);seat(u,v,face(0,1),.72,oak,0x6f6b3c,.26,K.oak)}
 // 角丸の天板を持つ木の卓と長椅子(01_004)。脚は丸棒。
 const board=(a,B,y,la,lb,t,r,col)=>{const n=mobile?2:4,ring=[];[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([p,q],o)=>{for(let i=0;i<=n;i++){const e=(o+i/n)*Math.PI/2;ring.push(dineTo(a+p*(la/2-r)+Math.cos(e)*r,B+q*(lb/2-r)+Math.sin(e)*r))}});b.flat(ring,y,col,K.oak);ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length];b.quad([p[0],y-t,p[1]],[q[0],y-t,q[1]],[q[0],y,q[1]],[p[0],y,p[1]],0xa87c50,K.oak)})}
 const legs=(a,B,y,la,lb,r)=>{for(const p of [-1,1])for(const q of [-1,1])b.bar(at(a+p*la,B+q*lb,y),at(a+p*la*1.04,B+q*lb*1.04,.016),r*.8,0xb98c5e,K.oak,mobile?5:8,r)}
 for(const [a,list] of tableRows)for(const B of list){board(a,B,.745,.84,1.3,.032,.2,oak);legs(a,B,.715,.32,.52,.034);for(const s of [-1,1]){board(a+s*.72,B,.45,.35,1.18,.04,.16,oak);legs(a+s*.72,B,.41,.11,.46,.026)}}
 // 仕切りの奥の丸い卓と椅子。
 for(const [a,B] of roundTables){const [u,v]=dineTo(a,B),n=mobile?12:20;b.lathe(u,.715,v,[[.44,0],[.47,.012],[.47,.03]],oak,K.oak,n);b.lathe(u,.016,v,[[.2,0],[.2,.02],[.032,.04],[.032,.7]],0x6d6a60,K.metal,mobile?6:10,false);for(let i=0;i<6;i++){const e=i*Math.PI/3+.52;seat(u+Math.sin(e)*.64,v+Math.cos(e)*.64,e,.45,0xa9bdb0,0x8d958c,.32)}}
 for(const [a,B] of waiting){const [u,v]=dineTo(a,B);seat(u,v,a<20?face(-1,0):face(1,0),.45,0x9fbcac,0xb7bdb4,.33)}
 // 幕の付いた高い仕切り、売場側の壁の幕、奥の個室を閉じる幕。
 const curtain=(a,B,A,C,y,Y)=>{const l=Math.hypot(A-a,C-B),n=Math.max(2,Math.round(l/(mobile?.32:.17))),da=(A-a)/n,dB=(C-B)/n;let q;for(let i=0;i<=n;i++){const s=(i%2?.055:-.055)*n/l,p=[a+da*i-dB*s,B+dB*i+da*s];if(q)sheet(q[0],q[1],p[0],p[1],y,Y,i%2?0xb98f2e:0xa27a22,K.warm);q=p}}
 const edge=paneB(screenA)-.1,wide=(edge-screenB)/6
 for(let i=0;i<=6;i++)block(screenA,screenB+wide*i,2.94,.2,5.86,i===2||i===4?.1:.065,cream,K.warm)
 for(const y of [.05,3.48,5.84])block(screenA,(screenB+edge)/2,y,.18,.09,edge-screenB,cream,K.warm)
 curtain(screenA,screenB+.05,screenA,edge-.05,.1,5.8);curtain(.32,2.75,.32,paneB(.3)-.2,.04,3.12);curtain(.45,privateB,screenA-.12,privateB,.04,3.12)
 block((screenA+.3)/2,privateB,3.16,screenA-.3,.06,.08,cream,K.warm)
 // 窓の方立と横桟。窓の外の景色は殻を切っていないため映らない。
 const turn=Math.atan2(-.99676,.08040)
 for(let v=-5.97;v<16;v+=2)b.box(paneU(v)-.16,3.3,v,.13,6.6,.2,cream,K.warm,turn)
 for(const y of [.07,3.48,6.52])b.box(paneU(3.9)-.13,y,3.9,24.5,.12,.13,cream,K.warm,turn)
 if(!windowOpen)b.quad([paneU(-8.3)-.05,.1,-8.3],[paneU(16.1)-.05,.1,16.1],[paneU(16.1)-.05,roof,16.1],[paneU(-8.3)-.05,roof,-8.3],0xb7b09c,K.pane)
 // 黄色く光る格子壁(01_003・02_007)。腰は濃緑、奥の面は段ごとに下が明るい。
 const [g0,g1,gb]=lattice,mid=(g0+g1)/2,base=.98,top=5.75,rows=27,step=(top-base)/rows,n=mobile?20:40
 block(mid,gb/2,base/2,g1-g0,base,gb,green);sheet(g0,.1,g0,gb,base,top,panel,K.warm);sheet(g1,.1,g1,gb,base,top,0xe2d8bc,K.warm);b.quad(at(g0,.1,top),at(g1,.1,top),at(g1,gb,top),at(g0,gb,top),panel,K.warm)
 for(let j=0;j<rows;j++){glow(g0,gb-.13,g1,gb-.13,base+j*step,base+(j+1)*step,0xffd451,0x8d6c14);if(!mobile||j%2===0)block(mid,gb-.04,base+(j+1)*step,g1-g0,.014,.07,0xe2bb48,K.warm)}
 for(let i=0;i<=n;i++)block(g0+(g1-g0)*i/n,gb-.05,(base+top)/2,.014,top-base,.11,0xe8cb6c,K.warm)
 for(const y of [base+.03,2.57,4.16,top-.03])block(mid,gb,y,g1-g0,.07,.08,cream,K.warm);for(const a of [g0+.04,g0+3.4,g1-.04])block(a,gb,(base+top)/2,.08,top-base,.08,cream,K.warm)
 // 窓際の円形の席と、上から吊る木の薄板の照明。席の形と位置は平面、色は未確認。
 const [bu,bv]=dineTo(booth[0],booth[1]),ring=(r,R,y,Y,col)=>{const m=mobile?18:30;for(let i=0;i<m;i++){const e=i*Math.PI*2/m,f=(i+1)*Math.PI*2/m,p=(q,w,z)=>[bu+Math.cos(q)*w,z,bv+Math.sin(q)*w];b.quad(p(e,R,y),p(f,R,y),p(f,R,Y),p(e,R,Y),col,K.warm);b.quad(p(e,r,y),p(f,r,y),p(f,r,Y),p(e,r,Y),col,K.warm);b.quad(p(e,r,Y),p(f,r,Y),p(f,R,Y),p(e,R,Y),col,K.warm)}}
 ring(.7,1.02,.016,.45,0xb9ae93);ring(1.02,1.1,.016,.8,0xa99e84);b.lathe(bu,.71,bv,[[.52,0],[.55,.03]],oak,K.oak,mobile?14:24);b.lathe(bu,.016,bv,[[.22,0],[.22,.02],[.04,.04],[.04,.7]],0x6d6a60,K.metal,8,false)
 b.lathe(bu,5.7,bv,[[1.22,0],[1.22,.05]],0xe6dfcd,K.warm,mobile?20:36);b.flat(Array.from({length:mobile?20:36},(_,i)=>[bu+1.22*Math.cos(i*Math.PI*2/(mobile?20:36)),bv+1.22*Math.sin(i*Math.PI*2/(mobile?20:36))]),5.7,0xe6dfcd,K.warm)
 for(let i=0;i<4;i++)b.disc('white',[bu+.85*Math.cos(i*1.571+.5),5.692,bv+.85*Math.sin(i*1.571+.5)],.05,[1,0,0],[0,0,1],K.glyph,0xffffff)
 const shade=(u,y,v,r,h,ribs)=>{const m=mobile?5:8,p=(e,t,q)=>{const f=.3+2.54*t,w=(r-q)*Math.sin(f);return [u+w*Math.cos(e),y-h/2*Math.cos(f)/.955,v+w*Math.sin(e)]};for(let i=0;i<ribs;i++){const e=i*Math.PI*2/ribs,w=Math.PI*2/ribs;for(let j=0;j<m;j++){const s=j/m,t=(j+1)/m;b.quad(p(e,s,0),p(e+w*.68,s,0),p(e+w*.68,t,0),p(e,t,0),0xcb8548,K.warm);b.quad(p(e+w*.68,s,.02),p(e+w,s,.02),p(e+w,t,.02),p(e+w*.68,t,.02),0xffd7a0,K.light)}}}
 const R=mobile?12:22
 for(const [y,r,h] of [[4.95,.3,.52],[4.42,.46,.68],[3.86,.4,.6],[3.36,.38,.56],[2.72,.3,.76]])shade(bu,y,bv,r,h,R)
 for(const [x,y,z,r,h] of [[.62,4.02,.36,.15,.42],[-.52,3.62,.5,.15,.44],[-.68,3.9,-.3,.15,.42],[.4,3.02,-.52,.17,.5],[.7,3.42,-.18,.27,.4]]){shade(bu+x,y,bv+z,r,h,mobile?7:12);b.rod([bu+x,y+h/2,bv+z],[bu+x,5.7,bv+z],.003,0x6a655a)}
 // 花びら形の笠。中心の灯りを幅広の薄板が囲む。
 for(const [x,y,z] of [[.78,4.62,-.5],[-.82,4.5,.16],[.05,4.2,.86]]){const m=mobile?6:9;for(let i=0;i<m;i++){const e=i*Math.PI*2/m,c=Math.cos(e),s=Math.sin(e),q=(w,o)=>[bu+x+c*w-s*o,0,bv+z+s*w+c*o];let l;for(let j=0;j<=4;j++){const t=j/4,w=.1+.28*Math.sin(t*2.5),h=.17-.36*t+.03*(i%3),o=.13*Math.sin(.5+t*2),A=q(w,-o),B=q(w,o);A[1]=B[1]=y+h;if(l)b.quad(l[0],l[1],B,A,i%2?0xd49355:0xc07c42,K.warm);l=[A,B]}}b.lathe(bu+x,y-.13,bv+z,[[.04,0],[.1,.08],[.1,.18],[.04,.25]],0xffe0b0,K.light,mobile?6:10);b.rod([bu+x,y+.17,bv+z],[bu+x,5.7,bv+z],.003,0x6a655a)}
 b.rod([bu,5.2,bv],[bu,5.7,bv],.004,0x6a655a);b.rod([bu,5.75,bv],[bu,roof,bv],.02,0xcfc8b6)
 // 白い乳白ガラスの吊り灯。高さをばらす。
 const lamp=(u,v,y,to=roof)=>{b.lathe(u,y,v,[[.07,-.17],[.14,-.14],[.165,-.05],[.165,.06],[.13,.15],[.05,.175]],0xfff0d2,K.light,mobile?7:12);b.rod([u,y+.17,v],[u,to,v],.0045,0x2a2824)}
 let lampNo=0
 for(const [a,list] of tableRows)for(const B of list){const [u,v]=dineTo(a+(lampNo%2?.22:-.2),B+(lampNo%3-1)*.24);lamp(u,v,2.62+(lampNo*7%5)*.42);lampNo++}
 for(const [a,B] of roundTables){const [u,v]=dineTo(a+.1,B-.12);lamp(u,v,2.55+(lampNo*3%5)*.44);lampNo++}
 for(const [a,B,y] of [[7.6,3.75,4.1],[10.4,3.8,4.7],[12.6,3.7,3.7],[15.3,3.9,4.5],[18.3,3.2,4.9],[20.3,1.35,4.42],[20.4,1.7,3.82],[20.2,2.9,3.3]]){const [u,v]=dineTo(a,B);lamp(u,v,y,sky(v))}
 entrance(b,at,sheet,block,cream,steel,sky);terrace(b,mobile,seat,lamp)
}
// 外側の口と、売場側の口。戸の割付けは02_008、丸い案内と品書きは写真で読めた文だけを貼る。
function entrance(b,at,sheet,block,cream,steel,sky){
 const e=dineEnd,[f0,f1,f2]=frontDoor,ra=[DS,0,DC],rb=[DC,0,-DS]
 for(const B of [f0+.02,f1])block(e,B,1.74,.07,3.44,B===f1?.035:.07,steel,K.metal);block(e,(f0+f1)/2,.09,.05,.1,f1-f0,steel,K.metal);block(e,(f0+f1)/2,3.38,.05,.09,f1-f0,steel,K.metal);block(e-.1,3.4,.05,.06,.08,1.02,steel,K.metal)
 // 開けた戸。上下の框と引き手。
 for(const y of [.1,3.36])block(e+.74,f2+.1,y,1.4,.09,.045,steel,K.metal);for(const B of [f2+.03,f2+.17])b.rod(at(e+1.32,B,.72),at(e+1.32,B,1.78),.015,0xd9dbd8,K.metal);for(const a of [e-.06,e+.06])b.rod(at(a,f1-.13,.72),at(a,f1-.13,1.78),.015,0xd9dbd8,K.metal)
 sheet(e-.1,0,e-.1,3.88,5.16,sky(17),0x7a5638,K.oak)
 // 横のガラスの内側。外面の殻は残しているので暗い面にする。
 sheet(19.24,.04,e-.12,.04,.08,3.3,0x4a463c,K.pane);sheet(19.24,.03,e-.12,.03,3.3,sky(17),cream,K.warm);for(const a of [19.28,20.4,e-.14])block(a,.05,1.68,.07,3.3,.08,steel,K.metal);block(20.35,.05,3.3,2.2,.08,.08,steel,K.metal)
 const round=(p,r,right,back)=>{b.disc('menuRound',p,r,right,[0,1,0],K.card);b.disc('white',p.map((x,i)=>x+back[i]*.007),r,right,[0,1,0],K.card,0xe8901f)}
 round(at(e+.03,.72,1.75),.33,rb,ra.map(x=>-x));round(at(.8,-.03,1.62),.33,ra,rb)
 const paper=(name,p,w,right,back)=>{const h=w*1.414;b.sign(name,p,right.map(x=>x*w),[0,h,0],K.card);b.sign('white',p.map((x,i)=>x+back[i]*.005),right.map(x=>x*w),[0,h,0],K.card,0xe2cc50)}
 paper('menuCourse',at(e+.03,3.3,1.5),.3,rb,ra.map(x=>-x))
 // 横のガラスの外面に4枚(03_034)。殻の3cm手前。
 block(20.42,-.14,1.62,1.9,3.02,.02,0x322e28,K.metal);for(const a of [19.46,20.42,21.38])block(a,-.15,1.62,.06,3.1,.05,steel,K.metal)
 ;[['menuCourse',20.6,1.62],['menuCarta',20.93,1.62],['menuDrinks',20.6,1.17],['menuWine',20.93,1.17]].forEach(([n,a,y])=>b.sign(n,at(a,-.156,y),ra.map(x=>x*.3),[0,.424,0],K.card))
 // 売場側の口。閉じた戸の框と、客席側へ開いた戸。
 const [d0,d1,d2]=shopDoor
 for(const y of [.07,2.45])block((d0+d1)/2,0,y,d1-d0,.08,.045,steel,K.metal);block(d1,0,1.26,.035,2.4,.045,steel,K.metal);for(const y of [.07,2.45])block(d2+.07,.49,y,.045,.08,.86,steel,K.metal)
 for(const s of [-.06,.06]){b.rod(at(d1-.1,s,.75),at(d1-.1,s,1.65),.013,0xd9dbd8,K.metal);b.rod(at(d2+.07+s,.82,.75),at(d2+.07+s,.82,1.65),.013,0xd9dbd8,K.metal)}
}
// 売場の左のテラスカフェ。カウンターの口は既存の外殻の開口(幅2.35m)に合わせる。
function terrace(b,mobile,seat,lamp){
 const p=(s,d,y)=>{const [u,v]=barTo(s,d);return [u,y,v]},turn=Math.atan2(-.527,-.85),blue=0x3f62a4,pale=0xc3c8bd
 const block=(s,d,y,ws,h,wd,col,k=0)=>{const [u,v]=barTo(s,d);b.box(u,y,v,ws,h,wd,col,k,turn)}
 const wall=(s,d,S,D,y,Y,col,k=0)=>b.quad(p(s,d,y),p(S,D,y),p(S,D,Y),p(s,d,Y),col,k)
 for(const [u,v] of terracePosts)b.box(u,1.6,v,.12,3.2,.12,0xe6dfc6,K.warm,dineTurn)
 // 売場から外側の柱列の手前まで続く床と、口の上から横へ続く無地の壁。壁は殻の3cm手前。
 b.flat([[-11.3,-8],[-6.6,-.2],[-11.68,2.87]],BASE,0xbeb6a8,K.warm)
 // カウンターと、壁沿いに続く立ち飲みの棚。
 block(1.24,-.12,.54,2.2,1.06,.5,pale,K.metal);block(1.24,-.12,1.09,2.24,.045,.72,0xc9c8c2,K.metal);block(4.2,-.2,.52,3.6,1.02,.05,pale,K.metal);block(4.2,-.23,1.07,3.66,.04,.42,0xa9896a,K.warm)
 wall(.02,-.03,2.36,-.03,3.38,6.72,0xcbb9a4,K.warm);wall(2.36,-.03,6.02,-.03,.02,6.72,0xcbb9a4,K.warm)
 // 売場の上の壁も同じ淡い色(竣工写真28)。殻の5〜7cm手前。
 b.quad([-6.6,3.2,-.2],[-11.3,3.2,-8],[-11.3,6.72,-8],[-6.6,6.72,-.2],0xcbb9a4,K.warm)
 // 開口の奥。濃紺の壁とグラスの棚、注ぎ口、レジ、色の付いた飲み物の瓶。
 wall(.3,2.1,2.32,2.1,0,3.36,0x1b2836);wall(2.3,.12,2.3,2.1,0,3.36,0x1b2836);wall(.36,1.05,.36,2.1,0,3.36,0x222f3c);b.quad(p(.3,.1,.02),p(2.3,.1,.02),p(2.3,2.1,.02),p(.3,2.1,.02),0x4a4a46,K.warm);b.quad(p(.02,.1,3.34),p(2.34,.1,3.34),p(2.34,2.1,3.34),p(.02,2.1,3.34),0x2a3238,K.warm)
 block(1.35,1.95,1.9,1,1.1,.04,0x8d9088,K.metal);for(const y of [1.62,2.05])block(1.35,1.86,y,1,.03,.24,0xcfd3cd,K.metal);block(.72,1.8,.95,.6,1.9,.5,0x17191b,K.metal);block(1.6,1.86,.46,1.2,.92,.44,0x8f918b,K.metal)
 for(let i=0;i<(mobile?4:8);i++){const [u,,v]=p(.95+i*(mobile?.2:.105),1.86,0);b.lathe(u,i%2?1.635:2.065,v,[[.03,0],[.005,.01],[.005,.09],[.036,.13],[.032,.2]],0xc7d6d6,K.warm,mobile?5:8,false)}
 for(const s of [.92,1.16]){b.bar(p(s,-.02,1.11),p(s,-.02,1.52),.045,0xd7d9d8,K.metal,8,.03,true);b.rod(p(s,-.02,1.45),p(s-.02,.14,1.45),.017,0xd7d9d8,K.metal);block(s,-.055,1.49,.07,.05,.012,0xc8261f)}
 block(1.66,.02,1.2,.32,.2,.26,0x1a1c1f);block(1.66,-.02,1.36,.34,.22,.03,0x24272b)
 block(.52,-.1,1.118,.42,.012,.2,0xd0301f);for(const [i,c] of [0x8e1c22,0xe0922a,0x6a1626].entries()){const [u,,v]=p(.4+i*.12,-.1,0);b.lathe(u,1.126,v,[[.05,0],[.058,.05],[.05,.13]],c,K.metal,mobile?6:10);b.lathe(u,1.256,v,[[.05,0],[.03,.06],[.042,.12]],0xb8c4c4,K.warm,mobile?6:10,false)}
 // 品書きを貼った金属の袖。持ち帰り不可の手書きも読めた文のまま。
 block(.12,-.03,1.5,.36,3,.05,0xb3ada0,K.metal);const right=[-.85,0,.527];for(const [n,y,w,h] of [['menuDrinks',1.66,.3,.424],['menuWine',1.2,.3,.424],['menuNote',1.615,.3,.05]])b.sign(n,p(-.03,n==='menuNote'?-.062:-.058,y),right.map(x=>x*w),[0,h,0],K.card)
 for(const s of [.55,1.2,1.85]){const [u,v]=barTo(s,-.5);lamp(u,v,2.5,6.5)}
 for(let i=0;i<5;i++){const [u,v]=barTo(2.95+i*.72,-.68);seat(u,v,Math.atan2(-.527,-.85),.74,0xe4e6de,0x2c3c58,.3)}
 // 三匹の魚のネオン管。写真の色の線と交わり方だけを単純な管で表す。
 const fish=(s,y,w,upper,lower)=>{const tube=(q,col)=>{const n=mobile?14:28,m=q.length,c=(i,k)=>q[(i+m)%m][k],pts=[];for(let i=0;i<n;i++){const t=i*m/n,j=Math.floor(t),f=t-j;pts.push([0,1].map(k=>.5*(2*c(j,k)+(c(j+1,k)-c(j-1,k))*f+(2*c(j-1,k)-5*c(j,k)+4*c(j+1,k)-c(j+2,k))*f*f+(3*c(j,k)-c(j-1,k)-3*c(j+1,k)+c(j+2,k))*f**3)))}
   pts.forEach((g,i)=>{const h=pts[(i+1)%n];b.bar(p(s+g[0]*w,-.07,y+g[1]*w),p(s+h[0]*w,-.07,y+h[1]*w),.014,col,K.light,4)})}
  tube([[0,0],[.12,.2],[.3,.26],[.52,.16],[.72,.08],[.86,.15],[.99,.27],[.97,.06],[.82,-.07],[.62,0],[.38,.03],[.16,-.03]],upper);tube([[.03,.06],[.14,-.06],[.32,-.05],[.56,.06],[.78,.1],[.93,-.01],[1,-.2],[.86,-.1],[.62,-.1],[.4,-.2],[.18,-.24],[.05,-.08]],lower)
  b.bar(p(s+.2*w,-.09,y+.07*w),p(s+.2*w,-.06,y+.07*w),.035*w,0xfff0a8,K.light,8,.035*w,true)}
 fish(2.95,1.85,1.35,0x3148ff,0xff4a5e);fish(3.2,2.78,.66,0xf3e58a,0x3f6cff);fish(4.4,2.55,.86,0xff5a48,0xffd070)
 // 丸い高い卓と、針金の高椅子。
 for(const [u,v] of terraceTables){b.lathe(u,1.05,v,[[.42,0],[.44,.03]],blue,K.metal,mobile?14:24);b.lathe(u,.016,v,[[.24,0],[.24,.02],[.03,.05],[.03,1.03]],blue,K.metal,mobile?6:10,false)
  for(let i=0;i<4;i++){const t=i*Math.PI/2+.7,c=Math.cos(t),s=Math.sin(t),x=u+s*.7,z=v+c*.7,q=(e,f,y)=>[x+e*c+f*s,y,z-e*s+f*c],bars=mobile?4:8
   for(let j=0;j<bars;j++){const e=-.19+.38*j/(bars-1);b.rod(q(e,-.17,.74),q(e,.17,.74),.0055,blue,K.metal);b.rod(q(e,.17,.74),q(e,.21,1),.0055,blue,K.metal)}
   for(const [f,y] of [[-.17,.74],[.17,.74],[.21,1]])b.rod(q(-.2,f,y),q(.2,f,y),.009,blue,K.metal);for(const e of [-1,1])for(const f of [-1,1])b.rod(q(e*.19,f*.17,.74),q(e*.23,f*.22,.016),.009,blue,K.metal);for(const f of [-1,1])b.rod(q(-.21,f*.205,.28),q(.21,f*.205,.28),.007,blue,K.metal)}}
 // 吊り下げた細い照明。
 for(const [u,v,y,l,a] of [[-8.8,-5.2,3.4,1.5,.4],[-9.9,-3.2,3.15,1.4,-.5],[-8.5,-2.2,3.5,1.5,.9],[-10.4,-.6,3.2,1.5,.1],[-9.4,.2,3.6,1.3,-.8],[-10.9,1.5,3.1,1.3,.6]]){b.box(u,y,v,l,.04,.05,0xf6f1e6,K.light,a);for(const s of [-.4,.4])b.rod([u+s*l*Math.cos(a),y,v-s*l*Math.sin(a)],[u+s*l*Math.cos(a),6.6,v-s*l*Math.sin(a)],.004,0x35322d)}
 // 天井から下がる丸い案内。両面。
 const o=[-5.75,2.62,-3.7],r=[.84,0,.5426],n=[-.5426,0,.84];b.rod([o[0],2.9,o[2]],[o[0],3.2,o[2]],.011,0xe8e2cd,K.warm)
 for(const s of [1,-1])b.disc('terraceSign',o.map((x,i)=>x-n[i]*.012*s),.28,r.map(x=>x*s),[0,1,0],K.card)
}
export function glazing(b){
 const y=line(-20.1,rampA)+.02,u=line(-20.1,faceR)-.65
 b.box(u,y+1.78,-20.1,.88,1.4,1.9,0x9fb0d8,K.glass)
 for(const [v,h] of [[-39.3,1.5],[-37.9,1.78],[-36.6,1.46],[-35.2,1.66],[-34,1.5]])b.sphere(-.42,line(v,rampB)+h,v,.31,0xbfd2ee,K.glass,22,12)
 const quad=(x,v,l,a)=>{const c=Math.cos(a),s=Math.sin(a);b.quad([x-l/2*c,.93,v+l/2*s],[x+l/2*c,.93,v-l/2*s],[x+l/2*c,2.3,v-l/2*s],[x-l/2*c,2.3,v+l/2*s],0xdfe8e2,K.glass)}
 quad(2.65,-9.235,3.5,0);quad(-3.85,-9.235,6.3,0)
 // 売場との境、二つの口の戸と欄間。
 const {sheet}=frame(b),glass=0xdfe8e2,[d0,d1,d2]=shopDoor,[f0,f1,f2]=frontDoor,e=dineEnd
 sheet(0,.1,0,15.1,.1,3.1,glass,K.glass);sheet(d0,0,d1,0,.11,2.41,glass,K.glass);sheet(d2+.07,.06,d2+.07,.92,.11,2.41,glass,K.glass)
 sheet(e,f0+.05,e,f1,.14,3.34,glass,K.glass);sheet(e+.04,f2+.1,e+1.44,f2+.1,.14,3.32,glass,K.glass);sheet(e-.02,f2+.05,e-.02,3.88,.09,3.42,glass,K.glass);sheet(e-.02,f0+.05,e-.02,3.88,3.54,5.09,glass,K.glass)
 if(windowOpen)b.quad([paneU(-8.3)-.05,.1,-8.3],[paneU(16.1)-.05,.1,16.1],[paneU(16.1)-.05,6.5,16.1],[paneU(-8.3)-.05,6.5,-8.3],glass,K.glass)
}
