import {outlines as eastPostOutlines,catalog as eastPostCatalog} from './venue-outlines.js'
import {fixedPrint} from './static-memory.js'
// 117-3の左から1、2、4基目。3基目の東ゲート広場案内所はgate-screen.jsに既設。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const bases=[
 [480.033,-122.604,.64593,0],
 [489.704,-107.267,1.31023,1],
 [454.501,-88.886,1.47513,2],
 // East-065。06OC95892E、植込み南の左向き案内。117-3の右向きとは別。
 [443.964,-154.184,1.86447,3],
 // East-068。点字線が折れる奥の案内。06OC95891E。
 [467.789,-239.886,.24825,4],
 // East-056・057、点群06OC95990E。手前の灯柱とは別。
 [481.875,52.378,-.327,5],
 [-766.791,-493.218,2.172935,6],
 [174.452,186.035,2.364921,7]
]
export function plazaPostBlocked(x,z){
 if(Math.abs(x-370.426)<1.1&&Math.abs(z+79.258)<1.1){
  const i=x-370.426,j=z+79.258,c=Math.cos(1.33518),s=Math.sin(1.33518)
  return Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.5745),Math.max(0,Math.abs(j*c-i*s)-.222))<.19
 }

 if(Math.abs(x-eastRest[0])<.62&&Math.abs(z-eastRest[1])<.62){
  const [X,Z,a]=eastRest,c=Math.cos(a),s=Math.sin(a),i=x-X,j=z-Z
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.203),Math.max(0,Math.abs(j*c-i*s)-.079))<.19)return true
 }
 if(Math.abs(x-villageName[0])<.63&&Math.abs(z-villageName[1])<.63){
  const [X,Z,a]=villageName,c=Math.cos(a),s=Math.sin(a),i=x-X,j=z-Z
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.215),Math.max(0,Math.abs(j*c-i*s)-.095))<.19)return true
 }
 if((x<443||x>491||z< -241||z>54||(z> -87&&z<51))&&(Math.abs(x+766.791)>1||Math.abs(z+493.218)>1)&&(Math.abs(x-174.452)>1||Math.abs(z-186.035)>1))return false
 for(const [a,b,t] of bases){
  const i=x-a,j=z-b,c=Math.cos(t),s=Math.sin(t)
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.46),Math.max(0,Math.abs(j*c-i*s)-.21))<.19)return true
 }
 return false
}
// 134-1の6停留所と略図。強調列は各設置地点の表示に合わせる。
// 西側の距離値、経路の色線の延長、各駅の英文は未判読。
export function moverRoute(p,stopIndex,accent){
   p.save()
   const ink='#30333f'
   p.textBaseline='alphabetic'
   p.scale(p.canvas.width/448,p.canvas.height/1456)
   p.fillStyle='#a6a8ab';p.fillRect(41,982,366,3)
   p.lineWidth=13;p.lineJoin='round';p.strokeStyle='#a7a9ae'
   p.beginPath();p.moveTo(391,1033);p.lineTo(55,1033);p.lineTo(55,1012);p.lineTo(391,1012);p.lineTo(391,1033);p.stroke()
   p.strokeStyle=accent
   if(stopIndex===3||stopIndex===4){
     p.beginPath()
     if(stopIndex===3){p.moveTo(254,1042);p.lineTo(254,1015);p.lineTo(122,1015)}
     else{p.moveTo(319,1042);p.lineTo(319,1031);p.lineTo(385,1031)}
     p.stroke()
   }
   const stops=['西ゲート北ターミナル','西ゲート南停留所','リング東停留所','東ゲート南停留所','東ゲート北停留所','リング西ターミナル']
   for(const [i,name] of stops.entries()){
    const x=[56,122,188,254,319,389][i],selected=i===stopIndex
    if(selected){
     p.fillStyle=accent;p.beginPath();p.roundRect(x-20,1014,40,219,20);p.fill()
    }
    p.fillStyle='#fff';p.beginPath();p.arc(x,1033,5,0,Math.PI*2);p.fill()
    p.lineWidth=2;p.beginPath();p.arc(x,1066,16,0,Math.PI*2);p.fill();p.strokeStyle=selected?'#fff':ink;p.stroke()
    p.fillStyle=selected?accent:ink;p.font='bold 23px sans-serif';p.textAlign='center';p.fillText(String(i+1),x,1074)
    p.fillStyle=selected?'#fff':ink;p.font='bold 13px sans-serif'
    for(const [j,ch] of Array.from(name).entries()){
     if(ch==='ー')p.fillRect(x+3,1088+14*j,1.4,12)
     else p.fillText(ch,x+4,1100+14*j)
    }
   }
   // 134-1下端の外周と色点。駅番号は帯と同じ順に左上から反時計回り。
   p.lineWidth=2.5;p.strokeStyle='#696e77';p.fillStyle='#e2e4e5';p.beginPath()
   for(const [x,y] of [[108,1303],[165,1246],[175,1257],[159,1277],[195,1302],[216,1281],[299,1311],[312,1302],[334,1323],[289,1359],[281,1383],[258,1399]])p.lineTo(x,y)
   p.bezierCurveTo(218,1410,193,1398,178,1370)
   p.lineTo(150,1361);p.lineTo(164,1339);p.closePath();p.fill();p.stroke()
   for(const [x,y,color] of [[137,1294,'#8b936a'],[168,1321,'#7c898d'],[193,1355,'#c16f79'],[232,1324,'#75a5cc'],[232,1343,'#cebf70'],[222,1369,'#82688b'],[253,1363,'#81a785'],[290,1346,'#c74557']]){
     p.beginPath();p.arc(x,y,7,0,Math.PI*2);p.fillStyle=color;p.fill()
   }
   for(const [i,[x,y]] of [[161,1281],[161,1345],[254,1396],[288,1371],[287,1311],[195,1301]].entries()){
     p.beginPath();p.arc(x,y,12,0,Math.PI*2);p.fillStyle='#fff';p.fill();p.strokeStyle=i===stopIndex?accent:'#7c8088';p.stroke()
     p.fillStyle=i===stopIndex?accent:ink;p.font='bold 16px sans-serif';p.fillText(String(i+1),x,y+6)
   }
   p.restore()
}

// 筐体と印刷の表示を揃える。遠景でも同じ原稿を縮小作図し、近景の解像度は維持。
// 画面外・深度パスでは作図しない。携帯の転送後は画像寸法を判定に使わない。
export function rangePrint(tex,face,paint,near,keep){
 let detail=0,next=0
 function release(){
   if(!detail)return
   tex.dispose();tex.image=null;tex.onUpdate=null;detail=0
 }
 face.onBeforeRender=(_renderer,_scene,_camera,_geometry,material)=>{
   if(material!==face.material||!next||detail===next)return
   release()
   tex.image=paint(next)
   detail=next
   fixedPrint(tex)
   tex.needsUpdate=true
 }
 return (distance2,visible)=>{
   face.visible=visible
   next=visible?(distance2<near*near||(detail===1&&distance2<keep*keep)?1:.125):0
   if(!visible||(detail===1&&next!==1))release()
 }
}

function printFace(k,back=false,ratio=1){
 const a=document.createElement('canvas')
 a.width=448*ratio;a.height=1456*ratio
 const p=a.getContext('2d'),ink='#30333f'
 p.scale(ratio,ratio)
 p.fillStyle='#f8f8f6';p.fillRect(0,0,448,1456)
 function label(s,x,y,font){
  p.fillStyle=ink;p.font='500 '+font+'px sans-serif';p.textAlign='center';p.fillText(s,x,y)
 }
 function vertical(s,x,y,w){
  p.save();p.translate(x,y);p.rotate(Math.PI/2);label(s,0,0,w);p.restore()
 }
 function arrow(x,y,r){
  p.strokeStyle=ink;p.lineWidth=9;p.lineJoin='round'
  p.beginPath();p.moveTo(x-68*r,y);p.lineTo(x+68*r,y);p.lineTo(x+13*r,y-58)
  p.moveTo(x+68*r,y);p.lineTo(x+13*r,y+58);p.stroke()
 }
 if(k===7){
  Array.from('調和の広場').forEach((s,i)=>label(s,264,145+i*88,82))
  vertical('Harmony Plaza',160,331,54)
  return a
 }
 if(k===6){
  // Kaze-36・37。白い貼紙の本文、裏面の表示は未確認。
  p.fillStyle=ink
  p.beginPath()
  for(const [x,y] of [[148,108],[267,108],[227,66],[250,66],[301,118],[250,177],[226,177],[267,128],[148,128]])p.lineTo(x,y)
  p.closePath();p.fill()
  p.fillStyle=ink;p.beginPath();p.arc(224,341,94,0,Math.PI*2);p.fill()
  p.fillStyle='#f8f8f6'
  for(const x of [188,259]){
   p.beginPath();p.arc(x,287,12,0,Math.PI*2);p.fill()
   p.beginPath();p.roundRect(x-23,304,46,56,9);p.fill()
   for(const s of [-1,1])p.fillRect(x+s*9-6,349,12,48)
  }
  p.beginPath();p.moveTo(174,322);p.lineTo(158,364);p.lineTo(218,364);p.lineTo(202,322);p.fill()
  Array.from('トイレ').forEach((s,i)=>label(s,268,522+i*88,84))
  vertical('Toilets',175,569,54)
  p.fillStyle='#ebeef1';p.fillRect(117,764,216,153)
  p.strokeStyle='#c6c9d1';p.lineWidth=2;p.strokeRect(117,764,216,153)
  return a
 }
 if(!k){
  // East-018。下端の読みは表題の読み下し。細字の字体は未確定。
  function ja(s,x,y,h){
   Array.from(s).forEach((v,i)=>{
    if(v==='ー'){p.fillStyle=ink;p.fillRect(x-3,y+(i-.79)*h,6,h*.81)}
    else label(v,x,y+i*h,h*.87)
   })
  }
  ja('東ゲート広場',284,171,91)
  vertical('East Gate Plaza',176,330,49)
  ja('ひがしゲートひろば',239,1043,39)
 }else if(k===1){
  function zone(x,y,w,s,color){
   p.fillStyle=color;p.beginPath();p.roundRect(x-47,y-47,w,94,47);p.fill()
   if(s){
    p.fillStyle='#fff';p.textAlign='center';p.font='bold 56px sans-serif';p.fillText(s,x,y+20)
   }
  }
  function turn(x,y,r){
   p.strokeStyle=ink;p.lineWidth=10;p.lineJoin='round'
   p.beginPath();p.moveTo(x-35*r,y+45);p.lineTo(x-35*r,y-17);p.lineTo(x+35*r,y-17)
   p.lineTo(x+9*r,y-43);p.moveTo(x+35*r,y-17);p.lineTo(x+9*r,y+9);p.stroke()
  }
  if(back){
   // East-028。短辺を右に見る面。帯の数字と黄色区画の字は保留。
   p.save();p.translate(74,83);p.rotate(-Math.PI/2);p.scale(.6,.6);arrow(0,0,1);p.restore()
   for(const [x,y,s,color] of [[76,204,'P','#289b82'],[179,204,'C','#52a9d5'],[282,204,'','#dec75e'],
    [76,325,'X','#86618d'],[179,325,'S','#df8d51'],[282,325,'W','#41608c'],[76,446,'L','#8cbc61']])zone(x,y,94,s,color)
   zone(179,446,281,'E','#cd465e')
   zone(76,894,169,'E','#cd465e')
   p.save();p.translate(78,786);p.scale(.56,.56);arrow(0,0,-1);p.restore()
   turn(75,1119,-1);turn(366,1331,1)
   for(const y of [722,1053,1253]){
    p.fillStyle='#bfc0c2';p.fillRect(27,y,394,2)
   }
  }else{
   // East-019/020。上の表示とは別に、下段は東ゲート付近の地図。
   zone(74,185,94,'E','#cd465e')
   zone(331,509,155,'E','#cd465e')
   p.save();p.beginPath();p.rect(16,610,416,569);p.clip()
   p.fillStyle='#f1e5e7';p.fillRect(16,610,416,569)
   const x=489.704,z=-107.267,a=1.31023,c=Math.cos(a),s=Math.sin(a)
   const project=(u,v)=>[231+1.55*((u-x)*c+(v-z)*s),895+1.55*(-(u-x)*s+(v-z)*c)]
   for(const [zone,...parts]of eastPostOutlines){
    p.beginPath()
    for(const part of parts){
     p.moveTo(...project(part[0]/2,part[1]/2))
     for(let j=2;j<part.length;j+=2)p.lineTo(...project(part[j]/2,part[j+1]/2))
     p.closePath()
    }
    p.fillStyle=zone==='E'?'#efb0b0':zone==='P'?'#bad9ca':zone==='C'?'#c7deea':'#dbd7cf'
    p.fill('evenodd');p.strokeStyle='#9e929d';p.lineWidth=1.5;p.stroke()
   }
   for(const [code,,u,v]of eastPostCatalog){
    const [i,j]=project(u,v)
    if(i<34||i>412||j<630||j>1159)continue
    label(code,i,j,15)
   }
   p.fillStyle='#b63242';p.fillRect(197,883,68,24)
   p.fillStyle='#fff';p.font='bold 15px sans-serif';p.fillText('現在地',231,901)
   p.restore()
  }
 }else{
  if(k>=4){p.save();p.translate(0,-157)}
  else arrow(224,136,k===3&&!back?-1:1)
  p.lineWidth=8;p.strokeStyle=ink
  p.beginPath();p.arc(224,327,89,0,Math.PI*2);p.stroke()
   p.fillStyle=ink;p.beginPath();p.roundRect(159,296,130,55,9);p.fill()
   p.fillStyle='#f8f8f6'
   for(const x of [165,197,229,261])p.fillRect(x,302,23,31)
   for(const x of [181,267]){
    p.beginPath();p.arc(x,350,13,0,Math.PI*2);p.fill()
    p.fillStyle=ink;p.beginPath();p.arc(x,350,9,0,Math.PI*2);p.fill()
    p.fillStyle='#f8f8f6'
   }
  vertical('e Mover',204,638,76)
  if(k>=4){
   p.restore()
   // 134-1の④⑤と東ゲートの両乗場を照合。英語の細字は保留。
   p.fillStyle='#b7b9bf';p.fillRect(113,689,222,3)
   p.beginPath();p.lineWidth=7;p.strokeStyle=ink;p.arc(224,788,52,0,Math.PI*2);p.stroke()
   label(k===5?'4':'5',224,813,68)
   const stopName=k===5?'東ゲート南停留所':'東ゲート北停留所'
   for(const [j,ch] of Array.from(stopName).entries()){
    if(ch==='ー')p.fillRect(252,912+j*59-44,4,44)
    else label(ch,254,912+j*59,51)
   }
  }
  if(k===2||k===3){
   // East-041の接写とEast-065。赤い縦帯は5、経路の上段は右へ曲がる。
   // 116-2・118-1は4列目に赤帯。距離値が潰れるため90mを転用しない。
   const stopIndex=k===2?3:4
   if(k===3)label('90m',224,892,52)
   p.resetTransform()
   moverRoute(p,stopIndex,'#cd3855')
  }
 }
 return a
}
// Kaze-14。259-4は同じ地点で259-3の隣を向く。下段の番号と裏面は読めない。
const villageName=[-633.378,-613.029,2.125]
function villageLabel(){
 const canvas=document.createElement('canvas')
 canvas.width=320;canvas.height=1440
 const p=canvas.getContext('2d')
 p.fillStyle='#383d4e';p.fillRect(0,0,320,1440)
 p.fillStyle='#efeff2';p.textAlign='center';p.font='bold 54px sans-serif'
 for(const [i,c]of Array.from('フューチャーライフヴィレッジ').entries()){
  const y=95+i*53
  if(c==='ー')p.fillRect(178,y-40,6,45)
  else p.fillText(c,181,y,56)
 }
 p.save();p.translate(110,55);p.rotate(Math.PI/2);p.textAlign='left';p.font='bold 37px sans-serif'
 p.fillText('Future Life Village',0,0,446);p.restore()
 p.fillStyle='#81828c';p.fillRect(18,926,284,2)
 for(const [i,lines] of [['フューチャーライフ','エクスペリエンス'],['TEAM EXPO','パビリオン']].entries()){
  const y=967+i*84
  p.fillStyle='#83b452';p.beginPath();p.roundRect(24,y,48,32,12);p.fill()
  p.fillStyle='#f3f3f5';p.textAlign='left';p.font='20px sans-serif'
  lines.forEach((line,j)=>p.fillText(line,85,y+15+j*23,218))
 }
 return canvas
}
const eastRest=[457.945,-171.02,.47745]
function restMarker(scene,light,row){
 const [x,z,a]=row,corner=row===villageName
 const root=new T.Group()
 root.name=corner?'ヴィレッジ角の施設名柱':'団体休憩所 東・路側案内'
 root.position.set(x,0,z);root.rotation.y=-a
 if(corner)root.scale.set(.43/.406,1.95/1.91,.19/.157)
 const base=new T.Mesh(new T.BoxGeometry(.742,.016,.624),light.material(5,null,[.72,.73,.75]))
 base.position.y=.008;root.add(base)
 const box=new T.Mesh(new T.BoxGeometry(.406,1.91,.157),light.material(5,null,[.20,.22,.27]))
 box.position.y=.963;root.add(box)
 const draw=corner?villageLabel:()=>{
 const page=document.createElement('canvas')
 page.width=228;page.height=1080
 const p=page.getContext('2d')
 p.fillStyle='#383d4e';p.fillRect(0,0,228,1080)
 p.fillStyle='#f1f1ee';p.beginPath();p.arc(114,93,54,0,2*Math.PI);p.fill()
 p.fillStyle='#383d4e'
 for(const [u,v] of [[114,76],[91,102],[137,102]]){
  p.beginPath();p.arc(u,v,7,0,2*Math.PI);p.fill()
 }
 p.lineWidth=6;p.strokeStyle='#383d4e';p.beginPath();p.moveTo(81,116);p.lineTo(114,86);p.lineTo(147,116);p.stroke()
 p.fillStyle='#f1f1ee';p.textAlign='center';p.font='49px sans-serif'
 for(const [i,ch] of Array.from('団体休憩所 東').entries())p.fillText(ch,148,205+i*54)
 p.save();p.translate(70,342);p.rotate(Math.PI/2);p.font='30px sans-serif';p.fillText('East Group Rest Area',0,0,357);p.restore()
 return page
 }
 const tex=new T.Texture();tex.anisotropy=4
 const face=new T.Mesh(new T.PlaneGeometry(.404,1.905),light.material(10,tex,[1,1,1]))
 face.position.set(0,.964,.080);root.add(face)
 const shade=contacts(root);shade(0,0,.41,.16,.45,0,.018,.13);shade.add()
 scene.add(root)
 return {root,faces:[[tex,face,draw]]}
}
function makePosts(scene,light,rows){
 const faces=[]
 const root=new T.Group();root.name='東ゲート広場・案内柱'
 const dark=light.material(5,null,[.27,.26,.29]),edge=light.material(5,null,[.16,.17,.21]),paper=light.material(5,null,[1.1,1.1,1.12])
 const shade=contacts(root)
 for(const [x,z,t,k]of rows){
  const post=new T.Group()
  post.rotation.y=-t;post.position.set(x,0,z);root.add(post)
  function box(w,h,d,u,y,v,mat){
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(u,y,v);post.add(m)
  }
  box(.909,.342,.416,0,.171,0,dark)
  box(.919,2.955,.418,0,1.813,0,edge)
  if(k!==1&&k!==3&&k!==5&&k!==7)box(.894,2.921,.006,0,1.815,-.211,paper)
  for(const sign of [-1,1])box(.005,2.918,.396,.46*sign,1.818,0,paper)
  // 116-2・118-1。案117丁の両短辺にある白い掲示の上下分割。
  if(k===2){
   const bands=[[1.335,.502,[.71,.76,.86]],[1.54,.016,[.22,.26,.34]],[1.355,.033,[.57,.17,.23]],[1.17,.12,[.24,.36,.59]]]
   for(const [y,h,color]of bands){
    const mat=light.material(5,null,color)
    for(const sign of [-1,1])box(.003,h,.358,sign*(h>.5?.465:.469),y,0,mat)
   }
  }
  // 158-2 と149-4の左短辺。本文は判読不能、掲示面の区分のみ。
  if(k===3||k===5){
   for(const [y,h,col]of [[1.30,.53,[.68,.73,.82]],[1.47,.02,[.29,.32,.39]],[1.28,.04,[.59,.17,.22]],[1.11,.14,[.24,.35,.57]]]){
    box(.003,h,.361,y===1.30?-.465:-.469,y+(k===5?.29:0),0,light.material(5,null,col))
   }
  }
  const texture=new T.Texture();texture.anisotropy=4
  const side=new T.Mesh(new T.PlaneGeometry(.889,2.911),light.material(10,texture,[1,1,1]))
  side.position.set(0,1.814,.212);post.add(side);faces.push([texture,side,ratio=>printFace(k,false,ratio)])
  if(k===1||k===3||k===5||k===7){
   const reverse=k===7?texture:new T.Texture();reverse.anisotropy=4
   const rear=new T.Mesh(side.geometry,light.material(10,reverse,[1,1,1]))
   rear.position.set(0,1.814,-.212);rear.rotation.y=Math.PI;post.add(rear);faces.push([reverse,rear,ratio=>printFace(k,true,ratio)])
  }
  shade(x,z,.916,.417,.53,-t,.004,.186)
 }
 shade.add();scene.add(root)
 return {root,faces}
}

function loadFace(tex,face,draw){
 if(!tex.image){
  tex.image=draw()
  fixedPrint(tex)
  tex.needsUpdate=true
 }
 face.visible=true
}
// East-049。06OC95893Dの高さ2.70・1.65・1.05mにある赤帯を正面と照合。
function crossingPost(scene,light){
 const root=new T.Group()
 root.name='東口・大屋根からの誘導柱'
 root.position.set(370.426,0,-79.258);root.rotation.y=-1.33518
 const edge=light.material(5,null,[.17,.18,.22]),white=light.material(5,null,[1.07,1.07,1.11])
 function box(w,h,d,y,mat,x=0,z=0){
  const part=new T.Mesh(new T.BoxGeometry(w,h,d),mat)
  part.position.set(x,y,z);root.add(part)
 }
 box(1.038,.315,.384,.1575,edge)
 box(1.149,3.594,.444,2.106,edge)
 for(const k of [-1,1])box(.005,3.55,.415,2.106,white,k*.576)
 box(1.121,3.55,.004,2.106,white,0,-.224)
 const sheet=document.createElement('canvas')
 sheet.width=336;sheet.height=1065
 const ctx=sheet.getContext('2d');ctx.scale(.6,.6)
 ctx.fillStyle='#f7f7fa';ctx.fillRect(0,0,560,1775)
 ctx.strokeStyle='#303845';ctx.lineWidth=9;ctx.lineJoin='round'
 function arrow(x,y,a,turn=false){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath()
  if(turn){ctx.moveTo(-41,54);ctx.lineTo(-41,0)}else ctx.moveTo(-35,0)
  ctx.lineTo(38,0);ctx.moveTo(7,-30);ctx.lineTo(38,0);ctx.lineTo(7,30);ctx.stroke();ctx.restore()
 }
 function route(x,y,w,code){
  ctx.fillStyle='#c6324e';ctx.beginPath();ctx.roundRect(x,y,w,89,44);ctx.fill()
  ctx.fillStyle='white';ctx.font='bold 50px sans-serif';ctx.textAlign='center'
  ctx.fillText(code,x+w/2,y+62,w-24)
 }
 arrow(88,76,-Math.PI/2)
 // 142-1の上段の案内印。小さな行先の語は未確定。
 ctx.fillStyle='#36414c';ctx.beginPath();ctx.arc(71,148,24,0,2*Math.PI);ctx.fill()
 ctx.fillStyle='white';ctx.font='bold 41px sans-serif';ctx.textAlign='center';ctx.fillText('i',71,163)
 ctx.fillStyle='#bd4960';ctx.beginPath();ctx.arc(71,230,24,0,2*Math.PI);ctx.fill()
 arrow(89,440,Math.PI)
 route(40,503,152,'E 03')
 ctx.save();ctx.translate(177,0);ctx.scale(-1,1);arrow(88,700,0,true);ctx.restore()
 arrow(465,1032,0)
 route(328,1082,198,'E 04,07')
 arrow(467,1292,0,true)
 // 最下段の数字は読めないため、識別できるEだけ。
 route(328,1355,198,'E')
 ctx.lineWidth=2;ctx.strokeStyle='#d7d9dc'
 for(const y of [376,636,966,1239]){ctx.beginPath();ctx.moveTo(16,y);ctx.lineTo(544,y);ctx.stroke()}
 const tex=new T.CanvasTexture(sheet);tex.anisotropy=4;fixedPrint(tex)
 const front=new T.Mesh(new T.PlaneGeometry(1.121,3.55),light.material(10,tex,[1,1,1]))
 front.position.set(0,2.106,.225);root.add(front)
 const shade=contacts(root);shade(0,0,1.038,.384,.48,0,.003,.19);shade.add()
 scene.add(root);return root
}
export function eastPlazaPosts(scene,light){
 let crossing
 const original=makePosts(scene,light,bases.slice(0,3))
 const pending=original.faces.map(([tex,face,draw])=>[face.parent,rangePrint(tex,face,draw,100,125)])
 const extra=[...bases.slice(3),eastRest,villageName],cache=[]
 return p=>{
  const near=(p.x-370.426)**2+(p.z+79.258)**2+p.y*p.y<110**2
  if(near&&!crossing)crossing=crossingPost(scene,light)
  if(crossing)crossing.visible=near
  for(const [post,update]of pending){
   const q=post.position
   const r=(p.x-q.x)**2+(p.z-q.z)**2+p.y*p.y
   post.visible=r<220*220
   update(r,post.visible)
  }
  for(let i=0;i<extra.length;i++){
   const row=extra[i],r=(p.x-row[0])**2+(p.z-row[1])**2+p.y*p.y
   if(!cache[i]&&r<110*110)cache[i]=(row===eastRest||row===villageName)?restMarker(scene,light,row):makePosts(scene,light,[row])
   const group=cache[i]
   if(!group)continue
   group.root.visible=r<110*110
   for(const data of group.faces){
    const [tex,face]=data
    if(r<110*110)loadFace(...data)
    else if(r>125*125){
     if(tex.image){tex.dispose();tex.image=null}
     face.visible=false
    }else face.visible=!!tex.image
   }
  }
 }
}
