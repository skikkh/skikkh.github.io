import * as T from './lib/three.module.min.js'
import {builder} from './hall-x04-parts.js'

// 退出通路の協賛の壁、スタッフ一覧、#null2 の掲示。現地写真で読めた文字だけを描き直す。
// 壁の文字の位置は、撮影位置（床から1.55m、壁まで1.71m）を逆算して高さと列へ直した値。
const WALL=[2.42,2.78],STAFF=[.62,1.76],TAG=[.297,.21]
const rough=seed=>()=>{seed=Math.imul(seed^seed>>>15,seed|1);seed^=seed+Math.imul(seed^seed>>>7,seed|61);return((seed^seed>>>14)>>>0)/4294967296}
const GO='"Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",Meiryo,sans-serif',SANS='"Helvetica Neue",Helvetica,Arial,sans-serif',SERIF='"Baskerville","Libre Baskerville","Times New Roman",Georgia,serif'

function wall(g,k){
  // 原点は壁の左上。x は入口側から m、y は床からの高さ。
  const X=x=>x*k,Y=y=>(WALL[1]-y)*k,W=WALL[0]
  g.fillStyle='#57565a';g.fillRect(0,0,X(W),Y(0))
  const r=rough(97)
  for(let i=0;i<900;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.012)':'rgba(0,0,0,.016)';g.fillRect(r()*X(W),r()*Y(0),(.05+r()*.3)*k,1+r()*2)}
  g.fillStyle='rgba(205,205,208,.35)';g.fillRect(0,Y(1.302),X(W),Math.max(1,.003*k))
  const write=(text,x,y,h,font,wide=0,color='#f1f0ee',weight='700',style='')=>{
    // h は大文字の高さ。wide を渡した行は実測の幅に合わせて詰める。
    g.save();g.fillStyle=color;g.textAlign='center';g.textBaseline='alphabetic'
    g.font=`${style} ${weight} ${h/.72*k}px ${font}`
    const w=g.measureText(text).width||1
    g.translate(X(x),Y(y-h/2));g.scale(wide?wide*k/w:1,1);g.fillText(text,0,0);g.restore()
  }
  const line=(pts,w,color='#f1f0ee')=>{g.strokeStyle=color;g.lineWidth=w*k;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()}
  const fill=(pts,color='#f1f0ee')=>{g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath();g.fill()}
  const ring=(x,y,a,b,w,from=0,to=Math.PI*2)=>{g.strokeStyle='#f1f0ee';g.lineWidth=w*k;g.beginPath();g.ellipse(X(x),Y(y),a*k,b*k,0,from,to);g.stroke()}
  // 三列。右列の端は壁の端から約6cm。
  const A=.74,B=1.41,C=2.075
  null2(g,X(B),Y(2.365),.115*k,'#dedcd8')
  g.fillStyle='#d6cfc4';g.fillRect(X(.42),Y(2.27),X(1.95),Math.max(2,.010*k))
  // 一段目
  write('Asahi',A-.155,1.985,.105,SANS,.24);write('KASEI',A+.125,1.985,.118,SANS,.30,undefined,'800')
  write('旭化成ホームズ',A+.03,1.868,.056,GO,.44,undefined,'500')
  ring(B+.015,1.945,.115,.155,.030,-1.05,.35);ring(B-.02,1.945,.115,.155,.030,2.0,3.3)
  write('IBIDEN',B,1.945,.135,SANS,.50,undefined,'800')
  write('OLYMPUS',C,1.965,.095,SANS,.50,undefined,'800')
  fill([[C-.25,1.893],[C+.25,1.879],[C+.25,1.866],[C-.05,1.878]])
  // 二段目
  write('Sustainable',A,1.468,.075,'"Chalkboard SE","Comic Neue",'+SANS,.44,undefined,'400');write('Pavilion 2025',A,1.352,.082,'"Chalkboard SE","Comic Neue",'+SANS,.52,undefined,'400')
  write('JTEKT',B,1.42,.165,'"Rockwell","Roboto Slab",'+SERIF,.52,undefined,'800')
  fill([[C-.255,1.475],[C-.165,1.475],[C-.185,1.43],[C-.135,1.43],[C-.18,1.325],[C-.225,1.325],[C-.205,1.40],[C-.262,1.40]]);g.fillStyle='#f1f0ee';g.beginPath();g.ellipse(X(C-.122),Y(1.458),.026*k,.030*k,0,0,7);g.fill()
  write('TOYOTA',C+.085,1.40,.085,SANS,.335,undefined,'500')
  // 三段目
  write('FANUC',A,.925,.135,SANS,.58,undefined,'800')
  write('MIZUHO',B,1.045,.115,'"Optima","Gill Sans",'+SANS,.46,undefined,'700')
  g.strokeStyle='#f1f0ee';g.lineWidth=.018*k;g.beginPath();g.moveTo(X(B-.19),Y(.925));g.quadraticCurveTo(X(B+.05),Y(.985),X(B+.235),Y(.955));g.stroke()
  write('みずほ銀行',B,.80,.085,GO,.38,undefined,'700')
  ring(C,.985,.135,.165,.020)
  g.beginPath();g.fillStyle='#f1f0ee';g.moveTo(X(C-.115),Y(1.055));g.quadraticCurveTo(X(C-.035),Y(1.035),X(C),Y(.915));g.quadraticCurveTo(X(C+.035),Y(1.035),X(C+.115),Y(1.055));g.quadraticCurveTo(X(C+.06),Y(1.0),X(C),Y(.872));g.quadraticCurveTo(X(C-.06),Y(1.0),X(C-.115),Y(1.055));g.fill()
  write('mazda',C,.735,.082,'"Eurostile","Michroma",'+SANS,.34,undefined,'800')
  // 四段目
  ring(A-.20,.475,.050,.072,.014);line([[A-.285,.405],[A-.115,.545]],.016)
  write('トヨタ車体',A+.075,.505,.066,GO,.36,undefined,'800');write('TOYOTA AUTO BODY',A+.075,.43,.028,SANS,.36,undefined,'500')
  fill([[B-.235,.555],[B-.135,.555],[B-.145,.53],[B-.18,.53],[B-.205,.435],[B-.23,.435],[B-.205,.53],[B-.24,.53]]);ring(B-.155,.485,.03,.033,.014)
  write('トヨタ紡織',B+.08,.525,.058,GO,.31,undefined,'800');write('TOYOTA BOSHOKU',B+.08,.462,.024,SANS,.31,undefined,'500')
  write('accenture',C,.455,.062,SANS,.37,undefined,'700');line([[C+.03,.545],[C+.062,.53],[C+.03,.515]],.012)
  // 五段目と、移設・協賛の募集。
  write('NEC',A+.02,.262,.095,SANS,.27,undefined,'800');write('\\Orchestrating a brighter world',A+.02,.180,.026,SANS,.42,undefined,'400')
  write('パビリオン協賛・移設パートナー募集中',B-.05,.120,.026,GO,.62,undefined,'500')
  write('We are accepting applications for sponsorship and relocation of the null² pavilion.',B-.05,.062,.022,'Menlo,Consolas,monospace',1.62,undefined,'400')
  // 二次元コードは写真で升目を読めない。外形と三つの目印だけを残す。
  const q=.092,qx=2.315,qy=.045
  g.fillStyle='#e9e8e6';g.fillRect(X(qx),Y(qy+q),q*k,q*k);g.fillStyle='#4b4a4d'
  for(const [a,b] of [[0,.68],[.68,.68],[0,0]]){g.fillRect(X(qx+q*(.05+a*.92)),Y(qy+q*(.05+b*.92+.25)),q*.25*k,q*.25*k)}
  g.globalAlpha=.45;g.fillRect(X(qx+q*.36),Y(qy+q*.9),q*.26*k,q*.8*k);g.fillRect(X(qx+q*.08),Y(qy+q*.62),q*.84*k,q*.26*k);g.globalAlpha=1
}
// 細い線だけの null² の題字。
function null2(g,x,y,h,color){
  g.save();g.translate(x,y);g.strokeStyle=color;g.lineWidth=h*.055;g.lineCap='round';g.lineJoin='round'
  const p=pts=>{g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a*h,-b*h):g.moveTo(a*h,-b*h));g.stroke()}
  p([[-.98,-.42],[-.98,.16]]);p([[-.98,.05],[-.80,.17],[-.70,.08],[-.70,-.42]])
  p([[-.50,.15],[-.50,-.32],[-.38,-.43],[-.22,-.30]]);p([[-.20,.15],[-.20,-.42]])
  p([[.06,.56],[.02,-.42]]);p([[.31,.56],[.27,-.42]])
  p([[.50,.50],[.56,.58],[.66,.56],[.68,.46],[.50,.24],[.70,.24]])
  g.restore()
}
function staff(g,k){
  const W=STAFF[0]*k,H=STAFF[1]*k,y=m=>H-(m-.22)*k
  g.fillStyle='#4a4847';g.fillRect(0,0,W,H)
  null2(g,W*.41,y(1.80),.052*k,'#e6e2dc')
  g.fillStyle='#e6e2dc';g.textAlign='left';g.textBaseline='alphabetic';g.font=`400 ${.062*k}px ${SERIF}`;g.fillText('Staff',W*.505,y(1.778))
  g.fillRect(W*.03,y(1.722),W*.94,Math.max(1,.004*k))
  // 氏名は記録映像から読み取れない。行の長さ・語の切れ目・濃淡だけを残す。
  const r=rough(20250413),row=(m,words,h)=>{
    let total=0
    const w=Array.from({length:words},(_,i)=>{const a=(.022+.030*r())*k;total+=a+.007*k;return a})
    let x=(W-total)/2
    for(const a of w){
      for(let p=0;p<a;p+=h*.42){g.globalAlpha=.42+.38*r();const tall=r()<.28?1.45:1;g.fillRect(x+p,y(m)-h*tall,h*(.20+.14*r()),h*tall)}
      g.globalAlpha=.40;g.fillRect(x,y(m)-h*.16,a,h*.16);g.fillRect(x,y(m)-h,a,h*.14)
      x+=a+.007*k
    }
    g.globalAlpha=1
  }
  row(1.592,2,.0095*k)
  for(let i=0;i<25;i++)row(1.512-i*.0525,7+Math.floor(r()*3),.0095*k)
}
function tag(g,k){
  const W=TAG[0]*k,H=TAG[1]*k
  g.fillStyle='#17151d';g.fillRect(0,0,W,H)
  g.fillStyle='#8f8de0';g.textAlign='center';g.textBaseline='alphabetic';g.font=`400 ${.062*k}px ${SERIF}`
  const w=g.measureText('#null2').width||1
  g.save();g.translate(W/2,H*.60);g.scale(.236*k/w,1);g.fillText('#null2',0,0);g.restore()
}
export function prints(mobile){
  const k=mobile?300:560,gap=6
  const canvas=document.createElement('canvas')
  const w=[WALL[0]*k,STAFF[0]*k,TAG[0]*k].map(Math.ceil),h=[WALL[1]*k,STAFF[1]*k,TAG[1]*k].map(Math.ceil)
  canvas.width=w[0]+gap+w[1];canvas.height=h[0]
  const g=canvas.getContext('2d')
  const slot=[[0,0,w[0],h[0]],[w[0]+gap,0,w[1],h[1]],[w[0]+gap,h[1]+gap,w[2],h[2]]]
  ;[wall,staff,tag].forEach((draw,i)=>{const [x,y,a,b]=slot[i];g.save();g.beginPath();g.rect(x,y,a,b);g.clip();g.translate(x,y);draw(g,k);g.restore()})
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.NoColorSpace;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=mobile?4:8;map.generateMipmaps=true
  const b=builder(),put=(i,a,c,d,e,o)=>{
    b.quad(a,c,d,e,o)
    const [x,y,p,q]=slot[i],u=v=>v/canvas.width,t=v=>1-v/canvas.height
    corners.push([u(x+.5),t(y+q-.5)],[u(x+p-.5),t(y+q-.5)],[u(x+p-.5),t(y+.5)],[u(x+.5),t(y+.5)])
  }
  const corners=[],E=-14.09+.004
  put(0,[-1.92,0,E],[.5,0,E],[.5,2.78,E],[-1.92,2.78,E],{c:[1,1,1],k:6,z:2})
  // 一覧は西の回廊の突き当たり。幅620mmで、天井近くから膝下まで。
  const s=-13.09+.006,m=-1.76
  put(1,[s,.22,m+.31],[s,.22,m-.31],[s,1.98,m-.31],[s,1.98,m+.31],{c:[1,1,1],k:6,z:1,e:.02})
  const n=-2.0-.004,c=-12.34,y=1.56
  put(2,[n,y-.105,c-.1485],[n,y-.105,c+.1485],[n,y+.105,c+.1485],[n,y+.105,c-.1485],{c:[1,1,1],k:6,z:0,e:.28})
  const geometry=b.geometry(),uv=geometry.attributes.uv
  corners.forEach(([x,q],i)=>uv.setXY(i,x,q))
  return {map,geometry}
}
