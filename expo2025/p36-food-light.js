// 北欧館3階の屋上に落ちる家具の影と、空の見え方を、配置の表だけから起動時に作る。画像の素材は使わない。
// plan: R=卓の天板、G=座面、B=背もたれの横桟、A=卓と椅子の下のぼけた陰（u・w 平面、上から見た配置）
// open: 床から 0・0.75・1.6・2.5m の高さで、上向きの面から空が見える割合
import * as T from './lib/three.module.min.js'
import {F,deck,left,right,kitchen,pergola,umbrellas,teak,bistro,fold,seats,tray} from './p36-food-plan.js'
export const area={u:-6.3,w:17,du:19,dw:12}
export const levels=[0,.75,1.6,2.5]
export function planPixels(W,H){
 const out=new Uint8Array(W*H*4),sx=area.du/W,sz=area.dw/H,px=(sx+sz)/2
 // 中心 (u,w)、向き q、半分の幅 (a,b) の四角を、境目をならして書く。
 const rect=(channel,u,w,q,a,b,level=255)=>{
  const c=Math.cos(q),s=Math.sin(q),r=Math.hypot(a,b)+px
  for(let j=Math.max(0,Math.floor((w-r-area.w)/sz));j<=Math.min(H-1,(w+r-area.w)/sz);j++)for(let i=Math.max(0,Math.floor((u-r-area.u)/sx));i<=Math.min(W-1,(u+r-area.u)/sx);i++){
   const x=area.u+(i+.5)*sx-u,z=area.w+(j+.5)*sz-w,d=Math.max(Math.abs(x*c-z*s)-a,Math.abs(x*s+z*c)-b),o=(j*W+i)*4+channel
   const v=level*Math.min(1,Math.max(0,.5-d/px));if(v>out[o])out[o]=v
  }
 }
 const on=(u,w,q,b)=>[u+b*Math.sin(q),w+b*Math.cos(q)]
 for(const [u,w,,,,h=.46,t=0] of teak)rect(0,u,w,-t,h,h)
 for(const [u,w] of bistro)rect(0,u,w,0,fold.half,fold.half)
 rect(0,(tray.u0+tray.u1)/2,(tray.w0+tray.w1)/2,0,(tray.u1-tray.u0)/2,(tray.w1-tray.w0)/2)
 for(const [k,u,w,q] of seats)if(w>deck.w0){
  rect(1,...on(u,w,q,.01),q,k==='fold'?.235:.215,k==='fold'?.17:.185);rect(2,...on(u,w,q,k==='fold'?-.17:-.25),q,k==='fold'?.24:.21,.028)
 }
 // 陰。卓は濃く、座面は薄く重ね、4分の1の細かさで半径およそ25cmにならしてから戻す。
 const w4=W>>2,h4=H>>2
 let soft=new Float32Array(w4*h4),next=new Float32Array(w4*h4)
 for(let j=0;j<h4;j++)for(let i=0;i<w4;i++){let s=0;for(let a=1;a<4;a+=2)for(let b=1;b<4;b+=2){const o=((j*4+a)*W+i*4+b)*4;s+=Math.max(out[o],out[o+1]*.62)}soft[j*w4+i]=s/4}
 for(let pass=0;pass<2;pass++)for(const [n,m,step,jump,r] of [[w4,h4,1,w4,Math.max(1,Math.round(.13/sx/4))],[h4,w4,w4,1,Math.max(1,Math.round(.13/sz/4))]]){
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){let s=0;for(let k=-r;k<=r;k++)s+=soft[j*jump+Math.min(n-1,Math.max(0,i+k))*step];next[j*jump+i*step]=s/(2*r+1)}
  ;[soft,next]=[next,soft]
 }
 const step=(n,m)=>Array.from({length:n},(_,i)=>{const x=Math.min(m-1,Math.max(0,(i+.5)/4-.5)),a=Math.floor(x);return [a,Math.min(m-1,a+1),x-a]}),across=step(W,w4),row=new Float32Array(w4)
 for(let j=0,o=3;j<H;j++){
  const y=Math.min(h4-1,Math.max(0,(j+.5)/4-.5)),b=Math.floor(y)*w4,f=y-Math.floor(y),c=Math.min(h4-1,Math.floor(y)+1)*w4
  for(let i=0;i<w4;i++)row[i]=soft[b+i]*(1-f)+soft[c+i]*f
  for(let i=0;i<W;i++,o+=4){const [a,d,g]=across[i];out[o]=row[a]+(row[d]-row[a])*g}
 }
 return out
}
// 六角の傘の内側か。向かい合う3組の辺との距離で調べる。
const hexagon=umbrellas.map(([u,w,deg,r])=>[u,w,r*.866,...[30,90,150].flatMap(a=>[Math.cos((deg+a)*Math.PI/180),Math.sin((deg+a)*Math.PI/180)])])
function shaded(u,w){
 for(const [a,b,r,c,d,e,f,g,h] of hexagon){const x=u-a,z=w-b;if(x<1.5&&x>-1.5&&z<1.5&&z>-1.5&&Math.abs(x*c+z*d)<r&&Math.abs(x*e+z*f)<r&&Math.abs(x*g+z*h)<r)return true}
 return false
}
function roofed(u){for(const [l,r] of pergola.bays)if(u>l&&u<r)return true;return false}
export function through(u,y,w,[a,b,c]){// 上へ向かう光線が空へ抜ける割合
 let t,p,q,f=1
 if((t=(F+2.8-y)/b)>0){p=u+a*t;q=w+c*t;if(q>pergola.w0&&q<pergola.w1&&roofed(p))f*=.05}
 if((t=(kitchen.low-y)/b)>0){p=u+a*t;q=w+c*t;if(q>kitchen.eave&&p>kitchen.r0&&p<kitchen.r1)return 0}
 if(c>0&&(t=(kitchen.front-w)/c)>0&&y+b*t<kitchen.low&&u+a*t>kitchen.u0&&u+a*t<kitchen.u1)return 0
 if(c<0&&(t=(deck.w0-w)/c)>0&&y+b*t<12.65)return 0
 if(a<0&&(t=(-5.7-u)/a)>0&&y+b*t<10.55)return 0
 if(a>0&&(t=(12.1-u)/a)>0&&y+b*t<10.55)return 0
 if((t=(F+2.25-y)/b)>0&&shaded(u+a*t,w+c*t))f*=.34
 return f
}
export function openPixels(W,H,rays){
 const out=new Uint8Array(W*H*4),set=[]
 for(let i=0;i<rays;i++){const r=Math.sqrt((i+.5)/rays),q=i*2.399963;set.push([r*Math.cos(q),Math.sqrt(1-r*r),r*Math.sin(q)])}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=area.u+(i+.5)*area.du/W,w=area.w+(j+.5)*area.dw/H
  levels.forEach((h,k)=>{let s=0;for(const v of set)s+=through(u,F+h,w,v);out[(j*W+i)*4+k]=255*s/rays})
 }
 return out
}
export const sizes=mobile=>mobile?{plan:[512,320],open:[48,30,20]}:{plan:[768,480],open:[64,40,32]}
export function lightMaps(mobile){
 const {plan,open}=sizes(mobile)
 const make=(data,W,H,mip)=>{const t=new T.DataTexture(data,W,H,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=mip;t.anisotropy=mip?4:1;t.needsUpdate=true;return t}
 return {foodPlan:make(planPixels(...plan),...plan,true),foodOpen:make(openPixels(...open),open[0],open[1],false)}
}
