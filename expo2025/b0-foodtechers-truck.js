// 車1台の形。body は4台に共通、front は窓口の高さと掲示が違う面、opened と closed は営業中と閉店後で入れ替わる部分。
// 客から見える所だけを作る。車内は窓から見える壁と棚と機械まで。働く人とナンバーの数字は置かない。
import {AWNING,BACK,BOARDS,D,LINES,STANDS,TABLE,THINGS} from './b0-foodtechers-plan.js'
import {M} from './b0-foodtechers-kit.js'
const {PI,sin,cos,hypot}=Math
const {L,W,F,front:FR,rear:RR,roof}=D,[OA,OB]=D.open
const black=M('#101114',.85),dull=M('#17181b',.25),matt=M('#1d1e21'),rubber=M('#1a1a1c'),glassy=M('#252c30',1),steel=M('#b9bcbe',.5),rail=M('#c9ccce',.8),gold=M('#c79a4b',.4),grey=M('#4a4d50'),alu=M('#a4a8aa',.3)
const wall=M('#a3a6a4',0,0,.55),shelfWood=M('#a17c4e',0,0,.55),bench=M('#8b8f90',.3,0,.5),bin=M('#a3b0b6',0,0,.5),oven=M('#1b1b1e',.6,0,.3),lampOn=M('#fff6e4',0,1.2,2.6),vinyl=M('#f2c81e'),red=M('#d22f2c'),white=M('#e9e9e6'),orange=M('#e87a1f'),wood=M('#a87445'),stripe=M('#f3f1ec'),amber=M('#e8862a',.6),tail=M('#b3221f',.6)
const rims=[[M('#b98d3d',.7),M('#8f6a2c',.5),M('#d0a552',.8)],[M('#a5714a',.6),M('#7d5232',.4),M('#bd8a62',.7)]]
const arc=(x,y,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const e=a+(b-a)*i/n;return [x+r*cos(e),y+r*sin(e)]})

export function body(b){
 const m=b.mobile,n=m?10:20
 // 運転席。側面はタイヤの丸みを抜き、窓の面だけを内へ倒す。
 const low=[...arc(FR,.36,.43,.02,PI-.02,m?7:12),[3.60,.45],[3.60,1.27]],hood=[[4.885,1.27],[4.905,1.14],[4.965,.66],[4.985,.40],[4.6,.36]]
 b.extrude([...hood,...low],.105,1.815,black,true,false)
 const roofline=[[4.885,1.27],[4.64,2.0],[4.5,2.055],[3.72,2.07],[3.60,2.02],[3.60,1.27]],inw=(y)=>.105+.07*Math.max(0,y-1.27)/.8
 for(const [p,q] of roofline.slice(0,-1).map((p,i)=>[p,roofline[i+1]])){const [a,c]=[inw(p[1]),inw(q[1])];b.quad([[p[0],p[1],W-a],[p[0],p[1],a],[q[0],q[1],c],[q[0],q[1],W-c]],black)}
 for(const f of [0,1]){
  const P=([s,y],o=0)=>[s,y,f?W-inw(y)+o:inw(y)-o],face=(list,mat,o)=>{for(let i=1;i<list.length-1;i++){const t=[list[0],list[i],list[i+1]].map(q=>P(q,o));b.quad([t[0],t[1],t[2],t[2]],mat)}}
  face(roofline,black,0);face([[3.72,1.26],[4.55,1.26],[4.60,1.33],[4.50,1.91],[4.44,1.94],[3.72,1.95]],glassy,.005)
  face([[3.70,1.95],[4.46,1.95],[4.46,1.985],[3.70,1.985]],dull,.02)
  const w=f?1.815+.004:.105-.004
  for(const [p,q] of [[[3.60,1.262],[4.13,1.262]],[[4.13,1.262],[4.33,1.158]],[[4.33,1.158],[4.895,1.158]]])b.quad([[p[0],p[1]-.008,w],[q[0],q[1]-.008,w],[q[0],q[1]+.008,w],[p[0],p[1]+.008,w]],gold)
  b.box(4.70,4.80,.64,.71,f?1.815:.092,f?1.828:.105,amber);b.tube([3.79,1.09,f?1.812:.108],[3.79,1.09,f?1.826:.094],.075,dull,n,.075,true)
  b.box(3.755,3.80,1.075,1.105,f?1.826:.086,f?1.834:.094,steel)
 }
 // 前面。窓、格子、灯り。
 const lean=y=>y<1.14?4.965-(y-.66)*.125:y<1.27?4.905-(y-1.14)*.154:4.885-(y-1.27)*.3356,Z=(y,w,o=.004)=>[lean(y)+o,y,w]
 b.quad([Z(.66,W-.105,0),Z(.66,.105,0),Z(1.14,.105,0),Z(1.14,W-.105,0)],black);b.quad([Z(1.14,W-.105,0),Z(1.14,.105,0),Z(1.27,.105,0),Z(1.27,W-.105,0)],black)
 b.quad([Z(1.285,W-.16),Z(1.285,.16),Z(1.975,.215),Z(1.975,W-.215)],dull);b.quad([Z(1.32,W-.20,.008),Z(1.32,.20,.008),Z(1.94,.25,.008),Z(1.94,W-.25,.008)],glassy)
 for(const y of [.76,.83,.90])b.quad([Z(y,1.42),Z(y,.5),Z(y+.028,.5),Z(y+.028,1.42)],dull)
 for(const f of [0,1]){const k=w=>f?W-w:w,q=(a,mat,o)=>{const p=a.map(([y,w])=>Z(y,k(w),o));b.quad(f?p.reverse():p,mat)}
  q([[.70,.36],[.70,.125],[1.02,.125],[1.05,.30]],M('#c9cdce',1),.008);q([[1.03,.30],[1.02,.125],[1.17,.115],[1.17,.17]],amber,.008)
  b.quad([Z(1.158,k(.115)),Z(1.158,k(.33)),Z(1.172,k(.33)),Z(1.172,k(.115))],gold);b.quad([Z(1.158,k(.33)),Z(1.035,k(.50)),Z(1.05,k(.505)),Z(1.172,k(.335))],gold)}
 b.quad([Z(1.036,1.415),Z(1.036,.505),Z(1.05,.505),Z(1.05,1.415)],gold)
 b.box(4.9,5.0,.40,.66,.11,W-.11,black);b.box(4.86,4.965,.29,.40,.2,W-.2,dull)
 b.box(5.0,5.008,.44,.60,.80,1.12,white);for(const w of [.27,W-.27])b.tube([5.0,.53,w],[5.006,.53,w],.045,steel,n,.045,true)
 // 鏡と、屋根の荷台、室外機。
 for(const f of [0,1]){const w=f?W:0,o=f?1:-1;b.tube([4.72,1.28,f?W-.11:.11],[5.0,1.36,w+o*.17],.012,matt,5);b.tube([5.0,1.36,w+o*.17],[5.02,1.92,w+o*.20],.012,matt,5);b.slab([5.03,1.56,w+o*.19],[.05,.29,.17],matt);b.slab([5.002,1.56,w+o*.19],[.006,.25,.145],rail)}
 b.tube([5.05,1.86,-.21],[4.99,1.86,-.21],.10,matt,n,.10,true);b.tube([4.99,1.86,-.21],[4.986,1.86,-.21],.09,rail,n,.09,true)
 for(const w of [.28,.95,1.62])b.tube([3.62,2.17,w],[4.30,2.17,w],.022,dull,6);for(const s of [3.66,3.95,4.27])b.tube([s,2.15,.22],[s,2.15,1.70],.022,dull,6)
 for(const s of [3.66,4.27])for(const w of [.28,1.62])b.box(s-.03,s+.03,2.05,2.16,w-.03,w+.03,dull);b.tube([4.32,2.24,.24],[4.32,2.24,1.68],.03,dull,8);b.tube([3.62,2.30,.24],[4.28,2.30,.24],.02,dull,6);b.tube([3.62,2.30,1.68],[4.28,2.30,1.68],.02,dull,6)
 b.box(3.52,3.86,2.18,2.80,1.0,1.72,matt);b.tube([3.862,2.50,1.31],[3.868,2.50,1.31],.24,dull,n,.24,true);b.tube([3.869,2.50,1.31],[3.872,2.50,1.31],.07,grey,n,.07,true)
 // 荷台の箱。窓口の面は front が受け持つ。
 b.box(L-.05,L,.78,roof,0,W,black);b.box(0,L,.78,roof,W-.05,W,black);b.box(0,L,roof-.10,roof,0,W,dull);b.box(0,L,.72,.84,.02,W-.02,dull)
 b.box(0,.10,.78,roof,0,.05,black);b.box(0,.10,.78,roof,W-.10,W,black);b.box(0,.05,roof-.20,roof,0,W,black)
 for(const w of [.12,W-.12])b.box(-.012,0,2.83,2.87,w-.05,w+.05,amber)
 for(const w of [.35,.62])b.tube([.1,roof+.05,w],[L-.1,roof+.05,w],.022,rail,6);for(const s of [.3,1.7,3.1])b.box(s-.02,s+.02,roof,roof+.05,.30,.67,steel)
 // 日除けの箱は窓口の上端に沿う。
 b.box(.05,L-.02,2.70,2.835,-.13,0,black);b.box(.05,L-.02,2.735,2.75,-.134,-.13,steel)
 // 下回り。前後の車輪、燃料の箱、尾灯、番号のない板。
 b.box(.05,4.7,.50,.74,.42,.56,matt);b.box(.05,4.7,.50,.74,W-.56,W-.42,matt);b.box(3.42,3.62,.6,1.9,.25,W-.25,matt)
 for(const [s,w] of [[FR,.09],[RR,.06]])for(const f of [0,1]){const u=q=>f?W-q:q;b.lathe([s,.34,0],[[.215,u(w)],[.30,u(w-.004)],[.335,u(w+.03)],[.34,u(w+.10)],[.335,u(w+(s===RR?.42:.19))],[.22,u(w+(s===RR?.45:.21))]],rubber,n,'w')}
 b.tube([RR,.34,.2],[RR,.34,W-.2],.06,matt,6);b.tube([FR,.34,.2],[FR,.34,W-.2],.05,matt,6)
 b.box(2.1,2.9,.34,.68,.16,.52,dull);b.box(-.03,.05,.40,.56,.1,W-.1,matt);b.box(-.045,-.03,.44,.60,.80,1.12,white)
 for(const f of [0,1]){const w=f?W-.32:.08;b.box(-.05,-.03,.58,.68,w,w+.11,f?tail:amber);b.box(-.05,-.03,.58,.68,w+.11,w+.24,f?amber:tail)}
 // 前輪の脇に置いた黒と銀の輪留め板、水の重り。
 b.slab([4.56,.06,-.10],[.98,.045,.30],matt,.10,.10);b.tube([4.06,.035,-.27],[5.06,.035,-.17],.02,rail,6);b.box(3.36,3.66,0,.21,-.14,.14,grey);b.box(3.42,3.60,.21,.25,-.08,.08,grey)
}

// 車内。開いた窓からだけ見える。
function cabin(b,lift,theo){
 const m=b.mobile,y=D.sill+lift
 b.quad([[.06,.86,W-.06],[L-.06,.86,W-.06],[L-.06,2.78,W-.06],[.06,2.78,W-.06]].reverse(),wall);b.quad([[L-.055,.86,.05],[L-.055,.86,W-.06],[L-.055,2.78,W-.06],[L-.055,2.78,.05]],wall)
 b.quad([[.06,2.775,.05],[L-.06,2.775,.05],[L-.06,2.775,W-.06],[.06,2.775,W-.06]],wall);b.quad([[.06,.865,.05],[.06,.865,W-.06],[L-.06,.865,W-.06],[L-.06,.865,.05]],M('#5c5f61',0,0,.4))
 b.box(.12,theo?2.0:L-.1,y-.16,y-.12,.06,.52,bench)
 b.box(.2,1.9,y+.50,y+.53,W-.40,W-.07,shelfWood);for(let i=0;i<(m?2:4);i++)b.box(.28+i*.4,.60+i*.4,y+.53,y+.67,W-.36,W-.1,bin)
 b.box(1.95,2.45,y+.02,y+.42,W-.24,W-.06,M('#aeb2b1',.1,0,.5));b.box(.35,1.75,y-.05,y+.01,W-.55,W-.07,bench)
 b.box(L-.29,L-.06,2.44,2.70,.35,1.15,M('#b7bab9',.1,0,.55))
 b.box(.5,1.7,2.755,2.772,.75,.87,lampOn);if(!m)for(const s of [.7,1.35,2.1])b.lathe([s,2.62,.30],[[.004,.10],[.03,.07],[.04,.03],[.024,0],[0,-.004]],lampOn,8)
 if(theo){
  // 左の窓の奥で焼く機械。黒い箱、前の硝子、金属の芯、首の先の顔。
  b.box(2.24,3.02,.90,y+.52,.46,1.16,oven);b.box(2.33,2.93,y+.06,y+.42,.445,.46,M('#2a2623',.9,0,.4));for(const k of [.12,.24,.36])b.tube([2.35,y+k,.44],[2.91,y+k,.44],.014,M('#a4a7a9',.6,0,.6),6)
  b.box(2.20,3.06,y+.52,y+.56,.42,1.2,oven);b.tube([2.32,y+.56,.62],[2.32,y+.66,.55],.02,oven,6)
 }else b.box(2.5,2.95,y-.12,y+.22,.2,.5,bin)
}

export function front(b,t,at){
 const {id,lift}=t,m=b.mobile,sill=D.sill+lift,top=D.top,base=[D.board[0]+lift,D.board[1]+lift],shelf=D.shelf+lift,theo=id==='baum'||id==='kikori'
 const P=(e,s,y,w,h,mat=stripe,z=-.004)=>b.print(at[e],[s,y,z],[-w,0,0],[0,-h,0],mat)
 // 開口のまわり。窓の下は品書きの板、その下は棚と幕に隠れる。
 b.box(0,L,.78,sill,0,.045,black,'W');b.box(0,OA,sill,2.71,0,.045,black);b.box(OB,L,sill,2.71,0,.045,black);b.box(OA,OB,top,2.71,0,.045,black)
 b.box(.13,3.30,base[0],base[1],-.012,0,matt);b.box(OA,OB,sill-.025,sill+.012,-.03,.05,dull)
 b.box(.09,3.32,shelf-.03,shelf,-D.deep,-.004,black);for(const s of [.12,3.29])b.tube([s,shelf,-D.deep+.02],[s,shelf+.36,-.006],.006,rail,4)
 for(const [s,e,y] of [[0,.13,1.262],[3.32,L,1.262]])b.box(s,e,y-.008,y+.008,-.004,0,gold)
 // 幕は棚の下に掛かり、下の端が少したわむ。
 const c=at[id==='hotdog'?'dogBanner':id+'Banner'],n=m?6:16,u0=.10,u1=3.31,hang=shelf-.02,drop=hang-.11,X=i=>u1+(u0-u1)*i/n,Y=(i,j)=>hang-(drop+.05*(1-(2*i/n-1)**2))*j/3,Z=(i,j)=>-.035-.018*sin(i*2.1)*j/3-(j/3)*.03
 for(let j=0;j<3;j++)for(let i=0;i<n;i++)b.quad([[X(i),Y(i,j+1),Z(i,j+1)],[X(i+1),Y(i+1,j+1),Z(i+1,j+1)],[X(i+1),Y(i+1,j),Z(i+1,j)],[X(i),Y(i,j),Z(i,j)]],stripe,[[i,j+1],[i+1,j+1],[i+1,j],[i,j]].map(([k,l])=>[c.x+c.w*k/n,c.y-c.h*l/3]))
 // 扉の印と、車輪の金の皿。
 b.print(at.door,[4.84,1.105,.0995],[-.41,0,0],[0,-.235,0],M('#c79a4b'));b.print(at.mark,[4.925,1.262,1.045],[0,0,-.17],[.02,-.155,0],M('#c79a4b'));b.print(at.emblem,[4.962,.925,1.055],[0,0,-.19],[.017,-.13,0],M('#cfd2d3',.6));b.print(at.door,[L+.006,2.72,.62],[0,0,-.5],[0,-.29,0],M('#c79a4b'))
 const [a,d,e]=rims[t.rim],k=m?12:24;for(const [s,w] of [[FR,.09],[RR,.06]]){b.lathe([s,.34,0],[[.216,w-.002],[.205,w+.012],[.172,w+.03],[.15,w+.012],[.085,w],[.075,w-.03],[.045,w-.035],[0,w-.036]],[a,e,d,a,a,e,e,e],k,'w');if(!m)for(let i=0;i<8;i++){const q=PI*i/4;b.tube([s+.118*cos(q),.34+.118*sin(q),w+.004],[s+.118*cos(q),.34+.118*sin(q),w+.002],.018,M('#1a1510'),8,.018,true)}}
 // 床に置いた物。
 const g=THINGS[id]
 if(g.cooler){const [s0,s1,w0,w1]=g.cooler,s=(s0+s1)/2,w=(w0+w1)/2;b.box(s0,s1,.09,.78,w0,w1,white);b.box(s0-.004,s1+.004,.78,.86,w0-.004,w1+.004,orange);b.print(at.cooler,[s1-.04,.72,w0-.004],[-.16,0,0],[0,-.15,0],stripe)
  for(const [x,z] of [[s0+.05,w0+.05],[s1-.05,w0+.05],[s0+.05,w1-.05],[s1-.05,w1-.05]])b.tube([x,.04,z-.015],[x,.04,z+.015],.04,rubber,8,.04,true)
  // 上に立つ送風筒。クレープ車はまっすぐ、バウムクーヘン車は外へ傾く。もう1本は後部の幕の内側へ入る。
  const hose=M('#c9ccca',.2),k=m?8:14,o=id==='baum'?-.12:0,j=s+(id==='hotdog'?0:o);if(id!=='hotdog'){b.tube([s,.86,w],[j,1.13,w-Math.abs(o)*.3],.10,hose,k);b.tube([j,1.13,w-Math.abs(o)*.3],[j+o*.12,1.17,w-Math.abs(o)*.3],.106,orange,k,.106,true)}
  if(id!=='baum'){const q=[[s+.10,.87,w-.14],[s+.14,.99,w-.20],[s+.34,1.10,w-.36],[.05,1.22,w-.56]];b.tube(q[0],q[1],.095,orange,k);for(let i=2;i<q.length;i++)b.tube(q[i-1],q[i],.085,hose,k)}}
 if(g.steps){const [s0,s1,w0,w1]=g.steps,h=(s0+s1)/2;b.box(h,s1,.40,.43,w0,w1,grey);b.box(s0,h,.20,.23,w0,w1,grey);for(const w of [w0+.03,w1-.03])for(const [x,y] of [[s0+.03,.2],[h+.03,.4],[s1-.03,.4]])b.box(x-.02,x+.02,0,y,w-.02,w+.02,alu)}
 if(g.bench){const [s0,s1,w0,w1]=g.bench;b.box(s0,s1,.36,.40,w0,w1,grey);for(const s of [s0+.04,s1-.04])for(const w of [w0+.05,w1-.05])b.box(s-.022,s+.022,0,.36,w-.022,w+.022,dull)}
 if(g.stool){const [s0,s1,w0,w1]=g.stool,h=(w0+w1)/2;for(const [y,a,c] of [[.20,w0,h],[.38,h,w1]]){const n=m?1:4;for(let i=0;i<n;i++){const p=a+(c-a)*i/n;b.box(s0,s1,y,y+.03,p+.004,p+(c-a)/n-.004,grey)}for(const s of [s0+.05,s1-.05])for(const w of [a+.04,c-.04])b.box(s-.022,s+.022,0,y,w-.022,w+.022,dull)}}
 if(g.cone){const [s,w]=g.cone;b.box(s-.19,s+.19,0,.03,w-.19,w+.19,rubber);b.tube([s,.03,w],[s,.70,w],.13,vinyl,m?10:18,.028,true)}
 // 立て看板。軸の箱から布を引き上げる形。
 const S=STANDS[id]
 if(S){const [s,w,r]=S,d=[cos(r),-sin(r)],p=(u,y,o=0)=>[s+d[0]*u-sin(r)*o,y,w+d[1]*u-cos(r)*o],e=at[id==='hotdog'?'dogStand':id+'Stand']
  b.slab([s,.045,w],[.88,.09,.16],alu,r);b.print(e,p(.425,2.08,.012),[-.85*d[0],0,-.85*d[1]],[0,-1.98,0],stripe);b.quad([p(-.425,.10,.006),p(.425,.10,.006),p(.425,2.08,.006),p(-.425,2.08,.006)],white);b.tube(p(-.43,2.085),p(.43,2.085),.014,alu,6)}
 // 列の柱と赤い帯。
 const {posts,belts}=LINES[id],k2=m?8:14
 for(const [s,w] of posts)b.lathe([s,0,w],[[.175,0],[.172,.012],[.04,.035],[.032,.05],[.032,.82],[.037,.825],[.037,.915],[.03,.925],[0,.927]],[steel,steel,steel,rail,rail,matt,matt,rail,rail],k2)
 for(const [i,j] of belts){const p=posts[i],q=posts[j],l=hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l*.035,(q[1]-p[1])/l*.035],v=[(p[0]+q[0])/2,(p[1]+q[1])/2];const A=[p[0]+u[0],p[1]+u[1]],B=[q[0]-u[0],q[1]-u[1]];for(const [x,y,h,g] of [[A,v,.87,.855],[v,B,.855,.87]])b.quad([[x[0],h-.048,x[1]],[y[0],g-.048,y[1]],[y[0],g,y[1]],[x[0],h,x[1]]],red)}
 for(const [i,r] of BOARDS[id]??[]){const [s,w]=posts[i],d=[cos(r),-sin(r)],q=[-sin(r),-cos(r)],p=(u,y,o)=>[s+d[0]*u+q[0]*o,y,w+d[1]*u+q[1]*o],f=id==='baum'?'inBaum':id==='hotdog'?'inDog':'blank'
  b.tube([s,.92,w],[s,1.0,w],.012,matt,6);b.print(at[f],p(.145,1.34,.012),[-.29*d[0],0,-.29*d[1]],[0,-.36,0],stripe);b.print(at.blank,p(-.145,1.34,-.004),[.29*d[0],0,.29*d[1]],[0,-.36,0],stripe)}
 if(id==='crepe'){const [s0,s1,w0,w1]=TABLE.box,[s,w]=TABLE.pole,R=TABLE.shade,c1=M('#14635a'),c2=M('#0f4f48');b.box(s0,s1,.96,1.0,w0,w1,wood);b.box(s0+.05,s1-.05,.86,.96,w0+.05,w1-.05,wood,'Y');for(const x of [s0+.06,s1-.06])for(const z of [w0+.06,w1-.06])b.box(x-.035,x+.035,0,.86,z-.035,z+.035,wood)
  b.lathe([s,0,w],[[.24,0],[.24,.05],[.05,.07],[.03,.10]],matt,m?10:18);b.tube([s,.1,w],[s,2.55,w],.022,wood,8);for(let i=0;i<8;i++){const a=PI*i/4,c=PI*(i+1)/4,q=(e,r,y)=>[s+r*cos(e),y,w+r*sin(e)];b.quad([q(c,R,2.05),q(a,R,2.05),q(a,.02,2.5),q(c,.02,2.5)],i%2?c1:c2);b.quad([q(c,R,1.93),q(a,R,1.93),q(a,R,2.05),q(c,R,2.05)],c2);b.tube(q(a,.03,2.47),q(a,R,2.04),.008,wood,4)}}
}

// 顔と窓口の札、貼り紙。[印刷, 左端の s, 上端の y, 幅, 高さ]。写真を窓口の面へ起こして測った。
const SHEETS={
 crepe:[['reuseTop',3.08,2.383,.44,.315],['reuseLow',3.08,2.068,.44,.315],['face',1.74,2.40,.37,.205],['pickup',1.665,1.935,.32,.215],['smile',.645,2.09,.36,.205],['card',.93,1.94,.15,.21],['present',.28,2.05,.335,.46],['drink',.505,1.50,.335,.32]],
 hotdog:[['reuseLow',3.08,2.195,.43,.28],['noTray',2.585,2.08,.275,.195],['face',1.72,2.30,.34,.20],['pickup',1.71,2.06,.31,.21],['noTray',.545,2.37,.25,.20],['smile',.63,2.16,.34,.20],['rally',.23,2.245,.335,.47]],
 baum:[['theoCard',3.10,1.86,.36,.235],['face',1.66,2.26,.34,.20],['pickup',1.645,2.095,.305,.21],['card',.735,2.06,.155,.21],['smile',.56,2.22,.34,.20],['insta',.255,2.22,.33,.46],['rally',.34,1.75,.32,.46],['drink',.74,1.70,.315,.32],['reuseTop',3.62,1.96,.44,.32],['reuseLow',3.62,1.64,.44,.30],['present',3.56,1.318,.31,.445]],
 kikori:[['theoCard',3.10,1.86,.36,.235],['face',1.90,2.36,.34,.20],['rally',.10,1.95,.32,.46]]
}
const DISCS={
 crepe:[[3.157,1.513],[2.891,1.343],[2.634,1.527],[2.387,1.343],[2.128,1.513],[1.872,1.333],[1.524,1.513],[1.223,1.347],[.899,1.333],[.60,1.333]],
 hotdog:[[2.44,1.615],[2.174,1.483],[1.911,1.623],[1.655,1.483]],
 baum:[[2.703,1.56],[2.474,1.713],[2.14,1.553],[1.911,1.69],[1.645,1.553],[1.389,1.693],[1.167,1.55],[.922,1.687]],
 kikori:[[2.45,1.72],[2.14,1.56],[1.60,1.56],[1.24,1.72],[.96,1.56]]
}
// 窓の枠。[左端,右端,硝子の有無]。左の大きな窓は車によって引き違いか、上へ跳ねる。
export const PANES={
 crepe:[[3.12,2.24,1],[2.12,1.76,0],[1.72,1.30,1],[1.26,.92,0],[.88,.66,1],[.62,.22,1]],
 hotdog:[[3.08,2.18,1],[2.12,1.76,0],[1.72,1.32,1],[1.26,.80,0],[.74,.22,1]],
 baum:[[3.06,2.12,1],[1.98,1.76,0],[1.70,1.28,1],[1.20,.62,0],[.60,.20,1]],
 kikori:[[3.08,2.12,0],[2.06,1.44,1],[1.40,.66,0],[.62,.20,1]]
}
export function opened(b,t,at){
 const {id,lift}=t,m=b.mobile,sill=D.sill+lift,theo=id==='baum'||id==='kikori',bronze=M('#3a2c25',.3)
 cabin(b,lift,theo)
 // 後部。右の扉は後ろへ開いたまま、左は畳んだ幅だけが見える。
 b.box(-.94,-.01,.80,2.80,W-.035,W,black);for(const s of [-.72,-.24])b.tube([s,.85,W-.045],[s,2.75,W-.045],.012,rail,5);b.box(-.16,-.01,.80,2.80,.0,.07,black)
 for(const [i,[p,q]] of PANES[id].entries()){const f=i?bronze:dull,z=i%2?.03:.012,k=i?.022:.045,y0=sill+.012,y1=D.top;b.box(p,p+k,y0,y1,z,z+.03,f);b.box(q-k,q,y0,y1,z,z+.03,f);b.box(q,p,y0,y0+k,z,z+.03,f,'sS');b.box(q,p,y1-k,y1,z,z+.03,f,'sS')}
 // 跳ね上げた蓋。外の端がわずかに下がる。両脇を細い支柱が押さえる。
 const A=[2.62,-.02],B=[2.42,-.93],f=(s,h,o=0)=>[s,A[0]+(B[0]-A[0])*h+o,A[1]+(B[1]-A[1])*h]
 b.quad([f(OA-.03,1,.03),f(OB+.03,1,.03),f(OB+.03,0,.03),f(OA-.03,0,.03)].reverse(),black);b.quad([f(OA-.03,0),f(OB+.03,0),f(OB+.03,1),f(OA-.03,1)].reverse(),dull)
 for(const [p,q] of [[[OA-.03,1],[OB+.03,1]],[[OA-.03,0],[OA-.03,1]],[[OB+.03,1],[OB+.03,0]]])b.quad([f(...p),f(...q),f(...q,.03),f(...p,.03)],black)
 for(const s of [OA+.03,OB-.03])b.tube([s,2.12,-.012],f(s,.48),.011,rail,5);for(const s of [.7,1.7,2.7])b.box(s-.05,s+.05,2.585,2.625,-.05,-.005,steel)
 // 巻き出した日除けと2本の柱。表は白、裏は灰。
 const [p0,p1,r]=AWNING[id],a0=p0-.05,a1=p1+.06,n=m?2:5,w=i=>-.10-(r-.10)*i/n,y=i=>2.76-.40*i/n-.05*sin(PI*i/n)
 for(let i=0;i<n;i++){b.quad([[a0,y(i),w(i)],[a0,y(i+1),w(i+1)],[a1,y(i+1),w(i+1)],[a1,y(i),w(i)]].reverse(),M('#efeee9'));b.quad([[a0,y(i)-.006,w(i)],[a1,y(i)-.006,w(i)],[a1,y(i+1)-.006,w(i+1)],[a0,y(i+1)-.006,w(i+1)]].reverse(),M('#a9a7a1'))}
 b.box(a0-.02,a1+.02,2.30,2.39,-r-.045,-r+.02,black);b.print(at.fiamma,[a0+.42,2.365,-r-.049],[-.27,0,0],[0,-.044,0],stripe)
 for(const [s,o] of [[p0+.32,.55],[p1-.32,-.55]]){const e=[s+o,2.56,-r*.48];b.tube([s,2.70,-.12],e,.018,rail,6);b.tube(e,[s,2.36,-r+.03],.018,rail,6)}
 for(const s of [p0,p1]){b.tube([s,0,-r],[s,2.31,-r],.017,rail,6);b.box(s-.042,s+.042,.02,2.08,-r-.042,-r+.042,vinyl);b.box(s-.06,s+.06,0,.012,-r-.05,-r+.05,steel)}
 if(id==='baum'){const {s0,s1,w:z}=BACK,c=M('#1b1c1f');b.quad([[s0-.05,2.66,W],[s1+.05,2.66,W],[s1+.05,2.24,z],[s0-.05,2.24,z]].reverse(),c);b.box(s0-.06,s1+.06,2.18,2.26,z-.02,z+.03,black);for(const s of [s0,s1]){b.tube([s,0,z],[s,2.2,z],.017,rail,6);b.box(s-.042,s+.042,.02,2.0,z-.042,z+.042,vinyl)}}
 for(const [k,s,h,l,v] of SHEETS[id]){const out=s>L?-.05:k==='face'||k==='smile'?-.012:s<.36||h>D.board[1]+lift+.02&&s<.36?-.02:-.018;b.print(at[k],[s,h,out],[-l,0,0],[0,-v,0],k==='face'||k==='smile'?M('#ffffff',0,.1,.2):stripe)}
 // 紙の裏と、車の前で紙を吊るす細い棒。
 if(id==='baum'){b.box(3.18,3.62,.87,1.96,-.046,-.040,white);b.tube([3.40,1.96,-.043],[3.40,2.52,-.043],.006,rail,4)}
 const e=id==='hotdog'?'dog':id,k=m?14:28,R=.155
 DISCS[id].forEach(([s,h],i)=>{const c=at[e+(i+1)],z=-.018-.004*(i%2),q=j=>PI*2*j/k,o=b.v([s,h,z],[0,0,-1],stripe,[c.x+c.w/2,c.y-c.h/2]);const id0=[];for(let j=0;j<=k;j++)id0.push(b.v([s-R*cos(q(j)),h+R*sin(q(j)),z],[0,0,-1],stripe,[c.x+c.w*(.5+.497*cos(q(j))),c.y-c.h*(.5-.497*sin(q(j)))]));for(let j=0;j<k;j++)b.tri(o,id0[j],id0[j+1])})
 b.print(at.small,[3.27,D.board[0]+lift+.085,-.016],[-.25,0,0],[0,-.072,0],M('#c79a4b'))
}
export function closed(b,t,at){
 // 閉店後は後部の両開きの扉も閉じる。
 for(const [p,q] of [[.05,W/2-.004],[W/2+.004,W-.05]])b.box(-.03,.0,.84,2.72,p,q,black);for(const w of [.62,1.30]){b.tube([-.045,.90,w],[-.045,2.66,w],.013,rail,5);b.box(-.07,-.03,1.28,1.32,w-.09,w+.09,steel)}
 const {lift}=t,sill=D.sill+lift,y0=sill-.02,y1=2.63,z=-.032
 b.box(OA-.03,OB+.03,y0,y1,z,-.004,black,'W')
 for(const [a,c,e,f] of [[OA+.05,OB-.05,y0+.05,y0+.062],[OA+.05,OB-.05,y1-.072,y1-.06],[OA+.05,OA+.062,y0+.05,y1-.06],[OB-.062,OB-.05,y0+.05,y1-.06]])b.quad([[c,e,z-.003],[a,e,z-.003],[a,f,z-.003],[c,f,z-.003]],gold)
 const h=Math.min(.42,(y1-y0)*.5),w=h*at.wide.ratio;b.print(at.wide,[2.92,(y0+y1)/2+h/2,z-.004],[-w,0,0],[0,-h,0],M('#c79a4b'))
 for(const s of [.55,1.7,2.85])b.box(s-.04,s+.04,y0+.0,y0+.05,z-.02,z,steel);for(const s of [.7,1.7,2.7])b.box(s-.05,s+.05,2.585,2.64,-.06,z,steel)
 b.box(.08,L-.05,2.69,2.75,-.18,-.13,black);b.print(at.fiamma,[.55,2.738,-.184],[-.27,0,0],[0,-.044,0],stripe)
 b.print(at.small,[3.27,D.board[0]+lift+.085,-.016],[-.25,0,0],[0,-.072,0],M('#c79a4b'))
}
// 透ける面。窓の硝子と、後部に垂らした透明な幕。
export function sheer(b,t){
 const {id,lift}=t,m=b.mobile,sill=D.sill+lift,W0=M('#ffffff')
 for(const [i,[p,q,g]] of PANES[id].entries())if(g){const z=i%2?.045:.027;b.quad([[p,sill+.03,z],[q,sill+.03,z],[q,D.top-.02,z],[p,D.top-.02,z]],W0,[[0,0],[1,0],[1,0],[0,0]])}
 if(id==='kikori'){const s0=2.14,s1=3.06,y=D.top-.03;b.quad([[s1,y-.10,-.62],[s0,y-.10,-.62],[s0,y,-.0],[s1,y,-.0]],W0,[[0,0],[1,0],[1,0],[0,0]])}
}
export function curtain(b){
 const m=b.mobile,n=m?6:16,W0=M('#ffffff');for(let i=0;i<n;i++){const p=i/n,q=(i+1)/n,Z=k=>.09+k*(W-.2),S=(k,y)=>-.03-.03*sin(k*19)-(y<1?.05*sin(k*7):0);b.quad([[S(p,.8),.86,Z(p)],[S(q,.8),.86,Z(q)],[S(q,3),2.70,Z(q)],[S(p,3),2.70,Z(p)]],W0,[[p,1],[q,1],[q,1],[p,1]])}
}
