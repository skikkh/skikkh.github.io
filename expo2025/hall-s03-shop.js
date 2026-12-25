// 喫茶・売店。20250606_091351 / 091517、20250413_123824、IMG_8784〜8819、映像06:00〜07:40。
import {rooms,doors,table,cushions,stools,signStand,level as Y} from './hall-s03-plan.js'
import {K,tau} from './hall-s03-kit.js'
const white=0xd8d0c6,dark=0x211d1b,steel=0x17161a
export function shop(b,random,word){
 const [a0,a1,c0,c1,top]=rooms.shop,back=rooms.rear,right=rooms.rear[1]
 const pick=list=>list[Math.floor(random()*list.length)],span=(l,h)=>l+(h-l)*random()
 const spot=(a,y,c,p,d,cone=.72)=>[a,y,c,p*1.06,p*.94,p*.79,d,cone]
 const lights=[
  ...[-13.7,-15.4,-17.1,-18.4].map(c=>spot(13.85,4.35,c,2.5,[-.72,-.69,0],.7)),
  ...[-10.4,-11.6,-12.6].map(c=>spot(14.9,4.4,c,2.6,[.12,-.99,0],.62)),
  ...[-11.4,-12.9,-14.4,-15.9].map(c=>[19.7,5.3,c,4.3,3.62,2.62,[.66,-.75,0],.5]),
  [table[0],2.75,table[1],1.75,1.27,.68,null,0],
  ...[15.2,17.2,19.2,21].map(a=>spot(a,4.5,-14.1,2.1,[0,-.86,-.5],.68)),
  spot(14.2,4.4,-11.6,1.9,[-.1,-.55,.83],.6),spot(18.6,4.6,-12,1.5,[0,-1,0],.5),
  [13,2.6,-18.6,.55,.49,.40,null,0],[15.5,3.3,-18.75,2.1,1.82,1.42,[0,-.80,.60],.35],[16.3,2.9,-18.6,.5,.45,.36,null,0]
 ]
 b.room([.43,.405,.375],lights)
 // 床は薄灰の一枚仕上げ。
 const f={kind:K.floor,seg:.42}
 b.flat(a0,a1,c0,c1,Y,0x8f8c89,f);b.flat(a0,13.73,-17.9,c0,Y,0x8f8c89,f);b.flat(a0,right,back[2],back[3],Y,0x8f8c89,f)
 // 白い壁。上部は折板の際まで黒塗り。
 const split=4.32
 const plain=(S,E,o={},h=split)=>{b.wall(S,E,Y,h,white,{seg:.42,...o});b.wall(S,E,h,top,dark,{seg:1.4})}
 plain([a0,c1],[a0,back[2]])
 plain([a1,c1],[a0,c1],{open:[[a1-18.16,a1-15.74,4.02]]},4.62)
 const d=doors.secondRear
 plain([a0,back[2]],[right,back[2]],{open:[[d[0]-a0,d[1]-a0,Y+d[4]]]})
 plain([right,back[2]],[right,back[3]])
 plain([right,back[3]],[13.73,back[3]]);plain([13.73,back[3]],[13.73,c0])
 // 白い箱の正面と奥の小部屋
 b.wall([13.73,c0],[15.72,c0],Y,4.2,white,{seg:.4,open:[[.57,1.49,Y+2.12]]});b.wall([13.73,c0],[15.72,c0],4.2,top,dark,{seg:1.5})
 for(const [S,E] of [[[14.3,c0],[14.3,-17.75]],[[14.3,-17.75],[15.22,-17.75]],[[15.22,-17.75],[15.22,c0]]])b.wall(S,E,Y,2.24,0xaaa6a3,{seg:.5})
 b.flat(14.3,15.22,-17.75,c0,2.24,0x9d9a98,{down:true})
 b.box(14.9,1.05,-17.72,.62,1.86,.03,0xbab7b3);b.box(14.68,1.03,-17.68,.018,.12,.04,0x77777b,{kind:K.gloss})
 // 鏡の下と上の黒い下地、縦目地
 b.wall([15.72,c0],[a1,c0],Y,.95,dark,{seg:1});b.wall([15.72,c0],[a1,c0],5.3,top,dark,{seg:1.5})
 for(const a of [15.72,17.24,18.76,20.28,21.79])b.box(a,3.12,c0+.026,.012,4.36,.006,0x0b0a0a,{raw:true})
 // 6×5mの石モザイク。木肌と葉は片ごとの色を絵に、目地と艶を描画時に加える。
 b.wall([a1,-16.8],[a1,-10.8],Y,Y+5,[1,1,1],{seg:.36,kind:K.mosaic,art:'mosaic'})
 b.wall([a1,-16.8],[a1,-10.8],Y+5,top,dark,{seg:1.5});b.wall([a1,-10.8],[a1,c1],Y,4.62,white,{seg:.4});b.wall([a1,-10.8],[a1,c1],4.62,top,dark,{seg:1})
 b.box(a1-.012,Y+2.5,-10.79,.026,5,.022,0x3a3029)
 for(let i=1;i<4;i++)b.box(a1-.002,Y+2.5,-16.8+i*1.5,.004,5,.004,0x5b4733)

 // 天井の折板、梁、筋交い、白い吸音板、ダクト、レール灯。
 b.room([.30,.29,.30]);b.flat(a0,a1,back[2],c1,top,0x77757a,{down:true,kind:K.deck,seg:3})
 for(const c of [-10.9,-13.4,-15.9,-18.3]){b.box((a0+a1)/2,6.3,c,a1-a0,.034,.17,steel);b.box((a0+a1)/2,6.05,c,a1-a0,.034,.17,steel);b.box((a0+a1)/2,6.17,c,a1-a0,.22,.014,steel)}
 for(const a of [14.5,17,19.6])b.box(a,5.86,(back[2]+c1)/2,.07,.09,c1-back[2],steel)
 for(const [p,q] of [[[12.6,6.02,-10.9],[17,6.02,-15.9]],[[17,6.02,-10.9],[21.5,6.02,-15.9]],[[12.6,6.02,-15.9],[17,6.02,-10.9]],[[17,6.02,-15.9],[21.5,6.02,-10.9]]])b.rod(p,q,.011,steel)
 const baffle=0xb9aea0
 b.room([.62,.57,.5])
 for(const [a,c,t] of [[13.5,-11.2,0],[13.5,-12.9,0],[13.5,-14.6,0],[13.5,-16.3,0],[17.2,-13.3,0],[17.2,-10.9,0],[20.3,-11.8,.5],[19.9,-15,.5],[17.6,-15.9,.5]]){
  b.box(a,4.98,c,.3,.045,1.22,baffle,{turn:t,roll:.03})
  for(const s of [-1,1])b.rod([a+s*.42*Math.sin(t),5,c+s*.42*Math.cos(t)],[a+s*.42*Math.sin(t),6,c+s*.42*Math.cos(t)],.0035,0x8d8a86,{n:4})
 }
 b.room([.36,.35,.35],[[14,3.6,-14,2.2,2,1.7,null,0]])
 b.box(12.72,4.86,-14.4,.42,.34,9.1,0x8e9194,{kind:K.gloss});for(let i=0;i<9;i++)b.box(12.72,4.86,-10.2-i*1.05,.45,.37,.035,0x6f7276)
 b.rod([12.9,4.86,-16.2],[15.6,4.86,-16.2],.14,0x9b9da0,{n:14,kind:K.gloss})
 b.room([.3,.29,.28])
 for(const [a,p,q] of [[13.95,-10.1,-18.7],[18.55,-10.1,-16.5]])b.box(a,4.5,(p+q)/2,.035,.03,q-p,steel)
 b.box(17.7,4.5,-14.1,7.6,.03,.035,steel)
 const head=(a,c,x,z)=>{b.lathe(a,4.42,c,[[.034,-.09],[.036,.07],[0,.075]],0x121115,{n:10,pitch:-x,roll:z});b.lathe(a-.09*Math.sin(-z),4.33,c-.09*Math.sin(x),[[0,0],[.028,0]],[1.35,1.22,1],{n:10,pitch:Math.PI-x,roll:-z,raw:true,kind:K.glow})}
 for(const c of [-10.4,-11.6,-12.6,-13.6,-13.85,-15.3,-15.55,-17,-18.3])head(13.95,c,0,c<-13?.7:-.35)
 for(const c of [-10.9,-11.4,-12.9,-14.4,-15.9])head(18.55,c,0,-.8)
 for(const a of [14.6,15.2,16.1,17.2,18.1,19.2,20.1,21])head(a,-14.1,.55,0)
 b.box(16,5.35,-15.2,.36,.6,.4,0x0e0e11,{turn:.4,pitch:.35})

 // 円環の吊り灯。上下二輪に交互に下げた琥珀色の円筒。
 const [ta,tc]=table
 for(const [r,y] of [[1.22,3.68],[1.04,3.5]])for(let i=0;i<40;i++){const s=i/40*tau,t=(i+1)/40*tau;b.rod([ta+r*Math.sin(s),y,tc+r*Math.cos(s)],[ta+r*Math.sin(t),y,tc+r*Math.cos(t)],.013,0x141316,{n:5})}
 for(let i=0;i<6;i++){const t=i/6*tau;b.rod([ta+1.22*Math.sin(t),3.68,tc+1.22*Math.cos(t)],[ta,4.9,tc],.004,0x1a1a1d,{n:4});b.rod([ta+1.22*Math.sin(t),3.68,tc+1.22*Math.cos(t)],[ta+1.04*Math.sin(t+.3),3.5,tc+1.04*Math.cos(t+.3)],.007,0x141316,{n:4})}
 b.rod([ta,4.9,tc],[ta,6.1,tc],.02,0x141316);b.lathe(ta,4.9,tc,[[0,-.1],[.1,-.07],[.1,.05],[0,.08]],0x111014,{n:12})
 for(let i=0;i<36;i++){
  const t=(i+.5)/36*tau,r=i%2?1.22:1.04,y=i%2?(i%4===1?3.12:2.93):(i%4?2.72:2.84),x=ta+r*Math.sin(t),z=tc+r*Math.cos(t)
  b.rod([x,y+.13,z],[x,i%2?3.68:3.5,z],.0035,0x131216,{n:4})
  b.lathe(x,y,z,[[.044,-.125,[0,1,1]],[.049,-.115,[.05,1,1]],[.049,0,[.5,1,1]],[.049,.115,[.95,1,1]],[.044,.125,[1,1,1]]],[1,1,1],{n:14,raw:true,kind:K.lamp})
  b.lathe(x,y+.12,z,[[.02,0],[.02,.045],[0,.045]],0x1d1a14,{n:8})
 }

 // 低い円卓と縫い目のある座布団。
 b.room([.42,.39,.35],lights)
 const [,,R]=table
 b.lathe(ta,Y,tc,[[R-.035,.325],[R,.335],[R,.372],[R-.012,.38]],0x7d5230,{n:56})
 b.plate(ta,Y+.381,tc,R-.012,'timber',{n:56,rings:7,pitch:-Math.PI/2,kind:K.cloth})
 b.lathe(ta,Y,tc,[[0,.325],[R-.03,.325]],0x3f2817,{n:40,pitch:0})
 b.box(ta,Y+.16,tc,.86,.32,.5,0x9a6d3f);b.box(ta,Y+.16,tc,.5,.31,.86,0x906339)
 for(const [k,t] of [[-.2,.3],[.28,.7]]){b.box(ta+k,Y+.49,tc+.1,.13,.2,.004,0xe8e3dc,{turn:t,pitch:-.12});b.box(ta+k,Y+.384,tc+.1,.13,.006,.07,0xcfcac2,{turn:t})}
 word(b,'emblem_card',[ta-.262,Y+.5,tc+.135],[.955,-.296],.07,0xa51d2b)
 for(const [x,z,t] of cushions){
  const w=.3,rows=[[.93,0],[1.03,.05],[1.05,.115],[1,.185],[.86,.222]],s=Math.sin(t+.06*random()),k=Math.cos(t)
  const at=(u,v,y)=>[x+u*k+v*s,Y+y,z-u*s+v*k],N=5
  for(let j=1;j<rows.length;j++)for(let e=0;e<4;e++)for(let i=0;i<N;i++){
   const q=(m,i)=>{const [f,y]=rows[m],h=-1+2*i/N,g=f*w*(1-.035*Math.abs(h)**3),u=[h*g,g,-h*g,-g][e],v=[g,-h*g,-g,h*g][e];return at(u,v,y)}
   b.quad([q(j-1,i),q(j-1,i+1),q(j,i+1),q(j,i)],0xcfc6b4,{kind:K.cloth})
  }
  const puff=(u,v)=>.222+.035*(1-Math.max(Math.abs(u),Math.abs(v))**2.4)-.028*Math.exp(-(((Math.abs(u)-.42)**2+(Math.abs(v)-.42)**2)*60)),M=8
  for(let i=0;i<M;i++)for(let j=0;j<M;j++){const p=(i,j)=>{const u=-1+2*i/M,v=1-2*j/M;return at(u*w*.86,v*w*.86,puff(u,v))};b.quad([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],0xd9d1c0,{kind:K.cloth})}
  // 黒い刺し縫い。上面から側面へ続く四本（IMG_8819）
  for(const u of [-.62,-.2,.24,.66]){
   const g=.005,P=[[-1.18,.05],[-1.15,.13],[-1.07,.19]].map(([v,y])=>[v,y]),line=[...P.map(([v,y])=>[u*1.1,v,y])]
   for(let i=0;i<=10;i++){const v=-1+i*.2;line.push([u+.02*Math.sin(i*1.7+u*9),v,puff(u,v)+.004])}
   for(const [v,y] of [...P].reverse())line.push([u*1.1,-v,y])
   for(let i=1;i<line.length;i++){const [u0,v0,y0]=line[i-1],[u1,v1,y1]=line[i],q=(u,v,y,d)=>at(u*w*.86+d,v*w*.86*(Math.abs(v)>1?1.02:1),y);b.quad([q(u0,v0,y0,-g),q(u0,v0,y0,g),q(u1,v1,y1,g),q(u1,v1,y1,-g)],0x2a2420)}
  }
 }
 // 深緑の施釉の腰掛け
 for(const [a,c,r] of stools)b.lathe(a,Y,c,[[r-.01,0],[r,.02],[r,.4],[r+.012,.42],[r+.012,.445],[r-.01,.46],[0,.462]],0x14402a,{n:24,kind:K.gloss,band:(j,i)=>j<4?[.05+.012*(i%3),.2+.03*(i%3),.13]:null})

 // カウンター。茶の粒状の前板、白い天板、前縁の間接灯。左端は丸い。
 const [l,r,k0,k1]=[14.02,21.8,-15.92,-15.2],h=.98,cr=.36
 b.wall([l+cr,k1],[r,k1],Y,Y+h-.06,0x4c3d31,{seg:.4,kind:K.cloth,mark:.5})
 const arc=[];for(let i=0;i<=10;i++){const t=i/10*Math.PI;arc.push([l+cr-cr*Math.sin(t),(k0+k1)/2-cr*Math.cos(t)])}
 for(let i=1;i<arc.length;i++){const p=arc[i-1],q=arc[i];b.quad([[p[0],Y,p[1]],[q[0],Y,q[1]],[q[0],Y+h-.06,q[1]],[p[0],Y+h-.06,p[1]]],0x4c3d31,{kind:K.cloth,mark:.5});b.quad([[p[0],Y+h-.05,p[1]],[q[0],Y+h-.05,q[1]],[q[0],Y+h,q[1]],[p[0],Y+h,p[1]]],0xe6e0d6);b.quad([[p[0],Y+h-.075,p[1]],[q[0],Y+h-.075,q[1]],[q[0],Y+h-.052,q[1]],[p[0],Y+h-.052,p[1]]],[1.2,.98,.6],{raw:true,kind:K.glow});b.quad([[p[0],Y+h,p[1]],[q[0],Y+h,q[1]],[l+cr,Y+h,q[1]],[l+cr,Y+h,p[1]]],0xe6e0d6)}
 b.box((l+cr+r)/2,Y+h-.025,(k0+k1)/2,r-l-cr,.05,k1-k0,0xe6e0d6,{seg:.45});b.quad([[l+cr,Y+h-.075,k1+.009],[r,Y+h-.075,k1+.009],[r,Y+h-.052,k1+.009],[l+cr,Y+h-.052,k1+.009]],[1.2,.98,.6],{raw:true,kind:K.glow})
 b.quad([[l+cr,Y+.62,k1+.004],[r,Y+.62,k1+.004],[r,Y+h-.075,k1+.004],[l+cr,Y+h-.075,k1+.004]],[.62,.47,.28],{raw:true,kind:K.cloth,mark:.5,tone:(s,t)=>[.27+.42*t*t,.2+.33*t*t,.14+.19*t*t]})
 // 胸像の切り抜きは鏡の手前に立つ印刷板。
 b.wall([15.78,-16.62],[18.08,-16.62],.94,4.19,[1,1,1],{seg:.6,art:'bust',kind:K.art,raw:true})
 b.box(16.9,.6,-16.66,.05,.9,.05,0x2a2523)
 // 右手の小像：象、狐、蓋付きの器。左手の保温器と菓子の棚。
 const T0=Y+h
 const elephant=(a,c,s,col)=>{b.lathe(a,T0+.085*s,c,[[0,-.045*s],[.042*s,-.03*s],[.052*s,0],[.04*s,.035*s],[0,.048*s]],col,{n:10,sx:1.5,kind:K.gloss});b.lathe(a+.085*s,T0+.105*s,c,[[0,-.035*s],[.034*s,0],[0,.036*s]],col,{n:8,kind:K.gloss});b.rod([a+.115*s,T0+.1*s,c],[a+.135*s,T0+.025*s,c],.01*s,col);for(const [u,v] of [[-.045,-.025],[-.045,.025],[.04,-.025],[.04,.025]])b.rod([a+u*s,T0,c+v*s],[a+u*s,T0+.06*s,c+v*s],.013*s,col);b.box(a+.075*s,T0+.11*s,c+.035*s,.045*s,.05*s,.008*s,col)}
 elephant(18.5,-15.42,1.5,0x2a2a2f);elephant(18.86,-15.4,1.2,0x35353a);elephant(19.16,-15.42,1,0x2f2f33)
 const fox=(a,c,s,col)=>{b.lathe(a,T0,c,[[.028*s,0],[.03*s,.03*s],[.018*s,.075*s],[0,.08*s]],col,{n:9});b.lathe(a,T0+.09*s,c+.008,[[0,-.022*s],[.022*s,0],[0,.022*s]],col,{n:8});for(const v of [-1,1])b.lathe(a+v*.016*s,T0+.1*s,c,[[.01*s,0],[0,.055*s]],col,{n:5,roll:-v*.25})}
 for(const [a,s,c] of [[20.05,1.2,0xb48a58],[20.32,1,0xb48a58],[20.62,1.1,0x2c2a2a],[20.95,1.25,0xc79a66],[21.18,1,0xa8783f]])fox(a,-15.44,s,c)
 for(const a of [19.45,19.75])tagine(a,T0,-15.45,.1,0xc79b67)
 b.lathe(18.2,T0,-15.42,[[.05,0],[.045,.05],[.02,.09],[.05,.14],[.045,.2],[0,.25]],0xc7b28c,{n:10})
 for(const a of [16.5,17.6,19.95]){b.box(a,T0+.1,-15.36,.11,.18,.004,0xece7e0,{pitch:-.15});word(b,'emblem_card',[a-.035,T0+.12,-15.353],[1,0],.052,0xa51d2b)}
 for(const [a,food] of [[14.75,0xb0531f],[15.35,0x9c2f14]]){b.box(a,T0+.055,-15.5,.54,.1,.36,0xb9bcc0,{kind:K.gloss});b.quad([[a-.24,T0+.107,-15.35],[a+.24,T0+.107,-15.35],[a+.24,T0+.107,-15.65],[a-.24,T0+.107,-15.65]],food,{kind:K.cloth,mark:.5});b.box(a,T0+.11,-15.5,.012,.012,.32,0xcfd2d4,{kind:K.gloss});for(let i=0;i<6;i++){const s=i/6*Math.PI/2+.2,t=(i+1)/6*Math.PI/2+.2;for(const u of [-.265,.265])b.rod([a+u,T0+.1+.24*Math.sin(s),-15.67+.32*(1-Math.cos(s))],[a+u,T0+.1+.24*Math.sin(t),-15.67+.32*(1-Math.cos(t))],.005,0xdfe4e6,{n:4,kind:K.gloss})}}
 const show=[16,-15.56]
 for(const y of [0,.24,.46])b.box(show[0],T0+y+.012,show[1],.62,.022,.4,0x8d9094,{kind:K.gloss})
 for(const u of [-.3,.3])for(const v of [-.19,.19])b.box(show[0]+u,T0+.24,show[1]+v,.016,.48,.016,0x9da0a4,{kind:K.gloss})
 for(let i=0;i<22;i++){const up=i<12;b.lathe(show[0]-.24+(i%6)*.096,T0+(up?.04:.28),show[1]-.12+Math.floor((i%12)/6)*.15,[[.036,0],[.044,.018],[.03,.045],[0,.052]],pick([0xc98a3e,0xb97429,0xd8a14e,0xe0b061]),{n:8,sx:1.2})}
 b.box(17.05,T0+.13,-15.55,.24,.2,.02,0x1c1c20,{pitch:-.35,turn:Math.PI})

 // 壁の織物と解説札、立体の「水」。
 for(const [name,p,q,lo,hi] of [['carpet1',-13.02,-14.52,.77,2.55],['carpet2',-14.76,-16.2,.82,2.44],['carpet3',-16.48,-17.7,.8,2.46]]){
  b.box(a0+.012,(lo+hi)/2,(p+q)/2,.022,hi-lo+.03,p-q+.03,name==='carpet2'?0x5d1b12:0x1b1420)
  b.quad([[a0+.026,lo,p],[a0+.026,lo,q],[a0+.026,hi,q],[a0+.026,hi,p]],[1.02,1.02,1.02],{art:name,kind:K.cloth,seg:.3})
 }
 for(const c of [-14.64,-17.86]){b.quad([[a0+.012,1.36,c+.09],[a0+.012,1.36,c-.09],[a0+.012,1.62,c-.09],[a0+.012,1.62,c+.09]],0xe4dfd7);word(b,'emblem_card',[a0+.016,1.545,c+.028],[0,-1],.042,0xa51d2b)}
 // 「水」は第2室の出口扉の真向かい。IMG_8767 の扉越しの位置から a≈15.2、解説札は a≈15.75。
 for(let i=0;i<5;i++)word(b,'mizu',[15.43,1.42,back[3]-.008-i*.006],[-1,0],.56,i<4?0x2c2825:0x1e1b19)
 b.quad([[15.84,1.36,back[3]-.012],[15.66,1.36,back[3]-.012],[15.66,1.62,back[3]-.012],[15.84,1.62,back[3]-.012]],0xe4dfd7);word(b,'emblem_card',[15.778,1.545,back[3]-.016],[-1,0],.042,0xa51d2b)
 // 通路突き当たりの点検扉と誘導灯
 b.box(13.02,1.16,back[2]+.012,.86,2.06,.012,0xc9c1b6);for(const a of [12.58,13.46])b.box(a,1.17,back[2]+.02,.006,2.1,.004,0x847d74);b.box(13.02,2.22,back[2]+.02,.88,.006,.004,0x847d74);b.box(13.36,1.13,back[2]+.045,.02,.13,.05,0x9a9a9d,{kind:K.gloss})
 b.box(13.02,2.62,back[2]+.05,.34,.2,.05,0xd9d9d9);b.box(13.02,2.62,back[2]+.078,.3,.16,.004,[.24,.92,.55],{raw:true,kind:K.glow})
 // 順路札。左矢印＝喫茶の列、直進＝出口。QRは内容を写し取れないため枠だけにとどめる。
 const [sa,sc]=signStand
 b.rod([sa,Y,sc],[sa,1.02,sc],.012,0x9b9da0,{kind:K.gloss});b.lathe(sa,Y,sc,[[.14,0],[.14,.012],[.02,.02]],0x8d8f93,{n:18,kind:K.gloss})
 b.box(sa,1.18,sc,.012,.33,.46,0x3b3b3e);b.quad([[sa+.010,1.03,sc+.22],[sa+.010,1.03,sc-.22],[sa+.010,1.33,sc-.22],[sa+.010,1.33,sc+.22]],0xf0eeea,{raw:true,tone:()=>[.86,.84,.8]})
 const sign=(name,z,y,h,c)=>word(b,name,[sa+.015,y,sc+z],[0,-1],h,c)
 sign('left',.165,1.225,.078,[.86,.42,.22]);sign('up',-.06,1.225,.078,[.36,.68,.42])
 sign('cafe_ja',.205,1.17,.034,0x222226);sign('cafe',.15,1.13,.036,0x222226);sign('menu',.185,1.07,.032,0x222226)
 sign('exit_ja',-.05,1.145,.062,0x222226);sign('exit',-.065,1.075,.05,0x222226)
 b.box(sa+.0125,1.18,sc,.001,.27,.0015,0x88888c);b.box(sa+.0125,1.085,sc+.045,.001,.055,.055,0xd3cfc9)

 // 白い棚。三列、灯りの入った棚板。扉付きの地袋。
 const s0=-9.88,bay=.86,post=.15,depth=.46,ax=a0
 b.box(ax+depth/2,4.2,s0-1.52,depth,.16,3.12,white)
 for(let i=0;i<=3;i++)b.box(ax+depth/2,2.12,s0-.04-i*(bay+post),depth,4.0,post,white,{seg:.6})
 b.box(ax+depth/2+.01,Y+.42,s0-1.52,depth,.84,3.1,0xcfc8be)
 for(let i=1;i<6;i++)b.box(ax+depth+.012,Y+.42,s0-.12-i*.505,.003,.8,.004,0x8b857c)
 for(let i=0;i<3;i++){
  const m=s0-.04-post/2-bay/2-i*(bay+post)
  b.quad([[ax+.02,Y+.84,m+bay/2],[ax+.02,Y+.84,m-bay/2],[ax+.02,4.12,m-bay/2],[ax+.02,4.12,m+bay/2]],[1,.96,.87],{raw:true,seg:.2,tone:(s,t)=>{const g=.74+.3*Math.pow((t*6.2)%1,2);return [g,g*.95,g*.85]}})
  for(let j=0;j<=6;j++){
   const y=Y+.86+j*.53
   if(j){b.box(ax+depth/2,y-.012,m,depth-.01,.024,bay,0xf0ebe2);b.box(ax+depth-.06,y-.028,m,.02,.007,bay-.06,[1.3,1.16,.92],{raw:true,kind:K.glow})}
   if(j===6)continue
   b.room([.62,.58,.5],[[ax+.42,y+.48,m,.34,.31,.25,null,0]])
   shelfGoods(ax+.2,y,m,bay,i,j)
  }
 }
 function shelfGoods(a,y,c,w,col,row){
  const n=4+Math.floor(random()*2)
  for(let i=0;i<n;i++){
   const z=c+w/2-(i+.5)*w/n
   if(col===0&&row>1&&row<5){b.box(a-.08,y+span(.12,.16),z,.018,span(.24,.32),span(.1,.15),pick([0xa9713c,0xc08a4f,0x8d5a2c]),{roll:.16,kind:K.cloth})}
   else if(col===2&&row<5)random()<.5?standing(a-.06,y+.15,z,.13,'silver'):teapot(a,y,z,.075,0xb9bcc0)
   else if(row===5||random()<.24)standing(a-.05,y+.16,z,.145,pick(['plate1','plate2','plate3','silver']))
   else if(random()<.3)b.quad([[a-.07,y+.02,z+.09],[a-.07,y+.02,z-.09],[a-.11,y+.24,z-.09],[a-.11,y+.24,z+.09]],[1,1,1],{art:pick(['plate1','plate2','plate3']),kind:K.art})
   else pick([vase,bowl,tagine])(a,y,z,span(.05,.08),pick([0xe8dfce,0x2d5a92,0xb33a27,0xd9b87a,0x2f7d6a]))
  }
 }
 function standing(a,y,c,r,name){b.plate(a,y,c,r,name,{turn:Math.PI/2,pitch:-.18,n:20,rings:1})}
 function band(list){return j=>list[j%list.length]&&[(list[j%list.length]>>16)/255,((list[j%list.length]>>8)&255)/255,(list[j%list.length]&255)/255]}
 function bowl(a,y,c,r,col=0xe8dfce,o={}){b.lathe(a,y,c,[[r*.45,0],[r*.5,r*.06],[r*.84,r*.36],[r,r*.72],[r*.95,r*.72],[r*.7,r*.3],[0,r*.14]],col,{n:14,kind:K.gloss,band:o.wood?null:band([col,col,pick([0x23508e,0xa42e24,0x1f6f63]),0xf0e8da,0xf0e8da,col,col]),...o})}
 function vase(a,y,c,r,col){b.lathe(a,y,c,[[r*.6,0],[r,r*.7],[r*.9,r*1.4],[r*.4,r*2],[r*.52,r*2.5],[r*.44,r*2.5]],col,{n:12,kind:K.gloss,band:band([col,0xefe6d6,col,0xefe6d6,col])})}
 function tagine(a,y,c,r,col){b.lathe(a,y,c,[[r*.7,0],[r,r*.28],[r*1.04,r*.36],[r*.95,r*.4],[r*.55,r*.95],[r*.2,r*1.5],[r*.24,r*1.62],[0,r*1.72]],col,{n:14,kind:K.gloss,band:band([col,0xefe4d0,0x9d2f26,0xefe4d0,col,0xefe4d0,col])})}
 function teapot(a,y,c,r,col){b.lathe(a,y,c,[[r*.6,0],[r,r*.5],[r*.95,r],[r*.42,r*1.6],[r*.46,r*1.8],[0,r*2.5]],col,{n:12,kind:K.gloss});b.rod([a,y+r*.7,c+r*.8],[a,y+r*1.5,c+r*1.6],r*.12,col,{n:6,kind:K.gloss});for(let i=0;i<5;i++){const s=i/5*Math.PI,t=(i+1)/5*Math.PI;b.rod([a,y+r*(1-.6*Math.cos(s)),c-r*(.8+.55*Math.sin(s))],[a,y+r*(1-.6*Math.cos(t)),c-r*(.8+.55*Math.sin(t))],r*.07,col,{n:5,kind:K.gloss})}}
 function votive(a,y,c,r,col){b.lathe(a,y,c,[[r*.6,0],[r*.98,r*.45],[r,r*.8],[r*.62,r*1.25],[r*.56,r*1.25],[r*.5,r*1.05],[0,r]],col,{n:14,kind:K.gloss,band:band([col,0xd8a93a,col,0xd8a93a,0xefe5cf,0xf2ecdf,0xf2ecdf])})}
 function glass(a,y,c,r,col){b.lathe(a,y,c,[[r*.7,0],[r*.62,r*1.2],[r*.92,r*3],[r*.88,r*3],[r*.5,r*.4]],col,{n:10,kind:K.gloss,band:band([col,0xd9b04a,0xb8c3cb,0xb8c3cb,col])})}
 function bottle(a,y,c,r,col){b.lathe(a,y,c,[[r,0],[r,r*4],[r*.4,r*5],[r*.4,r*6],[0,r*6]],col,{n:8,kind:K.gloss})}

 // 売り台と布、立て掛けた真鍮盆、並んだ品。
 b.room([.42,.39,.34],lights)
 const [m0,m1,n0,n1]=[15.06,16.02,-12.68,-9.82],mt=Y+.9
 b.box((m0+m1)/2,Y+.45,(n0+n1)/2,m1-m0,.9,n1-n0,0xe3ddd3,{seg:.4})
 for(const [name,p,q,lo] of [['kilim1',-10.86,-11.36,.2],['kilim2',-11.62,-12.02,.34],['kilim3',-12.2,-12.6,.3]])b.quad([[m1+.012,Y+lo,p],[m1+.012,Y+lo,q],[m1+.012,mt+.004,q],[m1+.012,mt+.004,p]],[1,1,1],{art:name,kind:K.cloth,seg:.3})
 b.lathe(m1+.12,Y+.29,-10.42,[[.29,0],[.295,.012],[.27,.018]],0x9d8658,{n:30,kind:K.gloss,pitch:Math.PI/2-.26,turn:Math.PI/2});b.plate(m1+.135,Y+.292,-10.42,.272,'silver',{n:30,rings:2,turn:Math.PI/2,pitch:-.26})
 for(const c of [-11.42,-11.54]){b.rod([m1+.05,Y,c],[m1+.1,Y+.5,c-.05],.014,0x5a3620);b.rod([m1+.1,Y,c-.05],[m1+.05,Y+.5,c],.014,0x5a3620)}
 for(let k=0;k<17;k++)for(let j=0;j<6;j++)for(const half of k<8?[0]:[0,.5]){
  const i=k,c=n1-.12-(k+half)*.166+span(-.015,.015),a=m1-.085-j*.158+span(-.015,.015)
  if(i<4){ // 銀細工：黒い台と指輪・腕輪
   if(j%2===0){b.box(a,mt+.018,c,.13,.036,.13,0x14131a);for(let k=0;k<4;k++)b.lathe(a-.04+(k%2)*.08,mt+.038,c-.035+(k>>1)*.07,[[.011,0],[.014,.006],[.011,.012],[.007,.006]],0xc2c4c7,{n:8,kind:K.gloss})}
   else if(i%2)b.lathe(a,mt,c,[[.03,0],[.022,.05],[.032,.1],[0,.12]],0x17161b,{n:8})
  }else if(i<8)j%2?bowl(a,mt,c,span(.08,.12),pick([0xa9713c,0xbd8748]),{wood:true}):votive(a,mt,c,span(.034,.044),pick([0xa52a22,0x1f4a8f,0x1d6d57,0xd9932b,0x5b2a68]))
  else if(i<11){pick([votive,glass,vase])(a,mt,c,span(.03,.042),pick([0xa52a22,0x1f4a8f,0x1d6d57,0xd9932b,0x2c8aa8]))}
  else if(i<15){if(half&&j%2)continue;const r=span(.062,.085);for(let k=0;k<(j%2?4:2);k++)bowl(a,mt+k*.028,c,r,pick([0xefe6d6,0xe9ded0,0x2f5f9d]))}
  else j%2&&!half?tagine(a,mt,c,.075,pick([0xefe6d6,0x2f5f9d,0xb33a27])):bottle(a,mt,c,.017,pick([0x2b1c12,0xd8c58a,0x31562f]))
 }
 standing(m0+.18,mt+.17,-11.9,.17,'plate2');standing(m0+.18,mt+.15,-12.3,.15,'plate1')
 // 細工職人の台。真鍮の皿と器を並べた赤い織布。
 const [g0,g1,h0,h1]=[14.24,15.98,-13.5,-12.86],gt=Y+.78
 b.box((g0+g1)/2,Y+.76,(h0+h1)/2,g1-g0-.02,.03,h1-h0-.02,0x4a1518)
 for(const [S,E] of [[[g0,h0],[g1,h0]].reverse(),[[g1,h0],[g1,h1]].reverse(),[[g0,h1],[g1,h1]],[[g0,h0],[g0,h1]]])b.quad([[S[0],Y+.12,S[1]],[E[0],Y+.12,E[1]],[E[0],gt,E[1]],[S[0],gt,S[1]]],[1,1,1],{art:'kilim2',kind:K.cloth,seg:.3})
 b.quad([[g0,gt+.001,h1],[g1,gt+.001,h1],[g1,gt+.001,h0],[g0,gt+.001,h0]],0x5a1a1e,{kind:K.cloth,mark:.5})
 for(let i=0;i<20;i++){const a=g0+.12+(i%10)*.167,c=h0+.14+Math.floor(i/10)*.28+span(-.03,.03);i%4===3?teapot(a,gt,c,.05,0xc79a3f):b.lathe(a,gt+.002,c,[[0,.004],[span(.05,.085),.006],[.09,.016],[.088,.02]],pick([0xc79a3f,0xb98b34,0xd4ab55]),{n:16,kind:K.gloss})}
 // 書。IMG_8812 で見える筆画をなぞった立体文字。画面の外に切れる上段は縦画の延長だけ。目立たない白い扉。
 for(let i=0;i<4;i++)word(b,'water_ar',[15.62,2.95,c1-.012-i*.009],[-1,0],1.49,i<3?0x14110f:0x241e1a)
 for(const a of [13.02,13.86])b.box(a,1.17,c1-.006,.006,2.1,.004,0x8e877d);b.box(13.44,2.22,c1-.006,.846,.006,.004,0x8e877d);b.box(13.04,1.9,c1-.008,.016,.09,.008,0x55524e)
}
