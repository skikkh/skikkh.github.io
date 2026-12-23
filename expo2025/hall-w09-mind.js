// 中央の広場と舞台、Wonder Earth の洞窟、未来を旅するきぼう船。
import {FLOOR,ring,ringPoint,column,stage,solids,shell,walls,rooms,span} from './hall-w09-plan.js'
import {raise,vault,sector,limb,loft,seeded,clamp,mix,yawOf,fin,archway,roof} from './hall-w09-build.js'
import {rect,ratio} from './hall-w09-type.js'
const pi=Math.PI,tau=2*pi,rad=pi/180
const polar=(c,r,a)=>[c.x+r*Math.cos(a),c.z+r*Math.sin(a)]
export function mind({M,G,low}){
  hall(M.hall,M,G,low)
  cubes(M.hall,G,low)
  earth(M.earth,M.hall,low)
  ship(M.ship,M.hall,low)
}
function hall(M,all,G,low){
  const blue=[.56,.62,.76]
  // 床は展示棟全体で一枚。黒い塗り床。
  const tar=[.15,.16,.19];M.disc(ring.x,FLOOR,ring.z,ring.r+.25,tar,fin.floor,72)
  M.plate([[-383,-112.9],[-369.2,-113.6],[-370.5,-109],[-373,-102.5],[-376,-97.5],[-376.6,-95.4],[-384.6,-93.4],[-389.4,-94.6],[-399,-93.4],[-400.7,-96.4],[-401.2,-99.5],[-401.9,-103.6],[-402.8,-106.8],[-394,-112.9]],FLOOR+.0015,tar,fin.floor)
  const inRing=(x,z)=>Math.hypot(x-ring.x,z-ring.z)<12.3,fine=low?.7:1
  vault(M,[.72,.77,.88],sector(0,62),null,{fine,keep:(x,z)=>inRing(x,z)||(z>-113.4&&x>-393)||(z>-108&&x>-403.6)})
  vault(M,[.72,.77,.88],[[310,62],[315,63],[317.6,63],[319.2,64],...sector(65,72)],(x,z,r)=>r<8||inRing(x,z),{fine})
  // 大きなリングの壁。外側は隣り合う部屋の色で塗り分ける。
  raise('ring',[M,blue],[all.birth,[.8,.68,.79]],{part:[[8,-36,[all.birth,[.8,.68,.79]]],[-36,-62,[all.outside,[.075,.078,.085],5]],[-62,-112,[all.exit,[.5,.45,.42]]],[-112,-169.5,[all.exit,[.075,.078,.09]]],[-169,-218,[all.shop,[.9,.77,.7]]]],hi:(x,z)=>{const d=Math.atan2(z-ring.z,x-ring.x)/rad;return d<-37&&d>-62?Math.min(3,roof(x,z)):roof(x,z)}})
  // 洞窟の口の上。低い膜と高い膜の段差を垂れ幕で受ける。
  {const p=[[-387.2,-119.0,4.2,6.6],[-386.3,-118.75,4.2,6.5],[-385.5,-118.6,4.2,8.6],[-383.8,-118.3,4.2,9.6]];for(let i=1;i<4;i++){const [a,b,l,h]=p[i-1],[c,d,g,t]=p[i];M.face([[a,l,b],[c,g,d],[c,t,d],[a,h,b]],blue)}}
  raise('hallE',null,[M,blue]);raise('hallW',[M,blue],[all.shop,[.86,.72,.64]])
  raise('exitArch',[M,blue],[all.shop,[.88,.74,.67]],{edge:[.75,.72,.8]})
  // 南西の出口。
  {const a=walls.exitArch.poly,u=[(a[1][0]-a[0][0])/span(...a),(a[1][1]-a[0][1])/span(...a)],n=[u[1],-u[0]],x=mix(a[0][0],a[1][0],.52)+n[0]*.4,z=mix(a[0][1],a[1][1],.52)+n[1]*.4;M.box(x,2.86,z,.7,.33,.07,0x24262c,5,yawOf(...a));M.sign(x+n[0]*.04,2.86,z+n[1]*.04,[-u[0],-u[1]],.62,.27,rect('exit'),0xffffff,fin.lit)}
  // 柱の裾を囲む円形の腰掛け。白い座と足元の光。
  const {x,z,bench}=column
  M.lathe(x,z,[[2.2,FLOOR+.62],[2.36,FLOOR+.56],[2.42,FLOOR+.45],[bench-.06,FLOOR+.45],[bench,FLOOR+.41],[bench-.02,FLOOR+.33],[bench-.2,FLOOR+.29],[bench-.24,FLOOR]],[.62,.66,.78],0,72)
  M.lathe(x,z,[[bench-.19,FLOOR+.27],[bench-.19,FLOOR+.29]],[.28,.52,1],fin.glow,72)
  for(let i=0;i<24;i++){const a=i*tau/24;M.bar([x+2.44*Math.cos(a),FLOOR+.456,z+2.44*Math.sin(a)],[x+2.86*Math.cos(a),FLOOR+.456,z+2.86*Math.sin(a)],.006,[.3,.33,.42],0,4)}
  // 可動照明塔。三段二列の灯体。
  for(const [i,k]of ['tower1','tower2','tower3','tower4'].entries()){
    const [a,b]=solids[k],t=Math.atan2(stage.z-b,stage.x-a)-pi/2
    M.drum(a,FLOOR,b,.29,.04,0x15161b,5,20);M.bar([a,FLOOR,b],[a,4.35,b],.045,0x1c1d23,5,10);M.at(a,0,b,t)
    for(let j=0;j<4;j++){const y=2.45+j*.56;M.bar([-.4,y,0],[.4,y,0],.024,0x202127,5,6);for(const s of [-.27,.27]){M.box(s,y-.02,.1,.2,.26,.22,0x111217,5);M.orb(s,y-.03,.225,.078,.078,.022,j%2?[.18,.36,1]:[.8,.92,1],fin.glow,12,6);for(const e of [-1,1])M.box(s+e*.115,y-.02,.18,.012,.25,.14,0x17181d,5)}}
    M.cord([[0,4.3,0],[.16,2.4,-.08],[.1,.8,-.05],[.24,.07,.05]],.016,0x0c0c10,0,5,14);M.world()
  }
  // 膜の継ぎ目に沿う丸い灯具と音響。
  for(let i=0;i<(low?12:22);i++){const a=(20+i*15.2)*rad,r=8.4+(i%3)*1.1,p=polar(ring,r,a),y=roof(...p)-.66;if(y<4)continue;M.drum(p[0],y,p[1],.12,.16,0x15161c,5,12);M.disc(p[0],y-.002,p[1],.1,i%4?[.16,.3,.95]:[.75,.85,1],fin.glow,14)}
  for(const a of [-150,-60,20,70,118]){const p=a>0?polar(stage,9.2,a*rad):polar(ring,10.6,a*rad),y=Math.min(7,roof(...p)-1);if(y>3.4){M.box(p[0],y,p[1],.36,.72,.34,0x14151b,5,a*rad);M.bar([p[0],y+.3,p[1]],[p[0],y+1.4,p[1]],.012,0x202127,5,4)}}
}
// 光る立方体の塔。3行3列、上へ三段の入れ子。中央だけは花の機構を載せる。
function cubes(M,G,low){
  const {x,z,r,rail}=stage,t=pi/4
  M.lathe(x,z,[[r,FLOOR],[r,FLOOR+.36],[r-.04,FLOOR+.42]],0x0c0d12,0,72);M.disc(x,FLOOR+.42,z,r-.04,[.075,.08,.1],fin.floor,64)
  M.lathe(x,z,[[r+.012,FLOOR+.3],[r+.012,FLOOR+.315]],[.1,.2,.55],fin.glow,72)
  // 前面のLEDバー。
  for(let i=0;i<12;i++){const a=i*tau/12+.13,p=polar(stage,r-.33,a);M.at(p[0],FLOOR+.45,p[1],a+pi/2);M.box(0,.05,0,1.0,.1,.14,0x0e0f14,5);for(let j=0;j<8;j++)M.orb(-.42+j*.12,.1,0,.035,.012,.035,[.35,.7,1],fin.glow,8,4);M.world()}
  // 立入を分ける低いガラス。
  const n=40;for(let i=0;i<n;i++){const a=i*tau/n,b=(i+1)*tau/n-.012,p=polar(stage,rail-.06,a),q=polar(stage,rail-.06,b);G.face([[p[0],FLOOR+.05,p[1]],[q[0],FLOOR+.05,q[1]],[q[0],1.02,q[1]],[p[0],1.02,p[1]]],[.2,.3,.5],.1,[[0,0],[1,0],[1,1],[0,1]]);M.box((p[0]+q[0])/2,FLOOR+.045,(p[1]+q[1])/2,.7,.09,.06,0x22242b,5,(a+b)/2+pi/2)}
  M.lathe(x,z,[[rail-.075,1.02],[rail-.075,1.045],[rail-.045,1.045],[rail-.045,1.02]],0x3a3e49,5,80)
  const base=FLOOR+.42,pitch=2.02,size=[1.85,1.6,1.35]
  // 行ごとの高さは写真の稜線に合わせた差。昇降中の一場面で固定する。
  const rise=[[1.55,1.95,1.35],[1.95,0,1.75],[1.3,1.75,1.55]]
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const u=(i-1)*pitch,v=(j-1)*pitch,cx=x+u*Math.cos(t)-v*Math.sin(t),cz=z+u*Math.sin(t)+v*Math.cos(t),middle=i===1&&j===1
    let y=base
    for(let k=0;k<(middle?1:3);k++){
      const s=size[k],h=k?rise[i][j]*(k===1?1:.86):1.85
      cube(M,cx,y,cz,s,h,t,[i*3.1+k*1.7,j*2.3+k*.9],(i+j+k)%5===2?fin.voyage:fin.cube);y+=h
    }
    if(middle)flower(M,cx,y,cz,low)
  }
}
function cube(M,x,y,z,s,h,t,shift,f){
  const q=(a,b)=>[x+a*Math.cos(t)-b*Math.sin(t),z+a*Math.sin(t)+b*Math.cos(t)],e=s/2,c=[q(-e,-e),q(e,-e),q(e,e),q(-e,e)],top=y+h
  for(let i=0;i<4;i++){
    const a=c[i],b=c[(i+1)%4],o=shift[0]+i*s
    if(f===fin.voyage)M.face([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]],0xffffff,fin.cube,[[o*.73+7,shift[1]],[o*.73+7+s*.73,shift[1]],[o*.73+7+s*.73,shift[1]+h*.73],[o*.73+7,shift[1]+h*.73]])
    else M.face([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]],0xffffff,f,[[o,shift[1]],[o+s,shift[1]],[o+s,shift[1]+h],[o,shift[1]+h]])
    M.bar([a[0],y,a[1]],[a[0],top,a[1]],.011,[.2,.34,.42],fin.glow,4);M.bar([a[0],top,a[1]],[b[0],top,b[1]],.011,[.2,.34,.42],fin.glow,4)
  }
  M.face(c.map(p=>[p[0],top,p[1]]),0x0b0c11,0)
}
// 塔の間から立ち上がる十二枚の羽の花。
function flower(M,x,y,z,low){
  M.drum(x,y,z,.36,.12,0x191a20,5,24);M.bar([x,y,z],[x,y+1.35,z],.13,[.2,.24,.33],5,12,.09);M.orb(x,y+1.42,z,.2,.13,.2,[.55,.9,1],fin.glow,16,9)
  for(let i=0;i<12;i++){const a=i*tau/12,o=i%2,l=o?1.55:2.05,lift=o?.45:1.02
    M.grid(4,low?7:12,(u,v)=>{const w=(u-.5)*2,wide=.24*Math.sin(Math.min(1,v*.94+.06)*pi)**.8,r=.13+l*v*Math.cos(lift*(1-.22*v)),h=1.42+l*v*Math.sin(lift*(1-.22*v))-.07*w*w*wide*4;return [x+r*Math.cos(a)-w*wide*Math.sin(a),y+h,z+r*Math.sin(a)+w*wide*Math.cos(a)]},(u,v)=>{const e=.45+.55*Math.abs(u-.5)*2;return [.1*e+.05*v,.5*e+.16*v,.95*e]},fin.glow)
    const p=[x+.13*Math.cos(a),y+1.42,z+.13*Math.sin(a)],q=[x+(.13+l*Math.cos(lift*.78))*Math.cos(a),y+1.42+l*Math.sin(lift*.78),z+(.13+l*Math.cos(lift*.78))*Math.sin(a)];M.bar(p,q,.014,[.75,1,1],fin.glow,5,.004)}
}
function earth(M,H,low){
  const soil=[.5,.225,.115],dark=[.34,.15,.085],rand=seeded(619),k=low?.6:1
  const wave=(a,y)=>.13*Math.sin(a*21+y*1.7)+.1*Math.sin(a*47-y*3.1)+.06*Math.sin(a*83+y*6.4)
  raise('earthIn',[H,[.5,.55,.7]],[M,dark],{hi:4.05});raise('earthGateL',[M,soil,fin.soil],[H,[.3,.2,.16],fin.soil],{hi:3.7});raise('earthGateR',[M,soil,fin.soil],[H,[.3,.2,.16],fin.soil],{hi:3.9});raise('earthOut',[M,soil,fin.soil],[H,dark,fin.soil],{hi:3.4})
  raise('shipE',null,[H,[.5,.55,.7]],{hi:3.95})
  {const [a,b]=walls.shipE.poly,l=span(a,b),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];M.grid(26,12,(u,v)=>{const t=mix(.56,1,u),y=mix(FLOOR,3.98+.1*Math.sin(u*17),v),e=.27+.06*Math.sin(u*19+y*2)+.05*Math.sin(u*43-y*4);return [mix(a[0],b[0],t)+n[0]*e,y,mix(a[1],b[1],t)+n[1]*e]},soil,fin.soil)}
  // 外側の壁。目の高さに横長の窓が続き、上は土の庇になる。
  const from=-19*rad,to=-139*rad,at=(u,y,off)=>{const a=mix(from,to,u),r=10.98-off;return [ring.x+r*Math.cos(a),y,ring.z+r*Math.sin(a)]}
  const sill=a=>1.86+.09*Math.sin(a*13)+.05*Math.sin(a*37),head=a=>2.36+.07*Math.sin(a*11+2)+.05*Math.sin(a*29)
  M.grid(Math.round(150*k),14,(u,v)=>{const a=mix(from,to,u),y=mix(FLOOR,sill(a),v),e=.05+.13*(1-v)**2+.11*Math.max(0,wave(a,y));return at(u,y,v>.96?-.1:e)},soil,fin.soil)
  M.grid(Math.round(150*k),14,(u,v)=>{const a=mix(from,to,u),y=mix(head(a),Math.max(head(a)+.1,Math.min(4.25+.2*Math.sin(a*9)+.1*Math.sin(a*31),roof(ring.x+11.1*Math.cos(a),ring.z+11.1*Math.sin(a))+.05)),v),e=.02+.27*Math.sin(Math.min(1,v*1.25+.12)*pi*.8)+.13*Math.max(-.1,wave(a,y));return at(u,y,v<.04?-.1:v>.96?-.35:e)},dark,fin.soil)
  M.grid(60,1,(u,v)=>at(u,1.72+v*.86,-.03),0xffffff,fin.forest,(u,v)=>[u*5.4,v*.55+.2])
  // 内側の壁と、床際の盛り上がり。
  const inner=walls.earthIn.poly,l=inner.slice(1).reduce((s,p,i)=>s+span(inner[i],p),0),along=d=>{for(let i=1;i<inner.length;i++){const q=span(inner[i-1],inner[i]);if(d<=q||i===inner.length-1)return [mix(inner[i-1][0],inner[i][0],d/q),mix(inner[i-1][1],inner[i][1],d/q),inner[i-1],inner[i]];d-=q}}
  M.grid(Math.round(70*k),12,(u,v)=>{const [x,z,p,q]=along(u*l),n=[-(q[1]-p[1])/span(p,q),(q[0]-p[0])/span(p,q)],y=mix(FLOOR,4.1+.14*Math.sin(u*23),v),e=.43+.035*Math.sin(u*31+y*2)+.035*Math.sin(u*67-y*4)+.07*(1-v)**3;return [x+n[0]*e,y,z+n[1]*e]},soil,fin.soil)
  M.plate(Array.from({length:34},(_,i)=>{const a=mix(from,to,i/33);return [ring.x+11*Math.cos(a),ring.z+11*Math.sin(a)]}).concat([...inner].reverse()),FLOOR+.004,[.24,.12,.075],fin.soil)
  // 虫穴。奥まった暗がりと丸い縁。
  for(let i=0;i<9;i++){const u=.1+i*.093,a=mix(from,to,u),y=[.75,1.25,.95,1.42,.62,1.12,.8,1.35,.98][i],[x,,z]=at(u,y,.14+.11*Math.max(0,wave(a,y))),w=.13+.07*((i*5)%3);M.at(x,y,z,a+pi/2);M.orb(0,0,0,w*1.55,w*.8,.03,[.018,.01,.008],0,16,7);M.grid(22,5,(s,v)=>{const q=s*tau,b=v*tau;return [(w*1.55+.03*Math.cos(b))*Math.cos(q),(w*.82+.03*Math.cos(b))*Math.sin(q),.03*Math.sin(b)-.012]},soil,fin.soil,null,true);M.world()}
  // 窓を横切る根。太い幹が分かれて壁を伝う。
  for(const [u,s]of [[.13,1],[.27,.62],[.42,1.15],[.58,.75],[.72,1.05],[.88,.6]]){
    const a=mix(from,to,u),p=at(u,3.85,.22),inside=(q,v)=>{const dx=q[0]-ring.x,dz=q[2]-ring.z,r=Math.hypot(dx,dz),m=clamp(r,10.66,10.88);q[0]=ring.x+dx*m/r;q[2]=ring.z+dz*m/r;if(q[1]<.12){q[1]=.12;v[1]=.05}}
    limb(M,p,[.2*Math.sin(a),-1.4,-.2*Math.cos(a)],2.5*s+.7,.105*s,low?1:2,rand,{k:[.3,.17,.095],rise:-.2,limit:inside,steps:6,seg:low?5:8,spread:.5,wander:.62})
  }
  // ミミズ。
  for(const [u,y]of [[.2,1.05],[.51,.88],[.8,1.2]]){const p=[0,1,2,3,4].map(i=>{const q=at(u+i*.012,y+.08*Math.sin(i*1.9),.24);return q});M.cord(p,t=>.026*(1+.1*Math.sin(t*90))*(1-.4*Math.abs(t-.5)),[.72,.33,.31],0,10,40)}
  // 壁際のクマムシ。段のある胴、八本の脚、爪。
  {
    // 前かがみの太い胴。節ごとに後ろの皮が前へ重なる（ch14）。xは正面、zは左右。
    const p=at(.655,.0,.62);M.at(p[0],FLOOR,p[2],mix(from,to,.655)+pi,0,0,1);const c=[.6,.55,.88]
    M.lathe(0,0,[[.42,0],[.38,.09],[.24,.17],[0,.2]],dark,fin.soil,14)
    const key=[[.04,.12,.16],[-.1,.36,.37],[-.14,.66,.44],[-.07,.95,.42],[.1,1.17,.34],[.28,1.25,.23],[.4,1.22,.12],[.46,1.2,.085]]
    const spine=t=>{const q=clamp(t)*(key.length-1),i=Math.min(key.length-2,Math.floor(q)),f=q-i,g=j=>key[Math.max(0,Math.min(key.length-1,j))];return [0,1,2].map(k=>{const [a,b,c,d]=[g(i-1)[k],g(i)[k],g(i+1)[k],g(i+2)[k]];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))})}
    const skinAt=(t,a,o=0)=>{const [x,y,r]=spine(t),[x1,y1]=spine(Math.min(1,t+.02)),[x0,y0]=spine(Math.max(0,t-.02)),l=Math.hypot(x1-x0,y1-y0)||1,n=[(y1-y0)/l,-(x1-x0)/l],f=t*8%1,fold=t>.93?1:1+.1*f**1.7*(f>.9?(1-f)/.1:1)-.035*Math.exp(-(((f-.02)/.06)**2)),w=(r+o)*fold*(1+.02*Math.sin(a*5+t*31));return [x+n[0]*w*Math.cos(a),y+n[1]*w*Math.cos(a),w*.94*Math.sin(a)]}
    M.grid(low?18:30,low?48:80,(u,v)=>skinAt(v,u*tau),c,fin.metal,null,true)
    // 口先の輪と暗い口。
    M.at(p[0],FLOOR,p[2],mix(from,to,.655)+pi,0,0,1);M.orb(.462,1.199,0,.02,.042,.042,[.3,.25,.5],0,12,8)
    for(const [i,t]of [.17,.31,.45,.6].entries())for(const s of [-1,1]){
      const q=skinAt(t,s*(.62+.06*i),-.07),e=[q[0]+.17,q[1]-.15,q[2]+s*.05];M.cord([q,[(q[0]+e[0])/2+.03,(q[1]+e[1])/2+.02,(q[2]+e[2])/2+s*.02],e],v=>.125-.055*v+.012*Math.sin(v*19),c,fin.metal,low?8:14,low?6:10);M.orb(...e,.068,.062,.068,c,fin.metal,10,7)
      for(let j=0;j<4;j++){const d=(j-1.5)*.034;M.cord([[e[0]+.02,e[1]-.03,e[2]+d*.8],[e[0]+.085,e[1]-.05,e[2]+d*1.3],[e[0]+.1,e[1]-.12,e[2]+d*1.5]],v=>.0135*(1-.8*v),[.86,.74,.86],fin.metal,6,6)}}
    M.world()
  }
  // 卵の群れ、丸窓の小さな映像、茸。
  for(const [u,y]of [[.33,.32],[.76,.3]])for(let i=0;i<9;i++){const a=i*2.4,q=.06*Math.sqrt(i),p=at(u+q*Math.cos(a)*.05,y+q*Math.sin(a),.3);M.orb(...p,.05,.062,.05,[.86,.8,.62],i%3?0:fin.glow,9,7)}
  for(const [i,u]of [.36,.49,.64].entries()){const a=mix(from,to,u),p=at(u,1.33,.27),right=[-Math.sin(a),Math.cos(a)];M.at(p[0],p[1],p[2],Math.atan2(right[1],right[0]));M.face(Array.from({length:24},(_,j)=>[.2*Math.cos(j*tau/24),.2*Math.sin(j*tau/24),.012]),0xffffff,i===1?fin.scan:fin.cube,Array.from({length:24},(_,j)=>[.5+.5*Math.cos(j*tau/24),.5+.5*Math.sin(j*tau/24)]));M.grid(24,6,(s,v)=>{const q=s*tau,b=v*tau;return [(.215+.03*Math.cos(b))*Math.cos(q),(.215+.03*Math.cos(b))*Math.sin(q),.03*Math.sin(b)]},dark,fin.soil,null,true);M.world()}
  // 入口に被さる幹と葉。
  const [bx,bz]=solids.bush
  for(let i=0;i<4;i++){const a=i*1.7;M.cord([[bx+.18*Math.cos(a),FLOOR,bz+.18*Math.sin(a)],[bx+.1*Math.cos(a+1),1.3,bz+.12*Math.sin(a+1)],[bx+.3*Math.cos(a+1.6),2.6,bz+.25*Math.sin(a+1.6)],[bx+.8*Math.cos(a+1.8),3.9,bz-.5+.5*Math.sin(a+1.8)]],t=>.13-.08*t,[.27,.17,.1],fin.bark,8,18)}
  const leaves=low?170:420;for(let i=0;i<leaves;i++){const a=rand()*tau,b=rand(),r=1.35*Math.sqrt(rand()),x=bx+.1+r*Math.cos(a)*1.1,z=bz-.35+r*Math.sin(a)*.8,y=2.75+1.75*b*(1-.3*r/1.35),q=rand()*tau,s=.1+.11*rand();H.face([[x-s*Math.cos(q),y,z-s*Math.sin(q)],[x-s*.4*Math.sin(q),y+s*.35,z+s*.4*Math.cos(q)],[x+s*Math.cos(q),y+s*(rand()-.6),z+s*Math.sin(q)],[x+s*.4*Math.sin(q),y+s*.1,z-s*.4*Math.cos(q)]],[.1+.1*rand(),.3+.28*rand(),.08],fin.leaf)}
}
function ship(M,H,low){
  const white=[.78,.82,.88],poly=[...Array.from({length:14},(_,i)=>ringPoint(162+i*4.65,ring.r-.3)),[-398.4,-119.8],[-399.6,-111]],h=3.62
  raise('shipS',[M,white],[H,[.42,.5,.74]],{hi:3.95,edge:[.6,.66,.8]});raise('shipE',[M,white],null,{hi:3.95});raise('shipN',[M,white],[M,white],{hi:3.95})
  M.plate(poly,h,0x0b0c10,0,true);H.plate(poly,3.96,[.22,.26,.4]);M.plate(poly,FLOOR+.005,[.58,.57,.53],fin.cobble)
  for(let i=0;i<8;i++){const z=-119+i*1.05;M.bar([-404.2,h-.08,z],[-398.9,h-.08,z],.022,0x25272e,5,5)}for(let i=0;i<5;i++){const x=-403.6+i*1.05;M.bar([x,h-.05,-120],[x+.4,h-.05,-111.4],.022,0x25272e,5,5)}
  // 三方の壁に連なる投影。空、段状の都市庭園、石畳だけの静かな場面。
  const lo=.12,hi=3.42,total=9.6+9.1+4.2
  M.grid(36,1,(u,v)=>{const [x,z]=ringPoint(mix(168,220,u),ring.r-.385);return [x,mix(lo,hi,v),z]},0xffffff,fin.voyage,(u,v)=>[.12+u*.42,v])
  {const a=[-402.0,-121.2],b=[-398.45,-119.92],l=span(a,b),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];M.face([[a[0]+n[0]*.14,lo,a[1]+n[1]*.14],[b[0]+n[0]*.14,lo,b[1]+n[1]*.14],[b[0]+n[0]*.14,hi,b[1]+n[1]*.14],[a[0]+n[0]*.14,hi,a[1]+n[1]*.14]],0xffffff,fin.voyage,[[.54,0],[.72,0],[.72,1],[.54,1]])}
  M.face([[-398.44,lo,-119.8],[-399.6,lo,-111.2],[-399.6,hi,-111.2],[-398.44,hi,-119.8]],0xffffff,fin.voyage,[[.72,0],[1.14,0],[1.14,1],[.72,1]])
  for(const [x,z]of [[-402.6,-114.2],[-400.4,-115.6],[-402.2,-118]]){M.box(x,h-.27,z,.42,.2,.5,0x191a20,5,.3);M.orb(x+.1,h-.29,z-.26,.05,.05,.03,[.8,.9,1],fin.glow,10,6)}
  // 南の外面：青い線で囲う扉の列。その上に舳先を張り出す船。
  const [a,b]=walls.shipS.poly,l=span(a,b),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]],p=(s,o)=>[a[0]+u[0]*s+n[0]*o,a[1]+u[1]*s+n[1]*o],t=yawOf(a,b),neon=[.16,.55,1]
  for(const [s0,s1,top]of [[.55,1.85,2.4],[1.94,3.86,2.42]]){const w=p(s0,.14),q=p(s1,.14);H.bar([w[0],.12,w[1]],[w[0],top,w[1]],.014,neon,fin.glow,5);H.bar([q[0],.12,q[1]],[q[0],top,q[1]],.014,neon,fin.glow,5);H.bar([w[0],top,w[1]],[q[0],top,q[1]],.014,neon,fin.glow,5)}
  {const [x,z]=p(1.2,.15);H.box(x,1.2,z,1.2,2.2,.05,[.4,.5,.76],0,t);const [c,d]=p(1.66,.2);H.box(c,1.1,d,.03,.3,.05,0xb9c6e2,5,t)}
  const [cx,cz]=p(3.95,.35);H.at(cx,0,cz,t+pi)
  // 船体：両端が細い断面を連ねる。
  const hull=(v,e)=>{const s=v*2-1,w=Math.max(.02,1-Math.abs(s)**2.4),x=-s*3.1,ry=.42*w**.55+.015,rz=.86*w**.72+.015,a=e*pi;return [x,3.9+.52*Math.abs(s)**2.2+.5-ry*Math.sin(a)*1.05,rz*Math.cos(a)]}
  H.grid(low?26:44,14,(v,e)=>hull(v,e),[.2,.28,.52],5)
  H.grid(low?26:44,8,(v,e)=>{const q=hull(v,0),g=hull(v,1);return [q[0],q[1]+.26*Math.sin(e*pi)*(1-Math.abs(v*2-1)**3),mix(q[2],g[2],e)]},[.23,.33,.6],5)
  for(const [e,k]of [[0,1],[1,1],[.2,.7],[.8,.7]])H.cord(Array.from({length:17},(_,i)=>{const q=hull(.015+i*.97/16,e);return [q[0]*1.004,q[1],q[2]*1.02]}),.016*k+.004,neon,fin.glow,5,48)
  H.box(.9,3.98,0,3.6,.1,1.1,[.2,.26,.42],5);H.world()
}
