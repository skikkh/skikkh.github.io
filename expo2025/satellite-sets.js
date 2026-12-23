// サテライトスタジオ西の室内セット。窓の外から見える物だけを立体で置く。
// カンテレは2025年5月6日の自社記事の写真3枚と民放onlineの写真、テレビ大阪は採用サイトの写真1枚で形と並びを合わせた。
// 寸法は窓（幅2.65m・高さ1.58m）を物差しに写真から読んだ値で、誤差は約0.1〜0.2m。人物と読めない掲示は置かない。
import {noise,mix,rgb,box,limb,panel} from './satellite-studios.js'
const TAU=Math.PI*2,white=0xf1f0ea,red=0xc8202a,blue=0x1646a8
const ball=(B,p,r,hue,m=8)=>{const k=4;for(let j=0;j<k;j++){const a=-Math.PI/2+Math.PI*j/k,b=a+Math.PI/k;limb(B,[p[0],p[1]+r*Math.sin(a),p[2]],[p[0],p[1]+r*Math.sin(b),p[2]],Math.max(.001,r*Math.cos(a)),Math.max(.001,r*Math.cos(b)),hue,null,{sides:m})}}
// 面の上の丸。向き s,t を持つ板に貼る
const dot=(B,at,s,t,r,hue,n=14)=>{for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;B.tri(at(s,t),at(s+r*Math.cos(a),t+r*Math.sin(a)),at(s+r*Math.cos(b),t+r*Math.sin(b)),rgb(hue));B.tri(at(s,t),at(s+r*Math.cos(b),t+r*Math.sin(b)),at(s+r*Math.cos(a),t+r*Math.sin(a)),rgb(hue))}}
const both=(B,a,b,c,d,hue)=>{B.quad(a,b,c,d,hue);B.quad(d,c,b,a,hue)}
// ミャクミャクの置物。赤い輪と青い胴だけの簡略な形
export function plush(B,W,s,y,d,h){
 const p=(a,b,c=0)=>W(s+a*h,y+b*h,d+c*h);limb(B,p(0,0),p(0,.5),.17*h,.2*h,blue,null,{end:blue,sides:12})
 for(const x of [-.2,.2]){limb(B,p(x*.5,0,.05),p(x*.7,-.0,.2),.07*h,.07*h,blue,null,{end:blue,sides:8});limb(B,p(x*.8,.42),p(x*1.6,.2,.05),.05*h,.045*h,blue,null,{end:blue,sides:8})}
 for(let i=0;i<9;i++){const g=i/9*TAU;ball(B,p(.24*Math.cos(g),.72+.22*Math.sin(g),.03),.105*h,red);if(i%2)ball(B,p(.24*Math.cos(g),.72+.22*Math.sin(g),.12),.045*h,0xf5f5f2,6)}
 ball(B,p(0,.72),.17*h,0xe9ecef)
}
// 白い樹脂の一体いす。脚は台座か木の四本脚
function chair(B,W,s,d,turn,legs){
 const c=Math.cos(turn),q=Math.sin(turn),p=(a,y,e)=>W(s+a*c-e*q,.55+y,d+a*q+e*c),n=8
 const row=[[-.2,.44],[0,.42],[.17,.45],[.235,.56],[.27,.7],[.285,.83]].map(([e,y])=>Array.from({length:n+1},(_,i)=>{const t=i/n*2-1,w=y>.5?.21-.05*Math.max(0,(y-.7)/.13):.23;return p(t*w,y+.05*t*t*(y>.5?0:1),e-.07*t*t*(y>.5?1:0))}))
 for(let j=0;j+1<row.length;j++)for(let i=0;i<n;i++)both(B,row[j][i],row[j][i+1],row[j+1][i+1],row[j+1][i],rgb(white,.9+.1*noise(j+i)))
 if(legs)for(const a of [-1,1])for(const e of [-1,1])limb(B,p(a*.13,.42,e*.12),p(a*.23,0,e*.22),.014,.012,0xd2a871,null,{sides:6})
 else{limb(B,p(0,.03,0),p(0,.42,0),.025,.03,white,null,{sides:8});limb(B,p(0,0,0),p(0,.03,0),.24,.05,white,null,{end:white,sides:18})}
}
// 天井の吊り配管と直管、角形の灯
export function rig(B,W,a,b,{pipe=0xb9bcbd}={}){
 for(const d of [-1.5,-2.9,-4.3]){limb(B,W(a+.25,3.12,d),W(b-.25,3.12,d),.024,.024,pipe,null,{sides:8});for(let i=0;i<5;i++){const s=mix(a+.5,b-.5,i/4);limb(B,W(s,3.12,d),W(s,3.5,d),.006,.006,pipe,null,{sides:5})}}
 limb(B,W((a+b)/2-.9,3.15,-1.1),W((a+b)/2-.9,3.15,-4.8),.024,.024,pipe,null,{sides:8})
 for(const [s,d]of [[-1.45,-2.1],[1.45,-2.1],[-1.45,-3.7],[1.45,-3.7]])box(B,W,(a+b)/2+s-.6,(a+b)/2+s+.6,3.2,3.245,d,d+.07,rgb(0xffffff))
 for(const [s,d]of [[-.55,-1.55],[.15,-1.55],[.85,-1.55]]){box(B,W,(a+b)/2+s-.13,(a+b)/2+s+.13,3.0,3.05,d-.1,d+.1,rgb(0x2b2c30));panel(B,W,(a+b)/2+s-.11,(a+b)/2+s+.11,3.0,3.05,d+.102,rgb(0xffffff))}
}
// カンテレ。窓を囲む赤い輪、穴あきの白い板、EXPOの意匠の柱、透明な曲線の卓と5脚、緑の背景壁
export function kantele(B,W,[l,r],[a,b]){
 const m=(l+r)/2,y0=.55,cy=2.33,n=72
 for(let i=0;i<n;i++){
  const g=i/n*TAU,h=(i+1)/n*TAU,p=(k,q,d)=>W(m+k*Math.cos(q),cy+k*Math.sin(q),d),c=t=>rgb(red,t)
  B.quad(p(.98,g,-.55),p(1.15,g,-.55),p(1.15,h,-.55),p(.98,h,-.55),c(.95));B.quad(p(.98,h,-.67),p(1.15,h,-.67),p(1.15,g,-.67),p(.98,g,-.67),c(1))
  B.quad(p(.98,g,-.67),p(.98,g,-.55),p(.98,h,-.55),p(.98,h,-.67),c(.8));B.quad(p(1.15,g,-.55),p(1.15,g,-.67),p(1.15,h,-.67),p(1.15,h,-.55),c(.85))
 }
 // 輪に散る白い穴。左右の下側に多い
 for(let i=0;i<70;i++){const side=i%2?1:-1,g=(side>0?-.15:Math.PI+.15)+side*(-.9+1.5*noise(i*3.1)),k=1.005+.12*noise(i*5.7),R=.006+.017*noise(i*7.3)**2;for(const d of [-.545,-.675])dot(B,(s,t)=>W(s,t,d),m+k*Math.cos(g),cy+k*Math.sin(g),R,0xe8ebee,9)}
 // 斜めに開く白い板2枚。外から見て右が水玉、左が四角い札
 for(const side of [1,-1]){
  const at=(s,t,o=0)=>{const u=s/.98;return W(m+side*(1.16+.8*u),mix(1.0-.18*u,3.12+.22*u,t),-.72-.82*u+o)}
  both(B,at(0,0),at(.98,0),at(.98,1),at(0,1),rgb(white))
  for(const o of [.006,-.006])for(let i=0;i<(side>0?34:46);i++){
   const s=.07+.84*noise(i*2.7+side),t=.05+.9*noise(i*4.9+side*3)
   if(side>0){const R=.018+.085*noise(i*6.1)**2;dot(B,(x,z)=>at(x,t+z,o),s,0,R,[blue,0x20387e,0xb9bec4,0xa8c4d6,0xd8dbdd,0x5f8e3e][i%6],14)}
   else{const w=.045+.03*noise(i*8.3);both(B,at(s-w,t-w*.4,o*3),at(s+w,t-w*.4,o*3),at(s+w,t+w*.4,o*3),at(s-w,t+w*.4,o*3),rgb(0xffffff,.86+.14*noise(i)))}
  }
  for(let i=0;i<14;i++){const q=at(.08+.82*noise(i*9.7+side),.06+.88*noise(i*3.9+side),0);ball(B,[q[0],q[1],q[2]],.021,i%2?red:blue,7)}
  // 両脇の柱。白い箱の内側の面が青く、中ほどに青・赤・灰の丸みのある形
  const c=m+side*2.2,L=c-.31,Q=c+.31
  {const lo=Math.max(a+.03,L),hi=Math.min(b-.03,Q);box(B,W,lo,hi,y0,3.36,-1.95,-1.62,rgb(white),null,rgb(blue))
   for(const d of [-1.615,-1.955]){const F=(s,t)=>W(s,t,d);for(const [x,t,R,h]of [[-.16,2.42,.1,red],[.2,2.5,.1,blue],[.1,2.36,.13,blue],[.22,1.72,.1,red],[.02,1.6,.12,blue],[-.2,1.62,.09,0xb9bec4],[-.12,2.1,.07,0xc9cdd1]])if(c+x-R>lo&&c+x+R<hi)dot(B,F,c+x,t,R,h,18)
    for(let i=0;i<9;i++){const g=i/9*TAU;dot(B,F,c+.085*Math.cos(g),2.02+.1*Math.sin(g),.032,red,9)}}}
 }
 // 透明な天板の曲線卓。円筒4本、白い台、色の玉
 const X=t=>m+1.38*t,D=t=>-2.32-.42*t*t,N=22
 for(let i=0;i<N;i++){const p=(t,y,o)=>W(X(t),y,D(t)+o),t=i/N*2-1,u=(i+1)/N*2-1;both(B,p(t,y0+.02,-.2),p(u,y0+.02,-.2),p(u,y0+.02,.2),p(t,y0+.02,.2),rgb(white))
  for(const y of [y0+.72,y0+.735])both(B,p(t*1.1,y,-.27),p(u*1.1,y,-.27),p(u*1.1,y,.27),p(t*1.1,y,.27),rgb(0xdfe9ec));both(B,p(t*1.1,y0+.715,.27),p(u*1.1,y0+.715,.27),p(u*1.1,y0+.74,.27),p(t*1.1,y0+.74,.27),rgb(0xf4fbfd))
  if(i%2)ball(B,p(t,y0+.23,0),.03,i%4===1?red:blue,7)}
 for(const [i,t]of [-1,-.36,.36,1].entries()){const h=i%2?blue:red;limb(B,W(X(t),y0+.02,D(t)),W(X(t),y0+.7,D(t)),.125,.125,h,null,{end:h,sides:20});for(let j=0;j<16;j++){const g=noise(j*3.3+i)*TAU,y=y0+.12+.5*noise(j*5.1+i),R=.128,q=W(X(t)+R*Math.cos(g),y,D(t)+R*Math.sin(g));ball(B,q,.008+.012*noise(j*7+i),0xf3f3ef,5)}}
 for(const [t,g]of [[-1,.35],[-.52,.2],[0,0],[.52,-.2],[1,-.35]])chair(B,W,X(t),D(t)+.62,g,false)
 // 床の丸、緑の背景壁、反対側の白い壁
 for(const [s,d,R,h]of [[-2.1,-3.3,.24,blue],[-1.2,-3.45,.2,red],[-.35,-3.9,.33,blue],[.55,-3.75,.3,red],[1.55,-4.1,.28,blue]])dot(B,(x,z)=>W(x,y0+.012,z),m+s,d,R,h,24)
 B.quad(W(b-.16,y0,-1.7),W(b-.16,y0,-5.55),W(b-.16,3.45,-5.55),W(b-.16,3.45,-1.7),rgb(0x6fd61c));B.quad(W(b-.16,y0,-5.55),W(b-.16,y0,-1.7),W(b-.16,3.45,-1.7),W(b-.16,3.45,-5.55),rgb(0x6fd61c))
 panel(B,W,m+.2,b-.14,y0,3.45,-5.56,rgb(0x6fd61c))
 plush(B,W,m+.62,1.56,-.26,.3);limb(B,W(m-.72,1.56,-.26),W(m-.72,1.74,-.26),.075,.07,0xf6f6f3,null,{sides:12});ball(B,W(m-.72,1.76,-.26),.075,0xf6f6f3,12);for(const y of [1.8,1.71])limb(B,W(m-.66,1.755,-.23),W(m-.53,y,-.22),.03,.012,red,null,{end:red,sides:8})
 rig(B,W,a,b)
}
// テレビ大阪。窓の縁に段々に組んだ木目の箱、白い丸テーブル3台、木脚の白いいす、鉢植え、置物
export function tvosaka(B,W,[l,r,y,Y],[a,b],plank){
 const y0=.55,oak=[0xc79f6c,0xb98f5d,0xd2ab79],step=(s,S,h,H,i,d=.3)=>box(B,W,s,S,h,H,-.12-d,-.1,rgb(oak[i%3]),null,rgb(oak[(i+1)%3],.8))
 const w=r-l;for(const [i,[s,S,k]]of [[0,.12,.32],[.12,.3,.17],[.3,.48,.09],[.48,.72,.2],[.72,.86,.07],[.86,1,.26]].entries())step(l+w*s,l+w*S,Y-k,Y+.14,i)
 for(const [i,[s,S,k]]of [[0,.16,.24],[.16,.34,.1],[.66,.8,.13],[.8,1,.3]].entries())step(l+w*s,l+w*S,y-.12,y+k,i+2,.22)
 for(const [i,[h,H,k]]of [[1.76,2.12,.12],[2.12,2.5,.05],[2.5,2.8,.16]].entries()){step(l-.05,l+k,h,H,i+1);step(r-k*.8,r+.05,h+.1,H+.06,i+3)}
 plush(B,W,l+w*.27,y+.1,-.24,.26)
 for(const [s,d]of [[-.95,-1.75],[.45,-2.5],[1.5,-1.55]]){
  const c=(l+r)/2+s;limb(B,W(c,y0+.7,d),W(c,y0+.73,d),.46,.46,0xf2f1ec,null,{end:0xf2f1ec,sides:32});for(let i=0;i<4;i++)box(B,W,c-.18+i*.09,c-.092+i*.09,y0,y0+.7,d-.18,d+.18,rgb([0xa08a6e,0x8a7458,0xb59d7e,0x94806a][i]))
  chair(B,W,c-.72,d+.12,Math.PI/2,true);if(s<1)chair(B,W,c+.7,d-.2,-Math.PI/2,true)
 }
 plush(B,W,(l+r)/2+.45,y0+.73,-2.5,.24)
 // 鉢植え。白い鉢、曲がった幹、葉
 {const c=b-.55,d=-1.05;limb(B,W(c,y0,d),W(c,y0+.34,d),.14,.18,0xf0efe9,null,{end:0x4a3a2c,sides:16});const t=i=>W(c+.1*Math.sin(i*2.1),y0+.34+i*.42,d+.05*Math.cos(i*3));for(let i=0;i<4;i++)limb(B,t(i),t(i+1),.017-.002*i,.015-.002*i,0x6d5c48,null,{sides:6})
  for(let i=0;i<70;i++){const h=.75+1.3*noise(i*2.3),g=noise(i*3.7)*TAU,R=.08+.3*noise(i*5.3),q=(e,f,k)=>W(c+Math.cos(g)*(R+e)-Math.sin(g)*f,y0+.3+h+k,d+Math.sin(g)*(R+e)+Math.cos(g)*f);both(B,q(-.07,0,0),q(0,-.035,.015),q(.09,0,-.02),q(0,.035,.015),rgb([0x3d6b35,0x4f7f3f,0x2f5a30][i%3],.8+.4*noise(i)))}}
 rig(B,W,a,b)
}
