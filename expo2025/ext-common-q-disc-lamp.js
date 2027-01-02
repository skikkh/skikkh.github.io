// 角の丸い四角の笠の街灯（共通部品Q。以前の返却では笠を円く作っていた誤りを直した）。会場の道と島に立つ、濃い灰色の先細りの柱と、1辺54cmの角の丸い四角の平たい灯具。
// 位置、地面からの高さ（笠の上端5.96m）、旗の向き、箱の有無は会期の測量点群（10cm升）で1本ずつ確かめた。
// 形は協会の360度実写 65-0、159-4、177-1、179-4、187-4、297-4、302-0、879-0、880-1。
// 柱の径と箱の寸法は、フィリピン館前と水辺の売店の横で先に測られた値。座板の厚み、ボルト、ねじは写真からの近似。
import {flagArt,flagInks} from './ext-common-q-flag-art.js'
import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
import {contacts} from './contacts.js'
const steel=0x333436,dark=0x333436,zinc=0x555454,ink=0x333436,label=0xe5e6e5
// X, Z, 旗の向き（旗の無い柱は箱の反対の向き）, [中の箱の向き, 上の箱の向き], 箱の無い柱は0, [箱だけ向きの違う柱の箱の向き]
export const discLamps=[
  [-693.39,-295.34,-0.6],
  [-678.2,-528.13,-2.27],
  [-666.47,-277.21,-0.64],
  [-658.46,-505.98,0.38],
  [-657.15,-432.4,-2.9],
  [-655.88,-392.54,-2.1],
  [-652.91,-463.94,2.79],
  [-645.78,-522.63,0.56],
  [-627.08,-250.86,-0.81],
  [-571.5,-216.61,-0.78],
  [-527.02,-205.88,-1.43],
  [-453.45,-199.79,1.3],
  [-413.88,-193.76,1.54],
  [-284.16,47.7,-0.75],
  [-228.98,53.77,1.14],
  [-228.11,-138.48,-1.39],
  [-205.35,-122.17,1.75],
  [-178.38,48.03,1.3],
  [-139.33,40.73,-1.25],
  [-108.67,7.12,1.94,[0.2, 0.1]],
  [-106.71,-119.27,-1.25],
  [-106.59,89.78,-1.1],
  [-104.68,-22.56,1.84,[0.7, 0.1]],
  [-102.94,-41.84,1.84,[0.4, 0.2]],
  [-101.98,74.47,-0.24,[-2.4]],
  [-88.4,52.92,-0.98],
  [-83.17,14.88,1.54,[3.1, -3.1]],
  [-74.35,-16.93,1.44,[2.3, 2.8]],
  [62.0,-215.5,-2.92],
  [69.7,92.69,-1.19],
  [100.5,101.37,-1.22],
  [122.41,160.29,2.26,[-1.9, -1.2],0],
  [133.59,104.09,1.34],
  [138.85,90.88,2.24],
  [144.16,77.68,1.84],
  [147.47,147.87,-0.7],
  [176.32,171.36,-0.75],
  [232.2,-99.0,0.75,[2.2, 2.8],0],
  // ここから11本はQ13。点群の範囲の外の2本(197,192)(-703,-473)は、旗の向きを実写2地点から取った。
  [482.01,-127.24,-2.33],
  [438.8,-124.55,1.76],
  [366.68,-124.15,1.71],
  [406.77,-124.39,1.85],
  [197.14,192.85,-0.65],
  [-703.3,-473.82,-0.9],
  [-126.62,-112.08,1.8],
  [99.31,122.55,0,null,0],
  // 西の岸の3本。会期の点群に無く、実写7地点の方位と仰角と空中写真から解いた（誤差0.3〜0.7m）
  // 次の1本は306・307・308・309番で解き直した（前の位置から約2.1m。誤差は約0.2m）
  [-712.98,-513.83,1.37],
  // 次の1本は309・308・310番と空中写真で解き直した（前の位置から約1.8m。誤差は約0.2m）
  [-740.89,-493.68,1.37],
  [-771.04,-484.69,1.05],
  // 小島の1本。点群の柱一覧に無く、位置の分かる柱3本で解き直した実写858と874の交点（高さの計算は6.16m、盛土約0.2m）
  [-205.14,58.48,1.52],
  // NTT館の北東の1本。会期の点群に無く、実写159番の足元、旗の腕、笠から解いた
  [442.75,-182.4,.1],
  // 北東の海沿いの1本。実写160番と161番の方位の交点。箱は両方の写真で旗と反対側に写っている。
  [457.5,-220,.75],
  // コモンズCの前の1本。実写62番と69番の方位と、床と笠の仰角から（誤差は約0.8m）
  [-173.5,-115.9,2.5],
  // 海沿いの村の前の道の5本（Q60）。並びは実写255〜268番。2本目は測量済みの人魚の像の横の柱、1本目は前からあった円い笠の灯を型だけ入れ替えた
  [-669.098,-556.088,.06],
  [-639.133,-610.962,.59],
  [-655.43,-586.6,.52],
  [-622.66,-634.89,.52],
  // 離着陸場の前の1本。実写246番だけから（2地点目は無い）。箱だけが旗と反対側でなく海の側に付く
  [-592.42,-684.31,.72,null,1,-.47],
]
// 旗の絵の番号。[柱が左に見える面, 柱が右に見える面]。0は公式の図と照合できていない面で、白い布だけを置く。
const cloths={"1":[0,"01_304"],"3":["03_302",0],"4":["04_300",0],"5":[0,"05_297"],"6":["6_301","6_300"],"8":[0,"08_968"],"13":["13_854",0],"14":["14_870",0],"16":["16_85",0],"17":["17_875","17_876"],"20":[0,"20_64"],"25":[0,"25_880"],"28":["28_904","28_903"],"29":["29_10","29_9"],"30":["30_11","30_10"],"35":["35_16",0],"36":["36_17",0],"38":[0,"38_111"],"39":["39_147","39_147"],"40":["61_161","61_161"],"42":["42_18","42_17"],"43":[0,"43_312"],"44":[0,"44_68"],"46":["46_307","46_306"],"47":["47_309","47_308"],"48":["48_311","48_310"],"49":[0,"49_875"],"50":["50_158","50_159"],"51":["61_161","61_161"],"52":["52_62",0],"53":[0,"67_266"],"54":["60_262","60_259"],"55":[0,0],"56":[0,0],"57":[0,0]}
// ほかの部品が立てた柱の旗。[X, Z, 腕の向き, 面, 面]
const guests=[[197.69,-86.31,-1.706,"51_188","93_179"],[120.425,117.89,2.151,"52_26",0],[-492.96,-205.69,1.59,0,0],[258.292,-100.954,1.02,"94_189","54_192"],[439.31,-82.29,-0.27,"55_163",0],[-110.595,49.331,-1.524,"56_880",0],[161.746,-89.556,-1.571,"58_179","58_186"],[7.282,77.459,-1.09,0,"59_228"],[38.6684,85.0807,-1.3551,"60_8","95_7"],[53.09,-235.82,.42,"90_904","90_905"],[48.14,-253.28,3.3516,"91_908","91_907"],[80.41,-251.26,.21,0,"92_915"],[-677.246,-328.73,2.153,0,"100_965"]]
const same=(x,z)=>([a,b])=>Math.abs(a-x)<.3&&Math.abs(b-z)<.3
// 植栽の候補27株は、点群でこの柱と旗だった。木としては植えない。
export const discLampTree=(x,z)=>discLamps.some(same(x,z))
// 笠の辺の向き(度、東から南へ、90度で一周)と、旗を照らす小さな投光器の向き(rad)。
// 向きは実写31地点の笠の輪郭へ四角を重ねて測った。ここに無い柱は写真で見えず、旗の向きにそろえた（未確認）。
const heads={'-693.39,-295.34':[45,[-1.17,2.26]], '-678.2,-528.13':[30,[-2.38,-1.17]], '-658.46,-505.98':[39], '-657.15,-432.4':[36],
  '-655.88,-392.54':[78,[-2.1,1.21]], '-652.91,-463.94':[48,[1.56,-0.1]], '-627.08,-250.86':[36,[0.55,-2.34]], '-527.02,-205.88':[56,[0.22,-2.47]],
  '-413.88,-193.76':[40,[-2.81,0.59]], '-228.98,53.77':[72,[2.92,-0.26]], '-178.38,48.03':[75,[1.27,-1.6]], '-106.71,-119.27':[30],
  '-88.4,52.92':[21,[0.56,-3.0]], '69.7,92.69':[21], '100.5,101.37':[20,[1.76,0.27]], '133.59,104.09':[18],
  '147.47,147.87':[57,[-2.23,1.07]], '176.32,171.36':[39,[-2.5,0.65]], '232.2,-99':[88,[3.1,0.31]], '482.01,-127.24':[3,[1.66,3.06]],
  '438.8,-124.55':[88,[0.46]], '406.77,-124.39':[87,[-2.88,0.2]], '197.14,192.85':[45], '-703.3,-473.82':[28,[0.68]],
  '-126.62,-112.08':[15], '99.31,122.55':[21], '-712.98,-513.83':[7,[-0.05,2.92]], '-740.89,-493.68':[45,[2.49,-0.48]],
  '-205.14,58.48':[17,[-2.71,0.34]], '442.75,-182.4':[8],
  // Q60の5本。笠の向きは同じ方法で実写9地点から（2地点で測れた柱は差が2〜17度なので平均）
  '-669.098,-556.088':[19], '-639.133,-610.962':[29,[-1.24,1.9]], '-655.43,-586.6':[37], '-622.66,-634.89':[33,[-2.65]], '-592.42,-684.31':[40,[2.67,1.92]]}
const head=(x,z,t)=>{const h=heads[x+','+z];return h?h[0]*Math.PI/180:t}
// ほかの部品が柱を立てている同じ型の灯。笠だけをここで描く。[X, Z, 笠の辺の向き(度)]。439.31と-125.264は向きが未確認
export const otherHats=[[197.69,-86.31,85],[120.425,117.89,29],[-492.96,-205.69,48],[258.292,-100.954,0],[439.31,-82.29,75],[-110.595,49.331,0],[-125.264,75.421,0],[161.746,-89.556,9],[7.282,77.459,13],[38.6684,85.0807,15]]
// 頂点に色を持つ1つの形へまとめる。u が旗の向き、v がその右。
function builder(){
  const pos=[],nor=[],col=[],idx=[],q=new T.Quaternion(),p=new T.Vector3(),n=new T.Vector3(),up=new T.Vector3(0,1,0),tone=new T.Color()
  function add(geo,hex,m){
    const g=geo.index?geo:geo,a=g.attributes,at=pos.length/3,flip=new T.Matrix3().getNormalMatrix(m)
    tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<a.position.count;i++){
      p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(flip).normalize()
      pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(tone.r,tone.g,tone.b)
    }
    if(g.index)for(const i of g.index.array)idx.push(at+i)
    else for(let i=0;i<a.position.count;i++)idx.push(at+i)
  }
  const place=(x,y,z,turn=0,scale=[1,1,1])=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(up,-turn),new T.Vector3(...scale))
  // 角を落とした箱。e=0なら6面。
  const box=(u,y,v,l,h,d,hex,turn=0,e=0)=>{
    if(!e)return add(new T.BoxGeometry(l,h,d),hex,place(u,y,v,turn))
    const s=new T.Shape(),a=l/2,b=d/2
    s.moveTo(-a+e,-b);for(const [i,j]of [[a-e,-b],[a,-b+e],[a,b-e],[a-e,b],[-a+e,b],[-a,b-e],[-a,-b+e]])s.lineTo(i,j)
    const g=new T.ExtrudeGeometry(s,{depth:h-2*e,bevelEnabled:true,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:1,curveSegments:1})
    g.translate(0,0,-h/2+e).rotateX(Math.PI/2)
    add(g,hex,place(u,y,v,turn))
  }
  const lathe=(points,sides,hex,x=0,y=0,z=0)=>add(new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),sides),hex,place(x,y,z))
  const rod=(a,b,r,hex,sides=8)=>{
    const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length()
    q.setFromUnitVectors(up,d.normalize())
    add(new T.CylinderGeometry(r,r,l,sides),hex,new T.Matrix4().compose(A.add(B).multiplyScalar(.5),q,new T.Vector3(1,1,1)))
  }
  const hoop=(x,y,z,r,t,hex,turn=0,flat=false)=>{
    const g=new T.TorusGeometry(r,t,6,14);if(flat)g.rotateX(Math.PI/2)
    add(g,hex,place(x,y,z,turn))
  }
  const done=()=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
    return g
  }
  return {add,place,box,lathe,rod,hoop,done}
}
// 柱の半径。下から上まで一続きに細くなる。
const girth=y=>.1115-.0415*Math.min(1,y/5.4)
// 笠。半幅27cm、角の丸み18cmの四角い薄い板。[半幅に対する比, 高さ]。縁の下側が斜めに落ちる。
const HALF=.27,hood=[[.845,5.8535],[.89,5.856],[.977,5.868],[1,5.884],[.997,5.906],[.94,5.926],[.615,5.944],[.28,5.952]]
const square=(k,n)=>{
  const p=[],a=HALF*k,c=a*.68
  for(let q=0;q<4;q++)for(let i=0;i<n;i++){
    const t=(q+i/(n-1))*Math.PI/2,g=q*Math.PI/2,x=(a-c)*(Math.cos(g)-Math.sin(g)),y=(a-c)*(Math.sin(g)+Math.cos(g))
    p.push([x+c*Math.cos(t),y+c*Math.sin(t)])
  }
  return p
}
function hat(near){
  const b=builder(),n=near?8:3,rows=near?hood:[hood[1],hood[3],hood[5]],pos=[],idx=[],m=n*4
  for(const [k,y]of rows)for(const [x,z]of square(k,n))pos.push(x,y,z)
  for(let r=0;r<rows.length-1;r++)for(let i=0;i<m;i++){const j=(i+1)%m,A=r*m+i,B=r*m+j;idx.push(A,A+m,B,B,A+m,B+m)}
  const top=pos.length/3;pos.push(0,5.954,0);for(let i=0;i<m;i++)idx.push((rows.length-1)*m+i,top,(rows.length-1)*m+(i+1)%m)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
  b.add(g,steel,new T.Matrix4())
  // 光る面の中央の下に付く丸い台
  b.lathe([[.0345,5.803],[.09,5.804],[.097,5.811],[.097,5.852]],near?28:10,steel)
  return b.done()
}
// 旗を照らす小さな投光器。柱を抱く2本の帯と角の板から、短い腕で円筒の灯が下を向く。
function spot(near){
  const b=builder(),y=4.7,r=girth(y),n=near?12:6
  b.box(r+.018,y,0,.016,.1,.095,steel,0,near?.003:0);b.rod([r+.02,y,0],[r+.075,y-.012,0],.009,ink,near?8:4)
  b.rod([r+.07,y-.008,0],[r+.142,y-.042,0],.029,steel,n)
  if(near){for(const h of [-.032,.032])b.lathe([[r,y+h-.009],[r+.005,y+h-.009],[r+.005,y+h+.009],[r,y+h+.009]],24,ink);b.rod([r+.14,y-.041,0],[r+.1435,y-.0427,0],.025,zinc,n)
    b.rod([r+.02,y-.05,.02],[r+.012,y-.2,.03],.004,ink,5);b.rod([r+.012,y-.2,.03],[r*.9,y-.31,.03],.004,ink,5)}
  return b.done()
}
function band(b,y,turn,tab=true){
  // 帯金具。合わせ目が両側に張り出し、ボルトで締める。
  const r=girth(y)
  b.lathe([[r,y-.016],[r+.006,y-.016],[r+.006,y+.016],[r,y+.016]],24,ink)
  if(!tab)return
  const c=Math.cos(turn),s=Math.sin(turn)
  for(const k of [-1,1]){
    b.box(c*(r+.022)*k,y,s*(r+.022)*k,.044,.034,.012,ink,turn)
    b.rod([c*(r+.026)*k+s*.026,y,s*(r+.026)*k-c*.026],[c*(r+.026)*k-s*.03,y,s*(r+.026)*k+c*.03],.006,zinc,6)
  }
}
function body(near,flag,box,only=false){
  const b=builder(),n=near?28:9
  if(only){}else if(near){
    // 座板は舗装とほぼ同じ高さ。四隅は、黒い輪に囲まれて沈んだ銀のボルト。
    b.box(0,.002,0,.4,.016,.4,zinc,0,.002)
    for(const u of [-1,1])for(const v of [-1,1]){
      b.lathe([[.026,.009],[.0245,.0135],[.0195,.0135],[.018,.0105]],16,ink,u*.152,0,v*.152)
      b.lathe([[.0185,.0108],[.016,.0128],[0,.0132]],14,zinc,u*.152,0,v*.152)
    }
    b.lathe([[.1165,.009],[.1135,.0135],[.1115,.015]],n,steel)
  }else b.box(0,.002,0,.4,.016,.4,zinc)
  if(!only)b.lathe([...(near?[0.03,1.35,2.7,4.05,5.385]:[0,5.385]).map(y=>[girth(y),y]),[.063,5.408],[.0365,5.414],[.0345,5.44],[.0345,5.8]],n,steel)
  if(near&&!only){
    // 根元の縦長の点検口の蓋。上下をねじで留め、柱の丸みに沿ってわずかに浮く。箱と同じ側。
    const rows=[[.115,.0],[1.0,0]],g=new T.CylinderGeometry(girth(1)+.0075,girth(.115)+.0075,.885,7,1,false,-Math.PI/2-.42,.84)
    b.add(g,steel,b.place(0,.5575,0))
    for(const y of [.15,.965])b.lathe([[0,.004],[.0075,.0035],[.0085,0]],8,zinc,-(girth(y)+.0075),y,0)
    // 管理札
    const h=girth(1.34)+.0015
    b.add(new T.CylinderGeometry(h,h,.062,3,1,true,Math.PI*.17,.42),label,b.place(0,1.345,0))
    band(b,2.59,.9)
  }
  if(box){
    // 旗と反対側の角箱。首の部分で柱に付き、蓋の合わせ目が1本、下に配線の口がある。
    b.box(-.1125,1.4,0,.075,.535,.15,dark)
    if(near){
      b.box(-.186,1.4,0,.082,.55,.27,steel,0,.006)
      b.box(-.2305,1.4,0,.007,.538,.258,ink)
      b.box(-.2895,1.4,0,.111,.558,.278,steel,0,.007)
      for(const v of [-.07,.05])b.lathe([[.012,1.082],[.017,1.088],[.017,1.122]],10,ink,-.24,0,v)
      for(const y of [1.2,1.6])b.box(-.3465,y,.112,.006,.03,.018,ink)
      band(b,1.11,1.57,false);band(b,1.69,1.57,false)
    }else b.box(-.245,1.4,0,.2,.555,.278,steel)
  }
  if(flag){
    // 旗の腕。柱を抱く帯と、先端の蓋、旗を下げる輪が2つ。
    const y=4.36,r=girth(y)
    b.rod([r*.6,y,0],[.965,y,0],near?.0135:.015,ink,near?10:4)
    if(near){
      band(b,4.335,1.57);band(b,4.52,1.57)
      b.box(r+.012,y,0,.03,.07,.05,ink,0,.003)
      b.lathe([[0,.012],[.017,.01],[.017,-.012],[0,-.012]],10,ink,.965,y,0)
      for(const u of [.27,.72]){b.hoop(u,y-.008,0,.021,.0035,zinc,1.57);b.hoop(u,y-.05,0,.021,.003,zinc)}
      // 旗の下の隅を柱へ引く細い針金
      b.rod([.155,3.0,0],[girth(3.02)*.96,3.05,.02],.0022,zinc,4)
      b.lathe([[girth(3.05),3.048],[girth(3.05)+.0035,3.05],[girth(3.05),3.053]],20,zinc)
    }else band(b,4.335,1.57,false)
  }
  return b.done()
}
// 一部の柱だけにある、中ほどの角の丸い箱と上の箱。
function aid(){
  const b=builder()
  b.box(.135,0,0,.09,.05,.045,ink)
  b.box(.265,0,0,.17,.27,.25,dark,0,.018)
  b.box(.3535,0,0,.006,.22,.2,ink,0,.0015)
  return b.done()
}
// 旗。幅70cm、高さ136cm。色ごとの輪郭を縦5つの短冊に分け、短冊の境だけで折って布の波にする。
// 短冊の1枚は必ず平らにする。ねじると、大きさの違う三角形の間で裏の布が表へ突き抜ける。
const digits=s=>{const f=i=>{const c=s.charCodeAt(i);return c<92?c-35:c-36},p=[];for(let i=0;i<s.length;i+=4)p.push(new T.Vector2(f(i)*90+f(i+1),f(i+2)*90+f(i+3)));return p}
const plain=[0,1,2,3,4].map(i=>['W',i,[[280*i,0],[280*i+280,0],[280*i+280,2720],[280*i,2720]].map(p=>new T.Vector2(...p)),[]])
const cut=new Map()
function pieces(key){
  if(!key)return plain
  if(!cut.has(key))cut.set(key,flagArt[key].map(l=>{const [o,...h]=l.slice(2).split(' ').map(digits);return [l[0],+l[1],o,h]}))
  return cut.get(key)
}
function flags(rows){
  const pos=[],nor=[],col=[],idx=[],tone=new T.Color()
  for(const [x,y,z,t,faces,k] of rows){
    const c=Math.cos(t),s=Math.sin(t),ph=k*2.4,push=.009+.004*Math.sin(k*1.7)
    const bend=a=>push*Math.sin(a*6.6+ph)*Math.min(1,a*4),lean=a=>(bend(a+.02)-bend(a-.02))/.028
    faces.forEach((key,back)=>{
      for(const [ink,strip,outline,holes]of pieces(key)){
        const at=pos.length/3,A=back?1-strip/5:strip/5,B=back?A-.2:A+.2,va=bend(A),vb=bend(B),side=back?-1:1
        tone.set(flagInks[ink]).convertLinearToSRGB()
        const tri=T.ShapeUtils.triangulateShape(outline,holes)
        for(const p of [outline,...holes].flat()){
          const f=p.x/1400,a=back?1-f:f,b=p.y/2720,g=(a-A)/(B-A)
          const u=.152+.7*a,v=va+(vb-va)*g+side*.0015,m=lean(a)
          pos.push(x+u*c-v*s,y+4.265-1.36*b-.01*a*b,z+u*s+v*c)
          const n=side/Math.hypot(1,m);nor.push((-s-m*c)*n,0,(c-m*s)*n);col.push(tone.r,tone.g,tone.b)
        }
        for(const [i,j,l]of tri){
          const all=[...outline,...holes.flat()],p=all[i],q=all[j],r=all[l],turn=(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x)
          turn<0?idx.push(at+i,at+j,at+l):idx.push(at+i,at+l,at+j)
        }
      }
    })
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(idx);g.computeBoundingSphere()
  return g
}
const reach=42
// 座板が舗装の下に埋まり、柱が床から直に立つ灯（撮影地点262と258の足元で確認）
const buried=new Set(['-639.133,-610.962','-622.66,-634.89'])
export function discLampRow(scene,light,ground){
  const group=new T.Group();group.name='角の丸い四角の笠の街灯'
  scene.add(group)
  const paint=light.material(9,null,[1,1,1],true);paint.vertexColors=true
  const glow=incandescent(light,[1,.879,.676],2.04,.9)
  const o=new T.Object3D(),shade=contacts(group),kinds=new Map(),cloth=[],aids=[],hats=[],spots2=[]
  const spots=discLamps.map(([x,z,t,extra,box,side],i)=>{
    const y=(ground(x,z)||0)-(buried.has(x+','+z)?.03:0),key=(cloths[i]?2:0)+(box===0||side!==undefined?0:1)
    if(!kinds.has(key))kinds.set(key,[])
    kinds.get(key).push([x,y,z,t]);if(side!==undefined){if(!kinds.has(5))kinds.set(5,[]);kinds.get(5).push([x,y,z,side-Math.PI])};hats.push([x,y,z,head(x,z,t)])
    for(const q of heads[x+','+z]?.[1]||[])spots2.push([x,y,z,q])
    if(cloths[i])cloth.push([x,y,z,t,cloths[i],i])
    if(extra){aids.push([x,y+2.326,z,extra[0]]);if(extra[1]!==undefined)aids.push([x,y+5.06,z,extra[1]])}
    shade(x,z,.4,.4,.42,-t,y+.004,.16)
    // 円盤の下面から道へ落ちる暖かい光。先に測られた同型の灯と同じ配光。
    light.rig.line([x-.155,y+5.823,z],[x+.155,y+5.823,z],[16.2,13.02,8.63],11.56,.83,.983,[0,-1,0])
    return [x,y,z,t]
  })
  for(const [x,z,f]of otherHats)hats.push([x,ground(x,z)||0,z,f*Math.PI/180])
  const set=(m,i,[x,y,z,t])=>{o.position.set(x,y,z);o.rotation.set(0,-t,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)}
  const mesh=(g,mat,rows,name)=>{
    const m=new T.InstancedMesh(g,mat,rows.length);m.name=name
    rows.forEach((r,i)=>set(m,i,r));m.computeBoundingSphere();group.add(m)
    return m
  }
  // 遠い柱は軽い形、近い数本だけを細かい形で描く。
  const pairs=[],parts=[...[...kinds].map(([key,rows])=>[near=>body(near,key&2,key&1,key>4),rows,key]),[hat,hats,'笠'],[spot,spots2,'投光器']]
  for(const [make,rows,key] of parts){
    const far=mesh(make(false),paint,rows,'街灯・遠景'+key),near=mesh(make(true),paint,rows,'街灯・近景'+key)
    near.count=0;near.visible=false;near.frustumCulled=false
    pairs.push({far,near,rows,state:''})
  }
  const small=mesh(aid(),paint,aids,'街灯の箱')
  const face=new T.Shape(square(.845,8).map(p=>new T.Vector2(...p)));face.holes.push(new T.Path().absarc(0,0,.09,0,Math.PI*2,true))
  mesh(new T.ShapeGeometry(face,20).rotateX(Math.PI/2).translate(0,5.8545,0),glow,hats,'街灯の光る面')
  const sheet=light.material(17,null,[1,1,1],true);sheet.vertexColors=true;sheet.side=T.FrontSide
  guests.forEach(([x,z,t,a,b],i)=>cloth.push([x,ground(x,z)||0,z,t,[a,b],60+i]))
  // 見えない方角の旗を描かずに済むよう、会場を4つに分ける。
  for(const [lo,hi]of [[-1e3,-400],[-400,0],[0,220],[220,1e3]]){
    const rows=cloth.filter(([x])=>x>=lo&&x<hi)
    if(rows.length){const banner=new T.Mesh(flags(rows),sheet);banner.name='街灯の旗';group.add(banner)}
  }
  const shadows=shade.add()
  return p=>{
    let any=false
    for(const e of pairs){
      const on=e.rows.map(([x,,z],i)=>Math.hypot(p.x-x,p.y-3,p.z-z)<reach?i:-1).filter(i=>i>=0),key=on.join()
      if(on.length)any=true
      if(key===e.state)continue
      e.state=key
      let f=0
      e.rows.forEach((r,i)=>{if(!on.includes(i))set(e.far,f++,r)})
      on.forEach((i,k)=>set(e.near,k,e.rows[i]))
      e.far.count=f;e.near.count=on.length;e.near.visible=on.length>0
      e.far.instanceMatrix.needsUpdate=e.near.instanceMatrix.needsUpdate=true
    }
    shadows.visible=any
  }
}
