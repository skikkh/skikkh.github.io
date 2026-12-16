// 協会の会場記録 RL-mid24〜26、Inochi-01・31・32・35 と会期点群の四面を照合。
// 各面を独立に作図。現地印刷物の細字や判読できない記号は再現対象外。
import {outlines,catalog} from './venue-outlines.js'

const paper='#f6f6f3',ink='#2d3239'
const tones={E:'#cd465e',P:'#289b82',W:'#41608c',C:'#52a9d5',S:'#df8d51',X:'#86618d',F:'#a9c45e',L:'#8cbc61'}
const light={E:'#efb0b0',P:'#a8d0ae',W:'#9db5d6',C:'#a5d2e8',S:'#ebbd92',X:'#d3bbd3',F:'#d1dfae',L:'#c8e299'}
function plate(w,h){
  const page=document.createElement('canvas')
  page.width=w
  page.height=h
  const c=page.getContext('2d')
  c.fillStyle=paper
  c.fillRect(0,0,w,h)
  return [page,c]
}
function text(c,s,x,z,size,align='center',fill=ink,w=495){
  c.font=(size>42?'500 ':'600 ')+size+'px sans-serif'
  c.textAlign=align
  c.textBaseline='middle'
  c.fillStyle=fill
  c.fillText(s,x,z,w)
}
function mark(c,x,z,r,fill){
  c.beginPath()
  c.arc(x,z,r,0,Math.PI*2)
  c.fillStyle=fill
  c.fill()
}
function pill(c,x,z,w,h,fill){
  c.beginPath()
  c.moveTo(x-w/2+h/2,z-h/2)
  c.arc(x+w/2-h/2,z,h/2,-Math.PI/2,Math.PI/2)
  c.arc(x-w/2+h/2,z,h/2,Math.PI/2,Math.PI*1.5)
  c.closePath()
  c.fillStyle=fill
  c.fill()
}
function line(c,x,z,u,v,width,stroke){
  c.strokeStyle=stroke
  c.lineWidth=width
  c.beginPath()
  c.moveTo(x,z)
  c.lineTo(u,v)
  c.stroke()
}
function table(c,items,left,top,w,h,cols){
  const rows=Math.ceil(items.length/cols),dy=h/rows
  const size=Math.min(dy*.74,w/cols*.071,14),width=size*2.75
  for(const [i,[code,name]] of items.entries()){
    const x=left+Math.floor(i/rows)*w/cols,z=top+(i%rows+.5)*dy
    pill(c,x+width*.5,z,width,size*1.22,tones[code[0]])
    text(c,code,x+width*.5,z,.9*size,'center','#fff')
    text(c,name,x+width+size*.32,z,size,'left',ink,w/cols-width-size)
  }
}
function buildings(c){
  c.lineJoin='round'
  c.lineWidth=1
  c.strokeStyle='#62677599'
  for(const [zone,...parts] of outlines){
    c.beginPath()
    for(const path of parts){
      c.moveTo(path[0]/2,path[1]/2)
      for(let i=2;i<path.length;i+=2)c.lineTo(path[i]/2,path[i+1]/2)
      c.closePath()
    }
    c.fillStyle=light[zone]||'#dbd7cf'
    c.fill('evenodd')
    c.stroke()
  }
  for(const [w,col] of [[33,'#c2b9af'],[30,'#fffbf1']]){
    c.strokeStyle=col
    c.lineWidth=w
    c.beginPath()
    c.arc(0,0,322.5,0,Math.PI*2)
    c.stroke()
  }
}
function here(c,x,z,width=92){
  const r=width/92
  c.fillStyle='#ca2140'
  c.fillRect(x-width*.5,z+6*r,width,43*r)
  mark(c,x,z,r*6,'#ca2140')
  text(c,'現在地',x,z+19*r,r*17,'center','#fff')
  text(c,'You are here',x,z+37*r,r*11,'center','#fff')
}
function labels(c,points,l,t,r,b,x,y,sz,keep){
  const used=[[x,y+20,54,30],...keep]
  const w=sz*2.82,h=sz*1.38
  for(const [code,,px,py]of points){
    const tint=tones[code[0]]
    const d=[0,1,-1,2,-2].map(k=>k*(h+2)).find(d=>px-w/2>l&&px+w/2<r&&
      py+d-h/2>t&&py+d+h/2<b&&used.every(([i,j,u,v])=>Math.abs(px-i)>u+w/2+1||Math.abs(py+d-j)>v+h/2+1))
    if(d===undefined)continue
    if(d){
      line(c,px,py,px,py+d,1.3,tint)
      mark(c,px,py,2,tint)
    }
    used.push([px,py+d,w/2,h/2])
    pill(c,px,py+d,w,h,tint)
    text(c,code,px,py+d,sz,'center','#fff')
  }
}
function ringPlan(c,reverse){
  // 東側の部分図は反対側に回ると現在地・会場東・海側も反転する。文字は正立。
  const [x,y,a]=reverse?[213,168,-1.89]:[270,529,1.89]
  const angle=-.255,co=Math.cos(angle)*a,si=Math.sin(angle)*a
  const tx=x-310.27*co+81.23*si,tz=y-310.27*si-81.23*co
  const points=catalog.map(([code,name,u,v])=>[code,name,tx+co*u-si*v,tz+si*u+co*v])
    .filter(([, ,u,v])=>u>6&&u<506&&v>6&&v<783)
  c.save()
  c.beginPath()
  c.rect(6,6,500,777)
  c.clip()
  c.transform(co,si,-si,co,tx,tz)
  c.fillStyle='#f7e2e0'
  c.fillRect(-300,-470,1000,950)
  mark(c,0,0,307,'#e4ecdc')
  buildings(c)
  c.restore()
  labels(c,points,8,8,504,781,x,y,12,[])
  here(c,x,y)
  line(c,6,784,506,784,1.8,'#8f8d87')
  table(c,points,14,793,484,222,2)
}
function directions(c,outside){
  // 異なる2地点の画角での透視補正と色付き点群から、左右の色順と段差を別々に計測。
  function row(left,z,discs,bands){
    const x=left?45:467,step=left?1:-1
    line(c,x,z,x+step*53,z,6,ink)
    line(c,x,z,x+step*19,z-16,6,ink)
    line(c,x,z,x+step*19,z+16,6,ink)
    const x0=left?72:315
    for(let i=0;i<3;i++)mark(c,x0+i*61,z+57,26,discs[i])
    for(let i=0;i<2;i++)pill(c,x0+20+i*119,z+125,111,50,bands[i])
  }
  row(true,54,outside?['#d58479','#82627c','#b5bf66']:['#7eb3cf','#736589','#a4bd70'],[tones.E,tones.P])
  row(false,outside?470:365,outside?['#88b669','#467197','#5aaacd']:['#b0bf66','#7b5e8b','#c87a72'],[tones.P,tones.E])
}
export function directory(){
  const [page,c]=plate(2048,1024)
  for(let k=0;k<4;k++){
    c.save()
    c.translate(512*k,0)
    c.beginPath()
    c.rect(0,0,512,1024)
    c.clip()
    if(k%2)directions(c,k===3)
    else ringPlan(c,k===2)
    c.restore()
  }
  return page
}

// 公園北側の案内。+v面の周辺案内の索引は右、-v面の広域案内の索引は下。
function parkPlan(c,nav,full,south=false){
  const [left,top,w,h]=full?[5,6,886,612]:[5,5,563,1014]
  const [tx,tz,scale]=south?(full?[424,363,.498]:[566,275,1.274]):full?[468,377,.481]:[297,585,1.274]
  c.save()
  c.beginPath()
  c.rect(left,top,w,h)
  c.clip()
  c.fillStyle='#e0e3e6'
  c.fillRect(left,top,w,h)
  c.translate(tx,tz)
  c.scale(scale,scale)
  // 全体案内と同じ水辺の境界、建物外形を使用。
  c.beginPath()
  for(const [x,z] of [[-652,12],[359,307],[129,639],[-393,598]])c.lineTo(x,z)
  c.closePath()
  c.fillStyle='#c1dbea'
  c.fill()
  mark(c,0,0,320,'#f4efe4')
  const {plan,texture}=nav.park
  const [ox,oz]=plan.origin,[sw,sd]=plan.span
  const pixels=texture.image.data
  // 既存の地形の水域と植生の区分を読み、印刷図の色に置き換える。
  for(let v=0;v<sd;v+=2)for(let u=0;u<sw;u+=2){
    const i=(Math.round(u*plan.scale)+texture.image.width*Math.round(v*plan.scale))*4
    if(pixels[i+2]<79)continue
    c.fillStyle=pixels[i+3]&7?'#9fc8da':pixels[i+1]>113?'#eee9d7':pixels[i]>67?'#a3c28d':'#d5e5bc'
    c.fillRect(ox+u,oz+v,2.4,2.4)
  }
  c.beginPath()
  c.ellipse(-28.54,68.55,14.35,30.2,.3062,0,Math.PI*2)
  c.fillStyle='#dfd2e1'
  c.fill()
  buildings(c)
  c.restore()
  const px=tx-(south?58.939:13.13)*scale,pz=tz+(south?144.993:31.173)*scale
  const points=catalog.map(([code,name,x,z])=>[code,name,tx+x*scale,tz+z*scale])
    .filter(([, ,u,v])=>u>=left&&u<left+w&&v>=top&&v<top+h)
  if(full){
    const mini=south?[356,516]:[174,472]
    line(c,px,pz,...mini,3,'#ca2140')
    labels(c,points,6,6,889,616,px,pz,8.3,[[mini[0],mini[1]+18,54,32]])
    here(c,...mini,88)
    mark(c,px,pz,5,'#ca2140')
    line(c,8,620,888,620,2,'#b3b1ac')
    table(c,catalog,14,632,870,378,5)
  }else{
    labels(c,points,6,6,560,1010,px,pz,12,[])
    here(c,px,pz,south?76:78)
    line(c,568,5,568,1018,2,'#b3b1ac')
    table(c,points,578,18,312,929,2)
  }
}
// 支給の正面写真と会期の両側面の点色に基づく、下段の図記号。細字は含めない。
function information(c,other){
  mark(c,224,175,94,ink)
  mark(c,224,175,84,paper)
  mark(c,224,128,14,ink)
  c.fillStyle=ink
  c.fillRect(212,153,24,73)
  c.fillRect(200,152,36,8)
  c.fillRect(200,222,48,8)
  c.save()
  c.translate(224,682)
  if(other)c.rotate(-.18)
  c.strokeStyle='#0557b2'
  c.lineCap='round'
  function arc(x,y,a,b,u,v,width){
    c.lineWidth=width
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(a,b,u,v)
    c.stroke()
  }
  arc(0,68,28,111,0,157,73)
  if(other){
    arc(-2,152,-40,184,-92,172,36)
    arc(0,157,64,179,75,146,35)
    arc(9,83,42,115,98,84,24)
  }else{
    arc(-6,156,-22,183,-24,216,36)
    arc(16,156,38,187,32,216,35)
    arc(24,85,59,118,93,92,24)
  }
  arc(-27,82,-70,107,-95,76,24)
  mark(c,25,128,13,'#c72b40')
  mark(c,25,128,8,'#fff')
  mark(c,23,128,4,'#1459ac')
  mark(c,0,0,78,'#0753af')
  for(const [x,y,r,eye] of [[-80,5,36,0],[-73,-39,32,1],[-35,-68,31,0],[0,-88,33,1],[38,-59,37,0],[71,-33,36,0],[82,9,38,1],[73,52,31,0],[29,68,25,1],[-6,68,22,0],[-42,66,32,1],[-76,38,27,0]]){
    mark(c,x,y,r,'#cf2441')
    if(eye){
      mark(c,x+1,y,r*.57,'#faf9f6')
      mark(c,x,y+3,r*.26,'#1554a5')
    }
  }
  c.strokeStyle='#fcfaf3'
  arc(-25,9,0,37,25,10,8)
  c.restore()
}
export function parkDirectory(nav){
  const [page,c]=plate(2048,2048)
  for(const [x,y,w,h,kind]of [[0,0,896,1024,0],[896,0,448,1024,1],[0,1024,896,1024,2],[896,1024,448,1024,3],[1344,0,448,1460,4],[1344,1460,282,564,5]]){
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    if(kind<4){
      if(kind%2)information(c,kind===3)
      else parkPlan(c,nav,kind===2)
    }else if(kind===4){
      mark(c,224,164,89,'#795685')
      text(c,'X',224,164,97,'center',paper)
      for(const [i,s]of Array.from('いのちパーク').entries()){
        c.save()
        c.translate(251,333+90*i)
        if(s==='ー')c.rotate(Math.PI/2)
        text(c,s,0,0,78)
        c.restore()
      }
      c.save()
      c.translate(156,296)
      c.rotate(Math.PI/2)
      text(c,'Inochi Park',0,0,48,'left')
      c.restore()
    }else{
      c.fillStyle='#e6e7f5'
      c.fillRect(0,0,w,h)
      mark(c,235,525,180,'#c8e8cf')
      mark(c,192,-68,117,'#5aafce')
      mark(c,-25,7,92,'#8ec5f4')
      mark(c,179,303,194,'#b6a9d8')
      mark(c,333,360,98,'#40acbd')
      mark(c,98,261,53,'#edeaf4')
      mark(c,89,236,28,'#0466d5')
      mark(c,61,607,88,'#074db3')
    }
    c.restore()
  }
  return page
}

// Inochi-32・35。南の手前は全体案内。向こうは周辺案内で、左右は情報マーク。
export function southDirectory(nav){
  const [page,c]=plate(2048,2048)
  for(const [x,y,w,h,k] of [[0,0,896,1024,0],[896,0,448,1024,1],[0,1024,896,1024,2],[896,1024,448,1024,3]]){
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    if(k%2)information(c,k===3)
    else parkPlan(c,nav,k===0,true)
    c.restore()
  }
  c.save()
  c.translate(1344,0)
  mark(c,224,165,91,'#43414b')
  c.fillStyle=paper
  for(const x of [190,258]){
    mark(c,x,118,10,paper)
    c.fillRect(x-12,134,24,49)
    c.fillRect(x-22,136,6,41)
    c.fillRect(x+16,136,6,41)
    c.fillRect(x-11,179,8,39)
    c.fillRect(x+3,179,8,39)
  }
  c.beginPath()
  c.moveTo(258,134)
  c.lineTo(278,190)
  c.lineTo(238,190)
  c.fill()
  for(const [j,v] of Array.from('トイレ').entries())text(c,v,250,333+90*j,78)
  // 欧文は判読できず保留。
  c.restore()
  // 白い分別箱のうち、判読した図記号だけを描く。表示のない箇所にラベルを推定しない。
  const dark='#282c35'
  const shape=(d,filled=false)=>{
    const p=new Path2D(d)
    if(filled)c.fill(p)
    else c.stroke(p)
  }
  for(let j=0;j<5;j++){
    c.save()
    c.translate(1440+(j%3)*208,1591+Math.floor(j/3)*213)
    c.fillStyle='#e5e6e8'
    c.fillRect(-94,-94,188,188)
    c.lineJoin='round'
    c.lineCap='round'
    c.fillStyle=c.strokeStyle=dark
    c.lineWidth=8
    if(!j){
      shape('M-23 -45V46M-37 -45V-26Q-37 -12 -23 -12Q-9 -12 -9 -26V-45')
      shape('M24 -44C6 -44 5 -7 19 0V45H28V0C43 -8 42 -44 24 -44Z',true)
    }else if(j<3){
      shape('M-2 -47C8 -25 -21 -21 -16 1Q-29 -5 -28 -18C-50 11 -28 38 -3 38C28 41 45 4 19 -16Q19 -4 12 -3C18 -25 8 -39 -2 -47Z',true)
      c.fillStyle=paper
      shape('M-1 -3C8 12 17 26 -1 29C-19 24 -7 8 -1 -3Z',true)
      if(j===2){
        c.beginPath()
        c.arc(0,0,57,0,2*Math.PI)
        c.stroke()
        shape('M-42 -39L42 39')
      }
    }else{
      shape('M16 -49H33V-27L41 -15V44H8V-15L16 -27Z')
      if(j===3)shape('M-44 -21H-12V43H-44ZM-44 -12H-12')
    }
    c.restore()
  }
  // 隣の銀色の箱の正面で色の確認できた領域。文字と小さな図柄は不明。
  c.save()
  c.translate(1898,160)
  mark(c,0,0,98,'#bf425b')
  c.fillStyle='#62b7cc'
  c.beginPath()
  c.arc(0,0,98,.74,Math.PI+.74)
  c.fill()
  mark(c,0,0,74,'#d6e0e2')
  c.restore()
  return page
}

// Inochi-32。提供写真にもある案内図記号の色形、会期写真の色分布をもとに作図。
// 銘文や鍵穴など現地で同定できない細部は加えない。
export function parkCover(){
  const [page,c]=plate(512,512)
  const blue='#53a0df',red='#d34365',edge='#3d4558',cream='#e4e3e1'
  c.translate(256,256)
  c.fillStyle=edge
  c.fillRect(-256,-256,512,512)
  mark(c,0,0,251,'#73849c')
  mark(c,0,0,246,'#5c667e')
  mark(c,0,0,189,edge)
  mark(c,0,0,185,cream)
  for(const [a,b,k]of [[2.45,4.6,blue],[4.82,7.08,red]]){
    c.strokeStyle=k
    c.lineWidth=45
    c.beginPath()
    c.arc(0,0,215,a,b)
    c.stroke()
  }
  for(const [x,y,r]of [[-129,-84,15],[-137,-14,11],[-155,35,15],[-103,55,11],[-108,103,14],[-66,-148,9],[93,-120,12],[90,100,14],[144,64,8]]){
    mark(c,x,y,r,edge)
    mark(c,x,y,r-2,blue)
  }
  function path(d,fill){
    const a=new Path2D(d)
    c.strokeStyle=edge
    c.lineWidth=5
    c.stroke(a)
    c.fillStyle=fill
    c.fill(a)
  }
  path('M35 -80Q103 -74 149 -94Q154 -120 164 -115T168 -105Q177 -129 184 -115T177 -88Q149 -68 115 -61L185 -59Q197 -101 222 -94Q237 -84 219 -76L207 -51Q224 -47 234 -57T245 -46Q243 -31 217 -14C193 21 161 30 109 23Q137 56 122 71T106 61Q105 44 93 49T91 37L40 10Z',blue)
  c.save()
  c.translate(0,-44)
  mark(c,0,0,81,blue)
  for(const [x,y,r,j] of [[-76,-32,29,1],[-46,-66,32,0],[-8,-78,27,0],[38,-74,32,1],[66,-43,29,0],[67,-6,26,0],[63,29,31,1],[25,51,27,0],[-8,66,31,1],[-50,48,31,0],[-69,21,22,0],[-78,-1,29,1]]){
    mark(c,x,y,r+2,edge)
    mark(c,x,y,r,red)
    if(j){
      mark(c,x,y,r*.58,edge)
      mark(c,x,y,r*.51,cream)
      mark(c,x+3,y-2,r*.24,'#2985c4')
    }
  }
  path('M-27 -12Q-6 -3 9 -22Q46 6 20 27Q-14 27 -27 -12Z',cream)
  c.restore()
  for(const [j,s]of ['EXPO','2025'].entries()){
    for(const [i,v]of Array.from(s).entries()){
      text(c,v,i*34-53,99+j*41,40,'center',edge)
      text(c,v,i*34-53,99+j*41,37,'center',j?blue:red)
    }
  }
  return page
}
