// C10 モナコ館の海の展示館。前室の映像と解説、三色の投光で像が変わる円形室。
// 平面の台と端末は出展者の計画図、塔・灯り・壁画の見え方は来場者の映像と写真に合わせた。
import {sea,porch,F1,TURN,rad,on,up,polar,wrap,within,smooth,away,mat,MATTE,GLOW,STEEL,FLOOR,LAMP,FRESCO,TOWER,FOIL,CLOTH,SATIN,builder} from './hall-c10-kit.js'
import {uv} from './hall-c10-art.js'

const c=sea,p=(r,a)=>on(c,r,a)
// 計画図の向きの座標を会場へ移す。
const k=Math.cos(TURN*rad),s=Math.sin(TURN*rad)
const plan=([u,v])=>[c[0]+u*k-v*s,c[1]+u*s+v*k]
export const island=smooth([[.12,-1.53],[.8,-.89],[1.33,-.15],[1.05,.84],[1.23,1.46],[.99,1.77],[.12,1.4],[-.43,.9],[-1.1,.6],[-1.54,-.02],[-1.17,-.64],[-.93,-1.32]].map(plan),4)
export const shore=smooth([[3.15,1.77],[2.86,.84],[2.69,.22],[2.9,-1.0],[2.47,-1.57],[2.22,-2.5],[1.6,-3.3],[.74,-3.36],[0,-3.17],[-.62,-2.86],[-1.36,-2.55],[-2.1,-2.0],[-2.96,-.64],[-2.99,.35],[-2.6,1.33],[-1.73,2.2],[-1.3,2.94],[-.62,3.55],[.12,3.3],[.99,3.55]].map(plan),3,false).map(v=>{const [r,a]=polar(c,...v);return r>3.42?p(3.42,a):v})
export const ports=[[-.37,-3.19],[1.64,-2.81],[2.95,-.27],[-2.69,-1.35],[-2.64,1.54],[-.49,3.1]].map(plan).map(v=>{const [r,a]=polar(c,...v);return p(Math.min(r,3.04),a)})
const WALL=3.5,TALL=8.7,DOOR=2.55,LOW=2.72
// 円筒と前室がつながる区間。
export const mouth=[-60,-17.2]
const steel=mat(0x9aa0a4,STEEL),black=mat(0x08090d,SATIN),navy=mat(0x111d33),ring=mat(0x1a2030,SATIN),paper=mat(0xffffff),screen={c:[1.75,1.75,1.75],k:MATTE,v:0}
// 扉二か所。中心、外向き、幅方向。
export const west={at:[24.77,-243.392],n:[-.8773,-.48],t:[.48,-.8773]}
export const east={at:[27.21,-240.6],n:[.29,.957],t:[.957,-.29]}

const random=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}

export function buildSea(parent,material,glass,mobile){
 const b=builder(),g=builder()
 b.sector(mat(0x17181d,FLOOR),c,0,3.83,0,360,F1);b.sector(mat(0x1b1d24,FLOOR),c,3.82,5.54,-65.4,-17,F1+.001)
 // 壁画。前室へ抜ける口の上にも続く。
 const mural=mat(0xffffff,FRESCO)
 b.arc(mural,c,WALL,mouth[1],mouth[0]+360,F1,TALL,null,72);b.arc(mural,c,WALL,mouth[0],mouth[1],LOW-.12,TALL,null,9)
 b.sector(mat(0x0a0b10),c,0,WALL,0,360,TALL)
 for(const a of mouth)b.wall(navy,p(WALL,a),p(3.9,a),F1,LOW-.1)
 b.sector(navy,c,WALL,3.9,mouth[0],mouth[1],LOW-.12)

 // 中央の黒い塔。葉形の穴の奥に縦の光、上に環状の灯りと鏡の円板。
 b.lathe(mat(0x101116,TOWER),c,[[.72,F1],[.72,6.9]],0,360,48)
 b.lathe(black,c,[[.735,6.86],[.735,6.95],[.6,6.95]],0,360,40)
 for(let i=0;i<14;i++){const a=i*360/14,v=p(.36+.12*(i%3),a),r=random(i+40);for(let y=.45+.5*r();y<6.4;){const h=.28+.7*r();b.post({c:[.95,.97,1.04],k:GLOW,v:.1},v,y,Math.min(6.5,y+h),.011,.011,5);y+=h+.2+.5*r()}}
 b.lathe(mat(0x050609),c,[[.2,F1],[.2,6.7]],0,360,20)
 b.lathe([black,black,black,black],c,[[1.44,7.3],[1.7,7.3],[1.7,7.5],[1.44,7.5],[1.44,7.3]],0,360,56)
 for(let i=0;i<20;i++){const [x,z]=p(1.57,i*18);b.disc({c:[1,1,1],k:LAMP,v:.9},[x,7.296,z],.075,0,-90,null,18);b.disc({c:[1.35,1.35,1.35],k:GLOW,v:.1},[x,7.292,z],.03,0,-90,null,12)}
 b.sector(mat(0xffffff,FOIL),c,0,1.43,0,360,7.46,56)
 for(let i=0;i<4;i++)b.post(black,p(1.57,45+i*90),7.5,TALL,.012,.012,6)

 // 低い黒い台。中央の島と、壁に沿って巡る台。
 const top=.32
 for(let i=0;i<island.length;i++)b.wall(black,island[i],island[(i+1)%island.length],F1,top)
 b.poly(black,island,top)
 for(let i=1;i<shore.length;i++){
  const [m,n]=[shore[i-1],shore[i]],[,u]=polar(c,...m),[,v]=polar(c,...n)
  b.wall(black,m,n,F1,top);b.face(black,[up(m,top),up(n,top),up(p(WALL,v),top),up(p(WALL,u),top)])
 }
 for(const v of [shore[0],shore[shore.length-1]]){const [,a]=polar(c,...v);b.wall(black,v,p(WALL,a),F1,top)}

 lamps(b,g,top,mobile?9:16);ports.forEach((v,i)=>porthole(b,v,i,top));front(b)
 const mesh=b.finish('海の展示館の内装',material,parent),pane=g.finish('渦巻き管の透明筒',glass,parent);if(pane)pane.renderOrder=3
 return {mesh,pane}
}

// 渦巻き線の入った透明管、白い段状の樹脂、くらげ形の灯り。
function lamps(b,g,top,turns){
 const r=random(17),taken=[]
 const free=(v,d)=>taken.every(w=>Math.hypot(v[0]-w[0],v[1]-w[1])>d)
 const coil=(v,h)=>{
  taken.push(v)
  g.post(mat(0xffffff),v,top,top+h,.052,.052,10)
  b.disc({c:[1,1,1],k:LAMP,v:1.05},[v[0],top+.012,v[1]],.05,0,90,null,10)
  // 下ほど詰まった渦。細い帯で巻く。
  const n=Math.round(h*turns),q=8;let y=top+.02
  for(let i=0;i<n*q;i++){const a=i*2*Math.PI/q,d=(i+1)*2*Math.PI/q,dy=(h-.05)/(n*q)*(.42+1.16*i/(n*q));b.face({c:[1,1,1],k:LAMP,v:.55},[[v[0]+.049*Math.cos(a),y,v[1]+.049*Math.sin(a)],[v[0]+.049*Math.cos(d),y+dy,v[1]+.049*Math.sin(d)],[v[0]+.049*Math.cos(d),y+dy+.0075,v[1]+.049*Math.sin(d)],[v[0]+.049*Math.cos(a),y+.0075,v[1]+.049*Math.sin(a)]]);y+=dy}
 }
 const stack=(v,h,seed)=>{
  taken.push(v);const q=random(seed),l=[[.045,top]];let y=top
  while(y<top+h){const w=.075+.075*q(),t=.09+.2*q();l.push([.05,y+.015],[w,y+.05],[w,y+.05+t*.5],[.05,y+.08+t*.5]);y+=.1+t*.5}
  l.push([.004,y]);b.lathe({c:[1.05,1.1,1.05],k:LAMP,v:.3},v,l,0,360,16)
 }
 const jelly=(v,h)=>{
  taken.push(v);b.post({c:[.8,.85,.9],k:LAMP,v:.1},v,top,top+h,.012,.012,6)
  b.lathe({c:[1,1,1],k:LAMP,v:.42},v,[[.13,top+h-.03],[.15,top+h+.02],[.125,top+h+.09],[.07,top+h+.135],[.004,top+h+.15]],0,360,20)
  for(let i=0;i<9;i++){const a=i*.698,q=.1+.018*Math.sin(i*2);b.rod({c:[1,1,1],k:LAMP,v:.35},[v[0]+q*Math.cos(a),top+h-.02,v[1]+q*Math.sin(a)],[v[0]+q*.6*Math.cos(a+.5),top+h-.28-.1*Math.sin(i),v[1]+q*.6*Math.sin(a+.5)],.006,.002,5,false)}
 }
 // 島の上。塔の足元を避け、端末の前を空ける。
 for(const [a,d] of [[20,1.02],[105,1.08],[190,1.12],[285,1.0]])stack(p(d,a),1.18+.34*r(),200+a)
 for(let i=0;i<520&&taken.length<24;i++){const v=p(.86+.66*Math.sqrt(r()),r()*360);if(within(...v,island)&&edge(v,island,true)>.1&&free(v,.15))coil(v,.75+1.05*r())}
 const start=taken.length
 // 外周の台。端末の周囲は空ける。
 const bank=(v,m)=>{const [q]=polar(c,...v);return q<WALL-.1&&beyond(v)&&edge(v,shore,false)>m&&ports.every(w=>Math.hypot(v[0]-w[0],v[1]-w[1])>.5)}
 let n=0;for(let i=0;i<900&&n<6;i++){const v=p(3.0+.4*r(),r()*360);if(bank(v,.16)&&free(v,1.4)){stack(v,1+.55*r(),300+i);n++}}
 n=0;for(let i=0;i<900&&n<5;i++){const v=p(3.0+.38*r(),r()*360);if(bank(v,.17)&&free(v,.8)){jelly(v,.75+.8*r());n++}}
 for(let i=0;i<1400&&taken.length<start+53;i++){const v=p(2.7+.7*r(),r()*360);if(bank(v,.09)&&free(v,.17))coil(v,.55+1.1*r())}
}
const edge=(v,l,closed)=>{let d=9;for(let i=closed?0:1;i<l.length;i++)d=Math.min(d,away(...v,l[(i+l.length-1)%l.length],l[i]));return d}
// 外周の台の上かどうか。折れ線の角度ごとの半径より外側なら台。
const rays=shore.map(v=>polar(c,...v)),first=rays[0][1]
const table=rays.map(([r,a])=>[wrap(first-a),r]).map((v,i)=>i&&v[0]>355?[0,v[1]]:v)
export function beyond([x,z]){
 const [r,a]=polar(c,x,z),t=wrap(first-a)
 for(let i=1;i<table.length;i++){const [m,q]=table[i-1],[n,w]=table[i];if(n>m&&t>=m&&t<=n&&r>q+(w-q)*(t-m)/(n-m))return true}
 return false
}

// 丸窓の端末。見下ろす角度に傾け、縁に三つの光る釦を置く。
function porthole(b,v,i,top){
 const [,a]=polar(c,...v),yaw=a+180,tilt=52,h=.93,n=[Math.cos(yaw*rad)*Math.cos(tilt*rad),Math.sin(tilt*rad),Math.sin(yaw*rad)*Math.cos(tilt*rad)]
 const at=d=>[v[0]+n[0]*d,h+n[1]*d,v[1]+n[2]*d]
 b.post(black,v,top,h-.3,.13,.17,20);b.rod(black,[v[0],h-.32,v[1]],at(-.13),.09,.09,14);b.disc(black,at(-.12),.2,yaw,tilt,null,24)
 const q=b.disc(ring,at(0),.43,yaw,tilt,null,36,.272);b.disc(ring,at(-.07),.43,yaw,tilt,null,36)
 const wall=(r,d,e,m)=>{const right=[Math.sin(yaw*rad),0,-Math.cos(yaw*rad)],high=[-Math.cos(yaw*rad)*n[1],Math.cos(tilt*rad),-Math.sin(yaw*rad)*n[1]],w=(t,g)=>{const o=at(g);return [0,1,2].map(j=>o[j]+r*(Math.cos(t)*right[j]+Math.sin(t)*high[j]))};for(let j=0;j<36;j++){const s=j*Math.PI/18,t=(j+1)*Math.PI/18;b.face(m,[w(s,d),w(t,d),w(t,e),w(s,e)])}}
 wall(.43,0,-.07,ring);wall(.272,.012,-.02,steel)
 b.disc(screen,at(-.018),.272,yaw,tilt,uv('port'+i),36)
 // 釦と縁のねじ。
 for(const [t,m] of [[Math.PI,mat(0x35cfe6,GLOW,.1)],[0,mat(0x35cfe6,GLOW,.1)],[-Math.PI/2,mat(0x63e63c,GLOW,.1)]]){const u=q(.352,t);b.disc(m,[u[0]+n[0]*.003,u[1]+n[1]*.003,u[2]+n[2]*.003],.017,yaw,tilt,null,16,.011)}
 for(let j=0;j<8;j++){const u=q(.4,(j+.5)*Math.PI/4);b.disc(mat(0x05060a),[u[0]+n[0]*.002,u[1]+n[1]*.002,u[2]+n[2]*.002],.009,yaw,tilt,null,8)}
}

// 円筒を抱く三日月形の前室。濃紺の壁に題字、大型画面、その左右に透明板の解説。
function front(b){
 const R=5.42
 b.arc(navy,c,R,-65.3,-17.1,F1,LOW);b.sector(mat(0x0c0e14),c,3.5,5.54,-65.4,-17,LOW)
 b.arc(navy,c,3.89,-65.3,mouth[0],F1,LOW)
 const lit={c:[1.5,1.5,1.45],k:MATTE,v:0}
 b.arc(lit,c,R-.02,-55.6,-21.8,2.13,2.64,uv('title'),9)
 b.wall(black,p(R-.03,-52.5),p(R-.03,-31.1),.89,2.08);b.wall(screen,p(R-.045,-52),p(R-.045,-31.6),.94,2.03,uv('film'));for(const a of [-52.5,-31.1])b.wall(black,p(R-.03,a),p(R,a),.89,2.08)
 for(const [name,m] of [['noteJ',-57],['noteE',-26.6]]){b.arc(lit,c,R-.075,m-3.35,m+3.35,1.04,1.99,uv(name),2);b.arc(black,c,R-.068,m-3.4,m+3.4,1.03,2,null,2)}
 for(let i=0;i<5;i++){const [x,z]=p(4.7,-60+i*9.5);b.disc(mat(0x34373b),[x,LOW-.004,z],.06,0,90,null,14);b.disc(mat(0xf6f1d4,GLOW),[x,LOW-.008,z],.042,0,90,null,14)}
 // 開いた灰色の扉と、左右へ寄せた紫灰の幕。入口は円筒側、出口は外弧側に扉が寄る。
 for(const [d,open,name] of [[west,-1,'visit'],[east,1,'paper']]){
  const at=(u,v)=>[d.at[0]+d.t[0]*u+d.n[0]*v,d.at[1]+d.t[1]*u+d.n[1]*v],w=.5,ang=Math.atan2(d.t[1],d.t[0])/rad
  for(const u of [-w-.05,w+.05])b.box(steel,...at(u,0),F1,.1,DOOR-.05,.16,ang)
  b.box(steel,...at(0,0),DOOR-.1,1.24,.1,.16,ang)
  // 敷居。屋外の床から3cm上がる。
  const f=(u,v,y)=>{const q=at(u,v);return [q[0],y,q[1]]};b.face(steel,[f(-w,-.5,F1+.003),f(w,-.5,F1+.003),f(w,.12,F1+.003),f(-w,.12,F1+.003)]);b.wall(steel,at(-w,.12),at(w,.12),0,F1+.003)
  // 残る側壁。
  for(const [m,n] of [[-.66,-w-.1],[w+.1,.66]])b.wall(steel,at(m,.03),at(n,.03),-.03,DOOR)
  const leaf=mat(0x8f969a,STEEL),h=open*w,far=1.0
  b.wall(leaf,at(h,.08),at(h,.08+far),.04,DOOR-.12);b.wall(leaf,at(h+.045*open,.08),at(h+.045*open,.08+far),.04,DOOR-.12);b.wall(leaf,at(h,.08+far),at(h+.045*open,.08+far),.04,DOOR-.12)
  const g=at(h-.045*open,.08+far-.09);b.post(steel,g,.92,1.22,.012,.012,8)
  // 掲示は扉の内面。
  const o=h-.006*open,l=name==='visit'?[.22,.5]:[.26,.46],r=name==='visit'?[1.45,1.65]:[1.4,1.69]
  const [m,n]=[at(o,.08+l[0]*1.6),at(o,.08+l[1]*1.6)],flip=(n[1]-m[1])*d.t[0]*open-(n[0]-m[0])*d.t[1]*open>0
  b.wall(paper,...(flip?[m,n]:[n,m]),r[0],r[1],uv(name))
  const cloth=mat(0x4a4458,CLOTH)
  for(const e of [-1,1])for(let i=0;i<5;i++){const u=j=>e*(w-.002-j*.011),q=j=>-.16+.028*Math.sin(j*2.4);b.wall({...cloth,v:i*1.3},at(u(i),q(i)),at(u(i+1),q(i+1)),F1+.03,DOOR-.14)}
  b.wall(cloth,at(-w,-.17),at(w,-.17),DOOR-.42,DOOR-.12)
 }
}

const local=(d,x,z)=>{const u=x-d.at[0],v=z-d.at[1];return [u*d.t[0]+v*d.t[1],u*d.n[0]+v*d.n[1]]}
export function groundSea(x,z){
 const [r,a]=polar(c,x,z)
 if(r>6.4)return
 for(const d of [west,east]){const [u,v]=local(d,x,z);if(Math.abs(u)<.3&&v>-.6&&v<1.25)return v<.1?F1:0;if(Math.abs(u)<.8&&v>=.1&&v<1.25)return false}
 const e=a>180?a-360:a
 for(const v of ports)if(Math.hypot(x-v[0],z-v[1])<.6)return false
 // 前室。
 if(e>-65.6&&e<-16.4&&r>(e>mouth[0]&&e<mouth[1]?3.25:3.38)){
  if(r>5.62)return
  if(r>5.14)return false
  const side=Math.min((e+65.4)*rad*r,(-16.9-e)*rad*r)
  if(side<.36)return false
  if(r<4.1&&(e<mouth[0]+3.2||e>mouth[1]-3.2))return false
  return F1
 }
 if(r>4.05)return
 if(r>3.3)return false
 if(within(x,z,island)||edge([x,z],island,true)<.17)return false
 if(beyond([x,z])||edge([x,z],shore,false)<.17)return false
 return F1
}
