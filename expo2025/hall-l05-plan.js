// L05 未来の都市。設計平面図（日本建築総合試験所 No.15 の 1056×242 画素）を既設の外殻に重ねた平面。
// u は西の入口から東の出口へ、v は裏手から白膜の正面へ、y は世界の標高。単位は m。
// 図の画素 [px,py] で書き、at で館内座標にする。1画素は約0.176mで、外殻の四隅と回廊の切れ目を基準に合わせた。
const SU=.176,SV=.1741,ct=Math.cos(.0033),st=Math.sin(.0033)
const cx=.83082827,sz=.55652887,ox=-579.94689,oz=-680.955632,A0=-55,B0=157.5
export const eu=[sz*ct-cx*st,-cx*ct-sz*st],ev=[cx*ct+sz*st,sz*ct-cx*st]
export const origin=[ox+cx*A0-sz*B0,oz+sz*A0+cx*B0]
export const world=(u,y,v)=>[origin[0]+eu[0]*u+ev[0]*v,y,origin[1]+eu[1]*u+ev[1]*v]
export const local=(x,z)=>{const a=x-origin[0],b=z-origin[1];return [a*eu[0]+b*eu[1],a*ev[0]+b*ev[1]]}
export const at=(px,py)=>[(px-177)*SU,(py-29.5)*SV]
export const ats=list=>list.map(([x,y])=>at(x,y))
// 広場座標 a,b と、既設の西端の戸の s,t から。
export const fromAB=(a,b)=>[-(st*(a-A0)+ct*(b-B0)),ct*(a-A0)-st*(b-B0)]
const r=Math.hypot(1,.18)
export const door=(s,t)=>fromAB(-19.445-(s-.18*t)/r,157.70+(.18*s+t)/r)
export const F=.045
// 既設の屋根・外壁の面から内側へ寄せた内張り。
export const roof=(u,v)=>10.112+.0972*v-.0244*u
export const lining=(u,v)=>roof(u,v)-.34
const lean=u=>.4476-.00022*u,sill=u=>.909-.0036*u
export const front=(u,y)=>32.80-lean(u)*(y-sill(u))
export const frontTop=(u,v)=>sill(u)+(32.80-v)/lean(u)
export const west=(v,y)=>-6.15+.1847*v+.5811*y
export const westTop=(u,v)=>(u+6.15-.1847*v)/.5811
export const east=y=>141.45-.467*y
export const eastTop=u=>(141.45-u)/.467
export const height=(u,v)=>Math.max(0,Math.min(lining(u,v),frontTop(u,v),westTop(u,v),eastTop(u)))

// 点列を滑らかにつなぐ（幕、曲面の壁）。
export function smooth(list,step=.35){
 const out=[]
 for(let i=0;i<list.length-1;i++){
  const p=list[Math.max(0,i-1)],a=list[i],b=list[i+1],q=list[Math.min(list.length-1,i+2)]
  const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step))
  for(let j=0;j<n;j++){
   const t=j/n,t2=t*t,t3=t2*t
   out.push([0,1].map(k=>.5*(2*a[k]+(b[k]-p[k])*t+(2*p[k]-5*a[k]+4*b[k]-q[k])*t2+(3*a[k]-p[k]-3*b[k]+q[k])*t3)))
  }
 }
 out.push(list.at(-1).slice());return out
}
// ①の幕。二枚の帯が折り返しながら約4mの通路をつくる。
export const screenWest=smooth(ats([[180.5,83.6],[178.5,95],[181,106],[186,114],[195,120],[205,123.5],[217,126],[228,126],[238,125.8],[245,127],[248.4,130.2],[247,133.6],[240,134.5],[231,133],[221,130],[212,130],[204,133],[196,139],[191,148],[189,159],[190.5,168],[195,177],[202,185],[211,190.5],[222,193.5],[235,195],[249,195],[261,193],[271,188.5],[279,182],[284,175],[287,168.5]]))
export const screenEast=smooth(ats([[216.5,84],[211,89],[209.5,94],[211,99],[217,101.5],[228,101.5],[240,102],[252,104],[262,108],[270,114],[276,124],[278,134],[275.5,144],[270,151],[262,156],[252,159],[241,159],[231,157],[224,153.5],[219.5,151],[217.2,152.6],[219.2,154.8],[226,158.5],[236,162],[247,164],[257,163],[267,159.5],[276,152.5],[283,142],[285,138.4]]))

// 斜めの回廊。壁は裏手 py82 から正面 py219.7 まで、白膜の屋根まで立つ。
const line=(x0,x1)=>py=>x0+(x1-x0)*(py-82)/137.7
export const lineA=[line(260,325),line(289,353)],lineB=[line(614,534.5),line(644,565)]
export const onLine=(f,py)=>at(f(py),py)
// [回廊の線, 開口の両端 py]。2枚戸は会期中の映像でも開いており、葉は回廊・ホール側へ平らに開く。
export const gates={
 aHall:[lineA[0],165.6,179.2],aB:[lineA[1],169,182],
 bHall:[lineB[0],174.2,186.2],bC:[lineB[1],154.4,167.2]
}
export const lobbyDoor=[199.5,210.5]
export const exitDoor=[954.3,964.6]
// 東の戸口。既設の外壁の開口 a=-30.03〜-25.92、b=16.95 を館内座標にした位置。
export const exitU=fromAB(-28,16.95)[0],exitV=[fromAB(-30.03,16.95)[1],fromAB(-25.92,16.95)[1]]
// 東の内壁。傾斜した外壁の裏で、頭上が2.5mになる位置。
export const exitWall=974.05
const exitX=177+exitU/SU,exitGate=exitV.map(v=>29.5+v/SV)

// ②のキューブ4基。角の画素。
export const cubes=[
 [[331,101],[350,98.5],[352,117.5],[333,120]],
 [[356.5,119.5],[376,122.5],[373,142],[353.5,138.5]],
 [[372.5,145.5],[390.5,150.5],[385.5,168.7],[367,163.5]],
 [[391,172.5],[405.8,182.5],[395,198.3],[379.8,187.5]]
]
// ③の前室（六角）と楕円の劇場。
export const antechamber=[[399.5,89.25],[461.75,89.25],[461.75,132.5],[451.25,151.25],[410.5,151.25],[399.5,132.5]]
export const antechamberDoor=[115,128]
export const oval={c:[515.2,134.9],a:56.6,b:42.6,tilt:.15}
export function ovalPoint(t,k=1){
 const {c,a,b,tilt}=oval,x=a*k*Math.cos(t),y=b*k*Math.sin(t)
 return [c[0]+x*Math.cos(tilt)-y*Math.sin(tilt),c[1]+x*Math.sin(tilt)+y*Math.cos(tilt)]
}
// 楕円の開口（角度の範囲）。前室からの入口と、正面側の退出口。
export const ovalGates=[[2.62,2.95],[1.40,1.54]]
// ⑤の頭部。座席の後端の中心と、顔の向き。
export const heads=[
 {b:[656.8,88],f:[.138,.99]},{b:[641.8,130.5],f:[-.647,.763]},
 {b:[596,190.8],f:[.974,-.226]},{b:[659.2,200.5],f:[-.183,-.983]}
]
export const tall=ats([[716.4,144.8],[712,149],[708.6,155],[707,161],[707.6,167],[710,172.4],[714,176],[718.4,177],[722.4,174.8]])
export const ledArc=ats([[722.4,174.8],[728.6,175.6],[734.4,179.2],[738.2,184.6],[739,190.4],[737.2,196.4]])
export const lowWall=ats([[675.8,185.4],[677.4,191],[681.4,196.4],[688,199.6],[697,199.7],[705,197.6],[711,196.6],[715.4,198.6],[719.4,202.2],[725.4,204],[731.6,202.2],[737.2,196.4]])
// 劇場の黒い段。
export const platform=[[544,108],[552,116],[556,130],[556,142],[551,156],[542,167.4],[538.4,166],[541.4,152],[543,138],[542.6,124],[540,110]]
export const stage=[[799.4,197.6],[799.4,181],[803.8,181],[812,177],[826,174.6],[829.6,176],[833.4,190],[851,190],[851,184],[871.4,184],[871.4,190],[888,190],[892,181],[897,177.6],[923.6,177.6],[923.6,197.6]]

// 歩行面。0.1m 格子に床と障害物を塗り、参照は一回で済ませる。0=対象外 1=不可 2以上=床の番号。
const W=1560,D=400,U0=-9,V0=-3,G=.1
export const levels=[0,0,F,0,F+.2]
let field
function build(){
 field=new Uint8Array(W*D)
 const ink=(poly,code,only)=>{
  let lo=1e9,hi=-1e9
  for(const [,v] of poly){lo=Math.min(lo,v);hi=Math.max(hi,v)}
  for(let j=Math.max(0,Math.ceil((lo-V0)/G-.5));j<D&&V0+(j+.5)*G<hi;j++){
   const v=V0+(j+.5)*G,cut=[]
   for(let i=0,k=poly.length-1;i<poly.length;k=i++){
    const [a,b]=poly[i],[c,d]=poly[k]
    if((b>v)!==(d>v))cut.push(a+(v-b)*(c-a)/(d-b))
   }
   cut.sort((a,b)=>a-b)
   for(let i=0;i+1<cut.length;i+=2)
    for(let x=Math.max(0,Math.ceil((cut[i]-U0)/G-.5));x<W&&U0+(x+.5)*G<cut[i+1];x++)
     if(only===undefined||field[x+W*j]===only)field[x+W*j]=code
  }
 }
 const disc=([u,v],w,code=1)=>{
  for(let j=Math.max(0,Math.floor((v-w-V0)/G));j<=Math.min(D-1,(v+w-V0)/G);j++)
   for(let i=Math.max(0,Math.floor((u-w-U0)/G));i<=Math.min(W-1,(u+w-U0)/G);i++)
    if((U0+(i+.5)*G-u)**2+(V0+(j+.5)*G-v)**2<w*w)field[i+W*j]=code
 }
 const stroke=(list,w=.27,code=1)=>{
  for(let i=1;i<list.length;i++){
   const a=list[i-1],b=list[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.09)
   for(let k=0;k<=n;k++)disc([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],w,code)
  }
 }
 const solid=(poly,w=.25)=>{ink(poly,1);stroke([...poly,poly[0]],w)}
 const rect=(x0,y0,x1,y1)=>ats([[x0,y0],[x1,y0],[x1,y1],[x0,y1]])
 // 建物の輪郭全体をいったん塞ぎ、来場者が入る範囲だけ床を開ける。
 ink([door(35.6,-4.7),door(25.2,-4.7),...ats([[153,82],[177,220.6],[982.6,220.6],[982.6,201.4],[exitX+.6,201.4],[exitX+.6,172.4],[982.6,172.4],[982.6,29]])],1)
 ink([door(34.62,-4.62),door(25.78,-4.62),...ats([[172,80.3],[239.4,80.3],[255.6,75],[236.6,32]]),door(34.62,-4.62)],2)
 ink(ats([[153.6,83.4],[261.4,83.4],[324.6,217],[177.6,217]]),2)
 for(const [l,r] of [lineA,lineB])ink([onLine(l,83.4),onLine(r,83.4),onLine(r,217.6),onLine(l,217.6)],2)
 ink([onLine(lineA[1],83.4),onLine(lineB[0],83.4),onLine(lineB[0],217),onLine(lineA[1],217)],2)
 ink([onLine(lineB[1],83.4),at(964.6,83.4),at(964.6,128),at(exitWall,128),at(exitWall,217),onLine(lineB[1],217)],2)
 // 外壁の内側と、頭がつかえる傾斜面の足元。
 stroke(ats([[172,81.6],[lobbyDoor[0],81.6]]),.24);stroke(ats([[lobbyDoor[1],81.6],[260,81.6]]),.24)
 stroke(ats([[190,69.4],[236,69.4],[239.6,71],[240.2,75.4],[257,75.4]]),.24)
 // 壁画のある東の斜めの壁。
 stroke(ats([[234.4,29],[256.2,75.6]]),.24)
 // 待機室の机と、列を分けるベルト。
 solid(rect(173.9,37.6,183,40.6),.18);stroke(ats([[190,57.5],[226,57.5]]),.2)
 for(const [f,a,b] of [[lineA[0],...gates.aHall.slice(1)],[lineA[1],...gates.aB.slice(1)],[lineB[0],...gates.bHall.slice(1)],[lineB[1],...gates.bC.slice(1)]]){
  stroke([onLine(f,82),onLine(f,a)],.27);stroke([onLine(f,b),onLine(f,219)],.27)
 }
 ink(ats([[lobbyDoor[0]+1.4,79],[lobbyDoor[1]-1.4,79],[lobbyDoor[1]-1.4,84.6],[lobbyDoor[0]+1.4,84.6]]),2)
 ink(ats([[150,212.4],[984,212.4],[984,221],[150,221]]),1,2)
 // ホールA：幕、倉庫、出口の前室。
 stroke(screenWest,.29);stroke(screenEast,.29)
 ink([...screenWest.slice(0,1),...ats([[150,83],[150,221],[330,221],[306,183],[302,185.8],[298.5,185],[284,175.4]]),...screenWest.slice().reverse()],1,2)
 stroke(ats([[284,175.4],[298.5,185],[302,185.8],[306.6,183]]),.24)
 ink([...screenEast,...ats([[288,140],[262,84]])],1,2)
 // 回廊：波形のベンチと裏手の戸。
 for(const b of benches)stroke(b,.46)
 stroke(ats([[260,83.6],[289,83.6]]),.24);stroke(ats([[614,83.6],[644,83.6]]),.24);stroke(ats([[540,209.4],[571,209.4]]),.24)
 // ホールB
 stroke(ats([[327,162],[330,159.6],[334,158.6],[339,160.4],[352,187]]),.24)
 for(const c of cubes)solid(ats(c),.22)
 solid(rect(386.8,90,390.8,107.4),.22);solid(rect(400.6,199.6,410,217),.22);solid(rect(397.2,84.6,399.6,113.4),.12)
 solid(rect(410,197.2,453.8,217),.24);solid(rect(453.8,198.6,495.8,217),.24);stroke(ats([[496,203.8],[535.6,203.8]]),.24)
 solid(rect(421,186.6,442,189.2),.16);solid(rect(464,188,485,190.6),.16)
 const p=ats(antechamber),[d0,d1]=antechamberDoor
 stroke([at(399.5,d1),p[5],p[4],at(449.6,151.25)],.24);stroke([at(399.5,d0),p[0],p[1],p[2],at(460.4,135)],.24)
 ink(ats([[452,150.4],[460.2,135.6],[470,138.6],[466.5,152]]),2,1)
 stroke(ats([[407.6,90.6],[452.4,90.6]]),.2);stroke(ats([[449.6,151.25],[450.6,149.8]]),.14);stroke(ats([[460.4,135],[459.2,136.8]]),.14)
 const ring=(a,b)=>Array.from({length:70},(_,i)=>at(...ovalPoint(a+(b-a)*i/69)))
 stroke(ring(ovalGates[0][1],ovalGates[1][0]+2*Math.PI),.26);stroke(ring(ovalGates[1][1],ovalGates[0][0]),.26)
 ink(ats([[552,103],[541,175],[562,170],[572,124]]),1,2)
 ink(ats([[550.4,83],[550.4,103.6],[571,120.6],[566,114.4],[594.6,114.4],[613,83]]),1,2)
 stroke(ats([[566,114.4],[594.6,114.4]]),.24);stroke(ats([[550.4,83],[550.4,103.4]]),.24)
 for(const s of seats)stroke(s.map(q=>at(...q)),.3)
 // 劇場の段と、壁際の左右二面の画面。
 solid(ats(platform),.14)
 for(const [a,b] of [[-1.86,-.58],[.50,1.30]])stroke(Array.from({length:26},(_,i)=>at(...ovalPoint(a+(b-a)*i/25,.965))),.18)
 // ホールB南東とホールC南西の角の、外装を隠す囲い。
 solid([[62.52,32.32],onLine(lineB[0],214.6),onLine(lineB[0],219),[62.52,33]],.12)
 solid([onLine(lineB[1],214.6),[70.10,32.32],[70.10,33],onLine(lineB[1],219)],.12)
 // ホールC：頭部は顔の殻と座席、台座のある展示。
 heads.forEach(({b:[x,y],f},n)=>{
  const [u,v]=at(x,y),g=[-f[1],f[0]],put=(s,z)=>[u+g[0]*s+f[0]*z,v+g[1]*s+f[1]*z]
  const outer=[]
  for(let i=0;i<=24;i++){
   const s=-2.62+5.24*i/24,k=Math.sqrt(Math.max(0,1-(s/2.72)**2))
   outer.push(put(s,3.1+3.42*k))
  }
  // 座席の前の画面から顔の殻までは、柱と板が立ち、人は入らない。
  solid([...outer,put(2.62,2.75),put(1.82,2.70),put(1.74,2.24),put(0,2.50),put(-1.74,2.24),put(-1.82,2.70),put(-2.62,2.75)],.12)
  // 南西の頭部だけにある一枚の外板。
  if(n===2)stroke([put(-2.72,2.62),put(-2.72,5.5)],.2)
  for(const z of [.35,1.05,1.75])stroke([put(-1.62,z),put(1.62,z)],.24)
 })
 const booth=[[680.4,83.6],[707.6,83.6],[707.6,103],[703.6,103],[701.6,98.6],[698,95],[693.6,93.6],[689,95],[685.4,98.6],[684,103],[680.4,103]]
 solid(ats(booth),.18);solid(rect(676.6,108.6,680,114),.12);solid(ats([[688.9,96.4],[699.1,96.4],[700,99.3],[688,99.3]]),.12)
 for(const [x,d] of [[682.6,.55],[705.2,-.55]]){const [u,v]=at(x,103.8),l=Math.hypot(d,1),q=(a,b)=>[u+(-a+d*b)/l,v+(d*a+b)/l];solid([q(-.52,-.2),q(.52,-.2),q(.52,.2),q(-.52,.2)],.12)}
 solid(ats([[708.6,84],[790,84],[790,89.4],[737,89.4],[737,114.4],[728.8,114.4],[727.4,122],[725,127.4],[719,128.8],[712,127.8],[709.8,122],[709,112]]),.18)
 solid(ats([[748.4,98.2],[757.8,98.2],[761.4,104],[761.4,118.6],[757.8,124.8],[748.4,124.8],[744.8,118.6],[744.8,104]]),.14)
 stroke(ats([[789.4,87.6],[810.4,125.4]]),.22);ink(ats([[789,84],[810.6,84],[810.6,126]]),1)
 stroke(ats([[782.4,101],[791.6,120.8]]),1.32)
 solid(rect(818.6,83,853.6,89.8),.14);solid(rect(849.4,83,853.6,122.4),.14);solid(ats([[831,106],[838,113],[831,120],[824,113]]),.16)
 solid(rect(853.6,83,921,107.6),.18);disc(at(889.6,112.4),.98);disc(at(897.4,112.6),.94);disc(at(893,108.6),.7);disc(at(925.4,107),1.24)
 disc(at(819,125.6),.24);disc(at(849.6,125.6),.24);solid(rect(853,107,854.4,122.4),.12)
 stroke(ats([[810.2,83],[810.2,126]]),.18);solid(rect(921,83,934.6,103),.12)
 stroke(ats([[934,83],[934,117.4],[944.2,119.8]]),.2);stroke(ats([[952.4,121.8],[962,124],[965.6,128]]),.2)
 for(const y of [103.2,106.6,110,113.4])stroke(ats([[941.4,y],[946.6,y]]),.2),stroke(ats([[949.6,y],[956.6,y]]),.2)
 // 斜めの正面の壁と、手前へ突き出た水と炎の枠。
 {
  const a=at(934.4,117.6),b=at(964.6,127.6),l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=(b[0]-a[0])/l,d=(b[1]-a[1])/l,q=(s,o)=>[a[0]+c*s-d*o,a[1]+d*s+c*o]
  stroke([q(0,0),q(1.78,0)],.2);stroke([q(3.32,0),q(l,0)],.2);for(const [m,n] of [[1.26,1.94],[3.16,3.88]])solid([q(m,.05),q(n,.05),q(n,.62),q(m,.62)],.1)
 }
 stroke(ats([[934,83.6],[965,83.6]]),.24)
 // 神戸製鋼所・CPコンクリート
 disc(at(688,159),1.92);stroke(tall,.26);stroke(ledArc,.26);stroke(smooth(lowWall),.3)
 ink([...lowWall,...ats([[743,196],[743,212],[675,212]])],1);stroke(ats([[704.6,194.6],[711,193],[717,195.4]]),.5);disc(at(681.4,190.6),.95);solid(ats([[719,197.4],[733.4,197.4],[733.4,204],[725.4,205.4],[718.6,202.4]]),.12)
 solid(rect(716.6,170.4,743.6,173.4),.14);stroke(ats([[716.4,153.8],[716.4,172]]),.22);stroke(ats([[743.4,145],[743.4,212]]),.22)
 stroke(ats([[716.4,154.6],[721.9,154.6]]),.22);stroke(ats([[738.3,154.6],[743.4,154.6]]),.22);stroke(ats([[719.3,167.7],[725,169.3],[730,169.8],[735,169.3],[740.7,167.7]]),.16)
 for(const s of stools)disc(at(...s),.34)
 solid(ats([[744,183.4],[764,180.6],[772,186],[772,206],[744,206]]),.14)
 // クボタ
 solid(rect(787.2,155,791.2,210),.16);solid(ats([[791.2,157],[804.6,181],[799,182],[799,199],[791,199]]),.12);solid(rect(928.6,154.6,934.4,210),.16)
 solid(ats([[929,157],[918.6,181],[923.8,182],[923.8,199],[930,199]]),.12);solid(rect(790,197.8,932,212),.12)
 ink(ats(stage),1);solid(rect(842.6,163,880.6,183.6),.16)
 stroke(ats([[952.6,144.8],[952.6,218]]),.24);stroke(ats([[952.6,146],[exitDoor[0],146]]),.2);stroke(ats([[exitDoor[1],146],[exitWall,146]]),.2)
 stroke(ats([[965.4,83],[965.4,128.2],[exitWall,128.2]]),.22);stroke(ats([[exitWall,128],[exitWall,exitGate[0]]]),.2)
 stroke(ats([[exitWall,exitGate[1]],[exitWall,218]]),.2)
 // 屋外との取合い。入口の凹みと東の戸口の先を、既設の歩行格子が通る所まで延ばす。
 ink([door(34.5,-4.42),door(26.52,-4.42),door(26.5,1.5),door(34.4,1.5)],3)
 for(const s of [[27.74,29.6],[30.03,31.87]])ink([door(s[0]+.12,-4.9),door(s[1]-.12,-4.9),door(s[1]-.12,-4.2),door(s[0]+.12,-4.2)],2)
 for(const s of [27.62,29.72,29.99,31.96])stroke([door(s,-4.7),door(s,-4.4)],.1)
 stroke([door(25.5,-4.52),door(27.62,-4.52)],.2);stroke([door(31.96,-4.52),door(34.9,-4.52)],.2);stroke([door(29.72,-4.52),door(29.99,-4.52)],.16)
 stroke([door(26.36,-.5),door(25.58,-4.57)],.2);stroke([door(34.67,-.5),door(34.82,-4.57)],.2)
 for(const s of [27.72,29.62,30.01,31.89])stroke([door(s,-4.45),door(s,-3.5)],.09)
 ink([door(29.03,-2.93),door(29.78,-2.93),door(29.78,-2.39),door(29.03,-2.39)],1)
 const rope=[[26.62,-1.23],[28.71,-1.52],[30.25,-1.37],[31.75,-1.34],[32.98,-1.87]].map(q=>door(...q));stroke(rope,.15)
 for(const [a,b] of [[-46.86,162.84],[-52,163.72]])disc(fromAB(a,b),.33)
 ink(ats([[exitX-.5,exitGate[0]+1.6],[1002,exitGate[0]+1.6],[1002,exitGate[1]-1.6],[exitX-.5,exitGate[1]-1.6]]),3)
 ink(ats([[exitX-2,exitGate[0]+1.6],[exitX+.7,exitGate[0]+1.6],[exitX+.7,exitGate[1]-1.6],[exitX-2,exitGate[1]-1.6]]),2)
 const leaf=(exitGate[0]+exitGate[1])/2;stroke(ats([[exitX,leaf],[exitX+6,leaf]]),.13)
}
// 回廊のベンチ（CO₂を吸収するコンクリート）。波の芯線。
export const benches=[
 [[281.6,119.6],[283.4,124.4],[287.4,128.2],[291.2,130.6],[293.6,135]],[[293.4,143.8],[296,147.4],[300.4,150],[302.6,154.6]],
 [[312.4,186.8],[315,190.8],[319.4,193.6],[322.4,198.4]],[[277.6,90.4],[280.8,96.6]],
 [[290.6,105],[293.4,110],[297.6,111.4],[300,116]],[[301.6,119],[306,129],[309.6,136.4]],[[312.4,142],[315.8,148.4]],[[333.8,187.6],[337.2,194.8],[341,202.4]],
 [[606.4,102.4],[604,109.4],[599.6,115.4],[596.6,121.4]],[[589,132.6],[586.6,137.8],[582.6,143.6]],[[579.6,148.4],[576.6,156],[572.8,163.4]],
 [[552.4,193.6],[550,200.6]],[[612.8,126.2],[608.4,133.6],[605.2,141]],[[585,174],[580.4,182],[577,189.4],[573,196.6]],[[568.6,204],[566.6,207]],[[616,86.6],[614.6,89.4]],[[635.6,88],[631.4,97]]
].map(ats)
// 劇場のベンチ8列×2。通路を挟んで斜めに並ぶ。
export const seats=[]
for(let i=0;i<8;i++){
 const x=528.4-6.1*i
 seats.push([[x+2.4,107.6],[x-.8,129.4]],[[x-1.8,136],[x-5,158]])
}
export const stools=[[727,161],[733,161],[722.4,164.6],[737.8,164.6],[726.6,166.4],[733.4,166.4]]

const e0=eu[0],e1=eu[1],f0=ev[0],f1=ev[1],o0=origin[0],o1=origin[1]
export function code(x,z){
 const a=x-o0,b=z-o1,u=a*e0+b*e1,v=a*f0+b*f1
 if(u<U0||v<V0||u>=U0+W*G||v>=V0+D*G)return 0
 if(!field)build()
 return field[Math.floor((u-U0)/G)+W*Math.floor((v-V0)/G)]
}
export function level(x,z,eye){
 // 飛行・上空からは館の床を返さない。目高は床に1.67mを足した値。
 if(eye>4.6||eye<-1.5)return
 const k=code(x,z)
 return k===0?undefined:k===1?false:levels[k]
}
export function release(){field=null}
