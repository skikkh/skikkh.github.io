// P37 の展示物。会期写真の正面・斜めの両方で輪郭を合わせ、寸法は既知の実物寸法と校正した什器から決める。
import {add,sub,cross,unit,mix} from './hall-p37-build.js'
import {F,plan,cushions,tables,tone} from './hall-p37-plan.js'
const steel=0x40362f,gold=0x8f7044,leather=0x43201a,lacquer=0x17171b,cord=0x24242c,orange=0xc8551f,oak=0xb07a4b,black=0x141416,cream=0xe6d6b4,plinthWood=0xe9c1b0
// 材質番号は hall-p37-material.js と共有する
const K={wood:5,print:6,lamp:7,metal:8,armour:9,cloth:10,stone:12,cut:15,black:14,relief:22,plain:0,flat:19,outWood:16,out:17,shadow:18,glassy:23}
export function lamp(b,u,y,v,nu,nv,below=true,w=.115){
 // 木製の充電式ブラケット灯。版面の上は下向き、下端の物は上向き。
 const r=[nv,0,-nu],s=below?1:-1,o=[u+nu*.045,y,v+nv*.045]
 b.slab(o,r.map(x=>x*w),[0,.026,0],[nu*.04,0,nv*.04],oak,K.wood)
 for(const e of [-1,1])b.tube([add(add(o,r,e*w),[0,-.026,0]),add(add(o,r,e*w),[0,.026,0])],.0398,oak,K.wood,10)
 b.lathe([u+nu*.012,y+s*.018,v+nv*.012],[[.052,0],[.048,.02],[.03,.036],[0,.04]].map(([a,h])=>[a,h*s]),oak,K.wood,14)
 b.slab(add(o,[0,-s*.0275,0]),r.map(x=>x*w*.93),[0,.0015,0],[nu*.024,0,nv*.024],0xffe2b0,K.lamp)
}
export function boardOn(b,key,u,y,v,nu,nv,w,h,part){
 // 厚さ5mmの発泡板。right は見る人の右。
 const r=[nv*w/2,0,-nu*w/2],o=[u+nu*.012,y,v+nv*.012]
 b.slab([u+nu*.006,y,v+nv*.006],r,[0,h/2,0],[nu*.0055,0,nv*.0055],0xdedbe0,K.plain)
 b.print(o,r,[0,h/2,0],key,0,K.print,part)
}
export function armourCase(b,g){
 const u0=-.16,u1=1.85,v0=-5.09,v1=-4.33,top=2.11,base=.34,w=.038
 b.box(u0,u1,F,base,v0,v1,black,K.black)
 b.box(u0+.28,u1-.28,F+.08,F+.19,v1,v1+.004,0x08080a,K.black)
 b.box(u0,u1,top-.045,top,v0,v1,0x1b1b1e,K.black)
 for(const u of [u0,(u0+u1)/2-w/2+.02,u1-w])for(const v of [v0,v1-w])b.box(u,u+w,base,top-.04,v,v+w,black,K.black)
 for(const v of [v0,v1-w])b.box(u0,u1,base,base+.022,v,v+w,black,K.black)
 for(const u of [u0,u1-w])b.box(u,u+w,base,base+.022,v0,v1,black,K.black)
 const y0=base+.02,y1=top-.045
 g.quad([u0+w,y0,v1-.012],[u1-w,y0,v1-.012],[u1-w,y1,v1-.012],[u0+w,y1,v1-.012],0xb7c9c4,13)
 for(const u of [u0+.012,u1-.012])g.quad([u,y0,v0+w],[u,y0,v1-w],[u,y1,v1-w],[u,y1,v0+w],0xb7c9c4,13)
 for(const u of [u0+w,(u0+u1)/2+.04])for(let y=y0+.3;y<y1;y+=.45)b.rod([u-.012,y,v1],[u-.012,y,v1+.003],.006,0x4c4c50,K.metal,6)
 knight(b,.33,base,-4.74);samurai(b,1.33,base,-4.76);flag(b)
}
function flag(b){
 const u0=.92,u1=1.44,y0=1.29,y1=2.02,v=-5.02
 b.sheet((t,s)=>[mix(u0,u1,s),mix(y0,y1,t),v+.006*Math.sin(s*9+t*3)*(1-t)],8,12,0xb9171c,K.cloth)
 b.rod([u0-.05,y1+.012,v],[u1+.03,y1+.012,v],.009,black,K.black)
 for(let i=0;i<6;i++){const y=y1-.02-i*.135;b.box(u0-.045,u0+.004,y-.016,y+.016,v-.004,v+.004,black,K.cloth)}
 for(let i=0;i<4;i++){const u=u0+.06+i*.135;b.box(u-.014,u+.014,y1-.01,y1+.022,v-.004,v+.004,black,K.cloth)}
 // 三つ柏紋に近い三弁。写真の白い弁と赤い芯線の配置。
 const c=[1.19,1.73],disc=(x,y,r,col,z)=>{const n=28;for(let i=0;i<n;i++){const a=i/n*6.2832,e=(i+1)/n*6.2832;b.tri([x,y,v+z],[x+Math.cos(a)*r,y+Math.sin(a)*r,v+z],[x+Math.cos(e)*r,y+Math.sin(e)*r,v+z],col,K.cloth)}}
 for(let i=0;i<3;i++){
  const a=Math.PI/2+i*2.0944,x=c[0]+Math.cos(a)*.088,y=c[1]+Math.sin(a)*.088
  for(const s of [-.032,.032])disc(x-Math.sin(a)*s,y+Math.cos(a)*s,.062,0xe9e6e2,.012)
  disc(c[0]+Math.cos(a)*.055,c[1]+Math.sin(a)*.055,.05,0xe9e6e2,.0125)
 }
 disc(...c,.024,0xb9171c,.014);disc(...c,.018,0xe9e6e2,.0145)
 for(let i=0;i<3;i++){const a=Math.PI/2+i*2.0944,p=[Math.cos(a),Math.sin(a)];b.bar([c[0]+p[0]*.026,c[1]+p[1]*.026,v+.014],[c[0]+p[0]*.075,c[1]+p[1]*.075,v+.014],.006,.002,0xb9171c,K.cloth)}
}
function knight(b,u,base,v){
 // 八角の飾り台
 const h=.19,at=(r,y)=>Array.from({length:9},(_,i)=>{const a=(i+.5)*Math.PI/4;return [u+Math.cos(a)*r,y,v+Math.sin(a)*r]})
 for(const [r0,y0,r1,y1] of [[.36,0,.36,.05],[.345,.05,.345,h-.03],[.365,h-.03,.365,h]]){const p=at(r0,base+y0),q=at(r1,base+y1);for(let i=0;i<8;i++)b.quad(p[i],p[i+1],q[i+1],q[i],0x5e2417,K.wood)}
 const lid=at(.365,base+h);for(let i=0;i<8;i++)b.tri([u,base+h,v],lid[i+1],lid[i],0x6a2a1b,K.wood)
 const y=base+h,s=1.5
 const Y=t=>y+t*s,sec=(du,t,dv,a,c)=>[u+du,Y(t),v+dv,a,c]
 // 靴は茶革、腿は大きく膨らむ板札、胴は中央の稜線。
 for(const [x,f]of [[-.115,.075],[.105,-.03]]){
  b.sheet((t,q)=>{const a=q*6.2832,k=Math.sin(Math.min(1,t*1.35)*1.571),r=.04+.012*Math.cos(t*2.2);return [u+x+Math.sin(a)*r*.98,y+.012+Math.max(0,Math.cos(a))*.055*k+.004,v+f-.07+t*.23+.01*Math.cos(a)]},8,14,leather,K.armour,true)
  b.tube([[u+x,Y(.02),v+f],[u+x*.98,Y(.11),v+f-.012],[u+x*.94,Y(.2),v+f-.01],[u+x*.9,Y(.285),v+f]],t=>.036+.024*Math.sin(t*2.4),leather,K.armour,14)
  b.plates([sec(x*.95,.255,f,.066,.07),sec(x*.98,.33,f*.9,.082,.092),sec(x,.42,f*.6,.108,.118),sec(x*.95,.5,f*.3,.116,.122),sec(x*.86,.565,0,.105,.115)],11,steel,K.armour,{n:26,flare:.024,edge:gold})
  for(const g of [-.55,0,.55])b.tube([.27,.36,.46,.55].map((t,i)=>{const r=[.074,.1,.122,.112][i],a=1.571+g;return [u+x*[.96,.99,.97,.87][i]+Math.cos(a)*r,Y(t),v+f*[1,.8,.45,.05][i]+Math.sin(a)*r]}),.0036,gold,21,5)
 }
 b.plates([sec(0,.545,0,.19,.135),sec(0,.575,0,.165,.125),sec(0,.6,0,.128,.105)],3,steel,K.armour,{n:32,flare:.05,edge:gold})
 b.sheet((t,q)=>{const a=q*6.2832,e=t<.55?mix(.122,.166,t/.55):mix(.166,.118,(t-.55)/.45),z=Math.sin(a),peak=Math.pow(Math.max(0,z),7)*.026;return [u+Math.cos(a)*e,Y(mix(.6,.8,t)),v+z*(e*.74)+peak]},14,40,steel,K.armour,true)
 for(const g of [-.075,-.04,0,.04,.075])b.tube([.605,.66,.72,.775].map((t,i)=>{const k=[1,1.15,1.28,1.12][i];return [u+g*k,Y(t),v+Math.sqrt(Math.max(0,1-(g*k/.17)**2))*[.092,.106,.121,.101][i]+(g?.006:.024)]}),.003,gold,21,5)
 b.lathe([u,Y(.79),v],[[.115,0],[.098,.028],[.072,.05],[.07,.075]],steel,K.armour,28)
 b.lathe([u,Y(.8),v],[[.114,0],[.116,.006]],gold,21,28)
 // 肩当て、左右で異なる手先。
 for(const g of [-1,1]){
  const S=[u+g*.165,Y(.755),v],E=[u+g*(g<0?.235:.225),Y(.625),v+(g<0?.02:.05)],H=[u+g*(g<0?.262:.215),Y(g<0?.52:.545),v+(g<0?.09:.11)]
  b.ball([u+g*.145,Y(.765),v],[.066,.068,.082],steel,K.armour,8,18)
  b.lathe([u+g*.096,Y(.735),v+.08],[[.046,0],[.044,.004]],gold,21,18)
  for(let i=0;i<5;i++){const t=i/5,p=S.map((x,j)=>mix(x,E[j],t)),q=S.map((x,j)=>mix(x,E[j],t+.23));b.tube([p,q],r=>mix(.064-.012*t,.06-.013*t,r),i%2?steel:0x453a33,K.armour,14)}
  b.ball(E,[.052,.05,.055],steel,K.armour,7,14);b.lathe([E[0]+g*.012,E[1]-.024,E[2]+.046],[[.034,0],[.03,.014]],gold,21,14)
  b.tube([E,H],t=>mix(.047,.036,t),steel,K.armour,14);b.tube([add(E,sub(H,E),.92),H],.0385,gold,21,14)
  if(g<0){b.tube([H,add(H,[-.02,-.05,.02])],t=>mix(.043,.062,t),steel,K.armour,14);b.ball(add(H,[-.012,-.085,.035]),[.036,.05,.03],steel,K.armour,6,10);for(let i=0;i<4;i++)b.rod(add(H,[-.036+i*.017,-.1,.045]),add(H,[-.03+i*.016,-.155,.05]),.0095,steel,K.armour,6)}
 }
 // 閉鎖兜：面頬の細い縦孔、中央の稜。
 const hy=Y(.905)
 b.ball([u,hy,v],[.084,.108,.106],steel,K.armour,14,26)
 b.sheet((t,q)=>{const a=mix(.35,2.79,q),r=.089+.014*Math.sin(q*3.1416);return [u+Math.cos(a)*r,hy+mix(-.075,.012,t),v+Math.sin(a)*(r+.018)+.012*Math.sin(q*3.1416)]},5,20,steel,K.armour)
 for(let i=-5;i<=5;i++){const a=1.571+i*.12,r=.1045;b.bar([u+Math.cos(a)*r,hy-.055,v+Math.sin(a)*(r+.026)],[u+Math.cos(a)*r,hy-.012,v+Math.sin(a)*(r+.026)],.0055,.003,0x070707,K.black)}
 b.sheet((t,q)=>{const a=mix(.3,2.84,q),r=.093;return [u+Math.cos(a)*r,hy+.024+t*.012,v+Math.sin(a)*(r+.02+.012*(1-t))]},1,20,0x060606,K.black)
 b.tube(Array.from({length:12},(_,i)=>{const a=-.9+i*.2;return [u,hy+Math.cos(a)*.113,v+Math.sin(a)*.111]}),.0055,gold,21,6)
 // 透明な支えで前に立つ細身の剣
 const ru=u+.265,rv=v+.265,ry=base+.03
 b.box(ru-.008,ru+.008,ry+.03,Y(.49),rv-.003,rv+.003,0x9b9da2,K.metal)
 b.rod([ru,Y(.49),rv],[ru,Y(.565),rv],.0125,0x5c5046,K.metal,8);b.ball([ru,Y(.58),rv],[.017,.021,.017],0x85817b,K.metal,6,10)
 b.rod([ru-.115,Y(.492),rv],[ru+.115,Y(.492),rv],.0045,0x9a9792,K.metal,6)
 for(const [r,t,k]of [[.056,.478,1],[.046,.505,-1],[.062,.52,1]])b.tube(Array.from({length:15},(_,i)=>{const a=i/14*5;return [ru+Math.cos(a)*r*k,Y(t)+Math.sin(a*1.3)*.022,rv+Math.sin(a)*r*.8]}),.0038,0x8f8c88,K.metal,5)
 b.box(ru-.022,ru+.022,base+.01,ry+.04,rv-.018,rv+.018,0xcfd6d4,K.metal)
}
function samurai(b,u,base,v){
 // 黒い具足櫃の上に胴を据え、佩楯を両側へ広げ、前に臑当を置く。
 b.box(u-.42,u+.42,base,base+.45,v-.29,v+.06,0x111114,K.black)
 b.box(u-.435,u+.435,base+.38,base+.47,v-.305,v+.075,0x18181c,K.black)
 for(const x of [-.32,-.02,.3])b.box(u+x,u+x+.05,base,base+.47,v+.06,v+.078,0x202024,K.black)
 const Y=t=>base+t,sec=(t,a,c,dv=0)=>[u,Y(t),v+dv,a,c]
 b.plates([sec(.52,.158,.12),sec(.62,.166,.128),sec(.74,.172,.13),sec(.86,.15,.115)],8,lacquer,K.armour,{n:28,flare:.028,edge:cord})
 // 草摺：前と左右に下がる札
 for(const [x,dv,w,h]of [[0,.15,.12,.3],[-.13,.13,.1,.27],[.13,.13,.1,.27]])for(let i=0;i<5;i++){
  const y=Y(.5-i*h/5);b.bar([u+x-w/2-i*.006,y,v+dv+i*.012],[u+x+w/2+i*.006,y,v+dv+i*.012],h/5+.012,.014,i%2?0x1b1b20:lacquer,K.armour)
  for(let q=0;q<6;q++)b.box(u+x-w/2+q*w/5-.003,u+x-w/2+q*w/5+.003,y-.024,y+.03,v+dv+i*.012+.008,v+dv+i*.012+.0105,cord,K.cloth)
 }
 // 佩楯の茶布と、左右へ折れて垂れる黒い札
 for(const g of [-1,1]){
  b.sheet((t,s)=>[u+g*mix(.12,.4,s),Y(mix(.49,.25,t)-.03*s),v+mix(.09,.17,t)+.015*Math.sin(s*7)],5,9,0x5b3f29,K.cloth)
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){const x=mix(.12,.41,(j+.5)/7),y=.27-i*.036-.03*(j/7);b.box(u+g*x-.018,u+g*x+.018,Y(y-.016),Y(y+.016),v+.17+i*.004,v+.179+i*.004,j%2?0x1f1f24:lacquer,K.armour)}
 }
 for(const g of [-1,1]){
  const S=[u+g*.175,Y(.885),v+.005],E=[u+g*.235,Y(.71),v+.03],H=[u+g*.2,Y(.51),v+.13]
  for(let i=0;i<6;i++){const t=i/6,p=add(S,sub(E,S),t*1.05);b.slab(add(p,[g*.018,-.01,.004]),[0,0,.078],[g*.004,.02,0],[.007,0,0],i%2?0x1c1c21:lacquer,K.armour)}
  b.tube([S,E,H],t=>mix(.058,.036,t),0x1d1d22,K.cloth,12)
  for(let i=0;i<5;i++)b.bar(add(E,[g*.008,-.02-i*.035,.02+i*.018]),add(E,[g*(-.006),-.02-i*.035-.03,.03+i*.018]),.05,.012,0x3a3a40,K.armour)
  b.ball(add(H,[0,-.02,.012]),[.042,.03,.056],0x1a1a1e,K.armour,6,12);for(let i=0;i<4;i++)b.rod(add(H,[-.024+i*.016,-.03,.045]),add(H,[-.024+i*.016,-.055,.075]),.008,0x232328,K.armour,5)
  // 朱の総角と房
  b.tube(Array.from({length:14},(_,i)=>{const a=i/13*6.283;return [u+g*.108+Math.cos(a)*.019,Y(.895)+Math.sin(a)*.055,v+.13+.006*Math.sin(2*a)]}),.0068,orange,K.cloth,6)
  b.lathe([u+g*.108,Y(.765),v+.136],[[.012,.078],[.019,.066],[.021,.03],[.025,0]],orange,K.cloth,12)
 }
 // 兜・吹返し・金の輪の前立・白い髭
 const hy=1.135
 b.sheet((t,s)=>{const a=s*6.2832,e=Math.cos(t*1.48);return [u+Math.cos(a)*.108*e,Y(hy)+Math.sin(t*1.48)*.098,v+Math.sin(a)*.122*e]},9,30,(t,s)=>Math.floor(s*30)%5?lacquer:0x35302a,K.armour,true)
 for(let i=0;i<4;i++)b.sheet((t,s)=>{const a=mix(-3.6,.46,s),r=.115+i*.021+t*.02;return [u+Math.cos(a)*r,Y(hy-.004-i*.021-t*.018),v+Math.sin(a)*(r+.006)]},1,24,i%2?0x1e1e23:lacquer,K.armour)
 b.sheet((t,s)=>{const a=mix(.3,2.84,s),r=.117+t*.05;return [u+Math.cos(a)*r*.93,Y(hy+.006-t*.022),v+Math.sin(a)*r]},2,18,lacquer,K.armour)
 for(const g of [-1,1])b.sheet((t,s)=>{const a=s*1.7;return [u+g*(.118+.062*Math.sin(a)),Y(hy-.012+.076*t-.012*s),v+.062+.046*Math.cos(a)]},2,7,(t,s)=>s>.86||t>.9?gold:0x25211f,K.armour)
 b.tube(Array.from({length:25},(_,i)=>{const a=i/24*6.2832;return [u+Math.cos(a)*.037,Y(hy+.074)+Math.sin(a)*.037,v+.128-.02*Math.sin(a)]}),.0098,0xd9bd72,21,8)
 b.sheet((t,s)=>{const a=mix(.25,2.89,s);return [u+Math.cos(a)*.074,Y(mix(1.03,1.12,t)),v+Math.sin(a)*(.098+.016*Math.sin(t*3))]},4,14,0x241c1b,K.armour)
 for(let i=0;i<64;i++){const s=(i%16)/15-.5,z=(i/16|0)*.006,l=.25-.17*s*s+.02*Math.sin(i*7.1);b.tube([[u+s*.07,Y(1.075),v+.115+z],[u+s*.1,Y(1.01),v+.142+z],[u+s*.09+.006*Math.sin(i),Y(1.05-l),v+.142+z*.7]],t=>.0036*(1-.6*t),i%5?0xd9d3c4:0xbdb6a5,K.cloth,4)}
 // 櫃の前の臑当
 for(const x of [-.105,.13]){
  const o=[u+x,Y(.02),v+.29]
  b.sheet((t,s)=>{const a=mix(-.15,3.29,s),r=mix(.04,.055,Math.sin(t*2.2));return [o[0]+Math.cos(a)*r,o[1]+t*.27,o[2]+Math.sin(a)*r]},8,14,0x201f22,K.armour)
  b.ball([o[0],o[1]+.285,o[2]+.026],[.05,.05,.036],0x232226,K.armour,7,14)
  for(const t of [.07,.19])b.tube(Array.from({length:12},(_,i)=>{const a=-.15+i*.313;return [o[0]+Math.cos(a)*.058,o[1]+t,o[2]+Math.sin(a)*.058]}),.0085,0x8a7455,K.cloth,6)
 }
 b.sheet((t,s)=>{const a=mix(1.2,2.1,s);return [u+.13+Math.cos(a)*.0545,Y(.05+t*.075),v+.29+Math.sin(a)*.0545]},2,5,0xb78f45,21)
}
// 発泡の岩肌を貼った壁の前に置く三つの台と遺物の複製
export function relics(b,g){
 const top=.87
 for(const [u,w,v,d]of [[2.37,.5,-5.59,.5],[.85,.82,-5.65,.62],[-.49,.5,-5.59,.5]])b.box(u-w/2,u+w/2,F,top,v-d/2,v+d/2,plinthWood,K.wood)
 // キップス：高さ1.05m。角台、刳形、アカンサスの柱。
 const u=2.37,v=-5.59,Y=t=>top+t,stone=0xc3bf93
 const loft=(h0,a0,h1,a1)=>{const p=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const [x,z]=p[i],[X,Z]=p[(i+1)%4];b.quad([u+x*a0,Y(h0),v+z*a0],[u+X*a0,Y(h0),v+Z*a0],[u+X*a1,Y(h1),v+Z*a1],[u+x*a1,Y(h1),v+z*a1],stone,K.stone)}}
 for(const q of [[0,.168,.05,.168],[.05,.168,.056,.158],[.056,.158,.1,.13],[.1,.13,.112,.126],[.112,.126,.295,.124],[.295,.124,.33,.166],[.33,.17,.366,.172]])loft(...q)
 b.quad([u-.172,Y(.366),v-.172],[u+.172,Y(.366),v-.172],[u+.172,Y(.366),v+.172],[u-.172,Y(.366),v+.172],stone,K.stone)
 b.lathe([u,Y(.366),v],[[.07,0],[.092,.012],[.096,.028],[.086,.046],[.074,.052],[.074,.06],[.083,.068],[.075,.078]],stone,K.stone,32)
 const radius=h=>h<.13?mix(.075,.113,Math.sin(Math.min(1,(h-.0)/.13)*1.571)):mix(.113,.081,(h-.13)/.49)
 b.sheet((t,s)=>{const h=t*.606,a=s*6.2832,chip=t>.94?.012*Math.sin(a*3+1)*Math.sin(a*5):0;return [u+Math.cos(a)*radius(h),Y(.444+h+chip),v+Math.sin(a)*radius(h)]},22,40,stone,K.stone,true)
 b.sheet((t,s)=>{const a=s*6.2832;return [u+Math.cos(a)*radius(.606)*(1-t),Y(1.05+(t<1?.012*Math.sin(a*3+1)*Math.sin(a*5):.004)),v+Math.sin(a)*radius(.606)*(1-t)]},3,30,0xc5bd9c,K.stone,true)
 for(let q=0;q<8;q++){
  const major=q%2===0,a0=1.571+q*Math.PI/4,H=major?.335:.37,W=major?.74:.3
  b.sheet((t,s)=>{
   const x=2*s-1,w=W*Math.pow(Math.sin(Math.PI*Math.min(1,.08+t*.92)),.55)*(major?1+.09*Math.cos(t*32):1-.6*t),h=.004+t*H
   const vein=Math.cos((t*7.5-Math.abs(x)*1.5)*6.2832),rise=major?.008+.013*(1-x*x)+.0066*vein*(1-Math.abs(x)*.4)-(Math.abs(x)<.09?.003:0)+.013*Math.pow(t,6):.006+.009*(1-x*x)
   const r=radius(h)+(Math.abs(x)>.97?0:rise),a=a0+x*w
   return [u+Math.cos(a)*r,Y(.446+h),v+Math.sin(a)*r]
  },major?34:16,major?20:8,0xbcb28a,K.stone)
 }
 // 台の正面は v の負側（鑑賞側）。刻字は写した輪郭を溝として使う。
 b.print([u,Y(.204),v-.1245],[-.121,0,0],[0,.0885,0],'mark',stone,K.cut)
 // マジュマの石：後ろへ傾け、透明な台で支える。
 {
  const o=[.85,top+.035,-5.72],tilt=.24,up=[0,Math.cos(tilt),Math.sin(tilt)],n=[0,Math.sin(tilt),-Math.cos(tilt)],w=.31,h=.333
  const m=add(o,up,h);b.slab(m,[w,0,0],up.map(x=>x*h),n.map(x=>x*.042),0x57564a,K.stone)
  b.print(add(m,n,.0428),[-w*.985,0,0],up.map(x=>x*h*.985),'kufic',0x9fd6bb,K.relief)
  g.box(.5,1.2,top+.002,top+.014,-6.0,-5.52,0xc4d3cd,13);g.quad([.56,top+.014,-5.86],[1.14,top+.014,-5.86],[1.14,top+.06,-5.875],[.56,top+.06,-5.875],0xc4d3cd,13)
  for(const x of [.62,1.08])g.quad([x,top+.012,-5.8],[x,top+.012,-5.52],[x,top+.5,-5.56],[x,top+.5,-5.6],0xc4d3cd,13)
 }
 // 新石器時代の座像：頭部の受け穴、胸の前へ寄せた前腕、左へ折った両脚と土台。高さ約23.5cm。z は鑑賞側。
 {
  const x=-.49,z=-5.6
  const oval=(p,c,r,q=0)=>{let a=p[0]-c[0],b=p[1]-c[1],d=p[2]-c[2];if(q){const k=Math.cos(q),e=Math.sin(q);[a,b]=[a*k+b*e,b*k-a*e]}const m=Math.hypot(a/r[0],b/r[1],d/r[2]),n=Math.hypot(a/r[0]**2,b/r[1]**2,d/r[2]**2);return n<1e-6?-Math.min(...r):m*(m-1)/n}
  const limb=(p,a,b,r0,r1)=>{const d=sub(b,a),e=sub(p,a),t=Math.max(0,Math.min(1,(d[0]*e[0]+d[1]*e[1]+d[2]*e[2])/(d[0]**2+d[1]**2+d[2]**2)));return Math.hypot(...sub(e,d.map(v=>v*t)))-mix(r0,r1,t)}
  const join=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*k*.25}
  const shape=(...p)=>{
   let d=oval(p,[-.008,.014,.012],[.116,.031,.096])
   d=join(d,oval(p,[0,.106,-.014],[.126,.058,.072]),.02)
   d=join(d,oval(p,[0,.15,-.004],[.072,.022,.056]),.008)
   d=join(d,oval(p,[0,.193,-.006],[.082,.04,.048]),.009)
   for(const g of [-1,1]){d=join(d,oval(p,[g*.055,.188,-.002],[.041,.044,.042],g*-.35),.014);d=join(d,oval(p,[g*.078,.114,.014],[.051,.052,.068]),.012)}
   d=join(d,limb(p,[-.074,.172,.034],[-.034,.112,.088],.027,.0135),.0035);d=join(d,limb(p,[.07,.172,.034],[.013,.108,.092],.027,.0135),.0035)
   d=join(d,oval(p,[-.05,.08,.066],[.064,.031,.036],.22),.0035);d=join(d,limb(p,[-.094,.064,.076],[-.1,.034,.084],.016,.009),.008)
   d=join(d,oval(p,[.056,.07,.068],[.064,.032,.036],.12),.0035);d=join(d,limb(p,[.012,.054,.09],[-.004,.034,.094],.015,.008),.008)
   for(const [a,b,c,r]of [[0,.232,-.004,.013],[.009,.226,.03,.0065],[.001,.208,.041,.006]])d=Math.max(d,r-Math.hypot(p[0]-a,p[1]-b,p[2]-c))
   return d+.0009*Math.sin(p[0]*173+p[1]*91)*Math.sin(p[1]*157+p[2]*139)
  }
  const from=b.P.length;b.blob([0,0,0],[-.136,-.012,-.1],[.136,.244,.12],.0066,shape,0xad925f,K.stone)
  // 組立用の右手系から、鑑賞者が v の負側に立つ向きへ回す。
  b.about(from,[x,top,z])
 }
}
// 透かし彫刻 MARÌ。壁の内側の円筒へ光源から投影した影も同じ網目から作る。
export function marie(b,shadow){
 const phi=.541,[cu,cv]=plan.c,R=plan.shell+.36,f=[Math.sin(phi),0,Math.cos(phi)],r=[Math.cos(phi),0,-Math.sin(phi)],o=[cu+f[0]*R,F,cv+f[2]*R]
 const at=(x,y,z)=>[o[0]+r[0]*x+f[0]*z,o[1]+y,o[2]+r[2]*x+f[2]*z]
 const iron=0x1c1b1c,light=add(add([o[0],3.02,o[2]],f,1.75),r,-1.0)
 let seed=71
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function cast(p,q){
  // 光源と頂点を結ぶ線を円筒外面へ延長。床に落ちる部分は床面で受ける。
  const wall=t=>{
   const d=sub(t,light),x=light[0]-cu,z=light[2]-cv,A=d[0]*d[0]+d[2]*d[2],B=x*d[0]+z*d[2],C=x*x+z*z-(plan.shell+.006)**2,h=B*B-A*C
   if(h<=0)return null
   const k=(-B-Math.sqrt(h))/A,e=add(light,d,k)
   if(e[1]<F+.006){const g=(F+.006-light[1])/d[1];return [...add(light,d,g),1]}
   return [...e,0]
  }
  const w=[p,q].flat().map(wall)
  if(w.some(x=>!x))return
  if(w.some(x=>x[3]!==w[0][3]))return
  const n=w[0][3]?[0,1,0]:unit([w[0][0]-cu,0,w[0][2]-cv])
  shadow.quad(w[0],w[1],w[2],w[3],w[0][3]?tone.floor:tone.wall,w[0][3]?24:K.shadow,null,n)
 }
 function strip(a,c,n,w,col=iron){
  const s=unit(cross(n,sub(c,a))),e=[add(a,s,w),add(c,s,w),add(c,s,-w),add(a,s,-w)]
  b.quad(...e,col,K.metal,null,n);cast([e[0],e[1]],[e[2],e[3]])
 }
 function net(fn,rows,cols,w=.0049){
  const nodes=[]
  for(let i=0;i<=rows;i++){const l=[];for(let j=0;j<cols;j++){const t=Math.min(1,Math.max(0,(i+(i>0&&i<rows?(rnd()-.5)*.8:0))/rows)),a=(j+(i%2?.5:0)+(rnd()-.5)*.75)/cols*6.2832;l.push([t,a])}nodes.push(l)}
  const normal=(t,a)=>{const p=fn(t,a),x=sub(fn(t,a+.05),p),y=sub(fn(Math.min(1,t+.02),a),fn(Math.max(0,t-.02),a));const n=unit(cross(y,x));return n}
  const edge=(p,q)=>{
   let [t0,a0]=p,[t1,a1]=q;while(a1-a0>3.1416)a1-=6.2832;while(a0-a1>3.1416)a1+=6.2832
   const m=[(t0+t1)/2+(rnd()-.5)*.5/rows,(a0+a1)/2+(rnd()-.5)*1.3/cols],g=w*(.7+.75*rnd())
   const A=fn(t0,a0),B=fn(...m),C=fn(t1,a1);strip(A,B,normal(...m),g);strip(B,C,normal(...m),g)
   // 切り抜き板の角のような短い枝
   if(rnd()<.32){const e=[m[0]+(rnd()-.5)*.95/rows,m[1]+(rnd()-.5)*1.3/cols];strip(B,fn(Math.min(1,Math.max(0,e[0])),e[1]),normal(...m),g*.8)}
  }
  for(let i=0;i<=rows;i++)for(let j=0;j<cols;j++){edge(nodes[i][j],nodes[i][(j+1)%cols]);if(i<rows&&(i+j)%2===0)edge(nodes[i][j],nodes[i+1][j])}
 }
 const body=[[.79,.166,.108,0],[.87,.18,.12,0],[.95,.177,.12,0],[1.03,.15,.105,.004],[1.11,.119,.088,.008],[1.19,.128,.098,.012],[1.27,.146,.122,.016],[1.34,.152,.1,.01],[1.4,.146,.074,0],[1.435,.098,.06,-.006]]
 const pick=(l,t)=>{const x=Math.min(l.length-1.0001,Math.max(0,t*(l.length-1))),i=x|0,k=x-i;return l[i].map((v,j)=>mix(v,l[i+1][j],k*k*(3-2*k)*.35+k*.65))}
 net((t,a)=>{const [y,x,z,d]=pick(body,t),front=Math.max(0,Math.sin(a)),bust=Math.exp(-(((y-1.27)/.052)**2))*Math.exp(-(((Math.abs(Math.cos(a))-.45)/.24)**2))*front*.045;return at(Math.cos(a)*(x+bust*.3),y,d+Math.sin(a)*(z+bust))},23,32)
 for(const g of [-1,1]){
  const leg=[[.82,.082,.09,.086,0],[.7,.08,.083,.083,0],[.58,.074,.072,.071,.004],[.46,.066,.054,.056,.012],[.38,.064,.055,.057,.002],[.28,.06,.048,.05,-.006],[.18,.056,.034,.036,-.004],[.135,.055,.031,.033,0]]
  net((t,a)=>{const [y,x,rx,rz,d]=pick(leg,t);return at(g*x+Math.cos(a)*rx,y,d+Math.sin(a)*rz)},22,15)
  b.lathe(at(g*.055,.1,0),[[.034,0],[.036,.004],[.036,.034],[.034,.038]],0x77787c,K.metal,16);b.rod(at(g*.055,.03,0),at(g*.055,.1,0),.008,iron,K.metal,8)
 }
 const arm=(p,rad,rows)=>{
  const q=t=>{const x=Math.min(p.length-1.0001,t*(p.length-1)),i=x|0;return p[i].map((v,j)=>mix(v,p[i+1][j],x-i))}
  net((t,a)=>{const c=q(t),d=unit(sub(q(Math.min(1,t+.03)),q(Math.max(0,t-.03)))),s=unit(cross(d,[0,0,1])),e=cross(d,s),k=mix(rad[0],rad[1],t);return at(...add(add(c,s,Math.cos(a)*k),e,Math.sin(a)*k))},rows,9,.0056)
  const e=p.at(-1),d=unit(sub(e,p.at(-2)));for(const [k,w,c]of [[0,.034,0x6f7074],[.024,.036,0x8a8b8f]])b.tube([at(...add(e,d,k)),at(...add(e,d,k+.018))],w,c,K.metal,16)
 }
 const hand=[-.345,1.655,.05],wrist=[.3,1.02,.13]
 arm([[-.145,1.385,0],[-.235,1.345,.012],[-.315,1.36,.025],[-.338,1.48,.04],hand],[.05,.034],16)
 arm([[.15,1.385,0],[.205,1.3,.012],[.25,1.205,.04],[.277,1.11,.09],wrist],[.052,.036],15)
 // 頭布の帯。鏡面の薄板で、右手首の下に尖った端がある。
 const band=[[-.35,1.6,.03,0],[-.358,1.72,.08,0],[-.3,1.86,.17,0],[-.17,1.955,.27,0],[0,1.99,.33,0],[.17,1.945,.355,0],[.295,1.83,.375,0],[.36,1.66,.385,.02],[.378,1.44,.395,.09],[.374,1.22,.395,.19],[.36,1.01,.395,.285]]
 const hood=(t,s)=>{const x=Math.min(band.length-1.0001,t*(band.length-1)),i=x|0,k=x-i,p0=band[Math.max(0,i-1)],p1=band[i],p2=band[i+1],p3=band[Math.min(band.length-1,i+2)],c=p1.map((_,j)=>.5*(2*p1[j]+(p2[j]-p0[j])*k+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*k*k+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*k*k*k));return at(c[0]-.05*s*Math.max(0,t-.6),c[1]+s*c[3],-.045+s*c[2])}
 b.sheet(hood,72,8,0xbab7af,K.metal)
 for(let i=0;i<44;i++)for(let j=0;j<4;j++)cast([hood(i/44,j/4),hood((i+1)/44,j/4)],[hood((i+1)/44,(j+1)/4),hood(i/44,(j+1)/4)])
 for(const s of [0,1])b.tube(Array.from({length:73},(_,i)=>hood(i/72,s)),.0022,0xc9c5b8,K.metal,4)
 // 首の輪、黒布、胸元の重ねた細板と肩の羽根形
 b.lathe(at(0,1.415,-.006),[[.074,0],[.064,.02],[.057,.045],[.061,.07],[.054,.088]],0x09090a,K.cloth,24)
 net((t,a)=>at(Math.cos(a)*(.05+.006*t),1.49+.07*t+.012*Math.sin(a),-.006+Math.sin(a)*(.05+.006*t)),2,9,.0045);b.tube(Array.from({length:25},(_,i)=>{const a=i/24*6.2832;return at(Math.cos(a)*.057,1.56+.012*Math.sin(a),-.006+Math.sin(a)*.057)}),.0045,0x4d4d50,K.metal,6)
 for(let i=0;i<11;i++){const t=i/10,w=mix(.052,.011,t),y=mix(1.385,1.225,t);b.slab(at(0,y,.115+.018*Math.sin(t*3)),r.map(x=>x*w),[f[0]*.005,.0052,f[2]*.005],f.map(x=>x*.0025),0x7e7d7c,K.metal)}
 for(const g of [-1,1]){
  b.tube([[.03,1.4,.1],[.09,1.425,.09],[.15,1.44,.06],[.185,1.45,.03]].map(p=>at(g*p[0],p[1],p[2])),t=>.011*(1-t)+.003,0x5d5c5c,K.metal,6)
  b.tube([[.045,1.385,.112],[.1,1.395,.095],[.14,1.42,.075]].map(p=>at(g*p[0],p[1],p[2])),.0045,0x5d5c5c,K.metal,6)
  b.tube([[.078,1.33,.118],[.05,1.24,.142],[.027,1.15,.122],[.012,1.06,.124],[.002,.965,.13]].map(p=>at(g*p[0],p[1],p[2])),.0046,0x8d8c89,K.metal,6)
  b.lathe(at(g*.068,1.265,.166),[[.014,0],[.012,.003]],0x55524c,K.metal,12)
 }
 // 黒い鋼の台座二枚
 for(const [x,z,w,d,q]of [[-.1,.02,.13,.17,.28],[.11,-.01,.12,.17,-.2]]){const c=Math.cos(q),s=Math.sin(q);b.slab(at(x,.018,z),r.map((e,i)=>(e*c+f[i]*s)*w),[0,.017,0],f.map((e,i)=>(e*c-r[i]*s)*d),0x161618,K.black)}
 return light
}
export function craftCabinet(b,g){
 const back=plan.pass+.02,front=back+.38,L=-6.14,W=.75,base=F+.055,top=F+1.5,rows=[base,F+.36,F+.71,F+1.1]
 b.box(back,front+.01,F,base,L-2*W-.01,L+.01,black,K.black);b.box(back,front+.01,top,top+.04,L-2*W-.01,L+.01,black,K.black)
 const pane=(a,c,d,e)=>g.quad(a,c,d,e,0xb9d2c6,13)
 for(const v of [L,L-W+.004,L-W-.004,L-2*W])pane([back,base,v],[front,base,v],[front,top,v],[back,top,v])
 for(let i=0;i<2;i++){
  const v0=L-i*W
  for(let j=1;j<4;j++)b.box(front-.022,front-.019,rows[j]-.0035,rows[j]+.0035,v0-W+.012,v0-.012,0x6fa48c,K.plain)
  for(const s of [.004,.5,.996])b.box(front-.002,front+.002,base,top,v0-s*W-.0025,v0-s*W+.0025,0x7fae98,K.plain)
  for(const s of [0,.5])pane([front,base,v0-s*W-.004],[front,base,v0-(s+.5)*W+.004],[front,top,v0-(s+.5)*W+.004],[front,top,v0-s*W-.004])
  for(let j=1;j<4;j++)g.box(back+.01,front-.02,rows[j]-.0035,rows[j]+.0035,v0-W+.012,v0-.012,0xa9cabb,13)
  for(const y of [top-.03,base+.004])b.box(back+.05,back+.085,y,y+.018,v0-.52,v0-.24,0xfff0cf,K.lamp)
  for(const y of [base+.05,top-.04])for(const s of [.02,.98])b.box(front-.012,front+.008,y-.012,y+.012,v0-s*W-.022,v0-s*W+.022,0x9b9ea1,K.metal)
 }
 const item=(o,k,q,fn)=>{const from=b.P.length;fn();b.turn(from,o,k,q)}
 const at=(i,s,row,d=.18)=>[back+d,rows[row]+.004,L-(i+s)*W]
 // 上段：金箔入りの皿と花瓶、箱、卵形の花器、筒箱、冊子、カップ
 {
  const p=at(0,.27,3,.2);p[1]+=.052;item(p,1,0.62,()=>{b.sheet((t,s)=>{const a=s*6.283,q=t*(1+.1*Math.cos(2*a));return [p[0]+Math.sin(a)*q*.1,p[1]+.012+.055*t*t+.014*t*Math.sin(3*a+1),p[2]-Math.cos(a)*q*.165]},8,30,(t,s)=>t>.72?0xd7d5cd:t>.55?0x4a7c70:0x174f45,K.glassy,true)
  })
  const q=at(0,.55,3);b.lathe(q,[[.044,0],[.044,.085],[.048,.087],[.048,.103],[0,.103]],0xd8d0c4,K.plain,20);b.tube([[q[0],q[1]+.104,q[2]-.02],[q[0]+.02,q[1]+.128,q[2]-.008],[q[0],q[1]+.106,q[2]],[q[0]+.018,q[1]+.128,q[2]+.012],[q[0],q[1]+.106,q[2]+.022]],.005,0x25201f,K.cloth,5)
  const r=at(0,.8,3,.17),pr=[[.03,0],[.062,.03],[.071,.075],[.062,.12],[.037,.155],[.026,.185],[.029,.22],[.044,.262]];item(r,1.09,0,()=>{for(let i=0;i<7;i++)b.sheet((t,s)=>{const a=s*6.283,e=mix(pr[i][0],pr[i+1][0],t)*(i===6?1+.14*t*Math.cos(a*6):1);return [r[0]+Math.cos(a)*e,r[1]+mix(pr[i][1],pr[i+1][1],t)+(i===6?.012*t*Math.cos(a*5):0),r[2]+Math.sin(a)*e]},2,28,i<1?0x25352f:i<3?0x4c4124:i===3?0x7c7146:0xdedcd5,K.glassy,true)
  })
  const e=at(1,.17,3,.2);item(e,1.14,0,()=>{b.sheet((t,s)=>{const a=s*6.283,h=t*.3,w=Math.sin(Math.pow(t,.8)*2.75+.32);return [e[0]+Math.cos(a)*.052*w,e[1]+h,e[2]+Math.sin(a)*.112*w]},20,36,(t,s)=>{const x=Math.sin(s*6.283),d=Math.hypot(x-.15,(t-.52)*1.4);return x>.5+.22*Math.sin(t*5)?0xb0682a:d<.2?0x211a18:Math.abs(d-.3)<.09?0xc08b3c:0xb4cfcc},K.glassy,true)
  })
  const c=at(1,.53,3,.19);b.sheet((t,s)=>[c[0]+Math.cos(s*6.283)*.056,c[1]+t*.105,c[2]+Math.sin(s*6.283)*.056],1,24,0xa58c6a,K.wood,true)
  b.lathe(c,[[.057,.092],[.0575,.112],[.05,.113],[.05,.1]],0xb18a45,K.metal,24)
  b.print([back+.09,rows[3]+.1,L-1.73*W],[0,0,-.078],[0,.092,0],'leaflet',0xffffff,K.flat)
  b.print([back+.19+.058,rows[3]+.052,L-1.53*W],[0,0,-.04],[0,.04,0],'weave',0xffffff,K.flat)
  const m=at(1,.8,3,.2);b.lathe(m,[[.062,0],[.066,.006],[.02,.01],[.02,.012],[.031,.013],[.033,.08],[.03,.08],[.029,.02],[0,.02]],0xcfc1a7,K.glassy,22);b.tube(Array.from({length:9},(_,i)=>{const a=-1.4+i*.35;return [m[0],m[1]+.046+Math.sin(a)*.021,m[2]-.031-Math.cos(a)*.021]}),.0042,0xcfc1a7,K.glassy,6)
 }
 // 二段目：三日月形の木鞄、札、銀の兎、耳飾りの札6枚
 {
  const p=at(0,.38,2,.2)
  for(const [R,q,w]of [[.135,0,.0085],[.112,.012,.007]])b.tube(Array.from({length:19},(_,i)=>{const a=3.0+i/18*3.5;return [p[0]+(i-9)*.003,p[1]+.146+Math.sin(a)*R+q,p[2]-Math.cos(a)*R]}),w,0x2b1a14,K.wood,7)
  b.sheet((t,s)=>{const a=mix(3.5,5.9,s),R=mix(.055,.112,t);return [p[0]+.016,p[1]+.16+Math.sin(a)*R,p[2]-Math.cos(a)*R-.01]},4,18,0x4c2e20,K.wood)
  b.sheet((t,s)=>[p[0]+.03,p[1]+.012+t*.105*(1-s*.8),p[2]+.13-s*.17+t*.012],4,10,(t,s)=>(Math.sin(s*31)*Math.sin(t*19)>.32?0xcab694:0x3f221a),K.plain)
  b.slab([p[0]+.05,p[1]+.004,p[2]-.02],[.03,0,.01],[0,.002,0],[-.012,0,.045],0xd9d5d2,K.plain)
  const q=at(0,.71,2,.25);b.slab([q[0],q[1]+.024,q[2]],[-.01,.022,0],[0,0,.052],[.002,.001,0],0xdedbd8,K.plain)
  const r=at(0,.91,2,.23);b.ball([r[0],r[1]+.036,r[2]],[.03,.036,.04],0x9d9588,K.metal,8,14);b.ball([r[0]+.012,r[1]+.079,r[2]+.012],[.02,.021,.025],0x9d9588,K.metal,7,12);for(const s of [-1,1])b.tube([[r[0]+.008,r[1]+.094,r[2]+.006+s*.008],[r[0],r[1]+.132,r[2]+s*.02]],t=>.0085-.005*t,0x9d9588,K.metal,6)
  for(let i=0;i<6;i++){const s=[.12,.27,.41,.55,.71,.89][i],o=at(1,s,2,.17+(i%2)*.02);b.print([o[0],o[1]+.043,o[2]],[0,0,-.041],[-.012,.042,0],'ring',0xffffff,K.flat,[i/6,0,(i+.97)/6,1]);if(i%2===0)b.slab([o[0]+.075,o[1]+.004,o[2]],[.014,.003,0],[0,.001,0],[0,0,.038],i===2?0xd8d4d0:0x1c1a1b,K.plain)}
 }
 // 三段目：六角柄の鞄と房飾り、紐編みの鞄
 {
  const p=at(0,.25,1,.2);item(p,1.45,0,()=>{b.slab([p[0],p[1]+.05,p[2]],[.032,0,0],[-.012,.05,0],[0,0,.07],0x2a231c,K.cloth);b.sheet((t,s)=>[p[0]+.034-.012*t+.006*Math.sin(t*3),p[1]+.03+t*.078,p[2]+.074-s*.148],16,28,(t,s)=>((t*16|0)+(s*28|0))%3?0xa98b4a:0x201a16,K.cloth)
  })
  for(const [s,c]of [[.47,0x1d2342],[.69,0xd6cdbb],[.9,0x121114]]){
   const o=at(0,s,1,.2);item(o,1.42,0,()=>{b.sheet((t,q)=>[o[0]+.07-t*.13,o[1]+.008+.052*t+.005*Math.sin(q*11+t*5),o[2]+.044-q*.088],8,9,c,K.cloth);for(let i=0;i<9;i++)b.rod([o[0]+.07,o[1]+.008,o[2]+.042-i*.0105],[o[0]+.096,o[1]+.003,o[2]+.044-i*.011],.0025,c,K.cloth,4)
   b.slab([o[0]+.035,o[1]+.042,o[2]+.016],[.012,.006,0],[-.002,.003,0],[0,0,.022],0x8c1a22,K.plain)
  })
  }
  for(const [s,c,d]of [[.18,0xb3913e,0x8f826a],[.82,0xb01c24,0x74716e]]){
   const o=at(1,s,1,.2);item(o,s<.5?1.14:1.34,0,()=>{b.sheet((t,q)=>[o[0]-.018+.008*Math.sin(q*3),o[1]+t*.15,o[2]+.066*(1-.12*t)-q*.132*(1-.12*t)],4,6,d,K.cloth)
   for(let i=0;i<7;i++)for(const g of [-1,1])b.tube(Array.from({length:6},(_,j)=>{const t=j/5,x=Math.max(-.075,Math.min(.075,-.075+i*.025+g*(t-.5)*.09));return [o[0]+.004+.01*Math.sin(t*3.1),o[1]+.005+t*.14,o[2]+x]}),.0052,c,K.cloth,5)
   b.tube(Array.from({length:13},(_,i)=>{const a=i/12*3.1416;return [o[0],o[1]+.14+Math.sin(a)*.075,o[2]+Math.cos(a)*.047]}),.0095,c,K.cloth,7)
   b.slab([o[0]+.022,o[1]+.145,o[2]],[0,.017,.006],[.002,0,0],[0,-.006,.018],0x9d1d24,K.plain);b.lathe([o[0]+.026,o[1]+.03,o[2]-(s<.5?.05:-.01)],[[.028,0],[.014,.06],[.007,.075]],0x85714d,K.cloth,10)
  })
  }
  const n=at(1,.5,1,.2);item(n,1.7,0,()=>{for(let i=0;i<6;i++)b.tube(Array.from({length:12},(_,j)=>[n[0]+.012*Math.sin(j*1.9+i),n[1]+.012+i*.011+.004*Math.sin(j*2.4),n[2]+.062-j*.0113]),.0045,0xcfc4ae,K.cloth,5)
 })
  }
 // 下段：小さなタイル12枚、丸箱のカップ、贈答箱と冊子
 for(const [i,s0,o]of [[0,.12,0],[1,.56,6]])for(let j=0;j<2;j++)for(let k=0;k<3;k++){const p=at(i,s0+k*.158,0,.27-j*.118),n=o+j*3+k,x=n%6,y=n/6|0;b.slab([p[0],p[1]+.005,p[2]],[.05,0,0],[0,.005,0],[0,0,.05],0xc9bfb0,K.plain);b.print([p[0],p[1]+.0104,p[2]],[0,0,-.0485],[-.0485,0,0],'tile',0xffffff,K.flat,[x/6,y/2,(x+.97)/6,(y+.95)/2])}
 {
  const p=at(0,.76,0,.21);item(p,1.18,0,()=>{b.sheet((t,s)=>[p[0]+Math.cos(s*6.283)*.075,p[1]+t*.1,p[2]+Math.sin(s*6.283)*.075],1,28,0x9a846a,K.wood,true);b.lathe(p,[[.0755,.09],[.0765,.104],[.07,.104],[.07,.07],[0,.07]],0x1c1718,K.cloth,28);for(const d of [-.026,.026])b.rod([p[0]+.03,p[1]+.092,p[2]+d],[p[0]-.04,p[1]+.092,p[2]+d],.025,0xb29a78,K.glassy,14)
  b.print([p[0]+.0757,p[1]+.045,p[2]],[0,0,-.03],[0,.032,0],'weave',0xffffff,K.flat)
  })
  const q=at(1,.25,0,.21);b.box(q[0]-.05,q[0]+.06,q[1],q[1]+.05,q[2]-.075,q[2]+.075,0x8a6a49,K.wood);b.print([q[0]+.005,q[1]+.0512,q[2]],[0,0,-.07],[-.05,0,0],'weave',0xffffff,K.flat);b.print([back+.07,rows[0]+.115,L-1.2*W],[0,0,-.07],[0,.11,0],'leaflet',0xffffff,K.flat)
 }
 // 棚上の渦巻浮彫の灯。上へ扇状の光を出す。
 for(const s of [.21,.44,.93,1.42,1.78]){const o=[back+.15,top+.04,L-s*W];b.lathe(o,[[.037,0],[.04,.005],[.04,.07],[.034,.071],[.034,.055],[0,.055]],0xb9aca3,K.plain,18);for(let i=0;i<8;i++){const a=i*.7854;b.tube(Array.from({length:7},(_,j)=>{const t=j*.9;return [o[0]+Math.cos(a+Math.cos(t)*.017/.04*(1-j*.1))*.0405,o[1]+.037+Math.sin(t)*.017*(1-j*.1),o[2]+Math.sin(a+Math.cos(t)*.017/.04*(1-j*.1))*.0405]}),.0022,0xd0c4bb,K.plain,4)}}
}
export function lounge(b){
 // 生成りのビーズクッション。縫い目と結び口の皺を一つずつ変える。
 cushions.forEach(([u,v,r],i)=>{
  const q=i*2.1
  const H=.35+.03*Math.sin(q)
  b.sheet((t,s)=>{
   const a=s*6.2832,e=t*Math.PI,up=Math.max(0,t*2-1),k=Math.pow(Math.max(0,Math.sin(e)),t<.5?.42:.62)
   const f=1-Math.abs(Math.sin(a*2.5+q+1.1*up)),g=1-Math.abs(Math.sin(a*4+q*1.7-.8*up)),fold=Math.pow(f,5)*.09+Math.pow(g,7)*.07
   const lean=.10*Math.cos(a+q)*up,R=r*k*(1.02+.05*Math.sin(a*2+q)+lean-(.25+.75*up)*fold*.8)
   return [u+Math.cos(a)*R+.05*r*up*Math.cos(q),F+.008+H*(.5-.5*Math.cos(e))*(1+.09*Math.cos(a-q)*up)-up*fold*.42*Math.sin(e),v+Math.sin(a)*R*.88]
  },26,60,0xd9cbbb,K.cloth,true)
  // 口を畳んだ合わせ目
  b.sheet((t,s)=>{const x=(s-.5)*1.25*r,w=(t-.5)*.055*(1-.6*Math.abs(s*2-1)),c=Math.cos(q),e=Math.sin(q);return [u+c*x-e*w+.02*Math.sin(s*9+q),F+H*(.985-.42*Math.pow(Math.abs(s*2-1),2.4))+.012*Math.cos((t-.5)*3.1),v+(e*x+c*w)*.88]},4,14,0xd3c4b2,K.cloth)
 })
}
export function terraceGoods(b,small){
 const chair=(u,v,q)=>{
  const c=Math.cos(q),s=Math.sin(q),p=(x,y,z)=>[u+c*x-s*z,.06+y,v+s*x+c*z],n=small?4:6
  b.lathe(p(0,.445,0),[[.17,0],[.2,.006],[.2,.024],[.186,.03],[0,.026]],0x1d1d1f,K.out,small?12:18)
  for(const [x,z]of [[-.15,.14],[.15,.14]])b.rod(p(x*1.1,0,z*1.12),p(x,.45,z),.0135,0x1b1b1d,K.out,n)
  for(const [R,h,d]of [[.19,.43,0],[.125,.32,.01]]){const m=small?8:12;b.tube(Array.from({length:m+1},(_,i)=>{const a=i/m*Math.PI;return p(-Math.cos(a)*R,.45+Math.pow(Math.max(0,Math.sin(a)),.62)*h,-.165-Math.sin(a)*.06+d)}),.0125,0x1b1b1d,K.out,n)}
  for(const x of [-.17,.17])b.rod(p(x*1.02,0,-.215),p(x*1.1,.47,-.165),.0135,0x1b1b1d,K.out,n)
  const m=small?8:14;b.tube(Array.from({length:m+1},(_,i)=>{const a=i/m*6.2832;return p(Math.cos(a)*.155,.24,Math.sin(a)*.155)}),.0085,0x1b1b1d,K.out,4)
 }
 for(const [i,[u,v]]of tables.entries()){
  b.box(u-.325,u+.325,.785,.81,v-.325,v+.325,0x2a2a2d,K.out);b.rod([u,.13,v],[u,.785,v],.032,0x202022,K.out,8)
  for(let k=0;k<4;k++){const a=.785+k*1.571;b.tube([[u,.2,v],[u+Math.cos(a)*.13,.13,v+Math.sin(a)*.13],[u+Math.cos(a)*.29,.075,v+Math.sin(a)*.29]],.019,0x202022,K.out,6)}
  // 席番号立て。数字は読める箇所が限られるため入れない。
  b.box(u-.03,u+.03,.812,.868,v-.03,v-.006,0xb98549,K.outWood)
  chair(u+.02*Math.sin(i*3),v+.55,Math.PI+.12*Math.sin(i*5));chair(u-.02,v-.55,.14*Math.sin(i*7+1))
 }
 for(const v of [-6.1,-9.6,-13.0])for(const g of [-1,1]){
  const post=g<0?6.42:11.25,c=g<0?7.92:9.72,y=2.55,h=1.48,cloth=0x3b3c40
  b.rod([post,.06,v],[post,2.86,v],.035,0x57585b,K.out,10);b.rod([post,2.82,v],[c,2.98,v],.026,0x57585b,K.out,8);b.box(post-.05,post+.05,1.2,1.36,v-.05,v+.05,0x3f4043,K.out)
  if(g>0)for(const [x,z]of [[-.24,-.24],[.24,-.24],[-.24,.24],[.24,.24]])b.box(post+x-.22,post+x+.22,.005,.085,v+z-.22,v+z+.22,0x2f3033,K.out)
  const rim=[];for(let i=0;i<8;i++){const a=i*.7854+.3927,x=Math.cos(a),z=Math.sin(a),k=h/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));rim.push([c+x*k*.98,y,v+z*k*.98])}
  const edge=[[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]].map(([x,z])=>[c+x*h,y-(x&&z?.03:0),v+z*h]),tip=[c,2.96,v]
  edge.forEach((p,i)=>{const q=edge[(i+1)%8],m=add(p,sub(tip,p),.55),n=add(q,sub(tip,q),.55);m[1]-=.035;n[1]-=.035;b.quad(p,q,n,m,cloth,K.out);b.tri(m,n,tip,cloth,K.out);b.quad(p,q,[q[0],q[1]-.05,q[2]],[p[0],p[1]-.05,p[2]],cloth,K.out);b.rod([p[0],p[1]-.012,p[2]],[tip[0],tip[1]-.05,tip[2]],.008,0x5a5b5e,K.out,4)})
  b.rod([c,2.4,v],[c,3.02,v],.022,0x57585b,K.out,8)
 }
 // 献立の立て看板。接写では背後に植え込み、左にデッキが写るので、面は壁側（u の負側）を向く。
 {
  const u=9.75,v=-.72,p=[u-.03,.75,v],up=[.13,.6,0],r=[0,0,.4],n=unit(cross(r,up))
  b.slab(p,r,up,n.map(x=>x*.012),0x101012,K.out);b.print(add(p,n,.0135),[0,0,.345],up.map(x=>x*.87),'menu',0xffffff,25)
  b.slab([u+.24,.72,v],r,[-.09,.6,0],[.011,.002,0],0x101012,K.out);for(const s of [-1,1])b.box(u-.2,u+.34,.06,.17,v+s*.4-.02,v+s*.4+.02,0x101012,K.out)
 }
}
