// P03 東列。1 トンガから 8 ボリビアまで。s は入って右、q は奥。
import {K} from './hall-p03-kit.js'

export function east(k,p,x){
 const {box,cyl,lathe,ball,rod,poly,print,pane,vitrine,block,round,inner}=k,{room,bowl,basket,pot,carving,beast,hook}=x
 const white=0xeceae5,black=0x17181b

 room(1,'東',{wall:0xbccfd6,low:[.98,white]},g=>{
  const {w,l}=g
  g.gate(()=>{g.head('h_tonga',2.95,{color:0x15120f});for(const a of [0,1])g.jamb(a,.14,0x15120f)
   g.L('m_portrait',.35,.55,1.7,{h:2.6});g.L('m_cliff',2.9,.03,2.6,{h:3.55});g.B('m_tapa',.55,1.08,3.75)})
  g.R('m_portrait',.5,.6,1.5,{h:2.5});g.L('m_tapa',2.0,1.85,.72,{crop:[0,0,.25,.62],h:.86});g.R('m_tapa',2.6,1.9,1.1,{crop:[.25,0,.5,.45],h:.8})
  g.fin(0,5.7,.98,white);g.fin(1,5.7,.98,white)
  g.pic('s_dance',[.28,5.59],[1.02,5.59],1.42,{tv:true});g.pic('s_coast',[w-1.02,5.59],[w-.28,5.59],1.42,{tv:true})
  hook(.66,5.58,.86,.16,[0,-1]);hook(w-.66,5.58,.86,.16,[0,-1]);hook(w-.16,3.1,1.35,.24,[-1,0])
  g.L('m_portrait',6.2,1.0,1.0,{frame:0x7a4b2c});g.R('m_portrait',6.3,1.0,1.0,{frame:0x7a4b2c})
  g.counter(1,1.6,4.6,.72,.42,white);for(let i=0;i<5;i++)beast(w-.36,1.9+i*.6,.72,.36,x.wood[i%3],1.57)
  g.counter(0,1.7,2.8,.62,.42,white);beast(.37,2.2,.62,.6,x.wood[1],1.57)
  p.plinth(w/2+.1,2.3,.5,.5,.95);bowl(w/2+.1,2.3,.95,.3);p.notice(w/2-.05,2.02,.96)
  g.counter(0,6.9,9.9,.72,.42,white);for(let i=0;i<4;i++)i%2?bowl(.36,7.3+i*.7,.72,.17):carving(.36,7.3+i*.7,.72,.52)
  p.plinth(w/2-.7,8.5,.42,.42,.86);bowl(w/2-.7,8.5,.86,.22);p.plinth(w/2+.8,8.5,.42,.42,.86);carving(w/2+.8,8.5,.86,.4)
  for(let i=0;i<4;i++)box(.98+i*.94,l-.2,.86,.4,.03,.15,0x6e4a2c)
  p.mannequin(w-.7,7.4,0x8c1d2c,0x8c1d2c,{yaw:-1.4});g.spots([.7,1.4],[w-.7,2.2],[w-.7,4.5],[1.2,8.6],[2.4,8.9],[3.6,8.6])
 })

 room(2,'東',{wall:white,floor:0x8f959b},g=>{
  const {w,l}=g
  g.gate(()=>{
   // 白い門の上縁は緩い弧
   const y=2.92,h=w*.25
   for(let i=0;i<10;i++){const t=i/10,v=(i+1)/10,s=.02+(w-.04)*t,e=.02+(w-.04)*v,f=a=>y+h*.74+h*.26*Math.sin(Math.PI*a);k.sheet('h_eswatini',[[s,y,-.06],[e,y,-.06],[e,f(v),-.06],[s,f(t),-.06]],[[t,1],[v,1],[v,1-(f(v)-y)/h],[t,1-(f(t)-y)/h]]);poly([[s,f(t),-.06],[e,f(v),-.06],[e,f(v),.28],[s,f(t),.28]],white)}
   box(w/2,.11,y,w-.04,.32,.12,white);for(const a of [0,1])g.jamb(a,.2,white,{top:3.6})
   g.B('m_rock',.2,.6,w-.4)
  })
  // 吊り下げた針金の球
  for(const [q,y,r,c] of [[.75,2.25,.36,0x5c6b3f],[1.2,1.42,.26,0xa3573a],[1.7,2.05,.2,0x4a4c40]]){const s=.16+r;for(let i=0;i<9;i++){const a=i*Math.PI/9;let o;for(let j=0;j<=8;j++){const b=-1.5+j*3/8,n=[s+r*Math.cos(b)*Math.cos(a*2),y+r*Math.sin(b),q+r*Math.cos(b)*Math.sin(a*2)];if(o)rod(o,n,.007,c,K.metal,3);o=n}}rod([s,y+r,q],[s,4.6,q],.004,c,K.metal,3)}
  p.standSign(.7,2.2,0)
  g.fin(0,2.75,.62);for(let i=0;i<9;i++)box(.46,2.63,.3+i*.34,.6,.02,.34,[0x3c6f88,0x8a6a45,0x24323c][i%3],K.cloth)
  g.counter(0,3,6.6,.78,.62,0xf3f2ee);for(let i=0;i<6;i++)i%2?bowl(.44,3.3+i*.56,.78,.2,0xb7c8c2):pot(.44,3.3+i*.56,.78,.14,.32,[0x3f6f7c,0xb5653a,0x2f2b28][i%3])
  for(const [i,y] of [[0,2.95],[1,2.4],[2,1.85],[3,1.3]])p.plate(.16,7.2,y,.23,i%2?[0x1d1c1b,0xd9b04a,0x1d1c1b]:[0xb68b3e,0x5b6b32,0xd9c27a],[1,0])
  g.fin(0,7.6,.62);g.L('m_invest',7.9,1.15,1.9)
  // 右: 額、画面、籠と箒
  for(let i=0;i<3;i++){p.framed('m_portrait',[w-.15,3.05-i*.56],[w-.15,2.65-i*.56],2.35,2.86,{f:0x8b8272})}
  g.R('s_people',1.55,1.3,1.35,{tv:true});for(const [q,y] of [[3.5,2.45],[3.5,1.75]])box(w-.17,q,y,.03,.48,.42,0xc6a263,K.cloth);rod([w-.19,1.95,3.95],[w-.19,1.0,3.95],.05,0xa99256,K.cloth,7,.11)
  g.R('m_invest',4.3,.62,4.9);for(const y of [2.85,2.35,1.85])p.plate(w-.16,9.6,y,.2,[0x16181c,0xe0b34b,0x16181c],[-1,0])
  p.table(w/2+.2,4.6,1.3,.7,.76,0xf3f2ee);basket(w/2-.1,4.6,.76,.2,.16);bowl(w/2+.4,4.6,.76,.16,0x2d6f78);p.goods(w/2,4.45,w/2+.7,4.45,.76,4,[0xd9b04a,0x8c2f2a,0x2f5a7a],.1,.1)
  // 奥の土の山
  lathe(w/2+.3,l-1.25,.03,[[1.15,0],[.9,.2],[.5,.42],[.16,.55],[0,.57]],0xb67a4c,14,K.stone);round(w/2+.3,l-1.25,1.1)
  g.spots([.8,1],[.8,4.5],[w-.8,2.4],[w-.8,6.2],[w/2,8.4])
 })

 room(3,'東',{wall:white,floor:0xc49a63,floorKind:K.bone,back:0x3b3e42},g=>{
  const {w,l}=g
  g.gate(()=>{
   box(w-.78,.02,.03,1.5,.24,3.96,black);block(w-.78,.02,1.5,.24);k.print('h_vanuatu',[w-1.53,-.1],[w-.03,-.1],.6,3.42)
   p.hedge(w-1.55,-.09,w-1.55,.18,.03,3.2,14);box(w/2-.75,.08,3.55,w-1.5,.2,.4,black)
   // 奥の投影。上下に赤い模様帯
   g.project('s_coast',.3,.75,w-.6,{h:2.0});for(let i=0;i<2;i++)g.B('m_redband',.2+i*(w-.4)/2,2.82,(w-.4)/2)
  })
  // 白黒写真、柱、台
  for(const [side,q,len] of [[0,.7,1.8],[0,4.1,1.5],[1,2.4,1.7],[1,5.3,1.5]])g[side?'R':'L']('m_tribe',q,2.35,len,{frame:0xcdb58c})
  for(const [side,q,c] of [[0,3.2,0xb98a2c],[1,4.55,0xb3202c],[0,6.4,0x6b4a2e]]){g.jog(side,q,q+.55,.14,c,3.6);p.hedge(side?w-.31:.31,side?q+.55:q,side?w-.31:.31,side?q:q+.55,.03,1.7,16,[0xd8372f,0xe9a53a]);if(side)g.R('m_redband',q,2.3,.55,{s:.3,h:.5});else g.L('m_redband',q,2.4,.55,{s:.3,h:.3})}
  g.counter(0,.6,3,.82,.5);for(let i=0;i<3;i++)g.shelf(0,.8,2.6,1.15+i*.34,.22,0xf5f5f2,false);for(let i=0;i<3;i++)p.goods(.28,.95,.28,2.45,1.19+i*.34,6,[0x6b4226,0xb99a68,0x2f2b28,0x8a4b2a],.09,.14)
  g.L('s_village',4.15,1.25,1.4,{tv:true});g.counter(0,4,6.1,.72,.42)
  p.bottles(.36,4.3,.36,5.7,.72,7,[0x5b2f16,0xc98a2b,0x2c4a2a])
  g.R('s_reef',2.45,1.2,1.6,{tv:true});for(let i=0;i<3;i++){p.framed('m_tribe',[w-.15,2.0-i*.46],[w-.15,1.66-i*.46],2.05,2.33);box(w-.17,1.83-i*.46,1.62,.03,.36,.3,0x25272a)}
  g.counter(1,.5,4.1,.78,.45);for(let i=0;i<4;i++)i%2?basket(w-.38,.9+i*.8,.78,.15,.22):lathe(w-.38,.9+i*.8,.78,[[.02,0],[.02,.18],[.16,.34],[.12,.5],[.02,.36]],0xa3222a,10,K.cloth)
  // 立像の台。角の丸い細長い島
  box(w/2-.35,2.5,.03,.82,2.1,.3,white);cyl(w/2-.35,1.45,.03,.41,.41,.3,white,14);cyl(w/2-.35,3.55,.03,.41,.41,.3,white,14);block(w/2-.35,2.5,.82,2.9)
  for(const [q,h,c] of [[1.5,1.5,0xb07d4a],[2.35,2.2,0x5c4230],[3.35,1.7,0xa87444]]){lathe(w/2-.35,q,.33,[[.13,0],[.15,h*.25],[.13,h*.6],[.17,h*.7],[.15,h*.92],[.06,h]],c,14,K.cloth);for(const a of [-1,1])ball(w/2-.35+a*.06,.33+h*.82,q-.145,.022,.035,.014,0x241711,8);box(w/2-.35,q-.155,.33+h*.75,.03,.04,h*.07,c)}
  p.bush(w/2-.35,2.5,.33,.7,2.2,.2,22,0x3f7d35)
  p.showcase(w/2+.4,6.3,.5,.5,.86,.36,h=>carving(w/2+.4,6.3,h,.28))
  p.mannequin(w-.65,6.6,0x3d4fa8,0xd8c9ab,{yaw:-1.5});p.mannequin(w-.65,7.4,0x74b8bd,0xe9ece8,{yaw:-1.5,skirt:true});g.jog(1,8.1,8.35,.5,0x1b1c1f,3.2)
  g.L('m_vanuatu',7.3,1.0,1.8,{frame:0xcdb58c});g.spots([.8,1.6],[.8,5],[w-.8,3.2],[w-.8,6.6],[w/2-.3,2.5])
 })

 room(4,'東',{wall:0xe9e6e1,floor:0x9a9893},g=>{
  const {w,l}=g
  g.gate(()=>{g.head('h_guineabissau',2.98,{color:black});for(const a of [0,1])g.jamb(a,.1,black);g.L('m_mask',.3,.03,2.3,{h:3.55})})
  // 途中で折れる白い壁
  g.jog(0,3.2,l-.2,.22);g.jog(1,4.7,l-.2,.22);for(const q of [6.3,8.2])g.jog(1,q,q+.9,.36)
  g.R('s_city',1.2,1.05,1.45,{tv:true});g.R('s_river',3.0,1.05,1.3,{tv:true});g.R('s_coast',5.0,1.1,1.1,{tv:true,s:.37});g.R('s_market',7.0,1.1,1.05,{tv:true,s:.37})
  g.L('m_portrait',9.0,2.4,.6,{frame:true,s:.37,h:.85});g.L('s_forest',6.9,1.05,1.7,{tv:true,s:.37});g.L('s_people',3.5,1.0,1.2,{s:.37,h:1.5});g.L('s_savanna',5.0,1.0,1.4,{s:.37,h:1.5});g.B('s_reef',.8,1.15,1.35,{tv:true});g.door(w-1.35)
  // 内側から照らす高い陳列塔
  const s=w/2-.05,q=5.4,a=1.2
  box(s,q,.03,a,a,.85,white);box(s,q,2.75,a,a,.14,white);for(const i of [-1,1])for(const j of [-1,1]){box(s+i*(a/2-.03),q+j*(a/2-.03),.88,.05,.05,1.87,white);rod([s+i*(a/2-.08),.9,q+j*(a/2-.08)],[s+i*(a/2-.08),2.74,q+j*(a/2-.08)],.012,0xfdfaf0,K.lamp)}
  vitrine(s,q,.88,a-.02,a-.02,1.87);block(s,q,a,a);pane([[s-.55,1.72,q-.55],[s+.55,1.72,q-.55],[s+.55,1.72,q+.55],[s-.55,1.72,q+.55]],1.6)
  for(let i=0;i<8;i++){const t=i*.785,h=.42+.22*(i%3)/2;carving(s+.38*Math.cos(t),q+.38*Math.sin(t),.88,h,x.wood[i%3])}
  for(let i=0;i<5;i++){const t=i*1.257;i%2?beast(s+.33*Math.cos(t),q+.33*Math.sin(t),1.73,.32,x.wood[i%3],t):carving(s+.33*Math.cos(t),q+.33*Math.sin(t),1.73,.7,x.wood[i%3])}
  p.standSign(.85,2.7,0);p.showcase(w/2,8.5,1.5,.55,.8,.34,h=>{for(let i=0;i<6;i++)pot(w/2-.6+i*.24,8.5,h,.085,.15,x.wood[i%4])})
  g.spots([w-.7,1.6],[w-.7,3.4],[w-.8,5.4],[.8,4.4],[.8,7.6],[w/2,9.6])
 })

 const teal=0x1a8fb8
 room(5,'東',{wall:teal,floor:0x9b9c9b},g=>{
  const {w,l}=g
  g.gate(()=>{
   g.head('h_palau',3.0,{color:0x9ec4dd,pad:.02})
   for(const a of [0,1]){g.jamb(a,.42,0x8fb7d6,{top:3.0});const s=a?w-.52:.52;box(s,.12,.03,.18,.42,2.97,0x2ea3c9);block(s,.12,.18,.42)}
   box(w/2,.12,2.84,w-.86,.42,.16,0x2ea3c9)
   g.B('m_palau',.7,1.0,w-1.4)
  })
  for(const [a,q,d] of [[0,1.4,.55],[1,1.4,.55],[0,4.6,.4],[1,4.6,.4]])g.jog(a,q,q+1.7,d,teal,3.6)
  const strip=(side,q,len,s)=>g[side?'R':'L']('m_palau',q,2.35,len,{s,crop:[.05,0,.95,.37]})
  strip(0,1.6,1.3,.7);strip(1,1.6,1.3,.7);strip(0,4.8,1.3,.55);strip(1,4.8,1.3,.55)
  g.L('s_reef',1.6,1.1,1.3,{tv:true,s:.7});g.R('m_travel',1.6,1.05,1.3,{s:.7});g.L('m_bridge',4.8,1.1,1.3,{s:.55,h:1.1});g.R('s_sea',4.8,1.15,1.3,{tv:true,s:.55})
  g.L('m_palau',6.8,1.0,2.6);g.R('m_palau',6.8,1.0,2.6)
  // 物語を彫った板を並べる低い陳列台
  p.showcase(w/2,3.6,1.05,2.5,.8,.3,h=>{for(let i=0;i<10;i++){const s=w/2-.3+(i%2)*.55,q=2.6+(i>>1)*.5;box(s,q,h+.01,.42,.3,.03,x.wood[i%3],K.walnut,.1*((i%3)-1));beast(s,q,h+.04,.13,x.wood[2],i)}})
  p.showcase(w/2,7.5,.9,.9,.85,.4,h=>{pot(w/2-.15,7.5,h,.13,.24);bowl(w/2+.22,7.45,h,.14)})
  for(const [s,q] of [[.75,.9],[w-.75,.9],[.6,3.9],[w-.6,3.9],[.6,9.6],[w-.6,9.6]])p.plant(s,q,1.35)
  g.spots([.9,2.2],[w-.9,2.2],[.9,5.4],[w-.9,5.4],[w/2-1,8.7],[w/2+1,8.7])
 })

 room(6,'東',{wall:0x1c57b4,right:0xefa526,back:0x1f4a35,floor:0xd6d3cc,floorKind:K.floor},g=>{
  const {w,l}=g
  g.gate(()=>{g.head('h_seychelles',2.95,{color:0xe9ddc9,extra:.12});for(const a of [0,1])g.jamb(a,.12,0xe9ddc9)
   g.L('m_ocean',.25,.03,5.2,{h:3.55});g.R('m_tradition',.25,.03,5.2,{h:3.55})})
  // 中央の宣誓の壁と画面
  const s0=1.35,s1=w-1.35,q=4.6,m=(s0+s1)/2
  box(m,q+.14,.03,s1-s0,.28,2.95,0xdcd9cf);block(m,q+.14,s1-s0,.28);g.pic('m_pledge',[s0+.04,q],[s1-.04,q],2.15);g.pic('s_forest',[s0+.35,q],[s1-.35,q],1.08,{tv:true})
  box(m,q-.05,.03,s1-s0,.1,.82,0x7fa03a,K.leaf);cyl(s0-.12,q,2.35,.22,.22,.05,0xd2b48c,14,K.cloth);basket(s1+.15,q+.05,2.35,.22,.34,0xc09a5b)
  p.plinth(1.05,3.2,.5,1.6,.95,0xf1f0ec);p.goods(1.05,2.6,1.05,3.8,.95,4,[0xe9e2cf,0x2f6db0,0xf3f1ea],.24,.05)
  // 双子椰子。二つの丸い房が付く実
  const nut=(s,q,y,r,c=0x7a5436)=>{for(const a of [-1,1])ball(s+a*r*.52,y+r*1.05,q,r*.72,r*1.1,r*.62,c,10,K.cloth)}
  p.showcase(w-.85,2.3,.8,1.5,.85,.72,h=>{for(let i=0;i<3;i++)nut(w-.85,1.85+i*.45,h,.19,[0x7a5436,0x8d6442,0x5e3d27][i]);ball(w-.85,h+.5,2.5,.15,.13,.16,0x8fbf2f,8,K.leaf)})
  p.plinth(w-.75,4.0,.6,.6,.6);ball(w-.75,.75,4.0,.3,.14,.24,0x2f8f8a,10,K.cloth);ball(w-.75,.78,3.68,.08,.07,.1,0xd8a33a,8)
  // 紐の幕の奥は緑の暗い部屋と投影
  for(let i=0;i<34;i++){const s=.3+i*(w-.6)/33;if(Math.abs(s-1.0)<.5)continue;rod([s,.1,6.0],[s,3.2,6.0],.007,0xd9d3c4,K.cloth,3)}
  box(w/2,6.0,3.2,w-.3,.06,.06,0x2d3033);k.solids.push({a:k.place(1.5,6),b:k.place(w-.15,6),h:.03})
  for(const a of [0,1])g[a?'R':'L']('m_reef',6.3,.4,4.2,{h:2.6,crop:[.1,.35,1,1]});g.project('s_reef',.6,.8,w-1.2)
  for(const s of [w/2-1.1,w/2,w/2+1.1])p.stool(s,8.1,0x2d6f4d)
  g.spots([.9,1.5],[.9,3.6],[w-.9,1.5],[w-.9,3.6],[m,3.4])
 })

 room(7,'東',{wall:0xeceae6,floor:0x5f9ecb},g=>{
  const {w,l}=g
  g.gate(()=>{g.head('h_samoa',3.0,{color:0xe6d9c0});for(const a of [0,1])g.jamb(a,.1,0x3a3d41)
   g.pic('s_sunset',[w/2-.75,5.52],[w/2+.75,5.52],1.35,{tv:true})})
  p.mannequin(.7,1.2,0xc09a62,0xa97c44,{yaw:1.1,skirt:true});for(let i=0;i<8;i++)rod([.7+.12*Math.cos(i*.4+.6),1.72,1.2],[.7+.34*Math.cos(i*.4+.2),2.05,1.2+.05],.012,[0xd8372f,0xf0c23a,0x2f8f5a][i%3],K.cloth,4,.004)
  for(const [side,q,s] of [[0,2.2,'s_sea'],[0,3.9,'s_fall'],[1,1.1,'s_dance'],[1,2.9,'s_sunset'],[1,7.0,'s_forest'],[0,7.3,'s_river']])g[side?'R':'L'](s,q,2.0,1.35,{h:.86})
  // 中ほどの壁。両脇を通って奥へ
  box(w/2,5.65,.03,1.9,.26,3.2,0xeceae6);block(w/2,5.65,1.9,.26);g.pic('m_feltbw',[w/2-.52,5.52],[w/2+.52,5.52],2.55,{h:.42,frame:0x5a3b26,crop:[0,0,1,.4]})
  for(const [q0,q1] of [[2.2,4.8]]){g.counter(0,q0,q1,.62,.42);for(const y of [1.0,1.4])g.shelf(0,q0,q1,y,.3,0xf4f3f0,false);for(const y of [.62,1.04,1.44])p.goods(.3,q0+.15,.3,q1-.15,y,9,[0x5b3a22,0xe9b93a,0xc23a2f,0xf1eee6,0x3f7d45],.13,.2)}
  p.bottles(.3,6.5,.3,9.2,1.04,12,[0xf0eee8,0x7b9a3f,0xf0eee8],.2);g.shelf(0,6.4,9.3,1.0,.3);g.counter(0,6.4,9.3,.62,.42);p.goods(.36,6.6,.36,9.1,.62,10,[0x5b3a22,0xe9b93a,0x9b2f2a],.15,.16)
  // カヴァ鉢と武具の陳列
  p.showcase(w-.62,4.2,.7,1.5,.82,.5,h=>{bowl(w-.62,3.85,h+.1,.24);for(let i=0;i<4;i++)rod([w-.62+.12*Math.cos(i*1.57),h,3.85+.12*Math.sin(i*1.57)],[w-.62,h+.12,3.85],.02,x.wood[2],K.metal);for(let i=0;i<3;i++)rod([w-.8+i*.16,h+.04,4.3],[w-.8+i*.16,h+.2,4.8],.022,x.wood[i],K.metal,6,.045)})
  g.R('s_forest',4.9,1.25,1.5,{tv:true});p.table(w-.75,1.9,.6,1.3,.76,0xf1efe9);p.goods(w-.75,1.45,w-.75,2.35,.76,5,[0x7a2f24,0xd9b04a,0x5a7a3a],.2,.1)
  // 奥の衣類掛けと標本
  rod([w-1.7,1.55,8.3],[w-.5,1.55,8.3],.014,0xb8bcc0);for(const s of [w-1.7,w-.5])rod([s,.03,8.3],[s,1.55,8.3],.014,0xb8bcc0);block(w-1.1,8.3,1.3,.4);for(let i=0;i<9;i++)box(w-1.62+i*.13,8.3,.86,.035,.42,.66,[0x2f6db0,0xc23a5a,0x2f9a7a,0xe9b93a][i%4],K.cloth)
  p.plinth(1.7,8.6,.5,.5,.86);basket(1.7,8.6,.86,.18,.2);p.table(w/2,7.3,1.3,.6,.76,0xf1efe9);for(let i=0;i<6;i++)rod([w/2-.3+i*.05,.79,7.2],[w/2-.42+i*.12,.86,7.42],.022,0xf0d23c,K.leaf,5,.01)
  p.plant(w-.45,5.12,1.5,{r:.16});p.plant(w/2-.85,5.15,1.2,{r:.14});p.plant(.6,10.3,1.6)
  g.B('s_coast',1.0,1.3,1.9,{tv:true});g.door(w-1.0)
  g.spots([.8,1.4],[.8,3.4],[w-.8,1.8],[w-.8,4.2],[w/2,4.2],[.8,7.8],[w-.8,7.8])
 })

 room(8,'東',{wall:0xe8e4db,floor:0xcfcac0,floorKind:K.floor,back:0x8fc4dc},g=>{
  const {w,l}=g
  g.gate(()=>{
   // 門の幕は無く、色板の浮かぶ白い吊り物と塔が正面に立つ
   for(const [s,q,a,b,y] of [[w/2,3.1,2.7,1.7,3.35],[w/2-.35,2.7,1.9,1.2,3.62],[w/2+.45,3.5,1.7,1.1,3.86]]){box(s,q,y,a,b,.2,0xf4f3ef);k.sheet('m_canopy',[[s-a/2+.05,y-.004,q-b/2+.05],[s+a/2-.05,y-.004,q-b/2+.05],[s+a/2-.05,y-.004,q+b/2-.05],[s-a/2+.05,y-.004,q+b/2-.05]],[[0,1],[1,1],[1,0],[0,0]],{lit:true});for(const i of [-1,1])rod([s+i*a*.4,y+.2,q],[s+i*a*.4,6.2,q],.006,0xa9adb1,K.metal,3)}
   box(w/2,5.2,.03,1.15,.4,3.05,0xd2cfc7);block(w/2,5.2,2.2,.4);g.pic('m_bolivia',[w/2-.52,5.0],[w/2+.52,5.0],2.32);g.pic('s_church',[w/2-1.05,4.96],[w/2+1.05,4.96],.98,{tv:true})
   for(const a of [0,1])g.jamb(a,.12,0xe8e4db,{top:3.6})
  })
  for(const [side,q0,q1] of [[0,.7,4.4],[1,.7,4.4]]){
   const s=side?w-.5:.5;p.draped(s,(q0+q1)/2,.66,q1-q0,.8,'m_weave')
   p.goods(s-.1,q0+.2,s-.1,q1-.2,.81,12,[0xe9e2cf,0x7a2f86,0xf0b429,0x2b56b5,0xf5f3ed],.17,.12);p.bottles(s+(side?.15:-.15),q0+.4,s+(side?.15:-.15),q0+1.6,.81,5,[0x2a1518,0x3b1420,0x1f2a1c],.31)
   for(let i=0;i<3;i++)bowl(s+.05,q1-.4-i*.34,.81,.13,[0xc9a66b,0x8a5a34,0xe0d5bd][i])
  }
  g.L('m_weave',1.2,1.75,.62,{h:.9,frame:0x3a2418});g.L('m_canopy',2.3,1.9,1.2,{frame:0x3a2418});g.R('m_weave',1.0,1.9,.9,{h:.62});g.R('m_canopy',3.0,1.9,.8,{crop:[0,0,.5,.6]})
  // 斜めに吊った織物
  poly([[.17,2.9,5.0],[.17,2.3,5.45],[.17,1.6,5.05],[.17,2.2,4.6]],0x24377a,K.cloth);for(let i=0;i<4;i++)poly([[.175,2.75-i*.3,4.9-i*.04],[.175,2.6-i*.3,5.02-i*.04],[.175,2.57-i*.3,5.0-i*.04],[.175,2.72-i*.3,4.88-i*.04]],0xc94a6a,K.cloth)
  // 右の白い階段棚
  const s=w-.5;for(const [q,h] of [[6.2,2.6],[6.75,2.15],[7.3,1.7]]){box(s,q,.03,.55,.5,h,0xf0efeb);for(let y=.5;y<h-.3;y+=.52){box(s-.285,q,y,.02,.4,.4,0xb7b4ac);basket(s-.35,q,y+.02,.09,.14,0xb5573a)}}block(s,6.75,.55,1.7)
  p.mannequin(.75,7.1,0x7a1f35,0x2a1a1c,{yaw:1.2});p.mannequin(.75,7.95,0x9d1f2c,0xb8862c,{yaw:1.2});for(const q of [7.1,7.95])lathe(.75,q,1.76,[[.17,0],[.16,.02],[.08,.04],[.07,.13],[0,.14]],0x3a2a1c,10,K.cloth);g.jog(0,8.4,8.6,.7)
  for(const y of [1.15,1.6,2.05])g.shelf(0,8.8,10.6,y,.3,0xf4f3ef,y<1.2);for(const y of [1.19,1.64,2.09])for(let i=0;i<5;i++)i%2?beast(.3,9.0+i*.36,y,.2,x.wood[2],1.57):pot(.3,9.0+i*.36,y,.07,.17,x.wood[i%4])
  g.project('s_river',.95,1.0,w-1.7);g.spots([.8,1.4],[.8,3.4],[w-.8,1.4],[w-.8,3.4],[1,7.5],[w-1,6.7])
 })
}
