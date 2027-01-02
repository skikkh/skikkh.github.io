// ロボット＆モビリティステーション（P14）の入口の左前に立つ札4枚（2本の支柱に、横の札と縦の札が1枚ずつ）。
// 文面と配置: 来場者の写真 odekake.blog の IMG_6631-1（札の正面）、立つ場所: 同 IMG_5917（正面の看板とコーンとの比。誤差は約1.5m）。
// 描いていない物: 横の札の建物の写真と二次元コード、「ゆっくりとお進みください」の下の英文（柵に隠れて全部は読めない）。
import * as T from './lib/three.module.min.js'
import {record,sheet,outline} from './ext-l-ink.js'
import {fit} from './ext-l-serbia.js'
const blue='#1763b8',dark='#4a4a4e',white='#f7f8fb',red='#e8452f',violet='#5747bd'
const en=(p,s,x0,x1,top,base,color=dark,w=500)=>fit(p,s,x0,x1,base,(base-top)/.733,color,w)
const ja=(p,s,x0,x1,top,base,color=dark,w=500)=>{const h=(base-top)/.88;fit(p,s,x0,x1,base-h*.08,h,color,w)}
const box=(x,y,w,h)=>`M${x} ${y}H${x+w}V${y+h}H${x}Z`
const ring=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 0 1 ${x+r} ${y}A${r} ${r} 0 0 1 ${x-r} ${y}Z`
const paint=(p,d,color,wide)=>outline(p.c,d,color,wide?{wide}:{})
// 館の印。正面の看板（fronts.js）と同じ、腰のくびれた四角と曲線。
function mark(p,x,y,w,h,color){
 const X=u=>x+w*u,Y=v=>y+h*v,t=w*.045
 paint(p,`M${X(0)} ${Y(0)}H${X(1)}M${X(0)} ${Y(1)}H${X(1)}`,color,t)
 paint(p,`M${X(0)} ${Y(0)}Q${X(.24)} ${Y(.5)} ${X(0)} ${Y(1)}M${X(1)} ${Y(0)}Q${X(.76)} ${Y(.5)} ${X(1)} ${Y(1)}`,color,t)
 paint(p,`M${X(.07)} ${Y(.2)}Q${X(.5)} ${Y(-.1)} ${X(.93)} ${Y(.8)}M${X(.07)} ${Y(.8)}Q${X(.5)} ${Y(1.1)} ${X(.93)} ${Y(.2)}M${X(.12)} ${Y(.5)}Q${X(.5)} ${Y(.15)} ${X(.88)} ${Y(.5)}M${X(.35)} ${Y(0)}Q${X(.2)} ${Y(.6)} ${X(.7)} ${Y(1)}M${X(.7)} ${Y(0)}Q${X(.85)} ${Y(.5)} ${X(.3)} ${Y(1)}`,color,t*.75)
}
const about=p=>{
 paint(p,box(0,0,420,111),blue);mark(p,14,16,59,51,white)
 en(p,'ROBOT & MOBILITY',84,342,14,34,white,700);en(p,'STATION',87,202,44,63,white,700);paint(p,box(12,74,290,.7),white)
 ja(p,'ロボット＆モビリティ ステーション',24,281,90,106,white)
 ;[['次世代のさまざまなロボットの実装・実証を行う取り組みである、',27,404,126,139],['ロボットエクスペリエンスに参加するロボットを間近に見ながら、',28,396,145,158],['デモンストレーションを体験することのできる施設です。',28,353,165,178]].forEach(a=>ja(p,...a))
 ;[['This facility offers a close-up experience of next-',298,196],['generation robots participating in the Robot Experience.',334,207],['You can see these robots in action or on display,',294,218.5],['showcasing how they are implemented and tested in',315,230],['real-world scenarios.',146,241]].forEach(([s,x,y])=>en(p,s,28,x,y-6.6,y))
 paint(p,box(18,256,185,31)+box(211,256,192,31),'#2c2c32')
 ja(p,'開館時間 9 : 00 ～ 21 : 00',44,178,260,271,white);en(p,'Opening Hours : 9:00 AM - 9:00 PM',34,190,275,282,white)
 ja(p,'所要時間 約30分',270,346,260,271,white);en(p,'Estimated Time Required : Approx. 30 min',220,396,275,282,white)
}
const free=p=>{
 mark(p,54,21,67,67,'#2f86d8');en(p,'ROBOT',144,272,25,52,'#2a8bd4',700);en(p,'EXPERIENCE',143,365,62,89,'#2a8bd4',700)
 paint(p,'M16 113H400A5 5 0 0 1 405 118V286A5 5 0 0 1 400 291H16A5 5 0 0 1 11 286V118A5 5 0 0 1 16 113Z','#3f8fdf',1.8)
 ja(p,'予約なしで',102,305,140,177);ja(p,'入場できます',79,323,190,228);en(p,'No reservation required',48,369,247,268,dark,400)
}
const enter=p=>{
 paint(p,box(0,0,297,60),'#0f74c4');mark(p,12,10,44,43,white);en(p,'ROBOT & MOBILITY',65,285,10,26,white,700);en(p,'STATION',67,166,33,50,white,700)
 paint(p,'M155 85L229 148H192V204H118V148H81Z',red)
 ja(p,'入',82,133,228,274,'#2b2b2f');ja(p,'口',174,224,228,274,'#2b2b2f');en(p,'Entrance',80,228,291,312,'#2b2b2f')
 paint(p,'M48 318H254A26 26 0 0 1 254 370H48A26 26 0 0 1 48 318Z',violet);ja(p,'ゆっくりとお進みください',48,250,333,352,white)
}
const rules=p=>{
 paint(p,box(0,0,297,65)+'M142 65H160L151 80Z',violet);ja(p,'館内注意案内',77,224,16,39,white,600);en(p,'Facility Guidelines',87,215,47,56,white)
 ja(p,'禁煙',83,121,98,117);en(p,'No Smoking',51,152,127,137);ja(p,'飲食禁止',64,138,189,207);en(p,'No Food or Drink',29,172,218,228)
 ja(p,'ごみ捨て禁止',46,154,278,297);en(p,'No Littering',51,150,307,317)
 // 禁煙（たばこと煙）、飲食（飲み物とハンバーガー）、ごみ捨て（手と丸めた紙）。
 paint(p,box(197,121,38,7)+box(237,121,3,7)+box(242,121,3,7),dark);paint(p,'M237 116Q238 106 226 107Q214 108 214 98M246 116Q248 98 234 98Q226 98 226 91',dark,3)
 paint(p,'M200 210Q201 200 212 200Q223 200 224 210Z'+box(199,213,26,4)+'M200 220H224V223Q224 227 220 227H204Q200 227 200 223Z',dark);paint(p,'M226 193H247L243 227H229M235 193V181L243 178',dark,2.6)
 paint(p,'M250 268V285L232 291L214 288L202 292L201 287L214 281L206 279L222 270Z',dark);paint(p,'M206 300L214 297L222 303L224 312L215 318L205 314Z',dark,2.4)
 for(const y of [115,206,296]){paint(p,ring(222,y,38),red,6);paint(p,`M195 ${y-27}L249 ${y+27}`,red,6)}
 paint(p,box(12,349,266,.6),'#b9bac2');ja(p,'※トイレ設備はありません',79,213,357,369);en(p,'No Restrooms Available',66,224,375,383)
}
// 建物の座標（x=正面に向かって右、z=前）。
export function robotStands({g,metal,light}){
 const z=5.2
 for(const [x,top,low]of [[27.45,about,enter],[27.95,free,rules]]){
  metal(x,.02,z-.06,.30,.04,.30,0x24262b);metal(x,.6,z-.03,.025,1.2,.025,0x24262b)
  for(const [draw,w,h,y]of [[top,420,297,1.045],[low,297,420,.675]]){
   metal(x,y,z-.008,(w+14)/1e3,(h+14)/1e3,.012,draw===top?0x1f2126:0xe9ebf0);metal(x,y,z,w/1e3,h/1e3,.006,0xf1f2f6)
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw({c:record(cv)})
   const paper=new T.Mesh(new T.PlaneGeometry(w/1e3,h/1e3),new T.MeshBasicMaterial({visible:false}));paper.position.set(x,y,z+.006);paper.name='ロボット館の札';g.add(paper)
   sheet(paper,cv,light,{name:'ロボット館の札の字'})
  }
 }
}
