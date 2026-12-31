// 東ゲート店の演出と什器。力士、風神・雷神のねぶた、五葉松、大櫓、棚、ギャラリー、面。
import {F,back,front,partition,tills,lanternWall,stands} from './daimaru-gate-plan.js'
import {K,surface,oval,limb,melt,paint,kit} from './daimaru-gate-kit.js'
import {wallWords,windowWords} from './daimaru-gate-print.js'
const {PI,sin,cos}=Math,TAU=2*PI,iron=0x26282c,black=0x1a1b1e
const rnd=i=>{const s=sin(i*91.7+2.3)*43758.5453;return s-Math.floor(s)}
export const span=name=>stands.find(s=>s[0]===name).slice(1)

// 座る小さなミャクミャク。複製して棚と山に置く。
// 細かさは、2が手前で見る山、1が携帯の山、0が棚。3段階とも同じ表から作り、分割だけを変える。
// 表は座り型の正面・斜め・背面の写真の画素から求めた（全高19cmを0.264とする）。輪の厚みと腕・足の前後だけは写真で決まらず、全奥行11cmに収まる推定。
const RED=0xdb2832,BLUE=0x2a63c8,WHITE=0xf6f7f9,IRIS=0x3161cc,thick=.95
// 赤い輪のこぶ [横,高さ,半径]。上から反時計回り。大きさも間隔もそろわない。
const buds=[[.0143,.2125,.0208],[-.0208,.2262,.0224],[-.0424,.2059,.0180],[-.0589,.1841,.0180],[-.0640,.1486,.0244],[-.0345,.1126,.0252],[.0040,.1188,.0199],[.0365,.1208,.0186],[.0636,.1466,.0228],[.0655,.1850,.0212],[.0469,.2118,.0180]]
// 輪の右上に一つ高く載るこぶ。
const crown=[.0188,.2418,.0210],skull=[.0016,.1720,-.0180,.0585,.0480,.0380],tail=[.0030,.0165,.0190]
// 目 [載るこぶ,白目の横,高さ,半径,瞳の横,高さ,半径]。瞳は白目の中心から外れ、5つが別々の向きを見る。
const eyes=[[crown,.0207,.2524,.0116,.0234,.2564,.0044],[buds[1],-.0159,.2258,.0118,-.0121,.2233,.0045],[buds[4],-.0738,.1566,.0114,-.0787,.1580,.0047],[buds[5],-.0386,.1143,.0136,-.0350,.1110,.0052],[buds[8],.0692,.1564,.0126,.0755,.1565,.0051]]
export function plush(level){
 const k=kit(true),pick=(...a)=>a[2-level],{hypot,sqrt,min,max,acos}=Math,lerp=n=>Array.from({length:n+1},(_,i)=>i/n)
 const unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 k.use(K.cloth)
 // 格子に並べた [点,向き] を一枚の面にする。点が重なる所の面は作らない。
 function weave(rows,hex){
  const p=[],n=[],i=[],w=rows[0].length,far=(a,b)=>hypot(p[3*a]-p[3*b],p[3*a+1]-p[3*b+1],p[3*a+2]-p[3*b+2])>1e-5
  for(const row of rows)for(const [a,b]of row){p.push(...a);n.push(...b)}
  for(let j=1;j<rows.length;j++)for(let x=1;x<w;x++){const d=j*w+x,c=d-1,b=d-w,a=b-1;for(const t of [[a,b,d],[d,c,a]])if(far(t[0],t[1])&&far(t[1],t[2])&&far(t[2],t[0]))i.push(...t)}
  k.form({p,n,i},hex)
 }
 // こぶの連なり。隣とのくびれの輪を共有してすき間をなくす。round は断面を外側から測った角度で、正が手前。頭に隠れる内側は張らない。
 function garland(steps,round){
  const M=buds.length,at=buds.map(([x,y])=>[x,y,0]),way=i=>unit(at[(i+1)%M].map((v,x)=>v-at[(i+M)%M][x])),out=(n,q)=>[cos(q)*n[1],-cos(q)*n[0],sin(q)]
  const seam=buds.map(([,,r],i)=>{const j=(i+1)%M,n=way(i),D=hypot(...at[j].map((v,x)=>v-at[i][x])),t=(D*D+r*r-buds[j][2]**2)/2/D,R=sqrt(r*r-t*t);return round.map(q=>out(n,q).map((v,x)=>at[i][x]+n[x]*t+v*R))})
  const arc=(u,v,s)=>{const w=acos(max(-1,min(1,dot(u,v))));return unit(u.map((q,x)=>q*sin((1-s)*w)+v[x]*sin(s*w)))}
  buds.forEach(([,,r],i)=>{const n=unit(way(i).map((v,x)=>v+way(i+M-1)[x])),to=p=>p.map((v,x)=>(v-at[i][x])/r);weave(lerp(steps).map(s=>round.map((q,j)=>{const m=out(n,q),d=s<.5?arc(to(seam[(i+M-1)%M][j]),m,2*s):arc(m,to(seam[i][j]),2*s-1);return [[at[i][0]+r*d[0],at[i][1]+r*d[1],r*d[2]*thick],unit([d[0],d[1],d[2]/thick])]})),RED)})
 }
 // 軸 n のまわりに回した丸み。c は裾の中心、a は裾の半径、h は先までの高さ。back があれば、裾の後ろへ [長さ,半径] の筒を続ける。
 function dome(c,n,a,h,hex,N,R,back){
  const e=unit(cross(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n)),f=cross(n,e),rim=lerp(R).map(j=>{const q=PI/2*j,C=j<1?cos(q):0;return [h*sin(q),a*C,sin(q)/h,C/a]});if(back)rim.unshift([-back[0],back[1],0,1])
  weave(rim.map(([t,r,u,v])=>lerp(N).map(i=>{const g=e.map((q,x)=>q*cos(TAU*i)+f[x]*sin(TAU*i));return [c.map((q,x)=>q+r*g[x]+t*n[x]),unit(g.map((q,x)=>q*v+n[x]*u))]})),hex)
 }
 // 白目をこぶの表面へ、瞳を白目の表面へ載せる。横と高さは正面（尾は真後ろ）から見た位置。
 function eye([cx,cy,r],x,y,a,u,v,b,cz=0,to=1){
  const X=(x-cx)/r,Y=(y-cy)/r,Z=to*sqrt(max(.05,1-X*X-Y*Y)),n=unit([X,Y,Z/thick]),h=a*.72,c=[cx+r*X,cy+r*Y,cz+r*Z*thick].map((v,i)=>v-n[i]*a*.30)
  dome(c,n,a,h,WHITE,pick(9,7,6),2)
  const p=u-c[0],q=v-c[1],m=1/h/h-1/a/a,s=p*n[0]+q*n[1],A=1/a/a+m*n[2]*n[2],B=m*n[2]*s,D=(p*p+q*q)/a/a+m*s*s-1,z=(to*sqrt(max(0,B*B-A*D))-B)/A,g=[p,q,z],w=dot(g,n),o=unit(g.map((v,i)=>v/a/a+m*w*n[i]))
  dome(g.map((v,i)=>v+c[i]-o[i]*b*pick(.24,.08,.08)),o,b,b*.58,IRIS,pick(7,6,5),pick(2,1,1))
 }
 // PCの山は、出店者の写真の最前列13体の間隔と一体の大きさの比に合わせて少し小さくする。体数の少ない携帯の山と棚は元の大きさ。
 k.within(0,0,0,0,()=>{
  garland(pick(4,3,3),pick([-1.75,-.9,0,.75,1.5,2.2,2.9],[-1.75,-.8,0,.95,1.9,2.85],[-1.7,-.05,1.35,2.8]))
  dome([crown[0],crown[1],0],[0,1,0],crown[2],crown[2],RED,pick(9,7,6),pick(3,3,2),[.0150,.0180])
  // 向かって右下の、目のない赤い垂れ。
  dome([.0358,.1190,.0030],[0,-1,0],.0172,.0272,RED,pick(8,6,5),pick(3,2,2))
  k.ball(...skull,BLUE,pick(12,9,6),pick(6,5,4));k.ball(0,.0665,-.0140,.0490,.0695,.0365,BLUE,pick(8,6,5),pick(6,4,4))
  for(const q of eyes)eye(...q)
  // 口。上の縁は左の角から中央へ緩く下がり、下の縁は深く丸い。顔の丸みに沿わせ、中ほどを少し厚くする。
  {const [hx,hy,hz,a,b,c]=skull;weave(lerp(pick(3,2,2)).map(j=>lerp(pick(10,8,6)).map(i=>{const t=-cos(PI*i),up=.1828-.0033*t+.0035*t*t,chord=.1862-.0033*t,low=up+(.1508-.1862)*max(0,1-t*t)**(t<0?.62:.5)-(up-chord)*(1-t*t),x=.0017+.0235*t,y=up+(low-up)*j,X=(x-hx)/a,Y=(y-hy)/b,Z=sqrt(1-X*X-Y*Y),n=unit([X/a,Y/b,Z/c]),o=.0012+.0014*sin(PI*j)*sin(PI*i);return [[x+n[0]*o,y+n[1]*o,hz+c*Z+n[2]*o],n]})),WHITE)}
  for(const e of [-1,1]){
   // 足は前へ開き、丸い足の裏が正面を向く。肘を下げ、手先を輪の下から外へ回して支える。
   dome([e*.0555,.0237,.0660],unit([e*.42,0,.9]),.0256,.0262,BLUE,pick(8,6,5),pick(3,2,2),[.0700,.0220])
   k.tube([[e*.038,.0900,-.002],[e*.0745,.0800,.004],[e*.0812,.1070,-.003],[e*.0883,.1300,-.011],[e*.0893,.1395,-.013]].filter((_,i)=>level||i!==2),[.0120,.0132,.0112,.0100,.0030].filter((_,i)=>level||i!==2),BLUE,pick(6,5,4))
  }
  // 向かって左の肘の下は小粒一つ、右は三又。
  k.ball(-.0632,.0628,.0030,.0050,.0088,.0050,BLUE,pick(5,4,4),pick(3,3,2));for(const [x,y]of [[.0535,.0505],[.0699,.0385],[.0835,.0515]])k.tube([[.0735,.0720,.0040],[x,y,.0040]],[.0075,.0030],BLUE,pick(4,3,3))
  // 尾は胴の下の端の後ろに赤い一粒。瞳は、真後ろから見て中央より左。
  dome([tail[0],tail[1],-.0340],[0,0,-1],.0198,.0215,RED,pick(8,6,5),pick(3,2,2));eye(tail,.0098,.0195,.0097,.0128,.0215,.0046,-.0375,-1)
 },level>1?.92:1)
 return k.sets.solid
}
// 提灯。U.x は周方向、U.y は紙の高さの割合。
export function lantern(long,n=14){
 const k=kit(true),h=long?.62:.30,r=long?.15:.145
 k.use(0);k.lathe(0,-.035,0,[[0,0],[.066,0],[.066,.035]],black,n)
 k.use(K.glow);k.lathe(0,0,0,Array.from({length:9},(_,i)=>{const t=i/8,a=long?Math.pow(sin(PI*(.06+.88*t)),.34):Math.pow(sin(PI*(.115+.77*t)),.62);return [Math.max(.062,r*a),h*t]}),0xffffff,n)
 k.use(0);k.lathe(0,h,0,[[.066,0],[.066,.032],[0,.032]],black,n)
 k.tube([[-.05,h+.03,0],[-.035,h+.075,0],[0,h+.092,0],[.035,h+.075,0],[.05,h+.03,0]],.0035,black,3)
 const b=k.sets.solid;for(let i=0;i<b.uv.length;i+=2)b.uv[i+1]/=h
 return b
}

export function goods(k,C,mobile){
 const {use,box,beam,quad,tube,lathe,ball,form,card,pane,within}=k,put={plush:[],small:[],round:[],long:[],large:[]},s=mobile?1.35:1

 // 大櫓。黒い角鋼の枠と、上枠から内へ向く小さな灯。
 function tower([a,b,c,d],h=2.95,{mid=[],lamps=true}={}){
  use(K.iron);for(const u of [a,b])for(const v of [c,d])beam([u,F,v],[u,h,v],.06,.06,iron)
  for(const y of [h,...mid]){for(const v of [c,d])beam([a,y,v],[b,y,v],.055,.055,iron);for(const u of [a,b])beam([u,y,c],[u,y,d],.055,.055,iron)}
  if(lamps)for(const [u,v]of [[a+.4,c],[b-.4,c],[a+.4,d],[b-.4,d]]){use(K.iron);tube([[u,h,v],[u,h-.08,v],[(u*3+(a+b)/2)/4,h-.2,(v*3+(c+d)/2)/4]],[.016,.03,.036],black,6);use(K.glow,{glow:1});ball((u*3+(a+b)/2)/4,h-.205,(v*3+(c+d)/2)/4,.03,.012,.03,0xfff0d2,6,3)}
 }
 function rikishi(){
  const [a,b,c,d]=span('力士の台'),u=(a+b)/2,y=.86
  use(K.paint,{gloss:.05});box(a+.12,b-.12,F,y,c+.1,d,0x303338);card(C.crest,[u+.02,.36,d+.004],[u+.72,.36,d+.004],[u+.72,.70,d+.004],[u+.02,.70,d+.004],{decal:true})
  box(a+.12,b-.12,y,1.72,c+.1,c+.18,0x303338);tower([a-.03,b+.03,c,d+.02],2.98)
  // 発光文字の板は4段。間から奥のねぶたが見える。
  use(K.paint,{glow:.34});for(let i=0;i<4;i++)card(C.neon,[u-.72,1.12+i*.46,c+.22],[u+.72,1.12+i*.46,c+.22],[u+.72,1.47+i*.46,c+.22],[u-.72,1.47+i*.46,c+.22]);use(K.iron);for(const x of [-.66,.66])beam([u+x,.9,c+.17],[u+x,2.98,c+.17],.04,.04,iron)
  use(K.paint);box(u-.95,u+.95,y,y+.24,c+.24,c+1.12,0x2b2e33);within(u,y+.24,c+.78,0,()=>{
   // 腰を深く割り、胸を前へ倒して両腕を低く広げる。比率は正面写真の画素から取った。
   const body=[oval(0,.44,-.02,.27,.22,.24),oval(0,.60,.07,.31,.23,.25),oval(0,.79,.10,.36,.19,.21)]
   for(const e of [-1,1]){body.push(oval(e*.15,.79,.245,.155,.105,.075),limb([e*.33,.91,.08],[e*.66,.77,.27],.125,.085),limb([e*.66,.77,.27],[e*.98,.66,.41],.088,.048),oval(e*1.07,.652,.445,.105,.028,.055),limb([e*.17,.45,.02],[e*.60,.55,.22],.18,.135),limb([e*.60,.53,.22],[e*.60,.10,.15],.125,.075),oval(e*.60,.05,.24,.085,.05,.16))}
   const skin=surface(melt(.065,...body),[-1.24,-.02,-.36],[1.24,1.12,.60],.040*s);use(K.paint,{gloss:.12,glow:.07});form(skin,0xf4f1f3,{set:'print',cell:C.rikishi,uvOf:([x,h])=>[Math.min(.998,Math.max(.002,.5+x*480/1100)),Math.min(.998,Math.max(.002,h*480/560))]})
   for(const e of [-1,1])for(let i=0;i<4;i++)tube([[e*1.12,.658,.40+i*.024],[e*1.17,.662+.003*i,.41+i*.03],[e*1.215,.655+.004*i,.425+i*.034]],[.014,.012,.007],0xece7e6,5)
   within(0,-.150,-.033,0,()=>{
   const head=surface(melt(.035,oval(0,1.135,.27,.155,.185,.165),oval(0,1.035,.305,.128,.10,.13),oval(0,1.105,.445,.026,.045,.032),oval(.155,1.11,.26,.022,.05,.034),oval(-.155,1.11,.26,.022,.05,.034),oval(0,1.028,.425,.05,.018,.02),limb([0,.86,.12],[0,1.0,.22],.145,.115)),[-.22,.78,-.02],[.22,1.36,.52],.021*s)
   form(head,0xffffff,{set:'print',cell:C.kuma,uvOf:([x,h])=>[Math.min(.99,Math.max(.01,.5+x/.36)),Math.min(.99,Math.max(.01,(h-.915)/.41))]})
   // 撫でつけた髪と丸い髷、細い黒まわし。
   use(K.paint,{gloss:.22});ball(0,1.262,.225,.168,.098,.178,0x17171a,16,8);ball(0,1.395,.17,.078,.078,.085,0x17171a,12,7);for(const e of [-1,1])ball(e*.15,1.19,.20,.035,.075,.075,0x17171a,8,5)
   // 向かって右の髪飾り。
   use(K.cloth);for(let i=0;i<8;i++)ball(.185+.052*sin(i/8*TAU),1.235+.056*cos(i/8*TAU),.255,.026,.026,.024,0xdb2832,6,4);ball(.185,1.235,.27,.036,.036,.022,0x2a63c8,7,4);ball(.185,1.23,.291,.018,.011,.005,0xf6f7f9,6,3);for(const [x,h]of [[.20,1.295],[.135,1.24],[.225,1.19]])ball(x,h,.279,.012,.012,.007,0xf6f7f9,6,3)
   },1.15)
   tube(Array.from({length:19},(_,i)=>{const t=i/18*TAU;return [.255*sin(t),.42-.045*cos(t),.0+.262*cos(t)]}),.013,0x17171b,6)
   // 手に持つ会期の小旗。上が青、下が赤の三角。
   for(const e of [-1,1]){use(K.paint);tube([[e*1.13,.50,.44],[e*1.16,1.16,.47]],.0075,0xe6e7ea,5);use(K.cloth);const f=(t,q)=>[e*(1.155+.02*t+.10*(1-q)*t),.50+.64*q-.20*t*(1-q)-.05*t,.465+.03*sin(t*5+q*3)+.34*t*(e>0?1:1)];for(let i=0;i<4;i++)card(C.flag,f(i/4,0),f((i+1)/4,0),f((i+1)/4,1),f(i/4,1),{span:e>0?[i/4,(i+1)/4,0,1]:[1-i/4,1-(i+1)/4,0,1]})}
  },1.06)
  // ぬいぐるみの山。奥ほど高く、列ごとに半分ずらす。
  const cols=mobile?10:13,lines=mobile?4:6;for(let j=0;j<lines;j++)for(let i=0;i<cols-(j%2);i++)put.plush.push([a+.17+(b-a-.34)*(i+(j%2?.5:0))/(cols-1),y+.045*j*(6/lines)*.6,d-.10-j*(.86/lines),(rnd(i+j*17)-.5)*.55,1.12+.10*rnd(i*3+j)])
 }
 function nebuta(){
  // 実写では2体が離れ、前かがみに客を見下ろす。
  const one=(u,y,v,a,scale,id)=>{within(u,y,v,a,()=>{
   const red=id===0,h=.055*s
   const cloud=surface(melt(.14,oval(0,-.42,-.05,1.0,.40,.42),oval(-.66,-.34,.02,.48,.37,.38),oval(.68,-.36,0,.52,.40,.36),oval(-.1,-.72,-.02,.62,.26,.32)),[-1.3,-1.06,-.56],[1.3,.12,.5],h)
   use(2,{glow:.42,shade:.86});form(cloud,0xffffff,{set:'print',cell:C.cloud,uvOf:([x,q,z])=>[(x+1.32)/2.64,(q+1.08+z*.18+.12)/1.42]})
   const p=[oval(0,.02,.14,.46,.36,.30)];for(const e of [-1,1]){const lift=red?(e<0?.34:-.10):.04;p.push(oval(e*.46,.20,.1,.24,.2,.2),limb([e*.55,.2,.12],[e*.84,.08+lift*.4,.32],.155,.13),limb([e*.84,.08+lift*.4,.32],[e*(red?.92:.6),.12+lift,.44],.13,.09),oval(e*(red?.93:.56),.13+lift,.47,.1,.1,.1))}
   form(surface(melt(.07,...p),[-1.2,-.42,-.3],[1.2,.66,.66],h),0xffffff,{set:'print',cell:red?C.raijin:C.fujin,uvOf:([x,q])=>[(x+1.2)/2.4,(q+.42)/1.1]})
   // 頭は体の3分の1ほどの幅。髪は一枚ずつ先の尖った和紙の張り子で、奥と手前の二重。
   within(0,-.10,-.06,0,()=>{
    const N=mobile?10:12,M=mobile?7:9
    use(2,{glow:.54,shade:1});for(const [n,span,r0,len,z0,z1,w]of [[N,1.92,.10,.70,.14,-.12,.158],[M,1.55,.12,.50,.27,.12,.132]])for(let i=0;i<n;i++){
     const t=-span+2*span*i/(n-1)+(rnd(i+id*30)-.5)*.10,l=len*(.86+.26*rnd(i*5+id*11+n)),lean=(rnd(i*7+n)-.5)*.16,at=(q,e)=>{const a=t+lean*q*q,r=r0+l*q;return [r*sin(a)+cos(a)*w*e,.54+r*cos(a)-sin(a)*w*e,z0+(z1-z0)*q+.05*sin(PI*q)]}
     for(let j=0;j<3;j++){const q=j/3,Q=(j+1)/3;card(C.spike,at(q,-1),at(q,1),at(Q,1),at(Q,-1),{span:[0,1,q,Q]})}}
    const head=surface(melt(.045,oval(0,.52,.36,.25,.25,.22),oval(0,.36,.42,.2,.12,.17),oval(0,.50,.60,.055,.05,.05),oval(.13,.62,.52,.08,.04,.05),oval(-.13,.62,.52,.08,.04,.05)),[-.36,.18,.08],[.36,.84,.72],.036*s)
    use(2,{glow:.46,shade:.9});form(head,0xffffff,{set:'print',cell:red?C.raiface:C.fuface,uvOf:([x,q])=>[.5+x/.70,Math.min(.99,Math.max(.01,(q-.23)/.62))]})
    use(K.glow,{glow:.36});for(const e of red?[0]:[-1,1])tube([[e*.12,.74,.42],[e*.17,.85,.44],[e*.15+(e?0:.01),.97,.50]],[.05,.036,.006],0xc88f3a,8)
   },1.22)
   // 天衣は波打つ帯。雷神は撥、風神は風袋を持つ。
   use(2,{glow:.46,shade:.9});const wave=(pts,w)=>{
    const n=mobile?3:5,line=[],P=i=>pts[Math.max(0,Math.min(pts.length-1,i))];
    for(let i=0;i<pts.length-1;i++)for(let j=0;j<n;j++){const t=j/n,[a,b,c,d]=[P(i-1),P(i),P(i+1),P(i+2)];line.push(b.map((_,x)=>.5*(2*b[x]+(c[x]-a[x])*t+(2*a[x]-5*b[x]+4*c[x]-d[x])*t*t+(3*b[x]-a[x]-3*c[x]+d[x])*t*t*t)))}
    line.push(pts[pts.length-1]);const m=line.length-1;
    const edge=line.map((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(m,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,o=w*Math.min(1,.12+3.2*Math.min(i,m-i)/m)*(.92+.16*sin(i*1.3)),f=.55*sin(i*.62);return [-1,1].map(e=>[p[0]-e*o*dy/l,p[1]+e*o*dx/l+.03*sin(i*.9),p[2]+e*o*f])})
    for(let i=0;i<m;i++){const q=(i/n/6)%1;card(red?C.sash:C.sashFu,edge[i][0],edge[i+1][0],edge[i+1][1],edge[i][1],{span:[q,Math.min(1,q+1/n/6),0,1]})}}
   if(red){wave([[1.0,-.22,.42],[1.14,.0,.38],[1.08,.22,.3],[1.24,.40,.22],[1.40,.60,.16],[1.34,.76,.12]],.085);wave([[-.45,.04,.46],[-.82,-.06,.5],[-1.14,-.22,.44],[-1.20,-.48,.36],[-.86,-.62,.46],[-.42,-.56,.54]],.10)}
   else{wave([[-1.42,.72,.1],[-1.18,.60,.2],[-1.04,.34,.3],[-.74,.24,.42],[-.52,.12,.5],[-.40,-.12,.52]],.085);wave([[-.42,-.16,.52],[.05,-.26,.56],[.46,-.18,.54],[.86,-.28,.48],[1.30,-.18,.36]],.10)}
   use(K.glow,{glow:.46});if(red)for(const [x,q]of [[-.93,.47],[.93,.03]]){tube([[x-.2,q-.02,.54],[x+.2,q+.03,.56]],.018,0xd7b24a,5);for(const e of [-1,1])ball(x+e*.2,q+e*.02,.55,.072,.072,.072,0xf2cb2c,10,6)}
   else{ball(-.98,.0,.0,.36,.42,.30,0xe3d3a8,12,8);tube([[-1.0,.30,-.02],[-.62,.78,-.18],[0,.98,-.24],[.62,.78,-.18],[.98,.30,-.06]],[.24,.19,.15,.18,.22],0xd9c795,9)}
  },scale,.40);within(u,y,v,a,()=>{use(K.iron);for(const [x,z]of [[-.8,.05],[.8,.05],[0,.25]])tube([[x,.1,z],[x*.9,1.88,z]],.003,0x6a6d72,3)},scale)}
  one(12.6,4.16,2.75,.16,.96,0);one(15.6,4.23,2.45,-.28,.98,1)
 }
 function pine(){
  const [a,b,c,d]=span('五葉松の台'),u=(a+b)/2,v=(c+d)/2
  use(K.wood);for(let i=0;i<3;i++)box(a+.04,b-.04,.1+i*.27,.36+i*.27,c+.04,d-.04,0xc39a66);box(a,b,.9,.97,c,d,0xcaa26c);use(K.iron);for(const x of [a+.16,b-.16])for(const z of [c+.16,d-.16])box(x-.04,x+.04,F,.1,z-.04,z+.04,black)
  use(K.leaf);quad([a+.06,.975,d-.06],[b-.06,.975,d-.06],[b-.06,.975,c+.06],[a+.06,.975,c+.06],0x44532a);for(let i=0;i<16;i++)ball(a+.2+rnd(i)*(b-a-.4),.97,c+.2+rnd(i+50)*(d-c-.4),.14,.045,.12,i%3?0x4b5c2c:0x38471f,7,4)
  use(K.wood);tube([[u-.06,.95,v],[u+.10,1.18,v+.03],[u-.05,1.42,v-.02],[u+.12,1.68,v+.04],[u+.02,1.94,v],[u-.03,2.2,v]],[.13,.105,.085,.07,.05,.03],0x54402f,9)
  const pads=[[-.72,1.62,.12,.42],[.70,1.58,.05,.40],[-.40,1.90,-.22,.40],[.52,1.96,.24,.38],[-.10,2.22,.05,.44],[.18,1.76,-.48,.34],[-.28,1.74,.46,.34],[.96,1.82,-.2,.30],[-.92,1.84,-.1,.28],[.10,2.42,-.05,.28]]
  for(const [x,y,z,r]of pads){use(K.wood);tube([[u+.03,y-.22,v],[u+x*.5,y-.1,v+z*.5],[u+x*.92,y-.03,v+z*.92]],[.035,.026,.012],0x5b4533,5)
   use(K.leaf);ball(u+x,y+.015,v+z,r*.80,.075,r*.70,0x35502b,9,5);const n=mobile?44:128;for(let i=0;i<n;i++){const t=rnd(i+x*31)*TAU,q=r*Math.sqrt(rnd(i*3+y*7)),X=u+x+q*cos(t),Z=v+z+q*.86*sin(t),h=y+.10*(1-(q/r)**2)+.05*rnd(i*5),e=[0x55783f,0x67894a,0x456636][i%3]
    for(let j=0;j<4;j++){const g=j/4*TAU+i,l=.105+.045*rnd(i+j),w=.013,dx=cos(g),dz=sin(g);quad([X-dz*w,h-.01,Z+dx*w],[X+dz*w,h-.01,Z-dx*w],[X+dx*l*.7+dz*.002,h+l*.62,Z+dz*l*.7-dx*.002],[X+dx*l*.7-dz*.002,h+l*.62,Z+dz*l*.7+dx*.002],e,{n:[dx*.35,.93,dz*.35]})}}}
  use(K.paint);card(C.windPanel,[u-.34,1.02,d-.02],[u+.10,1.02,d-.02],[u+.10,1.62,d-.10],[u-.34,1.62,d-.10]);use(K.iron);box(u-.36,u+.12,.98,1.02,d-.08,d,black)
 }
 // 棚の一面。x 方向に幅、正面は +z。
 function rack(w,h,rows,fillRow,{d=.42,mesh=false}={}){
  use(K.iron);for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])beam([x,.08,z],[x,h,z],.035,.035,iron);for(const x of [-w/2,w/2]){beam([x,h,-d/2],[x,h,d/2],.03,.03,iron);for(const z of [-d/2,d/2])ball(x,.05,z,.03,.04,.03,black,6,4)}
  const step=(h-.22)/rows;for(let r=0;r<rows;r++){const y=.18+r*step;use(K.iron);box(-w/2,w/2,y-.02,y,-d/2,d/2,0x2c2e32);use(K.paint);if(!mobile)for(let x=-w/2+.2;x<w/2-.1;x+=.42)card(C.card,[x,y-.022,d/2+.012],[x+.085,y-.022,d/2+.012],[x+.085,y+.028,d/2+.006],[x,y+.028,d/2+.006]);fillRow(y,step,r,w,d)}
  if(mesh){use(K.iron);for(let x=-w/2+.15;x<w/2;x+=.15)tube([[x,.2,-d/2],[x,h,-d/2]],.004,0x4a4d52,3)}
 }
 const hang=(set,pitch=.115)=>(y,step,r,w,d)=>{use(K.paint,{gloss:.12});const n=Math.floor((w-.08)/(pitch*s)),two=step>.36?2:1;for(let j=0;j<two;j++)for(let i=0;i<n;i++){const x=-w/2+.05+(w-.1)*i/n,q=y+.02+j*step/two,h=Math.min(.15,step/two-.03),c=set[(i*2+r*3+j+(i>>2))%set.length];for(const z of mobile?[d/2-.02]:[d/2-.02,d/2-.10])card(c,[x,q,z],[x+pitch*s*.84,q,z],[x+pitch*s*.84,q+h,z-.012],[x,q+h,z-.012])}}
 const seat=(kind,scale=1,pitch=.17)=>(y,step,r,w,d)=>{const n=Math.floor(w/(pitch*s)),m=k.point([0,0,1]),o=k.point([0,0,0]),a=Math.atan2(m[0]-o[0],m[2]-o[2]);for(let i=0;i<n;i++){const [u,h,v]=k.point([-w/2+w*(i+.5)/n,y,d/2-.10]);put[kind].push([u,h,v,a+(rnd(i+r*9)-.5)*.3,scale])}}
 const folded=(y,step,r,w,d)=>{use(K.cloth);const n=Math.floor(w/.3);for(let i=0;i<n;i++){const x=-w/2+w*i/n+.02,h=Math.min(step-.08,.06+.03*((i+r)%4)),q=[0xe9e8e4,0x22315f,0xe0d8c4,0x2a2b2f][(i+r)%4];box(x,x+.25,y,y+h,-d/2+.05,d/2-.04,q,{skip:'ub'});card(C.fold[(i+r)%4],[x+.01,y+h+.002,d/2-.05],[x+.24,y+h+.002,d/2-.05],[x+.24,y+h+.002,-d/2+.06],[x+.01,y+h+.002,-d/2+.06])}}
 const boxes=set=>(y,step,r,w,d)=>{use(K.paint,{gloss:.1});const n=Math.floor(w/.2),m=Math.max(1,Math.floor((step-.06)/.10));for(let i=0;i<n;i++)for(let j=0;j<Math.min(m,2+((i+r)%2));j++){const x=-w/2+w*i/n+.01,c=set[((i>>1)+r)%set.length],q=y+j*.098;card(c,[x,q,d/2-.03],[x+.18,q,d/2-.03],[x+.18,q+.094,d/2-.03],[x,q+.094,d/2-.03]);card(c,[x,q+.095,d/2-.03],[x+.18,q+.095,d/2-.03],[x+.18,q+.095,-d/2+.08],[x,q+.095,-d/2+.08],{hex:0xd8d8d8})}}
 const clothes=set=>(w,y,z)=>{use(K.iron);tube([[-w/2,y+.05,z],[w/2,y+.05,z]],.012,0x8f9297,6);use(K.cloth);const n=Math.floor(w/.44);for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n;for(const e of [.02,-.02])card(set[i%set.length],[x-.27,y-.62,z+e],[x+.27,y-.62,z+e],[x+.27,y,z+e],[x-.27,y,z+e])}}
 // 四方から取れる島型。中央に背を合わせる。
 function island(name,h,rows,fillRow,sides=[0,1,2,3],{base=0}={}){
  const [a,b,c,d]=span(name),u=(a+b)/2,v=(c+d)/2,w=b-a,l=d-c,q=.42
  for(const i of sides){const wide=i%2?l:w,deep=i%2?w:l;within(u+[0,1,0,-1][i]*(w/2-q/2-.02),base,v+[1,0,-1,0][i]*(l/2-q/2-.02),i*PI/2,()=>rack(Math.max(.5,wide-(i%2?.9:.06)),h,rows,fillRow,{d:Math.min(q,deep/2)}))}
 }
 function seated(u,y,v,a,cell,scale=1.12,bust=false){
  within(u,y,v,a,()=>{
   // 灰色の艶のある人台。脚を広く組み、肘を張って手のひらを上へ向ける。
   const p=[oval(0,.38,0,.15,.28,.115),oval(0,.59,0,.21,.075,.095),limb([0,.62,0],[0,.76,.012],.060,.052),...(bust?[]:[oval(0,.885,.02,.098,.122,.112)]),oval(0,.11,-.03,bust?.15:.21,.12,bust?.11:.15)];if(!bust)for(const e of [-1,1])p.push(limb([e*.21,.58,0],[e*.38,.33,.07],.058,.045),limb([e*.38,.33,.07],[e*.52,.285,.27],.043,.03),oval(e*.555,.315,.315,.036,.045,.038),limb([e*.11,.10,.02],[e*.50,.105,.20],.105,.085),limb([e*.50,.105,.20],[-e*.03,.075+e*.02,.38],.078,.046),oval(-e*.13,.06+e*.02,.40,.10,.034,.044))
   use(K.paint,{gloss:.55});form(surface(melt(.028,...p),[-.66,-.03,-.24],[.66,1.12,.52],.032*s),0x54565b);if(!bust)for(const e of [-1,1])for(let i=0;i<4;i++)tube([[e*(.55+.012*i),.335,.30+.018*i],[e*(.575+.012*i),.40,.305+.018*i],[e*(.565+.010*i),.445-.012*Math.abs(i-1),.31+.016*i]],[.0115,.010,.006],0x54565b,5)
   use(K.cloth);const h=[oval(0,.37,-.005,.195,.29,.158),oval(0,.575,0,.235,.095,.128)];for(const e of [-1,1])h.push(limb([e*.21,.555,0],[e*.375,.335,.08],.105,.135))
   form(surface(melt(.035,...h),[-.56,.06,-.26],[.56,.74,.3],.036*s),cell===C.happiRed?0xe6dcdc:0xa7abc2,{set:'print',cell,uvOf:([x,q])=>[Math.min(.99,Math.max(.01,.5+x/1.04)),Math.min(.99,Math.max(.01,(q-.10)/.58))]})
   if(bust){use(K.iron);tube([[0,0,0],[0,.12,0]],.022,black,6)}else{use(K.cloth);tube(Array.from({length:15},(_,i)=>{const t=i/14*TAU;return [.101*sin(t),.925+.012*cos(t),.02+.116*cos(t)]}),.017,0x2f4a92,6);for(const e of [-1,1])tube([[0,.945,.136],[e*.035,.975,.146],[e*.075,.96,.141]],[.012,.017,.006],0x2f4a92,6)}
  },scale)
 }
 function racks(){
  const pk=C.pack
  // ぬいぐるみの塔。6段、四面。
  island('ぬいぐるみの塔',2.86,6,(y,st,r,w,d)=>r===3||r===2?hang([pk[2],pk[1],pk[0]],.10)(y,st,r,w,d):seat('small',r===0?1.5:1,r===0?.27:.165)(y,st,r,w,d));{const [a,b,c,d]=span('ぬいぐるみの塔');tower([a,b,c,d],2.96,{lamps:false})}
  island('ぬいぐるみの低い棚',1.55,4,(y,st,r,w,d)=>r%2?hang([pk[4],pk[5]],.13)(y,st,r,w,d):seat('small',1.25,.22)(y,st,r,w,d),[0,2])
  island('松の前の棚',1.35,3,(y,st,r,w,d)=>r?hang([pk[4],pk[5],pk[0]],.12)(y,st,r,w,d):seat('small',1.3,.22)(y,st,r,w,d),[0,2]);{const [a,b,c,d]=span('松の前の棚');tower([a,b,c,d],1.42,{lamps:false})}
  // 大櫓三基。
  {const p=span('大櫓 ようこそ'),[a,b,c,d]=p,u=(a+b)/2;tower(p,3.0,{mid:[1.0]});use(K.paint,{gloss:.05});box(a+.1,b-.1,F,1.0,c+.1,d-.35,0x303338);seated(u,1.0,(c+d)/2-.18,0,C.happi);use(K.paint);box(u-.80,u-.48,1.03,2.42,d-.07,d-.04,0x25272b);use(K.glow,{glow:.95});card(C.yagura,[u-.765,1.14,d-.034],[u-.515,1.14,d-.034],[u-.515,2.33,d-.034],[u-.765,2.33,d-.034],{decal:true})
   use(K.cloth);[0x2f55c0,0xc22c33,0x2f9e93,0x7d63b5].forEach((q,i)=>{const x=a+.3+i*(b-a-.6)/3;ball(x,.56,d-.2,.15,.2,.1,q,9,6);tube([[x-.09,.7,d-.2],[x-.04,.92,d-.2],[x+.04,.92,d-.2],[x+.09,.7,d-.2]],.016,q,5)
    if(!mobile)for(let j=0;j<44;j++){const t=rnd(j+i*50)*TAU,f=(rnd(j*3+i)-.5)*PI*.9,n=[cos(f)*sin(t),sin(f),cos(f)*cos(t)];tube([[x+.14*n[0],.56+.19*n[1],d-.2+.095*n[2]],[x+.185*n[0],.56+.24*n[1],d-.2+.14*n[2]]],[.012,.003],q,3)}})}
  {const p=span('大櫓 紺の法被'),[a,b,c,d]=p;tower(p,3.0,{mid:[1.5]});island('大櫓 紺の法被',1.45,4,hang([pk[0],pk[2],pk[1],pk[3]]),[0,1,2,3]);use(K.paint);box(a+.25,b-.25,1.5,1.74,c+.3,d-.3,0x55565a);seated((a+b)/2,1.76,(c+d)/2,-1.0,C.happi,1.2,true)
   use(K.iron);box((a+b)/2+.30,(a+b)/2+.52,1.985,1.995,(c+d)/2-.27,(c+d)/2+.27,black);use(K.paint);for(let i=0;i<3;i++){const V=(c+d)/2+.255-i*.175;box((a+b)/2+.40,(a+b)/2+.46,1.995,2.20,V-.155,V,0xe6e7ea);card(C.pouch,[(a+b)/2+.463,1.995,V],[(a+b)/2+.463,1.995,V-.155],[(a+b)/2+.463,2.20,V-.155],[(a+b)/2+.463,2.20,V])}}
  {const p=span('大櫓 赤い法被'),[a,b,c,d]=p;island('大櫓 赤い法被',1.6,5,hang([pk[4],pk[0],pk[5],pk[1],pk[2]]),[0,1,2,3]);use(K.paint);box(a+.2,b-.2,1.62,1.82,c+.3,d-.3,0x46474b);seated((a+b)/2,1.82,(c+d)/2,-.25,C.happiRed)}
  // 菓子。黄色い箱の島と、木の低い台。
  island('菓子の島',1.35,3,boxes(C.sweet),[0,1,2,3]);{const [a,b,c,d]=span('菓子の島');use(K.paint);card(C.license,[a+.2,1.46,d-.05],[b-.2,1.46,d-.05],[b-.2,1.96,d-.05],[a+.2,1.96,d-.05]);card(C.license,[b-.2,1.46,d-.07],[a+.2,1.46,d-.07],[a+.2,1.96,d-.07],[b-.2,1.96,d-.07]);seated((a+b)/2,1.42,(c+d)/2-.2,0,C.happiRed,.95)}
  {const [a,b,c,d]=span('菓子の低い台');use(K.wood);box(a,b,F,.62,c,d,0xb58a58);box(a-.03,b+.03,.62,.67,c-.03,d+.03,0xc49a66);within((a+b)/2,.52,(c+d)/2,0,()=>{boxes(C.sweet)(.15,.4,1,b-a-.1,d-c)});within((a+b)/2,.52,(c+d)/2,PI,()=>{boxes(C.sweet)(.15,.4,2,b-a-.1,d-c)})}
  island('雑貨の棚',1.9,5,hang([pk[3],pk[1],pk[0],pk[2],pk[5]]),[0,1,2,3]);{const [a,b,,d]=span('雑貨の棚');use(K.paint);card(C.rack,[(a+b)/2-.1,1.95,d-.03],[(a+b)/2+.1,1.95,d-.03],[(a+b)/2+.1,2.15,d-.03],[(a+b)/2-.1,2.15,d-.03])}
  // 窓際。外からも見える衣料。
  for(const [name,set]of [['衣料の棚 正面左',[C.jersey,C.shirt[0],C.jersey]],['衣料の棚 正面右',[C.shirt[2],C.shirt[3],C.shirt[0],C.shirt[1]]]]){const [a,b,c,d]=span(name);for(const e of [0,PI])within((a+b)/2,0,(c+d)/2+(e?-.17:.17),e,()=>{rack(b-a-.1,2.15,2,(y,st,r,w,q)=>{if(!r)folded(y,.3,r,w,q);else hang([pk[3],pk[1],pk[0]],.12)(y-.42,.34,r,w,q)},{d:.32});clothes(set)(b-a-.2,2.02,.1)})}
  for(const [name,set]of [['側面の棚 前',[pk[1],pk[0],pk[3]]],['側面の棚 奥',[pk[5],pk[2],pk[4]]]]){const [a,b,c,d]=span(name);within((a+b)/2+.02,0,(c+d)/2,PI/2,()=>rack(d-c,2.0,5,hang(set),{d:.44,mesh:true}))}
 }
 function chest(w,h,d,hex,rows=3,cols=2){
  use(K.wood,{gloss:.5});box(-w/2,w/2,.04,h,-d/2,d/2,hex);use(K.paint,{gloss:.3});for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const x=-w/2+w*j/cols+.02,X=x+w/cols-.04,y=.08+(h-.1)*i/rows,Y=y+(h-.1)/rows-.03;box(x,X,y,Y,d/2,d/2+.014,hex);use(K.mirror);tube([[(x+X)/2-.06,(y+Y)/2+.01,d/2+.02],[(x+X)/2-.05,(y+Y)/2-.03,d/2+.035],[(x+X)/2+.05,(y+Y)/2-.03,d/2+.035],[(x+X)/2+.06,(y+Y)/2+.01,d/2+.02]],.006,0x6f6248,5);ball((x+X)/2,(y+Y)/2+.012,d/2+.015,.035,.022,.006,0x6a5c40,8,4);use(K.paint,{gloss:.3})}
 }
 const acrylic=(a,b,y,h,c,d)=>{const o={indoor:1,mirror:.7,film:.02};pane([a,y,d],[b,y,d],[b,h,d],[a,h,d],o);pane([b,y,c],[a,y,c],[a,h,c],[b,h,c],o);pane([a,y,c],[a,y,d],[a,h,d],[a,h,c],o);pane([b,y,d],[b,y,c],[b,h,c],[b,h,d],o);pane([a,h,d],[b,h,d],[b,h,c],[a,h,c],o)}
 function galleries(){
  // ギャラリー01。赤い細い枠、濃い灰の壁、時代箪笥、中央の博多人形。
  use(K.paint,{gloss:.1});const red=0xb01d2b;for(const v of [9.86,14.42])beam([7.5,3.02,v],[10.75,3.02,v],.05,.05,red);for(const u of [7.5,10.75])beam([u,3.02,9.86],[u,3.02,14.42],.05,.05,red);for(const [u,v]of [[7.55,14.42],[7.55,9.86],[10.75,9.86]])beam([u,F,v],[u,3.02,v],.045,.045,red)
  use(K.paint);box(7.52,7.58,F,2.72,11.85,13.45,0x34363c);box(8.0,10.3,F,2.72,9.66,9.72,0x34363c);box(8.2,9.85,F,2.72,14.24,14.29,0x34363c)
  card(C.g01,[7.585,2.42,12.82],[7.585,2.42,12.48],[7.585,2.66,12.48],[7.585,2.66,12.82],{decal:true});card(C.g01,[9.85,2.42,9.725],[10.19,2.42,9.725],[10.19,2.66,9.725],[9.85,2.66,9.725],{decal:true})
  for(const [i,v]of [[0,13.2],[1,12.5]]){use(K.iron);box(7.58,7.6,1.42,1.86,v-.52,v,black);use(K.paint,{gloss:.3});card(C.gold[i],[7.603,1.47,v-.05],[7.603,1.47,v-.47],[7.603,1.81,v-.47],[7.603,1.81,v-.05])}
  within(7.9,0,12.65,PI/2,()=>{chest(1.24,.32,.44,0x2b2422,1,3);use(K.wood);for(const x of [-.62,.6])box(x,x+.02,.32,1.0,-.22,.22,0x2b2422);for(const y of [.62,.98])box(-.62,.62,y,y+.025,-.22,.22,0x2b2422);use(K.paint,{gloss:.4});for(let i=0;i<5;i++)for(const y of [.32,.645])box(-.5+i*.22,-.36+i*.22,y,y+.03,-.05,.1,[0xb8372f,0x26406b,0xc6a04c,0xe8e4da,0x3b6b52][i]);use(K.mirror);for(let i=0;i<7;i++){const a=-1.1+i*.367,b=a+.34;quad([.02*sin(a),1.02,.0],[.17*sin(a),1.02+.17*cos(a),.01],[.17*sin(b),1.02+.17*cos(b),.01],[.02*sin(b),1.02,.0],0xe0b843)}use(K.paint,{gloss:.6});for(const x of [-.4,-.28,.3,.42])lathe(x,1.005,.04,[[.02,0],[.034,.03],[.038,.07],[.033,.07]],x<0?0xd9b12c:0xe6eef0,10)})
  {const [a,b,c,d]=span('ギャラリー01 前の箪笥');within((a+b)/2,0,(c+d)/2+.02,PI,()=>{chest(b-a,.62,d-c,0x271c1a,2,3);boxes([C.sweet[3],C.fold[0]])(.62,.24,0,b-a-.2,d-c)});for(const [i,u]of [[1,8.62],[0,9.35]]){use(K.iron);box(u-.27,u+.27,1.05,2.1,14.21,14.235,black);use(K.paint,{gloss:.3});card(C.gold[i],[u+.23,1.1,14.207],[u-.23,1.1,14.207],[u-.23,2.05,14.207],[u+.23,2.05,14.207])}}
  {const [a,b,c,d]=span('ギャラリー01 右の箪笥');within((a+b)/2,0,(c+d)/2,0,()=>{chest(b-a,.74,d-c,0x2c1917,3,4);use(K.paint,{gloss:.5});for(let i=0;i<8;i++)box(-.9+i*.24,-.76+i*.24,.74,.76+.05*(i%3),-.08,.08,[0xd0a94a,0x243c74,0xb8372f,0xe9e4d6][i%4]);acrylic(-1.0,-.02,.745,1.12,-.2,.2);acrylic(.02,1.0,.745,1.12,-.2,.2)});acrylic(8.7,9.7,1.42,1.95,9.73,9.86)}
  {const [a,b,c,d]=span('ギャラリー01 展示台'),u=(a+b)/2,v=(c+d)/2;use(K.paint,{gloss:.08});box(a,b,.06,.95,c,d,0x303338);box(a+.05,b-.05,F,.06,c+.05,d-.05,black);card(C.gallery,[b+.003,.12,v+.12],[b+.003,.12,v-.40],[b+.003,.50,v-.40],[b+.003,.50,v+.12],{decal:true});acrylic(a+.02,b-.02,.95,1.72,c+.02,d-.02)
   use(K.mirror);lathe(u,.95,v,[[0,0],[.37,0],[.37,.022],[.31,.05],[0,.05]],0xd6ae3e,28)
   within(u,1.0,v,PI/2,()=>{const f=melt(.03,oval(0,.20,0,.10,.09,.13),limb([-.06,.17,.06],[-.13,.03,.13],.05,.04),limb([.06,.17,-.05],[.13,.03,-.13],.05,.04),limb([.02,.22,.08],[.08,.02,.18],.045,.035),limb([-.02,.24,-.06],[-.14,.14,-.12],.05,.035));use(K.paint,{gloss:.35});form(surface(f,[-.24,-.02,-.24],[.24,.34,.26],.022*s),0x1f3f9c);for(let i=0;i<11;i++){const t=i/11*TAU;ball(.11+.112*sin(t),.32+.112*cos(t),.07,.045,.045,.042,0xc7333a,9,6)}ball(.11,.32,.085,.085,.080,.045,0x1f3f9c,12,7);ball(.11,.312,.130,.040,.026,.010,0xf3f4f6,9,5);for(const [x,y]of [[.12,.435],[.0,.37],[.215,.265],[.03,.235],[.21,.40]]){ball(x,y,.108,.022,.022,.012,0xf3f4f6,7,4);ball(x,y,.119,.010,.010,.005,0x1d62ae,6,3)}
    // 抱えた面。緑と金の絵付け。
    ball(-.115,.33,.02,.088,.112,.080,0xc9a650,12,8);ball(-.115,.35,.075,.060,.060,.036,0x2e8a63,9,6);for(const e of [-1,1]){ball(-.115+e*.034,.325,.098,.016,.007,.008,0xf1ead6,6,3);ball(-.115+e*.05,.40,.06,.034,.014,.030,0x2e8a63,7,4)}ball(-.115,.27,.090,.026,.009,.008,0xb5402f,7,3)},1.2)}
  // ギャラリー02。青い枠を波板の前に立て、黄色い額を掛ける。
  use(K.paint,{gloss:.15});const blue=0x1f4fb0,U=partition-.07;for(const v of [-3.05,-.35,2.35])beam([U,F,v],[U,3.02,v],.07,.07,blue);beam([U,3.02,-3.05],[U,3.02,2.35],.08,.08,blue);for(const v of [-3.05,2.35]){beam([U,3.02,v],[19.0,3.02,v],.06,.06,blue)}beam([19.0,3.02,-3.05],[19.0,3.02,2.35],.06,.06,blue)
  use(K.paint);card(C.g02,[19.05,2.55,2.38],[19.5,2.55,2.38],[19.5,3.0,2.38],[19.05,3.0,2.38]);card(C.g02,[18.97,2.55,1.85],[18.97,2.55,2.3],[18.97,3.0,2.3],[18.97,3.0,1.85]);card(C.g02,[18.975,2.55,2.3],[18.975,2.55,1.85],[18.975,3.0,1.85],[18.975,3.0,2.3]);card(C.g02,[19.5,2.55,2.375],[19.05,2.55,2.375],[19.05,3.0,2.375],[19.5,3.0,2.375])
  const hung=(cell,v,y,w,h,edge=0xe9e9e6,mat=0)=>{use(K.paint);box(U-.0,partition-.01,y,y+h,v-w/2,v+w/2,edge);use(K.paint,{gloss:.3});card(cell,[U-.004,y+mat+.01,v-w/2+mat+.01],[U-.004,y+mat+.01,v+w/2-mat-.01],[U-.004,y+h-mat-.01,v+w/2-mat-.01],[U-.004,y+h-mat-.01,v-w/2+mat+.01])}
  // 壁に向かって立つと左が会計側。大きな一枚が左端、余白のある小さな額、柱を挟んで帽子の人物。
  hung(C.hime,-2.22,1.0,1.24,1.56);hung(C.hime,-.98,1.42,.62,.80,0xf2f2ef,.08);hung(C.hime2,.42,1.30,.86,1.05);hung(C.hime,1.62,1.30,.80,1.0);use(K.paint);for(const v of [-1.46,-.55,.98])card(C.card,[U-.005,1.08,v-.08],[U-.005,1.08,v+.08],[U-.005,1.20,v+.08],[U-.005,1.20,v-.08],{hex:0x3a3a3c})
  {const [a,b,c,d]=span('ギャラリー02 木箱の台');use(K.wood);box(a,b,F,.80,c,d,0xb48a55);box(a-.03,b+.03,.80,.85,c-.03,d+.03,0xc39a63);use(K.paint);for(let i=0;i<4;i++)box(a-.004,a,.10+(i%2)*.34,.40+(i%2)*.34,c+.08+(i>>1)*.74,c+.72+(i>>1)*.74,0xa57c49);within((a+b)/2,.7,(c+d)/2,-PI/2,()=>folded(.15,.3,0,d-c-.1,b-a));use(K.paint);for(let i=0;i<2;i++)card(C.hime2,[a+.08,.93,c+.62+i*.66],[a+.08,.93,c+.18+i*.66],[b-.42,.93,c+.18+i*.66],[b-.42,.93,c+.62+i*.66])}
 }
 function rightWall(){
  // 広場側の衣料。白い札と黒いTシャツ、上に胸像。
  const [,,c,d]=span('右壁の衣料');for(const [v,cell]of [[11.05,C.gelato],[7.0,C.creators]]){within(21.1,0,v,-PI/2,()=>{rack(2.5,2.42,2,(y,st,r,w,q)=>{if(!r)folded(y,.32,r,w,q)},{d:.5});clothes(v>9?[C.shirt[2],C.shirt[1],C.shirt[0]]:[C.shirt[0],C.shirt[1],C.shirt[2],C.shirt[1]])(2.3,1.92,.12);use(K.paint,{glow:.3});card(cell,[-1.1,2.12,.27],[1.1,2.12,.27],[1.1,2.42,.27],[-1.1,2.42,.27])})}
  const bust=surface(melt(.03,oval(0,.20,0,.17,.2,.11),oval(0,.34,0,.2,.08,.1),limb([0,.38,0],[0,.52,.01],.05,.045),oval(0,.64,.02,.082,.118,.1),limb([-.19,.33,0],[-.24,.12,.1],.055,.045),limb([.19,.33,0],[.24,.12,.1],.055,.045),limb([-.24,.12,.1],[.05,.14,.17],.045,.035),limb([.24,.12,.1],[-.05,.18,.17],.045,.035)),[-.36,-.03,-.16],[.36,.8,.28],.036*s)
  ;[12.1,11.3,10.4,8.2,7.5,6.6].forEach((v,i)=>{const q=[0xe8e6e0,0x3a3d43,0x222327,0xe8e6e0,0x5c5247,0x222327][i],col=[];for(let j=0;j<bust.p.length;j+=3)col.push(...paint(bust.p[j+1]<.40?q:0x232427));within(partition-.26,2.72,v,-PI/2,()=>{use(K.paint,{gloss:.3});form({...bust,c:col},0xffffff);use(K.iron);tube([[0,.02,-.2],[0,.02,0]],.02,black,5);use(K.cloth);if(i%2)ball(0,.72,.02,.095,.055,.115,[0,0x1b2550,0,0xb52530,0,0x1b2550][i],10,5);else for(let j=0;j<6;j++)ball(.09*sin(j-2.5),.50,.05+.07*cos(j-2.5),.035,.03,.03,0xc52a32,6,4)},1.05)})
  // 額装の壁と古い机、回転椅子。
  ;[[C.art[0],5.35,2.0,.55,.72,0xc89a4a],[C.art[1],4.55,1.35,.46,.56,0xb9803e],[C.art[2],4.7,2.85,.66,.5,0x2a4f9a],[C.art[3],3.95,1.38,.5,.52,0xd9c069],[C.art[0],3.95,2.1,.34,.42,0xb9803e]].forEach(([cell,v,y,w,h,q])=>{use(K.wood);box(partition-.05,partition-.005,y,y+h,v-w/2,v+w/2,q);use(K.paint,{gloss:.25});card(cell,[partition-.053,y+.04,v-w/2+.04],[partition-.053,y+.04,v+w/2-.04],[partition-.053,y+h-.04,v+w/2-.04],[partition-.053,y+h-.04,v-w/2+.04])})
  const [,,e,f]=span('右壁の机');within(21.08,0,(e+f)/2,-PI/2,()=>{const w=f-e;use(K.wood);box(-w/2,w/2,.74,.78,-.3,.3,0xb98045);use(K.paint);for(const x of [-w/2+.02,w/2-.44]){box(x,x+.42,.1,.74,-.27,.26,0xb4b7b5);use(K.wood);for(let i=0;i<3;i++)box(x+.03,x+.39,.13+i*.2,.31+i*.2,.26,.275,0xa8682f);use(K.mirror);for(let i=0;i<3;i++)ball(x+.21,.22+i*.2,.28,.045,.016,.012,0x8a7750,7,4);use(K.paint)}use(K.wood);box(-w/2+.46,w/2-.46,.60,.73,.26,.275,0xa8682f);use(K.paint);for(let i=0;i<5;i++)box(-w/2+.1+i*.26,-w/2+.3+i*.26,.78,.82+.02*(i%2),-.1,.14,[0xc9395a,0xb52f4e,0x6f9a4d,0xb52f4e,0xe5d9b6][i])
   use(K.mirror);tube([[0,.08,.62],[0,.44,.62]],.022,0xa9acae,7);for(let i=0;i<5;i++)tube([[0,.09,.62],[.26*sin(i*TAU/5),.05,.62+.26*cos(i*TAU/5)]],.016,0xa9acae,5);tube([[0,.46,.80],[0,.80,.86]],.016,0xa9acae,5);use(K.wood);box(-.21,.21,.44,.48,.42,.82,0x9b5d28);within(0,.84,.86,0,()=>ball(0,0,0,.23,.14,.02,0x9b5d28,14,6))})
  {const [,,c,d]=span('右壁の菓子棚');within(21.17,0,(c+d)/2,-PI/2,()=>rack(d-c,2.1,5,(y,st,r,w,q)=>r===0||r===1?(use(K.paint,{gloss:.1}),Array.from({length:Math.floor(w/.13)},(_,i)=>{for(let j=0;j<2;j++)ball(-w/2+.07+i*.13,y+.055+j*.1,.12-j*.03,.058,.058,.058,r?0x7fb35a:0xe6b92f,8,5)})):boxes([C.sweet[1],C.sweet[3],C.sweet[0]])(y,st,r,w,q),{d:.44}))}
 }
 function masks(){
  // 裏通路の能面。出口側の端が銀の「ほな」、右端の一群は角のある面。
  const f=melt(.018,oval(0,0,0,.098,.142,.052),oval(0,-.05,.022,.074,.074,.04),oval(0,.012,.054,.018,.036,.022),oval(-.036,-.028,.04,.03,.026,.016),oval(.036,-.028,.04,.03,.026,.016),oval(0,-.07,.052,.036,.010,.010),oval(-.038,.055,.042,.034,.010,.012),oval(.038,.055,.042,.034,.010,.012)),face=surface(f,[-.12,-.165,-.012],[.12,.165,.10],.0125*s)
  for(let i=0;i<5;i++){const u=9.15+i*.7;within(u,1.74,back+.05,0,()=>{use(K.mirror,{gloss:.34});form(face,i?0xd8aa3c:0xc9cdd2);use(K.paint);ball(0,-.066,.062,.030,.005,.004,0x2a1c12,8,3);for(const x of [-.038,.038])ball(x,.042,.054,.026,.004,.004,0x2a1c12,8,3)},1.68);use(K.paint,{glow:.10});card(C.masks[i],[u-.21,1.275,back+.012],[u+.21,1.275,back+.012],[u+.21,1.419,back+.012],[u-.21,1.419,back+.012],{decal:true})}
  for(let i=0;i<5;i++)within(15.35+i*.66,1.78,back+.05,0,()=>{use(K.mirror,{gloss:.34});form(face,0xd8aa3c);for(const e of [-1,1]){tube([[e*.05,.11,.02],[e*.10,.19,.03],[e*.12,.27,.02]],[.018,.013,.003],0xcfa138,7);tube([[e*.03,-.075,.062],[e*.034,-.055,.07]],[.006,.002],0xf0e2b4,4)}use(K.paint);ball(0,-.07,.058,.05,.014,.006,0x2a1c12,8,4)},1.55)
 }
 function lanterns(){
  // 会計の後ろ。5組、横5列・縦7段。
  tills.forEach(u=>{for(let i=0;i<5;i++)for(let r=0;r<7;r++)put.round.push([u+(i-2)*.416,3.72-r*.42,lanternWall,0,C.words[wallWords[i][r]],1.0,0xffffff])})
  // 正面の窓2か所、側面の窓2か所。縦9段。
  for(const [u,v,a]of [[10.78,14.72,0],[20.28,14.72,0],[7.36,1.54,-PI/2]])for(let i=0;i<5;i++)for(let r=0;r<9;r++){const x=(i-2)*.345,p=a?[u,v+x]:[u+x,v];put.round.push([p[0],2.90-r*.345,p[1],a,C.words[windowWords[i][r]],.80,0xffffff])}
  for(let r=0;r<9;r++)put.round.push([7.36,2.90-r*.345,-3.26,-PI/2,C.words[windowWords[0][r]],.80,0xffffff])
  use(K.iron);for(const [a,b]of [[9.9,11.66],[19.4,21.16]])for(const y of [3.12,.06])tube([[a,y,14.72],[b,y,14.72]],.012,black,5);tube([[7.36,3.12,.66],[7.36,3.12,2.42]],.012,black,5)
  // 会計上の輪。赤の「営業中」と白が交互に、下ほど小さい三重の輪。
  const u=14.1,v=-6.35;for(const [r,y,n,o]of [[1.34,3.98,12,0],[.98,3.56,10,.3],[.62,3.18,7,0]]){use(K.iron);tube(Array.from({length:25},(_,i)=>[u+r*sin(i/24*TAU),y+.74,v+r*cos(i/24*TAU)]),.01,0x5b2a26,4);for(let i=0;i<n;i++){const t=(i+o)/n*TAU,red=i%2;put.long.push([u+r*sin(t),y,v+r*cos(t),t,red?C.open:i%4?C.nanya:C.patch,r<.8?.86:1,red?0xe2452b:0xffffff])}}
  for(let i=0;i<4;i++){const t=(i+.5)/4*TAU;use(K.iron);tube([[u+1.34*sin(t),4.72,v+1.34*cos(t)],[u+.5*sin(t),5.7,v+.5*cos(t)]],.006,0x5b2a26,3)}
  put.large.push([14.6,2.6,-.45,-.25,C.lampNippon,1,0xffffff],[9.1,2.45,-1.75,.3,C.lampOsaka,1,0xffffff]);use(K.iron);for(const [a,y,b]of [[14.6,3.65,-.45],[9.1,3.5,-1.75]])tube([[a,y,b],[a,4.3,b]],.006,black,4)
 }
 rikishi();nebuta();pine();racks();galleries();rightWall();masks();lanterns()
 return put
}
