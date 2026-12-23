// W04 飯田グループ×大阪公立大学共同出展館　館内の平面と歩行。
// 平面座標 [x,y] は公式平面図 map.jpg の右・下。原点は都市模型（24×15m）の中心、単位 m。
// 図は外皮の外形へ150度回して重ね、17.31px/m。模型の長径から求めた17.67px/mとの差は約2%。
// 高さ h は1階の床から。16K画面（0.9mmピッチ、13.82×3.89m）で写真の画角を求め、柱と階段を照合した。
export const O=[-169.1306,-333.0844],AX=[-.51314,.85831],AY=[-.85831,-.51314],F=.779
export const world=(x,h,y)=>[O[0]+x*AX[0]+y*AY[0],F+h,O[1]+x*AX[1]+y*AY[1]]
export const plan=(X,Z)=>{const a=X-O[0],b=Z-O[1];return [a*AX[0]+b*AX[1],a*AY[0]+b*AY[1]]}
export const RISE=.14          // 1階の写真の踏面16本から蹴上14cm、踏面約37cm
export const UP=32*RISE        // 2階の床 4.48m。写真2枚からは4.51m

// 既設の入口建具の線。0が庇側の左端、12.01が右端。e は間口、n は館内向き。
export const door={o:[-7.57,-17.86],e:[-.9893,.1457],n:[.1457,.9893],len:12.01,back:3.481,out:3.003,in:7.807}
export const atDoor=(u,v)=>[door.o[0]+door.e[0]*u+door.n[0]*v,door.o[1]+door.e[1]*u+door.n[1]*v]

export const outer=[[-7.06,-14.42],[-7.06,-15.6],[-3.6,-15.9],[.5,-15.9],[5.6,-15.4],[18.4,-8.3],[21.5,-9.1],[23.2,-9.1],[25.5,-5.6],[26.5,0],[25.5,6],[20.3,10],[15,12.9],[13.3,13.6],[7.6,14.9],[-.5,15.9],[-9.7,15.2],[-18.7,12.5],[-20.8,11],[-22.3,6.8],[-25.9,3.6],[-25.8,-3.3],[-23.6,-8.2],[-19.8,-12.5],[-18.94,-12.67]]
// 階段に沿う弧状の壁。平面図で ENTRANCE の角から EXIT の奥まで続く太い線。
export const spine=[[-14.7,-7.05],[-12.9,-9.0],[-10.9,-10.5],[-8.6,-11.6],[-6.2,-12.25],[-5.0,-12.4]]
export const porch=[[-18.94,-12.67],[-18.1,-10.8],[-16.5,-9.2],[-14.5,-11],[-13.2,-9.6],[-10.9,-11.4],[-7.1,-12.75],[-5.4,-13.1],[-5.4,-15.7],[-7.06,-15.6],[-7.06,-14.42]]
// 2階の縁。階段の上から西側で模型の縁の上へ張り出し、2階の写真の角（x=-12.45）を経て南側の客席の端まで続く。
export const brink=[[-11.2,-6.15],[-12.5,-6.08],[-12.42,-5.38],[-11.7,-4.85],[-11.05,-3.2],[-10.75,-1.5],[-10.75,.2],[-11.1,1.7],[-11.6,2.9],[-12.45,4.1],[-11.7,5.04],[-9.9,6.35],[-8.3,7.2],[-6.6,8.1],[-4.6,9.1],[-2.6,9.85],[-.8,10.2],[1.0,10.25]]
export const upperBack=[[1.0,15.65],[-.5,15.9],[-9.7,15.2],[-18.7,12.5],[-19.7,11],[-18.6,6.6],[-18.6,2],[-17.6,-1.4],[-14.9,-2.6],[-14.9,-7.05],[-13.0,-8.86]]
export const upper=[...brink,...upperBack]

// 階段。下は東から西へ、踊り場の先は模型に沿って曲がる。左端・右端は上る向き。
// 1階の写真で、足元の左が x=.3、階段下の両開き戸が x=-9.7〜-8.1、上端の左が x=-11.2 付近に写る。
const curve=(p,n=16)=>p.slice(1).flatMap((b,i)=>{const a=p[i],z=p[Math.max(0,i-1)],c=p[Math.min(p.length-1,i+2)];return Array.from({length:n},(_,k)=>{const t=(k+1)/n;return [0,1].map(j=>.5*(2*a[j]+(b[j]-z[j])*t+(2*z[j]-5*a[j]+4*b[j]-c[j])*t*t+(3*a[j]-z[j]-3*b[j]+c[j])*t*t*t))})}).reduce((l,q)=>(l.push(q),l),[p[0]])
const walk=p=>{const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return t=>{const s=t*d[d.length-1];let i=1;while(i<p.length-1&&d[i]<s)i++;const k=(s-d[i-1])/(d[i]-d[i-1]);return [p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k]}}
const L=walk(curve([[.3,-9.87],[-2.4,-9.75],[-5.1,-9.25],[-8.1,-7.96],[-9.7,-7.05],[-11.2,-6.15]])),R=walk(curve([[0,-12.14],[-2.6,-12.2],[-5.1,-12.2],[-7.4,-11.7],[-10.3,-10.56],[-12.9,-8.72]]))
// steps[i] は踏面の前縁 [左,右]。高さは (i+1)*RISE。最後の縁は2階の床。low 段目が踊り場。
export const low=15,flight=13
export const steps=Array.from({length:32},(_,i)=>{const t=(i+(i>=low?2.6:0))/(31+2.6);return [L(t),R(t)]})
// 柱11本。設計者写真2枚の画素位置から撮影位置と同時に求めた。写真上の横のずれは2枚とも5px以内（幅約2350px）。
export const columns=[[11.26,6.25],[5.78,9.15],[-.89,9.81],[-7.09,8.61],[-13.4,5.8],[-14.77,-.19],[-12.13,-5.69],[1.42,-9.45],[7.91,-8.19],[14.3,-5.2],[14.66,.92]]
export const table=[12,7.5],belt=[12.95,8.45]
export const elevator={x:[-17.3,-14.9],y:[-4.2,-2.65]}
export const prologue={south:-2.6,door:[-24.5,-22.6],screen:[-22.2,-17.6]}

// ウエルネス・スマートハウス。s は正面の左から、t は奥行き。
export const house={o:[17.9,-4.2],a:[-.16126,.98691],b:[.98691,.16126],len:12.4}
export const inHouse=(s,t)=>[house.o[0]+house.a[0]*s+house.b[0]*t,house.o[1]+house.a[1]*s+house.b[1]*t]
export const rooms=[
  // 外周と間仕切り [s0,t0,s1,t1]。開口は区間を分けて残す。
  [0,0,.65,0],[.65,0,2.55,0,'窓'],[2.55,0,3.45,0],[4.85,0,5.3,0],[5.3,0,8,0,'窓'],[8,0,8.95,0],[8.95,0,11.2,0,'窓'],[11.2,0,12.4,0],
  [0,0,0,6.4],[0,6.4,8.7,6.4],[8.7,4,8.7,6.4],[8.7,4,12.4,4],[12.4,0,12.4,4],
  [3.3,0,3.3,1.7],[3.3,2.8,3.3,4.55],[3.3,5.65,3.3,6.4],[0,3.7,3.3,3.7],
  [5.1,0,5.1,2.2],[5.1,3.4,5.1,6.4],[8.7,0,8.7,1.9],[8.7,3,8.7,4]
]
export const stands=[[11.5,9.62,-.35],[7.79,11.37,-.18],[3.3,11.68,-.05]]
export const seats=[]
for(const [x,y,a] of [[-.1,11.6,.05],[-2.6,11.5,.03],[-5.3,11.2,-.08],[-8,10.5,-.2],[-10.7,9.4,-.4],[-13.1,7.7,-.7],[-.2,14.25,.05],[-3.3,14.2,.03],[-6.8,13.95,-.08],[-10.2,13.3,-.2],[-13.7,12.0,-.3],[-16.4,9.5,-.55]])seats.push([x,y,a])

// 什器 [x,y,幅,奥行,角度]。描画と通行の両方で同じ表を使う。
export const cases=[[-3.7,-15.35,1.5,.62,0],[-1.9,-15.35,1.5,.62,0],[-.1,-15.35,1.5,.62,0],[4.42,-13.88,1.3,.62,.3],[7.11,-13.6,1.3,.62,.5]]
export const lab={table:[-18.3,4.9,5.4,2.3,3.7616],plinths:[[-21.15,8.55,.62,.62,1.24],[-20.75,9.35,.78,.78,1.24],[-20.4,10.2,.62,.62,1.24]]}
export const boxes=[
  ...cases,...lab.plinths,lab.table,
  ...stands.map(([x,y,a])=>[x,y,2.3,.86,a]),
  [-16.1,-3.42,2.4,1.55,0],[15.0,11.0,1.3,.5,-.62],[-2.6,-13.35,.7,.45,0]
]

const pin=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
const gap=(s,x,y)=>{const [a,b,c,d]=s,u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));return Math.hypot(x-a-t*u,y-b-t*v)}
const chain=(p,close)=>p.slice(0,close?p.length:-1).map((a,i)=>[...a,...p[(i+1)%p.length]])
const around=(r,x,y,m)=>{const c=Math.cos(r[4]),s=Math.sin(r[4]),a=x-r[0],b=y-r[1];return Math.abs(a*c+b*s)<r[2]/2+m&&Math.abs(b*c-a*s)<r[3]/2+m}

// 1階の壁。入口 (-18.1,-10.8)-(-16.5,-9.2)、出口 x=-5.4、プロローグの出口だけを開ける。
const shell=chain(outer,true).filter(([a,,c])=>!(a===-18.94&&c===-7.06))
export const back=[[0,door.out-.62],[door.out+.62,door.in-.62],[door.in+.62,door.len]].map(([a,b])=>[...atDoor(a,door.back),...atDoor(b,door.back)])
export const inner1=[
  ...back,
  [-18.94,-12.67,-18.1,-10.8],[-18.1,-10.8,-17.85,-10.55],[-16.75,-9.45,-16.5,-9.2],
  [-16.5,-9.2,-14.5,-11],[-14.5,-11,-13.2,-9.6],[-13.2,-9.6,-10.9,-11.4],[-10.9,-11.4,-7.1,-12.75],[-7.1,-12.75,-5.4,-13.1],
  [-5.4,-13.1,-5.4,-13.55],[-5.4,-15.25,-5.4,-15.8],
  [-16.5,-9.2,-14.9,-7.2],...chain(spine),[-5.0,-12.4,-3.8,-13.05],[-5.4,-13.1,-3.8,-13.05],[-3.8,-13.05,-2.0,-12.95],
  [-14.9,-7.1,-14.9,-2.6],[-14.9,-2.6,prologue.door[1],-2.6],[prologue.door[0],-2.6,-25.8,-2.6]
]
// 開いたガラス戸。端の柱から直角に出る。
export const leaves=[[-17.85,-10.55,-17.341,-11.059],[-16.75,-9.45,-16.241,-9.959],[-5.4,-13.55,-4.68,-13.55],[-5.4,-15.25,-4.68,-15.25]]
const walls1=[...shell,...inner1]
export const walls2=chain(upperBack)
const houseWalls=rooms.map(([s,t,u,v])=>[...inHouse(s,t),...inHouse(u,v)])
// 室内の家具 [s,t,幅,奥行]
export const fittings={bed:[1.05,1.75,1.75,2.05],vanity:[1.15,6.02,1.3,.55],toilet:[2.5,5.95,.45,.7],island:[6.9,3.35,2.4,.8],range:[6.9,6.02,3.2,.66],dining:[6.65,1.2,1.5,.8],lounge:[9.9,1.15,.75,1.5],rack:[10.6,3.68,2.2,.4]}
const furniture=Object.values(fittings).map(([s,t,w,d])=>[...inHouse(s,t),w,d,Math.atan2(house.a[1],house.a[0])])
const houseBack=[[0,0],[12.4,0],[12.4,4],[8.7,4],[8.7,6.4],[0,6.4]].map(p=>inHouse(...p))

const treads=steps.map(([l,r],i)=>{const n=steps[i+1]||flightEnd();return {q:[l,r,n[1],n[0]],h:(i+1)*RISE}})
function flightEnd(){const [l,r]=steps[31],[a,b]=steps[30];return [[l[0]*2-a[0],l[1]*2-a[1]],[r[0]*2-b[0],r[1]*2-b[1]]]}
const stairZone=[...steps.map(s=>s[0]),...steps.map(s=>s[1]).reverse()]
function stairAt(x,y){
  if(x>.6||x< -13.6||y>-5.6||y< -12.6)return
  for(const t of treads)if(pin(t.q,x,y))return t.h
}
const inset=.23
// 目高から階を選ぶ。範囲外は undefined、壁・什器・手すりの先は false。
export function access(X,Z,eye){
  if(X< -198||X> -138||Z< -368||Z> -298)return
  const [x,y]=plan(X,Z),h=eye-1.67-F
  // 既設の建具2か所。入口は右、出口は左。
  const dx=x-door.o[0],dy=y-door.o[1],u=dx*door.e[0]+dy*door.e[1],v=dx*door.n[0]+dy*door.n[1]
  // 既存の坂から扉までの接続。アーチの低い袖と開放した扉・取っ手に当たらない範囲を通す。
  if(v>-1.96&&v<door.back+.35){
    const w=Math.min(Math.abs(u-door.out),Math.abs(u-door.in))
    if(v<1.72&&Math.abs(u-(door.in+door.out)*.5)<3.42)return v<0?.768:F
    if(w<.36)return v<0?.768:F
    if(v>-.05&&u>-.3&&u<door.len+.3)return false
    if(v<=.3)return
  }
  if(!pin(outer,x,y))return
  if(h>UP-.7){
    const s=stairAt(x,y)
    if(s!==undefined&&Math.abs(s-h)<.5&&clearStair(x,y))return F+s
    if(!pin(upper,x,y))return false
    for(const w of walls2)if(gap(w,x,y)<inset)return false
    for(const w of chain(brink))if(gap(w,x,y)<inset+.05)return false
    if(gap([...brink[brink.length-1],...upperBack[0]],x,y)<inset+.05)return false
    for(const [a,b] of columns)if((x-a)**2+(y-b)**2<.23)return false
    for(const [a,b,r] of seats)if(around([a,b,1.2,1.7,r],x,y,.17))return false
    return F+UP
  }
  const s=stairAt(x,y)
  if(s!==undefined){
    if(Math.abs(s-h)<.5&&clearStair(x,y))return F+s
    return false
  }
  if(h>.5)return false
  if(h< -.4)return
  if((x/belt[0])**2+(y/belt[1])**2<1.02)return false
  for(const [a,b] of columns)if((x-a)**2+(y-b)**2<.23)return false
  for(const w of walls1)if(gap(w,x,y)<inset)return false
  for(const w of leaves)if(gap(w,x,y)<.2)return false
  for(const b of boxes)if(around(b,x,y,.2))return false
  if(x>14&&pin(houseBack,x,y)||x>14&&houseWalls.some(w=>gap(w,x,y)<.17)){
    for(const w of houseWalls)if(gap(w,x,y)<.17)return false
    for(const b of furniture)if(around(b,x,y,.12))return false
  }
  // 階段の側面の手すり
  if(x<1&&x> -14&&y< -5.6)for(let i=1;i<steps.length;i++)for(const k of i<low?[0,1]:[0])if(gap([...steps[i-1][k],...steps[i][k]],x,y)<.17)return false
  return F
}
function clearStair(x,y){
  for(let i=1;i<steps.length;i++)for(const k of [0,1])if(gap([...steps[i-1][k],...steps[i][k]],x,y)<.2)return false
  return true
}
export {pin,gap,chain,stairZone}
