// S08 ベルギー館の館内。入口から映像室、外周スロープ、2階展示、階段室、食堂と屋上への扉まで。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {world,level,P,COARSE,CURVED,CORNER3,ROOMS,CURTAINS,CURTAINS2,RAMP,HALF,STAIR,LANDING,DOOR3,PROPS,F1,F2,F3,hex,ramp} from './hall-s08-plan.js'
import {builder,sheet} from './hall-s08-build.js'
import {AREA,W,H,SIGN,SW,SH,drawScreens,drawSigns} from './hall-s08-art.js'
import {openHeart,carve} from './hall-s08-open.js'

const TOP=3.6,CEIL=4.08
const mid=(p,q,t=.5)=>p.map((v,i)=>v+(q[i]-v)*t)
const rnd=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647
// 映像面の平均色。床と壁への照り返しに使う。
const GLOW={r1l:[.30,.27,.30],slats:[.34,.28,.2],r1r:[.30,.27,.30],r2:[.36,.30,.18],r3:[.30,.28,.42],welcome:[.2,.13,.08],s1:[.27,.27,.36],f:[.33,.36,.14],w:[.22,.25,.26],n:[.42,.26,.42],nr:[.34,.06,.05],ns:[.44,.24,.2]}

export function installHall({meshes,light,renderer,mobile}){
 const src=meshes.find(m=>m.userData.label==='3-40-0'),heart=meshes.find(m=>m.name==='S08 ハート 吹抜')
 openHeart(heart)
 carve(src,[[-8.24,-6.07,1.9,3,.158,2.83],[-8.3,-7.6,-16.15,-14.35,.158,2.84],[-10.95,-9.9,-20.75,-19.03,.158,2.84],[-6.25,-5.3,DOOR3[0],DOOR3[1],F3-.2,12.55],
  // 屋上の白い球が階段室の天井を抜けて下がる部分。外壁の丸い角には触れない。
  [-5.25,-3.45,-4.3,-3.04,12.5,13.235],[-5.58,-5.25,-4.3,-3.45,12.5,13.235],[-5.45,-5.25,-3.45,-3.26,12.5,13.235]])

 const B=builder(),{quad,floor,wall,box,cyl,ball,tube}=B
 const screens=sheet(),glass=sheet(),signs=sheet(),mirrors=[sheet(),sheet()],segs=[[],[]]
 // ---- 部屋ごとの明るさ ----
 const spots=(keys,y,gain=1)=>keys.flatMap(k=>COARSE[k].slice(1).map((q,i)=>{const p=COARSE[k][i],m=mid(p,q),l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [m[0],y+1.7,m[1],...GLOW[k].map(v=>v*l*gain*.55)]}))
 const L={
  vest:{amb:[.05,.048,.045],spots:[...spots(['welcome'],F1),[-7.2,F1+2.4,2.4,1.3,1.35,1.4]]},
  react:{amb:[.0105,.0105,.0125],spots:spots(['r1l','slats','r1r','r2','r3'],F1)},
  way:{amb:[.10,.105,.10],spots:[[3,F1+3,-13,1.1,1.15,1.05]]},
  ramp:{amb:[.60,.60,.60],spots:[]},
  hall:{amb:[.075,.066,.054],spots:[[-9,F2+3.6,-19,1.2,.98,.70],[-5,F2+3.6,-19,1.2,.98,.70],[-5,F2+3.6,-22,.9,.74,.53],[-11.4,F2+2.4,-18,1.2,1.2,1.2]]},
  s:{amb:[.0105,.011,.013],spots:spots(['s1','f','w'],F2)},
  land:{amb:[.13,.14,.13],spots:[[5,F2+1.7,0,2.2,2.4,2.2]]},
  n:{amb:[.011,.0105,.0125],spots:spots(['n','nr','ns'],F2)},
  stair:{amb:[.27,.235,.19],spots:[[-3.2,F3+2.2,-9,3.4,2.7,1.8],[-3.2,F2+3.4,-13,2.2,1.8,1.3],[1.5,F2+3.4,-12.8,1.8,1.5,1.1],[-3.2,F1+3.3,-14.5,2.2,1.8,1.3],[-3,STAIR.m3-1.2,-5,.9,.72,.5]]},
  food:{amb:[.27,.26,.24],spots:[[9.5,F3+2.8,5,5,5.2,5.4],[9,F3+2.8,-6,2.6,2.2,1.6],[2,F3+2.8,-13,2.2,1.9,1.4],[7,F3+2.8,-13,2,1.7,1.2]]},
  shop:{amb:[.34,.32,.29],spots:[[-7,F1+2.7,-20,3,2.7,2.2]]}
 }
 const dark=[.27,.27,.28],black=[.10,.10,.105],grey=[.43,.435,.44],soft=[.74,.745,.74],white=[.86,.83,.78],navy=[.25,.29,.36],timber=[.62,.40,.20],steel=[.55,.55,.54],cream=[.82,.79,.71]
 const poly=(key,y,c,l,kind=0)=>floor(ROOMS[key]||key,y,c,{l,kind})
 // 映像面。上は黒い幕板、下端は床から5cm。鏡に映す線分にも登録する。
 function screen(key,y,flip=false){
  const pts=P[key],[ax,ay,aw,ah]=AREA[key],at=[0];pts.slice(1).forEach((q,i)=>at.push(at[i]+Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1])))
  const u=s=>{const t=s/at.at(-1);return (ax+1+(flip?1-t:t)*(aw-2))/W},v0=1-(ay+ah-1)/H,v1=1-(ay+1)/H,floorNo=y>3?1:0
  pts.slice(1).forEach((q,i)=>{const p=pts[i]
   screens.quad([p[0],y+.05,p[1]],[q[0],y+.05,q[1]],[q[0],y+TOP,q[1]],[p[0],y+TOP,p[1]],[u(at[i]),v0],[u(at[i+1]),v0],[u(at[i+1]),v1],[u(at[i]),v1])
   wall([p,q],y+TOP,y+CEIL,black,{l:null});wall([p,q],y,y+.05,black,{l:null})})
  // 鏡の計算には測った点だけを使う
  const s=CURVED.includes(key)?3:1;if(key!=='welcome')COARSE[key].slice(1).forEach((q,i)=>segs[floorNo].push([COARSE[key][i],q,u(at[i*s]),u(at[i*s+s]),v0,v1]))
 }
 function mirror(key,y){const n=y>3?1:0
  P[key].slice(1).forEach((q,i)=>{const p=P[key][i],t=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2
   mirrors[n].quad([p[0],y+.1,p[1]],[q[0],y+.1,q[1]],[q[0],y+TOP,q[1]],[p[0],y+TOP,p[1]],[t,y],[t,y],[t,y],[t,y])
   wall([p,q],y,y+.1,black,{l:null});wall([p,q],y+TOP,y+CEIL,black,{l:null})})}
 const curtain=(pts,y,l)=>{ // 襞のある黒幕
  pts.slice(1).forEach((q,i)=>{const p=pts[i],len=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(2,Math.round(len/.17)),nx=(q[1]-p[1])/len*.035,nz=-(q[0]-p[0])/len*.035,line=[]
   for(let j=0;j<=n;j++){const m=mid(p,q,j/n),s=j===0||j===n?0:j&1?1:-1;line.push([m[0]+nx*s,m[1]+nz*s])}
   wall(line,y,y+CEIL,[.075,.075,.08],{l})})
  segs[y>3?1:0].push([pts[0],pts.at(-1),-1,-1,0,1])}
 const sign=(key,p,dir,width,o={})=>{ // p は左上。dir は壁に沿う水平方向
  const [x,y,w,h]=SIGN[key],k=width/w,q=[p[0]+dir[0]*width,p[1],p[2]+dir[1]*width],g=o.gain??1,down=h*k
  const d0=o.slope?o.slope(p[0],p[2])-p[1]:0,d1=o.slope?o.slope(q[0],q[2])-p[1]:0
  const a=[p[0],p[1]+d0,p[2]],b=[q[0],p[1]+d1,q[2]],lo=v=>[v[0],v[1]-down,v[2]]
  const c=[(x+1)/SW,(x+w-1)/SW,1-(y+h-1)/SH,1-(y+1)/SH]
  signs.quad(lo(a),lo(b),b,a,[c[0],c[2]],[c[1],c[2]],[c[1],c[3]],[c[0],c[3]],g)}
 const dirOf=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [(q[0]-p[0])/l,(q[1]-p[1])/l]}
 // 床に落ちる枝状の光。360度の各地点で見える位置へ。
 function roots(a,b,y,turn,size,seed,c=[1.25,.66,.30]){const r=rnd(seed)
  const grow=(x,z,t,l,w,n)=>{const line=[[x,z]];for(let i=0;i<4;i++){t+=(r()-.5)*.7;x+=Math.cos(t)*l/4;z+=Math.sin(t)*l/4;line.push([x,z])}
   for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],d=dirOf(p,q),nx=-d[1]*w,nz=d[0]*w;quad([p[0]-nx,y,p[1]-nz],[q[0]-nx,y,q[1]-nz],[q[0]+nx,y,q[1]+nz],[p[0]+nx,y,p[1]+nz],c,{kind:1})}
   if(n){grow(x,z,t-.35-r()*.4,l*.72,w*.8,n-1);if(r()<.8)grow(x,z,t+.35+r()*.45,l*.62,w*.75,n-1)}}
  grow(a,b,turn,size*.5,.016,2)}
 const rail=(pts,y,l,o={})=>{ // 二段の手すり。pts は [a,b,床高]
  for(const h of o.h||[.85,.62])tube(pts.map(p=>[p[0],(p[2]??y)+h,p[1]]),.019,cream,{l,kind:o.kind})
  if(o.posts!==false)pts.slice(1).forEach((q,i)=>{const p=pts[i],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/1.25));for(let j=i?1:0;j<=n;j++){const m=mid([p[0],p[1],p[2]??y],[q[0],q[1],q[2]??y],j/n);cyl([m[0],m[2],m[1]],[m[0],m[2]+.85,m[1]],.018,.018,steel,{l,kind:o.kind,n:6})}})}
 const exit=(a,y,b,dir)=>{const n=[-dir[1]*.03,dir[0]*.03];box(a,b,y-.13,y,.32,.05,Math.atan2(dir[1],dir[0]),[.8,.95,.86],{kind:1});for(const m of [-1,1])sign('exit',[a+dir[0]*.15*m+n[0]*m,y-.005,b+dir[1]*.15*m+n[1]*m],[-dir[0]*m,-dir[1]*m],.3,{gain:1.1})}
 const barrier=(pts,y,l)=>{for(const [a,b] of pts){cyl([a,y,b],[a,y+.55,b],.012,.012,black,{l,n:6});cyl([a,y+.01,b],[a,y+.03,b],.11,.1,black,{l,n:10,cap:true})}tube(pts.map(p=>[p[0],y+.52,p[1]]),.005,[.2,.2,.2],{l,n:4})}
 // 天井の映写機と照明の束、空調の吹出し
 const rig=(a,b,y)=>{for(let i=0;i<4;i++)box(a+(i%2-.5)*.42,b+((i>>1)-.5)*.36,y-.42-.05*(i%3),y-.18,.36,.3,.3*i,[.10,.10,.11],{l:L.react});for(const m of [-.45,.45])cyl([a+m,y-.18,b],[a+m,y,b],.02,.02,black,{l:L.react,n:5});box(a,b,y-.19,y-.15,1.1,.05,.2,black,{l:L.react})}
 const cassette=(a,b,y,l)=>{box(a,b,y-.03,y,.86,.86,.29,[.33,.33,.33],{l});box(a,b,y-.034,y-.03,.5,.5,.29,black,{l})}
 const lamp=(a,b,y,c=[1.7,1.35,.85],r=.05)=>{cyl([a,y-.006,b],[a,y,b],r,r,c,{kind:1,n:9,cap:true})}
 const fire=(a,b,y,l)=>{cyl([a,y+.03,b],[a,y+.48,b],.075,.075,[.62,.05,.04],{l,n:9,cap:true});cyl([a,y+.48,b],[a,y+.56,b],.03,.03,black,{l,n:6});box(a,b,y+.62,y+.86,.22,.02,0,[.75,.16,.12],{l})}
 const leaf=(p,q,y,h,c,l,inset=0)=>{const d=dirOf(p,q);box((p[0]+q[0])/2-d[1]*inset,(p[1]+q[1])/2+d[0]*inset,y,y+h,Math.hypot(q[0]-p[0],q[1]-p[1]),.045,Math.atan2(d[1],d[0]),c,{l})}

 // ==== 1階 ====
 poly('vest',F1,dark,L.vest,4);poly('vest',F1+3.3,black,L.vest)
 wall([[-10.45,-.5],[-10.45,2.2],[-8.24,2.2]],F1,F1+3.3,grey,{l:L.vest});wall([[-6.07,2.2],[-4.8,2.2],[-4.8,.98]],F1,F1+3.3,grey,{l:L.vest});wall([[-4.8,-.98],[-4.8,-2.74],[-5.3,-2.9]],F1,F1+3.3,grey,{l:L.vest})
 wall([[-8.24,2.2],[-6.07,2.2]],2.83,F1+3.3,grey,{l:L.vest});wall([[-4.8,-.98],[-4.8,.98]],2.68,F1+3.3,grey,{l:L.vest})
 for(const a of [-8.24,-6.07])wall([[a,2.2],[a,2.64]],F1,2.83,soft,{l:L.vest})
 floor([[-8.24,2.1],[-6.07,2.1],[-6.07,2.7],[-8.24,2.7]],F1,[.3,.3,.3],{l:L.vest})
 screen('welcome',F1)
 // 自動扉は開いた位置で壁に沿わせる
 for(const m of [-1,1]){leaf([-4.9,m*.79],[-4.9,m*1.75],F1,2.5,grey,L.vest);sign('caution',[-4.87,F1+1.32,m>0?.81:-.94],[0,1],.13,{gain:.6})}
 for(const a of [-8.15,-6.16])leaf([a,2.3],[a,3.2],F1,2.45,[.7,.7,.7],L.vest)
 lamp(-8.6,.4,F1+3.3);lamp(-6.3,.8,F1+3.3);lamp(-7.4,-1,F1+3.3);exit(-7.15,2.78,2.1,[1,0]);floor([[-8.1,.6],[-6.2,.6],[-6.2,2],[-8.1,2]],F1+.012,[.12,.12,.12],{l:L.vest,kind:4})

 poly('react',F1,dark,L.react,4);poly('react',F1+CEIL,black,L.react)
 for(const k of ['r1l','r1r','r3'])screen(k,F1);screen('r2',F1,true);mirror('m1',F1);mirror('m2',F1)
 for(const k in CURTAINS)k==='back'?wall(CURTAINS[k],F1,F1+CEIL,[.30,.31,.30],{l:L.react}):curtain([...CURTAINS[k],CURTAINS[k][0]],F1,L.react)
 wall([hex(1,4.78,-1.03),[4.74,2.74]],F1,F1+CEIL,grey,{l:L.react});wall([hex(1,4.78,1.03),[0,5.5],[.02,5.72]],F1,F1+CEIL,grey,{l:L.react});wall([hex(1,4.78,-1.03),hex(1,4.78,1.03)],2.68,F1+CEIL,grey,{l:L.react})
 floor([hex(1,4.45,-1.03),hex(1,4.8,-1.03),hex(1,4.8,1.03),hex(1,4.45,1.03)],F1,dark,{l:L.react})
 for(const m of [-1,1]){leaf(hex(1,4.9,m*.82),hex(1,4.9,m*1.86),F1,2.5,grey,L.react);const p=hex(1,4.87,m>0?.97:-.84);sign('caution',[p[0],F1+1.32,p[1]],[.866,-.5],.13,{gain:.6})}
 {const p=hex(1,4.87,-.84);sign('exhibition',[p[0],F1+1.86,p[1]],[.866,-.5],.42,{gain:.6});const q=hex(1,5.05,0);exit(q[0],2.95,q[1],[-.866,.5])}
 // 人体像を囲む縦桟と光の雨。桟は約12cm間隔、点光の位置は実写の粗密に合わせた仮置き。
 {const [p,q]=P.slats,d=dirOf(p,q),n=[d[1],-d[0]],r=rnd(7123),len=Math.hypot(q[0]-p[0],q[1]-p[1])
  const back=[[p[0]-n[0]*.5,p[1]-n[1]*.5],[q[0]-n[0]*.5,q[1]-n[1]*.5]];wall([p,...back,q],F1,F1+CEIL,black,{l:null});for(const y of [F1,F1+TOP])floor([p,q,back[1],back[0]],y,black,{l:null});wall([p,q],F1+TOP,F1+CEIL,black,{l:null})
  for(let s=.06;s<len;s+=.122)box(p[0]+d[0]*s,p[1]+d[1]*s,F1,F1+TOP,.034,.10,Math.atan2(d[1],d[0]),[.07,.065,.06],{l:L.react})
  for(let i=0;i<190;i++){const s=len/2+(r()+r()-1)*len*.5,y=F1+.25+r()*3.1,h=.05+r()*r()*.34,o=.09+r()*.12,k=r();if(s<.05||s>len-.05)continue
   box(p[0]+d[0]*s-n[0]*(o-.25),p[1]+d[1]*s-n[1]*(o-.25),y,y+h,.013,.013,0,k<.06?[1.1,.16,.08]:k<.12?[.25,.85,.8]:[1.25,.74,.34],{kind:1})}
  segs[0].push([p,q,-2,-2,0,1])}
 const [fa,fb]=PROPS.react;B.figure(fa,fb,F1+.66,Math.atan2(-.87,-.5),'stand',1.13,[.40,.60,.84],{l:{amb:[.20,.27,.37],spots:[[fa-.8,F1+3.4,fb-1.6,1.5,1.9,2.4]]}})
 barrier(PROPS.rope,F1,L.react)
 for(const [a,b,t,s] of [[2.75,7.3,.4,91],[8.75,6.75,2.6,92]]){B.lounge(a,b,F1,t,[.30,.055,.035],L.react);roots(a+.4,b-1,F1+.012,t-1.4,1.7,s);roots(a-.3,b,F1+.45,t,1,s+9)}
 for(const [a,b] of [[4.2,8.6],[9,8.3],[9.6,.8],[8.4,-6.4],[4.6,-8]])rig(a,b,F1+CEIL);cassette(8.4,10.6,F1+CEIL,L.react);cassette(10.6,-5.6,F1+CEIL,L.react)
 roots(11.2,.9,F1+.012,2.6,2.2,71);roots(10.2,-3.6,F1+.012,-2.2,2.2,72);roots(4.4,-9,F1+.012,.6,1.8,73);roots(4.6,-4.6,F1+.012,-1,1.4,74)
 // 反応の間の出口側。灰色の背面壁、閉じた非常扉、開いた引戸、床際の光。
 wall([[4.74,-2.74],[1.9,-4.42],[1.9,-11.2],[2.3,-11.2]],F1,F1+CEIL,[.30,.31,.30],{l:L.react});wall([[3.9,-11.2],[4.7,-11.2],[4.9,-10.95]],F1,F1+CEIL,grey,{l:L.react});wall([[2.3,-11.2],[3.9,-11.2]],F1+2.5,F1+CEIL,grey,{l:L.react})
 for(const [p,q] of [[[1.94,-10.6],[1.94,-9.55]],[[1.94,-9.5],[1.94,-8.45]]]){leaf(p,q,F1,2.4,[.30,.31,.31],L.react);wall([[2,p[1]+.05],[2,q[1]-.05]],F1+.005,F1+.02,[1.5,1.1,.8],{kind:1})}
 exit(2.2,F1+3.2,-9.6,[0,1]);fire(2.2,-7.9,F1,L.react);B.bench(3.55,-6.9,F1,1.45,1.35,L.react);B.bench(3.4,-5.45,F1,1.7,1.35,L.react)
 for(let i=0;i<5;i++)B.lounge(4.4+i*.95,-3.75-(i%2)*.1+i*.02,F1,.1*i,[.24,.23,.215],L.react,.62)
 // 出口の先とスロープの始まり
 poly('way',F1,[.36,.35,.34],L.way,4);poly('way',F1+3.1,[.12,.12,.12],L.way)
 wall([[2.3,-11.2],[1.9,-11.24],[1.9,-15.6],[4.1,-15.6]],F1,F1+3.1,soft,{l:L.way});wall([[3.9,-11.24],[4.1,-11.4],[4.1,-13.82]],F1,F1+3.2,soft,{l:L.way});wall([[4.1,-15.6],[4.1,-15.54]],F1,F1+3.2,soft,{l:L.way})
 for(let i=0;i<16;i++)floor([[2.32+i*.1,-11.32],[2.40+i*.1,-11.32],[2.36+i*.1,-11.22],[2.28+i*.1,-11.22]],F1+.012,i&1?[.7,.5,.06]:[.05,.05,.05],{l:L.way})
 leaf([2.2,-11.28],[1.92,-11.28],F1,2.4,grey,L.way);exit(3.1,F1+2.85,-11.35,[1,0]);lamp(3,-12.6,F1+3.1);lamp(3,-14.4,F1+3.1)
 leaf([1.93,-13.9],[1.93,-12.8],F1,2.1,[.6,.61,.6],L.way);box(1.98,-14.6,F1+.9,F1+1.5,.35,.12,1.57,[.6,.08,.06],{l:L.way})

 // ==== 外周スロープ ====
 {const n=RAMP.length,off=(i,s)=>{const p=RAMP[i],d0=i?dirOf(RAMP[i-1],p):null,d1=i<n-1?dirOf(p,RAMP[i+1]):null,d=d0&&d1?[d0[0]+d1[0],d0[1]+d1[1]]:d0||d1,l=Math.hypot(...d),k=d0&&d1?1/Math.max(.5,(d[0]*d1[0]+d[1]*d1[1])/l):1;return [p[0]-d[1]/l*s*k,p[1]+d[0]/l*s*k,p[2]]}
  const line=s=>RAMP.map((_,i)=>off(i,s)),A=line(HALF),C=line(-HALF),ra=line(HALF-.1),rc=line(-HALF+.1),tall=3.18,R=L.ramp
  for(let i=1;i<n;i++){const a=A[i-1],b=A[i],c=C[i-1],d=C[i],outside=i>2
   quad([a[0],a[2],a[1]],[b[0],b[2],b[1]],[d[0],d[2],d[1]],[c[0],c[2],c[1]],[.34,.325,.315],{l:R,kind:6})
   quad([a[0],a[2]+tall,a[1]],[b[0],b[2]+tall,b[1]],[d[0],d[2]+tall,d[1]],[c[0],c[2]+tall,c[1]],[.22,.215,.22],{l:R,kind:2})
   quad([a[0],a[2],a[1]],[b[0],b[2],b[1]],[b[0],b[2]+tall,b[1]],[a[0],a[2]+tall,a[1]],[.70,.705,.71],{l:R,kind:2})
   const len=Math.hypot(d[0]-c[0],d[1]-c[1]),k=Math.max(1,Math.round(len/.78))
   if(!outside){quad([c[0],c[2],c[1]],[d[0],d[2],d[1]],[d[0],d[2]+tall,d[1]],[c[0],c[2]+tall,c[1]],[.70,.705,.71],{l:R,kind:2});continue}
   quad([c[0],c[2]+.05,c[1]],[d[0],d[2]+.05,d[1]],[d[0],d[2]+3,d[1]],[c[0],c[2]+3,c[1]],[1,1,1],{kind:3,u:len})
   for(const h of [.04,1.18,2.98])tube([[c[0],c[2]+h,c[1]],[d[0],d[2]+h,d[1]]],h>1&&h<2?.032:.045,[.62,.62,.62],{l:R,kind:2,n:4})
   for(let j=0;j<k;j++){const m=mid(c,d,j/k);cyl([m[0],m[2],m[1]],[m[0],m[2]+3,m[1]],.02,.02,[.5,.5,.5],{l:R,kind:2,n:4})}
   const big=Math.floor(len/4.4);for(let j=1;j<=big;j++){const m=mid(c,d,j/(big+1)),t=dirOf(c,d);box(m[0]-t[1]*.06,m[1]+t[0]*.06,m[2],m[2]+tall,.17,.17,Math.atan2(t[1],t[0]),[.66,.66,.66],{l:R,kind:2})}
   // 内壁の目地
   const la=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=1.2;s<la;s+=1.82){const m=mid(a,b,s/la),t=dirOf(a,b);box(m[0]+t[1]*.004,m[1]-t[0]*.004,m[2],m[2]+tall,.012,.01,Math.atan2(t[1],t[0]),[.36,.36,.36],{l:R,kind:2})}
  }
  rail(ra,0,R,{posts:false,kind:2});rail(rc.slice(2),0,R,{kind:2})
  // 内壁の多言語の言葉。並びは360度121～124秒と来場者写真、区間の割付は推定。
  const word=(key,a,b,dir)=>{const h=ramp(a,b,2);sign(key,[a,h.h+2.72,b],dir,5,{gain:.8,slope:(x,z)=>ramp(x,z,2).h+2.72})}
  word('kibou',13.77,-9.4,[0,1]);word('hopeC',13.77,-3.6,[0,1]);word('hopeA',13.77,2.4,[0,1])
  {const d=dirOf(A[8],A[9]),at=s=>[A[8][0]+d[0]*s+d[1]*.03,A[8][1]+d[1]*s-d[0]*.03];for(const [k,s] of [['flowers',1.2],['hopeA',7],['hopeB',12.6]])word(k,...at(s),d)}
  // 紙花の「希望の花」。黒・黄・赤の花を紐状に連ね、天井下をうねらせる。
  {const legs=[];let sum=0;for(let i=1;i<n;i++){const l=Math.hypot(RAMP[i][0]-RAMP[i-1][0],RAMP[i][1]-RAMP[i-1][1]);legs.push([sum,l,i]);sum+=l}
   const at=s=>{const [o,l,i]=legs.findLast(v=>v[0]<=s);return mid(RAMP[i-1],RAMP[i],(s-o)/l)},r=rnd(401),count=mobile?520:900
   for(let i=0;i<count;i++){const s=17+48*i/count,p=at(s),q=at(s+.1),d=dirOf(p,q),sway=.22*Math.sin(s*.62),t=r()*6.28,y=p[2]+2.78-.34*(.5+.5*Math.sin(s*.93))**2,k=r()
    B.flower(p[0]-d[1]*(sway+Math.cos(t)*.17),y+Math.sin(t)*.15,p[1]+d[0]*(sway+Math.cos(t)*.17),t,.085+r()*.03,k<.55?[.92,.62,.02]:k<.84?[.72,.035,.03]:k<.95?[.03,.03,.035]:[.86,.82,.72],{l:R,kind:2})}
   for(let s=9;s<sum;s+=4.1){const p=at(s);lamp(p[0],p[1],p[2]+tall,[1.2,.9,.5],.045)}
   for(const s of [21,38,55]){const p=at(s);box(p[0],p[1],p[2]+tall-.05,p[2]+tall-.01,1.05,.5,.29,[.5,.5,.5],{l:R,kind:2})}
   for(const s of [15,46,70]){const p=at(s),q=at(s+.1),d=dirOf(p,q);exit(p[0]-d[1]*.5,p[2]+2.95,p[1]+d[0]*.5,[-d[1],d[0]])}}
 }

 // ==== 2階 南西の広間 ====
 poly('hall2',F2,[.33,.31,.30],L.hall,4);poly('hall2',F2+3.85,[.06,.058,.055],L.hall)
 wall([[-10.7,-15.2],[-9.75,-15.2]],F2,F2+3.85,grey,{l:L.hall});wall([[-7.95,-15.2],[-2.2,-15.2],[-2.2,-23.3],[-10.45,-23.3],[-10.45,-21.6]],F2,F2+3.85,grey,{l:L.hall});wall([[-9.75,-15.2],[-7.95,-15.2]],F2+2.5,F2+3.85,grey,{l:L.hall})
 for(const [p,q] of [[[-10.45,-21.6],[-11.6,-21]],[[-11.6,-21],[-12.45,-19.6]],[[-12.45,-19.6],[-12.5,-16.6]]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]);quad([p[0],F2+.05,p[1]],[q[0],F2+.05,q[1]],[q[0],F2+3,q[1]],[p[0],F2+3,p[1]],[1,1,1],{kind:3,u:l});wall([p,q],F2+3,F2+3.85,grey,{l:L.hall});const k=Math.round(l/.78);for(let j=0;j<=k;j++){const m=mid(p,q,j/k);cyl([m[0],F2,m[1]],[m[0],F2+3,m[1]],.02,.02,steel,{l:L.hall,n:4})}}
 // 協賛の白い壁と柱。
 box(-6.1,-23.12,F2+.25,F2+2.65,5.15,.09,0,[.86,.84,.80],{l:L.hall});sign('sponsors',[-3.55,F2+2.63,-23.06],[-1,0],5.1,{gain:.72})
 box(-9.3,-22.4,F2,F2+3.85,.62,.62,0,grey,{l:L.hall});exit(-9.3,F2+3.2,-21.95,[1,0]);leaf([-2.24,-21.2],[-2.24,-20.2],F2,2.1,[.33,.33,.32],L.hall)
 for(const [a,b] of [[-9.6,-21],[-7.6,-21.4],[-5.6,-21.4],[-3.6,-21.4],[-9.6,-18],[-7.4,-18],[-5.2,-18],[-3.4,-18],[-11.3,-18.8],[-6.4,-16],[-8.8,-16]])lamp(a,b,F2+3.85,[2.4,1.75,.9],.06)
 // 曲線の手すりとスタンプ台
 rail([[-6.6,-15.6],[-6.6,-18.2],[-6.9,-19.2],[-7.6,-20],[-8.6,-20.4]],F2,L.hall);rail([[-4.6,-15.5],[-4.6,-17.6],[-3.4,-18.6]],F2,L.hall)
 {const [a,b]=PROPS.stamp;box(a,b,F2,F2+.86,1.05,.55,0,[.82,.81,.78],{l:L.hall});sign('stamp',[a+.2,F2+.8,b+.285],[-1,0],.4);floor([[a-.4,b-.2],[a-.05,b-.2],[a-.05,b+.2],[a-.4,b+.2]],F2+.875,[.05,.25,.62],{l:L.hall});box(a+.25,b-.15,F2+.86,F2+1.27,.25,.02,0,[.9,.9,.92],{l:L.hall});sign('stampCard',[a+.37,F2+1.26,b-.13],[-1,0],.24);cyl([a+.05,F2+.86,b],[a+.05,F2+.98,b],.03,.018,[.75,.08,.05],{l:L.hall,n:8,cap:true})}
 box(-6.95,-15.42,F2,F2+.86,.8,.36,0,[.84,.84,.82],{l:L.hall});floor([[-7.3,-15.55],[-6.6,-15.55],[-6.6,-15.3],[-7.3,-15.3]],F2+.868,[.42,.28,.12],{l:L.hall});fire(-7.5,-15.45,F2,L.hall)
 leaf([-7.95,-15.29],[-6.9,-15.29],F2,2.45,grey,L.hall);leaf([-9.8,-15.29],[-9.62,-15.29],F2,2.45,grey,L.hall);box(-8.3,-15.3,F2+2.45,F2+2.72,3,.14,0,[.46,.465,.47],{l:L.hall})
 sign('exhibition',[-7.85,F2+1.72,-15.33],[1,0],.36,{gain:.75});sign('caution',[-7.85,F2+1.32,-15.33],[1,0],.15,{gain:.9});sign('caution',[-9.79,F2+1.32,-15.33],[1,0],.15,{gain:.9})

 // ==== 2階 展示 ====
 for(const k of ['s1','f','fw','w']){poly(k,F2,dark,L.s,4);poly(k,F2+CEIL,black,L.s)}
 for(const k of ['s1','f','w'])screen(k,F2);for(const k of ['s1m','fm','wm','wb'])mirror(k,F2)
 mirrorFace([-4.74,2.74],[-.35,5.27]);function mirrorFace(p,q){P.fb=[p,q];mirror('fb',F2)}
 for(const k of ['a','b','c'])curtain(CURTAINS2[k],F2,L.s)
 wall([[-9.75,-15.2],[-9.8,-14.2]],F2,F2+CEIL,grey,{l:L.s});wall([[-7.95,-15.15],[-6.35,-14.9],[-6.35,-12.4]],F2,F2+CEIL,[.28,.285,.28],{l:L.s});leaf([-6.4,-14.6],[-6.4,-13.4],F2,2.1,[.33,.33,.33],L.s);exit(-6.5,F2+3,-13,[0,1]);fire(-6.55,-12.9,F2,L.s)
 wall([[-.35,5.27],[0,5.47],[3.9,7.3]],F2,F2+CEIL,black,{l:L.s});wall([[-1.2,10.8],[1,11.9],[4,12.2],[4,10.8]],F2,F2+CEIL,black,{l:L.s})
 wall([[8.83,4.68],[7.05,2.45]],F2,F2+CEIL,grey,{l:L.s});wall([[4.95,2.45],[4.95,3.3]],F2,F2+CEIL,grey,{l:L.s});wall([[4.95,2.45],[7.05,2.45]],F2+2.72,F2+CEIL,grey,{l:L.s});fire(7.75,3.6,F2,L.s);exit(6.5,F2+3,2.7,[1,0])
 const show=(at,pose,c,l,base)=>{const [a,b,t]=at;B.platform(a,b,F2,1.25,.03,L.s);base(a,b,t);B.figure(a,b,F2+at[3],t,pose,at[4],c,{l});// 柵は来場者の側に置く。像の向きとは別。
  const v=at[5];barrier([-1.05,-.35,.35,1.05].map(m=>[a+Math.cos(v+m)*1.2,b+Math.sin(v+m)*1.2]),F2,L.s)}
 const lamped=(a,b,t,c,k=1)=>({amb:c.map(v=>v*.26),spots:[[a+Math.cos(t)*1.8,F2+3.3,b+Math.sin(t)*1.8,...c.map(v=>v*3.2*k)]]})
 {const [a,b,t]=PROPS.forest,l=lamped(a,b,-.963,[1,.98,.86]);show([a,b,t,.43,1,-.963],'reach',[.80,.79,.70],l,()=>{box(a,b,F2+.03,F2+.43,.74,.74,t,[.72,.66,.5],{l});const r=rnd(55);for(let i=0;i<70;i++){const u=t+Math.PI/2*Math.round(r()*3),v=(r()-.5)*.58;ball(a+Math.cos(u)*.375-Math.sin(u)*v*1.2,F2+.06+r()*.33,b+Math.sin(u)*.375+Math.cos(u)*v*1.2,.02,.02,.02,[[.8,.5,.1],[.7,.12,.1],[.85,.8,.7]][i%3],{l,n:4})}})}
 {const [a,b,t]=PROPS.twin,l=lamped(a,b,3.526,[.9,.92,.95]);show([a,b,t,.94,1.1,3.526],'seat',[.62,.44,.30],l,()=>{box(a,b,F2+.03,F2+.14,.46,.46,t,[.66,.65,.62],{l});box(a,b,F2+.14,F2+.98,.26,.26,t,[.44,.27,.17],{l})})}
 for(const [a,b,t,n] of [[5.55,9.9,1.3,1.5],[8.0,5.9,.95,1.5]]){B.bench(a,b,F2,t,n,L.s,true);roots(a+.6,b-.5,F2+.012,t-1.2,1.5,Math.round(a*31))}
 for(const [a,b,t] of [[-3.5,5.35,.4],[-4.45,4.75,.8],[-2.6,5.9,.2]])B.lounge(a,b,F2,t,[.27,.26,.24],L.s,.75);box(-6.75,3.9,F2,F2+.42,.7,.4,.4,[.07,.07,.075],{l:L.s})
 roots(-8.6,-5.5,F2+.012,1.4,2.2,31);roots(-7.9,-10.8,F2+.012,1.2,2.2,32);roots(-7.6,-.9,F2+.012,.5,1.6,33);roots(-3.4,5.7,F2+.3,1.2,1.3,34);roots(-1.9,7.7,F2+.012,.2,1.3,35);roots(6.9,3.9,F2+.012,2.2,1.6,36)
 for(const [a,b] of [[-8.3,-11],[-8.3,-6],[-6,7.4],[-3.4,7.4],[7.4,9.4],[8.3,7.2]])rig(a,b,F2+CEIL);cassette(-5.4,6.2,F2+CEIL,L.s);cassette(-7.8,-13,F2+CEIL,L.s);exit(-4.2,F2+3.1,4.3,[.86,.5]);exit(4.4,F2+3.1,9.3,[0,1])

 // ==== 吹き抜けの窓辺から最終室へ ====
 for(const m of [-1,1])floor([[4.95,m*2.4],[7.05,m*2.4],[7.05,m*2.5],[4.95,m*2.5]],F2+.004,dark,{l:L.land})
 poly('n',F2,dark,L.n,4);poly('n',F2+CEIL,black,L.n)
 for(const k of ['n','nr','ns'])screen(k,F2);curtain(CURTAINS2.e,F2,L.n)
 wall([[4.35,-3.9],[4.95,-2.7],[4.95,-2.45]],F2,F2+CEIL,grey,{l:L.n});wall([[7.05,-2.45],[7.14,-2.95]],F2,F2+CEIL,grey,{l:L.n});wall([[4.95,-2.45],[7.05,-2.45]],F2+2.72,F2+CEIL,grey,{l:L.n})
 wall([[3,-8.86],[3.7,-10.5],[4.05,-11.33]],F2,F2+CEIL,[.40,.40,.42],{l:L.n});wall([[4.05,-11.33],[4.67,-12.76]],F2+2.5,F2+CEIL,[.36,.37,.37],{l:L.n});wall([[4.67,-12.76],[4.78,-13],[5.37,-13]],F2,F2+CEIL,[.36,.37,.37],{l:L.n});wall([[5.37,-13],[6.98,-12.1]],F2,F2+CEIL,[.36,.37,.37],{l:L.n})
 for(const [s,e] of [[.05,.5],[.5,.95]]){const p=mid([6.98,-12.1],[5.37,-13],s),q=mid([6.98,-12.1],[5.37,-13],e);leaf([p[0]-.03,p[1]+.05],[q[0]-.03,q[1]+.05],F2,2.4,[.31,.325,.32],L.n);tube([[p[0]-.08,F2+.012,p[1]+.12],[q[0]-.08,F2+.012,q[1]+.12]],.008,[1.4,1,.7],{kind:1,n:4})}
 {const d=dirOf([4.05,-11.33],[3.7,-10.5]);leaf([4,-11.26],[3.68,-10.42],F2,2.4,[.34,.35,.35],L.n,.09)}
 sign('guideDark',[5.27,F2+2.02,-12.94],[-1,0],.42,{gain:.85});exit(4.6,F2+3.15,-12,[-.4,.92]);exit(6.4,F2+3.05,-3,[1,0]);fire(3.45,-9.3,F2,L.n)
 {const [a,b,t]=PROPS.dance,l=lamped(a,b,2.741,[1,.90,.66],1.1);show([a,b,t,.30,1.0,2.741],'dance',[.66,.50,.27],l,()=>box(a,b,F2+.03,F2+.30,.6,.6,t,[.55,.57,.57],{l}))}
 B.arcBench(5.7,-7.5,F2,2.35,3.3,4.2,L.n);roots(5.2,-11.2,F2+.012,1.6,1.6,41);roots(6.7,-5.2,F2+.012,-2.2,2,42);roots(3.9,-8.4,F2+.46,1.1,1,43)
 for(const [a,b] of [[6.4,-6.4],[6.6,-9.2]])rig(a,b,F2+CEIL)

 // ==== 階段室 ====
 {const l=L.stair,{west,east,b0,b1,m2,m3}=STAIR,top=F3+2.95
  poly('lobby2',F2,[.55,.54,.52],l);poly('lobby2',F2+3.1,[.76,.72,.66],l,7)
  // 白い南壁、昇降機、倉庫の扉、階の案内。
  wall([[-5.6,-15],[4.2,-15],[4.78,-13]],F2,F2+3.1,white,{l});wall([[4.66,-12.76],[4.05,-11.33]],F2+2.5,F2+3.1,white,{l});wall([[3.7,-10.5],[1.2,-10.5],[1.2,-11.3],[-.8,-11.3]],F2,F2+3.1,white,{l})
  for(const a of [-.45,.45])leaf([1.4+a-.42,-14.96],[1.4+a+.42,-14.96],F2,2.1,[.62,.62,.6],l);box(2.55,-14.97,F2+1,F2+1.35,.14,.03,0,[.12,.12,.13],{l});leaf([-1.4,-14.95],[-.4,-14.95],F2,2.1,[.80,.77,.72],l);sign('storage',[-.5,F2+1.55,-14.91],[-1,0],.8,{gain:.8});sign('guideWhite',[-1.75,F2+2.05,-14.95],[-1,0],.85,{gain:.8})
  leaf([1.24,-10.56],[2.5,-10.56],F2,2.3,[.80,.77,.72],l);leaf([2.55,-10.56],[3.6,-10.56],F2,2.3,[.80,.77,.72],l)
  // 紺の西壁は1階から3階まで通す。白い吹き抜け壁は六角の面に合わせて斜め。
  wall([[-5.6,-13.6],[-5.6,-2.43]],F1,F2,navy,{l});wall([[-5.6,-15],[-5.6,-2.43]],F2,8.95,navy,{l});wall([[-5.6,-15],CORNER3[0]],8.95,F3,navy,{l});floor([CORNER3[0],[-5.6,-2.43],...CORNER3.slice(1).reverse()],8.95,white,{l});wall(CORNER3,8.95,top,white,{l});wall([[-5.6,-15],[-5.6,DOOR3[0]]],F3,top,navy,{l});wall([[-5.6,DOOR3[1]],CORNER3[0]],F3,top,navy,{l});wall([[-5.6,DOOR3[0]],[-5.6,DOOR3[1]]],12.55,top,navy,{l})
  wall([[-5.6,-2.43],[-.8,-5.2]],F1,8.95,white,{l});wall([[-1.7,-4.68],[-.8,-5.2]],8.95,10.95,white,{l});wall([CORNER3[3],[-.8,-5.2]],10.95,top,white,{l})
  quad([-4.6,8.95,-3.01],[-1.7,8.95,-4.68],[-1.7,10.95,-4.68],[-4.6,10.95,-3.01],[1,1,1],{kind:3,u:0});for(const t of [0,.5,1]){const p=mid([-4.6,-3.03],[-1.7,-4.70],t);cyl([p[0],8.95,p[1]],[p[0],10.95,p[1]],.03,.03,steel,{l,n:4})}for(const y of [8.95,10.95])tube([[-4.6,y,-3.03],[-1.7,y,-4.7]],.03,steel,{l,n:4})
  wall([[-.8,-5.2],[-.8,-11.3]],F1,top,white,{l})
  // 段板。片道16段と14段。蹴上げは階高から等分。
  const flight=([a0,a1],lo,hi,n,l2)=>{const dy=(hi-lo)/n,db=(b1-b0)/(n-1)
   for(let i=0;i<n;i++){const y=lo+dy*(i+1),b=b0+db*i,e=b+db;quad([a0,y-dy,b],[a1,y-dy,b],[a1,y,b],[a0,y,b],[.50,.31,.15],{l:l2,kind:5});if(i<n-1){quad([a0,y,b-.025],[a1,y,b-.025],[a1,y,e],[a0,y,e],timber,{l:l2,kind:5});quad([a0,y-.025,b-.025],[a1,y-.025,b-.025],[a1,y,b-.025],[a0,y,b-.025],[.70,.47,.25],{l:l2})}}
   const under=lo-.24,u2=hi-.24;quad([a0,under,b0],[a1,under,b0],[a1,u2,b1],[a0,u2,b1],lo<1?[.4,.36,.3]:[.78,.73,.66],{l:l2})
   for(const a of [a0,a1])quad([a,under,b0],[a,u2,b1],[a,hi+.02,b1],[a,lo+.02,b0],[.55,.35,.18],{l:l2,kind:5})}
  flight(west,F2,m3,16,l);flight(east,F2,m2,14,l);flight(west,F1,m2,14,l);flight(east,F3,m3,16,l)
  for(const y of [m2,m3]){floor(LANDING,y,timber,{l,kind:5});floor(LANDING,y-.24,[.76,.71,.64],{l});quad([-5.6,y-.24,b1],[-.8,y-.24,b1],[-.8,y,b1],[-5.6,y,b1],[.55,.35,.18],{l})}
  // 中央の白い腰板と二段手すり
  const guard=(a,y0,y1)=>{quad([a,y0+.12,b0],[a,y1+.12,b1],[a,y1+.92,b1],[a,y0+.92,b0],[.78,.74,.70],{l});for(const h of [.98,1.08])tube([[a,y0+h,b0],[a,y1+h,b1]],.018,cream,{l,n:6});for(const t of [0,.33,.67,1])cyl([a,y0+(y1-y0)*t,b0+(b1-b0)*t],[a,y0+(y1-y0)*t+1.08,b0+(b1-b0)*t],.018,.018,cream,{l,n:5})}
  guard(-3.3,F2,m3);guard(-3.1,F3,m3);guard(-3.1,F2,m2);guard(-3.3,F1,m2)
  const side=(a,y0,y1)=>{for(const h of [.62,.84])tube([[a,y0+h,b0-.3],[a,y0+h,b0],[a,y1+h,b1],[a,y1+h,b1+.3]],.019,cream,{l,n:6});for(const t of [.1,.4,.7,.95])cyl([a,y0+(y1-y0)*t+.8,b0+(b1-b0)*t],[a+(a<-3?-.09:.09),y0+(y1-y0)*t+.76,b0+(b1-b0)*t],.01,.01,steel,{l,n:4})}
  side(-5.51,F2,m3);side(-.89,F3,m3);side(-.89,F2,m2);side(-5.51,F1,m2)
  for(const y of [m2,m3])for(const h of [.62,.84])tube([[-5.51,y+h,b1+.3],[-5.51,y+h,-2.62],[-.89,y+h,-5.3],[-.89,y+h,b1+.3]],.019,cream,{l,n:6})
  // 紺壁と白壁の絵。実写で確認した位置と青の配色だけを独自の面で表す。
  const art=(a,b,y,w,h,dir,c)=>{const n=[dir[1]*.03,-dir[0]*.03],s=6;for(let i=0;i<s;i++){const y1=y-h*i/s,y0=y-h*(i+1)/s,k=i/(s-1),col=c[0].map((v,j)=>v+(c[1][j]-v)*k);quad([a-n[0],y0,b-n[1]],[a+dir[0]*w-n[0],y0,b+dir[1]*w-n[1]],[a+dir[0]*w-n[0],y1,b+dir[1]*w-n[1]],[a-n[0],y1,b-n[1]],col,{l,kind:8})}}
  const pale=[.78,.80,.78],blue=[.05,.17,.42],deep=[.015,.05,.11];art(-5.6,-10.2,F2+3.3,.85,1.5,[0,1],[pale,[.10,.33,.62]]);art(-5.6,-8.6,F2+4.1,.8,1.5,[0,1],[[.45,.66,.75],pale]);art(-5.6,-7,F2+4.7,.7,1.2,[0,1],[deep,[.3,.42,.48]])
  {const d=dirOf([-5.6,-2.43],[-.8,-5.2]);art(-3.3,-3.75,m2+2.2,.7,1.35,d,[[.70,.68,.6],deep])}art(-.8,-7.2,m2+2.7,.6,1.5,[0,-1],[blue,[.02,.07,.25]]);art(-.8,-8.6,F2+1.9,.9,1.6,[0,-1],[pale,[.12,.35,.6]]);art(-.8,-10.2,F2+2.3,.8,1.4,[0,-1],[[.6,.72,.76],[.35,.52,.62]])
  sign('upstairs',[-5.57,F2+1.95,-13.3],[0,1],.9,{gain:.75});sign('exitShop',[.3,F2+2.2,-11.33],[1,0],.6,{gain:.8})
  // 3階の広間、屋上へのガラス扉、球形灯。
  poly('lobby3',F3,[.55,.54,.52],l);floor([[-5.6,-15],[5.4,-15],[5.4,-10.8],[-.8,-10.8],[-.8,-5.2],...[...CORNER3].reverse()],top,[.80,.75,.68],{l,kind:7});wall([[-5.6,-15],[5.4,-15]],F3,top,white,{l});wall([[5.4,-11.3],[-.8,-11.3]],F3,top,white,{l})
  quad([-5.6,F3-.3,b0],[-3.2,F3-.3,b0],[-3.2,F3,b0],[-5.6,F3,b0],white,{l});quad([-5.6,F3+.1,b0],[-3.2,F3+.1,b0],[-3.2,F3+.95,b0],[-5.6,F3+.95,b0],[.78,.74,.70],{l});tube([[-5.6,F3+1.08,b0],[-3.2,F3+1.08,b0]],.02,cream,{l})
  {const [p,q]=DOOR3;for(const b of [p+.03,(p+q)/2-.03,(p+q)/2+.03,q-.03])box(-5.85,b,F3,F3+2.25,.07,.07,0,[.72,.72,.70],{l});for(const y of [F3+.04,F3+1.02,F3+2.22])tube([[-5.85,y,p],[-5.85,y,q]],.035,[.72,.72,.70],{l,n:4});for(const [a,b] of [[p+.07,(p+q)/2-.07]])glass.quad([-5.85,F3+.06,a],[-5.85,F3+.06,b],[-5.85,F3+2.2,b],[-5.85,F3+2.2,a],[0,0],[1,0],[1,1],[0,1]);leaf([-5.9,q-.03],[-6.72,q-.03],F3,2.2,[.70,.70,.68],l);floor([[-6.1,p],[-5.5,p],[-5.5,q],[-6.1,q]],F3+.004,[.2,.2,.2],{l})}
  const r=rnd(909);for(let i=0;i<62;i++){const a=-5.1+3.9*r(),b=-10.6+5.4*r(),y=F3+1.55+.75*r()-(b>-6.5?.1:0);if(b>-5.1+(-.8-a)*.577-.5)continue;cyl([a,y+.09,b],[a,top,b],.006,.006,black,{l,n:4});cyl([a,y+.07,b],[a,y+.11,b],.03,.03,[.62,.42,.12],{l,n:6});ball(a,y,b,.082,.082,.082,[1.7,1.5,1.12],{kind:1,n:8})}
  for(const [a,b,y] of [[-3.2,-13.6,F2+3.1],[0,-13.3,F2+3.1],[2.6,-12.6,F2+3.1],[-4,-14,F1+3.35],[-1.6,-14,F1+3.35],[-6.8,-15.2,F1+2.95],[-2,-13.4,top],[2.5,-13.4,top]])lamp(a,b,y,[2.4,1.9,1.2],.05)
  // 1階。飲食入口と出口を兼ねる広間。王室の肖像は人物を描かず額と位置だけにとどめる。
  poly('lobby1',F1,[.58,.54,.48],l,5);floor([[-5.6,-16.7],[-.6,-16.7],[-.6,-11.3],[-5.6,-11.3]],F1+3.35,[.76,.72,.66],{l,kind:7});floor([[-7.86,-16.7],[-5.6,-16.7],[-5.6,-13.6],[-7.86,-13.6]],F1+2.95,[.76,.72,.66],{l,kind:7});wall([[-5.6,-16.7],[-5.6,-13.6]],F1+2.95,F1+3.35,white,{l})
  wall([[-7.8,-14.35],[-7.8,-13.6],[-5.6,-13.6]],F1,F1+2.95,white,{l});wall([[-7.8,-16.15],[-7.8,-16.7],[-.6,-16.7],[-.6,-11.3]],F1,F1+3.35,white,{l});wall([[-7.8,-16.15],[-7.8,-14.35]],2.84,F1+2.95,white,{l});wall([[-.8,-11.3],[-.6,-11.3]],F1,F1+3.35,white,{l});wall([[-.6,-11.3],[-.6,-5.3]],F1,m2,white,{l})
  for(const b of [-16.12,-14.38])leaf([-8.05,b],[-8.9,b],F1,2.5,[.70,.70,.69],l);floor([[-8.2,-16.1],[-6.6,-16.1],[-6.6,-14.4],[-8.2,-14.4]],F1+.01,[.12,.11,.105],{l,kind:4})
  for(const [b,c] of [[-15.75,[.20,.05,.045]],[-14.85,[.07,.075,.09]]]){box(-.68,b,F1+1.15,F1+2.35,.05,.86,0,[.34,.24,.11],{l});quad([-.72,F1+1.21,b-.38],[-.72,F1+1.21,b+.38],[-.72,F1+2.29,b+.38],[-.72,F1+2.29,b-.38],c,{l,kind:8})}
  const flag=(a,b,bands)=>{cyl([a,F1,b],[a,F1+2.1,b],.014,.014,[.6,.45,.18],{l,n:6});cyl([a,F1,b],[a,F1+.05,b],.17,.15,[.3,.28,.24],{l,n:12,cap:true});bands.forEach((c,i)=>{for(let j=0;j<6;j++){const n=bands.length*6,x=(i*6+j)/n,w=.36,p=[a-.03+.05*Math.sin(x*14),b-.02-x*w],q=[a-.03+.05*Math.sin((x+1/n)*14),b-.02-(x+1/n)*w],e=x+1/n;quad([p[0],F1+1-x*.25,p[1]],[q[0],F1+1-e*.25,q[1]],[q[0],F1+2.02-e*.1,q[1]],[p[0],F1+2.02-x*.1,p[1]],c,{l})}})}
  flag(-1.1,-14.05,[[.86,.85,.82],[.86,.85,.82],[.86,.85,.82]]);
  // 日の丸は布のうねりに沿わせて両面へ
  {const at=(u,v,e)=>[-1.13+.05*Math.sin(u*14)+e,F1+1-u*.25+v*(1.02+.15*u),-14.07-u*.36];for(const e of [-.008,.008])for(let i=0;i<14;i++){const u=j=>.5-.42*Math.cos(j*Math.PI/14),r=j=>.2*Math.sin(j*Math.PI/14);quad(at(u(i),.5-r(i),e),at(u(i+1),.5-r(i+1),e),at(u(i+1),.5+r(i+1),e),at(u(i),.5+r(i),e),[.72,.03,.05],{l})}}
  flag(-1.1,-16.1,[[.02,.02,.022],[.86,.62,.04],[.72,.03,.04]]);flag(-1.35,-16.4,[[.02,.05,.24],[.02,.05,.24],[.02,.05,.24]])
  sign('shopNote',[-5.4,F1+1.75,-16.65],[-1,0],.42,{gain:.85});box(-4.6,-16.68,F1,F1+2.1,1,.04,0,[.80,.77,.72],{l});exit(-7.65,F1+2.85,-15.25,[0,-1])}
 // 外壁側の表示。壁面から2cm離し、実写の文言だけを置く。
 sign('restaurant',[-7.9,3.62,-14.5],[0,-1],1.45,{gain:.9});sign('souvenir',[-10.76,3.45,-19.05],[0,-1],1.5,{gain:.9})
 // 売店は屋外からの別入口。店内の実写が得られず、戸口から見える奥行きと棚の輪郭だけ。
 {const l=L.shop;poly('shop',F1,[.52,.50,.47],l);poly('shop',F1+2.95,[.80,.78,.74],l);wall([[-10.2,-19.03],[-10.2,-17.1],[-3,-17.1],[-3,-23.3],[-10.2,-23.3],[-10.2,-20.75]],F1,F1+2.95,white,{l});wall([[-10.2,-20.75],[-10.2,-19.03]],2.84,F1+2.95,white,{l})
  for(const [a,b,w,t] of PROPS.shelves){box(a,b,F1,F1+.12,w,.42,t,[.5,.34,.18],{l});for(let i=0;i<5;i++)box(a,b,F1+.12+i*.42,F1+.15+i*.42,w,.40,t,[.62,.44,.25],{l});const c=Math.cos(t),s=Math.sin(t);for(const m of [-1,1])box(a+c*m*w/2,b+s*m*w/2,F1,F1+1.85,.04,.42,t,[.5,.34,.18],{l})}
  lamp(-8.6,-19.8,F1+2.95);lamp(-6.4,-19.8,F1+2.95);lamp(-6.4,-21.6,F1+2.95);lamp(-8.6,-18.2,F1+2.95)
  glass.quad([-10.3,F1,-20.72],[-10.3,F1,-19.95],[-10.3,2.8,-19.95],[-10.3,2.8,-20.72],[0,0],[1,0],[1,1],[0,1]);for(const b of [-20.72,-19.95])box(-10.3,b,F1,2.82,.05,.05,0,steel,{l})}

 // ==== 3階 食堂 REVIVE ====
 {const l=L.food,top=F3+2.95,y=F3;poly('dining',y,[.46,.33,.21],l,5);poly('dining',top,[.82,.80,.76],l,7)
  wall([[5.4,-15],[13.45,-15],[13.45,5.2]],y,top,navy,{l});wall([[5.4,-11.3],[5.2,-6],[5.05,-3]],y,top,navy,{l});wall([[5.7,5.2],[5.05,2.9]],y,top,navy,{l});wall([[13.45,5.2],[11.6,5.2]],y,top,navy,{l});wall([[11.6,5.2],[5.7,5.2]],y+2.45,top,navy,{l});wall([[5.05,-3],[5.05,2.9]],y+2.45,top,navy,{l})
  quad([11.6,y+.05,5.18],[5.7,y+.05,5.18],[5.7,y+2.45,5.18],[11.6,y+2.45,5.18],[1,1,1],{kind:3,u:0});quad([5.07,y+.05,2.9],[5.07,y+.05,-3],[5.07,y+2.45,-3],[5.07,y+2.45,2.9],[1,1,1],{kind:3,u:0})
  for(const a of [5.8,7.75,9.7,11.55])box(a,5.14,y,y+2.45,.07,.07,0,steel,{l});for(const b of [-2.95,-1,.95,2.85])box(5.1,b,y,y+2.45,.07,.07,0,steel,{l})
  // 酒器棚とカウンター
  const bar=PROPS.bar;box(13.2,-9.5,y,y+2.65,.36,5.4,0,navy,{l});for(let i=0;i<5;i++)box(13,-9.5,y+.95+i*.42,y+.98+i*.42,.34,5.3,0,[.68,.50,.30],{l});for(let i=0;i<6;i++)box(13,-12.1+i*1.05,y+.9,y+2.65,.34,.035,0,[.68,.50,.30],{l})
  const r=rnd(77);for(let i=0;i<4;i++)for(let j=0;j<34;j++){const b=-12+j*.151,tall=i===3;if((j+1)%7===0)continue;if(tall)cyl([12.92,y+2.24,b],[12.92,y+2.24+.17+r()*.05,b],.026,.012,[[.09,.045,.02],[.04,.09,.03],[.12,.09,.05]][j%3],{l,n:6});else{cyl([12.92,y+.985+i*.42,b],[12.92,y+1.03+i*.42,b],.02,.006,[.7,.74,.76],{l,n:5});cyl([12.92,y+1.03+i*.42,b],[12.92,y+1.13+i*.42,b],.028,.038,[.74,.79,.82],{l,n:6})}}
  box(bar[0],bar[1],y,y+1.02,.55,5,0,[.80,.79,.76],{l});box(bar[0],bar[1],y+1.02,y+1.07,.72,5.1,0,[.86,.85,.82],{l});for(let i=0;i<5;i++){const b=bar[1]-2+i;B.chair(bar[0]-.72,b,y,0,[.40,.41,.42],l,.74);cyl([bar[0],top-.08,b],[bar[0],top,b],.04,.04,black,{l,n:8});cyl([bar[0],y+2.35,b],[bar[0],top-.08,b],.005,.005,black,{l,n:4});cyl([bar[0],y+1.98,b],[bar[0],y+2.35,b],.032,.032,[.78,.69,.45],{l,n:9,cap:true})}
  // 窓側の芥子色の長椅子、木の食卓、淡色の椅子
  box(12.95,.8,y,y+.45,.62,7.2,0,[.60,.40,.06],{l});box(13.25,.8,y+.45,y+1.02,.16,7.2,0,[.60,.40,.06],{l})
  for(const [a,b] of PROPS.tables){box(a,b,y+.72,y+.76,.8,.8,0,[.58,.38,.20],{l});cyl([a,y,b],[a,y+.72,b],.04,.04,black,{l,n:7});cyl([a,y,b],[a,y+.02,b],.26,.24,black,{l,n:12,cap:true});B.chair(a-.72,b,y,0,[.66,.61,.53],l);if(a<11)B.chair(a+.72,b,y,Math.PI,[.66,.61,.53],l);cyl([a,y+.76,b],[a,y+.86,b],.03,.034,[.74,.79,.82],{l,n:6})}
  // 街並みの額。都市名や看板は写真から読めないため描き足さない。
  for(const b of [-1.4,2.3]){box(13.4,b,y+1.45,y+2.05,.03,1.1,0,[.12,.10,.09],{l});for(let i=0;i<7;i++)box(13.375,b-.46+i*.153,y+1.5,y+1.72+.07*(i%3),.012,.13,0,[[.5,.18,.08],[.6,.42,.14],[.16,.32,.42]][i%3],{l})}
  for(const [a,b] of [[7,-13],[10,-13],[7.5,-8],[7.5,-4],[10.5,-4],[7.5,.5],[10.5,.5],[7.5,3.6],[10.5,3.6]])lamp(a,b,top,[2.2,1.8,1.2],.05);cassette(9,-1.8,top,l);cassette(9,-9.6,top,l)}
 // ==== 屋上 ====  会期写真 IMG_3140・3141 の置きソファと生ビールの屋台。
 {const l={amb:[.62,.63,.65],spots:[]};for(const [a,b,t,c,s] of PROPS.bags)B.lounge(a,b,F3-.01,t,c,l,s,9)
  const [a,b]=PROPS.cart,y=F3-.01;box(a,b,y+.55,y+1.05,1.5,.75,0,[.60,.60,.56],{l,kind:9});box(a,b,y+1.05,y+1.09,1.6,.85,0,[.80,.79,.75],{l,kind:9});for(const m of [-.7,.7])for(const n of [-.32,.32])cyl([a+m,y+1.05,b+n],[a+m,y+2.2,b+n],.018,.018,[.62,.62,.6],{l,kind:9,n:6})
  for(const m of [-1,1])quad([a-.85,y+2.2,b+m*.5],[a+.85,y+2.2,b+m*.5],[a+.85,y+2.5,b],[a-.85,y+2.5,b],[.86,.85,.80],{l,kind:9})
  for(const m of [-.42,.42]){const n=20;for(let i=0;i<n;i++){const p=i/n*6.283,q=(i+1)/n*6.283;cyl([a-.2+Math.cos(p)*.42,y+.44+Math.sin(p)*.42,b+m],[a-.2+Math.cos(q)*.42,y+.44+Math.sin(q)*.42,b+m],.017,.017,[.09,.09,.09],{l,kind:9,n:4});if(i%2===0)cyl([a-.2,y+.44,b+m],[a-.2+Math.cos(p)*.42,y+.44+Math.sin(p)*.42,b+m],.008,.008,[.2,.18,.15],{l,kind:9,n:4})}}}

 // ==== 材質と取付 ====
 const canvas=(w,h,draw,scale,alpha)=>{const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;const g=pen(c.getContext('2d',{alpha}),letters);draw(g,scale);const t=new T.CanvasTexture(c);t.premultiplyAlpha=alpha;t.anisotropy=Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||1);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t}
 const q=mobile?.5:1,art=canvas(W,H,drawScreens,q,false),print=canvas(SW,SH,drawSigns,mobile?.75:1,true)
 const make=(body,o={},head='')=>{const m=new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:!!o.clear,depthWrite:!o.clear,
  uniforms:{...light.uniforms,art:{value:art},print:{value:print},...(o.uniforms||{})},
  fragmentShader:varying+air+'uniform float captureFloor;uniform sampler2D art,print;\n// 計算は光の量で行い、最後に会場共通の表示用の明るさへ戻す\nvec3 shown(vec3 c){return pow(max(c,vec3(0.)),vec3(1./2.1));}\n'+head+'void main(){if(P.y<captureFloor)discard;float dark=max(after,night);\n'+body+'}'});m.forceSinglePass=true;return m}
 const solid=make(`
  float k=floor(U.x+.5);vec3 c=col*col;
  if(k<.5){}
  else if(k<1.5)c*=1.35;
  else if(k<2.5||k>5.5&&k<6.5)c*=mix(vec3(1.),vec3(.62,.56,.53),dark);
  else if(k<3.5){float rib=.93+.07*smoothstep(.2,.5,abs(fract(U.y*22.)-.5));rib=mix(rib,.96,smoothstep(.02,.05,fwidth(U.y)));
   // 坂の窓は内照の外装を透かして夜も藤色に明るい。透明な窓(U.yが一定)は夜に暗い。
   float lit=step(1e-6,fwidth(U.y));vec3 late=mix(vec3(.008,.010,.013),vec3(.25,.215,.33)*(1.+.08*sin(P.x*.21)),lit);
   c=mix(vec3(.90,.94,.98)*mix(1.,.62,dusk),late,dark)*rib;}
  if(k>3.5&&k<4.5||k>5.5&&k<6.5){vec2 g=P.xz*3.1;float s=0.,w=.5;for(int i=0;i<4;i++){vec2 q=floor(g),f=fract(g);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(q,vec2(127.1,311.7)),dot(q+vec2(1.,0.),vec2(127.1,311.7)),dot(q+vec2(0.,1.),vec2(127.1,311.7)),dot(q+vec2(1.),vec2(127.1,311.7))))*43758.5453);s+=w*mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);g=g*2.03+7.7;w*=.5;}c*=.72+.58*s;}
  if(k>4.5&&k<5.5){vec2 g=vec2(dot(P.xz,vec2(.958,.287)),dot(P.xz,vec2(-.287,.958)));float row=floor(g.y/.09),x=g.x+fract(sin(row*91.7)*437.5)*1.2,cell=floor(x/1.2);float tone=fract(sin(row*12.9+cell*78.2)*43758.5);float a=fwidth(g.y)/.09;float seam=smoothstep(.0,.04+a,min(fract(g.y/.09),1.-fract(g.y/.09)))*smoothstep(0.,.004+fwidth(x),min(fract(x/1.2),1.-fract(x/1.2))*1.2);c*=(.84+.30*tone)*mix(1.,.72+.28*seam,1.-smoothstep(.3,1.,a));}
  if(k>6.5&&k<7.5){vec2 g=vec2(dot(P.xz,vec2(.958,.287)),dot(P.xz,vec2(-.287,.958)));vec2 e=min(fract(g/vec2(1.82,.91)),1.-fract(g/vec2(1.82,.91)))*vec2(1.82,.91);float a=max(fwidth(g.x),fwidth(g.y));c*=1.-.16*(1.-smoothstep(.002,.006+a,min(e.x,e.y)))*(1.-smoothstep(.05,.2,a));}
  if(k>7.5&&k<8.5)c*=.86+.22*sin(P.y*17.+sin(P.x*9.+P.z*11.)*1.7);
  if(k>8.5)c*=mix(vec3(1.),vec3(.16,.14,.13),dark)*mix(1.,.6,dusk);
  gl_FragColor=vec4(haze(shown(c),P),1.);
 `)
 const shine=make('vec3 c=pow(texture2D(art,U).rgb,vec3(2.1))*1.18+.004;gl_FragColor=vec4(haze(shown(c),P),1.);\n')
 const label=make('vec4 c=texture2D(print,U);if(c.a<.03)discard;gl_FragColor=vec4(haze(shown(pow(min(c.rgb/max(c.a,.001),vec3(1.)),vec3(2.1))*col.r),P),c.a);\n',{clear:true})
 const clearGlass=make('vec3 view=normalize(cameraPosition-P);vec3 n=normalize(cross(dFdx(P),dFdy(P)));float f=1.-abs(dot(n,view));gl_FragColor=vec4(haze(mix(vec3(.045,.05,.05),atmosphere(reflect(-view,n)),.5),P),.07+.4*f*f*f);\n',{clear:true})
 const list=[B.mesh(solid,'S08 館内 壁・什器・像'),screens.mesh(shine,'S08 館内 映像面'),signs.mesh(label,'S08 館内 掲示と壁面の言葉'),glass.mesh(clearGlass,'S08 館内 ガラス扉')]
 mirrors.forEach((m,i)=>{
  const N=36,a=[],b=[];if(segs[i].length>N)throw Error('S08 鏡の線分 '+segs[i].length)
  for(let j=0;j<N;j++){const s=segs[i][j];a.push(s?new T.Vector4(...world(...s[0]),...world(...s[1])):new T.Vector4(9e3,9e3,9e3,9e3+1));b.push(s?new T.Vector4(s[2],s[3],s[4],s[5]):new T.Vector4(-1,-1,0,1))}
  const mat=make(`
   vec2 t=vec2(cos(U.x),sin(U.x));vec3 n=vec3(t.x*.957957+t.y*.286911,0.,t.x*.286911-t.y*.957957);
   vec3 ray=reflect(normalize(P-cameraPosition),n);float best=60.;vec3 c=vec3(.006);
   if(ray.y<0.){float d=(U.y-P.y)/ray.y;if(d<best){best=d;c=vec3(.019,.019,.021)*(1.+.8*exp(-d*.3));}}
   else if(ray.y>.0001){float d=(U.y+4.08-P.y)/ray.y;if(d<best){best=d;c=vec3(.0045);}}
   for(int j=0;j<${N};j++){vec4 s=seg[j];vec2 e=s.zw-s.xy,o=s.xy-P.xz;float z=ray.x*e.y-ray.z*e.x;if(abs(z)<1e-5)continue;
    float d=(o.x*e.y-o.y*e.x)/z,w=(o.x*ray.z-o.y*ray.x)/z;if(d<.12||d>best||w<0.||w>1.)continue;
    float y=(P.y+ray.y*d-U.y-.05)/3.55;if(y<0.||y>1.15)continue;best=d;vec4 q=place[j];
    if(q.x<-1.5){float bar=step(.72,fract(w*41.));float g=fract(sin(floor(w*41.)*12.9+floor(y*17.)*78.2)*43758.5);c=vec3(.008)+vec3(1.5,1.1,.6)*bar*step(.86,g)*step(y,1.);}
    else if(q.x<0.||y>1.)c=vec3(.004);else c=pow(textureLod(art,vec2(mix(q.x,q.y,w),mix(q.z,q.w,y)),clamp(d*.12,0.,2.5)).rgb,vec3(2.1))*1.0;}
   gl_FragColor=vec4(haze(shown(c*.82+vec3(.0025,.003,.0032)),P),1.);
  `,{uniforms:{seg:{value:a},place:{value:b}}},`uniform vec4 seg[${N}],place[${N}];\n`)
  list.push(m.mesh(mat,'S08 館内 鏡壁'+(i+1)))
 })
 meshes.push(...list)
 return {floor:level,dispose(){art.dispose();print.dispose()}}
}
