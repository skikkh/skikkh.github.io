// P19 右棟の店 La Poutinerie の造形。入口、奥の注文台、右手の受取台、境の向こうの調理場、左の小物棚、上の被覆管。
// 位置と大きさは 2025-07-25 20:45 の店内写真を右棟の測量面に合わせて求めた。人物と、読めない札の字は作らない。
import {Shop,Q,A,G,badge,rand} from './p19-food-kit.js'
import {region} from './p19-food-print.js'
import * as P from './p19-food-plan.js'
const {F,sw,se,back,ne,ceiling}=P,z=A.room
const cream=[.86,.80,.69],drab=[.74,.67,.56],timber=[.88,.65,.41],white=[.93,.92,.89],steel=[.92,.90,.86],black=[.045,.043,.045],red=[.80,.075,.08],foil=[.83,.80,.75],alu=[.74,.70,.62]
const dark=[[1.07,0.77,0.53],[0.92,0.62,0.42],[0.74,0.48,0.32],[0.66,0.43,0.28],[0.98,0.68,0.47]],pale=[[.90,.70,.43],[.82,.61,.35],[.72,.51,.28]],honey=[[.60,.45,.29],[.55,.40,.24],[.48,.33,.19]],pine=[[0.81,0.67,0.47],[0.76,0.60,0.40],[0.84,0.71,0.52],[0.71,0.55,0.35]],bright=[[1.19,.93,.58],[1.08,.81,.47],[.95,.68,.38]]
const H=y=>y+F
// 屋根の下面。床からの高さで、上へ抜ける管と吊り材の端を屋根の中まで延ばす。
const roof=(s,v)=>P.ceiling(s,v)-F+.05
const turned=(o,a)=>{const c=Math.cos(a),s=Math.sin(a);return (l,m)=>[o[0]+l*c-m*s,o[1]+l*s+m*c]}
const card=(k,p,name,kind=Q.print,zone=z,c=[1,1,1])=>{const r=region(name);k.poly(p,c,kind,zone,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])}
const wood=(k,o,d,g,c=timber,turn=0,zone=z)=>k.box(o,d,c,Q.wood,zone,turn,g)
// 天板。PC では縁を面取りし、携帯では箱のまま。
const top=(k,o,d,g,c=timber,mobile=false,kind=Q.wood,shade=1)=>mobile?k.box(o,d,c,kind,z,0,g):k.board(o,d,c,kind,z,0,g,.005,shade)
const disk=(k,[s,y,v],r,c,kind=Q.matte,n=14,a=0,zone=z)=>{const o=[];for(let j=0;j<n;j++){const t=j/n*Math.PI*2;o.push([s+r*Math.cos(t),y,v+r*Math.sin(t)])}k.poly(o,c,kind,zone,o.map(()=>[a,0]))}
const pot=(k,[s,v],y,r,h,c=steel,zone=z)=>{k.lathe([s,v],[[r*.96,H(y)],[r,H(y+.01)],[r,H(y+h)],[r*1.05,H(y+h+.006)],[r*.95,H(y+h+.008)],[r*.94,H(y+h*.8)]],c,Q.steel,zone,18)}

// 傾いた外壁の内張り、屋根裏、床。殻との隙間は開口の見込みで受ける。
function shell(k){
 const floor=[[back,sw(back)],[279.06,sw(279.06)],[se(63.41),63.41],[se(63.41)+P.entry.deep,63.41],[se(65.68)+P.entry.deep,65.68],[se(65.68),65.68],[se(ne),ne],[back,ne]]
 k.flat(floor,F,[.085,.082,.080],Q.floor,z)
 // 入口の床を前庭の高さへ落とす。
 const e0=se(63.41)+P.entry.deep,e1=se(65.68)+P.entry.deep;k.poly([[e0,F,63.41],[e1,F,65.68],[e1+.55,.004,65.68],[e0+.55,.004,63.41]],[.42,.41,.40],Q.matte,A.yard)
 // 南西の壁と南東の壁の角。二つの傾いた面の交線を高さごとに解く。
 const corner=y=>{let v=61;for(let j=0;j<30;j++)v=sw(se(v,y),y);return [se(v,y),y,v]}
 const rise=f=>{let y=6;for(let j=0;j<40;j++){const q=f(y);y=ceiling(q[0],q[2])}return f(y)}
 const c0=corner(F),c1=rise(corner),a1=rise(y=>[back,y,sw(back,y)]),n1=rise(y=>[se(ne,y),y,ne]),b1=[back,ceiling(back,ne),ne]
 const w=P.window,d=P.entry,flat2=(l,e)=>l.map(p=>[p[e],p[1]])
 k.plate([[back,F],[c0[0],F],[c1[0],c1[1]],[a1[0],a1[1]]],[flat2([w.low[0],w.low[1],w.top[1],w.top[0]],0)],(s,y)=>[s,y,sw(s,y)],[.98,.86,.70],Q.matte,z)
 k.plate([[c0[2],F],[ne,F],[n1[2],n1[1]],[c1[2],c1[1]]],[[[63.41,F+.001],[65.68,F+.001],...flat2([d.top[1],d.top[0]],2)]],(v,y)=>[se(v,y),y,v],drab,Q.matte,z)
 k.poly([[back,F,ne],[se(ne),F,ne],n1,b1],cream,Q.matte,z)
 k.poly([a1,c1,n1,b1],[.66,.60,.50],Q.matte,z)
 // 奥の壁。縦桟の上端から屋根まで。
 k.poly([[back,H(2.98),sw(back,H(2.98))],[back,H(2.98),ne],b1,a1],cream,Q.matte,z)
 // 敷居の測量面と床の間。開口の両脇を床まで延ばす。
 for(const v of [63.41,65.68])k.poly([[se(v,F),F,v],[se(v,F)+d.deep,F,v],[se(v)+d.deep,.29,v],[se(v),.29,v]],drab,Q.matte,z)
 // 白い布で塞いだ南西の開口。手前の上の角だけ外が見える。
 const cloth=[[272.49,.25],[275.05,.25],[274.52,1.86],[274.17,2.38],[273.54,2.87],[272.95,2.99]]
 k.plate(cloth,[],(s,y)=>[s,y,sw(s,y)+.03+.012*Math.sin(s*9)],[.95,.88,.76],Q.cloth,z,(s,y)=>[s,y])
 // 鴨居に沿う細い灯
 k.poly([[272.95,3.005,sw(272.95,3.005)-.03],[274.78,2.655,sw(274.78,2.655)-.03],[274.78,2.655,sw(274.78,2.655)-.10],[272.95,3.005,sw(272.95,3.005)-.10]],[1,.93,.80],Q.lamp,z,Array(4).fill([1.15,0]))
}
// 壁に出た骨組。隅の傾いた柱、開口の上の梁、奥の右の柱と筋交い。
function frame(k){
 const post=(s0,s1,out,y0,y1,c)=>{const q=(s,y,o)=>[s,y,sw(s,y)+o];for(const f of [[[s0,out],[s1,out]],[[s1,0],[s1,out]],[[s0,0],[s0,out]]])k.poly([q(f[0][0],y0,f[0][1]),q(f[1][0],y0,f[1][1]),q(f[1][0],y1,f[1][1]),q(f[0][0],y1,f[0][1])],c,Q.matte,z)}
 post(272.11,272.36,.20,F,6.6,cream);post(272.362,272.47,.07,F,3.02,[.36,.31,.25])
 // 開口の上の梁は鴨居と同じ勾配で手前へ下がる。
 const y=s=>3.13-(s-272.9)*.19,q=(s,h,o)=>[s,y(s)+h,sw(s,y(s)+h)+o]
 for(const [a,b] of [[[0,0],[0,.17]],[[0,.17],[.25,.17]],[[.25,.17],[.25,0]]])k.poly([q(272.36,...a),q(278.7,...a),q(278.7,...b),q(272.36,...b)],cream,Q.matte,z)
 for(const s of [273.35,274.05,274.75])k.box([s,y(s)+.13,sw(s,y(s)+.13)+.175],[.02,.05,.01],[.30,.24,.18],Q.metal,z)
 k.box([back+.13,3.0,66.92],[.24,5.7,.17],[.97,.92,.80],Q.matte,z);k.lathe([back+.26,66.9],[[.045,H(3.44)],[.045,H(3.40)],[.036,H(3.36)],[0,H(3.335)]],black,Q.metal,z,12)
 k.beam([272.80,H(2.55),ne-.052],[273.70,H(3.66),ne-.052],.10,.15,[1.10,1.03,.85],Q.matte,z)
}
// 奥の壁。縦桟、両開きの扉、画面、赤い丸い印、扇風機。
function rear(k,mobile){
 const v0=sw(back)+.12,at=v=>v-v0,L=66.86-v0,d=[at(64.88),at(66.58),H(2.08)]
 // 表は +s 側。a から b へ向かって左が表になるよう、v の大きい側から張る。
 const flip=t=>L-t,marks=[61.83,64.25].map(v=>({faces:badge([flip(at(v)),H(2.36)],.24).map(f=>f.map(([x,y])=>[2*flip(at(v))-x,y])),color:red}))
 k.slats([back+.004,66.86],[back+.004,v0],F,H(2.98),{pitch:.0365,width:.022,depth:.02,tones:dark,seed:21,marks,holes:[[flip(d[1]),flip(d[0]),d[2]]],sides:!mobile})
 const s=back+.03
 k.box([s,H(1.03),65.305],[.035,2.06,.835],[.80,.71,.57],Q.matte,z);k.box([s,H(1.03),66.155],[.035,2.06,.835],[.80,.71,.57],Q.matte,z);k.box([s-.01,H(1.03),65.73],[.02,2.06,.014],[.07,.055,.045],Q.matte,z)
 for(const v of [64.875,66.585])k.box([s,H(1.04),v],[.046,2.08,.025],[.70,.61,.48],Q.matte,z);k.box([s,H(2.075),65.73],[.046,.025,1.73],[.70,.61,.48],Q.matte,z)
 k.box([s+.04,H(1.995),65.06],[.05,.055,.21],[.62,.57,.49],Q.metal,z);k.box([s+.02,H(1.465),65.25],[.008,.145,.70],[.90,.81,.65],Q.matte,z);card(k,[[s+.026,H(1.40),64.92],[s+.026,H(1.40),65.58],[s+.026,H(1.53),65.58],[s+.026,H(1.53),64.92]],'plate')
 k.box([back+.026,H(1.775),64.24],[.008,.27,.20],white,Q.matte,z)
 // 画面。横1.45m、高さ81cm
 const q=back+.075;k.box([q-.02,H(2.335),63.04],[.05,.83,1.47],black,Q.metal,z);card(k,[[q+.007,H(1.955),62.335],[q+.007,H(1.955),63.745],[q+.007,H(2.715),63.745],[q+.007,H(2.715),62.335]],'screen',Q.screen);k.box([q,H(1.915),62.47],[.02,.012,.02],[1,.15,.1],Q.lamp,z,0,.9)
 fan(k,[back+.17,H(2.60),65.42],.235,[1,0,0],[back+.02,H(2.30),65.36],mobile)
 // 扇風機の下から右の扉の上を回る電源の線
 k.tube([[back+.05,H(2.27),65.37],[back+.04,H(2.12),65.62],[back+.05,H(2.13),65.98],[back+.05,H(2.14),66.2]],.007,black,Q.metal,z,{sides:4,step:.12})
 fan(k,[273.30,H(2.92),61.66],.205,[.18,-.42,.89],[272.42,H(2.80),sw(272.42,2.8)+.115],mobile)
}
// 壁掛け扇風機。赤い羽根と黒い籠。n は風の向き、m は取付位置。
function fan(k,c,r,n,m,mobile){
 const l=Math.hypot(...n);n=n.map(v=>v/l);const u=Math.abs(n[1])>.9?[1,0,0]:[-n[2]/Math.hypot(n[0],n[2]),0,n[0]/Math.hypot(n[0],n[2])],w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]
 const at=(a,q,o=0)=>[0,1,2].map(j=>c[j]+(u[j]*Math.cos(a)+w[j]*Math.sin(a))*q+n[j]*o),N=mobile?14:22
 for(const [q,o] of [[r,0],[r*.72,.045],[r*.72,-.045]])for(let j=0;j<N;j++)k.rod(at(j/N*6.2832,q,o),at((j+1)/N*6.2832,q,o),.005,black,Q.metal,z,4)
 for(let j=0;j<(mobile?8:16);j++){const a=j/(mobile?8:16)*6.2832;for(const e of [-1,1]){k.rod(at(a,.03,.06*e),at(a,r*.72,.045*e),.0028,black,Q.metal,z,3);k.rod(at(a,r*.72,.045*e),at(a,r,0),.0028,black,Q.metal,z,3)}}
 for(let j=0;j<3;j++){const a=j/3*6.2832,o=[];for(let i=0;i<=6;i++)o.push(at(a+.1+i/6*1.5,r*(.62+.28*Math.sin(i/6*3.14)),.02-.04*i/6));o.push(at(a+.9,.03,0));k.poly(o,[.62,.09,.06],Q.glass,z)}
 k.rod(at(0,0,.07),at(0,0,-.13),.045,black,Q.metal,z,10);k.rod(at(0,0,-.12),m,.022,black,Q.metal,z,6);k.box(m,[.07,.14,.09],black,Q.metal,z)
}
// 注文台。縦桟の前面、明るい木の天板、赤い丸い印と AIR CANADA の字。
function order(k,mobile){
 const {s0,s1,v0,v1,h}=P.counter,L=v1-v0,r=region('line'),flip=t=>L-t
 const cv=63.045,t=flip(cv-v0),c=[t,H(.575)]
 k.slats([s1-.018,v1],[s1-.018,v0],H(.10),H(h-.035),{pitch:.0405,width:.021,depth:.018,tones:bright,seed:5,back:[.20,.085,.05],sides:!mobile,marks:[{faces:badge(c,.155),color:[1.0,.20,.15]}],decal:{x0:t-.27,x1:t+.27,y0:H(.335),y1:H(.395),uv:[r[0],r[1],r[2],r[3]]}})
 k.box([(s0+s1)/2-.03,H(.05),(v0+v1)/2],[s1-s0-.08,.10,L-.04],[.30,.24,.19],Q.matte,z);top(k,[(s0+s1)/2,H(h-.0175),(v0+v1)/2],[s1-s0+.03,.035,L+.03],G.v,timber,mobile,Q.wood,.91)
 wood(k,[(s0+s1)/2-.01,H(.54),v1-.012],[s1-s0-.02,.87,.024],G.y,[.90,.77,.55]);wood(k,[(s0+s1)/2-.01,H(.54),v0+.012],[s1-s0-.02,.87,.024],G.y,[.90,.77,.55])
 // 台の上。銀の機械、鍋、紙コップの束、紙の箱、筒と小瓶
 const y=h;k.box([273.36,H(y+.14),62.90],[.42,.28,.60],steel,Q.steel,z,0,1);k.lathe([273.585,62.98],[[0,H(y+.14)],[.05,H(y+.14)]],black,Q.metal,z,12);{const o=[];for(let j=0;j<14;j++){const a=j/14*6.2832;o.push([273.576,H(y+.155+.062*Math.sin(a)),63.02+.062*Math.cos(a)])}k.poly(o,black,Q.metal,z);k.rod([273.57,H(y+.155),63.02],[273.63,H(y+.155),63.02],.05,black,Q.metal,z,12)}
 k.box([273.30,H(y+.315),62.98],[.26,.07,.26],[.10,.09,.09],Q.metal,z);k.box([273.33,H(y+.335),63.22],[.16,.11,.14],[.45,.44,.42],Q.metal,z);pot(k,[273.32,63.40],y+.28,.085,.21)
 k.box([273.36,H(y+.14),63.38],[.42,.28,.34],[.55,.54,.52],Q.steel,z,0,1)
 for(const [v,n] of [[62.84,7],[62.91,9],[62.99,11]])for(let j=0;j<n;j++)k.lathe([273.62,v],[[.030,H(y+j*.022)],[.041,H(y+.095+j*.022)],[.043,H(y+.098+j*.022)]],white,Q.matte,z,mobile?8:12)
 for(const [v,e] of [[63.38,.235],[63.51,.26]])k.box([273.622,H(y+e/2),v],[.10,e,.118],[1.,.82,.56],Q.matte,z);k.box([273.622,H(y+.05),63.62],[.12,.10,.07],[.60,.57,.52],Q.matte,z)
 k.lathe([273.58,63.76],[[.045,H(y)],[.045,H(y+.165)],[0,H(y+.165)]],[.63,.60,.54],Q.matte,z,14);k.lathe([273.62,63.89],[[.026,H(y)],[.026,H(y+.07)],[.012,H(y+.09)],[.012,H(y+.11)],[0,H(y+.11)]],black,Q.metal,z,10)
}
// 左の低い木の棚と、黒い扉の冷蔵庫、手前のガラス扉の冷蔵庫
function left(k,mobile){
 const e=P.shelf,at=turned(e.o,e.turn),pl=[.84,.66,.42],b=(l,y,m,d,g,c=pl)=>{const p=at(l,m);wood(k,[p[0],H(y),p[1]],d,g,c,e.turn)}
 const [l,w]=e.d;b(0,e.h-.012,0,[l,.024,w],G.v);b(0,.04,0,[l,.024,w],G.v);b(0,.48,0,[l-.02,.02,w-.04],G.v);b(-l/2+.008,.45,0,[.012,.90,w-.006],G.y,[.58,.44,.27]);for(const m of [-w/2+.012,0,w/2-.012])b(.003,.45,m,[l-.006,.895,.022],G.y)
 for(const [m,h,d,c] of [[-.30,.17,[.16,.17,.20],[.82,.76,.66]],[-.12,.10,[.18,.10,.14],[.30,.20,.13]],[.10,.055,[.24,.055,.32],[.80,.62,.38]],[.342,.052,[.230,.052,.15],[.86,.74,.54]]]){const p=at(.02,m);k.box([p[0],H(e.h+h/2),p[1]],d,c,Q.matte,z,e.turn)}
 for(let j=0;j<5;j++){const p=at(.03+.05*(j%2),.02+j*.075);k.bag([p[0],H(e.h+.05),p[1]],[.085,.11,.03],[[.83,.52,.26],[.90,.80,.66],[.72,.33,.18]][j%3],z,1.7,.3,3)}
 const c=P.cooler,[s,v]=c.o,[a,g]=c.d;k.box([s,H(1.0),v],[a,2.0,g],[.72,.62,.53],Q.matte,z);k.box([s,H(.93),v+g/2+.008],[a-.03,1.78,.02],[.13,.10,.085],Q.glass,z);k.box([s,H(1.905),v+g/2+.008],[a-.03,.15,.02],[.40,.38,.38],Q.metal,z);k.box([s-a/2+.06,H(1.0),v+g/2+.03],[.02,.5,.02],[.5,.5,.5],Q.metal,z)
 // ガラス扉の冷蔵庫。扉は通路側。中は棚と色の並びだけを写し、商品名は入れない。
 const f=P.fridge,t=turned(f.o,f.turn),[L,D]=f.d,x=(l,y,m,d,c,kind=Q.matte,a=0)=>{const p=t(l,m);k.box([p[0],H(y),p[1]],d,c,kind,z,f.turn,a)}
 x(0,1.0,-D/2+.030,[L-.062,1.88,.03],[.20,.21,.21]);for(const e of [-1,1]){for(const m of [-1,1])x(e*(L/2-.015),1.03,m*(D/2-.015),[.03,1.9,.03],white);x(e*(L/2-.015),1.89,0,[.03,.18,D-.03],white)}x(0,1.985,0,[L,.03,D],white);x(0,.22,0,[L,.30,D-.02],white);x(0,1.86,D/2-.02,[L-.062,.22,.038],white)
 {const q=(l,y)=>{const p=t(l,D/2+.003);return [p[0],H(y),p[1]]};k.poly([q(-L/2+.02,1.76),q(L/2-.02,1.76),q(L/2-.02,1.955),q(-L/2+.02,1.955)],[.16,.22,.62],Q.lamp,z,Array(4).fill([.85,0]));{const e=(l,y)=>{const p=t(l,D/2+.0055);return [p[0],H(y),p[1]]};card(k,[e(-L/2+.17,1.775),e(-L/2+.03,1.775),e(-L/2+.03,1.925),e(-L/2+.17,1.925)],'flag')}}
 const next=rand(8);for(let j=0;j<5;j++){const y=.42+j*.265;x(0,y,.0,[L-.067,.012,D-.08],[.78,.80,.80],Q.metal);for(let i=0;i<(mobile?4:7);i++){const c=[[.80,.72,.58],[.74,.24,.18],[.86,.84,.78],[.46,.30,.18]][next()*4|0];x(-L/2+.08+i*(L-.14)/(mobile?4:7),y+.085,.16,[.055,.15,.06],c)}}
 for(const e of [-1,1])x(e*(L/2-.02),1.06,D/2+.012,[.035,1.36,.025],white);x(0,.40,D/2+.012,[L,.035,.025],white);x(0,1.735,D/2+.012,[L,.035,.025],white);
 x(-L/2+.13,.20,D/2-.005,[.08,.07,.012],[.05,.05,.055],Q.metal);x(-L/2+.05,.21,D/2-.005,[.03,.05,.012],[.12,.42,.78]);for(const a of [-1,1])for(const b of [-1,1]){const p=t(a*(L/2-.08),b*(D/2-.08)),q=t(a*(L/2+.03),b*(D/2+.05));k.rod([p[0],H(.075),p[1]],[q[0],H(.012),q[1]],.012,black,Q.metal,z,5)}
}
// 口を絞って吊るした菓子の袋。皺で張り出しがばらつく。
function pouch(k,[s,v],y,c,next,mobile,size=1){
 const n=mobile?5:8,rows=[[.020,.022],[.007,.002],[.028,-.042],[.045,-.106],[.049,-.170],[.032,-.216],[.002,-.226]],turn=next()*6,flat=.62+.2*next(),wave=rows.map(()=>Array.from({length:n},()=>.80+.42*next()))
 k.sheet((i,j)=>{const m=Math.round(j*6),e=Math.round(i*n)%n,a=e/n*6.2832,r=rows[m][0]*wave[m][e],x=Math.cos(a)*r,w=Math.sin(a)*r*flat;return [s+(x*Math.cos(turn)-w*Math.sin(turn))*size,y+rows[m][1]*size,v+(x*Math.sin(turn)+w*Math.cos(turn))*size]},n,6,c,Q.glass,z)
}
// 通路の左の小物棚。白い細い鋼の枠と金網の棚板、木箱、天板の金網の掛け具。幅32cm、高さ1.1m、長さ0.5m台の二台が縦に続く。
function goods(k,mobile){
 const next=rand(17),pack=[[.98,.84,.72],[1.,.93,.84],[.93,.70,.60],[.96,.88,.76]],kraft=[[.62,.34,.14],[1.,.82,.52],[.72,.43,.20],[.97,.74,.48]]
 {const e=P.racks[0],at=turned(e.o,e.turn),[L,W]=e.d,post=.026,b=(l,y,m,d,c=white,kind=Q.metal,a=0)=>{const p=at(l,m);k.box([p[0],H(y),p[1]],d,c,kind,z,e.turn,a)}
  const mid=L/2-.575
  for(const l of [-(L-post)/2,mid-post/2-.001,mid+post/2+.001,(L-post)/2])for(const m of [-1,1])b(l,e.h/2,m*(W-post)/2,[post,e.h,post],[.73,.69,.62])
  // 棚板は金網。縁は明るい細い棒と、それに付く少し暗い帯。天板は棒が上、中の段は棒が下に写る。[高さ, 棚板と棒の色, 帯の高さのずれ, 帯の太さ, 帯の色]
  // 外枠の内面まで金網を延ばす。格子の間隔は実寸のまま。
  const glow=[1.24,1.30,1.50],rail=.012,inset=(post+rail)/2
  for(const [y,c,o,t,d] of [[e.h-.009,glow,-.014,.016,[.45,.42,.40]],[.616,[1.75,1.80,1.95],.025,.036,[.78,.78,.77]],[.026,[1.75,1.62,1.40]]]){
   for(const [o1,t1,c1] of o?[[0,.012,c],[o,t,d]]:[[0,.012,c]]){for(const m of [-1,1])b(0,y+o1,m*(W-post)/2,[L-post,t1,rail],c1);for(const l of [-(L-post)/2,mid,(L-post)/2])b(l,y+o1,0,[rail,t1,W-post],c1)}
   const h=y+(o>0?o:.004),q=(l,m)=>{const p=at(l,m);return [p[0],H(h),p[1]]},a=L/2-inset,w=W/2-inset;k.poly([q(-a,-w),q(a,-w),q(a,w),q(-a,w)],y<.1?[1.6,1.42,1.18]:y<1?[1.05,1.02,.95]:glow,Q.wire,z,[[0,0],[2*a,0],[2*a,2*w],[0,2*w]].map(p=>[p[0]+4,p[1]]))}
  // 通路側の側面へ、棚板の縁から縦に回る細かい白い金網。枠は四周の細い棒
  const mesh=(a,c,y0,y1)=>{const m=W/2+.004,q=(l,y,o=0)=>{const p=at(l,m-o);return [p[0],H(y),p[1]]};for(const o of [0,.009])k.poly([q(c,y0,o),q(a,y0,o),q(a,y1,o),q(c,y1,o)],[2.60,2.35,2.02],Q.wire,z,[[0,y0],[a-c,y0],[a-c,y1],[0,y1]].map(p=>[p[0]+o,p[1]+2+o]))
   for(const l of [a,c])b(l,(y0+y1)/2,m,[.010,y1-y0,.010]);for(const y of [y0,y1])b((a+c)/2,y,m,[Math.abs(a-c),.010,.010])}
  mesh(L/2-.29,L/2-.55,.15,.83);mesh(L/2-.82,L/2-1.064,.26,.83)
  // 木箱。上の箱は手前の短い面に角の丸い手掛け穴と、板の継ぎ目
  const chest=(l,y,s,c,slot,seam)=>{const p=at(l,0);k.crate([p[0],H(y),p[1]],s,c,z,e.turn,false);const face=(m,h,o)=>{const q=at(l+s[0]/2+o,m);return [q[0],H(y+h),q[1]]},[c0,h0,w,h]=slot,n=mobile?3:5,r=h/2,ring=[]
   for(const e of [1,-1])for(let j=0;j<=n;j++){const a=(e>0?-1:1)*Math.PI/2+j/n*Math.PI;ring.push(face(c0+e*(w/2-r)+Math.cos(a)*r,h0+Math.sin(a)*r,.0015))}k.poly(ring.reverse(),[.15,.085,.04],Q.matte,z)
   for(const h of seam){const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>face(a*(s[2]/2-.002),h+b*.0016,.0012));k.poly(q.reverse(),c.map(v=>v*.42),Q.matte,z)}}
  const fill=(l,y,span,h,list,count,w,high=false)=>{for(let j=0;j<count;j++){const p=at(l+(next()-.5)*span[0],(next()-.5)*span[1]),up=h*(.2+.25*next()),tall=.125+.04*next(),over=(j%2||high)&&!mobile;k.bag([p[0],H(over?y+up:y-.012),p[1]],[w,over?tall:tall+up*.8,.052],list[next()*list.length|0],z,e.turn+next()*3,(next()-.5)*1.9,mobile?3:5)}}
  const f=L/2-.030
  chest(f-.25,.648,[.50,.156,.270],[.87,.87,.73],[.030,.113,.107,.036],[.080]);fill(f-.25,.655,[.36,.17],.15,kraft,mobile?7:13,.125)
  // 上の箱の通路側から奥の台へ、乳色と橙の袋。奥の台の上段は天板のすぐ下まで詰まる
  for(const [l,y,w,h] of [[f-.30,.745,.27,.175],[f-.60,.66,.13,.19]]){const p=at(l,W/2-.075);k.bag([p[0],H(y),p[1]],[w,h,.07],[1.10,.95,.68],z,e.turn,0,mobile?3:5)}
  const spice=[[.92,.58,.32],[1.,.56,.20],[.66,.32,.12],[.80,.56,.36]],warm=[[1.,.76,.48],[.96,.80,.54],[1.05,.92,.66],[.90,.56,.26]]
  chest(L/2-.83,.648,[.46,.156,.270],[.42,.30,.18],[0,.113,.107,.036],[.080]);fill(L/2-.83,.74,[.36,.18],.42,warm,mobile?8:16,.135,true)
  chest(f-.24,.032,[.48,.405,.270],[.70,.38,.16],[0,.335,.107,.036],[.135,.270]);fill(f-.16,.37,[.26,.20],.24,spice,mobile?7:16,.13)
  {const p=at(f+.003,0);k.box([p[0],H(.431),p[1]],[.014,.016,.272],[1.25,1.06,.72],Q.wood,z,e.turn,G.v)}
 }
 // 段ごとの袋の色 [奥の掛け具, 手前の掛け具]
 const shades=[[[.47,.29,.17],[.73,.56,.38],[.82,.75,.68]],[[.82,.72,.58],[.82,.79,.70],[.82,.74,.65]]]
 // 天板の金網。棚の長手に平行に立ち、両面の鉤へ菓子の袋を掛ける。写真に写る位置と大きさを保ち、天板に載る奥行きへ置く。
 {const e=P.racks[0],eye=[279.24,1.423,63.96],old=turned([275.06,62.64],e.turn)
  const place=t=>(l,y,m)=>{const q=old(l,m);return [eye[0]+t*(q[0]-eye[0]),H(Math.max(e.h,eye[1]+t*(.94+y-eye[1]))),eye[2]+t*(q[1]-eye[2])]}
  for(const [l,h,t] of [[.52,.90,.700],[-.02,.84,.674]]){
   const c=.19,m0=-.03,at=place(t),p=(a,y,m=0)=>at(l+a,y,m0+m)
   k.poly([p(-c,.03),p(c,.03),p(c,h),p(-c,h)],white,Q.wire,z,[[0,0],[2*c*t,0],[2*c*t,h*t],[0,h*t]]);for(const a of [-c,c]){k.rod(p(a,0),p(a,h),.0045,white,Q.metal,z,5);k.rod(p(a,.02,-.13),p(a,.02,.13),.0045,white,Q.metal,z,5)}k.rod(p(-c,h),p(c,h),.0045,white,Q.metal,z,5)
   for(const m of [-1,1])for(const y of [.80,.55,.30])for(const a of mobile?[0]:[-.11,.11]){k.rod(p(a,y),p(a,y+.05,m*.19),.0035,white,Q.metal,z,3);const o=(y*20+a*10+m+9|0)%4;for(const f of mobile?[.13]:[.085,.155]){const g=p(a,y+.03,m*f),row=y>.7?0:y>.4?1:2,c=shades[l<.2?0:1][row].map(q=>Math.min(1,q*(.90+.07*o)));pouch(k,[g[0],g[2]],g[1],c,next,mobile,t)}}
  }
  // 手前の桃色と白の小袋
  for(let j=0;j<(mobile?3:6);j++){const p=place(.70)(.54-j*.105,0,-.10+.20*(j%2));k.bag(p,[.105,.133,.025],[[1.,.86,.76],[1.,.95,.88],[.97,.68,.56]][j%3],z,e.turn+1.35,.30,mobile?2:4)}
 }
 // 注文台に寄せた細い白い棚。上に白い札と小瓶
 const {o:[s,v],d:[a,b],h}=P.slim
 for(const l of [-1,1])for(const m of [-1,1])k.rod([s+l*a/2,F,v+m*b/2],[s+l*a/2,H(h),v+m*b/2],.009,white,Q.metal,z,6)
 for(const y of [.17,.50,.84,h-.01])k.box([s,H(y),v],[a+.02,.016,b+.02],white,Q.metal,z)
 k.box([s-.02,H(h+.145),v-.03],[.012,.29,.18],[1.20,1.20,1.22],Q.matte,z,.08);k.box([s-.02,H(h+.345),v-.03],[.012,.10,.15],[.90,.76,.70],Q.matte,z,.08);k.box([s-.012,H(h+.345),v-.02],[.008,.075,.09],white,Q.matte,z,.08)
 k.lathe([s+.05,v+.02],[[.022,H(h)],[.024,H(h+.07)],[.010,H(h+.105)],[.010,H(h+.125)],[0,H(h+.125)]],[.34,.11,.04],Q.glass,z,10)
}
// 客と厨房の境。高い仕切り、低い受取台、入口側で右へ折れる仕切り、銀の柱と赤い帯。
function pass(k,mobile){
 const b=P.barrier,t=P.table,n=P.near,sides=!mobile
 k.slats([b.s1,b.v0+.018],[b.s0,b.v0+.018],H(.07),H(b.h-.03),{pitch:.03,width:.021,depth:.016,tones:pine,seed:9,shade:.84,back:[.58,.38,.21],sides})
 for(const s of [b.s0+.014,b.s1-.014])wood(k,[s,H(b.h/2),(b.v0+b.v1)/2-.002],[.024,b.h-.03,b.v1-b.v0-.04],G.y,[.82,.60,.34]);wood(k,[(b.s0+b.s1)/2,H(.5),b.v1-.01],[b.s1-b.s0-.007,b.h-.04,.02],G.y,[.66,.47,.28]);k.box([(b.s0+b.s1)/2,H(.035),b.v0+.04],[b.s1-b.s0-.05,.07,.04],black,Q.matte,z)
 top(k,[(b.s0+b.s1)/2,H(b.h-.015),(b.v0+b.v1)/2],[b.s1-b.s0+.03,.03,b.v1-b.v0+.05],G.s,[.93,.74,.46],mobile)
 // 受取台
 k.slats([t.s1,t.v0+.03],[t.s0+.03,t.v0+.03],H(.07),H(t.h-.035),{pitch:.036,width:.021,depth:.018,tones:honey,seed:13,shade:.74,back:[.20,.12,.065],sides});k.box([(t.s0+t.s1)/2,H(.40),(t.v0+t.v1)/2+.05],[t.s1-t.s0-.02,.74,t.v1-t.v0-.12],[.13,.09,.06],Q.matte,z)
 top(k,[(t.s0+t.s1)/2,H(t.h-.0175),(t.v0+t.v1)/2],[t.s1-t.s0,.035,t.v1-t.v0+.02],G.s,[.94,.76,.48],mobile)
 // 入口側の仕切り。奥行きのある天板に紙と木の匙の皿
 k.slats([n.s1-.018,n.v1],[n.s1-.018,n.v0],H(.07),H(n.h-.035),{pitch:.040,width:.022,depth:.018,tones:pale,seed:15,back:[.075,.04,.03],sides});k.slats([n.s1,n.v0+.018],[n.s0,n.v0+.018],H(.07),H(n.h-.035),{pitch:.040,width:.022,depth:.018,tones:pale,seed:16,back:[.075,.04,.03],sides});wood(k,[n.s0+.015,H(.518),(n.v0+n.v1)/2],[.024,.896,n.v1-n.v0-.006],G.v,[.70,.51,.31]);k.box([(n.s0+n.s1)/2,H(.035),(n.v0+n.v1)/2],[n.s1-n.s0-.06,.07,n.v1-n.v0-.06],black,Q.matte,z)
 top(k,[(n.s0+n.s1)/2+.01,H(n.h-.0175),(n.v0+n.v1)/2],[n.s1-n.s0+.02,.035,n.v1-n.v0-.005],G.v,[.95,.78,.50],mobile)
 // 受取台の上。木の匙を立てたコップ、紙コップ、写真入りの紙、紙皿と突き匙
 const y=t.h,cup=(s,v,r,h,c,kind)=>k.lathe([s,v],[[r*.78,H(y)],[r,H(y+h)],[r*.94,H(y+h)],[r*.74,H(y+.01)],[0,H(y+.01)]],c,kind,z,14),next=rand(3)
 cup(277.585,64.80,.043,.105,[1.,.90,.70],Q.glass);cup(277.575,64.935,.042,.105,[1.32,1.30,1.24],Q.matte)
 const stick=(s,v,y0,h,r,c,w=.0065)=>{const a=next()*6.2832,o=[Math.cos(a)*r,Math.sin(a)*r];k.box([s+o[0]*.8,H(y0+h/2),v+o[1]*.8],[w*2,h,.002],c,Q.wood,z,next()*3,G.y)}
 for(let j=0;j<(mobile?7:16);j++)stick(277.585,64.80,y+.012,.17+.02*next(),.028,[.86,.66,.42]);for(let j=0;j<(mobile?5:10);j++)stick(277.575,64.935,y+.02,.14+.02*next(),.026,[.92,.80,.60])
 const p=turned([277.85,64.72],-.06);card(k,[[.105,-.165],[.105,.165],[-.105,.165],[-.105,-.165]].map(([a,b])=>{const q=p(a,b);return [q[0],H(y+.002),q[1]]}),'dish')
 k.lathe([278.02,65.0],[[0,H(y+.004)],[.075,H(y+.004)],[.12,H(y+.03)],[.124,H(y+.032)]],white,Q.matte,z,18);for(let j=0;j<(mobile?5:11);j++){const a=j*.7,q=turned([278.02,65.0],a);const o=q(.02+.02*next(),0);k.box([o[0],H(y+.03+.02*next()),o[1]],[.14,.0025,.012],[.90,.76,.54],Q.wood,z,a+next(),G.s)}
 for(const [s,v,l] of [[277.99,64.96,.3],[278.06,65.06,-.2]]){k.box([s,H(y+.085),v],[.012,.15,.0025],[.93,.80,.58],Q.wood,z,l,G.y);k.box([s,H(y+.165),v],[.028,.03,.0025],[.93,.80,.58],Q.wood,z,l,G.y)}
 k.box([278.42,H(n.h+.006),64.98],[.22,.012,.34],white,Q.matte,z,.05);k.box([278.40,H(n.h+.016),65.02],[.15,.012,.18],[.97,.95,.92],Q.matte,z,-.35)
 // 列の柱。銀の台座、赤い帯、赤い矢印の札
 const poles=P.poles;poles.forEach(([s,v],j)=>{k.lathe([s,v],[[0,F],[.17,H(.006)],[.17,H(.02)],[.15,H(.034)],[.04,H(.05)],[.024,H(.06)],[.024,H(.86)],[.030,H(.862)],[.030,H(.90)],[0,H(.905)]],[.62,.47,.36],Q.steel,z,mobile?12:20);if(j)k.box([s,H(.82),v],[.05,.06,.075],black,Q.metal,z)
  if(!j)return;const a=poles[j-1],m=7,at=i=>{const e=i/m;return [a[0]+(s-a[0])*e,.84-.03*e-.62*(e-e*e)*.42,a[1]+(v-a[1])*e+.0]};for(let i=0;i<m;i++){const p=at(i),q=at(i+1);k.poly([[p[0],H(p[1]-.022),p[2]],[q[0],H(q[1]-.022),q[2]],[q[0],H(q[1]+.022),q[2]],[p[0],H(p[1]+.022),p[2]]],[.82,.10,.10],Q.matte,z)}
 })
 for(const [s,v,y] of [[poles[1][0]+.02,poles[1][1]+.03,.95],[poles[2][0]+.02,poles[2][1]+.03,.95]]){const a=.62,w=.095,h=.088;card(k,[[1,-1],[1,1],[-1,1],[-1,-1]].map(([p,q])=>[s+p*h*Math.cos(a)-q*.05,H(y-p*h*Math.sin(a)+q*.040),v+q*w+p*.02]),'arrow',Q.print,z,[.49,.49,.46])}
 // 奥の柱の先の小旗二枚
 const f=poles[0];for(const [dv,h,l] of [[-.035,1.10,.12],[.05,1.03,-.1]]){k.rod([f[0],H(.90),f[1]],[f[0]+.02,H(h+.06),f[1]+dv],.003,[.3,.25,.2],Q.metal,z,4);card(k,[[f[0]+.02,H(h-.04),f[1]+dv-.07],[f[0]+.02,H(h-.04+l*.3),f[1]+dv+.07],[f[0]+.02,H(h+.04+l*.3),f[1]+dv+.07],[f[0]+.02,H(h+.04),f[1]+dv-.07]],'flag')}
}
// 境の向こうの調理場。客の側から見える面だけを作る。
function kitchen(k,mobile){
 const b=P.bench,m=(b.s0+b.s1)/2,w=(b.v0+b.v1)/2,y=b.h
 top(k,[m,H(y-.02),w],[b.s1-b.s0,.04,b.v1-b.v0],0,[.55,.60,.67],mobile,Q.steel);k.box([m,H(.39),w+.02],[b.s1-b.s0-.04,.70,b.v1-b.v0-.08],[.30,.30,.30],Q.steel,z,0,1);k.box([m,H(.03),w],[b.s1-b.s0-.1,.06,.4],black,Q.matte,z)
 pot(k,[275.56,64.95],y,.17,.235);disk(k,[275.56,H(y+.21),64.95],.16,[.36,.20,.09]);k.box([275.05,H(y+.10),64.92],[.36,.20,.36],[.60,.59,.56],Q.steel,z,0,1);for(const a of [-.08,.08])k.box([275.05+a,H(y+.203),64.92],[.14,.006,.30],[.20,.18,.16],Q.metal,z)
 k.lathe([274.99,64.95],[[0,H(y+.206)],[.13,H(y+.206)],[.15,H(y+.25)],[.155,H(y+.252)]],steel,Q.steel,z,16);for(const e of [-1,1])k.rod([275.04,H(y+.210),64.95+e*.02],[274.90,H(y+.40),65.0+e*.03],.008,steel,Q.steel,z,5)
 k.box([275.36,H(y+.07),65.18],[.24,.14,.20],[.95,.93,.90],Q.matte,z)
 for(let j=0;j<4;j++)pot(k,[276.32+.21*(j%2),64.86+.24*(j>>1)],y,.095,.10+.03*(j%3));k.lathe([276.88,64.90],[[.075,H(y)],[.075,H(y+.255)],[.02,H(y+.255)],[.02,H(y+.1)]],[1.,1.,1.],Q.matte,z,18);k.bag([276.62,H(y),64.80],[.18,.15,.06],white,z,.3,.2,4)
 // 仕分け箱と、その奥の小瓶
 {const o=[277.30,64.76],d=[.20,.135,.24];k.box([o[0],H(y+.006),o[1]],[d[0],.012,d[2]],[0.61,0.65,0.59],Q.matte,z);for(const e of [-1,1]){k.box([o[0]+e*d[0]/2,H(y+.068),o[1]],[.008,.13,d[2]],[0.64,0.68,0.62],Q.matte,z);k.box([o[0],H(y+.067),o[1]+e*d[2]/2],[d[0],.13,.008],[0.64,0.68,0.62],Q.matte,z)}for(const e of [-.04,.04])k.box([o[0],H(y+.06),o[1]+e],[d[0],.11,.004],[0.52,0.57,0.52],Q.matte,z)}
 for(let j=0;j<4;j++)k.lathe([277.13,64.70+j*.055],[[.022,H(y)],[.022,H(y+.10)],[.024,H(y+.10)],[.024,H(y+.125)],[0,H(y+.125)]],[.55,.52,.47],Q.steel,z,8)
 // 揚げ物の機械。同じ前面が六台、上に金網の籠
 const f=P.fryers,L=(f.s1-f.s0)/f.n,x=A.hood,cw=(f.v0+f.v1)/2
 k.box([(f.s0+f.s1)/2,H(.032),cw+.03],[f.s1-f.s0-.06,.064,f.v1-f.v0-.10],[.10,.085,.075],Q.matte,x)
 for(let j=0;j<f.n;j++){
  const s=f.s0+(j+.5)*L,e=f.v0-.004
  k.box([s,H(f.h/2+.022),cw],[L-.008,f.h-.076,f.v1-f.v0],[.32,.27,.24],Q.metal,x);k.box([s,H(f.h-.01),cw],[L-.004,.02,f.v1-f.v0+.01],[.66,.66,.65],Q.steel,x);k.box([s,H(f.h+.002),cw+.03],[L-.05,.004,.42],[.20,.13,.06],Q.glass,x)
  k.box([s,H(.60),e],[L-.03,.20,.008],[.21,.175,.155],Q.metal,x);k.box([s,H(.28),e],[L-.03,.40,.008],[.19,.165,.145],Q.metal,x);k.box([s,H(.44),e-.02],[L*.55,.016,.022],[.32,.30,.28],Q.metal,x)
  k.box([s-.045,H(.635),e-.006],[.032,.095,.004],[.93,.78,.26],Q.matte,x);k.box([s-.005,H(.62),e-.006],[.028,.085,.004],[.93,.88,.74],Q.matte,x);k.rod([s+.07,H(.72),e],[s+.07,H(.72),e-.014],.011,[1,.16,.08],Q.lamp,x,8,.85);k.rod([s+.075,H(.60),e],[s+.075,H(.60),e-.02],.014,black,Q.metal,x,8)
  // 籠
  const g=.105,y0=f.h+.01,q=(a,h,c)=>[s+a*g,H(y0+h),cw-.02+c*.15],n=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const a=n[i],c=n[(i+1)%4],l=i%2?.30:.21;k.poly([q(a[0],0,a[1]),q(c[0],0,c[1]),q(c[0],.10,c[1]),q(a[0],.10,a[1])],[.72,.71,.68],Q.wire,x,[[0,2],[l,2],[l,2.1],[0,2.1]]);k.rod(q(a[0],.10,a[1]),q(c[0],.10,c[1]),.004,steel,Q.steel,x,4)}
  k.rod(q(0,.09,-1),q(0,.17,-1.9),.007,steel,Q.steel,x,5);k.rod(q(0,.15,-1.75),q(0,.18,-2.1),.011,black,Q.metal,x,6)
 }
 // 奥の低い台と浅鍋
 k.box([273.98,H(.38),66.62],[.54,.72,.60],[.10,.095,.09],Q.metal,x);k.lathe([273.98,66.50],[[0,H(.742)],[.10,H(.742)],[.15,H(.80)],[.154,H(.802)]],[.13,.12,.115],Q.steel,x,14);k.rod([274.02,H(.795),66.36],[274.10,H(.82),66.14],.011,black,Q.metal,x,6)
 // 手前の台。黒い加熱器と、赤い具の入った浅い鍋
 k.box([277.05,H(.355),66.64],[1.35,.71,.62],[.12,.115,.11],Q.metal,z);k.box([277.05,H(.725),66.64],[1.40,.03,.66],[.50,.49,.47],Q.steel,z,0,0);k.box([276.72,H(.82),66.62],[.42,.16,.50],[.22,.165,.12],Q.metal,z);k.rod([276.72,H(.81),66.37],[276.72,H(.81),66.345],.035,black,Q.metal,z,14)
 k.lathe([276.76,66.62],[[0,H(.902)],[.10,H(.905)],[.19,H(.985)],[.215,H(1.03)],[.22,H(1.032)],[.205,H(1.02)]],[.33,.31,.29],Q.steel,z,20);disk(k,[276.76,H(1.005),66.62],.199,[.30,.075,.045]);k.box([277.35,H(.82),66.6],[.40,.15,.42],[.80,.80,.78],Q.matte,z)
 // 調理場の通路側に置いた黒い箱と白い平箱
 k.box([276.27,H(.368),65.88],[.26,.736,.26],[.22,.19,.17],Q.matte,z);k.box([276.265,H(.782),65.88],[.29,.095,.30],[.60,.57,.55],Q.matte,z);k.box([276.265,H(.80),65.725],[.10,.024,.006],[.08,.06,.05],Q.matte,z)
}
// 排気フード。勾配のある鋼の覆い、白い看板、二本の蛍光灯、角の柱と右の区画。
function hood(k){
 const h=P.hood,x=A.hood,{s0,s1,v0,v1,y0,y1}=h,q=(s,y,v)=>[s,H(y),v],top=2.72,mid=66.7
 k.box([(s0+s1)/2,H((y0+y1)/2),v0+.012],[s1-s0-.006,y1-y0,.024],[1.,.95,1.],Q.steel,z,0,0);k.poly([q(s0,y1,v0),q(s1,y1,v0),q(s1-.25,top,mid),q(s0+.35,top,mid)],[.92,.86,.80],Q.steel,z,Array(4).fill([1,0]));k.poly([q(s0+.35,top,mid),q(s1-.25,top,mid),q(s1-.25,top,v1),q(s0+.35,top,v1)],[.6,.59,.57],Q.steel,z)
 for(const [s,t] of [[s0,s0+.35],[s1,s1-.25]]){k.poly([q(s,y0,v0),q(s,y1,v0),q(s,y1,v1),q(s,y0,v1)],[.60,.59,.58],Q.steel,z);k.poly([q(s,y1,v0),q(t,top,mid),q(t,top,v1),q(s,y1,v1)],[1.25,1.22,1.12],Q.steel,z)}
 // 覆いの内側と背の鋼板
 k.poly([q(s0,y0+.02,v0+.03),q(s1,y0+.02,v0+.03),q(s1,2.05,v1-.3),q(s0,2.05,v1-.3)],[.46,.48,.50],Q.steel,x);k.poly([q(s0,2.05,v1-.3),q(s1,2.05,v1-.3),q(s1,2.05,v1-.05),q(s0,2.05,v1-.05)],[.40,.42,.44],Q.steel,x)
 k.poly([q(s0,.78,v1-.045),q(s1,.78,v1-.045),q(s1,2.06,v1-.045),q(s0,2.06,v1-.045)],[.43,.43,.43],Q.steel,x,Array(4).fill([1,0]));k.box([s0+.02,H(1.40),v1-.06],[.02,1.24,.02],[.66,.68,.70],Q.steel,x)
 k.poly([q(s0+.012,.02,v1-.045),q(s0+.012,.02,v0+.03),q(s0+.012,2.06,v0+.03),q(s0+.012,2.06,v1-.045)],[.72,.74,.77],Q.steel,x,Array(4).fill([1,0]))
 // 角の柱の右は塞がず、少し奥から折れて続く鋼の面と、その上の水平の枠だけを置く。手前の縁は写真のとおり上ほど奥へ傾く。
 {const c=[.74,.77,.84],e=[[1.02,v0+.24],[1.02,v1-.02],[1.71,v1-.02],[1.71,v0+.30]],f=o=>e.map(([y,v])=>q(s1-.017+o,y,v)),a=f(.012),b=f(-.012);k.poly(a.slice().reverse(),c,Q.steel,z,Array(4).fill([1,0]));k.poly(b,c,Q.steel,z,Array(4).fill([1,0]));for(let j=0;j<4;j++){const i=(j+1)%4;k.poly([a[j],a[i],b[i],b[j]],c,Q.steel,z)}
  k.box([s1-.017,H(1.80),(v0+.24+v1)/2],[.030,.040,v1-v0-.26],[.80,.80,.80],Q.steel,z,0,1)}
 for(const s of [274.16,275.2]){for(const e of [-.24,.24])k.rod([s+e,H(y0-.004),66.52],[s+e,H(1.975),66.52],.005,[.70,.71,.72],Q.steel,x,4);k.box([s,H(y0-.022),66.52],[.62,.04,.07],[.80,.82,.84],Q.matte,x);k.rod([s-.29,H(y0-.062),66.52],[s+.29,H(y0-.062),66.52],.018,[.93,.98,1],Q.lamp,x,8,1.35)}
 // 看板。横2.2m、高さ38cm。フードの奥の端から始まる。
 card(k,[q(s0+.01,y0+.015,v0-.004),q(s0+2.23,y0+.015,v0-.004),q(s0+2.23,y1,v0-.004),q(s0+.01,y1,v0-.004)],'sign')
 // 角柱と、右へ続く同じ枠の区画。上に白い覆いが載る。
 for(const s of [s1+.05,278.2])k.box([s,H(1.095),v0+.02],[.09,2.19,.09],[.84,.84,.88],Q.steel,z,0,1)
 k.box([(s1+278.2)/2+.05,H(2.005),v0+.03],[278.2-s1-.05,.33,.012],[.43,.38,.31],Q.matte,z);for(const y of [y0,y1-.02])k.box([(s1+278.2)/2+.05,H(y),v0+.02],[278.2-s1-.05,.04,.06],alu,Q.steel,z)
 k.sheet((i,j)=>[s1-.45+(278.25-s1+.45)*i,H(2.25+.15*Math.sin(Math.min(1,j*1.6)*1.57)*(1-.35*i)+.02*Math.sin(i*17+j*5)),v0-.02+(v1-v0)*j],14,8,[1.36,1.36,1.34],Q.matte,z)
 // 覆いの手前の縁。写真では明るい帯に見える。
 for(const [a,b] of [[[s1-.09,2.270],[s1+.38,2.190]],[[s1+.38,2.190],[278.25,2.205]]])k.beam([a[0],H(a[1]),v0-.026],[b[0],H(b[1]),v0-.026],.012,.055,[1.75,1.78,1.75],Q.matte,z)
 // 奥の壁の電気の箱と配管
 for(const [s,y,a,b] of [[277.0,1.62,.17,.30],[277.32,1.45,.24,.34],[276.72,1.38,.10,.16]])k.box([s,H(y),v1-.05],[a,b,.09],[.80,.72,.60],Q.matte,z);k.box([276.60,H(1.35),v1-.02],[.035,.95,.035],[.13,.12,.12],Q.metal,z)
}
// 上に露出した被覆の管と、吊り材、小さな投光器
function ducts(k,mobile){
 const s={sides:mobile?9:14,step:mobile?.16:.09},w=(p,r,seed,tone=1,step=0)=>k.tube(p.map(q=>[q[0],H(q[1]),q[2]]),r,foil.map(v=>v*tone),Q.foil,z,{...s,step:step||s.step,crumple:.085,seed})
 const mouth=(a,b,r,rib=false)=>{k.tube([[a[0],H(a[1]),a[2]],[(a[0]+b[0])/2,H((a[1]+b[1])/2),(a[2]+b[2])/2],[b[0],H(b[1]),b[2]]],r,rib?[.78,.75,.73]:[.56,.53,.49],Q.matte,z,{sides:mobile?10:16,step:.1});const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),e=d.map(v=>v/l);if(rib)for(let j=1;j<(mobile?6:11);j++){const t=j/(mobile?6:11)*l,m=[0,1,2].map(i=>a[i]+e[i]*t);k.rod([m[0]-e[0]*.004,H(m[1])-e[1]*.004,m[2]-e[2]*.004],[m[0]+e[0]*.004,H(m[1])+e[1]*.004,m[2]+e[2]*.004],r*1.035,[.82,.80,.78],Q.metal,z,mobile?10:16)}k.rod([b[0],H(b[1]),b[2]],[b[0]+e[0]*.03,H(b[1])+e[1]*.03,b[2]+e[2]*.03],r*1.03,black,Q.metal,z,mobile?10:16);const n=[];for(let j=0;j<14;j++){const t=j/14*6.2832;n.push([b[0]+Math.cos(t)*r+e[0]*.02,H(b[1])+e[1]*.031-Math.cos(t)*r*e[0],b[2]+Math.sin(t)*r])}k.poly(n,[.02,.02,.02],Q.matte,z)}
 // 注文台の上を横切る管と、左端で下へ折れる吹出口
 w([[273.86,2.20,62.29],[273.70,2.62,62.34],[273.50,3.02,62.42],[273.44,3.20,62.66],[273.48,3.24,63.2],[273.80,3.09,64.5],[274.40,2.97,65.45]],.150,31,.90);mouth([273.88,2.23,62.29],[273.97,2.02,62.27],.140)
 w([[273.80,3.0,64.6],[273.80,2.7,64.6],[273.80,2.23,64.6]],.118,32,.80);mouth([273.80,2.24,64.6],[273.80,2.03,64.6],.112)
 w([[274.36,2.95,65.78],[274.36,2.6,65.72],[274.35,2.18,65.65]],.148,33,1.10);mouth([274.35,2.2,65.65],[274.34,1.93,65.60],.140)
 // 立上りと、フードの前へ渡る管
 w([[274.42,2.86,65.55],[274.42,3.4,65.6],[274.42,4.2,65.62],[274.42,roof(274.42,65.62),65.62]],.215,34);w([[274.40,2.96,65.45],[274.80,2.93,65.66],[275.5,2.78,65.92],[276.15,2.70,66.02]],.150,35,1.15)
 w([[276.2,4.9,65.7],[276.2,3.6,65.78],[276.2,2.8,65.8],[276.2,2.28,65.8]],.155,36);mouth([276.2,2.30,65.8],[276.2,2.02,65.8],.160,true)
 w([[274.42,3.95,65.5],[274.2,3.92,64.6],[274.05,3.95,63.5],[273.95,4.4,62.95],[273.95,roof(273.95,62.8),62.8]],.175,37);w([[274.55,4.5,65.3],[275.2,3.9,65.0],[275.8,3.25,65.2],[276.0,2.98,65.6],[276.0,2.88,66.15]],.175,38)
 w([[276.0,2.62,66.55],[276.0,3.3,66.5],[276.0,roof(276,66.45),66.45]],.14,39);k.tube([[276.55,H(2.45),66.5],[276.5,H(2.9),66.3],[276.5,H(3.6),66.2],[276.5,H(roof(276.5,66.2)),66.2]],.17,[1.80,1.64,1.30],Q.matte,z,{sides:8,step:.25})
 // 吊り材
 const bar=(a,b,r=.012,c=[.86,.80,.70])=>k.rod([a[0],H(a[1]),a[2]],[b[0],H(b[1]),b[2]],r,c,Q.metal,z,5),S=273.25
 bar([S,3.66,62.55],[S,3.72,66.6]);bar([S,3.66,62.55],[S+.9,3.62,62.42]);for(const [y,v] of [[3.66,62.55],[3.69,64.24],[3.71,66.3]])bar([S,y,v],[S,roof(S,v),v])
 // 管を天井から吊る細い線。写真に写る二本。管の真上から屋根まで届く
 for(const [s,y,v] of [[273.571,3.33,63.58],[274.084,3.17,64.96]])bar([s,y,v],[s,roof(s,v),v],.005,[.35,.30,.25])
 bar([276.4,3.66,62.5],[276.4,3.72,65.2]);for(const v of [62.6,64.9])bar([276.4,3.68,v],[276.4,roof(276.4,v),v]);bar([278.2,3.7,62.9],[278.2,3.75,66.4]);for(const v of [63.1,66.2])bar([278.2,3.72,v],[278.2,roof(278.2,v),v])
 for(const [s,y,v] of spots){k.rod([s,H(y+.16),v],[s,H(y+.02),v],.034,white,Q.metal,z,10);k.lathe([s,v],[[0,H(y+.018)],[.030,H(y+.018)]],[1,.93,.80],Q.lamp,z,10,0,6.2832,[1.7,0,1.7,0]);k.lathe([s,v],[[.034,H(y+.16)],[.026,H(y+.172)],[0,H(y+.175)]],white,Q.metal,z,10)
  // 吊り材から下げる。棒の真下にない二灯は、横へ腕を出すか屋根から直に下げる。
  const hold=s>279?[s,roof(s,v),v]:Math.abs(s-S)<.1?[S,3.705,v]:[s,s<274?3.635:3.715,v];k.rod([s,H(y+.17),v],[hold[0],H(hold[1]),hold[2]],s>279?.005:.008,white,Q.metal,z,4)}
}
// 投光器の位置。先の三灯は写真に写る。残りは受取台と棚の明るさから置いた推定。
export const spots=[[273.3,3.42,65.5],[273.25,3.50,64.24],[273.9,3.40,62.45],[276.4,3.40,62.75],[276.4,3.40,64.5],[278.2,3.42,64.9],[279.2,3.42,63.6]]
export function interior(mobile){
 const k=new Shop();shell(k);frame(k);rear(k,mobile);order(k,mobile);left(k,mobile);goods(k,mobile);pass(k,mobile);kitchen(k,mobile);hood(k);ducts(k,mobile);return k
}
// 屋外。献立立て、黒い柱と帯の列、白い木の卓。
export function yard(mobile){
 const k=new Shop(),x=A.yard,paint=[.90,.89,.88]
 // 列
 P.line.forEach(([s,v],j)=>{const c=j?black:[.62,.62,.63],kind=j?Q.metal:Q.steel;k.lathe([s,v],[[0,.004],[.17,.006],[.17,.022],[.15,.034],[.04,.052],[.026,.064],[.026,.94],[.034,.942],[.034,1.0],[0,1.0]],c,kind,x,mobile?12:18);k.box([s,.965,v],[.06,.055,.06],black,Q.metal,x)
  if(j){const a=P.line[j-1],n=6,at=i=>{const e=i/n;return [a[0]+(s-a[0])*e,.965-.10*(e-e*e)*4,a[1]+(v-a[1])*e]};for(let i=0;i<n;i++){const p=at(i),q=at(i+1);k.poly([[p[0],p[1]-.024,p[2]],[q[0],q[1]-.024,q[2]],[q[0],q[1]+.024,q[2]],[p[0],p[1]+.024,p[2]]],black,Q.matte,x)}}})
 // 献立。透明の板に挟んだ縦長の紙を、柱の上に少し寝かせて留める。
 const m=P.menu,at=turned(m.o,m.turn),lean=.10,q=(b,y,o=0)=>{const p=at(o-(y-m.y)*lean,b);return [p[0],y,p[1]]},w=m.w/2,h=m.h/2
 k.poly([q(-w,m.y-h,-.004),q(w,m.y-h,-.004),q(w,m.y+h,-.004),q(-w,m.y+h,-.004)],[.70,.665,.675],Q.matte,x);card(k,[q(-w+.006,m.y-h+.004),q(w-.006,m.y-h+.004),q(w-.006,m.y+h-.004),q(-w+.006,m.y+h-.004)],'menu',Q.print,x)
 for(const [y,b,e] of [[m.y+h-.008,.105,.018],[m.y-h+.013,.0325,.036]])k.poly([q(-b,y-e/2,.004),q(b,y-e/2,.004),q(b,y+e/2,.004),q(-b,y+e/2,.004)],[.115,.10,.10],Q.metal,x)
 for(const [a,b] of [[[-w,-h],[w,-h]],[[w,-h],[w,h]],[[w,h],[-w,h]],[[-w,h],[-w,-h]]])k.poly([q(a[0],m.y+a[1],-.004),q(b[0],m.y+b[1],-.004),q(b[0],m.y+b[1],.001),q(a[0],m.y+a[1],.001)],[.80,.80,.82],Q.glass,x)
 {const p=at(-.022,0);k.lathe(p,[[0,.004],[.15,.006],[.15,.02],[.03,.036],[.016,.045],[.016,m.y-.05],[0,m.y-.05]],black,Q.metal,x,14)}
 // 献立の裏から最初の柱へ渡る赤い帯
 {const a=at(-.03,.02),b=P.line[0];for(let i=0;i<5;i++){const p=e=>[a[0]+(b[0]-a[0])*e,.62+.33*e-.10*(e-e*e)*4,a[1]+(b[1]-a[1])*e],u=p(i/5),t=p((i+1)/5);k.poly([[u[0],u[1]-.025,u[2]],[t[0],t[1]-.025,t[2]],[t[0],t[1]+.025,t[2]],[u[0],u[1]+.025,u[2]]],[.86,.13,.12],Q.matte,x)}}
 // 白い卓。天板五枚、両側の腰掛け、八の字の脚
 const D=P.deckSize;for(const d of P.decks){
  const c=turned(d.o,d.turn),b=(l,y,m,size,tone=1,g=G.s)=>{const p=c(l,m);k.box([p[0],y,p[1]],size,paint.map(v=>v*tone),Q.matte,x,d.turn,g)}
  for(let j=0;j<5;j++)b(0,D.h-.018,(j-2)*.187,[D.l,.036,.178],.98+.01*(j%2));for(const e of [-1,1])for(let j=0;j<2;j++)b(0,D.bench-.018,e*(.585+j*.145),[D.l,.036,.136])
  const slab=(l,p,r,t,a=.045,o=.095)=>{const f=(m,y,e)=>{const g=c(l+e*a/2,m);return [g[0],y,g[1]]},n=Math.hypot(r[0]-p[0],r[1]-p[1]),u=[-(r[1]-p[1])/n*o/2,(r[0]-p[0])/n*o/2],s=[[p[0]+u[0],p[1]+u[1]],[r[0]+u[0],r[1]+u[1]],[r[0]-u[0],r[1]-u[1]],[p[0]-u[0],p[1]-u[1]]];for(const e of [-1,1])k.poly(s.map(g=>f(...g,e)),paint.map(v=>v*t),Q.matte,x);for(let j=0;j<4;j++){const g=s[j],i=s[(j+1)%4];k.poly([f(...g,-1),f(...i,-1),f(...i,1),f(...g,1)],paint.map(v=>v*t*.94),Q.matte,x)}}
  for(const l of [-.78,.78]){for(const e of [-1,1])slab(l,[e*.62,.02],[e*.24,D.h-.05],.93);slab(l+.045,[-.74,D.bench-.085],[.74,D.bench-.085],.95,.04,.09);slab(l+.045,[-.43,D.h-.08],[.43,D.h-.08],.95,.04,.08);const i=l<0?1:-1,p=c(l+.045,0),r=c(l+i*.52,0);if(l<0){const u=c(-.76,0),t=c(.80,0);k.beam([u[0],D.h-.073,u[1]],[t[0],D.h-.073,t[1]],.036,.07,paint.map(v=>v*.92),Q.matte,x)}k.beam([p[0],D.bench-.085,p[1]],[r[0],D.h-.034,r[1]],.045,.07,paint.map(v=>v*.9),Q.matte,x)}
 }
 return k
}
