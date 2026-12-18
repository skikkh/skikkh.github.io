// 静けさの森・411-1/2 と 06OC95883E。G-751の軸は木ではなく、二段の器具が付く柱。
export const woodsAxis=[78.218,-108.875]
export function woodsSeed(cells,key){
 const t=cells.get(key(9,-14))
 if(!t?.interior||t.shadowOnly)return
 // 採取位置の乱数をずらさず、旧幹の陰だけを地表から外す。
 for(let j=12;j<=20;j++)for(let i=26;i<=35;i++){
   const k=i+j*40
   const value=Math.round(255*Math.exp(-((i*.2-6.1)**2+(j*.2-3.2)**2)/(.047+.78*.158*.158)))
   if(t.contact[k]>=value)continue
   t.vergePlacement??=t.contact.slice()
   t.vergePlacement[k]=value
 }
 // 20cmごとの高さに草の返りがない、柱から通路側の土。西の芝草と東の白い幹を避ける。
 const prev=t.bankLimit
 t.bankLimit=input=>{
   const rows=prev?prev(input):input
   let n=0
   for(let i=0;i<rows.length;i+=9){
     const x=rows[i],z=rows[i+2]
     if(x>77.73&&x<78.94&&z> -109.84&&z< -108.24&&x<78.80-(z+108.24)*.44)continue
     if(n!==i)rows.copyWithin(n,i,i+9)
     n+=9
   }
   return rows.slice(0,n)
 }
}

export function woodsPost(f){
 // 入口既設床を基準とする。LASの足元は 8.925+0.78m。
 const foot=.78
 const point=(x,y,z)=>[x,y-foot,z]
 function link(p,q,tint){
   for(let i=0;i<p.length;i++){
     const j=(i+1)%p.length
     f.face([p[i],q[i],q[j],p[j]],tint)
   }
 }
 const ring=(y,r)=>Array.from({length:16},(_,i)=>point(Math.cos(i*Math.PI/8)*r,y,Math.sin(i*Math.PI/8)*r+.003*(y-foot)))
 const base=ring(.761,.056),top=ring(4.78,.054)
 link(base,top,0xb3b4b4)
 f.face(top.reverse(),0x96999b)
 // 2.95〜3.16mの横材は平面上で途中から異なる向きに伸びる。
 const gray=0x474948
 f.bar(point(-.14,3.04,-.05),point(.136,3.04,.055),.145,.175,gray)
 f.bar(point(-.098,3.036,-.037),point(-.207,3.036,-.114),.042,.057,gray)
 f.bar(point(-.207,3.036,-.098),point(-.207,3.026,-.247),.07,.069,gray)
 f.bar(point(.097,3.028,.051),point(.315,3.028,.122),.043,.044,gray)
 f.bar(point(.251,3.028,.105),point(.386,3.012,.151),.083,.08,gray)
 // 外形は箱とラッパ形。型番・表示・点灯や音の有無は未確認。
 const section=(a,d,w,y,h,t=0)=>{
   const c=Math.cos(a),s=Math.sin(a)
   return [[-w,-h],[-w,h],[w,h],[w,-h]].map(([u,v])=>point(d*c-(t+u)*s,y+v,d*s+(t+u)*c))
 }
 function casing(stages,body,edge,face){
   const [rear,lip,front]=stages
   link(lip,rear,body)
   link(front,lip,edge)
   f.face(rear.reverse(),body)
   f.face(front,face)
 }
 f.bar(point(0,3.42,0),point(.002,3.435,-.182),.055,.058,gray)
 casing([section(-1.85,.132,.151,3.456,.114,.073),section(-1.85,.257,.154,3.448,.142,.073),section(-1.85,.266,.147,3.448,.134,.073)],0xc1b8ac,0xc9bfb3,0xafa596)
 casing([section(-1.531,.03,.055,3.915,.041),section(-1.531,.376,.185,3.886,.088),section(-1.531,.39,.176,3.886,.08)],0xa9a8a4,0xa4a29e,0x545652)
 return f.finish()
}

// 西の株立ちと白い幹まで。通路と接する点群の土色の上端、西の草の縁、植え込み東端。
// 10cm格子の赤（低草）と青（土）の既存のチャンネルのみを用いる。緑の歩道と最終バイトは保持。
const edge=[[76.98,77.64,78.25],[76.28,77.78,78.84],[75.96,77.89,79.29],
 [75.51,77.94,79.74],[75.11,77.93,79.93],[74.88,77.85,80.12],
 [74.72,77.69,80.26],[74.71,77.56,80.22],[74.64,77.48,80.15],
 [74.58,77.45,80.08],[74.64,77.56,80.01],[74.68,77.64,79.87],
 [74.76,77.52,79.73],[74.88,77.52,79.68],[74.96,77.54,79.61],
 [75.01,77.55,79.38],[75.22,77.67,79.17],[75.41,77.81,78.43],
 [75.88,77.65,77.96],[76.51,77.46,77.68]]
export function woodsSoil(park){
 const map=park.texture
 if(!map?.image||!park.plan)return
 const {origin:[x0,z0],scale}=park.plan,{data,width}=map.image
 if(scale!==10||!data)return
 const ramp=d=>Math.min(1,Math.max(0,d))
 for(let j=0;j<38;j++){
   const k=j>>1,z=-110+j*.1
   const [west,line,east]=edge[k].map((v,i)=>j%2?(v+edge[k+1][i])*.5:v)
   for(let i=Math.ceil(west*10);i<=Math.floor(east*10);i++){
     const x=i*.1
     const n=(i-x0*10+Math.round((z-z0)*10)*width)*4
     if(data[n+1]||data[n+3])continue
     const f=Math.min(1,(x-west)*1.47,(east-x)*1.75,(j+1)*.2,(38-j)*.18)
     // 高い幹の手前は草が回り込み、柱際にかけては裸地。二つの境界を連続にする。
     const green=Math.max(ramp(.49+1.52*(line-x)),ramp(.48+1.89*(z+108.43))*ramp(.5+1.6*(x-78.77)))
     data[n]=Math.max(data[n],Math.round(f*(117+120*green)))
     data[n+2]=Math.max(data[n+2],Math.round(f*249))
   }
 }
 map.needsUpdate=true
}
