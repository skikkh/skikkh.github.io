// 写真を貼っただけの付属棟と裏方の棟を、寸法つきの素材と窓、戸で作り直す（担当U、U02）。
// 会場の360度実写は協会の公開物、上からの姿は空中写真。どの棟が推定かは各行に書く。
import {reskin,litMaterial,skin,sheet} from './ext-common-u-skin.js'
import {tones} from './ext-u-tones.js'
import {scraps,kinds} from './ext-u-scraps.js'
import {emblemSkin} from './ext-u-emblem.js'
import {dabSkin,keepFaces} from './ext-u-dabs.js'
import {lodabSkin,keepLow} from './ext-u-lodabs.js'
export {keepFaces,keepLow}
import {rowsA} from './ext-u-far-a.js'
import {rowsB} from './ext-u-far-b.js'
import {rowsC} from './ext-u-far-c.js'
import {rowsD} from './ext-u-far-d.js'
import {rowsE,slabs} from './ext-u-far-e.js'
import {rowsF,tonesF} from './ext-u-far-f.js'
import {rowsG} from './ext-u-far-g.js'
import {rowsH} from './ext-u-far-h.js'
import {rowsI} from './ext-u-far-i.js'
import {rowsJ} from './ext-u-far-j.js'
import {rowsK} from './ext-u-far-k.js'
import {rowsM} from './ext-u-far-m.js'
import {rowsL,indiaFar,nullFar,guestFar,strips30,smalls,roof30,eave34,polandWood,thinFrames,moreRaw,malaysiaDucts} from './ext-u-near-l.js'
import {belgiumRoof,belgiumFar} from './ext-u-belgium-roof.js'
import {ukRoofParts} from './ext-u-uk-roof.js'
import {futureRoof} from './ext-u-future-roof.js'
import {singaporeDiscs} from './ext-u-discs.js'
import {globeFar} from './ext-u-globe.js'
import {italyPorch} from './ext-u-porch.js'
const rad=Math.PI/180
const white=[.66,.665,.66],navy=[.055,.061,.076],pale=[.365,.385,.41],sash=[.50,.51,.52],cedar=[.42,.265,.15],foot=[.36,.35,.33]
const win=(l,b,r,t,color=sash,c=2)=>[l,b,r,t,{kind:skin.window,color,c}]
const door=(l,b,r,t,color,c=1)=>[l,b,r,t,{kind:skin.door,color,c}]
const flat=(l,b,r,t,color)=>[l,b,r,t,{kind:skin.paint,color}]
const roof=(color,a,kind=skin.seam)=>({kind,color,a})
const bays=(n,first,step,f)=>Array.from({length:n},(_,i)=>f(first+i*step,i)).flat()

// 棟ごとの表。x,z=中心、a=棟の向き(度)、in=[左右の範囲, 前後の範囲]（棟の座標）。
// 面 s,n,e,w は外から見て左端を0とする座標（l0=左端）。関数なら {d=面の奥行き, area, h=左右の中心, y=高さの中心} で選ぶ。
const straw={kind:skin.plaster,color:[.31,.215,.14],a:.035},trunk={kind:skin.slat,color:[.24,.185,.145],a:.09,b:.86,c:.02}
const box68={kind:skin.wave,color:[.40,.405,.41],a:.3},pent68=({u,v,y})=>y>7.7&&u<-4&&v>10.6&&v<14
// 角を落とした2つの壁（45度の面）
const cut68=({u,v,n})=>Math.abs(u-v-12.2)<.4||Math.abs(u+v-25.7)<.4
const ply={kind:skin.panel,color:[.47,.475,.465],a:.6,b:3.05,c:-.014},drape={kind:skin.wave,color:[.215,.20,.235],a:.19},plain88={kind:skin.panel,color:[.45,.465,.47],a:1.5,b:3,c:.006}
const ribs={kind:skin.slat,color:[.200,.155,.145],a:.20,b:.5,c:.03},rim56=[.09,.092,.10],brown=[.075,.048,.038]
const rib44={kind:skin.wave,color:[.035,.04,.05],a:.1},win44=(l,b,r,t)=>win(l,b,r,t,[.02,.022,.026],2),rib45={kind:skin.wave,color:[.30,.37,.41],a:.1}
const black61={kind:skin.wave,color:[.208,.207,.208],a:.3},shop=(l,b,r,t)=>[l,b,r,t,{kind:skin.glass,color:[.10,.105,.11],a:1.03,b:(t-b)/(t-b>2.95?1:2),c:.05}],pan61=(l,b,r,t)=>[l,b,r,t,{kind:skin.panel,color:[.33,.36,.375],a:.75,b:3,c:.03}]
const wv=(color,a=.15)=>({kind:skin.wave,color,a}),pl=color=>({kind:skin.panel,color,a:1.2,b:2.4,c:.006}),pt=color=>({kind:skin.paint,color})
const post46=pt([.62,.65,.66]),glass46={kind:skin.glass,color:[.20,.26,.285],a:9,b:9,c:.02},hem46=pt([.40,.415,.44])
const stone37={kind:skin.panel,color:[.325,.349,.384],a:3.05,b:.45,c:.008},rim37=[.10,.105,.115]
const tone19={lilac:wv([.52,.40,.58]),pale:wv([.62,.63,.655]),grey:pl([.58,.585,.60]),black:pl([.040,.041,.045]),slate:pl([.26,.29,.32]),blue:wv([.40,.78,1.0]),under:{kind:skin.panel,color:[.84,.81,.79],a:1.8,b:.9,c:.03},green:pl([.10,.29,.17])}
const tone20={yellow:pl([.78,.67,.20]),pale:wv([.80,.85,.97],.076),slate:pl([.21,.25,.29]),blue:wv([.36,.43,.95],.076),steel:pt([.13,.19,.31]),green:pt([.025,.19,.115]),earth:pt([.25,.20,.165]),white:pl([.62,.63,.63]),violet:pt([.17,.12,.26]),black:pt([.028,.028,.032])}
const tone48={white:wv([.56,.56,.55],.2),cyan:wv([.28,.60,.76],.2),black:wv([.030,.030,.032],.2),char:wv([.075,.076,.08],.2),blue:wv([.035,.19,.50],.2),green:pt([.07,.24,.18]),gold:pt([.42,.36,.10]),post:pt([.50,.52,.53])}
const dark50=pl([.060,.054,.046]),pane50=(l,b,r,t)=>[l,b,r,t,{kind:skin.glass,color:[.30,.27,.24],a:1.77,b:3.62,c:.05}]
const part50=({thin,tall,y})=>thin<.3?false:tall<1.6&&y>3.4&&y<5.2?{kind:skin.glass,color:[.22,.21,.20],a:1.77,b:1.2,c:.03}:null
const louver=(l,b,r,t)=>[l,b,r,t,{kind:skin.slat,color:[.34,.35,.355],a:.1,b:.55,c:.05,lie:1}]
// スイス館の球 [X,Y,Z,半径]。元の形の頂点へ当てはめた値。
const balls=[[173.23,4.38,122.68,6.5],[165.73,2.83,127.31,4.89],[184.05,11.63,123.65,4.73],[177.36,2.02,130.87,5.97],[173.45,1.39,136.53,4.27],[167.81,1.08,139.92,3.35]]
const ballOf=c=>{let m=.5,o=null;for(const b of balls){const d=Math.abs(Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])-b[3]);if(d<m){m=d;o=b}}return o}
// 近景の球は既存の部品（helvetia）が縄まで作っているので、離れた時だけ張る。
const eaves82={kind:skin.paint,color:[158/255,113/255,76/255]}
const ball56=({c,P,near})=>{
 const b=!near&&ballOf(c);if(!b)return null
 const w=2*Math.PI*b[3]/16,g=P.map(p=>Math.atan2(p[2]-b[2],p[0]-b[0]))
 for(let i=1;i<3;i++){if(g[i]-g[0]>Math.PI)g[i]-=2*Math.PI;if(g[i]-g[0]<-Math.PI)g[i]+=2*Math.PI}
 return {kind:skin.membrane,color:[.58,.60,.605],a:w,ball:b,uv:P.map((p,i)=>[g[i]*b[3],Math.asin(Math.max(-1,Math.min(1,(p[1]-b[1])/b[3])))*b[3]])}
}
const glass81={kind:skin.glass,color:[.42,.43,.44],a:1.6,b:2.1,c:.05},wave81={kind:skin.slat,color:[.60,.61,.615],a:.17,b:.5,c:.12,lie:1},band81=flat(-1,7.9,46,9.3,[.33,.345,.36])
// 裏方の黒い2階建て。l,b=南と北の壁の左端、x0=最初の窓、low,high=戸になる間の番号、west=妻側の窓
// 北欧5か国の旗。各国が定めた縦横の割り付けを、実測した板（1.017×0.667m、1.2505m間隔）に当てはめる。
const cross59=(k,W,H,vx,vy,w,field,...layers)=>{
 const l=23.781+1.2505*k,b=3.086,sx=1.017/W,sy=.667/H,e=.01,out=[]
 for(const [t,c] of layers.reverse())out.push(flat(l+(vx+t)*sx,b-e,l+(vx+w-t)*sx,b+.667+e,c),flat(l-e,b+(vy+t)*sy,l+1.017+e,b+(vy+w-t)*sy,c))
 return [...out,flat(l-e,b-e,l+1.017+e,b+.667+e,field)]
}
const ink59=pt([.42,.43,.435]),bit59=(y,v)=>y>2.75&&y<4.2&&Math.abs(v)>12?ink59:y>8.6||v<-14?steel59:pt([.058,.050,.046])
const w59=[.60,.61,.61],flags59=[
 ...cross59(0,37,28,12,12,4,[.52,.012,.035],[0,w59]),
 ...cross59(1,18,11,5,4,3,w59,[0,[.004,.055,.24]]),
 ...cross59(2,25,18,7,7,4,[.004,.075,.29],[0,w59],[1,[.55,.015,.03]]),
 ...cross59(3,22,16,6,6,4,[.44,.012,.03],[0,w59],[1,[.004,.022,.12]]),
 ...cross59(4,16,10,5,4,2,[.004,.12,.32],[0,[.76,.50,.008]])]
const black59={kind:skin.wood,color:[.058,.050,.046],a:0,grain:1},lap59={kind:skin.wood,color:[.058,.050,.046],a:.14,lie:1},pav59={kind:skin.wood,color:[.17,.135,.105],a:.19},steel59=pt([.30,.315,.32]),white59=pt([.62,.63,.62])
const wood59={kind:skin.wood,color:[.47,.335,.225],a:0,grain:1},stone60={kind:skin.panel,color:[.70,.65,.625],a:3.03,b:.455,c:.005},fence60={kind:skin.slat,color:[.16,.165,.17],a:.135,b:.62,c:.05},rim60=[.035,.038,.043]
const line88={kind:skin.paint,color:[.60,.61,.60]},night60={kind:skin.panel,color:[.085,.10,.12],a:1.2,b:2.8,c:.006},grey60=[.30,.33,.325]
const blind=(l,b,r,t)=>[l,b,r,t,{kind:skin.slat,color:[.35,.35,.325],a:.05,b:.9,c:.004,lie:1}],void47=(l,b,r,t)=>[l,b,r,t,{kind:skin.glass,color:[.05,.055,.06],a:9,b:9,c:0}],leaf47=(l,b,r,t)=>[l,b,r,t,{kind:skin.panel,color:[.43,.44,.435],a:.89,b:9,c:.008}]
const navyHouse=(o,l,b,x0,n,low,high,west=[])=>{
 const c=[.50,.52,.52],base=flat(-1,-.2,26,.42,foot),wall={kind:skin.panel,color:navy,a:2.33,b:3.05,c:.025}
 return {...o,all:({area})=>area>5?{...wall,rects:[base]}:pt(navy),w:({area,d})=>area>5&&d<0?{...wall,rects:[...west,base]}:pt(navy),
  n:({area})=>area>20?{...wall,o:[b,.42],rects:[base]}:pt(navy),
  s:({d,area,near})=>d>(o.g==='47'?2.6:2)||area<.03?pt(navy):{...wall,o:[l,0],rects:[
   ...n.flatMap(i=>{const x=x0+i*2.35,X=x+1.78,y=o.g==='47'?0:.2,top=high.includes(i)?3.55:4.27
    // 近景は点群から起こした窓枠と戸枠（設備・交通216、222）が壁の前にあるので、枠を描かず中身だけを張る
    return near?[blind(x,top,X,5.4+y/2),...low.includes(i)?[void47(x,1.5+y,X,2.48+y),leaf47(x,.55+y,X,1.5+y)]:[blind(x,1.37+y*.5,X,2.48+y)]]
     :[win(x,top,X,5.4+y/2,c,-2),...low.includes(i)?[win(x,1.5+y,X,2.48+y,c),door(x,.55+y,X,1.5+y,[.56,.57,.565],2)]:[win(x,1.37+y*.5,X,2.48+y,c,-2)]]}),base]},
  up:({y})=>y>5?roof(white,2.33):pt(navy)}
}
const slate25={kind:skin.panel,color:[.22,.238,.258],a:7.4,b:7,c:.004},post25=pt([.22,.25,.265])
const back25=({c,P})=>{const h=78-((c[0]+663.7)*Math.cos(-56.6*rad)+(c[2]+628.7)*Math.sin(-56.6*rad));return h>7&&h<134.95&&P.every(p=>p[1]<10.6)}
const gear25=({c,y,area,n})=>{ // 換気の箱は上半分が羽板。ほかは室外機と、その下の台
 const h=78-((c[0]+663.7)*Math.cos(-56.6*rad)+(c[2]+628.7)*Math.sin(-56.6*rad)),fan=[53.3,73.9,125.2].some(x=>Math.abs(h-x)<1.1)
 if(fan&&y>6&&Math.abs(n[1])<.5)return {kind:skin.slat,color:[.13,.17,.19],a:.09,b:.6,c:.04,lie:1}
 if(y<4.95&&y>4.1)return pt([.15,.19,.21])
 return area>1&&Math.abs(n[1])<.5?{kind:skin.slat,color:[.46,.475,.475],a:.05,b:.85,c:.006,lie:1}:pt([.46,.475,.475])
}
const frost=(l,r,b=1.28,t=3.72)=>[l,b,r,t,{kind:skin.window,color:[.45,.52,.545],c:-4}]
const grid25=l=>[0,1,2,3].flatMap(k=>[0,1,2].map(j=>[l+k*1.06+(k>1?.1:0),.95+j*.95,l+k*1.06+.86+(k>1?.1:0),.95+j*.95+.78,{kind:skin.glass,color:[.15,.20,.23],a:9,b:9,c:0}]))
const win25=[door(5.7,.38,6.6,3,[.38,.46,.49],1),door(19.05,.38,19.95,3,[.08,.10,.115],1),door(25.8,.38,26.7,3,[.38,.46,.49],1),
 ...[[22.1,25.5],[27.5,29.1],[29.4,32.8],[33,36.5],[36.8,40],[40.5,43.75],[44.1,47.5],[47.9,51.1],[51.4,54.8],[55.1,56.75],[64.9,68.2],[68.6,72.1],[72.3,75.6],[76,77.5],[79.6,83],[83.5,86.75],[91.1,94.3],[94.7,96.3],[102.5,105.8],[106.2,109.5],[110,113.4],[113.8,117.1],[117.7,119.3]].map(a=>frost(...a)),...grid25(58.55),...grid25(130.55)]
const table=[
 // 48-1 3階建ての仮設事務棟。近くの公開写真がなく、窓割りは元の写真面から読んだ。蔦の量と葉は推定。
 {g:'48',x:147,z:13,a:-29.5,u:[-7.2,8],v:[-10,7.2],half:[11,11],
  w:({d})=>d<-6?{kind:skin.panel,color:pale,a:2.35,b:3.1,c:.03,o:[1.32,.3],rects:[
   ...[[8.82,7.69],[5.68,4.55]].flatMap(([t,b],k)=>bays(7,1.74,2.35,(x,i)=>k&&i===1?[door(x-.1,3.5,x+1.75,6.05,[.345,.365,.39],2)]:[win(x,b,x+1.65,t,sash,i>3&&i<6?-2:2)])),
   door(1.74,.3,3.4,2.25,[.27,.275,.28],2),door(4,.3,5.9,3.1,[.345,.365,.39],2),door(6.44,.3,8.1,2.25,[.27,.275,.28],2),
   ...bays(4,8.79,2.35,x=>[win(x,1.45,x+1.65,2.55)]),flat(0,0,18,.3,foot)]}
   :stair(d),
  n:({d,area,h})=>h>11.9||d<-9?{kind:skin.panel,color:pale,a:1.9,b:3.1,c:.03,o:[11.95,.3],rects:[
   ...[[8.9,7.7],[5.75,4.55]].flatMap(([t,b])=>[win(12.2,b,13.65,t),win(15.05,b,16.5,t)]),flat(9,0,18,.3,foot)]}
   :area>8?{kind:skin.panel,color:[.47,.49,.515],a:1.2,b:9,c:.012}:stair(d),
  s:({d})=>d>6?{kind:skin.ivy,color:[.50,.50,.47],a:.14,b:.66}:stair(d),
  e:({area})=>area>20?{kind:skin.panel,color:[.47,.49,.515],a:1.2,b:9,c:.012}:stair(0),
  up:({y})=>y>8.5?roof([.60,.62,.62],.5,skin.seam):{kind:skin.paint,color:[.16,.175,.19]},turn:1},
 // 37-2 コモンズCの裏の付属棟。濃い灰色の金属板。戸の位置は、残っている庇と階段から推定。
 // 46-0 電力館の入口。近くは硝子張りに白い柱の部屋（electricity-visit.js）。離れて見る形は写真を貼った箱だったので、同じ柱の位置の硝子へ。膜は power-skin.js が離れて見る形にも張る。
 {g:'46',ven:100,x:352,z:-4,a:27,u:[-18,18],v:[-22,22],half:[18,22],
  s:({near,d,hi})=>near||hi>=4.5?null:d>6?{...glass46,rects:[[9.03,-.1,9.17,4.4,post46],[11.93,-.1,12.07,4.4,post46],[14.43,-.1,14.57,4.4,post46],[16.83,-.1,16.97,4.4,post46],[18.83,-.1,18.97,4.4,post46],[20.73,-.1,20.87,4.4,post46],[22.53,-.1,22.67,4.4,post46],[26.63,-.1,26.77,4.4,post46],[29.43,-.1,29.57,4.4,post46],[32.23,-.1,32.37,4.4,post46]]}:hem46,
  e:({near,d,hi})=>near||hi>=4.5?null:d>11.5?{...glass46,rects:[[11.03,-.1,11.17,4.4,post46],[13.73,-.1,13.87,4.4,post46],[15.63,-.1,15.77,4.4,post46],[17.23,-.1,17.37,4.4,post46],[21.93,-.1,22.07,4.4,post46],[26.43,-.1,26.57,4.4,post46],[30.93,-.1,31.07,4.4,post46]]}:hem46,
  w:({near,d,hi})=>near||hi>=4.5?null:d>-7?{...glass46,rects:[[8.33,-.1,8.47,4.4,post46],[13.73,-.1,13.87,4.4,post46],[18.03,-.1,18.17,4.4,post46],[22.43,-.1,22.57,4.4,post46],[25.93,-.1,26.07,4.4,post46],[28.23,-.1,28.37,4.4,post46],[29.53,-.1,29.67,4.4,post46],[32.83,-.1,32.97,4.4,post46]]}:hem46,n:({near,hi})=>near||hi>=4.5?null:hem46,
  up:({near,hi,y})=>hi>=4.5||near&&hi<3.27?null:hi>3.27?{kind:skin.membrane,color:[.60,.615,.62],a:3}:hem46},
 // 37-1 コモンズC。近くの壁は前からある部品（commons-corners.js）が張り替え済み。離れて見る形の東と南の壁だけ写真が残っていたので、近くと同じ色の板と、元の写真面から読んだ窓と戸へ。
 {g:'37',ven:23,x:-131,z:-86,a:4.75,u:[-30,30],v:[-20,20],half:[30,20],
  s:({near,area,tall})=>near||area<3||tall<2?null:{...stone37,rects:[win(26.2,3.2,32.1,5.6,rim37,3),win(35.3,3.2,41.3,5.6,rim37,3),win(44.7,3.2,50.6,5.6,rim37,3),win(53.8,3.2,56.8,5.6,rim37,2),win(10.2,.1,14.9,3,rim37,3),door(29.7,0,31.4,3.2,rim37),door(53.6,0,55,3.2,rim37)]},
  e:({near,area,tall})=>near||area<3||tall<2?null:{...stone37,rects:[door(9.65,0,12.8,3.6,[.20,.21,.225],2)]}},
 {g:'37',nven:130,x:-131,z:-60,a:4.1,u:[-22.5,22.5],v:[-9.5,9.5],half:[21,9],big:.6,all:({hi})=>hi<1.2?null:{kind:skin.panel,color:[.13,.135,.142],a:.9,b:9,c:.008},
  up:({y})=>y>7?{kind:skin.wave,color:[.72,.735,.74],a:.5}:null,
  s:({hi,y})=>hi<1.2||y>2.8&&y<3.2?null:{kind:skin.panel,color:[.13,.135,.142],a:.9,b:9,c:.008,rects:[door(17.9,.52,19.7,2.65,[.10,.105,.11],2)]}},
 // 52-5 2階建ての黒い仮設棟。窓割りは元の写真面から読んだ。
 navyHouse({g:'52',x:164,z:44,a:-33,u:[-8.95,9.1],v:[-4.7,3],half:[11.5,7.5]},2.8,3.8,5.42,[0,1,2,3,4,5],[3,5],[3,5]),
 // 47-6 同じ造りの2階建て（区域Hの担当の棟。並んで立つので同じ部品で作る）。
 navyHouse({g:'47',x:166,z:53,a:-33,u:[-6.2,7.2],v:[-4,3.8],half:[12,12]},6.13,6.23,6.4,[0,1,2,3,4],[1,3],[1,4],[win(10.47,1.4,12.2,2.5,[.50,.52,.52],-2)]),
 // 52-2 折板屋根の平屋の仮設棟。西と北の柱割り、窓は元の写真面、南と東は同じ造りとした推定。戸の硝子の掲示の字は担当Lが作る。
 {g:'52',x:152,z:55,a:-29.5,u:[-5.3,5.3],v:[-8.5,8.5],half:[11,11],big:1.2,
  w:({d})=>d<-4.2&&d>-4.75?{kind:skin.prefab,color:[.40,.415,.43],a:1.755,b:3.4,c:.55,o:[18.7,0],rects:[
   win(5.33,1.22,6.76,2.36),win(12.5,1.22,13.93,2.36),door(5.23,.2,6.86,2.57,[.40,.405,.41],2),door(12.4,.2,14.03,2.57,[.40,.405,.41],2)]}:null,
  n:({d})=>d>-7.9?{kind:skin.prefab,color:[.40,.415,.43],a:1.84,b:3.4,c:.55,o:[6.39,0],rects:[win(10.2,1.3,11.8,2.44),win(12,1.3,13.68,2.44),win(13.82,1.3,15.5,2.44),
   ...[9,10.85,12.7].map(x=>flat(x,.62,x+.28,.92,[.58,.58,.57]))]}:null,
  s:({d})=>d<7.75?{kind:skin.prefab,color:[.40,.415,.43],a:1.84,b:3.4,c:.55,o:[6.3,0]}:null,
  e:({d})=>d<4.7?{kind:skin.prefab,color:[.40,.415,.43],a:1.755,b:3.4,c:.55,o:[3.3,0]}:null,
  up:({y})=>y>3?{kind:skin.wave,color:white,a:.46}:null,turn:1},
 // 12 東エントランス側の小さな木の箱3つ。近景は既存の部品が杉板で作っているので、離れた時だけ同じ見えにそろえる。
 ...[[286,-71,40.5,[-2.95,2.95],[-1.25,1.25]],[282,-68,56,[-1.8,.7],[-3,3.1]],[286,-67,76,[-.8,1.6],[-3.3,2.7]]].map(([x,z,a,u,v])=>
  ({g:'12',x,z,a,u,v,half:[3.6,3.6],far:1,all:{kind:skin.slat,color:cedar,a:.18,b:.96,c:.01},up:()=>roof([.788,.788,.773],.93)})),
 // 82-0 進歩の広場の丸い棟（クールスポット）。屋根は空中写真の通り、淡い縁と緑がかった硝子の格子。桟の数は空中写真からの読み取りで推定を含む。協会の360度実写855（朝）と869（夕方）。縦格子の壁は近景では既存の部品が作る。
 {g:'82',x:-254.1,z:56.1,a:24.5,u:[-7,7],v:[-7,7],half:[8,8],
  // 軒は明るい木の合板と、5度ごとの垂木（協会の実写866、855、869と、来場者の2025年7月の夜の写真）。色は、館内へ続く同じ垂木の値（event-walls.js の放射梁）にそろえる。
  all:({hi,near,y})=>hi<.62?{kind:skin.concrete,color:foot,a:1.8,b:1.2}:y>3.2?eaves82:near?null:{kind:skin.concrete,color:foot,a:1.8,b:1.2,cut:[.6,{kind:skin.slat,color:[.27,.185,.14],a:.09,b:.62,c:.05}]},
  up:({y,n,P})=>y<2?null:n[1]<0&&P.some(p=>Math.hypot(p[0]+254.086,p[2]-56.14)>4.3)?eaves82:n[1]<0||y<3.2?{kind:skin.slat,color:[.15,.105,.08],a:.30,b:.97,c:.01}:{kind:skin.rosette,color:[.38,.46,.40],a:4.35,b:12,c:1.08,center:16.5}},
 // 73-0、73-1 残念石のトイレの付属。近景は作ってあるので、離れた時の壁と屋根を同じ色と割りにそろえる。
 ...[[-232,80,15,[-2.6,2.6],[-3.6,3.6]],[-226,81,52.5,[-4.6,4.6],[-2.2,6]]].map(([x,z,a,u,v])=>
  ({g:'73',x,z,a,u,v,half:[5,7],far:1,all:{kind:skin.plaster,color:[.43,.44,.455],a:.01,cut:[2.2,{kind:skin.paint,color:[.36,.335,.29]}]},up:({y})=>y<2?null:{kind:skin.slat,color:[.052,.055,.062],a:.2,b:.94,c:.02}})),
 // 81-0 オランダ館。離れた時の波線の外壁と、近い時の波線の奥の硝子、屋根、球。
 {g:'81',x:-275.3,z:32.3,a:-4.5,u:[-21,21],v:[-9,9],half:[22,10],
  s:({near,area,d})=>near?(area>.5&&d>7?glass81:null):{...wave81,rects:[
   ...[[18.6,-.4,23.8,.9],[18.9,.9,23,1.7],[19.2,1.7,22.3,2.5],[19.7,2.5,21.2,3.1],[29,-.4,31.4,1],[29.3,1,31.2,1.8],[29.5,1.8,30.7,2.4]].map(([l,b,r,t])=>flat(l,b,r,t,[.055,.056,.075])),band81]},
  w:({near,area,d})=>near?(area>.5&&d<-19?glass81:null):{...wave81,rects:[flat(9.8,-.4,12,1.7,[.055,.056,.075]),flat(10.2,1.7,11.5,2.3,[.055,.056,.075]),band81]},
  e:({near,area,d})=>near?(area>.5&&d>19?glass81:null):{kind:skin.panel,color:[.44,.455,.475],a:1.2,b:2.4,c:.01,rects:[door(8.4,-.1,9.4,2.4,[.16,.17,.18]),[0,-.4,7.7,7.9,{...wave81}],band81]},
  n:({near,area,d})=>near&&!(area>.5&&d<-7)?null:{kind:skin.panel,color:[.44,.455,.475],a:1.2,b:2.4,c:.01,rects:[[11.3,-.4,33.2,4.5,{kind:skin.panel,color:[.17,.18,.195],a:1.2,b:9,c:.01}],band81]},
  up:({y,n,near,area})=>y>8&&(area>.5||y>9.3)?{kind:skin.panel,color:n[1]<0?[.5,.5,.5]:white,a:1.2,b:2.4,c:.008}:null},
 // 88-11 サテライトスタジオ西。中へ近づくと satellite-west.js が下見板を張る。その手前の距離で見える同じ形に、同じ割りの板を張る。
 {g:'88',x:-215,z:120,a:-22,u:[-11.6,9.4],v:[-10.6,8.8],half:[11,10],
  all:({hi,thin})=>hi<.95?{kind:skin.plaster,color:[.13,.10,.085],a:.02}:thin<.5?{kind:skin.paint,color:[.46,.365,.29]}:{kind:skin.panel,color:[.46,.365,.29],a:2.6,b:.174,c:.007},
  up:({y,n})=>y<2?{kind:skin.plaster,color:[.13,.10,.085],a:.02}:n[1]<0?{kind:skin.slat,color:[.17,.095,.07],a:.3,b:.97,c:.01}:{kind:skin.panel,color:[.12,.12,.125],a:.23,b:2.6,c:.006},turn:1},
 // 61-1 サテライトスタジオ東。土と藁の円い壁、平らな灰色の屋根。協会の360度実写46・47。近づくと satellite-studios.js が中まで作る。
 {g:'61',x:109,z:219,a:-12,u:[-10.6,10.6],v:[-10.6,10.6],half:[12,12],
  s:({area,thin,y})=>y>4.05?pt([.36,.375,.38]):area<1.2||thin<.4?trunk:{...straw,rects:[door(10.28,0,12.7,2.42,[.50,.50,.47],2),win(10.28,2.62,12.7,3.05,sash,2),win(14.4,.9,16.8,2.18,sash,2),[14.85,2.4,16.45,2.9,null]]},
  n:({area,thin,h,y})=>y>4.05?pt([.36,.375,.38]):area<1.2||thin<.4?trunk:h>10.9?{...straw,rects:[door(13.7,0,15.9,2.42,[.50,.50,.47],2),win(13.7,2.62,15.9,3.05,sash,2)]}:null,
  e:({area,thin,h,y})=>y>4.05?pt([.36,.375,.38]):area<1.2||thin<.4?trunk:h<13.06?{...straw,rects:[door(8.66,0,10.96,2.42,[.50,.50,.47],2),win(8.66,2.62,10.96,3.05,sash,2)]}:null,
  w:({area,thin,y})=>y>4.05?pt([.36,.375,.38]):area<1.2||thin<.4?trunk:{...straw,rects:[win(8.34,.93,10.8,2.26,sash,2),win(13.8,.95,16.3,2.1,sash,2),[8.8,2.3,10.4,2.95,null],[14.2,2.3,15.95,2.9,null]]},
  up:({y,n})=>y<3?null:n[1]<0?{kind:skin.slat,color:[.17,.095,.05],a:.3,b:.97,c:.01}:{kind:skin.seam,color:[.57,.585,.59],a:.45}},
 // 68-1 いのちめぐる冒険の白い棟。協会の360度実写863・882。館名の線画は残す。灰色の箱は21件目が作る。
 {g:'68',x:-67,z:90,a:-29,u:[-9.7,2.65],v:[-5.8,4.3],half:[12.5,9.5],
  s:({d})=>d>3?{...ply,o:[.077,0],rects:[louver(3.45,3.7,4.7,4.75)]}:null,
  n:({d,area})=>d<-5&&area>3?ply:null,e:({d,area})=>d>2&&area>3?ply:null,
  w:({d,area})=>d<-9&&area>1?{...ply,rects:[door(11.2,0,13,2.6,[.40,.41,.415],1),louver(9.6,3.8,10.55,4.65)]}:null,
  up:({y,n,area})=>y>5.8&&y<6.3&&n[1]>0&&area>5?roof([.60,.61,.60],.9,skin.panel):null},
 // 25-3 未来の都市の海側（裏）。濃い灰青の金属板の壁、曇り硝子の窓、機器の列。大阪市の空中写真でも、白い膜の屋根の間に濃い溝と機器が見える。
 // 窓、戸、機器の位置と色は元の写真面から。写真は日陰の青みを帯びるので、同じ日陰にある機器の箱が無彩色になる分だけ壁の色も戻した。下の2.6mは手前の屋根の陰に入った写り方なので、同じ壁と窓が続くとした推定。
 {g:'25',pre:1,ven:110,x:-663.7,z:-628.7,a:-56.6,u:[-78,78],v:[-15.6,-6.4],half:[78,15],
  all:i=>back25(i)?gear25(i):null,
  n:i=>!back25(i)?null:i.area<25&&i.d>-14&&!(i.d<-13&&i.tall>3)?gear25(i):{...slate25,rects:i.d<-14?[...win25,[134.9,-1,160,14,null],flat(0,-.1,134.9,.38,[.28,.33,.355])]:[]},
  up:i=>back25(i)&&i.n[1]>0?i.y<4.3&&i.area>8?{kind:skin.panel,color:[.55,.60,.61],a:1.2,b:2.4,c:.004}:gear25(i):null},
 // 25-1・25-3・27-3 団体休憩所西。白い膜の屋根を支える鉄の柱と縁。色は元の写真面から（日なたと日陰の間）。
 ...['25','27'].map(g=>({g,ven:124,x:-745,z:-557,a:-56.6,u:[-165,165],v:[-30,30],half:[165,30],all:({hi,tall,y})=>y>5&&tall<2.4?pt([.62,.63,.63]):post25,up:({area})=>area<3?post25:null})),
 // 68-2 いのちめぐる冒険の本体。灰色の折り目の壁の箱に、打ち放しの立方体を積んだ建物。協会の360度実写219・862・863（どちらも昼）。
 // 箱の壁はここで、立方体（セル）は下の cells で張る。南と西の壁の窓の位置は元の写真面から読んだ。
 {g:'68',x:-90,z:78,a:16,u:[-9.6,13.2],v:[-4,17.6],half:[20,20],
  s:i=>i.d>16.6||pent68(i)?{...box68,rects:[win(17.4,5.7,18.75,6.4),...[[12.9,15.1],[21,22.45],[23.05,24.4]].map(([l,t])=>louver(l,6.1,t,6.35)),louver(24.95,2.05,26.1,3),flat(17.1,2.35,23,2.5,[.55,.555,.55])]}:cut68(i)?box68:null,
  w:i=>i.d<-8.4?{...box68,rects:[win(17.55,4.45,19.1,5.5),win(21.35,4.45,22.2,5.5),win(23.75,4.45,25.25,5.5),win(26.7,4.45,28.3,5.5),win(29.1,4.45,30.65,5.5),
   ...[[17.65,18.4],[21.4,22.15],[23.8,25.2],[26.7,28.15],[29.2,30.65]].map(([l,t])=>louver(l,1.95,t,2.4)),[14,0,40,1.85,{kind:skin.wave,color:[.075,.072,.07],a:.6}]]}:pent68(i)?box68:null,
  e:i=>i.d>12.2||pent68(i)||cut68(i)?box68:null,
  n:i=>i.d<-3.1||pent68(i)||cut68(i)?box68:null,
  up:({y,n})=>n[1]>0&&(y>7.35&&y<7.8||y>9.8&&y<10.3)?{kind:skin.membrane,color:[.60,.615,.615],a:2}:null},
 // 4-4 ポップアップステージ北の楽屋の箱。黒い縦溝の金属板、窓と戸の位置は元の写真面から読んだ。近くの公開写真は無く、色は元の写真面を基準にした。
 {g:'4',nven:122,x:66.4,z:-283.4,a:15,u:[-3.8,3.8],v:[-4.4,4.4],half:[4,4.5],all:rib44,
  n:({area})=>area<.4?rib44:{...rib44,rects:[win44(1.03,1.07,2.69,2.31),win44(2.87,1.07,4.51,2.31),win44(4.67,1.07,6.31,2.31)]},
  e:({area})=>area<.4?rib44:{...rib44,rects:[win44(.78,1.15,2.62,2.33)]},
  w:({area})=>area<.4?rib44:{...rib44,rects:[win44(1.33,1.07,2.87,2.32),win44(4.07,1.07,5.62,2.32),door(6.44,.11,8,1.95,[.03,.033,.04],2)]},
  up:({y,n})=>n[1]>0&&y>2?{kind:skin.seam,color:[.107,.144,.181],a:.45}:null},
 // 4-5 デジタルウォレットパークの箱。淡い水色の縦溝の板、正面は灰色の枠に白い板戸が10列。戸の割りは元の写真面から読んだ。近くの公開写真は無く、色は元の写真面を基準にした。
 {g:'4',nven:6,x:99.5,z:-242,a:10,u:[-9,9],v:[-16,10],half:[8,10],all:({area})=>area>.6?rib45:null,
  // 北の三角の張り出しは、紺の面の上に赤い帯と白い角
  w:({area,d,h})=>h<5.7&&area>1?{...pt([.005,.032,.141]),rects:[flat(-8,3.04,4.15,4.2,[.376,.045,.058]),flat(4.15,3.04,5.8,4.2,[.62,.62,.61])]}:h>6&&h<16?{...rib45,rects:[...[6.7,7.57,8.62,9.43,10.34,11.19,12.09,12.94,13.79,14.57].flatMap(l=>[flat(l,2.21,l+.7,2.9,[.23,.27,.27]),flat(l,.17,l+.7,1.94,[.23,.27,.27])]),flat(6,-.1,15.9,3.2,[.16,.16,.16])]}:null,
  up:({y,n,area,v})=>n[1]>0&&y>2.5&&area>.5?{kind:skin.panel,color:[.44,.46,.45],a:1.2,b:3,c:.006}:null},
 // 88-0 水辺の曲がった平屋。協会の360度実写236・237、上からは空中写真。薄紫を帯びた灰色の波の樹脂の壁と白い戸口。近景は terrace.js が作るので、離れた時だけ張る。
 {g:'88',x:-45,z:167,a:0,far:1,u:[-6.2,6.2],v:[-8.6,8.6],half:[6,8],
  all:({thin})=>thin<.3?line88:drape,
  s:({thin})=>thin<.3?line88:{...drape,rects:[[5.95,-.2,7.5,4,plain88]]},
  e:({thin})=>thin<.3?line88:{...drape,rects:[[12.7,1.15,13.75,2.3,null],[12.4,-.2,15.1,4,plain88]]},
  w:({thin})=>thin<.3?line88:{...drape,rects:[[4.3,1.35,4.72,2.45,null],[3.5,-.2,4.75,4,plain88]]},
  up:({y,n})=>y>2?{kind:skin.membrane,color:n[1]>0?[.60,.615,.62]:[.42,.43,.44],a:1.5}:null},
 // 60-1 88-0と対の、曲がった平屋（同じ波の膜の壁）。戸口の位置は写真面から読んだ。案内の絵の所だけ元の面を残す。
 {g:'60',x:-39,z:169,a:0,far:1,u:[-6.4,6.4],v:[-7,7],half:[8,8],
  all:({thin})=>thin<.3?line88:drape,
  s:({thin})=>thin<.3?line88:{...drape,rects:[[3.3,-.2,4.05,4,night60]]},
  n:({thin})=>thin<.3?line88:{...drape,rects:[door(8.7,0,9.12,2.12,grey60),[4.1,-.2,5.22,4,plain88],[8.22,-.2,10.18,4,plain88],[11.33,-.2,12.7,4,night60]]},
  w:({thin})=>thin<.3?line88:{...drape,rects:[door(3.35,0,4,2.12,grey60),[2.72,-.2,5.6,4,plain88],[12.45,1.4,12.75,1.75,null],door(10.48,0,11.16,2.12,grey60),door(12.24,0,12.96,2.12,grey60),[9.95,-.2,13.22,4,night60]]},
  up:({y,n})=>y>1.8?{kind:skin.membrane,color:n[1]>0?[.60,.615,.62]:[.42,.43,.44],a:1.5}:null},
 // 56-1 スイス館。黒い棟の壁割り、窓、戸は元の写真面から読んだ。館名は残す。球は面の折れ目を消し、膜の継ぎ目を入れる。
 {g:'56',x:177,z:126,a:-42,u:[-18,13],v:[-12.2,14],half:[18,19],
  e:({d,near,area})=>d>12?{...ribs,rects:[
    ...[[13.9,12.4],[10.65,8.9],[6.9,4.95]].flatMap(([t,b])=>[10.1,13.35,16.3].map(x=>win(x,b,x+1.58,t,rim56)).concat([win(19.05,b,19.9,t,rim56,1)])),
    win(28,12.7,29.1,13.9,rim56,1),win(27.5,8.9,29.1,10.65,rim56),win(14.1,1,15.7,2.77,rim56),
    door(10.1,0,11.55,2.2,brown,2),door(16.3,0,17.8,2.2,brown,2),door(18.95,0,20.05,2.2,brown),door(22.2,0,23.2,1.45,brown),door(27.5,0,29,2.2,brown,2)]}:ball56,
  w:({d})=>d>5.8?{...ribs,rects:[[7.6,9,9.65,15,null]]}:ball56,
  n:({d,area})=>d<-11.4&&area>.8?{...ribs,rects:[win(5.9,1.04,6.9,2.6,rim56,1),win(10,1.04,10.95,2.6,rim56,1)]}:ball56,
  s:({d,area})=>d>9.6&&area>20?ribs:ball56,
  up:({n,y,area,c})=>y>14.2&&!ballOf(c)?{kind:skin.seam,color:[.42,.44,.45],a:.45}:ball56},
 // 61-0 ウォータープラザ東の店。近景の硝子と店先は既存の部品が元の面を抜いて作るので、残った黒い波板の壁と屋根、軒がここで張り替わる。壁の絵の看板は ext-h-market-mural.js が輪郭から描く。
 {g:'61',x:156,z:230,a:-34,u:[-31.6,21],v:[-21,20.6],half:[29,25],
  n:({thin})=>thin<.35?pt([.042,.044,.047]):{...black61,rects:[shop(11,0,49.5,3),shop(11,4.2,49.5,7.1)]},
  s:({thin})=>thin<.35?pt([.042,.044,.047]):{...black61,rects:[pan61(-1,0,15.9,2.3),shop(-1,4.2,15.9,7.1)]},
  e:({thin})=>thin<.35?pt([.042,.044,.047]):{...black61,rects:[shop(30.8,4.2,38,7.1),shop(11,0,38.2,3)]},
  w:({thin})=>thin<.35?pt([.042,.044,.047]):{...black61,rects:[shop(11.9,4.2,44.5,7.1),shop(7.2,0,23.6,3),pan61(23.6,0,44.5,2.4)]},
  // 屋根は明るい灰色の折板。空中写真とリングの上の実写（724番）の2つで確かめた。近景は既存の屋根の板が3cm上にあるので、その上へ出す。
  up:({y,n,near})=>y>8.5&&n[1]>0?{kind:skin.wave,color:[.52,.555,.58],a:.5,lift:near?.045:0}:y>.3&&y<9.5?{kind:skin.wave,color:n[1]>0?[.150,.146,.147]:[.06,.06,.062],a:.2}:null},
 // 14-0 フィリピン館。近景の編み壁は既存の部品のまま。離れた時の編み壁は、1.3mの枠に分けた編み材の色で描く（枠の寸法は推定）。奥の倉庫形の棟の壁と屋根だけを張る。近くの写真は無く、壁の板割りは推定。
 {g:'14',x:190,z:-65,a:-12.5,u:[-21,21],v:[-17,17],half:[22,18],
  all:({area,near,d})=>!near?{kind:skin.panel,color:[.52,.42,.30],a:1.3,b:1.3,c:.03}:area>12?{kind:skin.membrane,color:[.60,.575,.545],a:3}:null,
  up:({y,n,area,near})=>y>9&&n[1]>0&&area>(near?12:3)?{kind:skin.membrane,color:[.60,.61,.605],a:2.5}:!near&&y>3?{kind:skin.panel,color:[.52,.42,.30],a:1.3,b:1.3,c:.03}:null},
 // 37-0 EARTH TABLE（アース・テーブル）の平屋。店側の柱割りは写真面から読んだ。裏の機械の箱は同じ位置に立体で置く（形は推定）。
 {g:'37',x:-62,z:-68,a:-18,u:[-12,12],v:[-23,23],half:[26,30],
  all:({thin})=>thin<.35?{kind:skin.paint,color:[.065,.072,.08]}:{kind:skin.wave,color:[.13,.15,.165],a:.2},
  e:({thin,d,y})=>thin<.35?{kind:skin.paint,color:y<3.1?[.41,.385,.35]:[.065,.072,.08]}:{kind:skin.wave,color:[.13,.15,.165],a:.2,rects:[
    ...bays(24,7.9,1.83,(x,i)=>[i%6===3?door(x,.02,x+1.78,2.95,[.30,.31,.32],2):shop(x,.02,x+1.78,2.95)])]},
  w:({thin})=>thin<.35?{kind:skin.paint,color:[.065,.072,.08]}:{kind:skin.wave,color:[.13,.15,.165],a:.2,rects:[17.6,29,37.5,46].map(x=>door(x,0,x+.95,2.1,[.17,.185,.20]))},
  up:({y,n})=>y<2?null:n[1]<0?{kind:skin.panel,color:[.055,.056,.058],a:.2,b:3.6,c:.004}:y<3.6?{kind:skin.paint,color:[.11,.12,.13]}:{kind:skin.seam,color:[.13,.165,.198],a:.45},
  extra:[[-9.15,-10.9],[-9.15,-3.8],[-9.15,2.8],[-9.15,4.1],[-9.15,5.4],[-9.15,10.7]].map(([u,v])=>[u,.12,v,.42,1.95,.55])},
 // 50-0 EARTH TABLEの2階建て。柱と梁は元の立体のまま、硝子に写り込んでいた木の写真を外す。
 {g:'50',x:-31,z:-18,a:-12,u:[-7.5,7.5],v:[-12.2,12.2],half:[14,14],
  s:g=>part50(g)??{...dark50,rects:[pane50(9.4,-.2,16.7,7.6)]},n:g=>part50(g)??{...dark50,rects:[pane50(11.3,-.2,18.75,8.6)]},
  e:g=>part50(g)??{...dark50,rects:[pane50(8.6,-.2,21.3,7.6)]},w:g=>part50(g)??{kind:skin.panel,color:[.145,.108,.088],a:1.8,b:9,c:.006},
  up:({y,n,thin})=>thin<.3?null:n[1]<0?{kind:skin.slat,color:[.24,.17,.115],a:.12,b:.95,c:.008}:y>7?{kind:skin.seam,color:[.60,.615,.62],a:.45}:{kind:skin.slat,color:[.19,.15,.12],a:.14,b:.96,c:.008}},
 // 19、20、48 静けさの森の東の、色つきの小さな棟。協会の360度実写182（朝）で、薄紫と白の折板、青い透ける板を確かめた。20と48は色だけ写真面から読んだ。
 {g:'19',tone:tone19,x:76,z:-61,a:20,u:[-24,24],v:[-24,24],half:[24,24]},
 {g:'20',tone:tone20,x:61,z:-50,a:64,u:[-14,14],v:[-14,14],half:[14,14]},
 {g:'48',tone:tone48,x:64,z:-39,a:24,u:[-18,18],v:[-18,18],half:[18,18]},
 // 60-5 水辺の休憩所の平屋（虹の壁画の棟）。協会の360度実写52と、壁画を描いた会社の発表写真（2025年）。壁は灰みの茶の細かい割石柄で、横の継ぎ目は45.5cm。壁画と自動販売機は印刷された絵なので残す。
 {g:'60',near:1,x:-21.39,z:185.7,a:28.3,u:[-6.2,6.2],v:[-6.2,6.2],half:[7,7],
  all:({y,area,thin})=>area<.25||thin<.2?pt([.05,.053,.058]):y>5.6?stone60:y<1.75?fence60:stone60,
  s:({d,y,area,thin})=>area<.05||thin<.12?pt([.05,.053,.058]):d>5.2&&y<1.75?fence60:{...stone60,rects:[...[[2.6,4.25],[4.35,6.05],[6.2,7.8],[7.95,9.6],[9.75,11.4]].map(([a,b],i)=>win(a,4.32,b,5.53,rim60,i===1?2:1)),louver(6.15,1.23,7.85,2.1)]},
  n:({d,area})=>d<-5.2&&area<4&&area>1&&d>-6?stone60:{...stone60,rects:[flat(4.78,0,4.88,5.65,[.03,.032,.036]),flat(9.12,0,9.22,5.65,[.03,.032,.036])]},
  e:({d,y,area,thin})=>area<.05||thin<.12?pt([.05,.053,.058]):d<3?pt([.05,.053,.058]):{...stone60,rects:[[5.2,-.1,11.75,5.62,null],win(2.6,4.3,4.3,5.5,rim60),win(2.57,1.2,4.33,2.42,rim60),door(2.57,.3,4.33,1.2,[.05,.055,.06],2)]},
  w:({area,thin})=>area<.05||thin<.12?pt([.05,.053,.058]):{...stone60,rects:[win(7.9,4.3,9.6,5.52,rim60)]},
  up:({y,n,area})=>y>6&&n[1]>0?{kind:skin.wave,color:[.52,.565,.59],a:.5}:pt([.05,.053,.058])},
 // 59-0 バーレーン館。木組みの1本ずつに写真が貼られていた。木目のある材へ。協会の360度実写27、28、25。
 {g:'59',near:1,ven:71,x:105,z:163,a:0,u:[-20,20],v:[-21,21],half:[20,21],
  all:wood59,up:({y,n,area})=>y<.6?null:area>1&&y>11&&n[1]>.9?{kind:skin.membrane,color:[.52,.535,.54],a:1.2}:wood59},
 // 59-2 北欧館。黒い羽目板と柱形。正面の横桟、館名、国旗、店先は前からある部品と元の形のまま。協会の360度実写37、49。屋根の板割りは空からの写真面から読んだ。
 {g:'59',near:1,ven:73,x:66,z:173,a:16.57,u:[-14,14],v:[-18.5,21],half:[21,21],
  s:({d,h,y,area,thin,n})=>d>10&&d<14.7&&h>9.9&&h<31.3?(y<2.712?pt([.036,.038,.041]):h>23.7&&h<30&&y>3.08&&y<3.76&&area>.3&&area<.37?{...pt([.04,.04,.04]),rects:flags59}:h<19&&y<4.25&&area<.1&&!(n[2]>.95&&n[0]<-.27&&n[0]>-.3)?ink59:thin<.8&&area>.5?black59:null):d<-15.6?steel59:d<-14.6&&area<.2?bit59(y,-15):y>8.8&&d<-8&&area>1?(d<-11.4?pav59:white59):thin<.8?black59:lap59,
  n:({d,h,y,area,thin})=>d<-15.7?steel59:d<-14.6?area<.25?(y>2.8&&y<4.2&&h<19?ink59:steel59):{...lap59,rects:[win(14,4.05,15.25,5.2,rim60),win(15.45,4.05,16.7,5.2,rim60),flat(22.75,4.1,24.55,6.3,[.05,.055,.065]),flat(21,.2,23.15,1.9,[.12,.07,.06]),flat(20.05,.2,23.85,2.05,[.55,.52,.49])]}
   :d<-13.2&&y<2.7?pt([.12,.07,.06]):d<-12&&y<2.7?pt([.03,.03,.035]):y>8.7&&d<-14?pt([.09,.085,.09]):y>8.7&&d<-10.4&&area>1?(d<-10.8?pav59:white59):thin<.8?black59:lap59,
  e:({v,y,d,area,thin})=>v<-15.5?steel59:area<.03?bit59(y,v):thin<.75?black59:y>9&&v<-8&&Math.abs(d)<9.5?pav59:lap59,
  w:({v,y,d,area,thin})=>v<-15.5?steel59:area<.03?bit59(y,v):thin<.75?black59:y>9&&v<-8&&Math.abs(d)<9.5?pav59:lap59,
  up:({y,n,v,area,thin})=>y<.3?{kind:skin.concrete,color:[.33,.33,.325],a:3,b:3}:y<.8?pt(black59.color):n[1]<0?(v<-15.5?steel59:area<.03?bit59(y,v):pt([.045,.04,.037])):y<8.5?(v<-13?steel59:area<.05?bit59(y,v):black59)
   :y<9.6?{kind:skin.wood,color:[.29,.245,.205],a:.14}:v<-3.9?{kind:skin.seam,color:[.21,.24,.27],a:.45}:thin<.5?{...black59,color:[.13,.122,.115]}:n[1]>.97?{kind:skin.seam,color:[.52,.565,.585],a:.9}:{kind:skin.wood,color:[.075,.067,.062],a:.14}}
]
// 外階段: 波板の手すり壁と白い柱、床は濃い鋼板。
function stair(){return ({area,span})=>span<.4?{kind:skin.paint,color:[.70,.71,.70]}:{kind:skin.wave,color:[.40,.405,.41],a:.12}}

Object.assign(tones,tonesF)
table.push(...rowsA,...rowsB,...rowsC,...rowsD,...rowsE,...rowsF,...rowsG,...rowsH,...rowsI,...rowsJ,...rowsK,...rowsL,...rowsM)
function dress(meshes,light,g,tag){
 const rows=table.map((b,i)=>[b,i]).filter(([b])=>b.g===g)
 if(rows.length)for(const m of meshes){
  const label=m.userData.label||m.name||''
  if(!/^[23]-|^フィリピン館の遠景の編み壁$/.test(label))continue
  const near=label[0]==='3',paints=tones[label+'|'+g]
  for(const [b,i] of rows){
   if(m.getObjectByName('U02 '+i+' '+label+tag))continue
   if(b.near&&!near)continue // 離れて見る形は区域Gの ext-g-farwalls.js が作る
   if(b.far&&near&&!meshes.exteriorOnly)continue
   const own=b.tone&&paints&&paints[0]*3===m.geometry.index.count?new Map():null
   if(b.tone&&!own)continue
   if(own)for(let k=0,at=0;k<paints[2].length;k+=3){at+=paints[2][k];for(let e=0;e<=paints[2][k+1];e++)own.set(at++,paints[1][paints[2][k+2]]);at--}
   const c=Math.cos(b.a*rad),s=Math.sin(b.a*rad)
   reskin(m,light,'U02 '+i+' '+label+tag,({P,n,area,i:t,venue})=>{
    if(b.ven!==undefined&&venue!==b.ven||near&&b.nven!==undefined&&venue!==b.nven)return null
    if(own){let s=b.tone[own.get(t)]
     // 休憩所3の薄紫。竣工写真と会期中の写真の2つに合わせて淡く
     if(g==='19')b.tone.lilac.color=[.76,.71,.96],b.tone.lilac.a=.076
     // 展望台の床裏は淡い灰色の網。暗い写真の色分けで黒に入っていた
     if(g==='19'&&s===b.tone.black&&n[1]<-.9&&P[0][1]>7&&P[0][1]<8.4&&P[0][0]>67&&P[0][0]<87&&P[0][2]>-77&&P[0][2]<-62)s=b.tone.under
     // 床を支える大梁も白い鉄。同じ理由で黒に入っていた
     if(g==='19'&&[b.tone.black,b.tone.slate,b.tone.grey].includes(s)&&P.every(p=>p[1]>6.2&&p[1]<8.6&&p[0]>66&&p[0]<88&&p[2]>-78&&p[2]<-60)&&Math.max(...P.map(p=>p[1]))-Math.min(...P.map(p=>p[1]))<1.6)s=b.tone.under
     // 高床の棟（20-1）。北の壁は左端の幅1.13mだけ水色の帯で、右に窓。元の三角形の境で斜めに塗り分かれていた。黄色い面にも窓
     if(g==='20'&&P.every(p=>p[1]>3.9)){
      const along=(o,e,r)=>({...r,uv:P.map(p=>[(p[0]-o[0])*e[0]+(p[2]-o[1])*e[1],p[1]])})
      if(n[2]<-.85&&n[0]<-.38)return along([62.5,-55.6],[-.90,.43],{...b.tone.pale,rects:[[-.2,4.5,1.13,9.4,b.tone.blue],win(4.4,6.15,5.9,7,[.60,.62,.65],2)]})
      if(s===b.tone.yellow&&n[0]>.85&&n[2]>.4)return along([65,-50.4],[-.44,.90],{...s,rects:[win(.85,5.95,1.74,6.8,[.70,.71,.72],2)]})}
     // 救護所の西の壁は、離れて見る形だけ黒と灰色だった。近い形と同じ、上は薄紫、下は銀色へ
     if(g==='19'&&label[0]==='2'&&n[0]<-.6&&P.every(p=>p[0]>72&&p[0]<81&&p[2]>-66&&p[2]<-54))s=(P[0][1]+P[1][1]+P[2][1])/3>3.3?b.tone.lilac:b.tone.pale
     // 売店の折れ屋根の裏と下がり壁は、表と同じ灰白の波板。写真の陰の色分けで黒に入っていた
     if(g==='48'&&s===b.tone.char&&(n[1]<-.45&&P[0][1]>2||P.some(p=>p[2]<-44)))s=b.tone.white
     // 救護所の棟は四角い板張りでなく縦の波板。色は前のまま
     if(g==='19'&&(s===b.tone.grey||s===b.tone.slate)&&P.every(p=>p[0]>73&&p[0]<87&&p[2]>-64&&p[2]<-49))s=wv(s.color)
     return s?{...s,frame:Math.abs(n[1])>.45?{type:'plan',angle:b.a*rad}:{type:'wall'}}:null}
    const q=P.map(p=>[(p[0]-b.x)*c+(p[2]-b.z)*s,p[1],-(p[0]-b.x)*s+(p[2]-b.z)*c])
    if(q.some(p=>p[0]<b.u[0]||p[0]>b.u[1]||p[2]<b.v[0]||p[2]>b.v[1]))return null
    const up=Math.abs(n[1])>.45,nu=n[0]*c+n[2]*s,nw=-n[0]*s+n[2]*c
    const f=up?'up':Math.abs(nw)>Math.abs(nu)?(nw>0?'s':'n'):nu>0?'e':'w'
    const hw=b.half
    const h=q.map(p=>f==='s'?p[0]+hw[0]:f==='n'?hw[0]-p[0]:f==='e'?hw[1]-p[2]:p[2]+hw[1])
    const ys=q.map(p=>p[1]),y=(ys[0]+ys[1]+ys[2])/3
    const span=Math.max(...h)-Math.min(...h)
    const hi=Math.max(...ys)
    let r=b[f]??(up?null:b.all)
    if(b.big&&area<b.big&&!up)return null
    const info={v:(q[0][2]+q[1][2]+q[2][2])/3,u:(q[0][0]+q[1][0]+q[2][0])/3,d:f==='s'||f==='n'?q[0][2]:q[0][0],area,h:(h[0]+h[1]+h[2])/3,y,hi,span,tall:hi-Math.min(...ys),thin:2*area/Math.max(...P.map((a,k)=>Math.hypot(...a.map((v,j)=>v-P[(k+1)%3][j])))),n,near,c:P[0].map((v,k)=>(v+P[1][k]+P[2][k])/3),P}
    for(let k=0;k<3&&typeof r==='function';k++)r=r(info)
    if(!r)return null
    if(r.ball)return r
    if(r.grain){ // 材の長い向きへ木目を流す。三角形の斜辺は対角線なので、2番目に長い辺を使う
     const E=[0,1,2].map(k=>{const v=P[(k+1)%3].map((x,j)=>x-P[k][j]);return [Math.hypot(...v),v]}).sort((x,y)=>y[0]-x[0])[1],e=E[1].map(x=>x/(E[0]||1))
     if(e[1]<0||e[1]===0&&e[0]<0)for(let k=0;k<3;k++)e[k]*=-1
     const w=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
     return {...r,uv:P.map(p=>[dot(p,w),dot(p,e)])}
    }
    if(up&&r.center!=null){const C=Math.cos(r.center*rad),S=Math.sin(r.center*rad);return {...r,uv:q.map(p=>[p[0]*C+p[2]*S,p[2]*C-p[0]*S])}}
    if(up)return {...r,frame:{type:'plan',angle:(b.a+(b.turn?90:0))*rad}}
    const o=r.o||[0,0]
    return {...r,rects:r.rects?.map(([l,bb,rr,t,k])=>[l-o[0],bb-o[1],rr-o[0],t-o[1],k]),uv:h.map((x,k)=>[x-o[0],ys[k]-o[1]])}
   },b.lit&&m.geometry.attributes.venue?litMaterial(light):undefined) // lit: 館の夜の照明を受ける（U15で足した所）
   // このあと ext-future-city.js が同じ三角形を白い膜の形へ移す。重ねた面は残す。
   if(b.pre){const o=m.getObjectByName('U02 '+i+' '+label+tag);if(o)o.onBeforeRender=()=>{}}
   if(b.slabs&&m.getObjectByName('U02 '+i+' '+label+tag)&&!m.getObjectByName('U05 屋上の箱 '+i)){const k=sheet();slabs(k,(u,y,v)=>[b.x+u*c-v*s,y,b.z+u*s+v*c],b.slabs);m.add(k.mesh(light,'U05 屋上の箱 '+i))}
   if(b.extra&&m.getObjectByName('U02 '+i+' '+label+tag)&&!m.getObjectByName('U02 機械の箱 '+i)){
    const k=sheet(),at=(u,y,v)=>[b.x+u*c-v*s,y,b.z+u*s+v*c]
    for(const [u,y0,v,du,y1,dv] of b.extra){
     const f=(a,b1,q,w,h,spec)=>k.quad(at(...a),at(...b1),at(...q),at(...w),[0,0],[h[0],0],[h[0],h[1]],[0,h[1]],spec)
     const side={kind:skin.panel,color:[.43,.43,.405],a:.62,b:1.2,c:.004},grille={kind:skin.slat,color:[.27,.27,.26],a:.045,b:.45,c:.03}
     f([u-du,y0,v-dv],[u-du,y0,v+dv],[u-du,y1,v+dv],[u-du,y1,v-dv],[2*dv,y1-y0],grille)
     f([u+du,y0,v+dv],[u+du,y0,v-dv],[u+du,y1,v-dv],[u+du,y1,v+dv],[2*dv,y1-y0],side)
     f([u-du,y0,v+dv],[u+du,y0,v+dv],[u+du,y1,v+dv],[u-du,y1,v+dv],[2*du,y1-y0],side)
     f([u+du,y0,v-dv],[u-du,y0,v-dv],[u-du,y1,v-dv],[u+du,y1,v-dv],[2*du,y1-y0],side)
     f([u-du,y1,v+dv],[u+du,y1,v+dv],[u+du,y1,v-dv],[u-du,y1,v-dv],[2*du,2*dv],side)
    }
    const mesh=k.mesh(light,'U02 機械の箱 '+i);m.add(mesh)
   }
  }
 }
}
// 行の規則に当たらない小さな部材（手すり、斜路、軒の縁、庇、階段、樋）。種類は tools/scrap.py が三角形ごとに決める。
const scrap={white:[.62,.63,.63],pale:[.40,.41,.415],grey:[.235,.24,.245],dark:[.10,.104,.11],black:[.036,.038,.042],wood:[.33,.235,.16],brown:[.15,.105,.078],sand:[.52,.46,.38],green:[.03,.16,.10],red:[.40,.045,.04],blue:[.045,.16,.37],yellow:[.62,.46,.07],navy:[.036,.062,.165]}
function scrapSkin(meshes,light,tag,g){
 for(const m of meshes){
  const label=m.userData.label||'',key=g?g+'|'+label:label,t=scraps[key],name='U02 小さな部材 '+(g||'')+' '+label+tag
  if(!t||t[0]*3!==m.geometry.index.count||m.getObjectByName(name))continue
  const own=new Map()
  for(let k=0,at=0;k<t[1].length;k+=3){at+=t[1][k];for(let e=0;e<=t[1][k+1];e++)own.set(at++,kinds[t[1][k+2]]);at--}
  const pick=(q,{n,area,c})=>{
   if(!q)return null
   const color=scrap[q]
   if(/-68-|^68/.test(key)){ // 打ち放しの立方体。日陰と日なたの濃さは写さず、1つの明るさにそろえる
    if(q==='black'||q==='navy'||q==='blue')return {kind:skin.paint,color:[.035,.04,.045]}
    return area>1?{kind:skin.concrete,color:[.50,.495,.475],a:1.2,b:2.4}:{kind:skin.paint,color:q==='white'?[.58,.58,.565]:[.48,.475,.46]}
   }
   if(n[1]>.9&&c[1]<.8&&(q==='grey'||q==='pale'))return {kind:skin.concrete,color,a:3,b:3}
   if(area>2.5&&q!=='wood'&&q!=='brown')return {kind:skin.panel,color,a:.9,b:2.4,c:.004}
   return {kind:skin.paint,color}
  }
  reskin(m,light,name,f=>pick(own.get(f.i),f))
  // cell-court.js が別の形へ移した北側のセル。面の並びは移す前の番号をつないだ物。
  const court=key==='3-68-0'&&m.getObjectByName('第18便087 いのちめぐる冒険 北側の積層セル')
  if(court){
   const from=[];for(const [a,b] of [[1408,1480],[1620,4538],[5146,5650]])for(let k=a;k<b;k++)from.push(k)
   if(court.geometry.index.count===from.length*3)reskin(court,light,name+' 北側',f=>pick(own.get(from[f.i]),f)||(f.n[1]>.5?{kind:skin.membrane,color:[.60,.615,.615],a:2}:box68))
  }
 }
}
export const boxSkin=(meshes,light,g)=>{const tag=meshes.exteriorOnly?'（外形だけ）':'';dress(meshes,light,g,tag);scrapSkin(meshes,light,tag);if(g==='76')singaporeDiscs(meshes);if(g==='69')polandWood(meshes);if(g==='30')roof30(meshes);if(g==='34')eave34(meshes);if(g==='40')belgiumRoof(meshes,light);if(g==='71')ukRoofParts(meshes,light);if(g==='13')malaysiaDucts(meshes,light);if(g==='53')futureRoof(meshes,light);moreRaw(meshes);if(g==='17'||g==='37'||g==='32'||g==='36'||g==='71')thinFrames(meshes);dabSkin(meshes,light);emblemSkin(meshes,light)}
// EXPOホール前の円い窓口（55-0）。近くは hall-counter.js の立体。離れて見る形は写真を貼った低い円柱だったので、同じ寸法の黒い十二角の小屋と白い円い庇へ替える。
function ticketFar(meshes,light){
 const m=meshes.find(m=>m.userData.label==='2-2-0');if(!m||m.getObjectByName('U03 円い窓口（遠景）'))return
 const p=m.geometry.attributes.position,I=m.geometry.index,a=I.array,cut=[]
 for(let j=0;j<a.length;j+=3)if([0,1,2].every(k=>p.getY(a[j+k])<2.2&&Math.hypot(p.getX(a[j+k])-309.37,p.getZ(a[j+k])-168.46)<4.92))cut.push(j)
 if(cut.length<80||cut.length>140)return
 for(const j of cut)a[j+1]=a[j+2]=a[j];I.needsUpdate=true
 const k=sheet(),X=309.269,Z=168.798,r=3.64/Math.cos(Math.PI/12),dark=[.075,.068,.072],body={kind:skin.paint,color:dark},w=2*r*Math.sin(Math.PI/12)
 const at=(t,R,y,x=X,z=Z)=>[x+Math.sin(t)*R,y,z-Math.cos(t)*R]
 for(let i=0;i<12;i++){
  const s=.28845+(i-6)*Math.PI/6,t=s+Math.PI/6,open=i>=4&&i<8
  const wall=(b,h,spec)=>k.quad(at(t,r,b),at(s,r,b),at(s,r,h),at(t,r,h),[0,0],[w,0],[w,h-b],[0,h-b],spec)
  if(open){wall(0,.88,body);wall(.88,1.91,{kind:skin.window,color:[.16,.19,.23],a:w,b:1.03,c:2});wall(1.91,2.56,body)}else wall(0,2.56,body)
 }
 const n=40,top={kind:skin.paint,color:[.60,.615,.62]},rim={kind:skin.paint,color:[.52,.535,.55]},under={kind:skin.paint,color:[.20,.205,.21]},c=[309.372,168.461]
 for(let i=0;i<n;i++){
  const s=i/n*2*Math.PI,t=(i+1)/n*2*Math.PI,q=(u,R,y)=>at(u,R,y,...c),z=[0,0]
  k.quad(q(t,4.76,2.62),q(s,4.76,2.62),q(s,4.76,2.86),q(t,4.76,2.86),z,z,z,z,rim)
  k.tri([c[0],2.99,c[1]],q(t,4.76,2.86),q(s,4.76,2.86),z,z,z,top)
  k.quad(q(s,3.4,2.55),q(s,4.76,2.62),q(t,4.76,2.62),q(t,3.4,2.55),z,z,z,z,under)
 }
 m.add(k.mesh(light,'U03 円い窓口（遠景）'))
}
// フィリピン館の遠景の編み壁は後から足されるので、その直後にもう一度呼ぶ（張り済みの形は飛ばす）。
export function boxFar(byGroup,light,only){
 // 離れた形の残りの写真面。壁を動かす部品や色の式が全部済んだ、最後の呼び出しで張る
 if(only==='14')lodabSkin(byGroup,light)
 if((!only||only==='32')&&byGroup['32'])indiaFar(byGroup['32'].lo);if((!only||only==='60')&&byGroup['60'])nullFar(byGroup['60'].lo);if((!only||only==='46')&&byGroup['46'])guestFar(byGroup['46'].lo);smalls(byGroup,only);if((!only||only==='30')&&byGroup['30'])strips30(byGroup['30'].lo);for(const g of only?[only]:new Set(table.map(b=>b.g)))if(byGroup[g]){if(g==='40'){italyPorch(byGroup[g].lo,light);belgiumFar(byGroup[g].lo,light)}if(g==='76')globeFar(byGroup[g].lo,light);dress(byGroup[g].lo,light,g,'（遠景）');scrapSkin(byGroup[g].lo,light,'（遠景）',g)}
 if(byGroup['55']&&!only)ticketFar(byGroup['55'].lo,light)}
