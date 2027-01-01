// S01 コモンズ-C 館内の造形部品と材質。
// 館内座標 u は正面左端(入館者から見て左)から右、v は正面から奥、y は世界の高さ。単位m。
import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {fixedPrint} from './static-memory.js'
const OX=-102.8622,OZ=-100.67944,C=.9966841,S=.0813677,TAU=2*Math.PI
const {sin,cos,hypot,abs,min,max,PI}=Math
export const toWorld=(u,y,v)=>[OX-C*u-S*v,y,OZ-S*u+C*v]
export const toHall=(x,z)=>[-C*(x-OX)-S*(z-OZ),-S*(x-OX)+C*(z-OZ)]
export const FLOOR=.03
// 仕上げの番号。3・4・9・10は印刷用の1枚を参照する。
export const M={paint:1,glow:2,print:3,screen:4,floor:5,metal:6,leaf:7,glass:8,cut:9,neon:10,wood:11,concrete:12,slate:13,cork:14,mesh:15,plate:16,mirror:17,chrome:18}
// 天井の直管灯の列。床の映り込みも同じ値から計算する。
export const LAMP={u:13.8,du:5.45,v:3.2,dv:3.4,y:4.55,rows:6,runs:7}

const shader=varying+air+`
uniform float captureFloor;
uniform sampler2D s01Print;
float hashS(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noiseS(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hashS(i),hashS(i+vec2(1.,0.)),f.x),mix(hashS(i+vec2(0.,1.)),hashS(i+vec2(1.,1.)),f.x),f.y);
}
float lampS(vec2 q){
 float row=abs(fract((q.x-13.8)/5.45+.5)-.5)*5.45;
 float run=abs(fract((q.y-3.2)/3.4+.5)-.5)*3.4;
 return (1.-smoothstep(.03,.14,row))*(1.-smoothstep(.56,.68,run))*step(12.,q.x)*step(q.x,43.)*step(1.,q.y)*step(q.y,25.);
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 eye=normalize(cameraPosition-P);
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 if(dot(n,eye)<0.)n=-n;
 vec2 d=P.xz-vec2(-102.8622,-100.67944);
 vec2 room=vec2(-.9966841*d.x-.0813677*d.y,-.0813677*d.x+.9966841*d.y);
 vec2 nr=vec2(-.9966841*n.x-.0813677*n.z,-.0813677*n.x+.9966841*n.z);
 vec2 q=abs(n.y)>.7?room:vec2(abs(nr.x)>abs(nr.y)?room.y:room.x,P.y);
 float px=max(length(fwidth(q)),.0004);
 float fine=1.-smoothstep(.004,.03,px);
 float kind=floor(U.x+.01);
 float edge=1.-abs(dot(n,eye));
 float lateNight=max(night,after);
 float illum=.60+.27*max(0.,n.y)+.05*max(0.,-n.y)+.10*abs(nr.y)+.03*nr.x;
 // 床際の陰り。
 if(abs(n.y)<.7)illum*=.80+.20*smoothstep(0.,.42,P.y);
 vec3 base=col,add=vec3(0.);
 float opacity=1.,lit=1.;
 vec2 ink2=vec2((U.x-kind-.002)/.98,U.y);
 if(kind>17.5){
  // 皺のある鏡面の箔。映る明暗の帯を、反射の向きと緩いうねりから作る。
  vec3 r=reflect(-eye,n);
  float warp=noiseS(q*2.3)*2.6+noiseS(q*6.1+4.)*.9;
  float band=.5+.5*sin(r.y*6.5+r.x*2.+r.z*2.+warp*3.);
  float sky=smoothstep(-.25,.8,r.y);
  base=col*mix(.13,1.2,band*band*(.42+.58*sky));
  add=vec3(.50,.47,.41)*pow(band,12.)*(.30+.70*sky);
 }else if(kind>16.5){
  // 暗い鏡。来場者は映さず、天井灯と足元の明暗だけを返す。
  vec3 r=reflect(-eye,n);
  float up=smoothstep(-.3,.75,r.y);
  base=col*(.35+.65*up);
  add=vec3(.05,.055,.065)*(1.-abs(r.y))+vec3(.32)*pow(edge,4.);
 }else if(kind>15.5){
  vec2 c=fract(q*17.+vec2(.5*floor(mod(q.y*17.,2.)),0.))-.5;
  float rib=1.-smoothstep(.10,.22,abs(abs(c.x+c.y)-.2));
  base*=1.+.55*rib*fine;add=vec3(.05)*rib*fine*edge*edge;
 }else if(kind>14.5){
  vec2 c=abs(fract(q*vec2(24.,11.))-.5);
  float bar=max(smoothstep(.31,.38,c.x),smoothstep(.39,.44,c.y));
  if(fine>.4&&bar<.5)discard;
  base*=mix(.5,1.,max(bar,1.-fine));
 }else if(kind>13.5){
  float g=noiseS(q*vec2(74.,81.)),k=noiseS(q*vec2(29.,33.)+3.);
  base*=1.+fine*(.42*(g-.5)+.30*(k-.5))+.06*(noiseS(q*3.)-.5);
 }else if(kind>12.5){
  // 割肌の積層石。約55mmの段と、段ごとにずれる縦目地。
  float row=floor(q.y/.055),slide=hashS(vec2(row,4.))*3.;
  float tone=hashS(vec2(floor(q.x/.32+slide),row));
  vec2 f=vec2(fract(q.x/.32+slide),fract(q.y/.055));
  float joint=smoothstep(.0,.13,f.y)*smoothstep(.0,.02,f.x);
  base*=mix(1.,(.66+.62*tone)*(.52+.48*joint)*(.88+.24*noiseS(q*63.)),1.-smoothstep(.018,.09,px));
 }else if(kind>11.5){
  float a=noiseS(q*1.7),b=noiseS(q*6.3+7.),c=noiseS(q*41.);
  base*=.80+.26*a+.15*b+.12*fine*(c-.5);
 }else if(kind>10.5){
  // U.y は木目の向き。1未満は横、以上は縦。
  vec2 w=U.y<1.?q:q.yx;
  float shift=hashS(vec2(floor(w.y/.19),2.));
  float grain=noiseS(vec2(w.x*1.3+17.*shift,w.y*31.+3.*noiseS(vec2(w.x*2.1,w.y*5.))));
  float seam=smoothstep(.0,.03,fract(w.y/.19));
  base*=.86+.13*shift+.24*(grain-.5)*(1.-smoothstep(.01,.06,px))-.13*(1.-seam)*fine;
 }else if(kind>8.5){
  vec3 ink=texture2D(s01Print,ink2).rgb;
  if(max(ink.r,max(ink.g,ink.b))<.34)discard;
  base=pow(ink,vec3(2.2))*col;
  if(kind>9.5)lit=0.;
 }else if(kind>7.5){
  vec3 r=reflect(-eye,n);
  float line=pow(.5+.5*sin(5.*r.x+9.*r.y+2.*r.z),24.);
  base=col*(.42+.3*edge);add=vec3(.30,.31,.33)*(line*.5+pow(edge,3.));
  opacity=clamp(U.y+.45*pow(edge,2.5)+.25*line,0.,1.);
 }else if(kind>6.5){
  float a=noiseS(q*vec2(23.,27.)),b=noiseS(q*vec2(61.,57.)+5.),c=noiseS(q*4.1);
  base*=mix(.86,.30+.72*a+.60*b*b,fine*.65+.35)*(.74+.52*c);
 }else if(kind>5.5){
  vec3 r=reflect(-eye,n);
  float brush=noiseS(q*vec2(3.,190.));
  base=col*(.50+.62*smoothstep(-.5,.9,r.y)+.12*fine*(brush-.5));
  add=vec3(.24)*pow(edge,4.)+vec3(.10)*pow(max(0.,sin(3.*r.x+5.*r.z)),6.);
 }else if(kind>4.5){
  // U.y 0 つや消し、1 樹脂系の長尺床、2 黒い光沢床、3 濃色の板床。
  float f=pow(edge,3.);
  base*=.95+.07*noiseS(room*2.3)+.05*fine*(noiseS(room*97.)-.5);
  if(U.y>2.5){
   float run=floor(room.y/.12),off=hashS(vec2(run,1.));
   base*=.78+.40*hashS(vec2(run,floor(room.x/1.1+off*3.)))-.25*(1.-smoothstep(0.,.05,fract(room.y/.12)))*fine;
  }
  if(U.y>1.5&&U.y<2.5){
   vec2 t=abs(fract(room/.6)-.5);
   base*=1.-.35*fine*smoothstep(.492,.497,max(t.x,t.y));
  }
  if(U.y>.5){
   vec3 r=reflect(-eye,n);
   vec2 hit=room+vec2(-.9966841*r.x-.0813677*r.z,-.0813677*r.x+.9966841*r.z)*(4.55-P.y)/max(.05,r.y);
   float gain=U.y>2.5?.35:U.y>1.5?.95:.42;
   add=vec3(1.,.95,.86)*lampS(hit)*gain*(.10+.9*f)+vec3(.09)*f*gain;
  }
 }else if(kind>2.5){
  vec3 ink=texture2D(s01Print,ink2).rgb;
  base=pow(ink,vec3(2.2))*col;
  if(kind>3.5){lit=0.;base*=1.16;}
 }else if(kind>1.5){lit=0.;base*=1.42;}
 // 館内は終日点灯。日中だけ正面の窓際に外光が加わり、夜は露出に合わせて抑える。
 float byWindow=exp(-.33*max(0.,room.y))*smoothstep(13.,17.,room.x)*(1.-smoothstep(38.,42.,room.x));
 vec3 lamp=vec3(1.,.965,.905)*illum*mix(1.,.66,lateNight)+vec3(.30,.34,.38)*byWindow*(1.-lateNight);
 vec3 result=mix(base*mix(1.,.80,lateNight),base*lamp,lit)+add*mix(1.,.7,lateNight);
 gl_FragColor=vec4(haze(result,P),opacity);
}`

// 印刷面と映像面を1枚に詰める。位置は毎回同じになる。
function sheet(mobile){
 const W=4096,H=2816,q=mobile?.5:1
 const canvas=document.createElement('canvas');canvas.width=W*q;canvas.height=H*q
 const g=pen(canvas.getContext('2d'),inkLetters)
 g.scale(q,q);g.fillStyle='#000';g.fillRect(0,0,W,H)
 const rects=new Map()
 const wait=[],rows=[];let foot=0
 const add=(key,w,h,draw)=>{if(wait.some(e=>e[0]===key))throw Error('印刷面の名前が重複しています '+key);wait.push([key,w,h,draw])}
 // 高い面から順に置き、低い面は空いた行の右へ詰める。
 function finish(){
  for(const [key,w,h,draw]of wait.sort((a,b)=>b[2]-a[2])){
   let r=rows.find(e=>e.x+w+4<=W)
   if(!r){
    if(w+4>W||foot+h+4>H)throw Error('印刷面の領域が足りません '+key)
    rows.push(r={x:0,y:foot});foot+=h+4
   }
   const ox=r.x+2,oy=r.y+2
   g.save();g.beginPath();g.rect(ox-1,oy-1,w+2,h+2);g.clip();g.translate(ox,oy)
   draw(g,w,h);g.restore()
   rects.set(key,{s:ox/W,t:oy/H,w:w/W,h:h/H,ratio:w/h});r.x+=w+4
  }
 }
 return {canvas,rects,add,finish,used:()=>[foot,H]}
}

export function studio({meshes,light,mobile}){
 const art=sheet(mobile),parts=[],blocks=[],levels=[],paint=new Map()
 let texture,pos,col,uv,idx,title,zone,clear
 let o=[0,0],r=[1,0],d=[0,1],dim=1,seed=71
 const uniforms={...light.uniforms,s01Print:{value:null}}
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function ink(c){
  if(!paint.has(c))paint.set(c,new T.Color(c).toArray())
  return paint.get(c)
 }
 // 区画ごとの向き。o は原点、r は見る人の右、d は奥。
 function frame(origin=[0,0],right=[1,0],deep=[0,1],tone=1){o=origin;r=right;d=deep;dim=tone}
 const hall=(a,b)=>[o[0]+r[0]*a+d[0]*b,o[1]+r[1]*a+d[1]*b]
 // 一時的に別の壁へ向く。p は原点、[x,y] は見る人の右の向き。
 function within([a,b],[x,y],draw){
  const keep=[o,r,d],p=hall(a,b),right=[r[0]*x+d[0]*y,r[1]*x+d[1]*y],deep=[d[0]*x-r[0]*y,d[1]*x-r[1]*y]
  o=p;r=right;d=deep;draw();[o,r,d]=keep
 }
 // 角の丸い開口の隅。k は角の点、c は円弧の中心。
 function fillet(k,c,R,t0,t1,b,colour,kind=1,n=8,p=0){
  for(let i=0;i<n;i++){const e=t0+(t1-t0)*i/n,f=t0+(t1-t0)*(i+1)/n;quad([[k[0],k[1],b],[c[0]+R*cos(e),c[1]+R*sin(e),b],[c[0]+R*cos(f),c[1]+R*sin(f),b],[k[0],k[1],b]],colour,kind,null,[p])}
 }
 // 折れ線の間を帯でつなぐ。a・b は同じ数の [横,高さ,奥]。
 function ribbon(a,b,c,k=1,p=0){for(let i=1;i<a.length;i++)quad([a[i-1],a[i],b[i],b[i-1]],c,k,null,[p])}
 function begin(name,where,glass=false){title=name;zone=where;clear=glass;pos=[];col=[];uv=[];idx=[]}
 function vertex(a,y,b,c,k,p=0){
  const [u,v]=hall(a,b),t=ink(c)
  pos.push(...toWorld(u,y,v));col.push(t[0]*dim,t[1]*dim,t[2]*dim);uv.push(k,p)
  return pos.length/3-1
 }
 // 見る人の左下、右下、右上、左上の順。part は印刷面の切出し[左,上,右,下]、または仕上げの値1個。
 function quad(p,c,k=1,key,part){
  const e=key&&art.rects.get(key)
  if(key&&!e)throw Error('印刷面がありません '+key)
  const [x0,y0,x1,y1]=part?.length===4?part:[0,0,1,1],i=pos.length/3
  const at=[[x0,y1],[x1,y1],[x1,y0],[x0,y0]]
  p.forEach((v,j)=>e?vertex(...v,c,k+.002+.98*(e.s+e.w*at[j][0]),e.t+e.h*at[j][1]):vertex(...v,c,k,part?.[0]??0))
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 // p0・p1 は見る人の左と右の [a,b]。
 const panel=(p0,p1,y0,y1,c,k,key,part)=>quad([[p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[p0[0],y1,p0[1]]],c,k,key,part)
 const face=(a0,a1,y0,y1,b,c,k,key,part)=>panel([a0,b],[a1,b],y0,y1,c,k,key,part)
 const slab=(a0,a1,b0,b1,y,c,k=1,key,part)=>quad([[a0,y,b0],[a1,y,b0],[a1,y,b1],[a0,y,b1]],c,k,key,part)
 function box(a0,a1,y0,y1,b0,b1,c,k=1,p=0){
  const f=[p]
  panel([a0,b0],[a1,b0],y0,y1,c,k,null,f);panel([a1,b1],[a0,b1],y0,y1,c,k,null,f)
  panel([a0,b1],[a0,b0],y0,y1,c,k,null,f);panel([a1,b0],[a1,b1],y0,y1,c,k,null,f)
  slab(a0,a1,b0,b1,y1,c,k,null,f);if(y0>.06)slab(a0,a1,b0,b1,y0,c,k,null,f)
 }
 // 折れ線に沿う丸棒。
 function tube(points,R,c,k=1,n=6,p=0){
  let last,side
  points.forEach((q,i)=>{
   const e=points[min(points.length-1,i+1)],s=points[max(0,i-1)]
   let t=[e[0]-s[0],e[1]-s[1],e[2]-s[2]];const L=hypot(...t)||1;t=t.map(v=>v/L)
   if(!side){const g=abs(t[1])>.9?[1,0,0]:[0,1,0];side=[t[1]*g[2]-t[2]*g[1],t[2]*g[0]-t[0]*g[2],t[0]*g[1]-t[1]*g[0]]}
   const m=side[0]*t[0]+side[1]*t[1]+side[2]*t[2];side=side.map((v,j)=>v-m*t[j]);const l=hypot(...side)||1;side=side.map(v=>v/l)
   const w=[t[1]*side[2]-t[2]*side[1],t[2]*side[0]-t[0]*side[2],t[0]*side[1]-t[1]*side[0]]
   const rad=Array.isArray(R)?R[i]:R,start=pos.length/3
   for(let j=0;j<n;j++){
    const a=TAU*j/n,x=cos(a)*rad,y=sin(a)*rad
    vertex(q[0]+x*side[0]+y*w[0],q[1]+x*side[1]+y*w[1],q[2]+x*side[2]+y*w[2],c,k,p)
   }
   if(last!==undefined)for(let j=0;j<n;j++){const m=(j+1)%n;idx.push(last+j,last+m,start+j,last+m,start+m,start+j)}
   last=start
  })
 }
 // 細い三角の管。三つの高さの輪を先に置き、面だけを張る。
 function strandIndex(i){for(let j=0;j<2;j++)for(let k=0;k<3;k++){const a=i+j*3+k,b=i+j*3+(k+1)%3;idx.push(a,b,a+3,b,b+3,a+3)}}
 // 円い印刷面のための三角形。uv は印刷面の中の割合。
 function printTriangle(p,at,key,k=3){const e=art.rects.get(key);p.forEach((v,j)=>vertex(...v,0xffffff,k+.002+.98*(e.s+e.w*at[j][0]),e.t+e.h*at[j][1]));const i=pos.length/3-3;idx.push(i,i+1,i+2)}
 // 節を共有する格子。point は [横,高さ,奥,色]。起伏のある面を滑らかな色でつなぐ。
 function grid(nx,ny,point,k=1,p=0){const w=pos.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const [a,y,b,c]=point(i,j);vertex(a,y,b,c,k,p)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const e=w+j*(nx+1)+i,f=e+nx+1;idx.push(e,e+1,f+1,e,f+1,f)}}
 // 楕円の柱。from〜to の角度だけを残すと湾曲した壁や台になる。
 function drum(a,b,ra,rb,y0,y1,c,k=1,{n=28,from=0,to=TAU,cap=c,capKind=k,inner=0,p=0,taper=1}={}){
  const at=(t,s,y,f=1)=>[a+cos(t)*ra*s*f,y,b+sin(t)*rb*s*f]
  for(let i=0;i<n;i++){
   const t=from+(to-from)*i/n,e=from+(to-from)*(i+1)/n
   quad([at(t,1,y0),at(e,1,y0),at(e,1,y1,taper),at(t,1,y1,taper)],c,k,null,[p])
   if(inner)quad([at(t,inner,y0),at(e,inner,y0),at(e,inner,y1),at(t,inner,y1)],c,k,null,[p])
   if(cap!==null)quad([at(t,inner,y1),at(e,inner,y1),at(e,1,y1,taper),at(t,1,y1,taper)],cap,capKind,null,[p])
  }
 }
 function ball(a,y,b,R,c,k=1,n=10,sy=1,sb=1){
  const m=max(4,Math.round(n*.6)),i=pos.length/3
  for(let j=0;j<=m;j++)for(let t=0;t<n;t++){
   const e=PI*j/m,f=TAU*t/n
   const v=vertex(a+R*sin(e)*cos(f),y+R*sy*cos(e),b+R*sb*sin(e)*sin(f),c,k)
   if(j){const w=i+j*n+(t+1)%n;idx.push(v,w,v-n,w,w-n,v-n)}
  }
 }
 // 切文字。奥を暗い層で重ね、最前面だけを文字の色にする。
 function letters(key,a,y,b,h,c=0xffffff,{k=M.cut,depth=.05,layers=3,side=0x2b2c2e,w=0}={}){
  const e=art.rects.get(key)
  if(!e)throw Error('印刷面がありません '+key)
  const W=w||h*e.ratio
  for(let i=0;i<=layers;i++)face(a-W/2,a+W/2,y-h/2,y+h/2,b-depth*(i+1)/(layers+1),i===layers?c:side,i===layers?k:M.cut,key)
  return W
 }
 // 壁に沿う文字の光。暗い色から順に、少しずつずらして重ねる。
 function halo(key,a,y,b,h,rings){
  const e=art.rects.get(key),W=h*e.ratio
  rings.forEach(([d,c],i)=>{for(let j=0;j<8;j++){const t=TAU*j/8,x=a+d*cos(t),z=y+d*sin(t);face(x-W/2,x+W/2,z-h/2,z+h/2,b-.002-.002*i,c,M.neon,key)}})
 }
 // 葉の束。小さい菱形の葉を面から浮かせる。
 function leaves(count,where,size,colors=[0x54803a,0x3d6b2e,0x7ea24d]){
  for(let i=0;i<(mobile?count*.5:count);i++){
   const [a,y,b]=where(random,i),t=random()*TAU,f=size*(.6+.8*random()),lift=(random()-.5)*f
   const c=colors[Math.floor(random()*colors.length)],s=pos.length/3
   vertex(a,y,b,c,1);vertex(a+cos(t)*f*.5,y+lift+f*.22,b+sin(t)*f*.5,c,1)
   vertex(a+cos(t)*f,y+lift,b+sin(t)*f,c,1);vertex(a+cos(t)*f*.5,y+lift-f*.24,b+sin(t)*f*.5+.01,c,1)
   idx.push(s,s+1,s+2,s,s+2,s+3)
  }
 }
 // 通れない範囲を同じ向きの座標で登録する。
 function block(a0,a1,b0,b1){
  const [p,q]=hall(a0,b0),[e,f]=hall(a1,b1)
  blocks.push([min(p,e),max(p,e),min(q,f),max(q,f)])
 }
 function round(a,b,ra,rb=ra){const [u,v]=hall(a,b),s=abs(r[0])>.5;blocks.push([u,v,s?ra:rb,s?rb:ra,'楕円'])}
 function level(a0,a1,b0,b1,height){
  const [p,q]=hall(a0,b0),[e,f]=hall(a1,b1),at=o,x=r,z=d
  levels.push({u0:min(p,e),u1:max(p,e),v0:min(q,f),v1:max(q,f),height:typeof height==='number'?()=>height:
   (u,v)=>height((u-at[0])*x[0]+(v-at[1])*x[1],(u-at[0])*z[0]+(v-at[1])*z[1])})
 }
 // 展示箱の硝子は、置いた時の向きを覚えて最後にまとめる。
 const glassLater={done:[],push(...list){for(const q of list)this.done.push([o,r,d,q])}}
 function end(){
  if(!idx?.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx);geo.computeBoundingSphere()
  const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:shader,vertexColors:true,side:T.DoubleSide,uniforms})
  if(clear){mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true}
  const mesh=new T.Mesh(geo,mat)
  mesh.name='S01 '+title;mesh.userData.group=37;mesh.visible=false
  parts.push({mesh,zone});pos=col=uv=idx=null
 }
 function publish(){
  texture=new T.CanvasTexture(art.canvas);texture.flipY=false;texture.anisotropy=mobile?2:4;fixedPrint(texture)
  uniforms.s01Print.value=texture
  for(const {mesh} of parts)meshes.push(mesh)
 }
 function dispose(){
  texture?.dispose();art.canvas.width=art.canvas.height=1
 }
 return {art,parts,blocks,levels,random,frame,within,fillet,ribbon,begin,end,vertex,quad,panel,face,slab,box,tube,drum,ball,letters,halo,leaves,grid,strandIndex,printTriangle,glassLater,block,round,level,publish,dispose,mobile}
}
