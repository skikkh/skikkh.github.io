// 休憩所1（86-5）の布の大屋根。小さな布の札を46段、裾が次の段に重なるように葺いた、五角の星形の屋根。
// 外形は大阪市の2025年の空中写真（昼）、縁と稜線の高さは協会の360度実写580番（夕方、撮影位置はWが柱5本から解いた値）、
// 札の割り、縁の房、裏の透け方は来場者の昼の動画2本と写真6枚。
// 色は、曇りの動画（eKdufRjREC8）、2025年8月の晴れと曇りの写真（ameblo kao-kimagure）、晴れの動画（nJKNn-2y_gg）、空中写真で帯の順と色みがそろった値。
// 桃紫に写る夕方の580番の色は使わない。
import * as T from './lib/three.module.min.js'
import {clearPlan} from './ext-b-warehouses.js'
import {farRing} from './ext-w-fuku-ring.js'
const PLAN=[[-373.4,55],[-339.4,55],[-339.4,90],[-373.4,90]],C=[-354.1,74.3],TOP=12.9,MID=13.3,TAU=Math.PI*2
// 真東から時計回りに5度ごとの、縁までの距離と縁の高さ
const RIM=[10.9,10.9,10.9,10.97,11.49,12.87,14.95,16.62,17.42,17.81,18.11,18.01,17.46,16.42,15.05,13.79,12.69,11.96,11.58,11.34,11.23,11.27,11.44,11.79,12.32,13.12,14.27,15.28,15.67,15.66,15.33,14.6,13.73,13.07,12.56,12.33,12.3,12.33,12.67,13.63,15.42,16.89,17.52,17.5,16.83,15.95,15.23,14.87,14.88,15.43,16.41,17.05,17.19,17.0,16.08,14.52,13.41,12.87,12.63,12.64,12.8,13.08,13.5,13.99,14.33,14.4,14.36,14.12,13.51,12.33,11.29,10.93]
const EAVE=[2.22,2.03,1.87,1.74,1.67,1.75,1.94,2.12,2.3,2.48,2.6,2.67,2.7,2.73,2.83,2.99,3.13,3.23,3.29,3.3,3.3,3.3,3.3,3.3,3.32,3.43,3.63,3.86,3.9,3.87,3.81,3.77,3.73,3.71,3.7,3.7,3.7,3.7,3.7,3.71,3.77,3.83,3.88,3.87,3.83,3.8,3.77,3.73,3.71,3.73,3.77,3.81,3.87,4.0,4.21,4.47,4.83,5.27,5.57,5.77,5.87,5.87,5.78,5.65,5.52,5.32,5.01,4.55,3.93,3.26,2.8,2.47]
const cyc=(a,t)=>{const u=((t/TAU*72)%72+72)%72,i=Math.floor(u),f=u-i,p=a[(i+71)%72],q=a[i],r=a[(i+1)%72],s=a[(i+2)%72];return q+.5*f*(r-p+f*(2*p-5*q+4*r-s+f*(3*(q-r)+s-p)))}
function column(t){
 const e=.004,q=[t,t-e,t+e].map(a=>[cyc(RIM,a),cyc(EAVE,a),Math.cos(a),Math.sin(a)])
 const at=(s,k=0)=>{const [R,H,c,z]=q[k],r=s*((1-s)*MID+s*R);return [C[0]+r*c,H+(TOP-H)*Math.max(0,1-s)**1.2,C[1]+r*z]}
 const N=s=>{const a=at(Math.max(.002,s-e)),b=at(Math.min(1,s+e)),c=at(s,1),d=at(s,2),ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=d[0]-c[0],wy=d[1]-c[1],wz=d[2]-c[2],x=wy*uz-wz*uy,y=wz*ux-wx*uz,z=wx*uy-wy*ux,l=(Math.hypot(x,y,z)||1)*(y<0?-1:1);return [x/l,y/l,z/l]}
 return {at,N}
}
export function roofAt(s,t){
 const R=cyc(RIM,t),H=cyc(EAVE,t),r=s*((1-s)*MID+s*R)
 return [C[0]+r*Math.cos(t),H+(TOP-H)*Math.max(0,1-s)**1.2,C[1]+r*Math.sin(t)]
}
// 会場の座標から、屋根の下面の高さを求める。屋根の外なら null。
export function underRoof(x,z){
 const t=Math.atan2(z-C[1],x-C[0]),d=Math.hypot(x-C[0],z-C[1]),R=cyc(RIM,t);if(d>R)return null
 let a=0,b=1;for(let i=0;i<30;i++){const m=(a+b)/2;if(m*((1-m)*MID+m*R)<d)a=m;else b=m}
 return roofAt(a,t)[1]-.12
}
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
// 頂から縁への布の帯。生成り、黄緑、金、淡い橙、橙、茶みの橙、珊瑚、桃赤、赤紫。帯の境はくっきり変わる。
const BANDS=[[.24,[.95,.90,.74]],[.31,[.95,.90,.65]],[.39,[.94,.90,.52]],[.48,[.97,.84,.41]],[.54,[.97,.79,.51]],[.60,[.95,.62,.41]],[.655,[.89,.62,.43]],[.8,[.95,.54,.48]],[.9,[.95,.49,.47]],[.96,[.92,.40,.43]],[2,[.89,.37,.40]]]
const ramp=s=>BANDS.find(b=>s<b[0])[1]
// 同じ段の1〜6枚は同じ色の布。帯の境は前後1段ほど出入りし、所々に違う布が混じる。
function dye(k,run,s){
 const h=hash(k,run*7+1),j=hash(run,k*3+2),l=.92+.13*hash(run+5,k)
 let c=ramp(s+(h-.5)*.05)
 // 茶みの橙と珊瑚の間を一周する、途切れ途切れの金色の1段
 if(k===29&&j<.72)c=[.97,.80,.36]
 else if(s>.68&&j>.93)c=[.95,.62,.58]
 else if(s>.74&&j<.11)c=[.87,.45,.50]
 else if(s>.84&&j<.24)c=[.93,.34,.43]
 else if(s>.4&&s<.62&&j>.9)c=[.97,.72,.44]
 return c.map(v=>v*l*1.08)
}
let tex
function folds(){
 if(tex)return tex
 // 寄せた薄い布のしわ。縦の寄せが斜めにもつれ、横へ波打つ。色は持たない。
 const w=256,h=64,a=new Uint8Array(w*h*4),wave=(u,q,m,k,p)=>Math.sin(m*u*TAU+k*q*TAU+p)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,q=y/h,bend=.10*wave(u,q,2,1,.4)+.06*wave(u,q,5,-1,2.1)+.035*wave(u,q,9,2,4),U=u+bend
  const ridge=(m,k,p)=>1-Math.abs(wave(U,q,m,k,p))
  const v=.70+.15*ridge(3,1,.3)+.11*ridge(5,-1,1.7)+.09*ridge(8,1,3.1)*(.5+.5*wave(u,q,3,1,.8))+.05*wave(u,q+bend,2,2,1.1)+.03*(hash(x,y)-.5),i=(y*w+x)*4
  a[i]=a[i+1]=a[i+2]=Math.max(0,Math.min(255,v*262));a[i+3]=255
 }
 tex=new T.DataTexture(a,w,h);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=8;tex.needsUpdate=true
 return tex
}
// 裏から見た布。日を透かして表より濃く鮮やかになる。画面での色（sRGB）で持ち、光の強さへ直す。
// 晴れの動画 nJKNn-2y_gg と昼の動画 7TfQVa8MYaE（撮った人が別）で帯の順と濃さがそろった値。
const GLOW=[[.24,[186,136,58]],[.31,[204,150,56]],[.39,[238,222,112]],[.48,[236,176,54]],[.54,[250,214,150]],[.60,[226,126,62]],[.655,[172,78,52]],[.72,[247,202,178]],[.8,[236,130,118]],[.9,[221,72,92]],[.96,[206,62,98]],[2,[192,56,94]]]
const lamp=rgb=>rgb.map(v=>{const c=v/255;return 2.04*Math.pow((c<=.04045?c/12.92:((c+.055)/1.055)**2.4)/.65,.365)})
function through(k,run,s){
 const h=hash(k,run*7+1),j=hash(run,k*3+2),l=.95+.09*hash(run+5,k);let c=GLOW.find(b=>s+(h-.5)*.05<b[0])[1]
 if(k===29&&j<.72)c=[238,190,70]
 else if(s>.68&&s<.9&&j>.94)c=[246,196,184]
 else if(s>.74&&j<.11)c=[200,74,112]
 else if(s>.84&&j<.24)c=[208,52,98]
 else if(s>.4&&s<.62&&j>.9)c=[248,200,110]
 return lamp(c).map((v,a)=>v*l*[.89,.76,.67][a])
}
// 裏の布の札1枚の塗り。布が一重の所は明るく、次の段と重なる裾と両脇は同じ色のまま暗い。境は布の垂れた形にうねり、明るい地に細いしわが走る。
// 札の外の部品（綱、膜、管）は uv の横を負にして区別する。形は2本の昼の動画、nJKNn-2y_gg と 7TfQVa8MYaE に合わせた。
const SHADOW=`base=tint*col;
  if(U.x>=0.){vec2 id=floor(U),q=fract(U),fw=clamp(vec2(length(vec2(dFdx(U.x),dFdy(U.x))),length(vec2(dFdx(U.y),dFdy(U.y)))),.004,1.);
   vec4 h=fract(sin(vec4(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9)),dot(id,vec2(71.7,97.3))))*43758.5453);
   float ends=min(q.x,1.-q.x),near=1.-smoothstep(.10,.45,fw.y);
   float hem=.62+.12*(h.x-.5)+near*(.055*sin(6.283*(q.x*(.7+h.y)+h.z))+.03*sin(6.283*(q.x*3.1+h.w))+.012*sin(6.283*(q.x*7.3+h.x)))-.17*(1.-smoothstep(0.,.2,ends));
   float side=.03+.035*h.y+near*.022*sin(6.283*(q.y*1.3+h.z+q.x));
   float lit=smoothstep(-.5,.5,(hem-q.y)/max(.045,fw.y))*smoothstep(-.5,.5,(ends-side)/max(.03,fw.x));
   lit=mix(lit,.5,smoothstep(.6,1.,fw.y));
   float bend=q.x+.05*sin(6.283*(q.y*.9+h.x)),w=.10+1.5*fw.y;
   float a=1.-smoothstep(0.,w,abs(fract(q.y*2.3+bend*(1.4*h.y-.7)+h.z)-.5)),b=1.-smoothstep(0.,w,abs(fract(q.y*3.7-bend*(2.2*h.w-.6)+h.x)-.5));
   float fold=(a*(.35+.65*sin(3.1416*fract(q.x*.8+h.w)))+.7*b*(.3+.7*sin(3.1416*fract(q.x*1.1+h.y))))*(1.-smoothstep(.10,.35,fw.y));
   base*=mix(vec3(.53,.45,.38),vec3(.95-.17*fold),lit)*(1.+near*.05*sin(6.283*(q.x*1.7+q.y+h.y)));}
  float lambert=.42+.58*abs(dot(n,sun));`
// 表の札1枚の塗り。上の段の裾の影は、ほつれた裾の形にぎざぎざ。布は上から寄せて縫ってあり、細いひだが下へ流れる。
// 縁の房は uv の横が負。約40cmごとに締めた筒で、ひだは縁に直角に走る（動画 nJKNn-2y_gg、Jpl8EsuNpAQ、7TfQVa8MYaE）。
const PLEAT=`base=tint*col;{
   vec2 dx=dFdx(U),dy=dFdy(U),fw=clamp(vec2(length(vec2(dx.x,dy.x)),length(vec2(dx.y,dy.y))),.003,2.);
   if(U.x>=0.){
    vec2 id=vec2(floor(U.x),floor(U.y*.5)),q=vec2(fract(U.x),U.y-2.*id.y);
    vec4 h=fract(sin(vec4(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9)),dot(id,vec2(71.7,97.3))))*43758.5453);
    float x=U.x,sway=.10*sin(3.1*q.y+6.283*h.x)*(h.y-.3)+.03*sin(x*9.+q.y*7.);
    float p1=abs(sin(3.1416*(x*6.+h.z+sway*6.))),p2=abs(sin(3.1416*(x*11.3+h.w+sway*9.+q.y*(h.x-.5)*2.))),p3=abs(sin(3.1416*(x*2.3+h.x+q.y*(h.y-.5)*1.6)));
    float f1=1.-smoothstep(.05,.16,fw.x),f2=1.-smoothstep(.025,.085,fw.x);
    float pleat=f1*.20*(smoothstep(0.,.55,p1)-.80)+f2*.17*(smoothstep(0.,.6,p2)-.78)+(1.-smoothstep(.12,.4,fw.x))*.12*(smoothstep(0.,.5,p3)-.84);
    float rag=.07*sin(x*17.+h.x*6.)*f1+.05*sin(x*41.+h.y*9.)*f2+.08*(h.z-.5);
    float under=1.-smoothstep(-.5,.5,(q.y-.36-rag)/max(.07,fw.y));
    float hem=smoothstep(1.04,1.17,q.y)*(1.-smoothstep(.12,.35,fw.y));
    base*=(1.-.36*under)*(1.+pleat)*(1.+.07*hem)*(.97+.07*h.w);
   }else{
    float s=-U.x,b=abs(fract(s)-.5)*2.,f1=1.-smoothstep(.05,.2,fw.x);
    float a=abs(sin(3.1416*(s*6.3+.35*sin(U.y*11.+s*2.1)+.9*sin(s*1.7)))),c=abs(sin(3.1416*(s*12.7+.3*sin(U.y*13.+s))));
    float tie=fract(sin(floor(s+.5)*91.7)*4375.85);
    base*=(1.-(.08+.34*tie*tie)*smoothstep(.72,1.,b+.10*sin(U.y*23.+s*5.))*(1.-smoothstep(.2,.6,fw.x)))*(1.+f1*(.26*(smoothstep(0.,.6,a)-.8)+.14*(smoothstep(0.,.6,c)-.8)));
   }}
  float lambert=.42+.58*abs(dot(n,sun));`
const ROWS=46
export function roofParts(far){
 const top={P:[],C:[],U:[],I:[]},low={P:[],C:[],U:[],I:[]}
 const put=(o,p,c,u,v)=>{o.P.push(p[0],p[1],p[2]);o.C.push(c[0],c[1],c[2]);o.U.push(u,v);return o.P.length/3-1}
 const quad=(o,a,b,c,d)=>o.I.push(a,b,c,a,c,d)
 const step=far?2:1,ds=1/ROWS
 for(let k=0;k<ROWS;k+=step){
  const s0=.055+(k/ROWS)*.945,d=ds*.945*step,around=[...Array(24)].reduce((l,_,i)=>{const a=roofAt(s0+d/2,i/24*TAU),b=roofAt(s0+d/2,(i+1)/24*TAU);return l+Math.hypot(...a.map((v,j)=>v-b[j]))},0)
  const n=Math.max(far?24:12,Math.round(around/(far?1.3:.62))),cuts=[...Array(n+1)].map((_,i)=>i===n?TAU+(hash(0,k)-.5)*.5/n*TAU:(i+(hash(i,k)-.5)*.5)/n*TAU)
  let run=0,left=2+Math.floor(hash(k,3)*6)
  for(let i=0;i<n;i++){
   if(!left--){run++;left=1+Math.floor(hash(run,k+9)*6)}
   const c=dye(k,run,s0),t0=cuts[i],t1=cuts[i+1],m=far?1:4,drop=0,puff=.6+.9*hash(i+9,k),loose=hash(i+3,k)>.93?.09:0,rows=far?[[0,.8],[1.3,1.02]]:[[0,.96],[.42,1.0],[1.22+drop,1.0]]
   let last
   for(let j=0;j<=m;j++){
    const t=t0+(t1-t0)*j/m,col=column(t),line=rows.map(([v,shade],q)=>{
     const f=q/(rows.length-1),fold=far?0:(hash((i*4+j)%(n*4),k)-.5)*.055*f,sag=far?0:(hash((i*4+j)%(n*4),k+51)-.5)*.34*f*f,s=Math.min(1.004,s0+d*(v+sag)),p=col.at(s),N=col.N(Math.min(.996,s))
     const lift=.012+(far?.03:(q===1?.052:.058)*puff)*(q===1?1:f*f)+fold+loose*f*f*(j===2?1:.4)
     return put(top,p.map((x,a)=>x+N[a]*lift),c.map(x=>x*shade*(1+(far?0:fold*3.2))),i+.0005+.999*j/m,k*2+v)
    })
    if(last)for(let q=0;q+1<line.length;q++)quad(top,last[q],line[q],line[q+1],last[q+1])
    last=line
   }
   // 裏。布が一重の所（段の約6割）は明るく透け、次の段と重なる所は同じ色のまま暗い。境は布の裾の形に波打つ。
   // 影の形は塗りの式（SHADOW）が描く。uv の整数部は札の番号、小数部は札の中の位置。
   const glow=(.95+.09*hash(i,k+77))*(hash(k,91)>.86?.88:1),g=through(k,run,s0).map(v=>v*glow),N=far?1:3;let was
   for(let j=0;j<=N;j++){
    const t=t0+(t1-t0)*j/N,col=column(t),now=[0,1].map(v=>{const s=Math.min(1,s0+d*v),p=col.at(s),n=col.N(Math.min(.996,s));return put(low,p.map((x,a)=>x-n[a]*.022),g,i+.0005+.999*j/N,k+.0005+.999*v)})
    if(was)quad(low,was[0],was[1],now[1],now[0]);was=now
   }
  }
 }
 // 裏の放射状の綱と、縁の内側の白い膜。
 const cables=far?0:30
 for(let i=0;i<cables;i++){const t=(i+.5)/cables*TAU,col=column(t);let last
  for(let k=0;k<=18;k++){const s=.06+.92*k/18,p=col.at(s),N=col.N(Math.min(.996,s)),r=[-Math.sin(t),0,Math.cos(t)],w=.042,q=[-1,1].map(e=>put(low,p.map((x,a)=>x-N[a]*.075+r[a]*w*e),[.98,.90,.88],-1,.5));if(last)quad(low,last[0],q[0],q[1],last[1]);last=q}
 }
 // 膜は、縁が内へ引けた所（柱と柱の間）ほど広い三日月形。その外側に乳白の太い管が通る（動画 nJKNn-2y_gg、Jpl8EsuNpAQ）。
 const M=far?90:900;let hem,ring,tube
 for(let i=0;i<=M;i++){
  const t=i/M*TAU,col=column(t),p=col.at(1),N=col.N(.99),q=col.at(.965-.05*Math.max(0,Math.min(1,(13.6-cyc(RIM,t))/2.4))),w=put(low,p.map((x,a)=>x-N[a]*.05),[1.5,1.44,1.36],-1,.5),z=put(low,q.map((x,a)=>x-N[a]*.055),[1.5,1.44,1.36],-1,.5)
  if(hem)quad(low,hem[1],hem[0],w,z);hem=[w,z]
  if(!far&&i%3===0){
   const m=col.at(.982),u=[Math.cos(t),0,Math.sin(t)],now=[0,1,2,3,4,5,6].map(a=>{const v=a/6*TAU;return put(low,[m[0]+.055*Math.cos(v)*u[0],m[1]-.13+.055*Math.sin(v),m[2]+.055*Math.cos(v)*u[2]],[1.5,1.44,1.36],-1,.5)})
   if(tube)for(let a=0;a<6;a++)quad(low,tube[a],now[a],now[a+1],tube[a+1])
   tube=now
  }
  // 縁の筒。布を巻いて寄せた太い房。
  const o=[Math.cos(t),0,Math.sin(t)],sides=far?4:8,j=i%M,ro=far?.15:.142+.022*Math.sqrt(Math.abs(Math.sin(j/4*Math.PI)))*(.4+1.2*hash(j/4|0,21))+.034*(hash(j,4)-.5),tone=.92+.14*hash(j/4|0,8),cur=[]
  for(let a=0;a<=sides;a++){const u=a/sides*TAU+(far?0:.22*Math.sin(j*.7)),h=Math.sin(u),x=Math.cos(u);cur.push(put(top,[p[0]+o[0]*x*ro,p[1]-.13+h*ro*1.55,p[2]+o[2]*x*ro],(hash(j/16|0,6)>.7?[.81,.29,.35]:[.87,.33,.34]).map(v=>v*tone*(.94+.12*h)*1.1),-.001-i/4,a/sides))}
  if(ring)for(let a=0;a<sides;a++)quad(top,ring[a],ring[a+1],cur[a+1],cur[a])
  ring=cur
 }
 // 中央の柱が受ける、頂の下面の円い板
 for(let i=0;i<24;i++){const f=j=>put(low,[C[0]+.95*Math.cos(j/24*TAU),11.92,C[1]+.95*Math.sin(j/24*TAU)],[.66,.60,.56],-1,.5);low.I.push(put(low,[C[0],11.92,C[1]],[.66,.60,.56],-1,.5),f(i),f(i+1))}
 // 頂の尖った帽子。裾は綿の入った輪のようにふくらむ。
 const a0=[C[0],13.4,C[1]],S=24
 for(let i=0;i<S;i++){const f=(j,r,y)=>{const t=j/S*TAU;return [C[0]+r*Math.cos(t),y+(r>1?.05*Math.sin(j*5):0),C[1]+r*Math.sin(t)]},c=[.93,.92,.80].map(v=>v*(.95+.07*(i%2)))
  quad(top,put(top,f(i,.62,12.86),c,-.001-i*.2,.2),put(top,f(i+1,.62,12.86),c,-.001-i*.2-.2,.2),put(top,f(i+1,1.45,11.93),c.map(v=>v*.95),-.001-i*.2-.2,.9),put(top,f(i,1.45,11.93),c.map(v=>v*.95),-.001-i*.2,.9))
  top.I.push(put(top,a0,c,-.001-i*.2-.1,0),put(top,f(i+1,.62,12.86),c,-.001-i*.2-.2,.2),put(top,f(i,.62,12.86),c,-.001-i*.2,.2))
 }
 // 面の向きをそろえる。表は上、裏は下。縁の筒は外向きに作ってある。
 const face=(o,up,count)=>{for(let i=0;i<count;i+=3){const [a,b,c]=[o.I[i],o.I[i+1],o.I[i+2]].map(k=>k*3),P=o.P,y=(P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]);if((y>0)!==up){const q=o.I[i+1];o.I[i+1]=o.I[i+2];o.I[i+2]=q}}}
 face(low,false,low.I.length)
 return {top,low,face}
}

export function clothRoof(meshes,light,far){
 const name='布の札の大屋根',base=meshes.find(m=>m.geometry?.attributes?.venue)||meshes[0]
 if(!base||meshes.some(m=>m.name.startsWith(name)))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0;let cut=0
 clearPlan(meshes,PLAN,13,t=>{
  const u=t[1].map((v,k)=>v-t[0][k]),v=t[2].map((v,k)=>v-t[0][k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n),lo=Math.min(...t.map(p=>p[1]))
  if(l<1e-7)return true
  // 離れて見る形では、屋根の縁から地面まで灰色の壁でふさがっていた。実物は柱だけの吹き抜けなので外す。売店の棟は残す。
  if(far&&Math.abs(n[1])/l<.3&&lo<1.6){const x=(t[0][0]+t[1][0]+t[2][0])/3,z=(t[0][2]+t[1][2]+t[2][2])/3;if(x>-371.2&&!(x>-353.2&&z<64.3)){cut++;return true}}
  // 地面と、下の平屋の棟（別の部品が受け持つ）は触らない。元の屋根の面は全部外す。
  return !(lo<.55||Math.abs(n[1])/l<.12&&lo<1.6)
 })
 const {top,low}=roofParts(far),white=[.78,.79,.8]
 // 離れて見る形の、屋根の下の木の囲いと白い柱。近くでは休憩所1の部品（W09）が受け持つ。
 if(far&&cut){
  const wall=(a,b,y0,y1,c)=>{const k=[[a,y0],[b,y0],[b,y1],[a,y1]].map(([p,y])=>{top.P.push(p[0],y,p[1]);top.C.push(...c);top.U.push(-.5,.5);return top.P.length/3-1});top.I.push(k[0],k[1],k[2],k[0],k[2],k[3]);const m=[[b,y0],[a,y0],[a,y1],[b,y1]].map(([p,y])=>{top.P.push(p[0],y,p[1]);top.C.push(...c);top.U.push(-.5,.5);return top.P.length/3-1});top.I.push(m[0],m[1],m[2],m[0],m[2],m[3])}
  // 囲いは、近くの形と同じ斜めに切れた円。
  for(const [c,q] of farRing()){for(const o of [[0,1,2,3],[1,0,3,2]]){const k=o.map(n=>{top.P.push(...q[n]);top.C.push(...c);top.U.push(-.5,.5);return top.P.length/3-1});top.I.push(k[0],k[1],k[2],k[0],k[2],k[3])}}
  for(const [i,p] of POSTS.entries()){const [x,top0,z]=postAt(...p),h=LAMPS.includes(i)?LAMP_TOP:top0;wall([x-.06,z],[x+.06,z],0,h,white);wall([x,z-.06],[x,z+.06],0,h,white)}
 }
 // 近くの区画の形でも、150mより遠くからは離れて見る形の粗い札を描く。
 const rough=far?null:roofParts(true),near=[top.I.length,low.I.length]
 if(rough)for(const [o,r]of [[top,rough.top],[low,rough.low]]){const n=o.P.length/3;for(const k of ['P','C','U'])for(const v of r[k])o[k].push(v);for(const i of r.I)o.I.push(i+n)}
 for(const [o,part]of [[top,'表'],[low,'裏']]){
  const g=new T.BufferGeometry(),n=o.P.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(o.P,3));g.setAttribute('color',new T.Float32BufferAttribute(o.C,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.U,2))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(id),1));g.setIndex(o.I);g.computeVertexNormals()
  const cloth=light.material(10,folds(),[1,1,1],true,false,86)
  // 薄い布なので、日の当たらない側も向こうの光を透かして明るい（晴れの動画 Jpl8EsuNpAQ、曇りの動画 eKdufRjREC8）。
  cloth.fragmentShader=cloth.fragmentShader.replace('float lambert=sat(dot(n,sun));','float lambert=.42+.58*abs(dot(n,sun));')
  if(part==='表')cloth.fragmentShader=cloth.fragmentShader.replace('float lambert=.42+.58*abs(dot(n,sun));',PLEAT)
  // 日の裏側の面と、下を向いた縁の房は、向こうの光を透かして濃く明るい。
  if(part==='表')cloth.fragmentShader=cloth.fragmentShader.replace('float lambert=.42+.58*abs(dot(n,sun));','float lambert=.42+.58*abs(dot(n,sun));base*=1.+(.26*smoothstep(.2,-.3,dot(n,sun))+.30*smoothstep(.1,-.6,n.y))*(1.-night);')
  if(part==='裏')cloth.fragmentShader=cloth.fragmentShader.replace('float lambert=.42+.58*abs(dot(n,sun));',SHADOW)
  // 布の下に張った透明な膜。斜めに見る所ほど外の空が白く映る（動画 nJKNn-2y_gg と 7TfQVa8MYaE の昼、360度実写 580 の夕方）。
  if(part==='裏')cloth.fragmentShader=cloth.fragmentShader.replace('float lambert=.42+.58*abs(dot(n,sun));','float lambert=.42+.58*abs(dot(n,sun));float filmGlow=smoothstep(.45,.86,1.-abs(dot(view,n)))*step((dot(view,n)<0.?-n:n).y,-.35);float bay=floor(atan(P.z-74.3,P.x+354.1)*4.7746+15.),sheen=fract(sin(bay*78.23)*4375.85);base=mix(base,vec3(1.12,1.24,1.34),filmGlow*(.16+.34*sheen*sheen));')
  if(!cloth.fragmentShader.includes('.42+.58*abs')||part==='裏'&&!cloth.fragmentShader.includes('filmGlow'))throw Error('布の透けの差し込み先がありません')
  const m=new T.Mesh(g,cloth);m.name=name+' '+part;m.userData.group=86;meshes.push(m)
  if(rough){const n=near[+(part==='裏')],all=o.I.length;g.setDrawRange(0,n);m.onBeforeRender=(r,root,camera)=>{const e=camera.matrixWorld.elements;if(Math.hypot(e[12]-C[0],e[13]-8,e[14]-C[1])>150)g.setDrawRange(n,all-n);else g.setDrawRange(0,n)}}
 }
}
// 柱の頭。元の位置が新しい縁の外へ出る柱は、縁の内側へ寄せる。
export function postAt(x,z){
 const t=Math.atan2(z-C[1],x-C[0]),R=cyc(RIM,t)*.965,d=Math.hypot(x-C[0],z-C[1]),k=Math.min(1,R/d),X=C[0]+(x-C[0])*k,Z=C[1]+(z-C[1])*k
 return [X,underRoof(X,Z),Z]
}
// 屋根を支える白い柱。位置は fuku-columns.js と同じ。最後の1本は580番の実写にあり、元の一覧に無かった柱。
export const POSTS=[[-341.74,69.597],[-345.381,72.089],[-344.035,73.44],[-345.417,75.975],[-345.594,81.787],[-346.868,84.862],[-343.545,84.391],[-340.512,85.839],[-344.503,89.337],[-344.9,78.75]]
// 屋根に届かず、上に投光器が2台ずつ付く独立の柱（POSTS の番号）。高さは昼の動画（nJKNn-2y_gg、7TfQVa8MYaE）を撮影位置から解いた値で約3.55m。
export const LAMPS=[1,4,5],LAMP_TOP=3.55
