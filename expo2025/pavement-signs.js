import {buildVenueNormals} from './normal-fast.js'
// EXPO WORLDs Co-MYAKU Sign。会期点群に合わせた塗膜の三角形。写真・画像の読込なし。
import * as T from './lib/three.module.min.js'
import {linkLevel} from './roof-links.js'
import {deckMarks} from './deck-outlines.js'
import {panels} from './pavement-outlines.js'
import {moreGround,moreDeck,tones2} from './additional-signs.js'
import {plazaSigns} from './ext-i-plaza-signs.js'

// 各色は露光の異なる実写と既存の東西ゲートの表示を基準にしたsRGB近似。
const tones=[0xc7202e,0x007eea,0xf6f9fc,0x00c5b6,0xb8e94b,0xe8a9ec,0xff8a31,0xfacf41,0x1465c4,0xff6333,0x9de6ff,0xfff7c4,0xced4d6,0xffec74,0x21d5fc,0xff5629,0xffac46,0xff952e]
const inks=tones.concat(tones2).map(k=>new T.Color(k).convertLinearToSRGB())
export function pavementSigns(scene,light,nav){
  const paint=light.material(1,null,[1,1,1],true)
  paint.fragmentShader=paint.fragmentShader.replace('vitrified=(1.-max(leafCover,green))',
    'base=col*(.921+.127*sampleGrit.r+.052*luma(base));\n    vitrified=(1.-max(leafCover,green))')
  paint.polygonOffset=true
  paint.polygonOffsetFactor=-1
  paint.polygonOffsetUnits=-2
  const film=light.material(1,null,[1,1,1],true)
  film.defines={...film.defines,SIGN_FILM:1}
  film.polygonOffset=true
  // 奥行きを書かずに床の後に重ねる。書くと、縁が接地の影の段差と見なされ黒い点になり、重なった色どうしもちらつく。
  // 大きな床の奥行きの誤差で沈まないよう、点字ブロックと同じく頂点を視線に沿って0.3〜1.4%手前へ出す（遠いほど大きく）。画面の位置は変わらない。
  film.polygonOffsetFactor=0
  film.polygonOffsetUnits=-12
  film.depthWrite=false
  film.vertexShader=film.vertexShader.replace('gl_Position=projectionMatrix*viewMatrix*world;',
    'vec4 toEye=viewMatrix*world;toEye.xyz*=.998-min(.0012*length(toEye.xyz),.012);gl_Position=projectionMatrix*toEye;')
  const group=new T.Group()
  group.name='会場の路面サイン'
  scene.add(group)
  const ground=panels.concat(moreGround,plazaSigns)
  const sites=ground.concat(deckMarks,moreDeck).map(([name,x,z,r,vertices,indices,body],index)=>{
    // 公式265-2/3・266-1・269-0〜2、236-0・237-2/3、368-1/4・370-0/2の画面色。
    const ink=rgb=>new T.Color(rgb).convertLinearToSRGB()
    const paintPlane=name==='そらとぶ北'||name==='そらとぶ南'
    const shore=name==='みずべ西'||name==='みずべ東'
    const eastInfo=name.startsWith('さがしもの東側')
    const leaf=name==='おちば東'||name==='おちば西青'
    const stone=name==='ざんねんいし'
    const note=name==='メロディ北'
    const eastFoot=name==='あしあと東',westFoot=name==='あしあと西'
    const inBus=name==='バスのりば柱側',outBus=name==='バスのりば外向き'
    const market=name==='いただきます北西'||name==='いただきます北東'
    const sunset=name.startsWith('ゆうひ'),skyExit=name.startsWith('空のいのち')
    const palette=sunset||skyExit||name==='おーい'||inBus||outBus||market||eastFoot||westFoot||leaf||stone||note||eastInfo||shore||paintPlane||name==='あゆみ'||name==='みずのみば往路'||name==='みずのみば復路'?inks.slice():inks
    let east,farPupil
    // 830・831の夕日、制作24〜27の正対。おーいは41の俯瞰と42・43の近景を併用。
    if(sunset){
      palette[15]=ink(0xff866f)
      palette[16]=ink(0xffc875)
    }
    if(name==='おーい'){
      palette[0]=ink(0xdf4144)
      palette[1]=ink(0x048aff)
    }
    if(skyExit){
      // 774-4・2、726-2、754-2。手前に見える図柄4枚の目と配色。
      if(name==='空のいのち続き1'){
        palette[0]=ink(0x883868)
        palette[1]=ink(0x0366da)
        palette[2]=ink(0x79bcff)
      }
      else if(name==='空のいのち続き2'){
        palette[0]=ink(0x347ef9)
        palette[1]=ink(0x409ce6)
        palette[2]=ink(0x6d91fa)
        palette[3]=ink(0x88c5d1)
        palette[4]=ink(0x75bfff)
      }
      else if(name==='空のいのち続き3'){
        palette[0]=ink(0x6881f8)
        palette[1]=ink(0x458ce9)
        palette[2]=ink(0x2475f3)
        palette[3]=ink(0x83bdff)
      }
      else if(name==='空のいのち続き4'){
        palette[0]=ink(0x83cfb0)
        // 北754-2、板の影と空の反射を含めた青と白目。
        palette[1]=new T.Color(0,.483,1.155)
        palette[2]=new T.Color(.524,.722,1.147)
      }
      if(name.startsWith('空のいのち西南西')){
        palette[0]=ink(0x9e2858)
        palette[1]=ink(0x0b64d5)
        palette[2]=ink(0xb6d1ed)
        palette[3]=ink(0x0e8ec7)
      }
      if(name==='空のいのち東北東'){
        palette[0]=ink(0xbc527e)
        palette[1]=ink(0x086ede)
      }
      if(name==='空のいのち北西'){
        palette[35]=ink(0xd12e3b)
        palette[36]=ink(0x018dfb)
        palette[37]=ink(0x00a8ce)
      }
      if(name==='空のいのち北の旗側'){
        palette[56]=ink(0xff9f45)
        palette[57]=ink(0xffb64c)
        palette[58]=ink(0xffc25a)
        palette[59]=ink(0xd94b5a)
      }
    }
    if(inBus||outBus){
      // 514-1・516-3、制作08の赤と青。水際を向いたときの白い映り込みは表面側で扱う。
      palette[30]=ink(inBus?0xd64958:0xec3030)
      palette[31]=ink(inBus?0x1964ee:0x0565ff)
      palette[2]=ink(0xeae8ff)
      palette[29]=ink(0xe4e1ff)
    }
    if(market){
      // 661-2・659-1、635-0。はしごの青は水色で、濃紺の模様と区別。
      palette[39]=ink(name==='いただきます北東'?0x0886ff:0x5d95ff)
      palette[40]=ink(name==='いただきます北東'?0xf33b67:0xda627c)
      palette[42]=ink(name==='いただきます北東'?0xd4deff:0xbec1e3)
    }
    if(eastFoot||westFoot){
      // 144-3/4 は赤が淡く青海波は水色。西の像側は06-01/02で濃い青。
      palette[0]=ink(eastFoot?0xe16e90:0xff4144)
      palette[1]=ink(eastFoot?0x0076ff:0x007cff)
      palette[2]=ink(eastFoot?0xd0dbff:0xeaf2ff)
    }
    if(leaf){
      // 制作03/06、主催01-02/03。西の青と東の青緑・黄は別のインキ。
      palette[1]=ink(name==='おちば東'?0x006aff:0x0079ff)
      palette[3]=ink(0x00d2ee)
      palette[13]=ink(0xffed82)
    }
    if(note){
      palette[0]=ink(0xff5861)
      palette[1]=ink(0x00acff)
      palette[2]=ink(0xf5fcff)
    }
    // いし（進歩の広場の北）は基準の色のまま。883・885は日没後の青い光の写真で、石の色を青へ寄せると、制作49/53や大阪市の2025年の昼の空中写真の白に近い灰色と合わない。
    if(eastInfo){
      // 東案内所の赤と青。123-1・2と主催者11-03/04で光が異なる。鍵と白目の色は保つ。
      palette[27]=ink(0xd75a6a)
      palette[28]=ink(0x0071ff)
    }
    if(shore){
      // 35-4/0・制作14・主催04-02。水色と緑は別のインキ。白目は元のまま。
      palette[22]=ink(0x007aff)
      palette[23]=ink(0x00b7cc)
      palette[24]=ink(0xca94ff)
      palette[25]=ink(0xadea97)
      palette[26]=ink(0x19d8ef)
    }
    if(paintPlane){
      palette[1]=ink(0x2371ff)
      palette[2]=ink(0xc2cbff)
      palette[3]=ink(0x57a6f8)
      palette[7]=ink(0xffbe7e)
      palette[10]=ink(0x7ba0db)
    }
    if(name==='あゆみ'){
      palette[0]=ink(0xda798f)
      palette[1]=ink(0x0078ff)
    }
    // 復路は368-4と368-1で明暗が異なる。点群の列に沿い、西の3枚目から東寄りまで緩やかにつなぐ。
    if(name==='みずのみば復路'){
      east=[]
      palette[18]=ink(0x87a5ff)
      east[18]=ink(0x6783ff)
      palette[20]=ink(0x0078ff)
      east[20]=ink(0x0066ff)
    }
    if(name==='みずのみば往路'){
      // 370-2で西端と次の瞳は別の青。X7.36〜7.50の瞳の領域だけ。
      farPupil=ink(0x005594)
      east=[]
      palette[14]=ink(0x0373ff)
      east[14]=ink(0x5682ff)
      palette[2]=ink(0x728eff)
      east[2]=ink(0x869bff)
      palette[1]=ink(0x0054be)
      east[1]=ink(0x567ab6)
    }
    const roof=index>=ground.length
    // 屋上の降り口には、元の木床に沿って張られた仕上げ面がある。
    const exitMark=roof&&name.startsWith('空のいのち')
    const floor=exitMark?((x,z)=>linkLevel(x,z,14.1)??nav.sky.slab(x,z)):roof?(name.startsWith('ゆうひ')?nav.sky.high:nav.sky.slab):nav.ground
    // 面ごとの色、点数と三角形数。座標はミリ単位で、添字も直前からの差を読む。
    const raw=atob(body)
    const xyz=new Float32Array(vertices*3),rgb=new Float32Array(vertices*3)
    const ind=new Uint16Array(indices)
    let off=0,v=0,i=0
    function read(){
      let k=0,b,shift=0
      do{
        if(off>=raw.length||shift>21)throw Error(name+'の路面データ')
        b=raw.charCodeAt(off++)
        k|=(b&127)<<shift
        shift+=7
      }while(b&128)
      return k
    }
    function delta(){const k=read();return (k>>>1)^-(k&1)}
    while(off<raw.length){
      const tone=read(),color=palette[tone],n=read(),m=read(),base=v/3
      if(!color||!n||!m||v+n*3>xyz.length||i+m*3>indices)throw Error(name+'の面数')
      const tint=east?.[tone]
      let sx=0,sz=0,vertex=0
      for(let j=0;j<n;j++){
        sx+=delta();sz+=delta()
        const u=x+sx*.001,w=z+sz*.001,y=floor(u,w)
        if(!Number.isFinite(y))return null
        xyz[v]=u;xyz[v+1]=y;xyz[v+2]=w
        if(farPupil&&tone===1&&u<7.52)farPupil.toArray(rgb,v)
        else if(tint){
          const t=T.MathUtils.clamp(tone>=18?(u-29.5)/1.6:tone===1?(u-9.91)/3.02:tone===2?(u-9.98)/2.85:(u-11.54)/.96,0,1)
          rgb[v]=color.r+(tint.r-color.r)*t
          rgb[v+1]=color.g+(tint.g-color.g)*t
          rgb[v+2]=color.b+(tint.b-color.b)*t
        }else color.toArray(rgb,v)
        v+=3
      }
      for(let j=0;j<3*m;j++){
        vertex+=delta()
        if(vertex<0||vertex>=n)throw Error(name+'の三角形')
        ind[i++]=vertex+base
      }
    }
    if(v!==xyz.length||i!==indices)throw Error(name+'の頂点数')
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.BufferAttribute(rgb,3))
    geo.setIndex(new T.BufferAttribute(ind,1))
    buildVenueNormals(geo)
    geo.computeBoundingSphere()
    const mesh=new T.Mesh(geo,film)
    mesh.renderOrder=1
    mesh.name=name
    mesh.visible=false
    group.add(mesh)
    return {mesh,x,z,r,d2:(r+70)**2}
  }).filter(Boolean)
  // 225-1。手前は舗装の中の丸蓋、奥は黒い敷地へ突出する受枠と小径の蓋。
  // 06OC95981Dの径と外枠。断面高さは暫定、中心の刻印・用途は判別できない。
  {
    const positions=[],colors=[],faces=[],count=64
    function cover(x,z,r,square){
      function band(inner,y,outer,h,color){
        const rgb=new T.Color(color).convertLinearToSRGB(),first=positions.length/3
        for(let i=0;i<=count;i++){
          const t=i*2*Math.PI/count,dx=Math.cos(t),dz=Math.sin(t)
          for(const [rad,lift] of [[inner,y],[outer,h]]){
            const scale=rad<0?-rad/Math.max(Math.abs(dx),Math.abs(dz)):rad
            const a=x+(.815219*dx-.579152*dz)*scale,b=z+(.579152*dx+.815219*dz)*scale
            positions.push(a,nav.ground(a,b)+lift,b)
            colors.push(rgb.r,rgb.g,rgb.b)
          }
          if(i<count){
            const j=first+2*i
            if(inner)faces.push(j,j+2,j+1)
            faces.push(j+1,j+2,j+3)
          }
        }
      }
      const rim=square?.012:.034
      band(0,.004,r-rim-.006,.004,square?0x727a96:0x65677b)
      band(r-rim-.006,.004,r-rim,.001,0x353a43)
      band(r-rim,.001,r-rim+.004,.004,0x484a54)
      band(r-rim+.004,.004,r,.003,square?0x9299af:0x57596b)
      if(square){
        band(r,.003,-.505,.003,0xc2c3cd)
        band(-.505,.003,-.509,.001,0x888d97)
        band(-.509,.001,-.68,.002,0x9899a2)
        band(-.68,.002,-.68,-.003,0x535866)
      }else band(r,.003,r,-.003,0x434754)
    }
    cover(-22.264,115.053,.385,false)
    cover(-20.35565,119.73132,.325,true)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.setIndex(faces)
    buildVenueNormals(geo)
    const mesh=new T.Mesh(geo,paint)
    mesh.name='鏡の北の丸蓋と受枠'
    mesh.visible=false
    group.add(mesh)
    sites.push({mesh,x:-21.31,z:117.39,d2:48*48})
  }
  // コモンズA前。点群の低明度域と制作元の写真で一致した一枚だけを重ねる。
  // 主溝の角度は極座標400分割での輝度谷。2段の反射差は描画用で鋳造高は未確認。
  {
    const x=154.162,z=-92.015
    const meshPoints=[],meshColors=[],faces=[]
    const section=(a,b,start,end,n,color,lift=0)=>{
      const base=meshPoints.length/3,c=new T.Color(color).convertLinearToSRGB()
      for(let j=0;j<=n;j++){
        const u=start+(end-start)*j/n
        for(const radius of [a,b]){
          const U=x+Math.cos(u)*radius,V=z+Math.sin(u)*radius
          meshPoints.push(U,nav.ground(U,V)+lift,V)
          meshColors.push(c.r,c.g,c.b)
        }
        const p=base+2*j
        if(j<n){
          if(a)faces.push(p,p+2,p+1)
          faces.push(p+1,p+2,p+3)
        }
      }
    }
    const turn=Math.PI*2
    section(0,.332,0,turn,96,0x303b59)
    section(.332,.445,0,turn,96,0xc8bfb3)
    section(0,.011,0,turn,16,0xc9d1db,.00062)
    const angles=[5,20,37,55,72,89,109,124,141,157,174,190,206,223,239,255,271,288,301,320,338,355,371,388,405]
    const arc=v=>.25602+v*turn/400
    for(const mm of [34,60,87,116,145,175,206,235,265,295]){
      const r=mm*.001
      if(mm<80){section(r-.007,r+.007,0,turn,36,0xa6afc9,.00062);continue}
      const stride=mm<110?2:1
      for(let i=0;i<24;i+=stride){
        const a=arc(angles[i])+.006/r,b=arc(angles[i+stride])-.006/r
        if(mm<206){
          section(r-.008,r+.008,a,b,3,0xa8adc0,.00062)
        }else{
          section(r-.009,r+.009,a,(a+b)*.5-.003/r,2,0xc3c5d5,.00062)
          section(r-.009,r+.009,(a+b)*.5+.003/r,b,2,0xc3c5d5,.00062)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(meshPoints,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(meshColors,3))
    geo.setIndex(faces)
    buildVenueNormals(geo)
    const mesh=new T.Mesh(geo,paint)
    mesh.name='コモンズA前の丸蓋'
    mesh.visible=false
    group.add(mesh)
    sites.push({mesh,x,z,d2:36*36})
  }
  // 44番柱。協会637-2、主催者14-03、5月23日1544.600秒。
  // 銀縁と桟の見かけ高だけを変え、歩行面を変えない。中央の文字と用途は未確認。
  {
    const x=165.541,z=-285.374,r=.316,inner=.296
    const positions=[],colors=[],faces=[],palette=new Map()
    function point(q,t,h,tone){
      if(!palette.has(tone))palette.set(tone,new T.Color(tone).convertLinearToSRGB())
      const a=x+.842896*q+.538077*t,b=z-.538077*q+.842896*t,c=palette.get(tone)
      positions.push(a,nav.ground(a,b)+h,b)
      colors.push(c.r,c.g,c.b)
    }
    // 同じ縁に桟を止める。法線方向の間隔37.46mm、明部の半値幅7.68mm。
    const cuts=[-inner,inner,-.059,-.041,.041,.059]
    for(let k=-7;k<=7;k++)for(const d of [-.00385,.00385])cuts.push(k*.03746-.0116+d)
    for(let j=1;j<64;j++){
      const q=inner*Math.cos(Math.PI*j/64)
      if(cuts.every(d=>Math.abs(q-d)>.00012))cuts.push(q)
    }
    cuts.sort((a,b)=>a-b)
    const rim=[]
    function strip(a,b,u,v,w,y,tone){
      const n=positions.length/3
      point(a,u,.0017,tone)
      point(a,v,.0017,tone)
      point(b,w,.0017,tone)
      point(b,y,.0017,tone)
      if(u<v)faces.push(n,n+1,n+2)
      if(w<y)faces.push(n+2,n+1,n+3)
    }
    for(let j=0;j<cuts.length;j++){
      const q=cuts[j],t=Math.sqrt(Math.max(0,inner*inner-q*q))
      rim.push([q,t])
      if(!j)continue
      const [prev,p]=rim[j-1],m=(prev+q)*.5
      const bright=Math.abs(m+.0116-Math.round((m+.0116)/.03746)*.03746)<.00385
      const color=bright?0xf2f1ec:0x999593
      if(Math.abs(m)<.059){
        strip(prev,q,-p,-.067,-t,-.067,color)
        strip(prev,q,.067,p,.067,t,color)
        strip(prev,q,-.067,-.046,-.067,-.046,0x565958)
        strip(prev,q,-.046,.046,-.046,.046,Math.abs(m)<.041?0xa9aaa5:0x565958)
        strip(prev,q,.046,.067,.046,.067,0x565958)
      }else if(q===-.059||prev===.059){
        // 中央の角板の両端では、共有する5辺を同じ位置で分割する。
        const n=positions.length/3
        if(q===-.059){
          point(prev,-p,.0017,color)
          point(prev,p,.0017,color)
          for(const h of [-t,-.067,-.046,.046,.067,t])point(q,h,.0017,color)
          faces.push(n,n+1,n+2)
          for(let i=2;i<7;i++)faces.push(n+i,n+1,n+i+1)
        }else{
          for(const h of [-p,-.067,-.046,.046,.067,p])point(prev,h,.0017,color)
          point(q,-t,.0017,color)
          point(q,t,.0017,color)
          for(let i=0;i<5;i++)faces.push(n+i,n+i+1,n+6)
          faces.push(n+6,n+5,n+7)
        }
      }else strip(prev,q,-p,p,-t,t,color)
    }
    const edge=rim.concat(rim.slice(1,-1).reverse().map(([q,t])=>[q,-t]))
    for(const [lo,hi,h0,h1,col] of [[inner,.301,.0017,.0009,0x3b414a],[.301,.314,.0009,.0023,0xf5f4ef],[.314,r,.0023,0,0x5e6066]]){
      const first=positions.length/3
      for(const [q,t] of edge){
        point(q*lo/inner,t*lo/inner,h0,col)
        point(q*hi/inner,t*hi/inner,h1,col)
      }
      for(let i=0;i<edge.length;i++){
        const a=first+2*i,b=first+2*((i+1)%edge.length)
        faces.push(a,a+1,b,b,a+1,b+1)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.setIndex(faces)
    buildVenueNormals(geo)
    const metal=light.material(10,null,[1,1,1],true)
    // リング屋根下。浅い視線で強まる反射を拡散分と分離し、夜は共通の灯りに従う。
    const key='vec3 result=base*(light*occ+key*direct);'
    metal.fragmentShader=metal.fragmentShader.replace(key,key+`
      float glancing=1.-.84*clamp(dot(n,view),0.,1.);
      vec3 reflectedSky=vec3(.44,.432,.418)*glancing*glancing*(1.-after)*(1.-dusk*.7);
      result+=reflectedSky*base*(1.-.69*direct);
    `)
    metal.polygonOffset=true
    metal.polygonOffsetFactor=-1
    metal.polygonOffsetUnits=-2
    const mesh=new T.Mesh(geo,metal)
    mesh.name='44番柱の円形の格子蓋'
    mesh.visible=false
    group.add(mesh)
    sites.push({mesh,x,z,d2:36*36})
  }

  // 公式117-3。東口の像から案内へ向かう1mの三列と、離れた四角い縁。
  // 目地は内部も透かす。実写で追えない先には延長しない。
  {
    const x=428.5096,z=-96.9568
    const positions=[],colors=[],faces=[]
    function part(u0,u1,v0,v1,h,tone){
      const c=new T.Color(tone).convertLinearToSRGB(),i=positions.length/3
      for(const [u,v] of [[u0,v0],[u0,v1],[u1,v0],[u1,v1]]){
        const a=x+.96*u-.28*v,b=z+.28*u+.96*v
        positions.push(a,nav.ground(a,b)+h,b)
        colors.push(c.r,c.g,c.b)
      }
      faces.push(i,i+1,i+2,i+2,i+1,i+3)
    }
    const gap=0x202434,rib=0x92979f,edge=0xcacbd0
    const widths=[-.024,-.0077,-.0018,.0028,.0087,.0133,.0192,.025]
    for(let i=0;i<7;i++){
      part(0,.997,widths[i],widths[i+1],i%2?.0005:.0019,i%2?gap:rib)
    }
    // 近い側から約0.58mの敷石を挟む。中も敷石が残り、縁と中央だけが異なる。
    const lo=1.577,hi=1.982
    for(const a of [lo,hi-.012]){
      part(a,a+.012,-.201,.201,.0018,edge)
    }
    for(const b of [-.201,.189]){
      part(lo+.012,hi-.012,b,b+.012,.0018,edge)
    }
    part(lo+.012,hi-.012,-.018,.018,.0009,0x424857)
    part(lo+.012,hi-.012,-.003,.003,.0021,rib)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.setIndex(faces)
    buildVenueNormals(geo)
    const mesh=new T.Mesh(geo,paint)
    mesh.name='東口の像の東側の三列と枠'
    mesh.visible=false
    group.add(mesh)
    sites.push({mesh,x,z,d2:36*36})
  }

  return p=>{
    // 印刷は上空からも地面に残す。歩行時の距離と、蓋や枠の表示範囲は従来通り。
    const ground=p.y<58,reach=ground?70:70+1.14*(p.y-58)
    let visible=false
    for(const {mesh,x,z,d2,r} of sites){
      const limit=ground?d2:r===undefined?0:(reach+r)**2
      mesh.visible=(x-p.x)**2+(z-p.z)**2<limit
      if(mesh.visible)visible=true
    }
    group.visible=visible
  }
}
