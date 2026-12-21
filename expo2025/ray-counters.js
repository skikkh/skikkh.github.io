// ロイヤルHD 2025/7/7の5・6頁、出店者の内観、設計側２階平面と海側窓位置。
// 客席数の公表値を個々の家具位置の測量とはみなさない。
import {furniture,upper as h} from './ray-plan.js'
export function rayCounters(part,pane){
 const {box,quad,tube,finish}=part('鉄板焼きと鮓のカウンター')
 const drapes=part('鉄板焼きのレースカーテン',null,.49)
 const panel=(x,X,y,Y,v,t,k)=>quad([x,y,v],[X,y,v],[X,Y,v],[x,Y,v],t,k)
 const copper=0xb87344,oak=0xdeab70,walnut=0x623729
 for(const [u,wood,cloth,type] of [[10.15,walnut,0xa69768,3],[16.65,oak,0xddcc96,4]]){
  const grill=type===3
  const chair=part(grill?'鉄板焼きの椅子':'鮓の椅子',furniture().chairs.filter(q=>q[3]===type).map(([x,z,a])=>[x,h+.007,z,a]))
  for(const x of [-.206,.206]){
   for(const z of [-.195,.195])chair.box(x,.217,z,.038,.434,.038,wood,1)
   chair.box(x,.665,.202,.033,.491,.047,wood,1)
  }
  chair.box(0,.456,0,.443,.066,.43,cloth,2)
  if(grill)chair.box(0,.706,.202,.417,.384,.031,cloth,3)
  else{
   // 直線で閉じない曲木の背と補強の貫。
   const p=(i,y,z)=>[(i-4)*.052,y,.224-.0024*(i-4)**2+z]
   for(let i=0;i<8;i++){
    for(const z of [-.011,.011])chair.quad(p(i,.677,z),p(i+1,.677,z),p(i+1,.886,z),p(i,.886,z),wood,1)
    chair.quad(p(i,.886,-.011),p(i+1,.886,-.011),p(i+1,.886,.011),p(i,.886,.011),wood,1)
   }
   for(const x of [-.206,.206])chair.box(x,.245,0,.023,.024,.404,wood,1)
  }
  if(grill)chair.box(0,.908,.202,.444,.045,.045,wood,1)
  chair.finish()
  const l=grill?7.01:13.4,r=grill?13.4:20.53
  const ceiling=grill?7.698:7.799
  box((l+r)/2,ceiling,-7.357,r-l,.148,4.823,grill?0xc89b69:0xecbd83,1)
  box((l+r)/2,h+.002,-7.336,r-l,.01,4.72,grill?0x632720:0x816854,6)
  for(let i=0;i<5;i++)for(const z of [-5.66,-8.89]){
   const x=l+.704+i*1.213
   tube(x,z,ceiling-.11,ceiling-.076,.07,0x7d7770,8,4)
   box(x,ceiling-.11,z,.072,.018,.072,0xffe9c7,5)
  }
  box(u,h+.364,-7.71,3.81,.718,.97,wood,1)
  box(u,h+.773,-7.663,4.36,.096,1.285,grill?0x6f251d:0xe8bb80,grill?13:1)
  box(u+1.841,h+.744,-8.05,.661,.133,.94,wood,1)
  box(u,h+.448,-9.384,5.52,.895,.538,wood,1)
  box(u,h+.907,-9.384,5.54,.047,.59,grill?0x412a23:0xcabbab,4)
  if(grill){
   box(u,h+.83,-7.829,2.813,.039,.765,0x898785,4)
   box(u,7.143,-7.829,2.94,.968,1.121,copper,13)
   for(const s of [-1,1]){
    box(u,6.687,-7.829+s*.547,2.954,.068,.045,0xa35b30,4)
    box(u+1.444*s,6.687,-7.829,.068,.068,1.117,0xac7039,4)
   }
   for(let i=0;i<12;i++)box(u,6.624,-8.207+i*.068,2.31,.024,.027,0x291e1a,4)
   for(const u of [8.035,10.688,13.307])box(u,6.574,-9.577,.121,2.132,.159,0xc09663,1)
   for(const z of [-8.603,-6.604]){
    box(13.29,6.19,z,.031,2.133,1.584,0xb9aa98)
    box(13.261,6.19,z,.055,2.097,1.554,0xd0c0aa)
   }
   for(const x of [9.038,11.201]){
    tube(x,-9.279,5.479,5.853,.017,0xe2ddd1,7,4)
    box(x,5.842,-9.198,.037,.031,.181,0xd3cdbd,4)
    box(x,5.505,-9.227,.571,.013,.251,0x494342,4)
   }
   box(u,6.651,-7.829,2.74,.034,.967,0x54362b,4)
   for(let i=0;i<78;i++){
    const a=7.886+.071*i,b=a+.072
    const p=(x,y)=>[x,y,-9.468+.026*Math.sin(33*x),.92+.075*Math.sin(33*x),2+.013*(x-7.88)]
    drapes.quad(p(a,5.52),p(b,5.52),p(b,7.62),p(a,7.62),0xfff8ec,2)
   }
  }else{
   box(u-.06,h+.916,-7.612,3.94,.202,.172,0xd89952,1)
   box(u-.06,h+1.044,-7.612,3.97,.058,.266,oak,1)
   for(let i=0;i<11;i++)box(16.909,7.71-.035*i,-9.591,6.727,.018,.06,0xd9bb94,1)
   for(let i=0;i<5;i++)box(13.561+i*1.685,6.603,-9.562,.106,2.227,.12,0xd6ad7e,1)
   for(const x of [15.59,17.264,18.847]){
    tube(x,-9.286,5.502,5.77,.016,0xcbc1ab,7,4)
    box(x,5.77,-9.24,.024,.025,.131,0xe0d7c6,4)
   }
   box(u,h+.752,-7.016,4.35,.025,.042,0xd9a76a,1)
   box(14.17,6.914,-9.105,1.39,1.454,.746,0x817d77,4)
   box(14.17,5.865,-9.093,1.228,.608,.555,0x9a9690,4)
   box(14.15,5.882,-8.801,.848,.289,.027,0x282421,4)
   for(let i=0;i<3;i++)box(14.671,5.755+i*.132,-8.797,.059,.058,.029,0x403f3e,4)
  }
 }
 for(const x of [7.01,13.39])box(x,6.141,-7.348,.119,3.118,4.814,0xcbbba6,1)
 box(20.53,6.146,-8.348,.09,3.14,2.85,0xbcb2a5,1)
 box(13.13,7.738,-4.94,12.27,.845,.165,0xb39b80,6)
 const door=(x,X)=>box((x+X)*.5,5.968,-4.94,X-x,2.764,.132,0xcebb9d,6)
 door(8.411,9.168);door(13.298,13.838);door(15.09,15.935)
 for(const [l,r] of [[9.168,13.298],[15.935,19.24]]){
  for(let i=0;i<4;i++){
   const x=l+i*(r-l)/3
   box(x,5.96,-4.94,.051,2.748,.077,0xbb9e74,4)
  }
  panel(l,r,h,5.352,-4.94,0xc6b596,1)
  pane([l,5.35,-4.94],[r,5.35,-4.94],[r,7.32,-4.94],[l,7.32,-4.94])
 }
 const angle=-Math.atan(1.64)
 box(19.892,7.74,-6.009,2.526,.845,.166,0xb39b80,6,angle)
 for(let j=0;j<=2;j++)box(19.24+.645*j,5.96,-4.94-1.058*j,.056,2.748,.077,0xb8a070,4)
 pane([19.24,h,-4.94],[20.53,h,-7.056],[20.53,7.32,-7.056],[19.24,7.32,-4.94])
 drapes.finish()
 finish()
}
