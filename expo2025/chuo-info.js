import {boardLens} from './chuo-architecture.js'
import * as T from './lib/three.module.min.js'
import {duration} from './chuo-trip.js'

// 同じ表示のある筐体は CanvasTexture を共有。運行状態が変わった時は次のコマを待たない。
const white='#eff4ff',black='#070c15',green='#00a34f',orange='#ffb746'
const gakken=['学研奈良登美ヶ丘','がっけんならとみがおか','for Gakken-Nara-Tomigaoka','往 学研奈良登美丘 方向','갓켄나라토미가오카 행','C30']
const nagata=['長　田','ながた','for Nagata','往 长田 方向','나가타 행','C23']
const yume=['夢　洲','ゆめしま','Yumeshima','梦洲','유메시마','C09']
const cosmo=['コスモスクエア','こすもすくえあ','Cosmosquare','宇宙广场','코스모스퀘어','C10']
const port=['大阪港','おおさかこう','Osakako','大阪港','오사카코','C11']
const departure=['warn','shut','closing','leaving','locked']
function screen(mesh,w,h,fps,draw){
 const map=mesh.material.map,canvas=map.image
 map.name=mesh.name;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 const rect=(x,y,xs,ys,col)=>{c.fillStyle=col;c.fillRect(x,y,xs,ys)}
 const text=(str,x,y,sz,max,col=white)=>{
   c.fillStyle=col;c.font='600 '+sz+'px "Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif';c.textBaseline='middle';c.textAlign='center'
   c.fillText(str,x,y,max)
 }
 let last=''
 return function update(t,s,mode){
   const stamp=Math.floor(t*fps)+'/'+mode
   if(stamp===last)return
   last=stamp
   draw(rect,text,t,s,mode)
   map.needsUpdate=true
 }
}
export function boards(b,id){
 const {box,bar,sign}=b
 const list=[],glass=boardLens(b)
 for(const side of [-1,1]){
   const number=side>0?2:1
   const dest=id?(side>0?yume:gakken):side>0?nagata:gakken
   let mesh
   for(const x of [-34,17,54]){
     const h=2.699,z=side*3.45,height=id?.678:.498,width=id?1.173:1.74
     for(const t of [-1,1])bar([x,h,z+t*.42],[x,4.022,z+t*.42],.037,0xb5b9bb)
     box(x,h,z,.144,height+.045,width+.052,0x1a1c1e)
     glass(x,h,z,width,height)
     box(x,h-height/2-.031,z,.157,.015,width+.028,0x47474b,'金属')
     for(const t of [-1,1]){
       box(x,h,z+t*(width/2+.021),.144,height+.043,.016,0x353737,'金属')
       box(x,h+height*.5+.038,z+t*.42,.13,.039,.152,0x434746,'金属')
       for(const q of [-1,1])bar([x+.046*q,h+height*.5+.053,z+t*.42],[x+.046*q,h+height*.5+.066,z+t*.42],.017,0xb4b9bd,'金属')
     }
     for(const f of [-1,1]){
       const a=f*Math.PI/2
       if(!id)sign(x+f*.075,h-.011,z+.768*side,.193,.405,a,String(number),'#48ae46')
       mesh=sign(x+f*.076,h-.009,z-(id?0:.102)*side,width-(id?0:.225),height-.053,a,'発車標 '+id+' '+number)
       mesh.name=(id?'コスモスクエア':'夢洲')+'発車標'+number
       const y=h-height/2-.041
       for(const t of [-1,0,1]){
         const u=z+t*width*.423
         box(x+.058*f,y,u,.056,.008,.122,0x878684,'金属')
         bar([x+.061*f,y-.009,u-.062],[x+.061*f,y-.009,u+.062],.012,0xd3c8b6,'金属')
         for(const k of [-1,1])bar([x+.042*f,y,u+k*.041],[x+.042*f,y-.006,u+k*.041],.01,0xb8b5ab,'金属')
       }
     }
     for(const t of [-1,1])for(let j=0;j<28;j++)for(const k of [-1,1])
       box(x+k*.021,h-height/2-.041,z+t*(.087+j*width*.0113),.029,.003,.006,0x090b0d)
   }
   const show=screen(mesh,768,id?390:224,12,(rect,text,t,s,mode)=>{
     const language=1+Math.floor(t/3)%4,active=side===(id?1:-1)
     const warn=mode==='発車',invert=warn&&Math.floor(t*1.4)%2
     const y=id?74:0
     rect(0,0,768,id?390:224,black)
     if(id){
       rect(0,0,768,56,'#34373a')
       rect(8,6,52,45,green);text(String(number),34,29,42,48)
       text('中央線　 Chuo Line',284,29,35,417)
       text(dest[5],694,30,37,108)
     }
     text('発車時刻 Departure Time',137,y+11,16,260,'#c1bdaf')
     text('行先 Destination',471,y+11,16,300,'#c1bdaf')
     const time=mode==='夜の実例'?(side>0?'21:34':'21:31'):'– – : – –'
     text(time,87,y+64,44,154)
     text(active?'先発':'次発',212,y+51,34,79,active?'#ea36bf':'#42bfee')
     text(active?'1st.':'2nd.',212,y+82,19,69,active?'#ea36bf':'#42bfee')
     text(dest[0],452,y+49,41,372)
     text(dest[language],452,y+82,20,385)
     rect(659,y+39,92,36,green);text(dest[5],705,y+58,31,85)
     if(warn){
       if(invert)rect(0,y+99,768,65,orange)
       text('電車が発車します',186,y+133,39,355,invert?black:orange)
       text(['Train Departing','即将发车','Train Departing','곧 출발합니다'][Math.floor(t/1.5)%4],561,y+133,38,366,invert?black:orange)
     }else{
       const from=id?cosmo:yume,to=id?(side>0?yume:port):cosmo
       text(from[0]+' '+from[5],167,y+119,27,308);text(from[language],167,y+149,17,309)
       text(Math.floor(t*1.5)%2?'➜':'→',365,y+132,54,81,orange)
       text(to[0]+' '+to[5],581,y+119,27,340);text(to[language],581,y+149,17,327)
     }
     const pos=(t*121)%1080
     for(const n of [0,1]){
       const x=1080*n-pos
       text('中央線　',x+97,y+195,38,182,'#ffe745')
       text('ご協力をお願いします。',x+421,y+195,38,465)
       text('Osaka Metro',x+842,y+195,39,315,'#ffe745')
     }
     for(const a of [23,97,164,222])rect(0,y+a,768,2,'#99abc8')
     if(id){
       rect(0,302,768,88,'#ffcd37')
       text(side>0?'夢洲方面　for Yumeshima':'本町・長田方面　for Hommachi, Nagata',384,346,39,724,black)
     }
   })
   list.push((t,s,hour)=>{
     const warn=s.station===id&&s.side===side&&departure.includes(s.phase)
     const late=!id&&hour>=21.5&&hour<21+31/60
     const mode=warn?'発車':late?'夜の実例':'通常'
     show(t,s,mode)
     mesh.material.map.userData={mode,language:1+Math.floor(t/3)%4}
   })
 }
 // コンコース右壁。5月14日映像の色の遷移を採り、広告素材・出演者は使用しない。
 if(!id){
   box(63.97,9.498,0,.243,.631,15.948,0x1d2125,'金属')
   let banner
   for(const d of [-1,1])banner=sign(63.97+d*.128,9.498,0,15.83,.572,d*Math.PI/2,'改札上部ビジョン')
   banner.name='改札上部ビジョン'
   const change=screen(banner,2048,74,10,(rect,text,t)=>{
     const bright=t%12>=3&&t%12<6||t%12>=11
     rect(0,0,2048,74,bright?'#dce6ff':'#064bc6')
     for(let n=0;n<7;n++){
       const x=n*339-(t*54)%339
       rect(x,0,26,74,bright?'#8da2d2':'#157df3')
       rect(x+27,0,7,74,bright?'#cbd7fa':'#87d8ff')
       text('Osaka Metro',x+175,38,34,243,bright?'#2b3b97':'#f7f8ff')
     }
   })
   list.push((t,s)=>{if(s.level===1||s.ramp||!s.phase)change(t,s,'改札')})
   for(let j=0;j<22;j++)box(5+j*2.5,7.98,8.53,2.5,3.079,.156,0x14181e)
   const panel=sign(31.25,7.98,8.441,55,3,Math.PI,'夢洲映像壁')
   panel.name='夢洲映像壁'
   const show=screen(panel,2048,112,10,(rect,text,t)=>{
     const part=t%12,brand=part>=3&&part<6||part>=11
     rect(0,0,2048,112,brand?'#e4dff6':'#184cca')
     if(brand){
       for(let x=156;x<2048;x+=439){
         for(let i=0;i<3;i++){
           const h=i===2?23:50
           for(let j=0;j<h;j++)rect(x-26+16*i+(i===1?-1:1)*j*.14,65-j,11,1.1,'#282578')
         }
         text('Osaka Metro',x,81,15,96,'#222050');text('Group',x,96,14,68,'#222050')
       }
     }else{
       for(let i=0;i<2048;i+=2){
         const x=.011*i+t*1.83,k=88+46*Math.sin(x*.43)
         rect(i,0,2,112,'rgb(22,'+Math.round(k)+',222)')
         const y=27+24*Math.sin(x)
         rect(i,y,2,26,'#429ef3');rect(i,y+13,2,9,'#72d9fd')
         rect(i,52+39*Math.cos(x*.7),2,14,'#d853cf')
       }
     }
   })
   list.push((t,s)=>{if(s.level===1||s.ramp||!s.phase)show(t,s,'壁')})
 }
 // 改札機の進入方向表示。改札階の通過時だけ更新し、ホームからは作業を休止する。
 const y=id?11.52:5.76,center=id?5.1:62,n=id?3:8,pitch=id?1.36:1.02
 let arrow
 for(let i=-n;i<n;i++)for(const dir of [-1,1]){
   arrow=sign(center+.922*dir,y+.689,(i+.5)*pitch,.193,.16,dir*Math.PI/2,'改札進入表示'+id)
 }
 arrow.name=(id?'コスモスクエア':'夢洲')+'改札進入表示'
 const showArrow=screen(arrow,96,80,8,(rect,text,t,s)=>{
   rect(0,0,96,80,'#060c0c')
   const crossing=s.level===(id?2:1)&&Math.abs(s.x-center)<1.42
   text('↑',48,43,78,84,crossing?'#88ff92':'#41d874')
   if(crossing)rect(13,72-(Math.floor(t*9)%10)*7,70,3,'#aaef9f')
   for(let j=2;j<80;j+=4)rect(0,j,96,1,'#0a2014')
 })
 list.push((t,s)=>{if(!s.phase||s.level===(id?2:1))showArrow(t,s,Math.abs(s.x-center)<1.42)})
 function update(t,s,hour){for(const f of list)f(t,s,hour)}
 update(0,{},12)
 return update
}

// 車両部資料27頁の黒地の駅名と白地の路線図。車内用の文字は同じ1面を全車で共用する。
export function cabinLCD(mesh,route){
 mesh.name=route?'車内路線図':'車内停車駅'
 const show=screen(mesh,608,342,2,(rect,text,t,s)=>{
   const moving=s.phase==='run',incoming=moving&&s.elapsed>duration-24
   const i=moving?1-s.station:s.station,stop=i?cosmo:yume,term=s.side>0?yume:gakken
   const foreign=Math.floor(t/4)%2
   const title=moving?(incoming?'まもなく':'次 は'):'ただいま'
   if(route){
     rect(0,0,608,342,'#f0f2f5')
     rect(0,0,608,73,'#333638');rect(141,0,79,73,green)
     text(foreign?moving?(incoming?'Arriving':'Next'):'Stopping':title,70,32,25,128);text(stop[5],180,34,30,76);text(stop[foreign?2:0],411,34,41,358)
     const names=['夢洲','コスモスクエア','大阪港','朝潮橋','弁天町','九条','阿波座']
     if(s.side>0)names.reverse()
     rect(0,267,608,34,green)
     for(const [j,name] of names.entries()){
       const x=48+j*85,select=name===stop[0].replace('　','')
       const code=(s.side>0?15-j:9+j)
       for(const [k,ch] of [...name].entries())text(ch,x,247-(name.length-k-1)*23,22,30,'#20262a')
       if(select)rect(x-34,267,68,34,Math.floor(t*2)%2&&moving?'#d05b27':'#c23339')
       text('C'+String(code).padStart(2,'0'),x,284,19,61)
     }
   }else{
     rect(0,0,608,342,'#212426')
     text(term[0]+' 行',115,27,22,207);text(title,308,64,30,283)
     if(foreign)text(stop[1],493,27,19,197)
     text(stop[0],304,130,63,581)
     rect(0,184,608,45,green);text(stop[5],304,208,34,173)
     text(moving?(incoming?'Now arriving at':'Next'):'Now stopping at',162,255,20,293)
     text(stop[2],164,302,39,305);text(stop[foreign?4:3],454,255,21,254);text(stop[foreign?3:4],455,301,39,269)
   }
 })
 const update=(t,s)=>show(t,s,[s.station,s.phase,s.side,s.elapsed>duration-24].join('/'))
 update(0,{station:0,side:-1})
 return update
}

// 前面・側面の行先表示。折返し時に表示面全体を同時に更新する。固定看板には適用しない。
export function destination(mesh,nose){
 mesh.name=nose?'前面行先表示':'側面行先表示'
 let previous=null,changed=-1
 const w=nose?512:672,h=nose?152:126
 const show=screen(mesh,w,h,18,(rect,text,t,s)=>{
   const terminal=s.side===1?yume:gakken
   const face=nose||Math.floor(t/4)%2===0,fore=nose?'#f2f6ff':'#eaefff'
   rect(0,0,w,h,'#090d10')
   if(face){
     text(terminal[0],w*.5,h*.355,nose?83:61,w-21,fore)
     text(terminal[2].replace('for ',''),w*.5,h*.813,nose?36:34,w-34,fore)
   }else{
     rect(17,17,122,90,green)
     text(terminal[5],78,62,55,111)
     text(terminal[0],401,65,53,485)
   }
   // LEDの素子間の細い暗部。輝度ピークの周りに字形を残す。
   for(let x=2;x<w;x+=5)rect(x,0,.67,h,'#151e2a')
   for(let y=1;y<h;y+=5)rect(0,y,w,.55,'#111924')
   const u=1-(t-changed)/.16
   if(u>0)rect(0,h*(1-u),w,h*u,'#090d10')
 })
 function update(t,s){
   if(previous!=null&&previous!==s.side)changed=t
   previous=s.side
   show(t-changed<.2?t:Math.max(changed+.21,Math.floor(t/4)*4),s,s.side)
 }
 update(0,{side:-1})
 return update
}
