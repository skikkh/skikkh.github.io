// S01 コモンズ-C 中央の島とウルグアイ。
// 館内図の楕円の範囲に各国の案内と物販が背中合わせで入る。向きは写真の写り込みと背景から決めた。
import {FLOOR,M} from './hall-s01-kit.js'
const {sin,cos,PI,max,min,hypot}=Math
const oak=0xd9ba8c

// モンテネグロ(正面向き)とスロベニア(奥向き)。
function first(s){
 s.frame([14.2,6.9]);s.begin('島　モンテネグロ・スロベニア','館')
 s.box(0,4.8,0,3.0,.002,.10,0x8b9195);s.grid(1,3,(i,j)=>[i*4.8,3-j,0,[0x83898c,0x959ca1,0xa2abb3,0xa9b4bf][j]])
 s.halo('モンテネグロ',1.12,2.62,0,.27,[[.045,0xb0a88f],[.022,0xd9c48e]]);s.letters('モンテネグロ',1.12,2.62,-.004,.27,0xfff3d2,{k:M.neon,depth:.05,side:0xb79a5a});s.letters('モンテネグロ欧',4.02,2.24,-.004,.092,0xfff3d2,{k:M.neon,depth:.03,side:0xb79a5a})
 s.face(.30,1.62,.92,2.38,-.004,0xffffff,M.print,'共生',[0,0,.6,1]);s.face(3.72,4.30,1.18,2.15,-.004,0xffffff,M.print,'共生',[.62,0,1,1])
 s.box(1.75,3.45,1.12,2.08,-.05,0,0x0c0c0d);s.face(1.78,3.42,1.15,2.05,-.054,0x5a6066,M.mirror)
 // コトル湾の地形模型。写真で追える海岸線を平面の折れ線にし、岸からの距離で起伏を立ち上げる。
 const ax=2.4,az=1.75,n=s.mobile?46:84,m=s.mobile?17:30
 const sea=[[-1.05,-1.60],[-.75,-1.35],[-.25,-1.12],[.10,-.98],[.22,-.72],[.30,-.55],[.28,-.47],[.42,-.50],[.95,-.52],[1.18,-.56],[1,-.62],[.78,-.70],[.55,-.86],[.40,-1.02],[.34,-1.2],[.42,-1.38],[.50,-1.46],[.62,-1.36],[.74,-1.47],[.90,-1.34],[1.05,-1.44],[1.2,-1.28],[1.35,-1.34],[1.42,-1.2],[1.62,-1.18],[1.55,-1.02],[1.72,-.98],[1.62,-.84],[1.38,-.74],[1.30,-.62],[1.55,-.60],[1.8,-.66],[2.2,-.60],[2.7,-.60],[2.7,-2.3],[-1.05,-2.3]]
 const inner=[[-.25,-.30],[-.28,-.20],[-.10,-.22],[.12,-.24],[.35,-.13],[.50,-.16],[.30,-.22],[.10,-.33],[.20,-.40],[.31,-.52],[.24,-.54],[.08,-.38],[-.12,-.32]]
 const shore=(x,z,q)=>{let d=9,o=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [a,b]=q[j],[c,e]=q[i],t=max(0,min(1,((x-a)*(c-a)+(z-b)*(e-b))/((c-a)**2+(e-b)**2)));d=min(d,hypot(x-a-t*(c-a),z-b-t*(e-b)));if((b>z)!==(e>z)&&x<(a-c)*(z-e)/(b-e)+c)o=!o}return o?-d:d}
 const coast=(x,z)=>min(shore(x,z,sea),shore(x,z,inner)),hash=(i,j)=>{const v=sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},soft=t=>t*t*(3-2*t)
 const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=soft(x-i),g=soft(z-j);return(hash(i,j)*(1-f)+hash(i+1,j)*f)*(1-g)+(hash(i,j+1)*(1-f)+hash(i+1,j+1)*f)*g}
 const rough=(x,z)=>.55*noise(x*2.3+3,z*2.3)+.29*(1-Math.abs(2*noise(x*5.1,z*5.1+7)-1))+.16*noise(x*11,z*11)
 const plan=(i,j)=>{const q=sin(PI/2*(2*i/n-1));return[ax*q,-.05-az*Math.sqrt(max(0,1-q*q))*j/m]},field=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const [x,z]=plan(i,j);field.push([x,z,coast(x,z)])}
 s.grid(n,m,(i,j)=>{const [x,z,e]=field[j*(n+1)+i],r=rough(x,z),g=noise(x*3.7+9,z*3.7)*.7+noise(x*17,z*17)*.3,y=e<0?.80+max(-.05,e*.7):.80+(1-Math.exp(-e/.13))*(.035+.30*r*r)*(1.1-.35*min(1,-z/1.75));return[2.4+x,y,z,g>.60?0x7d7a2c:g>.52?0x948c48:g>.42?0xa89777:g>.30?0xb7a68a:0xc4b69e]},M.concrete)
 s.drum(2.4,-.05,ax,az,.795,.80,0x1465cf,M.floor,{from:PI,to:2*PI,n:40,p:1})
 // 岸に沿って光る青い点線の帯。海岸線の等値線を格子から取り出す。
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>field[b*(n+1)+a]),hit=[];for(let k=0;k<4;k++){const a=q[k],b=q[(k+1)%4];if(a[2]<0!==b[2]<0){const t=a[2]/(a[2]-b[2]);hit.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}
  if(hit.length>1){const [a,b]=hit,l=hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/l*.010,z=(b[0]-a[0])/l*.010;s.quad([[2.4+a[0]-x,.812,a[1]-z],[2.4+b[0]-x,.812,b[1]-z],[2.4+b[0]+x,.812,b[1]+z],[2.4+a[0]+x,.812,a[1]+z]],0x4f7cff,M.glow)}}
 s.drum(2.4,-.05,ax+.09,az+.09,.70,.80,0x4b4c4e,1,{from:PI,to:2*PI,n:40,inner:.955});s.drum(2.4,-.05,ax-.15,az-.15,FLOOR,.70,0x3a3c3f,1,{from:PI,to:2*PI,n:36,cap:null})
 for(const t of[1.22,1.5,1.78])s.box(2.4+(ax+.04)*cos(PI*t)-.06,2.4+(ax+.04)*cos(PI*t)+.06,.80,.803,-.05+(az+.04)*sin(PI*t)-.05,-.05+(az+.04)*sin(PI*t)+.05,0xe9e3e0)
 s.round(2.4,-.05,ax+.09,az+.09)
 // 頭上に交差する線状の灯。
 for(let i=0;i<20;i++){const t=i*2.3,a=2.3+1.9*cos(i*1.9),b=-1.05+.65*sin(i*2.7),y=3.05+.42*((i*5)%7)/7,l=.36+.16*(i%3);s.tube([[a-l*cos(t),y-.05,b-l*sin(t)*.7],[a+l*cos(t),y+.05,b+l*sin(t)*.7]],.013,0xfff0cc,M.glow,5);for(const e of[-.7,.7])s.tube([[a+e*l*cos(t),y+.035*e,b+e*l*sin(t)*.7],[a+e*l*cos(t),4.62,b+e*l*sin(t)*.7]],.0025,0x9a9c9e,1,3)}
 // 裏面。苔の壁を帯状に抜いた光、文字、二枚の画面、湾曲した木の受付。
 s.within([4.8,.32],[-1,0],()=>{
  s.box(-.05,0,0,3.2,-.10,.2,oak,M.wood,1);s.box(4.8,4.85,0,3.2,-.10,.2,oak,M.wood,1);s.box(0,4.8,0,3.2,0,.2,0x4d5926,M.leaf)
  const edge=[[0,2.12],[.5,2.13],[.95,2.02],[1.15,1.72],[1.3,1.42],[1.6,1.26],[2.35,1.16],[2.9,1.1],[3.3,1.02]],top=[[0,3.0],[.35,2.75],[.55,2.4],[.95,2.24],[1.8,2.27],[2.6,2.24],[2.85,2.0],[3.0,1.72],[3.4,1.58],[3.7,1.3],[3.78,.98]]
  // 縁の光は、境の線から内側へ弱まりながら苔を照らす。折れ線は間を補って滑らかにする。
  const smooth=p=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(p.length-1,i+2)];for(let j=0;j<4;j++){const t=j/4;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3)))}}o.push(p.at(-1));return o}
  const strip=(q,side)=>{
   const p=smooth(q),n=p.map((_,i)=>{const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l*side,(b[0]-a[0])/l*side]}),at=(d,b)=>p.map((e,i)=>[min(4.8,max(0,e[0]+n[i][0]*d)),min(3.2,e[1]+n[i][1]*d),b])
   ;[[0,.016,0xf6e64c,M.glow],[.016,.055,0xe2d236,M.leaf],[.055,.12,0xc0b534,M.leaf],[.12,.21,0x9c9a34,M.leaf],[.21,.33,0x7c8332,M.leaf]].forEach(([a,b,c,k],i)=>s.ribbon(at(a,-.010-.0006*(4-i)),at(b,-.010-.0006*(4-i)),c,k));s.ribbon(at(-.03,-.05),at(.0,-.05),0x4c5a26,M.leaf);s.ribbon(at(0,-.05),at(0,-.0),0xf6e64c,M.glow)
  };strip(edge,1);strip(top,-1);strip([[4.0,3.2],[4.05,2.8],[4.3,2.52],[4.8,2.42]],1)
  // 木の匙、額、札、緑の三角旗。絵柄は写真で見える色の配分だけ。
  for(const [x,y,t]of[[1.18,1.72,.35],[1.30,1.60,-.30],[1.38,1.48,.45],[1.27,1.38,-.5],[1.47,1.42,-.15]]){s.tube([[x,y,-.045],[x+.24*sin(t),y-.24*cos(t),-.045]],.010,0xc98a4a,M.wood,5);s.ball(x-.02*sin(t),y+.03,-.05,.032,0xd2954f,1,8,1.4,.35)}
  s.box(2.30,2.72,.94,1.34,-.20,-.17,0x1b1b1c);s.face(2.33,2.69,.97,1.31,-.203,0xefe9dc);s.box(2.37,2.65,1.01,1.27,-.206,-.204,0xd9a24a);s.ball(2.51,1.10,-.206,.075,0x2f2a28,1,12,.8,.03);s.ball(2.45,1.20,-.206,.045,0xd9546a,1,10,1,.03)
  s.quad([[3.24,1.40,-.07],[3.50,1.36,-.07],[3.51,1.47,-.07],[3.25,1.51,-.07]],0xeef0ea);for(const x of[1.06,3.02]){s.tube([[x,.94,-.3],[x+.05,1.40,-.3]],.006,0xc9ab74,M.wood,5);s.quad([[x+.05,1.40,-.3],[x+.05,1.40,-.3],[x+.34,.97,-.33],[x+.02,1.05,-.3]],0x3f8a3a)}
  s.letters('スロベニア欧',1.55,2.72,-.02,.29,0xfffbe6,{k:M.neon,depth:.05,side:0xb8b04a});s.letters('スロベニア',3.05,2.76,-.02,.27,0xfffbe6,{k:M.neon,depth:.05,side:0xb8b04a})
  for(const x of[.06,3.62]){s.box(x,x+1.12,1.18,1.86,-.09,-.01,0x0c0c0d);s.face(x+.03,x+1.09,1.21,1.83,-.094,0xffffff,M.screen,'アルプス')}
  // 折鶴の群れ。
  const fold=[0xd9384a,0x3f7fce,0xf0c33a,0xe88ab8,0x5fae6a,0xf2efe8,0x8a5ab0];for(let i=0;i<88;i++){const x=3.0+s.random()*.62+(i%3?0:s.random()*1.0),y=1.2+s.random()*.95+min(.2,(x-2.95)*.2),c=fold[i%7],t=s.random()*2;s.quad([[x-.035,y+.02*sin(t),-.05],[x,y-.02,-.04],[x+.035,y+.02*cos(t),-.05],[x,y+.028,-.045]],c);s.quad([[x-.008,y,-.045],[x+.008,y,-.045],[x+.03,y+.045,-.07],[x+.026,y+.045,-.07]],c)}
  s.box(.35,4.45,.02,.92,-.42,-.05,oak,M.wood);s.slab(.32,4.48,-.45,-.03,.93,0xe6d0ab,M.wood);for(let i=1;i<7;i++)s.box(.35+i*.585-.004,.35+i*.585+.004,.08,.88,-.425,-.42,0x8f7653)
  for(const [x,h]of[[.62,.2],[1.5,.24],[3.2,.2],[4.1,.22]]){s.drum(x,-.24,.05,.05,.94,1.03,0xb0683f,1,{n:10});s.leaves(16,q=>[x+(q()-.5)*.15,1.05+q()*h*.7,-.24+(q()-.5)*.13],.08)}
  const ring=(R,y)=>Array.from({length:31},(_,i)=>{const t=PI+.30+(PI-.60)*i/30;return[2.4+R*2.62*cos(t),y,-.35+R*2.35*sin(t)]});s.ribbon(ring(1,.06),ring(1,1.0),0xc08f5f,M.wood,1);s.ribbon(ring(.80,.06),ring(.80,1.0),0xa97d52,M.wood,1);s.ribbon(ring(1.03,1.0),ring(.78,1.0),0xe6d0ab,M.wood);s.ribbon(ring(1.03,.95),ring(1.03,1.0),0xe6d0ab,M.wood)
  for(const i of[0,30]){const a=ring(1,.06)[i],b=ring(.8,.06)[i];s.panel([a[0],a[2]],[b[0],b[2]],.06,1,0xa97d52,M.wood,null,[1])}for(let i=0;i<(s.mobile?60:120);i++){const t=PI+.30+(PI-.60)*i/(s.mobile?59:119),a=2.4+2.625*cos(t),b=-.35+2.355*sin(t);s.box(a-.004,a+.004,.07,.94,b-.004,b+.004,0x8a6240)}
  s.drum(2.4,-.35,2.95,2.68,FLOOR,FLOOR+.012,0x7f8c3c,M.leaf,{from:PI,to:2*PI,n:40})
  s.round(2.4,-.35,2.62,2.35)
 })
 s.end()
}

// パナマ(正面向き)とイスラエル(奥向き)。
function second(s){
 s.frame([14.3,15.0]);s.begin('島　パナマ・イスラエル','館')
 // 丸い角の照明棚を左右に、中央に画面と細長い飾り窓。
 const recess=(a0,a1,y0,y1,shelves)=>{
  const r=.16;s.box(a0,a1,y0,y1,.26,.28,0xdba94e,M.wood);for(const [p,q,y,z]of[[a0,a0+.03,y0,y1],[a1-.03,a1,y0,y1]])s.box(p,q,y,z,-.02,.27,0xece6da);for(const y of[y0,y1-.03])s.box(a0,a1,y,y+.03,-.02,.27,0xece6da)
  for(const [x,y,cx,cy,t]of[[a0,y1,a0+r,y1-r,PI],[a1,y1,a1-r,y1-r,PI/2],[a1,y0,a1-r,y0+r,0],[a0,y0,a0+r,y0+r,-PI/2]])s.fillet([x,y],[cx,cy],r,t,t-PI/2,-.022,0xece6da,1,6)
  s.box(a0+.05,a1-.05,y1-.06,y1-.045,.2,.24,0xffdf9c,M.glow);for(const y of shelves){s.box(a0+.03,a1-.03,y,y+.025,.0,.26,0xdcd2c0);s.box(a0+.05,a1-.05,y-.014,y-.004,.2,.24,0xffdf9c,M.glow)}
 }
 const H=2.95;s.box(0,.22,0,H,0,.3,oak,M.wood,1);s.box(1.0,1.18,0,H,0,.3,oak,M.wood,1);s.box(3.05,3.42,0,H,0,.3,oak,M.wood,1);s.box(4.6,4.8,0,H,0,.3,oak,M.wood,1);s.box(.22,1.0,2.52,H,0,.3,oak,M.wood,1);s.box(1.18,3.05,2.42,H,0,.3,oak,M.wood,1);s.box(3.42,4.6,2.52,H,0,.3,oak,M.wood,1)
 for(const [a,b]of[[.22,1.0],[1.18,3.05],[3.42,4.6]])s.box(a,b,.02,.62,0,.3,0xe4dfd3)
 recess(.22,1.0,.62,2.52,[1.1,1.55,2.02]);recess(3.42,4.6,.62,2.52,[1.1,1.62,2.08]);recess(1.18,3.05,.62,1.22,[]);s.face(1.24,2.99,.68,1.16,.25,0x3a4480);s.box(1.16,3.07,1.26,2.38,-.05,.02,0x0c0c0d);s.face(1.19,3.04,1.29,2.35,-.054,0xffffff,M.screen,'群島')
 s.letters('パナマ',2.2,2.66,0,.42,0xffffff,{k:M.neon,depth:.05,side:0xdfe8f2});for(const [a,w]of[[1.0,.3],[3.3,.42],[4.5,.34]])s.drum(a,0,w,.15,H-.18,H-.13,0xe9d3ac,M.wood,{from:PI,to:2*PI,n:14})
 // 棚の額、羽根飾りの小像、鉢、焼き物。
 for(const [x,y,w,h,c]of[[.45,2.05,.2,.16,0x7a5a3a],[3.56,1.64,.22,.26,0x3f5a9a],[3.55,1.12,.2,.28,0xd9c08a],[4.25,1.12,.24,.3,0xb8323a],[4.2,1.65,.2,.24,0xc9662e]]){s.box(x,x+w,y,y+h,.10,.13,0x4a3526);s.face(x+.025,x+w-.025,y+.025,y+h-.025,.096,0xe8dfcc);s.ball(x+w/2,y+h/2,.095,min(w,h)*.26,c,1,8,1.1,.1)}
 for(const [x,c]of[[3.62,0xc93a24],[3.95,0xd9641f],[4.28,0xc24a2c]]){s.drum(x,.13,.045,.045,2.105,2.17,0x6b4a2f,1,{n:9});s.leaves(20,q=>[x+(q()-.5)*.13,2.19+q()*.10,.13],.09,[c,0xe8a02e])}for(const [x,y]of[[.62,2.05]]){s.leaves(26,q=>[x+(q()-.5)*.22,y+.08+q()*.14,.13],.09,[0x4f7a38,0x7f9a4a])}for(const x of[3.9])s.leaves(36,q=>[x+(q()-.5)*.36,2.52+.0*q(),.13],.0)
 for(const [x,h]of[[1.42,.05],[1.95,.2],[2.42,.09],[2.66,.09]])x===1.95?s.ball(x,.81,.13,.12,0x9a6a34,1,14,1,.25):s.drum(x,.13,.045,.045,.655,.655+h,0xa8703c,1,{n:10})
 s.block(-.02,4.82,-.06,.42)
 // 国旗と、灰色の一人掛け、六角の腰掛け。
 s.tube([[3.23,FLOOR,-.22],[3.23,2.42,-.22]],.014,0xcaa24a,M.metal,8);s.ball(3.23,2.45,-.22,.03,0xd9b04a,M.metal,8);s.drum(3.23,-.22,.13,.13,FLOOR,.07,0x2b2c2e,1,{n:14})
 for(let i=0;i<6;i++){const a=3.24+i*.045,b=-.24+.05*(i%2),e=-.24+.05*((i+1)%2),p=(y0,y1,c)=>s.quad([[a,y0-.10*i,b],[a+.045,y0-.10*(i+1),e],[a+.045,y1-.10*(i+1),e],[a,y1-.10*i,b]],c);p(1.72,2.36,i<4?0xf2f0ea:0xc5202e);p(1.08,1.72,i<4?0x174a98:0xf2f0ea)}
 for(const [a,b,t]of[[.75,-1.35,.5],[2.95,-1.6,-.5]]){s.drum(a,b,.42,.40,.12,.44,0x8f8d8a,1,{n:22,cap:0x9d9b97});const c0=t+.15*PI,c1=t+.85*PI;s.drum(a,b,.46,.44,.12,.80,0x8a8885,1,{n:20,from:c0-.5,to:c1+.5,inner:.70,cap:0x9d9b97});s.box(a-.17,a+.17,.45,.68,b+.02,b+.14,0x85837f);s.round(a,b,.44)}
 s.drum(1.88,-1.45,.26,.26,.50,.525,0xe9e8e4,1,{n:20});s.tube([[1.88,.04,-1.45],[1.88,.5,-1.45]],.018,0xb9bbbd,M.metal,7);s.round(1.88,-1.45,.24);for(const [a,b]of[[1.35,-2.05],[3.75,-2.2]]){s.drum(a,b,.2,.2,FLOOR,.42,0x4a6286,1,{n:6});s.round(a,b,.2)}
 s.slab(-.2,5.1,-2.6,0,FLOOR+.012,0xc9ab7c,M.wood)
 // ポジェラの衣装を着せた人台。白地に紫の飾り。
 const x=4.55,z=-.62;s.drum(x,z,.40,.38,FLOOR,1.02,0xefeae6,1,{n:22,taper:.36});for(const [y,r]of[[.18,.41],[.42,.36],[.66,.28]])s.tube(Array.from({length:25},(_,i)=>{const t=2*PI*i/24;return[x+r*cos(t),y+.025*sin(t*6),z+r*.95*sin(t)]}),.022,0x57488c,1,5);s.drum(x,z,.15,.11,1.0,1.38,0xefeae6,1,{n:14});for(const [y,r]of[[1.30,.25],[1.22,.27]])s.drum(x,z,r,r*.72,y,y+.07,y>1.25?0xf2eee9:0x6a5a9c,1,{n:20,taper:.75});s.tube([[x,1.36,z],[x,1.47,z]],.045,0xe9e4dc,1,9);s.ball(x,1.56,z,.085,0xe9e4dc,1,12,1.25);for(let i=0;i<15;i++){const t=PI*i/14;s.ball(x+.125*cos(t),1.59+.10*sin(t),z+.02,.021,0xd9c46a,1,6)}s.round(x,z,.40)
 // 裏のイスラエル側。左官壁に嘆きの壁の案内と、受付台。向きと台の形は推定。
 s.within([4.8,.52],[-1,0],()=>{s.box(0,4.8,0,2.95,0,.2,0x8d8267,M.concrete);s.letters('イスラエル',1.05,2.05,0,.98,0xf4f4ef,{depth:.02,layers:1,side:0xb9b6a8});for(const e of[2.45,3.6]){s.box(e,e+.92,.86,1.92,-.05,0,0x0c0d10);s.face(e+.03,e+.89,.89,1.89,-.054,0xffffff,M.screen,'嘆きの壁')}s.box(.9,3.9,.02,.92,-1.55,-1.05,0x77705c,M.concrete);s.slab(.86,3.94,-1.6,-1.0,.935,0x1a1b1f,M.floor,null,[2]);s.block(.86,3.94,-1.6,-1.0);s.block(0,4.8,-.08,.1)})
 s.end()
}

// クロアチア(正面向き)とガボン(奥向き)。
function third(s){
 s.frame([33.5,6.6]);s.begin('島　クロアチア・ガボン','館')
 s.box(0,5.6,.62,4.02,0,.12,0x111216);s.face(.02,5.58,.64,4.0,-.006,0xffffff,M.screen,'気候');for(const a of[.04,2.8,5.56])s.box(a-.035,a+.035,0,4.02,.12,.22,0x2b2d31)
 // 網目の鋼製台。画面の足元から前へ張り出し、冊子を置く。
 s.box(0,5.6,.10,.60,-.72,-.02,0x6f7376,M.mesh);s.slab(0,5.6,-.76,0,.62,0x8d9194,M.mesh);for(let i=0;i<=6;i++)s.box(i*.925,i*.925+.03,.04,.62,-.76,-.73,0x8d9194,M.metal);s.box(0,5.6,.58,.62,-.77,-.74,0x9ea2a5,M.metal)
 for(let i=0;i<9;i++)s.box(2.35+i*.16+(i>4?.6:0),2.47+i*.16+(i>4?.6:0),.625,.633,-.55,-.36,i%2?0x5a2f28:0xd9d5cc);s.block(-.02,5.62,-.8,.3)
 s.within([5.6,.5],[-1,0],()=>{
  // 裏のガボン側。縦の木格子、葉の帯、国名。格子と文字は館内全景の右端に写る範囲から推定。
  s.box(0,5.6,0,2.7,0,.18,0x3a352c);for(let i=0;i<56;i++)s.box(.02+i*.1,.07+i*.1,.05,2.62,-.05,0,0xcfc4ac,M.wood,1);s.box(0,5.6,2.6,3.1,-.12,.2,0x27461f,M.leaf);s.leaves(420,q=>[q()*5.6,2.45+q()*.72,-.14-.16*q()],.085,[0x4f8f34,0x3a7328,0x6fae45]);s.letters('ガボン',1.6,1.72,-.06,.95,0xf1ece2,{depth:.04,layers:2,side:0x4b4237})
  s.box(2.9,5.0,.02,.95,-1.35,-.85,0x6d5237,M.wood);s.slab(2.86,5.04,-1.4,-.8,.965,0x8f7048,M.wood);s.block(2.86,5.04,-1.4,-.8);s.block(0,5.6,-.1,.1)
 })
 s.end()
}

// サンマリノ(正面向き)とグアテマラ(奥向き)。
function fourth(s){
 s.frame([34.1,15.3]);s.begin('島　サンマリノ・グアテマラ','館')
 // 稜線のように片側へ下がる、角の丸い砂色の衝立。
 const pale=0xe9dcc6,top=t=>2.75-1.55*max(0,(t-.34)/.66)**1.7-(t<.06?.22*(1-t/.06)**2:0)-(t>.95?.35*((t-.95)/.05)**2:0),n=34
 for(let i=0;i<n;i++){const a=4.8*i/n,b=4.8*(i+1)/n,y=top(i/n),z=top((i+1)/n);s.quad([[a,0,0],[b,0,0],[b,z,0],[a,y,0]],pale);s.quad([[a,0,.22],[b,0,.22],[b,z,.22],[a,y,.22]],pale);s.quad([[a,y,0],[b,z,0],[b,z,.22],[a,y,.22]],0xf2e8d6)}
 for(const [a,t]of[[0,0],[4.8,1]])s.panel([a,0],[a,.22],0,top(t),pale);s.face(.35,1.85,1.62,2.32,-.012,0xffffff,M.cut,'紋章');s.face(2.0,3.35,1.18,1.7,-.012,0x4a453e,M.cut,'視界')
 s.drum(2.4,-.95,1.7,.42,.0,.94,pale,1,{n:32});s.drum(2.4,-.95,1.76,.47,.94,.985,0xf4ecdc,1,{n:32});s.tube(Array.from({length:33},(_,i)=>{const t=2*PI*i/32;return[2.4+1.71*cos(t),.90,-.95+.43*sin(t)]}),.012,0xffe2ac,M.glow,4);s.round(2.4,-.95,1.76,.47);s.block(-.02,4.82,-.05,.3)
 // 裏のグアテマラ側。上は木、下は緑の壁に大凧と地図の幕。
 s.within([4.8,.48],[-1,0],()=>{
  s.box(0,4.8,1.28,3.0,0,.2,0xe0c39a,M.wood);s.box(0,4.8,0,1.28,0,.2,0x4f7f45);s.box(0,4.8,1.26,1.30,-.02,0,0x3a3a34)
  const cx=1.75,cy=1.72,R=1.12,m=12,rim=(r,i)=>[cx+r*cos(2*PI*(i+.5)/m),cy+r*sin(2*PI*(i+.5)/m)]
  for(let i=0;i<m;i++){const p=rim(R,i),q=rim(R,i+1),uv=e=>[.5+(e[0]-cx)/(2*R)*.988,.5-(e[1]-cy)/(2*R)*.988];const c=[.5,.5],P=uv(p),Q=uv(q);s.printTriangle([[cx,cy,-.05],[...p,-.05],[...q,-.05]],[c,P,Q],'大凧')}
  for(let i=0;i<96;i++){const t=2*PI*i/96,r=R*cos(PI/12)/cos(((t+PI/12)%(PI/6)+PI/6)%(PI/6)-PI/12);const a=cx+r*cos(t),b=cy+r*sin(t);s.quad([[a,b,-.05],[a+.028*sin(t)*-1,b+.028*cos(t),-.05],[a+.13*cos(t)-.028*sin(t),b+.13*sin(t)+.028*cos(t),-.075],[a+.13*cos(t),b+.13*sin(t),-.075]],[0xe4632c,0xf2e4cf,0xc92f38,0xe4632c][i%4])}
  s.face(3.2,4.6,.62,1.95,-.06,0xffffff,M.print,'グアテマラ地図');s.tube([[3.16,1.96,-.06],[4.64,1.96,-.06]],.012,0xd8dadb,M.metal,6);s.box(.1,1.0,.02,.92,-1.0,-.45,0xefeee9);s.block(0,4.8,-.14,.1);s.block(.1,1.0,-1.0,-.45)
  s.glassLater.push([.12,.98,.92,1.42,-.98,-.47])
 })
 s.end()
}

// 中央奥のウルグアイ。左に売店、中央に大画面、右に金色の棚と線画の塔。
function uruguay(s){
 s.frame();s.begin('ウルグアイ','館')
 const cork=0xcfa56c,gold=0xe0a83c,pine=0xe2bf86,V=19.0,B=24.3
 s.box(20.7,21.15,0,4.42,V,V+.35,cork,M.cork);s.box(24.9,25.35,0,4.42,V,V+.35,cork,M.cork);s.box(21.15,24.9,2.42,4.42,V,V+.35,cork,M.cork);s.box(21.15,24.9,0,.16,V,V+.35,cork,M.cork)
 s.panel([20.7,B],[20.7,V],0,4.42,cork,M.cork);s.panel([25.35,V],[25.35,B],0,4.42,cork,M.cork);s.slab(20.7,25.35,V,B,4.42,cork,M.cork);s.face(20.7,25.35,0,4.42,B,cork,M.cork);s.block(20.7,25.35,V-.12,B)
 s.box(20.82,25.23,2.78,4.28,V-.09,V,0xe6ebee);s.face(20.84,25.21,2.8,4.26,V-.094,0xf4f8fb,M.screen,'ウルグアイ');s.box(20.8,25.25,2.70,2.74,V-.06,V-.02,0xffbe4a,M.glow);s.box(20.76,25.29,4.30,4.33,V-.05,V,0xffbe4a,M.glow)
 // 売店の引き違いの硝子戸越しに見える、灯りの入った棚と瓶。
 s.face(21.15,24.9,.16,2.42,V+.95,gold,M.wood);s.slab(21.15,24.9,V+.1,V+.95,2.42,0xc99a4a,M.wood);for(const a of[21.15,24.9])s.panel([a,V],[a,V+.95],.16,2.42,gold,M.wood)
 for(const y of[.42,.88,1.30,1.72,2.10]){s.box(21.17,24.88,y,y+.03,V+.42,V+.93,pine,M.wood);s.box(21.2,24.85,y+.32,y+.335,V+.88,V+.92,0xffd37a,M.glow)}for(const a of[22.08,23.02,23.95])s.box(a-.02,a+.02,.16,2.42,V+.40,V+.93,pine,M.wood)
 for(let j=1;j<5;j++)for(let i=0;i<30;i++){
  const a=21.32+i*.118,y=[0,.91,1.33,1.75,2.13][j];if((i*7+j*5)%11<(j===4?4:2))continue;if([6,7,14,15,22].includes(i))continue
  if(j===1&&i%3===0){s.box(a-.05,a+.07,y,y+.13+.05*(i%2),V+.5,V+.66,[0x1c1b1c,0xe9e2d2,0x8f2f35][i%4%3]);continue}
  const c=[0x2a3a22,0x4a1a22,0xd9c9a0,0x1f2a2f][(i+j)%4];s.drum(a,V+.55,.033,.033,y,y+.17,c,1,{n:7,cap:null});s.drum(a,V+.55,.013,.013,y+.17,y+.26,c,1,{n:6});s.drum(a,V+.55,.034,.034,y+.05,y+.12,0xeae3d4,1,{n:7,cap:null})
 }
 s.leaves(260,q=>[21.25+q()*3.55,.2+q()*.32,V+.3+q()*.3],.10,[0x5f8f3a,0x7fa84a]);s.leaves(180,q=>[21.25+q()*3.55,2.22+q()*.2,V+.4+q()*.4],.10,[0x5f8f3a,0x7fa84a])
 for(const a of[21.17,22.08,23.0,23.06,23.95,24.88])s.box(a-.025,a+.025,.16,2.42,V+.06,V+.11,pine,M.wood);for(const y of[.18,2.39])s.box(21.15,24.9,y-.03,y+.03,V+.05,V+.12,pine,M.wood)
 // 大画面と、その両側と上の緑。
 const W0=25.35,L0=25.85,L1=30.85,R1=31.45,Z=23.5;s.box(W0,R1,0,.5,Z-.42,Z+.2,cork,M.cork);s.box(L0,L1,.56,4.0,Z-.10,Z,0x0c0c0d);s.box(L0,L1,.5,4.0,Z,Z+.18,0x3b3d41);s.face(L0+.02,L1-.02,.58,3.98,Z-.104,0xffffff,M.screen,'クイズ')
 for(const [a,b,y,z]of[[W0,L0,.5,4.18],[L1,R1,.5,4.18],[L0,L1,4.0,4.18]]){s.box(a,b,y,z,Z,Z+.2,0x2f5a26,M.leaf);s.leaves((b-a)*(z-y)*150,q=>[a+q()*(b-a),y+q()*(z-y),Z-.03-.14*q()],.10,[0x4a8436,0x376b2a,0x64a046])}
 s.box(W0,34.05,4.3,4.42,Z-.02,Z+.1,pine,M.wood);for(let a=26.4;a<31;a+=1.1)s.box(a-.06,a+.06,4.16,4.3,Z-.03,Z+.08,pine,M.wood);for(const a of[27.0,30.0])s.box(a-.19,a+.19,4.42,4.66,Z-.2,Z+.06,0xe9e9e6)
 for(const a of[25.72,30.98])s.box(a-.06,a+.06,1.9,2.5,Z-.34,Z-.2,0xeceae4);s.block(W0,R1,Z-.44,Z+.25)
 // 升棚。縁の内側に灯、升ごとに小画面や品。
 const grid=(n,m,w,h,y0)=>{
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=i*w,y=y0+j*h,k=(i*3+j*2)%7;s.face(a,a+w,y,y+h,.24,gold,M.cork);s.box(a,a+.045,y,y+h,-.02,.24,pine,M.wood,1);s.box(a,a+w,y,y+.045,-.02,.24,pine,M.wood)
   for(const [p,q,e,f]of[[a+.05,a+w-.01,y+h-.03,y+h-.015],[a+.05,a+w-.01,y+.05,y+.062],[a+.05,a+.062,y+.05,y+h-.02],[a+w-.02,a+w-.008,y+.05,y+h-.02]])s.box(p,q,e,f,.20,.235,0xffc44a,M.glow)
   if(k<4){s.box(a+.10,a+w-.06,y+.12,y+h-.10,.12,.17,0x15161a);s.face(a+.12,a+w-.08,y+.14,y+h-.12,.116,0xffffff,M.screen,'棚の画面',[k%2*.5,k>1?.5:0,k%2*.5+.5,k>1?1:.5])}
   else if(k===4)for(let e=0;e<3;e++)s.drum(a+.2+e*.13,.12,.034,.034,y+.05,y+.28,[0x8f2f35,0xd9c9a0,0x2a3a22][e],1,{n:8});else if(k===5){s.box(a+.14,a+w-.14,y+.05,y+.13,.05,.2,0x8f5a3a);s.box(a+.18,a+w-.2,y+.13,y+.19,.06,.19,0xe5dccb)}else for(const e of[.3,.5,.7])s.tube([[a+w*e,y+.06,.2],[a+w*e,y+h-.04,.2]],.008,0xb98a3a,1,4)
  }
  s.box(n*w,n*w+.045,y0,y0+m*h,-.02,.24,pine,M.wood,1);s.box(0,n*w+.045,y0+m*h,y0+m*h+.05,-.02,.24,pine,M.wood)
 }
 s.within([R1,Z-.04],[1,0],()=>{s.box(0,2.6,0,.45,-.02,.24,pine,M.wood);grid(4,5,.64,.72,.45)})
 s.within([34.03,Z],[0,-1],()=>{s.box(0,2.95,0,.45,-.02,.24,pine,M.wood);grid(4,5,.72,.72,.45)});s.panel([34.28,20.5],[34.28,Z+.2],0,4.1,pine,M.wood);s.block(R1,34.3,Z-.1,Z+.25);s.block(33.98,34.32,19.5,Z)
 // 線画の塔。内側から光る白い面に、円弧と直線の黒い線。
 const T0=33.45,T1=34.3,U0=19.5,U1=20.35;for(const [p,q]of[[[T0,U0],[T1,U0]],[[T0,U1],[T0,U0]],[[T1,U0],[T1,U1]],[[T1,U1],[T0,U1]]]){
  s.panel(p,q,.42,4.0,0xf3f7fa,M.glow);const L=.85,e=hypot(q[0]-p[0],q[1]-p[1]);s.within(p,[(q[0]-p[0])/e,(q[1]-p[1])/e],()=>{
   const c=0x15161a,w=(pts)=>s.tube(pts.map(([a,y])=>[a,y,-.012]),.0085,c,1,4);for(const a of[0,.28,.57,L])w([[a,.42],[a,4.0]]);for(let j=0;j<9;j++)w([[0,.42+j*.4475],[L,.42+j*.4475]])
   for(let j=0;j<8;j++){const y=.42+j*.4475,cx=[.14,.43,.71][j%3],m=[(x)=>Array.from({length:13},(_,i)=>[x+.12*cos(PI*i/6),y+.22+.12*sin(PI*i/6)]),(x)=>Array.from({length:7},(_,i)=>[x+.13*cos(PI*i/6),y+.03+.3*sin(PI*i/6)]),(x)=>[[x-.13,y+.02],[x,y+.42],[x+.13,y+.02]]];w(m[j%3](cx));w(m[(j+1)%3]([.43,.71,.14][j%3]))}
  })
 }
 s.box(T0-.03,T1+.03,0,.42,U0-.03,U1+.03,pine,M.wood);s.box(T0-.03,T1+.03,4.0,4.12,U0-.03,U1+.03,pine,M.wood);s.block(T0-.03,T1+.03,U0-.03,U1+.03);s.box(33.95,34.1,4.3,4.42,U0,Z,pine,M.wood);s.box(31.4,34.1,4.3,4.42,U0,U0+.12,pine,M.wood);s.box(31.4,31.52,4.3,4.42,U0,Z,pine,M.wood);for(const v of[20.8,22.1])s.box(31.4,34.1,4.32,4.40,v,v+.09,pine,M.wood)
 // 画面前の革の腰掛けと、棚の前の蝶形の椅子。
 for(const [a,b]of[[26.9,21.9],[27.9,21.5],[28.9,21.8],[29.8,21.4]]){s.drum(a,b,.29,.29,FLOOR+.02,.36,0x9a5a35,1,{n:18,taper:.9,cap:0xa8683f});s.round(a,b,.29)}
 for(const [a,b]of[[32.3,22.5],[33.2,21.7]]){for(const [x,z,X,Z2,h]of[[-.3,-.3,.32,.3,.82],[.3,-.3,-.32,.3,.82],[-.3,.3,.33,-.28,.55],[.3,.3,-.33,-.28,.55]])s.tube([[a+x,FLOOR,b+z],[a+X,h,b+Z2]],.01,0x1b1b1c,1,5);s.quad([[a-.33,.55,b-.28],[a+.33,.55,b-.28],[a+.2,.36,b+.04],[a-.2,.36,b+.04]],0x8a4f2c);s.quad([[a-.2,.36,b+.04],[a+.2,.36,b+.04],[a+.32,.84,b+.32],[a-.32,.84,b+.32]],0xa06238);s.round(a,b,.34)}
 s.end()
}

// ウルグアイの両脇に入る、スロバキアとウクライナの小島。
function wings(s){
 s.frame([17.2,22.3]);s.begin('小島　スロバキア・ウクライナ','館')
 s.box(0,2.9,0,3.35,0,.5,0x9a7350,M.wood);s.box(.12,2.78,2.42,3.28,-.05,0,0x0c0c0d);s.face(.14,2.76,2.44,3.26,-.054,0xffffff,M.screen,'湖畔',[.45,0,1,1]);s.box(.4,2.5,.52,2.2,-.06,0,0x0c0c0d);s.face(.43,2.47,.55,2.17,-.064,0xffffff,M.screen,'城さがし');s.box(1.445,1.455,.55,2.17,-.068,-.06,0x0c0c0d);for(const y of[1.08,1.63])s.box(.43,2.47,y-.004,y+.004,-.068,-.06,0x0c0c0d)
 // 画面を縁取る折り紙。
 const paper=[0xe0405a,0xf2b63a,0x3f8fd0,0x5fb06a,0xe88ab8,0xf4efe6,0x8a5ab0,0xf08030];for(let i=0;i<150;i++){const e=i%3,x=e===0?.2+s.random()*2.5:e===1?.18+s.random()*.18:2.54+s.random()*.18,y=e===0?2.22+s.random()*.15:.55+s.random()*1.75,c=paper[Math.floor(s.random()*8)],t=s.random()*3,r=.045+.03*s.random();s.quad([[x-r*cos(t),y-r*sin(t),-.03],[x+r*sin(t),y-r*cos(t),-.07],[x+r*cos(t),y+r*sin(t),-.03],[x-r*sin(t),y+r*cos(t),-.08]],c)}
 s.block(-.02,2.92,-.12,.55);s.drum(.05,-.35,.13,.13,FLOOR,.24,0x2b2c2e,1,{n:12});s.leaves(50,q=>[.05+(q()-.5)*.36,.28+q()*.45,-.35+(q()-.5)*.3],.13,[0x3f6f35,0x5b8f45]);s.round(.05,-.35,.16)
 // ウクライナ。黄色い台の硝子箱に、送電員の保安帽、背嚢と水筒とカップ。
 s.frame([34.55,22.6]);const y=0xe8b40c;s.box(0,2.6,0,2.9,0,.12,y);s.block(0,2.6,-.02,.14)
 s.box(.1,1.15,.02,.92,-.85,-.1,y);s.box(1.4,2.5,.02,.92,-.85,-.1,y);s.block(.1,1.15,-.85,0);s.block(1.4,2.5,-.85,0);s.glassLater.push([.12,1.13,.92,1.55,-.83,-.12],[1.42,2.48,.92,1.62,-.83,-.12])
 const hx=.60,hz=-.40;for(let j=0;j<6;j++)for(let i=0;i<18;i++){const p=(i,j)=>{const t=2*PI*i/18,e=PI/2*j/6;return[hx+.155*cos(t)*cos(e),1.0+.165*sin(e),hz+.19*sin(t)*cos(e)]};s.quad([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],0xf1f1ee)}s.drum(hx,hz,.168,.205,.985,1.01,0xf4f4f1,1,{n:18,inner:.86});s.drum(hx,hz-.14,.13,.12,.982,.996,0xf4f4f1,1,{n:14,from:PI,to:2*PI});s.face(hx-.075,hx+.075,1.035,1.082,hz-.192,0xffffff,M.print,'札',[.465,.78,.80,.95]);s.slab(.2,1.05,-.82,-.62,.924,0xffffff,M.print,'札',[.43,0,1,1])
 const army=0x7b745a,pack=(a,b,c,d,e,f,k=army)=>s.box(a,b,c,d,e,f,k);pack(1.78,2.14,.93,1.38,-.5,-.26);pack(1.82,2.10,.98,1.22,-.60,-.5,0x857d61);pack(1.84,2.08,1.24,1.36,-.57,-.5,0x6d684f);for(const x of[1.86,1.96,2.06])s.box(x-.014,x+.014,.94,1.36,-.612,-.60,0xa79f82);for(const h of[1.05,1.14])s.box(1.80,2.12,h,h+.022,-.606,-.60,0x9a9377);s.box(1.86,1.99,1.36,1.52,-.5,-.46,0x4f6a44);s.ball(1.62,1.04,-.45,.075,0x46513a,1,12,1.45,.7);s.drum(1.62,-.45,.032,.032,1.13,1.18,0x2b2f26,1,{n:10});s.drum(2.30,-.48,.045,.045,.925,1.05,0xb9bcbe,M.metal,{n:14,cap:null});s.tube([[2.345,1.03,-.48],[2.385,1.0,-.48],[2.345,.95,-.48]],.007,0xb9bcbe,M.metal,5);s.slab(1.5,2.4,-.81,-.66,.924,0xffffff,M.print,'札',[.43,.27,1,.72])
 s.end()
}
function cases(s){
 // 展示箱、売店の戸、入口側の硝子。半透明は一つにまとめて最後に描く。
 s.begin('硝子','硝子',true)
 for(const [o,r,d,q]of s.glassLater.done){s.frame(o,r,d);const [a,b,y,z,e,f]=q;for(const [p,t]of[[[a,e],[b,e]],[[b,f],[a,f]],[[a,f],[a,e]],[[b,e],[b,f]]])s.panel(p,t,y,z,0xc8d6da,M.glass,null,[.05]);s.slab(a,b,e,f,z,0xc8d6da,M.glass,null,[.07])}
 s.frame();s.face(21.17,24.88,.2,2.38,19.08,0xc8d6da,M.glass,null,[.05])
 s.end()
}
export function buildCenter(s){first(s);second(s);third(s);fourth(s);uruguay(s);wings(s);cases(s)}
