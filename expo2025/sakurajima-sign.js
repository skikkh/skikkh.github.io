import * as T from './lib/three.module.min.js'
import {rangePrint} from './east-plaza-posts.js'

// 4月30日掲載の10:33と8月31日撮影の22:05の2コマ。それぞれ営業時の掲示を伴う。
function d1Sheet(level,late){
 const page=document.createElement('canvas'),mobile=innerWidth<800||navigator.maxTouchPoints>1
 const scale=level===1?(mobile?1.25:2):.375
 page.width=1024*scale;page.height=1968*scale
 const c=page.getContext('2d')
 c.scale(scale,scale)
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function type(s,x,y,w,h,color,weight=570,stroke=0){
  c.font=weight+' 64px "Clarimo UD PE","Hiragino Sans","Noto Sans JP",Arial,sans-serif'
  c.textAlign='left';c.textBaseline='alphabetic'
  const b=c.measureText(s),l=b.actualBoundingBoxLeft,r=b.actualBoundingBoxRight
  c.save();c.translate(x,y);c.scale(w/(l+r),h/(b.actualBoundingBoxAscent+b.actualBoundingBoxDescent))
  if(stroke){c.strokeStyle='#fff';c.lineJoin='round';c.lineWidth=stroke;c.strokeText(s,l,b.actualBoundingBoxAscent)}
  c.fillStyle=color;c.fillText(s,l,b.actualBoundingBoxAscent);c.restore()
 }
 const white='#fcfcfc',ink='#18191d',orange='#d75c3c'
 // 液晶。表示時刻に合わせて2種類の異なる案内。下の英文は同じ予約案内の一部分だけが窓に入る。
 rect(0,0,1024,576,'#15151a');rect(0,0,163,576,'#303943')
 type('D-1',19,17,123,47,white,710)
 rect(163,0,861,79,'#ee4125')
 rect(163,79,861,39,white)
 type('桜島駅シャトルバス（JR桜島駅方面）',285,15,402,22,white,685)
 type('To Sakurajima Station',285,46,171,16,white,520)
 type('現在時刻/Time',870,11,125,15,white)
 type(late?'22:05':'10:33',882,39,112,26,white,710)
 type('状況',304,82,33,16,ink,660);type('Status',305,102,32,10,ink)
 type(late?'5分間隔で運行中':'30分間隔で運行中',194,234,late?236:260,29,white,640)
 type(late?'Interval 5minutes.':'Interval 30 minutes.',194,278,late?186:211,18,white,480)
 type('係員の指示に従って、整列してお待ちください。',194,341,666,31,white,625)
 type('Please follow the instructions of the staff and wait in line.',194,385,565,19,white,475)
 rect(163,530,861,46,white)
 type('To get on, please make a reservation in advance on the KANSAI MaaS app',late?412:392,544,836,20,ink,480)
 c.fillStyle=white;c.beginPath();c.roundRect(187,24,65,27,4);c.fill()
 for(const x of [198,239]){c.beginPath();c.arc(x,52,5.8,0,Math.PI*2);c.fill()}
 for(let i=0;i<5;i++)rect(191+12*i,28,9,11,'#ee4125')
 rect(191,38,6,9,'#ee4125')
 // 位置はD-1正面と夕方の側面。裏面に番号を写さない。
 rect(0,576,1024,1392,orange)
 for(const y of [914,1600])type('D - 1',246,y,533,183,'#f8f6f0',455)
 rect(359,615,314,237,'#f6f1ed');rect(368,621,294,225,'#e96562')
 type('桜島',391,682,245,111,'#38272a',720,2.7)
 if(late){
   // City Bus Lovers の5月の正面と8月31日52秒の左上。ポスターの句読点、改行、大文字表記を保つ。
   c.save();c.translate(12,614);c.scale(.76,.76)
   rect(0,0,452,340,white);rect(5,5,442,330,'#f7eac2')
   rect(5,5,442,45,'#211b20')
   type('大阪万博⇔桜島駅シャトルバス',46,14,373,26,'#ffb7ce',650)
   rect(5,50,442,42,'#ffe43a');rect(5,257,442,78,'#ffe43a')
   for(const y of [58,282])type('※ポストペイは使えません‼※',34,y,380,27,'#db3846',670)
   rect(7,99,108,140,'#a3bcf5');rect(64,99,51,140,'#6599e2')
   c.fillStyle='#598fda';c.beginPath();c.arc(54,145,16,0,2*Math.PI);c.fill()
   c.beginPath();c.moveTo(54,157);c.lineTo(22,183);c.lineTo(42,183);c.lineTo(42,239);c.lineTo(64,239);c.lineTo(64,158);c.fill()
   c.save();c.translate(111,105);c.rotate(Math.PI/2);type('PiTaPa',0,0,129,32,white,520);c.restore()
   type('PITAPAの後払いサービス「ポストペイ」では',123,109,317,14,ink,470)
   type('お支払いいただけません！',123,130,181,14,ink,470)
   type('別のICカード',123,170,90,15,ink,735);type('をご利用いただくか、',216,170,153,15,ink,470)
   type('現金またはクレジットカード',123,191,204,15,ink,735);type('をご利用くだ',329,191,96,15,ink,475)
   type('さい。',123,212,37,14,ink,475)
   c.restore()
   rect(468,1302,539,431,'#f8f5f2')
   type('予約あり',484,1332,150,60,ink,740)
   type('降車後',847,1338,138,52,ink,680)
   type('予約なし',484,1544,150,60,ink,740)
   type('￥350-',650,1527,242,103,ink,690)
   // 斜めに見える前置きと小さな英字だけは原寸の濃淡を保留。
   for(const [x,y,w,h,n,m,s]of [[619.2,1366.17,194.04,71.61,63,11,"222222222222222222222222212212222222222222211111112222222222222222223344322222222222222222222234322222222212233334443222123322222222343222333343322234433222333222222222222333333332210002332222333333333333333322344443223333232222222223332233332223222322222223334333333223333333333333333444432112223443334433222223322222222232234443333333443333333333333332121123333334442222111222222222232223332223344433333333333444332333323333333443222002332222222222234433223343333333333333443333333333333333443332000232222222222233333333333443333333333333333333333333333333330000132222222222222222222233333333322344444332222223333333443100000132222222222222222222222222222222222222222222222222222221000222222"],[619.2,1444.29,329.28,44.64,70,8,"22222222222222222222222222222222222100022221221111111111111112221111222223322222222221122222222222222222200011111211111111111111111111111112222333322222222112222222232221233221001221221111111111111111122211111122233334444443222234433333222334432211332222221233322112222222221111112223334444444422333444444432344444440034444322234443122332221222112211222222233332332223334444443234433343003444432344433213444443234433332122222222222222222222222222222222222232333222223443322344444323444443212222222222222222222222222222222222222223222222223322222222222333334321"],[479.76,1435.92,106.67999999999999,48.36,25,8,"12222222333233222222222221222222333322112322222222223332233320011232222222222333333443244443322222222233433444433433322222222222234321023333433222222222112211121122222222222222211222222222222222222222"]]){
    for(let j=0;j<s.length;j++)if(s[j]!=='0')rect(x+(j%n)*w/n,y+Math.floor(j/n)*h/m,w/n+.06,h/m+.06,'rgba(23,22,22,'+(.174*s[j])+')')
   }
 }
 return page
}

// 第1交通ターミナルのD-1。日英の小さい下段はLEDと同一の映像枠。
// 支持金物とケースはD列の来場者写真と、同じターミナルの他の乗り場から近似。
export function sakurajimaD1(S,x,q){
 const {near,light,box,pipe,stop}=S
 const silver=0xbfc3c6,metal=0x434750,orange=0xd75c3c
 box(x,.962,q,.914,1.56,.889,orange)
 box(x,.015,q,.962,.03,.926,0x777981)
 stop(x,q,.93,.9)
 for(const i of [-1,1]){
  box(x+i*.276,.103,q,.248,.162,.824,silver)
  box(x,.962+i*.781,q,.942,.025,.914,silver)
  for(const j of [-1,1])box(x+i*.452,.963,q+j*.441,.033,1.608,.033,silver)
  box.bar(new T.Vector3(x+i*.22,2.305,q+.052),new T.Vector3(x+i*.079,2.93,q+.709),.011,silver)
 }
 for(const y of [1.974,2.26]){
  box(x,y,q+.78,.244,.046,.233,metal)
  box(x,y,q+.436,.103,.072,.616,metal)
 }
 pipe(x+.136,2.276,q+.67,.037,1.183,.037,metal)
 const pitch=.164
 box(x,2.070,q+.019,.895,.529,.089,0x20232a,Math.PI,pitch)
 const tex=new T.Texture();tex.anisotropy=innerWidth<800?4:8
 const print=light.material(10,tex,[1,1,1]),led=light.material(11,tex,[1,1,1])
 function sheet(name,X,Y,Z,W,H,A,B,Y1,Y2,material){
  const geom=new T.PlaneGeometry(W,H)
  const uv=geom.attributes.uv
  for(let k=0;k<4;k++)uv.setXY(k,(uv.getX(k)*1020+2)/1024,1-((uv.getY(k)===1?Y1:Y2)/1968))
  const face=new T.Mesh(geom,material)
  face.name='桜島駅シャトルバス D-1・'+name
  face.rotation.set(B,A,0,'YXZ')
  face.position.set(X,Y,Z)
  near.add(face)
  return face
 }
 const front=sheet('桜島と決済',x,1.405,q-.449,.889,.601,Math.PI,0,596,1288,print)
 const side=sheet('番号と運賃',x+.46,1.405,q,.852,.601,Math.PI/2,0,1295,1966,print)
 const screen=sheet('運行画面',x,2.062,q-.029,.847,.47644,Math.PI,pitch,2,574,led)
 let late=false
 const update=rangePrint(tex,front,k=>d1Sheet(k,late),8,13)
 // 三面は同一の印刷画像を使う。最初に描画される面の順番には依存しない。
 for(const m of [side,screen])m.onBeforeRender=(r,s,c,g,m0)=>{
   if(m0===m.material)front.onBeforeRender(r,s,c,g,print)
 }
 return (u,v,h,visible)=>{
  const dist=(u-x)**2+(v-q)**2+(h-1.63)**2
  const n=Math.min(1,light.uniforms.night.value+.67*light.uniforms.after.value)
  const next=n>.5
  if(late!==next){update(0,false);late=next}
  led.uniforms.tint.value.set(1-.23*n,1-.258*n,1-.27*n)
  side.visible=screen.visible=visible
  update(dist,visible)
 }
}
