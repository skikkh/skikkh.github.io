// 4台の前と園路側に置かれた物。列の柱と帯、卓と腰掛け、傘、返却台、受電箱、長椅子、荷物。
import {queue,cabinet,tables,stools,stool,shades,shadeSize,returns,benches,cloth,spot} from './b27-truck-plan.js'
import {art} from './b27-truck-print.js'
const {PI,cos,sin,atan2,hypot,max,min}=Math
const steel=0xc6c8c8,dome=0xd2d3d2,ring=0x7c7a78,dark=0x26272a,pine=0xc8954f,oak=0xb98550,board=0x94643c,fabric=0xd8d1c6
export function yard(q,g){
 const {K,mobile,at,onCar,box,face,rod,pipe,beam,spin,lathe,slab,timber,stamp,banner,shade,blob}=q
 const print={sign:q.print(150,212,art.kEntrance),front:q.print(420,160,art.rFront),side:q.print(200,170,art.rSide)}
 // ---- くくるの列。銀の柱、黒い細い縁のある銀の丸台座、赤い帯（IMG_5223）。台座は中央へ浅く盛り上がる。
 const plate=[[0,.155],[.013,.155,dark,K.rubber],[.016,.149,dark,K.rubber],[.022,.12,ring,K.plain],[.032,.075,dome,K.metal],[.041,.042,dome,K.metal]]
 // IMG_5223。銀の浅い皿を黒い薄縁が受ける。切り欠きは幅を保ったまま軸受の直前で終わる。
 function notched(a,c,way){
  const w=way*PI/180,n=mobile?16:24,low=p=>[p[0],0,p[2]]
  const rim=[[0,.155],[.009,.155,dark,K.rubber],[.012,.151,ring,K.metal],
   [.015,.146,steel,K.steel],[.026,.101,dome,K.metal],[.041,.042,dome,K.metal]]
  const row=([y,r])=>{
   const h=Math.asin(.0275/r)
   return Array.from({length:n+1},(_,i)=>{
    const t=w+h+(2*PI-2*h)*i/n
    return [a+r*cos(t),y,c+r*sin(t)]
   })
  }
  let prev=row(rim[0])
  for(let j=1;j<rim.length;j++){
   const [y,r,k,s]=rim[j],next=row(rim[j]),dy=y-rim[j-1][0],dr=rim[j-1][1]-r,l=hypot(dy,dr)
   // 段の境で法線を分け、円周に沿って滑らかに反射させる。
   const normal=([x,,z],radius)=>[(x-a)*dy/(l*radius),dr/l,(z-c)*dy/(l*radius)]
   for(let i=0;i<n;i++){
    const quad=[prev[i],next[i],next[i+1],prev[i+1]]
    face(quad,k,s,null,quad.map((p,h)=>normal(p,h===1||h===2?r:rim[j-1][1])))
   }
   if(j>1){
    face([low(next[0]),next[0],prev[0],low(prev[0])],dark,K.rubber)
    face([low(prev[n]),prev[n],next[n],low(next[n])],dark,K.rubber)
   }
   prev=next
  }
  // 口の奥を弦で閉じ、同じ輪郭で柱の下まで覆う。別分割の円を重ねると隙間ができる。
  face([low(prev[n]),prev[n],prev[0],low(prev[0])],dark,K.rubber)
  for(let i=0;i<=n;i++)face([prev[i],[a,.046,c],prev[(i+1)%(n+1)]],steel,K.metal)
 }
 function post(a,c,h=.87){
  const way=queue.notch[[a,c]]
  if(way!==undefined)notched(a,c,way)
  const base=way===undefined?[[0,0],...plate,[.044,.031,dome,K.metal]]:[[.041,.0285]]
  const r=way===undefined?.031:.0285
  lathe(a,c,[...base,[.0445,r,steel,K.steel],[h-.06,r,steel,K.steel],[h-.06,.034,dark,K.rubber],[h,.034,dark,K.rubber],[h+.004,0,dark,K.rubber]],dark,K.rubber,16)
  blob(a-.145,a+.145,c-.145,c+.145,.06,.4)
 }
 // 帯は自重で少しだけたるむ。
 function belt(p,e,y=.835,k=0xdf3140,drop=.03){const n=4,d=hypot(e[0]-p[0],e[1]-p[1]),w=[(e[0]-p[0])/d,(e[1]-p[1])/d],pt=i=>{const t=(.034+(d-.068)*i/n)/d;return [p[0]+(e[0]-p[0])*t,y-drop*4*(i/n)*(1-i/n),p[1]+(e[1]-p[1])*t]};for(let i=0;i<n;i++){const [a,b]=[pt(i),pt(i+1)],l=[a[0],a[1]-.047,a[2]],m=[b[0],b[1]-.047,b[2]];face([l,m,b,a],k,K.cloth);face([m,l,a,b],k,K.cloth)}}
 onCar('kukuru',()=>{
  for(const list of [queue.front,queue.back]){for(const p of list)post(...p,.79);for(let i=1;i<list.length;i++)belt(list[i-1],list[i],.775)} // 帯の6つの画素（赤4、黒2）と柱の頭がそろう高さ
  const [a,c]=queue.sign;rod([a,.78,c],[a,.95,c],.009,dark,K.metal,5);box(a-.12,a+.12,.9,1.23,c-.012,c+.012,0x1b1b1c,K.paint);stamp([[a-.108,.912,c+.0135],[a+.108,.912,c+.0135],[a+.108,1.218,c+.0135],[a-.108,1.218,c+.0135]],print.sign,K.print)
  // 園路側の黒い折り畳み卓。青い蓋の収納箱が4段と2段、緑の袋。
  box(.4,2.2,.7,.725,-2.44,-1.88,0x1f2022,K.plain);for(const x of [.48,2.12])for(const z of [-2.38,-1.94])rod([x,0,z],[x,.7,z],.013,dark,K.rubber,5);beam([.48,.32,-2.38],[2.12,.32,-2.38],.02,.02,dark)
  for(let i=0;i<4;i++)tub(.46,1.04,.725+i*.255,-2.4,-1.92,i);tub(1.08,1.72,.725,-2.4,-1.92,2);spin([1.96,.76,-2.15],[1,0,.2],[[-.16,0],[-.13,.035],[.1,.045],[.15,0]],0x57b842,K.cloth,8)
  // 黄色い帯のある樽、白い容器、丸めた紙を載せた白い箱、台車。
  lathe(2.78,-2.08,[[0,.15],[.02,.165],[.16,.165],[.17,.17,0xe2b32c,K.plain],[.29,.17,0xe2b32c,K.plain],[.3,.165],[.46,.16],[.5,.09],[.53,.09],[.53,0]],0x37393b,K.metal,14);slab(round(2.23,2.6,-2.44,-2.12,.05),0,.33,0xe4e6e6,K.plain);box(2.33,2.5,.33,.36,-2.32,-2.24,0xd5d7d7,K.plain)
  box(3.14,3.76,.05,.81,-2.24,-1.68,0xdcdedd,K.plain);box(3.12,3.78,.81,.85,-2.26,-1.66,0xcdd0d0,K.plain);spin([3.24,.915,-2.02],[1,0,.12],[[0,0],[0,.062],[.4,.062],[.4,0]],0xf0efec,K.plain,12)
  box(3.92,4.56,.13,.17,-2.42,-1.86,0xb9bbb9,K.plain);for(const x of [4.0,4.48])for(const z of [-2.34,-1.94])spin([x,.065,z],[0,0,1],[[-.02,0],[-.02,.065],[.02,.065],[.02,0]],0x1a1b1c,K.rubber,10);pipe([[4.53,.17,-2.4],[4.53,.92,-2.4],[4.53,.98,-2.33],[4.53,.98,-1.95],[4.53,.92,-1.88],[4.53,.17,-1.88]],.015,0xe2e3e2,K.paint,6);lathe(4.2,-2.14,[[.17,.12],[.5,.13],[.5,0]],0xc9cccd,K.plain,12)
  // 後ろの踏み台と電源の線。
  shade(.3,()=>{for(const [y,z] of [[.24,-1.44],[.46,-1.18]]){box(3.22,3.72,y,y+.03,z,z+.26,0x232426,K.rubber);for(const x of [3.24,3.7])rod([x,0,z+.13],[x,y,z+.13],.012,0x232426,K.rubber,5)}pipe([[3.13,.62,-.5],[3.2,.02,-.46],[3.6,.015,-.62],[4.02,.015,-.4]],.011,0x1b1c1e,K.rubber,5)})
 })
 // 青い蓋の半透明の箱。
 function tub(a0,a1,y,c0,c1,i=0){box(a0+.02,a1-.02,y,y+.2,c0+.02,c1-.02,[0xc7d2db,0xd3dbe0,0xbecbd6][i%3],K.plain,'b');box(a0,a1,y+.2,y+.245,c0,c1,0x1f74cf,K.plain);for(const x of [a0+.06,a1-.1])box(x,x+.04,y+.13,y+.21,c0+.012,c0+.022,0x1f74cf,K.plain)}
 function round(a0,a1,c0,c1,r,n=3){const p=[];for(const [x,z,s] of [[a1-r,c1-r,0],[a0+r,c1-r,1],[a0+r,c0+r,2],[a1-r,c0+r,3]])for(let i=0;i<=n;i++){const t=(s+i/n)*PI/2;p.push([x+r*cos(t),z+r*sin(t)])}return p}
 // ---- らぽっぽの園路側。灰色の引き出し、白い棚と青い箱、白い戸棚、銀の覆い。
 onCar('lapoppo',()=>{
  box(4.08,4.84,.05,.72,-2.42,-2.03,0xbdc0be,K.paint);box(4.3,4.45,.4,.44,-2.432,-2.42,0x1f2022,K.rubber);box(4.86,4.88,.05,.7,-2.4,-2.05,0x9b9d9c,K.paint)
  for(const y of [.2,.68])box(2.46,3.94,y,y+.025,-2.48,-2.04,0xdddfde,K.plain);for(const a of [2.48,3.92])for(const c of [-2.46,-2.06])rod([a,0,c],[a,.68,c],.014,0xdfe1e0,K.paint,5)
  tub(2.5,3.02,.705,-2.46,-2.06);box(3.05,3.42,.705,.95,-2.46,-2.06,0x1f74cf,K.plain);for(let i=1;i<5;i++)box(3.045,3.425,.705+i*.05,.708+i*.05,-2.465,-2.055,0x155fae,K.plain);tub(3.45,3.92,.705,-2.46,-2.06,1)
  lathe(3.62,-2.3,[[.225,.1],[.5,.125],[.5,0]],0x3f8fd0,K.plain,12);lathe(3.36,-2.22,[[.225,.12],[.54,.14],[.54,0]],0xb9bdbe,K.metal,12);shade(.5,()=>box(2.6,3.2,.225,.6,-2.14,-2.06,0x37393b,K.plain))
  box(1.86,2.42,.02,.98,-2.48,-2.05,0xe3e5e6,K.plain);box(1.862,2.418,.555,.561,-2.483,-2.479,0xa9acad,K.plain);box(3.6,3.95,0,.16,-2.5,-2.42,0xb7bab9,K.plain)
  // 銀の覆いは、荷物の高さに沿った細かい皺だけを付ける。
  const h=(a)=>a<.35?.42:a<1.72?.52+.08*sin(a*4.6):.5,n=q.mobile?8:16,p=i=>{const a=.1+1.72*i/n,b=.028*sin(i*2.3)+.018*sin(i*5.1);return [[a,.015,-2.47+b],[a,h(a)*.55,-2.45-b*.8],[a,h(a),-2.38+b*.4],[a,h(a)+.02,-2.05]]}
  for(let i=0;i<n;i++){const e=p(i),f=p(i+1);for(let j=0;j<3;j++)face([f[j],e[j],e[j+1],f[j+1]],[0xa2a6aa,0x8e9296,0xb3b6b9][(i*2+j)%3],K.metal)}
  face([[.1,.015,-2.47],[.1,.015,-2.03],[.1,.42,-2.03],[.1,.42,-2.38]],0x8e9296,K.metal);face([[1.82,.015,-2.03],[1.82,.015,-2.47],[1.82,.5,-2.38],[1.82,.5,-2.03]],0x8e9296,K.metal)
  // 後ろの戸の下の踏み台。
  shade(.4,()=>{box(4.05,4.42,.26,.3,-1.45,-.55,0x2a2b2d,K.rubber);for(const c of [-1.4,-.6])for(const a of [4.08,4.39])rod([a,0,c],[a,.26,c],.013,0x2a2b2d,K.rubber,5);pipe([[3.97,.5,-.5],[4.5,.02,-.4],[4.95,.015,-.55],[5.2,.015,-.8]],.011,0x1b1c1e,K.rubber,5)})
  blob(.1,4.84,-2.46,-2.04,.12,.5)
 })
 // ---- クンテープの周り。濃い灰色の箱、踏み台、樽2本、白布の台と赤い帯。
 onCar('krungtep',()=>{
  box(-2,-1.45,.04,1.1,-.76,-.24,0x43464a,K.paint);box(-2.015,-1.435,1.1,1.13,-.775,-.225,0x35373a,K.paint);blob(-2,-1.45,-.76,-.24,.1,.5)
  shade(.25,()=>{for(const [y,z] of [[.25,-1.62],[.48,-1.36]]){box(3.12,3.54,y,y+.03,z,z+.26,0xa7abad,K.metal);for(const x of [3.14,3.52])rod([x,0,z+.13],[x,y,z+.13],.012,0xa7abad,K.metal,5)}})
  for(const c of [-.74,-.36])lathe(3.34,c,[[0,.13],[.02,.155],[.5,.155],[.54,.1],[.6,.1],[.6,.04],[.66,.04],[.66,0]],0xb4b7b8,K.metal,14)
  // 布は床まで下ろし、裾を波打たせる。
  const [a0,a1]=[1.24,3.14],[c0,c1]=[-3.07,-2.46],h=cloth.h,n=q.mobile?12:26,line=[[a1,c0],[a0,c0],[a0,c1],[a1,c1]],len=2*(a1-a0+c1-c0),pt=t=>{let s=t*len;for(let i=0;i<4;i++){const p=line[i],e=line[(i+1)%4],l=hypot(e[0]-p[0],e[1]-p[1]);if(s<=l+1e-6)return [p[0]+(e[0]-p[0])*s/l,p[1]+(e[1]-p[1])*s/l];s-=l}return line[0]}
  const mid=[(a0+a1)/2,(c0+c1)/2],hem=i=>{const [a,c]=pt((i%n)/n),w=.025+.035*sin((i%n)*2.4),d=hypot(a-mid[0],c-mid[1]);return [a+(a-mid[0])/d*w,.012,c+(c-mid[1])/d*w]},top=i=>{const [a,c]=pt((i%n)/n);return [a,h,c]}
  for(let i=0;i<n;i++)face([hem(i+1),hem(i),top(i),top(i+1)],i%2?0xe2e3e5:0xd2d4d8,K.cloth);face([[a0,h,c1],[a1,h,c1],[a1,h,c0],[a0,h,c0]],0xe6e7e8,K.cloth)
  box(2.35,2.95,h,h+.07,-2.95,-2.6,0xe8912a,K.plain);box(1.26,1.78,h,h+.13,-2.98,-2.58,0xe8912a,K.plain);box(1.88,2.32,h,h+.3,-2.82,-2.5,0xc3c8cd,K.plain);for(const x of [1.86,2.22])box(x,x+.12,h+.02,h+.31,-2.83,-2.49,0x1d5fae,K.plain)
  box(.56,1.02,.02,.24,-2.92,-2.5,0xb98b57,K.cloth);box(.44,1.12,0,.02,-2.98,-2.42,0xc39a68,K.cloth);for(let i=0;i<7;i++){box(.58+.008*(i%2),1-.008*(i%3),.24+i*.1,.335+i*.1,-2.9,-2.52,i%2?0xe6e8ea:0xdadde0,K.plain);box(.62,.74,.27+i*.1,.295+i*.1,-2.904,-2.9,0x2b2d30,K.plain);box(.8,.93,.27+i*.1,.295+i*.1,-2.904,-2.9,0x2b2d30,K.plain)}
  rod([.05,.6,-1.82],[-.14,.02,-1.95],.02,0xd5d7d7,K.paint,6)
  blob(a0,a1,c0,c1,.12,.5)
 })
 at(0,0,0,()=>{for(const p of cloth.posts)post(...p);belt(cloth.posts[0],cloth.posts[1])})
 q.emit('列と荷物')
 // ---- 受電箱。角を落とした灰色の箱と、八角の台座。
 at(cabinet.u,cabinet.v,cabinet.turn+PI,()=>{
  const cut=(w,d,e)=>[[w-e,d],[-w+e,d],[-w,d-e],[-w,-d+e],[-w+e,-d],[w-e,-d],[w,-d+e],[w,d-e]],{w,d,h,base}=cabinet
  slab(cut(base[0]/2,base[1]/2,.24),0,base[2]-.05,0xa5a7a6,K.plain,{bottom:false,smooth:2});box(-w/2+.12,w/2-.12,base[2]-.05,base[2]+.02,-d/2+.1,d/2-.1,0x4a4c4e,K.rubber);slab(cut(w/2,d/2,.12),base[2]+.02,h,0x9ea1a4,K.paint,{smooth:2});slab(cut(w/2+.02,d/2+.02,.12),h,h+.03,0xaaadaf,K.paint,{smooth:2})
  // 客の側に差込口が2段で12個。
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){const x=-.6+i*.24,y=.62+j*.26;box(x-.06,x+.06,y-.075,y+.075,d/2,d/2+.045,0x6e7174,K.plain);box(x-.05,x+.05,y-.045,y+.06,d/2+.045,d/2+.06,0x3c3f42,K.plain)}
  rod([.35,1.0,d/2+.05],[.42,.18,d/2+.06],.012,0x1b1c1e,K.rubber,5);rod([-.36,.6,d/2+.05],[-.3,.18,d/2+.08],.012,0x1b1c1e,K.rubber,5);blob(-base[0]/2,base[0]/2,-base[1]/2,base[1]/2,.14,.5)
 })
 at(...cabinet.bin,0,()=>{
  // 黒いごみ箱と、両脇の白い箱。
  const t=round(-.15,.27,-.18,.18,.05),s=round(-.11,.23,-.145,.145,.04);for(let i=0;i<t.length;i++){const j=(i+1)%t.length;face([[s[j][0],.01,s[j][1]],[s[i][0],.01,s[i][1]],[t[i][0],.66,t[i][1]],[t[j][0],.66,t[j][1]]],0x1d1e20,K.plain)}
  slab(round(-.18,.3,-.21,.21,.06),.66,.72,0x222325,K.plain);box(-.45,-.18,0,.32,-.12,.18,0xdddfe0,K.plain);box(.31,.46,0,.34,-.1,.14,0xdddfe0,K.plain)
 })
 // ---- 園路側の長椅子。厚い木の座と、黒い角パイプの足。
 for(const {a,b,w,h} of benches){
  const l=hypot(b[0]-a[0],b[1]-a[1]);at((a[0]+b[0])/2,(a[1]+b[1])/2,atan2(b[1]-a[1],b[0]-a[0]),()=>{
   for(let i=0;i<3;i++)timber(-l/2,l/2,h-.06,h,-w/2+i*w/3+.003,-w/2+(i+1)*w/3-.003,0xcbb79a)
   for(const s of [-1,1]){const x=s*(l/2-.16);pipe([[x,h-.06,-w/2+.03],[x,.012,-w/2+.03],[x,.012,w/2-.03],[x,h-.06,w/2-.03]],.013,0x1b1c1e,K.rubber,4)}blob(-l/2,l/2,-w/2,w/2,.1,.35)
  })
 }
 // ---- 返却台。銀の縁の受け皿と、園路の人に向く表示。
 {
  const {u,v,turn,l,w:d,h,bin,rack}=returns
  at(u,v,turn+PI,()=>{
   const x=l/2,z=d/2,k=0xd9dcdd;box(-x+.2,x-.03,.1,h-.14,-z+.05,z-.05,0xe6e9ea,K.plain,'t');for(const a of [-x+.22,x-.05])for(const c of [-z+.07,z-.07]){box(a-.02,a+.02,.06,h-.14,c-.02,c+.02,0xb4b7b9,K.metal);spin([a,.045,c],[1,0,0],[[-.014,0],[-.014,.045],[.014,.045],[.014,0]],0x222325,K.rubber,8)}
   stamp([[-x+.23,.12,z-.046],[x-.06,.12,z-.046],[x-.06,h-.16,z-.046],[-x+.23,h-.16,z-.046]],print.front,K.print);stamp([[x-.026,.12,z-.08],[x-.026,.12,-z+.08],[x-.026,h-.16,-z+.08],[x-.026,h-.16,z-.08]],print.side,K.print);stamp([[-x+.196,.12,-z+.08],[-x+.196,.12,z-.08],[-x+.196,h-.16,z-.08],[-x+.196,h-.16,-z+.08]],print.side,K.print)
   box(-x+.02,x-.02,h-.125,h-.11,-z+.02,z-.02,0xeff1f2,K.plain);for(const [a,b,c,e] of [[-x,x,z-.02,z],[-x,x,-z,-z+.02],[-x,-x+.02,-z+.02,z-.02],[x-.02,x,-z+.02,z-.02]])box(a,b,h-.14,h,c,e,0xb7bbbd,K.metal)
   // 青い蓋の透明な箱。
   box(.14,.74,h-.11,h+.05,-.27,.21,0xb9d0e4,K.plain);box(.12,.76,h+.05,h+.22,-.29,.23,0x2063ba,K.plain);blob(-x+.1,x,-z,z,.14,.5)
   g.sheet(.62,.84,h-.3,h-.03,z+.004,g.print.reuse)
  })
  // 奥の端の黒いごみ箱と、黒い蓋の白い台。
  at(...bin,turn+PI,()=>{lathe(0,0,[[.02,.17],[.02,.19],[.74,.215],[.76,.23],[.8,.23],[.8,0]],0x1b1c1e,K.plain,14);blob(-.22,.22,-.22,.22,.1,.5)})
  at(...rack,turn+PI,()=>{box(-.53,.53,.04,.88,-.22,.22,0xe1e2e1,K.plain);box(-.55,.55,.88,1,-.25,.25,0x1e1f21,K.plain);blob(-.55,.55,-.25,.25,.1,.5)})
 }
 q.emit('受電箱と返却台')
 // ---- 卓と腰掛け。天板は節のある杉色の板、足は外へ開いて先が細い。
 const leg=(a,c,y,da,dc,k,w0=.036,w1=.022)=>{const f=(r,x,z,h)=>[[x-r,h,z+r],[x+r,h,z+r],[x+r,h,z-r],[x-r,h,z-r]],t=f(w0,a,c,y),b=f(w1,a+da,c+dc,.0),o=q.rand()*30;for(let i=0;i<4;i++){const j=(i+1)%4;face([b[i],b[j],t[j],t[i]],k,K.wood,[[o,0],[o+.05,0],[o+.07,y],[o,y]])}}
 for(const t of tables)at(t.u,t.v,0,()=>{
  const x=t.l/2,z=t.w/2;for(let i=0;i<5;i++)timber(-x,x,t.h-.034,t.h,-z+i*t.w/5,-z+(i+1)*t.w/5,[pine,0xcd9c57,0xc48f4a][Math.floor(q.rand()*3)],K.wood,i?(i<4?'nf':'f'):'n')
  if(!q.mobile)for(let i=0;i<9;i++){const a=(q.rand()-.5)*1.6,c=(q.rand()-.5)*.76,r=.007+q.rand()*.008;spin([a,t.h+.0006,c],[0,1,0],[[0,r],[.0002,r*.6,0x70401f],[.0003,0,0x70401f]],0x94602c,K.wood,7)}
  shade(.35,()=>{for(const c of [-z+.1,z-.1])timber(-x+.14,x-.14,t.h-.1,t.h-.034,c-.013,c+.013,0xb98544)})
  for(const a of [-1,1])for(const c of [-1,1])leg(a*(x-.1),c*(z-.09),t.h-.034,a*.05,c*.035,0xbd8747)
  blob(-x+.05,x-.05,-z+.05,z-.05,.32,.42)
 })
 for(const s of stools)at(s.u,s.v,0,()=>{
  const {l,w,h}=stool,x=l/2,z=w/2,dz=.02
  // 座は長手の中ほどが膨らんだ板。2枚を並べる。
  for(const m of [-1,1]){const e=m*x/2,p=[],n=q.mobile?4:7;for(const d of [1,-1])for(let i=0;i<=n;i++){const t=d*(1-2*i/n);p.push([e+d*(.165+.095*Math.sqrt(max(0,1-t*t*.98))),t*z])}slab(p,h-.026,h,oak,K.wood,{smooth:.4})}
  // 両側の合板。3本の足の間を2つのアーチに抜く。
  for(const d of [-1,1]){
   const y=h-.03,o=[[-x,y],[-x-.0,.3]];const poly=[[-x+.01,y],[-x-.02,0],[-x+.035,0]];for(let i=0;i<=5;i++){const t=PI*(1-i/5);poly.push([-x/2+.005+(x/2-.075)*cos(t),.13+.19*sin(t)])}poly.push([-.03,0],[.03,0]);for(let i=0;i<=5;i++){const t=PI*(1-i/5);poly.push([x/2-.005+(x/2-.075)*cos(t),.13+.19*sin(t)])}poly.push([x-.035,0],[x+.02,0],[x-.01,y])
   const c=d*(z-.075);q.extrude(poly,c-.012,c+.012,board,K.ply,{smooth:.7})
  }
  shade(.5,()=>timber(-x+.06,x-.06,h-.09,h-.03,-.02,.02,board,K.ply));blob(-x,x,-z+.05,z-.05,.16,.4)
 })
 q.emit('卓と腰掛け')
 // ---- 片持ちの傘。中心の受けから8本の骨、柱頭からの腕と中ほどからの太い梁。
 for(const s of shades){
  const [hu,hv]=s.hub,[mu,mv]=s.mast,r=hypot(hu-mu,hv-mv),turn=atan2(hv-mv,hu-mu)-PI/2,{edge,peak,hub}=shadeSize,{half}=s
  at(hu,hv,s.face??0,()=>{
   const rim=[];for(let i=0;i<8;i++){const t=i*PI/4,k=i%2?Math.SQRT2:1;rim.push([half*k*cos(t),i%2?edge-.06:edge+.03,half*k*sin(t)])}
   const inner=.32,top=rim.map(p=>[p[0]*inner,peak-.02-(1-inner)*0+((p[1]-peak)*inner),p[2]*inner])
   for(let i=0;i<8;i++){
    const j=(i+1)%8,a=rim[i],b=rim[j],e=top[i],f=top[j],k=i%4<2?fabric:0xd3ccc0
    // 布は骨の間でわずかに下がる。
    const m=[(a[0]+b[0]+e[0]+f[0])/4,(a[1]+b[1]+e[1]+f[1])/4-.03,(a[2]+b[2]+e[2]+f[2])/4];for(const [v,w] of [[a,b],[b,f],[f,e],[e,a]]){face([w,v,m],k,K.cloth);face([v,w,m].map(p=>[p[0],p[1]-.006,p[2],.32]),0xcac3b7,K.cloth)}
    face([b,a,[a[0],a[1]-.05,a[2]],[b[0],b[1]-.05,b[2]]],k,K.cloth);face([a,b,[b[0],b[1]-.05,b[2]],[a[0],a[1]-.05,a[2]]],k,K.cloth)
    // 骨と支え。
    const y=o=>[o[0],o[1]-.03,o[2]];beam([0,peak-.09,0],y(a),.022,.034,dark);const mid=[a[0]*.52,peak-.09+(a[1]-.03-peak+.09)*.52,a[2]*.52];beam([0,hub+.04,0],mid,.018,.026,dark)
   }
   // 通気の布。
   for(let i=0;i<8;i++){const j=(i+1)%8,t=o=>[o[0]*1.22,o[1]+.05,o[2]*1.22],a=t(top[i]),b=t(top[j]);face([b,a,[0,peak+.1,0]],0xe0d8ca,K.cloth);face([a,b,[0,peak+.08,0]].map(p=>[...p,.3]),0xcac3b7,K.cloth)}
  })
  at(hu,hv,turn,()=>{
   // 中心の受けと柱。この向きでは柱が c の負の側にある。
   lathe(0,0,[[hub-.04,0],[hub-.04,.05],[hub+.02,.085],[hub+.09,.085],[hub+.11,.03],[peak+.06,.03]],dark,K.paint,10)
   box(-.045,.045,.05,2.92,-r-.045,-r+.045,dark,K.paint);box(-.3,.3,0,.05,-r-.3,-r+.3,0x3a3c3f,K.paint);box(-.06,.06,.05,.32,-r-.06,-r+.06,dark,K.paint);box(-.06,.06,2.44,2.6,-r-.065,-r+.065,dark,K.paint);rod([.06,1.05,-r],[.13,1.05,-r],.012,steel,K.metal,5)
   beam([0,2.88,-r],[0,peak+.08,-.1],.05,.05,dark);beam([0,2.53,-r],[0,hub+.12,0],.06,.09,dark)
   pipe([[0,2.86,-r+.07],[.03,2.55,-r+.16],[.02,2.2,-r+.1],[.01,1.2,-r+.07]],.008,0x17181a,K.rubber,4);blob(-.3,.3,-r-.3,-r+.3,.1,.4)
  })
 }
 q.emit('傘')
}
