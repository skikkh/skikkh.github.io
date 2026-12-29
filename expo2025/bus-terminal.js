import {京阪掲示,京阪運行,高速運行,降車運行} from './bus-print-lines.js'
import {traces} from './bus-stop-print.js'
// 第1交通ターミナル。西ゲートの座標系。協会の旅客船案内図にないC-8は
// 神姫バスの案内、5月14日の実写と配置図、オルソの折れ曲がりを合わせた。
import * as T from './lib/three.module.min.js'
import {terminalGround} from './bus-terminal-ground.js'
import {batch} from './scenery.js'
import {contacts} from './contacts.js'
import {fixedPrint} from './static-memory.js'
import {incandescent} from './fixtures.js'
const iron=0x26272d,grey=0x95989c,silver=0xb5b9be,pale=0xd9dbda,paint=0xdddedc,yellow=0xe2b447
const half=Math.PI/2,arm=Math.PI/3
// x,z,回転、長さ、柱間数、車道側、列先頭番号、柱の通り、番号間隔、末尾番号
const rows=[
 [48.75,240.13,0,222,37,-1,'A',1,4,4,9],
 [46.25,190.75,0,198.875,37,1,'B',1,2,4,9],
 [19.375,172.83,0,175.875,29,-1,'C',1,3,4,7],
 [-156.5,172.83,.525,5.91,1,-1,'C',0,0,0,-1],
 [-161.616,175.79,arm,13.27,2,-1,'C',8,1,0,8],
 [-122.75,124.1,0,47.55,8,1,'D',7,2,0,7],
 [-170.30,124.1,arm,54.25,9,1,'D',8,1,3,10]
]
function tone(key,i){
 if(key==='A')return i===1||i===9?0xe4e5e1:i<6?0xe2c340:0x36a063
 if(key==='B'&&i<=7)return 0xd59440
 if(key==='C'&&i<=5)return 0x2d60a6
 if(key==='D')return i===7?0xe4e5e1:0x46acbe
 return 0x747884
}
function word(c,text,x,y,size,width,color){
 c.fillStyle=color;c.font='600 '+size+'px "Hiragino Sans",sans-serif'
 c.textBaseline='middle';c.textAlign='center';c.fillText(text,x,y,width)
}
function number(c,id,color,side){
 const ink=[0xe4e5e1,0xe2c340,0xd59440].includes(color)?'#24262b':'#f3f1ed'
 c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fillRect(0,0,256,176)
 if(id==='D-7'){
  const x=side?179:128
  word(c,'駅シャトル',x,20,22,132,ink)
  word(c,'降車',x,58,42,113,ink)
 }
 if(id==='C-1'){
  const x=side?192:134
  c.fillStyle='#8bb4de';c.fillRect(x-43,2,87,73)
  word(c,'大阪 南',x,22,24,81,'#263948');word(c,'中之島',x,56,25,83,'#263948')
 }
 word(c,id,128,121,68,209,ink)
}
// 5/14 16:11のC-8。表示されている7便だけ。画面の時計を会場時計と連動させない。
function schedule(c){
 const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const white='#e3edec',black='#111720'
 const text=(s,x,y,size,w,col=white)=>word(c,s,x,y,size,w,col)
 fill(0,0,1024,576,black);fill(161,0,863,74,'#334566')
 text('C-8',80,43,59,144);text('高速バスのりば ②',379,24,24,248)
 text('Expressway Bus ②',379,54,17,248)
 text('現在時刻/Time',915,20,17,160);text('16:11',915,51,31,157)
 fill(187,25,57,24,white)
 for(let x=192;x<236;x+=10)fill(x,28,8,10,'#334566')
 for(const x of [199,230]){c.beginPath();c.arc(x,48,6,0,Math.PI*2);c.fillStyle=white;c.fill()}
 fill(161,74,863,40,white)
 for(const [x,ja,en] of [[207,'定刻','Departure'],[314,'状況','Status'],[612,'行先','Destination'],[925,'運行会社','Company']]){
  text(ja,x,85,16,82,black);text(en,x,103,12,86,black)
 }
 for(const [i,t] of ['16:30','17:00','17:30','17:45','18:00','18:30','19:00'].entries()){
  const y=114+60*i
  if(i%2)fill(161,y,863,60,'#232834')
  text(t,207,y+29,27,85)
  const s=i===3?'姫路駅北口':i===5?'神戸三宮駅　経由　神戸空港':'神戸三宮駅'
  const e=i===3?'To Himeji Station North Exit':i===5?'To Kobe Airport via Kobe-Sannomiya Station':'To Kobe-Sannomiya Station'
  text(s+' 方面',395+(s.length+3)*9,y+17,19,405)
  text(e,395+Math.min(200,e.length*4.1),y+42,15,403)
  text('神姫バス',912,y+17,19,153);text('Shinki Bus',912,y+42,15,152)
 }
 fill(161,534,863,42,'#b5c3ce')
}
// 乗り場番号を共通の版にまとめる。車路に背を向けた面と通路方向の面を区別。
// 5/14にC-8筐体右上に貼られていた、神戸線と姫路線の2表。
// GW臨時便も原紙どおりに注記。目視できない紙の裏に印字しない。
function timetable(c){
 const black='#182337',blue='#225790',red='#b45866'
 const put=(t,x,y,size,w,k=black)=>word(c,t,x,y,size,w,k)
 c.fillStyle='#efeee9';c.fillRect(0,0,1024,718)
 put('万博会場（夢洲第１交通ターミナル）→ 神戸三宮・神戸空港',344,34,22,634)
 put('混み合います！',885,34,22,202,red)
 function grid(xs,ys){
  c.strokeStyle='#9fadb9';c.lineWidth=1.1
  for(const x of xs){c.beginPath();c.moveTo(x,ys[0]);c.lineTo(x,ys.at(-1));c.stroke()}
  for(const y of ys){c.beginPath();c.moveTo(xs[0],y);c.lineTo(xs.at(-1),y);c.stroke()}
 }
 grid([36,...Array.from({length:16},(_,i)=>211+51*i)],[63,95,168,202,253,301])
 const departures=['14:00','15:00','15:30','16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00','21:00','21:15','22:00']
 for(const [i,s] of departures.entries()){
  const x=237+51*i,[h,m]=s.split(':').map(Number)
  const arrival=(h+Math.floor((m+48)/60))+':'+String((m+48)%60).padStart(2,'0')
  put(s,x,132,15,43,i===13?red:black);put('↓',x,184,14,18,blue)
  put(arrival,x,227,15,43,i===13?red:black);put(i===8?'19:48':'−',x,277,14,41)
 }
 put('GW臨時',900,80,11,46,red)
 put('万博会場　西ゲート（C-8バース）',123,114,16,159);put('Yumeshima',120,136,14,159);put('Transportation Terminal 1',120,152,13,160)
 for(const [y,ja,en] of [[218,'神戸三宮','Kobe Sannomiya'],[267,'神戸空港','Kobe Airport']]){
  put(ja,120,y,16,160);put(en,120,y+19,13,160)
 }
 put('GW臨時・・・ 4/26（土）～ 5/6（火）運行',202,329,15,335,red)
 put('EXPO 姫路 号（姫路・加古川～USJ・万博会場）',475,382,36,869,blue)
 for(const [x,entries] of [
  [42,[['姫路駅北口（11番のりば）','Himeji Station','7:10','9:00'],['加古川駅北口','Kakogawa Station','－','9:35'],['','','↓','↓'],['USJ','Universal Studios Japan','9:05','10:55'],['万博会場　西ゲート','Yumeshima Transportation Terminal 1','9:25','11:15']]],
  [539,[['万博会場　西ゲート（C-8バース）','Yumeshima Transportation Terminal 1','17:45','19:45'],['USJ','Universal Studios Japan','18:05','20:05'],['','','↓','↓'],['加古川駅北口','Kakogawa Station','−','21:30'],['姫路駅北口','Himeji Station','19:55','22:00']]]
 ]){
  grid([x,x+307,x+369,x+431],[452,500,548,596,644,692])
  for(const [j,[ja,en,a,b]] of entries.entries()){
   const y=476+48*j
   put(ja,x+153,y-10,16,285);put(en,x+153,y+9,14,284)
   put(a,x+338,y,15,54);put(b,x+400,y,15,54)
  }
 }
 for(const [x,y] of [[12,1],[872,1],[0,257],[1000,238],[0,564],[1002,549]]){
  c.fillStyle='rgba(207,157,18,.70)';c.fillRect(x,y,y===1?114:24,y===1?22:83)
 }
}
function cabinetPaper(c,id){
 if(id==='C-8')return timetable(c)
 if(id==='C-1'){
  c.fillStyle='#b8c6df';c.fillRect(0,0,340,346)
  c.fillStyle='#287752'
  for(const y of [0,316])c.fillRect(0,y,340,30)
  for(const x of [4,316])c.fillRect(x,0,20,346)
  traces(c,京阪掲示,23,22,294,300,'#222a3a')
  return
 }
 // 4月末以後の舞洲E行き臨時案内。撮影時に見える1枚に限定。
 c.fillStyle='#f1f1ec';c.fillRect(0,0,320,994)
 c.fillStyle='#df8132';c.fillRect(9,6,302,591)
 for(const [i,t] of ['舞','洲','E'].entries()){
  const y=112+i*193
  c.strokeStyle='#f4f5fb';c.lineWidth=10;c.font='bold 189px sans-serif'
  c.textBaseline='middle';c.textAlign='center';c.strokeText(t,133,y,237)
  word(c,t,133,y,189,209,'#29489e')
 }
 for(const [i,t] of [...'まいしま'].entries())word(c,t,283,53+i*91,47,41,'#23428e')
 for(const [y,t] of [[630,'Maishima'],[699,'堺・尼崎へは'],[745,'まいりません'],[802,'お乗り間違いには'],[847,'十分ご注意下さい']])word(c,t,160,y,37,263,y===699||y===745?'#b52c35':'#253965')
 c.fillStyle='#be1f32';c.fillRect(105,887,194,48)
 c.beginPath();c.moveTo(64,910);c.lineTo(130,871);c.lineTo(130,948);c.fill()
 c.fillStyle='#204898';c.beginPath();c.moveTo(243,939);c.lineTo(315,869);c.lineTo(315,939);c.fill()
}

// 6月のC-1、C-7。カラーコーンの白帯は側面の傾きに沿わせ、掲示4種を小さな版で共有。
function westFirstGuides(near,light,metal){
 const cones=batch(near,metal,new T.CylinderGeometry(.033,.144,.637,12))
 const bands=batch(near,metal,new T.CylinderGeometry(.415,.5,1,12,1,true))
 const tex=new T.Texture(),mat=light.material(10,tex,[1,1,1])
 mat.side=T.FrontSide
 const pos=[],uv=[],indices=[]
 function guide(x,z,id){
  cones(x,.36,z,1,1,1,0xd84328)
  for(const y of [.326,.494]){
   const d=.294-.3485*(y-.09)
   bands(x,y,z,d,.094,d,0xe4e4e0)
  }
  const i=pos.length/3
  for(const t of [1,-1])for(const r of [-1,1]){
   pos.push(x+.097-.041*t,.426+.181*t,z-.136*r)
   uv.push((id+.5+.489*r)/4,.5+.485*t)
  }
  indices.push(i,i+2,i+1,i+2,i+3,i+1)
 }
 guide.add=()=>{
  bands.add().name='乗降場・C列の反射帯'
  cones.add().name='乗降場・C列の案内コーン'
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
  const m=new T.Mesh(g,mat);near.add(m);m.name='乗降場・C列の行先と禁煙'
  m.onBeforeRender=(_r,_s,_c,_g,material)=>{
   if(mat!==material||tex.image)return
   const p=document.createElement('canvas');p.width=704;p.height=240
   const c=p.getContext('2d',{alpha:false}),ink='#36404b'
   c.fillStyle='#e8e8e5';c.fillRect(0,0,704,240)
   function down(str,x,y,d){
    for(const [i,s] of [...str].entries())word(c,s,x,y+i*d,d-2,d,ink)
   }
   down('中之島駅',116,56,43);down('大阪駅',292,51,42);word(c,'(南)',292,181,38,68,ink)
   for(const [x,name] of [[49,'Nakanoshima Sta.'],[225,'Osaka Sta.(South)']]){
    c.save();c.translate(x,125);c.rotate(half);word(c,name,0,0,20,185,ink);c.restore()
   }
   down('近畿',477,48,52);down('北陸',404,48,52);down('方面',477,150,42)
   c.fillStyle=ink;c.fillRect(581,80,55,8);c.fillRect(641,80,5,8)
   c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.moveTo(642,74);c.bezierCurveTo(649,61,619,69,626,55);c.stroke()
   c.strokeStyle='#ae372e';c.lineWidth=6;c.beginPath();c.arc(616,78,42,0,Math.PI*2);c.stroke()
   c.beginPath();c.moveTo(586,48);c.lineTo(646,108);c.stroke()
   word(c,'交通ターミナル',616,148,17,146,ink);word(c,'全面禁煙',616,172,19,123,ink)
   tex.image=p;tex.anisotropy=4;fixedPrint(tex);tex.needsUpdate=true
  }
 }
 return guide
}

function prints(S){
 const faces=new Map()
 function combine(parent){
  const all=faces.get(parent)
  if(!all)return
  const positions=[],normals=[],uv=[],indices=[],ids=[]
  for(const m of all){
   m.updateMatrix()
   const g=m.geometry
   g.applyMatrix4(m.matrix)
   const k=positions.length/3
   positions.push(...g.attributes.position.array)
   normals.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array)
   for(const i of g.index.array)indices.push(k+i)
   ids.push([m.name.slice(4),m.position.x,m.position.z,m.rotation.y])
  }
  const g=new T.BufferGeometry()
  for(const [field,data,n] of [['position',positions,3],['normal',normals,3],['uv',uv,2]])g.setAttribute(field,new T.Float32BufferAttribute(data,n))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,all[0].material)
  mesh.name='乗降場・番号 '+[...new Set(ids.map(a=>a[0]))].join(' ')
  mesh.userData.numbers=ids
  mesh.onBeforeRender=all[0].onBeforeRender
  parent.add(mesh);faces.delete(parent)
 }
 const shared=new T.Texture(),printed=S.light.material(10,shared,[1,1,1])
 const labels=[],atlas=shared,displays=new Map(),notes=new Map()
 // 1536×880のうち上612行は無地の筐体を露出させて番号の周りだけを収める。
 // 下264行はC-1とD-7の正面、6月の写真で車路寄りに札のある側面の4枚。
 function numberAtlas(c){
  for(const [i,[id,col]] of labels.entries()){
   c.save();c.translate(i%5*306,Math.floor(i/5)*102)
   c.beginPath();c.rect(0,0,306,102);c.clip()
   c.translate(153,51);c.scale(1.30,1.30);c.translate(-128,-121)
   number(c,id,col,false);c.restore()
  }
  for(let i=0;i<4;i++){
   const key=i<2?'C':'D',j=i<2?1:7
   c.save();c.translate(i*384,612);c.scale(1.5,1.5)
   number(c,key+'-'+j,tone(key,j),i%2===1);c.restore()
  }
 }
 function notice(group,x,y,z,a,id,w,h){
  if(!notes.has(id))notes.set(id,new T.Texture())
  const tex=notes.get(id),mat=S.light.material(10,tex,[1,1,1])
  mat.side=T.FrontSide
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  m.position.set(x,y,z);m.rotation.y=a;m.name='乗降場・'+id+' 掲示'
  m.onBeforeRender=(_r,_s,_c,_g,material)=>{
   if(mat!==material||tex.image)return
   const p=document.createElement('canvas')
   p.width=id==='C-8'?1024:id==='C-1'?340:320
   p.height=id==='C-8'?718:id==='C-1'?346:994
   cabinetPaper(p.getContext('2d',{alpha:false}),id)
   tex.image=p;tex.anisotropy=4;fixedPrint(tex);tex.needsUpdate=true
  }
  group.add(m)
 }
 function face(group,x,y,z,a,id,color,screen=false){
  if(screen&&!displays.has(id))displays.set(id,new T.Texture())
  const tex=screen?displays.get(id):atlas,mat=screen?S.light.material(11,tex,[1,1,1]):printed
  mat.side=T.FrontSide
  const geo=new T.PlaneGeometry(screen ? .89:.867,screen ? .501:.596)
  if(!screen){
   const uv=geo.attributes.uv
   if(id==='C-1'||id==='D-7'){
    const k=id==='C-1'?(a===half?1:0):(a===-half?3:2)
    for(let j=0;j<4;j++)uv.setXY(j,(k+.01+.98*uv.getX(j))/4,1-(612+264*(.99-.98*uv.getY(j)))/880)
   }else{
    const i=labels.findIndex(l=>l[0]===id),k=i<0?labels.push([id,color])-1:i
    // 原寸の中央226×74を切り出す。文字の実寸と3面の基準座標は従来どおり。
    geo.scale(226/(256*.98),74/(176*.98),1)
    geo.translate(0,-33*.596/(176*.98),0)
    for(let j=0;j<4;j++){
     const u=k%5*306+153+(uv.getX(j)-.5)*226*1.30
     const v=Math.floor(k/5)*102+51+(.5-uv.getY(j))*74*1.30
     uv.setXY(j,u/1536,1-v/880)
    }
   }
  }
  const m=new T.Mesh(geo,mat)
  m.name='乗降場・'+id+(screen?' 運行情報':'')
  m.position.set(x,y,z);m.rotation.set(screen ? .17:0,a,0,'YXZ')
  m.onBeforeRender=(_r,_s,_c,_g,material)=>{
   if(mat!==material||tex.image)return
   const p=document.createElement('canvas')
   const size=id==='C-8'?1:.5
   p.width=screen?1024*size:1536;p.height=screen?576*size:880
   const c=p.getContext('2d',{alpha:false})
   if(screen){
    c.scale(size,size)
    if(id==='C-8')schedule(c)
    else{
     c.fillStyle='#141a24';c.fillRect(0,0,1024,576)
     c.fillStyle=id==='C-1'?'#1c355a':'#394655';c.fillRect(162,0,862,76)
     c.fillStyle='#667788';c.fillRect(162,76,862,43);c.fillRect(162,532,862,44)
     const record={'C-1':京阪運行,'C-7':高速運行,'D-7':降車運行}[id]
     if(record)traces(c,record,0,0,1024,576,'#738294')
     if(id!=='D-7')word(c,id,82,48,54,146,'#e8ecf4')

     if(id==='C-7'||id==='B-8'||id==='B-9'){
      c.fillStyle='#d9e0e4';c.fillRect(162,76,862,43)
      for(const [x,t,e] of [[217,'定刻','Departure'],[316,'状況','Status'],[612,'行先','Destination'],[923,'運行会社','Company']]){
       word(c,t,x,87,18,114,'#1e2934');word(c,e,x,107,14,112,'#1e2934')
      }
     }else for(const [x,t] of [[217,'定刻'],[316,'状況'],[612,'行先'],[923,'運行会社']])word(c,t,x,97,19,125,'#1e2934')
     if(id==='C-7'||id==='B-8'||id==='B-9'){
      const i=id==='B-8'?'③':''
      word(c,'高速バスのりば '+i,389,24,24,374,'#c6d6e6')
      word(c,'Expressway Bus '+i,389,53,18,374,'#c6d6e6')
     }
    }
   }
   else numberAtlas(c)
   tex.image=p;tex.anisotropy=4;fixedPrint(tex);tex.needsUpdate=true
  }
  if(screen)group.add(m)
  else{
   if(!faces.has(group))faces.set(group,[])
   faces.get(group).push(m)
  }
 }
 face.combine=combine
 face.notice=notice
 return face
}
function line(S,near,face,row){
 const [x0,z0,a,length,n,side,key,first,index,stride,last]=row
 const c=Math.cos(a),s=Math.sin(a),step=length/n
 const at=(u,v,y=0)=>new T.Vector3(x0+c*u+s*v,y,z0-s*u+c*v)
 const box=(u,v,y,w,d,h,k,pitch=0,fn=S.box)=>{
  const p=at(u,v)
  fn(p.x,y,p.z,w,h,d,k,a,pitch)
 }
 const small=(u,v,y,w,d,h,k)=>box(u,v,y,w,d,h,k,0,S.detail)
 const round=(u,v,y,d,h,k)=>box(u,v,y,d,d,h,k,0,S.pipe)
 const shadow=(u,v,w,d,t,r)=>{const p=at(u,v);S.occlude(p.x,p.z,w,d,t,a,.007,r)}
 const block=(u,v,w,d)=>{
  const p=at(u,v)
  S.stop(p.x,p.z,c*w+s*d,c*d+s*w)
 }
 // タクシー上屋は丸灯を専用部材で設置。D列の案内と点字はバス側へ。
 const taxi=key==='D'&&first===8
 const rear=taxi?6.23:0
 const edge=1.414,h=t=>3.165+.405*(1-(t/edge)**2)
 // 浅い円弧の折板。D-1～6の発電シート部分は既設のまま。
 for(let i=0;i<n;i++){
  const u=-step*i,m=u-step*.5
  for(let j=0;j<8;j++){
   const l=edge*(j/4-1),r=l+edge/4,dy=h(r)-h(l),pitch=-Math.atan2(dy,r-l)
   const d=Math.hypot(dy,r-l),v=(l+r)/2,y=(h(l)+h(r))/2
   box(m,v,y,step,d+.005,.045,pale,pitch)
   box(u,v,y-.054,.063,d,.079,silver,pitch,S.detail)
   if(i===n-1)box(-length,v,y-.031,.076,d,.11,pale,pitch,S.detail)
   if(j)small(m,l,h(l)-.045,step,.028,.041,grey)
  }
  for(const dir of [-1,1]){
   box(m,dir*edge,3.125,step,.092,.13,pale)
   small(m,dir*1.38,3.035,step,.085,.052,grey)
  }
  box(m,0,2.975,step,.182,.123,silver)
  if(!taxi){
   box(m,0,2.853,.744,.143,.117,iron)
   box(m,0,2.788,.697,.116,.018,pale,0,S.led)
  }
  shadow(m,0,step,2.73,.32,.78)
 }
 for(let j=0;j<=n;j++){
  // C折曲部、D接合部は直前の通り柱を共有。
  if(!j&&(key==='D'||key==='C'&&first!==1))continue
  const u=-step*j
  box(u,0,1.54,.204,.202,3.08,0xcacaca);block(u,0,.228,.228)
  box(u,0,.061,.236,.233,.122,grey)
  small(u,0,.018,.304,.305,.036,silver)
  shadow(u,0,.268,.268,.57,.35)
  for(const t of [-1,1]){
   box(u,.711*t,3.052,.122,1.333,.135,silver)
   S.detail.bar(at(u,t*.09,2.76),at(u,t*.502,3.047),.07,silver)
   small(u,t*.111,2.753,.15,.023,.077,grey)
   small(u,t*.089,1.538,.034,.029,2.803,0xa5a6a8)
  }
 }
 // 乗車側と歩行列の間の誘導ブロック。写真で追えるB、C、Dに限る。
 if(key!=='A'){
  const v=rear-1.82*side
  box(-length/2,v,.011,length,.298,.018,yellow)
  for(const t of [-1.5,-.5,.5,1.5])small(-length/2,v+t*.065,.022,length,.024,.005,0xf7c753)
  const count=Math.round(length/.3)
  // 点字の突起は立体のまま。水平な目地面だけを共用する。
  for(let i=1;i<count;i++)box(-i*length/count,v,.0216,.006,.299,1,0x988245,0,S.joints)
 }
 function rail(l,r,v){
  const count=Math.round((r-l)/2)
  for(let i=0;i<=count;i++){
   const u=l+(r-l)*i/count
   round(u,v,.428,.068,.856,iron);round(u,v,.857,.079,.068,0xd0ac5e)
   small(u,v,.019,.145,.143,.038,silver)
  }
  for(const y of [.237,.496,.753])box((l+r)/2,v,y,r-l,.046,.046,iron)
  block((l+r)/2,v,r-l,.076)
 }
 function belt(l,r,v){
  const count=Math.round((r-l)/1.92)
  for(let i=0;i<=count;i++){
   const u=l+(r-l)*i/count
   round(u,v,.016,.329,.032,silver);round(u,v,.46,.048,.86,silver)
   round(u,v,.876,.071,.098,grey)
  }
  box((l+r)/2,v,.859,r-l,.012,.055,0xc82c3d)
  block((l+r)/2,v,r-l,.089)
 }
 // コーンは赤いベルトの外にある。点字ブロックをまたがない。
 function cone(u,v,kind){
  const p=at(u,v)
  S.guide(p.x,p.z,kind)
  box(u,v,.023,.354,.354,.042,0xce412b)
  shadow(u,v,.356,.356,.61,.13);block(u,v,.354,.354)
  small(u,v,.61,.108,.285,.016,silver)
  for(const t of [-1,1]){
   S.detail(p.x+.09*t,.426,p.z,.277,.372,.009,0xe8e8e5,t*half,-.223)
   for(const r of [-1,1])small(u+.065*t,v+r*.106,.589,.012,.011,.011,grey)
  }
 }
 function storage(u){
  // D-7の一時保管。脚の円盤を重ねて傾けた支柱の束を、通路側の赤帯と区別する。
  belt(u-5.46,u-.61,-1.261)
  for(let i=0;i<10;i++){
   const x=u-.97-i*.456
   for(let j=0;j<6;j++){
    const v=-.957+j*.125,b=.017+j*.024
    const p=at(x,v)
    S.discs(p.x,b,p.z,1,1,1,silver)
    S.detail.bar(at(x,v,b),at(x+.119,v,.824+j*.012),.047,silver)
    small(x+.123,v,.854+j*.012,.066,.066,.081,iron)
   }
  }
  shadow(u-3.025,-.643,4.51,.945,.47,.33);block(u-3.025,-.643,4.51,.945)
 }
 for(let i=first;i<=last;i++){
  const id=key+'-'+i,color=tone(key,i),u=-step*(index+(i-first)*stride),v=rear-side*.642
  box(u,v,.962,.914,.889,1.56,color);block(u,v,.93,.9);shadow(u,v,.949,.923,.65,.26)
  box(u,v,.015,.962,.926,.03,grey)
  for(const t of [-1,1]){
   box(u+.276*t,v,.103,.248,.824,.162,silver)
   for(const b of [-1,1]){
    box(u+t*.452,v+b*.441,.963,.033,.033,1.608,silver)
    small(u+t*.45,v+b*.44,.1,.044,.044,.19,grey)
   }
   box(u,v, .962+.781*t,.942,.914,.025,silver)
  }
  if(id==='C-1'||id==='C-7'||id==='D-7'){
   // 角枠と足の間の暗い開口と防護網。接地した台に固定する。
   small(u,v,.102,.3,.742,.143,iron)
   for(const t of [-1,1]){
    for(const y of [.053,.092,.131,.168])small(u,v+t*.38,y,.304,.012,.01,grey)
    small(u+t*.402,v,.103,.009,.018,.152,grey)
    for(const r of [-1,1])for(const y of [.205,1.712])small(u+t*.452,v+r*.459,y,.015,.009,.013,iron)
   }
  }
  if(id==='D-7')storage(u)
  for(const angle of [side>0?Math.PI:0,half,-half]){
   const pos=at(u+.462*Math.sin(angle),v+.45*Math.cos(angle),1.407)
   face(near,pos.x,pos.y,pos.z,a+angle,id,color)
   if(id==='C-1')face.notice(near,pos.x+.004*Math.sin(angle),.927,pos.z+.004*Math.cos(angle),a+angle,id,.32,.328)
   if(id==='C-8'&&angle===0){
    const b=at(u+.212,v+.456,1.58)
    face.notice(near,b.x,b.y,b.z,a,id,.446,.313)
   }
  }
  if(id==='B-4'){
   const q=-11.36
   for(const t of [-1,1]){
    small(u+.277*t,q,.89,.032,.04,1.78,silver)
    S.detail.bar(at(u+.277*t,q+.58,.039),at(u+.277*t,q,1.714),.032,silver)
   }
   box(u,q,.951,.541,.041,1.63,0xe6e6dd)
   const b=at(u,q-.024,.951)
   face.notice(near,b.x,b.y,b.z,a+Math.PI,id,.526,1.608)
   block(u,q+.27,.59,.61)
  }
  if(key==='C'||key==='B'&&i>=4||key==='D'&&i===7){
   // 柱側のクランプ、支持腕、背面ケーブル、下向きの運行表示器。
   for(const y of [1.979,2.283]){
    small(u,0,y,.235,.24,.044,grey);box(u,v*.51,y,.104,.562,.055,iron)
   }
   S.pipe.bar(at(u+.145,-side*.14,1.762),at(u+.145,-side*.11,2.93),.04,grey)
   for(const t of [-1,1])S.detail.bar(at(u+.284*t,v,2.397),at(u+.073*t,v*.21,2.957),.01,iron)
   const center=v*1.055
   box(u,center,2.125,.961,.089,.568,iron,-side*.17)
   box(u,center-side*.047,2.118,.892,.012,.502,0x1a2430,-side*.17)
   {
    const p=at(u,center-side*.056,2.115)
    face(near,p.x,p.y,p.z,a+(side>0?Math.PI:0),id,color,true)
   }
  }
  if(!a&&(key==='C'||key==='B'||key==='D')){
   rail(u-7.11,u+2.06,side*.802)
   if(key==='C'){
    const end=i===1?u-2.4:u+3.8
    for(const t of [2.612,3.91])belt(u-6.67,end,t)
    if(i===1){
     cone(end+.33,3.91,0);cone(end+.33,2.612,1)
    }
    if(i===7){
     cone(end+.33,2.33,2);cone(end+.33,.765,3)
     cone(u+.73,.455,3);cone(u+.73,.847,3)
    }
   }
   if(key==='B'&&i>=2&&i<=7)for(const q of [3.91,6.07,9.01])belt(u-7.9,u+7.94,-q)
  }
 }
}
// 斜めのバス枠の外周。オルソで追える中待機列も区別して記す。
function lanes(put,touch){
 function mark(x,z,u,v,w=.105){
  put((x+u)/2,.009,(z+v)/2,Math.hypot(x-u,z-v),1,w,paint,-Math.atan2(v-z,u-x))
 }
 // 51357380で列ごとに測った車路側の長辺と両端。歩道側に開き、見える側のすり付けだけ延ばす。
 for(const [x0,step,z,w,k,d,e,n,edge] of [
  [30.367,24.001,232.942,12.825,1.901,3.122,3.054,9,238.12],
  [42.173,21.497,196.403,12.876,1.94,-2.97,-2.969,9,192.83],
  [6.544,24.488,165.456,12.873,1.866,3.38,2.99,7,170.82]
 ]){
  for(let i=0;i<n;i++){
   const x=x0-step*i,r=x-w,t=z+k
   mark(x+.16*d,z+d,x,z);mark(x,z,r,t);mark(r,t,r+.16*e,t+e)
   if(d>0)mark(x+.16*d,z+d,x+4.9,edge)
   else if(i<n-1)mark(r+.16*e,t+e,r-5.03,edge)
  }
 }
 for(const [x,z,n] of [[33.9,219.5,31],[5.2,151.85,28]]){
  for(let i=0;i<n;i++){
   const u=x-i*5.17
   mark(u,z,u-6.46,z-11.08);mark(u-6.46,z-11.08,u-9.06,z-9.56)
   mark(u-9.06,z-9.56,u-2.6,z+1.52);mark(u-2.6,z+1.52,u,z)
  }
 }
 for(const [x,z,a,w,d,corner] of [
  [-137.203,128.252,-.136,13.058,3.345],[-165.814,139.458,-1.186,12.981,3.357],
  [-176.791,158.503,-1.177,13.004,3.333],[-187.745,177.633,-1.173,12.985,3.343],
  [-168.753,180.302,-1.054,13.044,3.765,true]
 ]){
  const c=Math.cos(a),s=Math.sin(a)
  const at=(u,v)=>[x+(c*u*w-s*v*d)/2,z+(s*u*w+c*v*d)/2]
  // C-8は折返し歩道が枠の隅に出る。車路側の長辺を保ち、歩道に当たる2本の端だけを切る。
  if(corner){
   mark(...at(-1,-1),...at(1,-1));mark(...at(1,-1),...at(1,1))
   mark(...at(1,1),-168.976,184.505);mark(-171.303,186.354,...at(-1,-1))
   continue
  }
  const r=[at(-1,-1),at(1,-1),at(1,1),at(-1,1)]
  for(let j=0;j<4;j++)mark(...r[j],...r[(j+1)%4])
 }
 const v=122.28
 touch(-49.25,.011,v,147,.018,.298,yellow)
 for(const t of [-1.5,-.5,.5,1.5])touch(-49.25,.021,v+t*.065,147,.005,.024,0xf7c753)
}
// 第1の中待機列。51357380で車体長と屋根の両側を追える位置だけを固定。
// 青系2台はD-7からの実写とも照合。側面の事業者名、行先や登録番号は描かない。
function westFirstCoaches(group,metal,geo){
 const fleet=new T.Group(),near=new T.Group()
 fleet.name='乗降場・第1の待機と着車';near.name='乗降場・車体細部'
 group.add(fleet);fleet.add(near)
 // 前後の隅を落とし、屋根肩を内側に巻く。窓、腰板、屋根が共用する断面。
 const points=[],indices=[]
 function ring(y){
  return [[-.483,-.439],[-.468,-.48],[.465,-.48],[.49,-.39],[.49,.39],[.465,.48],[-.468,.48],[-.483,.439]].map(([u,v])=>[u,y,v])
 }
 const low=ring(-.5),high=ring(.5)
 function quad(a,b,c,d){
  const i=points.length/3
  points.push(...a,...b,...c,...d);indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 for(let i=0;i<8;i++){
  const j=(i+1)%8
  quad(low[i],high[i],high[j],low[j])
 }
 for(let i=1;i<=6;i++){
  const k=points.length/3
  points.push(...low[0],...low[i],...low[i+1],...high[0],...high[i+1],...high[i])
  indices.push(k,k+1,k+2,k+3,k+4,k+5)
 }
 const hull=new T.BufferGeometry()
 hull.setAttribute('position',new T.Float32BufferAttribute(points,3));hull.setIndex(indices);hull.computeVertexNormals()
 const skin=batch(fleet,metal,hull),panel=batch(fleet,metal,geo),detail=batch(near,metal,geo)
 const wheel=new T.CylinderGeometry(.5,.5,1,12),tires=batch(fleet,metal,wheel),hubs=batch(near,metal,new T.CircleGeometry(.5,10))
 const glass=batch(near,metal,new T.PlaneGeometry()),shade=contacts(near)
 const chalk=0xe0e1dd,blue=0x336493,black=0x191f26,steel=0x919ca3
 function coach(x,z,a,l,body,roof=body,local=false,ev=false){
  const c=Math.cos(a),s=Math.sin(a),end=l/2,h=local?3.00:3.39,sill=local?1.01:1.54
  const at=(u,v,y)=>new T.Vector3(x+c*u-s*v,y,z+s*u+c*v)
  const put=(b,u,v,y,w,d,t,k,pitch=0)=>b(x+c*u-s*v,y,z+s*u+c*v,w,t,d,k,-a,pitch)
  const side=(r,u,y,w,t,k,depth=1.228)=>glass(x+c*u-s*r*depth,y,z+s*u+c*r*depth,w,t,1,k,-a+(r<0?Math.PI:0))
  const front=(r,v,y,w,t,k,depth=end+.008)=>glass(x+c*r*depth-s*v,y,z+s*r*depth+c*v,w,t,1,k,r*half-a)
  // 片側の乗降扉、側窓、前後の曲面ガラス。短い車体は低い窓台に合わせる。
  put(panel,0,0,.626,l-.54,1.83,.75,black)
  for(const [y,t,w,d,k] of [[.955,sill-.955,l,2.45,body],[sill,h-.18-sill,l,2.45,black],[h-.18,.126,l-.064,2.39,roof],[h-.054,.054,l-.28,2.23,roof]]){
   put(skin,-.003597*w,0,y+t/2,w/.973,d/.96,t,k)
  }
  const rear=-l*.247,driver=l*.247
  for(const [lo,hi] of [[-end+.203,rear-.53],[rear+.53,driver-.53],[driver+.53,end-.203]]){
   put(panel,(lo+hi)/2,0,.635,hi-lo,2.414,.64,body)
  }
  for(const r of [-1,1]){
   for(const u of [rear,driver]){
    put(tires,u,r*1.053,.482,.954,.954,.315,0x1a1a20,half)
    for(const [radius,depth,k] of [[.571,1.214,steel],[.354,1.218,0x485054]]){
     hubs(x+c*u-s*r*depth,.482,z+s*u+c*r*depth,radius,radius,1,k,-a+(r<0?Math.PI:0))
    }
   }
   const top=h-.285,width=(l-2.35)/6
   for(let j=0;j<6;j++)side(r,-end+.478+(j+.5)*width,(sill+top+.11)/2,width-.05,top-sill-.11,0x283744)
   side(r,0,top-.135,l-3.05,.045,0x45515c,1.233)
   if(!local){
    for(const u of [-1.28,0,1.28])side(r,u,.645,.018,.605,steel,1.211)
    for(const u of [-1.92,-.64,.64,1.92])side(r,u,.871,.13,.036,0x48515a,1.211)
   }
   side(r,0,.353,driver-rear-1.08,.05,0x656872,1.211)
   for(const u of [-end+.62,end-.62])side(r,u,.574,.145,.061,0xd28745,1.211)
   detail.bar(at(end-.57,r*1.175,top-.055),at(end-.18,r*1.387,top-.087),.036,black)
   put(detail,end-.172,r*1.379,top-.27,.095,.174,.402,black)
   front(1,r*.446,(sill+top)/2,.87,top-sill-.11,0x364754)
   front(1,r*.823,.689,.325,.113,0xe8e9db)
   front(-1,r*.883,.754,.145,.414,0xb63b3b)
   front(-1,r*.883,.845,.145,.076,0xe79c4c,end+.014)
  }
  // 前面と背面の下端は腰板の折れに沿わせる。
  for(const r of [-1,1]){
   put(panel,r*(end-.102),0,.635,.202,1.983,.64,body)
   front(r,0,.456,1.84,.061,0x383e44)
   front(r,0,.558,.346,.168,0x25443e,end+.017)
  }
  front(-1,0,h-.862,1.561,.87,0x2b3640)
  for(let j=0;j<4;j++)front(-1,0,.691+j*.061,1.286,.032,black)
  if(!local)front(1,0,(sill+1)/2,1.962,sill-.98,0x35434a)
  for(const r of [-1,1]){
   side(r,end-1.08,r<0?1.689:2.056,1.16,r<0?2.65:1.38,black,1.233)
   side(r,end-1.08,2.056,1.022,1.28,0x35434a,1.239)
  }
  // 日本の左扉。反対側には運転席の側窓だけ。
  side(-1,end-1.08,.932,.982,.776,0x283744,1.239)
  side(-1,end-1.08,1.52,.053,2.304,black,1.245)
  if(ev){
   // C-1越しに見える桜島シャトルの運転席側。車輪上の弧と窓に立ち上がる帯。文字は入れない。
   const stripe=(pts,w,k,d)=>{
    for(let i=1;i<pts.length;i++){
     const [u,y]=pts[i-1],[v,t]=pts[i],m=(u+v)/2
     glass(x+c*m-s*d,(y+t)/2,z+s*m+c*d,Math.hypot(v-u,t-y)+.014,w,1,k,-a,0,Math.atan2(t-y,v-u))
    }
   }
   const red=0xb53538,sky=0x2d7ac4
   side(1,0,.72,4.158,.622,black,1.214)
   const arch=u=>Array.from({length:13},(_,i)=>[u-.929+i*.155,.591+.499*Math.sin(Math.PI*i/12)**2])
   stripe([[-4.81,.591],...arch(rear)],.098,sky,1.237)
   stripe([[rear+.929,.591],[-1.36,.467],[-.99,.418],[-.28,.437],[.16,.572],[.531,.86],[.803,1.226]],.083,red,1.237)
   stripe([[.803,1.226],[1.01,1.74],[1.05,2.16],[.968,2.594],[.795,2.85]],.096,sky,1.237)
   stripe([[.06,.429],[.42,.618],[.79,.978],[.989,1.287]],.049,chalk,1.24)
   stripe([[.4,.42],[1.32,.42],...arch(driver),[4.7,.591]],.147,sky,1.237)
  }
  const airX=ev?1.45:roof===black?1.95:-.72
  put(panel,airX,0,h+.093,ev?3.87:2.39,1.57,.186,roof===black?steel:roof)
  for(let i=0;i<6;i++){
   const u=airX-.71+i*.284
   glass(x+c*u,h+.189,z+s*u,.112,1.163,1,roof===black?black:steel,-a,-half)
  }
  if(roof===black){
   put(panel,4.076,0,h+.064,.71,1.49,.126,pale)
   put(panel,-3.83,0,h+.039,.374,1.138,.076,silver)
  }
  shade(x,z,l-.32,2.245,.7,-a,.007,.68)
 }
 const angle=Math.atan2(11.08,6.46)
 for(const i of [16,18,19,21,23,25]){
  const x=29.37-(i-1)*5.17
  coach(x,214.72,angle,11.76,chalk)
  if(i===18||i===21||i===19){
   const red=i===19,u=red?0:-4.72
   detail(x+u*Math.cos(angle),3.398,214.72+u*Math.sin(angle),red?10.44:1.054,.012,red?.32:1.86,red?0xb55245:0xd5b74e,-angle)
  }
 }
 for(const i of [1,3,6,8,9,10,24,25])coach(.67-(i-1)*5.17,147.07,angle,11.68,i>=24?blue:i===10?0x62aebb:chalk)
 // 3枠は暗い車体。長軸方向に並ぶ明るい機器と両脇の影を確認したもの。
 for(const i of [5,6])coach(29.37-(i-1)*5.17,214.72,angle,10.17,0x38444e,black,true)
 coach(.67-25*5.17,147.07,angle,10.23,0x38444e,black,true)
 coach(-48.2,235.31,Math.PI-.147,11.46,chalk)
 coach(-.25,168.04,Math.PI-.144,10.31,chalk,chalk,true)
 coach(-63.31,127.79,-.148,10.45,chalk,chalk,true,true)
 for(const [b,name] of [[skin,'車体'],[panel,'腰板'],[tires,'タイヤ'],[hubs,'車輪'],[detail,'鏡と通風口'],[glass,'窓と灯具'],[shade,'車体直下']])b.add().name='第1バス・'+name
 return (x,z,y)=>{
  const d=Math.hypot(Math.max(0,x-12,-134-x),Math.max(0,124-z,z-238),y)
  fleet.visible=d<462;near.visible=d<84
 }
}
export function terminalBays(S){
 const {light,group}=S,face=prints(S),parts=[]
 const metal=light.material(10,null,[1,1,1]),lamp=incandescent(light,[1.,.976,.916],1.29,.89)
 const geo=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,8,1,true)
 const updateGround=terminalGround(S)
 const paintMat=light.material(17,null,[1,1,1])
 paintMat.polygonOffset=true;paintMat.polygonOffsetFactor=-.25;paintMat.polygonOffsetUnits=-4
 const flat=new T.PlaneGeometry().rotateX(-half),marks=batch(group,paintMat,flat),touch=batch(group,paintMat,geo)
 lanes(marks,touch);marks.add().name='乗降場・車路区画';touch.add().name='乗降場・D列の誘導'
 const shuttles=westFirstCoaches(group,metal,geo)
 for(const row of rows){
  const plot=new T.Group(),near=new T.Group()
  plot.name='乗降場・'+row[6]+'列'+row[7]
  group.add(plot);plot.add(near)
  const part={stop:S.stop,box:batch(plot,metal,geo),pipe:batch(plot,metal,pole),
    detail:batch(near,metal,geo),led:batch(plot,lamp,geo),occlude:contacts(near)}
  if(row[6]==='D'&&row[7]===7)part.discs=batch(near,metal,new T.CylinderGeometry(.153,.153,.024,8))
  if(row[6]!=='A')part.joints=batch(near,metal,flat)
  if(row[6]==='C'&&row[7]===1)part.guide=westFirstGuides(near,light,metal)
  line(part,near,face,row)
  part.guide?.add()
  if(part.discs)part.discs.add().name='乗降場・D-7の重ねた脚'
  if(part.joints)part.joints.add().name='乗降場・誘導ブロック目地'
  face.combine(near)
  for(const k of ['box','pipe','detail','led','occlude'])part[k].add()
  const [x,z,a,l]=row
  parts.push({plot,near,x,z,l,c:Math.cos(a),s:Math.sin(a)})
 }
 return (x,z,y)=>{
  updateGround(x,z,y);shuttles(x,z,y)
  for(const r of parts){
   const u=(x-r.x)*r.c-(z-r.z)*r.s,v=(x-r.x)*r.s+(z-r.z)*r.c
   const d=Math.hypot(Math.max(0,u,-r.l-u),v,y)
   r.plot.visible=d<485;r.near.visible=d<75
  }
 }
}
