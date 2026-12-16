// 協会の会場記録 RL-mid24〜26、Inochi-01 と会期点群の四面を照合。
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
  c.font='600 '+size+'px sans-serif'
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
