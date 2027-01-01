// X03 の間取り、歩ける面、エレベーターの動き。描画と接触が同じ座標を使う。
// 丘の上（いのちのゆらぎ場）と北面の三つの口、北階段は既存の測量形状に合わせる。
// 丘の中（わたしを聴く・わたしを祝う）の平面は公表図がなく、会期の写真から組んだ推定。
import {plan,inside,gap} from './hall-x03-kit.js'

export const F0=.06,F1=3.972,SILL=.21,EYE=1.67
const rad=Math.PI/180

// 円形の「わたしを祝う」。半径は会期写真二枚の写真測量で 7.7〜7.8（±8%）。南の既存の壁に当たらない 7.6 とする。
export const ring={u:1.45,v:.95,r:7.6,top:2.45}
export const gates={out:-87.4*rad,in:-40.4*rad,back:-1.1*rad,half:Math.asin(.75/7.6)}
export const spot=(a,r=ring.r)=>[ring.u+Math.cos(a)*r,ring.v+Math.sin(a)*r]
export const stage={u:1.02,v:4.87,r:1.82,h:.15}
const arc=(a,b,n,r=ring.r)=>Array.from({length:n+1},(_,i)=>spot(a+(b-a)*i/n,r))
export const screens=[
  arc(gates.out+gates.half,gates.in-gates.half,16),
  arc(gates.in+gates.half,gates.back-gates.half,12),
  arc(gates.back+gates.half,gates.out-gates.half+Math.PI*2,92)]

// 「わたしを聴く」。左の壁が途中で終わって奥へ折れる形と、右奥の戸口を写真に合わせる。
export const listen=[[5.9,-12.4],[12.2,-12.4],[12.2,-4.2],[9.45,-4.2],[7.2,-6.85],[7.2,-9.42],[5.9,-9.42]]
const d=[Math.cos(gates.in),Math.sin(gates.in)],n=[-d[1],d[0]]
const off=(r,s)=>[ring.u+d[0]*r+n[0]*s,ring.v+d[1]*r+n[1]*s]
export const passage=[off(7.35,.75),off(9.43,.75),off(9.43,-.75),off(7.35,-.75)]
export const lobby=[[5.3,-9.42],[7.1,-9.42],[7.1,-6.95],[5.3,-6.95]]
export const post={u:8.75,v:-9.35,r:.25}
// 皮の腰掛けの芯。[u, v, 半幅, 高さ]
// 平たい天面の腰掛け。端は薄くすぼまる。
export const seats=[
  [[7.62,-7.95,.30,.42],[7.88,-7.62,.42,.46],[8.32,-7.42,.46,.46],[8.92,-7.28,.44,.44],[9.42,-7.14,.38,.42],[9.86,-7.04,.26,.36]],
  [[6.2,-11.88,.28,.36],[6.6,-11.84,.40,.44],[7.15,-11.88,.43,.46],[7.75,-11.96,.36,.42],[8.12,-12.0,.22,.34]],
  [[9.3,-9.66,.28,.34],[9.75,-9.62,.46,.44],[10.4,-9.52,.52,.43],[11.1,-9.62,.47,.45],[11.7,-9.8,.30,.36]],
  [[9.75,-11.75,.26,.34],[10.2,-11.72,.40,.44],[10.9,-11.66,.43,.45],[11.5,-11.68,.36,.43],[11.88,-11.74,.22,.34]],
  [[11.70,-6.75,.24,.32],[11.64,-6.35,.38,.44],[11.62,-5.9,.40,.45],[11.68,-5.5,.24,.34]],
  [[10.1,-4.66,.22,.32],[10.55,-4.68,.36,.43],[11.15,-4.7,.38,.44],[11.66,-4.76,.24,.34]]]
// 壁際に立つ花弁。[u, v, 向き, 高さ, 半幅]
export const petals=[[11.72,-7.0,-2.45,1.15,.42]]

// 出口。奥で西へ寄せ、昇降路をよける。北面の口からは内側へ約 1/16 で下る。
export const way=[[1.795,-6.3],[1.795,-9.8],[2.5,-11.1],[2.5,-16.52]]
export const wayWest=[[1.03,-6.66],[1.03,-9.9],[1.59,-11.07],[1.59,-16.52]]
export const wayEast=[[2.57,-6.63],[2.57,-9.75],[3.41,-11.07],[3.41,-16.52]]
export const wayLevel=v=>F0+(SILL-F0)*Math.min(1,Math.max(0,(-14.12-v)/2.4))
export const shop={u0:-.42,u1:1.36,v0:-16.52,v1:-13.1}

// 昇降機。扉は二階で西、一階で東に開く。乗場の並びは受付写真、かごの内法は推定。
export const cab={u0:2.96,u1:5.1,v0:-9.06,v1:-7.14,door0:-8.76,door1:-7.44,up:2.62,down:5.32}
export const box=[[2.32,-9.72],[2.9,-6.6],[5.72,-6.6],[5.42,-9.7]]

export function elevator(){
  const s={y:F1,from:F1,to:F1,phase:'rest',clock:0,last:null,open:[0,0],rider:false,served:false}
  const near=(p,q,r)=>Math.abs(p-q)<r
  const ride=(u,v,m=0)=>u>cab.u0+m&&u<cab.u1-m&&v>cab.v0+m&&v<cab.v1-m
  // 階ごとの扉の開き具合。0 は一階、1 は二階。
  function swing(level,target,dt){s.open[level]+=Math.max(-dt/1.5,Math.min(dt/1.5,target-s.open[level]))}
  function update(u,v,h,seconds){
    const dt=s.last===null?0:Math.min(.1,Math.max(0,seconds-s.last));s.last=seconds
    const here=near(s.y,F1,.01)?1:near(s.y,F0,.01)?0:-1
    const inCab=ride(u,v,-.02)&&near(h,s.y,.7)
    // 開いている戸口の側だけ余白を取る。奥の閉じた戸の前まで進んで立つ人も、乗った人として扱う。
    s.rider=inCab&&(here!==1||u>cab.u0+.24)&&(here!==0||u<cab.u1-.24)
    s.clock+=dt
    if(s.phase==='move'){
      const span=Math.abs(s.to-s.from),long=s.rider||inCab?span/.62:2.2,t=Math.min(1,s.clock/long)
      s.y=s.from+(s.to-s.from)*t*t*(3-2*t)
      if(t===1){s.y=s.to;s.phase='rest';s.clock=0;s.served=inCab}
      return
    }
    const other=here===1?0:1
    if(s.phase==='shut'){
      swing(here,0,dt)
      if(s.open[here]===0){s.phase='move';s.clock=0;s.from=s.y;s.to=here===1?F0:F1}
      return
    }
    if(!inCab)s.served=false
    // 乗り込んで一息おいてから戸を閉める。戸口に立っている間は閉めない。
    if(s.rider&&!s.served){
      swing(here,1,dt)
      if(s.open[here]<1)s.clock=0
      if(s.clock>1.1){s.phase='shut';s.clock=0}
      return
    }
    if(!s.rider)s.clock=0
    const calls=(level,u0)=>near(h,level?F1:F0,1.2)&&Math.hypot(u-u0,v+8.1)<3.4&&(level?u<cab.u0+.1:u>cab.u1-.1)
    const up=calls(1,cab.up),down=calls(0,cab.down)
    if(here===1&&down||here===0&&up){
      swing(here,0,dt)
      if(s.open[here]===0){s.phase='move';s.clock=0;s.from=s.y;s.to=here===1?F0:F1}
      return
    }
    swing(here,inCab||(here===1?up:down)?1:0,dt)
    s.open[other]=0
  }
  // かごの床と両階の戸口。閉まった扉は通さない。
  function floor(u,v,h){
    if(v<cab.v0-.1||v>cab.v1+.1||u<cab.up-.02||u>cab.down+.02)return
    const top=h>2.01,level=top?F1:F0,still=s.last===null
    if(ride(u,v,-.001)){
      if(v<cab.v0+.2||v>cab.v1-.2)return false
      if(still)return level
      if(!near(h,s.y,.75))return false
      if(u<cab.u0+.2&&!(top&&s.open[1]>.8)||u>cab.u1-.2&&!(!top&&s.open[0]>.8))return false
      return s.y
    }
    const gate=v>cab.door0+.17&&v<cab.door1-.17&&(top?u<cab.u0+.01:u>cab.u1-.01)
    if(!gate)return false
    return still||s.open[top?1:0]>.8&&near(s.y,level,.01)&&s.phase==='rest'?level:false
  }
  return {state:s,update,floor}
}

// 北階段。踏面の高さは既存形状の実測。会場の地面 0 と最初の段 0.378 の差は手前の斜面でつなぐ。
export const stair=[[8.95,86.6,0],[8.55,87.95,0],[8.07,89.3,.21],[7.85,90.05,.378],[7.67,91.52,1.128],
  [8.05,92.75,1.128],[9.86,94.9,2.448],[10.72,96.05,2.448],[10.73,98.45,F1],[10.35,99.75,F1]]
function onStair(x,z,h){
  let best
  for(let i=1;i<stair.length;i++){
    const [a,b,y]=stair[i-1],[c,e,w]=stair[i],u=c-a,v=e-b
    const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    const far=Math.hypot(x-a-t*u,z-b-t*v),level=y+(w-y)*t
    if(far<.8&&(!best||far<best[0]))best=[far,level]
  }
  if(!best)return
  if(Math.abs(best[1]-h)>.6)return best[1]>.5&&h<best[1]?false:undefined
  return best[0]<(best[1]<.02?.75:.37)?best[1]:best[1]<.1||best[1]>F1-.02?undefined:false
}

// 丘の上の縁。測量の床の外周を西の弧、南の斜路口、裏方の棟、北の縁の順にたどる。
export const west=[[-4.98,-12.86],[-5.94,-12.27],[-6.72,-11.65],[-7.45,-10.97],[-8.11,-10.21],[-8.71,-9.41],[-9.23,-8.56],[-9.7,-7.67],
  [-10.08,-6.75],[-10.39,-5.8],[-10.64,-4.83],[-10.79,-3.84],[-10.88,-2.85],[-10.89,-1.84],[-10.81,-.84],[-10.67,.15],[-10.46,1.12],
  [-10.18,2.07],[-9.83,3.01],[-9.4,3.92],[-8.91,4.8],[-8.36,5.63],[-7.74,6.41],[-7.06,7.15],[-6.33,7.82],[-5.53,8.43],[-4.71,9],
  [-3.85,9.52],[-2.98,10.01],[-3.35,11.03],[-2.97,14.6]]
export const north=[[-3.42,-13.62],[-2.35,-14.01],[-1.38,-14.2],[-.38,-14.3],[10.86,-14.3]]
export const east=[[12.6,-8.1],[12.6,-5.35]]
const south=[[-2.25,17.1],[2.5,18.4],[5.9,17.55],[6.1,16.1],[6.55,15.3],[7.02,14.95],[9.92,13.72],[9.92,-5.35],[12.6,-5.35]]
export const summit=[...west,[-2.34,15.58],...south,[12.55,-12.7],[10.9,-12.7],...[...north].reverse()]
const parapet=[[-8.4,15.45],[-2.25,17.1]]
const rim=[west,south,north,[[10.86,-14.3],[10.95,-13.5],[10.98,-12.2]],[[12.62,-12.7],[12.62,-5.35]]]
// 45度の面はタイル17枚分（2.67 m）。既存形状は3.43 mだったため、北西の角だけ写真に合わせる。
export const tower=[[.116,-9.72],[-1.77,-11.61],[-1.77,-12.66],[7.1,-12.63],[7.09,-9.7]]
const curtain=[[[2.32,-9.72],[2.58,-8.82]],[[2.78,-7.36],[2.9,-6.6],[5.72,-6.6],[5.42,-9.7]]]
// 丘の上の置き物。[u, v, 半幅, 半奥行, 向き] または [u, v, 半径]。
// 会期写真六枚を同時に解いた位置。誤差は受付まわりで約 0.3 m、東と南で 0.5〜1 m。
export const things={
  pianoBody:[-6.13,-4.255,.72,.88,.40],pianoTail:[-4.99,-5.13,.66,.515,.40],stool:[-7.24,-3.78,.3],pianoNote:[-4.89,-4.1,.14],
  counter:[-1.8,-8.3,.34,.27,.5],fan:[-.68,-9.2,.36],
  extinguisherA:[1.95,-9.5,.17],extinguisherB:[6.0,-9.5,.17],line:[-3.52,-6.69,.2],notice:[-1.0,-5.5,.2],caution:[2.1,-6.35,.2],head:[.85,-4.4,.2],frame:[-2.25,-5.2,.30],
  // 転生オルガンは柵を背にして木へ向く。東の写真の視線と、全景に写らない範囲から求めた。
  organ:[-5.15,7.9,.40,.44,2.55],drums:[-6.25,2.2,1.25,.40,-1.416],kakumei:[-2.5,.74,.60],kakumeiTail:[-2.98,1.10,.42],basin:[-6.65,5.88,1.15],
  // 音触は鋼の輪に接して立つ。写真で分かるのは木との近さまでで、方位は卓のない南側を当てた推定。
  touchA:[.33,2.68,.42],touchB:[-.79,2.57,.42],
  stoolA:[4.76,-4.09,.21],stoolB:[6.74,-2.93,.21],stoolC:[-5.55,.5,.21],stoolD:[7.2,2.95,.21],
  bowlA:[-2.33,-6.55,.1],bowlB:[6.4,-8.3,.1],bowlC:[9.1,-6.3,.1],bowlD:[3.6,8.8,.1],
  wave:[9.6,-1.95,.2,.8,0],orchestra:[9.28,1.95,.42,1.35,0]}
// ピアノの中心と向き。蓋を閉じて注意札を立てた八月の置き方。四月の写真では約 1 m 東で蓋が開いていた。
export const pianoAt=[-5.55,-4.5,.40]
// 斜めの支柱。[足元の u,v, 頂部の u,y,v]。足元と傾きは写真から求め、頂部は大屋根の膜の下で止める。
export const struts=[[-1.78,-9.71,-2.75,9.3,-6.75],[-1.9,-6.05,-2.75,9.3,-6.75],[5.09,-5.9,6.7,9.5,-4.1],[7.25,-3.4,6.7,9.5,-4.1],[10.0,-6.0,6.7,9.5,-4.1],
  [8.6,-11.1,9.9,7.75,-11.17],[11.5,-11.2,10.8,7.7,-11.2],[8.0,.85,8.0,9.85,.85],[4.63,9.11,1.48,9.2,9.15],[-2.55,9.82,-2.81,9.1,8.07],[7.3,7.6,5.5,9.5,8.32],[-7.07,-7.03,-6.52,8.75,-7.03]]
// 列を仕切る鎖の支柱。
export const queue=[[-3.52,-6.69],[-5.3,-7.15],[-6.6,-7.6]]
const pillars=[[-6.3,-13.2],[-10.1,-12.4],[-9.9,3.4],[-8.7,10.3],[-7.65,12],[-4.4,14.5],[-2.1,16.3]]
const leaning=[...struts.map(([a,b,c,h,d])=>{const t=1.85/(h-F1);return [[a,b],[a+(c-a)*t,b+(d-b)*t]]}),[[-1.75,15.35],[-2.12,16.3]]]

function touches(u,v,r){
  for(const q of Object.values(things)){
    if(q.length===3){if(Math.hypot(u-q[0],v-q[1])<q[2]+r)return true;continue}
    const [a,b,w,e,t]=q,x=(u-a)*Math.cos(t)-(v-b)*Math.sin(t),z=(u-a)*Math.sin(t)+(v-b)*Math.cos(t)
    if(Math.hypot(Math.max(0,Math.abs(x)-w),Math.max(0,Math.abs(z)-e))<r)return true
  }
  return pillars.some(([a,b])=>Math.hypot(u-a,v-b)<.16+r)||leaning.some(p=>gap(u,v,p)<.17+r)||gap(u,v,queue)<r
}
// 木の裾。二段の鋼の輪と、写真三枚を同時に解いた七枚の卓。南の一画には卓がない。
// 後ろの二枚は北の写真一枚だけに写るため、位置の誤差は 0.5 m ほど。
// [方位(度), 中心の距離, 接線方向の長さ, 幅, 高さ, 形, 色, 紙]
export const hoop=2.27
export const boards=[
  [140.5,2.26,1.20,.54,.60,'gourd',0xcf9a68,1],[43.8,2.07,1.50,.66,.52,'gourd',0xd6ab7a,1],[-1.5,1.98,1.50,1.06,.75,'oval',0xd8b283,1],
  [-38,2.46,.60,.57,.50,'round',0xcfd59a,0],[-64,2.58,1.68,1.12,.72,'oval',0xdfb868,0],[-95,2.22,.52,.42,.62,'round',0xd3a874,0],[-170,2.16,.80,.56,.78,'round',0xd3a874,0]]
const rests=boards.map(([a,R,L,W])=>{const e=a*rad,c=Math.cos(e),s=Math.sin(e),q=Math.max(.001,(L-W)/2);return [[[c*R-s*q,s*R+c*q],[c*R+s*q,s*R-c*q]],W/2+.24]})
const skirt=(u,v)=>Math.hypot(u,v)<hoop+.27||rests.some(([p,r])=>gap(u,v,p)<r)
// 柵が切れる口の端の柱。
const ends=[west[0],west.at(-1),north[0]]
function above(u,v){
  // 南西の斜路と北階段の口は柵を切る。
  if(u>-3.95&&u<-2.1&&v>14.95&&v<16.95)return gap(u,v,leaning.at(-1))<.38||gap(u,v,parapet)<.3?false:3.95
  if(!inside(summit,u,v))return
  if(skirt(u,v)||inside(tower,u,v)||inside(box,u,v))return false
  if(gap(u,v,tower,true)<.27||curtain.some(p=>gap(u,v,p)<.27))return false
  const door=u>-5.05&&u<-3.35&&v<-12.4,ramp=u<-1.9&&v>14.6&&v<17
  if(!door&&!ramp&&rim.some(p=>gap(u,v,p)<.3))return false
  if(ends.some(([a,b])=>Math.hypot(u-a,v-b)<.2))return false
  return touches(u,v,.24)?false:F1
}

const lowWalls=[
  [[5.35,-8.76],[5.35,-9.42],[5.95,-9.42]],[[7.05,-9.42],[7.12,-9.42],[7.12,-6.95],[5.35,-6.95],[5.35,-7.44]],
  [[5.95,-9.42],[5.9,-9.42],[5.9,-12.4],[12.2,-12.4],[12.2,-4.2],[9.45,-4.2],off(9.43,.75),off(7.56,.75)],
  [off(7.56,-.75),off(9.43,-.75),[7.2,-6.85],[7.2,-9.42],[7.05,-9.42]],
  ...screens,arc(gates.back-gates.half,gates.back+gates.half,4),wayWest,wayEast]
const wayArea=[...wayWest,...[...wayEast].reverse()]
export const mass=[[-2.77,-16.5],[3.98,-16.5],[3.98,-14.34],[10.94,-14.34],[10.94,-12.72],[12.76,-12.72],[12.76,8.7],[2.9,9],[-4,9.4],[-7.3,5.5],[-7.4,-2.5],[-4.2,-7.6],[-2.77,-9]]
export const apron=v=>SILL*Math.min(1,Math.max(0,(v+18.35)/1.8))
function below(u,v,h){
  // 北面の前。会場の地面は 0、測量の口は 0.21 なので、細い舗装の斜面でつなぐ。
  if(v>-18.7&&v<=-16.52&&u>-3&&u<4.2){
    if(v>-16.8&&!(u>1.86&&u<3.14||u>.02&&u<1.0||u>-1.68&&u<-.84))return false
    return apron(v)
  }
  if(!inside(mass,u,v))return
  if(u>shop.u0&&u<shop.u1&&v<shop.v1){
    // 物販の間口。帳場と商品の棚を残し、中央だけ入れる。
    if(v<-15.98)return u>.02&&u<1?SILL:false
    return u>-.12&&u<.92&&v<-14.55?SILL:false
  }
  if(u>-1.94&&u<-.58&&v<-15.5)return u>-1.66&&u<-.86?SILL:false
  const r=Math.hypot(u-ring.u,v-ring.v),room=r<ring.r+.05||inside(listen,u,v)||inside(passage,u,v)||inside(lobby,u,v)
  const out=inside(wayArea,u,v)
  if(!room&&!out)return false
  if(lowWalls.some(p=>gap(u,v,p)<.27))return false
  if(Math.hypot(u-stage.u,v-stage.v)<stage.r+.24||Math.hypot(u-post.u,v-post.v)<post.r+.26)return false
  for(const s of seats)for(let i=1;i<s.length;i++){
    const a=s[i-1],b=s[i]
    if(gap(u,v,[a,b])<Math.max(a[2],b[2])+.16)return false
  }
  if(petals.some(([a,b,t,,w])=>gap(u,v,[[a-Math.cos(t)*w,b+Math.sin(t)*w],[a+Math.cos(t)*w,b-Math.sin(t)*w]])<.42))return false
  return out&&v<-11?wayLevel(v):F0
}

export function access(lift){
  return function floor(x,z,eye=EYE){
    if(x<-7||x>30||z<84||z>134)return
    const h=eye-EYE,[u,v]=plan(x,z)
    const rise=onStair(x,z,h)
    if(rise!==undefined)return rise
    const car=lift.floor(u,v,h)
    if(car!==undefined)return car
    if(h>3.1)return above(u,v)
    if(h<1.05)return below(u,v,h)
  }
}
