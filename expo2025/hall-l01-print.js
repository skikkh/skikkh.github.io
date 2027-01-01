// L01の版面。写真で読めた文字だけを一般の書体で組み直す（英字の複数形のsは字数と文意からの判読）。筆文字の形、作品の写真、会場の図柄は写さない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {trailers,leaves,stacks,notice,level,large} from './hall-l01-plan.js'
const sans='"Clarimo UD PE","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif'
const W=2048,H=1024,magenta='#c22e8e',green='#1f7a4c'
const cell={poster:[0,0,628,680],banner:[660,0,200,706],notice:[880,0,400,770],pink:[1300,0,740,170],green:[1300,190,740,170],band:[1300,390,740,64]}
export function sheet(mobile){
 if(typeof document==='undefined')return null
 const k=mobile?.5:1,canvas=document.createElement('canvas');canvas.width=W*k;canvas.height=H*k
 const p=pen(canvas.getContext('2d',{alpha:true}),letters);p.scale(k,k)
 const text=(s,x,y,size,color='#25262a',{weight=600,align='left',fit=0,slant=false}={})=>{
  p.fillStyle=color;p.textAlign=align;p.textBaseline='alphabetic';p.font=`${slant?'italic ':''}${weight} ${size}px ${sans}`
  const m=fit?p.measureText(s).width:0;p.save();p.translate(x,y);if(m>fit&&fit)p.scale(fit/m,1);p.fillText(s,0,0);p.restore()
 }
 const fill=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
 const rows=(x,y,w,n,step,c='rgba(96,98,104,.55)',t=2.4)=>{p.fillStyle=c/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
 // 縦書き。小さい仮名と読点は右上へ寄せる。
 const upright=(s,x,y,size,step,color)=>{let v=y;for(const c of s){const small='ァィゥェォャュョッ'.includes(c),stop='、。'.includes(c);text(c,x+(small?size*.12:stop?size*.58:0),v-(small?size*.12:stop?size*.56:0),small?size*.80:size,color,{weight:800,align:'center'});v+=stop?step*.45:small?step*.86:step}}
 const inside=([x,y,w,h],draw)=>{p.save();p.beginPath();p.rect(x,y,w,h);p.clip();p.translate(x,y);draw(w,h);p.restore()}
 inside(cell.poster,(w,h)=>{
  fill(0,0,w,h,'#f0eeea')
  // 左半分は作品の写真。撮影物を写さず、写真のある範囲だけを淡い面で示す。
  const g=p.createLinearGradient(0,0,w*.6,h*.7);g.addColorStop(0,'#dfd3d0');g.addColorStop(1,'#d3d6d8');p.fillStyle=g;p.beginPath();p.moveTo(0,0);p.lineTo(w*.44,0);p.lineTo(w*.53,h*.32);p.lineTo(w*.50,h*.62);p.lineTo(0,h*.72);p.closePath();p.fill()
  upright('アヴァンギャルドですが、',w*.70,84,54,53,magenta)
  upright('なにか',w*.89,h*.42,92,96,magenta)
  p.fillStyle=magenta;p.beginPath();p.ellipse(w*.575,h*.80,32,50,0,0,7);p.fill()
  text('Avant-gardes?',18,h*.815,36,green,{weight:700});text('yes we are!',18,h*.885,64,green,{weight:900,fit:300})
  rows(18,h*.915,300,5,9)
 })
 inside(cell.banner,(w,h)=>{
  fill(0,0,w,h,'#eeedf0');fill(0,0,w,5,'#c9c9cc');fill(0,h-5,w,5,'#c9c9cc')
  upright('アヴァンギャルドですが、',w*.50,66,44,43,magenta);upright('なにか',w*.80,452,54,58,magenta)
  p.save();p.translate(w*.16,206);p.rotate(Math.PI/2);text('Avant-gardes? ',0,0,25,green,{weight:600});text('yes we are!',176,0,33,green,{weight:900});p.restore()
  rows(w*.18,612,120,3,9);rows(w*.18,654,76,2,9)
 })
 inside(cell.notice,(w,h)=>{
  fill(0,0,w,h,'#e9eaec')
  text('本日(10/9)開催のイベント',w/2,66,29,'#4a4b50',{weight:700,align:'center',fit:350});text("Today's Event",w/2,102,30,'#4a4b50',{weight:700,align:'center'})
  text('ギャラリー WEST',w/2,136,20,'#6f86c4',{align:'center'});text('Gallery WEST',w/2,160,20,'#6f86c4',{align:'center'})
  text('予約なしでも楽しめるイベント',26,204,14,'#55565b',{weight:500});rows(26,216,196,1,8)
  fill(22,234,w-44,24,'#3f6fb6');text('イベント名',130,251,13,'#eef1f6',{align:'center'});text('開始時間',w-112,251,12,'#eef1f6',{align:'center'});text('終了時間',w-52,251,12,'#eef1f6',{align:'center'})
  p.strokeStyle='#8f9196';p.lineWidth=1.4;p.strokeRect(22,258,w-44,236);p.beginPath();for(const x of [w-142,w-82]){p.moveTo(x,258);p.lineTo(x,494)}p.stroke()
  ;['障害者の文化芸術国際フェスティバル','〈美術展〉「アヴァンギャルドですが、','なにか」'].forEach((s,i)=>text(s,30,284+i*25,16,'#4c4d52',{weight:600,fit:222}))
  ;["International Festival of Disabled","People's Arts and Culture",'(Exhibition of Art)"So What if it\'s','Avant-Garde?"'].forEach((s,i)=>text(s,30,366+i*28,16,'#4c4d52',{weight:600,fit:222}))
  text('11:00',w-112,378,14,'#4c4d52',{align:'center'});text('19:00',w-52,378,14,'#4c4d52',{align:'center'})
  text('※ イベントは、天候等により、予告なく変更または中止となる場合がございます。',18,592,11,'#55565b',{weight:500,fit:362})
  text('※ The titles and event contents are currently planned and may be subject to change',18,612,11,'#55565b',{weight:500,fit:362});text('without notice.',32,627,11,'#55565b',{weight:500})
  // 下の帯は会場の図柄。形を写さず、帯の範囲だけを示す。
  fill(10,652,w-20,96,'#d9d6da')
 })
 for(const [key,c]of [['pink',magenta],['green','#1c6a43']])inside(cell[key],(w,h)=>{
  text('アヴァンギャルド',14,72,62,c,{weight:800,fit:430});text('ですが、',236,146,56,c,{weight:800,fit:190});text('なにか',498,112,68,c,{weight:800,fit:170})
 })
 inside(cell.band,(w,h)=>{text('Avant-gardes?',14,44,30,'#f7f5f2',{weight:600,slant:true});text('yes we are!',232,48,46,'#f7f5f2',{weight:900,slant:true})})
 const t=new T.Texture(canvas);t.anisotropy=mobile?4:8;fixedPrint(t);t.needsUpdate=true;return t
}
const uvs=([x,y,w,h],flip)=>{const l=x/W,r=(x+w)/W,b=1-(y+h)/H,t=1-y/H;return flip?[[r,b],[l,b],[l,t],[r,t]]:[[l,b],[r,b],[r,t],[l,t]]}
// 版面を置く。左下、右下、右上、左上は、読む人から見た向き。
export function posters(book){
 const add=(p,q,y0,y1,c,color)=>book.add([[...p,y0],[...q,y0],[...q,y1],[...p,y1]],uvs(c),color)
 // 街路側の壁と、閉じた扉の幕。
 add([5.768,123.40],[5.768,126.80],.76,4.36,cell.poster,[1,0,.35]);add([10.06,115.645],[8.28,115.645],1.05,3.00,cell.poster,[1,0,.35])
 // 開いた端の扉と、折り畳んだ束の幕。
 const l=leaves[2],a=l.p[0]+l.w/2+.006;add([a,115.20],[a,114.43],.82,3.54,cell.banner,[1,0,.5])
 const s=stacks[0],x=s.p[0]-s.w/2-.006;add([x,101.47],[x,101.87],1.05,2.46,cell.banner,[1,0,.5])
 {const {c:[u,v],w,h}=notice,f=level(u,v);add([u-.004,v-w/2+.02],[u-.004,v+w/2-.02],f+.17,f+h-.035,cell.notice,[1,0,.4])}
 // 牽引車の中庭側だけに文字がある。反対側は写真がないので無地。
 trailers.forEach(({c,u,length:l,width:w,base},i)=>{
  const f=level(...c),at=(d,y)=>[c[0]+u[0]*d-u[1]*y,c[1]+u[1]*d+u[0]*y],y=w/2*1.006,m=l/2
  add(at(-m+.10,y),at(m-.10,y),f+.52,f+1.27,cell[i?'green':'pink'],[1,0,.4]);add(at(-m+.32,y),at(m-.32,y),f+2.345,f+2.585,cell.band,[1.05,0,.4])
 })
}
