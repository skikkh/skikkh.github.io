// L02 フューチャーライフエクスペリエンス。平面・屋根面・開口・通行。
// 座標は wind-forms.js の a（広場から奥へ）と b（通りを南西へ）。単位 m、角度は度。
// D1・D2の壁は会場点群の弧（curve-unit.js、半径4.940）、FLEステージは village-court.js の実測弧。
// D3〜D6はNEDO仕様書8頁の展示棟図を同じ弧に合わせた。B・A・Cは会場案内図の円で、±0.5m程度の誤差がある。
import {along} from './wind-forms.js'
const R=Math.PI/180
export const pond=[8.8,63.12],ringOut=14.85,ringIn=11.92
// 屋根: 中心高、棟方向の勾配、棟から離れる勾配（負は谷）、棟の向き、棟のずれ。既存の屋根面への当てはめ。
export const lobes={
 D1:{c:[25.594,48.31],r:4.94,roof:[7.117,-.1304,.2692,138.5,-.20],over:6.16},
 D3:{c:[19.21,41.80],r:5.30,roof:[8.217,-.1276,.2936,117.4,.11],over:6.63},
 D5:{c:[18.12,49.52],r:3.93,roof:[4.057,-.2215,-.1845,131.6,-.19],over:4.75,cut:true,low:true,out:['D1','D3']},
 B1:{c:[25.44,67.05],r:4.72,roof:[6.856,-.1356,.2999,192.4,-.03],over:5.4,cut:true},
 B2:{c:[24.65,60.24],r:4.35,roof:[4.124,-.1588,-.1277,167.8,-.63],over:5.5,cut:true,low:true,out:['B1']},
 A1:{c:[24.99,79.80],r:5.30,roof:[8.112,.1193,.2876,44,-.19],over:5.9},
 A3:{c:[17.79,81.45],r:4.78,roof:[6.510,.1198,.3121,62.8,.31],over:6.2,out:['A1']},
 A5:{c:[19.59,75.04],r:3.71,roof:[3.998,.1832,-.1560,51.1,.93],over:4.75,cut:true,low:true,out:['A1','A3']},
 // 152の屋根は village-court.js が広場側へ寄せる。rootは寄せる前の屋根面の中心、eaveは寄せた後の縁の円。
 C:{c:[5.95,46.25],r:3.30,root:[5.30,46.60],roof:[4.364,-.1942,.0980,149.8,2.58],over:4.9,eave:[4.44,46.93,5.09],cut:true,low:true,out:['F']},
 F:{c:[1.43,51.544],r:5.437,root:[1.43,51.544],roof:[6.337,-.1317,.2885,57.5,.80],over:6.3}
}
export function origin(l,a,b){
 if(!l.root)return [a-l.c[0],b-l.c[1]]
 let x=a,y=b
 for(let i=0;i<8;i++){const t=Math.max(0,Math.min(1,(10-x)/5,(y-38)/3,(85.7-y)/6));x=a-.651*t;y=b+.952*t}
 return [x-l.root[0],y-l.root[1]]
}
export const thick=.30
// FLEステージの広場側。village-court.js の実測したガラス扉（4枚、弦に沿う）をそのまま使い、中央の2枚を開ける。
// f は弦に沿う割合、d は広場側を正とする離れ。
export const street={p:[-2.76,54.86],q:[.032,56.23],open:[.25,.75],top:2.23}
const chord=Math.hypot(street.q[0]-street.p[0],street.q[1]-street.p[1]),cx=(street.q[0]-street.p[0])/chord,cy=(street.q[1]-street.p[1])/chord
export const streetPoint=(f,d=0)=>[street.p[0]+cx*f*chord-cy*d,street.p[1]+cy*f*chord+cx*d]
export const streetAt=(a,b)=>{const x=a-street.p[0],y=b-street.p[1];return [(x*cx+y*cy)/chord,y*cx-x*cy]}
// 広場側の扉と池側の扉の間は、既存の蛇籠の線（中心から約5.0m）の内側に壁がある。
export const inset=[79.5,106.6]
export const wallR=(key,deg)=>key==='F'&&deg>inset[0]&&deg<inset[1]?5.06:lobes[key].r
// D1・D3・D5が接する柱（NEDO仕様書の展示棟図）。
export const post=[20.88,46.84]
export const polar=(c,r,deg)=>[c[0]+r*Math.cos(deg*R),c[1]+r*Math.sin(deg*R)]
export const angle=(c,p)=>((Math.atan2(p[1]-c[1],p[0]-c[0])/R)%360+360)%360
export const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
export const ring=(a,b)=>Math.hypot(a-pond[0],b-pond[1])
export function roofAt(l,a,b){
 const [y,g,k,deg,off]=l.roof,[u,v]=origin(l,a,b),c=Math.cos(deg*R),s=Math.sin(deg*R)
 return y+g*(u*c+v*s)-k*Math.abs(v*c-u*s-off)
}
// 白い内壁の天端は棟方向だけに傾き、屋根との間が波板の採光帯になる（KOMPAS竣工写真27・28・40）。
export function wallTop(l,a,b){
 const [y,g,k,deg]=l.roof,[u,v]=origin(l,a,b),s=u*Math.cos(deg*R)+v*Math.sin(deg*R)
 const top=k>.15?y+g*s-k*.93*l.r-.12:y+g*s-.62
 return Math.min(top,roofAt(l,a,b)-.24)
}
// 壁の抜け。[棟, 始角, 終角, 下端の高さ]。下端0は壁を立てない。
export const head=2.6
export const gaps=[
 ['D1',177,197.3,head,'open'],['D1',197.3,253.9,head,'open'],
 ['D3',40.8,69.4,head,'open'],['D3',74,85.5,head,'open'],
 ['D3',4,17,2.12,'service'],
 ['A1',207,226,head,'open'],
 ['A3',220,254,head,'glass'],
 ['F',35.5,79.5,2.72,'glass'],['F',334,367,2.6,'glass'],['F',106.6,142,0,'plaza']
]
// 他棟の内側に入って消える弧。[棟, 相手]
export const absent=[['D5','D1'],['D5','D3'],['B2','B1'],['A3','A1'],['A5','A1'],['A5','A3'],['C','F']]
const between=(d,lo,hi)=>{const x=((d-lo)%360+360)%360;return x<=hi-lo}
export const gapAt=(key,deg)=>gaps.find(([k,lo,hi])=>k===key&&between(deg,lo,hi))
export function wallState(key,deg){
 const l=lobes[key],p=polar(l.c,wallR(key,deg)-thick/2,deg)
 if(key==='D5'&&deg>296&&deg<338)return null
 for(const [k,m] of absent)if(k===key&&dist(p,lobes[m].c)<lobes[m].r-.17)return null
 if(l.cut&&ring(...p)<ringOut)return 'skirt'
 const gap=gapAt(key,deg)
 return gap?gap[4]:'wall'
}
// 環状通路の外周線に沿うガラス面。扉の中心は池から見た角度、halfは有効開口の半分（度）。
export const fronts={
 D5:{door:-59.7,half:3.7},B2:{door:-10.6,half:3.4},B1:{door:14.6,half:3.7},A5:{door:55.9,half:3.4},C:{door:null,half:3.4}
}
for(const [key,f] of Object.entries(fronts)){
 // 棟の円と外周線の二交点の間。
 const l=lobes[key],d=dist(l.c,pond),mid=Math.atan2(l.c[1]-pond[1],l.c[0]-pond[0])/R
 const q=l.r-thick/2,span=Math.acos((d*d+ringOut*ringOut-q*q)/(2*d*ringOut))/R
 f.from=mid-span;f.to=mid+span
 for(const [k,m] of absent)if(k===key){
  const o=lobes[m],inside=x=>dist(polar(pond,ringOut,x),o.c)<o.r-thick/2
  while(inside(f.from)&&f.from<f.to)f.from+=.05
  while(inside(f.to)&&f.to>f.from)f.to-=.05
 }
 f.door??=(f.from+f.to)/2
}
// 垂れ下がる蛇籠の下端。外壁につながる側だけ地面近くまで下り、隣の棟に接する側は上がったまま
//（D棟は2025/9/15写真9785、C棟は同年6月公開の動画15分20秒）。
const drop={D5:[0,1],B1:[1,0],B2:[0,1],A5:[0,1],C:[1,0]}
export function skirtEnds(key){
 const l=lobes[key],list=[]
 let start=null
 for(let i=0;i<=1440;i++){
  const d=i*.25,on=wallState(key,d)==='skirt'
  if(on&&start===null)start=d
  if(!on&&start!==null){list.push([start,d]);start=null}
 }
 if(start!==null)list.push([start,360])
 if(list.length>1&&list[0][0]===0&&list.at(-1)[1]===360){const e=list.shift();list.at(-1)[1]=360+e[1]}
 return list
}
const skirts=Object.fromEntries(Object.keys(fronts).map(k=>[k,skirtEnds(k)]))
export function skirtBottom(key,deg){
 for(const [lo,hi] of skirts[key]){
  if(!between(deg,lo,hi))continue
  const x=((deg-lo)%360+360)%360,[s,e]=drop[key],edge=Math.min(s?x:99,e?hi-lo-x:99)*R*lobes[key].r
  return Math.min(2.56,.72+1.12*edge)
 }
 return 0
}
// 什器の占有。c:円、b:中心・向き・長さ・奥行、r:円弧の帯。
export const solids=[['c',...post,.16]]
export const block=(...rows)=>solids.push(...rows)
const body=.2
function hitSolid(a,b){
 for(const s of solids){
  if(s[0]==='c'){if((a-s[1])**2+(b-s[2])**2<(s[3]+body)**2)return true}
  else if(s[0]==='b'){
   const c=Math.cos(s[3]*R),n=Math.sin(s[3]*R),u=a-s[1],v=b-s[2]
   if(Math.abs(u*c+v*n)<s[4]/2+body&&Math.abs(v*c-u*n)<s[5]/2+body)return true
  }else{
   const d=Math.hypot(a-s[1],b-s[2])
   if(d>s[3]-body&&d<s[4]+body){
    const extra=body/d/R
    if(between(angle([s[1],s[2]],[a,b]),s[5]-extra,s[6]+extra))return true
   }
  }
 }
 return false
}
// L03の軽い棟。輪郭は既存の屋根の縁。ここは既存の判定に任せる。
const others=[[15.0,58.50,3.62],[16.48,67.38,3.55],[.29,65.7,4.0],[8.10,74.0,5.3]]
const nearOther=(a,b)=>others.some(([x,y,r])=>(a-x)**2+(b-y)**2<r*r)
function doorway(key,deg){
 const l=lobes[key]
 if(key==='A3')return between(deg,237-10,237+10)
 if(key==='F')return between(deg,47.5,67.5)||between(deg,340.7,360.3)
 return true
}
export function levelAt(a,b){
 if(a< -6.5||a>31||b<36||b>87)return
 const rho=ring(a,b)
 let room=null,near=false
 for(const key in lobes){
  const l=lobes[key],d=Math.hypot(a-l.c[0],b-l.c[1])
  if(d>l.over+1.9)continue
  near=true
  const deg=angle(l.c,[a,b]),w=wallR(key,deg)-thick/2
  const state=Math.abs(d-w)<thick/2+body?wallState(key,deg):null
  if(state==='wall'||state==='service')return false
  if(state==='skirt'&&skirtBottom(key,deg)<1.92)return false
  if(state==='glass'&&!doorway(key,deg))return false
  if(state==='open'){
   // 開口の小口。体の幅だけ端から離す。
   const g=gapAt(key,deg),e=body/l.r/R
   if(!gapAt(key,deg-e)&&wallState(key,deg-e)==='wall'||!gapAt(key,deg+e)&&wallState(key,deg+e)==='wall')return false
   if(!g)return false
  }
  if(d<l.r&&(!l.cut||rho>ringOut))room??=key
 }
 if(!near)return
 {
  const [f,d]=streetAt(a,b),e=body/chord
  if(f>-.05&&f<1.05&&d>-.45&&d<.2&&(f<street.open[0]+e||f>street.open[1]-e))return false
 }
 // 外周のガラス面。扉の有効幅だけ通す。
 if(Math.abs(rho-ringOut)<.05+body){
  const deg=angle(pond,[a,b])
  for(const key in fronts){
   const f=fronts[key]
   if(between(deg,f.from-.4,f.to+.4)&&!between(deg,f.door-f.half+.55,f.door+f.half-.55))return false
  }
 }
 if(room)return hitSolid(a,b)?false:0
 if(nearOther(a,b))return
 if(rho<16.4&&rho>7.2&&(a>3.2||b<57.3))return hitSolid(a,b)?false:0
 // 風の広場側、FLEステージの扉前。先は既存の歩道判定へつなぐ。
 const f=lobes.F,q=dist([a,b],f.c)
 if(q<f.r+1.0&&between(angle(f.c,[a,b]),113.5,136.5))return 0
}
export function floor(x,z,eye){
 if(x< -626||x> -574||z< -653||z> -590)return
 if(Number.isFinite(eye)&&Math.abs(eye-1.67)>1.25)return
 const [a,b]=along(x,z)
 return levelAt(a,b)
}

// 中心からdegの向きに部屋が続く長さ。外周線、隣の棟の壁、D1とD3の境で止まる。
export function reach(key,deg,radius,room=true){
 const l=lobes[key],x=Math.cos(deg*R),y=Math.sin(deg*R)
 let t=radius,why=null
 const circle=(o,r)=>{
  const u=l.c[0]-o[0],v=l.c[1]-o[1],b=u*x+v*y,c=u*u+v*v-r*r,d=b*b-c
  if(c<0||d<0||b>0)return Infinity
  return -b-Math.sqrt(d)
 }
 if(room&&l.cut){const s=circle(pond,ringOut);if(s<t){t=s;why='ring'}}
 for(const m of l.out||[]){const s=circle(lobes[m].c,lobes[m].r-.04);if(s<t){t=s;why=m}}
 if(key==='F'){
  // 広場側の扉の弦と、蛇籠の線の内壁で止める。
  const s=x*-cy+y*cx,q=streetAt(...l.c)[1];if(s>.5&&deg>79&&deg<150)t=Math.min(t,(-.1-q)/s)
  if(deg>inset[0]&&deg<inset[1])t=Math.min(t,4.8)
 }
 const mate=key==='D1'?'D3':key==='D3'?'D1':null
 if(mate){
  // 二円の根軸。
  const o=lobes[mate],u=o.c[0]-l.c[0],v=o.c[1]-l.c[1],d=2*(u*x+v*y)
  if(d>0){const s=(u*u+v*v+l.r*l.r-o.r*o.r)/d;if(s<t){t=s;why=mate}}
 }
 return [Math.max(.01,t),why]
}
