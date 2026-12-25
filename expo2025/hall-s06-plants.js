// 背面から照らされた押し葉。写真を貼らず、茎・葉・花・根を細い面で組む。
// 枠の表は、来場写真・竣工写真と、公式VRを一枠ずつ正面図に直したものを見て決めた。
// 受付に隠れる正面の段8と、写りの足りない右面の列10の段1・2だけは同じ組み方の別個体で、特定の種を示さない。
const tau=2*Math.PI,up=Math.PI/2
export function seeded(k){
 let s=(k*2654435761+97531)>>>0
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}
const inks={
 olive:[.47,.46,.13],leaf:[.42,.53,.12],bright:[.27,.52,.1],dark:[.15,.19,.09],moss:[.25,.3,.15],sage:[.42,.5,.38],gold:[.76,.57,.12],ochre:[.62,.4,.12],
 rust:[.5,.25,.1],brown:[.3,.2,.11],straw:[.73,.58,.32],pale:[.63,.63,.42],plum:[.27,.09,.17],pink:[.67,.4,.45],
 lemon:[.8,.77,.27],violet:[.31,.22,.42],orange:[.84,.47,.09],red:[.66,.17,.1],grey:[.41,.39,.32]
}
// code は [組み方, 色, 二番目の色, 個数か倍率, 大きさ, 右, 上]。一枠に別の物が並ぶときは code の配列。
// put(points,color): 枠の中の平面座標[-1,1]で多角形を置く。
export function specimen(code,seed,put){
 if(Array.isArray(code[0])){code.forEach((c,i)=>specimen(c,seed+i*977,put));return}
 const [kind,tone='olive',second='brown',amount,size=1,right=0,rise=0]=code,r=seeded(seed)
 if(size!==1||right||rise){const place=put;put=(p,c)=>place(p.map(([u,v])=>[u*size+right,v*size+rise]),c)}
 const jig=(v,k=.13)=>{const t=(r()-.5)*2*k;return v.map(c=>Math.max(.02,c*(1+t+(r()-.5)*k*.5)))}
 const A=()=>jig(inks[tone]),B=()=>jig(inks[second]),of=name=>jig(inks[name])
 const J=k=>(r()-.5)*2*k,side=()=>r()<.5?1:-1
 function stem(points,w=.007,color=B(),end=.4){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=points.length-1
   const k=(b[1]-a[1])/l,j=(a[0]-b[0])/l,p=w*(1-(1-end)*(i-1)/n),q=w*(1-(1-end)*i/n)
   put([[a[0]-k*p,a[1]-j*p],[a[0]+k*p,a[1]+j*p],[b[0]+k*q,b[1]+j*q],[b[0]-k*q,b[1]-j*q]],color)
  }
  return points
 }
 function curve(x,y,a,l,bend=0,parts=5){
  const out=[[x,y]];out.a=a
  for(let i=0;i<parts;i++){out.a+=bend/parts;x+=Math.cos(out.a)*l/parts;y+=Math.sin(out.a)*l/parts;out.push([x,y])}
  return out
 }
 // 葉。軸をわずかに反らせ、左右の幅と色を変える。serrate は鋸歯や裂片の数、deep は切れ込み。
 function leaf(x,y,a,l,w,color=A(),serrate=0,deep=.3){
  const N=l<.11?3:serrate?Math.min(16,Math.max(8,serrate*2)):l<.26?5:7,bend=J(.5),L=[],R=[],mid=[];let px=x,py=y,t=a-bend/2
  for(let i=0;i<=N;i++){
   const u=i/N;let h=.5*w*Math.sin(Math.PI*Math.pow(u,.72));if(serrate&&i%2&&i<N)h*=1-deep
   const c=Math.cos(t),s=Math.sin(t),m=1+J(.12);mid.push([px,py]);L.push([px-s*h*m,py+c*h*m]);R.push([px+s*h*(2-m),py-c*h*(2-m)])
   px+=c*l/N;py+=s*l/N;t+=bend/N
  }
  if(l<.15){put([...L,...R.slice(1,-1).reverse()],color);return mid.at(-1)}
  const shade=color.map(v=>v*(.8+.12*r()))
  for(let i=0;i<N;i++){put([mid[i],mid[i+1],L[i+1],L[i]],color);put([mid[i],R[i],R[i+1],mid[i+1]],shade)}
  const vein=color.map(v=>v*.5);stem(mid,.0042,vein,.3)
  if(l>.36&&!serrate)for(let i=1;i<N-1;i++)for(const [E,o]of [[L,1],[R,1]]){const e=E[Math.min(N,i+1)],m=mid[i];stem([m,[m[0]+(e[0]-m[0])*.86*o,m[1]+(e[1]-m[1])*.86]],.0024,vein,.4)}
  return mid.at(-1)
 }
 function dot(x,y,d,color=A(),N=6){const t=r()*tau,p=[];for(let i=0;i<N;i++){const q=d*(1+J(.16));p.push([x+q*Math.cos(t+i*tau/N),y+q*Math.sin(t+i*tau/N)])}put(p,color)}
 function flower(x,y,d,color=A(),petals=7,heart=B()){const t=r()*tau;for(let i=0;i<petals;i++)leaf(x,y,t+i*tau/petals+J(.15),d*(1+J(.15)),d*.55,color.map(v=>v*(.86+.26*r())));dot(x,y,d*.27,heart)}
 function roots(x,y,l=.2,n=7,color=B()){for(let i=0;i<n;i++)stem(curve(x,y,-up+J(1.15),l*(.45+.7*r()),J(1.8),4),.0046,color,.2)}
 // 枝分かれ。先端で tip を呼ぶ。
 function branch(x,y,a,l,depth,tip,w=.008,spread=.55,color=B()){
  const path=stem(curve(x,y,a,l,J(.35),4),w,color,.65),n=depth>1?2+(r()<.45?1:0):2
  if(!depth){tip(...path.at(-1),path.a);return}
  for(let i=0;i<n;i++)branch(...path[i===n-1?4:2+(i%2)],path.a+(i===n-1?J(.2):(i%2?1:-1)*(spread+J(.22))),l*(.62+J(.12)),depth-1,tip,w*.68,spread,color)
 }
 // 茎に互い違いの葉。top は先端へ向かう葉の縮み。
 function leafy(path,n,l,w,{color=A,top=.55,angle=.95,from=1,serrate=0,pairs=false,petiole=.03,brown=.18}={}){
  const N=path.length-1
  for(let i=0;i<n;i++){
   const t=from/N+(1-from/N)*i/n,k=Math.min(N-1,Math.floor(t*N)),f=t*N-k,p=path[k].map((v,j)=>v+(path[k+1][j]-v)*f),q=Math.atan2(path[k+1][1]-path[k][1],path[k+1][0]-path[k][0]),s=(1-(1-top)*i/n)*(1+J(.24))
   for(const e of pairs?[-1,1]:[i%2?1:-1]){const a=q+e*(angle+J(.28)),m=[p[0]+Math.cos(a)*petiole,p[1]+Math.sin(a)*petiole];if(petiole>.02)stem([p,m],.004);leaf(...m,a,l*s,l*s*w*(1+J(.2)),r()<brown?B():color(),serrate)}
  }
 }
 const main=(l=1.45,x=0,bend=J(.4),a=up+J(.1),w=.01,color)=>stem(curve(x,-l/2,a-bend*.3,l,bend,9),w,color||B())
 const n=v=>amount===undefined||Number.isNaN(amount)?v:Number.isInteger(amount)?amount:Math.max(1,Math.round(v*amount)) // 整数は個数、小数は標準の量への倍率
 const types={
  sprig(){const p=main(1.42);leafy(p,n(11),.36,.46);leaf(...p.at(-1),p.a,.22,.1)},
  small(){for(let i=0;i<n(1);i++){const p=main(.82,n(1)>1?-.32+i*.64/(n(1)-1):0);leafy(p,8,.24,.48);leaf(...p.at(-1),p.a,.18,.09)}},
  dense(){const p=main(1.5);leafy(p,n(20),.27,.42,{top:.7});for(const k of [3,5]){const q=stem(curve(...p[k],p.a+side()*.6,.5,J(.5),6),.006);leafy(q,9,.19,.42)}},
  opposite(){const p=main(1.55,0,J(.12));leafy(p,n(10),.2,.4,{pairs:true,top:.3,angle:1.15,petiole:.01});roots(...p[0],.12,5)},
  whorl(){const p=main(1.25,0,J(.15),up,.005);for(let i=0;i<11;i++){const q=p[Math.min(9,Math.floor(i*.86))],y=q[1]+(i*.86%1)*.139;for(let j=0;j<5;j++)leaf(q[0],y,tau*j/5+J(.2),.09,.03)}},
  spray(){branch(J(.1),-.75,up+J(.12),.5,n(3),(x,y,a)=>{for(let i=0;i<3;i++)dot(x+J(.04),y+J(.04),.009+.009*r())},.008,.42)},
  twin(){for(const e of [-1,1])branch(e*.12,-.55,up-e*.55,.42,3,(x,y)=>dot(x,y,.012+.01*r()),.007,.45)},
  bush(){const k=n(9);for(let i=0;i<k;i++){const p=stem(curve(J(.03),-.55,up-(i/(k-1)-.5)*1.9,.75+.42*r(),(i/(k-1)-.5)*1.1+J(.4),7),.006);leafy(p,9,.095,.5,{top:.8,petiole:.012,from:2});if(r()<.6)dot(...p.at(-1),.02)}roots(0,-.55,.22,8,of('brown'))},
  threads(){const k=n(13);for(let i=0;i<k;i++){const p=stem(curve(J(.08),-.62,up-(i/(k-1)-.5)*1.25,.85+.5*r(),J(1.3),8),.0048,r()<.5?A():B(),.3);for(const j of [3,5,6])stem(curve(...p[j],p.a+side()*.6,.22+.12*r(),J(.8),3),.0032,A(),.3)}},
  heads(){const k=n(4);for(let i=0;i<k;i++){const p=stem(curve(J(.05),-.74,up-(k>1?(i/(k-1)-.5):0)*.75+J(.08),1.05+.4*r(),J(.4),7),.0065);flower(...p.at(-1),.085+.03*r(),A(),9);leafy(p.slice(0,6),4,.2,.22,{color:()=>of('olive'),petiole:0})}},
  tiny(){const k=n(2);for(let i=0;i<k;i++){const t=i*2.39996,q=.66*Math.sqrt((i+.5)/k),x=k>4?q*Math.cos(t):k>1?-.24+i*.48/(k-1):0,y=k>4?q*Math.sin(t)-.12:-.2,p=stem(curve(x,y,up+J(.3),.3+.12*r(),J(1.1),4),.0045);flower(...p.at(-1),k>4?.045:.075,A(),7)}},
  chamomile(){const p=stem(curve(-.12,-.7,up-.1,.42,J(.4),4),.008);roots(...p[0],.16,6);for(let i=0;i<5;i++){const q=stem(curve(...p.at(-1),up-(i-2)*.24,.72+.24*r(),(2-i)*.14,6),.0052);flower(...q.at(-1),.06,of('straw'),9,of('gold'));for(const j of [1,2,3,4])stem(curve(...q[j],q.a+side()*.9,.09,0,2),.0036)}},
  umbel(){const k=n(1);for(let m=0;m<k;m++){const x=k>1?-.36+m*.72/(k-1):0,s=k>1?.62:1,p=stem(curve(x,-.72*s,up+J(.12),.98*s,J(.3),6),.009*s);const top=(q,a,l,rays)=>{for(let i=0;i<rays;i++){const t=a+(i/(rays-1)-.5)*1.75,e=[q[0]+l*Math.cos(t)*(1+J(.1)),q[1]+l*Math.sin(t)*(1+J(.1))];stem([q,e],.0035,B(),.8);for(let j=0;j<6;j++)dot(e[0]+J(.055*s),e[1]+J(.04*s),.0095+.008*r())}};top(p.at(-1),p.a,.32*s,11);if(k===1)for(const j of [2,4]){const e=side(),q=stem(curve(...p[j],p.a-e*.7,.46,e*.4,4),.006);top(q.at(-1),q.a,.18,7)}}},
  parsley(){const p=main(1.35);for(let i=0;i<7;i++){const t=p.a+(i/6-.5)*1.6,e=[p.at(-1)[0]+.2*Math.cos(t),p.at(-1)[1]+.16*Math.sin(t)];stem([p.at(-1),e],.0035);for(let j=0;j<4;j++)dot(e[0]+J(.04),e[1]+J(.03),.011)}for(const [k,e]of [[3,-1],[3,1],[2,-1],[2,1],[4,1]]){const q=stem(curve(...p[k],p.a+e*.9,.2,0,3),.005);for(const o of [-.75,0,.75])leaf(...q.at(-1),q.a+o,.25,.16,A(),4)}},
  spikes(){const k=n(5);for(let i=0;i<k;i++){const p=stem(curve((i-(k-1)/2)*.07,-.5,up-(i-(k-1)/2)*.2,.52+.12*r(),J(.3),5),.0055);ear(p,.36,.075)}},
  reed(){const k=n(3);for(let i=0;i<k;i++){const p=stem(curve((i-(k-1)/2)*.27,-.62,up+J(.07),.62+.14*r(),J(.25),6),.007);ear(p,.5,.055);leafy(p,4,.12,.35,{petiole:0})}},
  rye(){const k=n(2);for(let i=0;i<k;i++){const p=stem(curve((i-(k-1)/2)*.2,-.78,up-(i-(k-1)/2)*.12+J(.05),1.08,J(.25),7),.0065);ear(p,.42,.085,true)}},
  bundle(){for(let i=0;i<11;i++){const p=stem(curve(J(.05),-.72,up+J(.1),1.05+.2*r(),J(.2),6),.0042,A());if(i%2)ear(p,.32,.05)}roots(0,-.72,.13,6)},
  grass(){for(let i=0;i<n(17);i++){const e=J(1),p=stem(curve(J(.07),-.5,up-e*.62,.5+.42*r(),-e*.6,6),.0068,A(),.25);if(i%3===0){const q=stem(curve(...p.at(-1),p.a,.26,J(.3),4),.0036);for(let j=0;j<7;j++)leaf(q[1+j%4][0],q[1+j%4][1],q.a+side()*.6,.075,.022,of('straw'))}}roots(0,-.5,.24,11)},
  blade(){for(let i=0;i<6;i++)stem(curve(.03+i*.022,-.78,up+.33-i*.115,1.45+.08*i,-.62+.17*i,11),.02,A(),.45);stem(curve(-.03,-.74,up+.62,1.72,-2.7,16),.013,A(),.5);stem(curve(-.02,-.6,up+.1,.95,3.6,14),.008,B(),.5)},
  drape(){const p=stem(curve(.36,-.62,up-.1,1.25,.3,8),.008);ear(p,.12,.04);for(let i=0;i<6;i++)stem(curve(...p[2+i%4],up+.42+.1*i,.8+.1*i,1.35,9),.019,A(),.2)},
  loop(){stem(curve(.1,-.7,up+.35,1.2,.9,9),.0055,A());for(let i=0;i<9;i++)stem(curve(.1,-.7,up+.1+i*.1,1+.3*r(),i%2?1.9:-2.4,12),.0062,A(),.35);roots(.1,-.7,.16,8)},
  line(){stem(curve(.05,-.75,up-.18,1.45,.42,12),.008,B(),.4)},
  round(){const s=amount??1,list={1:[[0,.08]],2:[[-.3,-.02],[.28,.14]],3:[[-.34,.2],[.02,.42],[.36,.18]],5:[[-.42,.42],[.42,.44],[0,.02],[-.42,-.44],[.42,-.42]]}[s]||[[0,0]],d=s===1?.42:s===2?.25:s===3?.21:.165
   for(const [x,y]of list){const c=A();if(s===3)stem([[x,y-d*.4],[x*.4,-.15],[0,-.68]],.0065,of('straw'));else if(s<3)stem(curve(x,y-d*.75,-up+J(.25),s===1?.34:.5,J(.7),5),.008,of(tone));disk(x,y,d,c,s===5?.02:.09)}},
  kidney(){for(const [x,y,d,a]of [[-.08,.42,.22,-.4],[.3,.18,.19,.3]]){stem(curve(x,y-d*.5,-up-a,.85,a*1.2,6),.007);disk(x,y,d,A(),.34)}},
  heart(){stem(curve(0,-.16,-up+J(.1),.5,J(.2),4),.009);disk(0,.16,.45,A(),.42)},
  oak(){const p=stem(curve(.02,-.72,up,.78,.05,6),.012),c=A();for(const [k,a,l]of [[3,-1.95,.66],[3,1.95,.62],[4,-1.32,.74],[4,1.25,.7],[5,.72,.72],[5,-.7,.74],[6,.02,.72]]){const [x,y]=p[k],q=jig(c,.12),t=up+a,u=x+Math.cos(t)*l,v=y+Math.sin(t)*l;leaf(u,v,t+Math.PI,l*.88,l*.56,q,6,.34);stem([[x,y],[x+(u-x)*.92,y+(v-y)*.92]],.005,q.map(v=>v*.5))}stem([p[0],p.at(-1)],.012)},
  maple(){const c=A();stem(curve(0,-.62,up,.5,.1,4),.008);for(const [a,l,w]of [[0,.72,.4],[.95,.6,.36],[-.95,.6,.36],[1.9,.36,.26],[-1.9,.36,.26]])leaf(0,-.12,up+a,l,w,jig(c,.07),8,.3)},
  fan(){for(let i=0;i<n(8);i++){const a=up+(i-(n(8)-1)/2)*.29;leaf(J(.03),-.5,a,.92+J(.14),.24,A(),7,.45)}roots(0,-.5,.17,5)},
  pinnate(){const k=n(3);for(let i=0;i<k;i++){const p=stem(curve(.02,k>1?.05:-.6,up+(i-(k-1)/2)*(k>1?2.05:0)+.35,k>1?.66:1.25,J(.7),8),.007);for(let j=1;j<8;j++)for(const e of [-1,1])leaf(...p[j],p.a+e*1.05,.21*(1-.06*Math.abs(j-4)),.085);leaf(...p.at(-1),p.a,.18,.08)}if(k>1)stem(curve(.02,.05,up+.2,.62,-1.1,6),.006)},
  fern(){const p=stem(curve(0,-.78,up,1.5,-.04,12),.008);for(let i=2;i<12;i++)for(const e of [-1,1]){const l=.6*(12.3-i)/10.3,q=stem(curve(...p[i],p.a+e*(1.42-.035*i),l,e*.28,6),.004,A());for(let j=0;j<6;j++)for(const o of [-1,1])leaf(...q[j],q.a+o*1.05,.13*(1-.14*j)*(.25+l*1.1)+.015,.03)}},
  // 切れ込みのある丸い葉の対、楕円の葉四枚、枝先の茂った房。
  pads(){const pad=(x,y,a,l,w)=>{const c=A(),d=c.map(v=>v*.82),C=Math.cos(a),S=Math.sin(a),P=[];for(let i=0;i<=16;i++){const t=Math.PI+.2+i*(tau-.4)/16,u=Math.cos(t)*l*.5,v=Math.sin(t)*w*.5;P.push([x+C*u-S*v,y+S*u+C*v])}const m=[x-C*l*.12,y-S*l*.12];for(let i=0;i<16;i++)put([m,P[i],P[i+1]],i<8?c:d);stem([m,[x+C*l*.44,y+S*l*.44]],.006,c.map(v=>v*.6));return m}
   stem([pad(-.4,.44,up+.1,.5,.46),[-.34,.1],[-.27,-.4]],.007);stem([pad(.3,-.12,up-.42,.98,.66),[.12,-.56],[.02,-.74]],.009)},
  ovals(){for(const [x,y,a]of [[-.26,.4,up+.35],[.36,.42,up-.5],[-.36,-.36,up+.28],[.3,-.4,up-.42]]){const l=.62+J(.05);leaf(x-Math.cos(a)*l/2,y-Math.sin(a)*l/2,a,l,.27)}},
  thick(){const p=stem([[-.3,-.78],[-.06,-.72],[0,-.4],[.02,-.1]],.013);for(let i=0;i<11;i++){const a=up+(i-5)*.27,l=.5+.22*Math.cos((i-5)*.22)+J(.06),q=stem(curve(...p.at(-1),a,l,J(.3),5),.006);for(let j=2;j<6;j++)for(let k=0;k<4;k++)leaf(q[j][0]+J(.06),q[j][1]+J(.05),r()*tau,.1+J(.02),.06)}},
  dropwort(){for(let i=0;i<5;i++){const p=stem(curve(-.18,-.4,up+.5-i*.34,.95,J(.4),9),.0052);for(let j=1;j<10;j++)for(const e of [-1,1])leaf(...p[j],p.a+e*1.1,.095,.036)}const p=stem(curve(-.18,-.4,up+.3,2.05,-3.6,16),.006);for(let i=0;i<14;i++)dot(p.at(-1)[0]+J(.09),p.at(-1)[1]+J(.17),.019,of('ochre'));stem(curve(-.18,-.4,-1.15,.42,0,3),.009)},
  compound(){for(const [x,a]of [[-.03,.42],[.02,-.35],[0,.05]]){const p=stem(curve(x,-.72,up+a,1.02,-a*.9,6),.0075,of('brown'));for(const o of [-1.05,0,1.05])leaf(...p.at(-1),p.a+o,.36,.27,A(),10,.16);leaf(...p[3],p.a+(a>0?1:-1)*1.1,.2,.15,A(),6,.16)}},
  nettle(){const p=main(1.05,0,.1);for(const k of [3,5,7])for(const e of [-1,1])leaf(...p[k],p.a+e*(1.12-k*.05),.56-k*.026,.36,A(),12,.15);for(const e of [-.5,.05,.6])leaf(...p.at(-1),up+e,.36,.24,A(),12,.15);for(let i=0;i<14;i++)dot(p[4][0]+J(.2),p[4][1]+J(.24),.016,of('moss'))},
  celandine(){const p=main(1.45,.05,.3);for(const [k,e]of [[2,1],[3,-1],[5,1],[6,-1],[8,1],[8,-1]]){const q=stem(curve(...p[k],p.a+e*.85,.24,0,4),.005);for(const [j,o]of [[2,-1],[2,1],[3,-1],[3,1],[4,-.35],[4,.4]])leaf(...q[j],q.a+o*1.05,.17,.13,A(),6,.35)}},
  lovage(){for(const [a,l]of [[.42,1.02],[.05,.72],[-.24,1.3]]){const p=stem(curve(.08,-.74,up+a,l,-a*.4,7),.007,of('straw'));if(a>-.1)for(const [k,o]of [[7,0],[7,.95],[7,-.95],[5,1.1],[5,-1.1]])leaf(...p[k],p.a+o,.29,.24,A(),8,.42);else for(let i=0;i<8;i++){const e=[p.at(-1)[0]+J(.16),p.at(-1)[1]+.05+J(.12)];stem([p.at(-1),e],.003);dot(...e,.014,B())}}},
  pair(){for(const e of [-1,1])leaf(e*.09,-.36,up-e*(.42+J(.08)),.84,.33,A(),0);if(second!=='none')for(const e of [-1,1])stem(curve(e*.09,-.36,-up-e*.2,.13,0,2),.006)},
  lily(){for(const e of [-1,1])leaf(0,-.42,up-e*.58,.98,.27,A());const p=main(1.35,0,.12);for(let i=3;i<10;i++)for(const e of [-1,1])leaf(...p[i],p.a+e*.7,.075,.04,B())},
  spire(){const p=main(1.55,0,J(.12));for(const [k,l]of [[2,.36],[4,.27]])for(const e of [-1,1])leaf(...p[k],p.a+e*1.05,l,l*.74,A());for(let i=0;i<20;i++){const t=.5+i/40*.98,q=p[Math.min(9,Math.floor(t*9))];leaf(q[0]+J(.02),-.775+t*1.55,p.a+side()*.8,.085,.03,B())}},
  bouquet(){for(let i=0;i<4;i++){const p=stem(curve(.0,-.72,up+.62-i*.36,.62,-.3+i*.2,5),.009);for(const o of [-.45,.35])leaf(...p.at(-1),p.a+o,.46,.23,A());leaf(...p[3],p.a-.6,.23,.11,A())}ear(stem(curve(.05,-.5,up-.32,.95,.2,6),.009),.24,.07)},
  alder(){const p=main(1.4,.05,.15);for(const [k,e,l]of [[2,-1,.36],[2,1,.37],[5,1,.33],[6,-1,.42],[8,1,.2]]){const a=p.a+e*1.12,m=[p[k][0]+Math.cos(a)*.1,p[k][1]+Math.sin(a)*.1];stem([p[k],m],.005);leaf(...m,a,l,l*.8,A(),0)}},
  stemround(){const p=main(1.3,-.05,.1);for(const [k,e,l]of [[9,0,.4],[7,1,.4],[6,-1,.3],[5,1,.2]])leaf(...p[k],p.a+e*.95,l,l*.76,A())},
  trefoil(){stem(curve(0,-.42,up,.4,.1,4),.006);const k=n(4);for(let i=0;i<k;i++)leaf(0,0,up+(i-(k-1)/2)*tau/(k+.6),.34,.27,A())},
  creeper(){const p=stem(curve(-.76,-.36,.06,1.5,J(.4),12),.0055);for(let i=1;i<12;i+=2){const q=stem(curve(...p[i],up+J(.4),.32+.44*r(),J(.8),5),.0045);if(i%4===1)for(let j=0;j<3;j++)leaf(...q.at(-1),up+(j-1)*1.3,.11,.095,A());else flower(...q.at(-1),.062,B(),8,A())}},
  silverweed(){stem(curve(-.98,.42,-.25,1.2,-.35,9),.0055);stem(curve(.05,.02,-.65,.9,-.3,7),.0045);for(const a of [.35,-.3,2.8,3.5]){const p=stem(curve(.08,.0,a,.34,J(.4),6),.0045);for(let j=1;j<7;j++)for(const e of [-1,1])leaf(...p[j],p.a+e*1.1,.095,.04)}flower(.05,.13,.05,of('gold'),5)},
  berries(){const p=main(1.4,.03,J(.4));leafy(p,n(9),.34,.62,{serrate:7,petiole:.05,brown:.05});for(let i=0;i<4;i++){const q=stem(curve(...p[5+i],p.a+side()*.5,.24,J(.4),3),.005);for(let j=0;j<3;j++)dot(q.at(-1)[0]+J(.06),q.at(-1)[1]+J(.06),.026,B(),8)}},
  viburnum(){const p=stem(curve(-.1,-.72,up-.4,1.55,2.5,14),.009);stem(curve(...p[4],up+.7,.6,-.5,6),.007);for(let i=0;i<12;i++)dot(-.32+J(.12),.24+J(.17),.036,A(),8)},
  burr(){const p=main(1.45,-.14,.2,up,.014);for(const [k,e,l]of [[4,1,.5],[5,1,.42],[7,-1,.32],[2,1,.26]])leaf(...p[k],p.a+e*1.15,l,l*.78,A());for(const k of [9,9,8,8,3])prickly(p[k][0]+J(.17),p[k][1]+J(.1),.075,p[k])},
  lesser(){const p=main(1.5,.02,-.3,up,.012);for(const [k,e,l]of [[1,-1,.36],[2,1,.27],[3,1,.4],[3,-1,.28],[7,1,.24]])leaf(...p[k],p.a+e*.95,l,l*.55,A());for(const [k,e]of [[4,-1],[9,1],[3,-1]]){const q=stem(curve(...p[k],p.a+e*.6,.32,e*.3,4),.008);for(let i=0;i<4;i++)prickly(q.at(-1)[0]+J(.13),q.at(-1)[1]+J(.06),.05,q.at(-1))}},
  flax(){for(let i=0;i<6;i++){const p=stem(curve(J(.08),-.76,up+J(.14),.95+.1*r(),J(.3),7),.0042,A());for(let j=0;j<4;j++){const q=stem(curve(...p[5+j%3],p.a+J(1),.18+.2*r(),J(.5),3),.0032,A());dot(...q.at(-1),.026,B(),8)}}},
  twig(){branch(-.05,-.75,up+J(.1),.62,2,(x,y,a)=>{for(let i=0;i<3;i++)leaf(x+J(.03),y+J(.03),a+J(.9),.07,.035)},.011,.5);},
  shrub(){branch(0,-.72,up+J(.1),.52,2,(x,y,a)=>{for(let i=0;i<4;i++)leaf(x+J(.06),y+J(.06),a+J(1.3),.18,.075)},.012,.62)},
  thicket(){branch(.3,-.7,up+.62,.55,3,(x,y,a)=>{for(let i=0;i<4;i++)dot(x+J(.05),y+J(.05),.013+.012*r())},.0085,.5)},
  needle(){branch(-.02,-.6,up+J(.2),.42,2,(x,y,a)=>{for(let i=0;i<9;i++)leaf(x-Math.cos(a)*i*.022,y-Math.sin(a)*i*.022,a+(i%2?1:-1)*.7,.1,.016)},.01,.6)},
  petals(){flower(-.28,.24,.22,A(),11);flower(-.28,.24,.13,A(),9);flower(.3,-.2,.18,B(),9);flower(.3,-.2,.12,B(),7)},
  tufts(){const k=n(14),list=k===14?[[-.56,.5],[-.08,.62],[.3,.5],[-.78,.2],[-.22,.22],[.66,.2],[-.46,-.02],[.24,.02],[-.04,-.18],[.7,-.2],[-.76,-.36],[-.36,-.48],[.26,-.45],[.04,-.68]]:Array.from({length:k},(_,i)=>[(i%3-1)*.42+J(.1),(k>3?(.36-Math.floor(i/3)*.62):.05)+J(.12)].map(v=>k===1?v*.1:v)),d0=k===14?.06:k>3?.1:k>1?.14:.26
   for(const [x,y]of list){const d=d0*(.8+.4*r());for(let i=0;i<10;i++)leaf(x+J(.02),y+J(.02),r()*tau,d*(.7+.6*r()),d*.3,r()<.75?A():B())}},
  row(){const k=n(5);for(let i=0;i<k;i++){const x=(i-(k-1)/2)*(k>3?.33:.4),p=stem(curve(x,-.4,up+J(.25),.42+.24*r(),J(1.3),5),.0045);leafy(p,5,.1,.4,{petiole:0});flower(...p.at(-1),.045,A(),6);roots(x,-.4,.07,4)}},
  rings(){for(const [x,y]of [[-.52,.55],[.02,.6],[.3,.32],[-.12,.26],[-.38,-.12],[.52,-.2],[-.5,-.42],[.1,-.42]]){const d=.034+.018*r();for(let i=0;i<8;i++){const a=i*tau/8,b=a+tau/8,q=(t,k)=>[x+k*Math.cos(t),y+k*Math.sin(t)];put([q(a,d),q(b,d),q(b,d*.5),q(a,d*.5)],A())}}},
  // 茎の上端に小さな花が固まり、下に細い葉
  wand(){const k=n(1);for(let i=0;i<k;i++){const x=(i-(k-1)/2)*.5,p=stem(curve(x*.5,-.74,up-x*.5+J(.06),k>1?1.15:1.42,J(.5),10),.009);leafy(p.slice(0,8),k>1?7:11,.23,.2,{petiole:0,angle:.62});for(let j=0;j<7;j++){const q=stem(curve(...p[7+j%4],p.a+side()*.7,.1+.05*r(),0,2),.004);flower(...q.at(-1),.045,A(),6)}}},
  // 房。細い茎の先が分かれ、小片が密に付く
  corymb(){const k=n(2);for(let i=0;i<k;i++){const x=(i-(k-1)/2)*(k>2?.24:.42),p=stem(curve(x*.35,-.72,up-x*.8,.92+.14*r(),J(.3),7),.0085);for(let j=0;j<7;j++){const t=p.a+(j-3)*.3,q=stem(curve(...p.at(-1),t,.16+.08*r(),J(.4),2),.0042);for(let m=0;m<7;m++)leaf(q.at(-1)[0]+J(.065),q.at(-1)[1]+J(.055),r()*tau,.05+.03*r(),.034,A())}if(i%2)stem(curve(...p[3],p.a+side()*.6,.36,J(.4),4),.005)}},
  // うつむく花
  nod(){const k=n(3);for(let i=0;i<k;i++){const e=i%2?-1:1,p=stem(curve(.08*e,-.74+i*.05,up-e*.1,1.12+.12*r(),e*-(1.5+.5*i),11),.0062,B()),[x,y]=p.at(-1);for(let j=0;j<6;j++)leaf(x,y,p.a+(j-2.5)*.42,.17+.05*r(),.055,r()<.6?A():B());dot(x,y,.03,A())}},
  strands(){const k=n(7);for(let i=0;i<k;i++){const p=stem(curve((i-(k-1)/2)*Math.min(.32,1.5/k),.44+J(.08),-up+J(.12),.62+.34*r(),J(.9),10),.0065,B(),.35);for(let j=0;j<10;j++)for(const e of [-1,1])leaf(...p[j],p.a+e*.9,.05+.03*r(),.016,A());dot(...p[0],.03,B())}},
  mat(){for(let i=0;i<34;i++){const q=stem(curve(J(.42),-.02+J(.16),r()*tau,.2+.24*r(),J(3.4),6),.0052,r()<.6?A():B(),.5);if(i%2)stem(curve(...q[3],q.a+J(1.4),.13,J(2),3),.004,A())}},
  dots(){const k=n(9);for(let i=0;i<k;i++){const t=i*2.39996+.7,q=.62*Math.sqrt((i+.5)/k);dot(q*Math.cos(t),q*Math.sin(t)*.8,.026+.01*r(),A(),7)}},
  scraps(){const k=n(9);for(let i=0;i<k;i++){const t=i*2.39996+J(.3),q=.6*Math.sqrt((i+.5)/k);leaf(q*Math.cos(t),q*Math.sin(t)*.9,r()*tau,.12+.05*r(),.075,r()<.7?A():B())}},
  // 一本の茎に小さな楓形の葉が集まる
  maples(){const p=stem(curve(0,-.78,up,.8,.05,6),.008),k=n(4),at=[[-.12,.3,.52],[.16,.32,.5],[-.36,.12,.4],[.36,.0,.36],[.02,.1,.34]];for(let i=0;i<k;i++){const [x,y,q]=at[i%5],c=A(),a=Math.atan2(y+.1,x);stem([p.at(-1),[x*.55,y*.55]],.005);for(const [o,l]of [[0,1],[.85,.8],[-.85,.8],[1.75,.5],[-1.75,.5]])leaf(x*.55,y*.55,a+o,q*l,q*.42*l+.04,jig(c,.06),6,.28)}},
  // 丸い小葉の枝
  coins(){const k=n(3);for(let i=0;i<k;i++){const x=(i-(k-1)/2)*.5,p=stem(curve(x,-.62,up+J(.2),k>1?1.05:1.4,J(.6),9),.006);leafy(p,k>1?9:16,k>1?.16:.26,.86,{petiole:.05,top:.7,brown:.1})}},
  // 掌状に開く葉
  palm(){const k=n(1);for(let i=0;i<k;i++){const x=(i-(k-1)/2)*.62,y=k>1?.18-.16*Math.abs(i-(k-1)/2):.02;stem(curve(x*.4,-.72,up-x*.85,.74+y,x*.5,6),.0068,B());for(let j=0;j<5;j++)leaf(x,y,up+(j-2)*(k>1?.72:.62),k>1?.36:.56,k>1?.19:.2,A())}},
  umbrella(){const k=n(2);for(let i=0;i<k;i++){const x=(i-(k-1)/2)*.6,y=.12+(i%2)*.16;stem([[x*.8,-.6+(i%2)*.14],[x,y]],.0075,B(),.8);for(let j=0;j<8;j++)leaf(x,y,.25+j*(Math.PI-.5)/7*1.25-.35+J(.12),.34+J(.05),.05,A())}},
  cattail(){for(let i=0;i<3;i++){const p=stem(curve(-.42+i*.2,-.66,up+.1-i*.09,1.05+.1*i,0,5),.0055,B(),.9),[x,y]=p.at(-1),c=A();stem([[x,y-.03],[x+.012*(i-1),y+.27]],.021,c,.8)}leaf(-.02+.12,-.52,up-.62,.86,.14,jig(inks.rust))},
  panicle(){const k=n(1);for(let i=0;i<k;i++){const x=(i-(k-1)/2)*.5,p=stem(curve(x,-.8,up+J(.05),1.5,J(.3),12),.0062);for(let j=0;j<44;j++){const t=.42+.58*j/44,q=p[Math.min(11,Math.floor(t*12))],w=(1.02-t)*.62+.05,e=side(),z=stem(curve(...q,p.a+e*(.6+J(.25)),w*(.4+.6*r()),-e*.4,2),.0024,B());leaf(...z.at(-1),p.a+e*.4,.055,.022,A());leaf(...z[1],p.a-e*.5,.045,.018,A())}}},
  // 細かな花の付いた蔓が輪を描く
  garland(){for(const p of [stem(curve(-.38,-.74,up-.62,1.35,1.5,14),.0052),stem(curve(-.3,-.6,up+.12,1.02,-1.1,11),.005),stem(curve(.02,-.4,up-.02,.82,.7,9),.0045)])for(let i=1;i<p.length;i++)for(let j=0;j<4;j++){const q=[p[i][0]+J(.075),p[i][1]+J(.06)];if(j<2)stem([p[i],q],.0026);leaf(...q,r()*tau,.05,.026,A())}},
  bloom(){const p=stem(curve(.06,-.8,up+.3,1.35,-.42,10),.0085,B());for(let j=0;j<11;j++)leaf(...p.at(-1),up+(j-5)*.36,.24,.05,A());dot(...p.at(-1),.05,A());leaf(...p[4],up-.45,.56,.34,B())},
  waterlily(){stem(curve(.3,-.2,-up-.35,.78,.9,9),.0095,B());disk(.3,.14,.42,A(),.42);const p=stem(curve(-.12,-.52,up+.1,.86,.62,8),.0085,B());for(let j=0;j<10;j++)leaf(...p.at(-1),j*tau/10,.2,.07,of('straw'));dot(...p.at(-1),.055,of('gold'))},
  arrow(){const k=n(3);for(let i=0;i<k;i++){const x=(i-(k-1)/2)*.5,p=stem(curve(x*.7,-.78,up-x*.35,1.1+(i===1?.25:0),J(.12),7),.0068,B(),.8);for(const [o,l]of [[0,.34],[2.45,.32],[-2.45,.32]])leaf(...p.at(-1),p.a+o,l,.055,A())}},
  pansy(){for(const [i,[x,y]]of [[-.42,.22],[.32,.4],[-.24,-.42],[.4,-.28]].slice(0,n(4)).entries()){const a=up+J(.5);for(const [o,l,c]of [[.5,.2,i%3?A():B()],[-.5,.2,i%3?A():B()],[1.75,.18,A()],[-1.75,.18,A()],[Math.PI,.22,A()]])leaf(x,y,a+o,l,l*1.05,c);dot(x,y,.03,B())}},
  plume(){const p=stem(curve(-.16,-.86,up-.05,1.5,.02,10),.0088);for(let i=0;i<110;i++){const t=.42+.58*r(),q=p[Math.min(9,Math.floor(t*10))],w=.2*Math.sin(Math.PI*Math.min(1,(t-.36)/.68));leaf(q[0]+J(w),q[1]+J(.05),p.a+J(.5),.11+.05*r(),.02,r()<.65?A():of('violet'))}leaf(-.14,-.5,up-.5,1.32,.05,B())},
  kelp(){for(const [a,l]of [[.75,.36],[.2,.42],[-.5,.4]])branch(0,-.62,up+a,l,2,(x,y,b)=>{for(let i=0;i<5;i++)leaf(x-Math.cos(b)*i*.04,y-Math.sin(b)*i*.04,b+J(1.1),.17,.04)},.014,.42,A())},
  single(){stem(curve(0,-.5,-up+J(.3),.26,0,3),.008);leaf(0,-.52,up+J(.1),1.08,.62,A())},
  scatter(){const k=n(9);for(let i=0;i<k;i++){const t=i*2.39996+J(.2),q=.66*Math.sqrt((i+.5)/k),x=q*Math.cos(t),y=q*Math.sin(t);if(i%3===2)leaf(x,y,r()*tau,.14,.075,r()<.5?A():B());else flower(x,y,.055,r()<.75?A():B(),5)}},
  leaves(){const k=n(5);for(let i=0;i<k;i++){const t=i*2.39996+.5,q=k>1?.6*Math.sqrt((i+.5)/k):0;leaf(q*Math.cos(t),q*Math.sin(t),up+J(1.3),.24+.08*r(),.13+.03*r(),r()<.75?A():B())}},
  seeds(){for(let i=0;i<n(8);i++){const t=i*2.39996,q=.6*Math.sqrt((i+.5)/8),x=q*Math.cos(t),y=q*Math.sin(t);leaf(x,y,r()*tau,.2,.045,A());dot(x,y,.02,B())}}
 }
 function ear(path,l,w,long=false){
  const [x,y]=path.at(-1),c=Math.cos(path.a),s=Math.sin(path.a),k=long?9:8
  for(let i=0;i<k;i++)for(const e of [-1,1]){const t=i/k*l,h=long?1:1-.6*i/k;leaf(x+c*t,y+s*t,path.a+e*(long?.24:.5),w*1.5*h,w*.5*h,A());if(long&&i%3===1)stem([[x+c*t,y+s*t],[x+c*(t+.2)+e*s*-.05,y+s*(t+.2)+e*c*.05]],.002,A(),.3)}
  leaf(x+c*l,y+s*l,path.a,w,w*.32,A())
 }
 function disk(x,y,d,color,cleft){
  const N=26,edge=[],vein=color.map(v=>v*.62);for(let i=0;i<N;i++){const t=i*tau/N,k=1-cleft*Math.exp(-7*(1+Math.sin(t))),q=d*k*(1+(i%2?.028:-.02)+J(.02));edge.push([x+q*Math.cos(t),y+q*Math.sin(t)])}
  const hub=[x,y-d*(cleft>.2?.45:.3)];for(let i=0;i<N;i++)put([hub,edge[i],edge[(i+1)%N]],color.map(v=>v*(.95+.05*Math.sin(i*1.7))))
  for(let i=0;i<9;i++){const t=up+(i-4)*.52,p=[x+d*.84*Math.cos(t),y+d*.84*Math.sin(t)];stem([hub,p],.0038,vein,.3)}
 }
 function prickly(x,y,d,from){stem([from,[x,y]],.0055);for(let j=0;j<11;j++)leaf(x,y,j*tau/11,d,d*.32,B())}
 (types[kind]||types.sprig)()
}
// 正面の列2〜13、段は上から。来場写真 tora120219 と竣工写真 exp2 の枠ごとの姿。段8は受付に隠れるため別個体。
const F=`tufts:dark:brown:6 reed:dark:moss:2 maple:ochre:brown spray:straw:grey petals:pink:plum twin:pale:grey sprig:brown:rust fan:ochre:brown pinnate:rust:ochre small:ochre:rust spray:brown:grey:1.2 opposite:olive:ochre
needle:dark:brown tiny:grey:brown:5 stemround:ochre:brown parsley:gold:straw shrub:rust:brown dense:gold:rust:.7 tiny:gold:olive:2 threads:brown:grey twin:straw:grey small:olive:straw spikes:brown:rust shrub:brown:rust
heads:brown:grey umbel:grey:brown scatter:dark:gold heads:rust:dark rye:straw:straw bush:brown:grey celandine:gold:straw oak:rust:brown umbel:rust:brown bush:gold:straw bundle:grey:straw stemround:brown:rust
leaves:rust:brown:9 spray:olive:grey:.7 heart:ochre:brown threads:grey:brown:1.7 thicket:brown:grey spire:plum:dark round:gold:straw:2 threads:olive:pale:.7 bouquet:brown:rust dense:moss:brown bush:dark:brown leaves:ochre:brown:3
scatter:plum:dark:1.8 leaves:brown:dark:7 tiny:pale:straw:1 rye:ochre:straw alder:plum:brown sprig:gold:pale tufts:rust:brown:3 bush:rust:brown rings:brown leaves:rust:plum:4 lily:ochre:brown umbel:straw:grey:2
line:brown:brown trefoil:pale:olive small:brown:plum:2 small:dark:moss dense:dark:moss:.6 trefoil:dark:grey:3 pair:ochre:none row:brown:grey threads:grey:pale:.5 tiny:pale:straw:1 scatter:brown:grey:.8 bush:gold:brown
tiny:brown:grey:1 scatter:gold:straw:.6 spikes:dark:brown:.7 leaves:moss:olive:3 small:olive:brown tiny:dark:moss:1 row:olive:brown:.4 heads:dark:grey:.7 sprig:gold:straw:.7 trefoil:gold:straw:3 leaves:olive:brown:5 small:gold:olive
grass:straw:brown fern:moss:olive leaves:gold:ochre:6 round:olive:brown:3 umbel:straw:grey sprig:rust:brown reed:pale:straw fan:leaf:ochre dense:olive:moss creeper:leaf:pink burr:olive:brown chamomile:gold:straw`
// 右の通路の手前から11列、段3〜8。姿は竣工写真 exp3（列1〜8）と dizaugi（列6〜11）、色は開幕後の公式VR。
const E=`kidney:moss:grey round:orange:olive:1 tufts:grey:brown:6 sprig:straw:pale:.8 leaves:moss:olive:3 compound:gold:olive reed:dark:brown:3 dense:rust:brown whorl:sage:grey chamomile:gold:brown rye:straw:straw:.5
pinnate:olive:brown heads:plum:moss:.9 round:orange:straw:2 nettle:olive:ochre round:gold:ochre:1:.8 shrub:gold:dark:1:1.2 blade:brown:moss berries:ochre:brown tufts:dark:brown:14 twig:brown:grey stemround:ochre:brown
creeper:olive:rust celandine:ochre:brown tiny:grey:sage:2 heads:plum:grey:1.9 small:ochre:moss:1:1.1 row:dark:grey:.6 burr:rust:dark row:gold:brown:1 grass:brown:grey tiny:straw:grey:2 viburnum:orange:rust
nettle:gold:olive:1:1.1 umbel:gold:olive:3 loop:moss:straw scatter:dark:grey:1.3 round:olive:dark:5 flax:straw:brown silverweed:dark:brown lesser:rust:plum row:ochre:grey:.6 thicket:plum:brown rye:rust:brown
seeds:brown:olive needle:dark:brown shrub:rust:ochre:1:1.15 opposite:sage:grey tufts:brown:moss:1 drape:brown:moss tiny:dark:grey:3 lovage:gold:sage dropwort:brown:rust tiny:moss:grey:1 small:plum:brown
trefoil:gold:brown:5 tiny:dark:moss:1 tiny:straw:gold:8 spikes:plum:moss:.3 reed:dark:brown:1 tiny:plum:grey:1 reed:plum:olive:1 leaves:brown:rust:3 umbel:ochre:brown:3 reed:plum:moss:.7 tiny:plum:moss:3`
// 右の通路の段1・2と、列12・13。公式VRの13・34・59秒の正面図による。?は写りが足りない枠。
const T=`spikes:brown:grey:4 panicle:rust:brown:1:.8 threads:straw:grey:.7 single:dark:brown:1:.36:0:-.2 bundle:grey:straw parsley:ochre:brown sprig:moss:dark small:grey:moss:1 kelp:plum:rust ? reed:brown:straw:2 garland:dark:grey:1:.8 tiny:dark:grey:1
fan:olive:brown:6:.62 tiny:pink:grey:3:.7 fern:brown:dark:1:.6 coins:gold:olive:2:1.1 seeds:rust:plum:10:1.1 twin:grey:pale:1:.8 pinnate:gold:brown:1:.62 stemround:orange:brown:1:1.15 panicle:grey:pink:1 ? nod:grey:olive:2:.8 maple:gold:brown:1:.6:.05:.36+maple:rust:brown:1:.6:-.56:-.02+maple:straw:pale:1:.46:.6:-.18 panicle:grey:pale:1:.75`
const G=`pads:orange:brown spikes:grey:sage:5
garland:moss:grey ovals:orange:rust
thick:rust:brown dots:grey:straw:9:.55
umbrella:straw:pale:1:.8+corymb:straw:straw:1:.5:.1:.3 drape:ochre:gold
leaves:olive:pale:3:.85 trefoil:orange:straw:3:.72:-.42:-.12+trefoil:orange:straw:3:.72:.42:-.12+trefoil:orange:straw:3:.72:0:.24
single:plum:brown:1:.5:-.1:-.1 leaves:gold:ochre:6:.75`
// 左の通路。奥の部屋に近い方が列1。段4〜8の列6〜8は中室への口。公式VRの79・81・83・85・137・141・177秒の正面図による。
const L=`wand:brown:rust:1 strands:grey:grey:5:.62 tiny:grey:pale:3:.9 bush:brown:dark:6:.6 dots:grey:dark:10 corymb:brown:dark:2 wand:brown:grey:2:.9 compound:gold:straw nod:gold:dark:3:.82 pinnate:ochre:olive:1:1.05 wand:moss:dark:1 dense:dark:moss rye:straw:straw:1
rye:straw:pale:1 mat:grey:brown flax:dark:brown maples:rust:brown:5 coins:plum:grey:3:.9 wand:dark:moss:2 palm:orange:olive:2:1:.1:.05 palm:ochre:pale:1:.7:0:-.3 leaves:ochre:orange:9:1.25 tiny:dark:grey:3:.8 opposite:moss:grey:1.1 tiny:gold:pale:2:.8 opposite:dark:brown:.7
leaves:rust:plum:11:1.35 small:dark:brown:1:1.3 palm:gold:straw:3:.95 cattail:brown:straw twig:plum:brown corymb:ochre:olive:3 umbel:moss:olive:2:.75 sprig:rust:plum spikes:dark:brown:4+pinnate:straw:grey:1:.7:-.6:0 wand:moss:dark:1:1.05 seeds:grey:moss:11 lily:olive:brown corymb:rust:brown:2:.65
strands:grey:brown:7:1.05 panicle:grey:straw:1 bush:rust:brown:6:1.25 garland:grey:brown sprig:ochre:brown - - - fern:rust:brown coins:gold:brown:1 needle:dark:moss seeds:dark:plum:6:.65 shrub:orange:rust:1:1.1
sprig:gold:olive:.7 heads:ochre:olive:5 leaves:rust:plum:5:1.3 umbel:grey:brown:1:.95 bush:olive:grey:8:1.2 - - - bloom:gold:dark silverweed:moss:grey waterlily:ochre:olive compound:gold:straw:1:1.1 celandine:ochre:rust:1:1.15
round:straw:straw:5 bouquet:moss:brown:1:.85 spikes:gold:straw:5:1.1 pinnate:gold:brown:3 tiny:grey:brown:14 - - - oak:ochre:brown seeds:plum:brown:3:.6 arrow:olive:straw:3 pansy:lemon:violet:4 plume:brown:olive
bush:grey:pink:7:1.2 trefoil:straw:dark:3 corymb:dark:grey:4 kelp:brown:rust scraps:olive:dark:18:1.05 - - - tiny:olive:dark:11 lovage:gold:plum grass:ochre:rust:1.4 coins:pale:olive:3:.9 opposite:dark:brown:.9
rye:ochre:straw:2 umbrella:moss:olive:2 row:olive:gold:5:.8 umbel:dark:brown:1:.85:-.42:.05+umbrella:ochre:moss:1:1.25:.72:.05 scraps:ochre:dark:8:.95 - - - maples:rust:plum:3:.9:-.05:0+scraps:dark:brown:6:1.2 parsley:olive:dark threads:moss:brown:1.5 panicle:straw:pale:1:1.05 small:gold:olive:2:1.35`
// 正面の列1。公式VRの181秒と竣工写真による。
const Z='corymb:ochre:straw:2 heads:dark:brown:5 dense:dark:brown leaves:rust:brown:5 twig:brown:grey scraps:olive:brown:5 small:pale:grey:1 line:grey:brown'
const word=q=>{const [a,b,c,...d]=q.split(':');return [a,b,c,...d.map(v=>v===''?undefined:+v)]}
const cell=q=>q.includes('+')?q.split('+').map(word):word(q)
const parse=s=>s.trim().split('\n').map(l=>l.trim().split(/\s+/).map(cell))
const first=parse(Z)[0],top=parse(T),end=parse(G),left=parse(L)
const frontal=parse(F).map((v,i)=>[first[i],...v]),side=[...top,...parse(E).map((v,i)=>[...v,...end[i]])]
const others=[...parse(F).flat(),...parse(E).flat()].filter(c=>!['line','viburnum','petals'].includes(c[0]))
// face: front / right / left。列は向かって左から、段は上から。
export function choose(face,column,row){
 const code=({front:frontal,right:side,left}[face])[row][column]
 return code[0]==='?'||code[0]==='-'?others[(column*47+row*89+(face==='left'?31:7))%others.length]:code
}
