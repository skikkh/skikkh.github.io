import {fixedPrint} from './static-memory.js'
// 検品224、55-0。公式674-1/2、87-4と06OC95992Cの高さ別断面。
// 壁は十二角、円い庇は壁の中心より北へ約0.4m。手前にはE11案内柱がある。
import * as T from './lib/three.module.min.js'
import {record,follow} from './ext-l-ink.js'

import {hangingCloth} from './counter-drape.js'

const X=309.269,Z=168.798,radius=3.64,delta=Math.PI/6,yaw=.28845
const roofX=309.372,roofZ=168.461
const signX=301.558,signZ=159.671,sx=-.469,sz=.88319
const half=radius*Math.tan(delta/2)

const flagPoles=[
  [322.461,176.728,322.430,176.712,9.99],
  [324.871,177.432,324.809,177.439,9.99],
  [327.267,178.146,327.256,178.157,10.01],
  [329.656,178.861,329.659,178.817,10.0]
]
const obstacles=[
  [-2,-1.055,.712,.219],[-1,-1.055,1.055,.316],[0,-1.055,1.055,.316],
  [1,-.712,1.055,.219],[4,-.747,.748,.52],[-6,-.441,.68,.561]
].map(([side,l,r,front])=>{
  const a=yaw+(side+.5)*delta
  return [Math.cos(a),Math.sin(a),l-.139,r+.139,radius+front+.139]
})
function poles(quad){
  // 88-0、87-3。鋼管は実測下側で直径約11cm、白い根元は目地の内側。
  const rows=[[0,.288],[.027,.288],[.044,.253],[.044,.109],[.077,.095],[.135,.074],[.152,.056],[9.84,.053],[9.88,.069],[9.954,.069],[10,.025],[10,0]]
  for(const [x,z,X,Z,h] of flagPoles){
    const ring=(j,i)=>{
      const [y,r]=rows[j],s=y*.1,a=i*Math.PI/7
      return [x+s*(X-x)+r*Math.cos(a),s*h,z+s*(Z-z)+r*Math.sin(a)]
    }
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<14;i++){
      quad(ring(j,i),ring(j+1,i),ring(j+1,i+1),ring(j,i+1),j===0||j===7?0x979498:0xe2e4ec)
    }
  }
}

// 庇の下の誘導帯も歩ける。隣棟と樹木・設備の判定は既存処理に残す。
const hallStands=[[307.29,154.86,.479,.707,1.159,.592],[314.572,141.112,.571,.637,1.165,.649]]
export function hallStandBlocked(x,z){
  if(x<306.5||x>315.4||z<140.3||z>155.7)return false
  for(const [cx,cz,r,w,,b] of hallStands){
    const c=Math.cos(r),s=Math.sin(r),dx=x-cx,dz=z-cz
    const u=Math.max(0,Math.abs(s*dx-c*dz)-w/2)
    const v=Math.max(0,Math.abs(c*dx+s*dz)-b/2)
    if(u*u+v*v<.14*.14)return true
  }
  return false
}

export function hallPass(x,z){
  if(x>322&&x<330&&z>176.37&&z<179.25){
    for(const p of flagPoles)if((x-p[0])**2+(z-p[1])**2<.219**2)return false
  }
  if(x>301.12&&x<302.02&&z>159.19&&z<160.08){
    const dx=x-signX,dz=z-signZ
    if(Math.abs(dx*sx+dz*sz)<.31&&Math.abs(-dx*sz+dz*sx)<.146)return false
  }
  const dx=x-X,dz=z-Z
  if(Math.abs(dx)>5.77||Math.abs(dz)>6.14)return
  const angle=Math.atan2(dx,-dz)-yaw
  const bearing=angle< -Math.PI?angle+2*Math.PI:angle
  const side=Math.floor(bearing/delta)
  const d=Math.hypot(dx,dz)*Math.cos(bearing-(side+.5)*delta)
  if(d<radius+.142)return false
  // 角の先で隣の面に掛かるときも、先端と左右の小口に接触させる。
  if(d<4.45){
    for(const [c,s,left,right,front] of obstacles){
      const u=-c*dx-s*dz
      if(u>left&&u<right&&s*dx-c*dz>3.3&&s*dx-c*dz<front)return false
    }
  }
  if((x-roofX)**2+(z-roofZ)**2<5.68**2)return true
}

// 建物の並びと面番号は保持し、同じ区画の55-1の窓・壁には触れない。
export function trimHallCounter(meshes){
  const changes=[]
  for(const m of meshes){
    const g=m.geometry
    if(!g?.index||m.isInstancedMesh)continue
    const a=g.index.array,p=g.attributes.position
    const selected=[]
    for(let j=0;j<a.length;j+=3){
      let i=0
      for(;i<3;i++){
        const k=a[j+i]
        if(p.getY(k)>2.11||(p.getX(k)-roofX)**2+(p.getZ(k)-roofZ)**2>24.01)break
      }
      if(i===3)selected.push(j)
    }
    if(selected.length)changes.push([g,selected])
  }
  if(changes.length!==2||!changes.some(([g,a])=>g.index.count===1182&&a.length===122)||
    !changes.some(([g,a])=>g.index.count===78&&a.length===22))return false
  for(const [g,ids] of changes){
    const idx=g.index.array
    for(const j of ids)idx[j+2]=idx[j+1]=idx[j]
    g.index.needsUpdate=true
  }
  return true
}

// 一枚の表示面に英語、縦書きの日本語、窓と番号をまとめる。
function lettering(tex){
  const c=document.createElement('canvas')
  c.width=512;c.height=1024
  const g=record(c)
  g.fillStyle='#1f2025'
  g.fillRect(0,0,512,1024)
  g.textBaseline='middle'
  g.textAlign='center'
  g.fillStyle='#f2ebdf'
  g.beginPath();g.roundRect(23,47,154,88,44);g.fill()
  g.fillStyle='#bf081b'
  g.beginPath();g.roundRect(26,50,148,82,41);g.fill()
  g.fillStyle='#fbf8f4'
  g.font='bold 46px Arial,sans-serif'
  g.fillText('E 11',101,94,114)
  const name='EXPOホール「シャインハット」'
  g.fillStyle='#fff9ed'
  for(let j=0;j<name.length;j++){
    const ch=name[j]
    g.save();g.translate(132,181+45.5*j)
    g.font=j<4?'bold 44px Arial,sans-serif':'600 43px "Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif'
    if(ch==='「'||ch==='」'||ch==='ー')g.rotate(Math.PI*.5)
    g.fillText(ch,0,1)
    g.restore()
  }
  g.save();g.translate(65,159);g.rotate(Math.PI*.5)
  g.font='30px Arial,sans-serif';g.textAlign='left'
  g.fillText('EXPO Hall “Shining Hat”',0,0,392);g.restore()
  g.fillStyle='#eeeae4'
  g.font='500 50px Arial,sans-serif'
  g.fillText('EXPO Hall',328,44,213)
  g.fillStyle='#ddd9d3'
  g.fillRect(462,24,12,39)
  g.fillStyle='#1f2025'
  g.font='bold 32px Georgia,serif'
  g.fillText('i',468,44,10)

  // 垂れ幕の細いひだと窓越しの暗部。上下に余白を入れて縮小時の色移りを防ぐ。
  const cloth=g.createImageData(290,444)
  const rows=Array.from({length:444},(_,y)=>1.08-.31*Math.exp(-y/66)-.18*Math.exp((y-444)/50))
  for(let y=0;y<444;y++)for(let x=0;x<290;x++){
    const u=x+6*Math.sin(.012*x+.008*y)+.015*y
    const f=Math.sin(u*.205)+.54*Math.sin(.39*u+1.1)+.72*Math.sin(.112*u-3.)
    const t=rows[y]*(1+.042*f+.013*Math.sin(4.77*u))
    const i=(y*290+x)*4
    const d=cloth.data
    d[i]=76*t;d[i+1]=83*t;d[i+2]=101*t;d[i+3]=255
  }
  g.putImageData(cloth,216,96)
  tex.image=c;fixedPrint(tex);tex.needsUpdate=true
}

function builder(){
  const positions=[],colors=[],uv=[],indices=[]
  function quad(a,b,c,d,color,st=[0,0,0,0]){
    const i=positions.length/3
    for(const p of [a,b,c,d]){
      positions.push(...p)
      colors.push(((color>>16)&255)/255,((color>>8)&255)/255,(color&255)/255)
    }
    uv.push(st[0],st[1],st[2],st[1],st[2],st[3],st[0],st[3])
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function face(f,l,r,y,Y,d,col,uv){
    quad(f(l,y,d),f(r,y,d),f(r,Y,d),f(l,Y,d),col,uv)
  }
  function block(f,l,r,y,Y,d,D,col){
    face(f,l,r,y,Y,D,col)
    face(f,r,l,y,Y,d,col)
    for(const x of [l,r]){
      const [a,b]=x===l?[d,D]:[D,d]
      quad(f(x,y,a),f(x,y,b),f(x,Y,b),f(x,Y,a),col)
    }
    for(const t of [y,Y]){
      const [a,b]=t===Y?[D,d]:[d,D]
      quad(f(l,t,a),f(r,t,a),f(r,t,b),f(l,t,b),col)
    }
  }
  function mesh(mat,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    g.computeVertexNormals();g.computeBoundingSphere()
    const m=new T.Mesh(g,mat)
    m.name=name
    return m
  }
  return {quad,face,block,mesh}
}

// E11-01、RL-out06。2025年6月29日の紙面。二基の両面で同じ一枚を使う。
function hallProgramme(scale){
  const canvas=document.createElement('canvas')
  canvas.width=420*scale;canvas.height=594*scale
  const p=record(canvas)
  p.scale(scale,scale)
  const paper='#f9f9f7',blue='#0d55a2',red='#bf243d',ink='#14171e'
  const rect=(x,y,w,h,color)=>{p.fillStyle=color;p.fillRect(x,y,w,h)}
  const shape=(color,path)=>{p.fillStyle=color;p.fill(new Path2D(path))}
  const spot=(x,y,r,color)=>{p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fillStyle=color;p.fill()}
  function text(word,x,y,h,w,color=ink,weight=700){
    p.fillStyle=color
    p.font=weight+' '+h+'px Arial, "Hiragino Sans", "Noto Sans JP", sans-serif'
    p.save()
    p.translate(x,y)
    p.scale(w/Math.max(.01,p.measureText(word).width),1)
    p.fillText(word,0,0)
    p.restore()
  }
  function star(x,y,r){
    p.beginPath()
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,d=i%2?r*.413:r
      p.lineTo(x+d*Math.sin(a),y-d*Math.cos(a))
    }
    p.closePath();p.fillStyle=red;p.fill()
  }
  rect(0,0,420,594,paper)
  const shadow=p.createLinearGradient(0,0,0,29)
  shadow.addColorStop(0,'#555861');shadow.addColorStop(.66,'#8a8e96');shadow.addColorStop(.72,paper)
  rect(0,0,420,29,shadow)
  text('本日開催のイベント',82,61,28.5,252)
  text('Today’s Event',95,95,31,225)
  text('EXPOホール「シャインハット」',110,117,16,195,blue,500)
  text('EXPO Hall “Shining Hat”',103,139,18,206,blue,500)
  text('「',17,159,11,10);star(32,154.5,6)
  text('」は、予約なしでも楽しめるイベントです。',39,159,10.7,232)
  star(32,170.5,5.8);text(':Events without reservation',39,174,10.2,145)
  rect(16,182,386,26,blue)
  text('イベント名',126,198,9.3,49,paper)
  text('開始時間',292,198,9.3,41,paper)
  text('終了時間',351,198,9.3,41,paper)
  p.beginPath()
  for(const x of [16,283,340,402]){p.moveTo(x,182);p.lineTo(x,435)}
  for(const y of [182,208,246,282,318,353,435]){p.moveTo(y===246||y===318?283:16,y);p.lineTo(402,y)}
  p.strokeStyle='#222933';p.lineWidth=.5;p.stroke()
  text('大阪桐蔭高等学校吹奏楽部　特別公演inEXPO',32,228,10.8,240)
  text('OSAKA TOIN High School SymphonicBand',35,254,11.2,232)
  text('inEXPO',35,268,11.2,41)
  star(30,293.5,6.8)
  text('世界中から集めた作品集',40,298,10.6,128)
  text('PROJECTION MAPPING',40,314,11.7,143)
  star(30,326.5,6.8)
  text('Works of global creators',39,331,10.4,131)
  text('“PROJECTION MAPPING”',37,347,11.7,155)
  star(23,364.5,6.8)
  text('光と音とテクノロジーの織りなすスペクタクルショー',33,369,9,247)
  text('One World, One Planet.',34,385,11.7,144)
  star(23,394,6.8)
  text('A Spectacular Show Combining Light, Sound, and',33,399,9,229)
  text('Technology',33,412,9,53)
  text('“One World, One Planet.”',31,427,12,157)
  const times=[['11:00','13:00'],['14:30','16:30'],['19:30','19:50'],['20:10','20:30'],['19:57','20:05']]
  for(const [i,pair] of times.entries()){
    const y=[231,268,305,342,399][i]
    for(let j=0;j<2;j++){
      const x=287+59*j
      if(i<4)text(i%2?'②':'①',x,y,13,13)
      text(pair[j],x+(i<4?13:6),y,12.5,34)
    }
  }
  text('※　イベントは、天候等により、予告なく変更または中止となる場合がございます。',18,468,9.3,374)
  text('※ The titles and event contents are currently planned and may be subject to change',18,484,8.7,376)
  text('without notice.',30,495,8.7,67)
  // 赤と青の地紋。扉側の正面写真を四辺で補正し、下辺の輪郭を個別に取る。
  const sky='#1c5da9',hot='#d32639',grey='#dde1df'
  p.save();p.translate(0,506);p.scale(.5,.5)
  shape(grey,'M0 47C16 23 23 8 57 16Q84 -1 123 30T176 40Q215 26 219 7C256 -19 261 24 304 9S348 -1 362 22C391 49 399 12 422 29L453 73Q472 12 504 10L542 20L566 6L631 2Q637 28 679 42Q698 5 734 18Q758 30 791 19L839 32V148Q824 170 759 160C731 127 718 172 681 160L611 149L484 160L392 125L342 159L278 150L202 137L164 157L83 142L42 165L3 153Z')
  shape(sky,'M0 51C6 25 30 32 35 54Q36 79 15 103Q0 93 0 65Z M49 48Q46 7 65 1Q85 -8 101 14C114 41 134 -1 157 12Q174 25 152 34Q129 49 156 48C183 42 184 80 157 71Q143 71 127 85L157 92Q177 102 165 118Q154 131 127 116L105 157L77 124L100 110Q113 78 83 81Z M26 160Q31 151 55 152T89 138L83 162Z')
  shape(hot,'M56 21Q65 35 82 33Q103 25 95 52Q95 66 83 72Q109 57 126 71C171 77 151 111 135 122Q133 154 155 155L181 163L87 162Q87 130 61 142C28 144 30 113 49 106Q75 94 54 74C40 61 45 40 56 21Z')
  spot(85,103,19,paper)
  shape(sky,'M91 85Q111 96 99 115Q85 127 88 105Z M178 61Q185 48 202 47Q203 30 214 34Q235 42 223 55L201 60Q198 75 178 72Z M175 131Q181 143 193 151L205 145L196 135Z M164 153Q174 144 189 163H167Z')
  shape(hot,'M178 129Q191 123 208 141Q202 160 178 129Z M225 116Q233 110 233 125C269 140 242 155 252 163H216C197 148 226 136 225 116Z')
  shape(sky,'M182 88C203 74 214 89 227 53Q232 22 269 36Q284 52 297 30C312 2 340 -13 358 10C366 39 315 51 329 84Q334 103 361 93C357 121 341 125 339 146Q295 151 292 116Q281 107 262 118C231 123 222 90 201 118L182 109Z')
  shape(hot,'M243 0H259Q270 0 268 14C267 33 296 23 277 44C264 48 263 29 248 27Q216 20 243 0Z M295 27Q312 3 321 23C330 3 352 -11 360 11Q365 35 331 23Q319 49 295 27Z M235 53Q255 44 264 62L261 95L235 80Z M285 48C319 38 274 63 332 92L358 93C356 74 374 70 384 86Q393 114 361 105Q351 106 345 124L327 103Q286 130 287 92Q263 59 285 48Z M179 91Q190 100 206 105Q193 130 179 118Z M331 154C324 136 353 107 371 150L370 164H331Z')
  shape(sky,'M268 162Q283 143 279 126Q285 111 290 139T322 158Z M371 26C381 37 400 22 405 44Q406 67 377 56L388 77Z M386 164L404 147L419 164Z')
  shape(sky,'M430 34C410 33 412 5 428 5C451 3 448 24 456 21Q470 12 493 20Q507 22 516 10C539 -8 557 24 544 37Q532 51 508 34C478 18 530 81 480 76Q445 70 474 97C500 72 529 103 512 117L448 125Q417 98 441 54Q447 35 430 34Z')
  shape(hot,'M425 154C413 136 440 99 469 111Q512 119 479 134Q442 112 459 153Q442 136 425 154Z M481 148Q504 148 508 132Q518 118 537 126Q538 141 516 164H495Z M521 105Q523 93 542 76Q509 53 542 52L556 59C561 46 577 47 580 65Q583 76 591 95Q586 123 553 120Q518 125 521 105Z')
  shape(paper,'M552 67Q562 56 563 87Q562 107 541 95Z M294 50Q321 47 319 88Q299 69 294 50Z M458 39Q475 69 443 58Z')
  shape(sky,'M592 1L602 0Q595 28 632 14L635 22Q605 22 626 49L621 54Q595 28 590 61L581 62Q602 18 572 27L567 20L589 19Z M552 164Q571 155 583 142Q602 126 600 163Z M663 55L702 34L688 62Q662 106 646 80Z M689 73Q675 92 696 109L679 136Q655 104 689 73Z M613 100C659 76 646 116 635 131L687 129Q637 153 614 130Z')
  shape(hot,'M604 79L635 64Q656 65 642 80Z M604 97L639 89Q626 111 604 97Z M621 151Q644 124 663 136Q676 118 695 104Q716 95 696 121Q674 137 680 145L662 162L641 150Z M701 30Q713 20 738 35Q763 16 795 24L818 70C841 111 790 142 777 118Q769 113 783 89Q814 51 770 57Q739 66 737 89Q722 55 701 74L688 58Z M726 162Q728 108 767 122Q778 124 797 163Z')
  shape(sky,'M775 22Q822 15 830 60L794 54Q742 97 777 105Q740 120 735 91L720 107L730 143L756 116Q770 93 782 91L818 80Z M811 164Q784 137 817 125Q834 124 835 163Z')
  for(const [x,y,r,col] of [[7,39,7,paper],[8,39,3,sky],[144,26,6,paper],[17,134,18,hot],[23,126,7,paper],[24,127,3,hot],[199,2,3,hot],[213,11,5,hot],[399,129,15,sky],[401,122,5,paper],[460,123,5,paper],[529,28,9,paper],[531,32,4,sky],[567,61,4,paper],[604,29,5,paper],[653,57,11,hot],[780,25,10,paper],[781,21,5,sky],[827,137,7,paper],[828,136,3,sky],[654,153,7,hot],[157,153,5,hot]])spot(x,y,r,col)
  p.restore()
  return canvas
}

function hallPaper(print,light){
  const texture=new T.Texture()
  const compact=innerWidth<800||navigator.maxTouchPoints>1
  const mat=follow(light.material(10,texture,[1,1,1]),texture)
  mat.side=T.FrontSide
  const mesh=print.mesh(mat,'E11-01 案内2基の本日開催のイベント')
  const eye=new T.Vector3()
  let last=0
  mesh.onBeforeRender=(_renderer,_scene,camera,_geometry,active)=>{
    if(active!==mat)return
    eye.setFromMatrixPosition(camera.matrixWorld)
    const enter=last>1?4.7:3.45
    const close=hallStands.some(([x,z])=>Math.hypot(x-eye.x,.73-eye.y,z-eye.z)<enter)
    const scale=close?(compact?3:4):1
    if(scale===last)return
    if(last)texture.dispose()
    texture.image=hallProgramme(scale)
    texture.anisotropy=compact?4:8
    texture.needsUpdate=true
    last=scale
  }
  return mesh
}


export function hallCounter(light,mat){
  const body=builder(),print=builder()
  const {face,block,quad}=body, trim=0x23242a,wall=0x544f52
  poles(quad)
  for(let i=-6;i<6;i++){
    const angle=yaw+(i+.5)*delta,c=Math.cos(angle),s=Math.sin(angle)
    const at=(u,y,d)=>[X+s*(radius+d)-c*u,y,Z-c*(radius+d)-s*u]
    const l=-half,r=half
    face(at,l,r,-.03,.143,0,0x605d5a)
    face(at,l,r,.143,.165,0,0x211f21)
    face(at,l,r,2.025,2.549,0,0x433e40)
    if(i>=-2&&i<2){
      face(at,l,r,.165,.641,0,wall)
      // 高さ0.88〜1.91mで見付けの連続する位置。外の2面は中央桟なし。
      const [L,R]=[[-.925,.681],[-.919,.891],[-.911,.891],[-.691,.911]][i+2]
      face(at,l,L,.641,2.025,0,wall)
      face(at,R,r,.641,2.025,0,wall)
      for(const x of [L,R])block(at,x-.031,x+.031,.658,2.026,-.28,.022,trim)
      block(at,L,R,1.961,2.029,-.28,.025,0x191b21)
      block(at,L,R,.698,.76,-.28,.027,trim)
      const paired=i===-1||i===0
      if(paired)block(at,-.05,.04,.738,1.969,-.278,.015,0x17181b)
      const panes=paired?[[L+.024,-.042],[.032,R-.024]]:[[L+.024,R-.024]]
      for(const [a,b] of panes){
        hangingCloth(print,at,i,a,b)
        for(const x of [a,b])block(at,x-.014,x+.014,.749,1.976,-.263,-.072,0x24252b)
        block(at,a,b,.759,.784,-.278,-.072,0x141622)
      }
      // 674-1・87-4。天板上端は一番外の2面を含め約0.70m。
      // 天板3継手は壁の二等分線に留める。奥行の差は小口で納める。
      const front=paired?.316:.219
      const counter=(u,y,d)=>at(u+((u===l||u===r)?Math.sign(u)*d*Math.tan(delta*.5):0),y,d)
      const a=i===1?l+.257:l,b=i===-2?r-.258:r
      block(counter,a,b,.648,.701,-.219,front,0xc9c8ca)
      block(counter,a,b,.676,.689,front,front+.004,0x4f4f53)
      block(at,a+.016,b-.016,.599,.655,-.002,front-.05,0x2a292d)
      for(const u of [L+.144,R-.154])block(at,u-.02,u+.02,.492,.612,.001,front-.068,0x29282b)
      if(i===-1)print.face(at,-.952,.915,2.145,2.501,.016,0xffffff,[.419,.919,.973,.996])
    }else{
      face(at,l,r,.165,2.025,0,wall)
      // 背後の第3辺の扉と箱形設備の外形。ラベルと金物の形は未特定。
      if(i===3){
        block(at,-.657,.477,.008,2.132,-.02,.039,0x252529)
        block(at,-.626,.447,.018,2.101,.038,.057,0x565458)
        block(at,.384,.453,.818,.883,.057,.142,0x37363d)
      }
      if(i===4){
        block(at,-.706,.706,.01,1.836,.002,.466,0x878388)
        for(const k of [-.688,.018]){
          block(at,k,k+.667,.036,1.807,.465,.488,0xa9a4a1)
          block(at,k+.595,k+.634,.833,1.029,.488,.52,0x424042)
        }
        block(at,-.747,.748,1.828,1.871,-.013,.511,0x726d6b)
      }
      if(i===-6){
        block(at,-.441,.68,.018,.672,-.01,.501,0x8c8888)
        block(at,-.415,.656,.048,.654,.5,.528,0xaba9a3)
        for(let k=0;k<2;k++){
          const x=-.385+k*.52
          block(at,x,x+.491,.074,.578,.528,.541,0x666364)
          for(let j=0;j<10;j++)block(at,x,x+.49,.09+j*.049,.109+j*.049,.54,.561,0xa4a09e)
        }
      }
    }
    face(at,l,l+.011,.16,2.53,.0023,0x232128)
  }
  // 庇の先端と細い見切り。排煙用か照明用か特定できない下面の器具は外形のみ。
  const polar=(a,r,y)=>[roofX+r*Math.cos(a),y,roofZ+r*Math.sin(a)]
  const rim=[[0,2.493],[4.636,2.493],[4.735,2.54],[4.735,2.578],[4.757,2.58],[4.757,2.736],[4.739,2.754],[4.519,2.755],[4.497,2.863],[4.455,2.931],[0,2.994]]
  const shades=[0xa9a9b4,0xb4b5bf,0x797a85,0x9a9aa2,0xd9d8dd,0xe5e6e7,0xbcbec6,0xb2b5be,0xc8cbd2,0xa6a9ad]
  for(let j=0;j<72;j++){
    const h=j*Math.PI/36,H=(j+1)*Math.PI/36
    for(let k=0;k<rim.length-1;k++){
      const [a,y]=rim[k],[b,Y]=rim[k+1]
      quad(polar(h,a,y),polar(h,b,Y),polar(H,b,Y),polar(H,a,y),shades[k])
    }
  }
  for(const off of [-.127,.131]){
    const at=(u,y,d)=>[roofX+4.109+u,y,roofZ-.627+d]
    block(at,off-.035,off+.035,2.38,2.494,-.032,.032,0x36343a)
    block(at,off-.095,off+.095,2.23,2.384,-.142,.083,0xbbb9b6)
    block(at,off-.067,off+.067,2.242,2.37,-.163,-.14,0x26282e)
  }
  const sign=(u,y,d)=>[signX+sx*u-sz*d,y,signZ+sz*u+sx*d]
  block(sign,-.269,.269,0,.015,-.289,.289,0xe3e5eb)
  block(sign,-.202,.202,.016,2.072,-.033,.033,0x5b5a60)
  block(sign,-.199,.199,.019,2.068,-.039,.039,0x222329)
  print.face(sign,-.199,.199,.019,2.068,.04,0xffffff,[.003,.003,.389,.997])
  const main=body.mesh(mat,'E11 窓口・庇と案内柱')
  const atlas=new T.Texture()
  atlas.anisotropy=4
  const text=follow(light.material(0,atlas,[1,1,1]),atlas)
  // 幕の法線にはガラスの光沢を付けない。窓の平面の方向は十二角の辺ごとに復元する。
  text.fragmentShader=text.fragmentShader.replace('float glass=smoothstep(.015,.115,b)*(1.-abs(n.y));','float glass=0.;').replace('float power=duration();',`
    // しつらえのガラスだけ空の反射と足元から戻る光を加える。
    if(U.x>.4&&U.y<.907){
      vec2 delta=P.xz-vec2(309.269,168.798);
      float phi=.28845+.523598776*(.5+floor((atan(delta.x,-delta.y)-.28845)/.523598776));
      vec3 normal=vec3(sin(phi),0.,-cos(phi));
      float a=1.-abs(dot(view,normal));
      float band=1.-smoothstep(.0,.215,abs(view.y-.093));
      float edge=clamp((abs(dot(n,normal))-.35)*1.2,0.,1.);
      result*=.89+.13*edge;
      result+=(vec3(.138,.178,.224)*(.32+band*.41+a*.65)+.113*base)*(1.-after)*(1.-dusk*.64);
    }
    float power=duration();`)
  const panel=print.mesh(text,'E11 表示面とカーテン')
  // 文字と幕は同じ1枚を使う。影・深度だけのときは生成を待つ。
  panel.onBeforeRender=(_renderer,_scene,_camera,_geometry,mat)=>{
    if(mat===text&&!atlas.image)lettering(atlas)
  }
  main.add(panel)
  // E11-01の2基、RL-out06の対向面。足と開き止め、紙面の縦横を別々に取る。
  const stands=builder(),papers=builder()
  for(const [x,z,r,w,h,b] of hallStands){
    const c=Math.cos(r),s=Math.sin(r),a=w/2
    for(const side of [-1,1]){
      const at=(u,y,d)=>{
        const v=side*(.5*b*(1-y/h)+d)
        return [x+s*u*side+c*v,y,z-c*u*side+s*v]
      }
      for(const u of [-a+.017,a-.017])stands.block(at,u-.017,u+.017,0,h,-.018,.018,0xfbfbfc)
      for(const y of [0,.22*h,h-.03])stands.block(at,-a+.034,a-.034,y,y+.03,-.016,.016,0xf7f8fa)
      stands.block(at,-a+.034,a-.034,.22*h+.03,h-.03,-.012,.012,0xe7eaf0)
      papers.face(at,-a+.035,a-.035,.22*h+.03,h-.03,.0138,0xffffff,[0,0,1,1])
      for(const u of [-a+.016,a-.016]){
        stands.block(at,u-.018,u+.018,0,.015,-.02,.02,0x898f94)
        stands.block(at,u-.009,u+.009,.145,.163,-b*.452,.003,0xb6bec5)
      }
    }
  }
  main.add(stands.mesh(light.material(14,null,[1.23,1.22,1.21],true),'E11-01 立看板2基'))
  main.add(hallPaper(papers,light))
  main.visible=false
  return main
}
