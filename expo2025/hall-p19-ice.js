// P19。主展示の氷。協会公式写真と来場者の別方向の写真から、足元の接地線と人物の身長で位置と高さを読み取った。
// 位置は写真測量ではなく透視からの推定で、床上の誤差は概ね0.5m。
import * as T from './lib/three.module.min.js'
import {K,Z,rand} from './hall-p19-kit.js'
// 各塊は水平断面の積み重ね。[高さ, 中心のずれs, v, 半径s, 半径v, 回転]
// tilt は頂部の傾き、sides は大まかな稜線の数。
export const bergs=[
 // 右奥の最も高い柱。足元に尖った薄片と、裾でつながる平らな塊。
 {name:'高柱',s:243.9,v:55.02,h:6.2,foot:[1.5,1.34],parts:[
  {seed:3,sides:6,levels:[[0,0,0,1.38,1.08,.2],[.34,0,0,1.42,1.1,.2],[.72,.05,0,1.05,.92,.2],[2.1,.05,-.10,.88,.78,.24],[3.6,.02,-.20,.74,.67,.3],[3.68,.02,-.21,.67,.63,.3],[5.0,-.02,-.30,.60,.56,.36],[6.0,-.03,-.36,.52,.50,.4]],tilt:[-.12,-.34]},
  {seed:17,sides:5,at:[-.72,.78],levels:[[0,0,0,.75,.5,.6],[.4,0,0,.72,.48,.6],[1.2,.05,-.1,.46,.32,.6],[2.02,.12,-.2,.1,.09,.6]],tilt:[.1,.3]},
  {seed:23,sides:6,at:[1.95,.42],levels:[[0,0,0,1.05,.84,.1],[.38,0,0,1.0,.82,.1],[1.1,0,0,.86,.7,.14],[2.05,-.04,0,.7,.56,.2]],tilt:[-.16,.1]},
  {seed:29,sides:7,at:[.95,.35],levels:[[0,0,0,1.5,.8,0],[.3,0,0,1.46,.78,0],[.5,0,0,1.1,.6,0]],tilt:[0,0]}]},
 // 左奥の柱。根元の左右に斜めの薄片。
 {name:'左奥の柱',s:250.15,v:63.0,h:4.9,foot:[1.35,1.4],parts:[
  {seed:41,sides:7,levels:[[0,0,0,1.25,1.3,.1],[.36,0,0,1.28,1.32,.1],[.8,0,0,.95,.98,.1],[2.3,.02,.04,.84,.86,.18],[3.5,.04,.08,.72,.70,.24],[3.6,.05,.13,.62,.60,.24],[4.35,.06,.14,.58,.56,.3],[4.78,.05,.13,.50,.49,.3]],tilt:[-.1,-.12]},
  {seed:43,sides:4,at:[-.82,-.5],levels:[[0,0,0,.62,.62,.3],[.4,0,0,.58,.55,.3],[1.3,.12,.1,.36,.28,.3],[2.1,.26,.2,.07,.07,.3]],tilt:[.1,-.2]},
  {seed:47,sides:5,at:[-.72,.72],levels:[[0,0,0,.64,.6,.8],[.36,0,0,.6,.56,.8],[1.0,.1,-.08,.4,.32,.8],[1.45,.18,-.14,.1,.1,.8]],tilt:[0,.1]}]},
 // 中央奥。北東側へせり上がり、反対側へなだらかに落ちる。
 {name:'斜面の氷',s:249.35,v:59.75,h:4.55,foot:[1.66,1.62],parts:[
  {seed:53,sides:6,levels:[[0,0,0,1.42,1.55,.05],[.4,0,0,1.44,1.56,.05],[1.0,.05,.05,1.2,1.36,.05],[2.1,.1,.16,1.08,1.24,.1],[3.2,.15,.40,.90,.98,.1],[4.1,.18,.66,.66,.64,.14],[4.5,.18,.74,.5,.48,.14]],tilt:[0,.1],cuts:[[0,.786,-.618,2.94],[.05,.06,1,1.34],[.968,.252,.05,1.42],[-.948,.317,-.04,1.38]]},
  {seed:157,sides:5,at:[.95,.25],levels:[[0,0,0,.92,.86,.2],[.3,0,0,.94,.88,.2],[.62,-.1,0,.74,.7,.2],[1.05,-.32,0,.42,.44,.2]],tilt:[-.2,0]},
  {seed:59,sides:5,at:[.15,-1.0],levels:[[0,0,0,.9,.6,0],[.42,0,0,.86,.56,0],[1.15,0,.1,.58,.36,0],[1.5,0,.16,.3,.2,0]],tilt:[0,.2]}]},
 // 中央の大きな塊。広い裾と水平の割れ、左から右へ上がる頂部。
 {name:'中央の塊',s:244.65,v:59.25,h:3.0,foot:[1.32,1.62],parts:[
  {seed:61,sides:8,levels:[[0,0,0,1.18,1.5,0],[.25,0,0,1.28,1.6,0],[.92,0,0,1.24,1.55,0],[1.06,.02,.02,1.0,1.28,0],[1.12,.04,.03,.92,1.12,0]],tilt:[0,0]},
  {seed:67,sides:7,at:[.12,.1],levels:[[1.0,0,0,.92,1.06,.1],[1.5,0,0,.9,1.0,.1],[1.58,0,0,.82,.92,.1],[2.3,0,-.08,.80,.92,.14],[2.74,0,-.12,.68,.82,.16]],tilt:[.05,-.26],cuts:[[0,.93,.36,2.55]]},
  {seed:71,sides:5,at:[-.1,-1.22],levels:[[.2,0,0,.6,.42,0],[.9,0,0,.56,.4,0],[1.5,0,.05,.36,.24,0]],tilt:[0,-.1]}]},
 // 右手前。青黒い筋が走る、上面の広い塊。
 {name:'青い筋の氷',s:241.3,v:57.2,h:1.5,foot:[1.12,1.3],vein:1,parts:[
  {seed:73,sides:7,levels:[[0,0,0,.72,.86,.2],[.2,0,0,.82,.98,.2],[.78,0,0,1.08,1.26,.2],[.92,0,0,1.06,1.24,.2],[1.18,.06,.1,.82,.92,.2],[1.42,.12,.2,.48,.52,.2]],tilt:[.12,.1]}]},
 // 左手前。水平の棚の上に低い峰。
 {name:'峰のある棚氷',s:242.75,v:63.35,h:1.85,foot:[1.2,1.38],parts:[
  {seed:79,sides:8,levels:[[0,0,0,1.02,1.18,.1],[.2,0,0,1.1,1.28,.1],[1.02,0,0,1.18,1.36,.1],[1.1,0,0,1.12,1.3,.1],[1.16,.05,.05,.96,1.08,.1]],tilt:[0,0]},
  {seed:83,sides:5,at:[.18,.12],levels:[[1.08,0,0,.88,1.0,.3],[1.35,.02,.04,.6,.66,.3],[1.7,.04,.1,.2,.24,.3],[1.8,.04,.1,.05,.06,.3]],tilt:[0,0]}]},
 // 手前の低い塊。上面が右へ落ちる。
 {name:'低い塊',s:239.3,v:61.4,h:1.08,foot:[.82,.92],parts:[
  {seed:89,sides:6,levels:[[0,0,0,.7,.8,.12],[.14,0,0,.76,.88,.12],[.7,0,0,.76,.88,.12],[.9,0,.02,.7,.8,.12],[.98,0,.06,.5,.58,.12]],tilt:[.02,.2]}]},
 // 右端手前。丸みのある大きな塊。
 {name:'丸い大氷',s:238.35,v:57.35,h:1.05,foot:[1.18,1.42],parts:[
  {seed:97,sides:9,levels:[[0,0,0,.98,1.2,.3],[.18,0,0,1.1,1.35,.3],[.5,.02,.02,1.08,1.3,.3],[.8,.05,.1,.84,1.0,.3],[1.0,.08,.2,.46,.52,.3]],tilt:[0,.12]}]},
 // 入口の足元の低い塊。
 {name:'足元の氷',s:236.75,v:62.05,h:.86,foot:[.86,1.05],parts:[
  {seed:101,sides:8,levels:[[0,0,0,.72,.9,0],[.16,0,0,.8,1.0,0],[.52,0,0,.76,.94,0],[.74,.02,.04,.54,.66,0],[.82,.02,.04,.28,.34,0]],tilt:[0,.08]}]},
 // 北東の壁ぎわ。公式写真では画面の左端に半分だけ写る。
 {name:'壁ぎわの氷',s:239.45,v:65.25,h:1.12,foot:[.72,.72],parts:[
  {seed:103,sides:7,levels:[[0,0,0,.58,.58,.2],[.2,0,0,.66,.66,.2],[.72,0,0,.66,.66,.2],[.95,.02,-.02,.46,.46,.2],[1.06,.02,-.04,.2,.2,.2]],tilt:[0,-.06]}]}
]
// 閉じた格子に折れと凹みを足した断面の積み重ね。
export function sculpt(kit,mobile){
 const n=mobile?32:54
 for(const b of bergs)for(const part of b.parts){
  const r=rand(part.seed*7919),base=[b.s+(part.at?.[0]||0),b.v+(part.at?.[1]||0)],L=part.levels
  const y0=L[0][0],y1=L[L.length-1][0],rows=Math.max(8,Math.round((y1-y0)*(mobile?4.6:7.6))+5)
  // 稜線のある多角形の半径。面ごとの張り出しを変えて、一様な円筒に見せない。
  const corner=Array.from({length:part.sides},(_,j)=>({a:(j+.18+.64*r())/part.sides*Math.PI*2,q:.9+.2*r()}))
  const phase=Array.from({length:9},()=>r()*6.283)
  const outline=t=>{
   let j=corner.findIndex(e=>e.a>t);if(j<0)j=0
   const p=corner[j],q=corner[(j+corner.length-1)%corner.length]
   let u=t-q.a;if(u<0)u+=6.2832;let w=p.a-q.a;if(w<=0)w+=6.2832
   // 弦までの距離。角は丸めすぎない。
   const x0=q.q,y=0,x1=p.q*Math.cos(w),y2=p.q*Math.sin(w),c=Math.cos(u),s=Math.sin(u)
   const d=x0*y2-x1*y,e=c*(y2-y)-s*(x1-x0)
   return Math.min(1.16,Math.max(.72,d/(e||1e-4)))
  }
  const at=y=>{let j=1;while(j<L.length-1&&y>L[j][0])j++;const a=L[j-1],q=L[j],t=Math.min(1,Math.max(0,(y-a[0])/(q[0]-a[0]||1)));return a.map((e,k)=>e+(q[k]-e)*t)}
  const levels=[...new Set([...Array.from({length:rows+1},(_,j)=>y0+(y1-y0)*j/rows),...L.map(e=>e[0])].map(e=>+e.toFixed(4)))].sort((a,q)=>a-q)
  const m=levels.length+2
  // 平らな割れ面。断面に沿わせた平面を少し内へ入れ、はみ出す点を面の上へ戻す。
  const planes=[...(part.cuts||[]).map(c=>{const l=Math.hypot(c[0],c[1],c[2]);return [c[0]/l,c[1]/l,c[2]/l,c[3]]})]
  for(let j=0;j<part.sides+5;j++){
   const g=(j+.7*r())/(part.sides+5)*Math.PI*2*2,y=y0+(y1-y0)*(.12+.8*r()),e=at(y),o=at(Math.max(y0,y-.25)),q=at(Math.min(y1,y+.25)),a=g+e[5]
   let slope=((o[3]+o[4])-(q[3]+q[4]))/2/.5;slope+=.26*(r()-.5)/(1+.5*(y1-y0));const l=Math.hypot(1,slope),v=[Math.cos(a)/l,slope/l,Math.sin(a)/l]
   const u=e[3]*Math.cos(g),w=e[4]*Math.sin(g),ds=u*Math.cos(e[5])-w*Math.sin(e[5]),dv=u*Math.sin(e[5])+w*Math.cos(e[5])
   // どの高さでも半径の四分の一より深くは削らない。
   let depth=v[0]*(e[1]+ds)+v[1]*y+v[2]*(e[2]+dv)-(.03+.11*r())*(e[3]+e[4])/2
   for(const l of L){const q=Math.hypot(l[3]*Math.cos(a-l[5]),l[4]*Math.sin(a-l[5]));depth=Math.max(depth,v[0]*l[1]+v[1]*l[0]+v[2]*l[2]+q*(1/Math.hypot(1,slope))-.25*q)}
   planes.push([...v,depth])
  }
  kit.sheet((i,j)=>{
   const t=(i%1)*Math.PI*2,row=Math.round(j*m),top=row-levels.length+1,y=levels[Math.min(row,levels.length-1)],e=at(y)
   const f=(y-y0)/(y1-y0||1),a=t+e[5]
   let k=outline((t+.35*Math.sin(f*2.1+phase[0]))%6.2832<0?0:((t+.12*Math.sin(f*3.3+phase[0]))+6.2832)%6.2832)
   // 布を押し込んだような大きな凹みと、縦の襞
   k*=1+.050*Math.sin(3*t+phase[1]+y*1.7)+.034*Math.sin(5*t+phase[2]-y*2.9)+.022*Math.sin(9*t+phase[3]+y*5.1)+.012*Math.sin(17*t+phase[4]-y*8.3)
   const near=Math.max(0,top)/3
   if(top>0)k*=[1,.72,.36,0][top]
   const u=e[3]*k*Math.cos(t),w=e[4]*k*Math.sin(t),ca=Math.cos(e[5]),sa=Math.sin(e[5])
   const ds=u*ca-w*sa,dv=u*sa+w*ca,crown=Math.max(0,f-.55)/.45
   const lift=crown*(part.tilt[0]*ds/(e[3]||1)*.6+part.tilt[1]*dv/(e[4]||1))+(top>0?.05*near*Math.sin(3*t+phase[5])*e[3]:0)
   const o=[e[1]+ds,y+lift+.018*Math.sin(7*t+phase[6]+f*9)*Math.min(1,f*6),e[2]+dv]
   for(const c of planes){const over=o[0]*c[0]+o[1]*c[1]+o[2]*c[2]-c[3];if(over>0)for(let l=0;l<3;l++)o[l]-=over*c[l]*.94}
   return [base[0]+o[0],Math.max(0,o[1]),base[1]+o[2]]
  },n,m,[1,1,1],K.ice,Z.ice,true,(i,j,q)=>[b.vein?1:0,b.h])
 }
}
// 皺の凹凸。繰り返せる正方形の高さと傾きを小さなテクスチャに収める。
export function creases(size=256){
 const r=rand(20250413),cells=[]
 for(const n of [4,8,16,32,64])cells.push([n,Float32Array.from({length:n*n},()=>r()*6.2832)])
 const noise=(o,x,y)=>{
  const [n,g]=cells[o];x=(x%1+1)%1*n;y=(y%1+1)%1*n
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*u*(u*(u*6-15)+10),t=v*v*v*(v*(v*6-15)+10)
  const d=(a,b)=>{const q=g[(j+b)%n*n+(i+a)%n];return Math.cos(q)*(u-a)+Math.sin(q)*(v-b)}
  const a=d(0,0)+(d(1,0)-d(0,0))*s,b=d(0,1)+(d(1,1)-d(0,1))*s
  return a+(b-a)*t
 }
 const h=new Float32Array(size*size)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=i/size,y=j/size,wx=x+.09*noise(0,y,x)+.03*noise(1,x,y),wy=y+.09*noise(0,x+.31,y+.17)+.03*noise(1,y,x)
  // 山と谷が細く走る折れ目。大きな折れほど深い。
  h[j*size+i]=1.05*(1-Math.min(1,3.1*Math.abs(noise(0,wx,wy))))+.7*(1-Math.min(1,2.9*Math.abs(noise(1,wx,wy))))+.4*(1-Math.min(1,2.7*Math.abs(noise(2,wx,wy))))+.2*noise(3,x,y)+.08*noise(4,x,y)
 }
 const data=new Uint8Array(size*size*4),at=(i,j)=>h[(j+size)%size*size+(i+size)%size]
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const o=4*(j*size+i),q=v=>Math.max(0,Math.min(255,Math.round(127.5+127.5*v)))
  data[o]=q((at(i+1,j)-at(i-1,j))*1.7);data[o+1]=q((at(i,j+1)-at(i,j-1))*1.7);data[o+2]=Math.max(0,Math.min(255,Math.round(at(i,j)*112)));data[o+3]=255
 }
 const t=new T.DataTexture(data,size,size,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 return t
}
