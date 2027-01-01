// 暗い廊下、iPS心臓の円形室、南側の「未来のわたし」「未来の眠り」「未来の医療」。
import {FLOOR,heart,heartDoors,heartPoint,walls,B0,booths,span,solids,arc} from './hall-w09-plan.js'
import {raise,loft,limb,seeded,spotlight,clamp,mix,yawOf,fin} from './hall-w09-build.js'
import {rect,ratio} from './hall-w09-type.js'
const pi=Math.PI,tau=2*pi,rad=pi/180,boothYaw=Math.atan2(booths.s,booths.c),A=[booths.c,booths.s],B=[-booths.s,booths.c],toHall=[-A[0],-A[1]]
const glass=(G,x,y,z,w,h,d,turn=0,k=[.42,.45,.5],a=.075)=>G.box(x,y+h/2,z,w,h,d,k,a,turn)
export function body({M,G,low}){
  gallery(M.dark,M)
  heartRoom(M.dark,M,G,low)
  fronts(M)
  self(M.self,G,low)
  sleep(M.sleep,G,low)
  medical(M.medical,G,low)
}
// 床から天井までの襞のある幕。
const drape=(M,a,b,y0,y1,k,folds=13)=>{const l=span(a,b),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];M.grid(folds*6,1,(u,v)=>{const w=.055*Math.sin(u*folds*tau)+.018*Math.sin(u*folds*tau*2.3+1);return [mix(a[0],b[0],u)+n[0]*w,mix(y0,y1,v),mix(a[1],b[1],u)+n[1]*w]},k,0)}
const flute=(M,x,z,r,h,k)=>{M.lathe(x,z,[[r+.07,FLOOR],[r+.07,FLOOR+.12],[r,FLOOR+.17],[r,h-.16],[r+.06,h-.1],[r+.06,h]],k,fin.flute,28,0,tau,(u,v)=>[u*7,v])}
function gallery(M,all){
  const navy=[.12,.13,.17]
  raise('corridorOut',null,[M,navy],{hi:3.75});raise('arcIn',[M,navy],null,{hi:3.75})
  M.plate([[-369.0,-115.1],[-370.6,-109.5],[-372.3,-105],[-373.7,-102.2],[-376.7,-101.6],[-375.5,-105.6],[-374.4,-106.9],[-375.0,-109],[-376,-111],[-376.9,-112.2],[-373,-112.9]],3.7,0x111219,0,true)
  M.plate([[-369.0,-115.1],[-370.6,-109.5],[-372.3,-105],[-373.7,-102.2],[-376.7,-101.6],[-375.5,-105.6],[-374.4,-106.9],[-375.0,-109],[-376,-111],[-376.9,-112.2],[-373,-112.9]],FLOOR+.004,0x17181e,fin.floor)
  // 額入りの肖像。人物の写真は複製せず、額と明暗の配分だけを据える。
  const hang=(p,q,t,side,w=.62,h=.82)=>{
    const l=span(p,q),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-u[1]*side,u[0]*side],x=mix(p[0],q[0],t),z=mix(p[1],q[1],t),d=.13
    M.box(x+n[0]*d,1.66,z+n[1]*d,w+.13,h+.13,.05,0x2b2119,fin.wood,yawOf(p,q));M.box(x+n[0]*(d+.02),1.66,z+n[1]*(d+.02),w+.04,h+.04,.03,0xd8d1c4,0,yawOf(p,q))
    M.sign(x+n[0]*(d+.045),1.66,z+n[1]*(d+.045),side>0?u:[-u[0],-u[1]],w-.06,h-.06,[0,0,1,1],0xffffff,fin.portrait)
    M.sign(x+n[0]*(d+.0),1.05,z+n[1]*(d+.0),side>0?u:[-u[0],-u[1]],.34,.16,rect('tip'),[.8,.8,.82]);spotlight(M,x+n[0]*.95,3.55,z+n[1]*.95,yawOf(p,q)+(side>0?pi:0),1.05)
  }
  const c=walls.corridorOut.poly
  for(const t of [.22,.5,.78])hang(c[0],c[1],t,1);for(const t of [.3,.68])hang(c[1],c[2],t,1)
  // 光る溝柱と、二つ目のアーチに下がる幕。
  for(const [x,z]of [[-370.3,-113.7],[-374.75,-112.15],[-371.45,-109.0],[-372.95,-105.0]])flute(M,x,z,.13,3.68,[.35,.52,.6])
  drape(M,[-376.5,-101.95],[-375.2,-102.0],FLOOR+.02,3.6,[.1,.11,.16],8)
}
function heartRoom(M,all,G,low){
  const wall=[.62,.64,.68],h=4.15,{x,z,r}=heart
  raise('heart',[all.hall,[.62,.66,.76]],[M,wall],{hi:h+.32,edge:[.4,.42,.46]})
  M.plate(Array.from({length:48},(_,i)=>heartPoint(i*7.5,r)),FLOOR+.005,0x393b42,fin.floor)
  // 楕円の天窓。青い広場の膜が見え、縁に照明の輪が付く。
  M.grid(64,3,(u,v)=>{const a=u*tau,p=[(r-.1)*Math.cos(a),(r-.1)*Math.sin(a)],q=[2.75*Math.cos(a),2.02*Math.sin(a)];return [x+mix(p[0],q[0],v),h+.1*Math.sin(v*pi),z+mix(p[1],q[1],v)]},[.66,.68,.72],0)
  all.hall.grid(64,2,(u,v)=>{const a=u*tau,p=[(r+.18)*Math.cos(a),(r+.18)*Math.sin(a)],q=[2.75*Math.cos(a),2.02*Math.sin(a)];return [x+mix(p[0],q[0],v),h+.32,z+mix(p[1],q[1],v)]},[.4,.43,.5],0)
  M.grid(64,1,(u,v)=>{const a=u*tau;return [x+2.75*Math.cos(a),h+v*.32,z+2.02*Math.sin(a)]},[.7,.72,.76],0)
  M.grid(72,6,(u,v)=>{const a=u*tau,b=v*tau;return [x+(2.95+.03*Math.cos(b))*Math.cos(a),h-.03+.03*Math.sin(b),z+(2.22+.03*Math.cos(b))*Math.sin(a)]},[.86,.94,1],fin.glow)
  // 壁の上部を巡る廻り縁と、床際の三段の光る框。
  const moulding=[[r-.2,h-.56],[r-.34,h-.5],[r-.3,h-.4],[r-.44,h-.3],[r-.38,h-.18],[r-.56,h-.06],[r-.56,h+.02]]
  M.lathe(x,z,moulding,[.72,.74,.77],0,72)
  const zone=(a,b,fn)=>fn(a*rad,b*rad)
  zone(200,263,(a,b)=>{for(const [d,y,k]of [[.24,.1,[.09,.1,.13]],[.42,.055,[.12,.13,.17]]]){M.grid(26,2,(u,v)=>{const t=mix(a,b,u),q=r-.18-d*Math.min(1,v*2)+(v>.5?0:0);return v<.6?[x+(r-.18-d*v*2)*Math.cos(t),FLOOR+y,z+(r-.18-d*v*2)*Math.sin(t)]:[x+(r-.18-d)*Math.cos(t),FLOOR,z+(r-.18-d)*Math.sin(t)]},k,0);M.grid(26,1,(u,v)=>{const t=mix(a,b,u);return [x+(r-.185-d)*Math.cos(t),FLOOR+y-.022+v*.02,z+(r-.185-d)*Math.sin(t)]},[.7,.85,1],fin.glow)}
    // 壁に沿う映像面。青い波と六角の線だけで場面の印象を残す。
    M.grid(40,1,(u,v)=>{const t=mix(a,b,u),q=r-.235;return [x+q*Math.cos(t),.62+v*2.55,z+q*Math.sin(t)]},[1,1,1],fin.wave,(u,v)=>[u*1.35,v])
    for(const [y,e]of [[.6,.05],[3.19,.05]])M.grid(40,1,(u,v)=>{const t=mix(a,b,u);return [x+(r-.24)*Math.cos(t),y+v*e,z+(r-.24)*Math.sin(t)]},0x0c0d12)})
  // 額縁付きの画面。
  for(const [a,f]of [[120,fin.pulse],[148,fin.vessel],[48,fin.scan],[326,fin.scan]]){
    const t=a*rad,q=r-.3,p=[x+q*Math.cos(t),z+q*Math.sin(t)],right=[-Math.sin(t),Math.cos(t)];M.box(p[0],1.78,p[1],1.28,.98,.09,[.36,.37,.4],5,Math.atan2(right[1],right[0]))
    const e=q-.055;M.sign(x+e*Math.cos(t),1.78,z+e*Math.sin(t),right,1.12,.8,[0,0,1,1],0xffffff,f)
  }
  // 戸口と壁龕：濃緑の溝柱と光る柱、間に垂れる幕。
  for(const a of [heartDoors.entry,heartDoors.exit,...heartDoors.niches])for(const s of [-1,1]){
    const t=a*rad+s*heartDoors.half*rad*1.16,q=r-.42;flute(M,x+q*Math.cos(t),z+q*Math.sin(t),.15,h-.55,[.15,.23,.21]);const g=t+s*.075;M.bar([x+(r-.3)*Math.cos(g),FLOOR,z+(r-.3)*Math.sin(g)],[x+(r-.3)*Math.cos(g),h-.6,z+(r-.3)*Math.sin(g)],.035,[.72,.88,1],fin.glow,8)
  }
  for(const a of heartDoors.niches)drape(M,heartPoint(a-heartDoors.half,r-.24),heartPoint(a+heartDoors.half,r-.24),FLOOR+.02,3.35,[.13,.2,.19],11)
  for(const a of [heartDoors.entry,heartDoors.exit]){
    for(const s of [-1,1])drape(M,heartPoint(a+s*heartDoors.half,r-.3),heartPoint(a+s*(heartDoors.half-1.6),r-.3),FLOOR+.02,2.7,[.13,.2,.19],3)
    drape(M,heartPoint(a-heartDoors.half,r-.31),heartPoint(a+heartDoors.half,r-.31),2.62,3.35,[.13,.2,.19],11)
  }
  tank(M,G,solids.heartCase,true,low);tank(M,G,solids.sheetCase,false,low)
}
// ガラスの箱に入る培養槽。赤い液、金具、浮かぶ心臓または心筋シート。
function tank(M,G,[x,z],live,low){
  const t=.35,y=.98
  M.box(x,.52,z,.94,.92,.94,0x15161b,0,t);M.box(x,y-.01,z,1,.035,1,0x2c2e35,5,t);glass(G,x,y,z,.92,1.16,.92,t)
  for(const [a,b]of [[-1,-1],[1,-1],[1,1],[-1,1]]){const c=Math.cos(t),s=Math.sin(t),p=[x+.46*(a*c-b*s),z+.46*(a*s+b*c)];M.bar([p[0],y,p[1]],[p[0],y+1.16,p[1]],.007,0x9aa1aa,5,5)}
  M.lathe(x,z,[[.27,y],[.285,y+.03],[.285,y+.12],[.25,y+.135],[.25,y+.17]],[.6,.62,.66],5,36);M.disc(x,y+.17,z,.25,[.4,.42,.46],5,32)
  G.grid(36,1,(u,v)=>[x+.226*Math.cos(u*tau),y+.17+v*.62,z+.226*Math.sin(u*tau)],[.92,.05,.035],.4,null,true);G.disc(x,y+.7,z,.222,[1,.13,.1],.46,32)
  M.grid(32,1,(u,v)=>[x+.218*Math.cos(u*tau),y+.175+v*.035,z+.218*Math.sin(u*tau)],[.95,.09,.06],fin.glow,null,true);M.disc(x,y+.2,z,.2,[.5,.02,.02],fin.liquid,30)
  M.lathe(x,z,[[.25,y+.79],[.262,y+.81],[.262,y+.86],[.13,y+.885],[.13,y+.97],[0,y+.975]],[.66,.68,.71],5,32)
  for(let i=0;i<4;i++){const a=i*pi/2+.6;M.at(x+.27*Math.cos(a),y+.15,z+.27*Math.sin(a),a);M.box(0,0,0,.05,.11,.07,0x1a1b20,5);M.box(.03,.015,0,.02,.055,.09,0x575b63,5);M.world();M.bar([x+.245*Math.cos(a),y+.15,z+.245*Math.sin(a)],[x+.245*Math.cos(a),y+.8,z+.245*Math.sin(a)],.006,0xb9bec6,5,5)}
  for(let i=0;i<(low?10:22);i++){const a=i*2.4,q=.038*Math.sqrt(i);M.disc(x+q*Math.cos(a),y+.206,z+q*Math.sin(a),.012,[.16,.0,.0],0,8)}
  const c=y+.47
  if(live){
    // 約2cmのミニ心臓。糸で吊られ、心房のくびれと血管を付ける。
    M.grid(16,12,(u,v)=>{const a=u*tau,b=v*pi,s=Math.sin(b),e=.0165*(1+.22*Math.cos(a)*(1-v))*(v<.32?.92:1.1-.32*(v-.32));return [x+e*s*Math.cos(a)+.004*v,c+.021*Math.cos(b),z+e*.84*s*Math.sin(a)]},[.98,.2,.14],fin.heart,null,true)
    for(const [a,b]of [[-.006,.008],[.007,-.002],[.001,-.009]])M.cord([[x+a,c+.014,z+b],[x+a*1.8,c+.03,z+b],[x+a*3,c+.036,z+b*1.7]],.0035,[1,.38,.3],fin.heart,6,6)
    for(const s of [-1,1])M.bar([x+s*.008,c+.02,z],[x+s*.13,y+.8,z],.0008,[1,.45,.4],fin.glow,4)
  }else{
    M.grid(24,4,(u,v)=>{const a=u*tau,q=.026*v;return [x+q*Math.cos(a),c+q*1.28*Math.sin(a),z+.006*Math.sin(a*2)*v]},[.98,.42,.33],fin.heart,null,true)
    M.bar([x+.12,y+.2,z+.06],[x+.12,y+.42,z+.06],.012,[.8,.1,.08],fin.glow,8)
  }
  M.box(x,y+.03,z+.0,.02,.02,.02,0x15161b)
}
// 三区画の白い正面。左右の丸みが違う、やわらかいアーチの口。
function fronts(all){
  const crown=(h,left,right)=>t=>{const s=t<0?left:right,e=Math.abs(t);return h-(s-.04)+s*Math.sqrt(Math.max(0,1-e**3.4))-.12*t*(left>right?-1:1)}
  const white=[.83,.85,.9],face=[.74,.78,.88],top=4.36
  raise('self',[all.hall,face],[all.self,white],{hi:top,crown:crown(3.2,1.5,.95),edge:[.95,.95,.97]})
  raise('sleep',[all.hall,face],[all.sleep,white],{hi:top,crown:crown(3.35,1.0,1.7),edge:[.95,.95,.99]})
  {const [x,z]=B0(15.95,-8.95);all.hall.box(x,1.8,z,.5,3.6,1.4,face,0,boothYaw)}
  raise('medical',[all.hall,face],[all.medical,white],{hi:top,crown:crown(3.2,1.5,1.2),edge:[.95,.95,.97]})
  const H=all.hall
  for(const [name,k]of [['self',[.8,.93,1]],['sleep',[.86,.8,1]],['medical',[.8,.95,1]]]){
    // 開口の縁に沿う発光線。
    const w=walls[name],[a,b]=w.poly,l=span(a,b),[c,q]=w.gaps[0],u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[u[1],-u[0]],f={self:crown(3.2,1.5,.95),sleep:crown(3.35,1.0,1.7),medical:crown(3.2,1.5,1.2)}[name]
    const p=t=>{const s=c+q/2*Math.max(-1,Math.min(1,t));return [a[0]+u[0]*s+n[0]*(w.t/2+.012),a[1]+u[1]*s+n[1]*(w.t/2+.012)]},pts=[[...p(-1),FLOOR+.03]]
    for(let i=0;i<=36;i++){const t=-Math.cos(i*pi/36);pts.push([...p(t),f(t)])}pts.push([...p(1),FLOOR+.03])
    for(let i=1;i<pts.length;i++){const [x,z,y]=pts[i-1],[e,g,h]=pts[i];H.bar([x,y,z],[e,h,g],.026,k,fin.glow,6)}
  }
  // 区画の上面。上からは青い膜の広場につながる。
  H.plate([B0(-4.5,.6),B0(0,-.25),B0(8.1,-4.0),B0(16.2,-8.8),B0(16,-3.1),B0(8.3,-3.1),B0(8.3,5.7),B0(-4.5,5.7)],top,[.3,.33,.42])
}
const shellRoom=(M,poly,h,wall,floor)=>{M.plate(poly,h,[.9,.9,.93],0,true);M.plate(poly,FLOOR+.006,floor,fin.floor)}
const put=(M,a,b,y=FLOOR,turn=0,pitch=0,roll=0,scale=1)=>{const [x,z]=B0(a,b);return M.at(x,y,z,boothYaw+turn,roll,pitch,scale)}
// b方向の奥の壁に、手前を向けて貼る。
const back=(M,a,b,y,w,name,k=0xffffff,f=fin.print)=>{const [x,z]=B0(a,b);M.sign(x,y,z,toHall,w,w*(name?ratio(name):.5625),name?rect(name):[0,0,1,1],k,f)}
function self(M,G,low){
  const wall=[.84,.89,.92]
  raise('selfW',[M,wall],null,{hi:3.62});raise('back',[M,wall],null,{hi:3.62});raise('part1',null,[M,wall],{hi:3.62})
  shellRoom(M,[B0(-4.4,.8),B0(-.05,-.1),B0(-.05,5.45),B0(-4.4,5.45)],3.56,wall,[.8,.81,.83])
  // 青空と街並みの壁画。人物の絵柄は複製せず、空・街・矢印の配置を残す。
  M.grid(1,8,(u,v)=>{const [x,z]=B0(mix(-4.38,-.04,u),5.42);return [x,FLOOR+v*3.52,z]},(u,v)=>[mix(.9,.6,v),mix(.86,.74,v),mix(.79,.81,v)]);for(const [a,h,k]of [[-4.0,.62,.5],[-3.4,.8,.56],[-2.8,.55,.52],[-2.1,.72,.58],[-1.4,.58,.54],[-.6,.84,.57]]){for(let i=0;i<5;i++){const w=.1+.035*((i*3)%4),e=h*(.55+.13*((i*7)%5));const [x,z]=B0(a+i*.13-.3,5.415);M.box(x,FLOOR+e/2+.02,z,w,e,.012,[k+.12*((i%3)-.6),k+.05,k+.04],0,boothYaw)}}
  back(M,-1.36,5.4,1.95,1.62,'expand',[.78,.82,.82]);back(M,-3.56,5.4,1.86,1.45,'health',[.8,.82,.81])
  // 上部のモニター二面。
  for(const [a,f]of [[-1.1,fin.ocean],[-2.9,fin.scan]]){put(M,a,5.32,2.98);M.box(0,0,0,1.16,.68,.07,0x17181c,5);M.world();back(M,a,5.27,2.98,1.06,null,0xffffff,f)}
  // 丸い白台：リモート作業の机、椅子、立ち上がり補助具。
  put(M,-1.4,4.92);M.lathe(0,.05,[[1.05,0],[1.1,.08],[1.1,.14],[1.04,.17]],[.86,.87,.88],0,40);M.disc(0,.17,.05,1.04,[.88,.89,.9],0,40)
  put(M,-.98,4.72,FLOOR+.17);M.box(0,.72,0,.62,.035,.42,[.9,.9,.91]);for(const s of [-1,1]){M.box(s*.24,.36,0,.05,.7,.05,0x1c1d21,5);M.box(s*.24,.03,0,.06,.05,.46,0x1c1d21,5)}M.box(0,.045,.02,.5,.05,.06,0x1c1d21,5)
  M.box(.05,.755,.05,.17,.03,.07,0x111215);M.cord([[-.24,.74,-.1],[-.24,1.05,-.1],[-.05,1.22,-.05],[.05,1.12,.02]],.012,0x1a1b1f,5,6,14);M.box(.06,1.13,.03,.09,.045,.045,0x111217,5);M.orb(.2,.86,-.02,.045,.06,.045,0x15161a,5,10,7);M.bar([.2,.74,-.02],[.2,.82,-.02],.01,0x15161a)
  chair(put(M,-1.98,4.9,FLOOR+.17,.55),[.93,.93,.94])
  for(const s of [-.13,.13]){put(M,-1.45+s,4.98,FLOOR+.17);M.bar([0,0,0],[0,1.1,0],.02,0x1d1e22,5,7);M.box(0,1.14,0,.03,.05,.19,0x1d1e22,5);M.box(0,.02,0,.06,.04,.5,0x1d1e22,5)}
  M.world()
  {const [x,z]=B0(-.139,1.75);M.sign(x,2.35,z,B,2.1,2.1*ratio('regain'),rect('regain'),[.84,.89,.92],fin.print)}
  mannequin(put(M,-.6,2.95,FLOOR,pi*.86),low)
  notice(M,-.84,2.5,.42)
  // 曲面の受付台に、上半身のロボットと計測機器を付けた胸像。
  put(M,-3.1,4.35)
  const table=(e,y)=>Array.from({length:32},(_,i)=>{const t=i/32*tau;return [(.95+e)*Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.7,(.86+e)*Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**.86]})
  M.grid(40,2,(u,v)=>{const t=u*tau,e=[-.12,-.1,0][Math.round(v*2)],y=[0,.78,.86][Math.round(v*2)];return [(.95+e)*Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.7,y,(.86+e)*Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**.86]},[.88,.885,.9],0,null,true)
  M.plate(table(0),.9,[.91,.915,.925]);M.grid(40,1,(u,v)=>{const p=table(0)[Math.round(u*32)%32];return [p[0],.86+v*.04,p[1]]},[.91,.915,.925],0,null,false)
  M.box(-.18,.915,-.42,.92,.03,.32,[.52,.54,.57],5);M.drum(.16,.93,-.42,.055,.2,[.94,.94,.95],0,16);M.lathe(-.4,-.4,[[.05,.93],[.05,.95],[.022,.98],[.026,1.08],[.04,1.12],[0,1.13]],[.93,.93,.94],0,14)
  M.box(-.6,1.04,-.2,.34,.22,.02,0x15161b,5);M.world();{const [x,z]=B0(-3.7,4.137);M.sign(x,1.105,z,toHall,.32,.2,[0,0,1,1],0xffffff,fin.pulse)}
  robot(put(M,-2.88,4.55,.9),low);torso(put(M,-3.62,4.72,.9))
  {const [x,z]=B0(-2.88,4.425);M.sign(x,1.31,z,toHall,.2,.038,rect('cyberdyne'),0xffffff)}
  for(const a of [-3.5,-2.2,-.9])for(const b of [1.3,3.6]){const [x,z]=B0(a,b);spotlight(M,x,3.36,z,boothYaw+a,.75,0xc8cace)}
}
function chair(M,k){
  loft(M,[[.42,.2,.2],[.46,.27,.26],[.52,.27,.26],[.55,.22,.21]],k);M.grid(10,10,(u,v)=>{const x=(u-.5)*(.48-.1*v*v),y=.54+v*.74;return [x,y,.2+.12*v+.05*Math.cos(u*tau)*-1]},k);M.grid(10,10,(u,v)=>[(u-.5)*(.48-.1*v*v),.54+v*.74,.29+.12*v],[.86,.86,.88])
  for(const s of [-1,1]){M.cord([[s*.27,.5,.1],[s*.32,.66,.06],[s*.31,.72,-.14]],.025,k,0,7,10);M.orb(s*.2,1.12,.27,.05,.1,.04,k)}
  M.bar([0,.08,0],[0,.42,0],.03,0x9a9ca2,5,8);for(let i=0;i<5;i++){const a=i*tau/5;M.bar([0,.09,0],[.28*Math.cos(a),.06,.28*Math.sin(a)],.022,k,0,6);M.orb(.28*Math.cos(a),.035,.28*Math.sin(a),.03,.03,.03,0x303136,5,8,5)}
}
const skinTone=[.88,.875,.86]
// 胸・腹の起伏を持つ人台。顔はなく首で切れる。
function torso(M){
  loft(M,[[0,.155,.1],[.05,.16,.105],[.16,.142,.095],[.26,.15,.1],[.36,.176,.112,0,-.008],[.44,.19,.11,0,-.012],[.5,.18,.095],[.545,.12,.075],[.575,.062,.058],[.64,.056,.056],[.655,.03,.03]],skinTone,0,24)
  for(const s of [-1,1]){M.orb(s*.082,.42,-.078,.075,.055,.04,skinTone);M.orb(s*.2,.5,0,.06,.06,.06,skinTone);M.bar([s*.215,.49,0],[s*.245,.26,.02],.05,skinTone,0,10,.042)}
  M.orb(.02,.41,-.115,.024,.018,.016,0x17181c);M.orb(.02,.41,-.13,.011,.01,.004,[.85,.88,.9],0);M.cord([[.02,.39,-.12],[.05,.33,-.115],[.1,.26,-.1]],.0035,[.9,.9,.92],0,5,10);M.world()
}
// 装着型の下肢・腰の補助具を付けた立ち姿。後ろ姿が入口から見える。
function mannequin(M,low){
  loft(M,[[.86,.165,.115],[.95,.175,.125],[1.04,.15,.11],[1.14,.142,.1],[1.25,.165,.112],[1.36,.19,.115],[1.43,.175,.09],[1.475,.1,.072],[1.51,.06,.058],[1.575,.055,.055],[1.585,.02,.02]],skinTone,0,24)
  const joint=(x,y,z,s=1)=>{M.lathe(x,z,[[0,y-.045*s],[.052*s,y-.045*s],[.058*s,y],[.052*s,y+.045*s],[0,y+.045*s]],0xeff0f1,0,18)}
  for(const s of [-1,1]){
    const hip=[s*.1,.9,0],knee=[s*.115,.49,-.02],foot=[s*.12,.09,.015],shoulder=[s*.205,1.4,0],elbow=[s*.25,1.13,.03],hand=[s*.245,.89,-.05]
    M.bar(hip,knee,.082,skinTone,0,14,.058);M.orb(...knee,.06,.065,.062,skinTone);M.bar(knee,foot,.058,skinTone,0,14,.036);loft(M,[[.0,.052,.12,s*.12,-.055],[.05,.05,.11,s*.12,-.05],[.1,.04,.05,s*.12,.005]],skinTone)
    M.orb(...shoulder,.066,.066,.066,skinTone);M.bar(shoulder,elbow,.048,skinTone,0,12,.038);M.bar(elbow,hand,.038,skinTone,0,12,.026);M.orb(hand[0],hand[1]-.05,hand[2],.024,.065,.04,skinTone)
    // 外側の骨組、股・膝・足首の回転部、黒い締め帯。
    const w=s*.055,o=p=>[p[0]+w+s*.035,p[1],p[2]];for(const p of [[s*.125,.93,.0],[s*.12,.5,-.01],[s*.105,.11,.01]]){M.orb(p[0]+w+s*.03,p[1],p[2],.028,.06,.06,0xf4f5f6,0,14,9);M.orb(p[0]+w+s*.052,p[1],p[2],.01,.03,.03,0x25272c,5,12,7)}
    M.bar(o([s*.11,.9,0]),o([s*.105,.53,-.01]),.02,0xe9ebed,0,8);M.bar(o([s*.105,.47,-.01]),o([s*.095,.14,.01]),.018,0xe9ebed,0,8)
    for(const [y,r]of [[.77,.093],[.63,.078],[.37,.066],[.24,.055]])M.lathe(s*.108,-.004,[[r,y-.022],[r+.007,y],[r,y+.022]],0x15161a,0,18)
    joint(s*.12,.05,.0,.7)
  }
  M.lathe(0,0,[[.188,.955],[.196,.99],[.188,1.02]],0x17181c,0,28);M.box(0,1.0,.145,.2,.12,.07,0xf2f3f4);M.box(0,1.02,.185,.09,.055,.006,0x23262d,5);M.box(0,1.27,.135,.15,.19,.055,0xf4f5f6);M.box(0,1.27,.166,.1,.12,.005,0xdfe2e5)
  for(const s of [-1,1])M.cord([[s*.05,1.18,.15],[s*.12,1.1,.15],[s*.17,.96,.05]],.007,0x1a1b1f,0,5,12)
  M.drum(0,-.002,.05,.27,.02,[.72,.74,.77],5,30);M.world()
}
// 白い頭部と黒い面、二つの丸い目、胸の社名、関節で分かれた腕。
function robot(M,low){
  const w=[.93,.935,.945],d=0x17181c
  loft(M,[[0,.07,.06],[.05,.075,.065],[.1,.06,.055]],d,5);loft(M,[[.1,.1,.085],[.16,.125,.095],[.3,.155,.115],[.42,.175,.12],[.5,.16,.11],[.545,.09,.075],[.56,.05,.05]],w,0,22);M.drum(0,.55,0,.042,.06,d,5,14)
  M.grid(22,14,(u,v)=>{const a=u*tau,b=pi*(v-.5);return [.142*Math.cos(a)*Math.cos(b),.73+.13*Math.sin(b)*(b<0?.86:1.05),.13*Math.sin(a)*Math.cos(b)]},w,0,null,true)
  M.grid(16,5,(u,v)=>{const a=-pi/2+(u-.5)*1.72,b=.02+(v-.5)*.62;return [.146*Math.cos(a)*Math.cos(b),.73+.13*Math.sin(b),.1345*Math.sin(a)*Math.cos(b)]},0x101217,5)
  for(const s of [-1,1]){
    for(const [r,k]of [[.026,[.25,.62,.95]],[.017,[.03,.05,.09]]])M.grid(16,1,(u,v)=>{const a=u*tau,q=r*(1-v*.35);return [s*.05+q*Math.cos(a),.735+q*Math.sin(a),-.1315-(r<.02?.002:0)]},k,r>.02?fin.glow:0,null,true)
    const p=[s*.225,.46,0],e=[s*.275,.21,-.03],h=[s*.2,.06,-.21]
    M.orb(...p,.066,.066,.066,w);M.orb(p[0]+s*.045,p[1],p[2],.03,.045,.045,d,5);M.bar(p,e,.05,w,0,14,.043);M.orb(...e,.05,.05,.05,d,5);M.bar(e,h,.044,w,0,14,.034)
    for(let i=0;i<4;i++)M.cord([[h[0]+(i-1.5)*.015,h[1],h[2]],[h[0]+(i-1.5)*.018,h[1]+.005,h[2]-.045],[h[0]+(i-1.5)*.017,h[1]-.02,h[2]-.075]],.0075,d,5,6,7);M.cord([[h[0]-s*.025,h[1],h[2]],[h[0]-s*.045,h[1]+.01,h[2]-.035]],.008,d,5,6,5)
  }
  M.world()
}
function notice(M,a,b,y=.9){const [x,z]=B0(a,b);M.bar([x,FLOOR,z],[x,y+.1,z],.012,0x2a2b30,5,6);M.drum(x,FLOOR,z,.1,.02,0x2a2b30,5,16);M.box(x+B[0]*.004,y+.22,z+B[1]*.004,.24,.38,.012,0xf0f0f2,0,boothYaw);M.sign(x-B[0]*.006,y+.22,z-B[1]*.006,toHall,.22,.352,rect('hand'),0xffffff)}
function sleep(M,G,low){
  const white=[.9,.89,.94]
  raise('part1',[M,white],null,{hi:3.62});raise('part2',null,[M,white],{hi:3.62})
  shellRoom(M,[B0(.05,-.4),B0(8.1,-3.9),B0(8.1,5.45),B0(.05,5.45)],3.56,white,[.86,.86,.9])
  // 曲面の奥壁。上の紫の間接光は天井下で波を描く。
  M.grid(48,1,(u,v)=>{const a=.15+u*7.85,c=1.35,e=a<c?c-Math.sqrt(Math.max(0,c*c-(c-a)**2)):a>8-c?c-Math.sqrt(Math.max(0,c*c-(a-8+c)**2)):0,[x,z]=B0(a,5.4-e);return [x,FLOOR+v*3.5,z]},white)
  const wave=u=>2.92+.12*Math.sin(u*pi*1.55+.3)
  M.grid(60,3,(u,v)=>{const a=.2+u*7.7,c=1.35,e=a<c?c-Math.sqrt(Math.max(0,c*c-(c-a)**2)):a>8-c?c-Math.sqrt(Math.max(0,c*c-(a-8+c)**2)):0,q=[.03,.36,.36,.03][Math.round(v*3)],y=[0,0,.1,.12][Math.round(v*3)],[x,z]=B0(a+(a<c?e*.2:0),5.4-e-q);return [x,wave(u)+y,z]},[.93,.92,.97])
  M.grid(60,1,(u,v)=>{const a=.25+u*7.6,c=1.35,e=a<c?c-Math.sqrt(Math.max(0,c*c-(c-a)**2)):a>8-c?c-Math.sqrt(Math.max(0,c*c-(a-8+c)**2)):0,[x,z]=B0(a,5.36-e);return [x,wave(u)+.14+v*.46,z]},[.46,.36,.95],fin.glow)
  // 壁の文と図。読めた見出しは文字、読めない説明は帯。
  back(M,5.55,5.375,1.92,2.55,'trybed',[.94,.93,.975]);back(M,2.6,5.375,1.95,2.45,'sleeptech',[.94,.93,.975])
  // 天井の設備口と照明。
  for(const a of [1.6,4.1,6.6]){for(let i=0;i<9;i++){const [x,z]=B0(a-.6+i*.15,1.1);M.box(x,3.545,z,.02,.03,1.1,0x3a3a42,5,boothYaw)}const [x,z]=B0(a,3.1);M.drum(x,3.53,z,.1,.025,[1,.98,.95],fin.glow,18)}
  bed(put(M,2.35,3.35,FLOOR,0),false,low);bed(put(M,5.55,3.35,FLOOR,.12),true,low)
  // 正面右寄りの柱状モニターと、多言語の題字板。
  put(M,4.0,-.15);M.box(0,1.32,0,1.5,2.52,.3,[.8,.79,.86]);for(let i=0;i<16;i++)M.box(-.7+i*.0935,1.32,-.153,.022,2.46,.012,[.68,.67,.78]);M.world()
  back(M,4.0,-.318,1.72,1.02,null,0xffffff,fin.dream);{const [x,z]=B0(4.0,.012);M.sign(x,1.7,z,A,.62,.62*ratio('sleepname'),rect('sleepname'),0xffffff)}
  put(M,7.25,-2.85,FLOOR,-.2);M.box(0,.92,0,.66,1.78,.09,[.95,.95,.97]);M.world();{const t=boothYaw-.2,[x,z]=B0(7.25,-2.85),r=[Math.cos(t),Math.sin(t)];M.sign(x+r[1]*.05,1.16,z-r[0]*.05,[-r[0],-r[1]],.6,.84,rect('sleepname'),0xffffff)}
  notice(M,1.35,1.72);notice(M,6.7,1.75);for(const a of [2.35,5.55]){const [x,z]=B0(a+(a<4?.95:1.0),1.85);M.drum(x,FLOOR,z,.22,.42,[.92,.92,.95],0,28)}
  for(const a of [1.2,3.2,5.3,7.2]){const [x,z]=B0(a,-.6-a*.18);spotlight(M,x,3.4,z,boothYaw,.7,0xd5d5db)}
}
// 葉の形の寝台。足元へ流れる重なりと、頭上へ大きく反る一枚の天蓋。
function bed(M,flip,low){
  const w=[.92,.915,.94],s=flip?-1:1,n=low?26:44
  // 足元が手前（-z）、枕が奥（+z）。外から内へ、花弁の縁が三度ふくらんで中央の寝床へ落ちる。
  const lip=[[1,.045],[1.02,.09],[1,.135],[.93,.16],[.885,.175],[.87,.215],[.85,.262],[.79,.286],[.745,.3],[.73,.34],[.7,.4],[.65,.43],[.6,.425],[.545,.39],[.45,.375],[.2,.37],[0,.37]]
  M.grid(n,lip.length-1,(u,v)=>{
    const t=u*tau,[q,h]=lip[Math.round(v*(lip.length-1))],ripple=1+.035*Math.sin(t*3+q*8)*(q>.6?1:0),z=-1.34*Math.cos(t)*q*ripple,p=(1-Math.cos(t))/2
    const wide=.72*Math.sin(t)*(1.05-.24*Math.cos(t))*(.62+.38*Math.min(1,p*2.4)),head=.17*Math.max(0,p-.55)*q
    return [s*wide*q*ripple,h+head+.022*Math.sin(t*2+q*11)*(q>.5?1:0),z]
  },w,0,null,true)
  // 敷物は体の幅だけ灰色。床との間から光が漏れる。
  M.grid(14,16,(u,v)=>{const p=v,wide=.33*Math.sin(Math.max(.05,Math.min(.97,p*.9+.08))*pi)**.55;return [s*((u-.5)*2*wide+.04),.385+.055*Math.cos((u-.5)*pi)+.13*ease3(p),-.9+p*1.72]},[.7,.69,.74])
  M.grid(n,1,(u,v)=>{const t=u*tau;return [s*.63*Math.sin(t)*(1.02-.18*Math.cos(t)),.035+.05*v,-1.24*Math.cos(t)]},[.97,.93,1],fin.glow,null,true)
  // 天蓋：頭側の床から立ち、体の上を覆って足元で葉先のように細く反る（tec5、am12）。
  const spine=[[1.32,.06,.36],[1.3,.62,.43],[1.12,1.24,.55],[.72,1.66,.66],[.18,1.76,.7],[-.38,1.6,.64],[-.8,1.43,.45],[-1.12,1.4,.05]]
  const along=t=>{const q=clamp(t)*(spine.length-1),i=Math.min(spine.length-2,Math.floor(q)),f=q-i,g=j=>spine[Math.max(0,Math.min(spine.length-1,j))];return [0,1,2].map(k=>{const [a,b,c,d]=[g(i-1)[k],g(i)[k],g(i+1)[k],g(i+2)[k]];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))})}
  const leaf=(u,t,o=0)=>{const [z,y,wide]=along(t),[z1,y1]=along(t+.01),l=Math.hypot(z1-z,y1-y)||1,q=(u-.5)*2,sag=.15*q*q*Math.sin(clamp(t)*pi);return [s*(q*Math.max(.02,wide)+.13*Math.sin(t*pi)),y-sag-o*Math.abs(z1-z)/l,z-o*Math.abs(y1-y)/l*Math.sign(1-t)]}
  const nv=low?20:36
  M.grid(16,nv,(u,v)=>leaf(u,v*.985),w);M.grid(16,nv,(u,v)=>leaf(u,v*.985,.07),[.66,.63,.7])
  for(const u of [0,1])M.grid(1,nv,(a,v)=>leaf(u,v*.985,a*.07),[.9,.88,.93])
  // 頭側の低い音響口と天蓋裏の映像。
  M.box(s*.02,.62,1.02,.62,.2,.16,[.66,.65,.71]);for(const q of [-.18,.18])M.orb(s*(q+.02),.62,.935,.05,.05,.02,0x15151b,5);for(let i=0;i<9;i++)M.box(s*.02,.55+i*.017,.938,.56,.004,.004,0x3b3b45,5)
  M.grid(8,8,(u,v)=>{const p=leaf(.32+u*.36,.44+v*.17,.078);return p},[.75,.9,1.1],fin.scan)
  M.world()
}
const ease3=t=>t*t*(3-2*t)
function medical(M,G,low){
  const w=[.84,.86,.88]
  raise('medW',[M,w],null,{hi:3.62});raise('medBack',[M,w],null,{hi:3.62});raise('medE',[M,w],null,{hi:3.62})
  shellRoom(M,[B0(8.2,-3.95),B0(16.25,-8.7),B0(15.4,-3.35),B0(8.25,-3.35)],3.56,w,[.55,.57,.6])
  // 八角の白枠で縁取った体験台が並ぶ。
  const bay=(a,b,turn,name,f,k)=>{
    put(M,a,b,FLOOR,turn);const c=.62,h=2.72,q=.18,o=[[-c,.0],[c,.0],[c,h-q],[c-q,h],[-c+q,h],[-c,h-q]],i=[[-c+.1,.12],[c-.1,.12],[c-.1,h-q-.06],[c-q-.04,h-.1],[-c+q+.04,h-.1],[-c+.1,h-q-.06]]
    for(let j=0;j<6;j++){const n=(j+1)%6;M.face([[o[j][0],o[j][1],-.14],[o[n][0],o[n][1],-.14],[i[n][0],i[n][1],-.1],[i[j][0],i[j][1],-.1]],[.93,.94,.95]);M.face([[o[j][0],o[j][1],-.14],[o[n][0],o[n][1],-.14],[o[n][0],o[n][1],.06],[o[j][0],o[j][1],.06]],[.86,.87,.89]);M.bar([i[j][0],i[j][1],-.105],[i[n][0],i[n][1],-.105],.012,[.8,.95,1],fin.glow,5)}
    M.face(i.map(p=>[p[0],p[1],-.06]),[.62,.64,.67]);M.box(0,h-.11,-.15,.44,.09,.02,k,fin.glow);M.box(0,1.62,-.1,.82,.62,.05,0x1a1c21,5)
    M.box(0,.42,-.3,.94,.8,.4,[.9,.91,.925]);M.box(0,.85,-.34,1.0,.05,.52,[.95,.955,.96]);M.world()
    const t=boothYaw+turn,[x,z]=B0(a,b),r=[Math.cos(t),Math.sin(t)],n=[r[1],-r[0]];M.sign(x+n[0]*.128,FLOOR+1.62,z+n[1]*.128,[-r[0],-r[1]],.74,.54,[0,0,1,1],0xffffff,f);M.sign(x+n[0]*.103,FLOOR+2.2,z+n[1]*.103,[-r[0],-r[1]],.6,.6*ratio(name),rect(name),[.93,.94,.95])
    // 血管模型の透明箱と細いガイドワイヤー。
    glass(G,x+n[0]*.36,FLOOR+.88,z+n[1]*.36,.44,.11,.16,t);M.cord([[-.3,.93,-.4],[-.12,.95,-.36],[0,.93,-.34],[.12,.95,-.38],[.3,.92,-.36]].map(p=>[x+r[0]*p[0]-r[1]*p[2],FLOOR+p[1],z+r[1]*p[0]+r[0]*p[2]]),.004,[.86,.3,.25],5,5,16)
  }
  bay(12.1,-3.52,0,'asahi',fin.vessel,[1,.42,.22]);bay(13.75,-3.52,0,'asahi',fin.scan,[.2,.85,.78]);bay(15.12,-5.25,-pi/2,'obayashi',fin.pulse,[.35,.7,1])
  // 空飛ぶ手術室。寝台、頭側の開口、多関節の腕。
  put(M,9.55,-4.2)
  M.grid(24,14,(u,v)=>{const t=v,a=(u-.5)*2,wide=.4*(t<.16?mix(.3,.72,t/.16):t<.72?mix(1,.8,(t-.16)/.56):mix(.8,.5,(t-.72)/.28));return [a*wide,.98+.04*Math.cos(a*pi*.5)-.02*Math.abs(a)**4,-.66+t*1.32]},[.93,.935,.945])
  M.grid(24,14,(u,v)=>{const t=v,a=(u-.5)*2,wide=.4*(t<.16?mix(.3,.72,t/.16):t<.72?mix(1,.8,(t-.16)/.56):mix(.8,.5,(t-.72)/.28));return [a*wide,.98-.09*Math.sqrt(1-a*a*.98),-.66+t*1.32]},[.8,.81,.83])
  for(const s of [-1,1]){M.grid(6,8,(u,v)=>[s*(.42+.1*u),1.0-.03*u-.02*v,-.2+v*.62],[.92,.925,.94]);M.bar([s*.41,.96,-.2],[s*.41,.94,.42],.018,[.86,.87,.89],0,8)}
  M.orb(0,1.012,-.32,.1,.012,.15,0x14151a,5,20,6);loft(M,[[.02,.32,.42],[.08,.28,.38],[.14,.12,.14],[.7,.1,.12],[.86,.17,.3]],[.84,.85,.87])
  for(const [b,p]of [[[-.36,3.42,.3],[[-.34,2.6,.12],[-.3,1.95,-.1],[-.12,1.55,-.24],[-.04,1.16,-.3]]],[[.42,.0,.56],[[.44,.92,.5],[.46,1.5,.25],[.24,1.72,-.08],[.08,1.18,-.3]]]]){
    const l=[b,...p];for(let i=1;i<l.length;i++){M.bar(l[i-1],l[i],.042-.006*i,[.92,.925,.935],0,12);M.orb(...l[i],.055-.006*i,.055-.006*i,.055-.006*i,0x24262c,5,12,8)}const e=l.at(-1);M.bar(e,[e[0],e[1]-.12,e[2]-.01],.007,0xb9bdc4,5,6)
  }
  M.world();{const [x,z]=B0(9.2,-3.4);M.box(x,2.05,z,1.02,.66,.05,0x17181d,5,boothYaw);M.sign(x-B[0]*.03,2.05,z-B[1]*.03,toHall,.94,.56,[0,0,1,1],0xffffff,fin.sky)}
  for(const [a,b]of [[9.4,-4.1],[12,-5],[14.4,-6.2]]){const [x,z]=B0(a,b);M.box(x,3.53,z,.9,.03,.14,[.93,.97,1],fin.glow,boothYaw)}
}
