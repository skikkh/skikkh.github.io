// 静けさの森の北の道沿いの屋外アート「The Hidden Plant Community」（ステファノ・マンクーゾと PNAT、2025年）。前の石垣は ext-d-plant-walls.js。
// 柱18本（うち音の出る6本に細長い穴あき板）と、透明な箱形の板6枚（2組）。数は作者の公開の説明と同じ。
// 位置は協会の360度実写358・359・360番と空中写真の2本の筋を同時に合わせて解いた（東の奥の柱3本は358番と360番の交点）。形は来場者3人の写真。写真は貼らず、形と色で作る。
import * as T from './lib/three.module.min.js'
import {store,mul} from './ext-d-small-blocks.js'
import {rows} from './ext-d-plant-lines.js'
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const seeded=n=>()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296
const rad=Math.PI/180
// o=列の東の端の柱、a=列の向き、d=柱の間隔、h=吊る柱6本の上端、s=音の柱 [x,z,上端,穴の段]
const groups=[
 {name:'西',o:rows[0],a:rows[0][2]*rad,d:.573,h:[2.77,3.04,2.75,3.10,2.56,2.71],s:[[16.26,-148.85,2.97,1],[14.62,-148.11,2.86,1],[13.09,-147.44,2.90,2]],
  panels:[{v:[[-0.041,2.015],[0.177,2.034],[0.765,1.598],[0.958,1.231],[0.891,1.089],[0.374,0.868],[-0.238,0.918],[-0.347,0.996],[-0.367,1.546],[-0.327,1.671]],bar:[[0.452,1.819],[0.068,0.899]]},{v:[[1.163,2.245],[1.379,2.218],[2.034,1.695],[1.911,1.36],[1.688,1.118],[1.52,1.1],[1.083,1.201],[0.957,1.296],[0.764,1.62],[0.786,1.765]],bar:[[0.798,1.765],[1.898,1.354]]},{v:[[2.626,2.135],[2.811,2.093],[2.974,1.897],[3.203,1.65],[3.221,1.235],[3.107,1.097],[2.701,0.941],[2.428,1.018],[1.953,1.268],[1.933,1.361],[2.03,1.701]],bar:[[2.977,1.886],[2.282,1.093]]}],
  films:[[[.36,.47,.80],[.56,.64,.82],[.74,.77,.68],[.30,.36,.72]],[[.86,.72,.76],[.82,.68,.40],[.72,.74,.45],[.70,.69,.82]],[[.33,.74,.64],[.28,.70,.74],[.45,.80,.70],[.80,.74,.66]]]},
 {name:'東',o:rows[1],a:rows[1][2]*rad,d:.551,h:[3.03,2.86,2.69,2.54,2.80,3.09],s:[[22.51,-151.69,2.86,1],[20.93,-150.91,2.66,1],[19.3,-150.19,2.89,1]],
  panels:[{v:[[0.129,1.911],[0.293,1.972],[0.952,1.585],[1.065,1.248],[1.014,1.155],[0.712,0.987],[0.198,0.827],[-0.169,0.979],[-0.239,1.16],[-0.248,1.362],[-0.031,1.691]],bar:[[-0.031,1.691],[0.706,0.986]]},{v:[[1.688,2.162],[1.948,1.924],[2.231,1.659],[1.999,1.429],[1.988,1.26],[1.452,1.041],[1.355,1.045],[1.073,1.263],[0.952,1.585]],bar:[[1.073,1.263],[1.844,1.579]]},{v:[[2.231,1.659],[2.613,2.028],[2.805,2.025],[3.063,1.784],[3.171,1.613],[3.183,1.091],[3.103,1.016],[2.826,0.96],[2.611,0.928],[2.103,1.078],[1.988,1.26],[1.999,1.429]],bar:[[2.388,1.796],[2.826,0.969]]}],
  films:[[[.88,.72,.50],[.86,.74,.70],[.68,.70,.42],[.62,.67,.84]],[[.36,.76,.64],[.50,.82,.74],[.34,.70,.60],[.70,.82,.78]],[[.87,.56,.48],[.89,.71,.68],[.84,.62,.58],[.52,.70,.82]]]}
]
const frame=[.70,.715,.72],dark=[.13,.135,.14],milk=[.84,.85,.83]
const inside=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[u,v]=P[j];if(b>y!==v>y&&x<(u-a)*(y-b)/(v-b)+a)c=!c}return c}
const gap=(P,x,y)=>{let d=9;for(let i=0;i<P.length;i++){const [a,b]=P[i],[u,v]=P[(i+1)%P.length],s=u-a,t=v-b,k=Math.min(1,Math.max(0,((x-a)*s+(y-b)*t)/(s*s+t*t||1)));d=Math.min(d,Math.hypot(x-a-k*s,y-b-k*t))}return d}
// 列に沿う s、高さ y、北（道の側）への出 q
const placer=g=>{const c=Math.cos(g.a),e=Math.sin(g.a);return (s,y,q)=>[g.o[0]+c*s-e*q,y,g.o[1]+e*s+c*q]}
// 丸い柱。色は縦の筋で、銀に淡い青緑と桃が混じる。上の継ぎ目と、音の柱の穴あき板
function pole(k,x,z,y0,h,n,seed,slots,north){
 const r=seeded(seed),R=.057,tone=[...Array(n)].map(()=>{const t=r();return mul(t<.3?[.76,.83,.82]:t<.45?[.87,.79,.80]:t<.75?[.87,.87,.86]:[.70,.71,.71],.94+.1*r())})
 const P=(i,y,q=R)=>{const a=i/n*2*Math.PI;return [x+q*Math.cos(a),y,z+q*Math.sin(a)]}
 const cut=Math.max(y0+.3,h-.62)
 for(let i=0;i<n;i++){
  for(const [a,b] of [[y0,cut-.003],[cut+.003,h]])k.quad(P(i,a),P(i,b),P(i+1,b),P(i+1,a),tone[i],tone[i])
  k.quad(P(i,cut-.003,R-.002),P(i,cut+.003,R-.002),P(i+1,cut+.003,R-.002),P(i+1,cut-.003,R-.002),dark,dark)
  k.tri([x,h,z],P(i+1,h),P(i,h),[.52,.54,.55])
 }
 for(let j=0;j<slots;j++){
  const top=h-.08-j*1.18,low=top-.52,w=.020,a0=Math.atan2(north[1],north[0]),at=(s,y,q)=>{const t=a0+s/R;return [x+q*Math.cos(t),y,z+q*Math.sin(t)]}
  for(const [s,t] of [[-w,0],[0,w]])k.quad(at(s,low,R+.0015),at(s,top,R+.0015),at(t,top,R+.0015),at(t,low,R+.0015),[.47,.49,.50],[.47,.49,.50])
  if(n>10)for(let y=low+.012;y<top-.01;y+=.02)for(const s of [-.010,.004])k.quad(at(s,y,R+.003),at(s,y+.010,R+.003),at(s+.007,y+.010,R+.003),at(s+.007,y,R+.003),dark,dark)
 }
}
// 透明な箱。銀の枠、斜めの桟、色の膜の奥の面、白い弁のふくらみと口
function panel(k,glow,P,{v,bar},film,seed,near,step){
 const r=seeded(seed),front=.30,back=.13,n=v.length,cx=v.reduce((s,p)=>s+p[0],0)/n,cy=v.reduce((s,p)=>s+p[1],0)/n
 const inset=(p,d)=>{const x=cx-p[0],y=cy-p[1],l=Math.hypot(x,y);return [p[0]+x/l*d,p[1]+y/l*d]}
 for(let i=0;i<n;i++){
  const a=v[i],b=v[(i+1)%n],c=inset(a,.036),d=inset(b,.036),q=(p,t)=>P(p[0],p[1],t)
  k.quad(q(a,back),q(a,front),q(b,front),q(b,back),frame,frame)
  k.quad(q(a,front),q(c,front+.002),q(d,front+.002),q(b,front),mul(frame,1.06),mul(frame,1.06))
  glow.quad(q(c,front),q(c,.20),q(d,.20),q(d,front),mul(film[i%4],.92),mul(film[i%4],.80))
  k.tri(P(cx,cy,back),q(a,back),q(b,back),[.60,.61,.61])
 }
 if(near)for(let i=0;i<n;i++){const a=inset(v[i],.018),b=inset(v[(i+1)%n],.018),l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=Math.max(1,Math.round(l/.15));for(let j=0;j<c;j++){const t=(j+.5)/c,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;k.quad(P(x-.004,y-.004,front+.0035),P(x-.004,y+.004,front+.0035),P(x+.004,y+.004,front+.0035),P(x+.004,y-.004,front+.0035),[.34,.35,.35],[.34,.35,.35])}}
 {const [a,b]=bar,x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y),u=[-y/l*.021,x/l*.021],q=(p,s,t)=>P(p[0]+u[0]*s,p[1]+u[1]*s,t)
  k.quad(q(a,-1,front+.004),q(b,-1,front+.004),q(b,1,front+.004),q(a,1,front+.004),mul(frame,1.04),mul(frame,1.04))
  for(const s of [-1,1])k.quad(q(a,s,front+.004),q(a,s,front-.014),q(b,s,front-.014),q(b,s,front+.004),mul(frame,.8),mul(frame,.8))}
 const tone=(x,y)=>{const f=Math.sin(x*9.1+seed)+Math.sin(y*13.7+x*4.3+seed*1.7)+.9*Math.sin((x-y)*21+seed*.6),i=f>.9?0:f>-.1?1:f>-1.1?2:3,deep=film[i].map((c,j)=>Math.max(.03,c-(1-c)*.55)),streak=.86+.20*Math.sin(x*47+Math.sin(y*9+seed)*2.2)*Math.sin(y*6+x*11);
  // 透けて見える後ろの柱は、明るい縦の帯として重ねる（本当の透過ではなく描画近似）
  const j=Math.round(x/step),p=j>=0&&j<6&&Math.abs(x-j*step)<.057;return p?mix(mul(deep,streak),[.80,.87,.90],.48):mul(deep,streak)}
 // 奥の面。輪郭の内側を細かく分けて色の膜の斑にする
 const e=near?.030:.11,x0=Math.min(...v.map(p=>p[0])),x1=Math.max(...v.map(p=>p[0])),y0=Math.min(...v.map(p=>p[1])),y1=Math.max(...v.map(p=>p[1]))
 for(let i=0;i<n;i++)glow.tri(P(cx,cy,.196),P(v[(i+1)%n][0],v[(i+1)%n][1],.196),P(v[i][0],v[i][1],.196),film[1],film[1],film[1])
 for(let x=x0;x<x1;x+=e)for(let y=y0;y<y1;y+=e){const a=x+e/2,b=y+e/2;if(!inside(v,a,b)||gap(v,a,b)<e*.75)continue;const A=tone(x,y),B=tone(x,y+e),C=tone(x+e,y+e),D=tone(x+e,y);glow.tri(P(x,y,.20),P(x,y+e,.20),P(x+e,y+e,.20),A,B,C);glow.tri(P(x,y,.20),P(x+e,y+e,.20),P(x+e,y,.20),A,C,D)}
 // 白い弁。丸い口から垂れる、縁のちぎれた乳白の膜。幅約20cm、高さ約15cmで千鳥に並ぶ
 let row=0,count=0
 const O=.026,I=.0135
 for(let y=y0+.10;y<y1;y+=.150,row++)for(let x=x0+.03+(row%2)*.095;x<x1;x+=.190){
  const a=x+(r()-.5)*.04,b=y+(r()-.5)*.03+.10*(x-cx)*(seed%2?1:-1)
  if(!inside(v,a,b)||gap(v,a,b)<.072||gap([bar[0],bar[1]],a,b)<.055)continue
  count++
  const m=near?15:8,lean=(r()-.5)*.06,w=.084+.022*r(),h=.060+.018*r(),base=mix(milk,mix(film[Math.floor(r()*4)],film[1],.5),.30),room=q=>{let f=1;while(f>.2&&(!inside(v,a+(q[0]-a)*f,b+(q[1]-b)*f)||gap(v,a+(q[0]-a)*f,b+(q[1]-b)*f)<.045))f-=.08;return [a+(q[0]-a)*f,b+(q[1]-b)*f]}
  const ring=[...Array(m)].map((_,i)=>{const t=i/m*2*Math.PI,f=.74+.50*r();return room([a+lean+w*f*Math.cos(t),b-.026+h*f*Math.sin(t)])}),mid=ring.map(([p,q])=>[a+(p-a)*.55,b+(q-b)*.55])
  for(let i=0;i<m;i++){const p=ring[i],q=ring[(i+1)%m],u=mid[i],z=mid[(i+1)%m],c=mul(base,.90+.20*r()),e=mul(mix(base,tone(p[0],p[1]),.30),.92+.14*r())
   glow.tri(P(a,b,.288),P(z[0],z[1],.262),P(u[0],u[1],.262),c,c,c)
   glow.quad(P(u[0],u[1],.262),P(z[0],z[1],.262),P(q[0],q[1],.222+.014*(i%3)),P(p[0],p[1],.222+.014*((i+2)%3)),c,e)}
  const s=near?12:6,C=(t,R,q)=>P(a+R*Math.cos(t),b+R*Math.sin(t),q),white=[.95,.95,.94]
  for(let i=0;i<s;i++){const t=i/s*2*Math.PI,u=(i+1)/s*2*Math.PI;if(near)glow.quad(C(t,O,.275),C(t,O,front+.004),C(u,O,front+.004),C(u,O,.275),white,white);glow.quad(C(t,O,front+.004),C(t,I,front+.004),C(u,I,front+.004),C(u,O,front+.004),white,white);glow.tri(P(a,b,front+.002),C(u,I,front+.002),C(t,I,front+.002),[.24,.22,.22])}
 }
 return count
}
// 板を吊る三角の金具。柱の前から箱の上の縁へ
function bracket(k,P,s,v){
 let y=0;for(let i=0;i<v.length;i++){const [a,b]=v[i],[u,w]=v[(i+1)%v.length];if((a-s)*(u-s)<=0&&a!==u)y=Math.max(y,b+(w-b)*(s-a)/(u-a))}
 if(!y)return
 for(const e of [-.004,.004])k.tri(P(s+e,y-.01,.05),P(s+e,y+.10,.05),P(s+e,y-.01,.25),mul(frame,.86))
}
export function hiddenPlants(scene,light,ground){
 const root=new T.Group();root.name='静けさの森の北の屋外アート';scene.add(root)
 const metal=light.material(0,null,[1,1,1],true);metal.side=T.DoubleSide
 const film=light.material(0,null,[1,1,1],true);film.side=T.DoubleSide
 // 夜は板が内側から淡く光る（来場者の夕暮れの写真と、作者の「発光」の説明）。明るさは近似
 film.fragmentShader=film.fragmentShader.replace('if(any(isnan(result))',()=>'{ // hiddenPlants\n   result+=sqrt(max(base,vec3(0.)))*(.21*(1.-power)+power*vec3(.46,.47,.45));}\n  if(any(isnan(result))')
 const counts=[]
 for(const [gi,g] of groups.entries()){
  const P=placer(g),north=(()=>{const a=P(0,0,0),b=P(0,0,1);return [b[0]-a[0],b[2]-a[2]]})(),mid=P(1.5,1.5,0),lod=new T.LOD();lod.name='屋外アート・'+g.name+'の組';lod.position.set(...mid)
  for(const near of [true,false]){
   const k=store(),w=store(),n=near?18:8;let c=0
   g.h.forEach((h,i)=>{const q=P(i*g.d,0,0);pole(k,q[0],q[2],ground(q[0],q[2])-.1,h,n,31+gi*40+i,0,north)})
   g.s.forEach(([x,z,h,slots],i)=>pole(k,x,z,ground(x,z)-.1,h,n,61+gi*40+i,slots,north))
   g.panels.forEach((p,i)=>{c+=panel(k,w,P,p,g.films[i],5+gi*3+i,near,g.d);for(const j of [2*i,2*i+1])bracket(k,P,j*g.d,p.v)})
   if(near)counts.push(c)
   const part=new T.Group();for(const [q,m,t] of [[k,metal,'柱と枠'],[w,film,'色の膜と弁']]){const a=q.geometry();a.translate(-mid[0],-mid[1],-mid[2]);const o=new T.Mesh(a,m);o.name='屋外アート・'+g.name+'の'+t;o.castShadow=near;o.receiveShadow=true;part.add(o)}
   lod.addLevel(part,near?0:26,.05)
  }
  lod.addLevel(new T.Object3D(),170,.05);lod.updateMatrix();root.add(lod)
 }
 root.userData.count={poles:groups.reduce((s,g)=>s+g.h.length+g.s.length,0),panels:groups.reduce((s,g)=>s+g.panels.length,0),valves:counts}
 root.updateMatrixWorld(true);return root
}
