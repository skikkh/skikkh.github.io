// C18 ウズベキスタン館の寸法と通行。描画には依存しない。
// 平面：ATELIER BRÜCKNER の1階・2階平面図（ArchDaily 1038574）。高さ：GBRC No.19 の断面図と既存の実測面。
// u は南壁に沿って東、v は北。原点は南西角。図面の外周角50°/57°、円筒中心、出入口が既存 b36 の面と一致する。
const {cos,sin,hypot,abs,min,max,PI}=Math
const X0=-221.822,Z0=-197.643,C=cos(5.02*PI/180),S=sin(5.02*PI/180)
export const place=(u,v)=>[X0+u*C+v*S,Z0+u*S-v*C]
export const local=(x,z)=>[(x-X0)*C+(z-Z0)*S,(x-X0)*S-(z-Z0)*C]
export const frame={X0,Z0,C,S}
// 図の ±0 は世界の0.04m。+4.700の壁頂と+8.77の円筒頂が、既存面の4.737・8.81と合う。
export const FL=.04,CEIL=3.98,HALLTOP=3.22,TOP=4.737,DECK=4.91,EDGE=4.63
export const WIDTH=44.22,APEX=[24.9,29.73]
const F=[24.9/38.779,29.73/38.779],E=[-19.32/35.456,29.73/35.456]
// 正面（リング側）の壁からの奥行、壁に沿う距離、東壁からの奥行、東壁に沿う距離。
export const inFront=(u,v)=>F[1]*u-F[0]*v
export const alongFront=(u,v)=>F[0]*u+F[1]*v
export const inEast=(u,v)=>-(u-WIDTH)*E[1]+v*E[0]
export const alongEast=(u,v)=>(u-WIDTH)*E[0]+v*E[1]
export const fromFront=(t,d)=>[t*F[0]+d*F[1],t*F[1]-d*F[0]]
export const fromEast=(s,e)=>[WIDTH+s*E[0]-e*E[1],s*E[1]+e*E[0]]
export const arc=(x,y,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*PI/180;return [x+r*cos(t),y+r*sin(t)]})
export const HUB=[22.64,14.06],WALL_IN=3.4,WALL_OUT=3.56,STAGE=3.28,SCREEN=4.1
// 18角の円筒。1階は2か所、屋上は2か所が扉。角度は平面図の開き勝手の位置。
export const doorsLow=[-30,-70],doorsHigh=[-70,-110]
// 正面の内側仕上げ線（厚さ0.46m）と、廊下・展示室をまとめた外周。先頭と末尾の間が正面の口。
export const mouth=[[3.56,4.25],[8.95,10.69]]
export const hall=[
 [3.56,4.25],...arc(25.48,9.85,5.6,-90,0,14),[31.08,14.7],[30.88,16.04],[30.33,17.08],[27.17,21.9],[26.52,22.78],
 [25.54,23.46],[24.24,23.89],[22.94,23.98],[21.64,23.82],[20.34,23.27],[19.78,22.89],[19.16,22.16],[9.296,10.383],[8.95,10.69]
]
// 前室と展示室を仕切る、南西角から東へ回り込む壁。
export const partition=[
 ...arc(10.79,9.13,2.39,139.8,270,12),...arc(24.89,10.32,3.58,270,360,12),[28.47,12.56],[28.17,12.56],
 ...arc(24.89,10.32,3.28,360,270,12),[11.7,7.04],...arc(10.79,9.13,1.95,270,139.8,12)
]
// 正面の壁に沿う10台、奥の9台。高さは縦断面図、並びは平面図。最後は確認できた展示。
const px=(x,y)=>[(x-365)/30.73,(1193-y)/30.73]
export const plinths=[
 [1036,508,1.46,'turbine'],[997,555,.54,'cubes'],[958,600,.94,'harp'],[920,646,.94,'arches'],[881,692,.54,'panel'],
 [843,738,1.46,'gears'],[804,784,.74,''],[766,830,1.15,'research'],[727,876,1.46,'monitor'],[689,922,1.1,'flask'],
 [1124,504,.94,'rail'],[1085,549,.94,'city'],[1173,546,.94,''],[1135,592,.94,'house'],[1184,633,.74,''],
 [853,826,.94,'craft'],[815,872,.74,'blossom'],[776,918,1.15,'easel'],[865,914,1.46,'pyramid']
].map(([x,y,h,kind])=>[...px(x,y),h,kind])
export const PLINTH=.72,frontAxis=F,eastAxis=E
export const shop=[[19.91,23.78],[20.35,24.1],[20.99,24.43],[21.58,24.61],[22.07,24.69],[22.42,24.69],[22.84,24.63],[24.75,24.28],[22.61,26.23],[22.18,26.48]]
export const SHOP=.55,EXIT=.71
// 屋上から出口までの坂。踊り場の位置は2階平面図。全長52.3m、勾配は1:13.4。
export const south=[8.07,18.55,20.56,31.08,33.09,39.77],east=[5.66,14.16,15.77,24.24,25.7,33.35]
const run=r=>r[1]-r[0]+r[3]-r[2]+r[5]-r[4],grade=(EDGE-EXIT)/(run(south)+run(east))
const drop=(r,t)=>[0,2,4].reduce((n,i)=>n+min(max(t-r[i],0),r[i+1]-r[i]),0)*grade
export const southLevel=u=>EDGE-drop(south,u)
export const eastLevel=s=>EDGE-run(south)*grade-drop(east,s)
export const RAMP=[.4,2.2],PARAPET=2.58
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
// 横断面図の起伏。円筒から5.65mまで+4.87、8.3mから外は+4.59。
export const terraceLevel=(u,v)=>EDGE+(DECK-EDGE)*smooth((8.3-hypot(u-HUB[0],v-HUB[1]))/2.65)
// 売店前から正面へ下る舗装。35.5〜55cmと出口の71cmは既存面、南の取付は世界の地盤0mに合わせた。
export const APRON=1.855,apronStart=22.4
const steps=[[22.4,0],[27.13,.35],[31.01,.55],[34.54,.55],[36.09,.71],[38.78,.71]]
export function apronLevel(t){
 if(t<=steps[0][0])return 0
 for(let i=1;i<steps.length;i++)if(t<=steps[i][0]){
  const [a,y]=steps[i-1],[b,z]=steps[i]
  return y+(z-y)*(t-a)/(b-a)
 }
 return .71
}
export const freeWall=[[-1.75,-2.41],[16.07,-2.04]]
// 非常階段の開口、斜めに置かれた昇降機、その隣の小部屋。2階平面図。昇降機の頂は既存面の高さ。
export const stair=[9.12,15.25,2.58,3.82],LIFTTOP=8.54
export const lift=[[35.75,4.41],[37.45,5.41],[38.58,3.7],[36.86,2.65]],closet=[[36.86,2.65],[33.62,2.65],[33.62,4.36],[35.6,4.36],[35.75,4.41]]
const seat=(x,y)=>[(x-280)/32.34,(1220-y)/32.34]
export const stools=[
 ...[[1225,876],[1201,912],[1273,911],[1103,969],[1034,986],[1171,1018],[1227,1019],[1124,1073],[1139,1126],[1205,1126],[1229,1126],
  [1242,1078],[1273,1078],[1274,1116],[904,1058],[983,1077],[1388,970],[1422,977],[1320,1061],[1338,1109],[1321,1125],[1352,1128]].map(p=>[...seat(...p),.2,.2,0]),
 ...[[1194,889,50],[1256,888,-40],[1065,977,40],[1050,1010,-30],[1156,1033,20],[1289,1026,80],[1148,1091,50],[957,1083,-35],[1408,959,-25],[1327,1008,-25]].map(([x,y,a])=>[...seat(x,y),.36,.21,a*PI/180])
]
export function inside(poly,x,y){
 let hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function edgeDistance(poly,x,y,open=false){
 let best=1e9
 for(let i=open?1:0;i<poly.length;i++){
  const [a,b]=poly[(i||poly.length)-1],[c,d]=poly[i],p=c-a,q=d-b
  const t=min(1,max(0,((x-a)*p+(y-b)*q)/(p*p+q*q||1)))
  best=min(best,hypot(x-a-t*p,y-b-t*q))
 }
 return best
}
const body=.24
const span=([a,b])=>[alongFront(...a),alongFront(...b)]
const foyer=span(mouth),store=span([shop[0],shop.at(-1)]),gate=[36.48,38.4]
export const openings={foyer,store,gate}
const within=(t,[a,b],m=body)=>t>a+m&&t<b-m
// 昇降床。乗ると4秒後に閉まり、着くまで床と一緒に動く。乗っていない間は来場者のいる階で待つ。
// 映像は公式に約3分。昇降だけの速さは公表されていないため、通しの体験用に60秒とした。
export const WAIT=4,RIDE=60
export function stage(){
 const s={y:FL,state:'待機',clock:0,from:FL,to:DECK,story:0}
 s.near=h=>h<2.4?FL:DECK
 s.shut=()=>s.state==='昇降'
 s.level=h=>s.state==='待機'?s.near(h):abs(h-s.y)<.6?s.y:s.state==='昇降'?undefined:s.near(h)
 s.tick=(r,h,dt)=>{
  const aboard=r<STAGE-.1&&(s.state==='待機'?abs(h-s.near(h))<.5:abs(h-s.y)<.9)
  if(!aboard&&(s.state==='待機'||r>WALL_OUT+.15||abs(h-s.y)>=.9)){
   s.state='待機';s.clock=0;s.y=s.near(h)
  }else if(s.state==='待機'){
   s.state='乗車';s.clock=0;s.y=s.from=s.near(h);s.to=s.from===FL?DECK:FL
  }else if(s.state==='乗車'){
   s.clock=r<STAGE-.35?s.clock+dt:0
   if(s.clock>=WAIT){s.state='昇降';s.clock=0}
  }else if(s.state==='昇降'){
   s.clock=min(RIDE,s.clock+dt)
   const t=s.clock/RIDE
   s.y=s.from+(s.to-s.from)*t*t*t*(10-15*t+6*t*t)
   if(t===1){s.state='到着';s.y=s.to}
  }
  s.story=(s.y-FL)/(DECK-FL)
 }
 return s
}
const nearDoor=(a,list)=>list.some(d=>abs(((a-d+540)%360)-180)<14)
function drum(r,a,h,s){
 if(r<STAGE-.2){const y=s.level(h);return y!==undefined&&abs(y-h)<.6?y:false}
 if(s.shut())return false
 const low=h<2.4,doors=low?doorsLow:doorsHigh,y=low?FL:DECK
 if(abs(y-h)>.5||!nearDoor(a,doors))return false
 for(const d of doors){
  const q=(a-d)*PI/180
  if(cos(q)>0&&abs(r*sin(q))<.4)return y
 }
 return false
}
export function access(posts=[]){
 // 細い柱だけを1mの格子で引く。太い柱は外周の壁の上にあり、床を塞がない。
 const grid=new Map()
 for(const p of posts){
  const k=Math.floor(p[0])+64*Math.floor(p[1])
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(p)
 }
 const post=(u,v)=>{
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const [a,b,r] of grid.get(Math.floor(u)+i+64*(Math.floor(v)+j))||[])if(hypot(u-a,v-b)<r+.17)return true
  return false
 }
 return function level(x,z,eye,s){
  const [u,v]=local(x,z)
  if(u< -4||u>45||v< -1.6||v>32.2)return
  const h=eye-1.67,d=inFront(u,v),e=inEast(u,v),t=alongFront(u,v)
  if(d<0||v<0||e<0){
   if(d>=0||d< -2.62||t< -1.75||t>39.2||h>1.4||h< -.4)return
   // 正面の通り。北の自立壁より先は既存の盛り上がりの端なので通さない。
   if(t<16.3){
    if(d< -1.8)return false
    if(d> -.2&&!within(t,foyer))return false
    return FL*min(1,max(0,1+d/.9))
   }
   if(t>33.2&&d< -1.6)return false
   if(d< -APRON)return
   if(d> -.2&&!within(t,store,.2)&&!within(t,gate,.2))return false
   if(t>38.5&&d< -.24)return false
   return apronLevel(t)
  }
  if(d<.24&&within(t,foyer)&&abs(h-FL)<.5)return edgeDistance(partition,u,v)<body?false:FL
  // 展示室・廊下
  if(h<2){
   if(within(t,gate,.2)&&d<.6&&abs(h-EXIT)<.5)return EXIT
   const n=t>store[0]&&t<store[1]&&d<2.6&&abs(h-SHOP)<.5
   if(n&&inside(shop,u,v)&&edgeDistance(shop,u,v,true)>.2){
    // 奥の棚と台の前まで。
    const a=shop[7],b=shop[8],L=hypot(b[0]-a[0],b[1]-a[1])
    return abs((u-a[0])*(b[1]-a[1])-(v-a[1])*(b[0]-a[0]))/L<.66?false:SHOP
   }
   if(d<.2&&within(t,store,.2)&&abs(h-SHOP)<.5)return edgeDistance(shop,u,v,true)<.2?false:SHOP
  }
  const r=hypot(u-HUB[0],v-HUB[1]),a=Math.atan2(v-HUB[1],u-HUB[0])*180/PI
  if(r<SCREEN+.12&&(h>2.4||r<WALL_OUT+.22)){
   const y=drum(r,a,h,s)
   if(y!==false||r<WALL_OUT+.22||h<=2.4)return y
   return false
  }
  if(abs(h-FL)<.5&&inside(hall,u,v)){
   if(edgeDistance(hall,u,v,true)<body||inside(partition,u,v)||edgeDistance(partition,u,v)<body)return false
   for(const [a,b] of plinths){
    const p=u-a,q=v-b
    if(abs(p*F[0]+q*F[1])<PLINTH/2+.2&&abs(p*F[1]-q*F[0])<PLINTH/2+.2)return false
   }
   return FL
  }
  // 坂。両側の手すりの内側だけを歩く。
  const m=.2
  if(v<RAMP[1]&&v>RAMP[0]&&d>RAMP[0]&&e>RAMP[0]&&(e>RAMP[1]||u>39)){
   const y=southLevel(u)
   if(abs(y-h)<.5)return v<RAMP[0]+m||v>RAMP[1]-m&&u>5.2-.4&&e>RAMP[1]-m||d<RAMP[0]+m||e<RAMP[0]+m?false:y
  }
  if(e<RAMP[1]&&e>RAMP[0]-.05&&v>RAMP[0]){
   const y=eastLevel(alongEast(u,v))
   if(abs(y-h)<.5)return e<RAMP[0]+m||e>RAMP[1]-m&&v>RAMP[1]-m||v<RAMP[0]+m||d<RAMP[0]&&!within(t,gate,.2)?false:y
  }
  if(d>RAMP[0]&&(v>PARAPET&&e>PARAPET||v>=RAMP[1]&&u<5.2)){
   const y=terraceLevel(u,v)
   if(abs(y-h)>.5)return false
   if(d<RAMP[0]+m||e<PARAPET+m||v<PARAPET+m&&u>5.2-m)return false
   if(u>stair[0]-m&&u<stair[1]+m&&v>stair[2]-m&&v<stair[3]+m)return false
   if(u>33&&v<6&&[lift,closet].some(q=>inside(q,u,v)||edgeDistance(q,u,v)<m+.06))return false
   if(post(u,v)||stools.some(([a,b,w,q])=>hypot(u-a,v-b)<max(w,q)+.16))return false
   return y
  }
  return false
 }
}
