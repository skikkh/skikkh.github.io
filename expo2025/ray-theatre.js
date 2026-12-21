import {apron,audience,centre,deck,furniture,roomFloor,railPosts,stageSteps} from './ray-plan.js'
import {fittings} from './ray-fittings.js'
import {rayDining} from './ray-dining.js'
import {rayRig} from './ray-rig.js'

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
 const positions=audience().map(([u,v,a],i)=>[u,deck,v,a,(i*193+i*i*37)%307<92?0xc99f6b:0xf8f6ef])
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
 for(const [u,v,a] of furniture().chairs)centers.push([u,roomFloor(u,v)+.002,v,a])
 const shade=part('椅子の接地',centers,.26)
 shade.quad([-.407,0,-.392,0,0],[-.407,0,.392,1,0],[.407,0,.392,1,1],[.407,0,-.392,0,1],0x161311)
 shade.finish()
}
function hall(part){
 const {box,quad,tube,finish}=part('客席床と張り出し舞台')
 const h=deck+.9,l=-37.27,r=-4.8
 const panel=(a,b,y,Y,v,c,k)=>quad([a,y,v],[b,y,v],[b,Y,v],[a,Y,v],c,k)
 const wall=(x,a,b,y,Y,c,k)=>quad([x,y,a],[x,y,b],[x,Y,b],[x,Y,a],c,k)
 const rect=(a,b,y,v,V,t,k)=>quad([a,y,v],[a,y,V],[b,y,V],[b,y,v],t,k)
 rect(l,r,deck,3.13,22.55,0xbca78f,1)
 quad([r,deck,7.65],[r,deck,22.55],[-.31,deck,22.55],[-.31,deck,18.23],0xbca78f,1)
 rect(r,-.25,deck,4.66,6.3,0xbca78f,1)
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
 for(let i=0;i<54;i++){
  const u=l+(r-l)*i/54,w=l+(r-l)*(i+1)/54,a=apron(u),b=apron(w)
  quad([u,h,back],[u,h,a],[w,h,b],[w,h,back],0xba9d79,1)
  const strip=(y,Y,d,c)=>quad([u,y,a+d],[w,y,b+d],[w,Y,b+d],[u,Y,a+d],c,4)
  strip(deck,h-.134,-.073,0x453e36)
  strip(h-.135,h,-.002,0xb09472)
  strip(h-.04,h+.002,.002,0xd3b892)
  quad([u,h-.134,a],[w,h-.134,b],[w,h-.134,b-.074],[u,h-.134,a-.074],0x705947)
  if(i%2===0)box(u,deck+.385,a-.046,.041,.77,.057,0xa39b8a,4)
  strip(deck+.113,deck+.172,-.063,0x7b7164)
 }
 for(const u of stageSteps)for(let i=0;i<5;i++){
  const y=.15*(i+1),v=4.62-i*.32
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
  for(let i=0;i<n;i++)quad(p(i,y),p(i+1,y),p(i+1,Y),p(i,Y),0x68534e,2)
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
  wall(edge-.416*s,-.58,6.752,4.829,8.935,0x37383b,7)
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
 // 後方の白柱、階段状の腰掛けと上部調整室。柱位置は旧壁の竪枠・平面から近似。
 for(const u of railPosts)tube(u,18.72,.01,8.64,.198,0xe8e6e2,20)
 for(let i=0;i<4;i++){
  box(centre,deck+(i+1)*.196,19.95+.733*i,12.92,(i+1)*.392,.73,0xa18b72,1)
  box(centre,deck+(i+1)*.392,19.95+.733*i,12.98,.036,.743,0xc1af91,1)
 }
 // 竣工写真の後方段席の端に積まれた石籠。下段から順に側面が露出する。
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const u=centre+s*6.761,v=19.94+.735*j,H=(j+1)*.392
  box(u,deck+H/2,v,.553,H,.703,0x857e71,6)
  for(const x of [u-.281,u+.281])wall(x,v-.353,v+.353,deck,deck+H,0x545250,9)
  panel(u-.281,u+.281,deck,deck+H,v-.354,0x504d48,9)
  rect(u-.279,u+.279,deck+H+.004,v-.35,v+.35,0x3f3d38,9)
 }
 // 既存のスロープ下の側面に沿う木部と白い鼻先。通り抜けは部屋の両側に残す。
 const slope=(u,y,d=0)=>[u,y,22.445+.13891*(u+33.74)-d]
 for(const [Y,y,t,k] of [[3.255,0,0x9f8365,1],[3.411,3.255,0xddd6c9,0],[4.46,3.411,0xaea699,4]]){
  const d=y>3.4?-.329:0
  quad(slope(-33.74,y,d),slope(-27.036,y,d),slope(-27.036,Y,d),slope(-33.74,Y,d),t,k)
 }
 // スロープ端の短辺。平面で折れ曲がる隅まで板張りと笠木を回す。旧面1713、1714の暗い写真を客席側へ出さない。
 for(const [u,v,U,V] of [[-33.769,22.434,-33.878,24.061],[-27.023,23.363,-26.264,24.095]]){
  for(const [y,Y,t,k] of [[.0,3.255,0x9f8365,1],[3.255,3.407,0xe4decd,4]]){
   quad([u,y,v],[U,y,V],[U,Y,V],[u,Y,v],t,k)
  }
  for(const t of [0,.5,1])box(u+(U-u)*t,1.623,v+(V-v)*t,.047,3.246,.048,0x856d55,1)
 }
 for(let i=0;i<9;i++){
  const u=-33.727+i*.833
  box(u,1.613,slope(u,0,.04)[2],.036,3.226,.077,0x856d55,1)
 }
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
 const {box,quad,finish}=part('劇場の木天井と桁')
 const stop=[-7.07,6.24,14.3,18.59]
 for(let j=1;j<stop.length;j++){
  const v=stop[j-1],V=stop[j]
  const p=(u,t,d=0)=>[u,roof(t)+d,t]
  quad(p(-37.27,v),p(-37.27,V),p(-4.8,V),p(-4.8,v),0xc19468,1)
  for(let i=0;i<9;i++){
   const x=-36.5+3.885*i
   quad(p(x,v),p(x,V),p(x,V,-.258),p(x,v,-.258),0xc7bead,4)
   quad(p(x-.088,v,-.258),p(x-.088,V,-.258),p(x+.088,V,-.258),p(x+.088,v,-.258),0xdfd3c1,4)
  }
 }
 for(let i=0;i<19;i++){
  const v=-2.48+1.08*i
  box(-21.02,roof(v)-.09,v,32.43,.108,.097,0x50483d,4)
 }
 finish()
}
function silks(part){
 const solid=part('白と生成りの吊布'),sheer=part('薄地の吊布',null,.49)
 const swatches=[0xe9c783,0xf3e5bf,0xfffcf4,0xd6b583,0xfff3ce,0xf1ebe3,0xfaf7f1]
 function cloth(u,v,b,h,w,a,i){
  const mesh=i%7===1?sheer:solid,c=Math.cos(a),s=Math.sin(a)
  const p=(k,y)=>{
   const d=(k/3-.5)*w,z=.031*Math.sin(i+2*k)+.015*(h-y)
   return [u+c*d-s*z,y+(mesh===sheer&&y===b?.012*Math.sin(k*1.8+i):0),v+s*d+c*z,.74+.24*Math.cos(i+2*k),2+.16*k*w]
  }
  const hem=mesh===solid?.047:0
  for(let j=0;j<3;j++){
   mesh.quad(p(j,b+hem),p(j+1,b+hem),p(j+1,h),p(j,h),swatches[i%7],2)
   if(hem)mesh.quad(p(j,b),p(j+1,b),p(j+1,b+hem),p(j,b+hem),i%3?0xf8edcf:0xe5cfab,2)
  }
 }
 // 淡色の層が舞台袖の前から天井へ続く。布ごとの幅・端の高さは写真からの近似。
 for(const s of [-1,1])for(let i=0;i<32;i++){
  const n=(i*71+i*i*11+57)%199,d=5.94+i*.308,x=centre+s*d
  if(d>7.8&&d<9.48)continue
  cloth(x,d<7.8?-4.24:-2.73+.19*Math.cos(i),.953+(n%5)*.032,9.68-(n%11)*.088,.228+(n%7)*.039,s*(.09+.069*(n%9)),n)
 }
 for(let j=0;j<19;j++)for(let i=0;i<32;i++){
  const n=(i*197+j*61+i*j*19+j*j*41+13)%673
  const u=-37.12+1.013*i+.29*Math.sin(n),v=-2.5+1.08*j+.18*Math.cos(n)
  // 灯橋内部と吊り金具、スピーカーの前を開ける。灯橋の両側に別の列を下げる。
  if(v>11.67&&v<14.02||Math.abs(v-4.85)<.51||Math.abs(v-1.38)<.43||Math.abs(v+1.26)<.45)continue
  if(Math.abs(Math.abs(u-centre)-10.43)<.76&&v>1.83&&v<3.38)continue
  const high=roof(v)-.035
  const low=v>13?4.14:v>9?8.21:Math.abs(u-centre)<8?8.39:5.18
  const b=Math.max(low,high-2.71-(n%35)*.096)
  if(v>15.18&&u< -11.64)continue
  cloth(u,v,b,high,.204+.049*(n%9),.24*(n%12),n)
 }
 for(const v of [11.48,14.22])for(let i=0;i<44;i++){
  const n=(i*103+13)%109,u=-36.667+i*.694
  cloth(u,v,(v<12?8.146:4.386)+.048*(n%25),roof(v)-.053,.184+.057*(n%7),(i%7)*.203,n)
 }
 for(let i=0;i<48;i++){
  const u=-37.06+i*.535,n=(i*191+47)%113
  cloth(u,17.14,2.93+.045*(n%21),4.096,.208+.038*(n%7),.21*(n%10),n)
 }
 // ホール側面の画面下に連続する短冊。出入口の上を空けたままにする。
 for(const u of [-36.891,-5.19])for(let i=0;i<27;i++){
  const n=i*19%29
  cloth(u,-.43+.264*i,2.987+.046*n,4.757,.22+.019*(i%4),1.27+.117*(i%5),n)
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
