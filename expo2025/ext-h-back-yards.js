// 裏庭の舗装・柵・囲いと、無かった2つの物（カタール館の北西の裏の3階建ての棟と設備置き場、フェスティバル・ステーションの南東の長い日よけ）。
// 位置と寸法: 会場の測量点群（991A・991B・990B・990C・994A・994B。1升0.10m、高さ0.15m）と、大阪市の2025年の空中写真（1画素0.25m）。2つの輪郭は約0.3m以内で合う。
// 色: 舗装は会場の車道と同じ値。日よけの赤と青は空中写真と測量の色の両方で確かめた。棟の白と囲いの灰は、会場の同じ種類の棟と壁の値。
// 推定: 柵の柱の間隔2.0m、折板の山の間隔0.2m、室外機の羽根の窓、日よけの幕の厚み。読めなかった所（囲いの中の機械、棟の北西の扉）は作っていない。
import * as T from './lib/three.module.min.js'
import {marketMural} from './ext-h-market-mural.js'
import {marketSeats,marketSeatBlocked} from './ext-h-market-seats.js'
const road=[.353,.370,.384],pale=[.585,.585,.585]
const arc=(r,x0,x1,n)=>Array.from({length:n+1},(_,i)=>{const x=x0+(x1-x0)*i/n;return [x,Math.sqrt(r*r-x*x)]})
// [輪郭, 高さ, 色]
const areas=[
 // ロボット＆モビリティステーションの裏から、館とカタール館の間を抜けて南西へ続く車道
 [[[260.6,15.4],[254.4,39.7],[277.6,47],[278,52],[276.6,58.2],[262,53.4],[240.5,47],[229.3,43.2],[223.8,46.9],[211.2,55.8],[194.2,67.4],[189.6,70.4],[181.6,67.9],[196.6,57.8],[223.4,39.6],[228.4,37.2],[242,28.2]],.014,road],
 // 棟とカタール館の間の黒い床
 [[[212.6,56.3],[223.8,47.5],[224.6,49.5],[221.3,59.2],[222.6,62]],.013,road],
 // 棟の南西と南東の明るい通路
 [[[193.4,68.8],[199.7,78.4],[223.4,63],[229.2,68.2],[204.6,84],[189.6,71.2]],.013,pale],
 // 催事の棟の裏
 [[[156.4,254.2],[181,235.8],[182.2,239],[171.4,249.6],[157.2,258]],.013,road],
 [[[171.4,249.6],[181,236.8],[183,240.5],[192.2,240.5],...arc(307.3,191.4,177,6)],.014,road],
 [[[157.2,258],[171.4,249.6],...arc(307.3,177,152.8,8),[150,263.9],[155.4,260]],.014,pale]]
const bands=[[[228.4,37.3],[241.4,42.6],.55],[[241.4,42.6],[242.1,41.5],.5],[[242.1,41.5],[243.4,41.6],.5],[[243.4,41.6],[277.3,52],.55],[[261,15.8],[254.2,39.6],.5],[[254.2,39.6],[252.1,44],.5],
 [[158.2,257.6],[182,241],.3]]
for(const [[a,b],[c,d],w] of bands){const l=Math.hypot(c-a,d-b),x=(b-d)/l*w/2,z=(c-a)/l*w/2;areas.push([[[a+x,b+z],[c+x,d+z],[c-x,d-z],[a-x,b-z]],.020,pale])}
// 地形の起伏に沿わせるため、2mの升で切る。ext-h-grounds.js の床と一緒に描き、描く回数と塗りの式を増やさない。
export function yardFloors(){
 const out=[],clip=(poly,k,s,v)=>{const o=[];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],a=(p[k]-v)*s,b=(q[k]-v)*s;if(a>=0)o.push(p);if(a*b<0){const t=a/(a-b);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}});return o}
 for(const [ring,y,c] of areas)for(const f of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
  const tri=f.map(i=>ring[i]),xs=tri.map(p=>p[0]),zs=tri.map(p=>p[1])
  for(let x=Math.floor(Math.min(...xs)/4)*4;x<Math.max(...xs);x+=4)for(let z=Math.floor(Math.min(...zs)/4)*4;z<Math.max(...zs);z+=4){
   const q=clip(clip(clip(clip(tri,0,1,x),0,-1,x+4),1,1,z),1,-1,z+4);let area=0
   q.forEach((p,i)=>{const r=q[(i+1)%q.length];area+=p[0]*r[1]-r[0]*p[1]})
   if(q.length>2&&Math.abs(area)>1e-4)out.push([q,y,c])
  }
 }
 return out
}
// 柵 [高さ, 点の列]
const fences=[[1.13,[[260.6,15.4],[242,28.2],[228.3,37],[223.4,39.5],[196.6,57.6]]],[1,[[220,33.6],[223.4,39.5]]],[1.13,[[181,236.7],[183,240.5],[186.5,240.6]]]]
const dark=[[192.3,50.8],[196.5,57.6]]
// 裏の設備の三角の囲い（高さ2.05m）と、その中の箱、白い小屋形の箱。測量の輪郭と空中写真が合う物だけ。囲いの中の配管は読めないので作っていない。
const wedge=[[153.35,64.2],[161.6,60.75],[172.95,65.1],[172.8,67.25],[153.25,65.1]]
// オーストリア館の裏の白い箱の列。輪郭は空中写真、高さ約2.85mは実写27-0・28-0から。
const huts=[[[150.5,79],[153.8,80],[152.8,82.3],[149.5,81.3]],[[148.2,80.8],[153.2,83],[149.7,91.5],[144.7,89.3]],[[145,90.2],[149.8,92.2],[148.2,95.9],[143.4,93.9]],[[142.7,94.2],[148,96.4],[146.3,100.5],[141,98.3]],[[140.3,99.2],[145.8,101.5],[142.4,110],[136.9,107.7]]],cuts=[1,3,1,2,4]
const cabin=[[179.7,78.05],[183.45,81.65],[181.8,83.3],[178.05,79.7]],crate=[[181.95,77.35],[185,80.15],[183.95,81.3],[180.9,78.5]]
const pen=[[246.15,31.8],[252.8,33.7],[250,43.1],[243.5,41.2]]
// 棟の軸。原点は北西面の西の角。S は北西面に沿って東へ、t は奥（南東）へ。
const O=[193.2,68.6],v=[.8292,-.559],n=[.559,.8292],at=(s,t)=>[O[0]+v[0]*s+n[0]*t,O[1]+v[1]*s+n[1]*t]
const yardRim=[[14.3,0],[21.7,0],[27.4,12.1],[14.3,12.1]],hut=[[-.9,0],[14.3,0],[14.3,12.1],[-.9,12.1]]
const box=[[214.9,54],[219.9,50.9],[221.4,53],[216.4,56.3]]
const shadeO=[195.3,51.5],su=[.8368,-.5475],sn=[.5475,.8368],posts=[-.2,3.7,7.6,11.5,14.2,17,20.8,24.7,28.7]
const lines=[...fences.map(f=>f[1]),dark,[...pen,pen[0]],[...wedge,wedge[0]]],solids=[hut.map(p=>at(...p)),yardRim.map(p=>at(...p)),box,cabin,crate,...huts]
export function yardFenceBlocked(x,z){
 if(marketSeatBlocked(x,z))return true
 if(!(x>153&&x<261&&z>15&&z<85||x>136&&x<154&&z>78&&z<113||x>180&&x<187&&z>236&&z<241))return false
 for(const row of lines)for(let i=1;i<row.length;i++){const [a,b]=row[i-1],[c,d]=row[i],u=c-a,w=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*w)/(u*u+w*w)));if(Math.hypot(x-a-u*t,z-b-w*t)<.25)return true}
 for(const q of solids){let side=0;if(q.every(([a,b],i)=>{const [c,d]=q[(i+1)%4],k=((c-a)*(z-b)-(d-b)*(x-a))/Math.hypot(c-a,d-b);return k>-.25}))return true}
 for(const s of posts)for(const t of [.05,3.5])if(Math.hypot(x-shadeO[0]-su[0]*s-sn[0]*t,z-shadeO[1]-su[1]*s-sn[1]*t)<.35)return true
 return false
}
export function backYards(scene,light,ground){
 const P=[],C=[],h0=(x,z)=>Math.max(0,ground(x,z)||0)
 const quad=(a,b,c,d,k,k2=k)=>{for(const [p,q]of [[a,k],[b,k],[c,k2],[a,k],[c,k2],[d,k2]]){P.push(...p);C.push(...q)}}
 // 向きのある箱。中心、軸 u、長さ・高さ・幅
 const bar=(x,y,z,u,l,h,w,c)=>{const e=[-u[1],u[0]],p=(a,b,d)=>[x+u[0]*a*l/2+e[0]*d*w/2,y+b*h/2,z+u[1]*a*l/2+e[1]*d*w/2]
  const [A,B,D,E,F,G,H,I]=[p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),p(-1,-1,-1),p(1,-1,-1),p(1,1,-1),p(-1,1,-1)]
  quad(A,B,D,E,c);quad(G,F,I,H,c);quad(B,G,H,D,c);quad(F,A,E,I,c);quad(E,D,H,I,c);quad(F,G,B,A,c)}
 const run=([a,b],[c,d],f)=>{const l=Math.hypot(c-a,d-b);f([(c-a)/l,(d-b)/l],l,s=>[a+(c-a)*s/l,b+(d-b)*s/l])}
 const black=[.12,.12,.126],steel=[.30,.30,.31]
 for(const [h,row]of fences)for(let i=1;i<row.length;i++)run(row[i-1],row[i],(u,l,q)=>{const m=Math.max(1,Math.round(l/2))
  for(let k=0;k<=m;k++){const [x,z]=q(l*k/m),y=h0(x,z);bar(x,y+h/2,z,u,.05,h,.05,black);if(k<m){const [X,Z]=q(l*(k+.5)/m),Y=h0(X,Z);for(const e of [h-.02,.12])bar(X,Y+e,Z,u,l/m,.035,.035,black)}}})
 run(...dark,(u,l,q)=>{for(let s=.5;s<l;s+=1){const [x,z]=q(Math.min(s,l-.3));bar(x,h0(x,z)+1,z,u,.985,2,.05,steel)}})
 // 設備の囲い。コンクリートの縁の上に灰色の板。北の辺の最初の2.9mだけ15cm高い。
 const plate=[.50,.505,.51],concrete=[.56,.56,.555]
 pen.forEach((p,i)=>run(p,pen[(i+1)%4],(u,l,q)=>{const m=Math.round(l/.95),[a,b]=q(l/2);bar(a,h0(a,b)+.1,b,u,l+.18,.2,.18,concrete)
  for(let k=0;k<m;k++){const [x,z]=q(l*(k+.5)/m),h=i===0&&l*(k+.5)/m<2.9?2.1:1.95;bar(x,h0(x,z)+h/2+.05,z,u,l/m-.012,h-.1,.05,plate)}}))
 const rail=[.60,.61,.615],white0=[.84,.822,.795]
 wedge.forEach((p,i)=>run(p,wedge[(i+1)%5],(u,l,q)=>{const m=Math.max(1,Math.round(l/2)),[a,b]=q(l/2);bar(a,h0(a,b)+.1,b,u,l,.2,.16,concrete)
  for(let k=0;k<=m;k++){const [x,z]=q(l*k/m),y=h0(x,z);bar(x,y+1.03,z,u,.09,2.06,.09,rail);if(k<m){const [X,Z]=q(l*(k+.5)/m);bar(X,h0(X,Z)+1.12,Z,u,l/m-.09,1.84,.05,plate)}}}))
 // 囲いの中の設備の箱2つと、白い小屋形の箱（足元0.3mは台、南西の面の高い所に小窓3つ）、低い白い箱
 const case4=(r,y0,y1,c)=>{const cx=(r[0][0]+r[2][0])/2,cz=(r[0][1]+r[2][1])/2,l=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]),w=Math.hypot(r[2][0]-r[1][0],r[2][1]-r[1][1]),u=[(r[1][0]-r[0][0])/l,(r[1][1]-r[0][1])/l];bar(cx,h0(cx,cz)+(y0+y1)/2,cz,u,l,y1-y0,w,c)}
 case4([[157,64.1],[162.8,64.55],[162.7,65.75],[156.9,65.3]],.1,1.95,plate);case4([[169.5,64.65],[172.1,64.9],[171.95,66.5],[169.35,66.25]],.1,2.05,plate)
 const cream=[.80,.785,.73]
 // 屋根は縁つきの平らな板。長い辺に、ユニットの継ぎ目。
 huts.forEach((r,i)=>{const [a,b,c,d]=r;case4(r,.12,2.78,i===0||i===2?white0:cream);case4(r.map(([x,z])=>[x,z]),2.78,2.88,rail)
  for(let k=0;k<=cuts[i];k++)for(const [p,q]of [[a,d],[b,c]]){const t=k/cuts[i],x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;bar(x,h0(x,z)+1.45,z,[(q[0]-p[0])/Math.hypot(q[0]-p[0],q[1]-p[1]),(q[1]-p[1])/Math.hypot(q[0]-p[0],q[1]-p[1])],.07,2.7,.07,rail)}})
 case4(cabin,.3,3.05,cream);case4(cabin.map(([x,z])=>[180.75+(x-180.75)*.96,80.675+(z-80.675)*.96]),0,.3,steel);case4(cabin.map(([x,z])=>[180.75+(x-180.75)*1.02,80.675+(z-80.675)*1.02]),3.05,3.13,rail);case4(crate,.05,1.65,[.70,.70,.68])
 run(cabin[3],cabin[2],(u,l,q)=>{for(const s of [1.2,2.5,3.8]){const [x,z]=q(s);bar(x-u[1]*.02,h0(x,z)+2.5,z+u[0]*.02,u,.55,.32,.05,steel)}})
 // 囲いの北の辺の、赤い消火器の箱
 run(pen[0],pen[1],(u,l,q)=>{const [x,z]=q(4.75);bar(x+u[1]*.14,h0(x,z)+.75,z-u[0]*.14,u,.32,.6,.22,[.62,.07,.06])})
 // 3階建ての組立ユニットの棟
 const y0=h0(...at(7,6)),white=[.84,.822,.795],frame=[.60,.61,.615],glass=[.16,.20,.23],pane=[.30,.35,.38],door=[.20,.235,.225]
 const put=(s,y,t,l,h,w,c,cross)=>{const [x,z]=at(s,t);bar(x,y0+y,z,cross?n:v,l,h,w,c)}
 put(6.7,4.7,6.05,15.1,9.3,12,white)
 put(6.7,9.36,6.05,15.24,.18,12.14,frame)
 // 引き違い窓。枠、2枚の硝子、召し合わせ。d は外向き。
 const window2=(s,t,y,w,h,cross,d)=>{const f=(a,b,l,k,e,c)=>cross?put(s+d*e,b,t+a,l,k,.05,c,1):put(s+a,b,t+d*e,l,k,.05,c)
  f(0,y,w+.1,h+.1,.02,frame);f(-w/4,y,w/2-.05,h-.06,.035,glass);f(w/4,y,w/2-.05,h-.06,.028,pane)}
 // 南東面。2.3mの升が6つ。階の境、柱、雨樋。
 for(let i=0;i<=6;i++){const s=.25+2.3*i;put(s,4.65,12.07,.1,9.2,.05,frame)}
 for(const y of [2.72,5.9,9.05])put(7.1,y,12.075,14,.1,.05,steel)
 put(4.85,4.7,12.16,.09,9.4,.09,steel)
 for(let i=0;i<6;i++){const s=13.5-2.3*i-.55;if(i!==3){window2(s+.05,12.05,7.95,1.35,1.1,0,1);window2(s+.05,12.05,4.73,1.35,1.1,0,1)}}
 put(12.95,2.42,12.09,1.95,.42,.06,door);for(const s of [10.95,10.2])put(s,.97,12.08,.6,1.9,.05,door)
 // 北西面。柱と階の境、窓、足元に2段の室外機。
 for(let i=0;i<=6;i++)put(.4+2.25*i,4.6,-.05,.13,9.1,.14,frame)
 for(const y of [2.72,5.9,9.05])put(6.7,y,-.06,15.1,.12,.1,steel)
 window2(.05,-.02,7.95,1.35,1.1,0,-1);window2(10.4,-.02,7.95,1.35,1.1,0,-1);window2(8.3,-.02,4.73,1.35,1.1,0,-1);window2(10.4,-.02,4.73,1.35,1.1,0,-1)
 for(const s of [5,7,9.4,12.2])for(const y of [.5,1.5]){put(s,y,-.36,1.5,.82,.4,[.62,.62,.61]);put(s-.3,y,-.565,.66,.66,.02,steel);put(s+.45,y,-.565,.4,.62,.02,[.52,.52,.515])}
 // 南西の妻。3階の窓2つ、2階の細い窓、1階の両開きの戸2組。
 const W=-.86;window2(W,3.8,7.95,1.35,1.1,1,-1);window2(W,9.9,7.95,1.35,1.1,1,-1);window2(W,9.9,4.75,.5,1.1,1,-1)
 for(const t of [3.8,10.6])for(const e of [-.33,.33])put(W-.02,.97,t+e,.62,1.92,.05,door,1)
 for(const y of [2.72,5.9])put(W,y,6.05,12,.05,.04,frame,1)
 // 設備置き場の折板の壁。上は開いている。山と谷を形で作る。
 const grey=[.43,.425,.42],inner=[.35,.345,.34]
 for(const [i,j]of [[0,1],[1,2],[2,3]])run(at(...yardRim[i]),at(...yardRim[j]),(u,l,q)=>{const m=Math.round(l/.2),e=[u[1],-u[0]]
  const p=(s,d,y)=>{const [x,z]=q(s);return [x+e[0]*d,y0+y,z+e[1]*d]}
  for(let k=0;k<m;k++){const a=l*k/m,b=a+l/m;for(const [s,r,f,g]of [[a,a+.05,0,.05],[a+.05,a+.1,.05,.05],[a+.1,a+.15,.05,0],[a+.15,b,0,0]]){quad(p(r,g,0),p(s,f,0),p(s,f,10.9),p(r,g,10.9),grey)}}
  quad(p(0,-.05,0),p(l,-.05,0),p(l,-.05,10.9),p(0,-.05,10.9),inner);const [x,z]=q(l/2);bar(x,y0+10.93,z,u,l+.1,.1,.18,frame)
  for(const y of [3,6,9]){bar(x-e[0]*.12,y0+y,z-e[1]*.12,u,l-.3,.12,.12,steel)}})
 {const [a,b,c,d]=yardRim.map(p=>{const [x,z]=at(...p);return [x,y0+.05,z]});quad(d,c,b,a,road)}
 // 棟の東の、高さ2.8mの設備の箱
 {const y=h0(217,53),c=[.70,.70,.68],[a,b,d,e]=box,p=([x,z],h)=>[x,y+h,z];for(const [i,j]of [[a,b],[b,d],[d,e],[e,a]])quad(p(j,0),p(i,0),p(i,2.8),p(j,2.8),c);quad(p(e,2.8),p(d,2.8),p(b,2.8),p(a,2.8),c)}
 // 長い日よけ。館側3.3m、外側3.0m。赤から灰紫を経て青へ。四方の幕は高さ1.95mまで垂れる。
 {const red=[.74,.37,.335],mid=[.61,.46,.53],blue=[.33,.46,.655],a=-.5,b=29.1,ts=[-.1,.9,1.7,2.4,3,4],cs=[red,red,[.71,.44,.43],mid,blue,blue]
  const yb=h0(207,43.5),p=(s,t,y)=>[shadeO[0]+su[0]*s+sn[0]*t,yb+y,shadeO[1]+su[1]*s+sn[1]*t],top=t=>3.3-.3*(t+.1)/4.1
  for(const [s0,s1]of [[a,b]]){
   for(let i=1;i<6;i++){const t0=ts[i-1],t1=ts[i],k0=cs[i-1],k1=cs[i]
    quad(p(s0,t1,top(t1)),p(s1,t1,top(t1)),p(s1,t0,top(t0)),p(s0,t0,top(t0)),k1,k0)
    quad(p(s0,t0,top(t0)-.04),p(s1,t0,top(t0)-.04),p(s1,t1,top(t1)-.04),p(s0,t1,top(t1)-.04),k0,k1)
    for(const [s,f]of [[s0,1],[s1,-1]])for(const o of [0,.03]){const A=p(s+f*o,t0,1.95),B=p(s+f*o,t1,1.95),D=p(s+f*o,t1,top(t1)),E=p(s+f*o,t0,top(t0)),w=(f>0)===(o===0)
     const V=w?[[A,k0],[B,k1],[D,k1],[A,k0],[D,k1],[E,k0]]:[[B,k1],[A,k0],[E,k0],[B,k1],[E,k0],[D,k1]];for(const [q,c]of V){P.push(...q);C.push(...c)}}}
   for(const [t,c]of [[-.1,red],[4,blue]]){const [x,,z]=p((s0+s1)/2,t,0);bar(x,yb+(1.95+top(t))/2,z,su,s1-s0,top(t)-1.95,.03,c)}}
  const post=[.17,.165,.165]
  for(const s of posts){for(const t of [.05,3.5]){const [x,,z]=p(s,t,0);bar(x,yb+1.6,z,su,.14,3.2-.3*t/4,.14,post);bar(x,yb+.03,z,su,.42,.06,.42,post)}
   const [x,,z]=p(s,1.78,0);bar(x,yb+2.98,z,sn,3.5,.12,.08,post)}
  for(const t of [.05,3.5]){const [x,,z]=p(14.25,t,0);bar(x,yb+top(t)-.12,z,su,29,.12,.08,post)}}
 // 市場の2階の壁の絵。描く回数を増やさないよう、同じ形に入れる。
 marketMural((a,b,c,k)=>{P.push(...a,...b,...c);C.push(...k,...k,...k)},[.42,.43,.44],[.80,.815,.83])
 // 市場の正面の南の角の壁際にある、灰色の設備の箱2つと白い配管。wallkit: 南の角からの距離 s、壁からの出 d。寸法は実写41-0から（誤差は約0.1m）。
 const kit=(s,d,y,l,h,w,c)=>{const x=181.61-.55905*s+.82913*d,z=236.21-.82913*s-.55905*d;bar(x,h0(x,z)+y,z,[.55905,.82913],l,h,w,c)}
 kit(2.35,.22,.88,.9,1.72,.56,steel);kit(3.13,.22,.6,.65,1.15,.56,steel);kit(2.35,.22,1.755,.94,.03,.6,black);kit(3.13,.22,1.19,.69,.03,.6,black)
 kit(2.35,.505,1.44,.9,.012,.012,black);kit(2.36,.505,1.25,.3,.1,.012,[.62,.07,.06]);kit(3.1,.505,1.03,.36,.07,.012,[.62,.07,.06])
 for(const [s,y]of [[2.72,.87],[2.88,.78]])kit(s,.51,y,.025,.13,.02,rail)
 kit(1.62,.3,.98,.56,.055,.055,white0);kit(1.36,.3,.49,.055,.98,.055,white0)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals()
 const o=new T.Mesh(g,light.material(5,null,[1,1,1],true));o.name='中央南東の裏の棟・囲い・柵・長い日よけ';scene.add(o)
 marketSeats(scene,light,ground)
}
