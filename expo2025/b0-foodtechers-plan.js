// ポップアップステージ東外の西、大屋根リング沿いに並ぶ FOODTECHERS by ユーハイム の4台。寸法と通れる範囲はこの表だけで決める。
// 車の座標: 原点は荷台後端の窓口側の地面。s は車首へ、y は上、w は窓口の面から車内へ（客のいる側は負）。
// 向きと位置は、会期中の写真5枚に写る大屋根リングの柱と植樹帯の縁から逆算した。lift は窓口の高さの違い。
export const TRUCKS=[
 {id:'hotdog',x:364.1,z:-95.9,turn:175,lift:.11,rim:0},
 {id:'kikori',x:360.4,z:-90.65,turn:272,lift:.18,rim:0},
 {id:'baum',x:357.9,z:-98.3,turn:270,lift:.18,rim:0},
 {id:'crepe',x:348.6,z:-93.8,turn:268,lift:0,rim:1}
]
// 荷台の長さと幅、全長、前輪と後輪、屋根、窓口の開口（lift 0 のとき）、棚と品書きの板。
export const D={L:3.42,W:1.92,F:5,front:4.15,rear:1.3,roof:2.9,open:[.14,3.24],top:2.58,sill:1.70,board:[1.19,1.68],shelf:1.17,deep:.3}
export const CENTER=[356,-95]
const {sin,cos,hypot,max,min,PI}=Math
for(const t of TRUCKS){const a=t.turn*PI/180;t.d=[sin(a),-cos(a)]}
// 窓口側の外向きは [d.z,-d.x]。
export const toWorld=(t,s,w)=>[t.x+s*t.d[0]-w*t.d[1],t.z+s*t.d[1]+w*t.d[0]]
export const toLocal=(t,x,z)=>{x-=t.x;z-=t.z;return [x*t.d[0]+z*t.d[1],z*t.d[0]-x*t.d[1]]}
// 日除け。柱の s、張り出し。hotdog と baum と crepe は8月8日の写真、kikori は同じ製品として左右をそろえた推定。
export const AWNING={hotdog:[.45,3.86,1.68],kikori:[.40,3.55,1.72],baum:[.42,3.38,1.75],crepe:[.16,3.52,1.70]}
// 誘導の柱 [s,w] とそれを結ぶ赤い帯。hotdog の南端の2本（4.3 と 4.0）は、帯が画面の外へ続くため間隔から補った。kikori は東車10で見える列の向きだけが根拠。
export const LINES={
 hotdog:{posts:[[3.81,-1.49],[2.09,-1.85],[.21,-1.2],[4.3,-2.9],[2.6,-2.84],[-.33,-2.55],[4.0,-3.9],[2.07,-3.85],[.11,-3.93],[-.81,-.29]],belts:[[0,1],[1,2],[3,4],[4,5],[6,7],[7,8],[5,8]]},
 kikori:{posts:[[3.3,-1.8],[1.7,-1.8],[.1,-1.8]],belts:[[0,1],[1,2]]},
 baum:{posts:[[3.28,-1.85],[1.7,-1.87],[.12,-1.92],[-.1,-.17],[-1.32,-1.66]],belts:[[0,1],[1,2],[3,4]]},
 crepe:{posts:[[3.09,-1.78],[1.61,-1.76],[.02,-1.85]],belts:[[0,1],[1,2]]}
}
// 巻上げ式の立て看板 [中心 s,w,向き（0は窓口と同じ向き、正で車首側へ振る）]。クレープ車の黄色は4月の位置に8月は写らないため置かない。
export const STANDS={hotdog:[5.75,-.1,.95],kikori:[4.45,-.5,.6],baum:[4.54,-.49,.79]}
// 柱の上の案内板 [柱の番号,面の向き（0は客側、正で後端の側、PIは窓口側）]。
export const BOARDS={hotdog:[[0,-1.1]],baum:[[4,.9]],crepe:[[0,PI],[2,PI]]}
// 踏み台、送風機、三角コーンなど、床に置いた物 [s0,s1,w0,w1]。
export const THINGS={
 hotdog:{cooler:[-1.02,-.62,1.2,1.62],steps:[-.72,-.1,.35,1.1]},
 kikori:{steps:[-.62,-.05,.55,1.3]},
 baum:{cooler:[-.5,-.1,1.4,1.75],bench:[-.42,-.04,.35,1.35],stool:[.78,1.48,-.8,-.12],cone:[-.06,3.53]},
 crepe:{cooler:[-.66,-.24,1.5,1.92],steps:[-.42,-.05,1.0,1.45]}
}
// 8月8日の写真でクレープ車の車首の先に見える木の卓と緑の傘 [s0,s1,w0,w1]。
export const TABLE={truck:3,box:[6.55,7.35,.9,1.6],pole:[6.95,1.25],shade:1.35}
// baum の北側に張った黒い日除け。端の柱だけが写真に写る。
export const BACK={truck:2,s0:.38,s1:3.4,w:3.54}
const MARGIN=.16,near=(p,q,a,b,x,y)=>{const u=a-p,v=b-q,t=max(0,min(1,((x-p)*u+(y-q)*v)/(u*u+v*v||1)));return hypot(x-p-t*u,y-q-t*v)}
// 車、開いた扉と裏の作業場所、棚、置いた物。人の半幅を見込んで広げる。
const SOLIDS=TRUCKS.map(({id})=>{
 const t=THINGS[id],list=[[-1.05,D.F+.12,-.02,D.W+.04],[.1,3.3,-D.deep-.02,0],[4.9,5.3,-.32,.1],[4.1,5.12,-.3,.1],[4.86,5.14,D.W,2.28]]
 for(const k of ['cooler','steps','bench','stool'])if(t[k])list.push(t[k])
 if(id==='baum')list.push([BACK.s0-.65,BACK.s1+.1,D.W,BACK.w+.1])
 if(id==='crepe')list.push(TABLE.box)
 return list.map(([a,b,c,d])=>[a-MARGIN,b+MARGIN,c-MARGIN,d+MARGIN])
})
export const HOURS=[10,19]
// 品書きと窓口が開いているか。営業は10時から19時（8月8日の訪問記）。
export const isOpen=h=>h>=HOURS[0]-.001&&h<HOURS[1]-.001
export function blockedAt(i,s,w,open=true){
 const t=TRUCKS[i],{id}=t
 for(const [a,b,c,d] of SOLIDS[i])if(s>a&&s<b&&w>c&&w<d)return true
 const {posts,belts}=LINES[id]
 for(const [a,b] of posts)if(hypot(s-a,w-b)<.24)return true
 for(const [a,b] of belts)if(near(...posts[a],...posts[b],s,w)<.14)return true
 const sign=STANDS[id]
 if(sign){const [a,b,r]=sign,u=.43*cos(r),v=-.43*sin(r);if(near(a-u,b-v,a+u,b+v,s,w)<.26)return true}
 if(open){const [a,b,r]=AWNING[id];for(const e of [a,b])if(hypot(s-e,w+r)<.2)return true}
 return false
}
// 範囲は4台と列、卓を囲む長方形。通れる所は undefined を返し、舗装・植栽・木の既存の判定に任せる。
export const AREA=[340.4,369.2,-103.2,-86.4]
export function floor(x,z,eye=1.67,open=true){
 if(x<AREA[0]||x>AREA[1]||z<AREA[2]||z>AREA[3]||eye>4)return
 for(let i=0;i<TRUCKS.length;i++){
  const [s,w]=toLocal(TRUCKS[i],x,z)
  if(s>-1.6&&s<7.8&&w>-4.4&&w<4&&blockedAt(i,s,w,open))return false
 }
}
