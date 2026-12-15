// EARTH TABLE E棟、搬入面のみ。平面と立面は協会の営業参加募集資料10–11頁。
// PLATEAU 06OC95883C・06OC95884Cの反射位置を既存外壁の座標へ合わせた。
// 各列は左端、右端、前端。描画と歩行で同じ輪郭を参照する。
import * as T from './lib/three.module.min.js'
const deep=[[-2.12,-.94,1.004],[5.06,6.24,1.006],[13.18,15.73,1.004],[21.9,23.06,.997]]
const low=[[-9.09,-8.15,.50],[-7.84,-6.92,.50],[27.91,28.89,.50],[29.19,30.41,.50]]
const stack=[[.59,1.49,.435],[11.98,12.98,.748],[19.48,20.51,.92],[20.81,21.73,.91]]
const pipes=[-4.99,9.41,23.82]
const floor=[...low,...deep,...stack,[7.41,8.16,.25],[18.42,19.3,.625],[-11.84,-11.4,.32],...pipes.map(x=>[x-.074,x+.074,.256])]
export function earthBlocked(x,z){
 const X=x+72.91958548,Z=z+74.16127922
 if(Math.abs(X)>15||Math.abs(Z)>33)return false
 const u=.30768806*X+.95148729*Z,d=-.95148729*X+.30768806*Z
 if(u> -11.91&&u< -6.75&&d>1.24&&d<7.10)return true
 if(d<-.1||d>1.32||u< -12.2||u>30.75)return false
 for(const [l,r,p] of floor)if(u>l-.21&&u<r+.21&&d<p+.235)return true
 return false
}
// 6区間で測った120 mmごとの代表断面。額縁の内側に外板を残さない。
function folds(pieces,gaps,b){
 const lo=-12.47,hi=31.48
 const cut=new Set([lo,hi,...gaps.flatMap(a=>a.slice(0,2))])
 for(let i=-105;i<263;i++)for(const p of [.01,.03,.05,.07,.09,.11]){
  const x=.12*i+p
  if(x>lo&&x<hi)cut.add(x)
 }
 const cols=[...cut].sort((a,b)=>a-b),v=[]
 const level=x=>{
  const q=(x/.02+1200-.5)%6,i=Math.floor(q),k=q-i,f=[.001,-.003,-.004,0,.002,.002]
  return f[i]*(1-k)+f[(i+1)%6]*k
 }
 for(let i=1;i<cols.length;i++){
  const a=cols[i-1],r=cols[i],z=level(a),d=level(r)
  let y=b
  function run(t){
   if(t>y&&r-a>1e-6)v.push(a,y,z,r,y,d,r,t,d,a,y,z,r,t,d,a,t,z)
  }
  for(const [l,h,m,n] of gaps)if(l<r&&h>a){run(m);y=n}
  run(3.539)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.computeVertexNormals()
 pieces(9,g)(0,0,0,1,1,1,0x626768)
}
// 軒先で測れた250 mmの山。既存の屋根の奥や店舗側には延ばさない。
function edge(pieces){
 const p=[]
 function quad(a,b,c,d){p.push(...a,...b,...c,...a,...c,...d)}
 for(let i=-49;i<=125;i++){
  const x=i*.25+.027
  const f=[[-.106,3.844],[-.036,3.961],[.039,3.961],[.11,3.844]]
  const at=(j,d)=>[x+f[j][0],f[j][1]-.041*d,d]
  for(let j=0;j<3;j++)quad(at(j,.483),at(j+1,.483),at(j+1,0),at(j,0))
  quad(at(0,.483),at(3,.483),at(2,.483),at(1,.483))
  quad(at(0,0),at(1,0),at(2,0),at(3,0))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 pieces(10,g)(0,0,0,1,1,1,0x858481)
}
export function earthService({b,holes,box,metal,pieces,ports,bay}){
 const plate=pieces(9),frame=0x6c7070
 const panel=(a,r,l,h,z,d,c)=>box(a,r,l,h,z,d,c,plate)
 const bar=(a,r,l,h,z,d,c=frame)=>box(a,r,l,h,z,d,c,metal)
 const doors=[-6.35,-3.65,3.55,10.76,17.96,25.374]
 for(const x of doors){
  const last=x===25.374,l=x-.6,r=last?25.975:x+.6
  holes.push([l,r,b,2.124])
  panel(l+.049,r-.049,b,2.077,-.043,.001,0x454649)
  for(const a of [l,r-.049])bar(a,a+.049,b,2.124,-.053,.016,0x585c5e)
  bar(l+.049,r-.049,2.077,2.124,-.053,.016,0x585c5e)
  // 右端は元の測量モデルに天板、底、側面が残る。先端の小口だけを閉じる。
  if(!last)panel(x-.784,x+.784,2.124,2.193,-.006,1.092,0x676968)
  const p=last?1.158:1.092
  bar(x-(last?.792:.784),x+(last?.792:.784),2.124,last?2.174:2.193,p,p+.016,0x989895)
 }
 // 直上の浅いくぼみはガラスとして扱わない。
 for(const x of doors){
  const l=x-.86,r=x+.86
  holes.push([l,r,2.396,2.98])
  panel(l+.037,r-.037,2.433,2.943,-.101,-.078,0x585b59)
  for(const k of [l,r-.037])bar(k,k+.037,2.396,2.98,-.101,.009)
  for(const y of [2.396,2.943])bar(l+.037,r-.037,y,y+.037,-.101,.009)
 }
 for(const l of [-11.4,-2.14,5.06,12.26,19.46,26.66]){
  bay(l,l+3.70,2.8,3.26,.053,-.099,0x383d3e,0x676969)
 }
 folds(pieces,holes,b)
 holes.push([-12.47,31.48,b-.004,3.539])
 edge(pieces)
 const tube=pieces(10,new T.CylinderGeometry(.5,.5,1,14))
 for(const x of pipes){
  tube(x,(b+3.539)/2,.18,.148,3.539-b,.148,0x777979)
  bar(x-.097,x+.097,3.32,3.539,-.008,.27)
 }
 panel(-11.84,-11.4,b,3.16,-.007,.315,0x707579)
 bar(-11.93,-11.32,3.16,3.53,-.009,.422,0x888a86)
 // 独立した囲いと台座。上半分の横材は両側の反射のピークで位置を限定。
 // 下半分の細かい網のピッチは特定できず、外形と中段・上段の横材までとする。
 const L=-11.645,R=-7.017,A=1.49,B=6.846
 const post=(x,z)=>bar(x-.035,x+.035,b,1.781,z-.035,z+.035,0x454944)
 const rails=[[.768,.026],[.92,.009],[1.04,.009],[1.16,.009],[1.28,.009],[1.40,.009],[1.52,.009],[1.64,.009],[1.76,.018]]
 const screen=(x,X,z,Z)=>{
  panel(x,X,b,1.766,z,Z,0x505452)
  for(const [t,r]of rails)bar(x,X,t-r,t+r,z-.013,Z+.013,0x464a47)
 }
 for(const z of [A,B]){
  for(const x of [L,-10.34,-8.35,R])post(x,z)
  screen(L+.015,R-.015,z-.016,z+.016)
 }
 for(const x of [L,R]){
  for(const z of x===L?[3.16,5.16]:[2.59,3.67,4.51,5.71])post(x,z)
  panel(x-.016,x+.016,b,1.766,A+.015,B-.015,0x505452)
  for(const [t,r]of rails)bar(x-.029,x+.029,t-r,t+r,A+.015,B-.015,0x464a47)
 }
 panel(-10.77,-7.91,b,.52,2.48,5.87,0x797972)
 panel(-10.39,-8.29,.52,2.594,2.58,5.75,0x848582)
 // 端部の高低差。底を水平に置き、天板だけを点群で読めた側勾配に合わせる。
 const top=new T.Shape()
 top.moveTo(-10.49,2.594);top.lineTo(-8.19,2.594);top.lineTo(-8.19,2.744);top.lineTo(-10.49,2.835);top.closePath()
 pieces(10,new T.ExtrudeGeometry(top,{depth:3.194,bevelEnabled:false}))(0,0,2.568,1,1,1,0x888986)
 for(const [l,r,d] of low){
  panel(l,r,b,1.627,.012,d,0x888b88)
  bar(l-.01,r+.01,1.627,1.689,.008,d+.021,0xa1a099)
 }
 for(const [l,r,d]of deep){
  panel(l,r,b,1.874,.014,d,0x888b8a)
  panel(l,r,1.874,2.153,.014,d+.054,0x878986)
  for(const x of [l,r-.043])bar(x,x+.043,b,1.874,d,d+.05,0x8b8b86)
  bar(l-.01,r+.01,2.153,2.207,.012,d+.072,0xa4a4a1)
 }
 panel(7.41,8.16,.335,1.435,-.006,.25,0xa4a3a0)
 panel(18.42,19.3,b,.774,.042,.625,0x949593)
 for(const [i,[l,r,d]]of stack.entries()){
  const base=i<2?.094:.136,mid=[.78,1.29,1.335,1.133][i],top=[1.457,2.567,2.794,2.793][i]
  const gap=i<2?mid+.052:2.064,back=i===0?.045:i===1?.164:.475,
        high=[.435,.695,.882,.907][i]
  panel(l,r,base,mid,back,d,0x888b87)
  panel(l,r,gap,top,back,high,0x91928e)
  bar(l,r,mid,gap>1.5?mid+.044:gap,back-.011,d+.022,0x7c7d79)
  for(const x of [l,r-.054])bar(x,x+.054,b,base,back,d,0x717575)
 }
 // 右側2列に共通の横梁と支柱。上段と下段の間は開放。
 for(const x of [19.34,20.596,21.8])for(const z of [.394,.915])bar(x,x+.066,b,2.005,z,z+.066)
 bar(19.32,21.88,2.005,2.064,.377,.99,0x747572)
 ports([[.93,.435,.49,[.461,1.107]],[12.387,.748,.797,[.711]],[12.395,.695,.787,[1.934]],[19.862,.882,.553,[2.434]],[21.179,.907,.566,[2.433]]])
}
