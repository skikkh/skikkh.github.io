// 手動便の停車順。協会9月会場図と Osaka Metro の運行案内。
// 運行実績のない時刻へ実車を常駐させない。乗降場で選択した便だけを実演する。
import * as T from './lib/three.module.min.js'
import {stationBusLine} from './bus-east-road.js'
import {at as stationPoint} from './bus-east-parts.js'
import {westBusSection} from './yumeshima-road.js'
import {edges} from './outer-line.js'
import {contacts} from './contacts.js'
import {batch} from './scenery.js'
export const codes=['A11','A12','A13','B46-5','B0-4','A15']
const names=['West Gate North Terminal','West Gate South','Ring East','East Gate South','East Gate North','Ring West Terminal']
export function departures(hour,from){
  if(!(hour>=9&&hour<=21.25))return []
  const routes=hour<11.5?[[0,1,2,3],[3,0]]:[[0,1,2,3,4,5],[5,3,0]]
  return routes.flatMap((run,direction)=>{
    const i=run.indexOf(from)
    return i<0?[]:run.slice(i+1).map((to,k)=>({direction,to,via:run.slice(i+1,i+k+1)}))
  })
}
// 歩道端からの離隔。各標柱の座標は既存の地図に残す。①は白枠、②④は縁石、③は上屋脇の白枠、⑤は駅裏、⑥は膜の柱列を基準にする。
function at(x,z,a,u,v,turn=0){
  return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),a+turn]
}
export const bays=[
  at(-600.133,-501.829,.588,-8.9,-2.59,Math.PI),
  at(-420,-110,2.10,-1.3,2.07),
  at(275.75,271.1,-.218,0,0),
  at(481.875,52.378,-.154,16.6,13.18),
  at(467.789,-239.886,.24825,-10.1,-2.03,Math.PI),
  at(-259,-307,.588,6.64,-8.6,Math.PI/2)
]
// 小型ダブルドア車。進行方向を +x、乗降側を -z とし、車体外板上の u は鼻先からの距離。
// F8 series4-Mini Bus の三面図と六停留所06・07・10・14・18・29。大型74-5147の軸配置は使わない。
const axle=[.95,5.75],radius=.372
// 車内の枠を外板と同じ縮尺で投影する。車体の前は +X、乗降側は -Z。
// 壁の中の段差、右の非常口、高い後端窓を一律の帯で抜かない。
function sidePanes(windows,each){
  for(const {side,x:[lo,hi],lower,upper} of windows){
    each(side,lo,hi,lower[0],lower[1],.045)
    if(upper){
      const c=(lo+hi)/2+.020
      each(side,lo+.075,c-.011,upper[0],upper[1],.018)
      each(side,c+.011,hi-.055,upper[0],upper[1],.018)
    }
  }
}
// 外側からのみ見えるスモークと紫から緑の帯。車内や夜景の色に乗算し、自発光はさせない。
// 04-7521右面と04-7523左面を参照。扉にも同じ外向きの面を付け、動くガラスを固定側に残さない。
function outerGlass(root,windows){
  const sheet=document.createElement('canvas')
  sheet.width=512;sheet.height=160
  const c=sheet.getContext('2d')
  c.scale(.5,.5)
  const base=c.createLinearGradient(0,0,1024,0)
  for(const [x,k] of [[0,'#bbcbd0'],[.20,'#99acb4'],[.44,'#7d8d9a'],[.68,'#6e7984'],[1,'#5d6975']])base.addColorStop(x,k)
  c.fillStyle=base;c.fillRect(0,0,1024,320)
  const band=c.createLinearGradient(395,277,706,52)
  for(const [x,k] of [[0,'#756da1'],[.30,'#697aa1'],[.60,'#76a975'],[1,'#95cb6b']])band.addColorStop(x,k)
  c.fillStyle=band;c.beginPath();c.moveTo(395,277);c.lineTo(568,52);c.lineTo(706,52);c.lineTo(543,277);c.closePath();c.fill()
  const tex=new T.CanvasTexture(sheet)
  tex.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map:tex,blending:T.MultiplyBlending,premultipliedAlpha:true,transparent:true,depthWrite:false,side:T.FrontSide,fog:false,toneMapped:false})
  const surface=(parent,name,emit)=>{
    const p=[],uv=[],ix=[]
    function quad(side,x0,x1,y0,y1,z,origin=0,height=0){
      const j=p.length/3
      for(const [x,y] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]]){
        p.push(x-origin,y-height,side*z(y))
        uv.push((3.495-x)/6.99,1-(3.1-y)*470/3.1/320)
      }
      if(side>0)ix.push(j,j+1,j+2,j,j+2,j+3)
      else ix.push(j,j+2,j+1,j,j+3,j+2)
    }
    emit(quad)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ix);g.computeVertexNormals()
    const glass=new T.Mesh(g,mat)
    glass.name=name;parent.add(glass)
  }
  // 外板よりわずかに内側に置き、塗装済みの枠やステッカーには色を重ねない。
  const width=y=>1.048-(y-1.63)*(y<1.63?.0015/.45:.010/.80)
  surface(root,'固定側窓の外面',quad=>sidePanes(windows,(s,l,r,b,t)=>{
    const left=Math.max(l,-3.15)
    if(b<1.63&&t>1.63){quad(s,left,r,b,1.63,width);quad(s,left,r,1.63,t,width)}
    else quad(s,left,r,b,t,width)
  }))
  for(const [i,name] of ['前扉','中扉'].entries()){
    const {xmin,xmax,bottom,top}=cabinLayout.portals[i]
    surface(root.getObjectByName(name),name+'の外面',quad=>
      quad(-1,xmin+.035,xmax-.035,1.2,2.53,()=>.019,(xmin+xmax)/2,(bottom+top)/2))
  }
}
function finish(cabin){
  const framed=!!cabin?.windows?.length
  const paper=document.createElement('canvas')
  paper.width=1408;paper.height=1024
  const c=paper.getContext('2d')
  const rect=(x,y,w,h,k,r=0)=>{
    c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  const fill=(k,...xy)=>{
    c.fillStyle=k;c.beginPath();c.moveTo(xy[0],xy[1])
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
    c.closePath();c.fill()
  }
  const fade=(x,y,w,h,...colors)=>{
    const g=c.createLinearGradient(x,y,x+w,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  const ink='#10151b',dark='#080c10',silver='#d0d3d8',white='#eff0ee'
  const paint=fade(0,0,0,450,'#f6f6f2','#bbc2cf','#d1d6db','#f2f1ef','#9199a3')
  const letters=(t,x,y,h,k=white)=>{
    c.font='600 '+h+'px sans-serif';c.fillStyle=k;c.textAlign='center';c.fillText(t,x,y)
  }
  const glass=(x,y,w,h,r=4)=>{
    rect(x,y,w,h,fade(x,y,0,h,'#11191e','#35424d','#2e3a44','#151f26','#0d121a'),r)
    c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip()
    fill('#d5ecf914',x,y+h*.12,x+w,y+h*.02,x+w,y+h*.48,x,y+h*.63)
    rect(x+2,y+1,w-4,1.4,'#8195a5')
    rect(x,y+h*.67,w,2,'#0a101882')
    c.restore()
  }
  // 腰板は小型車に見える赤、青、淡灰の色面の位置。原画がないシンボル、マスコット、社番を描き足さない。
  for(const left of [true,false]){
    c.save();c.translate(left?0:1024,left?0:492);if(!left)c.scale(-1,1)
    rect(0,0,1024,470,paint)
    rect(0,0,1024,18,'#202936')
    rect(0,18,1024,3,'#555d68');rect(0,38,1024,2,ink)
    rect(21,40,987,253,dark,28)
    glass(31,50,959,231,23)
    if(!framed)for(const u of [1.44,2.51,3.86,4.88,6.12]){
      rect(u*146.5,45,4,243,ink)
      rect(u*146.5-1,48,1,241,'#788389')
    }
    if(!framed)for(const x of [90,423,750]){
      rect(x,86,107,54,'#0e141a',5)
      glass(x+3,89,101,48)
      rect(x+52,89,4,49,'#101719')
    }
    rect(35,53,575,17,'#574e9b',8)
    fill(fade(411,225,632,248,'#554590','#316b76','#66a557','#77c14e'),395,277,568,52,706,52,543,277)
    rect(568,52,418,20,'#5db65c',6)
    if(framed){
      // ここは右面のみ既に左右反転している。左と同じく前端からの距離で描く。
      const u=x=>(3.495-x)*1024/6.99,v=y=>(3.10-y)*470/3.10
      sidePanes(cabin.windows,(side,x0,x1,y0,y1,r)=>{
        if(side!==(left?-1:1))return
        const a=u(x1),b=v(y1),w=u(x0)-a,h=v(y0)-b
        rect(a-2,b-2,w+4,h+4,ink,r*149+2)
        c.save();c.beginPath();c.roundRect(a,b,w,h,r*149);c.clip()
        c.clearRect(a-1,b-1,w+2,h+2);c.restore()
      })
    }
    rect(49,283,935,9,ink)
    rect(0,401,1024,9,'#22262a')
    rect(0,433,1024,22,'#7e8990')
    rect(0,443,1024,20,'#11171f')
    c.save();c.beginPath();c.rect(370,292,626,109);c.clip()
    // 右面は白い前半と後車軸の前後の連続した色面、左面は中央の乗降扉をまたぐ。
    const colors=['#e11e38','#0083c5','#b5c9d4']
    const fields=left?
      [[403,360,27,60,1],[448,348,23,49,0],[491,313,28,30,1],[510,349,38,29,0],[551,392,38,25,1],[583,312,27,38,1],[624,347,27,29,0],[665,385,28,20,1],[703,320,23,37,0],[748,349,19,29,1],[801,384,49,44,0],[842,369,29,38,1],[875,312,24,26,0],[939,326,35,25,0],[985,385,41,28,1]]:
      [[398,321,36,21,0],[462,379,44,29,1],[508,303,47,29,0],[549,354,19,28,2],[572,384,34,24,1],[628,304,20,36,0],[694,317,35,24,1],[718,363,25,34,0],[795,320,53,41,1],[821,392,39,53,0],[906,325,38,28,0],[953,383,46,36,1]]
    for(const [x,y,w,h,k] of fields){
      c.fillStyle=colors[k];c.beginPath();c.ellipse(x,y,w,h,.43,0,Math.PI*2);c.fill()
    }
    c.restore()
    for(const x of [371,566,708,917]){
      rect(x,292,1.6,109,'#292e37')
      rect(x+1.6,292,1.3,109,'#fbfeff59')
    }
    if(left){
      // 三面図の1.46〜2.51mと3.89〜4.89mの2か所。後ろの乗車扉は腰板にも色が連続する。
      for(const [u,w] of [[1.46,1.05],[3.89,1]]){
        const x=u*146.5,b=w*146.5
        rect(x,78,b,350,ink,6)
        glass(x+8,88,b-16,194)
        if(u<2){
          // 04-7534の閉扉と75-31の開扉。白い腰板と上の出口表示は前扉と一緒に動く。
          rect(x+7,288,b-14,113,paint)
          rect(x+15,243,54,29,white,3)
          rect(x+16,244,52,27,dark,3)
          rect(x+18,246,22,22,'#bb1432',11)
          rect(x+19,255,20,4,white)
          letters('出口',x+54,256,11)
          letters('EXIT',x+54,267,8)
          // 04-7523、2:48.21。出口右のベビーカー・車いすの順、丸い黒の開閉部。
          rect(x+70,243,26,27,'#465aab',1)
          rect(x+97,243,26,27,'#465aab',1)
          rect(x+86,245,4,4,white,2)
          fill(white,x+86,250,x+89,250,x+94,267,x+91,267,x+88,258,x+87,267,x+84,267,x+85,256,x+81,256,x+81,254,x+84,254)
          fill(white,x+73,257,x+83,257,x+81,263,x+76,263)
          rect(x+76,264,3,3,white,1.5)
          rect(x+80,264,3,3,white,1.5)
          rect(x+105,245,5,5,white,2.5)
          fill(white,x+106,251,x+109,251,x+109,253,x+114,253,x+114,255,x+109,255,x+109,257,x+116,257,x+119,263,x+121,262,x+121,265,x+117,266,x+114,260,x+106,260)
          c.beginPath();c.arc(x+107,261,6,.08,4.3);c.strokeStyle=white;c.lineWidth=2;c.stroke()
          rect(x+b-23,296,11,11,dark,6)
        }
        if(u>3){
          c.save();c.beginPath();c.rect(x+7,85,b-14,197);c.clip()
          fill('#68a55c',x,83,x+b,83,x,278);c.restore()
          rect(x+7,293,b-14,104,'#dadbdd')
          fill('#0083c5',x+7,320,x+44,299,x+72,351,x+b-8,344,x+b-8,394,x+7,394)
          rect(x+66,304,52,49,'#e11e38',22)
        }
        rect(x+3,407,b-6,11,silver)
        rect(x+8,239,6,15,'#778187',3)
        rect(x+b-14,239,6,15,'#778187',3)
      }
      rect(511,246,53,29,white,3)
      rect(512,247,51,27,'#77af4b',3)
      fill(white,514,259,521,251,528,259,524,259,524,269,519,269,519,259)
      letters('入口',545,260,13)
      letters('ENTRANCE',545,270,6)
      rect(536,297,10,10,'#3b78b5',5)
      rect(537,298,8,8,'#82dfe9',4)
      rect(544,309,9,9,'#6b9b29',5)
      rect(437,93,128,52,ink,3)
      rect(443,98,116,41,'#2b3436',2)
    }
    for(const x of [94,477,903]){
      rect(x,34,26,7,ink,3);rect(x+3,35,20,4,'#e89739',2)
    }
    for(const x of [85,379,522,935])rect(x,391,17,7,'#d27a23',3)
    if(!left){c.translate(1024,0);c.scale(-1,1)}
    letters('Electric Bus',left?917:132,277,left?16:22)
    letters('e Mover',left?792:248,246,15)
    c.restore()
  }
  // 正面の銀色の額、湾曲した白帯、背面の高い窓と低い黒の点検蓋。
  for(const front of [true,false]){
    c.save();c.translate(1032,front?0:512)
    rect(0,0,368,512,front?ink:paint)
    if(front){
      rect(0,0,368,82,paint)
      rect(0,67,368,445,dark)
      glass(4,126,360,212,17)
      rect(12,316,344,44,fade(0,316,0,44,'#12191f','#080a0e'),20)
      for(const u of [12,307])rect(u,100,49,43,'#284694',3)
      rect(9,60,350,4,dark)
      fill('#5c51ab',45,0,323,0,295,138,73,138)
      fill(paint,63,0,305,0,278,133,90,133)
      rect(94,75,180,47,ink,5)
      rect(99,79,170,38,'#313d3c',3)
      for(const x of [77,138,184,230,291])rect(x,47,12,4,'#343c45',2)
      c.strokeStyle='#ebebed';c.lineWidth=8;c.beginPath();c.moveTo(22,371);c.quadraticCurveTo(184,399,346,371);c.stroke()
      rect(82,401,204,15,'#12171d',7)
      rect(0,470,368,42,'#0c1217')
    }else{
      rect(0,0,368,43,'#343c48')
      rect(27,21,314,491,ink,38)
      rect(31,30,306,188,'#465660',33)
      glass(35,37,298,172,33)
      rect(96,48,176,52,'#262b2c',3)
      rect(44,227,280,168,dark,10)
      rect(48,231,272,159,'#161a1f',8)
      for(const x of [60,212])rect(x,338,96,6,silver)
      for(const x of [19,340])rect(x,118,9,279,'#6fb457',4)
      rect(109,13,150,6,'#a81f2c',3)
      for(const x of [44,279])rect(x,14,45,6,white,3)
      rect(54,44,35,32,'#344b96',2);rect(278,44,35,32,'#344b96',2)
    }
    rect(154,front?442:391,60,31,'#bbbcb3',2)
    c.restore()
  }
  if(cabin){
    // 接続されたときに限り外板の窓を抜く。会場の kind=10 と単体確認の両方でアルファ判定。
    const pane=(x,y,w,h)=>{c.save();c.beginPath();c.roundRect(x,y,w,h,5);c.clip();c.clearRect(x,y,w,h);c.restore()}
    pane(1050,144,330,170);pane(1078,616,276,90)
    if(framed){
      // 乗降扉の室内向きの面。外側の文字を逆向きに複写しない。
      // 元から空いている側面の下の余白にガラスと無地の縁だけを置く。
      rect(4,970,32,52,ink);rect(7,999,26,18,paint)
      pane(7,973,26,25)
    }else{
      const pillars=[40,209,370,564,718,895,982]
      for(let i=1;i<pillars.length;i++){
        const x=pillars[i-1]+5,w=pillars[i]-x-2
        pane(1024-x-w,492+91,w,148)
        if(i!==2&&i!==4)pane(x,91,w,148)
      }
    }
    pane(225,92,130,149);pane(581,96,122,180)
  }
  const tex=new T.CanvasTexture(paper);tex.anisotropy=4
  return tex
}
// 一体の曲面。上下の断面とタイヤハウスで形を変え、前後ガラスに丸みを残す。
function shell(framed=false){
  const pos=[],uv=[],indices=[]
  function strip(grid,skip,reverse=false){
    const first=indices.length
    let j=-1
    let prev
    for(const row of grid){
      j++
      const start=pos.length/3
      for(const [x,y,z,u,v] of row){pos.push(x,y,z);uv.push(u/1408,1-v/1024)}
      if(prev!=null)for(let i=1;i<row.length;i++)if(!skip?.(i,j))indices.push(prev+i-1,prev+i,start+i,start+i,start+i-1,prev+i-1)
      prev=start
    }
    // 外から見た面だけに塗装を出すため、前・右・屋根の巻き順をそろえる。
    if(framed&&reverse)for(let j=first;j<indices.length;j+=3){
      const k=indices[j+1];indices[j+1]=indices[j+2];indices[j+2]=k
    }
  }
  const section=[
    [.215,.968,.104,.125],[.28,1.006,.056,.082],[.29,1.012,.048,.076],[.455,1.043,.017,.028],[.73,1.0525,0,.009],
    [.87,1.0525,.001,0],[1.18,1.0525,.003,.005],[1.63,1.051,.016,.012],
    [2.43,1.041,.054,.023],[2.59,1.031,.067,.032],[2.718,1.023,.077,.039],[2.825,1.004,.102,.056],
    [2.932,.959,.154,.094],[3.012,.888,.246,.153],[3.057,.792,.362,.226],
    [3.078,.638,.507,.322],[3.086,.421,.562,.378]
  ]
  const ys=y=>(3.1-y)/3.1
  const shoulder=.32
  for(const front of [true,false]){
    const s=front?1:-1
    strip(section.map(([y,w,a,b])=>{
      const lead=front?a:b,h=front?1:-1
      return Array.from({length:33},(_,i)=>{
        const v=(i-16)/16,k=Math.abs(v),q=Math.max(0,(k-.75)*2*Math.PI)
        const z=Math.sign(v)*w*(Math.min(.75,k)+.25*Math.sin(q))
        const x=h*(3.495-lead-.049*Math.min(1,k/.75)**2-(shoulder-.049)*(1-Math.cos(q)))
        return [x,y,z,1216+s*z/w*184,(front?0:512)+512*ys(y)]
      })
    }),null,front)
  }
  for(const side of [-1,1]){
    const run=[0]
    for(const center of axle){
      for(let k=0;k<=20;k++)run.push(center-.452*Math.cos(k*Math.PI/20))
    }
    run.push(6.99)
    if(side<0)run.push(1.46,2.51,3.89,4.89)
    run.sort((a,b)=>a-b)
    strip(section.map(([level,w,a,b])=>run.map(u=>{
      const delta=Math.min(...axle.map(x=>Math.abs(x-u)))
      const lower=delta<=.45201?radius+Math.sqrt(Math.max(0,.452**2-delta**2)):.215
      const y=Math.max(level,lower),d=u===0?shoulder+a:u===6.99?6.99-shoulder-b:u
      return [3.495-d,y,side*(level<lower?1.045:w),(side<0?d:6.99-d)*1024/6.99,(side<0?0:492)+470*ys(y)]
    })),(i,j)=>{
      if(side>0)return false
      const x=3.495-(run[i-1]+run[i])/2,y=(section[j-1][0]+section[j][0])/2
      return cabinLayout.portals.some(p=>x>p.xmin&&x<p.xmax&&y>p.bottom&&y<p.top)
    },side>0)
  }
  strip([[-1],[1]].map(([s])=>[[-2.797,3.086,s*.421,1200,25],[2.613,3.086,s*.421,1201,25]]),null,true)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  return g
}
// 旋回対称のタイヤ断面、リム、ホイールナット。全輪を一度に描く。
function makeWheels(root,mat){
  const p=[],rgb=[],ix=[],tone=new T.Color()
  function lathe(profile,x=0,y=0,n=28){
    const base=p.length/3
    for(let i=0;i<profile.length;i++){
      const [r,z,k]=profile[i]
      tone.set(k).convertLinearToSRGB()
      for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n
        p.push(x+r*Math.cos(a),y+r*Math.sin(a),z);rgb.push(tone.r,tone.g,tone.b)
        const u=base+i*n+j,v=base+i*n+(j+1)%n
        if(i)ix.push(u-n,v-n,v,u-n,v,u)
      }
    }
  }
  lathe([[0,-.101,0x12151b],[.32,-.103,0x13151c],[.36,-.09,0x15191c],[radius,-.071,0x202129],
    [radius,.075,0x1c1e23],[.36,.095,0x15181e],[.318,.106,0x1d2025],[.258,.103,0x13161b],
    [.235,.094,0x18191f],[.219,.104,0xb2b4bc],[.207,.11,0xd5d7d9],[.191,.093,0x797e88],
    [.175,.066,0x3f454e],[.143,.084,0x929ba3],[.101,.095,0x7e858e],[.08,.12,0x4a4f55],[0,.12,0x222931]])
  for(let i=0;i<6;i++){
    let a=i*Math.PI/3
    lathe([[.014,.079,0x37373b],[.014,.106,0x777982],[.001,.108,0xc6c5bf]],.12*Math.cos(a),.12*Math.sin(a),6)
    a+=Math.PI/6
    lathe([[.023,.084,0x41464b],[.019,.089,0x10151a],[0,.089,0x0b0e16]],.162*Math.cos(a),.162*Math.sin(a),8)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(ix);geo.computeVertexNormals()
  const mesh=new T.InstancedMesh(geo,mat,4),o=new T.Object3D()
  mesh.name='前後輪';root.add(mesh)
  let prev,prevTurn
  return (s,turn=0)=>{
    if(prev===s&&prevTurn===turn)return
    prev=s;prevTurn=turn
    let i=0
    for(const u of axle)for(const side of [-1,1]){
      o.position.set(3.495-u,radius,.921*side)
      // 低速旋回時の前輪の内外差。前後軸の間隔4.80m。
      const steer=u===axle[0]?Math.atan2(4.8*turn,1-.921*side*turn):0
      o.rotation.set(0,(side>0?0:Math.PI)-steer,-s/radius*side,'YXZ')
      o.updateMatrix();mesh.setMatrixAt(i++,o.matrix)
    }
    mesh.instanceMatrix.needsUpdate=true
    if(!mesh.boundingSphere)mesh.computeBoundingSphere()
  }
}
// e Mover 小型2扉車。単位 m, rad, s。車体原点は路面、+X が進行、+Y が上、-Z が乗降側。
// 車内の実装は別ファイルに export function buildCabin({T,light,layout}) を用意。
// 車両を作る前に installMoverCabin(buildCabin) で接続。車内未登録時に代用の内装は生成しない。
export const cabinLayout=Object.freeze({
  length:6.99,width:2.105,height:3.10,floor:.310,axles:Object.freeze([2.545,-2.255]),
  portals:Object.freeze([
    Object.freeze({key:'front',xmin:.985,xmax:2.035,bottom:.28,top:2.59,z:-1.0525}),
    Object.freeze({key:'middle',xmin:-1.395,xmax:-.395,bottom:.28,top:2.59,z:-1.0525})
  ])
})
import {buildCabin} from './mover-cabin.js'
let cabinBuilder=null
installMoverCabin(buildCabin)
export function installMoverCabin(build){
  if(build!==null&&typeof build!=='function')throw new TypeError('車内の生成関数が必要です')
  cabinBuilder=build
}
function attachMoverCabin(root,T,light,build=cabinBuilder){
  if(!build)return null
  const result=build({T,light,layout:cabinLayout})
  if(!result?.group?.isObject3D)throw new TypeError('車内の group が必要です')
  root.add(result.group)
  // 任意の update に {front,middle,speed,station}。開度は 0..1、速度は m/s、停留所は 0..5、走行中 null。
  // 任意の eye と target は車体に固定した視点と注視点 [x,y,z]。視点が未登録なら外側から表示する。
  return result
}

// 万博の小型2扉車。リング東で両扉を開いた75-31と、04-7526の中扉を照合。
// 車外は -Z、車両後方は -X。両方とも外板と平行に後方へ移動する。
// 外への持出し量と滑り始めは取り合いからの推定。閉じるときは同じ軌道を逆にたどる。
function makeDoors(root,paint,cabin){
  // 夜の手動便で開扉中に点いた青い戸口灯。消灯の瞬間と灯具寸法は推定。
  const blue=new T.MeshBasicMaterial({color:0x70eaff,toneMapped:false})
  const movers=cabinLayout.portals.map((opening,index)=>{
    const {xmin,xmax,bottom,top,z}=opening
    const w=xmax-xmin,h=top-bottom,center=(xmin+xmax)/2
    const g=new T.BoxGeometry(w-.020,h-.009,.044)
    const {position,uv,normal}=g.attributes
    for(let i=0;i<position.count;i++){
      const x=center+position.getX(i),y=(top+bottom)/2+position.getY(i)
      if(cabin?.windows?.length&&normal.getZ(i)>.5){
        const u=20-position.getX(i)*30/(w-.020),v=996-position.getY(i)*50/(h-.009)
        uv.setXY(i,u/1408,1-v/1024)
      }else if(Math.abs(normal.getZ(i))>.5)uv.setXY(i,(3.495-x)*1024/6.99/1408,1-(3.1-y)*470/3.1/1024)
      else uv.setXY(i,1041/1408,1-95/1024)
    }
    const leaf=new T.Mesh(g,paint)
    leaf.name=index?'中扉':'前扉'
    const lamp=new T.Mesh(new T.BoxGeometry(w*.68,.035,.018),blue)
    lamp.name=leaf.name+'上灯'
    lamp.position.set(center,top+.084,-1.054)
    root.add(leaf,lamp)
    return (a,hold)=>{
      const phase=T.MathUtils.clamp(a,0,1)
      lamp.visible=phase>0||hold
      const lift=Math.min(1,phase/.20)
      const outward=.16*lift*lift*(3-2*lift)
      const slide=Math.max(0,(phase-.108)/.892)
      leaf.position.set(center-(w+.009)*slide,(top+bottom)/2,z+.021-outward)
    }
  })
  if(!cabin){
    // 未接続時だけ反対面の反転した外板が見えないようにする遮光面。内装は別担当が登録する。
    const mask=new T.Mesh(new T.PlaneGeometry(5.7,2.6),new T.MeshBasicMaterial({color:0x141c24,side:T.DoubleSide}))
    mask.position.set(.17,1.53,-.02);mask.name='車内接続前の遮光';root.add(mask)
  }
  let prevFront,prevMiddle,prevHold
  return (front=0,middle=0,speed=0,station=null,hold=false)=>{
    if(speed>0){front=middle=0;hold=false}
    if(front!==prevFront||hold!==prevHold)movers[0](front,hold)
    if(middle!==prevMiddle||hold!==prevHold)movers[1](middle,hold)
    prevFront=front;prevMiddle=middle;prevHold=hold
    cabin?.update?.({front,middle,speed,station})
  }
}

export function vehicle(light,build){
  const root=new T.Group()
  root.name='e Mover'
  const cabin=attachMoverCabin(root,T,light,build)
  if(cabin){
    // WebGPU は材質ごとの描画処理を先に変換する。画像ありと、頂点色だけの塗装を分ける。
    for(const q of cabin.group.children){
      const m=q.material
      if(m?.isMeshBasicMaterial&&m.vertexColors&&m.map)m.customProgramCacheKey=()=>'eMover-cloth-map'
    }
    cabin.update?.({night:light.uniforms?.night?.value??0})
  }
  const paint=light.material(10,finish(cabin),[1,1,1])
  if(cabin)paint.alphaTest=.46
  const framed=!!cabin?.windows?.length
  if(framed)paint.side=T.FrontSide
  const coach=new T.Mesh(shell(framed),paint)
  coach.name='小型ダブルドア車・曲面と腰板';root.add(coach)
  const trim=0x171b23,rim=0x41454d,alloy=0xb4b9c1
  const mat=light.material(10,null,[1,1,1])
  const b=batch(root,mat),cy=batch(root,mat,new T.CylinderGeometry(.5,.5,1,16))
  b(0,.261,0,6.56,.09,1.546,trim)
  b(-.04,3.064,0,5.34,.072,1.085,0x6d747c)
  b(.01,2.993,0,6.01,.11,1.535,0x272f39)
  // 左側のドア枠、スカートの割りとタイヤ上の細い縁。
  for(const side of [-1,1]){
    for(const u of axle){
      const arc=(i,r)=>new T.Vector3(3.495-u+r*Math.cos(i*Math.PI/22),radius+r*Math.sin(i*Math.PI/22),side*1.049)
      for(let i=0;i<22;i++){
        b.bar(arc(i,.45),arc(i+1,.45),.019,rim,.023)
        b.bar(arc(i,.419),arc(i+1,.419),.055,trim,.054)
      }
    }
    if(!framed||side<0)for(const u of [1.46,2.51,3.89,4.89])b(3.495-u,1.441,side*1.052,.014,2.132,.008,trim)
    if(side<0)for(const [u,w] of [[1.985,1.05],[4.39,1]]){
      // 敷居の車外端を閉扉時の内面より内側へ収め、上面を標準床の高さに合わせる。
      b(3.495-u,.294,-.986,w,.032,.034,alloy)
      b(3.495-u,.269,-.986,w,.018,.022,trim)
      b(3.495-u,2.674,-1.034,w*.75,.068,.033,trim)
    }
    // 角丸の主鏡、補助鏡、上下二本のステー。
    const bar=(a,d,r=.022,k=trim)=>b.bar(new T.Vector3(...a),new T.Vector3(...d),r,k)
    bar([3.165,2.442,.992*side],[3.298,2.455,1.224*side],.026)
    bar([3.16,2.262,1.028*side],[3.298,2.45,1.224*side])
    bar([3.298,2.455,1.224*side],[3.357,2.145,1.238*side])
    b(3.364,2.033,1.239*side,.08,.309,.177,0xe0dfde)
    for(const j of [-1,1])cy(3.364,2.033+j*.152,1.239*side,.17,.078,.106,0xe0dfde,0,0,Math.PI/2)
    b(3.32,2.032,1.239*side,.018,.289,.143,0x425665)
    cy(3.389,2.229,1.079*side,.19,.048,.102,0xe4e5e1,0,0,Math.PI/2)
    // ヘッドライト、外周の小レンズ、下側の灯火、背面の三段灯。
    const disk=(x,y,z,d,k,w=.026)=>cy(x,y,z,d,w,d,k,0,0,Math.PI/2)
    const z=.846*side
    disk(3.435,.704,z,.26,trim,.086);disk(3.48,.704,z,.212,0x3b4043)
    disk(3.49,.704,z,.18,0x11161a);disk(3.498,.704,z,.083,0x899192)
    for(let i=0;i<8;i++)disk(3.497,.704+.073*Math.sin(i*.7854),z+.073*Math.cos(i*.7854),.022,0x9ea5a5)
    disk(3.446,.466,.874*side,.113,trim,.072);disk(3.48,.466,.874*side,.072,0xfff7ca)
    disk(3.454,.427,.796*side,.052,alloy)
    for(const [i,k] of [0xd58d2b,0xc73329,0xe2e6ee].entries()){
      disk(-3.377,1.177-.141*i,.928*side,.135,trim,.143)
      disk(-3.45,1.177-.141*i,.928*side,.091,k)
    }
    disk(-3.39,.426,.921*side,.059,0xa53933)
    // 二本のワイパーはガラスの下端に沿わせる。
    bar([3.464,1.146,.65*side],[3.506,1.352,.191*side],.019)
    bar([3.484,1.321,.584*side],[3.502,1.366,.031*side],.023)
  }
  b.add();cy.add()
  const wheel=makeWheels(root,light.material(10,null,[1,1,1],true));wheel(0)
  root.userData.motion=wheel
  root.userData.cabin=cabin
  root.userData.doors=makeDoors(root,paint,cabin)
  if(framed)outerGlass(root,cabin.windows)
  root.userData.doors()
  const shade=contacts(root)
  shade(0,0,6.38,1.83,.62,0,.009,.49)
  for(const a of axle)for(const i of [-1,1])shade(3.495-a,i*.91,.38,.173,.84,0,.011,.21)
  shade.add().name='接地影'
  root.visible=false
  return root
}
// 起終点を固定した7区間。時計回りも走行順の点列を返す。道路測線間、構内の転回は航空写真からの推定。
const topSpeed=20/3.6
function roads(from,to){
  const reverse=from>to,west=westBusSection()
  const lane=(i,j)=>west.slice(i,j+1).map(({at,line})=>at(reverse?1.78:-Math.min(1.76,line/2)).slice(0,2))
  const point=(i,u)=>{
    const [x,z,a]=bays[i]
    return [x+u*Math.cos(a),z+u*Math.sin(a)]
  }
  const align=(p,first=5,last=5)=>[point(from,0),point(from,first),...p,point(to,-last),point(to,0)]
  const westBay=reverse?
    [[-601,-505.53],[-585,-495],[-578,-494],[-571,-497],[-566,-502],[-564,-508],[-566,-514],[-573,-520],[-597,-536],[-610,-541],[-616,-544],[-619,-550],[-616,-557]]:
    [[-617,-518],[-623,-527],[-626.6,-536],...lane(12,14)]
  if(from===0)return align([...westBay,...lane(15,78),[-417.3,-128],[-417.9,-120]],5,4)
  const polar=(r,d)=>[r*Math.cos(d*Math.PI/180),r*Math.sin(d*Math.PI/180)]
  function ring(){
    // 海上部は柱列の間を方向別に通る。西・東の横断箇所で法線方向へ曲がる。
    const r=reverse?326.14:315.34,a=reverse?161.47:162.03,b=reverse?52.06:51.51
    const line=[polar(r+13,a),polar(r+9,a),polar(r+4.6,a-.14),polar(r+1.32,a-.62),polar(r,a-1.52)]
    for(let d=a-2;d>b+1.9;d-=.8)line.push(polar(r,d))
    return [...line,polar(r,b+1.52),polar(r+1.32,b+.62),polar(r+4.6,b+.14),polar(r+9,b),polar(r+13,b)]
  }
  const quay=x=>[x,12+(652+x)*295/1011+(reverse?8.31:3.54)]
  const approach=reverse?[[214,273],quay(226),quay(258),quay(284)]:
    [[209,264],[218,269.2],quay(226),[244,275],[255,275],[266,273.2]]
  if(from===1)return align([[-429,-102],[-435,-96],...lane(85,109),...ring(),...approach])
  // リング東の停車枠を出て海側を回り、EXPOホールの南東角から北上。
  const hall=reverse?
    [quay(313),quay(330),[345,312],[354,318],[380,338.3],[386,340],[392,338],[401,327],[427,294],[451,264],[464,252],[471,238],[474,226],[473.2,216],[478.2,184],[484.5,156]]:
    [[285,271],[290,277],[301,285],quay(314),quay(332),[346,308],[353,312],[380,334],[385,336],[390,334],[399,323],[423,292],[447,262],[458,248],[464,236],[466,226],[467.5,214.7],[472.9,184.7],[477.4,150]]
  const depot=[[475,142],[470.6,127],[464,90],[463,81],[465,75],[471,70.5],[482,68.3],[491,64.5]]
  if(from===2)return align([...hall,...depot])
  if(from===3&&to===0){
    const merge=[[513,61],[523,59.8],[529,60.8],[532.2,65.2],[532.3,70],[528,76.7],[517.7,90],[506,106],[495.8,123],[488.8,142]]
    return align([...merge,...hall.reverse(),...approach.reverse(),...ring().reverse(),...lane(15,108).reverse(),...westBay.slice(1).reverse()])
  }
  // 東ゲートと同じ局所座標。駅前の高架と北側の測線へ同じ方向でつなぐ。
  const localPoint=(t,q)=>{const p=stationPoint(t,q);return [p.x,p.z]}
  function east(){
    const t=reverse?-122.05:-118.4,q=reverse?172.88:169.24
    return [
      ...[-158,-135,-80,-15,70,117,137,147].map(u=>localPoint(t,u)),
      localPoint(t+3.7, q-13),localPoint(t+10.3,q-5.8),localPoint(t+18,q-1.7),
      ...[-93,-78,-65,-48,-24,9,38].map(u=>localPoint(u,q)),
      ...stationBusLine(reverse).map(([u,v])=>localPoint(u,v))]
  }
  const middle=reverse?[[480,-253.7],[468,-253.8],[455,-256.2],[440,-259.7],[431,-261.9]]:
    [[481,-249.4],[476,-245.3],[469,-242.5],[464,-243.0]]
  if(from===3)return align([[511,61.2],[524,59.5],[534,58.3],[541,53.8],...east(),...middle],5,3)
  function north(){
    return edges.slice(30,79).map(([x,z,u,v])=>{
      const q=(reverse?1.92:5.57)/Math.hypot(u-x,v-z)
      return [u+(u-x)*q,v+(v-z)*q]
    })
  }
  const end=[[-258.4,-357],[-260.7,-349.8],[-258.9,-344.5],[-253.4,-340.3],[-244,-334],[-241.1,-328.4],[-242.1,-322.1]]
  if(from===4)return align([[448,-247.1],[439,-252.7],[433,-257.8],...north(),...end])
  if(from===5&&to===3){
    // ⑥の島を発車し、南西端を回って北へ。④は往復とも同一の乗降場を使用。
    const loop=[[-258,-298.5],[-265.5,-294.8],[-273,-295.4],[-280,-300],[-282.4,-306.5],[-281.2,-312.3],[-271,-328.2],[-265,-338.4],[-262,-350],[-261,-358.3]]
    const enter=[[548,52],[540.5,59],[531,63.0],[502,68.8],[484,71.6],[476,77],[471.8,81.6],[467,83.7],[463,83.2],[459.7,80.5],[458.3,76.7],[459.4,72.8],[462.5,70],[467,68.9],[482,67.5],[491,64.5]]
    return align([...loop,...north().reverse(),...middle.reverse(),...east().reverse(),...enter])
  }
  throw new RangeError('運行区間外')
}
const incline=[[-114,.02],[-98,.26],[-91.5,.94],[-82.8,1.83],[-70.65,3.17],[-70.5,3.35],[-61.5,3.35],[-61.35,3.17],[-47.82,2.38],[-32.4,1.2],[-18.4,.5],[1,.009]]
function elevation(x,z){
  if(x<640||z> -145)return .022
  const a=Math.atan2(.63085,.77591),c=Math.cos(a),s=Math.sin(a)
  const t=-c*(x-556.63)-s*(z+147.41),q=s*(x-556.63)-c*(z+147.41)
  if(t< -114||t>1||q<141||q>184)return .022
  for(let i=1;i<incline.length;i++){
    const [b,k]=incline[i],[d,h]=incline[i-1]
    if(t<=b)return .013+T.MathUtils.lerp(h,k,(t-d)/(b-d))
  }
  return .022
}
// 振れを均す距離は固定。交差点の細かい打点と長い直線の両方で同じ加減速を使う。
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
function section(points,from){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal')
  curve.arcLengthDivisions=points.length*36
  const count=Math.ceil(curve.getLength()/.35)
  let nodes=curve.getSpacedPoints(count)
  for(let pass=0;pass<3;pass++){
    const smooth=[]
    for(let i=0;i<=count;i++){
      const m=Math.min(i,count-i,6),p=new T.Vector3()
      for(let k=i-m;k<=i+m;k++)p.add(nodes[k])
      smooth.push(p.multiplyScalar(1/(2*m+1)))
    }
    nodes=smooth
  }
  const v=new Float64Array(count+1),t=new Float64Array(count+1)
  const dist=new Float64Array(count+1),turn=new Float64Array(count+1),dir=new Float64Array(count+1)
  const slope=new Float64Array(count+1)
  for(let i=0;i<=count;i++){
    const a=nodes[Math.max(0,i-4)],b=nodes[Math.min(count,i+4)]
    dir[i]=Math.atan2(b.z-a.z,b.x-a.x)
    if(i)dist[i]=dist[i-1]+Math.hypot(nodes[i-1].x-nodes[i].x,nodes[i-1].z-nodes[i].z)
  }
  for(const i of [0,count]){
    const a=points[i?points.length-2:0],b=points[i?points.length-1:1]
    dir[i]=Math.atan2(b[1]-a[1],b[0]-a[0])
  }
  const length=dist[count]
  for(let i=0;i<=count;i++){
    const a=Math.max(0,i-5),b=Math.min(count,i+5)
    turn[i]=angle(dir[b]-dir[a])/(dist[b]-dist[a])
    const p=nodes[i],c=Math.cos(dir[i]),s=Math.sin(dir[i])
    const front=elevation(p.x+2.545*c,p.z+2.545*s),rear=elevation(p.x-2.255*c,p.z-2.255*s)
    p.y=rear+(front-rear)*2.255/4.8
    slope[i]=Math.atan2(front-rear,4.8)
    // リング下の柱間から得た速さを海上の直線で使い、構内・横断部と高架では速度を落とす。
    const distanceToStop=Math.min(dist[i],length-dist[i])
    const sea=p.z>94&&p.z<330&&Math.abs(Math.hypot(p.x,p.z)-320.74)<7
    const hall=p.x>278&&p.x<489&&p.z>80
    const slow=distanceToStop<36?9:distanceToStop<65?13:
      hall?(from===2?11:15):p.y>.05?15:sea?20:18
    v[i]=Math.min(topSpeed,slow/3.6,Math.sqrt(1.12/Math.max(.0001,Math.abs(turn[i]))))
  }
  v[0]=v[count]=turn[0]=turn[count]=0
  for(let i=1;i<=count;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+1.44*(dist[i]-dist[i-1])))
  for(let i=count-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+1.66*(dist[i+1]-dist[i])))
  for(let i=1;i<=count;i++)t[i]=t[i-1]+2*(dist[i]-dist[i-1])/(v[i]+v[i-1])
  return {length,seconds:t[count],at(seconds){
    let lo=0,hi=count
    while(lo+1<hi){const mid=(lo+hi)>>1;if(t[mid]<seconds)lo=mid;else hi=mid}
    const dt=Math.min(t[hi]-t[lo],Math.max(0,seconds-t[lo])),speed=T.MathUtils.lerp(v[lo],v[hi],dt/(t[hi]-t[lo]))
    const step=dist[hi]-dist[lo],q=T.MathUtils.clamp((v[lo]+speed)*.5*dt/step,0,1),a=nodes[lo],b=nodes[hi]
    const mix=(a,b)=>T.MathUtils.lerp(a,b,q)
    return {x:mix(a.x,b.x),y:mix(a.y,b.y),z:mix(a.z,b.z),pitch:mix(slope[lo],slope[hi]),
      yaw:dir[lo]+angle(dir[hi]-dir[lo])*q,s:dist[lo]+q*step,speed,turn:mix(turn[lo],turn[hi]),front:0,middle:0,station:null}
  }}
}
// 車窓の停止は映像切替後だけで約6秒。開閉秒数、停車時分と各扉の使い分けは推定で差し替え可能。
// 会期の夜間映像（FFrtbO90JDg 2:30.16〜2:32.43）を参考に開扉の時間差と所要を近似。
// 戸口灯が点く順は前、中。閉扉は2:40.59〜2:43.90を参考にした代表値。
const opening=2.05,closing=2.20,dwell=[0,75,80,40,30,0]
const easeDoor=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function atBay(i,s=0,front=0,middle=0){
  const [x,z,yaw]=bays[i]
  return {x,y:elevation(x,z),z,yaw,pitch:0,s,speed:0,turn:0,station:i,front,middle}
}
const busSections=new Map()
function journey(from,route){
  let current=from,sum=0
  const parts=[]
  function stop(i,first,last){
    const offset=sum,seconds=last?4.25:first?7.5:dwell[i]
    parts.push({seconds,station:i,at(t){
      const amount=delay=>easeDoor((t-.45-delay)/opening)*(last?1:easeDoor((seconds-.64-t)/closing))
      // 西ゲート南に途中停車した04-7523。降車時は両扉、一旦閉じた後は中扉だけで乗車。
      // 他の停留所、当停留所で乗り始める場合・降りる場合にはこの一便の扱いを流用しない。
      if(i===1&&!first&&!last){
        const front=amount(0)*easeDoor((13.2-t)/closing)
        const off=amount(.18)*easeDoor((14.2-t)/closing)
        const on=amount(26.65)
        const p=atBay(i,offset,front,Math.max(off,on))
        p.hold=t>=11&&t<18.5
        return p
      }
      return atBay(i,offset,first?0:amount(0),last?0:amount(first?0:.18))
    }})
  }
  stop(from,true,false)
  for(const to of [...route.via,route.to]){
    const key=current*10+to,offset=sum
    if(!busSections.has(key))busSections.set(key,section(roads(current,to),current))
    const part=busSections.get(key)
    parts.push({length:part.length,seconds:part.seconds,from:current,to,at(t){
      const p=part.at(t);p.s+=offset;return p
    }})
    sum+=part.length
    stop(to,false,to===route.to)
    current=to
  }
  return parts
}
export function stopService({world,chart,nav,go,hour}){
  const button=document.createElement('button'),panel=document.createElement('dialog')
  button.hidden=true;button.type='button';button.className='glass';button.id='moverBoard'
  button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','moverRoutes')
  panel.className='paper';panel.id='moverRoutes';panel.setAttribute('aria-labelledby','moverTitle')
  Object.assign(button.style,{padding:'0 12px',fontSize:'13px',height:'36px',borderRadius:'18px',whiteSpace:'nowrap'})
  const narrow=matchMedia('(max-width:760px), (max-height:545px) and (max-width:1024px)')
  function positionButton(){
    const frame=document.getElementById('viewer')
    if(frame&&narrow.matches){
      button.classList.add('tour')
      Object.assign(button.style,{position:'fixed',left:'50%',top:'calc(env(safe-area-inset-top, 0px) + 64px)',transform:'translateX(-50%)',zIndex:'5',pointerEvents:'auto'})
      frame.append(button)
    }else{
      button.classList.remove('tour')
      Object.assign(button.style,{position:'',left:'',top:'',transform:'',zIndex:'',pointerEvents:''})
      document.getElementById('others').after(button)
    }
  }
  positionButton()
  narrow.addEventListener('change',positionButton)
  document.body.append(panel)
  const en=()=>document.documentElement.lang==='en'
  const stops=codes.map(code=>chart.all.find(s=>s.code===code))
  const title=i=>'①②③④⑤⑥'[i]+' '+(en()?names[i]:stops[i].name.replace(/^e Mover /,''))
  let mesh,current=-1,time=0,arrivedDistance=0,leaving=null,arriving=false,source
  const serving=(i,h)=>i>=0&&h>=9&&h<=21.25&&(i<4||h>=11.5)
  function frame(s){
    const i=s?.mode==='walk'?codes.indexOf(s.code):-1
    if(!serving(i,hour()))return s
    const [x,z]=bays[i],t=[x,1.55,z]
    return {...s,t,street:[s.p,t],fov:Math.max(s.fov,innerWidth<innerHeight?84:i===2?88:i===1?69:61)}
  }
  let previousLanguage,forward=false
  const trip=document.createElement('div'),view=document.createElement('button'),cancel=document.createElement('button')
  trip.id='moverTrip';trip.className='tour';trip.hidden=true
  Object.assign(trip.style,{position:'fixed',left:'50%',top:'calc(env(safe-area-inset-top, 0px) + 64px)',transform:'translateX(-50%)',zIndex:'6',width:'max-content',maxWidth:'96vw',textAlign:'center',pointerEvents:'auto'})
  for(const el of [view,cancel]){
    el.type='button';el.className='glass';trip.append(el)
    Object.assign(el.style,{padding:'0 10px',fontSize:'13px',height:'36px',borderRadius:'18px',margin:'2px'})
  }
  const overlay=(document.getElementById('viewer')||document.body)
  const stopName=document.createElement('div')
  stopName.className='glass';stopName.setAttribute('role','status')
  stopName.style.cssText='border-radius:14px;margin:4px auto;padding:4px 12px;width:max-content;max-width:94vw;font-size:13px'
  trip.append(stopName)
  overlay.append(trip)
  let nearStop
  function stationLabel(i){
    if(nearStop===i&&stopName.lang===document.documentElement.lang)return
    nearStop=i;stopName.lang=document.documentElement.lang
    stopName.hidden=i==null
    stopName.textContent=i==null?'':title(i)
  }
  view.onclick=()=>{forward=!forward;caption()}
  cancel.onclick=()=>{leaving=null;time=5;arrivedDistance=0;caption()}
  function caption(){
    previousLanguage=en()
    button.textContent=previousLanguage?'Take e Mover':'e Mover に乗る'
    button.hidden=current<0||!!leaving
    trip.hidden=!leaving
    stationLabel(leaving?nearStop:null)
    view.textContent=previousLanguage?(forward?'Follow bus':'Inside the bus'):(forward?'車両を見る':'車内から見る')
    cancel.textContent=previousLanguage?'Cancel':'乗車を取り消す'
  }
  const place=s=>{
    const index=s?.mode==='walk'?codes.indexOf(s.code):-1
    current=index;source=s
    if(panel.open)panel.close()
    if(mesh)mesh.visible=false
    button.hidden=index<0
    leaving=null;trip.hidden=true
    if(index<0)return
    if(!mesh){mesh=vehicle(world.light);world.scene.add(mesh)}
    time=arriving?0:5
    if(!arriving)arrivedDistance=0
    if(arriving){mesh.visible=true;drive(atBay(index,arrivedDistance,1))}
    caption()
  }
  function open(){
    if(current<0||leaving)return
    nav.stop()
    const lang=en(),h=hour(),runs=departures(h,current)
    const close=document.getElementById('notes').querySelector('form').cloneNode(true)
    const closeButton=close.querySelector('button')
    closeButton.setAttribute('aria-label',lang?'Close':'閉じる')
    if(!closeButton.querySelector('svg')){closeButton.textContent='×';closeButton.style.fontSize='24px'}
    const name=document.createElement('h2'),intro=document.createElement('p')
    name.id='moverTitle';name.style.paddingRight='24px';name.textContent='e Mover · '+title(current)
    intro.textContent=!runs.length?(lang?'The 2025 manual service ran from 9:00 to about 21:15. Change the time to board.':'会期中の手動便は9時から21時15分頃まで。時間を変えると乗車できます。'):
      (h<11.5?(lang?'From July 1, only stops ①–④ were served before 11:30. ':'7月1日以降の11時30分までは①〜④の区間運行。'):'')+
      (lang?'Choose a stop. This real-time simulation follows the entire route, including intermediate stops. Turns and stopping times are estimated.':'降りる停留所を選んでください。途中の停車を含め、全区間を実時間で走ります。曲がり方や停車時間には推定を含みます。')
    panel.replaceChildren(close,name,intro)
    for(const dir of [0,1]){
      const destinations=runs.filter(r=>r.direction===dir)
      if(!destinations.length)continue
      const heading=document.createElement('h3')
      heading.textContent=(lang?['Counterclockwise','Clockwise']:['反時計回り','時計回り'])[dir]
      panel.append(heading)
      for(const route of destinations){
        const b=document.createElement('button')
        b.type='button';b.textContent=title(route.to)
        if(route.via.length){
          const via=route.via.map(i=>'①②③④⑤⑥'[i]).join(' → ')
          const line=document.createElement('span')
          line.textContent=lang?'via '+via:via+' 経由'
          line.style.cssText='display:block;font-size:13px;line-height:1.4;margin-top:3px;color:#d2e7ef'
          b.append(line)
        }
        b.style.cssText='display:block;white-space:normal;overflow-wrap:anywhere;text-align:left;padding:.58em .9em;margin:.42em 0;width:100%;height:auto;line-height:1.4;border-radius:9px;background:#123d58;color:white'
        b.onclick=()=>{
          if(!departures(hour(),current).some(r=>r.to===route.to&&r.direction===dir)){open();return}
          panel.close()
          const parts=journey(current,route)
          const remaining=easeDoor((4.5-time)/closing)
          if(remaining>0){
            const i=current,s=arrivedDistance
            parts.unshift({seconds:closing,at:t=>atBay(i,s,remaining*easeDoor(1-t/closing))})
          }
          leaving={...route,parts};time=0;stationLabel(null);caption()
        }
        panel.append(b)
      }
    }
    if(!panel.open)panel.showModal()
  }
  button.onclick=open
  function finishTrip(){
    const dest=stops[leaving.to]
    arriving=true
    try{go(dest)}finally{arriving=false}
  }
  function drive(p){
    mesh.position.set(p.x,p.y,p.z)
    mesh.rotation.set(0,-p.yaw,p.pitch,'YXZ')
    mesh.userData.motion(p.s,p.turn)
    mesh.userData.doors(p.front,p.middle,p.speed,p.station,p.hold)
    mesh.userData.cabin?.update?.({night:world.light.uniforms?.night?.value??0})
  }
  function rideCamera(p){
    const cabin=mesh.userData.cabin
    const local=v=>mesh.localToWorld(new T.Vector3(...v)).toArray()
    if(forward&&cabin?.eye&&cabin.target){
      world.aim(local(cabin.eye),local(cabin.target),innerWidth<innerHeight?84:67,0)
      return
    }
    // 追従時は乗降側に寄せ、停車中の両方の扉を見せる。曲線で視点を切り替えない。
    const stop=easeDoor(1-p.speed/2)
    const d=forward?3.61:-8.5+5.9*stop
    const side=forward?0:-3.8-3.4*stop
    const lead=forward?14:4.2*(1-stop)
    const fov=innerWidth<innerHeight?(forward?77:98):(forward?58:61)
    world.aim(local([d,forward?1.91:3.6-.95*stop,side]),local([lead,1.38,0]),fov,0)
  }
  function tick(dt){
    if(current<0)return
    const eye=nav.focus.base
    if(nav.spot!==source||nav.moved&&Math.hypot(eye.x-source.p[0],eye.z-source.p[2])>15){place(null);return}
    if(!mesh)return
    if(previousLanguage!==en())caption()
    mesh.visible=!!leaving||serving(current,hour())
    if(!mesh.visible)return
    if(!panel.open)time+=dt
    if(!leaving){
      // 降車して歩行に戻った後に閉扉する。停車中に車体の向きを変えない。
      drive(atBay(current,arrivedDistance,easeDoor((4.5-time)/closing)))
      return
    }
    let elapsed=time
    for(const part of leaving.parts){
      if(elapsed>=part.seconds){elapsed-=part.seconds;continue}
      const p=part.at(elapsed)
      drive(p);stationLabel(p.station);rideCamera(p)
      return
    }
    const last=leaving.parts.at(-1),p=last.at(last.seconds)
    drive(p);arrivedDistance=p.s
    finishTrip()
  }
  return {place,tick,frame,get riding(){return !!leaving}}
}
