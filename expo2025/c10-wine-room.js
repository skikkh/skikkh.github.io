// C10 3階ワインバーの躯体、受付台、銅色のワイン棚、客席、昇降機の形。座標は c10-wine-plan.js と共有する。
import {core,cove,F1,CEIL,on,rad,smooth,mat,builder} from './hall-c10-kit.js'
import * as K from './c10-wine-plan.js'
import {uv} from './c10-wine-print.js'
import {PLAIN,LIT,WALNUT,COPPER,TERRAZZO,VELVET,VINYL,GLOSS,OAK,METAL,GLASSWARE,SHADE} from './c10-wine-light.js'

const {F3,CEIL3,LOW,lowR,TOP,p,q,span,P1,P2,P3,E1,E2,E3,E4,T1,hub,east,pane,from,to,cab,spot}=K
const c=core,o=cove
const white=mat(0xf0efeb),off=mat(0xe4e5e3),paper=mat(0xffffff),alu=mat(0xd6d8d7),vinyl=mat(0xb4b4ae,VINYL),grey=mat(0xb3b5b4)
const walnut=mat(0x6b4532,WALNUT),flute=mat(0x7d5139,WALNUT),deepWood=mat(0x4d3125,WALNUT),table=mat(0x86563a,WALNUT),oak=mat(0xb98a55,OAK),pale=mat(0xc79a63,OAK)
const stone=mat(0x4a4039,TERRAZZO),copper=mat(0xc27a63,COPPER),black=mat(0x0d0e10,GLOSS),coal=mat(0x17181a),steel=mat(0xa9acae,METAL),dark=mat(0x6f7476,METAL)
const blue=mat(0x224d73,VELVET),seam=mat(0x0f2740)
const alongOf=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return {l,t:[(b[0]-a[0])/l,(b[1]-a[1])/l]}}
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/rad
const chain=(b,m,l,y,h)=>{for(let i=1;i<l.length;i++)b.wall(m,l[i-1],l[i],y,h)}

// 額。f(u,d)は壁に沿った座標、dは手前。
function picture(b,f,wood,u,w,y,h,name,edge=.034,deep=.022){
 const a=u+edge,d=u+w-edge
 for(const [s,e,l,t] of [[u,a,y,y+h],[d,u+w,y,y+h],[a,d,y,y+edge],[a,d,y+h-edge,y+h]])b.wall(wood,f(s,deep),f(e,deep),l,t)
 for(const s of [u,u+w])b.wall(wood,f(s,0),f(s,deep),y,y+h)
 for(const l of [y,y+h])b.face(wood,[[u,0],[u+w,0],[u+w,deep],[u,deep]].map(([s,k])=>{const [x,z]=f(s,k);return [x,l,z]}))
 return b.wall(paper,f(a,.012),f(d,.012),y+edge,y+h-edge,uv(name))
}

export function structure(mobile){
 const b=builder(),glass=span(a=>q(pane+.01,a),from,to,4),lobby=span(a=>p(3.9,a),219.8,east,4)
 const plan=[...glass,T1,P1,P2,E1,E2,E3,E4,...lobby,...span(a=>p(hub,a),east,120.2,5),P3]
 b.poly(vinyl,plan,F3);b.poly(white,plan,CEIL3)
 // 芯のまわりの低い円形の天井と、その縁。
 b.sector(white,c,hub,lowR,120.2,219.8,LOW,28);b.sector(white,c,hub,3.9,219.8,east,LOW,18);b.arc(white,c,lowR,120.2,219.8,LOW,CEIL3)
 // 硝子の足元の白い縁、縦桟、柱、上の隠し。
 b.lathe(white,o,[[3.86,F3],[3.86,F3+.03],[pane+.01,F3+.03]],from,to)
 b.arc(off,o,pane+.01,from,to,CEIL3-.03,8.73)
 for(const a of K.mullions)if(a<to){const [x,z]=q(pane-.035,a);b.box(alu,x,z,F3+.03,.05,CEIL3-F3-.03,.1,a+90)}
 for(const v of K.columns)b.rod(white,[v[0],F3,v[1]],[v[0],CEIL3,v[1]],K.columnR,K.columnR,mobile?14:22,false)
 // テレビの壁。凹みの中に薄い画面、左上に黒い額。
 const L=Math.hypot(T1[0]-P1[0],T1[1]-P1[1]),tv=K.tv,r0=.37,r1=1.07,lo=7.165,hi=7.605,d=-.09
 b.wall(white,tv(0),tv(r0),F3,CEIL3);b.wall(white,tv(r1),tv(L),F3,CEIL3);b.wall(white,tv(r0),tv(r1),F3,lo);b.wall(white,tv(r0),tv(r1),hi,CEIL3)
 b.wall(off,tv(r0,d),tv(r1,d),lo,hi);for(const u of [r0,r1])b.wall(off,tv(u),tv(u,d),lo,hi)
 for(const y of [lo,hi])b.face(off,[[r0,0],[r1,0],[r1,d],[r0,d]].map(([u,k])=>{const [x,z]=tv(u,k);return [x,y,z]}))
 {const [x,z]=tv(.72,-.045);b.box(black,x,z,7.21,.63,.352,.035,K.tvAngle)}
 picture(b,tv,coal,.517,.235,7.806,.362,'colour',.014,.018)
 // くさび形の壁と二つの樫の額、細い黒の卓。
 b.wall(white,P1,P2,F3,CEIL3)
 // 芯側から見ると P2 が右に来る。
 picture(b,K.wedge,oak,.281,.428,7.21,.593,'caves');picture(b,K.wedge,oak,.194,.602,6.698,.428,'vault')
 const t=K.console3,[x,z]=K.wedge((t.a+t.b)/2,t.d/2+.01);b.box(coal,x,z,t.y-.03,t.b-t.a,.03,t.d,K.wedgeAngle)
 for(const u of [t.a+.03,t.b-.03])for(const v of [.04,t.d-.03]){const [s,e]=K.wedge(u,v);b.rod(steel,[s,F3,e],[s,t.y-.03,e],.009,.009,6,false)}
 // 上階への階段がある凹み。窓、白い縦格子、閉じた帯。
 b.wall(white,P2,E1,F3,CEIL3);b.wall(white,E1,E2,F3,6.13);b.wall(white,E1,E2,8.38,CEIL3);b.wall(white,E2,E3,F3,8.98)
 {const {l,t:u}=alongOf(E1,E2),at=s=>[E1[0]+u[0]*s,E1[1]+u[1]*s],g=angle(E1,E2);for(const s of [.02,l-.02]){const [m,n]=at(s);b.box(alu,m,n,6.13,.04,2.25,.07,g)}for(const y of [6.13,8.34]){const [m,n]=at(l/2);b.box(alu,m,n,y,l,.04,.07,g)}}
 const run=9,step=3.3,rise=.18,s0=221
 for(let i=0;i<run;i++){const a=s0+i*step,y=F3+rise*(i+1);b.sector(mat(0xc9c8c3,VINYL),c,3.96,5.02,a,a+step,y,2);b.wall(off,p(3.96,a),p(5.02,a),y-rise,y)}
 b.arc(white,c,3.96,219.8,252,F3,8.98);b.arc(white,c,5.02,220.5,252,F3,8.98);b.wall(white,p(3.96,250.8),p(5.02,250.8),F3,8.98)
 b.wall(white,E3,p(5.02,220.5),F3,CEIL3);b.sector(white,c,3.96,5.02,219.8,233,CEIL3);b.wall(white,p(3.96,233),p(5.02,233),CEIL3,8.98);b.sector(mat(0xdcdcd8,SHADE),c,3.96,5.02,233,250.8,8.98)
 for(let i=0;i<run;i++){const a=s0+i*step,y=F3+rise*(i+1)+.9,m=p(4.03,a),n=p(4.03,a+step);b.rod(white,[m[0],y,m[1]],[n[0],y+rise,n[1]],.019,.019,6,false);if(i%2===0)b.rod(white,[m[0],y-.9,m[1]],[m[0],y,m[1]],.012,.012,5,false)}
 b.wall(white,p(3.9,219.8),p(3.96,219.8),F3,CEIL3)
 {const {l,t:u}=alongOf(P2,E4);for(let s=.28;s<l-.02;s+=.1)b.rod(white,[P2[0]+u[0]*s,F3,P2[1]+u[1]*s],[P2[0]+u[0]*s,CEIL3,P2[1]+u[1]*s],.019,.019,mobile?6:8,false)
  // 誘導灯。芯側から見て右端だけが緑。
  const n=[-u[1],u[0]],k=(c[0]-P2[0])*n[0]+(c[1]-P2[1])*n[1]>0?1:-1,at=(s,e)=>[P2[0]+u[0]*s+n[0]*k*e,P2[1]+u[1]*s+n[1]*k*e],[m,e]=at(.225,.05)
  b.box(off,m,e,7.83,.35,.24,.07,angle(P2,E4));b.wall({c:[1.35,1.35,1.35],k:PLAIN,v:0},at(.255,.0865),at(.385,.0865),7.845,8.055,uv('exit'))}
 {const [m,n]=K.belt;b.rod(steel,[m[0],F3+.02,m[1]],[m[0],F3+.93,m[1]],.022,.022,8);b.rod(steel,[m[0],F3,m[1]],[m[0],F3+.02,m[1]],.15,.14,14);b.wall(mat(0xc8161d),m,n,F3+.85,F3+.9);const [s,e]=n;b.rod(steel,[s,F3+.02,e],[s,F3+.93,e],.022,.022,8);b.rod(steel,[s,F3,e],[s,F3+.02,e],.12,.11,14)}
 // 昇降機の正面。扉の割付けは1階・中2階の既存の扉と同じ。
 b.arc(white,c,3.9,219.8,264.4,F3,CEIL3);b.arc(white,c,3.9,264.4,282.6,F3+cab.open,CEIL3);b.arc(white,c,3.9,282.6,east,F3,CEIL3)
 b.arc(dark,c,3.872,263.3,264.4,F3,F3+2.17,null,1);b.arc(dark,c,3.872,282.6,283.7,F3,F3+2.17,null,1);b.arc(dark,c,3.872,263.3,283.7,F3+2.1,F3+2.17)
 b.arc(steel,c,3.875,285.6,287.1,F3+.92,F3+1.17,null,1);{const [m,n]=p(3.868,286.3);b.disc(mat(0xffc46b,LIT),[m,F3+1.05,n],.018,106.3,0,null,12)}
 landing(b,F3,steel,dark)
 // 写真のない東側は無地の壁で止める。
 b.wall(white,p(3.9,east),p(hub,east),F3,CEIL3);b.wall(white,q(pane+.01,from),P3,F3,CEIL3);b.wall(white,P3,p(hub,120.2),F3,CEIL3)
 // 芯。昇降機側は白、ワイン棚の背は灰色で、上だけ白。
 b.arc(white,c,hub,174.4,east,F3,CEIL3);b.arc(grey,c,hub,120.2,174.4,F3,7.9);b.arc(white,c,hub,120.2,174.4,7.9,CEIL3);b.arc(walnut,c,hub+.014,120.2,174.4,TOP,TOP+.15)
 guide(b)
 // 天井の細長い吹出口、煙感知器、下向き灯。
 const slot=(a,d,w,h=LOW)=>{const {l,t:u}=alongOf(a,d),g=angle(a,d),m=[(a[0]+d[0])/2,(a[1]+d[1])/2];b.box(mat(0xd3d5d5),m[0],m[1],h-.012,l,.012,w,g);for(const e of [-.25,.25])b.box(mat(0x4e5254),m[0]-u[1]*w*e,m[1]+u[0]*w*e,h-.0135,l-.03,.002,w*.24,g)}
 slot([28.91,-266.53],[29.66,-266.585],.088);slot([29.765,-265.465],[30.174,-265.69],.104)
 for(const [m,n] of [p(5.2,212.6),p(3.1,232),p(3.1,258),p(3.1,281),q(2.7,92),q(2.7,122),q(2.7,152),q(2.7,182),q(2.4,216)]){
  const h=Math.hypot(m-c[0],n-c[1])<lowR?LOW:CEIL3;b.disc(mat(0x3a3d3f),[m,h-.006,n],.05,0,90,null,12);b.disc(mat(0xffe9c8,LIT,.12),[m,h-.009,n],.036,0,90,null,12)
 }
 return b.finish.bind(b)
}
// 扉口の奥行き。壁の厚みと敷居。
function landing(b,y,metal,edge){
 const s=cab.door,at=(u,v)=>spot(u,v)
 b.face(metal,[[3.88,-s],[3.88,s],[4.045,s],[4.045,-s]].map(([u,v])=>{const [x,z]=at(u,v);return [x,y+.004,z]}))
 for(const v of [-s,s])b.wall(edge,at(3.9,v),at(4.045,v),y,y+cab.open)
 b.face(edge,[[3.88,-s],[3.88,s],[4.045,s],[4.045,-s]].map(([u,v])=>{const [x,z]=at(u,v);return [x,y+cab.open,z]}))
}
// 昇降機を降りた正面、芯の壁の階案内。盤の位置は写真から決められず、降りてすぐ読める面を当てた。
function guide(b){
 const w=.62,h=1.24,y=F3+1.18,mid=273.5,half=w/2/(hub+.006)/rad
 b.arc(paper,c,hub+.006,mid+half,mid-half,y,y+h,uv('floor'),8)
 // 厚みのある赤い3。
 const red=mat(0xc3171f),arc=(x,v,r,n)=>Array.from({length:n+1},(_,i)=>{const t=Math.PI*(.5-i/n);return [x+r*Math.cos(t),v+r*Math.sin(t)]})
 const lines=[[[-.044,.064],[.014,.064],...arc(.014,.0335,.0305,7).slice(1),[-.014,.003]],[[.012,.003],...arc(.014,-.0315,.0345,7).slice(1),[-.044,-.066]]],Y=y+h*(1-312/1024),t=.0125,D=.016
 const at=(s,v,d)=>{const [x,z]=on(c,hub+.007+d,mid-s/(hub+.006)/rad);return [x,Y+v,z]}
 for(const l of lines)for(let i=1;i<l.length;i++){
  const [a,e]=[l[i-1],l[i]],m=Math.hypot(e[0]-a[0],e[1]-a[1])||1,n=[-(e[1]-a[1])/m*t,(e[0]-a[0])/m*t],k=[[a[0]+n[0],a[1]+n[1]],[e[0]+n[0],e[1]+n[1]],[e[0]-n[0],e[1]-n[1]],[a[0]-n[0],a[1]-n[1]]]
  b.face(red,k.map(([s,v])=>at(s,v,D)));for(let j=0;j<4;j++){const f=k[j],g=k[(j+1)%4];b.face(red,[at(...f,0),at(...g,0),at(...g,D),at(...f,D)])}
 }
}

export function bar(mobile){
 const b=builder(),low=TOP-.05
 b.poly(stone,K.barTop,TOP)
 for(let i=0;i<K.barTop.length;i++){const a=K.barTop[i],d=K.barTop[(i+1)%K.barTop.length];if(Math.hypot(a[0]-c[0],a[1]-c[1])<hub+.02&&Math.hypot(d[0]-c[0],d[1]-c[1])<hub+.02)continue;b.wall(stone,a,d,low,TOP)}
 b.poly(deepWood,K.barTop,low)
 // 縦溝の胡桃。溝の割付けは写真の約2.4cm。
 const ribs=(l)=>{let i=0;for(let j=1;j<l.length;j++){const {l:n,t}=alongOf(l[j-1],l[j]),k=Math.max(1,Math.round(n/.024)),w=n/k,side=[t[1],-t[0]];for(let e=0;e<k;e++,i++){const at=(s,d)=>[l[j-1][0]+t[0]*(e+s)*w+side[0]*d,l[j-1][1]+t[1]*(e+s)*w+side[1]*d];b.wall(flute,at(0,0),at(.18,.007),F3+.06,low);b.wall(flute,at(.18,.007),at(.72,.007),F3+.06,low);b.wall(flute,at(.72,.007),at(1,0),F3+.06,low)}}}
 const corner=[28.62,-266.39],side=[29.66,-266.53],end=[29.46,-265.2]
 const front=[end,p(4.24,152.9),...span(a=>p(4.24,a),156,172.4,3),corner,side]
 ribs(front);chain(b,deepWood,front,F3,F3+.06)
 // 内側は従業員の作業面。側面台の下は開いた棚。
 chain(b,walnut,[end,...K.barIn.slice(1)],F3,low)
 const s0=[29.0,-266.03],s1=[29.63,-266.29],{l,t}=alongOf(s0,s1),n=[t[1],-t[0]],at=(u,d)=>[s0[0]+t[0]*u+n[0]*d,s0[1]+t[1]*u+n[1]*d],g=angle(s0,s1)
 // 棚の端とワイン庫の間をふさぐ胡桃の板。
 b.wall(walnut,s1,p(K.backR-.03,168.8),F3,low)
 b.wall(walnut,at(0,.2),at(l,.2),F3+.1,low);for(const u of [.01,l-.01]){const [x,z]=at(u,.1);b.box(walnut,x,z,F3,.02,low-F3,.2,g)}
 for(const y of [F3+.08,F3+.42,F3+.66]){const [x,z]=at(l/2,.1);b.box(walnut,x,z,y,l-.03,.02,.2,g)}
 {const [x,z]=at(l/2,.012);b.box(walnut,x,z,low-.06,l,.06,.022,g);b.box(deepWood,x,z,F3,l,.08,.02,g)}
 {const [x,z]=at(l*.4,.11),d=at(l*.86,.11);b.rod(coal,[x,F3+.21,z],[d[0],F3+.21,d[1]],.1,.1,mobile?8:14)}
 for(const [u,y,w] of [[.5,F3+.44,.2],[.48,F3+.68,.22]]){const [x,z]=at(l*u,.09);b.box(paper,x,z,y,w,.012,.14,g+8)}
 // 奥の台。黒いワイン庫二台、仕切り、足元の台座。
 const R=K.backR-.03
 b.arc(walnut,c,R,K.backEnd,173.6,low-.06,low);b.arc(deepWood,c,R+.05,K.backEnd,173.6,F3,F3+.1);b.sector(walnut,c,hub,R+.05,K.backEnd,173.6,F3+.1)
 b.arc(walnut,c,R,168.8,173.6,F3+.1,low-.06);b.arc(walnut,c,R,K.backEnd,143.2,F3+.1,low-.06);b.wall(walnut,p(hub,K.backEnd),p(K.backR,K.backEnd),F3,low)
 {const [x,z]=p(R-.02,156.5);b.rod(mat(0x3f474d,METAL),[x,F3+.1,z],[x,low-.06,z],.018,.018,8,false)}
 for(const a of [162.6,149.8]){
  const [x,z]=p(R-.27,a),y=F3+.1,f=(u,d)=>{const [m,n]=p(R-.02+d,a),e=(a+90)*rad;return [m+Math.cos(e)*u,n+Math.sin(e)*u]}
  b.box(coal,x,z,y,.59,.78,.5,a+90);b.wall(black,f(-.29,.006),f(.29,.006),y+.02,y+.78)
  for(const [i,h] of [.61,.48,.33,.17].entries()){b.wall(pale,f(-.235,.0075),f(.235,.0075),y+h,y+h+.028);for(let j=0;j<4;j++){const [m,n]=f(-.17+j*.11,.007);b.disc(mat(i%2?0x5b5a3c:0x2a2c2e,GLASSWARE),[m,y+h+.066,n],.034,a,0,null,10)}}
  const [m,n]=f(.262,.03);b.box(coal,m,n,y+.2,.03,.36,.03,a+90)
 }
 // 天板の上。盆、品書き、焼き目の木枠に入った硝子瓶、小瓶。
 for(const [r,a,h] of [[3.1,151.2,2],[3.1,143.4,1]]){const v=p(r,a);for(let i=0;i<h;i++)b.lathe(coal,v,[[0,TOP+.008+i*.012],[.122,TOP+.008+i*.012],[.142,TOP+.03+i*.012],[.146,TOP+.03+i*.012],[.126,TOP+.002+i*.012]],0,360,mobile?16:28)}
 for(const [x,z,a] of [[28.87,-266.25,12],[29.27,-266.4,10],[29.02,-265.42,68]]){
  const e=a*rad,m=(u,v)=>[x+Math.cos(e)*u-Math.sin(e)*v,z+Math.sin(e)*u+Math.cos(e)*v];b.box(mat(0x34312f),x,z,TOP,.21,.014,.297,a)
  const [u0,v0,u1,v1]=uv('cover');b.face(paper,[m(-.105,.1485),m(.105,.1485),m(.105,-.1485),m(-.105,-.1485)].map(([s,t])=>[s,TOP+.0148,t]),[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
 }
 const burnt=mat(0x5a3a22,WALNUT),at2=[29.76,-266.45],box=(u,v,y,w,h,d)=>{const e=14*rad;b.box(burnt,at2[0]+Math.cos(e)*u-Math.sin(e)*v,at2[1]+Math.sin(e)*u+Math.cos(e)*v,y,w,h,d,14)}
 box(0,0,TOP,.25,.03,.17);for(const u of [-.11,.11])for(const v of [-.07,.07])box(u,v,TOP+.03,.022,.17,.022);for(const v of [-.07,.07])box(0,v,TOP+.2,.25,.022,.022);for(const u of [-.11,.11])box(u,0,TOP+.2,.022,.022,.17)
 b.rod(mat(0xa9763f,OAK),[at2[0],TOP+.225,at2[1]],[at2[0],TOP+.26,at2[1]],.017,.02,10)
 const jar=[29.96,-266.37];b.rod(mat(0x7c4a4a,GLASSWARE),[jar[0],TOP,jar[1]],[jar[0],TOP+.12,jar[1]],.026,.026,10);b.rod(mat(0xc9b9a9,GLASSWARE),[jar[0],TOP+.12,jar[1]],[jar[0],TOP+.215,jar[1]],.022,.011,10)
 return b.finish.bind(b)
}

// 銅色の丸棒のワイン棚と、受付台の上へ張り出す輪。輪の半径と段は写真の弧と継ぎ目から求めた。
export const rack={rows:[6.93,7.027,7.123,7.22,7.316,7.412,7.508,7.604],depth:[2.96,2.905,2.72,2.665],upper:[2.96,2.86,2.76,2.66,2.56,2.47],first:172.1,pitch:2.2,count:21}
// 張り出しの輪。[半径, 段の始まり]。段は四つ、縦と放射の棒は棚の一本おきと同じ4.4度ごと。
export const levels=[7.59,7.77,7.95,8.12],rings=[[4.09,2],[3.89,1],[3.53,1],[3.32,0],[3.04,0]]
export function lattice(mobile){
 const b=builder(),n=mobile?4:6,az=i=>rack.first-i*rack.pitch,w=.0056,W=.0062
 const tube=(r,a,y,R,d,h,s=w)=>{const m=p(r,a),k=p(R,d);b.rod(copper,[m[0],y,m[1]],[k[0],h,k[1]],s,s,n,false)}
 for(let i=0;i<rack.count;i++){
  rack.depth.forEach((r,j)=>tube(r,az(i),TOP,r,az(i),7.565+(i%2?0:.035)+(j>1?.06:0)))
  for(const y of rack.rows)tube(rack.depth[0]+.012,az(i),y-.011,rack.depth[3]-.012,az(i),y-.011)
  if(i)for(const y of rack.rows)for(const r of rack.depth)tube(r,az(i-1),y,r,az(i),y)
 }
 // 棚の一本おきの列は六重の奥行きのまま低い天井まで続き、三段の横棒が結ぶ。
 for(let i=0;i<rack.count;i+=2)for(const r of rack.upper){tube(r,az(i),7.6,r,az(i),LOW);if(i)for(const y of levels.slice(1))tube(r,az(i-2),y,r,az(i),y)}
 // 輪は128〜212度。
 const grid=k=>rack.first+4.4*k,k0=-10,k1=9,cut=mobile?1:2
 for(const [j,[r,first]] of rings.entries())for(let k=k0;k<=(j>2?6:k1);k++){
  tube(r,grid(k),levels[first]-.02,r,grid(k),LOW,W)
  if(k>k0)for(const y of levels.slice(first))for(let e=0;e<cut;e++)tube(r,grid(k-1+e/cut),y,r,grid(k-1+(e+1)/cut),y,W)
 }
 for(let k=k0;k<=k1;k++)for(const [i,y] of levels.entries()){const far=k>6?3.53:k>0?3.04:rack.upper[5],r=i>1?4.09:i?3.89:3.32;if(r>far)tube(r,grid(k),y-.012,far,grid(k),y-.012,W)}
 // 白い玉の灯り。写っているのは一つ。
 {const [x,z]=p(3.04,167.7);b.rod(copper,[x,7.66,z],[x,7.74,z],.013,.013,8);const s=[];for(let i=0;i<=8;i++){const t=Math.PI*i/8;s.push([.028*Math.sin(t),7.634-.028*Math.cos(t)])}b.lathe(mat(0xfff3dd,LIT,.12),[x,z],s,0,360,14)}
 return b.finish.bind(b)
}
// 瓶。左から13列は摩訪03の並びと封の色。その右は写真の外なので、同じ店の棚の写真（摩代16）の空き具合に合わせた推定。
const caps={r:0xb5202c,w:0xddd6b4,t:0x73b8ad,k:0x24252a,g:0xa98f4c,p:0x6d4550}
export const bottles=['...wprrtttprtk.r.wk.','w..ttkwprkptr..k.r..','.w.gprpwwwkrk.w..t.k','..wkgtwpkwrt..r.k...','k...kwtgtkk.r...k.w.','k.r.....r...r..g....','..........kt........']
export function wine(mobile){
 const b=builder(),n=mobile?6:10
 bottles.forEach((line,row)=>{for(let i=0;i<rack.count-1;i++){
  const cap=caps[line[i]];if(cap===undefined)continue
  const a=rack.first-(i+.5)*rack.pitch,y=rack.rows[row+1]+.043
  const at=r=>{const [x,z]=p(r,a);return [x,y,z]},body=mat((i*5+row*3)%7===2?0x2f3a22:0x101312,GLASSWARE)
  b.rod(body,at(2.63),at(2.82),.0372,.0372,n);b.rod(body,at(2.82),at(2.875),.0372,.0145,n,false);b.rod(body,at(2.875),at(2.93),.0145,.0138,n,false);b.rod(mat(cap),at(2.93),at(2.995),.0152,.0152,n)
  if((i+row)%3===0)b.rod(mat(0xd9d5c9),at(2.7),at(2.79),.0376,.0376,n,false)
 }})
 return b.finish.bind(b)
}

export function lounge(mobile){
 const b=builder(),k=mobile?3:5
 const size=l=>l.map(([u,t])=>[u*.915,t*.85]),seat=smooth(size([[-.86,.1],[-.9,.3],[-.85,.5],[-.7,.605],[-.38,.645],[-.02,.615],[.36,.645],[.68,.6],[.79,.46],[.785,.22],[.65,.08],[.36,.03],[0,.03],[-.45,.02],[-.72,.05]]),k)
 const back=smooth(size([[.79,.33],[.815,.19],[.68,.05],[.37,0],[0,.004],[-.42,-.01],[-.68,.035],[-.79,.14]]),k,false)
 const normal=(l,i)=>{const a=l[Math.max(0,i-1)],d=l[Math.min(l.length-1,i+1)],m=Math.hypot(d[0]-a[0],d[1]-a[1]);return [(d[1]-a[1])/m,-(d[0]-a[0])/m]}
 for(const s of K.sofas){
  const at=(u,t)=>K.place(s,u,t),shrink=(e)=>seat.map((v,i)=>{const a=seat[(i+seat.length-1)%seat.length],d=seat[(i+1)%seat.length],m=Math.hypot(d[0]-a[0],d[1]-a[1]),n=[(d[1]-a[1])/m,-(d[0]-a[0])/m];const g=n[0]*(v[0])+n[1]*(v[1]-.28)>0?-1:1;return [v[0]+n[0]*e*g,v[1]+n[1]*e*g]})
  const rings=[[shrink(.02),F3+.015],[seat,F3+.05],[seat,F3+.40],[shrink(.012),F3+.437],[shrink(.045),F3+.452]]
  for(let j=1;j<rings.length;j++){const [l,y]=rings[j-1],[m,h]=rings[j];for(let i=0;i<l.length;i++){const e=(i+1)%l.length;const f=(v,t)=>{const [x,z]=at(...v);return [x,t,z]};b.face(blue,[f(l[i],y),f(l[e],y),f(m[e],h),f(m[i],h)])}}
  b.poly(blue,rings[4][0].map(v=>at(...v)),F3+.452)
  // 背は厚さ8cm、上端を丸める。下端は床から29cmで止まり、台座が少し引っ込む。
  const N=back.map((_,i)=>normal(back,i)),out=back,side=N.map((n,i)=>n[0]*(0-out[i][0])+n[1]*(.26-out[i][1])>0?n:[-n[0],-n[1]])
  const layer=(d,y)=>out.map((v,i)=>{const [x,z]=at(v[0]+side[i][0]*d,v[1]+side[i][1]*d);return [x,y,z]})
  const sheets=[layer(.03,F3+.02),layer(.03,F3+.29),layer(0,F3+.295),layer(0,F3+.8),layer(.006,F3+.845),layer(.03,F3+.87),layer(.052,F3+.87),layer(.076,F3+.845),layer(.082,F3+.8),layer(.082,F3+.43)]
  for(let j=1;j<sheets.length;j++)for(let i=1;i<out.length;i++)b.face(blue,[sheets[j-1][i-1],sheets[j-1][i],sheets[j][i],sheets[j][i-1]])
  for(const i of [0,out.length-1])b.face(blue,sheets.map(l=>l[i]))
  // 二つの座の継ぎ目。
  const f=(u,t,y)=>{const [x,z]=at(u,t);return [x,y,z]};b.face(seam,[f(-.024,.1,F3+.4535),f(-.016,.1,F3+.4535),f(-.016,.49,F3+.4535),f(-.024,.49,F3+.4535)]);b.face(seam,[f(-.024,.526,F3+.05),f(-.016,.526,F3+.05),f(-.016,.526,F3+.41),f(-.024,.526,F3+.41)]);b.face(seam,[f(-.004,.0905,F3+.45),f(.004,.0905,F3+.45),f(.004,.0905,F3+.82),f(-.004,.0905,F3+.82)])
 }
 for(const [i,v] of K.tables.entries()){
  const h=F3+K.tableH,R=K.tableR
  b.lathe(table,v,[[0,h-.036],[R-.02,h-.036],[R-.002,h-.026],[R,h-.014],[R-.008,h-.003],[R-.02,h],[0,h]],0,360,mobile?20:36)
  for(let j=0;j<4;j++){const a=35+i*21+j*90,m=on(v,.19,a),n=on(v,.215,a);b.rod(table,[n[0],F3,n[1]],[m[0],h-.036,m[1]],.0145,.018,mobile?5:8,false)}
 }
 return b.finish.bind(b)
}

// 透ける面。張り出しの硝子、凹みの窓、木枠の瓶。
export function clear(){
 const b=builder(),m=mat(0xffffff)
 b.arc(m,o,pane,from,to,F3+.02,CEIL3-.02,null,42);b.wall(m,E1,E2,6.16,8.35)
 b.lathe(m,[29.76,-266.45],[[.02,TOP+.032],[.052,TOP+.05],[.066,TOP+.085],[.05,TOP+.13],[.021,TOP+.17],[.017,TOP+.225]],0,360,16)
 return b.finish.bind(b)
}

// かご。床を高さ0として組み、動きは親で与える。内部の写真はなく、無地の金属だけにする。
export function car(){
 const b=builder(),{u0,u1,w,door,h,open}=cab,at=spot,flat=(m,l,y)=>b.face(m,l.map(([u,v])=>{const [x,z]=at(u,v);return [x,y,z]}))
 const all=[[u0,-w],[u0,w],[u1,w],[u1,-w]]
 flat(mat(0x77756f,VINYL),all,.006);flat(mat(0xe6e6e2),all,h);flat(mat(0xfff6e6,LIT,.02),[[u0+.35,-.42],[u0+.35,.42],[u1-.35,.42],[u1-.35,-.42]],h-.006)
 b.wall(steel,at(u1,-w),at(u1,w),0,h);for(const v of [-w,w])b.wall(steel,at(u0,v),at(u1,v),0,h)
 b.wall(steel,at(u0,-w),at(u0,-door),0,h);b.wall(steel,at(u0,door),at(u0,w),0,h);b.wall(steel,at(u0,-door),at(u0,door),open,h)
 const rail=(a,d)=>{const m=at(...a),n=at(...d);b.rod(dark,[m[0],.9,m[1]],[n[0],.9,n[1]],.016,.016,8)}
 rail([u1-.05,-w+.08],[u1-.05,w-.08]);rail([u0+.2,-w+.05],[u1-.08,-w+.05])
 b.wall(dark,at(u0+.05,w-.006),at(u0+.2,w-.006),.88,1.42);for(let i=0;i<4;i++){const [x,z]=at(u0+.125,w-.008);b.disc(mat(0xffe4b4,LIT),[x,1.0+i*.09,z],.016,K.axis-90,0,null,10)}
 return b.finish.bind(b)
}
// かごの引戸。sが-1なら角度の小さい側。
export function carDoor(s){
 const b=builder(),{u0,door,open}=cab
 b.wall(steel,spot(u0-.02,0),spot(u0-.02,s*(door+.01)),.004,open);b.wall(dark,spot(u0-.022,s*.004),spot(u0-.022,s*.012),.004,open)
 return b.finish.bind(b)
}
// 乗場の引戸。芯を原点にして、開閉は芯まわりの回転で与える。仕上げ番号は使う材質の側に合わせる。
export function leaf(s,y,metal){
 const b=builder()
 b.frame(([x,h,z])=>[x-c[0],h,z-c[1]])
 b.arc(metal,c,3.925,K.axis,K.axis+s*9.25,y+.004,y+cab.open+.01,null,3)
 return b.finish.bind(b)
}
// 1階の扉まわり。既存の白い壁と天井から退けた面を、開口だけ残して張り直す。
export function threshold(wall,metal,edge){
 const b=builder(),k=i=>219.8+70.3/15*i
 b.arc(wall,c,3.9,k(9),264.4,F1,CEIL,null,1);b.arc(wall,c,3.9,282.6,k(14),F1,CEIL,null,1);b.arc(wall,c,3.9,264.4,282.6,F1+cab.open,CEIL,null,4)
 b.sector(wall,c,0,4,260,290,CEIL,6)
 landing(b,F1,metal,edge)
 return b.finish.bind(b)
}
