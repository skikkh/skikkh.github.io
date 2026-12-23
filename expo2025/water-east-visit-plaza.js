// 広場の白い日傘と木の食卓、2階テラスのガラスの手すり。大屋根リング上からの写真と公式VR Chowa-37〜39 による。
import {K,OUT,DECK} from './water-east-visit-kit.js'
import {F2,P1,P5,PB,toWorld} from './water-east-visit-plan.js'
import {parasols,beside,benchSize,foot} from './water-east-visit-ground-plan.js'
import {along} from './water-east-visit-court.js'
// 既存外形の手すりにある、濁ったガラス面の範囲。[壁, 始点, 終点]
export const panes=[['C',4.88,7.26],['C',8.06,14.57],['C',15.37,20.08],['C',20.87,27.16],['B',.72,6.81]]
export function plaza(k,ground){
 const {box,quad,tube}=k,cloth=0xf4f4f1,metal=0xe8e8e6
 k.zoned(OUT,()=>{for(const {at:[u,v],turn,open} of parasols){
  const y=ground(...toWorld(u,v))
  k.within(u,v,turn,()=>{
   box(-foot,foot,y,y+.13,-foot,foot,0xc9c8c3,0,'b');tube([0,y+.13,0],[0,y+(open?3.4:4.2),0],.04,metal,K.metal,12);tube([0,y+.13,0],[0,y+.42,0],.055,metal,K.metal,12)
   k.shadow(0,0,open?2.9:.8,open?2.9:.8,y+.012)
   if(open){ // 一辺 5m の八分割。骨は布の下。縁は張力で四隅が下がり、辺の中央が内へ寄る
    const h=2.52,top=y+3.42,ring=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]],sag=.12
    for(let i=0;i<8;i++){const a=ring[i],b=ring[(i+1)%8],p=(q,t)=>{const c=q[0]&&q[1],w=h*t*(c?1:1-.09*t),e=y+(c?2.17:2.44);return [q[0]*w,top+(e-top)*t-sag*Math.sin(t*Math.PI),q[1]*w]}
     k.tri(p(a,0),p(a,.5),p(b,.5),cloth,K.cloth);quad(p(a,.5),p(b,.5),p(b,1),p(a,1),cloth,K.cloth);const e=[p(a,1),p(b,1)];quad(e[0],e[1],[e[1][0],e[1][1]-.05,e[1][2]],[e[0][0],e[0][1]-.05,e[0][2]],cloth,K.cloth)
     tube([0,top-.06,0],[p(a,1)[0],p(a,1)[1]-.03,p(a,1)[2]],.013,metal,K.metal,5);tube([0,top-.78,0],[p(a,.52)[0],p(a,.52)[1]-.03,p(a,.52)[2]],.012,metal,K.metal,5)}
    k.turned(0,0,[[.09,top-.02],[.06,top+.06],[0,top+.08]],metal,0,10)
   }else k.turned(0,0,[[.1,y+4.22],[.17,y+3.6],[.21,y+2.6],[.17,y+2.05],[.25,y+1.5],[.29,y+.75],[.2,y+.62]],j=>j%2?0xf4f4f1:0xe9e9e6,0,14)
  })
 }})
}
// 食卓一台と腰掛け四つ。天板は明るい木、曲げ合板の腰掛けは濃い木
export function benchShape(k){k.local(()=>{const {box,quad}=k,[l,w]=benchSize,top=0xe2c49c,leg=0xcba478,seat=0xbe9064,f=l/1.8
 k.zoned(OUT,()=>{box(-l/2,l/2,.7,.745,-w/2,w/2,top,K.wood);for(const s of [-1,1])for(const t of [-1,1])box(s*(l/2-.05)-.045,s*(l/2-.05)+.045,0,.7,t*(w/2-.05)-.035,t*(w/2-.05)+.035,leg,K.wood,'tb');for(const s of [-1,1])box(s*(l/2-.05)-.03,s*(l/2-.05)+.03,.6,.7,-w/2+.05,w/2-.05,leg,K.wood)
  for(const s of [-1,1])for(const t of [-1,1]){const u=s*.45*f,v=t*.64;box(u-.4*f,u+.4*f,.4,.43,v-.17,v+.17,seat,K.wood)
   for(const e of [-1,1]){const p=[[.25*f,.4],[.33*f,.34],[.36*f,.22],[.4*f,0]],q=[[.12*f,.4],[.22*f,.27],[.29*f,.15],[.34*f,0]];for(let i=0;i<3;i++)for(const d of [-.15,.15]){quad([u+e*q[i][0],q[i][1],v+d],[u+e*p[i][0],p[i][1],v+d],[u+e*p[i+1][0],p[i+1][1],v+d],[u+e*q[i+1][0],q[i+1][1],v+d],seat,K.wood);quad([u+e*p[i][0],p[i][1],v+d-.02],[u+e*p[i][0],p[i][1],v+d+.02],[u+e*p[i+1][0],p[i+1][1],v+d+.02],[u+e*p[i+1][0],p[i+1][1],v+d-.02],seat,K.wood)}}
   k.shadow(u,v,.42,.28,.008)}
  k.shadow(0,0,.9,.55,.007)})
})}
// 屋根。大屋根リングの上から見える濃い灰色の折板
export function roofTop(k){const h=.03;k.zoned(OUT,()=>{for(const t of [[[19.9,9.72,36.4],[16.6,8.59,.05],[46.85,9.72,31.85]],[[46.85,9.72,31.85],[16.6,8.59,.05],[46.85,8.61,.05]],[[16.6,8.59,.05],[19.9,9.72,36.4],[.2,8.6,20.35]]])k.tri(...t.map(([u,y,v])=>[u,y+h,v]),0x9fa5ab,K.siding)})}
export function railing(k){
 const steel=0xe4e5e4
 // テラスの床。外形の床のすぐ上に灰色の仕上げを置く
 k.zoned(DECK,()=>{const a=beside('C',.4,-.42),b=beside('C',27.2,-.42),c=beside('B',.6,-.42),d=beside('B',7.35,-.42);k.flat([a,b,c,d],F2+.005,0xa7a7a3,K.floor)})
 for(const [w,a,b] of panes)along(k,w,S=>k.zoned(DECK,()=>{const n=Math.max(1,Math.round((b-a)/1.18)),d=.525
  for(let i=0;i<n;i++){const l=S(a+(b-a)*i/n)+.008,r=S(a+(b-a)*(i+1)/n)-.008;k.quad([l,F2+.09,d],[r,F2+.09,d],[r,5.27,d],[l,5.27,d],0xdcefec,K.glass)}
  k.box(S(a),S(b),F2+.005,F2+.1,d-.03,d+.03,0x6f7276,K.metal,'b');k.box(S(a),S(b),5.265,5.3,d-.024,d+.024,steel,K.metal)}))
}
