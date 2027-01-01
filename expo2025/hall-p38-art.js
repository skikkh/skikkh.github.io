// P38 の壁画と文字。回廊の三面は hall-p38-mural.js の線と色面、吹き抜け下は竣工写真40・50番の輪郭から描く。
// 写真は使わない。写っていない区間は無地のまま残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {CORE,RAD,level as printLevel,point,endWall,loungeDoor,loungeLevel,cart,boardFace} from './hall-p38-plan.js'
import {KIND as K} from './hall-p38-kit.js'
import {murals} from './hall-p38-mural.js'

const DEG=1/RAD
export function smooth(list,step=.05,closed=false){
 if(list.length<3)return list
 const out=[],n=list.length,g=i=>closed?list[(i+n)%n]:list[Math.max(0,Math.min(n-1,i))]
 for(let i=0;i<(closed?n:n-1);i++){
  const [a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)],m=Math.max(1,Math.min(9,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step)))
  for(let k=0;k<m;k++){const t=k/m,q=t*t,w=q*t;out.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*q+(3*b[j]-a[j]-3*c[j]+d[j])*w)))}
 }
 if(!closed)out.push(list[n-1])
 return out
}

export function paintWalls({art,ring,level,ceiling,mobile,prints}){
 const step=mobile?.09:.05,ink=[.075,.075,.08],blue=[.20,.37,.74],grey=[.55,.56,.57]
 // f0 を原点に、壁へ向かって右を x（下流は左）、床からの高さを h とする面。
 const panel=(f0,r,flat)=>{
  const turn=x=>f0-x/r*DEG,at=(x,h,d)=>{const f=turn(x);return ring(f,r+d,(flat?level(f0):level(f))+h)}
  let layer=0
  function line(list,w=.013,color=ink,lift=0){
   let pts=[]
   // 壁の10°の折れ目で必ず分ける。
   for(let i=0;i<list.length;i++){
    if(i){const a=list[i-1],b=list[i],u=turn(a[0])/10,v=turn(b[0])/10,n=Math.floor(Math.max(u,v));if(n>Math.min(u,v)+1e-6){const t=(n-u)/(v-u);if(t>1e-4&&t<1-1e-4)pts.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}
    pts.push(list[i])
   }
   pts=pts.filter((p,i)=>!i||Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])>1e-4)
   if(pts.length<2)return
   const edge=pts.map((p,i)=>{
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1
    const t=i/(pts.length-1),ww=w*.5*(.62+.38*Math.sin(Math.min(1,Math.min(t,1-t)*7+.12)*Math.PI/2))*(1+.18*Math.sin(p[0]*31+p[1]*23))
    const nx=-(b[1]-a[1])/l*ww,ny=(b[0]-a[0])/l*ww
    return [at(p[0]+nx,p[1]+ny,.007+lift),at(p[0]-nx,p[1]-ny,.007+lift)]
   })
   for(let i=1;i<edge.length;i++)art.face([edge[i-1][0],edge[i][0],edge[i][1],edge[i-1][1]],color,K.plain)
  }
  function fill(list,color,lift,holes=[]){
   layer+=.00012
   const d=lift??(.003+layer%.003),v2=l=>l.map(p=>new T.Vector2(...p)),tri=T.ShapeUtils.triangulateShape(v2(list),holes.map(v2))
   if(holes.length)list=list.concat(...holes)
   for(const t of tri){
    let parts=[t.map(i=>[...list[i],...(Array.isArray(color[0])?color[i]:color)])]
    const us=parts[0].map(p=>turn(p[0])/10)
    for(let n=Math.floor(Math.min(...us))+1;n<Math.max(...us)-1e-6;n++){
     const x0=(f0-n*10)*r/DEG,next=[]
     for(const poly of parts)for(const s of [-1,1]){
      const o=[]
      for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],u=s*(a[0]-x0),v=s*(b[0]-x0);if(u>=0)o.push(a);if(u*v<0){const q=u/(u-v);o.push(a.map((e,j)=>e+(b[j]-e)*q))}}
      if(o.length>2)next.push(o)
     }
     parts=next
    }
    for(const p of parts)art.face(p.map(q=>at(q[0],q[1],d)),p.map(q=>q.slice(2)),K.plain)
   }
  }
  const curve=(list,w,color,closed)=>{const s=smooth(list,step,closed);if(closed)s.push(s[0]);line(s,w,color)}
  const blob=(list,color,w=.013,stroke=ink)=>{const s=smooth(list,step*1.4,true);fill(s,color);if(w){s.push(s[0]);line(s,w,stroke)}}
  // 中心色から縁の色へぼかす楕円。
  const halo=(x,h,a,b,stops,seg=30)=>{for(let i=1;i<stops.length;i++)for(let k=0;k<seg;k++){
   const q=(j,[s])=>[x+a*s*Math.cos(j*2*Math.PI/seg),h+b*s*Math.sin(j*2*Math.PI/seg)],A=stops[i-1],B=stops[i]
   const list=A[0]?[q(k,A),q(k+1,A),q(k+1,B),q(k,B)]:[[x,h],q(k+1,B),q(k,B)]
   fill(list,A[0]?[A[1],A[1],B[1],B[1]]:[A[1],B[1],B[1]],.0022)}}
  return {line,fill,curve,blob,halo,at,turn}
 }
 let seed=1967
 const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 // 横長の表示器。黒い枠を壁から離す。
 const display=(p,x0,x1,h0,h1)=>{
  const q=(x,h,d)=>p.at(x,h,d)
  for(const [a,b,c,e]of [[x0,h0,x1,h0+.018],[x0,h1-.018,x1,h1],[x0,h0,x0+.02,h1],[x1-.02,h0,x1,h1]])prints.face([q(a,b,.075),q(c,b,.075),q(c,e,.075),q(a,e,.075)],[.06,.063,.068],K.dark)
  prints.face([q(x0,h0,.068),q(x1,h0,.068),q(x1,h1,.068),q(x0,h1,.068)],[.27,.31,.32],K.dark)
  for(const [a,b,c,e]of [[x0,h0,x1,h0],[x0,h1,x1,h1],[x0,h0,x0,h1],[x1,h0,x1,h1]])prints.face([q(a,b,.075),q(c,e,.075),q(c,e,.004),q(a,b,.004)],[.06,.063,.068],K.dark)
 }

 // 1〜3. 頭上に面を掲げる人と水面、黒い線の森と炎の前の二人、街路の線画（竣工写真32〜34・36・39番）。
 for(const [n,m]of murals.entries()){
  const p=panel(m.f,CORE),tint=i=>[0,2,4].map(k=>parseInt(m.c.slice(i*6+k,i*6+k+2),16)/255*.94)
  const num=c=>{const v=c.charCodeAt(0)-35;return v-(v>57?2:v>4?1:0)},at=(t,i)=>num(t[i])*90+num(t[i+1])
  let i=0
  const path=t=>{
   const count=at(t,i);let x=at(t,i+2),y=at(t,i+4);i+=6
   const o=[[x/m.s,2.68-y/m.s]]
   for(let k=0;k<count;k++,i+=2){x+=num(t[i])-45;y+=num(t[i+1])-45;o.push([x/m.s,2.68-y/m.s])}
   return o
  }
  while(i<m.fill.length){
   const c=tint(num(m.fill[i])),rings=num(m.fill[i+1]);i+=2
   const [out,...holes]=Array.from({length:rings},()=>path(m.fill))
   p.fill(out,c,undefined,holes)
  }
  i=0
  while(i<m.line.length){
   const c=tint(num(m.line[i])),w=num(m.line[i+1])/4/m.s;i+=2
   const list=path(m.line);let long=0;for(let k=1;k<list.length;k++)long+=Math.hypot(list[k][0]-list[k-1][0],list[k][1]-list[k-1][1])
   // 携帯では5cmに満たない点描を省く。
   if(!mobile||long>.05)p.line(list,Math.max(.0045,w),c)
  }
  // 壁から離して掛けた横長の表示器。
  const x=f=>(m.f-f)*CORE/DEG
  if(n===0){display(p,x(264.34),x(258.03),1.50,1.765);display(p,x(271.3),x(267.55),2.13,2.345)}
  if(n===1)display(p,x(381.9),x(375.34),1.36,1.63)
 }

 // 4. 吹き抜け下の壁。額装の絵、光の輪、人型を放射状に並べた黒い模様（竣工写真40・50番）。
 {const r=8.12
  const figure=(p,x,h,a,l,c=[.16,.17,.18])=>{
   const u=[Math.cos(a),Math.sin(a)],n=[-u[1],u[0]],q=(s,t)=>[x+u[0]*s*l+n[0]*t*l,h+u[1]*s*l+n[1]*t*l]
   p.line([q(.88,-.05),q(.97,0),q(.88,.05),q(.80,0),q(.88,-.05)],.005,c);p.line([q(.78,-.10),q(.76,.10)],.006,c);p.line([q(.78,-.10),q(.46,-.12)],.005,c);p.line([q(.76,.10),q(.46,.12)],.005,c)
   for(const s of [-1,1]){p.line([q(.76,s*.06),q(.46,s*.05),q(.10,s*.05),q(.05,s*.10)],.005,c);p.line([q(.62,-.04),q(.56,.05)],.004,c)}
  }
  const star=(p,x,h,n,l,c,a0=0)=>{for(let k=0;k<n;k++)figure(p,x,h,a0+k*2*Math.PI/n+Math.PI/2,l,c)}
  const burst=(f,tint,edge,s=1)=>{
   const p=panel(f,r),a=.66*s,b=.98*s,h=1.34,w=[.925,.93,.925]
   p.halo(0,h,a,b,[[0,[.965,.965,.82]],[.34,[.965,.965,.80]],[.50,tint],[.70,edge],[.86,[.17,.15,.18]],[.95,[.50,.46,.51]],[1.06,w]],mobile?26:44)
   let k=0;for(let i=0;i<(mobile?26:58);i++){const t=i*2.39996,e=.45+.45*rnd(),g=.012+.03*rnd();k++;const u=[a*Math.cos(t),b*Math.sin(t)],n=[-b*Math.sin(t)*g,a*Math.cos(t)*g];p.fill([[u[0]*.30+n[0],h+u[1]*.30+n[1]],[u[0]*.30-n[0],h+u[1]*.30-n[1]],[u[0]*e,h+u[1]*e]],[[.965,.965,.82],[.965,.965,.82],k%3?tint:[.95,.78,.66]],.0034)}
   for(const [x,y]of [[0,.74],[0,-.74],[-.46,0],[.46,0]])star(p,x*s,h+y*s,8,.125,[.66,.76,.80])
  }
  burst(566.5,[.86,.33,.22],[.42,.13,.12]);burst(541.5,[.16,.62,.50],[.05,.20,.20],.78);burst(585,[.84,.36,.26],[.40,.14,.14],.72)
  {const p=panel(559,r);for(const [x,n,h]of [[.10,8,2.18],[.10,4,1.86],[.10,4,.82],[.10,8,.50]])star(p,x,h,n,.155,undefined,n===4?0:0)}
  {const p=panel(573.2,r);for(const h of [1.96,1.70,.92,.66])figure(p,0,h,Math.PI/2,.21);for(const h of [2.2,.44])star(p,.22,h,8,.17)}
  {const p=panel(536,r);for(const h of [2.0,1.6,.9,.55])star(p,0,h,8,.12)}
  // 額。木の縁を壁から7cm離す。
  const frame=(f,w,h0,h1,draw)=>{
   const c=ring(f,r+.075,level(f)),a=f*RAD+17*RAD,u=[-Math.cos(a),0,-Math.sin(a)],n=[Math.sin(a),0,-Math.cos(a)]
   const at=(x,h,d=0)=>[c[0]+u[0]*x+n[0]*d,c[1]+h,c[2]+u[2]*x+n[2]*d],oak=[.80,.70,.58],k=w/2
   for(const [x0,y0,x1,y1]of [[-k,h0,k,h0],[k,h0,k,h1],[k,h1,-k,h1],[-k,h1,-k,h0]])art.face([at(x0,y0,.018),at(x1,y1,.018),at(x1,y1,-.075),at(x0,y0,-.075)],oak,K.plain)
   for(const [a0,b0,a1,b1]of [[-k,h0,k,h0+.018],[-k,h1-.018,k,h1],[-k,h0,-k+.018,h1],[k-.018,h0,k,h1]])art.face([at(a0,b0,.018),at(a1,b0,.018),at(a1,b1,.018),at(a0,b1,.018)],oak,K.plain)
   let z=0
   const X=v=>-k+v*w,Y=v=>h1-v*(h1-h0)
   const fill=(l,color)=>{z+=.00016;const s=T.ShapeUtils.triangulateShape(l.map(p=>new T.Vector2(...p)),[]);for(const t of s)art.face(t.map(i=>at(X(l[i][0]),Y(l[i][1]),z)),Array.isArray(color[0])?t.map(i=>color[i]):color,K.plain)}
   const line=(l,wid=.006,color=[.18,.18,.20])=>{const s=smooth(l,.035),d=.010;for(let i=1;i<s.length;i++){const p=[X(s[i-1][0]),Y(s[i-1][1])],q=[X(s[i][0]),Y(s[i][1])],m=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/m*wid/2,ny=(q[0]-p[0])/m*wid/2;art.face([at(p[0]+nx,p[1]+ny,d),at(q[0]+nx,q[1]+ny,d),at(q[0]-nx,q[1]-ny,d),at(p[0]-nx,p[1]-ny,d)],color,K.plain)}}
   const shape=(l,color,wid=.006)=>{const s=smooth(l,.05,true);fill(s,color);if(wid)line([...l,l[0]],wid)}
   draw({fill,line,shape})
  }
  // 青空の岩場を登る人。
  frame(550.6,1.36,.52,2.16,({fill,line,shape})=>{
   fill([[0,0],[1,0],[1,1],[0,1]],[[.94,.94,.86],[.90,.93,.86],[.84,.90,.76],[.93,.92,.92]])
   fill([[0,0],[.72,0],[.68,.13],[.56,.2],[.46,.42],[.36,.52],[.28,.60],[.16,.48],[.10,.40],[0,.36]],[.27,.60,.80])
   for(const l of [[[.16,.13],[.24,.08],[.34,.08],[.40,.12],[.34,.17],[.24,.16]],[[.04,.20],[.12,.185],[.16,.20],[.10,.225],[.04,.22]]])shape(l,[.86,.80,.76])
   shape([[.66,0],[.73,0],[.72,.14],[.66,.17]],[.90,.88,.84]);line([[.07,.09],[.08,.24],[.09,.40]],.008);for(const y of [.12,.15,.18,.21])line([[.05,y+.02],[.08,y],[.11,y+.02]],.004)
   shape([[.77,.02],[.88,.02],[.86,.12],[.78,.13],[.74,.08]],[.27,.28,.31]);shape([[.30,.86],[.36,.76],[.46,.75],[.46,.88],[.42,.95],[.34,.92]],[.27,.28,.31]);shape([[.66,.56],[.76,.52],[.82,.60],[.74,.66]],[.30,.31,.34]);shape([[.70,.86],[.80,.82],[.86,.92],[.72,.97]],[.38,.42,.46])
   shape([[.44,.24],[.56,.22],[.60,.32],[.54,.42],[.42,.42],[.42,.32]],[.84,.76,.90]);shape([[.50,.14],[.55,.13],[.60,.17],[.58,.23],[.52,.23]],[.94,.86,.82]);shape([[.48,.17],[.52,.11],[.61,.12],[.62,.20],[.58,.15],[.51,.15]],[.93,.60,.16],.004)
   shape([[.42,.42],[.56,.40],[.66,.42],[.66,.58],[.60,.58],[.58,.47],[.50,.52],[.42,.70],[.36,.72],[.40,.56]],[.92,.88,.78])
   shape([[.30,.54],[.33,.50],[.38,.56],[.36,.66],[.30,.66]],[.82,.85,.94]);shape([[.30,.55],[.33,.48],[.37,.52],[.34,.56]],[.93,.60,.18],.004);shape([[.09,.32],[.13,.44],[.14,.68],[.09,.68]],[.93,.70,.28])
   for(const l of [[[.0,.40],[.10,.42],[.20,.55],[.30,.72],[.26,.84],[.10,.90]],[[.24,.70],[.44,.66],[.62,.58]],[[.62,.30],[.72,.26],[.80,.20],[.92,.16]],[[.70,.34],[.84,.30],[.98,.34]],[[.80,.40],[.90,.48],[.98,.44]],[[.60,.72],[.70,.70],[.78,.78],[.92,.72]],[[.50,.80],[.60,.78],[.60,.90],[.52,.96]],[[.84,.62],[.88,.76],[.96,.88]]])line(l)
   for(const [x,y]of [[.78,.36],[.40,.70],[.62,.68]])shape([[x,y],[x+.10,y-.05],[x+.11,y-.02],[x+.02,y+.04]],[.95,.70,.20],.004)
  })
  // 雨の草地と、桃色の袖・黄色い腰布の人物。
  frame(579.2,1.42,.50,2.18,({fill,line,shape})=>{
   fill([[0,0],[1,0],[1,.74],[.62,.58],[.40,.62],[0,.62]],[[.56,.72,.42],[.55,.76,.46],[.40,.66,.32],[.94,.95,.90],[.96,.96,.93],[.93,.95,.91]]);fill([[.40,.62],[.62,.58],[1,.76],[1,1],[0,1],[0,.62]],[[.92,.92,.94],[.86,.88,.93],[.55,.62,.84],[.24,.36,.78],[.22,.34,.80],[.88,.90,.94]])
   for(let i=0;i<70;i++){const x=rnd(),y=rnd()*.56;line([[x,y],[x-.03,y+.035]],.004,[.40,.52,.62])}
   shape([[.38,.05],[.52,.03],[.60,.09],[.52,.13],[.42,.11]],[.86,.72,.60]);shape([[.80,.62],[.88,.60],[.92,.65],[.84,.68]],[.80,.66,.50])
   shape([[0,.18],[.30,.22],[.46,.34],[.38,.42],[.20,.44],[0,.46]],[.93,.60,.68]);shape([[0,.52],[.34,.60],[.36,.64],[.20,.72],[0,.70]],[.95,.90,.36]);shape([[.06,.68],[.38,.62],[.56,.74],[.74,.96],[.50,1],[.34,.80],[.18,1],[0,1],[0,.72]],[.62,.70,.90])
   line([[.56,.60],[.80,.68],[1,.78]],.014,[.88,.87,.78]);for(const [x,y]of [[.56,.20],[.66,.14],[.60,.50],[.90,.44],[.72,.10]]){line([[x,y],[x-.02,y+.07]],.004,[.35,.55,.25]);shape([[x-.012,y],[x,y-.014],[x+.012,y],[x,y+.012]],[.95,.82,.15],0)}
  })
  // 奥の黄緑の絵。正面からの鮮明な写真がないため、斜めに見えた色の位置だけを置く。
  frame(531.5,1.2,.52,2.14,({fill})=>{fill([[0,0],[1,0],[1,1],[0,1]],[[.95,.93,.62],[.98,.97,.80],[.86,.92,.72],[.42,.62,.30]]);fill([[.2,.05],[.5,.05],[.45,.32],[.25,.32]],[.97,.89,.18]);fill([[0,.72],[.3,.6],[.6,.74],[.8,1],[0,1]],[[.40,.60,.28],[.80,.72,.60],[.62,.74,.44],[.30,.52,.26],[.24,.44,.22]])})
  // 南西の端の小さな丸い空の絵。
  {const f=589.94,a=(f+17)*RAD,n=[-Math.cos(a),0,-Math.sin(a)],o=[Math.sin(a),0,-Math.cos(a)],c=ring(f,9.05,level(f)+1.42),q=(s,h,d)=>[c[0]+o[0]*s+n[0]*d,c[1]+h,c[2]+o[2]*s+n[2]*d]
   art.face([q(-.30,-.38,.03),q(.30,-.38,.03),q(.30,.38,.03),q(-.30,.38,.03)],[.12,.12,.13],K.plain)
   const N=24;for(let k=0;k<N;k++){const e=(j,s,d)=>q(.27*s*Math.cos(j*2*Math.PI/N),.35*s*Math.sin(j*2*Math.PI/N),d);art.face([q(0,0,.034),e(k,.6,.034),e(k+1,.6,.034)],[[.90,.92,.92],[.62,.76,.86],[.62,.76,.86]],K.plain);art.face([e(k,.6,.034),e(k,1,.034),e(k+1,1,.034),e(k+1,.6,.034)],[[.62,.76,.86],[.88,.72,.52],[.88,.72,.52],[.62,.76,.86]],K.plain)}
  }
 }

 // 5. 上階の壁、黄色い頭の人（竣工写真50番の左上）。
 {const p=panel(936,8.12),q=l=>l.map(([x,y])=>[(x-375)/210,.35+(545-y)/160])
  p.blob(q([[356,300],[372,280],[392,282],[402,308],[394,328],[372,326]]),[.93,.85,.25],.010)
  p.fill(smooth(q([[352,340],[396,340],[424,390],[426,552],[404,550],[384,440],[352,470],[334,520],[326,480],[340,410]]),.06,true),[.93,.74,.78])
  for(const l of [[[352,340],[330,290],[300,238],[296,262],[322,320],[344,372]],[[396,340],[414,320],[428,300]],[[344,372],[338,440],[326,500],[334,524]],[[420,380],[426,460],[428,552]],[[372,440],[356,470],[346,526]],[[384,440],[398,500],[404,550]],[[350,350],[376,362],[404,350]]])p.curve(q(l),.011)
  for(let i=0;i<20;i++){const x=334+rnd()*90,y=330+rnd()*100;p.line(q([[x,y],[x+8,y+9]]),.007)}
  for(let i=0;i<14;i++){const c=q([[364+rnd()*30,288+rnd()*34]])[0];p.line([c,[c[0]+.012,c[1]+.004]],.008)}
 }
}

// 写真で読めた語だけを組み直した印刷面。
export function printSheet(ring,mobile){
 if(typeof document==='undefined')return null
 const cv=document.createElement('canvas'),W=cv.width=mobile?1024:2048,H=cv.height=mobile?1024:2048,g=pen(cv.getContext('2d'),letters),s=W/2048
 g.scale(s,s);g.fillStyle='#fff';g.fillRect(0,0,2048,2048)
 const sans='"Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
 const text=(t,x,y,px,c,o={})=>{g.font=`${o.w||600} ${px}px ${sans}`;g.fillStyle=c;g.textAlign=o.a||'left';g.textBaseline='alphabetic';const m=g.measureText(t).width,k=o.max&&m>o.max?o.max/m:(o.sx||1);g.save();g.translate(x,y);g.scale(k,1);g.fillText(t,0,0);g.restore()}
 const area=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 // 表示器 0,0 1024x150 / 0,160
 area(0,0,1024,150,'#5b686b');text('hey!',560,108,104,'#dfe7ea',{w:500})
 area(0,160,1024,150,'#6d7676');text('GE CAT HA',330,274,116,'#a9b3b4',{w:500,sx:1.06})
 // 屋上の案内板 0,330 800x1080
 {const X=0,Y=330;area(X,Y,800,1080,'#eceff3');g.save();g.translate(X,Y)
  text('フロアガイド',400,62,34,'#2c2e33',{a:'center'});text('Floor Guide',400,92,26,'#5b5e65',{a:'center',w:500})
  const oval=(x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
  oval(236,186,104,60,'#d8c7a0',.2);oval(246,164,54,30,'#d5232f',.15);oval(242,352,66,54,'#e5ba55',.1);oval(180,320,20,12,'#e5ba55')
  g.lineWidth=20;g.strokeStyle='#d02637';for(const [a,b,y]of [[92,56,520],[70,40,524],[86,50,538]]){g.beginPath();g.ellipse(236,y,a,b,.08,0,7);g.stroke()}
  g.fillStyle='#ddd3c8';g.beginPath();g.moveTo(46,690);g.lineTo(150,628);g.lineTo(372,728);g.lineTo(226,806);g.closePath();g.fill();oval(188,696,72,42,'#1f5fa8',.05);g.lineWidth=15;g.strokeStyle='#d02637';g.beginPath();g.ellipse(180,694,84,52,.1,2.2,5.6);g.stroke()
  // 番号付きの一覧と色分け。会期中の来場写真で読める全文。
  const no=(i,x,y)=>{g.lineWidth=1.3;g.strokeStyle='#33363c';g.beginPath();g.arc(x+8,y-6,8.5,0,7);g.stroke();text(String(i+1),x+8,y-1.5,13,'#33363c',{a:'center',w:500})}
  ;['展示順路','帰路・出口階段','レストラン','CTPラウンジエレベーター','ギフトショップ','大末ホール','屋上テラス','CTPラウンジ'].forEach((t,i)=>{no(i,484,160+i*24.4);text(t,512,160+i*24.4,18,'#33363c',{w:500,max:236})})
  ;['Exhibition Direction','Exhibition End - Exit Stairs','Restaurant','CTP Lounge Lift','Giftshop','Daisue Hall Stairs','Rooftop Terrace','CTP Lounge'].forEach((t,i)=>{no(i,484,408+i*24.4);text(t,512,408+i*24.4,18,'#33363c',{w:500,max:250})})
  ;[['#d02637','展示順路 / 屋上テラス','Exhibition/Teracce'],['#e5ba55','大末ホール','Daisue Hall'],['#e7cfa6','CTPラウンジ','CTP Lounge'],['#1f5fa8','レストラン','Restaurant']].forEach(([c,t,u],i)=>{oval(514,640+i*50,8.5,8.5,c);text(t,536,645+i*50,18,'#33363c',{w:500,max:214});text(u,536,665+i*50,16,'#33363c',{w:500})})
  const arrow=(x,y,c)=>{g.strokeStyle=c;g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(x+46,y-34);g.lineTo(x+8,y);g.moveTo(x,y-34);g.lineTo(x+6,y+2);g.lineTo(x+46,y+4);g.stroke()}
  arrow(44,896,'#1f5fa8');arrow(390,896,'#d63640');arrow(44,1000,'#e9b52a');arrow(390,1000,'#1f5fa8')
  text('レストラン',142,892,31,'#26282c');text('Restaurant',146,922,21,'#5b5e65',{w:500});text('帰路・出口階段',490,892,31,'#26282c',{max:226});text('Exhibition End - Exit Stairs',490,922,21,'#5b5e65',{w:500,max:250})
  text('大末ホール',142,1002,31,'#26282c');text('Daisue Hall',146,1032,21,'#5b5e65',{w:500});text('ギフトショップ',490,1002,31,'#26282c');text('Giftshop',490,1032,21,'#5b5e65',{w:500});g.restore()}
 // 食堂の掛け幕 820,330 各 560x720
 {area(820,330,560,720,'#c8bfb4');text('TASTE THE',900,566,84,'#1b1c1f',{w:800,max:400});text('ORIGINAL',900,658,84,'#1b1c1f',{w:800,max:400});text('PILSNER',900,750,84,'#1b1c1f',{w:800,max:400})
  area(1400,330,560,720,'#c8bfb4');text('ピルスナー',1480,560,72,'#1b1c1f',{w:800});text('の『元祖』',1480,654,72,'#1b1c1f',{w:800,max:380});text('を味わおう!',1480,748,72,'#1b1c1f',{w:800,max:400})
  area(820,1070,1140,340,'#15211d');g.fillStyle='#7c2320';g.beginPath();g.arc(1200,1160,56,0,7);g.fill();g.font=`italic 700 150px Georgia,"Times New Roman",serif`;g.fillStyle='#d9d8cf';g.textAlign='center';g.fillText('Pilsner Urquell',1390,1310,1060);g.fillRect(1010,1338,740,9)}
 // 彫像の題箋 0,1430 700x260
 area(0,1430,760,300,'#e2e3e1');text('Alfons Mucha',40,1500,52,'#17181b',{w:700});text('Nude on a Rock',40,1566,52,'#17181b',{w:700});text('1898–1899, Bronze',40,1632,52,'#17181b',{w:700});text('Courtesy',40,1698,52,'#17181b',{w:700})
 // ラウンジの戸口の印、台車の正面、二つの品書き。料理や人物の写真、細かな価格表は写さない。
 {const round=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()}
  const beer=(cx,y,px,ink)=>{g.fillStyle='#c0202c';g.beginPath();g.arc(cx-px*.95,y-px*1.05,px*.44,0,7);g.fill();g.font=`italic 700 ${px}px Georgia,"Times New Roman",serif`;g.fillStyle=ink;g.textAlign='center';g.textBaseline='alphabetic';g.fillText('Pilsner Urquell',cx,y);g.fillRect(cx-px*2.7,y+px*.24,px*5.2,px*.07)}
  area(1040,0,150,150,'#d5202b');text('ctp',1115,94,62,'#fff',{a:'center',w:700})
  area(1210,0,410,328,'#ece7d4');beer(1415,205,44,'#1e4a38')
  // 出口階段の踊り場の扉の上
  area(1040,160,160,120,'#f3f2ee');text('BREWING',1120,190,24,'#6b625c',{a:'center',w:500});area(1040,236,160,44,'#6a5650');for(let i=0;i<3;i++)area(1066+i*6,202+i*9,108-i*12,3,'#a39b94')
  // 03_022 の立て札
  {const X=1640,Y=0;area(X,Y,240,324,'#eef1f4');const c=X+120
   text('Czech dumplings stuffed with',c,Y+26,13,'#4b5058',{a:'center'});text('shredded roast duck and red',c,Y+42,13,'#4b5058',{a:'center'});text('cabbage',c,Y+58,13,'#4b5058',{a:'center'})
   text('鴨のローストを詰めたクネドリーキ',c,Y+84,11,'#d2604f',{a:'center',w:500,max:200});text('(ダンプリング)と紫キャベツ',c,Y+98,11,'#d2604f',{a:'center',w:500,max:180})
   text('2200,-',X+62,Y+146,16,'#d2503f',{a:'center'});g.fillStyle='#d99a50';g.beginPath();g.moveTo(X+138,Y+130);g.lineTo(X+168,Y+104);g.lineTo(X+204,Y+128);g.lineTo(X+196,Y+176);g.lineTo(X+150,Y+178);g.fill()
   beer(X+72,Y+206,12,'#1e4a38');text('ピルスナーウルケル',X+72,Y+226,10,'#d2604f',{a:'center',w:500});text('BEER',X+172,Y+200,16,'#33373e',{a:'center'});text('ビール',X+172,Y+214,11,'#d2604f',{a:'center',w:500});text('1450,-',X+172,Y+232,15,'#d2503f',{a:'center'})
   g.fillStyle='#d9932c';g.beginPath();g.moveTo(X+48,Y+250);g.lineTo(X+100,Y+250);g.lineTo(X+93,Y+306);g.lineTo(X+55,Y+306);g.fill();area(X+47,Y+240,54,12,'#f7f3e4');text('Hladinka',X+168,Y+272,13,'#4b5058',{a:'center',w:500});text('ハラディンカ',X+168,Y+290,12,'#d2604f',{a:'center',w:500})}
  // 03_023 の大きな品書き。見出しだけを組む。
  {const X=800,Y=1425,ink='#26272a',band=(x,y,w,n)=>{g.fillStyle='#a5a498';for(let i=0;i<n;i++)g.fillRect(x,y+i*9,w*(.68+.3*Math.abs(Math.sin(i*2.7+x))),2.4)}
   area(X,Y,820,623,'#e4e2d6');area(X+252,Y+12,4,600,'#b9b6a6')
   text('EXPO VIEW BAR AND',X+20,Y+42,30,ink,{w:800,max:218});text('TERRACE RESTAURANT',X+20,Y+74,30,ink,{w:800,max:218});text('CTP LOUNGE',X+20,Y+124,28,ink,{w:800,max:140});g.font='italic 500 28px Georgia,serif';g.fillStyle=ink;g.textAlign='left';g.fillText('Drinks',X+170,Y+124)
   ;[['SIGNATURE',2],['CZECH BASE DRINKS',5],['SPIRITS',7],['SPIRITS - CZECHIA',5],['JAPAN BASE DRINK - HIGHBALL',3],['NON ALCOHOLIC DRINKS',3],['HOT DRINKS',3]].reduce((y,[t,n])=>{text(t,X+20,y,13,ink,{w:800});band(X+20,y+8,190,n);return y+n*9+30},Y+154)
   text('ORIGINAL DUMPLINGS & CZECH SPECIALS',X+272,Y+40,28,ink,{w:800,max:400});text('TRADITIONAL CZECH SWEET',X+272,Y+264,26,ink,{w:800,max:268})
   const plate=(x,y)=>{g.fillStyle='#f6f5f0';g.beginPath();g.ellipse(X+x,Y+y,36,30,0,0,7);g.fill();g.lineWidth=2;g.strokeStyle='#c9c6ba';g.stroke()}
   for(const y of [100,184])for(const x of [316,500,684]){plate(x,y);band(X+x+44,Y+y-18,84,4)}
   for(const x of [312,452]){plate(x,322);band(X+x+42,Y+304,54,4)}
   area(X+576,Y+240,230,122,'#4a3a26');text('SET MENU',X+592,Y+276,28,'#ece6d4',{w:800})
   text('BEER',X+272,Y+412,32,ink,{w:800});text('1 850,-',X+344,Y+412,20,'#b5532c',{w:800,max:66});text('ビール',X+414,Y+410,12,'#b5532c',{max:38});beer(X+345,Y+570,20,'#1e4a38')
   for(const x of [286,336,386]){area(X+x,Y+446,34,52,'#b9552a');area(X+x,Y+438,34,10,'#f3efe2')}
   text('WINE',X+470,Y+412,30,ink,{w:800});band(X+470,Y+436,100,3);text('SOFT DRINKS',X+620,Y+412,28,ink,{w:800,max:130});text('900,-',X+758,Y+412,20,'#b5532c',{w:800,max:50});band(X+620,Y+436,80,6);band(X+716,Y+436,76,6)
   text('DALLMAYR COFFEE',X+470,Y+530,24,ink,{w:800,max:190});text('& AMADEUS ICE TEA',X+470,Y+556,24,ink,{w:800,max:190});band(X+680,Y+516,110,5)}
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.NoColorSpace;map.anisotropy=8;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
 return {texture:map,geometry:printGeometry(ring)}
}
export function printGeometry(ring){
 const pos=[],uv=[],col=[],nor=[],ix=[]
 // 四隅は左下・右下・右上・左上。原稿は左上が原点。
 const add=(p,[x,y,w,h],paper)=>{
  const j=pos.length/3
  p.forEach(v=>pos.push(...v));uv.push(x/2048,1-(y+h)/2048,(x+w)/2048,1-(y+h)/2048,(x+w)/2048,1-y/2048,x/2048,1-y/2048)
  for(let i=0;i<4;i++){col.push(paper,1,1);nor.push(0,1,0)}
  ix.push(j,j+1,j+2,j,j+2,j+3)
 }
 // 壁へ向かって右ほど通し角は小さい。長い面は折れ目を避けて細く分ける。
 const curved=(f0,r,x0,x1,h0,h1,rect,paper,lev)=>{
  const turn=x=>f0-x/r*DEG,cuts=[x0,x1]
  for(let n=Math.ceil(Math.min(turn(x0),turn(x1))/10);n*10<Math.max(turn(x0),turn(x1));n++)cuts.push((f0-n*10)*r/DEG)
  cuts.sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){const a=cuts[i-1],b=cuts[i],q=(x,h)=>ring(turn(x),r,lev(turn(x))+h),u=(a-x0)/(x1-x0),v=(b-x0)/(x1-x0);if(b-a<1e-4)continue
   add([q(a,h0),q(b,h0),q(b,h1),q(a,h1)],[rect[0]+rect[2]*u,rect[1],rect[2]*(v-u),rect[3]],paper)}
 }
 curved(264.34,CORE+.071,.02,6.31*CORE/DEG-.02,1.518,1.747,[0,0,1024,150],0,printLevel)
 curved(381.9,CORE+.071,.02,6.56*CORE/DEG-.02,1.378,1.612,[0,160,1024,150],0,printLevel)
 return finish()
 function finish(){
  // 屋上の案内板。壁の内側から中心へ向く。
  inward(-50.5,7.40,.74,1.0,2.0,[0,330,800,1080],11)
  // 食堂の西の壁。左から順に掛かる幕。
  inward(272,7.48,1.02,1.12,2.42,[820,1070,1140,340],.02,.34);inward(292,7.48,1.0,1.12,2.42,[1400,330,560,720],.02);inward(301,7.48,1.0,1.12,2.42,[820,330,560,720],.02)
  // 題箋は台の外周側の面に付く。
  {const f=962,o=ring(f,10.62+.274,printLevel(f)),a=(f+17)*RAD,u=[-Math.cos(a),0,-Math.sin(a)],q=(x,h)=>[o[0]+u[0]*x,o[1]+h,o[2]+u[2]*x];add([q(-.22,.80),q(0,.80),q(0,.887),q(-.22,.887)],[0,1430,760,300],1)}
  // ラウンジの戸口。開いた扉の印、台車の正面、二つの立て札。
  const push=(p,...d)=>d.reduce((q,e)=>q.map((v,i)=>v+e[i]),p),turn=(g,d)=>{const a=(g+17)*RAD;return [Math.cos(a)*d,0,Math.sin(a)*d]},away=(g,d)=>{const a=(g+17)*RAD;return [Math.sin(a)*d,0,-Math.cos(a)*d]}
  {const r=loungeDoor[0]+.02,q=(d,h)=>push(point(endWall(r),r,loungeLevel(128.5)+h),turn(128.5,-.05-d),away(128.5,-.012));add([q(.60,1.30),q(.27,1.30),q(.27,1.63),q(.60,1.63)],[1040,0,150,150],1)}
  {const [g,r]=cart,c=point(g,r,loungeLevel(g)),q=(a,h)=>push(c,away(g,a),turn(g,-.306),[0,h,0]);add([q(.49,.12),q(-.49,.12),q(-.49,.90),q(.49,.90)],[1210,0,410,328],1)}
  for(const [name,rect]of [['menu',[1640,0,240,324]],['big',[800,1425,820,623]]]){const {p,x,n,w,h,lo,lean}=boardFace(name),q=(a,b)=>push(p,x.map(v=>v*a),[0,lo+b*h,0],n.map(v=>v*(.008-b*lean)));add([q(w,0),q(-w,0),q(-w,1),q(w,1)],rect,1)}
  {const f=35,r=9.585,q=(d,h)=>push(point(f,r,4.6+h),turn(f,d));add([q(-.45,1.78),q(.45,1.78),q(.45,2.42),q(-.45,2.42)],[1040,160,160,120],1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeBoundingSphere();return g
 }
 function inward(f,r,w,h0,h1,rect,base,scale){
  const c=ring(f,r,base),a=(f+17)*RAD,u=[Math.cos(a),0,Math.sin(a)],k=w/2,H=scale?h0+(h1-h0)*scale+.34:h1,lo=scale?H-(w*rect[3]/rect[2]):h0
  const q=(x,h)=>[c[0]+u[0]*x,c[1]+h,c[2]+u[2]*x]
  add([q(-k,lo),q(k,lo),q(k,H),q(-k,H)],rect,1)
 }
}
