// 施設の掲示に使う印。輪郭は各社の公式掲示から採り、版面は描画時に作る。
import {line,rounded,outline,round} from './service-kit.js'
const TAU=2*Math.PI
// ヤマト運輸の印（公式発表の198×143画素の見出しから輪郭化）。
export const catBody=[33.8,24,34,51.5,36,58.2,40.5,64.5,37.5,64.5,30.2,57.2,28,57.2,28,72.2,29,76,32.2,80.8,36.5,83.5,39.5,84.2,38.8,85,31,85.2,31,90.2,40.2,95,41,96.2,41,102.2,34,107.5,34,112.5,41.5,112.8,47,111.8,51.2,109.8,55.5,106.5,58.2,102.8,60.5,97.5,61.5,85,68,92.2,68,94.5,62,117,61.2,122.8,74,122.8,94.2,98.8,127.5,98.8,147.8,122.8,160.8,122.5,150,77.8,183,56.5,183.5,54.8,181.2,47.5,145.2,61,87.8,61,86.2,60,88.5,55,89.8,48.5,89.2,23.5,87.2,24,72.2,38.8,50.2,38.5,36.2,24]
const catEyes=[[60,71.2,59.2,73,51.5,75.2,49.8,74.2,49.8,73.2,51.2,71.8,58.2,69.8],[34.5,71.2,36.2,69.8,41.2,70.8,43.2,71.8,44.8,74,43.5,75.2,35.2,73],[80,47.5,79.8,49.5,78,50.5,73,51.2,68.8,53,67.5,53,66.2,51.5,66.2,50.2,67.8,48.8,72,46.8,78.2,45.8],[43.2,48,44.5,46,47.5,45.8,54,47.8,56.8,49.8,57.2,51.2,55.8,53,54.5,53,49.5,51,44.5,50.2]]
export function yamatoMark(c,x,y,w,{ground='#f6bb14',ink='#17171a'}={}){
  const h=w*.72
  c.fillStyle=ground;c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,TAU);c.fill()
  c.fillStyle=ink;outline(c,[catBody],x,y,w,h,[198.3,142.8]);c.fill()
  c.fillStyle=ground;outline(c,catEyes,x,y,w,h,[198.3,142.8]);c.fill()
  return h
}
// 猫サポ。二つの輪が∞に続き、右の輪の尾が波になる。
export function nekosapoMark(c,x,y,w,{left='#f2b31a',right='#f2b31a',tail='#b9b7b8',dark='#4a4a50',light='#efecea'}={}){
  const u=w/540,at=(a,b)=>[x+a*u,y+b*u]
  c.lineCap='butt';c.lineWidth=58*u
  const ring=(a,b,s,e,col)=>{c.strokeStyle=col;c.beginPath();c.arc(...at(a,b),112*u,s,e);c.stroke()}
  ring(141,141,0,TAU,left);ring(382,141,0,TAU,right)
  ring(141,141,Math.PI*1.02,Math.PI*1.72,tail);ring(382,141,Math.PI*.22,Math.PI*.92,tail)
  c.strokeStyle=tail;c.beginPath();c.moveTo(...at(452,232));c.bezierCurveTo(...at(500,176),...at(520,262),...at(575,232));c.stroke()
  const face=(a,b,col)=>{
    c.fillStyle=col;c.beginPath();c.moveTo(...at(a-76,b-84));c.lineTo(...at(a-40,b-66));c.lineTo(...at(a+40,b-66));c.lineTo(...at(a+76,b-84))
    c.lineTo(...at(a+76,b));c.quadraticCurveTo(...at(a+70,b+84),...at(a,b+88));c.quadraticCurveTo(...at(a-70,b+84),...at(a-76,b));c.closePath();c.fill()
  }
  face(141,141,dark);face(382,141,light)
}
export function cloud(c,x,y,w,h){
  const p=(a,b)=>[x+a*w,y+b*h]
  c.beginPath();c.moveTo(...p(.16,.24))
  c.bezierCurveTo(...p(.24,.1),...p(.33,.16),...p(.36,.1));c.bezierCurveTo(...p(.44,-.04),...p(.56,-.03),...p(.62,.12))
  c.bezierCurveTo(...p(.72,.09),...p(.78,.14),...p(.83,.24));c.bezierCurveTo(...p(1.05,.24),...p(1.05,.76),...p(.84,.76))
  c.bezierCurveTo(...p(.78,.9),...p(.7,.9),...p(.63,.9));c.bezierCurveTo(...p(.55,1.04),...p(.44,1.03),...p(.37,.89))
  c.bezierCurveTo(...p(.28,.9),...p(.22,.88),...p(.16,.76));c.bezierCurveTo(...p(-.05,.74),...p(-.05,.26),...p(.16,.24));c.closePath()
}
export function sittingCat(c,x,y,w,h){
  // 夢見るクロネコの壁に立つ座り姿（公式写真の影絵を写した輪郭）。
  const q=[1.0,.13,.97,.3,.93,.36,.86,.4,.86,.55,.82,.7,.8,.86,.84,.95,.83,1,.74,1,.7,.94,.7,1,.5,1,.28,.97,.16,.93,.09,.83,.08,.66,.12,.5,.14,.36,.12,.25,.07,.22,.02,.26,0,.2,.03,.14,.1,.13,.19,.17,.22,.28,.21,.45,.18,.6,.17,.74,.2,.84,.27,.89,.27,.76,.31,.63,.4,.53,.55,.44,.63,.37,.65,.29,.65,.17,.7,0,.78,.08,.9,.08]
  outline(c,[q],x,y,w,h);c.fill()
}
export function paw(c,w,h){
  c.fillStyle='#1c1b1f'
  c.beginPath();c.ellipse(w*.5,h*.66,w*.3,h*.24,0,0,TAU);c.fill()
  for(const [a,b]of [[.16,.42],[.38,.2],[.62,.2],[.84,.42]]){c.beginPath();c.ellipse(w*a,h*b,w*.115,h*.15,0,0,TAU);c.fill()}
}
// 判読できない小さな文は、行の位置と長さだけを示す（文面は作らない）。
export function rows(c,x,y,w,n,step,{color='#77787a',t=3,ragged=[1,.94,.98,.72]}={}){
  c.fillStyle=color
  for(let i=0;i<n;i++)for(let k=0,m=Math.floor(w*ragged[i%ragged.length]/(t*3.1));k<m;k++)c.fillRect(x+k*t*3.1,y+i*step,t*(1.5+(k*7+i*3)%4*.32),t)
}
export function arrow(c,x,y,w,h,left){
  const s=left?-1:1,m=x+w/2
  c.beginPath();c.moveTo(m-s*w/2,y-h*.2);c.lineTo(m+s*w*.2,y-h*.2);c.lineTo(m+s*w*.2,y-h/2);c.lineTo(m+s*w/2,y);c.lineTo(m+s*w*.2,y+h/2);c.lineTo(m+s*w*.2,y+h*.2);c.lineTo(m-s*w/2,y+h*.2);c.closePath();c.fill()
}
export function noEntry(c,x,y,r){
  c.fillStyle='#e9e8e6';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle='#8d8b8b';c.lineWidth=r*.14
  c.beginPath();c.arc(x,y,r*.8,0,TAU);c.stroke();c.strokeStyle='#6f6d6e';c.beginPath();c.arc(x,y,r*.52,0,TAU);c.moveTo(x-r*.37,y-r*.37);c.lineTo(x+r*.37,y+r*.37);c.stroke()
}
// 案内用図記号（JIS Z 8210／AIGA）。塗りは c.fillStyle。x,y は中心、s は一辺。
export function picto(c,kind,x,y,s,color='#fff',ground='#17171b'){
  const u=s/100,X=a=>x+(a-50)*u,Y=b=>y+(b-50)*u
  c.fillStyle=color;c.strokeStyle=color;c.lineCap='round';c.lineJoin='round'
  const dot=(a,b,r)=>{c.beginPath();c.arc(X(a),Y(b),r*u,0,TAU);c.fill()}
  const path=(...q)=>{c.beginPath();for(let i=0;i<q.length;i+=2)c[i?'lineTo':'moveTo'](X(q[i]),Y(q[i+1]))}
  const stroke=(w,...q)=>{path(...q);c.lineWidth=w*u;c.stroke()}
  if(kind==='info'){dot(50,20,10);c.fillRect(X(36),Y(38),20*u,9*u);c.fillRect(X(43),Y(38),14*u,44*u);c.fillRect(X(34),Y(79),32*u,9*u)}
  if(kind==='aid'){c.fillRect(X(38),Y(14),24*u,72*u);c.fillRect(X(14),Y(38),72*u,24*u)}
  if(kind==='baby'){
    dot(50,17,12);stroke(13,50,38,50,57);stroke(8,46,36,26,46,17,37);stroke(8,54,36,74,46,83,37)
    c.beginPath();c.moveTo(X(33),Y(55));c.lineTo(X(67),Y(55));c.quadraticCurveTo(X(70),Y(73),X(50),Y(75));c.quadraticCurveTo(X(30),Y(73),X(33),Y(55));c.fill()
    stroke(9,40,73,28,84,40,90);stroke(9,60,73,72,84,60,90)
  }
  if(kind==='lost'){
    // 傘と鞄と「？」。
    c.beginPath();c.arc(X(30),Y(40),22*u,Math.PI,0);c.closePath();c.fill();stroke(4,30,38,30,74);c.beginPath();c.arc(X(25),Y(74),5*u,0,Math.PI);c.lineWidth=4*u;c.stroke()
    rounded(c,X(46),Y(56),42*u,30*u,4*u);c.fill();c.lineWidth=4*u;c.beginPath();c.arc(X(67),Y(56),8*u,Math.PI,0);c.stroke()
    line(c,'?',X(70),Y(28),40*u,color,{weight:800,font:'Arial,sans-serif'})
  }
  if(kind==='child'){dot(34,24,9);stroke(11,34,42,34,60);stroke(6,32,40,20,56);stroke(6,36,40,48,56);stroke(7,31,60,29,88);stroke(7,37,60,39,88);line(c,'?',X(72),Y(48),54*u,color,{weight:800,font:'Arial,sans-serif'})}
  if(kind==='wheel'){dot(43,14,8);stroke(9,43,28,45,54,66,54,74,80,82,78);stroke(6,44,38,62,38);c.lineWidth=6*u;c.beginPath();c.arc(X(46),Y(66),21*u,-.25,Math.PI*1.35);c.stroke()}
  if(kind==='luggage'){rounded(c,X(22),Y(34),56*u,44*u,5*u);c.fill();c.lineWidth=6*u;c.beginPath();c.moveTo(X(40),Y(34));c.lineTo(X(40),Y(23));c.lineTo(X(60),Y(23));c.lineTo(X(60),Y(34));c.stroke();c.fillStyle=ground;c.fillRect(X(33),Y(34),4*u,44*u);c.fillRect(X(63),Y(34),4*u,44*u)}
  if(kind==='calm'){c.lineWidth=5*u;c.beginPath();c.arc(X(50),Y(42),26*u,0,TAU);c.stroke();dot(41,40,3.4);dot(59,40,3.4);stroke(4,42,54,58,54);stroke(5,22,82,78,82)}
}
export {line,rounded,outline,round}
