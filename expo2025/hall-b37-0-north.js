// 北の二区画。f fields と EARTH SWEETS。間のとんかつ乃ぐちは hall-b37-0-noguchi.js。
// 寸法は募集図の間口と客席線、写真の人・扉・椅子との比から取る。
import {K,M,blob,circle,lighting,random,rounded} from './hall-b37-0-kit.js'
import {FLOOR as F} from './hall-b37-0-plan.js'
import {cassette,chair,rock,roundTable,sheaf,spots,stool,track,whiteTree} from './hall-b37-0-props.js'
import {room} from './hall-b37-0-shell.js'
const {PI,min,abs}=Math
const steel=M(0xb7b9ba,K.steel),black=M(0x17181a,K.steel),white=M(0xf3f1ec),ink=M(0x17171a)

export function ffields({B,C,P,at,mobile,p}){
 const {l,r}=p,lamp=lighting({ambient:[.60,.555,.50],lamps:[[0,2.95,1.8,.34,.29,.22,2.2],[0,2.95,4.8,.36,.31,.23,2.2],[2.7,2.9,2.4,.30,.26,.20,2],[2.7,2.9,6,.32,.27,.20,2],[-2.4,2.9,3,.34,.29,.22,2],[-2.4,2.9,6,.32,.27,.20,2],
  [3.5,2.35,9.0,.42,.28,.14,.7],[0,2.5,10.6,.34,.33,.30,2]],window:[[0,1.7,-.2,2.5,.55],[4.1,1.6,4,2.2,.42]]})
 for(const q of [B,C,P])q.place(p.c,lamp)
 const wall=M(0xf0ede7),deep=9.2
 room(B,p,{deep,floor:M(0xbdbab3,K.slab),left:wall})
 B.side(r,F,3,9.12,deep,-1,wall)
 // 折上げの天井と暖色の縁の光。
 for(const [a,b,c,d] of [[l,-.75,0,deep],[.75,r,0,deep],[-.75,.75,0,1.2],[-.75,.75,6.5,deep]])B.flat(a,b,c,d,3,-1,white)
 B.flat(-.75,.75,1.2,6.5,3.18,-1,white)
 const warm=M([1.06,.84,.60],K.glow,1.0)
 for(const s of [-.75,.75])B.side(s,3,3.18,1.2,6.5,-Math.sign(s),warm,{cell:2})
 for(const v of [1.2,6.5])B.face(v,-.75,.75,3,3.18,v<3?1:-1,warm,{cell:2})
 spots(B,[1.5,3.4,5.3,7.4].flatMap(v=>[[-2.3,v],[1.7,v],[3.1,v]]),3)
 cassette(B,2.4,4.35,3);cassette(B,-1.6,8,3)
 // 奥壁。角の丸い受渡しの開口と、客は通れない厨房の口。
 B.plate([[l,F],[1.97,F],[1.97,2.33],[3.27,2.33],[3.27,F],[r,F],[r,3],[l,3]],[rounded(-1.75,1.65,1.2,2.33,.14,4)],deep,deep+.11,wall,M(0xe8dfd2))
 B.box(-1.62,1.52,1.165,1.185,deep-.03,deep-.005,M([1.3,1.0,.66],K.glow,1.25),{cell:4})
 B.box(l,r,2.655,2.685,deep-.03,deep-.008,M([1.25,.34,.52],K.glow,1.2),{cell:4})
 const beige=M(0xd8c7ad),kb=11.5
 B.flat(l,r,deep+.11,kb,F,1,M(0x8c8882,K.slab));B.flat(l,r,deep+.11,kb,2.7,-1,white);B.face(kb,l,r,F,2.7,-1,beige);B.side(l,F,2.7,deep+.11,kb,1,beige);B.side(r,F,2.7,deep+.11,kb,-1,beige)
 B.box(-1.9,1.8,F,.92,deep+.12,deep+.72,M(0xd9cdbc));B.box(-1.9,1.8,.92,.95,deep+.12,deep+.76,steel);B.box(-3.2,3.4,F,.9,kb-.68,kb-.02,steel)
 for(const s of [-1.05,.05])screen(B,P,at.menu,[s,1.93,kb-.5],.86,.49,-1)
 B.box(.72,1.12,.95,1.36,deep+.3,deep+.66,M(0xb22a22,K.gloss));B.box(.77,1.07,1.02,1.2,deep+.285,deep+.3,ink);B.tube([.92,1.36,deep+.48],[.92,1.52,deep+.48],.075,steel,10)
 for(const [s,w,h] of [[-1.35,.34,.38],[-.85,.26,.3],[1.4,.2,.26]])B.box(s-w/2,s+w/2,.95,.95+h,deep+.34,deep+.64,steel)
 for(let i=0;i<5;i++)B.lathe([-.35+i*.13,.95,deep+.34],[[.035,0],[.045,.11]],M(0xf4f2ec,K.gloss),10)
 // 南の壁。植物の写真板4枚と白い内照板、壁沿いの高い卓。
 for(const [i,[key,v]] of [['plant',1.9],['energy',3.0],['fruit',4.1],['life',5.2]].entries()){
  B.box(l,l+.028,1.52,2.70,v-.41,v+.41,steel,{cell:3,skip:'s'})
  P.print(at[key],[l+.031,2.685,v+.395],[0,0,-.79],[0,-1.15,0],[1,0,0],M([1,1,1],i%2?0:0))
 }
 B.box(l,l+.05,1.52,2.70,6.05,6.78,M(0xe8e6e0),{cell:3,skip:'s'});P.print(at.white,[l+.053,2.68,6.76],[0,0,-.69],[0,-1.14,0],[1,0,0],M([1.05,1.03,.98],1,1.05))
 const blush=M(0xcfaea2),oak=M(0xf2f0ec,K.gloss)
 B.box(l,l+.05,F,1.0,2,6.6,blush,{cell:.8});B.box(l,l+.42,.985,1.03,2,6.6,oak,{cell:.8})
 for(const v of [2.02,3.55,5.08,6.56])B.box(l+.05,l+.36,F,.985,v-.02,v+.02,blush)
 B.box(l+.05,l+.30,.46,.485,2.04,6.54,blush,{cell:1})
 for(let i=0;i<8;i++)stool(B,l+.70,2.29+i*.575,-PI/2,{seat:M(0xf2e7d2,K.gloss),frame:M(0xf1efea,K.gloss),h:.70,back:.24,thick:.016,arm:M(0xf1efea,K.gloss)})
 // 足元の白い布の籠と細い枠。
 for(const v of [2.55,4.3,6.0]){const q=.15,o=.19,z=l+.56;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])B.tube([z+a*q,F,v+b*q],[z+a*o,F+.42,v+b*o],.006,steel,4)
  B.block([z,F+.24,v],[.31,.34,.31],M(0xf0ece2,K.woven),{taper:1.12});B.flat(z-.14,z+.14,v-.14,v+.14,F+.413,1,M(0x8f8a80))}
 // 入口の左。TAKEOUT の台。飲み物の容器とソフトクリーム形の灯。
 B.box(-3.42,-1.18,F,1.02,.24,.80,M(0xe9e4da),{cell:.8});B.box(-3.45,-1.15,1.02,1.06,.21,.84,oak,{cell:1});B.box(-3.40,-1.20,.10,.13,.225,.24,M(0xc9b59a))
 for(const [i,c] of [[.95,.55,.10],[.62,.16,.10],[.52,.66,.20]].entries()){
  const s=-2.98+i*.29,o=[s,1.06,.50];B.box(s-.10,s+.10,1.06,1.10,.40,.60,steel);C.lathe([s,1.10,.50],[[.085,0],[.09,.02],[.09,.34]],M([.8,.82,.82],4,.12),14);C.lathe([s,1.10,.50],[[0,.02],[.082,.02],[.082,.25],[0,.25]],M(c,4,.72),14)
  B.lathe([s,1.44,.50],[[.092,0],[.092,.03],[.02,.05]],steel,14);B.tube([s,1.15,.41],[s,1.13,.35],.012,steel,6)
 }
 soft(B,[-1.62,1.06,.48])
 for(let i=0;i<4;i++)B.lathe([-2.08+(i%2)*.1,1.06,.40+(i>>1)*.11],[[.036,0],[.046,.12+.09*(i%3)]],M(0xf6f4ef,K.gloss),10)
 for(const [s,key] of [[-2.85,'cups'],[-2.1,'cups']]){
  const y=2.62,a=[.56,0,0],b=[0,-.72,.24],n=[0,-.32,-.95];B.block([s,y-.36,.52],[.60,.80,.035],ink,{pitch:-.32})
  P.print(at[key],[s-.28,y,.375],a,b,n,M([1,1,1],1,.95));for(const e of [-.2,.2])B.tube([s+e,2.68,.46],[s+e,3,.46],.008,black,5)
 }
 // 中央の島。暗い敷物、白い格子タイルの卓、白い木を立てた円筒、奥の卓。
 B.box(-1.55,1.55,F,F+.006,2.1,7.9,M(0x51443c,K.carpet),{skip:'y',cell:.6})
 const tile=M(0xf1efea,K.tile,.098),top=M(0xf3f2ee,K.gloss)
 island(B,[-.47,.47,2.75,4.2],.76,tile,top);island(B,[-.44,.44,5.5,7.6],.74,top,top)
 B.lathe([0,F,4.85],[[.62,0],[.62,.05],[.66,.06],[.66,1.0]],top,mobile?20:32)
 // 円筒に埋め込まれた曲面の窓。映像の絵は写さず、暗い面だけ。
 for(const a of [.35,2.44,3.49,5.58]){B.lathe([0,F,4.85],[[.664,.30],[.664,.86]],M(0x23292a,K.gloss),6,{from:a,to:a+.55});for(const y of [.29,.86])B.lathe([0,F,4.85],[[.662,y],[.672,y+.006],[.662,y+.014]],steel,6,{from:a-.02,to:a+.57})};B.slab(circle([0,4.85],.66,mobile?20:32),null,F+.995,M(0x5a4a3a,K.carpet))
 B.lathe([0,F+1.0,4.85],[[.66,0],[.675,.012],[.66,.024]],steel,mobile?20:32)
 C.slab(circle([0,4.85],.655,24),null,F+1.022,M([.8,.84,.85],2,.16))
 whiteTree(B,[0,F+1.0,4.85],mobile)
 const clear={seat:M([.86,.90,.92],2,.26),leg:M([.86,.90,.92],2,.34)}
 for(const v of [3.1,3.72,5.75,6.35,6.95])for(const e of [-1,1])chair(C,e*.79,v,-e*PI/2,{...clear,wide:.38})
 for(const [s,v] of [[-.12,3.2],[.16,3.85],[-.1,6.1],[.14,7.1]]){B.box(s-.055,s+.055,F+.76,F+.86,v-.055,v+.055,M(0xd8d3c8));B.box(s-.045,s+.045,F+.86,F+.868,v-.045,v+.045,white)}
 // 北の硝子沿い。丸い卓と白い椅子。
 for(const v of [1.7,3.55,5.4,7.25]){roundTable(B,2.85,v,.35);chair(B,2.85,v-.6,0,{wide:.40});chair(B,2.85,v+.6,PI,{wide:.40})}
 B.box(3.47,3.93,F,3,.08,.58,M(0xe9e6df),{cell:.8,skip:'yY'})
 // 奥の壁灯。
 B.tube([3.6,2.35,deep],[3.6,2.35,deep-.12],.018,black,6);B.ball([3.6,2.35,deep-.18],.085,M([1.3,.98,.58],K.glow,1.35),12)
 // 扉上の発光文字と、硝子に貼った持帰り口の文字。
 B.box(-.78,.78,2.985,3.0,.10,.16,black);for(const s of [-.62,.62])B.tube([s,3,.13],[s,2.92,.13],.006,black,4)
 P.print(at.fields,[-.62,2.93,.13],[1.24,0,0],[0,-.337,0],[0,0,-1],M([1.35,.30,.50],3,1.25))
 P.print(at.takeout,[-1.12,1.98,.012],[0,-1.02,0],[-.186,0,0],[0,0,-1],M(0x1c1b1d,2))
}
function island(B,[s0,s1,v0,v1],h,side,top){
 const line=rounded(s0,s1,v0,v1,.16,4);B.slab(line,F+.05,F+h-.03,side);B.slab(rounded(s0-.012,s1+.012,v0-.012,v1+.012,.17,4),F+h-.03,F+h,top);B.slab(rounded(s0+.04,s1-.04,v0+.04,v1-.04,.13,4),F,F+.05,M(0x3b3835))
}
// ソフトクリームの形の置灯。上へ細る三段の渦を回転体で近似。
function soft(B,o){B.lathe(o,[[.055,0],[.085,.16],[.10,.17],[.10,.20]],M(0xd9a35c,K.woven),16);B.lathe([o[0],o[1]+.20,o[2]],[[.085,0],[.115,.04],[.095,.085],[.085,.09],[.095,.12],[.07,.16],[.055,.165],[.065,.19],[.035,.235],[.008,.275]],M([1.25,1.18,1.02],K.glow,1.05),18)}
function screen(B,P,cell,[s,y,v],w,h,toward,k=1){B.box(s-w/2-.02,s+w/2+.02,y-h/2-.02,y+h/2+.02,v,v+.045,ink);if(cell)P.print(cell,[s-w/2,y+h/2,v-.003],[w,0,0],[0,-h,0],[0,0,toward],M([1,1,1],k,1))}

export function sweets({B,C,P,at,mobile,p}){
 const {l,r}=p,H=3.6,lamp=lighting({ambient:[.335,.295,.235],lamps:[[-.2,3.05,1.2,.42,.36,.27,1.9],[.4,3.05,3.2,.46,.39,.29,1.9],[1.2,3.05,5.2,.46,.39,.29,1.9],[.6,3.05,7.4,.42,.36,.27,1.9],[-2.5,3.0,1.2,.46,.385,.27,1.4],
  [-2.1,2.28,4.0,.42,.35,.25,1.2],[-1.3,2.28,5.6,.36,.30,.21,1.2],[-2.2,2.30,4.75,.46,.33,.18,.7],[-2.2,2.4,5.8,.34,.31,.26,1.6],[3.3,1.85,.45,.40,.28,.14,.7]],window:[[0,1.6,-.2,2.5,.5]]})
 for(const q of [B,C,P])q.place(p.c,lamp)
 const ochre=M(0xb99a6a,K.hide),deep=9.2,cedar=M(0xa37a50,K.wood,.4),pale=M(0xd9c09a,K.wood,.8),bark=M(0x63432b,K.wood,.2),ceil=M(0x2f2b28),roof=M(0x5d4029,K.wood,.5)
 room(B,p,{deep,top:H,floor:M(0x99969a,K.terrazzo),left:ochre,back:ochre,ceiling:ceil})
 // 床の緑の敷物。不定形の3枚。
 for(const [o,q] of [[[.55,2.7],[[-1.25,-1.1],[.1,-1.5],[1.5,-1.0],[2.1,.2],[1.7,1.2],[.3,1.15],[-.7,1.6],[-1.35,.5]]],[[1.0,5.6],[[-1.35,-.9],[-.2,-1.35],[1.2,-1.1],[1.9,-.1],[1.5,1.1],[.2,1.3],[-1.0,.9]]],[[.9,7.65],[[-1.25,-.5],[0,-.65],[1.2,-.6],[1.7,.2],[.9,.85],[-.7,.8]]]])
  B.slab(blob(o,q,mobile?3:6),null,F+.006,M(0x35592f,K.carpet))
 // 北の壁。低い萩垣と竹の押縁、上は一面の鏡。鏡の区間は壁を張らず、薄い層の奥に裏当てを置く。
 B.side(r,F,H,0,1.72,-1,ochre);B.side(r,F,.96,1.72,deep,-1,ochre);B.side(r,2.97,H,1.72,deep,-1,ochre);B.side(r,.96,2.97,9.0,deep,-1,ochre)
 B.side(r+.115,.90,3.02,1.60,9.10,-1,M([.3,.3,.3],K.outside),{cell:2})
 B.box(r-.10,r-.005,F,.90,1.75,9.0,M(0x6b4a2a,K.brush),{cell:.6,grain:2,skip:'S'})
 const bamboo=M(0x4a3120,K.gloss);for(const y of [.10,.47,.86])for(const e of [0,1])B.tube([r-.115-e*.02,y+e*.03,1.75],[r-.115-e*.02,y+e*.03,9.0],.017,bamboo,6)
 for(let v=1.78;v<9;v+=1.2)B.tube([r-.13,F,v],[r-.13,.93,v],.024,bamboo,7)
 for(const [y0,y1] of [[.92,.985],[2.95,2.99]])B.box(r-(y0<1?.14:.03),r+.115,y0,y1,1.70,9.02,cedar,{cell:1.2});for(const v of [1.70,8.98])B.box(r-.03,r+.115,.94,2.99,v,v+.04,cedar)
 // 入口右の織り張りの台。手前の袖板は奥へ斜めに下がる。
 B.box(r-.58,r,F,.93,.66,1.66,cedar,{cell:.6});B.box(r-.61,r,.93,.965,.63,1.69,pale,{cell:.8})
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){const v=.70+i*.47,y=.09+j*.41;B.side(r-.584,y+.02,y+.39,v+.02,v+.45,-1,M(0xcfbd9c,K.woven),{cell:.5});for(const [e,f,g,h] of [[v,v+.018,y,y+.41],[v+.452,v+.47,y,y+.41],[v,v+.47,y,y+.018],[v,v+.47,y+.392,y+.41]])B.box(r-.60,r-.582,g,h,e,f,cedar,{cell:2,skip:'S'})}
 B.box(r-.64,r,F,1.24,.58,.63,cedar,{cell:.6,grain:1});B.quad([[r-.64,1.24,.58],[r,1.24,.58],[r,1.40,.58],[r-.40,1.40,.58]],[0,0,-1],[[1.2,0],[1.2,.6],[1.4,.6],[1.4,.2]],cedar);B.quad([[r-.64,1.24,.63],[r,1.24,.63],[r,1.40,.63],[r-.40,1.40,.63]],[0,0,1],[[1.2,0],[1.2,.6],[1.4,.6],[1.4,.2]],cedar)
 const R=random(91)
 B.box(r-.20,r-.05,1.62,1.64,.36,.54,cedar);B.box(r-.19,r-.06,1.64,1.96,.37,.53,M([1.25,.92,.52],K.glow,1.1));for(const [a,b] of [[.20,.36],[.05,.36],[.20,.54],[.05,.54]])B.box(r-a-.008,r-a+.008,1.62,1.99,b-.008,b+.008,bark);B.box(r-.21,r-.04,1.96,1.985,.35,.55,bark)
 // 南の壁の額3枚。実物は白黒写真。中の絵は写さず、濃さだけの無地。
 for(const [v,c] of [[.45,0x74726d],[1.15,0x55534f],[1.9,0x7d7b76]]){B.box(l,l+.03,1.53,1.97,v-.21,v+.21,ink,{skip:'s'});B.side(l+.032,1.565,1.935,v-.175,v+.175,1,M(c,K.hide))}
 // 木の台と稲束。中央は竹筒に挿す。
 for(const [i,v] of [.42,1.18,1.96].entries()){
  const s=-3.13;B.box(s-.21,s+.21,F,F+.78,v-.21,v+.21,M(0x8f5f3c,K.wood,.2+i*.3),{cell:.5,grain:1})
  if(i===1){for(const [a,b] of [[-.06,0],[.06,.02],[0,-.08]])B.lathe([s+a,F+.78,v+b],[[.06,0],[.062,.12],[.058,.13],[.06,.27],[.048,.27]],M(0x33502c,K.gloss),10)}
  sheaf(B,[s,F+.78+(i===1?.18:0),v],i===1?.40:.48,i===1?.08:.115,(mobile?44:150)-(i===1?20:0),311+i*17)
 }
 // 注文台。織物を張った枡、明るい木の天板、右端に作業口の跳ね戸。
 const cs=-3.12,ce=-.93,cv=3.60,linen=M(0xcdb78f,K.woven)
 B.box(cs,ce,F,.95,cv,cv+.62,cedar,{cell:.8});B.box(cs-.05,ce+.05,.95,.995,cv-.05,cv+.66,pale,{cell:.8});B.box(l,cs,F,.90,cv+.05,cv+.55,cedar)
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){const w=(ce-cs-.08)/5,a=cs+.04+w*i,y=.08+.42*j;B.face(cv-.004,a+.025,a+w-.025,y+.02,y+.40,-1,linen,{cell:.5});for(const [e,f,g,h] of [[a,a+.022,y,y+.42],[a+w-.022,a+w,y,y+.42],[a,a+w,y,y+.018],[a,a+w,y+.402,y+.42]])B.box(e,f,g,h,cv-.02,cv-.002,pale,{cell:2,skip:'V'})}
 B.box(-2.55,-2.23,.995,1.03,cv+.12,cv+.40,ink);B.block([-2.39,1.17,cv+.30],[.30,.22,.02],ink,{pitch:-.25});B.box(-1.55,-1.25,.995,1.06,cv+.10,cv+.34,M(0xe7e0d2));for(let i=0;i<3;i++)B.box(-3.02+i*.16,-2.90+i*.16,.995,1.10+.03*i,cv+.14,cv+.30,M([0x8a5a35,0xe4d7bb,0x51603c][i]))
 // 台の奥の木壁、品書き、白い縦格子の棚。
 const kw=5.0;B.box(l,-.98,F,2.72,kw,kw+.08,M(0x7a4f31,K.wood,.3),{cell:.5,grain:1});B.box(l,-1.0,2.30,2.325,kw-.05,kw-.02,M([1.15,.80,.42],K.glow,1.0),{cell:4})
 for(const [i,key] of ['parfait','sticks','churros'].entries()){const s=-3.10+i*.73,w=.60,h=w/at[key].ratio;B.box(s-.02,s+w+.02,1.42,1.46+h,kw-.03,kw,bark,{skip:'V'});P.print(at[key],[s,1.44+h,kw-.034],[w,0,0],[0,-h,0],[0,0,-1],M([1,1,1],1,.92))}
 B.box(l,-1.0,.84,.88,kw-.42,kw,pale,{cell:1});for(let i=0;i<(mobile?14:28);i++){const s=l+.06+i*(2.44/(mobile?14:28));B.box(s,s+.022,F,.84,kw-.40,kw-.375,M(0xeee8dc),{cell:2,skip:'yY'})}
 for(let i=0;i<6;i++)B.lathe([-3.3+i*.36,.88,kw-.2],[[.05,0],[.07,.05+.04*(i%3)],[.05,.12+.05*(i%3)]],M([0xe9e2d4,0x86623f,0x59694a][i%3],K.gloss),9)
 // 奥へ続く作業場の側面。受渡しの口と閉じた木壁。
 const ks=-.98;B.side(ks,F,2.72,kw,6.6,1,cedar,{cell:.7});B.side(ks,F,.98,6.6,8.6,1,cedar,{cell:.7});B.side(ks,1.92,2.72,6.6,8.6,1,cedar,{cell:.7});B.side(ks,F,2.72,8.6,deep,1,cedar)
 B.box(ks-.38,ks+.16,.98,1.02,6.55,8.65,pale,{cell:.8});B.side(-2.3,F,2.72,6.4,8.8,1,M(0xd8d2c6));B.flat(-2.3,ks,6.4,8.8,2.5,-1,M(0xd8d2c6));for(const v of [6.6,8.6])B.face(v,-2.3,ks,F,2.6,v<7?1:-1,M(0xcfc7b8))
 for(const v of [6.6,8.6])B.box(ks-.05,ks+.03,.98,1.96,v-.04,v+.04,bark);B.box(-2.25,-1.75,F,.90,6.9,8.4,steel);B.box(-2.2,-1.85,.90,1.42,7.1,7.6,steel)
 // 寄棟の軒。格子の軒裏と小さな灯、角の丸柱。
 eaves(B,{s0:l,s1:-.36,v0:3.02,v1:8.95,low:2.36,rise:.52,run:.95,mobile},roof,bark,M(0x7d5c3c,K.wood,.6))
 for(const [s,v] of [[-.86,3.52],[-.86,6.5]])B.tube([s,F,v],[s,2.42,v],.062,M(0xc08c50,K.wood,.5),12)
 // 天井まで伸びる細い丸太の群。高さの違う不定形の卓を二枚ずつ通し、縁を淡い木の細脚で受ける。
 const log=(s,v)=>B.tube([s,F,v],[s+.015,H,v-.01],.060,M(0xcb9650,K.wood,abs(s*7+v*3)%1),mobile?8:12,.054),oakTop=M(0xdfc79f,K.wood,.8),side=M(0xc9ac7e,K.wood,.5)
 const drop=[[-.52,-.06],[-.30,-.30],[.04,-.30],[.36,-.20],[.50,.04],[.30,.24],[.02,.22],[-.28,.24]]
 const grove=(o,turn,k)=>{
  const c=Math.cos(turn),d=Math.sin(turn),at=(a,b)=>[o[0]+(a*c+b*d)*k,o[1]+(-a*d+b*c)*k],plate=(x,z,flip,h)=>B.slab(blob([0,0],drop.map(([a,b])=>at(x+a*flip,z+b*flip)),mobile?3:6),F+h-.04,F+h,oakTop,side)
  plate(-.03,-.20,1,.96);plate(.05,.24,-1,.69)
  for(const [a,b] of [[-.14,-.10],[.10,-.04],[.02,.14],[.30,-.22]])log(...at(a,b))
  for(const [a,b,h] of [[-.40,-.24,.92],[.42,.24,.65],[-.22,.40,.65]]){const q=at(a,b);B.tube([q[0],F,q[1]],[q[0],F+h,q[1]],.023,side,8)}
 }
 grove([.3,2.25],1.45,.92);grove([2.1,3.25],1.9,1.12);grove([.75,4.7],1.2,1.02);grove([2.25,5.75],2.0,1.06);grove([.95,7.15],.7,1.02)
 rock(B,[1.60,F,1.40],[.27,.40,.26],71);rock(B,[2.10,F,1.5],[.34,.74,.30],203)
 // 奥の壁の藍の暖簾と柱。
 B.box(-1.05,-.09,2.10,2.16,deep-.12,deep-.05,cedar);B.face(deep-.004,-.97,-.17,F,2.1,-1,M(0x2c241d))
 for(let i=0;i<2;i++){const s=-.965+i*.40,c=at.noren,e={...c,x:c.x+c.w*.5*i,w:c.w*.5};P.print(e,[s,2.11,deep-.08],[.392,0,0],[0,-1.12,0],[0,0,-1],M([1,1,1],0))}
 B.box(1.35,2.58,F,.86,8.62,9.02,cedar,{cell:.7});B.box(1.32,2.61,.86,.90,8.58,9.05,pale);for(let i=0;i<4;i++)B.box(1.45+i*.28,1.63+i*.28,.90,1.02+.05*(i%2),8.72,8.9,M([0xe5dbc6,0x8f6b45,0xe5dbc6,0x5b6b48][i]))
 // 露出した天井。銀の保温管と黒い灯具の路。
 const foil=M(0xd9d6cf,K.foil);for(const [s,y,q] of [[1.95,3.33,.17],[.95,3.37,.12]])B.tube([s,y,.4],[s,y,9.1],q,foil,12);for(const [a,b,v] of [[-3.4,1.9,1.6],[-1.9,1.9,3.0],[-.2,3.4,4.4],[-.2,1.9,5.9],[-.2,3.4,7.6]])B.tube([a,3.40,v],[b,3.40,v],.12,foil,10);B.path([[-2.6,3.40,1.6],[-2.6,3.38,2.4],[-2.2,3.36,3.0]],.10,foil,9)
 for(const v of [1,3,5,7,9])B.box(l,r,3.46,3.58,v-.04,v+.04,M(0x5b544c),{cell:2})
 for(const [s0,s1,v0,v1,n,a] of [[-1.7,-1.7,.5,3.0,5,[-.7,0]],[.5,.5,1.0,8.4,mobile?6:10,[.2,.3]],[2.7,2.7,1.0,8.4,mobile?5:8,[-.4,.2]]])track(B,s0,s1,v0,v1,3.12,n,a)
 for(const [s,v] of [[-1.7,.6],[-1.7,2.9],[.5,1.1],[.5,4.7],[.5,8.3],[2.7,1.1],[2.7,4.7],[2.7,8.3]])B.tube([s,3.14,v],[s,H,v],.006,black,4)
 // 扉上の内照看板。
 {const w=1.18,h=w/at.sweets.ratio,y=2.86;B.box(-w/2-.02,w/2+.02,y-h-.02,y+.02,.10,.16,cedar);P.print(at.sweets,[-w/2,y,.095],[w,0,0],[0,-h,0],[0,0,-1],M([1,1,1],1,1.12))}
}
// 三方へ下る軒。左の端は壁へ納める。
function eaves(B,{s0,s1,v0,v1,low,rise,run,mobile},roof,beam,pale){
 const high=low+rise,a=s1-run,b=v0+run,nf=[0,.88,-.48],ns=[.48,.88,0]
 const slope=(p,n)=>{const g=1.0;B.quad(p,n,p.map(q=>[n[2]?q[0]:q[2],(n[2]?q[2]:q[0])*g]),roof);B.quad(p.map(q=>[q[0],q[1]-.035,q[2]]),n.map(q=>-q),p.map(q=>[n[2]?q[0]:q[2],(n[2]?q[2]:q[0])*g]),pale)}
 // 面ごとに短く割って灯りの濃淡を受ける。
 const cut=5
 for(let i=0;i<cut;i++){
  const t0=i/cut,t1=(i+1)/cut,x=t=>s0+(s1-s0)*t,y=t=>s0+(a-s0)*t;slope([[x(t0),low,v0],[x(t1),low,v0],[y(t1),high,b],[y(t0),high,b]],nf)
  const u=t=>v0+(v1-v0)*t,w=t=>b+(v1-b)*t;slope([[s1,low,u(t0)],[s1,low,u(t1)],[a,high,w(t1)],[a,high,w(t0)]],ns)
 }
 B.flat(s0,a,b,v1,high,1,roof);B.box(s0,s1+.02,low-.07,low+.01,v0-.03,v0+.02,beam,{cell:.8});B.box(s1-.02,s1+.03,low-.07,low+.01,v0,v1,beam,{cell:.8})
 const n=mobile?9:18;for(let i=0;i<n;i++){const s=s0+.08+(s1-s0-.1)*i/(n-1),top=min(1,(s1-s)/run);B.quad([[s-.014,low-.05,v0],[s+.014,low-.05,v0],[s+.014,low-.05+rise*top,v0+run*top],[s-.014,low-.05+rise*top,v0+run*top]],[0,-.88,.48],[[0,0],[.028,0],[.028,1],[0,1]],beam)}
 const m=mobile?14:28;for(let i=0;i<m;i++){const v=v0+.12+(v1-v0-.16)*i/(m-1),top=min(1,(v-v0)/run);B.quad([[s1,low-.05,v-.014],[s1,low-.05,v+.014],[s1-run*top,low-.05+rise*top,v+.014],[s1-run*top,low-.05+rise*top,v-.014]],[-.48,-.88,0],[[0,0],[0,.028],[1,.028],[1,0]],beam)}
 spots(B,[[-2.9,v0+.30],[-2.1,v0+.30],[-1.3,v0+.30]],low+.10,{r:.035});spots(B,[4.6,5.8,7,8.2].map(v=>[s1-.32,v]),low+.10,{r:.035})
}
