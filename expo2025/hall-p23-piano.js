// P23 第1室。円い舞台の自動演奏ピアノと、その真上の水晶の吊灯。寸法は会期写真の縦横比と標準的な三脚型の鍵盤高から求めた。
import {stage,FLOOR,route,within} from './hall-p23-plan.js'
const pi=Math.PI,BLACK=[.02,.02,.022],BRASS=[.72,.48,.17],GOLD=[.5,.35,.15]
const base=FLOOR+stage.h,A=96*pi/180,SHIFT=.3
// 尾は前室の側、鍵盤と椅子は第2室の側。二枚の写真の脚と舞台の縁を同時に合わせた向き。
const at=(x,y,z)=>[stage.u+(x+SHIFT)*Math.cos(A)-z*Math.sin(A),base+y,stage.v+(x+SHIFT)*Math.sin(A)+z*Math.cos(A)]
const dir=(x,y,z)=>[x*Math.cos(A)-z*Math.sin(A),y,x*Math.sin(A)+z*Math.cos(A)]
// 奥行方向 x は鍵盤から尾へ、z は低音側から高音側へ。
const outline=[[-.85,-.76],[.62,-.76],[.88,-.73],[1.05,-.64],[1.14,-.5],[1.14,-.34],[1.05,-.18],[.88,-.04],[.62,.1],[.36,.25],[.14,.42],[-.04,.6],[-.2,.72],[-.38,.76],[-.85,.76]]
export function clip(subject,convex){
 let out=subject
 for(let i=0;i<convex.length&&out.length;i++){
  const [a,b]=convex[i],[c,d]=convex[(i+1)%convex.length],side=p=>(c-a)*(p[1]-b)-(d-b)*(p[0]-a)
  const list=out;out=[]
  for(let j=0;j<list.length;j++){
   const p=list[j],q=list[(j+1)%list.length],m=side(p),n=side(q)
   if(m>=0)out.push(p)
   if(m>=0!==n>=0){const t=m/(m-n);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}
  }
 }
 return out
}
export function platform(solid){
 solid.in('第1室')
 const n=64,p=(r,i)=>[stage.u+r*Math.cos(i*2*pi/n),stage.v+r*Math.sin(i*2*pi/n)]
 const circle=Array.from({length:n},(_,i)=>p(stage.r-.13,i))
 // 杉綾の寄木。板ごとに色を少し変え、円の縁で切る。
 // 板は長さが幅の五倍。横板と縦板の二枚を斜めの格子で繰り返すと隙間なく並ぶ。
 const w=.094,l=w*5,k=Math.SQRT1_2
 for(let i=-32;i<33;i++)for(let j=-5;j<6;j++)for(const s of [0,1]){
  const x=i*w+j*l,y=i*w-j*l,[a,b,c,d]=s?[x,y+w,w,l]:[x,y,l,w]
  if(Math.hypot(a+c/2,b+d/2)>stage.r+.3)continue
  const e=.0009,board=[[a+e,b+e],[a+c-e,b+e],[a+c-e,b+d-e],[a+e,b+d-e]].map(([m,n])=>[stage.u+(m-n)*k,stage.v+(m+n)*k])
  const cut=clip(board,circle)
  if(cut.length<3)continue
  const t=((i*37+j*91+s*53)%17+17)%17/17
  solid.plate(cut,base+.001,[.265+.075*t+.035*s,.178+.052*t+.023*s,.09+.028*t+.012*s],{gloss:.18})
 }
 solid.plate(circle,base-.001,[.1,.06,.03])
 // 赤い輪は青い壁の手前で止める。
 const reach=i=>{let r=2.2;while(r>1.935&&!within(...p(r+.03,i),route))r-=.02;return r}
 for(let i=0;i<n;i++){
  const a=[p(stage.r-.13,i),p(stage.r-.13,i+1)],b=[p(stage.r,i),p(stage.r,i+1)],m=(i+.5)*2*pi/n,e=[Math.cos(m),0,Math.sin(m)]
  const P=(q,y)=>[q[0],y,q[1]]
  solid.quad([P(a[0],base),P(a[1],base),P(b[1],base),P(b[0],base)],[0,1,0],BLACK,{gloss:.4})
  solid.quad([P(b[0],.13),P(b[1],.13),P(b[1],base),P(b[0],base)],e,BLACK,{gloss:.4})
  // 段の下から床へ漏れる橙の光と、外側の赤い輪。
  const c=[p(stage.r-.09,i),p(stage.r-.09,i+1)],d=[p(stage.r+.18,i),p(stage.r+.18,i+1)],f=[p(reach(i),i),p(reach(i+1),i+1)]
  solid.quad([P(c[0],FLOOR),P(c[1],FLOOR),P(c[1],.13),P(c[0],.13)],e,[1.5,.78,.16],{glow:1})
  solid.quad([P(c[0],FLOOR+.004),P(c[1],FLOOR+.004),P(d[1],FLOOR+.004),P(d[0],FLOOR+.004)],[0,1,0],[[1.35,.6,.11],[1.35,.6,.11],[.62,.1,.04],[.62,.1,.04]],{glow:1})
  solid.quad([P(d[0],FLOOR+.004),P(d[1],FLOOR+.004),P(f[1],FLOOR+.004),P(f[0],FLOOR+.004)],[0,1,0],[[.62,.1,.04],[.62,.1,.04],[.38,.035,.03],[.38,.035,.03]],{glow:1})
 }
 // 支柱と、二本の間で緩くたるむ綱。
 const posts=10,top=base+.45
 for(let i=0;i<posts;i++){
  const a=i*2*pi/posts,b=(i+1)*2*pi/posts,m=[stage.u+1.67*Math.cos(a),0,stage.v+1.67*Math.sin(a)]
  solid.rod([m[0],base,m[2]],[m[0],top,m[2]],.016,BLACK,{n:8,gloss:.5})
  solid.rod([m[0],base,m[2]],[m[0],base+.018,m[2]],.04,BLACK,{n:10})
  solid.rod([m[0],top,m[2]],[m[0],top+.03,m[2]],.024,BLACK,{n:8,r2:.012})
  let last
  for(let j=0;j<=10;j++){
   const t=j/10,q=a+(b-a)*t,y=top-.02-.62*t*(1-t),g=[stage.u+1.67*Math.cos(q),y,stage.v+1.67*Math.sin(q)]
   if(last)solid.rod(last,g,.011,BLACK,{n:5,caps:false})
   last=g
  }
 }
}
export function piano(solid,ink,image,art){
 for(const k of [solid,ink,image])k.in('第1室')
 const flat=(poly,y0,h)=>solid.slab(poly,(x,z,t)=>at(x,y0+t,z),h,BLACK,{gloss:.9})
 flat(outline,.66,.2)
 // 響板の上の縁は中空にし、赤い内張り、金色の鉄骨、弦を見せる。
 const inner=outline.map(([x,z])=>[-.02+(x+.02)*.958,-.02+(z+.02)*.945])
 for(let i=0;i<outline.length;i++){
  const j=(i+1)%outline.length,[a,b,c,d]=[outline[i],outline[j],inner[j],inner[i]]
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=dir((b[1]-a[1])/l,0,-(b[0]-a[0])/l)
  solid.quad([at(a[0],.86,a[1]),at(b[0],.86,b[1]),at(b[0],1,b[1]),at(a[0],1,a[1])],n,BLACK,{gloss:.9})
  solid.quad([at(d[0],.86,d[1]),at(c[0],.86,c[1]),at(c[0],1,c[1]),at(d[0],1,d[1])],n.map(v=>-v),[.52,.035,.03])
  solid.quad([at(a[0],1,a[1]),at(b[0],1,b[1]),at(c[0],1,c[1]),at(d[0],1,d[1])],[0,1,0],BLACK,{gloss:.7})
 }
 solid.slab(inner,(x,z,t)=>at(x,.862+t,z),.012,[.62,.16,.05],{gloss:.4})
 for(const [m,n] of [[[-.5,-.66],[.98,-.52]],[[-.5,-.2],[.9,-.3]],[[-.5,.22],[.42,.12]],[[-.5,.62],[-.24,.6]]])solid.rod(at(m[0],.9,m[1]),at(n[0],.9,n[1]),.018,GOLD,{n:6,gloss:.4})
 for(let i=0;i<34;i++){
  // 側板の内側で終わる長さ。曲がった高音側へ弦を突き出さない。
  const z=-.66+i*.039
  let end=-.32
  for(let j=0;j<inner.length;j++){const [a,b]=inner[j],[c,d]=inner[(j+1)%inner.length];if((b>z)!==(d>z))end=Math.max(end,a+(z-b)*(c-a)/(d-b)-.06)}
  solid.rod(at(-.5,.888,z),at(end,.888,z),.0022,[.84,.72,.5],{n:3,caps:false})
 }
 // 低音側を軸に開く屋根。裏に大波、表に黒漆。
 const T0=42*pi/180,lift=(x,z,t)=>{const d=z+.78;return at(x,1.004+d*Math.sin(T0)+t*Math.cos(T0),-.78+d*Math.cos(T0)-t*Math.sin(T0))}
 const roof=outline.map(([x,z])=>[x<-.8?-.62:x*1.012,z<0?Math.max(-.775,z*1.012):z*1.012])
 solid.slab(roof,lift,.024,BLACK,{gloss:.9})
 const r=art.pick.浪裏,n=dir(0,-Math.cos(T0),Math.sin(T0)),uv=([x,z])=>[r[0]+(r[2]-r[0])*(x+.63)/1.79,r[1]+(r[3]-r[1])*(z+.785)/1.56]
 // 絵の面は屋根の縁だけ黒く残す。扇形に割れる凹形なので同じ外周を三角形へ分ける。
 image.slab(roof.map(([x,z])=>[.25+(x-.25)*.975,-.01+(z+.01)*.97]),(x,z,t)=>lift(x,z,-.004-t),.0004,[.94,.66,.33],{glow:1,faceUV:(x,z)=>uv([x,z])})
 solid.slab([[-.92,-.775],[-.63,-.775],[-.63,.77],[-.92,.77]],(x,z,t)=>{const p=.3,d=(-.63-x);return lift(-.63+d*Math.cos(p),z,.03+d*Math.sin(p)+t)},.018,BLACK,{gloss:.9})
 solid.rod(at(-.24,1,.66),lift(-.2,.5,0),.011,BRASS,{n:7,gloss:.6})
 // 鍵盤の棚、両袖、鍵盤蓋、譜面台。
 const slabX=(x0,x1,y0,y1,z0,z1,c,o={})=>{
  const q=(x,y,z)=>at(x,y,z)
  for(const [ps,m] of [
   [[[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],[-1,0,0]],[[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],[1,0,0]],
   [[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[0,0,-1]],[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1]],
   [[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,0]],[[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0]]])solid.quad(ps.map(p=>q(...p)),dir(...m),c,o)
 }
 slabX(-1.17,-.85,.62,.69,-.76,.76,BLACK,{gloss:.8})
 for(const s of [-1,1])slabX(-1.15,-.85,.69,.82,s>0?.65:-.76,s>0?.76:-.65,BLACK,{gloss:.9})
 slabX(-.9,-.85,.72,.92,-.65,.65,BLACK,{gloss:.9})
 for(const s of [-.4,0,.4])slabX(-.71,-.69,1,1.04,s-.02,s+.02,BRASS)
 const deskMap=(x,z)=>at(-.7+z*.3,1.02+z,x)
 solid.quad([deskMap(-.5,0),deskMap(.5,0),deskMap(.5,.27),deskMap(-.5,.27)],dir(-.96,.28,0),BLACK,{gloss:.6})
 const plate=(key,w,h,map,m,c)=>{const e=art.rect[key];ink.quad([map(-w/2,0),map(w/2,0),map(w/2,h),map(-w/2,h)],m,c,{t:[[e[0],e[1]],[e[2],e[1]],[e[2],e[3]],[e[0],e[3]]],glow:1})}
 const shape=(key,h)=>[art.size[key][0]/art.size[key][1]*h,h]
 plate('落款',...shape('落款',.105),(x,y)=>{const p=deskMap(x,.08+y),d=dir(-.004,.001,0);return p.map((v,i)=>v+d[i])},dir(-1,0,0),[.95,.12,.08])
 plate('銘',...shape('銘',.075),(x,y)=>at(-.904,.845+y,x),dir(-1,0,0),[1.05,.75,.32])
 plate('銘',...shape('銘',.13),(x,y)=>at(-.6+x,.72+y,.764),dir(0,0,1),[1.05,.75,.32])
 // 88鍵。沈む鍵だけを別の面に分ける。
 const white=1.222/52,sets=[[],[]]
 let count=0
 for(let i=0;i<88;i++){
  const p=(i+9)%12,black=[1,3,6,8,10].includes(p)
  const place=black?count:count+.5
  const key=(target,y=0)=>{
   const k=target||solid
   const z=-.611+place*white,x0=black?-1.03:-1.125,h=black?.732:.72,b=black?.0055:white/2-.0006
   const c=black?[.025,.025,.028]:[.8,.78,.72]
   const P=(x,yy,zz)=>at(x,yy+y,zz)
   k.quad([P(x0,h,z-b),P(-.9,h,z-b),P(-.9,h,z+b),P(x0,h,z+b)],[0,1,0],c,{gloss:.3})
   k.quad([P(x0,.695,z-b),P(x0,h,z-b),P(x0,h,z+b),P(x0,.695,z+b)],dir(-1,0,0),c)
   for(const s of [-b,b])k.quad([P(x0,.695,z+s),P(-.9,.695,z+s),P(-.9,h,z+s),P(x0,h,z+s)],dir(0,0,Math.sign(s)),c)
  }
  const press=[39,43,46].includes(i)?0:[41,45,48,27].includes(i)?1:-1
  if(press<0)key();else sets[press].push(key)
  if(!black)count++
 }
 for(const [x,z] of [[-.68,-.6],[-.68,.6],[.8,-.5]]){
  solid.rod(at(x,.64,z),at(x,.12,z),.075,BLACK,{r2:.045,n:4,gloss:.8});solid.rod(at(x,.12,z),at(x,.07,z),.04,BRASS,{n:10,gloss:.5})
  solid.rod(at(x,.035,z-.022),at(x,.035,z+.022),.035,BRASS,{n:12,gloss:.5})
 }
 for(const s of [-.09,.09])solid.rod(at(-.62,.64,s),at(-.72,.13,s),.018,BLACK,{n:8,gloss:.7})
 slabX(-.82,-.66,.1,.14,-.17,.17,BLACK,{gloss:.7})
 for(const s of [-.09,0,.09])slabX(-.94,-.8,.09,.1,s-.018,s+.018,BRASS,{gloss:.5})
 // 釦留めの椅子。
 slabX(-1.86,-1.46,.36,.43,-.39,.39,BLACK,{gloss:.5})
 for(const x of [-1.81,-1.51])for(const z of [-.34,.34])solid.rod(at(x,.36,z),at(x,0,z),.028,BLACK,{n:4,r2:.02})
 const N=16,M=8,pad=(i,j)=>{
  const x=-1.86+.4*j/M,z=-.39+.78*i/N,e=Math.min(1,4*(j/M)*(1-j/M)*2.2)*Math.min(1,4*(i/N)*(1-i/N)*3),b=.5+.5*Math.cos(i*pi/2)*Math.cos(j*pi/2)
  return at(x,.435+.062*e-.016*b*e,z)
 }
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){
  const p=[pad(i,j),pad(i+1,j),pad(i+1,j+1),pad(i,j+1)],a=p[1].map((v,k)=>v-p[0][k]),b=p[3].map((v,k)=>v-p[0][k])
  let m=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const l=Math.hypot(...m)*(m[1]<0?-1:1);m=m.map(v=>v/l)
  solid.quad(p,m,[.55,.57,.56],{gloss:.2})
 }
 return sets
}
export function chandelier(solid){
 // 金具は灯の真横に置かれるため、室内とは別の弱い照明で形を出す。
 solid.in('吊灯')
 const C=(r,a,y)=>[stage.u+r*Math.cos(a),y,stage.v+r*Math.sin(a)],glow={glow:1}
 let q=23;const rnd=()=>(q=q*16807%2147483647)/2147483647
 function drop([x,y,z],s,k){
  s*=1.45
  // 光る粒を面ごとに変え、拡大しても点の円に戻らないよう八面体で置く。
  const a=rnd()*3,p=[[x,y+s*1.15,z],[x,y-s*1.75,z]],m=[0,1,2,3].map(i=>[x+s*.62*Math.cos(a+i*pi/2),y,z+s*.62*Math.sin(a+i*pi/2)])
  for(let i=0;i<4;i++)for(const e of p){const v=k*(.24+1.3*Math.pow(rnd(),2));solid.quad([e,m[i],m[(i+1)%4]],[0,1,0],[v,v*(.88+.08*rnd()),v*(.7+.2*rnd())],glow)}
 }
 const chain=(a,b,sag,n,s,k)=>{for(let i=0;i<=n;i++){const t=i/n;drop(a.map((v,j)=>v+(b[j]-v)*t-(j===1?sag*4*t*(1-t):0)),s*(.85+.3*(i%2)),k)}}
 solid.rod(C(0,0,4.74),C(0,0,3.75),.008,GOLD,{n:5});solid.rod(C(0,0,4.76),C(0,0,4.7),.075,GOLD,{n:14})
 for(const [y0,y1,a,b] of [[3.8,3.66,.015,.045],[3.66,3.5,.045,.02],[3.5,3.2,.02,.032],[3.2,2.98,.032,.06],[2.98,2.78,.06,.022],[2.78,2.5,.022,.05],[2.5,2.34,.05,.02],[2.34,2.26,.02,.01]])solid.rod(C(0,0,y0),C(0,0,y1),a,GOLD,{r2:b,n:12,gloss:.6})
 for(const [n,r,y,h] of [[16,.68,2.62,.21],[12,.48,2.93,.19],[8,.29,3.22,.16]])for(let i=0;i<n;i++){
  const a=(i+(n===12?.5:0))*2*pi/n,next=a+2*pi/n
  let last=C(.04,a,y+.04)
  for(let j=1;j<=7;j++){const t=j/7,p=C(.04+(r-.04)*t,a,y+.04-.19*Math.sin(t*pi*.86)+.1*t*t);solid.rod(last,p,.0065,GOLD,{n:5,caps:false,gloss:.5});last=p}
  solid.rod(last,[last[0],last[1]+.02,last[2]],.018,GOLD,{r2:.04,n:9})
  const c=[last[0],last[1]+.02,last[2]],e=[c[0],c[1]+h*.62,c[2]]
  solid.rod(c,e,.0105,[.92,.86,.72],{n:7,...glow});solid.rod(e,[e[0],e[1]+.052,e[2]],.0115,[2.3,1.62,.74],{r2:.001,n:6,...glow})
  // 腕の受皿から下がる粒、隣の腕へ渡る連なり、中心へ戻る連なり。
  for(let k=0;k<6;k++)drop(C(r+.045*Math.cos(k*pi/3),a+.045*Math.sin(k*pi/3)/r,last[1]-.03-.035*(k%2)),.0165,1.05)
  chain(C(r,a,last[1]-.02),C(r,next,last[1]-.02),.1,9,.0135,.95)
  chain(C(r,a,last[1]-.05),C(.07,a+.1,y-.26),.05,9,.0125,.9)
  chain(C(r*.96,a,last[1]+.03),C(.05,a,y+.34),.06,8,.0115,.85)
  drop(C(r,a,last[1]-.13),.024,1.15)
 }
 // 下の籠と、頂部で外へ開く冠。
 for(const [r,y,n,s] of [[.34,2.4,30,.018],[.27,2.33,26,.018],[.2,2.27,20,.018],[.13,2.22,14,.018],[.06,2.18,8,.018],[.12,3.5,16,.016],[.17,3.62,20,.016],[.2,3.7,22,.016],[.14,3.78,16,.014]])for(let i=0;i<n;i++)drop(C(r,i*2*pi/n+y,y-.025*(i%2)),s,1.05)
 for(let i=0;i<12;i++){const a=i*pi/6;let last=C(.03,a,3.86);for(let j=1;j<5;j++){const t=j/4,p=C(.03+.19*Math.sin(t*pi*.8),a,3.86-.2*t);solid.rod(last,p,.0045,GOLD,{n:4,caps:false});last=p}chain(C(.19,a,3.72),C(.04,a,3.36),.02,7,.012,.9)}
 drop(C(0,0,2.12),.04,1.2)
}
