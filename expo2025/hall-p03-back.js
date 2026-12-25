// P03 奥の列。17 モーリシャスから 23 ソロモンまで。s は入って右、q は奥。
import {K} from './hall-p03-kit.js'

export function back(k,p,x){
 const {box,cyl,lathe,ball,rod,poly,print,sheet,vitrine,block,round,inner}=k,{room,facade,bowl,basket,pot,carving,beast,mobile,straw}=x
 const white=0xeceae5,black=0x17181b,TAU=Math.PI*2

 room(17,'奥',{wall:0x2c6a99,floor:0xc99f68,floorKind:K.plank},g=>{
  const {w,l}=g,blue=0x2c6a99
  g.gate(()=>{for(const a of [0,1]){g.jamb(a,.3,0x24557c,{top:3.7});g.jog(a,.3,2.6,.35,blue,3.6)}box(w/2,.1,3.55,w-.04,.3,.36,0x24557c)
   g.L('s_coast',.7,1.0,1.6,{tv:true,s:.5});g.R('m_mauritius',.7,.98,1.7,{s:.5})})
  // 波を映した床
  poly([[.7,.052,.2],[w-.7,.052,.2],[w-.7,.052,2.9],[.7,.052,2.9]],0x3fa9c4,K.wave)
  // 水槽
  g.jog(1,6.3,9.0,.45,0x36383c,3.6);const s=w-.6;g.R('m_aquarium',6.65,.98,2.0,{h:.95,s:.62,lit:true});box(s-.03,7.65,.92,.03,2.12,.05,0x191b1e);box(s-.03,7.65,1.94,.03,2.12,.05,0x191b1e);print('m_mauritius',[s-.012,9.0],[s-.012,8.72],1.2,1.55,{crop:[.1,.1,.35,.5]})
  for(const [y,h] of [[1.0,.35],[1.1,.24]])for(let i=0;i<6;i++)ball(s-.05,y,6.9+i*.3,.03,h*.4,.07,[0x7a4fd0,0x2f9ac0,0xc45a9a][i%3],6,K.lamp)
  // 帆船の置かれた棚
  g.counter(0,3.3,5.2,.95,.55,white);const ship=(s,q,y)=>{ball(s,y+.1,q,.075,.09,.3,0x4a2c1a,8,K.walnut);box(s,q,y,.1,.3,.03,0x2f2018);for(const d of [-.15,0,.15]){rod([s,y+.12,q+d],[s,y+.62,q+d],.008,0x3a2418);for(let j=0;j<3;j++)poly([[s,y+.2+j*.14,q+d-.07+j*.012],[s+.03,y+.2+j*.14,q+d+.07-j*.012],[s+.03,y+.32+j*.14,q+d+.055-j*.012],[s,y+.32+j*.14,q+d-.055+j*.012]],0xe9e2cf,K.cloth)}};ship(.42,3.9,.95);vitrine(.42,3.9,.95,.36,.85,.8);g.L('m_mauritius',4.45,1.35,.7,{h:.8,crop:[.45,0,1,1],frame:0xe9e6df})
  g.R('s_sea',3.2,1.1,1.8,{tv:true});g.L('s_boat',6.0,1.1,1.8,{tv:true});g.B('h_mauritius',1.0,2.3,.8);g.B('s_sea',.8,1.25,1.5,{tv:true});box(w-1.3,l-.17,.03,.86,.02,2.08,0x1b2f8a)
  // 丸い案内台と街の写真壁
  g.B('m_mauritius',2.5,.2,1.4,{h:2.6,crop:[.45,0,.95,1]});cyl(3.1,8.4,.03,.55,.55,.98,0xf1efe9,20);cyl(3.1,8.4,1.01,.62,.62,.05,0xcda36e,20,K.walnut);round(3.1,8.4,.62);for(let i=0;i<10;i++){const t=Math.PI+i*.31,v=t+.31,c=[i/10,.45,(i+1)/10,1];print('m_mauritius',[3.1+.555*Math.cos(t),8.4+.555*Math.sin(t)],[3.1+.555*Math.cos(v),8.4+.555*Math.sin(v)],.12,.92,{crop:c,off:.004})}
  // 天井から垂れる漁網
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){const f=(i,j)=>[1.0+i*.3,3.9-.55*Math.sin(Math.PI*i/9)-.05*j,4.2+j*.34];rod(f(i,j),f(i+1,j),.006,0xe9ecef,K.cloth,3);if(j<4)rod(f(i,j),f(i,j+1),.006,0xe9ecef,K.cloth,3)}
  for(const i of [2,5,7])ball(1.0+i*.3,3.3,4.8,.06,.06,.06,0xcfd8dc,8)
  p.plinth(1.15,7.7,.5,.5,1.0);p.rope([[1.6,6.3],[2.9,6.3]]);g.spots([1,1.4],[w-1,1.4],[1,4.2],[w-1.2,7.2],[2,8.6])
 })

 room(18,'奥',{wall:0x0f7f8c,floor:0x2d7f8a,floorKind:K.carpet},g=>{
  const {w,l}=g,cyan=0x38e0f0,green=0x2f6a34,red=0xb3203a
  g.gate(()=>{
   // 外から青い光、赤、葉、赤の順に小さくなる四重の枠
   let i=0;for(const [d,c,kd,t] of [[.0,0x2aa3c4,K.paint,.13],[.13,red,K.cloth,.1],[.23,green,K.leaf,.24],[.47,red,K.cloth,.09]]){const q=-.12+.05*i++,top=4.05-d;for(const a of [0,1]){const s=a?w-.02-d-t/2:.02+d+t/2;box(s,q+.17,.03,t,.34,top,c,kd)}box(w/2,q+.17,top-t+.03,w-.04-2*d,.34,t,c,kd)}
   for(const [A,B] of [[[.03,.05,-.14],[.03,4.08,-.14]],[[.03,4.08,-.14],[w-.03,4.08,-.14]],[[w-.03,4.08,-.14],[w-.03,.05,-.14]]])rod(A,B,.034,cyan,K.lamp)
   for(const s of [.3,w-.3])block(s,.08,.56,.4)
   box(w/2,.2,2.62,w-1.12,.1,.9,0x0c3f42);g.pic('h_srilanka',[.6,.14],[w-.6,.14],2.62,{h:.88})
   g.pic('h_srilanka',[.3,l-.16],[w-.3,l-.16],2.45,{h:1.1});for(const [q,len] of [[.6,2.3],[7.1,2.6]])g.L('m_lanka',q,.03,len,{h:3.5});g.R('m_lanka',4.2,.03,2.3,{h:3.5})
   for(const [q0,q1] of [[.6,3.0]])g.R('m_reef',q0,.03,q1-q0,{h:3.5,crop:[.1,.3,.8,1]})
  })
  // 彩色した丸い提灯
  for(let i=0;i<9;i++){const s=.9+i*(w-1.8)/8;ball(s,2.45-.07*Math.sin(i*2),.55,.1,.1,.1,[0xe9b93a,0xd8372f,0xf1efe9,0x6a3f9a,0x2f9a7a][i%5],8,K.lamp);rod([s,2.55,.55],[s,2.75,.55],.004,0x2b2723)}
  // 青い光の柱と、その間の茶の棚
  for(const q of [3.2,6.8]){box(.42,q,.03,.5,.3,3.7,0x116f7c);block(.42,q,.5,.3);for(const e of [-.17,.17])rod([.68,.1,q+e],[.68,3.6,q+e],.018,cyan,K.lamp)}for(const q of [3.6,6.9]){box(w-.3,q,.03,.3,.3,3.6,0x116f7c);block(w-.3,q,.3,.3);rod([w-.46,.1,q],[w-.46,3.5,q],.018,cyan,K.lamp)}
  g.L('m_tea',3.4,2.0,3.2,{h:1.5});for(const y of [1.0,1.35,1.7]){g.shelf(0,3.45,6.55,y,.26,0xe9f0ee,false);p.goods(.3,3.6,.3,6.4,y+.04,16,[0xe9b93a,0xd8372f,0x2f9a55,0xf0ede6,0xc45a9a,0x3a7fc0],.13,.2)}g.counter(0,3.45,6.55,.7,.3,0x0f6a74)
  // 弧を描く木の試飲卓
  const desk=(u,q,r,t0,t1,n=9)=>{for(let i=0;i<n;i++){const t=t0+(t1-t0)*(i+.5)/n,c=[u+r*Math.cos(t),q+r*Math.sin(t)],L=r*(t1-t0)/n*1.12;box(...c,.03,.5,L,.98,0x4a2f24,K.walnut,t);box(...c,1.01,.6,L*1.02,.04,0x5e3b2c,K.walnut,t);block(...c,.55,L,t);if(i%2)p.goods(c[0],c[1]-.1,c[0],c[1]+.14,1.05,3,[0xf3f1ec,0xc98a2b,0xd8372f],.09,.11);else{ball(c[0],1.11,c[1],.06,.05,.06,0xc97a2b,8);rod([c[0],1.05,c[1]+.15],[c[0],1.32,c[1]+.15],.004,0xe9ecef);box(c[0],c[1]+.15,1.18,.2,.01,.16,0xe9eee6);for(const e of [-1,1])print('m_tea',[c[0]-e*.09,c[1]+.15],[c[0]+e*.09,c[1]+.15],1.2,1.32,{off:.008,crop:[.1,.04,.9,.5]})}}}
  desk(w-.15,2.0,1.15,1.75,4.4,9);desk(.2,5.0,1.45,-.85,.85,8)
  // 坐像と奥の映像
  p.plinth(w-.55,5.3,.62,.9,.62,0x116f7c);const m=0xe3dfd4,s=w-.55,q=5.3;ball(s,.72,q,.21,.1,.29,m,10,K.stone);lathe(s,q,.78,[[.17,0],[.15,.18],[.18,.3],[.06,.38]],m,10,K.stone);ball(s,1.25,q,.085,.11,.09,m,10,K.stone);ball(s,1.37,q,.045,.04,.045,m,8,K.stone);for(const a of [-1,1])rod([s,1.04,q+a*.17],[s-.12,.8,q+a*.12],.04,m,K.stone,6)
  lathe(w-.6,8.6,.03,[[.24,0],[.2,.4],[.23,.8],[.2,1.2],[.07,1.32],[.1,1.45],[.09,1.6],[0,1.68]],0xc98f2b,10,K.metal);round(w-.6,8.6,.26)
  g.B('s_sea',.95,1.15,w-1.9,{tv:true,h:1.2});for(let i=0;i<2;i++)g.B('m_swell',.2+i*(w-.4)/2,.03,(w-.4)/2,{h:.75,off:.03});p.draped(w/2,8.9,1.7,.6,.86,'m_redband');p.goods(w/2-.7,8.9,w/2+.7,8.9,.87,8,[0xf3f1ec,0xe9b93a,0x2f9a55],.12,.14)
  g.R('s_forest',7.3,1.35,1.5,{tv:true});p.cafe(w/2-.1,7.1,0x4a2f24,.98,.3);p.plant(.6,9.6,1.2)
  g.spots([1,2],[1,5],[w-1,5.3],[w-1,2],[w/2,8.6])
 })

 room(19,'奥',{wall:0x2b2f5c,floor:0xa9764a,floorKind:K.plank,back:0x1f2140},g=>{
  const {w,l}=g,brown=0x6a4c37
  g.gate(()=>{
   const cx=w/2,a=w/2-.42,f=u=>{const v=Math.abs(u);return v>.52?1.7+(1-v)/.48*1.45:3.15}
   facade({s0:.02,s1:w-.02,top:4.1,t:.6,cx,a,yOf:f,color:brown,kind:K.walnut,n:20});g.pic('h_kyrgyz',[cx-1.35,-.06],[cx+1.35,-.06],3.33)
   for(let i=0;i<2;i++)g.L('m_feltbw',.7+i*2.75,.45,2.75,{h:2.75});g.project('s_river',.95,1.35,w-1.9)
  })
  // 赤いフェルトの天幕を掛けた受付
  const s0=w-2.05,q0=1.9,q1=4.3,red=0xd23a1c
  box(w-1.1,(q0+q1)/2,.03,1.7,q1-q0,.92,0x2b3f8a);block(w-1.1,(q0+q1)/2,1.75,q1-q0);box(w-1.1,(q0+q1)/2,.95,1.86,q1-q0+.12,.05,0xd8b98c,K.walnut)
  g.pic('m_shyrdak',[s0+.1,q0-.03],[w-.25,q0-.03],.12,{h:.78});g.pic('m_shyrdak',[s0+.09,q1],[s0+.09,q0],.12,{h:.78})
  for(const q of [q0,q1])for(const s of [s0,w-.22]){box(s,q,.03,.1,.1,3.2,0x2b3f8a)}
  // 垂れ幕は斜めの屋根と房の付いた前垂れ
  sheet('m_feltred',[[s0-.12,2.25,q0-.12],[w-.16,2.25,q0-.12],[w-.16,3.2,q0+.35],[s0+.3,3.2,q0+.35]],[[0,1],[1,1],[1,0],[0,0]]);sheet('m_feltred',[[s0-.12,2.25,q1+.12],[s0-.12,2.25,q0-.12],[s0+.3,3.2,q0+.35],[s0+.3,3.2,q1-.2]],[[0,1],[1,1],[1,0],[0,0]])
  for(let i=0;i<34;i++){const t=i/33;rod([s0-.12+(w-.04-s0)*t,2.26,q0-.12],[s0-.12+(w-.04-s0)*t,2.0,q0-.12],.012,red,K.cloth,3,.003);rod([s0-.12,2.26,q0-.12+(q1-q0+.24)*t],[s0-.12,2.0,q0-.12+(q1-q0+.24)*t],.012,red,K.cloth,3,.003)}
  for(const [s,q] of [[s0+.55,q0+.5],[w-.7,q0+.5]]){lathe(s,q,3.2,[[.2,0],[.03,.3],[.05,.36],[0,.62]],0x3a2a4a,8,K.cloth);ball(s,3.62,q,.05,.05,.05,0xd9a33a,7,K.metal)}
  p.goods(s0+.35,q0+.35,w-.5,q0+.35,1.0,7,[0xc23a2f,0xf0ede6,0x2b56b5,0xd9a33a],.16,.13)
  // 吊り飾り
  for(let i=0;i<22;i++){const a=i*2.4,r=1.55*Math.sqrt((i+.5)/22);mobile(w/2-.45+r*Math.cos(a),5.6+r*1.25*Math.sin(a),2.15+.5*((i*5)%7)/7,4.9,[0xc23a2f,0xf0ede6,0x2b2723,0xd9a33a,0x6a7f3a],5)}
  // 帽子と人台
  for(let i=0;i<6;i++){const q=6.9+i*.4,y=1.5+.45*(i%2);lathe(.34,q,y,[[.17,0],[.15,.05],[.13,.14],[.04,.28],[0,.32]],[0xf0ede6,0x2b2723,0xc23a2f][i%3],9,K.cloth);rod([.16,y+.02,q],[.34,y+.02,q],.01,0x8a6a45)}
  g.L('m_suzani',6.6,.5,2.7,{h:.95});p.mannequin(.75,8.0,0xf0ede6,0x8c1d2c,{yaw:1.3,skirt:true});lathe(.75,8.0,1.75,[[.13,0],[.12,.12],[.04,.3],[0,.34]],0xf0ede6,9,K.cloth)
  // 絨毯を敷いた低い舞台
  box(w/2,l-1.45,.03,w-.8,2.1,.16,0x7a5236,K.walnut);sheet('m_shyrdak',[[.65,.2,l-2.42],[w-.65,.2,l-2.42],[w-.65,.2,l-.5],[.65,.2,l-.5]],[[0,1],[1,1],[1,0],[0,0]]);block(w/2,l-1.45,w-.8,2.1)
  g.R('m_suzani',5.0,.7,1.8,{h:1.8,frame:0x8a5a34});g.R('m_leopard',7.0,1.1,1.4,{frame:0x2b2320});for(const [s,q] of [[1.1,6.4],[1.6,7.0]])p.stool(s,q,0x9c1f2c,.4,.2)
  g.spots([.8,1.8],[.8,4],[w-1.1,1.5],[w/2,8.2],[.8,7.6])
 })

 room(20,'奥',{wall:0x8d9587,floor:0xbb7a52,floorKind:K.tile},g=>{
  const {w,l}=g
  g.gate(()=>{for(const a of [0,1])g.jamb(a,.34,0x7c8477,{top:3.7});
   // 模様帯は左右の画面を挟んで奥まで続く
   for(const f of ['L','R'])for(let i=0;i<3;i++)g[f]('m_rwanda',.5+i*2.4,.92,2.4,{h:1.5,crop:[i*.1,0,.75+i*.08,1]})
   for(const [s,q,y,r] of [[w/2+.15,2.3,2.72,.74],[w/2-1.25,1.5,2.95,.62],[w/2+1.35,1.35,3.0,.52],[w/2-.95,3.1,2.6,.48],[w/2+1.2,3.5,2.7,.56],[w/2-.1,4.3,2.95,.6]])straw(s,q,y,r)
  })
  g.L('s_forest',.9,1.08,1.9,{tv:true});g.R('s_dance',.9,1.08,1.9,{tv:true});g.R('s_bird',5.2,1.08,1.9,{tv:true});g.L('s_city',5.2,1.08,1.9,{tv:true})
  g.L('m_imigongo',3.3,.92,1.5,{off:.03});g.R('m_imigongo',3.3,.92,1.5,{off:.03})
  p.plinth(1.05,3.9,.6,1.3,1.0,0x7d807d);p.goods(1.05,3.4,1.05,4.4,1.0,6,[0x5b3a22,0xe9e2cf,0x2f6fb0],.14,.2);p.plinth(w-.7,3.0,.4,.4,.55,0x2b2723);basket(w-.7,3.0,.55,.18,.36,0x1b1a19)
  for(const [s,q] of [[.75,2.5],[w-.75,4.9],[2.2,5.6],[.7,7.4]])p.plant(s,q,1.7,{pot:0x2b2723});for(const q of [6.6,6.9,7.2])lathe(w-.45,q,.03,[[.12,0],[.16,.2],[.05,.42],[.09,.5],[0,.7]],0x1b1a19,10,K.cloth),round(w-.45,q,.17)
  // 幕を割って見せる光る案内面
  const m=w/2;box(m,l-.24,.6,2.0,.06,2.1,0xb7c25a,K.lamp);for(let i=0;i<12;i++)for(let j=0;j<9;j++)ball(m-.9+i*.163,.75+j*.23,l-.28,.045,.02,.01,(i+j)%2?0x8a9f3a:0xd9e08a,5,K.leaf);x.pic('m_imigongo',[m-.32,l-.3],[m+.32,l-.3],1.35,{h:.6})
  for(const a of [-1,1])for(let i=0;i<9;i++){const s=m+a*(1.1+i*.13);rod([s,3.4,l-.36-.05*(i%2)],[m+a*(1.55+i*.09),.05,l-.36-.05*(i%2)],.07,0x3d3029,K.cloth,5)}rod([m-2.4,3.42,l-.4],[m+2.4,3.42,l-.4],.018,0x2b2723);rod([.2,3.55,l-.22],[w-.2,3.55,l-.22],.02,0xfff3d6,K.lamp)
  cyl(m-1.2,8.2,.03,.45,.45,1.0,0x6a4a35,18,K.walnut);cyl(m-1.2,8.2,1.03,.5,.5,.04,0xd8b98c,18);round(m-1.2,8.2,.5);p.goods(m-1.45,8.2,m-.95,8.2,1.07,4,[0x5b3a22,0xe9e2cf],.12,.2);for(let i=0;i<5;i++)basket(m+1.1+.3*(i%2),7.6+i*.26,.03,.13,.3+.07*i,[0xe9e2cf,0x8a4b2a][i%2]);block(m+1.25,8.1,.6,1.4)
  g.spots([1,1.8],[w-1,1.8],[1,5.6],[w-1,5.6],[m,8.6])
 })

 room(21,'奥',{wall:0xefede8,low:[1.3,0x1f4b63],floor:0x8f9aa0,floorKind:K.carpet},g=>{
  const {w,l}=g,navy=0x1f4b63
  g.gate(()=>{for(const a of [0,1])g.jamb(a,.12,0x3a3d41,{top:3.7});g.B('m_beach',.5,1.5,w-1.0,{h:1.55})})
  // 色違いのタイルカーペット
  for(let i=0;i<10;i++)for(let j=0;j<19;j++){const n=(i*7+j*5+((i*j)%3))%7;if(n<4){const s=.2+i*.49,q=.2+j*.52;poly([[s,.05,q],[s+.49,.05,q],[s+.49,.05,q+.52],[s,.05,q+.52]],[0xd9b94a,0x5f86b5,0xb9bfc2,0x9fae5a][n],K.carpet)}}
  // 左右から互い違いに張り出す壁。白の下端は波形
  const wave=(side,q0,q1,d)=>{const s=side?w-.15-d:.15+d,n=10;for(let i=0;i<n;i++){const a=q0+(q1-q0)*i/n,b=q0+(q1-q0)*(i+1)/n,f=q=>1.3+.11*Math.sin(q*2.3+side*2),e=side?-.006:.006;poly([[s+e,1.28,a],[s+e,1.28,b],[s+e,f(b)+.05,b],[s+e,f(a)+.05,a]],navy)}}
  for(const [a,q0,q1,d] of [[0,1.2,3.4,.45],[1,1.2,3.4,.45],[0,5.2,7.2,.8],[1,5.2,7.2,.8]]){g.jog(a,q0,q1,d,0xefede8,3.6);const s=a?w-.15-d/2:.15+d/2;box(s,(q0+q1)/2,.03,d+.01,q1-q0+.012,1.27,navy);wave(a,q0,q1,d)}wave(0,.2,1.2,0);wave(1,.2,1.2,0);wave(0,7.2,l-.2,0);wave(1,7.2,l-.2,0)
  g.pic('s_reef',[.25,5.09],[.9,5.09],1.4,{h:.5,tv:true});g.pic('s_sunset',[w-.9,5.09],[w-.25,5.09],1.4,{h:.5,tv:true});g.R('s_reef',1.65,.95,.95,{s:.6,h:1.35,frame:0x2b2320});g.L('s_coast',1.65,.95,.95,{s:.6,h:1.35,frame:0xe9e6df});g.L('s_sea',5.45,1.45,1.5,{tv:true,s:.95});g.R('s_forest',5.45,1.3,1.5,{tv:true,s:.95})
  for(const [a,q,h] of [[0,3.9,.7],[1,3.9,.9],[0,8.2,.6],[1,8.1,.55]]){const s=a?w-.17:.17;box(s,q,1.75,.04,.36,h,0x8a5a34,K.cloth);for(let i=0;i<3;i++)box(a?s-.025:s+.025,q,1.82+i*h*.3,.012,.24,h*.18,0x5a3620,K.cloth)}
  cyl(w/2,4.1,.03,.34,.42,.42,0xcfc7b8,14);round(w/2,4.1,.45);rod([w/2,.4,4.1],[w/2+.05,1.5,4.1],.04,0x6a4a30,K.cloth,6);p.bush(w/2,4.1,1.0,1.3,1.3,1.3,46,0x2f6a2c)
  // 香りの卓とシーラカンスの模型
  p.table(1.4,2.5,1.0,.6,.74,0xe9e2d3);p.goods(1.05,2.5,1.75,2.5,.74,6,[0x7a3f22,0xe9b93a,0x5a7a3a],.1,.15);p.cafe(w-1.25,3.9,0xf3f1ec,.74,.34);p.chair(w-1.7,4.2,1.5,0x3a2a22);for(const [s,q] of [[1.2,8.4],[1.9,8.9]])p.stool(s,q,0x3a2a22,.42,.18)
  p.showcase(w-1.0,l-1.0,1.3,.55,.84,.5,h=>{const s=w-1.0,q=l-1.0,c=0x3f5668;ball(s,h+.25,q,.46,.15,.09,c,12,K.metal);for(const [a,b,e] of [[.1,.36,.16],[-.18,.34,.13],[-.05,.1,-.13],[.22,.12,-.12]])poly([[s+a-.06,h+b,q],[s+a+.06,h+b,q],[s+a-.05,h+b+e,q]],c,K.metal);poly([[s-.4,h+.25,q],[s-.6,h+.42,q],[s-.55,h+.25,q],[s-.6,h+.09,q]],c,K.metal);ball(s+.36,h+.29,q-.06,.02,.02,.015,0xf0ede6,6)})
  g.spots([1,2.2],[w-1,2.2],[1.4,4.4],[w-1.4,4.4],[w/2,8.6])
 })

 room(22,'奥',{wall:0x5a9a2c,floor:0xc3c93f,floorKind:K.carpet},g=>{
  const {w,l}=g,green=0x3f8a3a
  g.gate(()=>{
   // 斜めに切った緑の袖と、中央の白い看板
   const y=2.86,H=(w-.5)*.3906;for(const a of [0,1]){const s=v=>a?w-v:v;poly([[s(.02),.03,-.06],[s(.42),.03,-.06],[s(.42),y,-.06],[s(.72),y+H,-.06],[s(.02),y+H,-.06]],green);poly([[s(.42),.03,-.06],[s(.42),.03,.5],[s(.42),y,.5],[s(.42),y,-.06]],green);block(s(.22),.2,.42,.55)}
   sheet('h_grenada',[[.62,y,-.075],[w-.62,y,-.075],[w-.3,y+H,-.075],[.3,y+H,-.075]],[[.07,1],[.93,1],[1,0],[0,0]]);poly([[.42,y,-.06],[w-.42,y,-.06],[w-.42,y,.2],[.42,y,.2]],0xf1f0ec)
   for(const f of ['L','R'])for(let i=0;i<2;i++)g[f]('m_grenada',.4+i*4.7,2.95,4.7,{h:.62});g.B('m_grenada',.2,2.95,w-.4,{h:.6})
   for(const a of [0,1])g.jog(a,1.0,3.2,.22,0xf1f0ec,2.94)
  })
  g.L('m_healing',1.35,.75,1.45,{s:.37});g.R('m_wellness',1.35,.75,1.45,{s:.37});g.R('m_family',4.6,.6,1.6)
  // 弧を描く奥の壁と低い模様帯
  const c=x.arc(w/2,l-3.4,3.0,3.1,Math.PI*.83,Math.PI*.17,9);x.ribbon(c,.03,2.94,.08,0x4f8f2a);x.mural('m_grenada',c.map(([s,q])=>[s,q-.1]),.08,.62,{off:.03});g.pic('s_fall',[w/2-.95,l-.62],[w/2+.95,l-.62],1.15,{tv:true,off:.1})
  for(let i=0;i<3;i++){const s=.98+i*.17;ball(s,1.75,l-1.55,.06,.03,.04,0xfff3b0,6,K.lamp)}
  g.L('s_sea',4.4,1.15,1.7,{tv:true});for(const [s,q] of [[.55,3.6],[w-.55,3.7],[.55,6.5],[w-.55,6.6],[1.25,7.7],[w-1.25,7.7]])p.plant(s,q,1.7,{pot:0xf1f0ec,n:17})
  // 葉の茂る植え床と腰掛け
  box(w/2,4.4,.03,1.3,.8,.42,0xc9a98a);block(w/2,4.4,1.3,.8);for(const s of [w/2-.35,w/2,w/2+.35])p.plant(s,4.4,1.3,{y:.16,solid:false,pot:0xc9a98a});p.bush(w/2,4.4,.42,1.2,.7,.35,20,0x4f8f3a,[0xd8372f,0xf0c23a])
  p.stool(1.5,5.9,0x8c8f8d,.42,.25);p.stool(3.6,6.2,0x8c8f8d,.42,.25);p.table(w-.8,2.4,.55,1.2,.86,0xf3f1ec);p.goods(w-.8,1.95,w-.8,2.85,.86,6,[0x5b3a22,0xd8372f,0xe9b93a],.13,.16);p.plinth(.72,2.2,.4,.4,1.02);basket(.72,2.2,1.02,.16,.16)
  g.spots([1,2],[w-1,2],[1,5.2],[w-1,5.2],[w/2-.7,8.2],[w/2+.7,8.2])
 })

 room(23,'奥',{wall:0x3a5c8c,kind:K.slate,floor:0x7f858b,floorKind:K.floor},g=>{
  const {w,l}=g,blue=0x3a5c8c,oak=0x6a4a35
  g.gate(()=>{g.head('h_solomon',2.95,{color:0x1c2c52,t:.4});for(const a of [0,1]){g.jamb(a,.36,blue,{kind:K.slate,t:.5});g.jog(a,.45,2.5,.4,blue,3.6,K.slate)}
   box(1.75,l-.17,.95,2.9,.03,1.85,0x202a40);g.pic('s_reef',[.35,l-.18],[3.1,l-.18],.98,{lit:true,h:1.75})})
  g.L('s_happy',.75,1.1,1.5,{tv:true,s:.55});g.R('s_happy',.75,1.1,1.5,{tv:true,s:.55})
  g.fin(0,5.6,.9,blue,3.6);g.fin(1,5.6,.7,blue,3.6)
  // 立てかけた彫像と細工の台
  const top=(s,q,a,b,h)=>{box(s,q,.03,a,b,h-.03,oak,K.walnut);block(s,q,a,b)}
  top(1.35,3.3,.7,1.9,.72);top(w-1.35,3.6,.7,2.1,.72);top(w/2,6.6,1.5,.65,.72);top(w-.62,7.9,.65,1.4,.78)
  carving(1.35,2.65,.72,.95,0x3a2a22,1.3);for(let i=0;i<5;i++)i%2?bowl(1.35,3.1+i*.24,.72,.13,x.wood[2]):carving(1.3,3.1+i*.24,.72,.32,0x1d1512)
  rod([w-1.35,.8,2.7],[w-1.35,.8,4.5],.07,0x2a1a12,K.metal,7,.03);for(let i=0;i<8;i++)ball(w-1.35,.86,2.8+i*.2,.012,.02,.03,0xe9e6df,5)
  // 丸木舟の模型
  for(let i=0;i<8;i++){const q=6.6,s=w/2-.62+i*.155,f=t=>.09*Math.sin(Math.PI*Math.min(1,Math.max(0,t))),a=f(i/8),b=f((i+1)/8);for(const e of [-1,1])poly([[s,.86+.05*Math.abs(i-4)/4,q+e*a],[s+.155,.86+.05*Math.abs(i-3)/4,q+e*b],[s+.155,.76,q],[s,.76,q]],0x241711,K.metal)}
  p.bottles(w-.62,7.35,w-.62,8.4,.78,8,[0xe9e2cf,0xd9b04a,0x5a3a22],.17);p.goods(w-.8,7.35,w-.8,8.4,.78,8,[0x5b3a22,0xf0ede6,0x2f6fb0],.11,.08)
  for(const [s,q,h] of [[1.35,4.1,.72],[w-1.35,4.5,.72],[w/2+.55,6.6,.72]])p.bush(s,q,h,.42,.42,.4,22,0x9ad02f)
  for(const [s,q] of [[.7,2.9],[w-.65,5.1]])p.plant(s,q,1.1)
  g.L('s_sunset',6.2,1.15,.95,{h:1.1,frame:0x1a2036});g.L('s_forest',7.4,1.15,.95,{h:1.1,frame:0x1a2036});g.R('s_coast',6.1,1.2,1.4,{frame:0x1a2036});box(w-1.0,l-.17,.03,.86,.02,2.08,0x1f3fae);top(1.2,8.6,1.5,.6,.62);for(let i=0;i<4;i++)lathe(.7+i*.33,8.6,.62,[[.12,0],[.13,.02],[.06,.05],[0,.06]],0xe0d5bd,9,K.cloth)
  g.spots([1,1.4],[w-1,1.4],[1.35,3.3],[w-1.35,3.6],[1,7],[w-1,7.2])
 })
}
