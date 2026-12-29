import {look,pen} from './chuo-build.js'
import {duration} from './chuo-trip.js'

// 同じ表示の面は画像と描画を共有。運行状態が変わった時は次のコマを待たない。
const white='#eff4ff',black='#060a14',green='#00a34f',orange='#ffb746',half=Math.PI/2,alu=0xb9bdc0
const gakken=['学研奈良登美ヶ丘','がっけんならとみがおか','for Gakken-Nara-Tomigaoka','往 学研奈良登美丘 方向','갓켄나라토미가오카 행','C30']
const nagata=['長　田','ながた','for Nagata','往 长田 方向','나가타 행','C23']
const yume=['夢　洲','ゆめしま','Yumeshima','梦洲','유메시마','C09']
const cosmo=['コスモスクエア','こすもすくえあ','Cosmosquare','宇宙广场','코스모스퀘어','C10']
const port=['大阪港','おおさかこう','Osakako','大阪港','오사카코','C11']
const departure=['warn','shut','closing','leaving','locked']
function live(mesh,fps,draw){
 const map=mesh.material.map,canvas=map.image,p=pen(canvas.getContext('2d'))
 let last=-1,lastMode
 return function update(t,s,mode){
   const stamp=Math.floor(t*fps)
   if(stamp===last&&mode===lastMode)return
   last=stamp;lastMode=mode
   draw(p.rect,p.text,t,s,mode,p)
   map.needsUpdate=true
 }
}
export function boards(root,middle,upper,id){
 const {box,bar,sign}=root,list=[]
 for(const side of [-1,1]){
   const number=side>0?2:1,places=[]
   const dest=id?(side>0?yume:gakken):side>0?nagata:gakken
   for(const x of [-34,17,54]){
     const h=2.70,z=side*3.45,high=id?.70:.50,wide=id?1.19:1.75,top=id?4:3.95,shell=0x17191b
     // 筐体。箱形の吊り、上端の庇、下端の通気の溝と蝶番。
     box(x,h+.012,z,.145,high+.075,wide+.05,shell,look(30))
     box(x,h+high/2+.056,z,.17,.018,wide+.07,0x2a2d30,'梨地')
     box(x,h-high/2-.030,z,.16,.014,wide+.05,0x3b3e41,look(130,3,2,5,2))
     box(x,(top+h+high/2+.06)/2,z,.12,top-h-high/2-.06,id?.30:.96,shell,look(18))
     box(x,top-.012,z,.18,.024,id?.38:1.04,0x2a2d30,'半艶')
     for(const t of [-1,1])box(x,h+.012,z+t*(wide/2+.032),.15,high+.08,.014,0x45494c,'金属')
     for(const f of [-1,1]){
       const a=f*half
       if(!id)sign(x+f*.0745,h-.005,z+.775*side,.185,.44,a,String(number),'#35a14b','#fff',{power:.95,px:110})
       places.push([x+f*.0745,h-.005,z-(id?0:.10)*side,wide-(id?.02:.225),high-.045,a])
       for(const [t,m] of [[-.36,'発車時刻 Departure Time'],[.10,'行先 Destination']])
         sign(x+f*.0745,h+high/2+.026,z-(id?0:.10)*side-f*t*wide*.8,.44,.030,a,m,'#17191b','#b6b2a5',{px:26,rough:30})
       for(const t of [-1,0,1]){
         const u=z+t*wide*.42,v=h-high/2-.034
         box(x+f*.074,v,u,.012,.034,.12,0xb08d52,'金属')
         bar([x+f*.081,v-.012,u-.062],[x+f*.081,v-.012,u+.062],.013,0xc9a468,'金属')
         for(const k of [-1,1])bar([x+f*.079,v+.008,u+k*.04],[x+f*.083,v+.008,u+k*.04],.011,0x8d7142,'金属')
       }
     }
   }
   const mesh=root.screen((id?'コスモスクエア':'夢洲')+'発車標'+number,768,id?390:224,places,.98)
   const info=mesh.material.map.userData??={}
   const show=live(mesh,12,(rect,text,t,s,mode,p)=>{
     const language=1+Math.floor(t/3)%4,active=side===(id?1:-1)
     info.mode=mode;info.language=language
     const warn=mode==='発車',invert=warn&&Math.floor(t*1.4)%2,y=id?74:0
     rect(0,0,768,id?390:224,black)
     if(id){
       rect(0,0,768,62,'#2b2e32');rect(0,62,768,4,green)
       p.round(10,6,50,50,6,green);text(String(number),35,32,42,48)
       text('中央線　 Chuo Line',284,32,35,417);text(dest[5],694,33,37,108)
     }
     const c='#8fa3c4'
     for(const [a,b] of [[2,88],[92,62],[158,64]]){rect(2,y+a,764,2,c);rect(2,y+a+b-2,764,2,c);rect(2,y+a,2,b,c);rect(764,y+a,2,b,c)}
     const time=mode==='夜の実例'?(side>0?'21:34':'21:31'):'– – : – –'
     text(time,90,y+46,45,154)
     text(active?'先発':'次発',214,y+34,33,79,active?'#f050c8':'#42bfee')
     text(active?'1st.':'2nd.',214,y+66,19,69,active?'#f050c8':'#42bfee')
     text(dest[0],456,y+34,43,378);text(dest[language],456,y+70,20,385,'#dfe8f6')
     p.round(662,y+25,90,38,5,green);text(dest[5],707,y+45,31,80)
     if(warn){
       if(invert)rect(4,y+94,760,58,orange)
       text('電車が発車します',190,y+124,38,355,invert?black:orange)
       text(['Train Departing','即将发车','Train Departing','곧 출발합니다'][Math.floor(t/1.5)%4],566,y+124,36,366,invert?black:orange)
     }else{
       const from=id?cosmo:yume,to=id?(side>0?yume:port):cosmo,on=Math.floor(t*1.5)%2
       text(from[0]+' '+from[5],170,y+113,27,308);text(from[language],170,y+138,16,309,'#cfd9ea')
       p.path(on?orange:'#7d5c22',[340,y+118],[372,y+118],[372,y+106],[396,y+123],[372,y+140],[372,y+128],[340,y+128])
       text(to[0]+' '+to[5],584,y+113,27,340);text(to[language],584,y+138,16,327,'#cfd9ea')
     }
     const pos=(t*121)%1080
     p.c.save();p.c.beginPath();p.c.rect(5,y+160,758,60);p.c.clip()
     for(const n of [0,1]){
       const x=1080*n-pos
       text('中央線　',x+97,y+191,38,182,'#ffe745');text('ご協力をお願いします。',x+421,y+191,38,465);text('Osaka Metro',x+842,y+191,39,315,'#ffe745')
     }
     p.c.restore()
     if(id){
       rect(0,302,768,88,'#ffcd37')
       text(side>0?'夢洲方面　for Yumeshima':'本町・長田方面　for Hommachi, Nagata',384,348,39,724,'#15181c')
     }
   })
   list.push((t,s,hour)=>{
     const warn=s.station===id&&s.side===side&&departure.includes(s.phase)
     const late=!id&&hour>=21.5&&hour<21+31/60
     const mode=warn?'発車':late?'夜の実例':'通常'
     show(t,s,mode)
   })
 }
 // コンコース右壁。5月14日映像の色の遷移を採り、広告素材・出演者は使用しない。
 if(!id){
   middle.box(63.97,9.498,0,.243,.66,15.98,0x1d2125,'半艶')
   for(const k of [-1,1])middle.box(63.97,9.498+k*.335,0,.27,.02,16,alu,'金属')
   const change=live(middle.screen('改札上部ビジョン',2048,74,[-1,1].map(d=>[63.97+d*.126,9.498,0,15.83,.572,d*half]),1),10,(rect,text,t)=>{
     const bright=t%12>=3&&t%12<6||t%12>=11
     rect(0,0,2048,74,bright?'#dce6ff':'#064bc6')
     for(let n=0;n<7;n++){
       const x=n*339-(t*54)%339
       rect(x,0,26,74,bright?'#8da2d2':'#157df3');rect(x+27,0,7,74,bright?'#cbd7fa':'#87d8ff')
       text('Osaka Metro',x+175,38,34,243,bright?'#2b3b97':'#f7f8ff')
     }
   })
   list.push((t,s)=>{if(s.level===1||s.ramp||!s.phase)change(t,s,'改札')})
   middle.box(31.25,7.98,8.56,55.1,3.12,.16,0x14181e,'黒艶')
   const show=live(middle.screen('夢洲映像壁',2048,112,[[31.25,7.98,8.441,55,3,Math.PI]],1),10,(rect,text,t)=>{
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
     }else for(let i=0;i<2048;i+=2){
       const x=.011*i+t*1.83,k=88+46*Math.sin(x*.43)
       rect(i,0,2,112,'rgb(22,'+Math.round(k)+',222)')
       const y=27+24*Math.sin(x)
       rect(i,y,2,26,'#429ef3');rect(i,y+13,2,9,'#72d9fd');rect(i,52+39*Math.cos(x*.7),2,14,'#d853cf')
     }
   })
   list.push((t,s)=>{if(s.level===1||s.ramp||!s.phase)show(t,s,'壁')})
 }
 // 改札機の進入方向表示。改札階の通過時だけ更新し、ホームからは作業を休止する。
 const y=id?11.52:5.76,center=id?5.1:62,n=id?3:8,pitch=id?1.36:1.02,spots=[]
 for(let i=-n;i<n;i++)for(const dir of [-1,1])spots.push([center+.886*dir,y+.70,(i+.5)*pitch,.193,.16,dir*half])
 const showArrow=live((id?upper:middle).screen((id?'コスモスクエア':'夢洲')+'改札進入表示',96,80,spots,1),8,(rect,text,t,s)=>{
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
// 夢洲の入線時に車体の基準線を切り替えても、降車が済むまでは到着列車の行先を保つ。
function displaySide(s){
 return s.returned&&!s.station&&(s.phase==='stop'||s.phase==='opening'||s.phase==='arrived')?1:s.side
}
export function cabinLCD(mesh,route){
 const show=live(mesh,2,(rect,text,t,s,mode,p)=>{
   const moving=s.phase==='run',incoming=moving&&s.elapsed>duration-24
   const i=moving?1-s.station:s.station,stop=i?cosmo:yume,term=displaySide(s)>0?yume:gakken
   const foreign=Math.floor(t/4)%2
   const title=moving?(incoming?'まもなく':'次 は'):'ただいま'
   if(route){
     rect(0,0,608,342,'#f0f2f5');rect(0,0,608,73,'#333638');p.round(141,6,79,61,8,green)
     text(foreign?moving?(incoming?'Arriving':'Next'):'Stopping':title,70,34,25,128);text(stop[5],180,38,31,72);text(stop[foreign?2:0],411,38,41,358)
     const names=['夢洲','コスモスクエア','大阪港','朝潮橋','弁天町','九条','阿波座']
     if(s.side>0)names.reverse()
     rect(0,267,608,34,green)
     for(const [j,name] of names.entries()){
       const x=48+j*85,select=name===stop[0].replace('　','')
       const code=(s.side>0?15-j:9+j)
       for(const [k,ch] of [...name].entries())text(ch,x,247-(name.length-k-1)*23,22,30,'#20262a')
       p.round(x-31,264,62,40,20,'#fff');p.round(x-28,267,56,34,17,select?(Math.floor(t*2)%2&&moving?'#d05b27':'#c23339'):green)
       text('C'+String(code).padStart(2,'0'),x,285,19,50)
     }
     if(foreign)text('Chuo Line',545,322,15,110,'#4a5257')
     else text('中央線',560,322,15,80,'#4a5257')
   }else{
     rect(0,0,608,342,'#1d2023')
     text(term[0]+' 行',115,27,22,207);text(title,308,64,30,283)
     if(foreign)text(stop[1],493,27,19,197)
     text(stop[0],304,130,63,581)
     rect(0,184,608,45,green);p.round(248,187,112,39,19,'#1d2023');text(stop[5],304,208,30,100)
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
 let previous=null,changed=-1
 const w=nose?512:640,h=nose?186:160
 const show=live(mesh,18,(rect,text,t,s)=>{
   const terminal=displaySide(s)===1?yume:gakken
   const face=nose||Math.floor(t/4)%2===0,fore='#f3f7ff'
   rect(0,0,w,h,'#05080b')
   if(face){
     text(terminal[0],w*.5,h*.38,nose?98:80,w-24,fore);text(terminal[2].replace('for ',''),w*.5,h*.82,nose?40:38,w-40,fore)
   }else{
     rect(17,h*.14,118,h*.72,'#0a9c52');text(terminal[5],76,h*.52,56,106,fore);text(terminal[0],390,h*.52,62,470,fore)
   }
   // LEDの素子間の細い暗部。輝度ピークの周りに字形を残す。
   for(let x=2;x<w;x+=5)rect(x,0,.67,h,'#0c131b')
   for(let y=1;y<h;y+=5)rect(0,y,w,.6,'#0a1018')
   const u=1-(t-changed)/.16
   if(u>0)rect(0,h*(1-u),w,h*u,'#05080b')
 })
 function update(t,s){
   const side=displaySide(s)
   if(previous!=null&&previous!==side)changed=t
   previous=side
   show(t-changed<.2?t:Math.max(changed+.21,Math.floor(t/4)*4),s,side)
 }
 update(0,{side:-1})
 return update
}
