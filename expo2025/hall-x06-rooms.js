// X06 館内の立体。什器の寸法は平面図の線と写真中の扉・座面との比から求めた。
import * as T from './lib/three.module.min.js'
import {world,plan,theatre,anima,windowRoom,jars,digest,synapse,creation,stampCell,shop,placeIn,benches,films,rails,queue} from './hall-x06-plan.js'
import {hallPrints,clockPanel} from './hall-x06-print.js'
import {goggles} from './hall-x06-vision.js'
import {opaqueMaterial,filmMaterial,glassMaterial,screenMaterial,gogglesMaterial} from './hall-x06-light.js'
const pi=Math.PI,rad=pi/180
const matte=-1,glow=-2,metal=-3

function batch(){
 const pos=[],col=[],tex=[],idx=[]
 let place=null,code=matte
 const at=(x,y,z)=>{
  if(!place)return world(x,y,z)
  const [a,b]=placeIn(place,x,z)
  return world(a,y,b)
 }
 const api={
  // 以後の座標を箱の軸（開口に向かう e、横 f）で書く。
  inCell(s,run){const old=place;place=s;run();place=old},
  as(k,run){const old=code;code=k;run();code=old},
  face(c,pts,uv){
   const n=pos.length/3
   pts.forEach((p,i)=>{pos.push(...at(...p));col.push(...c);tex.push(...(uv?uv[i]:[code,0]));if(i>1)idx.push(n,n+i-1,n+i)})
  },
  box(c,x,y,z,w,h,d){
   const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h
   api.face(c,[[a,y,r],[b,y,r],[b,t,r],[a,t,r]]);api.face(c,[[b,y,l],[a,y,l],[a,t,l],[b,t,l]])
   api.face(c,[[a,y,l],[a,y,r],[a,t,r],[a,t,l]]);api.face(c,[[b,y,r],[b,y,l],[b,t,l],[b,t,r]])
   api.face(c,[[a,t,r],[b,t,r],[b,t,l],[a,t,l]]);api.face(c,[[a,y,l],[b,y,l],[b,y,r],[a,y,r]])
  },
  // 向き t（ラジアン）を持つ箱
  slab(c,x,y,z,w,h,d,t){
   const u=Math.cos(t),v=Math.sin(t),q=(a,b)=>[x+a*u-b*v,z+a*v+b*u]
   const p=[q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2)]
   for(let i=0;i<4;i++){const m=p[i],n=p[(i+1)%4];api.face(c,[[m[0],y,m[1]],[n[0],y,n[1]],[n[0],y+h,n[1]],[m[0],y+h,m[1]]])}
   for(const k of [y,y+h])api.face(c,p.map(([a,b])=>[a,k,b]))
  },
  wall(c,p,q,y0,y1,thick=0){
   if(!thick)return api.face(c,[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]])
   const l=Math.hypot(q[0]-p[0],q[1]-p[1])
   api.slab(c,(p[0]+q[0])/2,y0,(p[1]+q[1])/2,l,y1-y0,thick,Math.atan2(q[1]-p[1],q[0]-p[0]))
  },
  // 扉のある壁。hole は始点からの距離。
  portal(c,p,q,y0,y1,from,to,top,thick=0){
   const l=Math.hypot(q[0]-p[0],q[1]-p[1]),m=t=>[p[0]+(q[0]-p[0])*t/l,p[1]+(q[1]-p[1])*t/l]
   if(from>.01)api.wall(c,p,m(from),y0,y1,thick)
   if(to<l-.01)api.wall(c,m(to),q,y0,y1,thick)
   api.wall(c,m(from),m(to),top,y1,thick)
  },
  floor(c,poly,y){
   for(const t of T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[]))api.face(c,t.map(i=>[poly[i][0],y,poly[i][1]]))
  },
  // 壁に掛かる版面。n は見る側への向き。見て左下から反時計回り。箱の軸は図と左右が逆になる。
  panel(rect,x,z,n,w,y0,y1,tint=[1,1,1]){
   const l=Math.hypot(...n),s=place?-1:1,r=[s*n[1]/l,-s*n[0]/l],[a,b,c,d]=rect
   api.face(tint,[[x-r[0]*w/2,y0,z-r[1]*w/2],[x+r[0]*w/2,y0,z+r[1]*w/2],[x+r[0]*w/2,y1,z+r[1]*w/2],[x-r[0]*w/2,y1,z-r[1]*w/2]],[[a,b],[c,b],[c,d],[a,d]])
  },
  rod(c,a,b,r,r2=r,n=8,caps=true){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize()
   const q=new T.Vector3().crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),f=new T.Vector3().crossVectors(d,q)
   const disk=(p,s)=>Array.from({length:n},(_,i)=>{const t=i*2*pi/n;return [p.x+s*(Math.cos(t)*q.x+Math.sin(t)*f.x),p.y+s*(Math.cos(t)*q.y+Math.sin(t)*f.y),p.z+s*(Math.cos(t)*q.z+Math.sin(t)*f.z)]})
   const l=disk(A,r),h=disk(B,r2)
   for(let i=0;i<n;i++){const j=(i+1)%n;api.face(c,[l[i],l[j],h[j],h[i]])}
   if(caps){api.face(c,l);api.face(c,h)}
  },
  // 断面 [半径,高さ] を回す。
  lathe(c,x,y,z,profile,n=24){
   for(let k=1;k<profile.length;k++){
    const [r,h]=profile[k-1],[s,t]=profile[k],paint=typeof c==='function'?c(k):c
    for(let i=0;i<n;i++){
     const a=i*2*pi/n,b=(i+1)*2*pi/n
     api.face(paint,[[x+r*Math.cos(a),y+h,z+r*Math.sin(a)],[x+r*Math.cos(b),y+h,z+r*Math.sin(b)],[x+s*Math.cos(b),y+t,z+s*Math.sin(b)],[x+s*Math.cos(a),y+t,z+s*Math.sin(a)]])
    }
   }
  },
  ball(c,x,y,z,a,b=a,d=a,n=12){
   const p=(i,j)=>{const t=(i/(n>>1)-.5)*pi,q=j*2*pi/n;return [x+a*Math.cos(t)*Math.cos(q),y+b*Math.sin(t),z+d*Math.cos(t)*Math.sin(q)]}
   for(let i=0;i<n>>1;i++)for(let j=0;j<n;j++)api.face(c,[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)])
  },
  mesh(material,name,order=0){
   const g=new T.BufferGeometry()
   for(const [k,v,n] of [['position',pos,3],['color',col,3],['uv',tex,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
   g.setIndex(idx);g.computeBoundingSphere()
   const m=new T.Mesh(g,material);m.name='X06 '+name;m.userData.group=68;m.renderOrder=order
   return m
  },
  get triangles(){return idx.length/3}
 }
 return api
}

const white=[.86,.865,.87],grey=[.335,.34,.345],dark=[.058,.06,.066],ink=[.018,.019,.022],steel=[.66,.675,.69],cream=[.79,.735,.62],concrete=[.55,.55,.54],wood=[.62,.46,.3]
const turn=(from,to)=>{while(to<from)to+=2*pi;return to}

function theatreRoom(b,glass,prints){
 const [ca,cb]=theatre.c,R=theatre.r,H=theatre.h,Y=theatre.y,p=(r,t)=>[ca+r*Math.cos(t),cb+r*Math.sin(t)]
 const holes=[[-140.8,6.4],[82.2,5.95]].map(([t,w])=>[(t-w)*rad,(t+w)*rad])
 const arc=(from,to,y0,y1,c,r=R)=>{const n=Math.max(1,Math.round((to-from)/(3.75*rad)));for(let i=0;i<n;i++)b.wall(c,p(r,from+(to-from)*i/n),p(r,from+(to-from)*(i+1)/n),y0,y1)}
 arc(holes[0][1],holes[1][0],Y,H,white);arc(holes[1][1],holes[0][0]+2*pi,Y,H,white)
 for(const [l,r] of holes){
  arc(l,r,Y+2.13,H,white)
  // 扉の抱き、開いた白い両開き戸と把手
  for(const t of [l,r])b.wall(white,p(R,t),p(R+.2,t),Y,Y+2.13)
  arc(l,r,Y+2.13,Y+2.13,white,R+.1)
  b.face(white,[p(R,l),p(R,r),p(R+.2,r),p(R+.2,l)].map(([x,z])=>[x,Y+2.13,z]))
  for(const [t,s] of [[l,1],[r,-1]]){
   const hinge=p(R+.19,t),out=[Math.cos(t+s*.1),Math.sin(t+s*.1)],end=[hinge[0]+out[0]*.64,hinge[1]+out[1]*.64]
   b.wall([.83,.835,.84],hinge,end,Y+.015,Y+2.1,.038)
   b.as(metal,()=>b.rod(steel,[end[0]-out[0]*.09,Y+.86,end[1]-out[1]*.09],[end[0]-out[0]*.09,Y+1.1,end[1]-out[1]*.09],.014))
  }
 }
 // 斑のある淡灰の床材
 const ring=Array.from({length:96},(_,i)=>p(R,i*2*pi/96)),disk=(y,c)=>{for(let i=0;i<96;i++)b.face(c,[[ca,y,cb],[ring[i][0],y,ring[i][1]],[ring[(i+1)%96][0],y,ring[(i+1)%96][1]]])}
 disk(Y,[.66,.665,.68]);disk(H,[.8,.8,.8])
 // 非常口の灯
 for(const [t,w] of [[-140.8*rad,.36],[82.2*rad,.36]]){const q=p(R-.035,t),n=[-Math.cos(t),-Math.sin(t)];b.slab([.8,.82,.8],q[0],Y+2.27,q[1],.05,.19,w+.04,t);const f=p(R-.075,t);b.as(glow,()=>b.panel(prints['非常口'],f[0],f[1],n,w,Y+2.285,Y+2.445,[1.25,1.25,1.25]))}
 // 30席。白い台、濃い座布団、背後の棚とゴーグルの台座。
 for(const [from,to,count] of benches){
  const F=from*rad,G=to*rad,step=(G-F)/count
  const band=(r0,r1,y0,y1,c,top=c)=>{const n=count*3;for(let i=0;i<n;i++){const s=F+(G-F)*i/n,t=F+(G-F)*(i+1)/n;b.wall(c,p(r0,s),p(r0,t),y0,y1);b.face(top,[p(r0,s),p(r0,t),p(r1,t),p(r1,s)].map(([x,z])=>[x,y1,z]))}
   for(const t of [F,G])b.wall(c,p(r0,t),p(r1,t),y0,y1)}
  band(5.12,5.56,Y+.06,Y+.385,[.8,.805,.81]);band(5.17,5.56,Y,Y+.06,[.2,.2,.21])
  band(5.09,5.56,Y+.385,Y+.44,[.27,.28,.31]);band(5.56,R-.02,Y,Y+.83,[.84,.845,.85])
  for(let i=0;i<count;i++){
   const t=F+step*(i+.5),q=p(5.79,t),s=p(5.32,t),tray=(r,w,h,y,c,d=.24)=>{const m=p(r,t);b.slab(c,m[0],y,m[1],d,h,w,t)}
   if(i)b.wall([.42,.425,.43],p(5.118,F+step*i),p(5.118,F+step*i+.0016),Y+.07,Y+.38)
   b.lathe([.085,.088,.1],s[0],Y+.44,s[1],[[0,.028],[.15,.028],[.18,.012],[.18,0]],18)
   tray(5.79,.3,.025,Y+.83,[.36,.365,.375]);for(const e of [-.135,.135]){const m=p(5.79,t+e/5.79);b.slab([.3,.305,.315],m[0],Y+.85,m[1],.24,.045,.02,t)}
   // ゴーグル。白い前面に縦長の黒い三つの窓、上へ回る黒い帯。
   const h=[q[0]-.05*Math.cos(t),q[1]-.05*Math.sin(t)]
   b.slab([.9,.905,.91],h[0],Y+.885,h[1],.085,.092,.185,t);b.slab([.05,.05,.055],h[0]+.06*Math.cos(t),Y+.888,h[1]+.06*Math.sin(t),.05,.085,.17,t)
   for(const e of [-.05,0,.05]){const m=p(5.79-.0935,t+e/5.7);b.slab([.012,.012,.016],m[0],Y+.907,m[1],.004,.046,.018,t)}
   const g=k=>{const a=k*pi/7;return [q[0]+(.02+.1*Math.cos(a)*.8)*Math.cos(t),Y+.95+.085*Math.sin(a),q[1]+(.02+.1*Math.cos(a)*.8)*Math.sin(t)]}
   for(let k=0;k<7;k++)b.rod([.07,.07,.078],g(k),g(k+1),.011,.011,5,false)
   // 台座から棚の奥へ入る線
   b.rod([.04,.04,.045],[q[0]+.1*Math.cos(t),Y+.85,q[1]+.1*Math.sin(t)],[p(5.97,t+.018)[0],Y+.845,p(5.97,t+.018)[1]],.004,.004,4,false)
  }
 }
 // 天井の二重の円形バトンと、内外を結ぶ四本の管
 const hoop=(r,y,n)=>{for(let i=0;i<n;i++){const q=p(r,i*2*pi/n),s=p(r,(i+1)*2*pi/n);b.rod(ink,[q[0],y,q[1]],[s[0],y,s[1]],.024,.024,6,false)}}
 hoop(2.32,H-.62,40);hoop(4.32,H-.78,60)
 for(let i=0;i<4;i++){const t=(38+90*i)*rad,q=p(2.32,t),s=p(4.32,t);b.rod(ink,[q[0],H-.62,q[1]],[s[0],H-.78,s[1]],.022,.022,6,false)}
 for(let i=0;i<12;i++){const t=i*30*rad,r=i%3?4.32:2.32,q=p(r,t+.1);b.rod(ink,[q[0],H,q[1]],[q[0],r>3?H-.78:H-.62,q[1]],.008,.008,4,false)}
 const lamp=(r,deg,y,kind)=>{
  const t=deg*rad,q=p(r,t),inward=[-Math.cos(t),-Math.sin(t)]
  if(kind==='speaker'){b.slab(ink,q[0],y-.62,q[1],.4,.56,.36,t);b.slab([.035,.035,.04],q[0]+inward[0]*.205,y-.6,q[1]+inward[1]*.205,.012,.52,.32,t);b.rod(ink,[q[0],y,q[1]],[q[0],y-.1,q[1]],.03)}
  else if(kind==='wash'){b.slab(ink,q[0],y-.24,q[1],.1,.2,.31,t);b.as(-5,()=>{for(let k=-3;k<4;k++)for(const h of [.05,.115]){const c=[q[0]+inward[0]*.055-inward[1]*k*.04,q[1]+inward[1]*.055+inward[0]*k*.04];b.slab([.3,.42,1],c[0],y-.22+h,c[1],.006,.038,.03,t)}});b.rod(ink,[q[0],y,q[1]],[q[0],y-.08,q[1]],.022)}
  else if(kind==='spot'){const e=[q[0]+inward[0]*.42,y-.44,q[1]+inward[1]*.42];b.rod(ink,[q[0],y-.16,q[1]],e,.075,.085,10);b.rod([.05,.052,.06],e,[e[0]+inward[0]*.025,y-.459,e[2]+inward[1]*.025],.07,.07,10);b.rod(ink,[q[0],y,q[1]],[q[0],y-.17,q[1]],.02)}
  else{b.slab(ink,q[0],y-.2,q[1],.12,.09,.3,t);b.rod(ink,[q[0],y,q[1]],[q[0],y-.13,q[1]],.014)}
 }
 for(const d of [20,110,200,290])lamp(2.32,d,H-.62,'wash')
 for(const d of [46,58,136,148,226,238,316,328])lamp(2.32,d,H-.62,'spot')
 for(const d of [52,142,232,322])lamp(4.32,d,H-.78,'speaker')
 for(let i=0;i<16;i++)lamp(4.32,8+i*22.5,H-.78,i%4===1?'spot':'bar')
 // 中央に下がる円筒の投光器
 b.rod(ink,[ca-.34,H-.36,cb],[ca+.34,H-.36,cb],.018);b.rod(ink,[ca,H,cb],[ca,H-.36,cb],.022);b.rod(ink,[ca,H-.4,cb],[ca,H-.98,cb],.115,.135,16);b.as(glow,()=>b.rod([1.5,1.7,2],[ca,H-.98,cb],[ca,H-.986,cb],.095,.095,16))
 // 四方向に吹く天井の空調口
 for(const [r,n,s] of [[1.35,4,.3],[3.35,8,.2]])for(let i=0;i<n;i++){const t=(i+s)*2*pi/n,q=p(r,t);for(let k=0;k<4;k++)b.slab(k%2?[.27,.275,.28]:[.7,.7,.7],q[0],H-.006-.007*k,q[1],.62-.14*k,.005,.62-.14*k,t)}
 // 二つの風除室
 const lobby=(poly,y,h)=>{b.floor([.42,.41,.39],poly,y+.004);b.floor([.2,.2,.205],poly,h)}
 const w3=[[-20.875,11.24],[-17.25,11.24],[-17.25,11.87],[-18.36,12.72],[-18.58,13.0],[-19.55,14.2],[-19.85,14.45],[-20.33,15.37],[-20.875,15.37]]
 lobby(w3,Y,2.75);b.portal(grey,[-20.875,15.37],[-20.875,11.24],Y,2.75,2.48,3.91,Y+2.17,.05)
 for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8]])b.wall(grey,w3[i],w3[j],Y,2.75)
 for(const z of [11.46,12.89])b.wall([.62,.63,.64],[-21.2,z],[-20.875,z],Y,2.25)
 b.face([.62,.63,.64],[[-21.2,2.24,11.46],[-20.875,2.24,11.46],[-20.875,2.24,12.89],[-21.2,2.24,12.89]]);b.face([.4,.4,.39],[[-21.35,Y+.002,11.46],[-20.87,Y+.002,11.46],[-20.87,Y+.002,12.89],[-21.35,Y+.002,12.89]])
 for(const [z,s] of [[11.48,1],[12.87,-1]])b.wall([.57,.58,.59],[-21.2,z],[-21.88,z+s*.06],Y+.01,2.2,.045)
 const w4=[[-14.38,23.98],[-14.12,23.98],[-14.12,23.66],[-12.86,23.58],[-12.62,23.78],[-12.45,25.8],[-14.18,25.8]]
 lobby(w4,Y,2.75);for(const [i,j] of [[0,1],[1,2],[3,4],[4,5],[6,0]])b.wall(grey,w4[i],w4[j],Y,2.75)
 b.wall(grey,w4[5],w4[6],2.24,2.75);for(const [x,s] of [[-14.13,1],[-12.48,-1]])b.wall([.57,.58,.59],[x,25.82],[x+s*.05,26.6],.02,2.2,.045)
 for(const q of [[-19.8,12.2],[-20.45,14.3],[-13.4,24.9]])b.as(glow,()=>b.rod([1.6,1.52,1.36],[q[0],2.742,q[1]],[q[0],2.735,q[1]],.055,.055,14))
}

function animaRoom(b,film,prints){
 const Y=anima.y,H=anima.h,[ca,cb]=anima.c,P=anima.p,wall=[.05,.052,.058],k=Math.SQRT1_2
 const at=(u,v)=>[ca+k*(u-v),cb+k*(u+v)]
 b.floor([.082,.084,.092],P,Y);b.floor(ink,P,H)
 // 図の右上の壁が出口、左下の壁が入口。
 b.portal(wall,P[0],P[1],Y,H,5.02,6.32,Y+2.12)
 b.wall(wall,P[1],P[2],Y,H);b.wall(wall,P[3],P[0],Y,H)
 b.portal(wall,P[3],P[2],Y,H,.62,1.92,Y+2.12)
 // 四周の温かな明かりの通路と黒い見切り。足元の小さな白い灯は会期映像 1分10秒・2分。
 const strip=[.55,.48,.38],inner=3.18,outer=4.37
 for(let s=0;s<4;s++){
  const q=(u,v)=>{for(let j=0;j<s;j++)[u,v]=[-v,u];return at(u,v)}
  b.floor(strip,[q(inner,-outer),q(outer,-outer),q(outer,inner),q(inner,inner)],Y+.003)
  b.floor(ink,[q(inner-.06,-inner),q(inner,-inner),q(inner,inner),q(inner-.06,inner)],Y+.006)
  for(const v of [-1.9,1.9]){const m=q(inner+.13,v);b.slab([.03,.03,.032],m[0],Y,m[1],.09,.1,.14,pi/4+s*pi/2);b.as(glow,()=>b.slab([1.25,1.3,1.25],q(inner+.18,v)[0],Y+.025,q(inner+.18,v)[1],.01,.055,.09,pi/4+s*pi/2))}
 }
 // 踏むと震える淡色の床板。2025年5月8日の写真で材と角を確認、配置は推定。
 for(const [u,v] of [[0,0],[-2.2,0],[2.2,.1],[0,-2.3],[.1,2.35],[-2.25,-2.2],[2.25,2.25],[-2.2,2.25],[2.2,-2.2]]){
  const m=at(u,v);b.slab([.35,.335,.3],m[0],Y+.001,m[1],.86,.004,.86,pi/4);b.slab([.05,.05,.052],m[0],Y,m[1],.89,.0035,.89,pi/4)
 }
 // 黒い天井の格子管、映写機、丸い投光器
 for(let i=-3;i<=3;i++){const a=at(i*1.25,-4.3),c=at(i*1.25,4.3),d=at(-4.3,i*1.25),e=at(4.3,i*1.25);b.rod([.09,.09,.095],[a[0],5.42,a[1]],[c[0],5.42,c[1]],.024,.024,6);b.rod([.09,.09,.095],[d[0],5.47,d[1]],[e[0],5.47,e[1]],.024,.024,6)}
 for(let i=0;i<8;i++){const t=i*pi/4,m=at(2.5*Math.cos(t),2.5*Math.sin(t));b.slab([.028,.028,.031],m[0],4.96,m[1],.52,.2,.42,t+pi/4);b.rod(ink,[m[0],5.42,m[1]],[m[0],5.16,m[1]],.018);const l=at(2.21*Math.cos(t),2.21*Math.sin(t));b.as(-7,()=>b.ball([1.5,1.6,1.8],l[0],5.06,l[1],.04,.04,.04,8))}
 for(const [u,v] of [[3.8,-2.4],[3.8,.7],[-3.8,2.2],[-3.8,-.6],[-2,3.8],[1.6,3.8],[-1.2,-3.8],[2.1,-3.8]]){const m=at(u,v);b.rod(ink,[m[0],5.42,m[1]],[m[0],5.1,m[1]],.052,.062,10);b.as(-8,()=>b.rod([1.7,1.15,.6],[m[0],5.1,m[1]],[m[0],5.094,m[1]],.05,.05,12))}
 // 四隅の黒いスピーカー
 for(const [u,v] of [[4.05,4.05],[-4.05,4.05],[-4.05,-4.05],[4.05,-4.05]]){const m=at(u,v);b.slab(ink,m[0],3.6,m[1],.42,.72,.42,0);b.rod([.045,.045,.05],[m[0],3.95,m[1]],[m[0]+(ca-m[0])*.055,3.94,m[1]+(cb-m[1])*.055],.15,.15,16)}
 for(const [x,z,n] of [[-28.02,14.27,[-1,1]],[-37.35,17.02,[1,-1]]])b.as(glow,()=>b.panel(prints['非常口'],x-(n[0]>0?-.09:.09),z+(n[1]>0?.09:-.09),n,.38,Y+2.24,Y+2.4,[1.3,1.3,1.3]))
 for(const f of films){
  const s0=k*((f.p[0]-ca)+(f.p[1]-cb)),t0=k*(-(f.p[0]-ca)+(f.p[1]-cb)),s1=k*((f.q[0]-ca)+(f.q[1]-cb)),t1=k*(-(f.q[0]-ca)+(f.q[1]-cb))
  // 映像を幕ごとに切らず、面に沿って続ける。
  const a=Math.abs(s1-s0)>Math.abs(t1-t0)?[s0,s1]:[t0,t1],d=[f.ring,f.ring?.72:1,0]
  film.face(d,[[f.p[0],f.y0,f.p[1]],[f.q[0],f.y0,f.q[1]],[f.q[0],f.y1,f.q[1]],[f.p[0],f.y1,f.p[1]]],[[a[0],f.y0],[a[1],f.y0],[a[1],f.y1],[a[0],f.y1]])
  b.rod([.1,.1,.105],[f.p[0],f.y1,f.p[1]],[f.q[0],f.y1,f.q[1]],.013,.013,5)
  for(const m of [f.p,f.q])b.rod([.08,.08,.085],[m[0],f.y1,m[1]],[m[0],5.42,m[1]],.0035,.0035,4,false)
 }
 // 風除室1。灰色の壁、床見切り、天井の円い灯四つ、角に寄せて布を掛けた預かり品。
 const r1=[[-38.55,16.62],[-36.9,18.24],[-38.49,19.86],[-40.16,18.22]]
 b.floor([.44,.42,.385],r1,Y+.003);b.floor([.33,.335,.34],r1,2.28)
 b.portal([.3,.305,.31],r1[1],r1[2],Y,2.28,.35,1.98,Y+2.05,.03);b.wall([.3,.305,.31],r1[2],r1[3],Y,2.28);b.wall([.3,.305,.31],r1[3],r1[0],Y,2.28)
 b.portal([.3,.305,.31],r1[0],r1[1],Y,2.28,.42,1.72,Y+2.12,.03)
 for(const [i,j] of [[2,3],[3,0]])b.wall(wood,r1[i].map((v,n)=>v+(n?-.02:.02)),r1[j].map((v,n)=>v+(n?0:.03)),Y,Y+.075)
 for(const [x,z] of [[-38.9,17.6],[-38.2,18.3],[-39.2,18.5],[-38.5,19.1]])b.as(glow,()=>b.rod([1.75,1.62,1.35],[x,2.272,z],[x,2.264,z],.05,.05,14))
 // 会期映像1分50秒。灰色の布で覆った品と、端からのぞく水色の柄。中身は写っていない。
 {
  const cloth=(t,k)=>{const a=k/48*2*pi,u=Math.cos(a),v=Math.sin(a),box=1/Math.pow(Math.abs(u)**3.2+Math.abs(v)**3.2,1/3.2),side=t<.72,q=side?t/.72:(t-.72)/.28,r=(side?1-.2*q**1.5:.8*(1-q))*box*(1+.06*(1-t)*Math.sin(9*a+2*Math.sin(3*a))),f=.43*u*r,e=.27*v*r,h=(side?.6*q**.92:.6+.05*Math.sin(q*pi/2))*(1+.24*u*r+.03*Math.sin(5*a)*t);return [-39.53+(f-e)*Math.SQRT1_2,Y+h,18.02+(-f-e)*Math.SQRT1_2]}
  for(let j=0;j<9;j++)for(let k=0;k<48;k++)b.face([.36,.35,.335],[cloth(j/9,k),cloth(j/9,k+1),cloth((j+1)/9,k+1),cloth((j+1)/9,k)])
  b.rod([.12,.42,.55],[-39.36,Y+.66,17.87],[-39.17,Y+.79,17.74],.02,.02,10);b.ball([.12,.42,.55],-39.17,Y+.79,17.74,.024,.024,.024,8)
 }
 // 抱きと開いた扉
 for(const [p,q] of [[[-38.245,16.915],[-37.66,16.77]],[[-37.325,17.835],[-36.745,17.69]]])b.wall(wall,p,q,Y,Y+2.12)
 b.face(wall,[[-38.245,Y+2.12,16.915],[-37.66,Y+2.12,16.77],[-36.745,Y+2.12,17.69],[-37.325,Y+2.12,17.835]])
 b.face([.09,.09,.095],[[-38.245,Y+.004,16.915],[-37.66,Y+.004,16.77],[-36.745,Y+.004,17.69],[-37.325,Y+.004,17.835]])
 for(const [h,d] of [[[-38.28,19.83],[.45,.55]],[[-37.13,18.66],[.6,.4]]]){const l=Math.hypot(...d);b.wall([.2,.205,.21],h,[h[0]+d[0]/l*.76,h[1]+d[1]/l*.76],.03,2.08,.045);b.as(metal,()=>b.rod(steel,[h[0]+d[0]/l*.68,.9,h[1]+d[1]/l*.68],[h[0]+d[0]/l*.68,1.12,h[1]+d[1]/l*.68],.016))}
 // 風除室2。黒い前室の赤い表示灯と、一枚の外開き戸。
 const r2=[[-27.02,11.86],[-25.38,13.48],[-26.17,14.32],[-26.45,14.0],[-27.2,14.72],[-28.62,13.24]]
 b.floor([.2,.195,.19],r2,Y+.003);b.floor([.1,.1,.105],r2,2.3)
 for(const [i,j] of [[0,1],[2,3],[3,4],[5,0]])b.wall([.09,.092,.098],r2[i],r2[j],Y,2.3)
 b.portal([.09,.092,.098],r2[5],r2[4],Y,2.3,.31,1.6,Y+2.12);b.portal([.42,.43,.435],r2[1],r2[2],Y,2.3,.08,1.05,Y+2.06,.04)
 b.wall([.4,.41,.415],[-26.12,14.27],[-25.42,14.98],.03,2.1,.045)
 b.slab([.07,.07,.075],-25.86,1.15,13.02,.05,.42,.26,-pi/4+pi/2);b.as(glow,()=>b.rod([1.5,.07,.06],[-25.89,1.38,13.05],[-25.93,1.38,13.09],.052,.052,14))
 for(const [x,z] of [[-27.1,12.9],[-26.5,13.4]])b.as(glow,()=>b.rod([1.2,1.05,.8],[x,2.29,z],[x,2.284,z],.045,.045,14))
 for(const [p,q] of [[[-28.41,13.46],[-28.31,13.71]],[[-27.5,14.4],[-27.39,14.62]]])b.wall(wall,p,q,Y,Y+2.12)
 b.face([.1,.1,.105],[[-28.41,Y+.004,13.46],[-28.31,Y+.004,13.71],[-27.39,Y+.004,14.62],[-27.5,Y+.004,14.4]]);b.face(wall,[[-28.41,Y+2.12,13.46],[-28.31,Y+2.12,13.71],[-27.39,Y+2.12,14.62],[-27.5,Y+2.12,14.4]])
 // 軒下。右の機械室の壁と角の白い柱
 b.floor([.6,.52,.43],[[-25.4,13.42],[-25.02,13.06],[-23.68,14.42],[-24.78,15.62],[-26.17,14.32]],.022);b.wall([.5,.51,.515],[-26.17,14.34],[-24.72,15.7],0,2.35);b.wall([.5,.51,.515],[-24.72,15.66],[-23.72,14.62],0,2.35)
 b.slab([.8,.805,.81],-23.78,0,14.5,.16,2.35,.16,pi/4)
}

function windowSpace(b,prints,seats){
 const Y=windowRoom.y,wall=[.034,.036,.04],top=4.5
 b.inCell(windowRoom,()=>{
  const l=-2.2,r=2.2,back=-1.98,front=2.44
  b.floor([.2,.195,.19],[[l,back],[r,back],[r,front],[l,front]],Y);b.floor(wall,[[l,back],[r,back],[r,front],[l,front]],top)
  b.wall(wall,[l,back],[r,back],Y,top);b.wall(wall,[r,front],[r,back],Y,top);b.portal(wall,[l,back],[l,front],Y,top,2.585,3.9,Y+2.08)
  // 出入口の抱きと、開いた二枚戸
  for(const e of [.605,1.92])b.wall([.12,.122,.128],[l,e],[-2.5,e],Y,Y+2.08)
  b.face([.12,.122,.128],[[l,Y+2.08,.605],[-2.5,Y+2.08,.605],[-2.5,Y+2.08,1.92],[l,Y+2.08,1.92]]);b.face([.24,.235,.225],[[l,Y+.001,.605],[-2.52,Y+.001,.605],[-2.52,Y+.001,1.92],[l,Y+.001,1.92]])
  for(const [e,s] of [[.6,-1],[1.925,1]])b.wall([.36,.365,.37],[-2.52,e],[-3.17,e+s*.07],.03,2.12,.045)
  // 4mを超える映像面の黒い縁と背面の箱
  b.box([.012,.012,.014],0,Y+.2,back+.07,4.28,4.2,.14)
  // 天井の細い照明レールと小型の灯
  for(const e of [-.9,.9]){b.box(ink,0,top-.05,e,4.1,.035,.035);for(const f of [-1.5,-.5,.5,1.5]){b.rod(ink,[f,top-.05,e],[f,top-.2,e-.05],.035,.04,10);b.as(glow,()=>b.rod([.62,.55,.42],[f,top-.2,e-.05],[f,top-.205,e-.0516],.03,.03,10))}}
  for(const f of [-1.96,1.96])b.box(ink,f,3.6,back+.2,.26,.44,.26)
  // 窓際から三列の低い木の腰掛け。扉側は前列まで続く通路として空ける。2025年6月25日の着席の列、寸法は座高から推定。
  for(const e of [-.05,.78,1.6])for(const f of [1.35,.05]){
   b.box([.5,.42,.33],f,Y,e,1.16,.3,.34);seats.push([f,e,.58,.17])
  }
 })
}

const plinth=(b,w)=>{
 // 菌糸パネルを張った台。側面は中ほどが膨らむ。
 const e0=-1.16,depth=.7,y=t=>.02+.79*t,out=t=>.075*Math.sin(Math.min(1,t*1.06)*pi*.86)
 const rim=t=>[[-w/2-out(t),e0],[w/2+out(t),e0],[w/2+out(t),e0+depth+out(t)],[-w/2-out(t),e0+depth+out(t)]]
 for(let i=0;i<12;i++){const a=rim(i/12),c=rim((i+1)/12);for(let j=0;j<4;j++){const m=(j+1)%4;b.as(-6,()=>b.face(cream,[[a[j][0],y(i/12),a[j][1]],[a[m][0],y(i/12),a[m][1]],[c[m][0],y((i+1)/12),c[m][1]],[c[j][0],y((i+1)/12),c[j][1]]]))}}
 const t=rim(1);b.as(-6,()=>b.face([.83,.8,.71],t.map(([f,e])=>[f,.81,e])))
}
function blackBox(b,prints,name){
 const w=1.2,back=-1.2,front=1.24,c=[.047,.05,.06]
 b.wall(c,[-w,back],[w,back],.02,2.21);b.wall(c,[-w,front],[-w,back],.02,2.21);b.wall(c,[w,back],[w,front],.02,2.21)
 b.floor([.47,.47,.465],[[-w,back],[w,back],[w,front],[-w,front]],.035)
 const [l,d,r,t]=prints['循環図'];b.face([1,1,1],[[-w,2.2,front],[w,2.2,front],[w,2.2,back],[-w,2.2,back]],[[l,d],[r,d],[r,t],[l,t]])
 b.as(glow,()=>b.rod([1.75,1.66,1.48],[0,2.19,.02],[0,2.183,.02],.13,.13,24))
}
const vase=[[0,0],[.075,0],[.088,.012],[.086,.03],[.068,.052],[.083,.075],[.112,.17],[.13,.26],[.131,.31],[.112,.352],[.086,.372],[.085,.4],[.09,.42]]
function flowerJars(b,glass,prints){
 b.inCell(jars,()=>glass.inCell(jars,()=>{
  blackBox(b,prints);plinth(b,1.62)
  // 黒枠のガラスケース。奥の面に甕が映り、上に細い灯。
  const y=.812,w=1.36,h=.62,e=-.82,d=.44
  b.box(ink,0,y,e,w,.03,d)
  for(const f of [-w/2,w/2])for(const q of [-d/2,d/2])b.box(ink,f,y,e+q,.022,h,.022)
  for(const q of [-d/2,d/2])b.box(ink,0,y+h-.02,e+q,w,.022,.022);for(const f of [-w/2,w/2])b.box(ink,f,y+h-.02,e,.022,.022,d)
  b.box(ink,0,y+.02,e-d/2+.006,w-.02,h-.04,.006)
  b.as(glow,()=>b.box([1.5,1.55,1.6],0,y+h-.045,e+.04,w-.1,.014,.03))
  for(const f of [-w/2,w/2])glass.wall([.2,.24,.25],[f,e-d/2],[f,e+d/2],y,y+h)
  glass.wall([.16,.2,.21],[-w/2,e+d/2],[w/2,e+d/2],y,y+h);glass.face([.16,.2,.21],[[-w/2,y+h,e-d/2],[w/2,y+h,e-d/2],[w/2,y+h,e+d/2],[-w/2,y+h,e+d/2]])
  let seed=11;const r=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
  // 向かって左から、咲いた花、糸状菌、褐変、黒い土へ。向かって左は +f。
  const stage=[
   {top:.345,n:210,p:[[.72,.17,.26],[.86,.42,.5],[.78,.62,.3],[.62,.18,.34],[.86,.8,.72]],base:[.8,.85,.88],soil:[.42,.2,.1]},
   {top:.25,n:150,p:[[.7,.2,.24],[.85,.79,.7],[.63,.33,.2],[.8,.55,.4],[.45,.22,.15]],base:[.74,.65,.45],soil:[.38,.17,.07]},
   {top:.21,n:120,p:[[.76,.7,.6],[.52,.31,.16],[.68,.44,.2],[.36,.2,.12],[.86,.84,.77]],base:[.72,.6,.38],soil:[.3,.12,.05]},
   {top:.175,n:90,p:[[.17,.12,.09],[.31,.21,.14],[.62,.45,.36],[.12,.1,.09],[.24,.17,.12]],base:[.5,.34,.18],soil:[.09,.06,.045]}]
  stage.forEach((s,i)=>{
   const x=(1.5-i)*.315,Y=y+.032
   glass.lathe([.4,.47,.48],x,Y,e,vase.map(([a,c])=>[a*1.05,c*1.08]),28)
   b.lathe(s.base,x,Y+.004,e,[[0,.003],[.075,.004],[.083,.024],[.066,.05]],20);b.lathe(s.soil,x,Y,e,[[.066,.055],[.085,.085],[.1,.118],[0,.122]],20)
   for(let n=0;n<s.n;n++){
    const t=r(),q=r()*2*pi,Rr=(.1+.03*t)*Math.sqrt(r()),h=.118+(s.top-.118)*t,c=s.p[Math.floor(r()*5)],a=r()*6.3,l=.013+.021*r(),m=.55+.5*r()
    const cx=x+Rr*Math.cos(q),cz=e+Rr*Math.sin(q),u=[Math.cos(a)*l,.35*l*(r()-.2),Math.sin(a)*l],v=[-Math.sin(a)*l*.5,l*(.5+r()*.8),Math.cos(a)*l*.5]
    b.face(c.map(k=>k*m*1.35),[[cx,Y+h,cz],[cx+u[0]*.36+v[0]*.7,Y+h+u[1]*.5+v[1]*.7,cz+u[2]*.36+v[2]*.7],[cx+u[0]*.3+v[0]*1.3,Y+h+u[1]*.4+v[1]*1.3,cz+u[2]*.3+v[2]*1.3],[cx+v[0]*1.8,Y+h+v[1]*1.7,cz+v[2]*1.8],[cx-u[0]*.3+v[0]*1.3,Y+h-u[1]*.4+v[1]*1.3,cz-u[2]*.3+v[2]*1.3],[cx-u[0]*.36+v[0]*.7,Y+h-u[1]*.5+v[1]*.7,cz-u[2]*.36+v[2]*.7]])
   }
   if(i===0)for(let n=0;n<13;n++){const q=r()*6.28,z=.06+.05*r();b.rod([.36,.42,.2],[x+z*.6*Math.cos(q),Y+.12,e+z*.6*Math.sin(q)],[x+z*Math.cos(q),Y+.28+.08*r(),e+z*Math.sin(q)],.0024,.0018,4,false)}
  })
 }))
}
function digestCell(b,prints){
 b.inCell(digest,()=>{
  blackBox(b,prints);plinth(b,1.62)
  // 傾いたステンレス板。四つの丸窓は左から新しい順。
  const w=1.42,h=.66,y=.812,e=-.66,lean=.17
  const q=(f,t,o=0)=>[f,y+.01+t*h*Math.cos(lean)+o*Math.sin(lean),e-t*h*Math.sin(lean)+o*Math.cos(lean)]
  b.as(metal,()=>{b.face([.74,.75,.755],[q(w/2,0),q(-w/2,0),q(-w/2,1),q(w/2,1)]);for(const f of [-w/2,w/2])b.face([.6,.61,.62],[q(f,0),q(f,1),q(f,1,-.03),q(f,0,-.03)]);b.face([.8,.81,.815],[q(-w/2,1),q(w/2,1),q(w/2,1,-.03),q(-w/2,1,-.03)])})
  b.face(ink,[q(w/2,0,-.03),q(-w/2,0,-.03),q(-w/2,1,-.03),q(w/2,1,-.03)])
  for(let i=0;i<4;i++){
   const x=(1.5-i)*.325,R=.127,[l,d,r,t]=prints['分解'+i],n=36
   const m=(k,s,o)=>q(x-s*R*Math.cos(k*2*pi/n),.5+s*R*Math.sin(k*2*pi/n)/h,o)
   for(let k=0;k<n;k++){
    const uv=j=>[(l+r)/2+(r-l)*.48*Math.cos(j*2*pi/n),(d+t)/2+(t-d)*.48*Math.sin(j*2*pi/n)]
    b.as(glow,()=>b.face([1.18,1.18,1.18],[q(x,.5,.003),m(k,1,.003),m(k+1,1,.003)],[[(l+r)/2,(d+t)/2],uv(k),uv(k+1)]))
    b.face([.05,.05,.055],[m(k,1,.004),m(k,1.045,.004),m(k+1,1.045,.004),m(k+1,1,.004)])
   }
  }
 })
}
function synapseCell(b,prints){
 b.inCell(synapse,()=>{
  const w=.95,d=1.16,P=prints,plain=[[-w,'東壁',1],[w,'西壁',-1]]
  // 図の左（-a 側）に映像面。f の正負は箱の軸による。
  for(const [f,name,n] of plain){b.panel(P[name],f,0,[n,0],d*2,.04,2.19);b.wall([.8,.805,.81],[f+n*-.012,-d],[f+n*-.012,d],.03,2.2)}
  const [l,m,r,t]=P['天井'];b.face([1,1,1],[[-w,2.19,d],[w,2.19,d],[w,2.19,-d],[-w,2.19,-d]],[[l,m],[r,m],[r,t],[l,t]])
  const [a,c,e,g]=P['床'];b.face([1,1,1],[[-w,.036,d],[w,.036,d],[w,.036,-d],[-w,.036,-d]],[[a,c],[e,c],[e,g],[a,g]])
  b.box([.86,.86,.85],w-.035,.62,.12,.07,1.22,.76)
  b.as(glow,()=>b.panel(P['映像'],w-.0725,.12,[-1,0],.6,.7,1.74,[1.05,1.05,1.05]))
  for(const q of [-.62,.62])b.as(glow,()=>b.rod([1.35,1.32,1.24],[0,2.186,q],[0,2.18,q],.055,.055,16))
 })
}
function lifeFigure(b,x,y,z,R){
 // 海洋堂の銀色のいのち球。正面の人、花、葉、鳥の翼、獣、魚を球の殻に沿わせ、間を抜く。
 const S=[.72,.75,.78]
 let seed=77;const r=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const on=(lon,lat,k=1)=>[x+R*k*Math.cos(lat)*Math.sin(lon),y+R*k*Math.sin(lat),z+R*k*Math.cos(lat)*Math.cos(lon)]
 // 節で折れた管に見えないよう、点の間を曲線でつなぐ。cut は区間の分割数。
 const limb=(pts,r0,r1,cut=2,n=7)=>{
  const P=i=>pts[Math.max(0,Math.min(pts.length-1,i))],m=(pts.length-1)*cut,at=k=>{const i=Math.min(pts.length-2,Math.floor(k/cut)),t=k/cut-i,[p,q,u,v]=[P(i-1),P(i),P(i+1),P(i+2)];return q.map((_,c)=>.5*(2*q[c]+(u[c]-p[c])*t+(2*p[c]-5*q[c]+4*u[c]-v[c])*t*t+(3*q[c]-p[c]-3*u[c]+v[c])*t*t*t))}
  for(let k=0;k<m;k++)b.rod(S,on(...at(k)),on(...at(k+1)),r0+(r1-r0)*k/m,r0+(r1-r0)*(k+1)/m,n,k===0||k===m-1)
 }
 b.as(-9,()=>{
  // 人: 頭、胴、広げた腕、後ろへ流れる脚と髪
  b.ball(S,...on(-.13,.63,1.0),R*.082,R*.104,R*.085,16);limb([[-.14,.55,1],[-.16,.42,1.02]],R*.036,R*.042,3,12)
  // 胴は肩・胸・腰のふくらみを重ね、間を細くする。
  b.ball(S,...on(-.17,.3,1.0),R*.125,R*.12,R*.085,16);b.ball(S,...on(-.225,.27,1.07),R*.045,R*.045,R*.042,12);b.ball(S,...on(-.115,.27,1.07),R*.045,R*.045,R*.042,12)
  limb([[-.17,.32,1],[-.18,.14,1.02],[-.15,-.06,1.02]],R*.098,R*.09,4,14);b.ball(S,...on(-.145,-.1,1.0),R*.125,R*.115,R*.09,16)
  limb([[-.26,.36,1.02],[-.42,.48,1.06],[-.52,.7,1.03],[-.5,.92,.99]],R*.043,R*.02,4,12);limb([[-.07,.36,1.02],[.14,.42,1.06],[.36,.56,1.04],[.52,.72,1.0]],R*.043,R*.02,4,12)
  limb([[-.19,-.12,1.01],[-.26,-.4,1.05],[-.2,-.72,1.0],[-.02,-.95,.96]],R*.074,R*.026,5,12);limb([[-.09,-.12,1.01],[.0,-.38,1.07],[.16,-.66,1.02],[.34,-.82,.98]],R*.074,R*.026,5,12)
  for(let i=0;i<9;i++)limb([[-.12,.56,1],[.1,.62+i*.018,1.03],[.34,.55+i*.034,1.02],[.56,.62+i*.03,1.0]],R*.022,R*.005)
  // 花
  for(let i=0;i<14;i++){const t=i*2*pi/14,c=on(.42,-.18,1.03),q=on(.42+.24*Math.cos(t),-.18+.24*Math.sin(t),1.05);b.rod(S,c,q,R*.012,R*.034,5)}
  b.ball(S,...on(.42,-.18,1.06),R*.06,R*.06,R*.06,8)
  // 裏と側面へ巡る大きな枝状の体。鯨、亀、象、獣の胴を太さで分ける。
  const beasts=[[1.25,.35,.17],[2.0,-.3,.2],[2.75,.3,.2],[3.6,-.25,.19],[4.35,.35,.16],[5.05,-.35,.18],[5.5,.2,.12],[.95,-.62,.13],[1.7,.85,.12],[3.2,.9,.12]]
  for(const [lon,lat,s] of beasts){
   const c=on(lon,lat,.97);b.ball(S,c[0],c[1],c[2],R*s,R*s*.72,R*s,10);limb([[lon-.1,lat,.99],[lon-.32,lat+.2,1.0],[lon-.5,lat+.16,.99]],R*s*.45,R*.03)
   for(const q of [-.2,.16])limb([[lon+q*.6,lat-.12,.98],[lon+q,lat-.36,1.0],[lon+q*1.2,lat-.56,.98]],R*.045,R*.02);limb([[lon+.12,lat,.98],[lon+.42,lat-.08,1.0],[lon+.7,lat+.12,.98]],R*.05,R*.008)
  }
  // 翼と葉
  for(const [lon,lat,g] of [[.98,.62,1],[-1.1,.55,-1],[2.4,.72,1],[4.0,.7,-1]])for(let i=0;i<9;i++)limb([[lon,lat,1],[lon+g*(.16+.05*i),lat+.26-.075*i,1.04]],R*.03,R*.01)
  b.ball([.2,.21,.23],x,y,z,R*.8,R*.8,R*.8,18)
  // 実写で人の周りを埋める、花びらの細い小花
  for(const [lon,lat,q] of [[-.62,.12,.15],[.62,.2,.13],[.16,.86,.12],[-.55,-.42,.13],[.78,-.5,.14],[-1.25,-.1,.15],[1.5,-.05,.14],[2.35,.1,.15],[3.15,.35,.14],[3.95,.0,.15],[4.7,-.1,.14],[5.3,-.75,.13],[2.6,-.75,.14]]){
   const c=on(lon,lat,1.02),k=Math.cos(lat);b.ball(S,...on(lon,lat,1.05),R*q*.24,R*q*.24,R*q*.24,7)
   for(let i=0;i<13;i++){const t=i*2*pi/13,at=(l,d,h)=>on(lon+l*Math.cos(t+d)/k,lat+l*Math.sin(t+d),h);b.face(S,[c,at(q*.62,.2,1.07),at(q,0,1.05),at(q*.62,-.2,1.07)])}
  }
  for(let i=0;i<620;i++){
   const lon=r()*6.283,lat=Math.asin(r()*1.9-.95),s=.05+.06*r(),t=r()*6.3
   if(Math.abs(lon+.16-(lon>3.2?6.283:0))<.26&&lat<.6&&lat>-.7)continue
   const k=.93+.06*r(),c=on(lon,lat,k),u=on(lon+s*Math.cos(t),lat+s*Math.sin(t),k+.03),v=on(lon+s*.4*Math.cos(t+1.3),lat+s*.4*Math.sin(t+1.3),k+.05),w=on(lon+s*.4*Math.cos(t-1.3),lat+s*.4*Math.sin(t-1.3),k+.05)
   b.face(S,[c,v,u,w])
  }
 })
}
function creationCell(b,glass,prints){
 b.inCell(creation,()=>glass.inCell(creation,()=>{
  const w=1.0,d=1.17,c=[.04,.041,.045]
  b.wall(c,[-w,-d],[-w,d],.03,2.2);b.wall(c,[w,-d],[w,d],.03,2.2);b.floor([.07,.072,.076],[[-w,-d],[w,-d],[w,d],[-w,d]],2.2);b.floor([.5,.5,.49],[[-w,-d],[w,-d],[w,d],[-w,d]],.035)
  const p=(name,e,y0,y1,wide,t=.03)=>{const x=w-.004;b.box([.05,.05,.055],x-t/2,y0,e,t,y1-y0,wide);b.panel(prints[name],x-t-.002,e,[-1,0],wide,y0,y1)}
  // 正面から見た左右を合わせる。f=+w の壁を見るとき、右手は -e。
  p('創造の源',.0,1.79,2.1,.76,.02)
  p('原画1',.79,1.09,1.74,.46);p('原画2',.22,1.09,1.74,.46);p('原画3',-.55,1.07,1.74,.66)
  for(let i=0;i<5;i++)p('原画'+(4+i),.88-i*.44,.66,.98,.24)
  // 鏡張りのケースと銀の球
  b.box(ink,-w+.36,.035,0,.66,.82,.9);b.box(ink,-w+.36,1.62,0,.66,.03,.9);b.as(metal,()=>b.face([.34,.38,.42],[[-w+.045,.87,-.44],[-w+.045,.87,.44],[-w+.045,1.6,.44],[-w+.045,1.6,-.44]]))
  for(const e of [-.44,.44])for(const f of [-w+.045,-w+.68])b.box(ink,f,.855,e,.02,.77,.02)
  glass.wall([.2,.25,.27],[-w+.69,-.44],[-w+.69,.44],.86,1.62);for(const e of [-.45,.45])glass.wall([.2,.25,.27],[-w+.03,e],[-w+.69,e],.86,1.62)
  b.as(metal,()=>b.rod([.6,.62,.64],[-w+.37,.857,0],[-w+.37,.99,0],.11,.05,18));b.as(glow,()=>b.box([1.6,1.62,1.6],-w+.37,1.6,0,.34,.012,.5))
  b.inCell({c:placeIn(creation,-w+.37,0),e:creation.f,f:creation.e},()=>lifeFigure(b,0,1.235,0,.245))
  for(const e of [-.5,.5])b.as(glow,()=>b.rod([1.5,1.42,1.22],[.25,2.195,e],[.25,2.188,e],.05,.05,14))
 }))
}
const table=(b,x,z,w,d,t=0)=>{
 const q=(a,c)=>[x+a*Math.cos(t)-c*Math.sin(t),z+a*Math.sin(t)+c*Math.cos(t)]
 b.as(metal,()=>b.slab([.62,.65,.67],x,.68,z,w,.028,d,t));b.slab([.05,.05,.055],x,.665,z,w+.02,.02,d+.02,t)
 for(const a of [-w/2+.09,w/2-.09])for(const c of [-d/2+.06,d/2-.06]){const m=q(a,c);b.rod([.06,.06,.065],[m[0],0,m[1]],[m[0],.67,m[1]],.014,.014,6)}
}
function outdoor(b,glass,prints){
 // 宇宙の窓の看板と、出入口へ導く白い鎖の列。2025年6月25日の写真、二本目から先の位置は推定。
 b.inCell(windowRoom,()=>{
  b.rod([.09,.09,.1],[-2.6,0,2.93],[-2.6,1.44,2.93],.013,.013,8);b.box([.1,.1,.11],-2.6,0,2.93,.3,.045,.3);b.box([.8,.81,.82],-2.6,1.11,2.95,.32,.33,.012);b.panel(prints['窓の看板'],-2.6,2.958,[0,1],.31,1.115,1.435)
  const stand=[[-2.5,3.16],[-3.45,3.36],[-4.35,3.3]]
  for(const [f,e] of stand){b.rod([.83,.84,.85],[f,.05,e],[f,1.0,e],.024,.024,10);b.lathe([.78,.785,.79],f,0,e,[[0,.055],[.05,.052],[.15,.02],[.16,0]],18)}
  for(let i=1;i<stand.length;i++)for(let k=0;k<18;k++){const p=t=>[stand[i-1][0]+(stand[i][0]-stand[i-1][0])*t,.95-.29*Math.sin(t*pi),stand[i-1][1]+(stand[i][1]-stand[i-1][1])*t];b.rod([.82,.83,.84],p((k+.12)/18),p((k+.88)/18),k%2?.011:.007,k%2?.011:.007,5)}
 })
 // ANIMA!の待機列。支柱、重し、白い鎖と、傾斜路の両端の白い立ち上がり（図面では高さ5cm）。
 const white=[.83,.84,.85],hang=(p,q,y,sag)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(8,Math.round(l/.075)),at=t=>[p[0]+(q[0]-p[0])*t,y-sag*Math.sin(t*pi),p[1]+(q[1]-p[1])*t];for(let k=0;k<n;k++)b.rod([.82,.83,.84],at((k+.12)/n),at((k+.88)/n),k%2?.011:.007,k%2?.011:.007,5)}
 for(const [x,z] of queue.outer){b.rod(white,[x,.05,z],[x,.92,z],.021,.021,10);b.lathe([.23,.24,.25],x,0,z,[[0,.118],[.045,.125],[.055,.108],[.095,.1],[.1,0]],18)}
 for(const [x,z] of queue.inner)b.rod(white,[x,0,z],[x,.92,z],.021,.021,10)
 for(const r of [queue.outer,queue.inner])for(let i=1;i<r.length;i++)hang(r[i-1],r[i],.89,.2)
 for(const [p,q] of queue.canopy)hang(p,q,.92,.27)
 for(const [p,q] of queue.curbs){const t=Math.atan2(q[1]-p[1],q[0]-p[0]);b.slab([.78,.785,.78],(p[0]+q[0])/2,0,(p[1]+q[1])/2,Math.hypot(q[0]-p[0],q[1]-p[1]),.05,.03,t)}
 // 南通り寄りの物販テント。紺の屋根、白い柱、透明の幕、折り畳み机とロープ。会期映像15分00秒。
 const [x,z]=shop.c,W=shop.w,D=shop.d,navy=[.16,.175,.245]
 for(const a of [-W,W])for(const c of [-D,D])b.rod([.7,.71,.72],[x+a,0,z+c],[x+a,2.35,z+c],.032,.032,8)
 const eave=[[-W-.05,-D-.05],[W+.05,-D-.05],[W+.05,D+.05],[-W-.05,D+.05]].map(([a,c])=>[x+a,z+c])
 for(let i=0;i<4;i++){const p=eave[i],q=eave[(i+1)%4];b.face(navy,[[p[0],2.42,p[1]],[q[0],2.42,q[1]],[x,3.35,z]]);b.wall(navy.map(v=>v*.85),p,q,2.14,2.42);b.rod([.66,.67,.68],[p[0],2.38,p[1]],[q[0],2.38,q[1]],.018,.018,6);b.rod([.66,.67,.68],[p[0],2.4,p[1]],[x,3.3,z],.014,.014,6)}
 glass.wall([.42,.45,.47],eave[1],eave[2],.05,2.16);glass.wall([.42,.45,.47],eave[2],eave[3],.05,2.16)
 b.box([.05,.05,.06],x+W-.32,0,z-.1,.42,1.72,2.5);for(let i=0;i<4;i++)b.box([.12,.12,.13],x+W-.335,.42+i*.38,z-.1,.43,.02,2.44)
 table(b,x-W+.42,z+.35,.52,1.8);table(b,x-.1,z+D-.42,1.8,.52)
 for(const [a,c] of [[-W-.55,-1],[-W-.55,.6],[-W-.55,1.9]]){b.rod([.74,.745,.75],[x+a,0,z+c],[x+a,.88,z+c],.016,.016,8);b.lathe([.7,.705,.71],x+a,0,z+c,[[0,.03],[.13,.026],[.15,0]],16)}
 for(const c of [-1,.6]){const n=c<0?1.6:1.3;for(let i=0;i<8;i++){const s=i/8,t=(i+1)/8,h=u=>.84-.24*Math.sin(u*pi);b.rod([.8,.8,.79],[x-W-.55,h(s),z+c+n*s],[x-W-.55,h(t),z+c+n*t],.013,.013,5,false)}}
 // 劇場の北壁に沿うベンチ2台と屋外消火栓。平面図の位置と会期映像15分10秒の形。
 for(const a of [-15.87,-9.7]){b.box([.6,.61,.62],a,.39,26.17,2.3,.055,.4);b.box([.52,.53,.54],a,.33,26.17,2.2,.06,.3);for(const d of [-.92,.92])b.box([.5,.51,.52],a+d,0,26.17,.07,.34,.32)}
 b.box([.62,.625,.61],-6.66,.06,26.02,1.02,1.52,.36);b.box([.5,.505,.495],-6.66,0,26.02,1.12,.07,.44);b.box([.57,.575,.56],-6.66,1.58,26.02,1.08,.03,.42)
 b.box([.4,.405,.4],-6.66,1.21,26.202,.96,.012,.004);b.rod([.55,.05,.06],[-6.66,1.4,26.2],[-6.66,1.4,26.25],.055,.04,14);b.panel(prints['消火栓'],-6.66,26.206,[0,1],.36,.86,1.1);b.rod([.35,.355,.35],[-6.24,.8,26.2],[-6.24,.95,26.2],.012,.012,6)
 // 南通りと館の境の手すり。上端の一本と細い支柱だけ。2025年4月と6月25日の写真、位置は平面図。
 for(const line of rails){
  const curve=new T.CatmullRomCurve3(line.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),length=curve.getLength(),n=Math.round(length/1.28),m=n*3,at=curve.getSpacedPoints(m)
  for(let i=0;i<m;i++)b.as(metal,()=>b.rod([.66,.67,.68],[at[i].x,.9,at[i].z],[at[i+1].x,.9,at[i+1].z],.019,.019,7,false))
  for(let i=0;i<=n;i++){const q=at[i*3];b.as(metal,()=>b.rod([.62,.63,.64],[q.x,0,q.z],[q.x,.9,q.z],.017,.017,7,false))}
 }
 // 公式スタンプの机。位置は公式館内図の9番。
 b.inCell(stampCell,()=>{table(b,.62,0,.52,1.05);b.box([.24,.25,.27],.62,.71,.1,.16,.055,.16);b.rod([.3,.05,.06],[.62,.765,.1],[.62,.83,.1],.028,.022,10)})
}
function visible(camera,mesh,limit){
 const s=mesh.geometry.boundingSphere,dx=camera.position.x-s.center.x,dy=camera.position.y-s.center.y,dz=camera.position.z-s.center.z
 mesh.visible=dx*dx+dy*dy+dz*dz<limit*limit
}
export function buildRooms(meshes,light,renderer,mobile){
 const prints=hallPrints(mobile),R=prints.rect,seats=[]
 const solid=batch(),yardParts=batch(),glass=batch(),film=batch()
 theatreRoom(solid,glass,R);animaRoom(solid,film,R);windowSpace(solid,R,seats)
 flowerJars(yardParts,glass,R);digestCell(yardParts,R);synapseCell(yardParts,R);creationCell(yardParts,glass,R);outdoor(yardParts,glass,R)
 // 宇宙の窓の一枚面。縦の目地で三つに分かれる。
 glass.inCell(windowRoom,()=>{
  for(const [l,r] of [[-2.19,-.74],[-.735,.735],[.74,2.19]])glass.face([.05,.062,.075],[[l,.2,2.5],[r,.2,2.5],[r,4.22,2.5],[l,4.22,2.5]],[[-4,0],[-4,0],[-4,1],[-4,1]])
 })
 const shared={show:{value:-1},mood:{value:new T.Vector3(1,0,0)},printA:{value:prints.textures[0]},printB:{value:prints.textures[1]}}
 for(const [key,name] of [['cave','線画'],['steps','足跡'],['globe','球の投影'],['logo','題字'],['mask0','面0']])shared[key]={value:new T.Vector4(...prints.raw[name])}
 const clock=clockPanel()
 const opaque=opaqueMaterial(light,shared),parts=[]
 parts.push(solid.mesh(opaque,'館内'),yardParts.mesh(opaqueMaterial(light,shared),'屋外の展示'),film.mesh(filmMaterial(light,shared),'透過幕の映像',4),glass.mesh(glassMaterial(light),'ガラス',6))
 const [wa,wb]=placeIn(windowRoom,0,-1.825),panel=batch()
 {const n=windowRoom.e,r=[n[1],-n[0]],s=2.03,q=k=>[wa+r[0]*k,wb+r[1]*k],[p0,p1]=q(-s),[p2,p3]=q(s);panel.face([1,1,1],[[p0,.33,p1],[p2,.33,p3],[p2,4.39,p3],[p0,4.39,p1]],[[0,0],[1,0],[1,1],[0,1]])}
 const screen=panel.mesh(screenMaterial(light,shared,clock.texture,new T.Vector4(...prints.raw['太陽題']),prints.textures[2],['海の題','繊毛の細胞','卵の題','胚'].map(k=>new T.Vector4(...prints.window[k]))),'宇宙の窓の映像面');parts.push(screen)
 // ゴーグルを着けた席だけに現れる水のかたまり。
 const water=new T.Mesh(new T.SphereGeometry(1.12,mobile?40:72,mobile?26:48),gogglesMaterial(light)),centre=world(theatre.c[0],1.72,theatre.c[1])
 water.position.set(...centre);water.name='X06 ゴーグル内の水';water.userData.group=68;water.renderOrder=5;water.visible=false;parts.push(water)
 const vision=goggles(light,mobile);parts.push(...vision.parts)
 meshes.push(...parts)
 const state={anima:null,theatre:null,still:0,water:0,last:null,x:0,z:0}
 const blocks=[{s:jars,r:[-.88,.88,-1.2,-.36]},{s:digest,r:[-.88,.88,-1.2,-.36]},{s:creation,r:[-1,-.3,-.45,.45]},{s:stampCell,r:[.36,.9,-.54,.54]},
  ...[[[-.8,1.75],[-1.4,1.2]],[[-1.62,-1.05],[-.6,1.25]],[[-1.0,.8],[1.05,1.65]]].map(([[f0,f1],[e0,e1]],i)=>({s:{c:shop.c,f:[1,0],e:[0,1]},r:i?[f0,f1,e0,e1]:[1.2,1.75,-1.4,1.2]}))]
 const day=Date.UTC(2025,5,24,1,0,0)
 function update(camera,seconds){
  const {x,y,z}=camera.position,[a,b]=plan(x,z)
  for(const [i,limit] of [[0,95],[1,95],[2,60],[3,95],[4,95]])visible(camera,parts[i],limit)
  const inAnima=y<5.8&&Math.abs((a-anima.c[0]+b-anima.c[1])*Math.SQRT1_2)<6.4&&Math.abs((b-anima.c[1]-a+anima.c[0])*Math.SQRT1_2)<4.6
  if(!inAnima)state.anima=null
  else if(state.anima===null||seconds<state.anima)state.anima=seconds
  // 入室後70秒は待機の線、以後は会期映像の時刻6分10秒から13分50秒まで。
  const t=inAnima?(seconds-state.anima)%560:0
  shared.show.value=t<70?t:t<530?300+t:830
  const q=Math.hypot(a-theatre.c[0],b-theatre.c[1]),inTheatre=q<6.3&&y<4.8
  if(!inTheatre){state.theatre=null;state.still=0}
  else if(state.theatre===null||seconds<state.theatre)state.theatre=seconds
  const u=inTheatre?(seconds-state.theatre)%132:0,ease=(l,h)=>Math.max(0,Math.min(1,(u-l)/(h-l)))
  const blue=ease(50,56)*(1-ease(92,98)),neutral=ease(92,98)*(1-ease(125,131))
  shared.mood.value.set(Math.max(0,1-blue-neutral),blue,neutral)
  const dt=state.last===null?0:Math.max(0,Math.min(.5,seconds-state.last));state.last=seconds
  if(inTheatre&&q>4.05&&q<5.1&&Math.hypot(x-state.x,z-state.z)<.03)state.still+=dt
  else state.still=0
  // 静止して1.8秒で水、11.5秒から海・鎖・大樹、120秒で水へ戻る。歩くと約1秒で客席へ戻る。
  const seated=state.still<1.8?state.still:1.8+(state.still-1.8)%118,step=Math.hypot(x-state.x,z-state.z),here=inTheatre&&step<.6
  // 直行などで席から離れた時は、ゴーグル内の景色をその場で消す。
  const covered=vision.update(camera,seated,dt,here);if(!here)state.water=0
  state.water=Math.max(0,Math.min(1,state.water+(seated>1.8&&seated<13?dt/1.5:-dt/.8)))
  state.x=x;state.z=z
  water.material.uniforms.fade.value=state.water*(1-covered);water.visible=water.material.uniforms.fade.value>.002
  if(screen.visible){
   const s=Math.min(150,seconds%270),p=n=>String(n).padStart(2,'0'),d=new Date(day+Math.max(0,s-10)/140*24*36e5+9*36e5)
   clock.write(`${d.getUTCFullYear()}.${p(d.getUTCMonth()+1)}.${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())} JST`)
  }
 }
 return {
  seats,blocks,parts,update,triangles:[solid,yardParts,glass,film].map(v=>v.triangles),
  // 形状と材は共通の freeMeshes が解放する。ここでは独自の画像だけを放す。
  dispose(){for(const t of prints.textures)t.dispose();clock.texture.dispose()}
 }
}
