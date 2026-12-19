import {fixedPrint} from './static-memory.js'
import {printedPanel} from './panel-print.js'
// 大屋根リング76番柱付近の資源回収箱。原点は77番柱。配列は時計回りと逆の順。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const ink=[
  ['燃やすごみ','Combustible waste','#83aecd','#20477e'],
  ['燃やさないごみ','Non-combustible waste','#accc92','#62823c'],
  ['紙ごみ','Paper','#4eae78','#246d44'],
  ['プラスチック','Plastic','#83aecd','#20477e'],
  ['かん　びん','Cans    Bottles','#accc92','#62823c'],
  ['ペットボトル','Plastic bottles','#4eae78','#246d44'],
  ['ペットボトルキャップ','Plastic bottle caps','#83aecd','#20477e']
]
const X=228.129,Z=228.095,turn=Math.atan2(Z,X)
const stations=[[-1.51,-.379,.849],[-1.521,-1.108,.822],[-1.522,-1.853,.852],[-1.526,-2.578,.899],[-1.551,-3.301,.916],[-1.57,-4.029,.882],[-1.57,-4.745,.861]]
const height=1.61
function painting(){
  const c=document.createElement('canvas')
  c.width=2048;c.height=1536
  const a=c.getContext('2d')
  const panel=256
  for(let j=0;j<7;j++){
    a.save()
    a.translate(panel*j,0)
    const [title,en,bg,band]=ink[j]
    const rect=(x,y,w,h,color)=>{a.fillStyle=color;a.fillRect(x,y,w,h)}
    const label=(str,y,size,color='#fff',max=226)=>{
      a.fillStyle=color;a.textAlign='center';a.font='bold '+size+'px "Hiragino Sans","Noto Sans JP",sans-serif'
      a.fillText(str,128,y,max)
    }
    rect(0,0,panel,768,bg)
    rect(2,366,252,191,band)
    label(title,509,j===6?21:25)
    label(en,534,14)
    a.lineWidth=5;a.strokeStyle='#fff';a.fillStyle='#fff';a.lineJoin='round'
    const line=(d,fill=false)=>fill?a.fill(new Path2D(d)):a.stroke(new Path2D(d))
    const circle=(x,y,r)=>{a.beginPath();a.arc(x,y,r,0,2*Math.PI);a.stroke()}
    const bottle=x=>line('M'+(x-8)+' 396h16v16l7 11v42h-30v-42l7-11z')
    if(j<2){
      line('M133 390c-2 28 23 37 13 63-9 22-41 15-40-10 0-17 20-33 13-55 6 3 8 9 9 17z',true)
      a.fillStyle=band;line('M129 431c4 13 12 23 1 27-15 0-10-13-1-27z',true)
      if(j){circle(128,431,44);line('M98 400l60 62')}
    }else if(j===2){
      line('M115 397h39v52q-1 14-15 14H99v-50h16zM115 413v32h-16M125 410h20m-20 12h20m-20 12h20')
    }else if(j===3){bottle(146);line('M96 429h30v34H96zM103 429v-8h16v8')}
    else if(j===4){bottle(166);line('M78 416h30v46H78zM78 423h30')}
    else if(j===5)bottle(128)
    else{circle(128,419,21);line('M101 407q-11 37 24 39l19-12M115 449l-14 21m40-21 14 21')}
    // 反対側に続く回収過程のうち、実写で判読できた表示だけを作図する。
    a.translate(0,768)
    rect(0,0,panel,768,'#e2e0db')
    a.setLineDash([6,5]);a.lineWidth=2;line('M0 181H256');a.setLineDash([])
    const steps={0:['回収','Collect'],2:['選別','Sort'],3:['リサイクル','Recycle'],4:['製作','Manufacture']}
    if(steps[j]){
      const [jp,eng]=steps[j]
      label(jp,118,19,'#222');label(eng,138,12,'#222')
      a.fillStyle='#bf332f';line('M128 169l-7-10a8 8 0 1 1 14 0z',true)
    }
    if(j<2){
      a.fillStyle='#f8f7f4';a.beginPath();a.roundRect(j?0:31,379,209,220,17);a.fill()
      rect(j?0:42,479,171,27,'#24252c')
      a.strokeStyle='#b5b6b1';circle(j?87:128,431,34)
      rect(77,538,28,53,'#374671');rect(118,556,58,25,'#a0af69')
    }else if(j===2){
      rect(0,308,256,42,'#fbfbf8');rect(62,268,87,40,'#adb760')
      for(let x=14;x<254;x+=32){a.strokeStyle='#53575e';circle(x,329,5)}
      rect(94,442,133,58,'#fcfcfb')
    }else if(j===3){
      rect(0,268,213,347,'#fafaf9');rect(40,390,146,37,'#444a52')
      label('♻',555,114,'#284e81')
    }else if(j===4){rect(0,242,53,124,'#fff');rect(103,363,107,60,'#fafafa');rect(97,509,107,47,'#254579')}
    else if(j===5){for(let i=0;i<3;i++)rect(16+i*77,393-i*24,75,131,ink[i][3])}
    a.restore()
  }
  return c
}
function cutouts(j){
  const hole=(x,y,r)=>{const p=new T.Path();p.absarc(x,y,r,0,Math.PI*2);return p}
  const p=new T.Path()
  if(j<2){
    p.moveTo(-.105,1.105);p.bezierCurveTo(-.086,1.18,-.026,1.21,.044,1.177)
    p.bezierCurveTo(.16,1.278,.249,1.149,.112,1.08)
    p.bezierCurveTo(.091,.983,.026,.959,-.039,.985)
    p.bezierCurveTo(-.162,.87,-.249,1.02,-.105,1.105)
  }else if(j<4){
    p.moveTo(-.082,1.146);p.lineTo(.082,1.146);p.bezierCurveTo(.149,1.146,.149,.999,.082,.999)
    p.lineTo(-.082,.999);p.bezierCurveTo(-.149,.999,-.149,1.146,-.082,1.146)
  }else if(j===4)return [hole(-.084,1.006,.056),hole(.065,1.121,.077)]
  else if(j===5){
    p.moveTo(-.047,1.119);p.bezierCurveTo(-.047,1.227,.047,1.227,.047,1.119)
    p.bezierCurveTo(.047,1.077,.089,1.058,.089,1.015);p.bezierCurveTo(.089,.895,-.089,.895,-.089,1.015)
    p.bezierCurveTo(-.089,1.058,-.047,1.077,-.047,1.119)
  }else return [hole(-.103,.976,.06),hole(.025,1.169,.032),hole(.108,1.019,.044)]
  return [p]
}
export function sortingStation(scene,light){
  const g=new T.Group(),ao=contacts(g)
  g.name='76番柱・七分別の資源回収箱'
  g.position.set(X,0,Z);g.rotation.y=-turn
  const layers=[[],[],[]]
  const spans=[]
  const join=[[stations[0][0],-.014]]
  for(let j=1;j<stations.length;j++)join.push([0,1].map(k=>(stations[j][k]+stations[j-1][k])*.5))
  join.push([stations[6][0],-5.105])
  for(const [j,[,,t]] of stations.entries()){
    const c=Math.cos(t),s=Math.sin(t)
    const [x0,z0]=join[j],[x1,z1]=join[j+1],dx=x1-x0,dz=z1-z0
    const x=(x0+x1)*.5,z=(z0+z1)*.5
    const w=-s*dx-c*dz,d=c*dx-s*dz-.018
    const to=(u,y,v)=>[x+c*(u-.009)+s*v,y,z-s*(u-.009)+c*v]
    // 投入口と奥壁を離す。彩色面にのみ文字のアトラスを使う。
    const panel=new T.Shape()
    panel.moveTo(-w/2,0);panel.lineTo(w/2,0);panel.lineTo(w/2,height);panel.lineTo(-w/2,height);panel.closePath()
    panel.holes=cutouts(j)
    const face=new T.ExtrudeGeometry(panel,{depth:.018,bevelEnabled:false,curveSegments:9})
    const pos=face.getAttribute('position')
    const tex=(a,h,side)=>[(j+.005+.99*a)/8,(side?.001:.501)+h/height*.498]
    function tri(k,pt,uv=[0,0]){layers[k].push(...pt,...uv)}
    for(let i=0;i<pos.count;i+=3){
      const printed=[0,1,2].every(n=>pos.getZ(i+n)>.017)
      for(let k=i;k<i+3;k++){
        const h=pos.getY(k),v=-pos.getX(k)
        tri(printed?0:2,to(d/2+pos.getZ(k),h,v),tex(.5-v/w,h,false))
      }
    }
    const quad=(k,A,B,C,D,uv=[])=>{for(const i of [0,1,2,0,2,3])tri(k,[A,B,C,D][i],uv[i])}
    const side=(k,u,v,a,b,y=0,h=height,uv)=>quad(k,to(u,y,v),to(a,y,b),to(a,h,b),to(u,h,v),uv)
    const uv=[tex(0,0,true),tex(1,0,true),tex(1,height,true),tex(0,height,true)]
    side(0,-d/2,w/2,d/2,w/2,0,height,uv)
    side(1,-d/2,-w/2,-d/2,w/2,0,.966)
    side(2,-d/2,-w/2,-d/2,w/2,.966,.971)
    side(1,-d/2,-w/2,-d/2,w/2,.971,height)
    side(1,d/2,-w/2,-d/2,-w/2)
    side(2,-d/2+.004,-w/2,-d/2+.004,w/2)
    for(const y of [0,height])quad(1,to(-d/2,y,-w/2),to(-d/2,y,w/2),to(d/2,y,w/2),to(d/2,y,-w/2))
    ao(x,z,d,w,.57,t,.003,.27)
    spans.push({x,z,c,s,w,d})
  }
  for(const [i,a] of layers.entries()){
    const geo=new T.BufferGeometry()
    const buf=new T.InterleavedBuffer(new Float32Array(a),5)
    geo.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
    geo.setAttribute('uv',new T.InterleavedBufferAttribute(buf,2,3))
    geo.computeVertexNormals()
    const m=i===0?printedPanel(light,10,painting):light.material(5,null,i===1?[.74,.747,.729]:[.072,.083,.087])
    if(i===0)m.fragmentShader=m.fragmentShader.replace('base*=printLayer.rgb;',`
      base*=printLayer.rgb;
      if(U.y>.5&&(U.y>.76||U.y<.635)){
        vec2 patchUV=vec2(P.x+P.z*.67,P.y);
        float chip=texture2D(grain,patchUV*2.71).r;
        base*=.74+.53*chip;
      }`)
    if(i===1)m.fragmentShader=m.fragmentShader.replace('base*=.89+tile*.237;',`
      vec2 patchUV=vec2(P.x*.77+P.z*.42-P.y*.365,P.z*.31+P.y)*1.93;
      float flake=texture2D(grain,patchUV).r;
      float chip=texture2D(grain,patchUV*1.95).r;
      base*=.52+.96*flake+.24*(chip-.5);`)
    const body=new T.Mesh(geo,m)
    body.name=['投入口と表示','再生素材の外板','開口の小口と奥壁'][i]
    g.add(body)
  }
  ao.add()
  scene.add(g)
  let white44=null,northBins=null,inkTexture=null
  // 柱44と北店で共用。イラストの原寸を二度展開しない。
  const paper=()=>inkTexture||(inkTexture=whiteBinInk())
  return {
    update(p){
      g.visible=Math.hypot(p.x-229,p.z-225,p.y)<104
      const dx=p.x-162,dz=p.z+279
      const near=dx*dx+dz*dz+p.y*p.y<104*104
      if(near&&!white44)white44=makeWhiteBins(scene,light,paper())
      const north=(p.x+29.86)**2+(p.z+333.1)**2+p.y*p.y<95*95
      if(north&&!northBins)northBins=makeWhiteBins(scene,light,paper(),true)
      if(northBins)northBins.visible=north
      if(white44)white44.visible=near
    },
    block(x,z){
      if(deck44Blocked(x,z)||northBinsBlocked(x,z))return true
      if(Math.abs(x-229)>7||Math.abs(z-225)>7)return false
      const u=Math.cos(turn),v=Math.sin(turn)
      const l=(x-X)*u+(z-Z)*v,r=(z-Z)*u-(x-X)*v
      return spans.some(p=>{
        const a=l-p.x,b=r-p.z
        return Math.abs(a*p.c-b*p.s)<p.d*.5+.19&&Math.abs(a*p.s+b*p.c)<p.w*.5+.18
      })
    }
  }
}

function whiteBinInk(){const t=new T.CanvasTexture(whiteBinPrint());t.anisotropy=4;fixedPrint(t);return t}

// リング44番の白い回収箱。会期映像 xDMGTCfOWek 1544.60〜1548.36 と協会 RL-mid69-2。
// 白い扉の背は無地。端の金属箱は背側にも帯がある。76番の再生材の箱とは投入口・図記号・並びが違う。
function whiteBinPrint(){
  const page=document.createElement('canvas')
  page.width=1536;page.height=984
  const c=page.getContext('2d',{alpha:false}),dark='#16181c',paper='#fff'
  c.fillStyle=paper;c.fillRect(0,0,1536,984)
  const captions=[
    ['生ごみ・食品廃棄物','Raw trash・Food waste'],['燃やすごみ','Combustible waste'],
    ['燃やさないごみ','Non-combustible waste'],['紙ごみ','Paper'],
    ['プラスチック','Plastics'],['かん','Cans'],['びん','Bottles'],['飲み残し','Leftover drinks'],
    ['ペットボトルキャップ','Plastic bottle caps'],['ペットボトル','Plastic bottles']
  ]
  c.lineJoin='round';c.lineCap='round';c.textAlign='center'
  const fill=(d,col=dark)=>{c.fillStyle=col;c.fill(new Path2D(d))}
  const line=(d,w=5,col=dark)=>{c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(d))}
  const oval=(x,y,w,h,r=0,col=dark)=>{
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fill()
  }
  const text=(val,y,size,weight,max)=>{
    c.font=weight+' '+size+'px "Hiragino Sans","Noto Sans JP",sans-serif'
    c.fillStyle=dark;c.fillText(val,0,y,max)
  }
  for(const [i,[ja,en]] of captions.entries()){
    c.save()
    c.translate(192+i%4*384,92+Math.floor(i/4)*296)
    if(i===0){
      fill('M0 -45C-10 -62 -51 -61 -48 -19L-31 -26L-20 -20Q-6 -26 0 -21Q16 -24 33 -21L44 -16C52 -46 30 -65 0 -45')
      line('M2 -44Q-1 -65 12 -75M-19 -22Q-5 6 -24 34M20 -21Q8 9 28 34',6)
      fill('M-32 20Q-16 46 -2 27Q8 40 21 27L33 21Q33 54 0 50Q-32 57 -32 20')
      line('M-10 -32Q-18 -38 -28 -35',4,paper)
    }else if(i===1||i===2){
      c.save();if(i===2)c.scale(.85,.85)
      fill('M5 -60C24 -28 2 -14 22 -4Q29 -11 29 -27C62 19 30 52 0 52Q-50 46 -35 -18L-22 -2Q-31 -27 5 -60')
      fill('M4 -10C9 13 25 25 7 39C-21 46 -17 17 4 -10',paper)
      c.restore()
      if(i===2){
        c.lineWidth=10;c.strokeStyle=dark;c.beginPath();c.arc(0,0,63,0,Math.PI*2);c.stroke()
        line('M-41 -41L41 41',18,paper);line('M-45 -45L45 45',10)
      }
    }else if(i===3){
      fill('M-30 -48L16 -66V-48Z')
      line('M-30 -48H35V31H-4V7H-30Z M-17 -34H23V-8H-17Z M-4 5H23 M5 16H23',6)
      line('M-39 11L-28 5L-18 12L-12 26L-4 34L-21 49L-44 40L-48 24Z M-33 23L-23 29L-22 40',5)
    }else if(i===4){
      line('M4 6V-49H15V-34H32V-49H45V23H23 M-39 9V-9L-30 -20V-29H-13V-20L-6 -11V9M-39 39V51H-6V39',4)
      fill('M-45 4H24V41H-45Z',paper)
      line('M-45 4H24V41H-45Z',5)
    }else if(i===5){
      fill('M-22 -34V36C-20 59 22 55 22 30V-38Z')
      oval(0,-34,24,19,-.49);oval(0,-34,20,15,-.49,paper);oval(0,-34,11,6,-.49)
    }else if(i===6){
      fill('M-8 -56H8V-20L19 -3V48H-19V-3L-8 -20Z')
    }else if(i===7){
      line('M-28 4L-8 -57L34 -38L-6 18Z',6)
      fill('M-31 14C-39 25 -39 34 -31 34C-24 34 -24 25 -31 14')
      oval(0,47,41,9)
    }else if(i===8){
      c.save();c.rotate(.35);oval(0,-42,25,20)
      for(let j=-2;j<=2;j++)line('M'+j*10+' '+(-17-1.3*j*j)+'v16',6)
      c.restore();line('M-15 14H15M-15 22H15M-14 29L-30 46M14 29L30 46',5)
    }else{
      line('M-9 -40V-22L-22 -8V49H22V-8L9 -22V-40Z',6)
      fill('M-12 -59H12V-45H-12Z')
    }
    text(ja,118,31,700,350)
    text(en,147,17,560,342)
    c.restore()
  }
  // 右端の金属箱は上下の開口と青・赤の帯が見える。細字と二次元コードの内容は未確定。
  c.save();c.translate(1152,742)
  c.fillStyle='#a4acb0';c.fillRect(-368,-146,736,292)
  c.scale(.91,1)
  fill('M-212 -106L74 -111L314 31V132H36Z','#a93447')
  oval(-16,0,285,130,0,'#f1f2ef')
  c.beginPath();c.ellipse(-16,0,279,125,0,0,Math.PI*2);c.clip()
  fill('M-340 -160L204 -160L341 -13L-340 5Z','#21416a')
  fill('M-274 -56L-44 -145L275 -42L-300 -27Z','#53b5d0')
  oval(-190,31,54,31,0,'#292c34');c.restore()
  // 1546.9秒の投入口脇の掲示。撮影された濃淡だけを縮小して使い、未確認の遷移先は生成しない。
  const ink=atob('REZEMzIyMzQ0VDNCM0NENERVZTWU7d3N3d3d3N3u79/e7e3t3d7uXJXu7v7u7v7v7u/+7/7v7u7u7v5ale7u7qzc7u7u7u7u7u7u7u7u7mqE7e7u3d3e3e3u7u7u7t3u7u7uW4Tt7t7Ky93t7d3u7u7u3u7u7u5bhe3u7szc7u7u7u7u7u7u7u7u7lqE7u7u7//u7v/v7+//7//v7u7uWoTu7u7u7u7u7u7u3t7t3f7v7v5ahO7u7u69zNuKuquZq7iL/O7u/lqE7u7u7u2+mKq7qZqrupr97u7uWoTu/u7vjczbzMzLu7zcqv7/7u9ahO3u7u7u/v/u/+7v/v7u///u72qF7e7+7u7u7/7u/+7u/v7u/u/vanTu7++ru7usyqy7qpu6q7nt/+9qhP7/36qZiKuqnJnLnJqpqev/72mF7u7u3t3d7u3u7u7u7u7e7u7vaoXu7v7/7v7//v///+///+/u7u9ahe7u7u7ui4na7t7rnJnp7u7u7lql7u7u7u6qqshrl9ubvOru7u7uWsfu7u7u7ruly75pmruX2+7u7u5q6O7u7u7uq4O6nFaoqnTa7u7u7lrs7u7u7u6rusyamLjLy9ru7u7uWe7u7u7u7nh3qqmpq3po2O7u7u5Z7u7u7u7uzezMu8i83Ozt7u7u7lnu7u7u7u5a28q8hstpy9zu7u7vaO7u7u7u7jfsqonIu4aHye7u7u5Z7u7u7u7uZ+3dWMmIubrd7u7u7lju7u7u7u6onelsZam53tru7u7uWO7u7u7u7rxYqYdpqZe92P7v7t5o7u7u7u7uurqLqGy3najs/+/u7nru7u7u7u6qqqq4rIZo1+z/7//v3u7u7u7u3szLzKa7Z8va2////+//7u7u7u7eaIm5u6mr3dzc////7//u7u7u7u7KyttrtmmZ6+3//////+7u7u7u3omEy2qWmaqq6v//////7u7u7u7eq5WpuZu5m6nq///////u7u7u7u6qrKq4i5qGyu3//////+7u7u7u7oqY2s+8u+zu7f//////7u7u7u7u7v7u7u/v7u7u///////u7u7u7u7+3t3d7d3d7v7//////+7u7u7u7u7e7e7d3e7u/v//////7u7u7u7u/u7u7+7u7+7+///////u7u7u7u7u7u7u7v7/7v///////+7u7t7NzNzd7e7u/v//////////7u7u3t3d7t7u7u7u7u7////////u7u7uzbzc3dzd3d3t7v7//////+7u7u7d3e3e7e7u7u7u////////7u7u3szMzM3c7e7u7v7////////u7u7e3e3u7e3u7u7u7/7//////+7u7t7MzMzM3O3u7u7u7v//////7u7u3t3u3t3t7u7u7u7u///////u7u7ezMzc3d3u7u7u7v/v/+///+7u7t3d3d3e3e3u7u3u7u/u7/7+7u7d3s3d3d3d3d3d3e7u7u/+/+7u7u7d3dzd3d3d3d3d7u7u7u7u3e7u7t7c3d3d3d3d3d3u7u7u7u/N7u7u3c3c3d3c3d3d3e3d3e7u773u7u7ezdzd3N3d3d3d7e7d7u7vvNzu7t3MzMzMzN3dzd3d7u7u7u+8le3e3bzM3d3d3d3d3d3t7u7u7rx07t7Nu8vMzMzt7u7u7u7u7u7uvHTt7t3M3M3d3e3u7u7u7u7u7u68dO3u7u7u7u7u7t7t3t3d3e3u7rx07e7u7u7u7u7u7u7u7u7u7u7eu4Tu7u7u7u7u7u7u7u7e7e7e3d27Y6qZqZmamamZqbrMy8zMzMy8zLszMzMzMzMzMzMyh5iImZmZmZmaqg=='),slip=c.createImageData(40,68)
  for(let i=0;i<40*68;i++){
    const g=(ink.charCodeAt(i>>1)>>(i%2*4)&15)*17
    slip.data.set([g,g,g,255],4*i)
  }
  c.putImageData(slip,320,906)
  return page
}

// 各扉の幅。飲み残しとキャップの2個は幅が狭い。奥行方向の座標は扉の面を0とする。
const deck44Widths=[.628,.628,.628,.628,.628,.628,.346,.346,.628,.445]
const deck44Length=deck44Widths.reduce((a,b)=>a+b,0)
const deck44Axis=[-.85798808,-.51366959]
const deck44Origin=[164.865,-278.033]
function deck44Blocked(x,z){
  const dx=x-deck44Origin[0],dz=z-deck44Origin[1]
  if(Math.abs(dx)>6||Math.abs(dz)>4)return false
  const [c,s]=deck44Axis,u=c*dx+s*dz,v=c*dz-s*dx
  const a=Math.max(-u,u-deck44Length,0),b=Math.max(v,-.471-v,0)
  return a*a+b*b<.19*.19
}
// RL-out32。700-3と700-4の右端は同じ2台。中央の柱に隠れる分別順は同型から推定。
const northAxis=[-.1023,-.99475],northOrigin=[-29.40,-330.53]
const northSet=[[-1,.35],[9,.419],[8,.593],[7,.295],[5,.598],[4,.598],[3,.598],[2,.598],[1,.61],[1,.61]]
const northLength=northSet.reduce((n,t)=>n+t[1],0)
function northBinsBlocked(x,z){
  const dx=x-northOrigin[0],dz=z-northOrigin[1]
  if(Math.abs(dx)>2||Math.abs(dz)>6)return false
  const [c,s]=northAxis,u=c*dx+s*dz,v=c*dz-s*dx
  return Math.max(0,-u,u-northLength)**2+Math.max(0,v,-.469-v)**2<.20**2
}
function makeWhiteBins(scene,light,ink,north=false){
  const axis=north?northAxis:deck44Axis,origin=north?northOrigin:deck44Origin,len=north?northLength:deck44Length
  const group=new T.Group()
  group.name=north?'北の飲食店前・木格子脇の分別箱':'44番柱・白い九分別と端の金属箱'
  group.position.set(origin[0],0,origin[1])
  group.rotation.y=-Math.atan2(axis[1],axis[0])
  const pos=[],col=[],ix=[],art=[],uv=[],tri=[]
  const white=0xe8ebed,steel=0x8f9495,frame=0xb6bec1,shadow=0x555d63,deep=0x31363a
  function polygon(points,color){
    const i=pos.length/3
    for(const p of points){pos.push(...p);col.push(color>>16,(color>>8)&255,color&255)}
    for(let j=2;j<points.length;j++)ix.push(i,i+j-1,i+j)
  }
  function panel(x,y,z,w,h,id){
    const u=id===10?770:384*(id%4)+3,v=id===10?596:296*Math.floor(id/4)+2
    const i=art.length/3
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      art.push(x+w*(a-.5),y+h*(b-.5),z)
      uv.push((u+a*(id===10?761:378))/1536,1-(v+(1-b)*292)/984)
    }
    tri.push(i,i+1,i+2,i+2,i+3,i)
  }
  function shell(left,right,bottom,top,back,front,col,lean=0){
    const a=[left,bottom,front],b=[right,bottom,front],c=[right,top,front-lean],d=[left,top,front-lean]
    const e=[left,bottom,back],f=[right,bottom,back],g=[right,top,back],h=[left,top,back]
    polygon([a,b,c,d],col);polygon([e,a,d,h],col);polygon([b,f,g,c],col)
    polygon([f,e,h,g],col);polygon([d,c,g,h],col)
  }
  function circle(cx,cy,r,n=16){
    return Array.from({length:n},(_,i)=>new T.Vector2(cx+r*Math.cos(i*2*Math.PI/n),cy+r*Math.sin(i*2*Math.PI/n)))
  }
  function roundRect(cx,cy,w,h,r){
    const p=[]
    for(let i=0;i<4;i++){
      const u=cx+(i===0||i===3?1:-1)*(w*.5-r),v=cy+(i<2?1:-1)*(h*.5-r)
      for(let j=0;j<5;j++){
        const a=(i+j*.25)*Math.PI/2
        p.push(new T.Vector2(u+r*Math.cos(a),v+r*Math.sin(a)))
      }
    }
    return p
  }
  const rectangle=(a,b,c,d)=>[new T.Vector2(a,c),new T.Vector2(b,c),new T.Vector2(b,d),new T.Vector2(a,d)]
  const lid=(p,d=0)=>[p.x,p.y,-.14*(p.y-.89)+d]
  function perforated(outer,holes,color,offset=0){
    const xyz=outer.concat(...holes).map(p=>lid(p,offset))
    for(const t of T.ShapeUtils.triangulateShape(outer,holes))polygon(t.map(k=>xyz[k]),color)
  }
  function recess(ring,offset=0,depth=.085,mouth=steel,inside=deep){
    const back=ring.map(p=>lid(p,offset-depth))
    ring.forEach((p,i)=>{
      const k=(i+1)%ring.length
      polygon([lid(p,offset),lid(ring[k],offset),back[k],back[i]],mouth)
    })
    polygon(back,inside)
  }
  function roundLock(x,y){
    const ring=circle(x,y,.024,12),outer=ring.map(p=>[p.x,p.y,.016])
    ring.forEach((p,i)=>{
      const k=(i+1)%ring.length
      polygon([[p.x,p.y,0],[ring[k].x,ring[k].y,0],outer[k],outer[i]],0x737b80)
    })
    polygon(outer,0xcdd0d0)
    polygon(circle(x,y,.015,12).map(p=>[p.x,p.y,.017]),0x515557)
    polygon(rectangle(x-.002,x+.002,y-.009,y+.009).map(p=>[p.x,p.y,.018]),0x14161b)
  }
  let at=0
  for(const [i,w] of north?northSet:deck44Widths.entries()){
    const gap=north?.009:.0019,a=at+gap,b=at+w-gap,x=at+w*.5
    at+=w
    if(i<0){
      shell(a,b,.01,.824,-.42,-.011,0x343643)
      shell(a-.007,b+.007,.826,.88,-.429,0,0x171821)
      shell(a+.04,b-.04,.658,.765,-.014,0,0x10121d)
      continue
    }
    if(i===9){
      shell(a,b,.016,1.05,-.457,-.055,steel)
      shell(a,b,.016,1.035,-.075,-.044,0x45494c)
      for(const s of [-1,1]){
        const u=x+s*(w*.5-.035)
        shell(u-.032,u+.032,.013,1.045,-.08,-.01,0xaeb4b6)
      }
      shell(a,b,.011,.144,-.086,-.009,steel)
      const left=[a,1.05,-.01],center=[x,1.163,-.01],right=[b,1.05,-.01]
      polygon([left,right,center],frame)
      for(const [u,v] of [[left,center],[center,right]])polygon([u,v,[v[0],v[1],-.46],[u[0],u[1],-.46]],steel)
      panel(x,.836,.001,.421,.39,10)
      polygon([[b,1.05,-.46],[a,1.05,-.46],[x,1.163,-.46]],frame)
      panel(x,.836,-.4606,-.421,.39,10)
      continue
    }
    shell(a,b,.003,.042,-.452,-.024,0x8b9091)
    if(north)shell(a-.009,b+.009,.015,1.121,-.433,-.141,0x212831)
    shell(a,b,.042,.886,-.469,0,north?0xa2a6b9:white)
    shell(a+.001,b-.001,.886,.894,-.458,-.008,0x545960)
    shell(a,b,.894,1.162,-.469,-.229,white)
    const lower=.894,upper=1.162
    for(const [u,s] of [[a,-1],[b,1]]){
      const ps=[[u,lower,-.231],[u,lower,-.00056],[u,upper,-.03808],[u,upper,-.231]]
      polygon(s===1?ps.reverse():ps,white)
    }
    polygon([[a,upper,-.03808],[b,upper,-.03808],[b,upper,-.231],[a,upper,-.231]],white)
    const outline=rectangle(a,b,lower,upper)
    const cover=north?0x41404d:white
    if(i===6){
      // 飲み残し用は受け皿まで開き、底に円形の排水口がある。
      const inlet=rectangle(a+.025,b-.025,.911,1.14)
      perforated(outline,[inlet],cover)
      recess(inlet,0,.193,0xd2d6d6,0x959c9e)
      polygon([[a+.026,.915,-.002],[b-.026,.915,-.002],[b-.026,.919,-.192],[a+.026,.919,-.192]],0xb6bcbb)
      polygon(circle(x,-.105,.072).map(p=>[p.x,.923,p.y]).reverse(),0x5e6463)
    }else if(i===5||i===7){
      const wide=i===5
      const inlet=roundRect(x,1.021,wide?.325:.256,wide?.187:.104,wide?.021:.008)
      const mouths=wide?[-.075,.075].map(dx=>circle(x+dx,1.021,.05)):[-.08,0,.08].map(dx=>circle(x+dx,1.021,.029))
      perforated(outline,[inlet],cover)
      perforated(inlet,mouths,wide?frame:0x767c7f)
      for(const r of mouths)recess(r,0,.092,shadow,0x202226)
    }else{
      const inner=roundRect(x,1.025,.262,.145,.021),border=roundRect(x,1.025,.301,.18,.036)
      if(north){
        const rim=roundRect(x,1.027,w-.053,.248,.046)
        perforated(outline,[rim],0xb9bdc8)
        perforated(rim,[border],cover)
      }else perforated(outline,[border],cover)
      perforated(border,[inner],north?0x222430:frame)
      recess(inner,0,.086,north?0x272737:0x7b8184,north&&i===1?0x9d6c5c:north?0x171523:0x45484b)
      if(!north&&[0,2,4,8].includes(i)){
        const j=art.length/3
        for(const p of rectangle(x+.162,x+.249,.945,1.111))art.push(...lid(p,.002))
        for(const [u,v]of [[0,1],[1,1],[1,0],[0,0]])uv.push((320.5+39*u)/1536,1-(906.5+67*v)/984)
        tri.push(j,j+1,j+2,j+2,j+3,j)
      }
    }
    roundLock(a+.046,.467)
    if(north&&i===5)shell(a+.012,a+.095,.584,.78,-.002,.0012,0xe4bf56)
    if(north&&at===len){
      shell(x+.144,x+.242,.578,.746,-.002,.0018,0xfbf9ef)
      shell(x+.157,x+.225,.678,.697,.002,.0022,0x6b6660)
    }
    if(i===5){panel(x-.125,.622,.0016,.175,.216,5);panel(x+.125,.622,.0016,.175,.216,6)}
    else panel(x,.622,.0016,north?.228:.258,north?.242:.216,i+(i>5?1:0))
    if(i===0){
      for(const y of [.256,.752])for(const v of [-.094,-.376]){
        polygon(circle(v,y,.009,8).map(p=>[a-.001,p.y,p.x]),0x93999e)
      }
    }
  }
  // 印刷と地の白を同じ受光面にまとめる。個々の図記号に白い四角い継ぎ目を残さない。
  const geom=new T.BufferGeometry()
  const n=pos.length/3
  const st=new Float32Array((n+art.length/3)*2)
  for(let i=0;i<n;i++){st[2*i]=.46;st[2*i+1]=.119}
  st.set(uv,n*2)
  for(let i=0;i<art.length/3;i++)col.push(232,235,237)
  geom.setAttribute('position',new T.Float32BufferAttribute(pos.concat(art),3))
  geom.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
  geom.setAttribute('uv',new T.BufferAttribute(st,2))
  geom.setIndex(ix.concat(tri.map(k=>k+n)))
  geom.computeVertexNormals()
  const material=light.material(10,ink,[1.22,1.177,1.143],true)
  const body=new T.Mesh(geom,material)
  body.name=north?'北店・分別箱の投入口、鍵と表示':'白い九分別・傾斜した投入口、鍵と表示'
  if(north)body.scale.y=.933
  group.add(body)
  const ao=contacts(group)
  ao(len*.5,-.231,len,.46,.46,0,.003,.225)
  ao.add()
  scene.add(group)
  return group
}
