// E12。協会催事資料の計画台数、2025年１月の調達仕様図、設計者写真06・07と会期写真による。
// クランプ、ワイヤ、照準、照明の振分けと開演前の機材配置は近似。機種を確定したものではない。
import {centre,deck,lip,monitors,railPosts} from './ray-plan.js'
const black=0x17181b,iron=0x28292b,rim=0x434345,h=deck+.9

// 斜材、小径の配管や安全ワイヤ。端を接合部の中まで延ばす。
function rod(g,a,b,r,t=iron){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=Math.hypot(x,y,z),l=Math.hypot(x,z)
 const c=l?x/l:1,s=l?z/l:0
 const p=(q,u,v)=>[q[0]+r*(s*u-y*c*v/len),q[1]+r*l*v/len,q[2]+r*(-c*u-y*s*v/len)]
 const A=q=>p(q,-1,-.55),B=q=>p(q,1,-.55),C=q=>p(q,0,1)
 g.quad(A(a),A(b),B(b),B(a),t,4)
 g.quad(B(a),B(b),C(b),C(a),t,4)
 g.quad(C(a),C(b),A(b),A(a),t,4)
}
function mount(g,x,y,z,w){
 g.box(x,y-.035,z,w,.076,.106,black,4)
 for(const s of [-1,1]){
  g.box(x+w*s*.43,y,z,.041,.115,.113,rim,4)
  g.box(x+w*s*.43,y-.193,z,.032,.291,.064,iron,4)
 }
}
function head(part,title,list,r,body,moving){
 // レンズ面は初期状態で -v を向く。器具の照準と首振りを行列にまとめる。
 const g=part(title,list)
 const p=(i,z,a=r)=>[a*Math.cos(i*Math.PI/6),a*Math.sin(i*Math.PI/6),z]
 const end=-body*.54
 for(let i=0;i<12;i++){
  g.quad(p(i,end),p(i+1,end),p(i+1,body*.42),p(i,body*.42),i%3?iron:black,4)
  g.quad(p(i,end),p(i+1,end),p(i+1,end,.78*r),p(i,end,.78*r),rim,4)
  g.quad([0,0,end+.012],p(i,end,.78*r),p(i+1,end,.78*r),[0,0,end+.012],0xffe6bf,10)
  g.quad(p(i,body*.42),p(i+1,body*.42),p(i+1,body*.55,.71*r),p(i,body*.55,.71*r),black,4)
  g.quad([0,0,body*.55],p(i,body*.55,.71*r),p(i+1,body*.55,.71*r),[0,0,body*.55],iron,4)
 }
 for(const s of [-1,1])g.box(s*(r+.011),0,0,.036,.087,.092,0x545351,4)
 if(moving)g.box(0,0,body*.314,r*1.77,r*1.74,body*.39,black,4)
 else for(let i=0;i<4;i++)g.box(0,(i-1.5)*.02,body*.555,.107,.009,.017,black)
 g.finish()
}
function equipment(part,g){
 const fixed=[],moving=[],horizon=[]
 // １本のプロセニアムトラス、３本のサス。３本の相対間隔は仕様書 image5 の各芯を基準とした。
 const rails=[[4.85,9.14,24],[1.38,9.66,24],[-1.26,9.66,24],[-3.76,9.66,20]]
 for(const [j,[v,y,w]] of rails.entries()){
  const l=centre-w/2
  for(const side of [-1,1]){
   const z=v+side*.21
   for(const a of [y,y+.39])g.box(centre,a,z,w,.052,.052,iron,4)
   for(let i=0;i<w;i++)rod(g,[l+i,y+.39*(i%2),z],[l+i+1,y+.39*((i+1)%2),z],.025)
  }
  for(let i=0;i<=w;i+=2)g.box(l+i,y,v,.046,.043,.47,black,4)
  for(const dx of [-.46,-.15,.15,.46]){
   const x=centre+w*dx
   rod(g,[x,y+.39,v],[x,13.25,v],.014)
   g.box(x,13.09,v,.25,.314,.28,iron,4)
  }
  // サス下の機材の参考位置。引割幕より奥にある器具を含む。
  const count=[13,17,17,16][j]
  for(let i=0;i<count;i++){
   const x=centre+w*((i+.5)/count-.5),z=v-(i%2?.21:-.21)
   const turn=Math.atan2((centre-x)*.26,5.)
   if(j===0&&i%3!==0){
    moving.push([x,y-.346,z,turn,undefined,1.03])
    mount(g,x,y,z,.39)
   }else{
    fixed.push([x,y-.346,z,j===0?turn:Math.PI-turn,undefined,.99+.106*(i%4)])
    mount(g,x,y,z,.294)
   }
  }
 }
 // ７本の美術バトンと上下のホリゾント用灯具。表側から見えない幕裏にも段差を設ける。
 for(const [i,v] of [2.51,.65,-.44,-2.13,-3.11,-4.65,-5.62].entries()){
  const len=i<4?24:20
  g.box(centre,10.627,v,len,.057,.057,black,4)
  for(const u of [-9,-3,3,9])rod(g,[centre+u,10.63,v],[centre+u,13.25,v],.011)
 }
 g.box(centre,8.07,-5.98,12,.067,.067,iron,4)
 for(const y of [h+.124,7.87])for(let i=0;i<12;i++)horizon.push([centre-5.5+i,y,-5.98,0])
 const bank=part('上下ホリゾントの灯具',horizon)
 bank.box(0,0,0,.94,.178,.221,iron,4)
 bank.box(0,0,-.112,.849,.111,.016,0x3a3941,4)
 for(let i=0;i<8;i++)bank.box((i-3.5)*.103,0,-.121,.073,.055,.005,0x695c52,7)
 bank.finish()
 // 袖のラダー４基。取付図で読める幅1.8m、高さ2.0m。
 for(const s of [-1,1])for(const v of [-3.97,-5.94]){
  const x=centre+s*12.62
  for(const z of [v-.9,v+.9]){
   g.box(x,6.39,z,.06,2,.06,iron,4)
   rod(g,[x,7.39,z],[x,13.25,z],.014)
  }
  for(let j=0;j<4;j++)g.box(x,5.39+.666*j,v,.05,.052,1.8,iron,4)
  for(let i=0;i<2;i++){
   const y=6.723+.666*i,z=v+(i?.44:-.44)
   fixed.push([x,y-.346,z,-s*1.67,undefined,.48])
   mount(g,x,y,z,.294)
  }
 }
 // 客席上の灯橋。縁の桟と網の細かさを分け、奥の布と投光器が透けて見える。
 const v=12.94,y=7.64,l=-36.98,w=31
 for(const z of [v-.69,v+.69]){
  for(const a of [y,y+.52,y+1.04])g.box(l+w/2,a,z,w,a===y?.138:.039,.057,iron,4)
  g.quad([l,y,z],[l+w,y,z],[l+w,y+1.03,z],[l,y+1.03,z],iron,9)
 }
 g.quad([l,y,v-.69],[l+w,y,v-.69],[l+w,y,v+.69],[l,y,v+.69],iron,9)
 for(let i=0;i<=22;i++){
  const x=l+w*i/22
  for(const z of [v-.69,v+.69])g.box(x,y+.50,z,.041,1.09,.041,iron,4)
  g.box(x,y-.026,v,.063,.126,1.51,iron,4)
  if(i%3===0)rod(g,[x,y+.99,v],[x,9.58,v],.025)
 }
 for(let i=0;i<27;i++){
  const x=l+w*(i+.5)/27,z=i%3===1?v-.773:v-.568
  const yaw=Math.atan2((centre-x)*.43,11.8)
  moving.push([x,y-.346,z,yaw,undefined,.423+.077*(i%4)])
  mount(g,x,y,z,.39)
  if(i%2===0)g.box(x,y-.087,v+.152,.727,.029,.22,0xffdeb4,5)
 }
 // 後方の細い吊元と配線。白柱には会期写真にある白い小型の屋外スピーカー。
 g.box(-24.97,3.84,18.08,26.69,.092,.107,iron,4)
 for(let i=0;i<8;i++){
  const x=-36.4+i*3.28
  moving.push([x,3.494,18.08,0,undefined,1.067])
  mount(g,x,3.84,18.08,.39)
  g.box(x,3.968,18.08,.042,.288,.042,iron,4)
 }
 for(const [z,Y,n] of [[4.85,9.14,10],[12.25,y+1.026,16],[18.08,3.84,12]]){
  const w=z>17?26.69:z<6?24:31,l=z>17?-38.315:centre-w*.5
  for(let i=0;i<n;i++){
   const p=j=>[l+w*(i+j/4)/n,Y-.135*Math.sin(Math.PI*j/4),z-.058]
   for(let j=0;j<4;j++)rod(g,p(j),p(j+1),.017,black)
  }
 }
 // 30ズームPAR＋33PAR、33ウォッシュ＋10スポット。型式や採用時の内訳は未確定。
 head(part,'固定形の投光器',fixed,.122,.355,false)
 head(part,'可動形の投光器',moving,.16,.38,true)
}
function sound(part,g){
 const boxes=[]
 // 竣工写真07、会期写真の吊り金物から下へ角度を増した６段を両側に。
 for(const s of [-1,1]){
  const x=centre+10.43*s
  let z=2.84,y=7.91
  for(const u of [x-.28,x+.28]){
   rod(g,[u,y+.07,z-.24],[u,10.64,z-.24],.023)
   rod(g,[u,y+.07,z+.24],[u,10.64,z+.24],.023)
  }
  g.box(x,y+.075,z,.82,.136,.665,black,4)
  const yaw=Math.PI+.134*s
  for(let j=0;j<6;j++){
   const pitch=.103+.044*j+.012*j*j,dy=.322*Math.cos(pitch),dz=.322*Math.sin(pitch)
   boxes.push([x,y-dy*.5,z-dz*.5,yaw,undefined,pitch])
   y-=dy;z-=dz
  }
  g.box(x,h+.29,-2.07,.776,.58,.67,black)
  g.box(x,h+.29,-1.728,.715,.523,.027,iron,11)
 }
 const line=part('左右のラインアレイ',boxes)
 line.box(0,0,0,.735,.284,.48,black)
 line.box(0,0,-.249,.695,.297,.023,iron,11)
 for(const s of [-1,1]){
  line.box(s*.352,0,-.05,.034,.308,.488,iron,4)
  line.box(s*.369,0,.004,.009,.098,.215,black)
 }
 line.finish()
 // ステージ前縁の小型の補助スピーカー。舞台中央の通行は空ける。
 for(const [u,v,a] of lip){
  g.box(u,h+.078,v,.486,.156,.195,black,4,a)
  g.box(u-.099*Math.sin(a),h+.078,v+.099*Math.cos(a),.459,.128,.026,iron,11,a)
 }
 // 調達機材一覧にある参考型番 P12 の伏せ置き断面に合わせたモニター４台。
 for(const [u,z,a] of monitors){
  const p=(k,y,v)=>[u+.267*k*Math.cos(a)-v*Math.sin(a),h+y,z+.267*k*Math.sin(a)+v*Math.cos(a)]
  const ends=[[0,-.141],[.029,-.195],[.316,-.024],[.332,.073],[.085,.211],[0,.16]]
  for(let i=0;i<6;i++){
   const L=ends[i],R=ends[(i+1)%6]
   g.quad(p(-1,...L),p(1,...L),p(1,...R),p(-1,...R),i===1?0x333234:iron,i===1?11:4)
   for(const k of [-1,1])g.quad(p(k,.105,0),p(k,...L),p(k,...R),p(k,.105,0),black)
  }
 }
 for(const [u,v] of railPosts){
  g.box(u,3.23,v+.25,.076,.157,.22,0xb1ada7,4)
  g.box(u,3.19,v+.43,.257,.493,.197,0xd7d4ca)
  g.box(u,3.19,v+.532,.207,.437,.012,0xc6c3b7,11)
 }
}
export function rayRig(part){
 const g=part('吊物機構・灯橋と足元の音響')
 equipment(part,g);sound(part,g)
 g.finish()
}
