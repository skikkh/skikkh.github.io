// E11 館内の繰返し部品。客席の椅子、平土間の可動椅子、足元灯、回廊の腕付き灯、灯具、拡声器。
import * as T from './lib/three.module.min.js'
import {PI,sin,cos,abs,floor,hypot,rad,at,row,place,first,second,pitch,deck,top,lower,upper,aisles,half,endAisle,inner,loose,looseBlocks,looseGap,seatTop,stage,stair,ceiling} from './hall-e11-plan.js'
import {K,tone,batch,turn} from './hall-e11-parts.js'
import {amax,trusses,arrays,span} from './hall-e11-build.js'
const shellWhite=tone(0xeeeeea),leg=tone(0xd6d6d2),black=tone(0x1b1c20),dark=tone(0x303238),steel=tone(0xdededa)
const m4=()=>new T.Matrix4()
// 角度 t の向きに置く。+z が中心側、+x が横。
export function pose(u,y,v,t,tilt=0,s=1,roll=0){
 const [X,Y,Z]=place(u,y,v),m=m4().makeTranslation(X,Y,Z).multiply(m4().makeRotationY(PI/2+t*rad-turn))
 if(tilt)m.multiply(m4().makeRotationX(tilt));if(roll)m.multiply(m4().makeRotationY(roll));if(s!==1)m.multiply(m4().makeScale(s,s,s));return m
}
// 丸みのある座面。後ろの縁だけ少し立ち上がる（07_006・04_002）。
function pad(b,y,n,back){
 const w=.215,d=.205,edge=i=>{const a=(i+.5)/n*2*PI,c=cos(a),s=sin(a),k=1/Math.pow(Math.pow(abs(c),2.7)+Math.pow(abs(s),2.7),1/2.7);return [w*c*k,s*k*d]}
 const lift=z=>z<-.09?(-.09-z)*(-.09-z)*(back?0:4.2):0
 b.sheet(n,2,(i,j)=>{const [x,z]=edge(i),q=[.02,.72,1][j];return [[x*q,y-(j===2?.006:.014*(1-q*q))+lift(z*q),z*q]]},K.seat,shellWhite)
 b.sheet(n,1,(i,j)=>{const [x,z]=edge(i),q=j?.86:1;return [[x*q,y-.006-j*.034+lift(z)*(1-j*.4),z*q]]},K.seat,shellWhite)
 if(back)b.sheet(6,2,(i,j)=>{const a=(i/6-.5)*2,h=[0,.2,.37][j],q=1-.12*j*abs(a)**3;return [[a*.205*q,y-.02+h,-.185-.03*j-.02*(1-a*a)]]},K.seat,shellWhite),
  b.sheet(6,1,(i,j)=>{const a=(i/6-.5)*2,q=1-.24*abs(a)**3;return [[a*.205*q,y+.35-(j?.37*0:0),-.245-.02*(1-a*a)-j*.022]]},K.seat,shellWhite)
}
const instanced=(b,material,list,name)=>{const m=new T.InstancedMesh(b.geometry(false),material,list.length);list.forEach((p,i)=>m.setMatrixAt(i,p));m.computeBoundingSphere();m.name='E11 '+name;return m}
export function chairsAlong(r,R,front){
 // 通路と端の通路を除いた区画ごとに、約0.5m間隔で並べる。
 const e=amax(R)-(endAisle+.1)/r/rad,w=(half+.1)/r/rad,cut=[-e,...aisles,e],out=[]
 for(let i=1;i<cut.length;i++){
  const a=cut[i-1]+(i>1?w:0),c=cut[i]-(i<cut.length-1?w:0),l=(c-a)*rad*r;if(l<.5)continue
  const n=floor(l/.5),g=(c-a)/n;for(let k=0;k<n;k++)out.push([a+(k+.5)*g,i])
 }
 return out
}
export function items(material,mobile){
 const n=mobile?8:12,low=batch(),high=batch(),tall=batch(),lowAt=[],highAt=[],tallAt=[]
 pad(low,.13,n);low.tube([0,.0,-.02],[0,.1,-.02],.05,mobile?4:6,K.steel,leg,.036)
 pad(high,.43,n);high.tube([0,0,-.05],[0,.4,-.02],.05,mobile?4:6,K.steel,leg,.034)
 pad(tall,.43,n,true);tall.tube([0,0,-.05],[0,.4,-.02],.05,mobile?4:6,K.steel,leg,.034)
 for(const [r,y] of lower)for(const [t] of chairsAlong(r+.215,r+.43)){const [u,v]=row(r+.215,t);lowAt.push(pose(u,y,v,t))}
 upper.slice(0,6).forEach(([r,y],j)=>{for(const [t,k] of chairsAlong(r+.7,r+.9)){const [u,v]=row(r+.7,t);(k===4&&j>2?tallAt:highAt).push(pose(u,y,v,t))}})
 for(let t=-50;t<50;t+=.5/30.4/rad)if(abs(t)<9.1||seatTop(t)){const [u,v]=row(30.4,t);if(abs(t)<9.1&&hypot(u,v)>21.9)continue;if(hypot(u,v)>stair.r-.62)continue;(abs(t)<9.1?tallAt:highAt).push(pose(u,top,v,t))}
 const free=batch(),freeAt=[]
 pad(free,.445,n);for(const x of [-.17,.17]){free.line([[x,.02,.2],[x*.82,.42,.12]],.008,4,K.steel,leg);free.line([[x,.02,-.2],[x*.82,.42,-.14]],.008,4,K.steel,leg);free.tube([x,.02,-.2],[x,.02,.2],.008,4,K.steel,leg)}
 free.sheet(10,1,(i,j)=>{const a=i/10*2*PI;return [[cos(a)*(j?.27:.02),.0155,sin(a)*(j?.25:.02)],0,j?[1,1,1]:[.6,.6,.6]]},K.floor,[1,1,1])
 for(const r of loose)for(const [a,c] of looseBlocks){const k=floor((c-a)*rad*r/looseGap),g=(c-a)/k;for(let i=0;i<k;i++){const t=a+(i+.5)*g,[u,v]=row(r+.12,t);freeAt.push(pose(u,0,v,t))}}
 // 足元灯
 const post=batch(),postAt=[]
 post.box((a,b,c)=>[a,b,c],-.04,.04,0,.36,-.04,.04,K.paint,steel);post.box((a,b,c)=>[a,b,c],-.041,.041,.1,.3,-.041,.041,K.lamp,[1,1,1],.8,15)
 for(const [i,[r,y]] of [...lower,...upper.slice(0,6)].entries())if(i%2===1)for(const t of aisles)for(const s of [-1,1]){const q=r+(i<10?.3:.55),a=t+s*(half+.05)/q/rad,[u,v]=row(q,a);postAt.push(pose(u,y,v,a))}
 // 回廊の腕付き灯。壁から外へ向ける
 const spot=batch(),spotAt=[],s6=mobile?6:10
 spot.box((a,b,c)=>[a,b,c],-.04,.04,-.05,.05,-.02,.0,K.steel,steel);spot.tube([0,0,-.02],[0,.0,-.12],.012,4,K.steel,steel)
 spot.tube([0,.09,-.1],[0,-.085,-.24],.055,s6,K.steel,steel,.058,true);spot.tube([0,-.0855,-.2405],[0,-.09,-.2445],.047,s6,K.glow,[1,.95,.84],.047,true,1.5)
 for(let k=-29;k<29;k++){const t=(k+.5)*3,[u,v]=at(inner+.002,t);if(abs(t)>87.5)continue;spotAt.push(pose(u,3.16,v,t))}
 const rod=batch(),rodAt=[];rod.tube([0,0,0],[0,.8,0],.018,s6,K.steel,steel);rod.tube([0,-.05,0],[0,.02,0],.026,s6,K.black,dark,.026,true)
 for(let t=-85.5;t<=86;t+=9){const [u,v]=at(28.1,t);rodAt.push(pose(u,4.35,v,t))}
 // 吊った灯具と、舞台床の灯具
 const head=batch(),headAt=[],s8=mobile?6:9
 head.box((a,b,c)=>[a,b,c],-.12,.12,-.13,.0,-.1,.1,K.black,black);for(const x of [-.17,.15])head.box((a,b,c)=>[a,b,c],x,x+.02,-.48,-.1,-.05,.05,K.black,dark)
 head.box((a,b,c)=>[a,b,c],-.17,.17,-.12,-.1,-.05,.05,K.black,dark);head.tube([0,-.3,-.16],[0,-.52,.2],.11,s8,K.black,black,.135,true);head.tube([0,-.521,.2015],[0,-.526,.21],.1,s8,K.steel,tone(0x74808c),.1,true)
 for(const [i,t] of trusses.entries())for(let k=0;k<(mobile?9:14);k++){
  const q=(k+.5)/(mobile?9:14)*2-1,z=sin(i*17.3+k*7.7);if(abs(z)>.93)continue
  headAt.push(pose(t.u,t.y-.03,q*(span-.5)+z*.3,z*170,.0,1.05+.12*sin(k*3.1+i)))
 }
 for(const [u,v,a] of [[6.6,5.5,40],[7.7,6.3,55],[9,6.7,75],[7,-5.7,-40],[8.2,-6.4,-60]])headAt.push(pose(u,stage.h+.01,v,a,PI,1.25))
 const cab=batch(),cabAt=[]
 cab.box((a,b,c)=>[a*(c<0?.86:1),b*(c<0?.62:1),c],-.5,.5,-.15,.15,-.24,.24,K.black,black);cab.box((a,b,c)=>[a,b,c],-.47,.47,-.125,.125,.241,.246,K.black,dark,0,1)
 for(const x of [-.505,.485])cab.box((a,b,c)=>[a,b,c],x,x+.02,-.08,.08,-.1,.16,K.black,dark,0,63)
 for(const [u,v,y,bend] of arrays){
  const face=Math.atan2(v,-(u-20))/rad*.0+(v?-Math.sign(v)*(abs(v)>8?-34:-12):0);let U=0,Y=y-.2,a=0
  for(let k=0;k<12;k++){const t=face*rad;cabAt.push(pose(u-U*cos(t),Y,v+U*sin(t),face+180*0,0,1).multiply(m4().makeRotationY(PI)).multiply(m4().makeRotationX(a)));a+=bend*.075*(k/6);Y-=.315*cos(a);U-=.315*sin(a)*1}
 }
 const o=[instanced(low,material,lowAt,'客席の椅子・下段'),instanced(high,material,highAt,'客席の椅子・上段'),instanced(tall,material,tallAt,'客席の椅子・背付き'),instanced(free,material,freeAt,'平土間の可動椅子'),instanced(post,material,postAt,'足元灯'),instanced(spot,material,spotAt,'回廊の腕付き灯'),instanced(rod,material,rodAt,'回廊の吊り棒'),instanced(head,material,headAt,'灯具'),instanced(cab,material,cabAt,'吊り拡声器')]
 o.forEach(m=>{m.userData.corridor=m.name.includes('回廊')});return o
}
