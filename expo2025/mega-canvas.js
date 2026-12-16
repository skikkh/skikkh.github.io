// 夢洲物流センター西側。2025年10月10日の立像2カットだけを切り出した試写。
// 原画は利用者の写真1・写真2。録画の画素、外部のキャラクターやモデルは読み込まない。
// 測定範囲と異なる公称値、時刻の根拠は「照合.md」を参照。
import * as T from './lib/three.module.min.js'

const c=.774446303,s=.632639648,r=524.255,u0=-502.506
const V=(...a)=>new T.Vector3(...a)
const at=(u,y,d=0)=>[-s*(u+u0)+c*(r-d),y,c*(u+u0)+s*(r-d)]
const east=45.506,west=47.505,end=125.326
// 地上の2棟。屋上の平面の折れを背側で分けた。背側の軒高は未確定。
const bodies=[
  [0,east,-65.75,1.381,27.00],
  [west,end,-45.3,0,27.087],
  [west,133.55,-65.6,-45.3,27.087]
]
export function megaStop(narrow){
  const p=[604.67,1.67,-179.31],t=narrow?at(23,20.2,1.381):at(56.8,19,0)
  return {index:-1,code:'MEGA',name:'ヨコレイの外壁投影',mode:'walk',
    zone:'東ゲート外・夜は10月10日立像の抜粋',alias:'MEGA CANVAS メガキャンバス 横浜冷凍 夢洲物流センター ヨコレイパビリオン ミャクミャク 脈々 プロジェクションマッピング EXPO WORLDs',
    p,t,fov:narrow?20:26,mark:at(22.75,20.68,1.381),street:[p,t]}
}
function height(x,z,pad=0){
  if(x<641||x>781||z< -62||z>94)return 0
  const u=-s*x+c*z-u0,d=r-c*x-s*z
  if(u> -pad&&u<east+.80+pad&&d< -65.75+pad&&d>=-(u<4.2?67.40:66.22)-pad)return u<4.2?1.20:.76
  for(const [a,b,l,h,y] of bodies)if(u>=a-pad&&u<=b+pad&&d>=l-pad&&d<=h+pad)return y
  return 0
}
function terrain(nav){
  const prior=nav.blocked
  nav.blocked=(x,z)=>height(x,z,.28)>0||prior(x,z)
  // 地図と上空からの高さ参照。元の会場の占有マスは消さない。
  for(let j=472;j<=571;j++)for(let i=912;i<=1001;i++){
    const h=height((i-512)*1.6,(j-512)*1.6)
    if(h)nav.map[1024*j+i]=Math.max(nav.map[1024*j+i],Math.round(h*5))
  }
}

// 港湾の概形のうち、同じ棟の箱・庇・太陽電池・荷捌き仮形状だけを除く。
// 部材数や生成順に依存せず、二つの箱の位置と三辺が揃わない限り触らない。
function removeProxy(scene){
  const mat=new T.Matrix4(),near=(x,y)=>Math.abs(x-y)<.003
  // 既存 port.js の二区画。後者の箱の中心は実際の背面屋上の範囲内にあり、
  // 本体、縁と屋上機器が3箇所交差する。親の港湾データや乱数列を変更しない。
  function proxy(u,v,width,depth,high,a){
    const x0=311.12+2.7661*u,z0=-1033.64+2.772*v,c=Math.cos(a),s=Math.sin(a)
    function match(m,i,rimOnly=false){
      m.getMatrixAt(i,mat)
      const e=mat.elements,X=e[12]-x0,Z=e[14]-z0,x=c*X+s*Z,z=c*Z-s*X
      const b=Math.hypot(e[0],e[2]),d=Math.hypot(e[8],e[10]),h=e[5],y=e[13]
      if(!near(e[0],c*b)||!near(e[2],s*b))return false
      const size=(Y,B,H,D)=>near(y,Y)&&near(b,B)&&near(h,H)&&near(d,D)
      if(near(x,0)&&near(z,0)&&(size(high/2,width,high,depth)||size(high,width+1.6,.85,depth+1.6)))return true
      if(rimOnly||Math.abs(x)>width*.46)return false
      if(near(z,depth/2+.46)&&size(2.95,5,5.92,1))return true
      if(near(z,depth/2+5)&&size(2.2,2.73,3.82,10))return true
      if(Math.abs(z)>depth/2)return false
      if(u===164)return size(36,10,1.08,9.8)
      return size(11.94,3.2,.38,3.6)||near(y,10.45)&&near(h,2.6)&&near(d,4.8)&&b>=5&&b<=9
    }
    function has(m){
      for(let i=0;i<m.count;i++)if(match(m,i,true))return true
      return false
    }
    return {match,has}
  }
  const main=proxy(164,365,138,96,35,.66),back=proxy(134,400,66,19,9,.653)
  for(const g of scene.children){
    if(!g.isGroup||g.children.length!==2||!g.children.every(m=>m.isInstancedMesh&&m.instanceColor))continue
    if(!g.children.every(main.has))continue
    const attached=g.children.every(back.has)
    let removed=0
    for(const m of g.children){
      let j=0
      for(let i=0;i<m.count;i++){
        if(main.match(m,i)||attached&&back.match(m,i)){removed++;continue}
        if(j!==i){
          m.instanceMatrix.array.copyWithin(j*16,i*16,i*16+16)
          m.instanceColor.array.copyWithin(j*3,i*3,i*3+3)
        }
        j++
      }
      m.count=j;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
      m.computeBoundingSphere()
    }
    return removed
  }
  return 0
}

// 押出文字、屋上部品、外壁を頂点色付き1メッシュにまとめる。
function pieces(){
  const pos=[],norm=[],colors=[],uv=[],idx=[]
  const p=V(),n=V(),matrix=new T.Matrix4(),normal=new T.Matrix3(),q=new T.Quaternion()
  const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,22,15)
  function add(geo,x,y,z,w,h,d,k,kind=0,angle=0,turn=0){
    q.setFromEuler(new T.Euler(0,turn,angle,'YXZ'))
    matrix.compose(V(x,y,z),q,V(w,h,d))
    normal.getNormalMatrix(matrix)
    const col=new T.Color(k).convertLinearToSRGB(),offset=pos.length/3
    const {position,normal:source}=geo.attributes
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(matrix)
      n.fromBufferAttribute(source,i).applyNormalMatrix(normal)
      pos.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);colors.push(col.r,col.g,col.b);uv.push(kind,0)
    }
    if(geo.index)for(const j of geo.index.array)idx.push(offset+j)
    else for(let j=0;j<position.count;j++)idx.push(offset+j)
  }
  function build(){
    const g=new T.BufferGeometry()
    for(const [name,a,size] of [['position',pos,3],['normal',norm,3],['color',colors,3],['uv',uv,2]])
      g.setAttribute(name,new T.Float32BufferAttribute(a,size))
    g.setIndex(idx);g.computeBoundingSphere()
    return g
  }
  return {add,build,box:(...a)=>add(cube,...a),orb:(...a)=>add(ball,...a)}
}

function lettering(set){
  const ink=0x273337,red=0xc81d39
  // 左端の英字・北側の自発光文字と右棟の片仮名。位置は壁面正射座標。
  function label(x,y,z,w,h,side=false){
    const draw=(geo,u,v,a,b,k,depth=.104)=>{
      const dx=(w<10?w/.268:w)*u
      const rear=side==='rear',north=side===true
      set.add(geo,x+(rear?-dx:north?0:dx),y+v*h,z+(north?dx:0),a*(w<10?w/.268:w),b*h,depth,k,north?4:rear?6:3,0,rear?Math.PI:north?-Math.PI/2:0)
    }
    function stroke(shape,u,v,a,b,k=ink){
      draw(new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:9}),u,v,a,b,k)
    }
    function oval(cx,cy,rx,ry,hole,k){
      const path=new T.Shape()
      path.absellipse(0,0,1,1,0,Math.PI*2,false)
      if(hole){
        const cut=new T.Path()
        cut.absellipse(0,0,hole[0],hole[1],0,Math.PI*2,true)
        path.holes.push(cut)
      }
      stroke(path,cx,cy,rx,ry,k)
    }
    function poly(a,u,v,w,h,k){
      stroke(new T.Shape(a.map(([i,j])=>new T.Vector2(i,j))),u,v,w,h,k)
    }
    oval(.135,0,.134,.48,[.94,.917],red)
    const hook=new T.Shape()
    hook.moveTo(.18,.13);hook.bezierCurveTo(.15,.29,-.04,.26,-.1,.16)
    hook.bezierCurveTo(-.17,.07,-.28,.05,-.34,.2)
    hook.bezierCurveTo(-.37,-.04,-.24,-.12,-.09,-.10)
    hook.lineTo(-.09,-.22);hook.lineTo(.085,-.22);hook.lineTo(.085,.16)
    hook.quadraticCurveTo(.18,.24,.266,.112);hook.closePath()
    stroke(hook,.135,0,.264,1,red)
    oval(.204,.019,.024,.12,null,red)
    if(w<10)return
    const I=(u,v,a,b)=>poly([[0,0],[1,0],[1,1],[0,1]],u,v,a,b)
    const stem=(u,a)=>{I(u,-.201,.04,a);I(u-.01,a-.23,.06,.04);I(u-.01,-.227,.062,.038)}
    const o=u=>oval(u,-.031,.056,.205,[.23,.826],ink)
    poly([[0,1],[.53,1],[.53,.92],[.43,.92],[.64,.41],[.86,.92],[.76,.92],[.76,1],[1.09,1],[1.09,.92],[1,.92],[.42,-.09],[.28,-.13],[.22,-.06],[.42,.02],[.08,.92],[0,.92]],.284,-.294,.12,.46)
    oval(.303,-.283,.018,.083,null,ink)
    o(.474);stem(.542,.63)
    poly([[0,0],[.32,0],[.32,.55],[.77,1],[1.13,1],[1.13,.9],[.9,.9],[.64,.68],[1.09,.08],[1.2,.08],[1.2,0],[.74,0],[.44,.44],[.26,.28]],.55,-.226,.088,.383)
    o(.708);stem(.778,.35)
    const shoulder=new T.Shape()
    shoulder.moveTo(0,0);shoulder.bezierCurveTo(.01,.208,.061,.236,.075,.098)
    shoulder.lineTo(.057,.07);shoulder.quadraticCurveTo(.044,.218,0,-.08)
    stroke(shoulder,.807,0,1,1)
    oval(.865,.065,.018,.085,null,ink)
    const e=new T.Shape()
    e.moveTo(.05,0);e.bezierCurveTo(.05,.288,-.061,.25,-.061,-.019)
    e.bezierCurveTo(-.061,-.3,.032,-.30,.052,-.10);e.lineTo(.044,-.09)
    e.bezierCurveTo(.011,-.28,-.022,-.19,-.017,0);e.closePath()
    const eye=new T.Path();eye.moveTo(-.017,.043);eye.bezierCurveTo(-.016,.23,.009,.216,.009,.043)
    e.holes.push(eye);stroke(e,.921,-.024,.87,.97)
    stem(.974,.35);oval(.993,.301,.021,.102,null,ink)
  }
  label(1.86,23.64,1.381,16.1,2.85)
  label(0,23.64,-38.4,16.1,2.85,true)
  label(39.09,24.05,-65.75,16.36,2.73,'rear')
  label(78.6,20.86,0,7.9,4.75)
  const lines=[
    [[0,.9],[.92,.9],[.92,.04],[0,.04],[0,.25],[.71,.25],[.71,.38],[.07,.38],[.07,.58],[.71,.58],[.71,.7],[0,.7]],
    [[0,.9],[.92,.9],[.92,.04],[0,.04],[0,.25],[.71,.25],[.71,.7],[0,.7]],
    [[0,.94],[.24,.94],[.24,.28],[.49,.36],[.66,.49],[.76,.72],[.95,.59],[.84,.35],[.64,.16],[.39,.06],[0,0]],
    [[0,.48],[.36,.62],[.63,.92],[.95,.92],[.79,.68],[.64,.53],[.64,0],[.40,0],[.40,.401],[.08,.28]]
  ]
  for(const [j,points] of lines.entries()){
    const g=new T.ExtrudeGeometry(new T.Shape(points.map(v=>new T.Vector2(...v))),{depth:1,bevelEnabled:false})
    const left=[64.62,70.63,91.0,97.28][j]
    set.add(g,left,19.23,0,3.052,3.02,.14,ink,3)
    set.add(g,left+.07,19.32,.14,2.90,2.84,.014,0xd7d8d4,5)
  }
}

// 奥村組の施工実績の正面写真 1000×667。掲載写真の向きは投影側と逆。
// 見えている第二棟18〜26番のみ。足元に隠れたドック内やトラックは造作しない。
function docks(){
  const k=pieces(),{box}=k
  const u=x=>(844-x)*east/681,y=v=>(554-v)*27/427
  const off=-65.75
  const ink=0x19202b,steel=0x9ea7ad,cream=0xd8d7d3,edge=0xb91931
  function rect(a,b,v,w,d,h,col){
    box(u((a+b)/2),y((v+w)/2),off-d-h*.5,u(a)-u(b),y(v)-y(w),h,col)
  }
  // 庇の出はオルソの影と屋根境界で約5m。薄板の厚みと扉の凹凸は表示用。
  box(east/2,y(446),off-2.51,east,.19,5.02,steel)
  box(east/2,y(446),off-5.08,east,.38,.12,edge)
  box(east/2,y(452),off-4.95,east,.092,.13,0x434e55)
  rect(151,844,453,554,0,.046,0x999a99)
  rect(151,844,542,554,.046,.40,0x464a4c)
  for(const x of [180,290,365,429,565,701,827]){
    const angle=Math.atan2(y(434)-y(446),5.02)
    box(u(x),y(437),off-.16,.18,.20,.32,ink)
    // 柱脚側から先端側へ下る吊材。断面は写真の見付けに合わせた近似。
    const rod=new T.BoxGeometry(.063,.063,Math.hypot(5.02,y(434)-y(446)))
    rod.rotateX(-angle)
    k.add(rod,u(x),y(440),off-2.51,1,1,1,steel)
  }
  // 天端で縦目地が一段落ちる2本。右の細い帯の3開口は写真で確認できた範囲。
  rect(734,748,128,441,0,.041,0xb7b7b4)
  rect(773,786,128,441,0,.041,0xbbbdbe)
  for(const v of [207,293,377])rect(774,782,v,v+23,.041,.036,0x394454)
  const shapes=['012345','12','01643','01623','5612','05623','056432','012','0123456','012356']
  // 数字の七つの区間を面ごとに押し出す。現物のフォントは未確認。
  function number(id,x,v,f,scale,col){
    for(const [j,ch] of String(id).split('').entries()){
      const a=x+(j-.5)*6*scale
      const parts=[[0,-4,4.2,1.25],[2,-2,1.22,4], [2,2,1.22,4],[0,4,4.2,1.25],[-2,2,1.22,4],[-2,-2,1.22,4],[0,0,4.2,1.25]]
      for(const i of shapes[+ch]){
        const [cx,cy,dx,dy]=parts[+i]
        rect(a+(cx-dx*.5)*scale,a+(cx+dx*.5)*scale,v+(cy-dy*.5)*scale,v+(cy+dy*.5)*scale,f,.024,col)
      }
    }
  }
  for(const [index,x] of [184,253,323,392,456,518,580,643,706].entries()){
    const id=18+index
    const w=id<21?30:25
    rect(x-10,x+10,465,473,.046,.10,0xf4f4f4)
    number(id,x,469,.146,.75,ink)
    rect(x-w,x+w,476,543,.046,.11,ink)
    rect(x-w+3,x+w-3,481,537,.156,.052,id<20?0x555859:cream)
    rect(x-w-2,x-w+1,476,551,.21,.21,steel)
    rect(x+w-1,x+w+2,476,551,.21,.21,steel)
    rect(x-w,x+w,538,542,.21,.26,ink)
    if(id>=20)number(id,x,512,.208,.97,ink)
    if(id>=21){
      rect(x-w+1,x+w-1,480,482,.21,.21,0xf2ba19)
      for(const sign of [-1,1]){
        const xx=x+sign*(w-2)
        rect(xx-.61,xx+.61,483,539,.21,.22,0xffbb16)
      }
    }
  }
  // 右端の勝手口と窓、段床・手摺り。階段の幅・段数は外見に限る。
  rect(772,844,461,540,.046,.29,0xb4b7b4)
  rect(786,804,494,537,.336,.06,0x545758)
  rect(812,837,491,516,.336,.055,0x434c52)
  rect(824,825,491,516,.391,.03,steel)
  rect(783,806,535,538,.40,1.23,steel)
  for(let i=0;i<6;i++)rect(806+6*i,812+6*i,538+i*2.66,554,.40,1.23,steel)
  for(const sign of [.42,1.60]){
    for(let j=0;j<3;j++){
      const xx=[783,806,842][j],v=j===2?554:535
      rect(xx,xx+.72,v-15,v,sign,.043,steel)
    }
    rect(783,806,520,521,sign,.045,steel)
    const h=y(535),w=u(806)-u(842)
    box(u(824),y(520)-h*.5,off-sign-.022,Math.hypot(w,h),.053,.045,steel,0,Math.atan2(h,w))
  }
  return k.build()
}

function shell(){
  const kit=pieces(),{box}=kit
  for(const [a,b,l,h,y] of bodies)box((a+b)/2,y/2,(l+h)/2,b-a,y,h-l,a===0?0xe8e9e8:0xd4d7d9,1)
  // 右棟北寄りの赤い帯と縦の見切りはシェーダー側で塗り分ける。
  // 7列×4段と奥の2列×3段、右棟正面側は4列×3段。オルソ 51357371。
  function panels(a,b,d,z,n,m,y,dx,dz){
    for(let j=0;j<n;j++)for(let k=0;k<m;k++){
      const w=(b-a)/n-dx,h=(z-d)/m-dz,x=a+(j+.5)*(b-a)/n,v=d+(k+.5)*(z-d)/m
      box(x,y+.042,v,w,.084,h,0xadb4b8)
      box(x,y+.099,v,w-.108,.03,h-.108,0x354557,2)
    }
  }
  panels(3,42.9,-40.8,-3.07,7,4,27,.98,.18)
  panels(18.94,43.35,-63.1,-46.42,2,3,27,3.84,1.39)
  panels(48.84,123.07,-43.77,-2.06,4,3,27.087,.61,.77)
  panels(51,78.86,-60.82,-47.7,1,1,27.087,.26,.26)
  panels(93.06,121.6,-60.82,-47.7,1,1,27.087,.26,.26)
  lettering(kit)
  return kit.build()
}

// 2枚の立像の口を原点に、正面写真の画素単位で各球を配列。後頭部と背面は表示しない。
// 眼球の向きと5組の瞳は別々の立体。側方の別モチーフは原画の対象外。
function statue(standing){
  const model=pieces(),{orb,box}=model
  const R=0xf50b23,B=0x008eef,W=0xfffefa
  function oval(x,y,z,w,h,d,k,a=0){orb(x-361,165-y,z,w,h,d,k,0,a)}
  function eye(x,y,z,w,h,dx,dy){
    oval(x,y,z,w,h,3.7,W)
    oval(x+dx,y+dy,z+3.5,w*.48,h*.51,1.64,0x0074cf)
  }
  if(standing){
    oval(343,235,-27,28,34,24,B,.06)
    oval(333,270,-17,18,9,17,B,.23)
    oval(360,270,-17,18,8,17,B,-.23)
    oval(325,263,-20,9,13,10,B,-.52)
    oval(354,263,-19,10,13,10,B,.36)
    oval(309,169,-21,25,7,8,B,-.5)
    oval(297,162,-19,10,6,7,B,-.67)
    oval(395,205,-21,23,8,8,B,.13)
    oval(409,205,-19,8,6,7,B,.43)
    oval(357,172,-22,37,35,21,B)
    for(const [x,y,z,w,h,a] of [
      [324,150,-17,10,11],[337,145,-12,11,10],[356,137,-5,12,12],
      [374,141,-6,11,12],[383,154,-8,13,12],[391,171,-5,11,12],[394,193,-5,12,13],
      [376,202,-4,7,16,.08],[356,195,-4,15,12],[331,194,-5,13,12],[321,177,-6,12,13],
      [316,160,-6,12,12],[375,150,0,11,10]
    ])oval(x,y,z,w,h,w,R,a||0)
    eye(357,135,6.4,6.5,5.7,2.1,-.6);eye(381,138,5.2,5.8,5.1,1.4,-1.4)
    eye(315,158,5,6.5,5.7,-2.1,.8);eye(330,195,7,7.6,6.9,.3,1.4);eye(399,190,5.6,5.6,6.2,1.8,1.8)
  }else{
    oval(362,219,-29,30,28,27,B)
    for(const j of [-1,1]){
      oval(362+j*15,232,-18,12,22,17,B,-j*.28)
      oval(362+j*14,248,-1,14,9,15,B,j*.34)
      oval(362+j*25,221,-10,6,16,8,B,j*.25)
    }
    oval(362,166,-27,40,37,26,B)
    for(const [x,y,z,w,h,a] of [
      [316,162,-16,11,11],[327,150,-16,13,10,.4],[344,133,-7,15,16],
      [368,125,-10,15,15],[387,139,-10,13,15],[402,150,-11,12,13],
      [409,176,-6,18,18],[394,194,-7,10,22,.27],[375,198,-4,17,16],
      [345,204,-4,18,20],[319,187,-7,16,17],[369,139,-1,11,10]
    ])oval(x,y,z,w,h,w,R,a||0)
    eye(369,117,3.6,8.4,6,2.2,-1.1);eye(343,132,7.6,8,7.3,2.4,.9)
    eye(312,183,8,6.6,8,-1.8,2.2);eye(348,212,13.7,10,8.6,2.7,2.3);eye(416,169,10,7.6,7.1,2.4,1.1)
    box(66,-57,-9,20,66,6,0xe4c391,6)
  }
  const lip=new T.Shape()
  lip.moveTo(-14,8);lip.quadraticCurveTo(0,3,14,8);lip.bezierCurveTo(10,-18,-7,-21,-14,8)
  model.add(new T.ExtrudeGeometry(lip,{depth:1,bevelEnabled:false,curveSegments:13}),0,0,.05,standing?.83:1,standing?.82:1,.75,W,0,standing?-.38:0)
  const w=standing?143:182,h=standing?52:66,y=standing?-111:-91
  model.add(new T.CylinderGeometry(w/Math.SQRT2,(w+30)/Math.SQRT2,h,4,1,false,Math.PI/4),0,y-h/2,-20,1,1,.68,standing?0xf2f3f0:0x35343e)
  box(0,y-h+33,61,standing?106:134,66,3,standing?0xf9f8f6:0xe8ceb2,standing?8:7)
  return model.build()
}

// 独立した3Dの背景。正面で見えた木組みの段、柱、円弧と足元のみ。
// 背景の消失点を、立像の寄りに同期させる。建築現物の寸法としては用いない。
function setting(standing){
  const b=pieces(),{box}=b
  const axis=x=>-20+(standing?.105:.055)*x-.000038*x*x
  // 前後の列の隙間を通して空が見える。東側のアーチの下を梁で塞がない。
  for(let layer=0;layer<3;layer++)for(let j=-25;j<=25;j++){
    const x=j*48+layer*8,h=axis(x),z=-layer*74-.000141*x*x
    const span=standing?357:309
    const dk=[0x99522a,0x74381c,0x562d1e][layer]
    const pale=[0xd89362,0xb7784a,0x875636][layer]
    const open=standing?span:Math.abs(x-369)<143?57-.0018*(x-369)**2:span
    const post=Math.max(39,open)
    const slope=(standing?.105:.055)-.000076*x
    box(x,h-17,z,48.8,34,57,dk,0,slope)
    box(x,h-64,z-17,49,8,53,dk,0,slope)
    box(x,h-post/2,z+27,5,post,5,pale)
    if(!layer)box(x+5,h-post/2,z+27,2,post,6,0xbd7549)
    for(const dy of [1,14,38,66,83,112,143,182,219,248,295,335]){
      if(dy>=post)continue
      box(x,h-dy,z+30,48.52,dy===1?9:dy===66?6:3.3,6,pale,0,slope)
      if(dy===38||dy===143)box(x,h-dy-3,z,4,4,78,pale)
    }
    if(post>190&&j%3===0)box(x,h-109,z+16,4.3,172,5,pale,0,-.285)
  }
  if(!standing){
    for(let j=-12;j<=12;j++){
      const t=j*Math.PI/25
      box(369+Math.sin(t)*139,-166+Math.cos(t)*138,36,19,12,35,0xc58b5a,0,-t)
    }
    b.add(new T.SphereGeometry(1,32,13,0,Math.PI*2,0,Math.PI/2),-531,-283,64,263,251,210,0xb3c9e5)
  }
  // 原画の落葉樹。輪郭で判別した幹と主枝のみ。細枝や葉を乱数で埋めない。
  const axes=standing?[[24,260],[266,214]]:[[153,427],[233,450],[341,336]]
  for(const [x,dy] of axes){
    const limb=(a,b,h,k,w)=>{
      const u=h-a,v=k-b
      box(x+(a+h)/2,(b+k)/2-293,118,w,Math.hypot(u,v),w,0x966f5a,0,-Math.atan2(u,v))
    }
    limb(0,0,1,dy*.58,4)
    limb(1,dy*.58,-7,dy,2)
    limb(1,dy*.39,44,dy*.78,2)
    limb(44,dy*.78,35,dy*.98,1.3)
    limb(1,dy*.45,-51,dy*.9,1.8)
    limb(-33,dy*.74,-35,dy*.94,1)
    limb(0,dy*.61,18,dy*.93,1)
  }
  return b.build()
}
const rate=30000/1001
// フレームは0起点。横位置・縦位置は台形補正後の右窓の口中心 (728×405)、最後は上端により拘束。
// 倍率は顔の縦寸法。背景梁の高さも別に追跡。欠測カットをまたぐ補間をしない。
const westShot=[
  [1895,356,185,.984,128],[1900,358,189,1.034,130],[1908,360,192,1.049,133],
  [1916,361,196,1.046,137],[1924,359,198,1.019,140],[1932,358,201,.975,145],[1939,358,205,.907,149]
]
const eastShot=[
  [2028,355,148,1.41,121],[2032,355,153,1.49,127],[2036,351,162,1.56,134],
  [2040,347,169,1.66,145],[2044,345,175,1.74,151],[2048,344,181,1.84,162],
  [2052,344,184,1.95,174],[2056,344,187,2.07,182],[2060,343,194,2.21,197],
  [2064,342,197,2.34,209],[2068,342,214,2.55,235],[2072,341,227,2.66,258],
  [2076,339,258,2.98,300],[2080,337,285,3.25,354],[2084,333,324,3.5,399],
  [2088,331,344,3.72,450],[2092,328,388,3.97,501],[2095,329,437,4.18,562],
  [2096,329,455,4.27,593],[2097,330,480,4.36,631],[2099,332,508,4.47,666],
  [2100,337,555,4.55,724],[2103,339,586,4.68,753],[2104,340,621,4.77,786],[2105,341,650,4.9,826]
]
function sample(keys,t){
  let i=1
  while(i+1<keys.length&&keys[i][0]<t)i++
  const a=keys[i-1],b=keys[i],k=T.MathUtils.clamp((t-a[0])/(b[0]-a[0]),0,1)
  return a.map((v,j)=>v+(b[j]-v)*k)
}
// 読み取れる文字だけを組版。写真やロゴ画像をテクスチャにしない。
function tabletType(){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=256
  const pen=canvas.getContext('2d')
  pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle='white'
  pen.font='bold 18px sans-serif';pen.fillText('OSAKA,KANSAI,JAPAN',260,107,296)
  pen.font='bold 40px sans-serif';pen.fillText('EXPO2025',260,141)
  pen.font='bold 29px serif'
  Array.from('いらっしゃいませ').forEach((ch,i)=>pen.fillText(ch,476,19+31*i))
  const t=new T.CanvasTexture(canvas);t.flipY=false;return t
}
const pigment=`
 uniform sampler2D writing;
 varying float plateID;
 varying vec3 colorPaint,dir,location3;
 void main(){
   vec3 n=normalize(dir);
   vec3 l=normalize(vec3(-.4,.89,.53));
   float d=.765+.229*dot(n,l);
   float spec=pow(max(0.,dot(n,normalize(l+vec3(.0,.0,1.)))),25.);
   vec3 pigment=colorPaint*d+vec3(.017,.016,.023)+.32*spec;
   if(colorPaint.b>.86&&colorPaint.r<.03)pigment*=vec3(.75,.71,1.0);
   if(colorPaint.r>.90&&colorPaint.g<.1)pigment.b*=.79;
   if(plateID>5.5&&n.z>.9){
     bool strip=plateID<6.5;
     vec2 p=strip?vec2((location3.x-56.)/20.,(-24.-location3.y)/66.):
       vec2(location3.x/(plateID>7.5?106.:134.)+.5,(-location3.y-(plateID>7.5?97.:91.))/66.);
     vec2 uv=vec2(strip?.856+p.x*.143:p.x*.852,p.y);
     float ink=texture2D(writing,uv).a;
     pigment=mix(pigment,vec3(.116,.088,.099),ink);
   }
   pigment+=vec3(.019,.029,.077)*max(0.,1.-n.z);
   gl_FragColor=vec4(pigment,1.);
 }`
function projector(renderer,mobile){
  const width=mobile?512:896
  const target=new T.WebGLRenderTarget(width,width*9/16,{
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:true
  })
  const scene=new T.Scene(),f=648,cam=new T.PerspectiveCamera(2*Math.atan(202.5/f)*180/Math.PI,16/9,4,5400)
  const material=new T.ShaderMaterial({vertexColors:true,uniforms:{writing:{value:tabletType()}},vertexShader:`
    varying vec3 colorPaint,dir,location3;varying float plateID;
    void main(){
      plateID=uv.x;
      dir=normalMatrix*normal;colorPaint=color;location3=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,fragmentShader:pigment})
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,.999,1.);}`,
    uniforms:{base:{value:0},horizon:{value:0},first:{value:0}},
    fragmentShader:`varying vec2 q;uniform float base,horizon,first;
      float cloud(vec2 q,vec2 offset,vec2 size){
        vec2 d=(q-offset)/size;
        return exp(-dot(d,d));
      }
      void main(){
        vec3 blue=mix(vec3(.83,.912,.97),vec3(.293,.64,.895),smoothstep(.0,.76,q.y+horizon));
        vec2 a=vec2(q.x,1.-q.y);
        // 屋根からの相対高。最後の青空は上に白い雲が残る。
        a.y+=.011*sin(43.*a.x)+.009*sin(71.*a.x+51.*a.y);
        float t=smoothstep(-.28,1.32,horizon);
        float banks=cloud(a,vec2(.27,.74*t-.09),vec2(.13,.21))*(1.-t)+
          cloud(a,vec2(.64-.05*t,.24*t-.05),vec2(.11,.18))+
          cloud(a,vec2(.51-.04*t,.22*t-.04),vec2(.12,.09))+
          cloud(a,vec2(.85,.78*t-.01),vec2(.13,.19))*(1.-t);
        if(first>.5)banks=cloud(a,vec2(.22,.04),vec2(.22,.27))+
          cloud(a,vec2(.59,.09),vec2(.19,.15))+cloud(a,vec2(.87,.02),vec2(.11,.17));
        float density=mix(.52,.28,smoothstep(.0,.37,t))+.36*smoothstep(.86,1.,t);
        blue=mix(blue,vec3(.973,.97,1.),density*smoothstep(.10,1.23,banks));
        if(first>.5)blue*=vec3(.91,.89,.95);
        else blue*=mix(vec3(1.09,1.,.94),vec3(.72,.94,.95),smoothstep(.33,.83,t));
        vec3 plaza=mix(vec3(.852,.853,.899),vec3(.69,.815,.9),q.y);
        vec2 p=(q-vec2(.47,base-.139))*vec2(3.,26.);
        plaza*=1.-.24*exp(-dot(p,p));
        float joint=abs(fract((base-q.y)*26.)-.5);
        plaza*=1.-.038*(1.-smoothstep(.001,.043,joint));
        gl_FragColor=vec4(mix(plaza,blue,smoothstep(base-.003,base+.003,q.y)),1.);
      }`
  }))
  sky.frustumCulled=false;sky.renderOrder=-1
  const figures=[false,true].map(k=>new T.Mesh(statue(k),material))
  const sets=[false,true].map(k=>new T.Mesh(setting(k),material))
  scene.add(sky,...sets,...figures)
  function paint(frame){
    const j=frame<1940?1:0
    const [,x,y,mag,roof]=sample(j?westShot:eastShot,frame)
    cam.position.z=f/mag
    // 右窓の記録座標は幅728。正規化して仮想カメラに適用し、白い口の重心を合わせる。
    cam.setViewOffset(720,405,360-x*720/728,202.5-y+1.4*mag,720,405)
    for(const i of [0,1])figures[i].visible=sets[i].visible=i===j
    const scale=(cam.position.z+600)/f
    sets[j].position.set(0,(y-roof)*scale+20,-600)
    const floor=j?305:roof+278/scale
    sky.material.uniforms.first.value=j
    sky.material.uniforms.base.value=1-floor/405
    sky.material.uniforms.horizon.value=(roof-236)/405
    const prev=renderer.getRenderTarget(),auto=renderer.autoClear
    try{
      renderer.autoClear=true;renderer.setRenderTarget(target);renderer.render(scene,cam)
    }finally{renderer.setRenderTarget(prev);renderer.autoClear=auto}
  }
  return {paint,target}
}

// 反射と入射を合算してから会場共通の大気・露出処理に渡す。仮想スクリーンの重ね貼りはしない。
// tex は会場材質の既存サンプラーを流用。通常の表面テクスチャ参照 mapped はオフのまま。
const wallShader=`
  float uWall=dot(P.xz,vec2(-.632639648,.774446303))+502.506;
  float dWall=524.255-dot(P.xz,vec2(.774446303,.632639648));
  bool frontWall=dot(toolNormal.xz,vec2(-.774446303,-.632639648))>.99;
  bool leftWall=uWall<45.52;
  bool solidWall=U.x>.5&&U.x<1.5;
  float yWall=P.y;
  if(solidWall&&frontWall&&abs(dWall-(leftWall?1.381:0.))<.01){
    float du=max(.001,fwidth(uWall)),dv=max(.001,fwidth(yWall));
    // 右棟の縦色帯。約8.4m周期と右端の幅を点群色で確認。
    float seam=abs(fract((uWall-123.826)/8.4+.5)-.5)*8.4;
    float dark=1.-smoothstep(1.50,1.50+du,seam);
    float line=abs(yWall-(leftWall?19.88:16.67));
    float groove=.031/(.031+dv)*(1.-smoothstep(.011,.012+dv,line));
    if(!leftWall){
      if(uWall<55.39){
        float trim=1.-smoothstep(.018,.019+du,abs(uWall-49.52));
        result*=mix(vec3(.78,.101,.186),vec3(.95,.64,.62),trim);
      }else result*=1.-dark*.169;
    }
    result*=1.-groove*.5;
    if(night>.5){
      vec2 b=(vec2(uWall,yWall)-vec2(7.,9.3))/vec2(29.,5.1);
      vec3 fill=vec3(.46,.387,.295)*exp(-dot(b,b))*float(leftWall);
      vec3 reflectance=leftWall?vec3(.142,.133,.119):vec3(.286,.27,.25)*(1.-.19*dark);
      if(!leftWall&&uWall<55.39)reflectance=vec3(.19,.039,.053);
      fill+=reflectance*(.79+.23*smoothstep(3.,19.,yWall))*(1.-groove*.45);
      result=rgbLight(result,fill);
    }
    if(megaOn>.5&&leftWall&&yWall>14.373){
      float across=uWall/45.506;
      float up=(yWall-14.373)/12.627;
      // 左棟の2窓。境界は射影補正後の x=712/1440。
      float split=.49445;
      vec2 st=vec2(across<split?across/split:(across-split)/(1.-split),up);
      vec2 safe=.5/vec2(textureSize(tex,0));
      vec3 beam=textureGrad(tex,clamp(st,safe,1.-safe),dFdx(vec2(across*2.,up)),dFdy(vec2(across*2.,up))).rgb;
      // 同じ絵柄の反復から得た左右の明度差。照度や機材の光軸の仮定はしない。
      float edge=across-.50;
      float distribution=1.030-.325*edge*edge-.057*edge;
      distribution+=.028*(1.-up)*(across<.5?-1.:1.);
      result=rgbLight(result,beam*distribution*(1.-.42*groove)*1.026);
    }
  }else if(solidWall&&leftWall&&dWall< -65.74&&abs(toolNormal.y)<.005){
    float t=abs(fract((27.-yWall)/.59+.50)-.50)*.59;
    float dv=max(.001,fwidth(yWall)),du=max(.001,fwidth(uWall));
    float joint=min(abs(uWall-14.29),min(abs(uWall-23.05),abs(uWall-31.75)));
    if(uWall>40.63)result*=vec3(.82,.12,.22);
    else result*=1.-.16*(1.-smoothstep(.006,.008+dv,t))*.021/(.021+dv);
    result*=1.-.4*(1.-smoothstep(.012,.012+du,joint))*.040/(.04+du);
  }else if(solidWall&&uWall<.008){
    float dy=max(.001,fwidth(yWall));
    float line=abs(fract((yWall-19.88)/6.66+.5)-.5)*6.66;
    if(night>.5)result=rgbLight(result,vec3(.61,.649,.712)*exp(-pow(abs(yWall-16.)/9.,2.)));
    result*=1.-.29*(1.-smoothstep(.008,.012+dy,line))*.038/(.038+dy);
  }else if(U.x>3.5&&U.x<4.5&&night>.5){
    result=rgbLight(result,base.r>base.g*1.5?base*1.55:vec3(1.14,1.12,1.1));
  }else if(U.x>2.5&&!leftWall&&night>.5){
    result=rgbLight(result,base*.221);
  }else if(U.x>2.5&&U.x<3.5&&megaOn>.5&&leftWall){
    result=rgbLight(result,base*.26);
  }
`
export function megaCanvas(renderer,scene,light,nav,mobile){
  const removed=removeProxy(scene)
  terrain(nav)
  const mat=light.material(5,null,[1,1,1],true)
  const on=mat.uniforms.megaOn={value:0}
  const endOfColor='if(any(isnan(result))'
  const connected=mat.fragmentShader.includes(endOfColor)
  mat.fragmentShader='uniform float megaOn;\n'+mat.fragmentShader.replace(endOfColor,wallShader+'\n  '+endOfColor)
  const warehouse=new T.Mesh(shell(),mat)
  const bay=new T.Mesh(docks(),mat)
  bay.name='第二物流センター・荷捌き口18〜26'
  warehouse.add(bay)
  warehouse.name='横浜冷凍 夢洲物流センター・西壁'
  warehouse.position.fromArray(at(0,0))
  warehouse.rotation.y=Math.atan2(-c,-s)
  warehouse.updateMatrixWorld()
  scene.add(warehouse)
  const frustum=new T.Frustum(),clip=new T.Matrix4()
  const bounds=new T.Box3(V(0,14.37,1.38),V(east,27,1.39))
  let device=null,prev=-1,origin=NaN,selected=null,draws=0
  function update(cam,seconds){
    on.value=0
    // 視点と庇端を結ぶ線が全て棟内を通る時だけ背面の詳細を省く。
    const side=-s*cam.position.x+c*cam.position.z-u0
    bay.visible=cam.position.y>27||side<0||side>east||r-c*cam.position.x-s*cam.position.z< -65.75
    if(!connected||!light.uniforms.night.value||!light.uniforms.tourNight.value||light.uniforms.dream.value){origin=NaN;return}
    const p=cam.position
    if(r-c*p.x-s*p.z<=1.381||!Number.isFinite(seconds))return
    clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(warehouse.matrixWorld)
    frustum.setFromProjectionMatrix(clip)
    if(!frustum.intersectsBox(bounds))return
    if(!Number.isFinite(origin)||seconds<origin)origin=seconds
    // 試写では2カットの相対時間を維持して反復。未観測フレームに光を足さない。
    const frame=selected===null?1895+Math.floor((seconds-origin)*rate%211):Math.floor(selected*rate+1e-7)
    if(frame<1895||frame>=2106||frame>=1940&&frame<2028)return
    if(!device){
      device=projector(renderer,mobile)
      mat.uniforms.tex.value=device.target.texture
    }
    if(frame!==prev){
      device.paint(frame);prev=frame;draws++
    }
    on.value=1
  }
  return {warehouse,removed,connected,update,at,
    seek(t=null){selected=Number.isFinite(t)?t:null;origin=NaN},
    get rendered(){return draws},
    get frame(){return on.value?prev:null},
    get texture(){return device?.target??null}
  }
}
