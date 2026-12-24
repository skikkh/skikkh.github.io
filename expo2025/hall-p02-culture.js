// 2階西側。文化展示（店の並び・屋台・街の模型・円筒映像・壁画）と、進歩の道。
// 根拠: 乃村工藝社の施工写真1・6、SAYSの0225・15c0・4bdd、来場者6月20日の写真、設計者の2階平面。
import {Y2,PASSAGE,walls2,columns2} from './hall-p02-plan.js'
import {PAINT,WOOD,LAMP,PRINT,SCREEN,PLASTER,METAL,BAMBOO,LEAF,LATTICE,WAVE,CLOTH,GLASS,crop} from './hall-p02-parts.js'
const tau=Math.PI*2
let seed=7
const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const cream=0xece4d2,green=0x24523d,lime=0xa9c23c,maroon=0x6d2f22,steel=0xc3c7c8,dark=0x3a3b41
export function culture(b,g,fine){
 seed=7
 b.floor(Y2)
 for(const w of walls2)if(Math.max(w[0],w[2])<=13.6||w[1]===2.5&&w[3]===2.5)b.wall(w)
 for(const [u,v] of columns2)if(u<13)b.box(u,0,v,.62,5.1,.62,0x3d3a37)
 // 店の並び。sは正面から見て左から右、oは手前への出。
 const west=(s,y,o)=>[1.95+o,y,22.3-s],east=(s,y,o)=>[12.25-o,y,8.7+s]
 function facade(at,len,units,black){
  const box=(s,y,w,h,o,d,col,k=0)=>{const a=at(s,y+h/2,o+d/2),p=at(s+1,0,0),q=at(s,0,1),z=at(s,0,0);b.prism(a,[p[0]-z[0],0,p[2]-z[2]].map(t=>t*w),[0,h,0],[q[0]-z[0],0,q[2]-z[2]].map(t=>t*d),col,k)}
  const print=(s,y,w,h,o,name,k=PRINT,col=0xffffff)=>b.sign(at(s-w/2,y,o),at(s+w/2,y,o),h,name,k,col)
  box(len/2,0,len,2.78,-.1,.1,cream,PLASTER)
  // 腰のタイルと軒。軒は三段に持ち出す。
  box(len/2,2.72,len,.08,0,.1,0xf4eddd,PLASTER);box(len/2,2.8,len,.2,0,.06,cream,PLASTER);box(len/2,3,len,.07,0,.24,0xf4eddd,PLASTER);box(len/2,3.07,len,.05,-.1,.4,0xe2d8c3,PLASTER)
  for(let s=.3;s<len;s+=.62)box(s,2.86,.42,.1,.06,.015,0xd8cdb6,PLASTER)
  const wide=len/units.length
  units.forEach((unit,i)=>{
   const s0=i*wide
   for(const s of [s0+.02,s0+wide-.2]){
    box(s+.09,0,.36,.32,0,.15,0xd9d0bd,PLASTER);box(s+.09,.32,.28,2.12,0,.1,cream,PLASTER);box(s+.09,2.44,.38,.1,0,.15,0xf4eddd,PLASTER)
    box(s+.09,1.0,.15,1.15,.1,.012,0x2c2a28)
   }
   const trim=unit.trim,mid=s0+wide/2
   for(const s of [mid-1.42,mid+1.42]){
    if(Math.abs(s-mid)<.4)continue
    for(let k=0;k<2;k++)print(s-.35+k*.7,.05,.7,.78,.012,'tile')
    box(s,.82,1.42,.05,0,.03,trim);box(s,0,1.42,.06,0,.035,0xb8ac94,PLASTER)
    print(s,.96,1.02,1.3,.02,'window')
    for(const d of [-.545,.545])box(s+d,.92,.075,1.36,0,.055,trim)
    box(s,.89,1.2,.07,0,.09,trim);box(s,2.24,1.17,.065,0,.055,trim)
    print(s,2.36,.52,.29,.03,'plaque')
   }
   print(mid,.04,1.16,2.02,.03,'door',PRINT,unit.tint||0xffffff)
   for(const d of [-.62,.62])box(mid+d,0,.1,2.14,0,.075,trim);box(mid,2.06,1.34,.1,0,.075,trim)
   box(mid,0,1.5,.045,0,.3,0xb06a45)
   if(unit.sign){box(mid,2.2,unit.w,unit.h,.05,.055,0x25221f);print(mid,2.2,unit.w-.04,unit.h-.02,.112,unit.sign)}
  })
  // 東側の店は軒の上に黒い瓦屋根がのる。
  if(black){
   const n=fine?Math.round(len/.17):Math.round(len/.34)
   b.quad(at(0,3.14,.34),at(len,3.14,.34),at(len,3.86,-.75),at(0,3.86,-.75),0x2b2a2b)
   for(let i=0;i<=n;i++)b.rod(at(i*len/n,3.17,.35),at(i*len/n,3.88,-.74),.034,0x3a3839,0,5,.034,false)
   for(const f of [.33,.66]){b.beam(at(len*f-.02,3.2,.36),at(len*f-.02,4,-.74),.22,.12,0x4a4748);box(len*f,3.05,.3,.22,.2,.12,0xf4eddd,PLASTER)}
   b.beam(at(0,3.9,-.75),at(len,3.9,-.75),.16,.14,0x47454a)
  }
  // 軒裏の電球の並び
  for(let s=.55;s<len;s+=1.1)b.disc(...at(s,2.69,.17),.035,0xffd99a,LAMP,8)
 }
 facade(west,14.3,[{trim:green,sign:0,tint:0xf2dcc0},{trim:maroon,sign:'kapten',w:1.36,h:.4},{trim:green,sign:'barber',w:1.42,h:.45,tint:0xe9c9a8}])
 facade(east,13.6,[{trim:lime,sign:'tiffin',w:1.7,h:.32,tint:0xffe98c},{trim:maroon,sign:'leaf',w:1.2,h:.38,tint:0xe6a38c},{trim:green,sign:'aik',w:1.3,h:.48}],true)
 // 店先の敷き瓦。素焼きの縁と模様の帯。
 for(const [u0,u1,p0,p1,v0,v1] of [[1.95,3.42,2.25,3.05,8,22.2],[11,12.25,11.3,12.06,8.7,21.4]]){
  b.slab(u0,v0,u1,v1,.002,.008,0xb77a4e,CLOTH)
  for(let v=v0+.3;v+.8<v1;v+=.8)b.sign([p0,.012,v+.8],[p1,.012,v+.8],.8,'floor',PRINT,0xffffff,[0,0,-1])
 }
 // 奥の壁画と赤い案内。
 b.sign([1.5,.04,7.655],[8.3,.04,7.655],3.19,'mural')
 b.slab(8.86,7.63,9.78,7.665,1.02,1.8,0xd9402f);b.sign([8.87,1.03,7.67],[9.77,1.03,7.67],.76,'red')
 b.sign([10.85,.95,2.6],[12.0,.95,2.6],1.5,'welcome')
 // 入口側の赤い自立板
 b.slab(11.5,20.02,11.62,21.08,.02,1.95,0xc92e2b);b.sign([11.49,.05,20.03],[11.49,.05,21.07],1.62,'heritage')
 // 小旗
 const flags=(u,y,v,n=2)=>{for(let i=0;i<n;i++){const a=v+(i-.5)*.13;b.rod([u,y,a],[u,y+.42,a+(i-.5)*.16],.006,0xd8d2c4,METAL,4);b.sign([u,y+.22,a+(i-.5)*.13],[u,y+.18,a+(i-.5)*.13+.27],.17,'flag',CLOTH)}}
 const plate=(u,y,v,a,food,rim=0xf2efe6)=>{b.lathe(u,v,[[a*.6,y],[a,y+.025],[a*.86,y+.018]],rim,0,fine?10:7);b.lathe(u,v,[[a*.84,y+.02],[a*.5,y+.06],[0,y+.07]],food,LEAF,fine?8:6)}
 const foods=[0xc9702b,0xd9a441,0x8a3f20,0x6f9437,0xe6cf9a,0xb23a22,0xd98a35]
 function awning(u,v,w,d,y,col=0xb59a5e){
  // 茅の小屋根。細い葉先を不揃いに垂らす。
  b.quad([u-w/2,y,v-d/2],[u-w/2,y,v+d/2],[u,y+.27,v+d/2],[u,y+.27,v-d/2],col,CLOTH);b.quad([u+w/2,y,v-d/2],[u+w/2,y,v+d/2],[u,y+.27,v+d/2],[u,y+.27,v-d/2],col,CLOTH)
  const n=fine?Math.round(d/.045):Math.round(d/.09)
  for(const s of [-1,1])for(let i=0;i<n;i++){const z=v-d/2+(i+r())*d/n,l=.1+r()*.12;b.tri([u+s*w*.43,y+.04,z-.02],[u+s*w*.43,y+.04,z+.02],[u+s*(w/2+.03+r()*.05),y-l,z],[0x9a8047,0xc2a869,0x7f6a3a][i%3],LEAF)}
 }
 function stall(u,v,w,d,style){
  const top=.86,s=u<7?1:-1
  if(style.wheels)for(const z of [v-d*.32,v+d*.32])b.wheel([u+s*w*.44,.31,z],[1,0,0],.3)
  if(style.skirt){
   // 緑の幕と重ねたバティック布
   const ring=[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2],[u-w/2,v-d/2]],hem=[],up=[]
   for(let i=0;i<4;i++){const [a,c]=ring[i],[p,q]=ring[i+1],l=Math.hypot(p-a,q-c),k=Math.max(3,Math.round(l/(fine?.05:.12)));for(let j=0;j<=k;j++){const f=j/k,o=.022*Math.sin(j*2.1);hem.push([a+(p-a)*f+(q-c)/l*o,.03,c+(q-c)*f-(p-a)/l*o]);up.push([a+(p-a)*f,top,c+(q-c)*f])}}
   b.loft(hem,up,style.skirt,CLOTH)
   b.sign([u-s*(-w/2-.012),top-.42,v+s*d*.42],[u-s*(-w/2-.012),top-.42,v-s*d*.42],.43,'cloth',PRINT)
  }else b.slab(u-w/2,v-d/2,u+w/2,v+d/2,style.legs?.34:.04,top,style.body,style.kind??WOOD)
  if(style.legs)for(const x of [-.42,.42])for(const z of [-.44,.44])b.rod([u+w*x,0,v+d*z],[u+w*x,.36,v+d*z],.02,0x3a3835,METAL,5)
  b.slab(u-w/2-.03,v-d/2-.03,u+w/2+.03,v+d/2+.03,top,top+.035,style.top??steel,style.top?WOOD:METAL)
  if(style.roof){for(const x of [-.44,.44])for(const z of [-.45,.45])b.rod([u+w*x,top,v+d*z],[u+w*x,style.roof,v+d*z],.017,style.post??0x6d5436,BAMBOO,5);awning(u,v,w+.42,d+.3,style.roof,style.thatch)
   for(const z of [-.3,.3]){b.rod([u+s*w*.3,style.roof,v+d*z],[u+s*w*.3,style.roof-.17,v+d*z],.004,0x2a2622,0,3);b.lathe(u+s*w*.3,v+d*z,[[.005,style.roof-.16],[.045,style.roof-.2],[.045,style.roof-.24],[0,style.roof-.28]],0xffd59a,LAMP,7)}}
  // 料理見本。写真で確認できる盛り付けの種類と色だけを使う。
  const n=style.food??8
  for(let i=0;i<n;i++)plate(u+w*(-.27+.54*(i%2)),top+.035,v+d*(-.4+.8*(i+.5)/n),.095+.03*r(),foods[(i*3+n)%7],i%3?0xf2efe6:0x79954a)
  if(style.case){for(const y of [.32,.62]){b.slab(u-w*.3,v+d*.1,u+w*.3,v+d*.46,top+y,top+y+.012,0xdfe5e4,METAL);for(let i=0;i<4;i++)plate(u+(i%2-.5)*w*.3,top+y+.012,v+d*(.19+.09*i),.07,foods[(i*2+1)%7])}for(const x of [-.3,.3])for(const z of [.1,.46])b.rod([u+w*x,top,v+d*z],[u+w*x,top+.86,v+d*z],.011,0xe6e9e8,METAL,4);g.box(u,top+.035,v+d*.28,w*.6,.83,d*.36,0xdfeeee,GLASS)}
  if(style.flag)flags(u+s*w*.2,style.roof??top+.86,v-d*.3)
 }
 function cycle(u,v,dir,col){
  // 三輪自転車の後ろ半分。籠と荷台は別に置く。
  b.wheel([u,.33,v],[1,0,0],.32);b.pipe([[u,.33,v],[u,.55,v+dir*.28],[u,.4,v+dir*.62],[u,.86,v+dir*.95]],.016,col,METAL,5);b.pipe([[u,.55,v+dir*.28],[u,.86,v+dir*.2],[u,.8,v+dir*.86]],.014,col,METAL,5)
  b.box(u,.86,v+dir*.2,.17,.06,.27,0x23211f);b.pipe([[u-.26,1.02,v+dir*.86],[u-.1,.98,v+dir*.98],[u+.1,.98,v+dir*.98],[u+.26,1.02,v+dir*.86]],.013,0xc9ccca,METAL,5);b.box(u,.3,v+dir*.42,.18,.09,.13,0x6d6f70,METAL)
 }
 // 西の列。赤い手押し車、料理の屋台、自転車と台。
 b.slab(2.25,9.5,3.05,10.7,.52,.58,0xb3352c);for(const v of [9.5,10.7])b.box(2.65,.58,v,.8,.24,.035,0xb3352c);for(const u of [2.25,3.05])b.box(u,.58,10.1,.035,.24,1.2,0xc94638)
 b.wheel([2.17,.36,10.1],[1,0,0],.34);b.wheel([3.13,.36,10.1],[1,0,0],.34);for(const u of [2.35,2.95])b.rod([u,.55,10.7],[u,.8,11.15],.018,0x8f6a43,WOOD,5)
 for(let i=0;i<9;i++)b.lathe(2.42+(i%3)*.23,9.68+Math.floor(i/3)*.4,[[0,.6],[.09,.63],[.095,.76],[.05,.85],[0,.86]],[0xc8923e,0x9b5a2c,0xb7a34d][i%3],LEAF,8)
 stall(2.58,13.5,.92,1.62,{body:0xaeb4b5,kind:METAL,legs:true,wheels:true,roof:2.02,case:true,flag:true,food:8})
 stall(2.62,17.75,.86,1.2,{body:0x5b6f69,roof:2.02,food:6,flag:true,top:0x8b6a48});cycle(2.66,16.4,1,0x2d5a55)
 b.lathe(2.3,18.62,[[.15,0],[.17,.08],[.17,.42],[.1,.52],[.05,.56]],0x2c8c74,METAL,12)
 // 東の列。籠付き三輪車とガラス棚、茅の屋台、緑の幕の台。
 cycle(11.6,10.35,1,0xb9bdbe);b.box(11.6,.66,10.42,.44,.52,.4,0x9a6a3e,CLOTH);b.box(11.6,1.18,10.42,.46,.05,.42,0x7f5430,CLOTH)
 for(const d of [-.1,.1])b.lathe(11.6+d,10.42,[[.075,1.23],[.08,1.44],[.082,1.45],[.082,1.5],[0,1.5]],0xc23a30,CLOTH,8)
 stall(11.6,11.92,.84,1.05,{body:0xb6babb,kind:METAL,legs:true,wheels:true,case:true,flag:true,food:6})
 stall(11.6,15.05,.84,1.62,{body:0x8d5b38,top:0x9a7650,roof:2.05,food:8,flag:true});stall(11.6,17.95,.84,1.5,{skirt:0x2f7a35,top:0x7c5a3c,roof:2.05,food:6,flag:true})
 for(const [v,y,a] of [[14.5,1.62,.17],[15.7,1.66,.15],[17.4,1.6,.17],[18.5,1.7,.14]])b.lathe(11.16,v,[[a,y],[a*.93,y+.03],[a*.4,y+.05],[0,y+.055]],0xc9a566,CLOTH,12)
 b.box(11.95,1,16.45,.03,.72,.56,0xef7f6a);b.sign([11.93,1.01,16.18],[11.93,1.01,16.72],.7,'region')
 // 中央の黒い台とガラスの覆い。
 b.slab(4.22,12.32,8.38,16.28,0,.85,0x322e2d);b.slab(4.18,12.28,8.42,16.32,.82,.86,0x423c3a)
 b.sign([4.72,.88,16.24],[5.32,.88,16.24],.24,'card2',PRINT,0xffffff,[0,.22,-1]);b.sign([7.1,.88,16.24],[7.7,.88,16.24],.24,'card',PRINT,0xffffff,[0,.22,-1])
 b.sign([7.7,.88,12.36],[7.1,.88,12.36],.24,'card2',PRINT,0xffffff,[0,.22,1])
 diorama(b,g,fine)
 // 柱を巻く円筒映像
 const ring=(a,n=48)=>Array.from({length:n+1},(_,i)=>[6.29+a*Math.sin(tau*i/n),14.3+a*Math.cos(tau*i/n)])
 b.box(6.29,.85,14.3,.66,4.25,.66,0x1f1d1d)
 b.strip(ring(1.5),2.55,3.8,'cyl',SCREEN);b.strip(ring(1.52),2.48,2.55,0,PAINT,0x18181b);b.strip(ring(1.52),3.8,3.87,0,PAINT,0x18181b)
 b.lathe(6.29,14.3,[[1.52,2.48],[.3,2.5]],0x17171a,0,40);b.lathe(6.29,14.3,[[1.52,3.87],[.3,3.87]],0x17171a,0,40)
 for(let i=0;i<4;i++){const t=i*tau/4+.78;b.rod([6.29+1.1*Math.cos(t),3.87,14.3+1.1*Math.sin(t)],[6.29+1.1*Math.cos(t),5.1,14.3+1.1*Math.sin(t)],.014,0x55585c,METAL,4)}
 // 入口の誘導点字の低い手摺と案内
 for(const v of [21.72,21.86,22])b.rod([2.4,.035,v],[7.4,.035,v],.012,0xb8973f,METAL,5)
 services(b,[[.6,13.4,7.7,22.3]],[[1.4,8.6,1.4,21.8,.17],[3.6,8,3.6,22,.23],[9.3,8,9.3,22,.25],[11.3,9,11.3,21.5,.16],[2,11,13,11,.2],[2,17.8,13,17.8,.2]],fine)
 passage(b,g,fine)
}
// 露出した黒い天井の設備。写真で確認できるダクト・照明レール・投光器。
export function services(b,zones,ducts,fine){
 for(const [u,v,p,q,a] of ducts){
  b.rod([u,4.42,v],[p,4.42,q],a,0xb4b9bb,METAL,fine?12:8)
  const l=Math.hypot(p-u,q-v),n=Math.floor(l/2.2)
  for(let i=1;i<=n;i++){const f=i/(n+1),x=u+(p-u)*f,z=v+(q-v)*f,t=[(p-u)/l*.03,(q-v)/l*.03];b.rod([x-t[0],4.42,z-t[1]],[x+t[0],4.42,z+t[1]],a+.018,0xc9cdce,METAL,fine?12:8);b.rod([x,4.42+a,z],[x,5.1,z],.008,0x33353a,0,3)}
 }
 for(const [u0,u1,v0,v1] of zones){
  for(let u=u0+1.2;u<u1;u+=2.1){
   b.box(u,3.98,(v0+v1)/2,.035,.035,v1-v0-.4,0x131418)
   for(let v=v0+.9;v<v1-.3;v+=1.6){const s=u<(u0+u1)/2?-1:1;b.rod([u,3.96,v],[u,3.86,v],.012,0x16171b,0,4);b.rod([u-s*.05,3.9,v],[u+s*.07,3.76,v],.045,0x1b1c20,0,7);b.rod([u+s*.07,3.759,v],[u+s*.072,3.757,v],.034,0xfff0d2,LAMP,7)}
  }
  for(let v=v0+1.5;v<v1;v+=3)b.box((u0+u1)/2,4.78,v,u1-u0,.26,.14,0x1b1d22)
 }
}
function diorama(b,g,fine){
 b.floor(Y2+.86)
 const u0=4.44,u1=8.14,v0=12.54,v1=16.06
 b.slab(u0,v0,u1,v1,0,.025,0x4d5257);g.slab(u0,v0,u1,v1,.03,.98,0xdfeef0,GLASS)
 for(const u of [u0,u1])for(const v of [v0,v1])b.box(u,0,v,.018,.98,.018,0x55595c,METAL)
 // 南西の角。実る稲田、草の土手、青い高床の茅葺き民家、ヤシ。
 b.slab(u0+.03,14.55,5.42,v1-.03,.025,.05,0x8a6c35,LEAF)
 for(let i=0;i<(fine?620:240);i++){const x=u0+.06+r()*.88,z=14.6+r()*1.4,h=.09+r()*.055,a=r()*3;b.tri([x-Math.cos(a)*.009,.05,z-Math.sin(a)*.009],[x+Math.cos(a)*.009,.05,z+Math.sin(a)*.009],[x+r()*.03-.015,.05+h,z+r()*.03],[0xcfa64c,0xb58a38,0xe0c069][i%3],LEAF)}
 b.slab(5.42,14.7,6.34,v1-.03,.025,.055,0x558f35,LEAF)
 const hu=5.87,hv=15.2
 b.box(hu,.055,hv,.6,.12,.5,0x2f7fc6);b.box(hu,.175,hv,.62,.17,.52,0x7b4b2b,WOOD);for(let i=0;i<5;i++)b.box(hu-.24+i*.12,.2,hv+.263,.065,.11,.006,i%2?0xe8c25d:0x2f7fc6,i%2?LAMP:0)
 for(let i=0;i<4;i++)b.box(hu-.2+i*.135,.09,hv+.252,.05,.055,.006,0xf0efe6)
 for(const [w,d,y,h] of [[.86,.76,.335,.2],[.5,.4,.49,.13]]){const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>[hu+x*w/2,y,hv+z*d/2]),t=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>[hu+x*w*.2,y+h,hv+z*d*.05]);for(let i=0;i<4;i++)b.quad(c[i],c[(i+1)%4],t[(i+1)%4],t[i],0xc7a862,CLOTH);b.quad(...t,0xb99a57,CLOTH)
  for(let i=0;i<(fine?60:24);i++){const f=r()*4,e=Math.floor(f),p=c[e],q=c[(e+1)%4],m=f-e,x=p[0]+(q[0]-p[0])*m,z=p[2]+(q[2]-p[2])*m;b.tri([x-.012,y+.02,z],[x+.012,y+.02,z],[x+(x-hu)*.06,y-.035-r()*.02,z+(z-hv)*.06],0xd3b771,LEAF)}}
 const palm=(x,z,h)=>{b.pipe([[x,.03,z],[x+.02,h*.5,z+.01],[x-.01,h,z]],[.016,.011,.008],0x7d6446,BAMBOO,5);for(let i=0;i<9;i++){const t=i*tau/9+x,l=.19+r()*.05,c=Math.cos(t),s=Math.sin(t),m=[x+c*l*.55,h+.045,z+s*l*.55],e=[x+c*l,h-.05,z+s*l],w=.028;b.quad([x-s*.006,h,z+c*.006],[x+s*.006,h,z-c*.006],[m[0]+s*w,m[1],m[2]-c*w],[m[0]-s*w,m[1],m[2]+c*w],0x3f8a3a,LEAF);b.tri([m[0]-s*w,m[1],m[2]+c*w],[m[0]+s*w,m[1],m[2]-c*w],e,0x2f7431,LEAF)}}
 palm(6.28,15.5,.6);palm(6.4,15.12,.74);palm(5.5,14.78,.56);palm(5.98,14.7,.66)
 const shrub=(x,z,a,c=0x3f7f35)=>b.lathe(x,z,[[a,.05],[a*1.1,.05+a*.6],[a*.6,.05+a*1.25],[0,.05+a*1.4]],c,LEAF,6)
 for(let i=0;i<18;i++)shrub(5.48+r()*.82,14.76+(i%2?1.05+r()*.17:r()*.13),.03+r()*.025,[0x3f7f35,0x5e9a3c,0x2c6a30][i%3])
 for(let i=0;i<4;i++){b.box(5.52+i*.17,.075,15.82+.05*(i%2),.075,.04,.03,i%2?0xf0ece2:0x9b6a43);b.box(5.56+i*.17,.1,15.82+.05*(i%2),.022,.03,.02,i%2?0xf0ece2:0x9b6a43)}
 // 赤と白のバス。道路の手前を横向きに走る。
 b.slab(6.36,15.52,8.1,16.02,.026,.032,0x33363a);for(let i=0;i<9;i++)b.box(6.5+i*.19,.034,15.6,.1,.002,.016,0xe9e7dc)
 const bus=(x,z,l)=>{b.box(x,.075,z,l,.075,.17,0xe8ebec);b.box(x,.085,z,l+.004,.028,.174,0x2f6fb0);b.box(x,.15,z,l,.09,.165,0x1c2228,METAL);b.box(x,.24,z,l+.01,.045,.175,0xc3262b);b.box(x,.285,z,l*.6,.02,.12,0xdf4a45);for(const s of [-.32,.32])for(const q of [-1,1])b.rod([x+l*s,.07,z+q*.07],[x+l*s,.07,z+q*.092],.036,0x17181a,0,8);for(let i=0;i<6;i++)b.box(x-l*.42+i*l*.165,.15,z+.084,.008,.09,.004,0xdfe3e4)}
 bus(7.02,15.76,.72)
 // 東寄りの高架と赤い列車。橋脚は白いT形。
 const line=[];for(let i=0;i<=12;i++){const f=i/12;line.push([7.74+.12*Math.sin(f*2.6),.42,v1-.06-f*(v1-v0-.12)])}
 for(const o of [-.085,.085])b.pipe(line.map(p=>[p[0]+o,p[1],p[2]]),.03,0xe7e6e1,PLASTER,4)
 for(let i=0;i<=12;i+=3){const [x,,z]=line[i];b.box(x,.025,z,.09,.37,.09,0xe7e6e1,PLASTER);b.box(x,.35,z,.3,.05,.11,0xe7e6e1,PLASTER)}
 for(let i=2;i<8;i++){const p=line[i],q=line[i+1],e=i===2||i===7,m=[(p[0]+q[0])/2,.53,(p[2]+q[2])/2];b.beam([p[0],.53,p[2]],[q[0],.53,q[2]+.012],.165,.14,0xc82d33);b.beam([p[0],.55,p[2]],[q[0],.55,q[2]+.02],.169,.05,0x1f2a35,METAL);b.beam([p[0],.605,p[2]],[q[0],.605,q[2]+.012],.13,.02,0xf0eeea);if(e)b.box(m[0],.5,i===2?p[2]+.02:q[2]-.02,.13,.09,.05,0xf0eeea)}
 // 画面を付けた建物と、広場の人波
 b.box(6.95,.025,14.72,.62,.3,.5,0xd9d6cd,PLASTER);b.box(6.95,.22,14.98,.6,.05,.02,0xf4cf7c,LAMP);b.box(6.92,.33,14.74,.66,.03,.56,0xe8e5dc,PLASTER)
 for(const [x,z,w,n] of [[6.72,14.98,.36,crop('eco',.78,.1,.2,.7)],[7.1,14.98,.32,crop('stem',.42,.15,.16,.6)]]){b.box(x,.36,z,w+.04,.25,.05,0x1c1e22);b.sign([x-w/2,.38,z+.027],[x+w/2,.38,z+.027],.21,n,SCREEN)}
 b.sign([7.2,.38,14.45],[6.7,.38,14.45],.21,crop('eco',.1,.1,.35,.7),SCREEN)
 for(let i=0;i<(fine?190:80);i++){const x=6.45+r()*1.12,z=15.05+r()*.42,c=[0xc33b45,0x2f63a8,0xe7b23d,0x3d8f59,0xeae4d8,0x7b4c93,0x23272f][i%7],h=.05+r()*.016;b.box(x,.03,z,.02,h,.013,c);b.box(x,.03+h,z,.013,.016,.013,[0x8f5b3b,0xc08a60,0x2a1d18][i%3])}
 // 北側。白い集合住宅、芝、工場と街路。
 b.slab(u0+.03,v0+.03,7.5,14.4,.025,.03,0x3a3e43);b.slab(u0+.08,12.62,5.9,13.55,.03,.045,0x4f9438,LEAF)
 for(let i=0;i<3;i++){const x=4.8+i*.4;b.box(x,.045,13.1,.27,.26+.05*i,.62,0xe9e4cf,PLASTER);for(let j=0;j<4;j++)b.box(x,.085+j*.06,13.1,.276,.018,.6,0x7d9da6);b.box(x,.305+.05*i,13.1,.29,.02,.64,0xd9a27d)}
 b.box(6.5,.03,13,.62,.24,.5,0xdedbd2,PLASTER);b.box(6.5,.27,13,.64,.03,.52,0x9fb0ba);for(let i=0;i<3;i++)b.lathe(6.28+i*.17,13.42,[[.032,.03],[.026,.46],[.026,.47]],0xeceae4,PLASTER,8)
 b.box(7.22,.03,13.2,.36,.52,.3,0x87a6b8,METAL);b.box(7.22,.03,13.75,.3,.4,.3,0xe0dccf,PLASTER);b.box(5.2,.03,14.1,.5,.18,.34,0xcfa06a,PLASTER);b.box(6.1,.03,14.05,.44,.34,.36,0xb9c7cc,METAL)
 for(let i=0;i<(fine?46:20);i++){const e=i%4,f=r(),x=e<2?4.6+f*2.9:e===2?6.05:7.52,z=e===0?13.78:e===1?12.58:12.7+f*1.6;if(i%3)shrub(x,z,.028+r()*.03);else b.box(x,.035,z,.09,.035,.045,[0xb7332e,0xe9e7e2,0x2f5f9e,0xd9b23a][i%4])}
 b.floor(Y2)
}
function passage(b,g,fine){
 const {v:c,r:a,spring:s,entry,exit}=PASSAGE,n=fine?28:16,m=fine?12:6
 // 断面の折れ線。北の床際から頂部を経て南の床際へ。
 const north=[[c-a,0],[c-a,s]],south=[[c+a,0],[c+a,s]]
 for(let i=1;i<=n/2;i++){const t=i/(n/2)*Math.PI/2;north.push([c-a*Math.cos(t),s+a*Math.sin(t)]);south.push([c+a*Math.cos(t),s+a*Math.sin(t)])}
 const long=(v,f)=>entry(v)+(exit(v)-entry(v))*f
 // 映像は床際から頂部まで一枚。両口の斜めの切れ目で画面を切る。
 const len=[0];for(let i=1;i<north.length;i++)len.push(len[i-1]+Math.hypot(north[i][0]-north[i-1][0],north[i][1]-north[i-1][1]))
 const all=len[len.length-1],lo=12.1,hi=25.1
 for(let i=0;i<north.length-1;i++)for(let j=0;j<m;j++){
  const [v0,y0]=north[i],[v1,y1]=north[i+1],f0=j/m,f1=(j+1)/m,q=[long(v0,f0),long(v0,f1),long(v1,f1),long(v1,f0)]
  const x=q.map(u=>(u-lo)/(hi-lo)),t0=len[i]/all,t1=len[i+1]/all
  const place=(u,t)=>[(2+u*1396)/2048,1-(2+(1-t)*552)/2048],at=(u,y,v,x,t)=>b.point([u,y,v],0xffffff,SCREEN,...place(x,t))
  const k=at(q[0],y0,v0,x[0],t0);at(q[1],y0,v0,x[1],t0);at(q[2],y1,v1,x[2],t1);at(q[3],y1,v1,x[3],t1);b.face(k,k+1,k+2);b.face(k,k+2,k+3)
 }
 // 南側。垂直部は写真の壁、曲面は格子の光。
 b.quad([entry(c+a),0,c+a],[exit(c+a),0,c+a],[exit(c+a),s,c+a],[entry(c+a),s,c+a],0x1f242c)
 for(let i=1;i<south.length-1;i++){const [v0,y0]=south[i],[v1,y1]=south[i+1];b.loft([[entry(v0),y0,v0],[exit(v0),y0,v0]],[[entry(v1),y1,v1],[exit(v1),y1,v1]],0x28303c,LATTICE)}
 const w=c+a-.022
 b.sign([15.86,.83,w],[14.02,.83,w],1.06,'title');b.sign([17.78,.83,w],[15.94,.83,w],1.06,'federal');b.sign([21.42,.83,w],[17.88,.83,w],1.066,'states')
 b.beam([14.1,.03,c-a+.045],[22.9,.03,c-a+.045],.05,.06,0x101217);b.beam([14,.03,c+a-.02],[21.5,.03,c+a-.02],.03,.06,0x101217)
 // 頂部の照明レール
 b.beam([13.2,s+a-.06,c],[23,s+a-.06,c],.07,.07,0x15171c);for(let u=13.8;u<23;u+=.75){b.rod([u,s+a-.09,c],[u,s+a-.2,c+.07],.032,0x1a1c21,0,7);b.rod([u,s+a-.2,c+.07],[u,s+a-.203,c+.072],.026,0xfff1da,LAMP,7)}
 // 両口の壁。天井まで黒く、口の縁だけ厚みを見せる。
 for(const [fn,o] of [[entry,-.02],[exit,.02]]){
  const arch=[...south].map(([v,y])=>[v,y]),back=[...north].reverse().slice(1)
  b.poly([[2.58,0],[2.58,5.1],[7.05,5.1],[7.05,0],...arch,...back],[],0,0x2f323b,PAINT,(v,y)=>[fn(v)+o,y,v])
  const rim=[...south,...back],grow=.17,wide=rim.map(([v,y])=>{if(y<=s)return [v<c?c-a-grow:c+a+grow-.02,y];const x=v-c,h=y-s,l=Math.hypot(x,h);return [c+x*(l+grow)/l,s+h*(l+grow)/l]})
  b.loft(rim.map(([v,y])=>[fn(v)+o,y,v]),wide.map(([v,y])=>[fn(v)+o*4.5,y,v]),0x343c4d,METAL)
 }
 // 出口側の細い波の線
 const wave=(p,q,y,h,name)=>g.sign(p,q,h,name,WAVE)
 wave([17.2,2.35,7.225],[13.7,2.35,7.225],2.5,2.5,'waves')
 const far=(v,y)=>[exit(v)+.06,y,v];g.sign(far(7,3.4),far(2.7,3.4),1.65,'waves',WAVE);g.sign([entry(2.7)-.06,3.4,2.7],[entry(7)-.06,3.4,7],1.65,'waves',WAVE)
}
