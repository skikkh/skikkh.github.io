// サテライトスタジオ西の丸太・斜路・地面。東の木目と地面の版面を共用する。(u,v)は棟の座標、単位m。
// 丸太の削いだ小口、縦割れ、銀色の薄板の巻き方は竣工写真016・041・134・144、斜路と手前の土は2025年8月20日の来場写真で合わせる。
import * as T from './lib/three.module.min.js'
import {noise,mix,rgb,timber,woodMaterial,printWood,wave} from './satellite-timber.js'
import {soil,groundAtlas,lay} from './satellite-ground.js'
const TAU=Math.PI*2
// 一本の丸太。両端は斧で削いだ八面、胴は瘤と縦の割れ。lid は薄板で上を包む範囲（軸方向 -1〜1）
export function log(B,S,u,v,deg,len,r,y,seed,{lid=null,hue=0xe2d6c6,bevel=.2,squash=1}={}){
 const g=deg*Math.PI/180,c=Math.cos(g),s=Math.sin(g),h=len/2,n=22,rows=Math.max(5,Math.round(len/.3)),e=Math.min(bevel,len*.22)
 const cuts=[0,e*.5/len,e/len];for(let i=1;i<rows;i++)cuts.push(mix(e/len,1-e/len,i/rows));cuts.push(1-e/len,1-e*.5/len,1)
 const size=(t,a)=>{const k=Math.min(t,1-t)*len/e,cone=k>=1?1:.64+.36*k-.035*(1-k)*Math.cos(a*8+seed);return cone*(1+.045*wave(a/TAU*4,seed,4)+.03*wave(t*len*1.6+a*.2,seed+3)+.016*wave(a/TAU*9,seed+5,9))}
 const at=(t,a,o=0)=>{const R=r*size(t,a)+o,w=R*Math.cos(a)*squash,x=R*Math.sin(a),k=(t*2-1)*h+(t<=0||t>=1?.03*Math.cos(a*2+seed):0);return [u+c*k+s*x,y+w,v+s*k-c*x]}
 const tone=rgb(hue),m=cuts.length-1
 B.skin(m,n,(j,i)=>at(cuts[j],i/n*TAU),{tex:'grey',wrap:true,s:i=>i/n*TAU*r+noise(seed)*.4,t:j=>cuts[j]*len+noise(seed*3)*1.3,hue:(j,i)=>{const k=(.84+.2*noise(seed*7+i*3+j*5))*(Math.cos(i/n*TAU)<-.3?.82:1)*(j<2||j>m-2?1.06:1);return tone.map(x=>x*k)}})
 for(const [j,d]of [[0,-1],[m,1]])B.cut(Array.from({length:n},(_,i)=>at(cuts[j],i/n*TAU)),[c*d,0,s*d],'dull',rgb(0xb5a590,.92+.12*noise(seed+d)))
 // 縦の割れ
 for(let i=0;i<4;i++){const a=(noise(seed*2.3+i)-.5)*3.2,t0=.1+.35*noise(seed+i*5),t1=t0+.18+.3*noise(seed*5+i),K=6;if(lid&&Math.abs(a)<1.75)continue
  for(let k=0;k<K;k++){const p=(q,o)=>at(mix(t0,Math.min(.92,t1),q),a+.05*wave(q*3,seed+i)+o*.035*Math.sin(Math.PI*Math.min(.97,Math.max(.03,q))),.003),A=k/K,Z=(k+1)/K;B.face([p(A,-1),p(Z,-1),p(Z,1),p(A,1)],[0,Math.cos(a),0],'ship',rgb(0x40362d),{fit:[.04,.06]})}}
 if(lid&&S){const lo=Math.max(.012,(lid[0]+1)/2),hi=Math.min(.988,(lid[1]+1)/2),q=[lo,...cuts.filter(t=>t>lo+.01&&t<hi-.01),hi],k=16,lim=1.72
  for(let j=0;j+1<q.length;j++)for(let i=0;i<k;i++){const A=mix(-lim,lim,i/k),Z=mix(-lim,lim,(i+1)/k),p=[at(q[j],A,.007),at(q[j+1],A,.007),at(q[j+1],Z,.007),at(q[j],Z,.007)],shade=t=>rgb(0xffffff,.78+.2*noise(seed*3+j*2.7+Math.round(t*9)))
   const w=t=>{const o=[s*Math.sin(t),Math.cos(t),-c*Math.sin(t)];return o},m1=S.cross(S.sub(p[1],p[0]),S.sub(p[3],p[0])),up=m1[0]*w(A)[0]+m1[1]*w(A)[1]+m1[2]*w(A)[2]>0,V=[[p[0],A],[p[1],A],[p[2],Z],[p[3],Z]].map(([x,t],z)=>S.add(x,w(t),1310,554,shade(z)))
   if(up)S.tri(V[0],V[1],V[2],V[0],V[2],V[3]);else S.tri(V[0],V[2],V[1],V[0],V[3],V[2])}}
}
// 裏の斜路。既設の面に合わせて板を張り、切れた先を土へなだらかにつなぐ
export function ramp(B,G,w,l,r,d0,d1,y0,y1){
 const y=d=>mix(y0,y1,(d-d0)/(d1-d0)),n=Math.round((d1-d0)/.146),f=(d1-d0)/n
 for(let k=0;k<n;k++){const a=d0+k*f+.004,b=a+f-.008,t=.93+.14*noise(k*3.1+l),o=.024;B.face([w(l,y(a)+o,a),w(r,y(a)+o,a),w(r,y(b)+o,b),w(l,y(b)+o,b)].reverse(),[0,1,0],'grey',rgb(0xa99e92,t),{turn:true,at:[noise(k*7),noise(k*5)]})
  for(const s of [l,r])B.face([w(s,y(a)-.03,a),w(s,y(b)-.03,b),w(s,y(b)+o,b),w(s,y(a)+o,a)],s===l?B.sub(w(-1,0,0),w(0,0,0)):B.sub(w(1,0,0),w(0,0,0)),'grey',rgb(0x8d8277,t),{fit:[.3,.05]})}
 B.face([w(l,y1-.12,d1),w(r,y1-.12,d1),w(r,y1+.024,d1),w(l,y1+.024,d1)],B.sub(w(0,0,1),w(0,0,0)),'grey',rgb(0x9a8f83),{fit:[1,.12]})
 // 周囲の実際の地面は棟の足元より高い。平らな会場の地面へ、幅約2mの土の斜面で下ろす
 const m=12,p=(i,j)=>{const t=i/m,q=[0,.16,.45,.75,1][j],e=[0,.34,.95,1.6,2.15][j],s=mix(l-.05-.55*q,r+.05+.55*q,t),side=Math.min(1,Math.min(t,1-t)*m/1.6);return w(s,mix(.006,[y1+.022,y1-.01,y1*.6,y1*.2,.006][j],j===0?1:.35+.65*side)+.012*(noise(i*3+j*7)-.5)*(j%4?1:0),d1-.01+e*(1+.06*Math.sin(i*1.7)))}
 // 模様一枚を斜面全体へ広げ、升ごとの継ぎ目を出さない
 G.skin(4,m,(j,i)=>p(i,j),{tex:'slab',s:i=>mix(.03,2.37,i/m),t:j=>mix(.05,1.5,j/4),hue:(j,i)=>rgb(0xd4bfae,.95+.09*noise(i*.7+j*2.3)),out:G.cross(G.sub(p(5,3),p(5,1)),G.sub(p(7,2),p(5,2)))[1]>0?1:-1})
 for(const i of [0,m])for(let j=0;j<4;j++){const a=p(i,j),b=p(i,j+1);G.face([[a[0],0,a[2]],[b[0],0,b[2]],b,a],B.sub(w(i?1:-1,0,0),w(0,0,0)),'slab',rgb(0xc2ae9d),{fit:[.2,.1]})}
}
// 広場。むらのある淡い土と、壁際をうねる砕石の帯
export function yard(G,poly,bands){
 lay(G,poly,.012,'slab',0xd6c2b2,.02)
 for(const [k,[w,a,b]]of bands.entries()){const n=18,q=[];for(let i=0;i<=n;i++)q.push([mix(a,b,i/n),.16+.1*Math.sin(i*1.3+k)]);for(let i=n;i>=0;i--)q.push([mix(a,b,i/n),.86+.24*Math.sin(i*.74+k*2)+.12*Math.sin(i*1.9)]);lay(G,q.map(([s,d])=>{const p=w(s,0,d);return [p[0],p[2]]}),.021,'gravel',0xe8e6e2,.07)}
}
export const builders=H=>({B:timber(H),G:timber(H,soil),S:timber(H,soil)})
export function finish({B,G,S},light){
 // 軒下と丸太の間へ回り込む、明るい地面からの照り返し。会場の光の格子が足元の狭い隙間を暗く見積もる分を戻す
 const bounce=k=>`  result+=base*vec3(${(.24*k).toFixed(3)},${(.235*k).toFixed(3)},${(.225*k).toFixed(3)})*(1.-smoothstep(.55,1.5,P.y))*(1.-after)*(1.-power)*(1.-vis*.65);`
 const wood=B.mesh('サテライトスタジオ西・丸太と斜路',woodMaterial(light,new T.Texture(),.012,bounce(1),[.44,.84])),earth=G.mesh('サテライトスタジオ西・広場の土と砕石',woodMaterial(light,new T.Texture(),.005,bounce(.5),[.46,.68],true))
 const metal=S.mesh('サテライトスタジオ西・丸太を包む薄板',light.material(9,null,[.80,.82,.84],true))
 printWood([wood]);printWood([earth],groundAtlas)
 return [wood,earth,metal]
}
