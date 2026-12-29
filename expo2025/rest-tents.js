// 協会の学校団体マニュアル14頁、TSP太陽の納入写真と06OC95884C・95980C。
// 4棟とも実測した柱列が基準。上屋の奥行は20m、長手方向は5m間隔。
// 短い中央棟同士は平行ではない。uは柱列、vは妻、yは路面からの高さ。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {printedPanel} from './panel-print.js'

import {southHall,southSheet,southTables,southFittings,southSeat,progressSeats} from './shinpo-rest.js'
const halls = [
 ['A',-98.02349,-37.85961,.18734684,25,[3.72,12.44,21.08],[3.28,5.49,7.70,10.0,12.19,14.42,16.62]],
 ['B',-104.73944,-14.99938,.18510393,10,[4.97],[2.70,5.12,7.55,9.96,12.37,14.76,17.10]],
 ['C',-86.35872,-11.13913,.26919360,10,[5.05],[2.70,5.18,7.56,9.96,12.37,14.76,17.10]],
 ['D',-105.79469,10.35916,.18827750,20,[3.27,10.05,16.80],[2.95,6.04,8.20,9.75,11.92,14.75,16.96]]
]
const white=0xf1f1ee,al=0xcaccca,rail=0x999e9d,rim=0xdbdbd4,foot=0x34363a
const peak=v=>6.665-.3205*Math.abs(v-10)
const steel='鋼板'
const rowColour=[0xcda577,0xbe9065,0xc99d70,0xd1a275,0xc79868,0xc99c72,0xc79d72]

function lettering(){
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=1536
 const c=canvas.getContext('2d')
 c.fillStyle='#f7f6f2';c.fillRect(0,0,2048,1536)
 c.textAlign='center';c.textBaseline='middle'
 for(let i=0;i<4;i++){
  const letter='ABCD'[i],x=255+512*i
  c.fillStyle='#df5d21';c.beginPath();c.roundRect(x-162,58,324,165,82);c.fill()
  c.fillStyle='#fff';c.font='bold 115px Arial';c.fillText('S18',x,149)
  c.save();c.fillStyle='#22252c';c.font='700 73px "Hiragino Sans", sans-serif'
  for(const [n,l] of [...'団体休憩所'].entries())c.fillText(l,x+45,296+78*n)
  c.translate(x-44,243);c.rotate(Math.PI/2);c.font='bold 41px Arial';c.textAlign='left'
  c.fillText('Group Rest area',0,0,403);c.restore()
  c.fillStyle='#25292e';c.font='bold 101px Arial';c.fillText(letter,x,739)
  c.fillStyle='#e1e2de';c.fillRect(x-190,819,380,151)
  c.fillStyle='#817874';c.fillRect(x-62,925,124,3)
  // 公式配置図の下段。解像できる四文字の輪郭と英字列の濃淡を原図の格子から記録。
  const shape=['000001210111121010000000','000014652452451531000000','000015654564452542000000','000002422431122221000000','000000000000000000000000','011000000111010100000100','001222222222211222222110','000011000111100011000000']
  for(const [j,row]of shape.entries())for(let k=0;k<row.length;k++){
   c.fillStyle='rgba(36,34,34,'+(Number(row[k])*.141)+')'
   c.fillRect(x-138+k*11.5,1015+j*11.5,11.6,11.6)
  }
 }
 let i=0
 for(const a of ['A','B','C','D']){
  for(let j=1;j<=(a==='B'||a==='C'?2:6);j++,i++){
   c.fillStyle='#c83828';c.font='bold 104px Arial';c.fillText(a+'-'+j,128+256*(i%8),1247+187*Math.floor(i/8))
  }
 }
 return canvas
}

function shelter(scene,light,ground,mobile,sheet,[letter,ox,oz,a,width,lanes,levels]){
 const cs=Math.cos(a),sn=Math.sin(a)
 const flat=(u,v)=>[ox+u*cs-v*sn,oz+u*sn+v*cs]
 const xyz=(u,y,v)=>[ox+u*cs-v*sn,y,oz+u*sn+v*cs]
 const [X,Z]=flat(width*.5,10)
 const south=letter==='S19'
 const name=south?'S19 団体休憩所 ':'S18 団体休憩所 '+letter+' '
 const start=s=>workbench(scene,light,name+s,X,Z,18,ground)
 const open=(s,u)=>south?s===-1&&(u===5||u===10):s===1&&(letter==='D'&&u===5||letter==='A'&&u===10)
 const fit=start('白い上屋'),low=start('遠景の席')
 const labelPos=[],labelUV=[],labelIndex=[]
 let kit=fit
 const point=([u,y,v])=>xyz(u,y,v)
 const beam=(u,y,v,w,h,d,k,m,rot=0)=>kit.box(...xyz(u,y,v),w,h,d,a+rot,k,m)
 function rod(u,y,v,r,s,t,b,c,kind='普通',n=6){
  kit.pipe(xyz(u,y,v),xyz(r,s,t),b,c,kind,n)
 }
 function stop(u1,v1,u2,v2,w){fit.collide(flat(u1,v1),flat(u2,v2),w)}
 function panel(points,k,m='普通',indices=[0,1,2,0,2,3]){
  kit.surface(points.map(point),indices,k,m)
 }
 function print(u,y,v,w,h,angle,x0,y0,x1,y1){
  const id=labelPos.length/3
  for(const [x,z]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const [xx,yy,zz]=xyz(u+x*.5*w*Math.cos(angle),y+z*.5*h,v+x*.5*w*Math.sin(angle))
   labelPos.push(xx-X,yy,zz-Z)
   labelUV.push((x<0?x0:x1)/2048,1-(z>0?y0:y1)/1536)
  }
  labelIndex.push(id,id+1,id+2,id,id+2,id+3)
 }
 function column(u,v,top){
  beam(u,.032,v,.41,.064,.38,rail,steel)
  beam(u,top*.5,v,.179,top,.155,al)
  beam(u,.32,v,.219,.57,.209,0x916444)
  beam(u,.595,v,.229,.027,.217,0x674b39)
  stop(u-.088,v,u+.088,v,.19)
 }
 for(let u=0;u<=width;u+=5){
  for(const sign of [-1,1]){
   const v=10+10*sign
   column(u,v,3.48)
   // 膜の内側に銀色の登り梁と接合板。
   const hh=peak(10)-peak(-.42),len=Math.hypot(10.42,hh)
   const frame=new T.BoxGeometry(.124,.187,len)
   frame.rotateX(sign*Math.atan2(hh,10.42)).rotateY(-a).translate(...xyz(u,peak(4.79)-.158,10+5.21*sign))
   fit.mesh(frame,'普通',al)
   beam(u,3.36,v,.208,.31,.235,rail,steel)
   rod(u,2.39,v,u,3.83,v-sign*1.83,.052,0xd6d6d2,'普通',4)
   rod(u,5.82,10+1.81*sign,u,5.82,10,.043,al,'普通',4)
   if(u===0||u===width)for(const j of [5])column(u,10+sign*j,peak(10-j)-.19)
  }
  if(u===0||u===width){
   column(u,10,peak(10)-.16)
   const f=u?1:-1,b=u+f*.097
   beam(u,3.35,10,.14,.15,20.37,al)
   panel([[b,3.405,-.3],[b,3.405,20.3],[b,6.624,10]],0xe0e1df,'普通',[0,1,2])
   for(let v=5;v<=15;v+=2){
    beam(b,4.038,v,.05,1.19,1.53,0xb4b7b6)
    beam(b+f*.037,4.038,v,.045,1.128,1.478,0xd1d2d0)
   }
  }
 }
 // 膜は5m単位。張りと棟線を維持し、中央のわずかなたわみを端で戻す。
 for(const s of [1,-1]){
  const v=10+10*s
  beam(width/2,3.24,v,.19+width,.16,.15,al)
  beam(width/2,3.265,v+s*.43,.41+width,.135,.048,white)
  for(const j of [2.56,5.12,7.68])beam(width/2,peak(10-j)-.11,10+j*s,width,.096,.098,rim)
  for(let u=0;u<width;u+=5){
   const l=u===0?u-.17:u,r=u+5===width?width+.17:u+5
   const pts=[],ids=[]
   for(let j=0;j<=6;j++)for(let k=0;k<=6;k++){
    const t=k/6,offset=j*10.46/6
    const z=10+s*offset,y=peak(z)-.062*Math.sin(t*Math.PI)*Math.sin(.5+j*.41)
    pts.push(xyz(l+(r-l)*t,y,z))
    if(j&&k){
     const n=pts.length-1
     if(s>0)ids.push(n-8,n-1,n-7,n-1,n,n-7)
     else ids.push(n-8,n-7,n-1,n-1,n-7,n)
    }
   }
   fit.surface(pts,ids,u%10?0xf1f0ed:0xf3f2f0)
   if(u===0||u===width-5)for(const side of [-1,1]){
    const p=u+(side>0?.1:4.9),q=u+(side<0?.1:4.9)
    rod(p,.51,v,q,3.23,v,.011,rail)
    rod(p,3.25,v+s*.05,q,6.47,10,.009,rail)
   }
   if(!open(s,u)){
    // 木の格子を挟んだ外周。入口の切れ目を保つ。
    beam(u+2.5,.07,v,4.79,.085,.078,0x886447)
    beam(u+2.5,.782,v,4.79,.078,.078,0x916245)
    for(const n of [.135,1.71,3.29,4.865])beam(u+n,.422,v,.069,.775,.074,0x8d6341)
    stop(u+.11,v,u+4.89,v,.08)
   }
  }
 }
 beam(width/2,6.611,10,width+.41,.103,.14,rim)
 // 平面の16区画は各60席。6人掛けを10卓ずつ。中央の一列は間を空ける。
 const slots=south?southTables():[]
 if(south){
  for(const [u,z,cross] of slots){
   southSeat(low,xyz,a,u,z,cross,false)
   if(cross)stop(u,z-.924,u,z+.924,1.346)
   else stop(u-.924,z,u+.924,z,1.346)
  }
  southFittings({beam,rod,stop,print})
  // 妻側に座席列が迫るので、柱脚の実幅まで確保。
  for(const u of [0,width])for(const z of [0,5,10,15,20])stop(u-.205,z,u+.205,z,.38)
  for(const u of [5,10,15])for(const z of [0,20])stop(u-.205,z,u+.205,z,.38)
 }else{
 const letterNo='ABCD'.indexOf(letter),n0=[0,6,8,10][letterNo]
 for(const [n,u]of lanes.entries()){
  for(const [i,z]of levels.entries()){
   for(let s=-1;s<=1;s++){
    if(i===3&&s===0)continue
    const x=u+s*1.87
    const v=letter!=='D'||i!==3?z:s===-1?4.48:13.36
    slots.push([x,v,slots.length%7])
    stop(x-.873,v,x+.873,v,1.315)
    low.box(...xyz(x,.715,v),1.845,.057,.672,a,0xc99b71)
    for(const sign of [-1,1]){
     low.box(...xyz(x,.429,v+sign*.535),1.845,.044,.274,a,0xc4966c)
     low.box(...xyz(x+.67*sign,.23,v),.057,.46,1.07,a,0x484039)
    }
   }
  }
  for(let side=0;side<2;side++){
   const v=side?11.1:8.83
   const x=u+(u>width/2?1:-1)*2.63
   const num=2*(lanes.length-n-1)+1+side
   const ix=n0+num-1,ui=(ix%8)*256,vi=1154+187*Math.floor(ix/8)
   beam(x,.022,v,.41,.044,.39,rail)
   rod(x,.035,v,x,1.69,v,.019,al,steel,8)
   beam(x,1.582,v,.434,.299,.026,white)
   for(const sign of [-1,1])print(x,1.582,v+.019*sign,.428,.296,sign<0?Math.PI:0,ui+1,vi+2,ui+255,vi+181)
   stop(x-.04,v,x+.04,v,.09)
  }
 }
 const zSign=letter==='A' ? 20.36:letter==='D'?20.38:letter==='B'?19.49:.54
 const xSign=letter==='B'?width+.197:letter==='C'?-.197:.41
 const angle=letter==='B'?-Math.PI/2:letter==='C'?Math.PI/2:0
 beam(xSign,.025,zSign,.68,.05,.49,rail,'普通',angle)
 beam(xSign,1.018,zSign,.566,1.96,.164,white,'普通',angle)
 print(xSign-Math.sin(angle)*.086,1.025,zSign+Math.cos(angle)*.086,.559,1.931,angle,letterNo*512+76,0,letterNo*512+436,1148)
 stop(xSign-.27*Math.cos(angle),zSign-.27*Math.sin(angle),xSign+.27*Math.cos(angle),zSign+.27*Math.sin(angle),.184)
 }
 const core = fit.end(),benches=low.end()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(labelPos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(labelUV,2))
 geo.setIndex(labelIndex);geo.computeVertexNormals()
 const signs=new T.Mesh(geo,sheet);signs.name=south?'S19・入口と6区画の案内':letter+'棟と各区画の案内';core.group.add(signs)
 core.group.userData.seats=slots.length*6
 function small(){
  const detail=start('天板、腰掛け、格子、金物')
  kit=detail
  // 連結する机の黒い丸脚は座面の下で地面まで曲げ戻す。
  if(south)for(const [u,z,cross] of slots)southSeat(kit,xyz,a,u,z,cross,true)
  else for(const [u,z,p] of slots){
   const x=u, y=.727
   for(let i=0;i<7;i++)beam(x,y,z+(i-3)*.097,1.849,.041,.092,rowColour[(i+p)%7])
   for(const s of [-1,1]){
    for(let i=-1;i<=1;i++)beam(x,.431,z+s*.535+i*.092,1.849,.035,.088,rowColour[(p+i+7)%7])
    const k=x+s*.697
    beam(k,.688,z,.046,.044,.636,foot)
    rod(k,.084,z,k,.684,z,.0245,foot)
    for(const v of [-1,1]){
     beam(k,.394,z+v*.535,.061,.037,.29,foot)
     rod(k,.06,z+v*.52,k,.408,z+v*.52,.022,foot)
     rod(k,.026,z+v*.43,k,.062,z+v*.52,.0215,foot)
     rod(k,.026,z+v*.10,k,.026,z+v*.43,.0215,foot)
     rod(k,.026,z+v*.10,k,.084,z,.0215,foot)
     rod(k,.348,z,k,.594,z+v*.227,.013,foot,undefined,5)
    }
   }
  }
  for(const s of [-1,1]){
   const v=10+s*10
   for(let u=0;u<=width;u+=5){
    beam(u,3.336,v,.18,.25,.186,0xaaaead,steel)
    for(let h=0;h<3;h++){
     beam(u,3.08+h*.11,v,.231,.023,.199,0x868987,steel)
     for(const side of [-1,1])beam(u+side*.057,3.386+h*.073,v+s*.117,.028,.029,.021,rail)
    }
    rod(u,peak(10)+.002,10,u,peak(-.445)+.003,10+s*10.445,.015,rim)
    if(u===width||open(s,u))continue
    // 納入写真の菱格子。左右方向をずらし、端の材料を笠木で切る。
    for(let j=-3;j<28;j++)for(const d of [-1,1]){
     const start=u+.167+j*.168,lo=Math.max(0,u+.162-start),hi=Math.min(.659,u+4.838-start)
     if(hi-lo<.024)continue
     const vv=v+d*.018,pa=lo+.096,pb=hi+.096
     const y1=d>0?pa:.85-pa,y2=d>0?pb:.85-pb
     panel([[start+lo,y1-.029,vv],[start+hi,y2-.029,vv],[start+hi,y2+.029,vv],[start+lo,y1+.029,vv]],d>0?0x9b633b:0xb57d4b)
    }
   }
  }
  for(const u of [0,width]){
   const f=u?1:-1
   for(let v=5;v<=15;v+=2)for(let i=0;i<8;i++)beam(u+f*.17,3.553+i*.137,v,.097,.054,1.43,white)
   for(const v of [0,5,10,15,20])beam(u+f*.095,2.78,v,.022,.277,.11,al,steel)
  }
  return detail.end().group
 }
 let near=null
 return {
  test:core.block,
  update(p){
   const dx=p.x-X,dz=p.z-Z
   const u=Math.max(0,Math.abs(dx*cs+dz*sn)-width/2)
   const v=Math.max(0,Math.abs(dz*cs-dx*sn)-10)
   const far=Math.hypot(u,v,Math.max(p.y-5,0))
   core.group.visible=far<204
   signs.visible=far<55
   const close=far<(mobile?28:45)
   if(close&&!near)near=small()
   if(near)near.visible=close
   benches.group.visible=!close&&far<92
   if(far>105&&near){
    for(const m of near.children){m.geometry.dispose();m.material.dispose()}
    scene.remove(near);near=null
   }
  }
 }
}

export function groupShelters(scene,light,ground,mobile){
 const sheet=printedPanel(light,10,lettering)
 const tents=halls.map(h=>shelter(scene,light,ground,mobile,sheet,h))
 const south=shelter(scene,light,ground,mobile,printedPanel(light,10,southSheet),southHall)
 const plaza=progressSeats(scene,light,ground)
 return {
  block(x,z){
   if(z>=66&&z<=98&&x>=-131&&x<=-101)return south.test(x,z)||plaza.westBlock(x,z)
   if(z>40)return plaza.block(x,z)
   return x>=-115&&x<=-66&&z>=-42&&tents.some(q=>q.test(x,z))
  },
  update(p){south.update(p);plaza.update(p);for(const q of tents)q.update(p)}
 }
}
