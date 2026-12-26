// 1階。東の広間、持続可能性の映像室、人物の通路、売店とカフェ、前面のガラス。
// 根拠: SAYSの19f6、会期写真b15、来場者6月20日の売店、どこでも11・NY13・よかろぐの店内、設計者の1階平面と断面。
import {Y1,Y2,walls1,columns1,things1,tables,theatre,lip,ring,GLAZING,DOORS,ENTRY2,frontV} from './hall-p02-plan.js'
import {PAINT,WOOD,LAMP,PRINT,SCREEN,FLOOR,PLASTER,METAL,BAMBOO,LEAF,LATTICE,CLOTH,GLASS,crop} from './hall-p02-parts.js'
import {services} from './hall-p02-culture.js'
const tau=Math.PI*2,oak=0xdcb987,brown=0x51403a
let seed=53
const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const outline=[[.5,9.4],[6.6,9.4],[6.6,7],[46.4,7],[46.4,25.72],[43.64,28.4],[38.76,28.4],[32.32,22.92],[28.72,20.8],[21.33,20.8],[6.7,25.62],[6.56,25.62],[6.56,20.1],[.5,20.1]]
const hole=()=>[...Array.from({length:44},(_,i)=>ring(1.01,23+258*i/43)),...[...lip].reverse().slice(1).map(([v,u])=>[u,v])]
export function ground(b,g,fine){
 seed=53
 b.floor(Y1)
 b.poly(outline,[],0,0x8c8379,FLOOR)
 b.poly(outline,[hole()],4.56,0x15151a,PAINT)
 for(const w of walls1)if(Math.min(w[0],w[2])<27)b.wall(w)
 for(const [u,v] of columns1)b.box(u,0,v,.6,4.56,.6,u<20?0x5e4a42:0x54433d)
 // 前面ガラスより上の下がり壁。室内側だけ塗る。
 const {a,b:c,c:d,top}=GLAZING
 for(const [p,q] of [[a,c],[c,d]])b.quad([p[0],top,p[1]-.13],[q[0],top,q[1]-.13],[q[0],4.56,q[1]-.13],[p[0],4.56,p[1]-.13],brown)
 // 東西に渡した竹の天井材。前面の斜めの線で端を切る。
 const rows=fine?30:20
 for(let i=0;i<rows;i++){
  const v=12.15+i*(25-12.15)/(rows-1),s=(i%2-.5)*.12
  let hi=Math.min(27.6,v>20.3?6.7+(25.4-v)/.32969:27.6);if(hi<7.5)continue
  const lo=v<14.6?6.75:v<19.9?.75:6.8
  if(v<17.4)hi=Math.min(hi,28.86-8.62*Math.sqrt(Math.max(0,1-((v-12.33)/5.4)**2)))
  for(let u=lo;u<hi-.4;u+=6.1){const e=Math.min(hi,u+6.25);b.rod([u,3.72+.03*Math.sin(i*2.3+u),v+s*u/24],[e,3.72+.03*Math.sin(i*2.3+e),v+s*e/24],.042,[0xdcc193,0xd0b283,0xe4cb9e][(i+Math.round(u))%3],BAMBOO,fine?8:5)}
 }
 for(let u=1.6;u<27;u+=3.1){const lo=u<6.7?14.7:u>19.7?18:12.05,hi=Math.min(u<6.7?19.8:25.2,frontV(u)-.4);b.box(u,3.79,(lo+hi)/2,.05,.05,hi-lo,0x1d1a18,METAL)}
 // 黒い天井の投光器と換気口
 for(let u=2.2;u<27;u+=2.9)for(let v=15.4;v<Math.min(23.5,frontV(u)-.8);v+=2.7){if(u<6.7&&v>19.6||u>20&&v<17.8)continue;b.rod([u,4.5,v],[u+.05,4.12,v],.05,0x1b1b1e,0,8);b.disc(u+.05,4.115,v,.042,0xffe9c2,LAMP,8)}
 for(const [u,v] of [[4,17],[10,16],[16,17.2],[16.2,20.6],[23.5,19]])b.box(u,4.48,v,1.2,.06,1.2,0x3a3a3d)
 // 赤い円錐の吊り照明
 for(const [u,v,y] of [[3.4,16,2.45],[7.4,15.9,2.55],[7.6,20.4,2.42],[10.2,18.4,2.55],[10.3,22.3,2.4],[13,16.1,2.5],[13.2,20.7,2.52],[16,16.3,2.42],[16.6,19.5,2.55],[19.3,17.6,2.45],[22,18.9,2.5],[25.2,19,2.45]]){
  b.rod([u,y+.62,v],[u,4.5,v],.006,0x1a1718,0,3);const n=fine?7:5
  const top=[],mid=[],low=[];for(let i=0;i<=n;i++){const t=i*tau/n;top.push([u+.045*Math.cos(t),y+.62,v+.045*Math.sin(t)]);mid.push([u+.155*Math.cos(t),y+.16,v+.155*Math.sin(t)]);low.push([u+.165*Math.cos(t+tau/n/2),y+.03+(i%2)*.05,v+.165*Math.sin(t+tau/n/2)])}
  b.loft(top,mid,0xd2293a,LATTICE);b.loft(mid,low,0xba2233,LATTICE);b.lathe(u,v,[[0,y+.16],[.05,y+.2],[.05,y+.27],[0,y+.31]],0xffe0b0,LAMP,7)
 }
 kitchen(b,g,fine);shop(b,g,fine);seats(b,fine);front(b,g,fine)
}
function kitchen(b,g,fine){
 // 北側の開放厨房。注文台、奥の棚と機器、配管、上の茶色い下がり壁。
 b.slab(6.8,11.42,18.55,11.9,.0,1.02,0xd9b684,WOOD);b.slab(6.74,11.32,18.62,11.98,1.02,1.07,0x3a2d24,METAL)
 for(let u=6.9;u<18.5;u+=.3)b.box(u,.08,11.905,.012,.9,.012,0xa97f4d,WOOD)
 b.slab(6.72,11.78,19.6,11.98,2.55,4.56,0x5b473f);b.box(12.6,2.53,11.86,11.6,.02,.1,0xffc983,LAMP)
 b.slab(6.8,9.65,18.6,10.35,0,.9,0xb9bec0,METAL);for(const y of [1.45,1.85])b.slab(7,9.65,18.4,9.98,y,y+.03,0x9ca2a4,METAL)
 for(let i=0;i<(fine?60:26);i++){const u=7.1+r()*11.2,y=[.9,1.48,1.88][i%3],w=.1+r()*.16;b.box(u,y,9.85+r()*.18,w,.1+r()*.2,.14,[0xe6e2d8,0x8d9496,0xc9b28a,0x4f6f58,0xb94a33][i%5],i%3?PAINT:METAL)}
 for(const u of [8.1,10.2])b.slab(u,9.7,u+1.3,10.3,.9,1.35,0xa8afb1,METAL)
 b.slab(17.2,9.7,18.4,10.45,0,2.05,0xd7dde0,METAL);b.box(17.8,.25,10.46,1.02,1.65,.01,0xf2fbff,LAMP)
 for(let y=.35;y<1.9;y+=.33)for(let i=0;i<9;i++)b.box(17.35+i*.11,y,10.475,.055,.2,.02,[0xc33a2f,0x3f8a4c,0xe0b23c,0x2f66a4][(i+Math.round(y*9))%4])
 b.pipe([[9,3.3,11.7],[15.2,3.3,11.7],[15.5,3.25,11.7],[15.5,2.7,11.7]],.05,0x26201d,METAL,7)
 for(const u of [8.4,12.1,15.8]){b.box(u,1.07,11.62,.36,.05,.3,0x23252a);b.quad([u-.15,1.12,11.7],[u+.15,1.12,11.7],[u+.15,1.38,11.62],[u-.15,1.38,11.62],0x2e3238,METAL)}
 for(let i=0;i<9;i++)b.lathe(9.4+i*.14,11.5,[[.04,1.07],[.05,1.24],[0,1.24]],0xf0ece2,PLASTER,7)
 // 注文列の案内と献立の立て看板
 b.slab(16.02,12.06,17.08,12.1,2.62,2.98,0x191714);b.sign([16.04,2.63,12.11],[17.06,2.63,12.11],.34,'order')
 b.beam([14.95,0,12.86],[14.95,1.62,12.62],.72,.03,0x241f1c);b.sign([14.6,.32,12.83],[15.3,.32,12.83],1.01,'menu',PRINT,0xffffff,[0,.989,-.148])
 // 西側の倉庫壁
 b.slab(.66,11.86,6.6,14.44,0,4.56,0x54433d);b.box(5.4,0,14.45,.95,2.1,.03,0x3c2a22)
 // 会場側の奥の映像と赤い自立幕
 b.slab(.7,15.1,.74,17.6,.62,2.02,0x0f1216);b.sign([.75,.66,17.55],[.75,.66,15.15],1.32,'design',SCREEN)
 b.slab(.9,14.62,.93,15,0,1.75,0xc2272d,CLOTH)
}
function shop(b,g,fine){
 const colours=[0xc8392f,0x2f7f4a,0xe3ae3c,0x2f62a2,0xe9e2d2,0x7b3f92,0x3fa0a8,0xd9743a]
 // 缶。明るい紙の帯と金属の蓋。
 const can=(u,v,y,a,h,c)=>{b.lathe(u,v,[[a,y],[a,y+h*.94]],c,CLOTH,9);if(fine)b.lathe(u,v,[[a+.0015,y+h*.24],[a+.0015,y+h*.62]],0xf3ecdc,CLOTH,9);b.lathe(u,v,[[a,y+h*.94],[a*.93,y+h],[0,y+h*.985]],0xc9ccce,METAL,9)}
 // 商品は同じ物を五つずつ続けて並べる
 const packs=(u0,v0,u1,v1,y,n,h=.18)=>{let k=Math.floor(r()*8),kind=0,tall=.8;for(let i=0;i<n;i++){if(i%5===0){k=(k+3)%8;kind=Math.floor(r()*3);tall=.55+.4*r()}const u=(u0+u1)/2,v=v0+(i+.5)*(v1-v0)/n;for(const s of u1-u0>.12?[-.07,.07]:[0]){if(kind===0)b.lathe(u+s,v,[[.047,y],[.047,y+h*.6],[.04,y+h*.66],[0,y+h*.66]],colours[k],CLOTH,8);else b.box(u+s,y,v,.1,h*tall,kind===1?.045:.09,colours[k],CLOTH);if(kind===1)b.box(u+s,y+h*tall*.35,v,.104,h*tall*.3,.05,0xf1ead9,CLOTH)}}}
 // 客席との間の長い棚
 const [a,c,d,e]=things1[2]
 b.slab(a,c,d,e,0,.1,0x8b6540,WOOD);for(const y of [.5,.88,1.26])b.slab(a,c,d,e,y,y+.03,oak,WOOD)
 for(let v=c;v<=e+.01;v+=(e-c)/5)b.slab(a,v-.015,d,v+.015,0,1.29,oak,WOOD)
 for(const y of [.13,.53,.91])for(const u of [a+.14,d-.14])packs(u-.05,c+.1,u+.05,e-.1,y,fine?26:13,.27);packs(a+.1,c+.1,d-.1,e-.1,1.29,fine?26:12,.2)
 // 三角に広がる段違いの木の台
 const stage=[[things1[3],.72],[things1[4],.56],[things1[5],.42]]
 for(const [[p,q,s,t],h] of stage){b.slab(p,q,s,t,h-.045,h,oak,WOOD);b.slab(p+.08,q+.08,s-.08,t-.08,h*.42,h*.42+.03,oak,WOOD);for(const x of [p+.05,s-.05])for(const z of [q+.05,t-.05])b.box(x,0,z,.05,h,.05,0xc29b66,WOOD)
  const n=Math.round((t-q)*(fine?9:5));for(let i=0;i<n*2;i++){const x=p+.16+(i%2)*(s-p-.34)+r()*.06,z=q+.12+Math.floor(i/2)*(t-q-.24)/n;const run=Math.floor(i/(n>7?6:4)),q8=(run*3+Math.round(h*20))%8;if(run%4===3){// 編んだ手提げ
    const k=colours[q8];b.box(x,h,z,.2,.23,.1,k,CLOTH);b.pipe([[x-.06,h+.22,z],[x-.045,h+.36,z],[x+.045,h+.36,z],[x+.06,h+.22,z]],.008,k,PAINT,4)}
   else if(run%2)for(const y of [0,.075])can(x,z,h+y,.043,.074,colours[q8]);else{b.box(x,h,z,.19,.03,.14,0xefe7d4,CLOTH);b.box(x,h+.03,z,.15,.012,.1,colours[q8],CLOTH)}}
 }
 // 弧を描く二段の棚
 const arc=[[18.9,13.35],[19.05,14.1],[19.35,14.85],[19.78,15.6],[20.32,16.3]],side=(o)=>arc.map(([u,v],i)=>{const p=arc[Math.max(0,i-1)],q=arc[Math.min(arc.length-1,i+1)],x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y);return [u-y/l*o,v+x/l*o]})
 for(const [y,o,w] of [[.62,-.28,.56],[1.02,-.2,.4]]){const p=side(o),q=side(o+w);b.loft(p.map(([u,v])=>[u,y,v]),q.map(([u,v])=>[u,y,v]),oak,WOOD);b.loft(p.map(([u,v])=>[u,y-.035,v]),p.map(([u,v])=>[u,y,v]),0xc9a470,WOOD);b.loft(q.map(([u,v])=>[u,y-.035,v]),q.map(([u,v])=>[u,y,v]),0xc9a470,WOOD)
  for(const [u,v] of side(o+w/2)){b.rod([u,0,v],[u,y,v],.018,0x6d6f71,METAL,5);for(let i=0;i<5;i++)for(const lift of i%2?[0,.077]:[0])can(u+(i%3-1)*.11,v+(i%2-.5)*.13,y+lift,.042,.075,colours[(Math.floor(i/3)*3+Math.round(u*4))%8])}}
 // 受付台。平面図の Concierge の形で、窓の斜めの線に沿う楔形。前に低い棚が付く。
 {const desk=[[15.75,20.8],[17.93,20.1],[20.47,20.1],[15.75,21.63]],rim=[[15.7,20.76],[17.92,20.05],[20.6,20.05],[15.7,21.7]];b.strip([...desk,desk[0]],0,.98,0,WOOD,0xd6b27f);b.strip([...desk,desk[0]].map(([u,v])=>[u+(17.2-u)*.012,v+(20.7-v)*.03]),0,.09,0,PAINT,0x3a2d24);b.poly(rim,[],1.03,0xe4cfa8,WOOD);b.strip([...rim,rim[0]],.98,1.03,0,WOOD,0xcdb488);b.floor(Y1+.06);for(const x of [16.2,17]){b.box(x,.97,21,.32,.05,.28,0x25272b);b.quad([x-.15,1.02,20.93],[x+.15,1.02,20.93],[x+.15,1.26,21.03],[x-.15,1.26,21.03],0x8fb6d2,LAMP)}b.floor(Y1)}
 {const [p,q,s,t]=things1[10];b.slab(p,q,s,t,.7,.74,oak,WOOD);b.slab(p,q,s,t,.3,.33,oak,WOOD);for(const x of [p+.04,(p+s)/2,s-.04])b.slab(x-.02,q,x+.02,t,0,.72,0xc29b66,WOOD);for(let i=0;i<(fine?22:11);i++)b.box(p+.12+i*(s-p-.24)/(fine?22:11),.74,(q+t)/2+(r()-.5)*.35,.1,.12+.12*r(),.09,colours[i%8],CLOTH)}
 {const [p,q,s,t]=things1[11];for(const y of [.1,.55,1,1.42])b.slab(p,q,s,t,y,y+.03,oak,WOOD);for(let x=p;x<=s+.01;x+=(s-p)/4)b.slab(x-.015,q,x+.015,t,0,1.5,oak,WOOD);for(const y of [.13,.58,1.03])for(let i=0;i<(fine?24:12);i++)b.box(p+.1+i*(s-p-.2)/(fine?24:12),y,(q+t)/2+.04,.085,.14+.18*r(),.14,colours[(i*3+Math.round(y*10))%8],CLOTH)}
 for(const [u,v,y] of [[6.95,18.6,2.95],[20.4,18.2,2.95]]){b.box(u,y,v,.06,.4,.42,0x0f6f4b);b.sign([u+.035,y+.01,v+.2],[u+.035,y+.01,v-.2],.38,'exit',SCREEN);b.sign([u-.035,y+.01,v-.2],[u-.035,y+.01,v+.2],.38,'exit',SCREEN)}
}
function seats(b,fine){
 for(const [u,v] of tables){
  b.box(u,.7,v,1.18,.035,.74,0xdfbd8b,WOOD);b.box(u,.62,v,1.02,.08,.58,0x8b6239,WOOD)
  for(const x of [-.5,.5])for(const z of [-.29,.29])b.box(u+x,0,v+z,.045,.7,.045,0x2e2925,METAL)
  for(const x of [-.29,.29])for(const s of [-1,1]){
   const z=v+s*.69,c=[u+x,z]
   b.box(c[0],.42,c[1],.42,.03,.4,0xd9b582,WOOD);b.box(c[0],.62,c[1]+s*.2,.42,.22,.025,0xd9b582,WOOD)
   for(const p of [-.18,.18]){b.box(c[0]+p,0,c[1]+s*.2,.03,.84,.03,0xc59f6b,WOOD);b.box(c[0]+p,0,c[1]-s*.17,.03,.42,.03,0xc59f6b,WOOD)}
  }
 }
 // 押印台。黒い丸卓、青い敷物、赤い印二つと札。場所は茶色の壁ぎわに推定で置く。
 {const u=7.06,v=22.6;b.lathe(u,v,[[.2,0],[.2,.02],[.03,.04],[.03,.7],[.34,.71],[.345,.735],[0,.735]],0x1d1c1e,METAL,18);b.prism([u+.1,.738,v+.1],[.24,0,.05],[0,.005,0],[-.07,0,.3],0x2a64a0,CLOTH)
  for(const z of [-.13,.03]){b.lathe(u-.02,v+z,[[.032,.735],[.034,.77],[.014,.785],[.014,.81]],0xc22f38,PAINT,10);b.lathe(u-.02,v+z,[[.024,.81],[.026,.835],[0,.84]],0xf0ede6,PLASTER,10)}
  b.prism([u-.281,.935,v-.02],[-.06,.39,0],[0,0,.325],[.012,.0018,0],0xe9e7e1);b.sign([u-.24,.745,v+.137],[u-.24,.745,v-.177],.385,'stamp',PRINT,0xffffff,[-.152,.988,0])}
 // 西端の低い長椅子
 const [p,q,s,t]=things1[12];b.slab(p,q,s,t,.36,.43,0xd9b582,WOOD);b.slab(p+.1,q+.1,s-.1,t-.1,0,.36,0x6a4a34,WOOD)
}
function front(b,g,fine){
 // 1階のガラス面。細い黒の方立と、会期中は開いた出入口2か所。
 const {a,b:c,c:d,top}=GLAZING,lo=0,hi=top-Y1,ink=0x26221f
 const at=u=>[u,frontV(u)-.04]
 const stops=[];for(let u=a[0];u<c[0]-.3;u+=1.46)stops.push(u);stops.push(c[0]);for(let u=c[0]+1.49;u<d[0]-.4;u+=1.49)stops.push(u);stops.push(d[0]-.02)
 const opening=u=>DOORS.some(o=>Math.abs(u-o)<.95)
 const edges=[...stops.filter(u=>!opening(u)),...DOORS.flatMap(o=>[o-.95,o+.95])].sort((x,y)=>x-y)
 for(const u of edges){const [x,v]=at(u);b.box(x,lo-.06,v,.055,hi+.06,.09,ink,METAL)}
 for(let i=1;i<edges.length;i++){
  const p=at(edges[i-1]),q=at(edges[i]),mid=(edges[i-1]+edges[i])/2
  b.beam([p[0],hi-.04,p[1]],[q[0],hi-.04,q[1]],.09,.08,ink,METAL)
  if(opening(mid)){b.beam([p[0],2.16,p[1]],[q[0],2.16,q[1]],.09,.07,ink,METAL);g.quad([p[0],2.2,p[1]],[q[0],2.2,q[1]],[q[0],hi-.08,q[1]],[p[0],hi-.08,p[1]],0xcfe0e0,GLASS)
   // 外側へ引いた二枚の扉
   for(const [e,s] of [[p,1],[q,-1]]){const w=[e[0]+s*.03,e[1]-.62];g.quad([e[0],.04,e[1]],[w[0],.04,w[1]],[w[0],2.12,w[1]],[e[0],2.12,e[1]],0xcfe0e0,GLASS);b.rod([w[0],.02,w[1]],[w[0],2.13,w[1]],.02,ink,METAL,5);b.rod([w[0]-s*.05,.85,w[1]+.06],[w[0]-s*.05,1.25,w[1]+.06],.014,0xb9bcbd,METAL,5)}
  }else{b.beam([p[0],.05,p[1]],[q[0],.05,q[1]],.09,.1,ink,METAL);g.quad([p[0],.1,p[1]],[q[0],.1,q[1]],[q[0],hi-.08,q[1]],[p[0],hi-.08,p[1]],0xcfe0e0,GLASS)}
 }
 b.floor(Y1)
}
// 2階の入口。館の外から見える木調の枠と自動扉。
export function entrance(b,g,fine){
 b.floor(0)
 const {from,to,door,v,top}=ENTRY2,z=v-.12,ink=0x24211f
 for(const u of [from+.03,door[0],door[1],to-.03])b.box(u,Y2,z,.07,top-Y2,.12,ink,METAL)
 b.beam([from,top-.03,z],[to,top-.03,z],.12,.07,ink,METAL);b.beam([from,Y2+2.3,z],[to,Y2+2.3,z],.12,.06,ink,METAL)
 for(const [p,q] of [[from,door[0]],[door[1],to]]){g.quad([p,Y2+.06,z],[q,Y2+.06,z],[q,top-.06,z],[p,top-.06,z],0xcfe0e0,GLASS);b.beam([p,Y2+.04,z],[q,Y2+.04,z],.12,.08,ink,METAL)}
 g.quad([door[0],Y2+2.33,z],[door[1],Y2+2.33,z],[door[1],top-.06,z],[door[0],top-.06,z],0xcfe0e0,GLASS)
 // 開いた引き戸
 for(const [p,q] of [[door[0]-.95,door[0]+.06],[door[1]-.06,door[1]+.95]]){g.quad([p,Y2+.05,z-.09],[q,Y2+.05,z-.09],[q,Y2+2.26,z-.09],[p,Y2+2.26,z-.09],0xcfe0e0,GLASS);for(const u of [p,q])b.box(u,Y2,z-.09,.035,2.28,.035,ink,METAL)}
 // 切り開いた厚みと、館内へ続く足拭き
 for(const u of [from,to])b.quad([u,Y2,v],[u,Y2,22.36],[u,top,22.36],[u,top,v],0x2b2623)
 b.quad([from,top,v],[to,top,v],[to,top,22.36],[from,top,22.36],0x2b2623)
 b.quad([from,Y2+.004,v+.02],[to,Y2+.004,v+.02],[to,Y2+.004,22.3],[from,Y2+.004,22.3],0x4b4742,PLASTER)
 b.quad([from,top,22.29],[to,top,22.29],[to,Y2+5.1,22.29],[from,Y2+5.1,22.29],0x24262d)
 guide(b,fine)
}
 // 2階の踊り場、昇降機棟の壁の案内図。色分けした島と道、六つの札だけを置く。会期写真にある人物・動物・像は描かない。
function guide(b,fine){
 const at=(x,y,o)=>[6.705+o*.004,4.98+(855-Math.max(0,Math.min(855,y)))/855*4.2,25.83-Math.max(0,Math.min(480,x))/480*2.36],shape=(l,o,c)=>b.poly(l,[],0,c,PAINT,(x,y)=>at(x,y,o)),n=fine?22:12
 const round=(x,y,a,c,o,q=a*.62)=>shape(Array.from({length:n},(_,i)=>[x+a*Math.cos(i*tau/n),y+q*Math.sin(i*tau/n)]),o,c),band=(l,w,o,c)=>{for(let i=1;i<l.length;i++){const [p,q]=[l[i-1],l[i]],m=Math.hypot(q[0]-p[0],q[1]-p[1]),x=-(q[1]-p[1])/m*w/2,y=(q[0]-p[0])/m*w/2;shape([[p[0]+x,p[1]+y],[q[0]+x,q[1]+y],[q[0]-x,q[1]-y],[p[0]-x,p[1]-y]],o,c)}for(const p of l)round(p[0],p[1],w/2,c,o,w/2)}
 b.box(6.695,4.94,24.65,.012,4.28,2.4,0x2a2c30)
 const ids=[[0,0x2f8fc4],[300,0x62b4d6],[600,0x9bd3e4],[855,0xb9e0ea]].map(([y,c])=>[b.point(at(0,y,1),c,PAINT),b.point(at(480,y,1),c,PAINT)]);for(let i=1;i<4;i++){const [p,q]=ids[i-1],[s,t]=ids[i];b.face(p,s,t);b.face(p,t,q)}
 for(const [x,y,s] of [[60,70,42],[150,34,30],[300,40,34],[36,470,44],[420,560,38],[300,640,46],[60,800,54],[430,760,50]])for(const [d,e,k] of [[0,0,1],[-.7,.2,.7],[.75,.18,.72],[.2,-.3,.7]])round(x+d*s,y+e*s,s*k*.7,0xeef4f4,2,s*k*.4)
 const leaves=[0x2f5f2c,0x477f35,0x68993f],hedge=(x,y,w,h,k,o=3)=>{for(let i=0;i<(fine?k:k*.6);i++){const p=(i*.7549+.31)%1,q=(i*.5698+.17)%1,s=1-.35*q;round(x+w*p,y+h*q,(21+11*((i*7)%5)/5)*s,leaves[(i*5)%3],o+(i%4)*.35,(15+7*((i*3)%4)/4)*s)}}
 hedge(355,14,125,95,26);hedge(430,240,50,190,20);hedge(0,90,26,90,8);hedge(0,360,130,60,16);hedge(0,620,120,215,30);hedge(330,790,150,60,16)
 // 六つの場所と、間を結ぶ道
 const path=0xe6d79f,lawn=0x7fae45
 band([[165,850],[150,740],[150,600]],22,5,path);band([[190,470],[262,430],[330,418]],24,5,path);band([[350,410],[384,350],[384,262]],20,5,path);band([[340,236],[285,262]],16,5,path);band([[180,262],[130,205],[165,150],[168,118]],16,5,path)
 for(const [x,y,a,q] of [[150,520,108,72],[300,420,66,40],[385,238,62,30],[232,268,82,48],[102,178,74,38],[166,104,24,19]])round(x,y+7,a,0xa58f58,5.1,q);
 round(150,520,108,path,5.2,72);round(300,420,66,path,5.2,40);round(385,238,62,path,5.2,30);round(232,268,82,lawn,5.2,48);round(102,178,74,path,5.2,38);round(166,104,24,path,5.2,19);round(100,176,56,lawn,5.6,26)
 for(const [x,y,w,h,c] of [[100,520,46,58,0xd8c9a6],[146,512,34,48,0xc4573b],[180,520,30,42,0x5f9f8c],[112,560,26,22,0x3f7f5a],[158,566,28,20,0xc9803a]]){shape([[x,y],[x+w,y],[x+w,y-h],[x,y-h]],6,c);shape([[x-3,y-h],[x+w+3,y-h],[x+w/2,y-h-14]],6,0x8c3a2c)}
 shape([[56,452],[206,412],[206,388],[56,428]],6,0xb5333a);shape([[60,446],[202,408],[202,394],[60,432]],6.4,0xe9e4da)
 for(const [x,h,w] of [[274,62,9],[292,92,8],[306,92,8],[324,48,14],[258,40,12]])shape([[x-w,424],[x+w,424],[x+w*.7,424-h],[x,412-h],[x-w*.7,424-h]],6,x%4?0xa9d3ea:0x7fb4d6)
 shape([[376,232],[392,232],[388,160],[380,160]],6,0x9a6238);for(const [x,y,s] of [[384,142,30],[360,150,20],[408,150,20],[384,126,20]])round(x,y,s,[0x7f8f45,0xa8803f,0x5f7d3a][(x+y)%3],6.4)
 shape([[196,262],[250,262],[238,232],[212,232]],6,0x88b7d8);shape([[262,284],[292,276],[286,254],[258,262]],6,0x4a6cab)
 shape([[52,176],[108,160],[108,132],[52,148]],6,0x8d7a66);shape([[108,160],[146,168],[146,142],[108,132]],6,0x77675a);for(const [p,q,c] of [[58,78,0x2e55a5],[82,102,0xa33b36]])shape([[p,170-(p-52)*.286],[q,170-(q-52)*.286],[q,152-(q-52)*.286],[p,152-(p-52)*.286]],6.5,c);for(const [p,q,c] of [[112,126,0xd3d1ca],[130,143,0x4f9a72]])shape([[p,155+(p-108)*.21],[q,155+(q-108)*.21],[q,139+(q-108)*.21],[p,139+(p-108)*.21]],6.5,c)
 shape([[158,106],[174,106],[174,90],[166,84],[158,90]],6,0xb5333a)
 const tag=(x0,x1,y0,y1,name)=>{const p=at(x0,y1,7.4),q=at(x1,y1,7.4);b.sign(p,q,(y1-y0)/855*4.2,name)}
 ;[[222,328,557,611],[127,233,355,409],[354,460,447,501],[372,478,180,234],[210,316,181,235],[44,150,208,262]].forEach(([p,q,s,t],i)=>tag(p,q,s,t,crop('guide',i/6,0,.1655,1)));tag(187,225,113,130,'egress')
}
export function living(b,g,fine){
 b.floor(Y1)
 for(const w of walls1)if(Math.min(w[0],w[2])>=27)b.wall(w)
 // 裏方の芯。昇降機と階段下。
 b.slab(43.1,14.1,46.3,17.55,0,4.56,0xd9d5cd,PLASTER);b.slab(43.05,15.1,43.1,16.6,0,2.2,0x9aa0a6,METAL);b.box(43.04,0,15.85,.012,2.2,.02,0x3b3e44)
 b.slab(35.5,14.14,36.56,17.5,0,4.56,0xd9d5cd,PLASTER)
 // 湾曲した映像面。下端の光の線、周囲は黒。
 const back=theatre.map(([u,v])=>{const x=u-38.1,y=v-18.25,l=Math.hypot(x,y);return [u+x/l*.1,v+y/l*.1]})
 b.strip(back,0,4.56,0,PAINT,0x0e1015);b.strip(theatre,.3,3.36,'eco',SCREEN)
 const glow=theatre.map(([u,v])=>{const x=u-38.1,y=v-18.25,l=Math.hypot(x,y);return [u-x/l*.06,v-y/l*.06]})
 b.pipe(glow.map(([u,v])=>[u,.2,v]),.018,0x7dfff0,LAMP,5);b.strip(glow,0,.16,0,PAINT,0x14161b)
 // 映像室の北面は端まで黒い
 b.slab(43.05,17.6,46.3,17.64,0,4.56,0x24262d)
 // 北壁の二枚の解説
 b.slab(39.35,17.6,40.98,17.655,.93,2.2,0x176a60);b.sign([39.37,.945,17.665],[40.96,.945,17.665],1.23,'living');b.slab(41.4,17.6,42.42,17.655,.98,2.04,0x176a60);b.sign([41.42,.99,17.665],[42.4,.99,17.665],1.03,'farm')
 // 床の丸い立ち位置。会期写真b15の二つ。
 for(const [u,v] of [[41.6,22.7],[42.9,21.9]])b.disc(u,.006,v,.27,0x58c9bd,LAMP,18)
 // 露出天井
 for(const [p,q,a] of [[[37.4,4.1,18.6],[44.6,4.1,24.6],.2],[[37,4.15,21.6],[42.6,4.15,26.6],.17],[[40,4.2,17.9],[45.6,4.2,21.4],.14]])b.rod(p,q,a,0x5d666a,METAL,fine?12:8)
 for(let i=0;i<5;i++)b.box(38.6+i*1.35,4.2,19.4+i*1.2,.95,.22,.55,0x777f82,METAL)
 for(let i=0;i<7;i++){const u=38.4+i*.95,v=18.4+i*1.05;b.rod([u,4.3,v],[u+.05,3.98,v+.08],.055,0x17181c,0,8);b.disc(u+.05,3.975,v+.08,.045,i%2?0xc58cff:0x8df5d0,LAMP,8)}
 // 映像室から売店へ続く通路の絵。案内図の6番に描かれた、鉤形の壁の四枚と向かいの三枚。現地の写真がないため、内容は色の調子だけにする。
 {const view=[[.4,.11,.2,.5],[.68,.17,.2,.45],[.12,.33,.2,.4],[.36,.4,.24,.3],[.02,.3,.2,.36],[.6,.25,.16,.36],[.8,.18,.18,.42]],tone=[0x7f9ce0,0xd8655c,0xd2cfc8,0x7fbf8f,0x9a8c80,0x7d8a92,0xa39074]
  const hang=(p,q,i)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y),o=[-y/l,x/l],m=[(p[0]+q[0])/2+o[0]*.03,(p[1]+q[1])/2+o[1]*.03];b.prism([m[0],1.6,m[1]],[x+x/l*.06,0,y+y/l*.06],[0,2.06,0],[o[0]*.05,0,o[1]*.05],0x26262a);b.sign([p[0]+o[0]*.06,.6,p[1]+o[1]*.06],[q[0]+o[0]*.06,.6,q[1]+o[1]*.06],2,crop('land',...view[i]),PRINT,tone[i])}
  hang([31,17.63],[33,17.63],0);hang([33.4,17.63],[35.4,17.63],1);hang([36.47,17.72],[36.47,18.78],2);hang([36.47,18.9],[36.47,19.96],3)
  const a=[32.18,22.717],d=[-.8565,-.5162];for(let i=0;i<3;i++){const s=.28+i*1.3,p=[a[0]+d[0]*s+.041,a[1]+d[1]*s-.07],q=[p[0]+d[0]*1.12,p[1]+d[1]*1.12];hang(p,q,4+i)}}
 // 広間と通路の灯
 for(const [u,v] of [[37.6,11.6],[39.6,12.4],[41.8,12.4],[37.6,14.6],[40,15.6],[35.6,21.4],[33.8,20.6],[32,19.4],[30.2,18.8]]){b.rod([u,4.5,v],[u,4.22,v],.055,0x26272b,0,8);b.disc(u,4.215,v,.046,0xffe6bd,LAMP,8)}
}
