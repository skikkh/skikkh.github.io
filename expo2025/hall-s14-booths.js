// メインエリア25区画。平面は館内案内板、造作は会期中の写真と施工者の竣工写真に合わせる。
import {at,main} from './hall-s14-plan.js'
import {maliOutline,niger} from './hall-s14-prints.js'
const {PI,sin,cos}=Math
const G=.1024,HALF=PI/2
// 区画の入口左端・向き・間口・奥行。どの区画も x が入って右、z が奥。
export const frames=(()=>{
  const f={}
  const east=(id,a,b)=>f[id]={o:at(a,338),a:-HALF,w:(b-a)*.10025,d:8.6}
  const west=(id,a,b)=>f[id]={o:at(b,610),a:HALF,w:(b-a)*.10025,d:8.6}
  east('palestine',336,397);east('mongolia',397,457);east('burkina',457,517);east('congo',517,577);east('saotome',577,636);east('tajikistan',636,696);east('antigua',696,752);east('liberia',752,814)
  west('marshall',336,397);west('eqguinea',397,457);west('bhutan',457,517);west('guinea',517,577);west('cuba',577,636);west('mali',636,696);west('laos',696,752);west('belize',752,814)
  const north=(id,p,q,d)=>{const a=at(...p),b=at(...q);f[id]={o:a,a:Math.atan2(b[1]-a[1],b[0]-a[0]),w:Math.hypot(b[0]-a[0],b[1]-a[1]),d}}
  north('nigeria',[385,418],[370,362],7.2);north('pakistan',[403,475],[385,418],8);north('togo',[385,530],[403,475],8);north('honduras',[370,588],[385,530],7.2)
  f.southsudan={o:at(572,378),a:HALF,w:5.41,d:9.75};f.moldova={o:at(628,383),a:HALF,w:5.6,d:9.2}
  f.madagascar={o:at(518,570),a:-HALF,w:5.41,d:9.75};f.sudan={o:at(572,570),a:-HALF,w:5.6,d:9.75}
  f.cameroon={o:at(476,384),a:PI,w:18.45,d:4.2}
  return f
})()
const area=(k,id,col,style)=>k.place(0,0,0,()=>k.flat(main[id],.023,col,style))
const L=(k,fn)=>k.turn(0,0,HALF,fn),B=(k,d,fn)=>k.turn(0,d,0,fn),R=(k,w,d,fn)=>k.turn(w,d,-HALF,fn)
// 三方の内張り。
function lining(k,w,d,h,l,b=l,r=l,style=0,from=.1){
  if(l!=null)k.box(.05,.09,.016,h,from,d-.05,l,style,'b')
  if(b!=null)k.box(.05,w-.05,.016,h,d-.09,d-.05,b,style,'b')
  if(r!=null)k.box(w-.09,w-.05,.016,h,from,d-.05,r,style,'b')
}
function header(k,key,x0,x1,y0,y1,z=0,depth=.32,edge=0x565b64){
  k.box(x0,x1,y0,y1,z,z+depth,edge)
  k.sign(key,x0,y0,z-.006,x1-x0,y1-y0)
}
// 壁に向けた黒い投光器の列。
export function spots(k,x0,x1,z,n,y=3.32,aim=.3){
  k.box(x0,x1,y+.1,y+.13,z-.015,z+.015,0x17181b,0,'b')
  for(let i=0;i<n;i++){const x=x0+(i+.5)*(x1-x0)/n;k.tube([[x,y+.03,z],[x,y-.09,z+aim*.35]],.036,0x17181b,k.S.metal,7);k.ball(x,y-.1,z+aim*.38,.03,.018,.03,0xfff0d2,k.S.glow,6)}
}
const caption=(k,x,y,z=-.105)=>k.sign('caption',x,y,z,.16,.108)
// 文様つきの円卓・畳布・腰掛けなどに使う布の揺れ。
const drape=(k,x0,x1,y0,y1,z,col,wave=.035,n=10,style)=>k.sheet(n*3,5,(a,b)=>[x0+(x1-x0)*a,y0+(y1-y0)*b,z+wave*sin(a*n*6.28)*(1-.4*b)],col,style??k.S.cloth,(a,b)=>[a*(x1-x0),b*(y1-y0)])

// ―― 緑76スーダン主展示。9月30日の来場写真を基準日とし、寸法は別々の日の写真6枚の対応点から求めた（誤差は数cm程度）。
// 噴水文字の断面。横は字の左端から、縦は床からの高さ。面は凸多角形、縁は閉じた輪郭で持つ。
const GLYPH={
  S:{w:.51,f:[[[0,.79],[.51,.79],[.51,.8],[.49,.86],[.44,.905],[.4,.92],[.11,.92],[.05,.9],[.012,.855],[0,.8]],[[0,.51],[.13,.51],[.13,.79],[0,.79]],[[.13,.51],[.51,.51],[.51,.66],[.13,.66]],[[.36,.2],[.46,.2],[.495,.215],[.51,.25],[.51,.51],[.36,.51]],[[.07,.2],[.36,.2],[.36,.4],[.02,.4],[.02,.25],[.035,.215]]],
    e:[[[0,.51],[0,.8],[.012,.855],[.05,.9],[.11,.92],[.4,.92],[.44,.905],[.49,.86],[.51,.8],[.51,.79],[.13,.79],[.13,.66],[.51,.66],[.51,.25],[.495,.215],[.46,.2],[.07,.2],[.035,.215],[.02,.25],[.02,.4],[.36,.4],[.36,.51]]]},
  U:(()=>{const n=8,q=(r,h,i)=>[.23-r*cos(PI*i/n),.44-h*sin(PI*i/n)],o=[],v=[],f=[[[0,.44],[.115,.44],[.115,.92],[0,.92]],[[.345,.44],[.46,.44],[.46,.92],[.345,.92]]];for(let i=0;i<=n;i++){o.push(q(.23,.24,i));v.push(q(.115,.08,i));if(i)f.push([o[i-1],o[i],v[i],v[i-1]])}return {w:.46,f,e:[[[0,.92],...o,[.46,.92],[.345,.92],...v.reverse(),[.115,.92]]]}})(),
  D:{w:.46,f:[[[0,.2],[.14,.2],[.14,.92],[0,.92]],[[.14,.79],[.46,.79],[.45,.845],[.42,.89],[.375,.915],[.33,.92],[.14,.92]],[[.14,.2],[.33,.2],[.375,.205],[.42,.23],[.45,.275],[.46,.33],[.46,.36],[.14,.36]],[[.35,.36],[.46,.36],[.46,.79],[.35,.79]]],
    e:[[[0,.2],[0,.92],[.33,.92],[.375,.915],[.42,.89],[.45,.845],[.46,.79],[.46,.33],[.45,.275],[.42,.23],[.375,.205],[.33,.2]],[[.14,.36],[.14,.79],[.35,.79],[.35,.36]]]},
  A:{w:.47,f:[[[0,.2],[.125,.2],[.255,.75],[.255,.92],[.17,.92]],[[.345,.2],[.47,.2],[.34,.92],[.255,.92],[.255,.75]],[[.172,.4],[.312,.4],[.296,.5],[.196,.5]]],
    e:[[[0,.2],[.17,.92],[.34,.92],[.47,.2],[.345,.2],[.312,.4],[.172,.4],[.125,.2]],[[.196,.5],[.255,.75],[.296,.5]]]},
  N:{w:.51,f:[[[0,.2],[.13,.2],[.13,.92],[0,.92]],[[.13,.65],[.318,.2],[.38,.2],[.38,.37],[.15,.92],[.13,.92]],[[.38,.2],[.51,.2],[.51,.92],[.38,.92]]],
    e:[[[0,.2],[0,.92],[.15,.92],[.38,.37],[.38,.92],[.51,.92],[.51,.2],[.318,.2],[.13,.65],[.13,.2]]]}
}
// 噴水文字の並び。z は区画の奥行。手前がS、奥がN。
const LETTERS=[['S',3.06],['U',3.70],['D',4.35],['A',4.93],['N',5.57]],DEEP=.135
// 門の片仮名。始点・終点の線分で持ち、厚みを付けて立体にする。
const KANA=[[[.12,.86,.86,.86],[.8,.9,.06,.1],[.48,.45,.92,.1]],[[.06,.5,.94,.5]],[[.38,.98,.08,.52],[.3,.8,.82,.8],[.8,.84,.14,.02],[.34,.56,.66,.34],[.84,1.06,.9,.94],[.96,1.08,1.02,.96]],[[.1,.84,.36,.66],[.1,.1,.92,.74]]]
function sudanGate(k,w){
  const c=w/2,W=0xa0693f,z0=.5,z1=.8,cream=0xefe9dd,ink=0x8a3527,slope=.74,edge=.48,low=1.01,rail=.13
  // 明るい上帯。通路側の面だけ明るく、裏と下端は木色。
  k.box(.06,w-.06,2.1,2.78,z0,z0+.1,cream);k.box(.06,w-.06,2.08,2.78,z0+.1,z1,W,k.S.wood)
  for(const e of [-1,1]){
    const X=x=>e<0?x:w-x,span=(a,b,...r)=>k.box(Math.min(X(a),X(b)),Math.max(X(a),X(b)),...r)
    // 中央で合う斜材と、その上を埋める奥行30cmの横桟。
    k.plate([[X(edge),low],[c,low+slope*(c-edge)],[c,low+rail+slope*(c-edge)],[X(edge),low+rail]],z0-.03,W,k.S.wood,z1-z0+.05)
    for(let i=0;i<10;i++){const y=1.99-.087*i;span(edge,edge+(y-low-rail)/slope+.02,y-.022,y,z0,z1,W,k.S.wood)}
    if(e>0)k.box(w-edge,w-.05,.016,2.1,z0,z1,0xddd5c6)
    k.stop.box(Math.min(X(0),X(1.38)),Math.max(X(0),X(1.38)),z0,z1)
  }
  // 左に赤茶の立体英字、右に立体の片仮名。書体は噴水文字の骨格で代用し、比率だけ帯に合わせる。
  let x=.3;for(const ch of 'SUDAN'){const g=GLYPH[ch],t=.36/.72;for(const p of g.f)k.plate(p.map(([a,b])=>[x+a*t,2.24+(b-.2)*t]),z0-.036,ink,0,.036);x+=g.w*t+.052}
  KANA.forEach((q,i)=>{for(const [a,b,u,v] of q){const l=Math.hypot(u-a,v-b),n=[-(v-b)/l*.07,(u-a)/l*.07],o=3.98+i*.36,t=.33;k.plate([[a-n[0],b-n[1]],[u-n[0],v-n[1]],[u+n[0],v+n[1]],[a+n[0],b+n[1]]].map(([g,h])=>[o+g*t,2.25+h*t]),z0-.036,ink,0,.036)}})
  // 左端の消火器。
  k.lathe(.25,.3,[[.05,.075],[.46,.075],[.53,.03],[.56,.03],[.56,0]],0xc62424,{n:12});k.tube([[.25,.55,.3],[.34,.5,.28],[.35,.2,.27]],.012,0x1c1c1e,0,5);k.stop.disc(.25,.3,.09)
}
// 大きな葉の鉢。split は切れ込みのある葉。
function broadleaf(k,x,z,{r=.2,h=.42,tall=1.5,n=26,size=.24,split,pot=0x6f7274,col=[0x2f6330,0x3d7a3a,0x264f28]}){
  k.lathe(x,z,[[.016,r*.74],[h,r],[h,r*.88],[h-.05,r*.86,0x3b3027],[h-.05,0,0x3b3027]],pot,{n:16});k.stop.disc(x,z,r)
  if(!split)k.tube([[x,h-.05,z],[x+.03,h+(tall-h)*.5,z+.02],[x,tall-.1,z]],[.02,.016,.008],0x5d4a35,0,6)
  if(k.mobile)n=Math.ceil(n*.6)
  for(let i=0;i<n;i++){
    const a=i*2.39996,v=(i+.5)/n,lift=split?.5+.5*sin(i*1.9):.35+.4*sin(i*2.3),y=split?h-.03:h+.08+(tall-h-.2)*v,l=size*(.8+.35*sin(i*3.7)**2),e=[cos(a),sin(a)],m=split?.12+.2*((i*.618)%1):.05
    if(split)k.tube([[x,y,z],[x+e[0]*m*.7,y+(tall-h)*(.35+.5*v),z+e[1]*m*.7],[x+e[0]*m,y+(tall-h)*(.3+.6*v),z+e[1]*m]],.007,0x4a7a3c,0,4)
    const Y=split?y+(tall-h)*(.3+.6*v):y,P=(t,b)=>[x+e[0]*(m+l*t)-e[1]*b*l,Y+l*(lift*t-.75*t*t)+Math.abs(b)*l*.22,z+e[1]*(m+l*t)+e[0]*b*l],q=col[i%col.length]
    for(const s of [-1,1])if(split)for(const [t,b] of [[.02,.34],[.34,.46],[.66,.34]])k.face([P(t,0),P(t+.03,s*b*.9),P(t+.26,s*b),P(t+.3,0)],q)
      else k.face([P(0,0),P(.3,s*.26),P(.72,s*.34),P(1,0)],q)
  }
}
function sudanFountain(k){
  const wood=0xa8754a,black=0x191a1c,r=k.signs.cell('sdStone'),rnd=i=>{const v=sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)}
  // 床に敷いた白い帯、黒い盆、両側の木箱。通行はまとめて止める。
  k.flat([[2.32,2.45],[3.15,2.45],[3.15,6.7],[2.32,6.7]],.026,0xdad1be,k.S.carpet)
  k.stop.box(2.41,3.1,3,6.17)
  const cut=[3,3.635,4.255,4.87,5.485,6.17]
  for(let i=0;i<5;i++){const a=cut[i]+(i?.006:0),b=cut[i+1]-(i<4?.006:0);k.box(2.575,2.925,.016,.185,a,b,black,0,'t')
    k.flat([[2.6,a+.022],[2.9,a+.022],[2.9,b-.022],[2.6,b-.022]],.172,0x94979a,k.S.carpet)
    for(const [x0,x1,p,q] of [[2.575,2.6,a,b],[2.9,2.925,a,b],[2.6,2.9,a,a+.022],[2.6,2.9,b-.022,b]])k.flat([[x0,p],[x1,p],[x1,q],[x0,q]],.186,0x2a2b2e)}
  for(const [a,b] of [[3,4.194],[4.206,5.174],[5.186,6.17]])for(const [x0,x1] of [[2.41,2.568],[2.932,3.1]]){k.box(x0,x1,.016,.17,a,b,wood,k.S.wood,'t');k.flat([[x0,a],[x1,a],[x1,b],[x0,b]],.15,0x3c4a2a)
    for(const x of [x0,x1-.014])k.flat([[x,a],[x+.014,a],[x+.014,b],[x,b]],.171,wood,k.S.wood)}
  // 注意札は両端の床から立て掛ける。
  k.face([[2.62,.02,2.93],[2.9,.02,2.93],[2.9,.216,2.985],[2.62,.216,2.985]],0xffffff,k.S.print,(q=>[[q[0],q[3]],[q[2],q[3]],[q[2],q[1]],[q[0],q[1]]])(k.signs.cell('sdTouch')))
  k.face([[2.9,.02,6.24],[2.62,.02,6.24],[2.62,.216,6.185],[2.9,.216,6.185]],0xffffff,k.S.print,(q=>[[q[0],q[3]],[q[2],q[3]],[q[2],q[1]],[q[0],q[1]]])(k.signs.cell('sdTouch')))
  // 割石の5文字。全ての面で同じ石の版を使い回す。
  const uv=(a,y)=>[r[0]+(r[2]-r[0])*Math.max(0,Math.min(1,a/.52)),r[3]+(r[1]-r[3])*(y-.2)/.72]
  const pool=(a,b,y)=>{const m=(a+b)/2,h=(b-a)*.3,g=k.S.glow,q=(p,o,t,v,c)=>k.face([[p,y+c,t],[o,y+c,t],[o,y+c,v],[p,y+c,v]],c<.002?0x262b66:0x1f2be0,g);q(a,b,.016,DEEP-.016,.001);q(m-h,m+h,.034,DEEP-.034,.003)
    k.lathe(m,DEEP/2,[[0,.024],[.016,.018],[.026,0]],0x4f7dff,{n:7,style:g,y:y+.003});k.lathe(m+.004,DEEP/2,[[.016,.012],[.036,0]],0xd6f0ff,{n:5,style:g,y:y+.003})}
  const lit=(a,y0,b,y1,s)=>{for(let j=0;j<3;j++){const t=j/3,u=(j+1)/3,p=v=>[a+(b-a)*v+s*.0025,y0+(y1-y0)*v];k.face([[...p(t),.004],[...p(t),DEEP-.004],[...p(u),DEEP-.004],[...p(u),.004]],[0x2b3bff,0x1b27b4,0x141a62][j],k.S.glow)}}
  for(const [ch,z] of LETTERS)k.turn(2.83,z,HALF,()=>{
    const g=GLYPH[ch]
    for(const p of g.f)for(const t of [0,DEEP])k.face(p.map(([a,y])=>[a,y,t]),0xffffff,k.S.print,p.map(([a,y])=>uv(a,y)))
    for(const o of g.e)o.forEach((a,i)=>{const b=o[(i+1)%o.length],flat=Math.abs(a[1]-b[1])<.4*Math.abs(a[0]-b[0]);k.face([[...a,0],[...b,0],[...b,DEEP],[...a,DEEP]],flat?0x2b2c2f:0xffffff,flat?k.S.satin:k.S.print,flat?undefined:[uv(.02,a[1]),uv(.02,b[1]),uv(.155,b[1]),uv(.155,a[1])])})
    // 上端の石の縁と、青く光る水。
    const cap=(a,b)=>{k.box(a-.006,b+.006,.894,.924,-.006,DEEP+.006,0x707174,k.S.satin);pool(a+.012,b-.012,.925)}
    ;({S(){cap(.11,.4);pool(.15,.49,.661);pool(.04,.34,.401);lit(.13,.66,.13,.79,1);lit(.36,.4,.36,.51,-1)},U(){cap(0,.115);cap(.345,.46)},D(){cap(0,.33);pool(.15,.34,.361);lit(.35,.36,.35,.79,-1)},A(){cap(.17,.34);pool(.2,.292,.501);lit(.296,.5,.255,.75,-1)},N(){cap(0,.15);cap(.38,.51)}})[ch]()
  })
  // 造花。写真で読める色の区切りに従い、赤い花と淡桃の睡蓮、丸葉、細葉を木箱から立ち上げる。
  const bloom=(x,y,z,s,lotus,i)=>{
    const t=rnd(i+9)*6.28,n=[s*(.35+.75*rnd(i+5)),.35+.5*rnd(i+15),1.1*(rnd(i+7)-.5)],l=Math.hypot(...n);n.forEach((v,j)=>n[j]=v/l)
    const a=[n[1],-n[0],0],m=Math.hypot(...a);a.forEach((v,j)=>a[j]=v/m);const b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]]
    const P=(g,c,h)=>[0,1,2].map(j=>[x,y,z][j]+g*(cos(c)*a[j]+sin(c)*b[j])+h*n[j])
    if(lotus)for(const [g,h,q,c] of [[.06,.022,k.mobile?6:8,0xf4d9cd],[.046,.046,k.mobile?4:6,0xf2b9b8]])for(let j=0;j<q;j++){const e=t+j*6.283/q+h*9;k.face([P(.008,e,0),P(g*.62,e-.32,h*.5),P(g,e,h),P(g*.62,e+.32,h*.5)],c)}
    else{const g=.036+.014*rnd(i+3);for(let j=0;j<5;j++){const e=t+j*1.2566;k.face([P(.004,e,0),P(g*.8,e-.52,.022),P(g*1.06,e+.1,.008),P(g*.84,e+.56,.026)],[0xc8161d,0xdb2529,0xb20f17][(i+j)%3])}}
    k.face([P(.006,t,.004),P(.006,t+2.1,.004),P(.004,t+1,lotus?.03:.05)],0xe9bf45)
  }
  const row=(x,s,parts)=>{let i=s>0?0:400;for(const [z0,z1,n,lotus] of parts){for(let j=0;j<n;j++,i++){const z=z0+(z1-z0)*(j+.5)/n;bloom(x+s*(-.045+.13*rnd(i)),(lotus?.23:.19)+.15*rnd(i+1),z+.05*(rnd(i+2)-.5),s,lotus,i)
      if(lotus&&j%2===0){const X=x+s*(.09*rnd(i+4)-.02),Z=z+.04,Y=.2+.08*rnd(i+6),q=.05+.02*rnd(i+8);k.face([0,1,2,3,4,5].map(e=>[X+q*cos(e*1.047),Y+.012*(e%2),Z+q*sin(e*1.047)]),0x2f6a3e)
        k.lathe(X+s*.03,Z+.07,[[Y+.02,.004],[Y+.045,.014],[Y+.075,0]],0xe58aa6,{n:5})}}}
    const g=k.mobile?170:430;for(let j=0;j<g;j++){const z=3.02+3.12*rnd(j+700+i),h=rnd(j+900),fall=j%5===0,X=x+s*(fall?.085+.03*h:-.075+.155*rnd(j+800)),y=fall?.1+.1*h:.155+.16*h*h,a=6.28*rnd(j+60),q=.026+.022*rnd(j+70);k.face([[X,y,z],[X+q*cos(a),y+q*.7,z+q*sin(a)],[X+q*1.7*cos(a+.3),y+q*(fall?-.4:.9),z+q*1.7*sin(a+.3)],[X+q*cos(a+.7),y+q*.3,z+q*sin(a+.7)]],[0x4c7a38,0x6b9450,0x35602f,0x87a566][j%4])}}
  row(3.02,1,[[3.03,4.14,30,0],[4.06,5.02,12,1],[4.96,6.14,34,0]]);row(2.49,-1,[[3.05,4.15,9,1],[4.18,4.95,16,0],[5.15,6.1,8,1]])
}
// 横顔や動物を彫った低い椅子。背板と座板を差し込む形で、横顔だけ写真の輪郭に合わせる。
function carvedSeat(k,s,{face,flip,back=0xa9825a,hair=0x5e3b2c}){
  k.turn(.72,s,HALF,()=>{
    const m=flip?-1:1,P=l=>l.map(([a,y])=>[a*m,y])
    if(face){
      k.plate(P([[-.12,.1],[.1,.1],[.07,.3],[.05,.36],[.13,.38],[.12,.42],[.15,.45],[.13,.5],[.19,.54],[.15,.63],[.13,.68],[-.12,.68],[-.15,.5],[-.1,.36]]),-.02,back,k.S.satin,.05)
      k.plate(P([[.16,.66],[.12,.76],[.02,.82],[-.1,.82],[-.19,.74],[-.2,.6],[-.15,.48],[-.12,.62],[-.04,.68]]),-.032,hair,k.S.wicker,.07)
      k.plate(P([[.04,.57],[.13,.585],[.12,.61],[.05,.605]]),-.026,0x2a1a15);k.plate(P([[.06,.555],[.115,.56],[.09,.572]]),-.027,0xe5d9c4)
      k.plate(P([[-.12,.1],[.1,.1],[.07,.3],[.05,.36],[-.1,.36]]),-.027,0x5b4350,k.S.satin)
    }else{
      k.plate([[-.17,.08],[.17,.08],[.19,.3],[.15,.6],[.06,.74],[-.07,.73],[-.16,.58],[-.19,.3]],-.02,back,k.S.wood,.045)
    }
    // 座板は手前へ伸び、左右に開いた脚が支える。
    k.plate([[-.2,.25],[.2,.25],[.2,.28],[-.2,.28]],-.4,0xb98a4e,k.S.wood,.4)
    for(const e of [-1,1])k.tube([[e*.12,.25,-.3],[e*.15,.13,-.27],[e*.21,.03,-.33]],[.05,.045,.035],0x33211d,k.S.satin,6)
    k.sign('sdSeat',-.08,.285,-.05,.15,.1)
  });k.stop.disc(.93,s,.27)
}
function djembe(k,x,z){
  k.lathe(x,z,[[.016,.128,0x1c1718],[.05,.132,0x1c1718],[.05,.132,0xb3262a],[.085,.122,0xb3262a],[.085,.12,0x3a3a26],[.2,.09,0x4a4426],[.28,.082,0x3a3020],[.3,.088,0x7d1c1a],[.36,.13],[.44,.165],[.55,.185]],0x7d1c1a,{n:18,style:k.S.satin})
  k.lathe(x,z,[[.55,.186],[.572,.186],[.582,.172],[.582,0]],0xf0ebdf,{n:18});k.lathe(x,z,[[.29,.094],[.33,.098]],0xc0282a,{n:18});
  for(let i=0;i<(k.mobile?9:16);i++){const a=i*6.283/(k.mobile?9:16);k.tube([[x+.168*cos(a),.35+.03,z+.168*sin(a)],[x+.19*cos(a),.54,z+.19*sin(a)]],.0045,0x1d1516,0,3)}
  for(let i=0;i<8;i++){const a=i*.785;k.face([[x+.121*cos(a),.1,z+.121*sin(a)],[x+.121*cos(a+.6),.1,z+.121*sin(a+.6)],[x+.094*cos(a+.3),.235,z+.094*sin(a+.3)]],i%2?0xc9a640:0x6f8f3a)}
  k.stop.disc(x,z,.18)
}
// 右壁の棚。白い台、黒い細枠の二連、棚板下の線状の灯り、楽器と革・木の品。
function sudanShelf(k){
  const wood=0xb0764a,z0=3.28,z1=5.34
  k.box(4.83,5.53,.016,.05,z0+.03,z1-.03,0x35322f);k.box(4.8,5.53,.05,.36,z0,z1,0xeceae5,0,'t');k.box(4.78,5.53,.36,.4,z0-.02,z1+.02,wood,k.S.wood);k.stop.box(4.8,5.53,z0,z1)
  for(const [a,b] of [[3.4,4.24],[4.38,5.24]]){
    for(const x of [4.88,5.47])for(const z of [a,b])k.box(x-.012,x+.012,.4,2,z-.012,z+.012,0x17181a,k.S.metal,'bt')
    k.box(4.85,5.5,2,2.04,a-.03,b+.03,wood,k.S.wood);k.box(4.9,4.918,1.978,1.996,a+.03,b-.03,0xfff1d2,k.S.glow)
  }
  // 奥の一連だけ中段の板があり、瓢箪・盆・革鞄が載る。最下段の板の高さは人に隠れて未確認。
  k.box(4.9,5.5,1.48,1.51,4.38,5.24,wood,k.S.wood);k.box(4.9,4.918,1.46,1.478,4.41,5.21,0xfff1d2,k.S.glow);k.box(4.9,5.5,.93,.955,4.38,5.24,wood,k.S.wood)
  const gourd=(x,y,z,q,c)=>k.lathe(x,z,[[0,.04*q],[.05*q,.085*q],[.12*q,.092*q],[.18*q,.05*q],[.23*q,.062*q],[.28*q,.055*q],[.32*q,.02*q],[.4*q,.008*q]],c,{n:12,y,style:k.S.satin})
  gourd(5.12,1.51,5.08,1,0xd9a63c);gourd(5.1,1.51,4.86,1.12,0xd29a30)
  k.lathe(5.14,4.58,[[0,.1],[.03,.17],[.05,.18],[.035,.15],[.03,0]],0x6d2219,{n:16,y:1.51,style:k.S.satin});k.lathe(5.14,4.58,[[.07,.09],[.1,.16],[.125,.17],[.11,.14],[.1,0]],0xa4552a,{n:16,y:1.51,style:k.S.satin});for(let i=0;i<7;i++)k.ball(5.14+.09*cos(i*.9),1.635,4.58+.1*sin(i*.9),.03,.024,.042,0xd9c39c,0,6)
  for(const [z,q] of [[5.05,1],[4.8,.92],[4.55,1.05]]){k.crate(5.14,.955,z,.12,.26*q,.22,0xb9803c,k.S.satin);k.face([[5.076,.955+.12*q,z-.105],[5.076,.955+.12*q,z+.105],[5.07,.955+.265*q,z+.112],[5.07,.955+.265*q,z-.112]],0xa8702f,k.S.satin);k.tube([[5.14,.955+.26*q,z-.08],[5.13,.955+.4*q,z],[5.14,.955+.26*q,z+.08]],.008,0x8f5d28,0,4)}
  // 手前の一連は棒から革飾りと瓢箪を吊る。
  k.tube([[4.94,1.9,3.42],[4.94,1.9,4.22]],.008,0xc9c5ba,k.S.metal,5)
  for(const [z,c,g] of [[4.12,0xc2187a],[3.94,0xc53a2c],[3.74,0x8d6238,1],[3.55,0xa81c58]]){k.tube([[4.94,1.9,z],[4.95,1.74,z]],.005,0xd8c9a8,0,4);if(g)k.lathe(4.95,z,[[1.53,0],[1.55,.045],[1.62,.062],[1.69,.04],[1.74,.016]],c,{n:10,style:k.S.satin});else{k.lathe(4.95,z,[[1.56,.012],[1.6,.042],[1.67,.05],[1.73,.018]],c,{n:8,style:k.S.satin,sx:.6});for(const e of [-1,1])k.tube([[4.95,1.6,z+e*.03],[4.95,1.53,z+e*.045]],.008,c,0,4)}}
  // 台の上：黒い舌太鼓、小太鼓、網掛けの振り物、木琴、親指ピアノ。
  const tongue=(x,z,q)=>{k.lathe(x,z,[[.4,q*.6],[.43,q*.96],[.47,q],[.5,q*.9],[.525,q*.5],[.53,0]],0x1f2022,{n:18,style:k.S.satin});for(let i=0;i<6;i++){const a=i*1.047;k.tube([[x+q*.35*cos(a),.529,z+q*.35*sin(a)],[x+q*.62*cos(a),.519,z+q*.62*sin(a)]],.004,0x3c3e41,0,3)}}
  tongue(5.02,3.5,.1);tongue(5.16,3.72,.14)
  k.lathe(5.25,3.98,[[.4,.075],[.44,.085],[.52,.08],[.54,.086],[.545,.08],[.545,0,0xe6d8b6]],0x7b5a34,{n:12,style:k.S.wicker})
  k.ball(4.98,.455,3.96,.055,.052,.055,0x3b2a1d,k.S.wicker,10);k.tube([[4.98,.45,4],[4.95,.43,4.16]],.013,0x8a5c33,k.S.wood,5)
  for(let i=0;i<11;i++){const l=.34-.016*i;k.box(5.12-l/2,5.12+l/2,.47,.49,4.3+i*.043,4.334+i*.043,[0x9a5e34,0xa96b3c][i%2],k.S.wood)}for(const x of [5.03,5.21])k.box(x-.012,x+.012,.4,.47,4.28,4.78,0x4a3021,k.S.wood)
  for(const z of [4.94,5.14]){k.box(4.97,5.13,.4,.435,z-.07,z+.07,0x8b5a33,k.S.wood);for(let i=0;i<7;i++)k.box(4.99,5.075+.006*(3-Math.abs(i-3)),.445,.449,z-.052+i*.017,z-.044+i*.017,0xb9bcc0,k.S.metal,'b')}
}
// 9月30日に写る白い長衣と、柄物を頭からまとう人形。
function sudanDress(k){
  const black=0x141517
  k.turn(4.72,2.94,-HALF,()=>{
    const g=0xdde2ec,z=0,x=0
    k.lathe(x,z,[[.13,.225],[.5,.215],[.95,.2],[1.2,.19],[1.36,.175],[1.44,.13],[1.49,.07]],g,{n:18,style:k.S.cloth,sz:.72});k.lathe(x,z,[[1.47,.058],[1.56,.052]],black,{n:10,style:k.S.satin});k.ball(x,1.67,z,.082,.125,.098,black,k.S.satin,12)
    k.lathe(x,z,[[1.725,.098],[1.785,.096],[1.795,.085],[1.795,0]],0xf1f0ee,{n:14,style:k.S.wicker})
    for(const e of [-1,1]){k.tube([[e*.1,1.445,0],[e*.185,1.39,0],[e*.225,1.2,.01],[e*.25,.94,-.02],[e*.255,.76,-.04]],[.03,.062,.066,.07,.074],g,k.S.cloth,9);k.post(e*.08,.0,.03,.14,.035,black,k.S.satin,7)}
    // 肩から前へ垂らす白い肩掛け。
    k.sheet(12,3,(a,b)=>{const t=PI*(1.08+1.02*a);return [(.13+.05*b)*cos(t)*1.05,1.47-.07*b-.13*sin(PI*a)**2,(.1+.055*b)*sin(t)-.02]},0xf4f3f4,k.S.cloth);k.sheet(3,8,(a,b)=>[-.17+.12*a,1.38-.72*b,-.165-.012*sin(b*9)-.012*sin(a*6)],0xf4f3f4,k.S.cloth)
    k.crate(0,.016,0,.36,.014,.36,0x1c1d20,k.S.metal);k.stop.disc(0,0,.26)
  })
  k.turn(4.74,2.4,-HALF,()=>{
    const q=k.signs.cell('sdCloth'),R=[[.05,.23],[.5,.25],[.95,.245],[1.25,.225],[1.38,.2],[1.47,.145],[1.56,.108],[1.66,.106],[1.735,.078],[1.765,.02]]
    k.sheet(26,16,(a,b)=>{const v=b*(R.length-1),i=Math.min(R.length-2,Math.floor(v)),f=v-i,y=R[i][0]+(R[i+1][0]-R[i][0])*f,r=(R[i][1]+(R[i+1][1]-R[i][1])*f)*(1+.05*sin(a*44)*(1-b)),t=a*2*PI;return [r*cos(t),y,r*.8*sin(t)]},0xffffff,k.S.print,(a,b)=>[q[0]+(q[2]-q[0])*(a<.5?a*2:2-a*2),q[3]+(q[1]-q[3])*(b<.5?b*2:2-b*2)])
    k.crate(0,.016,0,.36,.014,.36,0x1c1d20,k.S.metal);k.stop.disc(0,0,.26)
  })
}
const booths={
  palestine(k,{w,d}){
    area(k,'palestine',0xd9d0bf,k.S.marble);lining(k,w,d,3.15,0xf0eeea,0x6d5648,0xf0eeea,0,.9)
    // 会期写真の三連の白いアーチ。北東の壁に合わせて正面が7.7度振れる。
    k.turn(0,.84,-.137,()=>{
      const W=6.12,span=W/3
      for(let i=0;i<3;i++){
        const x=i*span+span/2,r=span/2-.17,top=3.46,p=[]
        const arch=e=>{const t=e*PI;return [x-cos(t)*r,2.36+Math.pow(sin(t),.82)*(.93+.05*sin(t))]}
        for(let j=0;j<=18;j++)p.push(arch(j/18))
        const poly=[[x-span/2,2.36],...p,[x+span/2,2.36],[x+span/2,top],[x-span/2,top]]
        k.plate(poly,0,0xe9e2d6,0,.34)
        k.tube(p.map(([a,b])=>[a,b,-.015]),.045,0xd9cfbe,0,6)
      }
      header(k,'h_palestine',0,W,3.46,4.44,-.02,.38,0xe2dacb)
      for(let i=0;i<=3;i++)for(const z of [.17]){
        const x=Math.min(W-.18,Math.max(.18,i*span))
        k.lathe(x,z,[[.016,.21],[.12,.21],[.14,.17],[.24,.18],[.28,.135],[1.92,.12],[1.95,.145],[2.02,.13],[2.2,.2],[2.29,.23],[2.36,.23],[2.36,0]],0xe6dfd2,{n:20})
        for(let j=0;j<10;j++){const a=j*PI/5;k.tube([[x+cos(a)*.15,2.03,z+sin(a)*.15],[x+cos(a)*.21,2.17,z+sin(a)*.21],[x+cos(a)*.17,2.24,z+sin(a)*.17]],.022,0xd4cab7,0,5)}
        k.stop.disc(x,z,.2)
      }
    })
    // 半透明の壁のように吊られた岩のドームの大画面。
    k.sign('dome',2.75,.16,5.55,2.25,3);k.box(2.75,5,3.16,3.2,5.54,5.57,0x2a2a2c);for(const x of [2.85,4.9])k.box(x-.004,x+.004,3.2,5.6,5.55,5.558,0x55585c,k.S.satin,'b')
    k.stop.line([[2.75,5.55],[5,5.55]],.03)
    L(k,()=>{k.framed('arcade',1.45,.72,-.1,1.72,2.1);k.framed('v_forest',3.6,.95,-.1,.82,1.1);k.framed('v_people',4.75,1.2,-.1,.9,.62);k.framed('v_city',6.2,1.1,-.1,1.05,.72);for(const x of [1.5,3.62,4.77,6.2])caption(k,x,.6)})
    B(k,d,()=>{k.framed('v_farm',1.3,1.45,-.1,.5,.62);k.framed('notesWhite',2.05,1.2,-.1,.42,.54);k.box(.12,1.05,.016,2.2,-.12,-.1,0x5b473b,k.S.wood,'b')})
    R(k,w,d,()=>{
      k.sign('h_palestine',4.2,2.45,-.105,2.7,.46);k.sign('v_people',1.1,1.35,-.11,1.05,.72)
      for(const [x,g] of [[5.2,0x9a2433],[6.05,0xdcdcd8]]){
        k.figure(x,-.5,{gown:g,hem:.27,skin:0xd9b594})
        k.lathe(x,-.5,[[1.2,.27],[1.44,.2],[1.62,.13],[1.72,.12],[1.76,.03]],g===0x9a2433?0xab1f36:0xe9e7e1,{n:14,style:k.S.cloth,sz:.8});if(g!==0x9a2433)k.lathe(x,-.5,[[1.7,.118],[1.735,.118]],0x18181a,{n:14})
      }
    })
    k.drumTable(4.7,3.1,.42,.92,0xf4f3f0);k.crate(4.62,.92,3.2,.44,.36,.12,0xd7bfa0,k.S.cloth);k.tube([[4.5,1.28,3.2],[4.52,1.5,3.2],[4.72,1.5,3.2],[4.74,1.28,3.2]],.012,0xece8df)
    k.crate(4.72,.925,2.95,.38,.02,.26,0xb12a5b,k.S.cloth);k.crate(4.86,.94,2.93,.2,.02,.17,0x9a5c33,k.S.cloth)
    k.plinth(1.6,3.3,.96,2.55,3.15,0x54423a,k.S.wood);k.crate(2,.96,2.82,.3,.015,.2,0xf6f5f1);k.goods(2.7,.96,2.85,2,[0x2d5da8,0xefeee9],'bowl',1.2);k.goods(3,.96,2.8,1,[0x2d5da8],'jar',1.2)
    k.plinth(1.1,1.65,.9,6.55,7.1);k.vitrine(1.12,1.63,.9,1.35,6.57,7.08);for(let i=0;i<5;i++)k.goods(1.25+i%3*.13,.9,6.7+(i>>1)*.13,i,[0x2a5ca9,0xe8e2d2],'bowl',.7)
    k.pot(.55,1.75,.2,.42,0xf1f0ec,{tall:1.25,leaf:0x708064});k.pot(5.5,5.2,.2,.42,0xf1f0ec,{tall:1.3,leaf:0x708064})
    spots(k,.3,5.6,2.2,6,3.45)
  },
  mongolia(k,{w,d}){
    area(k,'mongolia',0x3c4147,k.S.carpet);lining(k,w,d,3.15,0x222a31,0x1c242b,0x222a31)
    header(k,'h_mongolia',0,w,2.72,3.86,-.02,.36,0x2d363e)
    for(const x of [.09,w-.09]){k.crate(x,.016,.16,.16,2.72,.32,0x2d363e);k.stop.box(x-.08,x+.08,0,.32)}
    // 貴族の衣装三体と柵。背面の文章は判読できた見出しだけを残す。
    k.sign('mongolText',1.05,.75,d-.115,3.4,2.3);k.box(.55,5.25,.016,.2,d-1.55,d-.1,0x1d2024);k.flat([[2.2,d-3.6],[3.8,d-3.6],[4.3,d-.25],[1.7,d-.25]],.03,0xb9a486,k.S.cloth);k.stop.box(.55,5.25,d-1.6,d)
    k.figure(1.65,d-.8,{y:.2,gown:0xc29a4c,hem:.34,skin:0xe4ddd2,trim:[[.06,.2,0x9c3b2e],[.98,1.06,0x5c4425]]});k.lathe(1.65,d-.8,[[1.5,.3],[1.72,.14],[1.92,.1],[2,.02]],0xb79261,{n:14,style:k.S.cloth})
    k.lathe(3.05,d-.75,[[.2,.5],[.55,.42],[.78,.32],[1.05,.2],[1.42,.22],[1.5,.07]],0xb98a35,{n:16,style:k.S.cloth,sz:.95});k.ball(3.05,1.62,d-.76,.085,.12,.095,0xe4ddd2,0,12);k.lathe(3.05,d-.75,[[1.68,.1],[1.8,.075],[2.12,.09],[2.2,.13],[2.24,0]],0xc02227,{n:12});for(const e of [-1,1]){k.tube([[3.05+e*.2,1.4,d-.78],[3.05+e*.38,1.08,d-.98],[3.05+e*.2,.86,d-1.18]],[.085,.08,.05],0xae3a2c,k.S.cloth);k.tube([[3.05+e*.09,1.55,d-.86],[3.05+e*.12,1.12,d-.98]],.02,0x18181a)}
    k.figure(4.35,d-.78,{y:.2,gown:0x5f5a4f,hem:.28,skin:0x3b3935,style:k.S.metal,trim:[[.1,.42,0x77705f],[.52,.8,0x77705f],[1.1,1.24,0x8a7b55]]});k.lathe(4.35,d-.78,[[1.62,.14],[1.78,.125],[1.9,.04],[2.06,.012]],0x6b665b,{n:12,style:k.S.metal})
    k.crate(2.35,.2,d-.9,.42,.5,.38,0x8b3a28,k.S.cloth);k.lathe(2.35,d-.9,[[.72,.06],[.76,.15],[.78,.16]],0xe6e2d6,{n:14})
    k.sheet(8,6,(a,b)=>[.72+.52*a,.62+.3*sin(PI*b)+.12*(2*a-1)**2,d-1.28+.62*b],0xb5202c,k.S.cloth);for(const e of [.75,1.22])k.box(e-.015,e+.015,.2,.75,d-1.05,d-.95,0x26231f)
    k.queue([[1.2,d-1.95],[4.6,d-1.95]],0x202124,0x232428)
    k.framed('v_alps',4.62,2.28,d-.17,.95,.52)
    // 左右のケース。金印は虎形の鈕、台座と赤い盆を別に造形。
    L(k,()=>{
      k.sign('mongolCoins',.6,1.05,-.11,2.6,1.9);k.plinth(.55,3.15,.96,-.86,-.12,0x24282c);k.vitrine(.58,3.12,.96,1.6,-.84,-.14)
      k.crate(1.2,.97,-.5,.36,.035,.32,0xb42a28);k.crate(1.2,1.005,-.5,.25,.045,.22,0xc09233,k.S.metal);k.ball(1.2,1.12,-.5,.085,.055,.055,0xd9a93c,k.S.satin,10);k.ball(1.12,1.18,-.5,.045,.042,.04,0xd9a93c,k.S.satin,9);for(const [a,b] of [[-.05,-.03],[-.05,.03],[.05,-.03],[.05,.03]])k.tube([[1.2+a,1.1,-.5+b],[1.2+a,1.05,-.5+b]],.016,0xd9a93c,k.S.satin,6)
      k.crate(1.72,.965,-.5,.34,.006,.24,0xf0dfd8);k.crate(.8,.97,-.5,.18,.05,.12,0xad7a2d,k.S.metal);k.lathe(2.6,-.5,[[.96,.12],[1.02,.1],[1.24,.13],[1.33,.05]],0x7a2b25,{n:12,style:k.S.cloth});for(let i=0;i<9;i++)k.ball(2.33+.066*i,1,-.67+.03*sin(i),.025,.02,.025,0xe6dcc2,0,6)
      k.lathe(3.75,-.55,[[.016,.28],[.14,.3],[.16,.21],[.55,.25],[.78,.2],[.98,.22],[1.12,.1],[1.22,.115],[1.33,.17],[1.36,.13],[1.46,.07],[1.47,0]],0xcfc4ae,{n:14});k.ball(3.75,1.24,-.56,.11,.14,.12,0xd4cab6,0,10);k.stop.disc(3.75,-.55,.3)
      k.sign('notesDark',4.4,1.1,-.11,1.3,1.6);k.sign('notesDark',5.8,1.1,-.11,1.1,1.6)
    })
    R(k,w,d,()=>{k.plinth(3.3,5.9,.92,-.8,-.12,0x24282c);k.vitrine(3.33,5.87,.92,1.5,-.78,-.14);for(let i=0;i<8;i++)k.goods(3.6+i*.29,.93,-.45,i,[0x9c7a3d,0x6a4a2a,0xc9a55c],['bowl','jar','box'][i%3],.8);k.tv('v_alps',3.7,1.75,-.11,1.7);k.sign('notesDark',6.3,1.1,-.11,1.2,1.6)})
    for(const [x,e] of [[1.3,1],[4.6,-1]]){k.tube([[x,2.85,d-1.1],[x+e*.28,2.92,d-1.2],[x+e*.62,3.14,d-1.3]],[.09,.045,.02],0x7a4b2a,k.S.wood,7);k.ball(x-e*.05,2.84,d-1.08,.11,.06,.1,0x6b3f22,k.S.wood)}
    k.sheet(4,2,(a,b)=>[2.45+1.1*a,3.42+.12*sin(PI*b),1.4+1.9*b],0xb39165,k.S.cloth)
    spots(k,.4,5.6,d-2.3,6)
  },
  burkina(k,{w,d}){
    area(k,'burkina',0xa58f80,k.S.carpet);lining(k,w,d,3,0xefedea,0xd9dfe2,0xefedea)
    header(k,'h_burkina',0,w,2.7,3.78,-.02,.4,0x5b2b1c);for(const x of [.11,w-.11]){k.crate(x,.016,.18,.22,2.69,.4,0x5b2b1c,k.S.wood);k.stop.box(x-.11,x+.11,0,.4)}
    // 左壁は階段状に高さが変わり、布縁の額が掛かる。
    L(k,()=>{for(let i=0;i<5;i++){const x=.6+i*1.45;k.box(x,x+1.45,2.6+(i%2?.3:0),2.99+(i%2?.18:-.16),-.13,-.1,0xefedea);k.box(x,x+1.45,2.72+(i%2?.3:0),2.78+(i%2?.3:0),-.14,-.13,0x2f5e85)}for(const [i,s] of ['v_people','v_farm','ssD','v_city','ssB','v_people'].entries())k.framed(s,.75+i*1.18,1.22+.16*(i%2),-.1,.84,.62,[1,0],{edge:0x8a5b36});for(let i=0;i<6;i++)caption(k,.8+i*1.18,.98)})
    R(k,w,d,()=>{
      for(let i=0;i<4;i++){k.framed('notesWhite',.9+i*1.62,1.55,-.1,.62,.44,[1,0],{edge:0x2f6f8a})}
      // 手書き解説の横に掛かるコラと太鼓。
      k.ball(1.85,1.42,-.2,.17,.2,.1,0xb98c55,k.S.wood);k.tube([[1.85,1.5,-.22],[1.83,2.55,-.19]],.02,0x5e3d22,k.S.wood);k.lathe(3.52,-.22,[[1.45,.13],[1.65,.065],[1.85,.13]],0x5c3724,{n:14,style:k.S.wood});for(let i=0;i<8;i++){const a=i*PI/4;k.tube([[3.52+.13*cos(a),1.46,-.22+.13*sin(a)],[3.52+.13*cos(a),1.84,-.22+.13*sin(a)]],.006,0xd8c39a,0,4)}
      k.box(4.9,5.5,1.42,1.98,-.13,-.1,0xa8703b,k.S.wood);for(let i=0;i<7;i++)k.tube([[4.93+i*.09,1.45,-.15],[4.93+i*.09,1.95,-.15]],.017,0xc68e52,k.S.wood,5)
      k.shelf(6.2,7.9,.5,2.2,-.42,-.1,1,4,0x2d4f77,{back:0x24446b});for(let i=0;i<18;i++)k.goods(6.35+(i%6)*.27,.52+Math.floor(i/6)*.425,-.26,i,[0x4e2f1e,0x7a4a28,0xad7b3f],i%2?'carving':'bowl',.72);k.stop.box(6.2,7.9,-.42,-.1)
    })
    B(k,d,()=>{k.sign('v_city',.6,.55,-.105,4.8,2.35);k.box(2.2,2.7,.55,2.7,-.12,-.11,0x7fc4b0)})
    // 樹下の語り部を刺した布の衝立、その前の八角台のバラフォン。
    k.plate([[1.9,.42],[2.12,.3],[4,.3],[4.22,.42],[4.22,1.3],[4.02,1.48],[2.1,1.48],[1.9,1.3]],4.6,0xc7a985,k.S.wood,.06);k.sign('griot',2.13,.42,4.59,1.86,1.02);k.stop.box(1.9,4.22,4.55,4.7)
    k.place(...k.plan(3,3.35),-HALF,()=>{const p=[];for(let i=0;i<8;i++)p.push([cos(i*PI/4+.39)*.95,sin(i*PI/4+.39)*.72]);k.flat(p,.42,0x8a4e34,k.S.wood);p.forEach((a,i)=>{const b=p[(i+1)%8];k.face([[a[0],.02,a[1]],[b[0],.02,b[1]],[b[0],.42,b[1]],[a[0],.42,a[1]]],0x7a4530,k.S.wood)});k.stop.disc(0,0,.86)
      for(let i=0;i<17;i++){const x=-.62+i*.077,l=.2+.012*i;k.box(x,x+.06,.6,.622,-l,l,[0x8b5a30,0x9d6a3a,0x7b4c28][i%3],k.S.wood);k.ball(x+.03,.53,(i%2?-1:1)*l*.55,.045,.055,.045,0xb58a4a,0,7)}
      for(const z of [-.24,.24])k.tube([[-.66,.585,z*.86],[.72,.585,z]],.013,0x5b3a20);for(const [x,z] of [[-.66,-.24],[-.66,.24],[.72,-.3],[.72,.3]])k.tube([[x,.42,z],[x,.64,z]],.015,0x5b3a20)
      k.sign('caption',-.5,.424,-.62,.95,.001);k.face([[-.62,.426,.36],[.5,.426,.36],[.5,.426,.66],[-.62,.426,.66]],0xeeeae0)})
    k.stool(4.35,3.1,.2,.42,0x4a2c1c,0x5b3825,3);k.pot(1.45,4.55,.24,.52,0x3b444d,{tall:1.4,leaf:0x6f8c3c});k.pot(4.72,4.55,.24,.52,0x3b444d,{plant:'palm',tall:1.2})
    for(const [x,g] of [[2.55,0x3a5c3c],[3.55,0x26365a]]){k.figure(x,5.25,{gown:g,hem:.25,head:false});k.lathe(x,5.25,[[1.58,.26],[1.62,.22],[1.76,.07],[1.8,0]],0x9c5a35,{n:14,style:k.S.wicker})}
    spots(k,.4,5.6,2,6)
  },
  congo(k,{w,d}){
    // 青紫の照明。区画の光色を床・壁に与え、暖色の線状灯だけは独立に光らせる。
    area(k,'congo',0xc9bfd6,k.S.marble)
    k.room([.74,.63,1.12],()=>{
      lining(k,w,d,3.15,0x352f3e,0x352f3e,0x352f3e)
      const wall=(len,items)=>{for(let i=0;i<4;i++)k.box(.2,len-.2,.55+i*.72,.578+i*.72,-.125,-.1,0xffe3ad,k.S.glow,'b');for(const [key,x,y,a,b] of items)k.framed(key,x,y,-.13,a,b)}
      L(k,()=>wall(d,[['bonobos',.9,1.05,1.5,1.1],['v_forest',2.7,1.2,1.5,.9],['bonobo',4.55,.45,.98,2.45],['okapi',5.85,1.55,1,.75],['bonobos',5.85,.55,1.25,.88],['v_forest',7.3,1.4,1,.6]]))
      B(k,d,()=>wall(w,[['bonobo',.6,.45,.98,2.45],['okapi',1.95,1.3,1.35,1],['bonobos',3.65,1.05,1.7,1.25]]))
      R(k,w,d,()=>wall(d,[['bonobos',.8,1.15,1.5,1.1],['v_forest',2.7,1.15,1.7,.98],['okapi',4.8,1.2,1.3,.97],['v_people',6.5,1.2,1.4,.8]]))
      k.hedge(.35,1.9,.02,.5,d-.62,1,34);k.stop.box(.3,1.95,d-.7,d)
      k.lathe(3.1,d-.7,[[.016,.17],[.1,.17],[.7,.145],[1.15,.18],[1.2,.16],[1.2,0]],0x8c6a7c,{n:14,style:k.S.wicker});k.stop.disc(3.1,d-.7,.2)
      k.plinth(4.3,5.6,.82,d-.95,d-.4,0x5b3a2c,k.S.wood);for(let i=0;i<5;i++)k.goods(4.5+i*.24,.82,d-.68,i,[0x5b3422,0x8a5a34,0xb58a4a],'carving',.95)
      k.plinth(2.4,3.6,.9,3.4,4.1,0x4a4658);k.vitrine(2.43,3.57,.9,1.45,3.43,4.07);for(let i=0;i<5;i++)k.goods(2.6+i*.2,.9,3.72,i,[0x3f7d5b,0xa9743b,0x4d6fb0,0xc4a24a],i%2?'bowl':'box',.8)
    })
    header(k,'h_congo',0,w,2.86,4,-.02,.34,0x2b2e33);for(const x of [.08,w-.08]){k.crate(x,.016,.16,.16,2.85,.3,0x2b2e33);k.stop.box(x-.08,x+.08,0,.3)}
    k.framed('congoMap',3.55,.35,.62,1.75,2.18,[1,0],{edge:0x4a2d1a,rim:.09,depth:.09});k.box(3.5,5.35,.016,.35,.62,.72,0x2b2e33);k.stop.box(3.45,5.4,.5,.75)
    spots(k,2.4,5.8,1.7,4)
  },
  saotome(k,{w,d}){
    area(k,'saotome',0x7f8487,k.S.marble);lining(k,w,d,3.15,0xc8c2b4,0x24392f,0x1a7f73)
    header(k,'saoTitle',4.2,w,2.25,3.95,-.02,.3,0x1a7f73);k.box(0,4.2,2.95,3.95,0,.12,0x24392f);k.sign('rocas',0,2.95,-.008,1.58,1)
    // 赤道碑の縮尺模型。床の古地図は写真で見える陸塊の濃淡だけ。
    k.flat(Array.from({length:32},(_,i)=>[2.35+2*cos(i*PI/16),3.1+2*sin(i*PI/16)]),.03,0x9aa0a2,k.S.marble)
    for(const [x,z,a,b,c] of [[1.5,2.2,.55,.35,0xa9713f],[2.9,2.1,.42,.6,0xb98a55],[1.6,4,.62,.42,0x8d6a49],[3.3,4,.5,.4,0xa9713f]])k.flat(Array.from({length:14},(_,i)=>{const t=i*PI/7;return [x+cos(t)*a*(.8+.2*sin(i*2.7)),z+sin(t)*b*(.8+.2*cos(i*3.1))]}),.036,c)
    const obel=(s,y,h,t,c)=>{const p=(e,r,q)=>[2.35+e[0]*r,q,3.1+e[1]*r],e=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++)k.face([p(e[i],s,y),p(e[(i+1)%4],s,y),p(e[(i+1)%4],t,y+h),p(e[i],t,y+h)],c);k.flat(e.map(v=>[2.35+v[0]*t,3.1+v[1]*t]),y+h,c)}
    obel(.36,.03,1.45,.18,0xd8c6a9);obel(.25,1.48,.06,.25,0xdccdb3);obel(.16,1.54,.08,.21,0xd5c3a7);obel(.3,1.62,.07,.3,0xdccdb3);obel(.13,1.69,.1,.1,0xd5c3a7);k.ball(2.35,2,3.1,.23,.23,.23,0xd2bb98,0,18)
    for(const a of [0,PI/2]){k.tube(Array.from({length:17},(_,i)=>{const t=i*PI/8;return [2.35+.236*cos(t)*cos(a),2+.236*sin(t),3.1+.236*cos(t)*sin(a)]}),.012,0xb9a07c,0,5)};k.lathe(2.35,3.1,[[1.95,.238],[2.05,.238]],0xc4ab85,{n:20});k.stop.disc(2.35,3.1,.4)
    B(k,d,()=>{k.sign('saoWall',.12,.14,-.105,3.95,2.98);k.tv('v_forest',1.25,1.42,-.13,1.42)
      k.box(4.1,4.2,.016,3.15,-1.5,-.1,0x2a2b30);k.stop.box(4.05,4.25,-1.5,-.1);k.turn(4.1,-.12,-HALF,()=>k.sign('artesanato',.55,.3,-.012,.4,2.7))
      const p=k.shelf(4.24,w-.12,.45,2.55,-.46,-.1,2,4,0x35353a,{back:0xd3cec3,style:k.S.wood});for(let j=0;j<4;j++)for(let i=0;i<6;i++){const q=p(i>>1,j);k.goods(q[0]-.28+i%2*.4,q[1],-.3,i*3+j,[0x7d3a26,0xc04a32,0x3f6f3f,0xe0c493,0x3b2a22],['bowl','carving','box','jar'][(i+j)%4],.85)};k.stop.box(4.2,w,-.5,0)})
    for(const [x,z,r] of [[1.1,6.4,.17],[1.9,6.75,.16],[2.9,6.5,.18],[1.4,5.9,.15]]){k.lathe(x,z,[[.02,r],[.43,r*.98],[.43,r*.86,0xc99d62],[.43,0,0xc99d62]],0x6f4b2e,{n:14,style:k.S.wood});k.stop.disc(x,z,r)}
    L(k,()=>{k.sign('rocas',.45,.55,-.105,3.6,2.3);k.shelf(4.4,5.3,.3,2.3,-.4,-.1,1,5,0x5d5148,{style:k.S.wood});for(let i=0;i<20;i++)k.goods(4.55+(i%4)*.2,.32+Math.floor(i/4)*.4,-.25,i,[0xa5672c,0xd8c04a,0x30603f,0x87351f],i%3?'box':'jar',.9);k.stop.box(4.4,5.3,-.42,0)
      k.box(5.9,8.2,.2,2.9,-.125,-.1,0xd6db3c);for(let i=0;i<3;i++)k.sign(['v_coast','v_people','v_farm'][i],6.05+i*.7,1.6,-.13,.62,.46);k.sign('notesWhite',6.1,.4,-.13,.85,1.05,[1,0],3,undefined,0xf4ef9f)})
    R(k,w,d,()=>{k.sign('saoTitle',5.6,.45,-.105,1.95,2.55);k.tv('v_people',3.2,1.35,-.11,1.7);k.plinth(3,5.1,.82,-.65,-.12,0x1a7f73);for(let i=0;i<8;i++)k.goods(3.2+i*.24,.82,-.4,i,[0x7a3f24,0xc98d4a,0x3c6b3b],'mix',.8)})
    spots(k,.4,5.4,2,6)
  },
  tajikistan(k,{w,d}){
    area(k,'tajikistan',0xbdb09b,k.S.carpet);lining(k,w,d,3.1,0xe9e9e7,0xf2f1ee,0x2a62ad)
    header(k,'h_tajik',0,w,2.66,4.42,-.03,.42,0xeceae4);for(const x of [.08,w-.08]){k.crate(x,.016,.2,.16,2.66,.4,0xe5e3dd);k.stop.box(x-.08,x+.08,0,.4)}
    // 後光つきの立体文字は看板面から浮く。面ごとの厚みは写真で約9cm。
    k.box(1.55,w-1.05,3.0,3.03,-.12,-.03,0x8f7c33,k.S.metal)
    for(let i=0;i<5;i++)k.box(.18,1.45,.16+i*.16,.28+i*.16,.55,1.12,0xd8bb63,k.S.wood);k.box(.24,1.4,.016,.94,.6,1.08,0x2c2a26);k.stop.box(.18,1.45,.55,1.12)
    // 氷河の地形模型と透明の覆い。
    k.plinth(3.1,5.1,.82,1.05,2.35,0xe4e6e4);k.vitrine(3.15,5.05,.82,1.28,1.1,2.3)
    k.sheet(22,16,(a,b)=>{const r=Math.abs(sin(a*9+2*sin(b*4)))*.55+Math.abs(sin(b*11+a*5))*.3;return [3.2+1.8*a,.84+.3*r*Math.min(1,8*Math.min(a,1-a,b,1-b)),1.14+1.12*b]},0xdad5cb,0,(a,b)=>[a,b])
    L(k,()=>{
      // 光る棚の並び。項目名は二枚の写真で確認。
      k.box(.55,3.2,.016,2.72,-.45,-.1,0xb98e57,k.S.wood);k.sign('tajLabels',.6,2.28,-.458,2.55,.34);k.stop.box(.55,3.2,-.48,0)
      for(let c=0;c<4;c++){const x=.66+c*.635+(c>1?.02:0);for(let j=0;j<4;j++){const y=.5+j*.43;k.box(x,x+.52,y,y+.36,-.462,-.455,0xf0b545,k.S.glow);for(let i=0;i<4;i++)k.goods(x+.08+i*.12,y+.01,-.5,i+j*4+c*7,[[0xa42d2b,0x2c6d43,0x31579b],[0xd8a03c,0xb8622d,0xefe3c5],[0xe8c987,0x365b99,0xc53a2f],[0x9aa3a8,0x6f7b86,0xd7dadb]][c],['jar','box','jar','box'][c],.62)}}
      k.tv('v_alps',3.55,1.25,-.12,1.5);k.framed('dance',.8,2.86,-.3,.95,.62);k.framed('dance',2,2.86,-.3,.75,.84);k.framed('dance',3.65,2.86,-.12,.95,.62)
      for(const [x,y,s] of [[5.3,1.95,'eagle'],[5.3,1.25,'v_alps'],[6.1,2,'v_people'],[6.1,1.2,'eagle'],[7.05,1.9,'v_alps'],[7.05,1.15,'v_temple']])k.framed(s,x,y,-.1,.62,.48,[1,0],{edge:0x33291f});k.sign('weave',3.75,.35,-.11,1.05,.78)
    })
    B(k,d,()=>{
      k.sign('tajWelcome',.12,.18,-.105,w-.3,2.9);k.box(4.1,4.86,.016,2.05,-.13,-.1,0xc8a878,k.S.wood)
      for(const [x,g,t] of [[1.35,0x1f1d23,0xc9a24b],[3.1,0xf1eee9,0xc12e3e]]){k.crate(x,.016,-.7,.4,.02,.4,0x2a2a2a);k.box(x-.012,x+.012,.03,1.55,-.712,-.688,0x2a2a2a);k.lathe(x,-.7,[[.35,.32],[.9,.25],[1.3,.23],[1.48,.1]],g,{n:16,style:k.S.cloth,sz:.45});for(const e of [-1,1]){k.tube([[x+e*.2,1.38,-.7],[x+e*.42,1.05,-.72],[x+e*.45,.8,-.74]],[.08,.085,.08],g,k.S.cloth);for(let i=0;i<8;i++)k.ball(x+e*.055,.46+i*.115,-.86+.03*Math.abs(i-3),.026,.04,.012,t,0,7)}k.stop.disc(x,-.7,.34)}
      k.framed('weave',1.98,.62,-.95,.6,.74,[1,0],{edge:0xb98d45});for(const e of [-.28,.28])k.tube([[2.28+e*.3,1.55,-.93],[2.28+e*1.6,.02,-1.05]],.014,0x2a2a2a);k.stop.disc(2.28,-.95,.4)
    })
    R(k,w,d,()=>{k.sign('tajGlacier',.35,.55,-.105,2.45,2.45);k.sign('v_alps',2.95,.55,-.105,2.5,2.3);k.tv('v_alps',5.6,1.35,-.11,1.55);k.plinth(5.5,7.3,.78,-.62,-.12,0xe4e6e4);for(let i=0;i<6;i++)k.goods(5.7+i*.28,.78,-.38,i,[0x2d59a5,0xe3b649,0xb9322f],i%2?'bowl':'jar',.95)})
    spots(k,.4,5.6,1.8,7,3.3)
  },
  antigua(k,{w,d}){
    area(k,'antigua',0x868c91,k.S.carpet);lining(k,w,d,3.05,0xf1f0ee,0x8fb7cf,0xefeeec)
    // 天井から下がる二島の円盤。裏面も暗い縁を残す。
    for(const [x,y,z,r,s] of [[2.05,3.1,2.7,.82,'isleA'],[3.35,3.05,5.2,.7,'isleB']]){k.lathe(x,z,[[y,r],[y+.16,r],[y+.16,0]],0x3b2a24,{n:36,style:k.S.wood});const c=k.signs.cell(s),n=32,m=(a,q)=>[c[0]+(c[2]-c[0])*(.5+.5*cos(a)*q),c[3]+(c[1]-c[3])*(.5+.5*sin(a)*q)];for(let i=0;i<n;i++){const a=i*2*PI/n,b=(i+1)*2*PI/n;k.face([[x,y-.004,z],[x+r*cos(a),y-.004,z+r*sin(a)],[x+r*cos(b),y-.004,z+r*sin(b)]],0xffffff,k.S.screen,[m(0,0),m(a,1),m(b,1)])}for(const e of [-1,1])k.box(x+e*r*.7-.004,x+e*r*.7+.004,y+.16,5.7,z-.004,z+.004,0x34363a,0,'b')}
    L(k,()=>{k.sign('antigua',.75,1.55,-.105,2.55,1.16);k.tv('v_coast',3.75,1.25,-.11,1.2);for(let i=0;i<3;i++)k.sign('antPanel',5.25+i*.95,.75,-.105,.86,1.75)
      k.plinth(.95,2.75,.76,-1.45,-.8,0x4b2620,k.S.wood);k.ball(1.4,.87,-1.15,.12,.11,.11,0xe2b72c,0,12);for(const e of [-1,1])k.ball(1.4+e*.055,.91,-1.25,.036,.026,.02,0x17181a,k.S.metal,7);for(let i=0;i<5;i++)k.tube([[1.4,.97,-1.15],[1.4+.07*(i-2),1.09,-1.15+.02*(i%2)]],[.012,.004],0x4f8a34,0,4);k.crate(2.2,.76,-1.12,.34,.13,.22,0xb9935e,k.S.wicker);k.stool(1.85,-.45,.22,.46,0x3a2a20,0x9c7448)})
    B(k,d,()=>{k.tv('v_coast',.55,1.72,-.11,1.45);k.tv('v_coast',2.35,1.72,-.11,1.45);k.tv('v_coast',4.1,1.72,-.11,1.2);for(let i=0;i<4;i++)k.sign('antPanel',.5+i*1.28,.62,-.105,.62,.92);for(let i=0;i<3;i++){k.plinth(.6+i*1.65,1.35+i*1.65,.86,-.75,-.2,0xf3f2f0);k.goods(.85+i*1.65,.86,-.47,i,[0x7a4a2a,0x2c5d63,0xc89c5b],'bowl',1.5);k.goods(1.14+i*1.65,.86,-.47,i+1,[0x7a4a2a,0x2c5d63],'jar',1.3)}})
    // 赤い喉袋の軍艦鳥。丸台と黒い翼を別に作る。
    k.lathe(3.35,4.15,[[.016,.42],[.17,.42],[.19,.39],[.19,0]],0x17181b,{n:28});k.ball(3.27,.52,4.02,.27,.3,.27,0xcf1a22,k.S.satin,20);k.ball(3.5,.6,4.3,.27,.2,.2,0x1d1b1c,0,14);k.tube([[3.42,.72,4.2],[3.36,.93,4.05],[3.26,.95,3.92],[3.2,.72,3.8]],[.09,.055,.045,.012],0x1d1b1c,0,8);for(const e of [-1,1])k.tube([[3.5,.65,4.32+e*.1],[3.68,.7,4.42+e*.22],[3.92,.55,4.52+e*.16]],[.07,.06,.015],0x262223,0,6);k.stop.disc(3.35,4.15,.44)
    // カーニバル衣装。赤い羽根は放射と密度を写真に合わせ、格子布の裾は段で組む。
    const costume=(x,z,s,full)=>{
      k.figure(x,z,{gown:full?0xb25a2d:0x9a7a35,hem:full?.36:.18,waist:.16,skin:0xf0eeea,height:1.74*s})
      if(full)for(let i=0;i<6;i++)k.lathe(x,z,[[.05+i*.13,.52-i*.045],[.17+i*.13,.4-i*.04]],i%2?0xc4702d:0x9c3728,{n:22,style:k.S.cloth})
      const n=k.mobile?40:104,q=full?1:.35
      for(let i=0;i<n;i++){const a=-.55+(i+.5)/n*(PI+1.1),r=(.62+.34*((i*.618)%1))*q,cx=x,cy=(full?1.28:1.6)*s,b=.045,c=[0xc91824,0xe02f35,0x9f1219,0xd8902f][i%9===0?3:i%3],bz=z+.13+.05*(i%3);const e=[cos(a),sin(a)],t=[-e[1]*b,e[0]*b];k.face([[cx+e[0]*.2*q,cy+e[1]*.18*q,bz],[cx+e[0]*r+t[0],cy+e[1]*r+t[1],bz+.03],[cx+e[0]*(r+.16),cy+e[1]*(r+.16),bz+.05],[cx+e[0]*r-t[0],cy+e[1]*r-t[1],bz+.02]],c)}
      for(let i=0;i<(k.mobile?14:34);i++){const a=.15+(i/33)*(PI-.3),l=.2+.12*((i*.618)%1);k.tube([[x+.08*cos(a),1.72*s,z],[x+(.1+l*.7)*cos(a),1.76*s+l*sin(a),z+.03]],[.026,.007],[0xc91824,0xe13a35][i%2],0,4)}
      k.lathe(x,z,[[1.66*s,.105],[1.74*s,.125],[1.79*s,.08]],0xb98f3f,{n:14,style:k.S.metal})
    }
    k.box(4.15,5.5,.016,2.9,1.55,1.63,0xefeeec);k.stop.box(4.15,5.5,1.5,1.68);costume(4.95,.95,1.02,true);costume(4.35,2.25,1,false)
    k.box(4.05,4.35,.88,1.08,.5,.505,0xffffff);k.sign('noTouch',4.05,.88,.49,.3,.2);k.box(4.19,4.21,.016,.88,.5,.52,0x3a3b3e)
    R(k,w,d,()=>{k.lathe(2,-.6,[[.72,.02],[.78,.18],[.92,.3],[1,.31],[1,.27],[.9,.2],[.9,0]],0xb9234f,{n:22,style:k.S.metal});for(let i=0;i<3;i++){const a=i*2.1;k.tube([[2+.28*cos(a),.95,-.6+.28*sin(a)],[2+.33*cos(a),.016,-.6+.33*sin(a)]],.014,0xb0b3b6,k.S.metal,5)}k.stop.disc(2,-.6,.33);k.sign('antPanel',2.8,.7,-.105,1.5,1.8);k.sign('antigua',4.6,1.6,-.105,1.7,.77)})
    spots(k,.4,5.2,1.6,6)
  },
  liberia(k,{w,d}){
    area(k,'liberia',0xa3875f,k.S.plank);lining(k,w,d,3.1,0x8d6d50,0x8b6b4e,null,k.S.wood,.5)
    // 緑化した大屋根の梁と白い国名。左の柱脚まで木の面が続く。
    k.turn(0,0,Math.atan2(1.02,5.42),()=>{const W=5.52;k.box(0,W,2.62,3.72,.02,.55,0x29402a);k.hedge(0,W,2.6,3.74,.01,1,66);k.sign('h_liberia',1.35,2.92,-.075,2.8,.52,[1,0],k.S.screen);for(const x of [.2,W-.2]){k.crate(x,.016,.28,.4,2.62,.5,0x876748,k.S.wood);k.stop.box(x-.2,x+.2,.02,.55)}})
    // 糸で吊った仮面。縦の並びと顔形を変え、目と口は彫り込みとして暗く分ける。
    const mask=(x,y,z,s,i)=>{k.ball(x,y,z,.115*s,.24*s,.07*s,[0x8a5a36,0x6e4427,0xa87246][i%3],k.S.wood,12);k.tube([[x,y+.08*s,z-.07*s],[x,y-.05*s,z-.095*s]],[.014,.026],0x7a4b2b,k.S.wood,5);for(const e of [-1,1])k.ball(x+e*.045*s,y+.06*s,z-.065*s,.026*s,.012*s,.012,0x1c120c,0,6);k.ball(x,y-.12*s,z-.06*s,.035*s,.016*s,.012,0x1c120c,0,6);if(i%2)k.lathe(x,z,[[y+.2*s,.07*s],[y+.31*s,.035*s],[y+.36*s,0]],0x5d3a22,{n:8});k.box(x-.002,x+.002,y+.24*s,3.3,z-.002,z+.002,0x2b2723,0,'b')}
    for(let i=0;i<11;i++)mask(1.15+(i%4)*.52+(i>3?.2:0)+(i>7?.05:0),1.75-Math.floor(i/4)*.42+.1*sin(i*2.2),3.15+.25*Math.floor(i/4),1+.18*sin(i*1.3),i)
    k.box(.9,3.1,3.28,3.34,3.1,3.7,0x5e4530,k.S.wood);k.plinth(.95,3.1,.18,2.95,3.85,0x5e4530,k.S.wood)
    B(k,d,()=>{k.tv('v_forest',.65,1.2,-.11,1.9);k.framed('libPanel',2.95,.98,-.1,2.35,1.85);k.plinth(2.9,5.4,.62,-.78,-.15,0x4c3a2c,k.S.wood);for(let i=0;i<13;i++)k.carving(3.05+i*.18,.62,-.46+.09*(i%2),i,[0x2c1b14,0x523120,0x3b241a][i%3],.95)})
    L(k,()=>{k.tv('v_forest',1.4,1.25,-.11,1.7);k.framed('v_people',3.7,1.3,-.1,1.35,.8);k.sign('notesWhite',5.6,.95,-.105,1.2,1.52)})
    k.wall('liberia',2,len=>{k.box(.06,len-.06,.016,3.1,-.09,-.05,0x8d6d50,k.S.wood);k.tv('v_people',1.3,1.25,-.11,1.6);k.framed('v_farm',3.4,1.3,-.1,1.35,.8);k.sign('notesWhite',5.2,.95,-.105,1.2,1.52);k.pot(6.9,-.42,.2,.42,0x3b3a36,{tall:1.1})})
    k.plinth(3.7,4.9,.98,2.5,3.1,0x7a5b41,k.S.wood);k.crate(4.3,.98,2.8,.36,.24,.02,0x1c1d20)
    spots(k,.5,5,2.1,5)
  },
  marshall(k,{w,d}){
    area(k,'marshall',0x7d92a3,k.S.carpet)
    // 施工写真の寄せ張りカーペット。60cm角に青・水色・淡灰が混じる。
    for(let j=0;j<12;j++)for(let i=0;i<9;i++){const v=(i*7+j*13+i*j)%9;if(v>4)continue;const x=.35+i*.62,z=1.05+j*.61;if(x+.6<w&&z+.6<d-.1)k.flat([[x,z],[x+.6,z],[x+.6,z+.6],[x,z+.6]],.027,[0x5c86a5,0xc9c6b8,0x9fb4bf,0xb7c0bd,0x46718f][v],k.S.carpet)}
    lining(k,w,d,2.95,0x4f7894,0x4f7894,0x4f7894,0,.95)
    for(const [q,len] of [['L',d],['B',w],['R',d]]){const draw=()=>k.sign('lagoon',.1,.03,-.103,len-.2,2.9);q==='L'?L(k,draw):q==='B'?B(k,d,draw):R(k,w,d,draw)}
    k.turn(0,.2,.137,()=>{const W=6.15;header(k,'h_marshall',0,W,2.68,4.08,-.02,.4,0xdedcd6);for(const x of [.09,W-.09]){k.crate(x,.016,.2,.18,2.68,.42,0x353a44);k.stop.box(x-.09,x+.09,0,.42)}})
    // 帆走カヌーの円台。船体、腕木、浮子、三角帆と支索を個別に組む。
    k.drumTable(3.05,3.15,.72,.88,0x9b8573,k.S.wood,0x24201e)
    k.sheet(14,7,(a,b)=>{const t=2*a-1,q=PI*b;return [3.05+t*.66,1.0+.17*t*t+.08-.13*sin(q)*(1-t*t*.7),3.05-.085*cos(q)*(1-t*t)]},0xc88b45,k.S.wood);k.tube([[2.55,1.02,3.62],[3.05,.98,3.65],[3.55,1.02,3.62]],[.012,.034,.012],0xc88b45,k.S.wood)
    for(const x of [2.86,3.24])k.tube([[x,1.13,3.05],[x,1.16,3.35],[x,1.0,3.63]],.013,0xa87338,k.S.wood);k.tube([[3.02,1.08,3.05],[3.0,2.32,3.02]],.013,0xb27c3e,k.S.wood);k.face([[2.98,2.3,3.0],[3.62,1.42,2.98],[2.56,1.18,3.02]],0xd6bd8e,k.S.wicker);for(const p of [[2.42,1.16,3.05],[3.68,1.16,3.05],[3.05,1,3.63]])k.tube([[3,2.3,3.02],p],.003,0x6c5638,0,4)
    k.turn(3.95,2.25,.5,()=>{k.box(-.2,.2,.016,.86,0,.16,0xb89a7c,k.S.wood);k.face([[-.21,.8,-.13],[.21,.8,-.13],[.21,1.12,.18],[-.21,1.12,.18]],0xf1efe9);k.sign('caption',-.18,.87,-.075,.36,.2);k.stop.box(-.2,.2,-.05,.18)})
    // 壁の円形編組。大きさと文様の異なる輪を重ねる。
    L(k,()=>{const n=k.mobile?16:27;for(let i=0;i<n;i++){const x=3.35+((i*.618)%1)*4.2,y=.78+((i*.7548)%1)*1.75,r=.2+.13*((i*.41)%1),z=-.125-.012*(i%4),c=[0xd9c59a,0xcdb685,0xe3d3ae][i%3],e=[0xb23a5d,0x2f6b9c,0x3f7f54,0x8a5b32][i%4]
        const ring=(a,b,col,off)=>{const m=20;for(let j=0;j<m;j++){const s=j*2*PI/m,t=(j+1)*2*PI/m;k.face([[x+cos(s)*a,y+sin(s)*a,z-off],[x+cos(t)*a,y+sin(t)*a,z-off],[x+cos(t)*b,y+sin(t)*b,z-off],[x+cos(s)*b,y+sin(s)*b,z-off]],col,k.S.wicker)}}
        ring(0,r,c,0);ring(r*.62,r*.7,e,.004);ring(r*.95,r*1.06,0xe9dfc4,.006);const p=4+i%4;for(let j=0;j<p*2;j++){const a=j*PI/p;k.face([[x,y,z-.006],[x+cos(a-.13)*r*.32,y+sin(a-.13)*r*.32,z-.006],[x+cos(a)*r*.58,y+sin(a)*r*.58,z-.006],[x+cos(a+.13)*r*.32,y+sin(a+.13)*r*.32,z-.006]],j%2?e:0xefe6cf)}}
      k.sign('marshHistory',1.35,1,-.108,.75,1.45);k.sign('notesWhite',2.35,1,-.108,.75,1.45)})
    // 茅葺きの売店形の小屋と扉、右壁の枝編み海図。
    B(k,d,()=>{k.box(.4,1.25,.016,2.12,-.13,-.1,0xe8e8e4);const x0=1.55,x1=3.6;for(const [x,z] of [[x0,-1.35],[x1,-1.35],[x0,-.25],[x1,-.25]]){k.box(x-.045,x+.045,.016,2.15,z-.045,z+.045,0xcaa06a,k.S.wood);k.stop.disc(x,z,.05)}k.plinth(x0,x1,.92,-1.4,-1,0xc9a26e,k.S.wood);k.sheet(12,6,(a,b)=>[x0-.2+(x1-x0+.4)*a,2.1+.62*(1-b)+.02*sin(a*44),-.1-1.65*b],0xb18f5b,k.S.wicker);for(let i=0;i<22;i++)k.box(x0-.2+i*.108,x0-.12+i*.108,1.98-.03*(i%3),2.14,-1.76,-1.73,0x9c7c4c,k.S.wicker);k.lathe(3.2,-1.2,[[.92,.16],[1.2,.17],[1.22,.15],[1,.13]],0xc7a772,{n:16,style:k.S.wicker});k.lathe(2.1,-1.2,[[.93,.21],[.95,.2],[.97,.11],[1.04,.1],[1.06,0]],0xd9c497,{n:16,style:k.S.wicker});for(let i=0;i<5;i++)k.ball(2.42+i*.11,.95,-1.24+.05*(i%2),.045,.012,.045,[0xf0c7d4,0xf4efe2][i%2],0,7)
      k.plinth(4,5.5,.78,-1.15,-.55,0x7cc0bf);k.sheet(12,5,(a,b)=>{const t=2*a-1;return [4.75+t*.62,.86+.1*t*t+.06-.12*sin(PI*b),-.85-.13*cos(PI*b)*(1-t*t*.75)]},0xa5602f,k.S.wood)})
    R(k,w,d,()=>{k.tv('v_coast',3.7,1.28,-.11,1.75);for(let i=0;i<2;i++)k.sign('notesWhite',2.6-i*.95,.85,-.108,.8,1.5);for(let i=0;i<9;i++)k.tube([[.35+i*.13,1.25+.06*sin(i),-.13],[.3+i*.15,2.35,-.13]],.008,0xc2a26a,0,4);for(let i=0;i<7;i++)k.tube([[.32,1.3+i*.16,-.14],[1.52,1.36+i*.15+.08*sin(i*2),-.14]],.008,0xc2a26a,0,4);for(let i=0;i<6;i++)k.tube([[5.9+i*.24,.95,-.13],[6.5-i*.1,2.15,-.13]],.01,0xc2a26a,0,4)})
    spots(k,.4,5.6,1.75,7,3.1)
  },
  eqguinea(k,{w,d}){
    area(k,'eqguinea',0x737a63,k.S.carpet);lining(k,w,d,3.1,0xb9b1a4,0xbfb7aa,0xb9b1a4)
    // 国名の縦看板。国旗は縦板から斜めに出る。
    k.box(0,.86,.016,3.45,-.05,.45,0xc9b18e,k.S.wood);k.sign('h_eqg',.05,.42,-.06,.76,3);k.stop.box(0,.86,-.05,.45)
    // セイバの木。直交する切板、葉の鋸歯、黒い幹を分ける。
    for(let q=0;q<3;q++)k.turn(3.15,3.6,q*PI/3,()=>{const p=[];for(let i=0;i<46;i++){const a=PI*(-.08+1.16*i/45),r=1+(i%2?.07:-.02);p.push([1.62*r*cos(a),2.42+(1.18*r*sin(a))])}k.plate(p,-.012,0xd8b16a,k.S.wood,.024);k.plate([[-.13,.016],[.13,.016],[.09,1.7],[.2,2.2],[.62,2.72],[.55,2.76],[.16,2.42],[.1,3.05],[.03,3.05],[0,2.5],[-.05,3],[-.1,2.98],[-.12,2.44],[-.5,2.82],[-.56,2.76],[-.2,2.2],[-.09,1.7]],-.022,0x25211e,0,.044)})
    k.lathe(3.15,3.6,[[.016,.72],[.4,.72],[.4,.68],[.42,0]],0x27231f,{n:24});k.stop.disc(3.15,3.6,.74);for(let i=0;i<9;i++){const a=i*2*PI/9;k.goods(3.15+.5*cos(a),.42,3.6+.5*sin(a),i,[0xb2622b,0x75a63c,0xd0a04c],i%3?'bowl':'jar',1.05)}
    // 木彫の列と真鍮の頭像。
    k.plinth(.95,3.1,.7,.35,.92,0x2b2927);for(let i=0;i<11;i++){const x=1.25+i*.17,h=.36+.28*Math.abs(sin(i*2.1)),z=.62+.1*(i%2);k.lathe(x,z,[[.7,.045],[.72,.045],[.72+h*.3,.03],[.72+h*.62,.042],[.72+h*.78,.02]],0x7a3b22,{n:8,style:k.S.satin});k.ball(x,.72+h*.9,z,.032,h*.13,.036,0x7a3b22,k.S.satin,8);for(const e of [-1,1])k.tube([[x+e*.035,.72+h*.72,z],[x+e*.06,.72+h*.5,z-.03],[x+e*.018,.72+h*.34,z-.04]],.01,0x7a3b22,k.S.satin,5)}
    k.lathe(1.02,.62,[[.7,.16],[.8,.15],[.82,.1],[.95,.19],[1.08,.17],[1.15,.08],[1.27,.075]],0xb08a4c,{n:14,style:k.S.metal});k.ball(1.02,1.42,.62,.11,.17,.13,0xb08a4c,k.S.satin,14);for(const e of [-1,1])k.lathe(1.02+e*.13,.66,[[1.25,.03],[1.35,.07],[1.52,.06],[1.58,.02]],0xa07c40,{n:8,style:k.S.metal})
    const mask=(x,y,s,c)=>{k.ball(x,y,-.17,.13*s,.26*s,.09*s,c,k.S.wood,12);k.ball(x,y+.23*s,-.17,.11*s,.09*s,.08*s,c,k.S.wood,8);k.tube([[x,y+.08*s,-.25],[x,y-.05*s,-.285]],[.014,.028],c,k.S.wood,5);for(const e of [-1,1])k.ball(x+e*.05*s,y+.05*s,-.24,.026,.01,.012,0x100c0a,0,6);k.ball(x,y-.12*s,-.245,.03,.014,.012,0x100c0a,0,6)}
    B(k,d,()=>{k.framed('eqgMask',.55,1.05,-.1,1.12,1.52,[1,0],{edge:0xb98a34,rim:.08});mask(2.4,1.95,1,0x33241b);mask(3.35,1.85,.92,0x432c20);k.framed('eqgMask',4.3,1.05,-.1,1.12,1.52,[1,0],{edge:0xb98a34,rim:.08});for(const [x,r,h] of [[2.05,.17,.75],[2.85,.18,1.15],[3.7,.17,.7]]){k.lathe(x,-.5,[[.016,r*.72],[h-.1,r],[h,r],[h,0,0xd8c5a2]],0x7e5230,{n:14,style:k.S.wood});for(let i=0;i<7;i++){const a=i*2*PI/7;k.tube([[x+r*cos(a),h-.06,-.5+r*sin(a)],[x+r*.8*cos(a+.3),h*.5,-.5+r*.86*sin(a+.3)]],.007,0xd9c7a2,0,4)}k.stop.disc(x,-.5,r)}})
    L(k,()=>{k.tv('eqgMatch',2.1,1.1,-.11,1.35);k.framed('eqgArt',4.1,1,-.1,1.15,1.52);k.plinth(4,5.3,.46,-.62,-.15,0x2b2927);for(const x of [4.35,4.95]){k.lathe(x,-.4,[[.46,.13],[.6,.12],[.64,.09],[.86,.12],[.98,.1],[1.02,.02]],0x2d1f18,{n:12,style:k.S.wood})}k.framed('eqgMask',5.9,1.05,-.1,1,1.4,[1,0],{edge:0xb98a34,rim:.08})})
    R(k,w,d,()=>{k.tv('v_people',.9,1.2,-.11,1.7);k.framed('v_farm',3.3,1.2,-.1,1.3,.8);k.framed('v_coast',5.1,1.2,-.1,1.3,.8);for(let i=0;i<4;i++)caption(k,3.4+i*.55,.95)})
    spots(k,.9,5.6,2,6)
  },
  bhutan(k,{w,d}){
    area(k,'bhutan',0x9a9c9d,k.S.carpet);lining(k,w,d,3.1,0xefeeeb,0xefeeeb,0xefeeeb)
    k.box(0,w,2.72,3.76,-.02,.42,0xd98b2e);k.sign('bhutanBand',0,2.62,-.03,w,.4);k.box(0,w,3.7,3.82,-.05,.48,0xb0432c);for(let i=0;i<15;i++)k.crate(.2+i*.4,3.5,-.03,.12,.17,.1,0xb0432c)
    for(const x of [.16,w-.16]){k.crate(x,.016,.2,.32,2.7,.4,0xd98b2e);k.stop.box(x-.16,x+.16,0,.4)}
    // 彩色仏龕。中央の大龕と左右上下の小龕、組物状の軒を段で組む。
    const altar=()=>{const W=2.5;k.box(-W/2,W/2,.016,.72,-.68,-.12,0x9c2a24);k.box(-W/2,W/2,.72,2.42,-.5,-.12,0xb5512b);for(let i=0;i<5;i++)k.box(-W/2-.05-i*.05,W/2+.05+i*.05,2.42+i*.075,2.485+i*.075,-.56-i*.05,-.1,[0xc4822f,0x8b2f25,0xd9a13d,0x6f2a24,0xc4822f][i]);const n=k.mobile?14:28;for(let j=0;j<3;j++)for(let i=0;i<n;i++)k.crate(-W/2+i*W/(n-1),2.5+j*.11,-.62-j*.06,.045,.05,.06,[0xe1b04a,0x3f6c8f,0x9c2a24][(i+j)%3])
      const niche=(x,y,w,h,main)=>{const p=[[x-w/2,y],[x-w/2,y+h*.7]];for(let i=0;i<=8;i++){const a=PI*(1-i/8);p.push([x+cos(a)*w/2*(1-.06*(i%2)),y+h*.7+sin(a)*h*.3])}p.push([x+w/2,y]);k.plate(p,-.506,0x1c5273);k.tube(p.map(([a,b])=>[a,b,-.515]),.022,0xe0a93f,0,5);if(main)k.box(x-w/2,x+w/2,y,y+.09,-.62,-.5,0xb91f2b,k.S.cloth);k.lathe(x,-.56,[[y+(main?.09:.02),w*.2],[y+.12,w*.17],[y+h*.4,w*.1],[y+h*.5,w*.12],[y+h*.56,w*.05]],0xd9a437,{n:12,style:k.S.metal});k.ball(x,y+h*.63,-.56,w*.055,h*.07,w*.055,0xd9a437,k.S.metal,9)}
      niche(0,.82,.78,.86,1);for(const x of [-.26,0,.26])niche(x,1.88,.22,.38);for(const e of [-1,1]){niche(e*.85,.82,.42,.62);niche(e*.85,1.66,.42,.62)}
      for(const x of [-1.18,-.52,.52,1.18])k.box(x-.045,x+.045,.72,2.42,-.55,-.49,0xd28a35)}
    B(k,d,()=>{k.turn(4.2,0,0,altar);k.stop.box(2.9,5.5,-.75,0);k.sign('tiger',.15,.05,-.104,2.5,2.96)
      for(const [x,g,t] of [[.85,0xa33a2a,0xe9dfc4],[1.75,0xc79a34,0x3a7a68]]){k.figure(x,-.65,{gown:g,hem:.25,head:false,trim:[[.2,.3,t],[.5,.6,t],[.8,.88,0x7b2430]]});k.sheet(3,8,(a,b)=>[x-.16+.1*a+.24*b,1.42-.7*b,-.86-.05*sin(PI*b)],t,k.S.cloth)}})
    // 崖上の僧院の模型。白壁・赤茶の帯窓・屋根と金頂を階ごとに積む。
    const hall=(x,y,z,a,b,h)=>{k.box(x-a/2,x+a/2,y,y+h,z-b/2,z+b/2,0xf0ebe0);k.box(x-a/2-.008,x+a/2+.008,y+h*.66,y+h*.84,z-b/2-.008,z+b/2+.008,0x7a2e22);const n=Math.max(2,Math.round(a/.075));for(let i=0;i<n;i++)for(const e of [.18,.44,.7])k.crate(x-a/2+(i+.5)*a/n,y+h*e,z-b/2-.008,.025,h*.12,.012,0x3a221a);const v=(q,r,t)=>[x+q*(a/2+r),y+h+t,z],p=(q,s,r,t)=>[x+q*(a/2+r),y+h+t,z+s*(b/2+r)];for(const s of [-1,1])k.face([p(-1,s,.07,.01),p(1,s,.07,.01),v(.55,0,.09),v(-.55,0,.09)],0xc9ccc9);for(const q of [-1,1])k.face([p(q,-1,.07,.01),p(q,1,.07,.01),v(q*.55,0,.09)],0xb4b8b6);k.crate(x,y+h+.07,z,.09,.05,.08,0x8a3a25);k.lathe(x,z,[[y+h+.12,.05],[y+h+.15,.012],[y+h+.21,0]],0xdba63a,{n:8,style:k.S.metal})}
    k.plinth(.55,2.55,.86,2.6,4.05,0xf5f4f2);for(const [x,z,a,b,h] of [[1.2,3.35,.48,.42,.16],[1.7,3.4,.46,.42,.3],[2.15,3.45,.5,.48,.62]]){k.sheet(8,4,(s,t)=>{const u=s*2*PI;return [x+cos(u)*a/2*(1.08-.14*t),.86+h*t+.01*sin(s*31),z+sin(u)*b/2*(1.08-.14*t)]},0xbeb9a8)}
    hall(1.17,1.02,3.35,.42,.32,.24);hall(1.62,1.16,3.4,.44,.34,.3);hall(1.55,1.5,3.45,.26,.24,.14);hall(2.14,1.48,3.45,.4,.36,.34);hall(2.14,1.92,3.45,.22,.2,.13)
    L(k,()=>{k.sign('valley',1.6,.75,-.106,3.3,2.3);k.tv('v_temple',2.1,1.85,-.13,2.1);k.framed('attire',5.55,1.2,-.1,1.9,1.42);k.plinth(5.4,7.5,.82,-.75,-.12,0xf2f1ee);k.vitrine(5.43,7.47,.82,1.24,-.73,-.14);for(let i=0;i<9;i++)k.goods(5.6+i*.21,.83,-.45+.08*(i%2),i,[0x5c2018,0xb49a65,0x2e2a27,0xc2432f],i%2?'bowl':'jar',.62)})
    // 農家の模型と太鼓。
    k.plinth(3.9,5.3,.84,2.5,3.7,0xf5f4f2);hall(4.6,.88,3.1,.55,.42,.5);for(const e of [-1,1]){k.box(4.6+e*.55-.02,4.6+e*.55+.02,.86,.98,2.65,3.55,0xe9e4d8);k.crate(4.6+e*.55,.98,3.1,.09,.025,.92,0x5c666d)}k.box(4.05,5.15,.86,.98,3.53,3.57,0xe9e4d8)
    R(k,w,d,()=>{k.sign('valley',2.2,1.45,-.106,1.7,1.25);k.framed('attire',.6,1.2,-.1,1.3,.98);k.tv('v_temple',4.4,1.3,-.11,1.6);k.lathe(6.9,-.5,[[.016,.1],[.35,.08],[.36,.16]],0x9b2a24,{n:12});k.ball(6.9,.66,-.5,.3,.3,.13,0x2f7a5a,0,18);for(const e of [-1,1])k.lathe(6.9,-.5+e*.1,[[.38,.02],[.66,.24],[.94,.02]],0xd9c7a2,{n:14,sz:.05});k.stop.disc(6.9,-.5,.3)})
    spots(k,.5,5.5,1.9,6)
  },
  guinea(k,{w,d}){
    area(k,'guinea',0xd3cdc2,k.S.marble);lining(k,w,d,3.15,0xd2b48b,0xd2b48b,0xd2b48b,k.S.wood)
    k.box(0,w,3.0,3.2,-.02,.2,0xcfb087,k.S.wood)
    // 幹を割竹状の束で包んだ樹木と葉の天蓋。下に太鼓の腰掛け。
    k.lathe(2.9,3.6,[[.016,.36],[.5,.3],[2.6,.27],[3.2,.33]],0xa67c4d,{n:14,style:k.S.wood});const strips=k.mobile?9:20;for(let i=0;i<strips;i++){const a=i*2*PI/strips;k.tube([[2.9+.37*cos(a),.016,3.6+.37*sin(a)],[2.9+.31*cos(a+.1),1.4,3.6+.31*sin(a+.1)],[2.9+.31*cos(a+.2),2.9,3.6+.31*sin(a+.2)]],.042,[0xb48a58,0x9a7143][i%2],k.S.wood,5)}k.stop.disc(2.9,3.6,.42)
    for(let i=0;i<9;i++){const a=i*2*PI/9;k.tube([[2.9+.2*cos(a),2.75,3.6+.2*sin(a)],[2.9+.9*cos(a),3.3+.2*sin(i*2),3.6+.9*sin(a)],[2.9+1.6*cos(a+.2),3.45+.25*sin(i*3),3.6+1.6*sin(a+.2)]],[.06,.035,.012],0x7a5a38,k.S.wood,5)}
    const n=k.mobile?230:680;for(let i=0;i<n;i++){const a=i*2.39996,r=1.95*Math.sqrt((i+.5)/n),y=3.28+.42*sin(i*5.7)*(1-r/2.4)+.25*(1-r/2),x=2.9+r*cos(a),z=3.6+r*sin(a),s=.1+.05*sin(i*1.9),c=cos(i*1.3)*s,e=sin(i*1.3)*s;k.face([[x,y,z],[x+c-e*.4,y+.03,z+e+c*.4],[x+c*2,y-.03,z+e*2],[x+c+e*.4,y+.01,z+e-c*.4]],[0x4d7c38,0x3a6530,0x6b9a4a,0x5b8a40][i%4])}
    for(let i=0;i<6;i++){const a=i*PI/3+.3,x=2.9+1.12*cos(a),z=3.6+1.12*sin(a);k.lathe(x,z,[[.016,.18],[.08,.19],[.16,.12],[.3,.12],[.38,.2],[.44,.21],[.44,0]],0x4b2f20,{n:14,style:k.S.wood});k.stop.disc(x,z,.21)}
    k.lathe(1.55,1.95,[[.016,.13],[.22,.11],[.34,.12],[.58,.21],[.62,.21],[.62,0,0xe2d2b0]],0x6f3f24,{n:16,style:k.S.wood});k.stop.disc(1.55,1.95,.2)
    B(k,d,()=>{const cols=k.mobile?6:9,rows=k.mobile?5:7;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const p=3.55/cols,x=.42+(i+.25+.5*(j%2))*p,y=2.95-j*(2.55/rows)+.05*sin(i*3+j*2),r=p*(k.mobile?.78:.86);k.sheet(k.mobile?14:16,1,(a,b)=>[x+cos(a*2*PI)*r*b,y+sin(a*2*PI)*r*b,-.115-.012*j-.05*(1-b)-.05*(1-sin(a*2*PI))*b],[0xd9c193,0xcdb27f,0xe3cfa6,0xd2b988][(i*2+j)%4],k.S.wicker,(a,b)=>[a*2*PI*r,b*r])}k.box(4.05,5.6,.4,2.7,-.36,-.1,0xeee7da);k.tv('v_forest',4.3,1.5,-.38,1.1)})
    L(k,()=>{k.box(.65,2.15,.016,3.1,-.16,-.1,0x17304f);k.sign('simandou',.65,.6,-.17,1.5,2.37);k.framed('guineaPanel',2.4,1.25,-.1,2.3,1.4,[1,0],{rim:0});k.plinth(2.6,3.4,.95,-1.05,-.6,0xc9a77a,k.S.wood);k.face([[2.65,.99,-1.02],[3.35,.99,-1.02],[3.35,1.12,-.66],[2.65,1.12,-.66]],0x1a2a3c,k.S.satin);k.sign('landOf',5.2,.75,-.105,1.5,2)
      for(const [x,h] of [[4.1,1.62],[4.75,1.35],[7.2,1.5]]){k.lathe(x,-.5,[[.016,.2],[.1,.2],[.12,.1],[h*.4,.14],[h*.66,.17],[h*.75,.07]],0x35231b,{n:14,style:k.S.satin});k.ball(x,h*.87,-.5,.1,h*.1,.12,0x35231b,k.S.satin,12);k.sheet(6,4,(a,b)=>[x-.012+.024*a,h*.88+.2*sin(PI*b),-.6+.28*b],0x35231b,k.S.satin);for(const e of [-1,1])k.tube([[x+e*.16,h*.68,-.5],[x+e*.22,h*.5,-.56],[x+e*.08,h*.4,-.66]],.035,0x35231b,k.S.satin);k.stop.disc(x,-.5,.21)}})
    R(k,w,d,()=>{k.box(.6,4.6,.016,.86,-.7,-.1,0xe6dfd2);k.stop.box(.6,4.6,-.7,0);for(let i=0;i<3;i++){const x=.75+i*1.3;k.tv(['v_forest','v_people','v_farm'][i],x,1.75,-.12,1.1);k.box(x-.1,x-.05,.86,3,-.5,-.1,0xd2b48b,k.S.wood);for(let j=0;j<4;j++)k.goods(x+.1+j*.28,.86,-.42,i*4+j,[0x2c4f86,0xd98a2f,0x3a7a48,0xc7a567],['cloth','box','jar','bowl'][(i+j)%4],1.05)}k.sign('guineaPanel',5.1,1.2,-.105,2,1.22)})
    k.turn(4.55,2.1,.35,()=>{k.box(-.8,.8,.016,.76,0,.55,0xe9e2d4);k.stop.box(-.8,.8,0,.55)})
    spots(k,.4,5.6,1.6,6,3.4)
  },
  cuba(k,{w,d}){
    area(k,'cuba',0xb79c7a,k.S.plank);lining(k,w,d,3.1,0xc6b8a4,0x1d4275,0xc6b8a4,k.S.wood)
    // 木目の門形と下向き灯。右端は青い面へ切り替わる。
    k.box(0,w,2.78,3.9,-.02,1.05,0xbcad99,k.S.wood);k.box(2.05,4.0,.016,2.78,-.02,.5,0xc8baa6,k.S.wood);k.sign('cuba',2.25,1.45,-.03,1.6,.555);k.stop.box(2.05,4,-.02,.5);for(let i=0;i<5;i++)k.lathe(.45+i*1.22,.5,[[2.772,.06],[2.776,0]],0xfff2dc,{n:12,style:k.S.glow})
    k.box(5.35,w,.016,2.78,-.02,.25,0x1d4a86);k.sign('cubaBlue',5.36,.5,-.03,.52,.8);k.stop.box(5.35,w,-.02,.25)
    // 打者の立て看板と、照明を仕込んだ木格子越しの緑。
    L(k,()=>{k.sign('batter',1.35,.03,-.12,1.3,2.4);k.hedge(3.2,5.9,.1,2.7,-.12,1,24);for(let i=0;i<14;i++)k.box(3.2+i*.205,3.25+i*.205,.1,2.72,-.34,-.2,0x9d7852,k.S.wood);k.box(3.1,6,2.72,2.85,-.42,-.1,0x9d7852,k.S.wood);k.box(3.2,5.9,2.7,2.715,-.3,-.2,0xffdfa8,k.S.glow);k.tv('v_people',3.75,1.02,-.4,1.65);k.stop.box(3.1,6,-.45,0);k.framed('v_coast',6.5,1.2,-.1,1.4,.9)})
    B(k,d,()=>{k.sign('havana',.15,.1,-.105,w-.4,2.95);for(let i=0;i<3;i++)k.framed(['v_forest','v_coast','v_city'][i],.55+i*1.75,3.12,-.5,1.55,.62,[1,0],{edge:0x9d7852})})
    R(k,w,d,()=>{k.tv('v_city',.9,1.25,-.11,1.6);k.framed('v_coast',3.1,1.15,-.1,1.5,.95);k.sign('notesWhite',5.1,.85,-.106,1.35,1.75);k.plinth(.8,2.7,.72,-.62,-.12,0xc8baa6,k.S.wood)})
    k.plinth(2.1,3.7,.92,4.4,5.1,0xcdbfab,k.S.wood);k.vitrine(2.13,3.67,.92,1.4,4.43,5.07);for(let i=0;i<7;i++)k.goods(2.3+i*.2,.93,4.75,i,[0x4b2f1c,0x2c5f8c,0xb7863e],i%2?'box':'bottle',.8);k.pot(5.25,1.35,.24,.5,0x4b3a2c,{plant:'palm',tall:1.1})
    spots(k,.4,5.4,2,6)
  },
  mali(k,{w,d}){
    // 白い床に描いたマリの地図とジョリバ川。奥が北。会期中の公式写真に合わせ、川は入口左から入る。
    const M=([lon,lat])=>[.12+(lon+12.2)*.35,.3+(lat-10.1)*.4],wide=k.banners,clay=0xb5604f,ochre=0xd0a75c
    area(k,'mali',0xe9e8e4,k.S.resin);lining(k,w,d,3.05,clay,ochre,ochre)
    k.flat(maliOutline.map(M),.027,0xc4a274,k.S.resin)
    const r=niger.map(M),edge=e=>r.map((p,i)=>{const a=r[Math.max(0,i-1)],b=r[Math.min(r.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [p[0]-(b[1]-a[1])/l*e,p[1]+(b[0]-a[0])/l*e]})
    k.flat([...edge(.045),...edge(-.045).reverse()],.031,0x2a55c4,k.S.resin)
    const lay=(key,x,z,W,H,atlas=wide,style=k.S.banner)=>{const c=atlas.cell(key);k.face([[x,.031,z],[x+W,.031,z],[x+W,.031,z+H],[x,.031,z+H]],0xffffff,style,[[c[0],c[3]],[c[2],c[3]],[c[2],c[1]],[c[0],c[1]]])}
    lay('bamako',1.75,1.42,.8,.235);lay('djenne',1.85,.95,.75,.4,k.signs,k.S.print);lay('tombouctou',2.15,3.05,.95,.24);lay('djenne',2.0,3.4,.85,.42,k.signs,k.S.print);lay('v_farm',4.1,3.3,.8,.44,k.signs,k.S.print);lay('v_coast',3.7,4.5,.8,.44,k.signs,k.S.print)
    // 門。くぼみのある土色の二枚、中央に吊られた尖頂、両脇の太い尖頂、低い袖壁。
    const half=(x,X,a,b,c,e)=>k.plate([[x,2.6],[x,3.5],[a,3.5],[b,3.22],[c,3.22],[e,3.5],[X,3.5],[X,2.6]],0,clay,0,.3)
    half(1.02,2.95,1.32,1.68,2.07,2.41);half(3.06,5,3.59,3.95,4.31,4.62)
    for(const [x,X] of [[1.02,1.13],[4.88,5]]){k.box(x,X,.016,2.6,0,.3,clay);k.stop.box(x,X,0,.3)}
    for(const [x,X] of [[.02,1.02],[5,w-.02]]){k.box(x,X,.016,3.1,.16,.34,clay);k.stop.box(x,X,.16,.34)}
    k.sign('maliWelcome',1.16,2.78,-.006,1.45,.325);k.sign('maliJa',3.5,2.72,-.006,1.12,.418)
    const spike=(x,z,s,t,y,h,tip,q=.1)=>{const e=[[-1,-1],[1,-1],[1,1],[-1,1]],v=([a,b],m,Y)=>[x+a*m,Y,z+b*Math.min(m,q)];for(let i=0;i<4;i++){const a=e[i],b=e[(i+1)%4];k.face([v(a,s,y),v(b,s,y),v(b,t,h),v(a,t,h)],0xd6b468);k.face([v(a,t,h),v(b,t,h),[x,tip,z]],0xdcbc74)}}
    spike(.64,.02,.3,.18,.016,3.78,4.05,.13);spike(5.32,.02,.3,.18,.016,3.78,4.05,.13);for(const x of [.64,5.32])k.stop.box(x-.3,x+.3,-.11,.16)
    spike(3.005,-.02,.15,.19,2.62,3.9,4.18,.12);for(const x of [1.77,1.99,4.02,4.24])spike(x,.34,.075,.075,3.1,3.52,3.72,.05)
    // 壁の上部をぐるりと回る泥染めの布と、上端の土色の縁。
    const band=(x0,x1,n)=>{const q=(x1-x0)/n;for(let i=0;i<n;i++)k.sign('bogolan',x0+i*q,3.05,-.058,q,.95,[1,0],k.S.banner,wide);k.box(x0,x1,4,4.06,-.075,-.05,clay)}
    L(k,()=>{
      band(.36,d-.06,4)
      // 入口寄りの張り出し壁。段違いの棚に三つの仮面、締太鼓、書籍。
      k.box(.45,1.75,.016,2.92,-.3,-.09,clay);k.stop.box(.45,1.75,-.55,0)
      for(const [x,X,y] of [[.68,1.25,1.55],[1.25,1.5,1.65],[.68,.98,1.26],[1,1.46,1.155],[.68,.98,.94],[.84,1.38,.84]])k.box(x,X,y-.024,y,-.54,-.3,0xa9574c)
      for(const [x,y,Y] of [[.988,.84,1.6],[1.21,1.155,1.55],[1.238,1.55,1.72],[1.37,.016,1.155],[1.45,1.155,1.33],[.71,1.47,1.65],[.85,.84,.94]])k.box(x-.012,x+.012,y,Y,-.54,-.3,0xa9574c)
      k.plate([[.77,1.56],[.95,1.56],[.97,1.8],[.75,1.8]],-.45,0xc02c28,k.S.satin,.06);k.box(.745,.975,1.74,1.81,-.47,-.38,0xe9e4d8);for(let i=0;i<4;i++)k.face([[.76+i*.052,1.745,-.475],[.812+i*.052,1.745,-.475],[.786+i*.052,1.8,-.475]],0xd9b22e)
      for(const x of [.81,.91]){k.face([[x-.028,1.72,-.455],[x+.028,1.72,-.455],[x,1.63,-.455]],0x15100e);k.tube([[x,1.8,-.42],[x+(x>.86?.012:-.012),1.95,-.42],[x+(x>.86?.02:-.02),2.09,-.42]],[.022,.017,.007],0x17130f,k.S.satin,7)}k.ball(.86,1.6,-.47,.018,.018,.02,0xd9b22e,0,7)
      const dark=0x2c211b;k.tube([[1.17,1.6,-.42],[1.02,1.62,-.42],[.985+.05,1.76,-.42],[1.06,1.87,-.42],[1.14,1.9,-.42]],[.012,.014,.016,.015,.012],dark,k.S.satin,6);k.tube([[1.02,1.62,-.42],[1.12,1.64,-.42],[1.17,1.6,-.42],[1.175,1.56,-.42]],.013,dark,k.S.satin,6);k.tube([[1.03,1.56,-.42],[1.035,1.63,-.42]],.013,dark,k.S.satin,6);k.tube([[1.2,1.66,-.42],[1.16,1.86,-.42],[1.13,1.98,-.42],[1.09,2.24,-.42]],[.01,.026,.016,.006],dark,k.S.satin,6);k.tube([[1.17,1.88,-.42],[1.18,2.05,-.42],[1.13,2.28,-.42]],[.014,.012,.005],dark,k.S.satin,6);for(let i=0;i<5;i++)k.tube([[1.05+.012*i,1.68+i*.04,-.42],[1.13+.008*i,1.67+i*.035,-.42]],.006,dark,0,4)
      k.ball(1.36,1.8,-.42,.06,.12,.055,0x6d2320,k.S.satin,12);k.tube([[1.36,1.84,-.47],[1.36,1.78,-.49]],[.008,.014],0x54191a,k.S.satin,5);for(const e of [-1,1])k.ball(1.36+e*.026,1.825,-.468,.014,.006,.006,0xd0a63a,0,6);for(let i=0;i<9;i++){const a=PI*(.08+.105*i);k.face([[1.36,1.9,-.42],[1.36+cos(a-.13)*.1,1.92+sin(a-.13)*.13,-.42],[1.36+cos(a)*.108,1.92+sin(a)*.14,-.42],[1.36+cos(a+.13)*.1,1.92+sin(a+.13)*.13,-.42]],[0x2f6f6a,0xc79a34,0xe0dbc8][i%3])}
      for(const [x,y] of [[.83,.94],[1.09,1.155]]){k.lathe(x,-.43,[[0,.062],[.13,.034],[.26,.062],[.26,0,0xe4dcc8]],0x8a3a1c,{n:14,y,style:k.S.wood});for(let i=0;i<(k.mobile?7:14);i++){const a=i*2*PI/(k.mobile?7:14);k.box(x+cos(a)*.062-.002,x+cos(a)*.062+.002,y+.01,y+.25,-.43+sin(a)*.062-.002,-.43+sin(a)*.062+.002,0xe8e4d8,0,'bt')}}
      k.sign('novembre',.78,1.265,-.4,.19,.26,[1,0],k.S.banner,wide);k.sign('tapama',1.225,1.16,-.43,.21,.31,[1,0],k.S.banner,wide)
      // 淡い木の升目棚。黒檀の坐像、額絵、書籍。
      const q=k.shelf(1.95,3.9,.1,1.95,-.5,-.1,4,4,0xd3c3a8,{back:0xc7b697,style:k.S.wood});k.stop.box(1.95,3.9,-.52,0)
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){const s=q(i,j);if((i+j)%3===1)k.framed(['djenne','v_people','djenne'][(i+j)%3],s[0]-.16,s[1]+.05,-.3,.32,.28,[1,0],{edge:0xb5903f});else if((i*j)%3===2)for(let u=0;u<3;u++)k.goods(s[0]-.12+u*.12,s[1],-.3,u+j,[0x2f7a55,0xb03a6a,0xc79a34],'box',1.35);else k.carving(s[0],s[1],-.3,i+j*3,0x1c1411,1.25)}
      k.tube([[2.55,1.96,-.32],[2.55,2.12,-.32],[2.5,2.26,-.32],[2.56,2.4,-.32],[2.66,2.44,-.32]],[.05,.034,.03,.028,.012],0xd6ac2f,k.S.satin,9);for(let i=0;i<4;i++)k.ball(2.53,2.08+i*.09,-.35,.034,.012,.012,0x17130f,0,7)
      for(const [x,y,h] of [[3.05,2.4,.26],[3.55,2.34,.2]]){k.ball(x,y,-.16,.1,h,.07,0x3a261b,k.S.wood,11);k.tube([[x,y+.06,-.22],[x,y-.06,-.25]],[.012,.024],0x33211a,k.S.wood,5);for(let i=-3;i<4;i++)k.tube([[x+i*.028,y+h*.8,-.15],[x+i*.033,y+h*1.35,-.14]],.009,0x3a261b,k.S.wood,4)}
      // 厚みのある壁に映像器と小仮面、その奥に川の課題の壁面。
      k.box(4.15,5.95,.016,2.85,-.36,-.09,clay);k.stop.box(4.15,5.95,-.4,0);k.framed('maliFutur',4.4,1.05,-.37,1.3,.73,[1,0],{edge:0x101216,style:k.S.banner,atlas:wide});for(const [x,h] of [[4.75,.15],[5.2,.17]])k.ball(x,2.35,-.41,.055,h,.05,0x2c1d15,k.S.wood,9)
      k.sign('maliIssues',6.05,.25,-.106,2.3,2.75,[1,0],k.S.banner,wide)
    })
    B(k,d,()=>{
      band(.06,w-.06,3)
      k.box(.95,2.75,.016,2.72,-.3,-.09,0xd6ad5c);k.stop.box(.95,2.75,-.36,0);k.tv('v_forest',1.03,1.25,-.31,1.64);for(const [x,y,h] of [[1.3,2.45,.12],[1.85,2.47,.13],[2.4,2.45,.12]])k.ball(x,y,-.34,.05,h,.045,0x2c1d15,k.S.wood,9);for(const [x,y] of [[.35,2.3],[.62,2.05]])k.ball(x,y,-.13,.05,.17,.045,0x33221a,k.S.wood,9)
      k.sign('maliCotton',2.95,.3,-.106,2.95,2.546,[1,0],k.S.banner,wide)
      // 足元の木琴バラフォンと、十二穴の遊戯盤を背に持つ鰐形の木彫。
      for(let i=0;i<15;i++){const x=3.35+i*.085;k.box(x,x+.062,.44+.02*sin(i*.2),.465+.02*sin(i*.2),-.98+.006*i,-.58-.006*i,0x8d5a33,k.S.wood);if(i%2)k.ball(x+.03,.33,-.78,.05,.07,.05,0xa9793f,0,8)}for(const x of [3.32,4.62])for(const z of [-.96,-.6])k.tube([[x,.016,z],[x,.46,z]],.016,0x5e3b22,k.S.wood,5);for(const z of [-.94,-.62])k.tube([[3.32,.42,z],[4.62,.42,z]],.014,0x5e3b22,k.S.wood,5);k.stop.box(3.3,4.66,-1,-.55)
      k.sheet(16,6,(a,b)=>{const t=2*a-1,q=.115*(1-.55*t*t);return [1.85+t*.72,.3+.07*sin(PI*b),-.82+q*cos(PI*b)]},0x4c3425,k.S.wood);for(let i=0;i<12;i++)k.ball(1.47+(i%6)*.15,.375,-.85+(i>5?.07:0),.045,.012,.032,0x1f140e,0,8);for(const x of [1.51,2.19])k.lathe(x,-.82,[[.03,.09],[.12,.1],[.3,.06]],0x4c3425,{n:9,style:k.S.wood});k.stop.box(1.13,2.57,-.95,-.68)
    })
    R(k,w,d,()=>{
      band(.06,d-.36,4);k.sign('maliRiver',.12,.2,-.106,3.9,2.798,[1,0],k.S.banner,wide)
      k.box(4.08,5.55,.016,2.95,-.2,-.09,0xcc7430);k.sign('maliMap',4.09,.16,-.206,1.45,2.75,[1,0],k.S.banner,wide)
      k.framed('maliPortrait',6.15,1.45,-.11,.78,1.09,[1,0],{edge:0xe7e2d5,style:k.S.banner,atlas:wide})
      spots(k,.4,7.4,-.42,7,2.9,.3)
    })
    // 右手前の木の受付台。左半分に泥染め、右に茶色の掛け布。
    k.plinth(4.12,4.86,.94,1.05,2.5,0xc9ac80,k.S.wood);k.sign('bogolan',4.1,.12,1.04,.4,.83,[1,0],k.S.banner,wide);k.sign('bogolan',4.112,.12,2.45,1.41,.83,[0,-1],k.S.banner,wide);k.box(4.11,4.5,.94,.955,1.04,2.45,0x2a221a,k.S.cloth);k.sheet(10,5,(a,b)=>[4.56+.26*a,.95-.42*b,1.035-.012*sin(a*19)],0x6b3a2c,k.S.cloth)
    for(let i=0;i<5;i++)k.pot(4.45+.1*(i%2),1.25+i*.26,.055,1.03,0xe9e6de,{tall:.16});for(let i=0;i<5;i++)k.crate(4.48+.1*(i%2),.94,1.25+i*.26,.1,.02,.1,0xe9e6de)
    // 折り畳みの木椅子二脚と、川の曲がり角に置かれたジャンベ。
    for(const z of [2.55,3.5]){for(const e of [-.24,.24]){k.tube([[.75,.03,z+e],[1.45,.85,z+e]],.02,0x7a4b2a,k.S.wood,5);k.tube([[1.4,.03,z+e],[.85,.5,z+e]],.02,0x7a4b2a,k.S.wood,5)}k.sheet(6,1,(a,b)=>[.86+.55*a,.44-.1*sin(PI*a)+.36*a*a,z-.23+.46*b],0x8a5a34,k.S.cloth);k.stop.box(.72,1.48,z-.27,z+.27)}
    const [jx,jz]=[3.75,3.05];k.lathe(jx,jz,[[.03,.15],[.12,.12],[.26,.11],[.34,.14],[.56,.235],[.64,.24],[.66,.235],[.66,0,0xd9cfc0]],0x3a2231,{n:20});for(let i=0;i<(k.mobile?9:20);i++){const a=i*2*PI/(k.mobile?9:20);k.tube([[jx+.243*cos(a),.62,jz+.243*sin(a)],[jx+.125*cos(a),.3,jz+.125*sin(a)]],.006,0x15111c,0,4)}k.lathe(jx,jz,[[.6,.25],[.635,.255],[.645,.25]],0x4a2f8a,{n:20});k.stop.disc(jx,jz,.27)
  },
  laos(k,{w,d}){
    area(k,'laos',0x4c8a57,k.S.carpet);lining(k,w,d,3.05,0xf3f2ee,0xc9ad77,0xf3f2ee)
    // 竹の丸柱と格子天井、編み笠の灯。
    for(const x of [.18,w-.18])for(const z of [.25,2.9,5.6]){for(const o of [-.06,.06])k.lathe(x+o,z,[[.016,.045],[3.25,.042]],0xc39a4f,{n:9,style:k.S.wood});k.stop.disc(x,z,.1)}
    const m=k.mobile?9:18;for(let i=0;i<m;i++){const z=.3+i*(5.6/(m-1));k.sheet(10,1,(a,b)=>[.1+(w-.2)*a,3.02+.34*sin(PI*a)+b*.05,z],0xb98f4b,k.S.wood)}for(let i=0;i<9;i++){const x=.3+i*(w-.6)/8;k.box(x-.015,x+.015,3.0+.34*sin(PI*x/w)-.02,3.02+.34*sin(PI*x/w),.3,5.9,0xa67d3e,k.S.wood)}
    for(const [x,z] of [[1.5,1.6],[2.8,1.5],[4.1,1.6],[2.1,4.3],[3.6,4.3]]){k.lathe(x,z,[[2.55,.19],[2.62,.21],[2.7,.15],[2.75,.05]],0xe6c987,{n:14,style:k.S.wicker});k.ball(x,2.6,z,.09,.07,.09,0xfff0c4,k.S.glow,9);k.box(x-.003,x+.003,2.75,3.25,z-.003,z+.003,0x453a2b,0,'b')}
    // 長舟の縮尺模型。朱塗りの反りのある船体、漕ぎ手の櫂、竜頭と彫刻台座。
    k.box(.95,4.55,.02,.24,3.35,4.45,0x8f2420,k.S.wood);k.box(1.05,4.45,.24,.34,3.45,4.35,0xa52c24,k.S.wood);k.stop.box(.95,4.55,3.35,4.45)
    for(const x of [1.6,2.75,3.9])for(const z of [3.72,4.08])k.box(x-.03,x+.03,.34,1.0,z-.03,z+.03,0x8f2420,k.S.wood);k.sheet(26,8,(a,b)=>{const t=2*a-1,r=.2*(1-.72*Math.abs(t)**3),q=PI*b;return [2.75+t*1.95,1.12+.42*Math.abs(t)**3.4+.05-.17*sin(q)*(1-.4*t*t),3.9-r*cos(q)]},0x9f2a22,k.S.wood)
    for(const e of [-1,1])k.tube(Array.from({length:14},(_,i)=>{const t=-1+i*2/13;return [2.75+t*1.95,1.18+.42*Math.abs(t)**3.4,3.9+e*.2*(1-.72*Math.abs(t)**3)]}),.014,0xd6a13c,0,5);for(let i=0;i<14;i++)for(const e of [-1,1])k.tube([[1.45+i*.19,1.32,3.9+e*.12],[1.35+i*.19,.98,3.9+e*.42]],[.009,.02],0xb5563a,k.S.wood,5)
    k.tube([[4.55,1.5,3.9],[4.85,1.68,3.9],[4.98,1.95,3.9],[4.9,2.12,3.9],[5.05,2.2,3.9]],[.1,.11,.1,.1,.05],0x9f2a22,k.S.wood,9);k.plate([[4.8,2.1],[4.72,2.32],[4.84,2.28],[4.82,2.62],[4.93,2.4],[5.0,2.2]],3.89,0xc58a32,0,.02);for(let i=0;i<6;i++)k.plate([[4.55+i*.07,1.68+i*.07],[4.4+i*.07,1.86+i*.08],[4.62+i*.07,1.78+i*.07]],3.89,0xc58a32,0,.02);k.tube([[5.0,2.16,3.9],[5.2,2.08,3.9]],[.05,.015],0xc58a32,0,6)
    k.tube([[.85,1.52,3.9],[.6,1.75,3.9],[.55,2.05,3.9]],[.06,.05,.015],0x9f2a22,k.S.wood,7);k.queue([[1.45,3.02],[4.15,3.02]],0x202124,0x232428)
    const panel=(key,x,v)=>{k.box(x-.04,x+1.9,.12,2.75,-.16,-.1,0xc39a4f,k.S.wood);k.sign(key,x,.35,-.17,1.86,2.35);k.tv(v,x+.2,1.12,-.18,1.42)}
    L(k,()=>{panel('laoPanel1',.75,'v_city');panel('laoPanel2',3.0,'v_farm');k.sign('v_temple',5.3,.4,-.106,2.4,1.36);k.sign('notesWhite',5.3,1.85,-.106,1,1.1)
      // 儀礼の花飾り。円錐に積んだ花と葉、台布、金鉢を分離。
      k.plinth(.55,1.75,.78,-1.05,-.45,0xf2f1ee,k.S.cloth);k.lathe(1.1,-.75,[[.78,.24],[.84,.25],[.9,.17]],0xc59a3e,{n:16,style:k.S.metal});const n=k.mobile?60:150;for(let i=0;i<n;i++){const a=i*2.39996,v=i/n,r=.25*(1-v*.86);k.ball(1.1+r*cos(a),.92+.95*v,-.75+r*sin(a),.022,.028,.022,[0xf0892c,0xe9d6a5,0xf3b33b,0x6d8f43][i%4],0,5)}for(const x of [.72,1.52]){k.lathe(x,-.75,[[.78,.1],[.83,.13],[.86,.11]],0xc59a3e,{n:12,style:k.S.metal});for(let i=0;i<9;i++)k.ball(x+.08*cos(i*2.4),.88+.02*(i%3),-.75+.08*sin(i*2.4),.034,.034,.034,[0xe27a2a,0x7fae46,0xd7b53e][i%3],0,6)}})
    B(k,d,()=>{k.tv('v_temple',.5,1.3,-.11,1.6);const q=k.shelf(2.7,5.1,.45,2.55,-.48,-.1,1,4,0xb58c4a,{back:0xd8bf8b,style:k.S.wood,lit:0xecd09a});for(let j=0;j<4;j++)for(let i=0;i<9;i++)k.goods(2.88+i*.255,q(0,j)[1],-.3,i+j*5,[0x3f7a3b,0xece6d6,0x7b2c50,0xb98c3f,0x25395f],i%3===2?'jar':'box',1);k.box(2.7,5.1,2.5,2.53,-.44,-.4,0xffe1a6,k.S.glow);k.stop.box(2.7,5.1,-.5,0)})
    R(k,w,d,()=>{panel('notesWhite',.9,'v_farm');panel('laoPanel2',3.2,'v_temple');k.sign('weave',5.6,.35,-.106,1.9,2.38)})
  },
  belize(k,{w,d}){
    area(k,'belize',0xb9b4aa,k.S.marble);lining(k,w,d,3.1,null,0xeeece8,0xeeece8,0,.1)
    k.box(.8,w,3.0,3.5,-.02,.12,0x5c616a)
    // 吊り写真と国旗、壁の酒瓶。
    k.sign('jaguar',1.5,3.05,5.2,1.35,1.7);k.sign('deer',3.75,3.05,4.6,1.3,1.64)
    for(const [x,a,z] of [[1.5,1.35,5.2],[3.75,1.3,4.6]]){k.box(x,x+a,4.7,4.74,z-.012,z+.012,0x1c1d20);k.box(x,x+a,3.02,3.05,z-.012,z+.012,0x1c1d20)}
    B(k,d,()=>{k.sign('f_belize',.7,2,-.106,1.5,.95);k.tv('v_coast',.65,1.0,-.11,1.6);for(let j=0;j<2;j++){k.box(2.55,4.2,1.15+j*.55,1.18+j*.55,-.4,-.1,0xf6f5f2);for(let i=0;i<9;i++)k.goods(2.66+i*.18,1.18+j*.55,-.25,i+j*2,[0x7b3d1c,0xc78a3a,0x3b5a32,0xdedad0],'bottle',.92)}k.plinth(2.5,4.4,.62,-.7,-.12,0xf3f2ef);for(let i=0;i<7;i++)k.goods(2.65+i*.25,.62,-.4,i,[0x9c4b2a,0xd6a13a,0x3f7750],'jar',1);k.sign('belize',4.65,.8,-.106,1.5,2.08)})
    k.wall('belize',0,len=>{k.box(.06,len-.06,.016,3.1,-.09,-.05,0xeeece8);k.framed('v_coast',1.6,1.1,-.1,1.8,1.05);k.framed('v_forest',3.8,1.1,-.1,1.8,1.05);k.framed('v_people',6,1.1,-.1,1.8,1.05);for(const x of [1.6,3.8,6])caption(k,x,.85)})
    // ヒスイの神頭の展示。写真の実寸が不明なため、小型ケース内の輪郭にとどめる。
    k.plinth(2.75,3.45,1.0,2.5,3.2,0xf3f2ef);k.vitrine(2.77,3.43,1,1.55,2.52,3.18);k.ball(3.1,1.2,2.85,.12,.16,.13,0x3f7b5d,k.S.satin,14);k.ball(3.1,1.19,2.72,.04,.045,.04,0x4c8c6b,k.S.metal,8);for(const e of [-1,1]){k.ball(3.1+e*.055,1.25,2.73,.032,.026,.02,0x2c5a44,k.S.metal,8);k.ball(3.1+e*.13,1.17,2.85,.03,.05,.04,0x3f7b5d,k.S.satin,7)}
    // 来場者を迎える四人の切抜き。顔は特定せず、輪郭と服の色だけを残す。
    R(k,w,d,()=>{for(const [i,[s,t]] of [[0x4d3021,0xd9ddd9],[0x5a3a28,0xc63a30],[0x4a2d1f,0xeae4d6],[0x63402b,0x2e5f8f]].entries()){const x=5.1+i*.46,p=[];for(const [a,b] of [[-.16,.03],[-.19,.8],[-.21,1.28],[-.07,1.42],[.07,1.42],[.21,1.28],[.19,.8],[.16,.03]])p.push([x+a,b]);k.plate(p,-.42,t,0,.02);k.plate(Array.from({length:14},(_,j)=>[x+.09*cos(j*PI/7),1.55+.13*sin(j*PI/7)]),-.425,s,0,.02)}k.stop.box(4.85,6.7,-.5,-.35);k.lathe(7.1,-.55,[[.016,.14],[.5,.11],[.72,.17],[.74,.13]],0x8a5b33,{n:14,style:k.S.wood});k.stop.disc(7.1,-.55,.18);k.framed('v_city',1,1.1,-.1,1.6,1);k.sign('notesWhite',3.1,.9,-.106,1.3,1.65)})
    spots(k,.6,5.8,2,6)
  },
  nigeria(k,{w,d}){
    area(k,'nigeria',0xe2e0dc,k.S.marble)
    header(k,'h_nigeria',0,w,2.72,3.96,-.02,.4,0xe8e8e4);for(const x of [.1,w-.1]){k.crate(x,.016,.2,.2,2.72,.4,0xecebe7);k.stop.box(x-.1,x+.1,0,.4)}
    // 看板の裾から垂れる緑の糸。左右で長さを変え、通り口は空ける。
    const n=k.mobile?46:120;for(let i=0;i<n;i++){const x=.22+i*(w-.44)/(n-1),q=Math.abs(2*x/w-1),y=2.72-(.2+.95*q*q+.05*sin(i*2.3));k.box(x-.0035,x+.0035,y,2.74,.02,.027,[0xd6ddd8,0x5fa583,0xe6e8e4,0x2c8a5a][i%4],0,'bu')}
    k.wall('nigeria',0,(len)=>{k.box(.06,len-.06,.016,3.1,-.09,-.05,0x1f8a55);for(const [x,y,s] of [[.7,1.75,0],[1.75,1.75,1],[2.8,1.75,0],[.7,.7,1],[1.75,.7,0],[2.8,.7,1]]){k.plate(s?[[x,y],[x+.8,y],[x+.55,y+.42],[x+.8,y+.82],[x,y+.82]]:[[x,y],[x+.8,y],[x+.8,y+.82],[x+.25,y+.82],[x,y+.4]],-.096,0xf6ead0,k.S.glow);k.carving(x+.3,y+.02,-.2,x*7|0,[0x3a2519,0x7a5a2c][s],1.5);k.box(x,x+.8,y-.02,y+.01,-.32,-.09,0x187044)}})
    k.wall('nigeria',1,(len)=>{k.box(.06,len-.06,.016,3.1,-.09,-.05,0xeceae7);k.framed('crestNg',1.1,2.2,-.09,.72,.72,[1,0],{rim:0,edge:0xdedbd6});k.sign('portraits',2.3,2.16,-.096,2.3,.79);k.tv('v_people',1.4,1.0,-.1,1.5);k.tv('v_city',3.3,1.0,-.1,1.5);k.sign('portraits',5.1,1.3,-.096,2.2,.76)})
    k.wall('nigeria',2,(len)=>{k.box(.06,len-.06,.016,3.1,-.09,-.05,0xeceae7);k.sign('cottons',.6,.6,-.096,1.6,1.26);k.framed('v_farm',2.6,1.2,-.09,1.5,.9);k.plinth(2.5,4.2,.8,-.65,-.12,0xf4f3f1);for(let i=0;i<6;i++)k.goods(2.7+i*.26,.8,-.4,i,[0x5c3a22,0xb98b46,0x2b2018],i%2?'carving':'bowl',1)})
    // 廃棄金属の豹とリス。胴・脚・尾を連続した筋肉で作り、歯車と渦の部品を表面に散らす。
    k.place(...k.plan(2.75,2.55),frames.nigeria.a-.35,()=>{
      k.box(-.75,.75,.02,.42,-.5,.5,0x2f6b34,k.S.leaf);k.hedge(-.75,.75,.02,.42,-.505,1,60);k.stop.box(-.78,.78,-.54,.54)
      k.tube([[.3,.42,0],[.02,1,0],[-.32,1.62,0]],[.24,.19,.13],0x3a2c22,k.S.wood,9);const c=0x5c3a26
      k.tube([[.5,.95,0],[.36,1.2,0],[.14,1.5,0],[-.02,1.82,0],[-.06,1.98,0]],[.15,.21,.2,.17,.1],c,k.S.satin,12);k.ball(-.14,2.08,0,.17,.12,.11,c,k.S.satin,14);k.ball(-.3,2.04,0,.085,.06,.07,c,k.S.satin,10);for(const e of [-1,1]){k.lathe(-.04,e*.075,[[2.15,.035],[2.25,.01]],c,{n:7,style:k.S.metal});k.tube([[.02,1.76,e*.13],[-.2,1.66,e*.16],[-.46,1.78+.08*e,e*.1]],[.085,.06,.045],c,k.S.satin,8);k.tube([[.46,1.02,e*.13],[.26,.86,e*.18],[.4,.62,e*.16],[.28,.47,e*.16]],[.11,.085,.05,.045],c,k.S.satin,8);k.ball(-.22,2.12,e*.075,.018,.018,.018,0xf0c04a,k.S.glow,6)}
      k.tube([[.55,.95,0],[.76,.82,0],[.92,.98,.05],[.98,1.18,.08]],[.06,.05,.035,.02],c,k.S.satin,7)
      const g=k.mobile?26:64;for(let i=0;i<g;i++){const v=(i*.618)%1,a=i*2.4,x=.5-.55*v,y=.97+.92*v,r=.17+.05*sin(PI*v);k.turn(x,sin(a)*r,0,()=>k.lathe(0,0,[[y+cos(a)*r-.012,.03+.016*(i%3)],[y+cos(a)*r+.012,.024+.01*(i%3)],[y+cos(a)*r+.012,0]],[0xb98a3f,0x8a5b36,0x6d7074,0x9a3b2c][i%4],{n:8,style:k.S.metal}))}
      k.tube([[-.46,1.72,0],[-.5,1.86,0],[-.45,1.98,0]],[.05,.06,.04],0x4c4a44,k.S.metal,8);k.ball(-.5,2.04,0,.045,.045,.04,0x4c4a44,k.S.metal,8);k.tube([[-.4,1.74,0],[-.28,1.86,0],[-.34,2.08,0]],[.03,.06,.02],0x5c5648,k.S.metal,7)
    })
    spots(k,.3,w-.3,1.7,6,3.35)
  },
  pakistan(k,{w,d}){
    // 塩れんがの床、銅板の袖、岩塩を積んだ柱の森。
    area(k,'pakistan',0x8b7d72,k.S.plank);k.flat(Array.from({length:30},(_,i)=>[2.95+1.85*cos(i*PI/15),3.65+1.95*sin(i*PI/15)]),.026,0xb9693c,k.S.saltbrick)
    k.box(0,2.85,.016,2.62,-.03,.32,0xa8653f);k.face([[0,.016,-.036],[2.85,.016,-.036],[2.85,2.62,-.036],[0,2.62,-.036]],0xd39a73,k.S.copper);k.box(0,2.85,2.62,3.62,-.03,.32,0x4a4d55);k.sign('h_pakistan',0,2.7,-.04,2.85,.746);k.stop.box(0,2.85,-.03,.32)
    k.turn(2.86,-.03,-HALF,()=>k.face([[0,.016,.0],[-.35,.016,0],[-.35,2.62,0],[0,2.62,0]],0xd39a73,k.S.copper))
    k.box(w-1.12,w,.016,3.62,-.03,.3,0x4a4d55);k.sign('pakVertical',w-.92,.32,-.04,.72,2.97);k.stop.box(w-1.12,w,-.03,.3)
    k.room([.62,.6,.6],()=>{
      k.wall('pakistan',0,(len)=>{k.box(.06,len-.06,.016,3.3,-.09,-.05,0x2d2e33);k.sign('pakWall',.6,.35,-.096,5.3,2.7);k.box(.1,len-.1,.016,.06,-.16,-.09,0xe5c5a8,k.S.salt)})
      k.wall('pakistan',1,(len)=>{k.box(.06,len-.06,.016,3.3,-.09,-.05,0x2a2b30);k.sign('healing',1.2,1.7,-.096,1.5,.6);k.tv('v_alps',3.2,1.2,-.1,1.9)})
      k.wall('pakistan',2,(len)=>{k.box(.06,len-.06,.016,3.3,-.09,-.05,0x2a2b30);k.room([1.15,1.12,1.08],()=>{const q=k.shelf(1.4,5.0,.3,2.8,-.55,-.09,5,5,0x25262b);k.stop.box(1,5.2,-.58,0);k.box(.98,1.38,.3,2.8,-.14,-.09,0x1f8fa3,k.S.wicker)
        for(let j=0;j<5;j++)for(let i=0;i<5;i++){const s=q(i,j),v=i*3+j*5;if(v%6===0)k.lathe(s[0],-.32,[[s[1],.05],[s[1]+.1,.1],[s[1]+.24,.09],[s[1]+.32,.045],[s[1]+.36,.055]],0x2f55a3,{n:14});else if(v%6===1){k.lathe(s[0],-.32,[[s[1],.05],[s[1]+.07,.15],[s[1]+.1,.17],[s[1]+.06,.04]],0xb56a3a,{n:16,style:k.S.metal})}else if(v%6===2)for(let t=0;t<4;t++)k.goods(s[0]-.18+t*.12,s[1],-.32,1,[0xd88c5a],'jar',.8);else if(v%6===3)k.crate(s[0],s[1],-.3,.34,.24,.03,0x7d8488,k.S.marble);else if(v%6===4)for(let t=0;t<3;t++)k.ball(s[0]-.14+t*.14,s[1]+.05,-.32,.055,.05,.05,[0xe6b99a,0xdfe0dc,0x587a4c][t],k.S.salt,8);else k.crate(s[0],s[1],-.32,.3,.3,.08,0x34559e,k.S.cloth)}
        // 透かし彫りの石灯。
        for(const [x,r,h] of [[5.45,.11,1.15],[5.75,.1,.8],[5.4,.09,.5],[5.72,.085,.42]]){k.box(x-.15,x+.15,.016,.45,-.55,-.2,0x202125);k.lathe(x,-.38,[[.45,r],[.45+h,r],[.45+h,r*.7]],0xf2c069,{n:16,style:k.S.salt});k.lathe(x,-.38,[[.47,r*.7],[.44+h,r*.7]],0xffd890,{n:10,style:k.S.glow})}k.stop.box(5.2,5.95,-.58,0)})})
    })
    // 岩塩柱。白い塩は中央列、橙の塩は外側。塊は扁平で上下に隙間がある。
    const cols=[[2.2,2.5],[2.62,2.95],[3.1,2.42],[2.0,3.35],[2.5,3.75],[3.05,3.4],[3.5,3.0],[3.55,3.85],[2.9,4.35],[2.15,4.5],[3.45,4.75],[2.65,5.1],[4.1,3.5],[4.05,4.4]]
    cols.forEach(([x,z],i)=>{const white=i%4===1||i===5,top=1.95+.75*Math.abs(sin(i*1.9)),step=k.mobile?.21:.148;k.box(x-.012,x+.012,.05,top+.05,z-.012,z+.012,0x6d4a2e,k.S.metal)
      for(let y=.12,j=0;y<top;y+=step,j++){const a=i*3.1+j*2.2,r=(k.mobile?.15:.125)+.045*sin(a),c=white?[0xeae3d6,0xf4efe6,0xdccfbf][j%3]:[0xd48a5e,0xbd6c45,0xe0a478,0xb8623c][(i*3+j)%4];const q=5+j%3;const h=step*(.94+.1*sin(a*1.9));k.lathe(x+.034*sin(a*2),z+.034*cos(a*1.3),[[y-h*.5,r*.42],[y-h*.4,r*(.78+.16*sin(a*1.1))],[y-h*.05,r*(1+.08*sin(a*2.3))],[y+h*(.18+.1*sin(a*3.1)),r*(.93+.1*cos(a*1.7))],[y+h*.42,r*.6],[y+h*.48,0]],c,{n:q,style:k.S.salt,sx:1+.2*sin(a*1.7),sz:1-.18*sin(a*1.7)})}
      k.lathe(x+.13,z-.1,[[.03,.045],[.075,.05],[.076,.036]],0x232325,{n:8});k.lathe(x+.13,z-.1,[[.079,.034],[.08,0]],0xffcf87,{n:8,style:k.S.glow})})
    for(let i=0;i<(k.mobile?12:26);i++){const a=i*2.4,r=.5+1.05*((i*.618)%1),x=2.95+cos(a)*r,z=3.7+sin(a)*r*1.05,s=.07+.09*((i*.37)%1);k.lathe(x,z,[[.024,s],[.05+s*.6,s*.82],[.05+s,s*.4],[.05+s*1.1,0]],[0xd98a5b,0xe9d3c0,0xc4714a][i%3],{n:6,style:k.S.salt,sx:1.2})}
    k.stop.disc(2.55,3.05,.85);k.stop.disc(3.3,3.35,.85);k.stop.disc(2.7,4.45,.85);k.stop.disc(3.6,4.2,.7)
    spots(k,.4,w-.4,1.5,5,3.4)
  },
  togo(k,{w,d}){
    area(k,'togo',0xa28d7c,k.S.carpet)
    // 白帯の金文字、赤い袖と弓形の緑黄縞。開口の輪郭は半楕円。
    const cell=k.signs.cell('h_togo'),W=w,H0=.016,H1=3.95,cx=W*.64,rx=W*.31,ry=2.38,seg=26
    const uv=(x,y)=>[cell[0]+(cell[2]-cell[0])*x/W,cell[3]+(cell[1]-cell[3])*Math.max(0,Math.min(1,(y-1.75)/2.2))]
    for(const z of [-.02,.34]){for(let i=0;i<seg;i++){const a=PI*(1-i/seg),b=PI*(1-(i+1)/seg),p=[cx+cos(a)*rx,H0+sin(a)*ry],q=[cx+cos(b)*rx,H0+sin(b)*ry];k.face([[p[0],p[1],z],[q[0],q[1],z],[q[0],H1,z],[p[0],H1,z]],0xffffff,3,[uv(...p),uv(...q),uv(q[0],H1),uv(p[0],H1)])}
      for(const [a,b] of [[0,cx-rx],[cx+rx,W]])k.face([[a,H0,z],[b,H0,z],[b,H1,z],[a,H1,z]],0xffffff,3,[uv(a,H0),uv(b,H0),uv(b,H1),uv(a,H1)])}
    for(let r=0;r<5;r++){const s=1+r*.035,t=s+.035,c=r%2?0xf3cd2f:0x1d6b45;for(let i=0;i<seg;i++){const a=PI*(1-i/seg),b=PI*(1-(i+1)/seg);k.face([[cx+cos(a)*rx*s,H0+sin(a)*ry*s,-.028],[cx+cos(b)*rx*s,H0+sin(b)*ry*s,-.028],[cx+cos(b)*rx*t,H0+sin(b)*ry*t,-.028],[cx+cos(a)*rx*t,H0+sin(a)*ry*t,-.028]],c)}}
    for(let i=0;i<seg;i++){const a=PI*(1-i/seg),b=PI*(1-(i+1)/seg);k.face([[cx+cos(a)*rx,H0+sin(a)*ry,-.02],[cx+cos(b)*rx,H0+sin(b)*ry,-.02],[cx+cos(b)*rx,H0+sin(b)*ry,.34],[cx+cos(a)*rx,H0+sin(a)*ry,.34]],0x1d6b45)}
    k.box(0,W,H1,H1+.04,-.02,.34,0xeeeae2);k.stop.box(0,cx-rx+.08,-.02,.34);k.stop.box(cx+rx-.08,W,-.02,.34)
    k.wall('togo',0,len=>{k.box(.06,len-.06,.016,3.15,-.09,-.05,0xf1efec);k.sign('togoGlobe',1.0,.6,-.096,1.8,2);k.sign('togoBlue',3.1,.5,-.096,1.5,2.2);k.sign('togoGreen',4.9,.5,-.096,1.5,2.2)
      k.plinth(1.2,1.9,.92,-1.1,-.5,0x5b2d25,k.S.wood);k.crate(1.55,.92,-.8,.66,.012,.56,0xf5f4f2);k.ball(1.55,1.1,-.78,.17,.14,.13,0x4a2418,k.S.satin,16);k.lathe(1.68,-.76,[[1.1,.1],[1.22,.055],[1.34,.012]],0x5a2d1c,{n:12,style:k.S.satin});k.tube([[1.78,.96,-.8],[1.5,.95,-.84],[1.27,.97,-.86],[1.18,1.05,-.88]],[.03,.07,.055,.025],0x6b3a26,k.S.satin,8)})
    k.wall('togo',1,len=>{k.box(.06,len-.06,.016,3.15,-.09,-.05,0xf1efec);k.tv('v_people',1.5,1.45,-.1,2.1);k.plinth(1.4,3.8,.8,-.7,-.12,0x3f201c,k.S.wood);for(let i=0;i<4;i++){const x=1.75+i*.55;if(i===2){k.ball(x,.88,-.42,.18,.075,.09,0xd8b52f,0,12);k.ball(x-.1,.92,-.42,.08,.04,.07,0xb32a2f,0,9)}else{k.ball(x,.87,-.42,.15,.065,.1,0x4c2d1d,k.S.wood,10);k.ball(x-.1,.93,-.42,.06,.06,.06,0x5f3a25,k.S.wood,8)}caption(k,x-.08,.81,-.71)}k.sign('togoTan',4.2,.5,-.096,1.4,2.05)
      // 透かし彫りの椅子。
      k.box(4.7,5.3,.42,.5,-1.0,-.5,0x2a1812,k.S.wood);k.plate([[4.7,.42],[5.3,.42],[5.36,1.5],[4.64,1.5]],-.52,0x2a1812,k.S.wood,.05);for(const x of [4.74,5.26])for(const z of [-.96,-.54])k.tube([[x,.016,z],[x,.44,z]],.035,0x2a1812,k.S.wood);k.stop.box(4.65,5.35,-1.02,-.45);k.pot(.75,-.55,.2,.42,0x4a4d50,{tall:.01})
      for(const x of [.75]){for(let i=0;i<40;i++){const a=i*.62,y=.5+i*.036,r=.2*(1-i/52);k.ball(x+r*cos(a),y,-.55+r*sin(a),.075,.05,.075,[0x2f6b2f,0x3f8240][i%2],0,6)}}})
    k.wall('togo',2,len=>{k.box(.06,len-.06,.016,3.15,-.09,-.05,0xf1efec);k.sign('togoBlue',.8,.5,-.096,1.5,2.2);k.sign('togoGreen',2.6,.5,-.096,1.5,2.2);k.sign('togoTan',4.4,.5,-.096,1.5,2.2)
      for(const [x,h] of [[6.2,1.25],[6.5,1.1]]){k.lathe(x,-.4,[[.016,.09],[.05,.09],[.06,.03],[h*.7,.035],[h*.78,.075],[h,.01]],0x6b3a22,{n:9,style:k.S.wood});k.stop.disc(x,-.4,.1)}})
    // 黒檀の象。胴、脚、牙、持ち上げた鼻を個別に作る。
    k.plinth(3.05,4.15,.92,3.1,3.85,0x5b2d25,k.S.wood);k.crate(3.6,.92,3.47,1.06,.014,.72,0xf4f3f1);k.ball(3.62,1.24,3.47,.24,.16,.14,0x1b1817,k.S.satin,16);for(const [a,b] of [[-.13,-.08],[-.13,.08],[.14,-.08],[.14,.08]])k.tube([[3.62+a,1.2,3.47+b],[3.62+a,.94,3.47+b]],[.055,.046],0x1b1817,k.S.satin,8);k.ball(3.36,1.33,3.47,.1,.11,.095,0x1b1817,k.S.satin,12);k.tube([[3.3,1.3,3.47],[3.18,1.22,3.47],[3.12,1.34,3.47],[3.14,1.5,3.47]],[.055,.042,.032,.022],0x1b1817,k.S.satin,8);for(const e of [-1,1]){k.tube([[3.29,1.26,3.47+e*.05],[3.17,1.25,3.47+e*.075]],[.013,.004],0xe8d9ad,0,5);k.sheet(4,4,(s,t)=>[3.4+.13*s,1.2+.19*t,3.47+e*(.08+.05*s)],0x1b1817,k.S.satin)}
    for(const [x,z] of [[1.5,2.6],[4.95,5.2]]){k.lathe(x,z,[[.016,.13],[.4,.17],[.44,.17],[.44,0,0xe0cba2]],0x2c6fa3,{n:14});k.stop.disc(x,z,.18)}
    k.plinth(2,2.9,.74,5.1,5.6,0x3f201c,k.S.wood);k.framed('ssD',2.1,.95,5.35,.62,.8,[1,0]);k.carving(2.8,.74,5.35,3,0x2a1812,1.3)
    spots(k,1.6,w-.3,1.4,5,3.3)
  },
  honduras(k,{w,d}){
    area(k,'honduras',0x8a6143,k.S.plank);const wood=0x4a332b,cream=0xcbbfa9
    // 公立小松大学の開館時写真。左の緑壁、展示室への口、右の二枚の緑壁。
    k.box(0,1.7,.016,2.72,-.02,.14,wood,k.S.wood);k.hedge(.1,1.6,.3,2.62,-.03,1,95);k.box(.42,1.5,1.35,1.9,-.13,-.06,0x5b2320,k.S.wood);k.sign('honduras',.42,1.35,-.135,1.08,.54);k.stop.box(0,1.7,-.02,.14)
    k.turn(0,0,0,()=>{for(const [x0,x1] of [[3.35,4.6],[4.85,5.85]]){k.box(x0-.08,x1+.08,.016,2.6,.62,.76,wood,k.S.wood);k.hedge(x0,x1,.2,2.5,.61,1,95)}k.box(4.68,4.78,.016,2.6,.62,.8,wood,k.S.wood)});k.stop.box(3.27,w-.05,.62,.8)
    k.plinth(1.05,1.75,1.0,-.75,-.2,0x3e2420,k.S.wood);k.crate(1.4,1.0,-.47,.55,.012,.42,0xd8b33a,k.S.cloth);for(let i=0;i<4;i++)k.goods(1.2+i*.13,1.01,-.47,i,[0xc4412f,0x3a7a4a,0xe2a92f],'carving',.55);k.stool(.45,-.45,.19,.72,0x1b1b1d,0x1b1b1d,3,k.S.metal)
    // 入口上を波打つ赤黄の格子布。
    const pl=k.signs.cell('plaid');for(let q=0;q<3;q++)k.sheet(34,3,(a,b)=>[.35+5.2*a,2.86+.17*sin(a*15+q*1.3)+.12*q,.12+q*.5+.42*b],0xffffff,k.S.print,(a,b)=>[pl[0]+(pl[2]-pl[0])*a,pl[1]+(pl[3]-pl[1])*b]);
    k.wall('honduras',0,len=>{k.box(.06,len-.06,.95,3.05,-.09,-.05,wood,k.S.wood);k.box(.06,len-.06,.016,.95,-.09,-.05,cream);k.framed('copanA',.9,1.35,-.1,1.25,.93,[1,0],{rim:0});k.framed('copanB',2.4,1.35,-.1,1.25,.93,[1,0],{rim:0});k.framed('copanC',3.9,1.35,-.1,1.25,.93,[1,0],{rim:0});for(const x of [2.2,3.7,5.2])caption(k,x,1.6)
      // 立体視の空間再現表示器とゲームパッド、三色のコパン石碑の複製。
      k.plinth(1.7,2.75,.9,-.8,-.18,0x4a2620,k.S.wood);k.box(1.85,2.6,.9,.95,-.62,-.24,0x15161a);k.face([[1.88,.95,-.6],[2.57,.95,-.6],[2.57,1.33,-.32],[1.88,1.33,-.32]],0x101a26,k.S.metal);for(const x of [1.86,2.59])k.face([[x,.95,-.62],[x,.95,-.28],[x,1.34,-.28]],0x15161a);k.crate(2.22,.9,-.72,.16,.035,.1,0x101113,k.S.metal)
      k.plinth(3.1,4.15,.86,-.8,-.18,0x4a2620,k.S.wood);k.vitrine(3.13,4.12,.86,1.34,-.78,-.2);for(const [i,c] of [0x9fb79a,0x4f7fb8,0xb5342c].entries()){const x=3.35+i*.17;k.box(x-.045,x+.045,.88,1.2,-.5,-.43,c);for(let j=0;j<5;j++)k.ball(x+.03*(j%2?1:-1),.94+j*.055,-.51,.024,.022,.014,c,0,6);k.ball(x,1.18,-.5,.05,.045,.045,c,0,8)}k.crate(3.92,.865,-.6,.26,.012,.18,0xc23a2f);k.crate(3.9,.865,-.36,.2,.03,.13,0x3f8f8a)
      k.box(5.6,6.4,.016,2.05,-.12,-.09,0xb9ae9c)})
    k.wall('honduras',1,len=>{k.box(.06,len-.06,.95,3.05,-.09,-.05,wood,k.S.wood);k.box(.06,len-.06,.016,.95,-.09,-.05,cream);k.sign('thisIs',.8,.75,-.1,3.35,2.12,[1,0],k.S.screen)
      for(let i=0;i<7;i++)k.stool(1.0+(i%4)*.72+(i>3?.35:0),-2.05-(i>3?.62:0)+.12*sin(i*2),.17,.45,0xb98046,0x273447)})
    k.wall('honduras',2,len=>{k.box(.06,len-.06,.95,3.05,-.09,-.05,wood,k.S.wood);k.box(.06,len-.06,.016,.95,-.09,-.05,cream);for(let i=0;i<3;i++)k.framed(['copanB','copanA','copanC'][i],1.0+i*1.4,1.35,-.1,1.18,.88,[1,0],{rim:0});k.framed('copanPanel',5.35,1.0,-.1,.92,1.26,[1,0],{rim:0});k.plinth(1.1,2.8,.9,-.7,-.15,0x4a2620,k.S.wood);for(let i=0;i<5;i++)k.crate(1.35+i*.3,.9,-.42,.2,.01,.14,[0xe9e6de,0x4f8a4a,0xc7a13a][i%3])})
    for(const [x,z] of [[1.75,2.6],[3.55,3.15]]){k.box(x-.17,x+.17,.95,3.05,z-.17,z+.17,wood,k.S.wood);k.box(x-.17,x+.17,.016,.95,z-.17,z+.17,cream);k.stop.box(x-.17,x+.17,z-.17,z+.17)}
    k.box(.5,3.6,3.05,3.2,2.45,5.6,0x222225);spots(k,.6,w-.4,1.9,6,3.15)
  },
  cameroon(k,{w,d}){
    area(k,'cameroon',0xd6d1c8,k.S.marble)
    // 弧状の浅い区画。背壁の木枠・白地に写真帯、衣装三体を中央に置く。
    k.box(.1,w-.1,.016,3.2,d-.09,d-.05,0xefedea);k.box(.1,w-.1,2.72,3.0,d-.14,d-.09,0xb18a5d,k.S.wood);k.box(.1,w-.1,.016,.35,d-.14,d-.09,0xb18a5d,k.S.wood);for(const x of [.2,3.6,7,11.4,14.8,w-.2])k.box(x-.13,x+.13,.016,3,d-.15,d-.09,0xb18a5d,k.S.wood)
    k.sign('camPhotos',7.3,1.15,d-.16,3.9,1.26);k.sign('camPhotos',3.8,1.35,d-.16,3,.97);k.sign('n_cameroon',.6,2.15,d-.16,2.4,.58);k.tv('v_people',.75,1,d-.17,1.75);k.tv('v_farm',11.8,1.2,d-.17,1.9);k.sign('camPhotos',15,1.25,d-.16,2.9,.94)
    k.box(5.6,12.9,.016,.16,2.5,3.6,0xe9e6e0);k.stop.box(5.6,12.9,2.5,3.6)
    for(const [x,g,t] of [[7.2,0x1c1a1c,[[1.05,1.3,0xd9822c],[1.3,1.42,0x9c2f28],[.5,.62,0xc8902f]]],[9.0,0x8a3423,[[.2,.28,0x2f2326],[.6,.68,0x2f2326],[1.0,1.08,0x2f2326]]],[10.9,0x23409a,[[1.22,1.42,0xd98a2d],[.4,.58,0xd9702b],[.7,.84,0x3f8f6a],[.14,.24,0xd98a2d]]]]){k.figure(x,3.05,{y:.16,gown:g,hem:.34,head:false,trim:x===7.2?t:undefined});if(x!==7.2){const q=k.signs.cell(x===9?'camRed':'camBlue');k.sheet(20,6,(a,b)=>{const t=PI/2+a*2*PI,y=.24+1.36*b,r=(b<.6?.355-.12*b:.283-.02*(b-.6))+.012*sin(a*75)*(1-b);return [x+r*cos(t),y,3.05+r*.8*sin(t)]},0xffffff,k.S.print,(a,b)=>[q[0]+(q[2]-q[0])*a,q[3]+(q[1]-q[3])*b])}if(x===7.2){k.sheet(6,6,(a,b)=>[x+.12+.32*a,1.55-1.2*b,3.0-.12*a+.05*sin(b*9)],0x151416,k.S.cloth);k.lathe(x,3.05,[[1.62,.1],[1.72,.12],[1.76,0]],0xc9762c,{n:12,style:k.S.cloth})}}
    k.sign('noTouch',6.0,.75,2.42,.32,.24);k.box(6.14,6.17,.016,.75,2.43,2.45,0x2a2a2c)
    for(let i=0;i<4;i++){const x=13.6+i*.6;k.lathe(x,3.4,[[.016,.17],[.34+.05*(i%2),.21],[.42+.05*(i%2),.19],[.42+.05*(i%2),0,0xdcc69c]],[0x5c3a24,0x7a4e2d][i%2],{n:14,style:k.S.wood});k.stop.disc(x,3.4,.21)}
    k.plinth(1.6,3.2,.9,2.4,2.95,0xc29b6c,k.S.wood);for(let i=0;i<6;i++)k.goods(1.8+i*.25,.9,2.68,i,[0x3a2318,0xc7873a,0x2f6b43],i%2?'carving':'bowl',1.05);spots(k,3,w-3,1.7,10,3.35)
  },
  madagascar(k,{w,d}){
    area(k,'madagascar',0x5d6165,k.S.carpet);lining(k,w,d,3.15,0xe9edf1,0xf1efec,0xf1efec,0,.2)
    // 入口脇のバオバブ並木の大画面。写真は区画右の外向きの壁。
    k.box(w-2.35,w,.016,3.7,-.03,.12,0xe5e2dd);k.sign('baobab',w-2.33,.05,-.04,2.3,3.62);k.stop.box(w-2.35,w,-.03,.12)
    // 高さ約2.6mの黒いバオバブの造形。枝を二段で分岐させる。
    const x=2.15,z=2.6;k.lathe(x,z,[[.016,.27],[.3,.25],[.9,.21],[1.5,.16],[1.75,.12]],0x26272a,{n:18});const branch=(p,a,l,r,m)=>{const q=[p[0]+cos(a)*l,p[1]+l*(m?.42:.2),p[2]+sin(a)*l];k.tube([p,[(p[0]+q[0])/2,(p[1]+q[1])/2+.04,(p[2]+q[2])/2],q],[r,r*.75,r*.5],0x26272a,0,6);if(m)for(const e of k.mobile?[-.5,.5]:[-.75,-.15,.5])branch(q,a+e,l*.62,r*.5,m-1)};for(let i=0;i<7;i++)branch([x,1.7,z],i*2*PI/7,.36,.075,2);k.stop.disc(x,z,.28)
    for(const [i,[a,b,r]] of [[3.35,2.5,.34],[4.0,2.75,.3],[3.6,5.4,.42]].entries()){k.drumTable(a,b,r,.92,0xf1f0ec);for(let j=0;j<5;j++){const t=j*1.26,X=a+cos(t)*r*.55,Z=b+sin(t)*r*.55;if(i===2){k.lathe(X,Z,[[.92,.15],[.94,.145],[.95,.075],[1.02,.07],[1.03,0]],[0xcab07a,0x7d2348,0xe4d7b4][j%3],{n:14,style:k.S.wicker})}else k.goods(X,.92,Z,j,[0x7a3f24,0x3f2a1e,0xc49a57,0x9d2c2f],['bowl','box','jar'][j%3],1)}}
    B(k,d,()=>{k.sign('madaPhotos',.4,.72,-.106,2.95,2.26);k.sign('madaPhotos',3.5,1.2,-.106,1.7,1.3)});L(k,()=>{k.sign('valley',.7,.5,-.106,3.3,2.4);k.tv('v_coast',4.6,1.2,-.11,1.9);k.framed('v_forest',7,1.2,-.1,1.4,.9)})
    R(k,w,d,()=>{k.framed('v_farm',.8,1.2,-.1,1.4,.9);k.tv('v_forest',2.8,1.2,-.11,1.9);k.plinth(5.3,7.6,.85,-.75,-.12,0xf1f0ec);for(let i=0;i<9;i++)k.goods(5.5+i*.24,.85,-.45,i,[0x9c2c4a,0xd2b06a,0x3a5f3c,0x5a3a26],['bag','bowl','box'][i%3],.9)})
    // 天井の色紐。
    for(let i=0;i<10;i++){const a=i*PI/5;k.tube([[4.3,3.0,1.35],[4.3+.35*cos(a),2.1,1.35+.35*sin(a)]],.012,[0xd23a5a,0x3a7fc4,0xe3b233,0x3f9a5a][i%4],0,4)}
    spots(k,.4,w-2.5,1.5,5,3.35)
  },
  southsudan(k,{w,d}){
    area(k,'southsudan',0x3f474e,k.S.carpet);lining(k,w,d,3.15,0x2d363b,0x2d363b,0x2d363b)
    header(k,'h_ssudan',0,w,2.62,3.42,-.02,.42,0xc58a55);for(const x of [.09,w-.09]){k.crate(x,.016,.2,.18,2.62,.42,0xb67a49,k.S.wood);k.stop.box(x-.09,x+.09,0,.42)}
    L(k,()=>{for(const [i,s] of ['ssA','ssD','ssB','ssD','ssB','ssC','ssA','ssD'].entries()){const tall=s==='ssA'||s==='ssC';k.framed(s,.55+i*1.13,tall?1.1:1.25,-.1,tall?.72:.95,tall?1:.7,[1,0],{rim:0,edge:0x20262a})}})
    // 右壁は木枠の間に小写真を縦に吊る。窪みに首飾りの台。
    R(k,w,d,()=>{for(let i=0;i<5;i++){const x=.5+i*1.85;k.box(x,x+.14,.016,2.95,-.5,-.09,0xb67a49,k.S.wood);k.stop.box(x,x+.14,-.5,0);if(i<4){if(i===1){k.framed('ssC',x+.6,1.5,-.1,.78,1.06,[1,0],{rim:0});k.box(x+.3,x+1.7,.72,.76,-.62,-.1,0x18191b);k.box(x+.3,x+1.7,.016,.72,-.55,-.1,0x1f2123);for(let j=0;j<9;j++){const X=x+.42+j*.145,c=[0xc82034,0x2f57c4,0xe87a2c,0x9a3a28,0xe8c3cf,0xe9c62f,0xe9c62f,0x3f8f4a,0xf1efe8][j];k.sheet(5,6,(a,b)=>[X+.115*(a-.5),.775-.26*Math.max(0,b-.45),-.2-.42*b+.01*sin(a*12)],c,k.S.wicker)}}else k.sign('ssPhotos',x+.62,.5,-.12,.6,2.25)}}
      k.framed('ssA',8.6,1.1,-.1,.85,1.15,[1,0],{rim:0})})
    B(k,d,()=>{k.framed('ssC',.6,1.1,-.1,.85,1.15,[1,0],{rim:0});k.tv('v_farm',1.9,1.2,-.11,1.7);k.framed('ssA',4.1,1.1,-.1,.85,1.15,[1,0],{rim:0})})
    // 手前の円台：大太鼓、立像、河馬・象・犀、杖。奥の円台：国土形の彫刻と群像。
    const table=(x,z,r)=>{k.lathe(x,z,[[.016,r-.04],[.3,r-.04],[.3,r],[.36,r],[.36,0]],0xd1a56e,{n:32,style:k.S.wood});k.stop.disc(x,z,r)}
    table(2.45,2.15,.95);k.lathe(2.45,2.45,[[.36,.2],[.7,.25],[1.12,.29],[1.16,.29],[1.17,0,0xe9e2d2]],0xb48a57,{n:20,style:k.S.wood});for(let i=0;i<10;i++){const a=i*PI/5;k.tube([[2.45+.29*cos(a),1.06,2.45+.29*sin(a)],[2.45+.22*cos(a+.3),.5,2.45+.22*sin(a+.3)]],.008,0xe5dcc4,0,4)}k.lathe(2.45,2.45,[[1.05,.3],[1.18,.31],[1.2,.24]],0xefe9dc,{n:20,style:k.S.cloth})
    const beast=(x,z,s,c,trunk)=>{k.ball(x,.36+.22*s,z,.26*s,.14*s,.12*s,c,k.S.satin,12);for(const a of [-.15,.15])for(const b of [-.06,.06])k.tube([[x+a*s,.36+.18*s,z+b*s],[x+a*s,.365,z+b*s]],.04*s,c,k.S.satin,6);k.ball(x-.28*s,.36+.25*s,z,.1*s,.09*s,.085*s,c,k.S.satin,10);if(trunk){k.tube([[x-.34*s,.36+.22*s,z],[x-.47*s,.36+.2*s,z],[x-.5*s,.36+.42*s,z]],[.045*s,.032*s,.018*s],c,k.S.satin,6);for(const e of [-1,1])k.tube([[x-.33*s,.36+.18*s,z+e*.05*s],[x-.45*s,.36+.17*s,z+e*.07*s]],[.012,.004],0xe9d9ae,0,4)}else k.tube([[x-.37*s,.36+.26*s,z],[x-.42*s,.36+.38*s,z]],[.025*s,.006],c,k.S.satin,5)}
    beast(1.95,1.75,1.05,0x1d1b1c,true);beast(2.95,1.78,.9,0x4b1d18,false);beast(1.85,2.15,1,0x3f1814,false);for(let i=0;i<5;i++)k.tube([[2.05+i*.08,.385,1.42+i*.045],[3.0+i*.05,.385,1.48+i*.05]],.018,[0x8a4a24,0x5d2a18,0xb9853f][i%3],k.S.wood,5);for(let i=0;i<7;i++)k.carving(1.75+i*.24,.36,2.72+.08*(i%2),i+3,[0x8f4a26,0x5a2418,0xb5743a][i%3],1.55)
    table(2.75,5.35,1.1);k.plate([[2.35,.62],[2.5,.9],[2.72,.86],[2.8,1.04],[2.95,.9],[3.2,1.0],[3.42,.82],[3.36,.62],[3.1,.5],[2.7,.48]],4.75,0x5c241b,k.S.satin,.07);k.box(2.45,3.3,.36,.47,4.68,4.88,0x4a1c16,k.S.wood);k.ball(2.38,.66,4.66,.1,.045,.04,0xece7da,0,10);for(const e of [-1,1])k.sheet(3,2,(a,b)=>[2.36+.14*a,.68+.12*b*e+.08*b,4.66+.12*e*b],0xece7da)
    for(let i=0;i<13;i++){const a=i*2.4,r=.28+.055*i;k.carving(2.75+cos(a)*r,.36,5.45+sin(a)*r*.8,i,[0x8f4a26,0x2c1712,0x5a2418,0xc08a45,0x2f7f9c][i%5],1.6)}for(let i=0;i<9;i++)k.plate([[3.1+i*.07,.42],[3.14+i*.07,.42],[3.2+i*.11,1.35-.05*Math.abs(i-4)],[3.1+i*.11,1.35-.05*Math.abs(i-4)]],5.85,[0xb07a3a,0x7a4a20][i%2],k.S.wood,.03)
    k.lathe(2.75,7.6,[[2.75,.7],[2.8,.72],[2.84,.4]],0x3f7a45,{n:20});k.plinth(1.7,3.8,.8,7.35,7.95,0x9b6a3e,k.S.wood);for(let i=0;i<8;i++)k.carving(1.9+i*.24,.8,7.65,i,[0x8f4a26,0x2c1712][i%2],1.4)
    spots(k,.4,w-.4,2,6,3.3);spots(k,.4,w-.4,5.5,6,3.3)
  },
  sudan(k,{w,d}){
    // 9月30日の状態。門から奥の折れ壁まで約8.3m、その裏は両端の扉の先にある控えとして閉じる。
    const wall=0xddd5c6,top=2.75,kick=0x4a4039,gold={rim:0,edge:0xc4a95c,depth:.018}
    area(k,'sudan',0xcfc1a4,k.S.carpet);sudanGate(k,w);sudanFountain(k)
    // 左壁：張り出し・くぼみ・張り出し・くぼみ。画面2面と透明カバーの台2台。
    for(const [x,a,b] of [[.48,.5,2.9],[.18,2.9,4.65],[.48,4.65,5.57],[.18,5.57,7.6]]){k.box(.06,x,.016,top,a,b,wall);k.box(.06,x+.006,.016,.07,a,b+.004,kick);k.stop.box(0,x,a,b)}
    L(k,()=>{
      k.tv('sdRelief',1.5,1.02,-.53,1.26);k.tv('sdDinder',4.71,1.17,-.53,.84)
      for(const [i,key] of ['sdBeast','sdHorn','sdField'].entries())k.framed(key,6.54,2.16-.5*i,-.184,.93,.47,[1,0],gold)
      for(const [a,b] of [[3.38,4.41],[5.64,6.72]]){k.box(a+.02,b-.02,.016,.045,-.68,-.18,0x6f6a62);k.box(a,b,.045,.61,-.7,-.18,0xe9e7e2,0,'bt');k.box(a-.012,b+.012,.61,.65,-.712,-.18,0xa5744c,k.S.wood);k.box(a,b,.65,.67,-.7,-.18,0xf6f5f2);k.vitrine(a+.02,b-.02,.67,1.05,-.68,-.2);k.stop.box(a,b,-.7,0)}
      // 8月の写真で位置まで読めた、黒い蓋の透明瓶2本。前期の動物像と鞄は重ねない。
      for(const [x,c] of [[3.64,0xd8c39a],[3.84,0x3b2f28]]){k.lathe(x,-.42,[[.67,.048],[.79,.05]],c,{n:12,style:k.S.satin});k.lathe(x,-.42,[[.845,.042],[.87,.042],[.87,0]],0x232427,{n:12});k.lathe(x,-.42,[[.79,.05],[.815,.05],[.845,.04]],0xcfd6d4,{n:12,style:k.S.satin})}
    })
    carvedSeat(k,2.05,{});carvedSeat(k,2.58,{back:0xb28d62});carvedSeat(k,4.8,{face:1,back:0x8f5540,hair:0x7b4734});carvedSeat(k,5.36,{face:1,flip:1,back:0xa9694a,hair:0x25282d});djembe(k,1.17,6.08)
    // 奥壁：中央がいちばん奥になる折れ壁。85型ほどの画面2面、両外側に閉じた扉、上に写真帯と国旗。
    const door=(x,handle)=>{k.box(x,x+.74,.016,1.94,-.022,0,0xf2efe8);k.box(x+.045,x+.695,.016,1.9,-.03,-.02,0xd5ccba);if(handle){k.ball(x+.62,.98,-.045,.022,.022,.016,0xb8babc,k.S.metal,8);k.tube([[x+.62,.98,-.055],[x+.52,.98,-.055]],.009,0xb8babc,k.S.metal,5)}}
    const rear=(x,z,X,Z,fn)=>k.turn(x,z,Math.atan2(Z-z,X-x),()=>{const l=Math.hypot(X-x,Z-z);k.box(0,l,.016,top,0,.05,wall,0,'b');k.box(0,l,.016,.07,-.006,0,kick,0,'b');fn(l)})
    rear(.03,7.52,2.68,8.75,()=>{door(.06,true);k.tv('sdRuin',.95,.92,-.02,1.8);for(const [i,key] of ['sdRocks','sdRiver','sdHill'].entries())k.framed(key,.05+.955*i,2.16,-.004,.93,.47,[1,0],gold)})
    rear(2.68,8.75,5.57,7.99,()=>{door(2.15,false);k.tv('sdDesert',.13,.93,-.02,1.8);for(const [i,key] of ['sdFlag','sdNile','sdPeak'].entries())k.framed(key,.06+.955*i,2.16,-.004,.93,.47,[1,0],gold);k.box(.04,.5,.016,.78,-.38,-.01,0x4b4d51)})
    k.shapes.push({poly:[[0,7.5],[2.68,8.72],[5.6,7.95],[5.6,d],[0,d]].map(p=>k.plan(...p))});k.turn(2.68,8.75,Math.atan2(-.76,2.89),()=>k.stop.box(.04,.5,-.38,0))
    // 右壁：上の写真帯は奥から手前へ等間隔。下の写真は棚の裏まで続く。
    k.box(5.53,5.56,.016,top,.8,8.02,wall,0,'b');k.box(5.524,5.53,.016,.07,.8,8,kick,0,'b');k.stop.box(5.5,5.6,.8,8)
    k.turn(5.53,8,-HALF,()=>{
      for(const [i,key] of ['sdCliff','sdSea','sdSlope','sdJebel','sdPalm','sdSesame'].entries())k.framed(key,.27+.893*i,2.17,-.004,.875,.47,[1,0],gold)
      for(const [key,x,y,W,h] of [['sdTrees',.34,1.46,.48,.5],['sdMist',.85,1.46,.72,.5],['sdRobes',.34,.88,.48,.52],['sdGrass',.85,.88,.72,.52],['sdYellow',.38,.33,.86,.48],['sdDune',3.68,1.42,.9,.52],['sdCity',3.68,.86,.9,.52],['sdRed',3.68,.42,.9,.4],['sdNuts',4.86,.98,.82,1.08]])k.framed(key,x,y,-.004,W,h,[1,0],gold)
    })
    sudanShelf(k);sudanDress(k)
    // 右奥の白い椅子。座と背の輪郭だけ写真に写る。
    k.crate(4.96,.44,5.9,.4,.03,.38,0xf3f2ee);for(const a of [-.18,.18])for(const b of [-.17,.17])k.tube([[4.96+a,.016,5.9+b],[4.96+a,a>0?.88:.45,5.9+b]],.012,0xf3f2ee,0,5);for(const y of [.62,.74,.86])k.box(5.13,5.15,y,y+.03,5.73,6.07,0xf3f2ee);k.stop.disc(4.96,5.9,.24)
    // 門の内側の鉢。左は幅広の葉、右は切れ葉。小鉢は大鉢の外側に添える。
    broadleaf(k,1.2,.99,{});broadleaf(k,4.62,1.05,{split:1,n:15,size:.3,tall:1.15});for(const x of [.76,5.08]){k.lathe(x,.98,[[.016,.075],[.17,.1],[.17,.085],[.15,0,0x3b3027]],0x2a2b2d,{n:12});for(let i=0;i<12;i++){const a=i*2.4,l=.12+.05*(i%3);k.face([[x,.16,.98],[x+l*.5*cos(a)-.008*sin(a),.3,.98+l*.5*sin(a)+.008*cos(a)],[x+l*cos(a),.25,.98+l*sin(a)],[x+l*.5*cos(a)+.008*sin(a),.3,.98+l*.5*sin(a)-.008*cos(a)]],[0x4d7f3d,0x3b6a34][i%2])}k.stop.disc(x,.98,.1)}
    spots(k,.4,w-.4,2,5,3.35)
  },
  moldova(k,{w,d}){
    area(k,'moldova',0xc9a97f,k.S.plank);lining(k,w,d,3.1,0xe2d5b4,0xd9c197,0xe2d5b4,k.S.wood,.1)
    // 左の透ける刺繍壁は内側から光る。中央の国章の樹、右はカーテンの室。
    k.box(.05,1.62,.016,3.05,.02,.14,0xe3d6b2,k.S.wood);k.sign('moldLace',.2,.2,.012,1.28,2.7,[1,0],k.S.screen);k.stop.box(.05,1.62,.02,.14);k.sign('moldWord',.1,2.95,-.02,1.45,.53)
    k.box(1.95,3.2,.016,3.05,1.55,1.67,0xf1f0ea);k.sign('moldTree',2.02,.75,1.54,1.1,1.76);k.stop.box(1.95,3.2,1.55,1.67);k.drumTable(1.25,1.0,.2,1.02,0x25262a);k.lathe(1.25,1.0,[[1.02,.4],[1.05,.4],[1.05,0]],0xf3f2ee,{n:26});for(const [x,y,z] of [[1.2,1.05,1],[1.3,1.05,.96],[1.26,1.15,1.0],[1.18,1.25,1.0]])k.crate(x,y,z,.095,.095,.095,0xb06a43)
    // 開いた布口と木の家。束ねた幕の間は約1.7m通れる。
    k.box(3.2,w-.05,2.85,3.05,1.55,1.67,0xd8c49b,k.S.wood);const curtain=(x0,x1,z,s)=>k.sheet(18,8,(a,b)=>{const y=2.85*(1-b)+.05,t=b<.55?b/.55:1-(b-.55)*.5,p=x0+(x1-x0)*a;return [p+(s*(x1-x0))*(t*.62)*(s>0?1-a:a),y,z+.05*sin(a*34)]},0xe9e4cc,k.S.cloth)
    curtain(3.25,3.85,1.62,-1);curtain(4.95,5.5,1.62,1);k.stop.box(3.2,3.5,1.55,1.7);k.stop.box(5.25,w,1.55,1.7)
    // 毛織の敷物、縁台の模型、民芸棚。
    k.face([[3.1,.032,3.0],[4.9,.032,3.0],[4.9,.032,5.6],[3.1,.032,5.6]],0xffffff,3,(()=>{const c=k.signs.cell('rug');return [[c[0],c[3]],[c[0],c[1]],[c[2],c[1]],[c[2],c[3]]]})())
    L(k,()=>{const q=k.shelf(4.4,8.4,.5,2.6,-.46,-.1,4,4,0xd2b27c,{style:k.S.wood,lit:0xf4d48c});for(let j=0;j<4;j++)for(let i=0;i<4;i++){const s=q(i,j);k.goods(s[0]-.25,s[1],-.28,i+j,[0x6d3a24,0xc79a57,0x2b2b2d],'jar',1.2);k.goods(s[0]+.2,s[1],-.28,i+j+1,[0x9c3a35,0xe5d6b3,0x4d6a45],'bowl',1.1)}k.stop.box(4.4,8.4,-.48,0);k.framed('v_farm',2.2,1.2,-.1,1.6,1)})
    B(k,d,()=>{k.framed('v_city',.7,1.2,-.1,1.7,1.05);k.framed('v_people',3.1,1.2,-.1,1.7,1.05)});R(k,w,d,()=>{k.box(1,6.2,.78,.84,-.95,-.12,0xc7a26b,k.S.wood);for(const x of [1.1,3.6,6.1])k.box(x-.04,x+.04,.016,.78,-.9,-.18,0x25262a);k.stop.box(1,6.2,-.95,0);k.vitrine(1.05,6.15,.84,1.35,-.92,-.14);for(let i=0;i<13;i++){const x=1.35+i*.38;k.crate(x,.84,-.55,.24,.02,.2,0xa9804f,k.S.wood);k.crate(x,.86,-.55,.17,.11,.13,[0xc9a878,0xe4dac2][i%2],k.S.wood);k.face([[x-.12,.96,-.64],[x+.12,.96,-.64],[x,1.08,-.55]],0x6c4a2c);k.face([[x-.12,.96,-.46],[x+.12,.96,-.46],[x,1.08,-.55]],0x6c4a2c)}for(let i=0;i<3;i++)k.framed('v_farm',1.4+i*1.6,1.6,-.1,1.2,.75)})
    k.crate(2.55,.44,4.1,.42,.04,.4,0x8c4a2c,k.S.wood);for(const [a,b] of [[-.17,-.16],[.17,-.16],[-.17,.16],[.17,.16]])k.box(2.55+a-.018,2.55+a+.018,.016,b>0?.95:.44,4.1+b-.018,4.1+b+.018,0x8c4a2c,k.S.wood);k.box(2.36,2.74,.72,.92,4.25,4.27,0x8c4a2c,k.S.wood);k.stop.box(2.33,2.77,3.88,4.32)
    spots(k,.3,w-.3,1.1,5,3.25)
  }
}
export function buildBooths(k){
  for(const [id,f] of Object.entries(frames)){
    k.use(['palestine','mongolia','burkina','congo'].includes(id)?'東列の奥':['saotome','tajikistan','antigua','liberia'].includes(id)?'東列の手前':['marshall','eqguinea','bhutan','guinea'].includes(id)?'西列の奥':['cuba','mali','laos','belize'].includes(id)?'西列の手前':['nigeria','pakistan','togo','honduras'].includes(id)?'北側の区画':'中央の区画')
    // 傾いた側壁を区画の多角形から直接取る。0=左、1=奥、2=右。
    k.wall=(name,i,fn)=>{
      const p=main[name],order={nigeria:[[2,3],[3,0],[0,1]],pakistan:[[2,3],[3,0],[0,1]],togo:[[2,3],[3,0],[0,1]],honduras:[[2,3],[3,0],[0,1]],liberia:[0,0,[3,2]],belize:[[2,3]]}[name][i],a=p[order[0]],b=p[order[1]]
      k.place(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]),()=>fn(Math.hypot(b[0]-a[0],b[1]-a[1])))
    }
    k.place(f.o[0],f.o[1],f.a,()=>booths[id](k,f))
  }
}
