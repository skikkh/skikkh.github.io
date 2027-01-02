import {ceilingLimit} from './ext-h-ray-shell.js'
import {apron,audience,centre,deck,furniture,roomFloor,railPosts,stageSteps} from './ray-plan.js'
import {fittings} from './ray-fittings.js'
import {rayDining} from './ray-dining.js'
import {rayRig} from './ray-rig.js'
import {Color} from './lib/three.module.min.js'

// b57 の後面。ガラスや柱を写し込んだ連続面のうち客席の後ろだけ開く。
// 竣工写真で天井上に残る調整室の外側、両端の取り合い、別棟には触れない。
export function openTheatre(g,under,local,info,clip,fill){
 if(g.index.count!==10035||!info.raySeaTriangles)return
 const p=g.attributes.position,a=g.index.array,cut=[]
 for(let j=1916*3;j<1984*3;j+=3){
  const q=[0,1,2].map(k=>local(p,a[j+k]))
  if(!q.every(([u,h,z])=>u>=-38.40&&u<=-11.48&&h<=4.12&&Math.abs(z-.06235*u-18.68)<.15))continue
  cut.push(j)
 }
 if(cut.length!==42)return
 // ２階テラスに食い込む旧モデルの直角の壁。下階の面は残す。
 const corners=[1204,1205,1351,1352].map(i=>[0,1,2].map(k=>local(p,a[3*i+k])))
 if(!corners.every(t=>t.every(([u,y,z])=>u>=25.36&&u<31.97&&z-.06235*u>9.9&&z-.06235*u<14.51&&y<9.18)))return
 corners.forEach((q,i)=>{
  fill(clip(q,r=>4.578-r[1])[0],0x716f69)
  cut.push(3*[1204,1205,1351,1352][i])
 })
 // 旧外壁の細長い三角形だけが残り、透明な連窓の途中に黒い三角が見えていた。
 const gap=[0,1,2].map(k=>local(p,a[1249*3+k]))
 if(gap.every(([u,y,z])=>u>31.85&&u<32.3&&y>5.72&&z-.06235*u>3.88)){
  info.raySeaTriangles.push(...gap.flat())
  cut.push(1249*3)
 }
 // 竣工写真07の白柱の脇。連続する３区画のガラスだけを透かし、幅約32cmの方立と30cmの腰は残す。
 for(let j=1991*3;j<1997*3;j+=3){
  const pane=[0,1,2].map(k=>local(p,a[j+k]))
  if(!pane.every(([u,y,z])=>u> -10.81&&u<.05&&y>.299&&y<4.112&&Math.abs(z-u*.06235-18.802)<.005))continue
  info.raySeaTriangles.push(...pane.flat())
  cut.push(j)
 }
 // ２階床から上に抜けていた下階の柱頭のみを仕上げより下へ戻す。
 const B=under.index.array,T=under.attributes.position
 for(const [start,u] of [[537,20.446],[556,13.858]]){
  const cap=new Set()
  for(let j=3*start;j<3*(start+14);j++){
   const [x,y,z]=local(T,B[j])
   if(Math.abs(x-u)<.21&&Math.abs(z-x*.06235+5.444)<.227&&Math.abs(y-5.125)<.021)cap.add(B[j])
  }
  if(cap.size>=7&&cap.size<=28){
   for(const i of cap)T.setY(i,4.577)
   T.needsUpdate=true
  }
 }
 // ダイニングの海側の横並び窓。窓枠の面は残し、元の９枚を同じ形の実透過面に差し替える。
 for(const [l,r] of [[872,884],[896,902]])for(let j=l*3;j<r*3;j+=3){
  const t=[0,1,2].map(k=>local(p,a[j+k]))
  if(!t.every(([u,y,z])=>u>7.94&&u<20.46&&Math.abs(z-.06235*u+9.86)<.04&&y>=5.73&&y<9.15))continue
  info.raySeaTriangles.push(...t.flat())
  cut.push(j)
 }
 for(const j of cut)a[j+1]=a[j+2]=a[j]
 g.index.needsUpdate=true
 info.hasRayHall=true
}
function seats(part){
 // 竣工写真06〜08。白を主に、淡い青灰、ベージュ、飴色が不規則に混ざる。割合は写真06の手前200脚余りの目分量。
 const W=0xf8f6ef,B=0xccd6e0,C=0xd9cbb5,A=0xb08e66,shell=[W,A,W,B,W,W,C,W,A,W,B,W,A,W,C,W,B,W,A,W]
 const positions=audience().map(([u,v,a],i)=>[u,deck,v,a,shell[(i*193+i*i*37)%307%20]])
 const {quad,box,finish}=part('扇状の客席',positions)
 // 写真06・07。細脚、曲げた背板、座の前小口、背の隙間。
 box(0,.439,0,.427,.038,.407,0xf3f0ed)
 for(const s of [-1,1])for(const t of [-1,1])
  box(.19*s,t<0?.212:.265,.185*t,.025,t<0?.424:.53,.025,0xdfdedb,4)
 for(let i=0;i<6;i++){
  const p=(j,y,d)=>{const x=(j-3)/14;return [x,y,.198-.52*x*x+.095*(y-.5)+d]}
  for(const d of [-.008,.008])quad(p(i,.503,d),p(i+1,.503,d),p(i+1,.849,d),p(i,.849,d),0xfcfbfa)
  quad(p(i,.849,-.008),p(i+1,.849,-.008),p(i+1,.849,.008),p(i,.849,.008),0xf3f1ee)
 }
 finish()
}
function contact(part){
 const centers=audience().map(([u,v,a])=>[u,deck+.002,v,a])
 const shade=part('椅子の接地',centers,.26)
 shade.quad([-.407,0,-.392,0,0],[-.407,0,.392,1,0],[.407,0,.392,1,1],[.407,0,-.392,0,1],0x161311)
 shade.finish()
 const upstairs=part('二階の椅子の接地',furniture().chairs.map(([a,b,r])=>[a,roomFloor(a,b)+.002,b,r]),.26,true)
 upstairs.quad([-.407,0,-.392,0,0],[-.407,0,.392,1,0],[.407,0,.392,1,1],[.407,0,-.392,0,1],0x161311)
 upstairs.finish()
}
function hall(part){
 const {box,quad,tube,finish}=part('客席床と張り出し舞台')
 const h=deck+.9,l=-37.27,r=-4.8
 const panel=(a,b,y,Y,v,c,k)=>quad([a,y,v],[b,y,v],[b,Y,v],[a,Y,v],c,k)
 const wall=(x,a,b,y,Y,c,k)=>quad([x,y,a],[x,y,b],[x,Y,b],[x,Y,a],c,k)
 const rect=(a,b,y,v,V,t,k)=>quad([a,y,v],[a,y,V],[b,y,V],[b,y,v],t,k)
 rect(l,r,deck,3.13,22.55,0xa98b70,22)
 quad([r,deck,7.65],[r,deck,22.55],[-.31,deck,22.55],[-.31,deck,18.23],0xa98b70,22)
 rect(r,-.25,deck,4.66,6.3,0xa98b70,22)
 // 竣工写真06に写る白い区画線。車いす用の余白と後方の通路の境。
 for(const s of [-1,1]){
  const x=centre+4.96*s
  for(const side of [-1,1]){
   rect(x+.491*side-.016,x+.491*side+.016,deck+.003,17.24,18.52,0xfaf7e9)
   rect(x-.475,x+.475,deck+.003,17.88+side*.624-.016,17.88+side*.624+.016,0xfaf7e9)
  }
 }
 rect(-37.11,-11.49,deck+.002,18.846,18.868,0xe9dfcc)
 // 額縁の間口18m、舞台面は客席床から900mm。弧の輪郭は協会平面から。
 const back=-7.06
 for(let i=0;i<64;i++){
  const u=l+(r-l)*i/64,w=l+(r-l)*(i+1)/64,a=apron(u),b=apron(w)
  quad([u,h,back],[u,h,a],[w,h,b],[w,h,back],0xa8927a,22)
  const strip=(y,Y,d,c)=>quad([u,y,a+d],[w,y,b+d],[w,Y,b+d],[u,Y,a+d],c,4)
  strip(deck,h-.134,-.073,0x453e36);quad([u,deck+.02,a-.022],[w,deck+.02,b-.022],[w,h-.15,b-.022],[u,h-.15,a-.022],0x77716a,9)
  strip(h-.135,h,-.002,0xb09472)
  strip(h-.04,h+.002,.002,0xd3b892)
  quad([u,h-.134,a],[w,h-.134,b],[w,h-.134,b-.074],[u,h-.134,a-.074],0x705947)
  if(i%2===0)box(u,deck+.385,a-.046,.041,.77,.057,0xa39b8a,4)
  strip(deck+.113,deck+.172,-.063,0x7b7164)
 }
 for(const u of stageSteps)for(let i=0;i<5;i++){
  const y=.15*(i+1),v=6.09-i*.32
  box(u,deck+y*.5,v,1.42,y,.32,0x896c53,1)
  box(u,deck+y-.012,v+.015,1.44,.024,.35,0xbda07e,1)
  box(u,deck+y+.002,v+.145,1.41,.005,.026,0xd3c5ae,4)
 }
 const ivory=0xdddcd9
 panel(l,r,h,roof(back),back,0x1d1a1b)
 box(centre,4.39,-6.91,11.99,6.82,.15,0x151415)
 panel(centre-5.89,centre+5.89,1.19,7.58,-6.824,0x302e30,7)
 panel(l,r,8.13,roof(-3.42),-3.42,0x342e2b)
 panel(l,centre-9,h,8.14,-3.42,0x342e2b)
 panel(centre+9,r,h,8.14,-3.42,0x342e2b)
 // 幕の山と谷を数cmずつずらし、脇は舞台袖へ返す。
 const drape=(a,b,v,y,Y,n)=>{
  const p=(i,h)=>[a+(b-a)*i/n,h,v+.077*Math.cos(i*1.7)+.018*Math.sin(i*.37),.66+.32*Math.cos(i*1.7)]
  for(let i=0;i<n;i++)quad(p(i,y),p(i+1,y),p(i+1,Y),p(i,Y),0x7c6d67,2)
 }
 drape(centre-9.42,centre-7.81,-3.11,h,8.15,34)
 drape(centre+7.81,centre+9.42,-3.11,h,8.15,34)
 drape(centre-9.5,centre+9.5,-3.11,8.15,9.55,166)
 for(const s of [-1,1]){
  const x=centre+9*s
  wall(x,back,-3.34,h,8.14,0x292528)
  box(x,8.13,-3.33,.09,.13,.36,0x201f1f,4)
  // ３面のうち客席の両翼から見える側面表示器２面。未使用時は黒、外枠と支持部を別にする。
  const edge=s>0?r:l
  box(edge-.24*s,6.872,3.086,.326,4.24,7.52,0x16171a,4)
  wall(edge-.416*s,-.58,6.752,4.829,8.935,0x63666c,7)
  for(const v of [-.115,3.086,6.287])box(edge-.205*s,9.622,v,.11,1.302,.142,0x242326,4)
 }
 // 白い縦リブと上手側の出入口。左側壁は竣工写真の閉鎖時シャッター。
 wall(l,-3.43,18.59,deck,8.13,ivory,8)
 for(const [v,V] of [[-3.43,6.24],[6.24,7.65],[7.65,14.3],[14.3,18.59]]){
  quad([l,8.13,v],[l,8.13,V],[l,roof(V),V],[l,roof(v),v],ivory,8)
  if(V<=7.65)quad([r,8.13,v],[r,8.13,V],[r,roof(V),V],[r,roof(v),v],ivory,8)
 }
 wall(r,-3.43,4.68,deck,8.13,ivory,8)
 wall(r,6.28,7.65,deck,8.13,ivory,8)
 wall(r,4.68,6.28,2.32,8.13,ivory,8)
 // 長い縦リブは奥行きバッファの縞を避けるため面上で陰影を付け、端の見付と戸口の返しを立体にする。
 for(const [x,d,ends] of [[l,1,[-3.31,4.086,8.558,18.534]],[r,-1,[-3.31,4.43,6.494,7.526]]]){
  for(const v of ends){
   const top=Math.min(10.16,roof(v)-.04)
   box(x+d*.043,(deck+top)/2,v,.091,top-deck,.093,ivory,8)
  }
 }
 wall(l+.12,4.15,8.42,deck,3.32,0x484646)
 for(let i=0;i<27;i++)box(l+.145,.124+i*.118,6.285,.03,.02,4.27,0x66615d,4)
 for(const v of [4.62,6.34])box(r,1.17,v,.275,2.34,.12,0xa59e94,4)
 box(r,2.34,5.48,.275,.095,1.84,0xc5bfaf,4)
 // 竣工写真07の扉上に見える避難口の図形。
 box(r-.14,2.59,5.48,.102,.355,.79,0xf4f1dd,5)
 wall(r-.194,5.31,5.64,2.45,2.73,0x166a4a)
 const line=(a,b,c,d,w)=>{const m=Math.hypot(c-a,d-b),u=(b-d)*w/m,v=(c-a)*w/m
  quad([r-.198,b+v,a+u],[r-.198,d+v,c+u],[r-.198,d-v,c-u],[r-.198,b-v,a-u],0xe4efdf,5)}
 line(5.47,2.666,5.495,2.666,.022);line(5.49,2.637,5.45,2.553,.022)
 line(5.45,2.553,5.39,2.489,.013);line(5.456,2.559,5.551,2.537,.014)
 line(5.551,2.537,5.567,2.48,.014);line(5.434,2.615,5.535,2.599,.013)
 // 斜めの壁と勾配が切り替わる天井を同じ折線でつなぐ。
 const wing=(t,y=roof(t))=>[r+.425*(t-7.65),y,t]
 for(const [v,V] of [[7.65,14.3],[14.3,18.59]]){
  quad(wing(v,deck),wing(V,deck),wing(V),wing(v),ivory,8)
  quad([r,roof(v),v],[r,roof(V),V],wing(V),wing(v),0xc19468,1)
 }
 // 下手壁の扉脇にある床置き設備と表示面。細字は図版から読み取れない。
 box(r-.15,.485,7.23,.29,.915,1.12,0x848582,4)
 box(r-.301,.83,7.226,.023,.117,.605,0x882933)
 for(let i=0;i<7;i++)box(r-.315,.833,7.008+.074*i,.007,.059,.042,0xdbbab2)
 box(r-.313,.741,7.557,.011,.031,.028,0xde5943,5)
 // 会期の軒下写真に見える木天井、白い桁と互い違いの線灯。既設スロープが下がる側を避ける。
 rect(-37.28,-.31,4.096,18.53,22.39,0xc29267,1)
 box(-18.79,4.023,22.36,36.92,.161,.084,0x53504b,4)
 for(let k=0;k<20;k++){
  const x=-37.03+k*1.917
  box(x,4.024,20.46,.116,.146,3.861,0xe6e3de,4)
  if(k%2)box(x+.081,4.051,20.73,.046,.048,2.973,0xebdfc5,5)
 }
 for(const u of [-10.817,-7.241,-3.518,.043]){
  box(u,2.184,18.778,.126,3.825,.128,0xc4c2be,4)
 }
 box(-5.465,.166,18.733,10.965,.295,.132,0x989997)
 // 開口の端に残る旧外壁の細い帯。客席側から黒い裏面が見えるため、方立と同じ見付で包む。
 box(-11.15,2.09,18.70,.72,4.03,.20,0xc4c2be,4)
 // 後方の白柱、階段状の腰掛けと上部調整室。柱は測点図の円弧の芯、上端は軒裏まで。
 for(const [u,v] of railPosts)tube(u,v,.01,4.10,.205,0xd3d8dc,20)
 // 地上の段席は ray-garden.js の実測五段を使用。
 box(-24.99,4.518,17.33,26.7,.806,2.98,0xf2e8d6)
 box(-24.99,7.515,17.48,26.7,1.365,2.92,0x353437)
 // 旧調整室の手前に出る桁の見付け。旧面の斜めの浮き上がりに沿って戻す。
 const edge=(u,y)=>[u,y,18.584+.00959*(u+38.38)]
 for(const [b,B,t] of [[4.108,4.22,0x66584c],[4.22,5.508,0xece7d9],[5.508,5.587,0xadaaa1]])
  quad(edge(-38.38,b),edge(-11.49,b),edge(-11.49,B),edge(-38.38,B),t)
 panel(-38.33,-11.64,4.9,6.86,18.44,0x3b4143)
 rect(-38.33,-11.64,4.92,15.93,18.46,0x38383a)
 rect(-38.33,-11.64,6.83,15.93,18.46,0x696760)
 // 調整室の外側の古い写真面には同じ勾配で目地を返す。
 for(let i=0;i<9;i++){
  const a=-38.23+i*2.91,b=a+2.91
  quad(edge(a,5.59),edge(b,5.59),edge(b,7.213),edge(a,7.213),0x515558,4)
  box(a,6.403,edge(a,0)[2]+.02,.061,1.62,.068,0x9e9e9b,4)
 }
 for(const [a,b] of [[-38.33,-33.01],[-13.208,-11.64]])panel(a,b,4.9,6.86,15.94,0x2a2929)
 for(let i=0;i<5;i++){
  const x=-31.08+i*3.99
  for(const s of [-1,1]){
   box(x+s*1.924,5.93,15.921,.152,1.92,.13,0x333133,4)
   box(x,5.93+s*.861,15.921,3.88,.14,.13,0x242224,4)
  }
  box(x,5.925,15.815,.047,1.585,.065,0x34383a,4)
  box(x,5.548,16.816,3.72,.097,.763,0x272729,4)
  for(const s of [-1,1]){
   box(x+.90*s,6.74,16.839,1.39,.035,.17,0xb8d2d0,5)
   box(x+.92*s,5.87,16.802,.61,.367,.098,0x1f2021,4)
   box(x+.92*s,5.575,16.802,.05,.204,.046,0x282527,4)
  }
  // 操作室のフォロー２台、カメラ３台。筐体と支持脚の形状・配置は推定。
  const follow=i===0||i===4
  box(x-.414,6.117,16.493,follow?.336:.226,.282,follow?.752:.441,0x25252a,4)
  box(x-.414,6.117,follow?16.051:16.216,.19,.197,.16,0x16181c)
  tube(x-.414,16.493,5.60,6.03,.026,0x17191b,6,4)
 }
 finish()
}
// 取付高さは b57 で各列の最も低い屋根から控えた値。上空の緑化面を貫通させない。
function roof(v){
 // 旧屋根1546の左端（u=-37.27、v=6.24）の上面は13.324m。見切りも含めて下に収める。
 return v<6.24?13.25:v<14.3?13.25-(v-6.24)*(13.25-9.18186)/8.06:9.18186-(v-14.3)*.207
}
function ceiling(part){
 const under=(u,v)=>ceilingLimit(u,v,roof(v))
 const {box,quad,finish}=part('劇場の木天井と桁')
 const stop=[-7.07,6.24,9.62,14.3,18.59]
 for(let j=1;j<stop.length;j++){
  const v=stop[j-1],V=stop[j]
  const p=(u,t,d=0)=>[u,under(u,t)+d,t]
  quad(p(-37.27,v),p(-37.27,V),p(-4.8,V),p(-4.8,v),0xc19468,1)
  for(let i=0;i<9;i++){
   const x=-36.5+3.885*i
   quad(p(x,v),p(x,V),p(x,V,-.258),p(x,v,-.258),0xc7bead,4)
   quad(p(x-.088,v,-.258),p(x-.088,V,-.258),p(x+.088,V,-.258),p(x+.088,v,-.258),0xdfd3c1,4)
  }
 }
 for(let i=0;i<19;i++){
  const v=-2.48+1.08*i
  const a=under(-37.23,v),b=under(-4.81,v)
  for(const [e,E,d,D]of [[-.054,-.054,-.05,.05],[-.144,-.144,-.05,.05],[-.144,-.054,-.05,-.05],[-.144,-.054,.05,.05]])quad([-37.23,a+e,v+d],[-4.81,b+e,v+d],[-4.81,b+E,v+D],[-37.23,a+E,v+D],0x50483d,4)
 }
 finish()
}
function silks(part){
 // 竣工写真06〜08。どの布も舞台と平行で平ら、上下の端は水平。白、クリーム、淡黄、ベージュ、茶ベージュの順に少なくなる。
 const solid=part('白と生成りの吊布'),sheer=part('薄地の吊布',null,.49)
 const swatches=[0xfbf9f4,0xf5e8c2,0xf8f6ee,0xe6d09a,0xfaf3dc,0xe9dcc4,0xfdfcf8,0xeeddaa,0xd2bb97,0xf7f1e2,0xefdca8,0xb29b80,0xfbf8ef]
 function cloth(u,v,b,h,w,i,a=0){
  const net=i%6===1,mesh=net?sheer:solid,c=Math.cos(a),s=Math.sin(a),color=swatches[(i*5+Math.floor(i/7))%13]
  const p=(k,y)=>[u+c*(k-.5)*w,y,v+s*(k-.5)*w,net?.92:1.0,2+.16*k*w]
  if(net){for(let j=0;j<2;j++)mesh.quad(p(j/2,b),p((j+1)/2,b),p((j+1)/2,h),p(j/2,h),color,2);return}
  // 裾は折り返しで二重になり、わずかに濃い。
  mesh.quad(p(0,b+.05),p(1,b+.05),p(1,h),p(0,h),color,2);mesh.quad(p(0,b),p(1,b),p(1,b+.05),p(0,b+.05),new Color(color).multiplyScalar(.9).getHex(),2)
 }
 // 舞台の両袖。床まで届く長い布が幕の内外に並ぶ。
 for(const s of [-1,1])for(let i=0;i<32;i++){
  const n=(i*71+i*i*11+57)%199,d=5.94+i*.308,x=centre+s*d
  if(d>7.8&&d<9.48)continue
  cloth(x,d<7.8?-4.24:-2.73+.19*Math.cos(i),.953+(n%5)*.032,9.68-(n%11)*.088,.228+(n%7)*.039,n)
 }
 // 天井から下がる布。舞台と平行の列に並べ、丈と幅だけを変える。
 for(let j=0;j<19;j++)for(let i=0;i<36;i++){
  const n=(i*197+j*61+i*j*19+j*j*41+13)%673
  const u=-36.95+.905*i+.22*Math.sin(n),v=-2.5+1.08*j+.05*Math.cos(n)
  // 灯橋内部と吊り金具、スピーカーの前を開ける。灯橋の両側に別の列を下げる。
  if(v>11.67&&v<14.02||Math.abs(v-4.85)<.51||Math.abs(v-1.38)<.43||Math.abs(v+1.26)<.45)continue
  if(Math.abs(Math.abs(u-centre)-10.43)<.76&&v>1.83&&v<3.38)continue
  const high=roof(v)-.035
  const low=v>13?4.14:v>9?8.21:Math.abs(u-centre)<8?8.39:5.18
  const b=Math.max(low,high-2.71-(n%35)*.096)
  if(v>15.18&&u< -11.64)continue
  cloth(u,v,b,high,.215+.046*(n%9),n)
 }
 for(const v of [11.48,14.22])for(let i=0;i<50;i++){
  const n=(i*103+13)%109,u=-36.75+i*.613
  cloth(u,v,(v<12?8.146:4.386)+.048*(n%25),roof(v)-.053,.20+.055*(n%7),n)
 }
 for(let i=0;i<56;i++){
  const u=-37.06+i*.458,n=(i*191+47)%113
  cloth(u,17.14+(i%3)*.16,2.93+.045*(n%21),4.096,.215+.036*(n%7),n)
 }
 // ホール側面の画面下に連続する短冊。階段状に長さを変え、出入口の上を空ける。
 for(const u of [-36.891,-5.19])for(let i=0;i<27;i++){
  const n=i*19%29,t=Math.abs(i-15)/15
  cloth(u,-.43+.264*i,2.70+.95*t+.010*n,4.757,.20+.019*(i%4),n+i,Math.PI/2)
 }
 // 客席両脇の壁に沿って床近くまで届く長い布。写真06の左端、07の中央に連なる。
 for(const side of [-1,1])for(let i=0;i<40;i++){
  const v=8.75+i*.232,n=(i*67+side*31+90)%131
  const wall=side<0?-37.27:-4.8+.425*Math.max(0,v-7.65)
  const u=wall-side*(.12+.10*(n%4))
  if(side<0&&v>17.9)continue
  const top=Math.min(roof(v)-.05,v>14.3?9.0:12)
  cloth(u,v,.24+.05*(n%9)+(n%5===0?1.1:0),v>15.9&&side<0?4.06:top,.19+.03*(n%6),n)
 }
 solid.finish();sheer.finish()
}
export function rayTheatre(parent,light,info){
 if(!info.hasRayHall)return
 const part=fittings(parent,light)
 hall(part);seats(part);ceiling(part);silks(part);rayRig(part)
 rayDining(part,parent,light,info)
 contact(part)
}
