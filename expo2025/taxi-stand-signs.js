import {record,follow} from './ext-l-ink.js'
// 会期の写真を転写しない。協会の輸送実績報告資料集129・134・135頁で読める文字と配置。
// 面ごとの描画対象は表示時に初めて作る。近景を外れたときは枠と白板だけを残す。
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
const ink='#282b31',mauve='#a1738f',rose='#b8827d',pale='#e8c7d4',red='#db5141'
const rect=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
function word(c,t,x,y,s,width,k=ink,bold=600){
 c.fillStyle=k;c.textAlign='center';c.textBaseline='middle'
 c.font=bold+' '+s+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif'
 c.fillText(t,x,y,width)
}
function path(c,k,pts){
 c.beginPath()
 pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 c.closePath();c.fillStyle=k;c.fill()
}
function arrow(c,x,y,r,w,h,k){
 c.save();c.translate(x,y);c.rotate(r)
 path(c,k,[[-w/2,-h/4],[w*.22,-h/4],[w*.22,-h/2],[w/2,0],[w*.22,h/2],[w*.22,h/4],[-w/2,h/4]])
 c.restore()
}
function car(c,x,y,s,app){
 c.save();c.translate(x,y);c.scale(s,s)
 const fg=app?ink:'#fff',bg=app?'#fff':ink
 function circle(cx,cy,r,k){c.fillStyle=k;c.beginPath();c.arc(cx,cy,r,0,2*Math.PI);c.fill()}
 if(app){
   for(const u of [-79,-52]){
     circle(u,-2,7,ink)
     path(c,ink,[[u-9,8],[u+9,8],[u+9,29],[u+6,34],[u+4,56],[u-4,56],[u-6,34],[u-9,29]])
   }
   word(c,'APP Taxi',0,-28,28,164)
   c.translate(34,0)
 }else{
   rect(c,-62,-47,124,112,ink);word(c,'TAXI',0,-26,28,110,'#fff')
 }
 rect(c,-15,-6,30,11,fg);rect(c,-11,-3,22,6,bg)
 path(c,fg,[[-43,42],[-43,28],[-38,22],[-30,4],[-26,2],[26,2],[30,4],[38,22],[43,28],[43,42]])
 path(c,bg,[[-30,22],[-24,7],[24,7],[30,22]])
 if(app)word(c,'TAXI',0,15,12,39)
 for(const t of [-1,1]){
   circle(32*t,33,5,bg);rect(c,32*t-6,41,12,11,fg);rect(c,42*t-5,16,10,6,fg)
 }
 c.restore()
}
function split(c){
 for(const [x,d] of [[124,-1],[356,1]]){
   const app=d<0,k=app?mauve:rose
   arrow(c,x,38,app?Math.PI:0,198,61,app?pale:'#eccac1')
   word(c,app?'07:00〜23:00':'07:00〜23:30',x,85,22,204)
   car(c,x,148,.94,app)
   const lines=app?['タクシーアプリ乗車','第2交通ターミナル']:['一般タクシー','ハイヤー等','UDタクシー','福祉タクシー']
   lines.forEach((t,i)=>word(c,t,x,app?283+i*42:253+i*32,app?25:21,213,k))
 }
 // 図の折れ線と目印。読めない注記は補わない。
 rect(c,235,375,8,175,pale);rect(c,57,370,183,7,pale);rect(c,54,371,7,99,pale)
 rect(c,56,467,116,7,pale);rect(c,168,468,7,43,pale);rect(c,172,507,66,7,pale)
 rect(c,236,543,154,7,'#dec8b1');rect(c,384,472,7,76,'#dec8b1')
 car(c,105,493,.37,true);car(c,390,454,.36,false)
 word(c,'第2交通ターミナル',132,397,14,164,ink)
 word(c,'第1交通ターミナル',323,567,14,156,ink)
}
function move(c){
 word(c,'お知らせ',120,46,44,219,red);word(c,'7月15日〜',120,93,36,212,red)
 word(c,'Notice: From July 15',120,129,16,216,red)
 rect(c,85,170,5,122,red);rect(c,85,284,72,5,red);rect(c,154,289,5,31,red)
 word(c,'第2交通',134,174,17,86);word(c,'ターミナル',138,196,16,90)
 car(c,74,361,.63,true)
 for(const [j,t] of ['タクシーアプリ乗車は','第2交通ターミナル','に変わります'].entries()){
   Array.from(t).forEach((a,i)=>{if(a==='ー'){c.save();c.translate(215-j*25,333+i*22);c.rotate(Math.PI/2);word(c,a,0,0,21,23);c.restore()}else word(c,a,215-j*25,333+i*22,21,23)})
 }
}
function appSign(c){
 for(let i=0;i<3;i++)arrow(c,102+i*138,83,-Math.PI/2,116,124,i===1?'#e7dfea':'#cdafca')
 car(c,240,269,2.28,true)
 word(c,'07:00〜23:00（閉鎖23:00）',240,429,31,450)
 word(c,'For APP Taxi users Bus Terminal 2',240,479,22,455,mauve)
 word(c,'タクシーアプリ乗車',240,522,44,450,mauve)
 word(c,'第2交通ターミナル',240,576,45,450,mauve)
}
function zone(c){
 // 案内面を南端から見た左右。黒柵で動画17:00の11、17:20の10に対応。
 for(const x of [36,45,79,118,132,171,310,321,389,421,431])rect(c,x,32,2,529,'#c6c7c5')
 for(const y of [30,40,549,560])rect(c,35,y,398,2,'#c6c7c5')
 for(let j=0;j<2;j++){
   const x=172+72*j
   rect(c,x,j?76:112,67,350,j?'#f2dad9':'#dbdfec')
   for(let i=0;i<9;i++){
     const y=(j?76:112)+38*i
     rect(c,x,y,67,1.6,'#b5acaf')
     word(c,String(j?10+i:9-i),x+(j?19:49),y+20,25,34)
   }
   Array.from('アプリタクシー乗車ゾーン').forEach((t,i)=>{if(t==='ー'){c.save();c.translate(x+(j?52:15),138+i*24);c.rotate(Math.PI/2);word(c,t,0,0,20,22);c.restore()}else word(c,t,x+(j?52:15),138+i*24,20,22)})
 }
 rect(c,153,482,86,29,red);word(c,'現在地',196,496,21,79,'#fff')
 arrow(c,238,474,-1.21,31,19,red)
 word(c,'第1',365,514,19,47);word(c,'ターミナル',365,537,17,85)
 arrow(c,417,537,Math.PI/2,55,27,'#326689')
}
function closed(c){
 rect(c,0,0,240,620,'#7d7f7d');car(c,120,76,.87,false)
 const label=(s,y)=>word(c,s,120,y,43,209,'#eee')
 label('タクシー',201);label('は',285);label('23:30',373)
 rect(c,34,426,172,84,'#eee');rect(c,38,430,164,76,'#757876');label('閉鎖',468)
}
function ferry(c){
 word(c,'桟橋・フェリー',180,62,32,304)
 word(c,'Floating Pier/Ferry',180,115,26,309)
 arrow(c,180,200,Math.PI,193,78,'#236397')
}
function welfare(c){
 rect(c,0,0,220,300,'#f4d536')
 car(c,54,56,.55,false);arrow(c,157,58,-Math.PI/4,90,97,ink)
 word(c,'福',143,152,48,98);word(c,'祉',143,244,48,98)
}
function smoke(c){
 rect(c,89,73,53,7,ink);rect(c,79,73,7,7,ink)
 c.strokeStyle='#be4334';c.lineWidth=8;c.beginPath();c.arc(110,67,49,0,2*Math.PI);c.stroke()
 c.beginPath();c.moveTo(76,32);c.lineTo(145,102);c.stroke()
 word(c,'交 通 タ ー ミ ナ ル',110,158,19,194)
 word(c,'禁 煙',110,193,24,170)
 word(c,'No Smoking',110,231,16,174)
}
function circle(c,n){
 word(c,n,120,162,174,143,'#342831',600)
 c.lineWidth=9;c.strokeStyle='#342831';c.beginPath();c.arc(120,153,104,0,2*Math.PI);c.stroke()
}
const panels={分岐:[480,620,split],移設:[240,620,move],案内:[480,620,appSign],位置:[480,620,zone],
 閉鎖:[240,620,closed],桟橋:[360,282,ferry],福祉:[220,300,welfare],禁煙:[220,300,smoke]}
for(let i=1;i<=7;i++)panels['柱'+i]=[240,326,c=>circle(c,String(i))]
export function signShop(light){
 const pool=new Map()
 return (S,p,a,pitch,w,h,key)=>{
   if(!pool.has(key)){
     const tex=new T.Texture(),mat=follow(light.material(10,tex,[1,1,1]),tex)
     mat.side=T.FrontSide
     pool.set(key,{tex,mat})
   }
   const {mat,tex}=pool.get(key),m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
   m.name='タクシー掲示・'+key
   m.position.copy(p);m.rotation.set(pitch,a,0,'YXZ')
   m.onBeforeRender=(_r,_s,_c,_g,material)=>{
     if(material!==mat||tex.image)return
     const [width,height,draw]=panels[key]??[144,112,c=>word(c,String(key),72,60,95,129,ink,500)]
     const paper=document.createElement('canvas'),scale=panels[key]?1.5:1
     paper.width=width*scale;paper.height=height*scale
     const c=record(paper,paper.getContext('2d',{alpha:false}))
     c.scale(scale,scale);rect(c,0,0,width,height,'#f3f3f0');draw(c)
     tex.image=paper;tex.anisotropy=4;fixedPrint(tex);tex.needsUpdate=true
   }
   S.near.add(m)
 }
}

// 第2の連続する6面だけを一枚にまとめる。画素数と向きは各車室の掲示のまま。
// 隣の数字が縮小時に写らないよう、上下左右に2画素の余白を持たせる。
export function secondSigns229(light,near){
 const entries=[]
 function add(_s,p,a,_pitch,w,h,key){entries.push({p,a,w,h,key})}
 function finish(){
  const pos=[],uv=[],index=[],W=444,H=232
  for(let i=0;i<entries.length;i++){
   const {p,a,w,h}=entries[i],j=pos.length/3
   const u=i%3*148+2,v=Math.floor(i/3)*116+2
   for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
    pos.push(p.x+(x-.5)*w*Math.cos(a),p.y+(y-.5)*h,p.z-(x-.5)*w*Math.sin(a))
    uv.push((u+144*x)/W,1-(v+112*(1-y))/H)
   }
   index.push(j,j+1,j+2,j,j+2,j+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  const tex=new T.Texture(),mat=follow(light.material(10,tex,[1,1,1]),tex)
  mat.side=T.FrontSide
  const m=new T.Mesh(g,mat)
  m.name='タクシー掲示・第2の番号 '+entries.map(q=>q.key).join('・')
  m.onBeforeRender=(_r,_s,_c,_g,material)=>{
   if(material!==mat||tex.image)return
   const page=document.createElement('canvas')
   page.width=W;page.height=H
   const c=record(page,page.getContext('2d',{alpha:false}))
   rect(c,0,0,W,H,'#f3f3f0')
   for(let i=0;i<entries.length;i++)word(c,String(entries[i].key),i%3*148+74,Math.floor(i/3)*116+62,95,129,ink,500)
   tex.image=page;tex.anisotropy=4;fixedPrint(tex);tex.needsUpdate=true
  }
  near.add(m)
 }
 return {add,finish}
}
