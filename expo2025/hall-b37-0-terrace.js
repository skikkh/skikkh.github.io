// EARTH TABLE の前庭。白い角傘、木の長卓、曲げた合板の腰掛け、薄茶の床板。
// 傘の大きさと並びは会期写真の人・扉との比と、測量済みの立木を避けた位置から取る。個数は写真に写る範囲からの推定。
import {M,rounded} from './hall-b37-0-kit.js'
import {BENCH,DECK,GLASS,TABLE,TABLES,UMBRELLAS} from './hall-b37-0-plan.js'
const {PI,sin,cos,abs,max}=Math
const cloth=M(0xf4f3ef),cloth2=M(0xdedcd6),frame=M(0xeeeeec),oak=M(0xc08a50),oak2=M(0xa87440),red=M(0x9a5a30),red2=M(0x7f4826),plank=[M(0xa8917a),M(0x9c866f),M(0xb09a83)],stone=M(0x9a9a97)
// builder は棟の座標で使う。奥行きは v=GLASS-d。
export function terrace(B,mobile){
 const V=d=>GLASS-d
 // 床板。舗装へ薄く載せ、段差を作らない。
 const n=mobile?1:Math.round((DECK[3]-DECK[2])/.30),w=(DECK[3]-DECK[2])/n
 for(let i=0;i<n;i++){const a=DECK[2]+w*i;B.flat(DECK[0],DECK[1],V(a+w-.006),V(a),.02,1,plank[i%3],{cell:6})}
 for(const [u,d] of UMBRELLAS)umbrella(B,u,V(d),mobile)
 for(const [u,d] of TABLES){
  const v=V(d),[L,W]=TABLE;B.box(u-L/2,u+L/2,.685,.725,v-W/2,v+W/2,oak,{cell:9});B.box(u-L/2+.08,u+L/2-.08,.61,.685,v-W/2+.06,v+W/2-.06,oak2,{cell:9,skip:'yY'})
  for(const a of [-1,1])for(const b of [-1,1]){const s=u+a*(L/2-.09),q=v+b*(W/2-.08);B.box(s-.035,s+.035,0,.685,q-.035,q+.035,oak,{cell:9,skip:'yY'})}
  for(const e of [-1,1])bench(B,u,v+e*BENCH[2],mobile)
 }
}
function bench(B,u,v,mobile){
 // 座は中央がわずかに低い曲げ合板。脚は両端から内へ絞る板。
 const [L,W]=BENCH,n=mobile?4:8,h=t=>.415+.028*t*t,row=y=>Array.from({length:n+1},(_,i)=>{const t=-1+2*i/n;return [u+t*L/2,h(t)+y,(W/2)*(1-.30*max(0,abs(t)-.6)/.4)]})
 const top=row(.016),low=row(-.016)
 for(let i=0;i<n;i++)for(const [r,up,m] of [[top,1,red],[low,-1,red2]]){const a=r[i],b=r[i+1];B.quad([[a[0],a[1],v-a[2]],[b[0],b[1],v-b[2]],[b[0],b[1],v+b[2]],[a[0],a[1],v+a[2]]],[0,up,0],[[0,0],[1,0],[1,1],[0,1]],m)}
 for(let i=0;i<n;i++)for(const e of [-1,1]){const a=top[i],b=top[i+1],c=low[i+1],d=low[i];B.quad([a,b,c,d].map(q=>[q[0],q[1],v+e*q[2]]),[0,0,e],[[0,0],[1,0],[1,1],[0,1]],red2)}
 for(const e of [-1,1]){const x=u+e*L/2;B.quad([[x,h(1)+.016,v-W*.35],[x,h(1)+.016,v+W*.35],[x,h(1)-.016,v+W*.35],[x,h(1)-.016,v-W*.35]],[e,0,0],[[0,0],[1,0],[1,1],[0,1]],red2)
  const s=[[.40,.41],[.50,.36],[.535,.24],[.52,.10],[.56,0]],q=[.12,.13,.10,.12,.17];for(let i=0;i<4;i++)for(const [t,m] of [[0,red],[.022,red2]]){const a=[u+e*(s[i][0]-t),s[i][1]],b=[u+e*(s[i+1][0]-t),s[i+1][1]];B.quad([[...a,v-q[i]],[...a,v+q[i]],[...b,v+q[i+1]],[...b,v-q[i+1]]],[t?-e:e,.1,0],[[0,0],[1,0],[1,1],[0,1]],m)}}
}
function umbrella(B,u,v,mobile){
 // 角が張り出し、縁の中央が内へ引かれた帆。八本の骨、下から支える腕、中央の柱。
 const top=3.62,edge=2.78,H=2.02,ribs=8,rows=mobile?3:5,N=mobile?2:4,at=(k,t)=>{const a=PI/4*k+PI/4,c=cos(a),s=sin(a),q=max(abs(c),abs(s)),far=H/q,corner=k%2===0;return [u+c*far*t,edge+(top-edge)*(1-t)**1.18+(corner?-.02:.05)*t,v+s*far*t]}
 const point=(k,f,t)=>{const a=at(k,t),b=at(k+1,t),sag=.055*4*f*(1-f)*t,pull=.10*4*f*(1-f)*t*t,x=a[0]+(b[0]-a[0])*f,z=a[2]+(b[2]-a[2])*f;return [x+(u-x)*pull,a[1]+(b[1]-a[1])*f-sag,z+(v-z)*pull]}
 for(let k=0;k<ribs;k++)for(let i=0;i<N;i++)for(let j=0;j<rows;j++){
  const p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>point(k,a/N,max(.012,b/rows))),e=p[1].map((x,q)=>x-p[3][q]),f=p[2].map((x,q)=>x-p[0][q]);let m=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...m)||1;m=m.map(x=>x/l*(m[1]<0?-1:1))
  B.quad(p,m,[[0,0],[1,0],[1,1],[0,1]],cloth);B.quad(p.map(q=>[q[0],q[1]-.012,q[2]]),m.map(x=>-x),[[0,0],[1,0],[1,1],[0,1]],cloth2)
 }
 for(let k=0;k<ribs;k++){const a=at(k,.03),b=at(k,.97),c=at(k,.52),d=q=>[q[0],q[1]-.045,q[2]];B.path([d(a),d(at(k,.5)),d(b)],.017,frame,mobile?4:6);B.tube([u,2.52,v],[c[0],c[1]-.06,c[2]],.013,frame,mobile?4:6)}
 B.tube([u,.02,v],[u,top+.05,v],.038,frame,mobile?8:12);for(const y of [2.44,3.40])B.tube([u,y,v],[u,y+.12,v],.065,frame,10);B.lathe([u,top+.03,v],[[.07,0],[.05,.05],[0,.07]],frame,10)
 B.slab(rounded(u-.21,u+.21,v-.21,v+.21,.03,2),.02,.055,stone)
}
