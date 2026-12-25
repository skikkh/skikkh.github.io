import * as T from './lib/three.module.min.js'
import {look,lamp} from './chuo-build.js'
import {flange,inset,loft,outline,pierced} from './chuo-parts.js'

// 先頭部。資料17頁の正面写真と側面図から、緑帯の外形・灯具の角・裾を割り出した断面をつなぐ。
// 座標は前に立って見る人の右が x、上が y、手前が z。原点は緑帯の面の中心で、床の高さが y=0。
export const NOSE=9.32
const ink=0x0b0d0f,silver=0xd2d6da,chrome=0xcfd2d4,gloss=look(6),skin=look(30),steel=look(134,12),slate=0x3e444a
const F=[[.61,0],[1.085,.455],[1.085,1.79],[.62,2.25],[0,2.30],[-.62,2.25],[-1.085,1.79],[-1.085,.455],[-.61,0],[0,0]]
const M=[[.65,-.07],[1.17,.40],[1.17,1.86],[.66,2.33],[0,2.385],[-.66,2.33],[-1.17,1.86],[-1.17,.40],[-.65,-.07],[0,-.07]]
const B=[[1.22,-.20],[1.4,-.02],[1.4,2.12],[1.05,2.50],[0,2.585],[-1.05,2.50],[-1.4,2.12],[-1.4,-.02],[-1.22,-.20],[0,-.20]]
const E=[[1.40,-.20],[1.4,-.02],[1.4,2.15],[1.13,2.44],[0,2.57],[-1.13,2.44],[-1.4,2.15],[-1.4,-.02],[-1.40,-.20],[0,-.20]]
const FRONT=[[NOSE,0,0],[0,0,-1],[0,1,0],[1,0,0]]
const ring=(list,z)=>list.map(([x,y])=>[x,y,z])
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function cabs(b,panes,inn){
 for(const g of [b,panes])g.frame(...FRONT)
 const inner=inset(F.slice(0,4).concat([F[4]],F.slice(5,9),[F[9]]),.062)
 // 緑帯。前面と、外周へ折れる細い面、内側の段。
 const band=look(17),green=0x0aa24f
 b.detail(loft([ring(F,0),ring(F.map(p=>mix(p,[0,1.12],-.012)),-.022)]),band,0,0,0,green)
 b.detail(loft([ring(inner,0),ring(F,0)]),band,0,0,0,green)
 b.detail(loft([ring(inner.map(p=>mix(p,[0,1.12],.004)),-.014),ring(inner,0)]),band,0,0,0,0x067a3a)
 // 銀の縁取りから車体の断面まで
 b.detail(loft([ring(F.map(p=>mix(p,[0,1.12],-.012)),-.022),ring(M,-.10)]),look(32),0,0,0,0xdfe2e4)
 b.detail(loft([ring(M,-.10),ring(B,-.48)]),steel,0,0,0,silver)
 b.detail(loft([ring(B,-.48),ring(E,-.53)]),steel,0,0,0,silver)
 mask(b,panes,inner)
 for(const s of [-1,1]){
   sideWindow(b,panes,s)
   lampUnit(b,s,1);lampUnit(b,s,-1)
 }
 wipers(b);under(b)
 for(const g of [b,panes])g.frame()
 crewDoor(b,panes,inn);cabin(inn)
}
// 黒い前面板と2枚の前窓。窓は板の開口の中に収め、灰色の細い縁を回す。
function mask(b,panes,edge){
 const w=k=>[[k*.052,.795],[k*.985,.795],[k*.985,1.800],[k*.612,2.190],[k*.052,2.215]]
 const order=(list,k)=>k>0?list:list.slice().reverse()
 b.detail(outline(edge.map(p=>[p[0],p[1]]),.012,[w(1),w(-1)].map(l=>l.map(p=>p.slice()))),gloss,0,0,-.010,ink)
 b.box(0,1.12,.0005,.010,2.18,.012,0x1b1e21,look(40))
 for(const k of [-1,1]){
   const list=w(k),c=[k*.52,1.45]
   const pane=outline(order(list,k)),back=outline(order(list.map(([x,y])=>[-x,y]),-k))
   panes.detail(pane,look(14,0,0,0,0,'側窓'),0,0,.036,0x2b3634)
   panes.detail(back,look(14,0,0,0,0,'側窓'),0,0,.010,0x2b3634,Math.PI)
   // 窓の縁
   for(let i=0;i<list.length;i++){
     const p=mix(list[i],c,.012),q=mix(list[(i+1)%list.length],c,.012)
     b.bar([p[0],p[1],.034],[q[0],q[1],.034],.013,0x8f9698,look(40))
   }
 }
 for(const [x,y,h] of [[-1.004,1.30,1.03],[1.004,1.30,1.03]])b.box(x,y,.012,.020,h,.03,0x15181a,gloss)
}
// 側面へ回り込む黒いガラス
function sideWindow(b,panes,s){
 const at=(x,y,off=.006)=>[s*(x+off*.86),y,-.10-.38*(x-1.17)/.23+off*.5]
 const quad=[[1.178,.482],[1.332,.292],[1.332,1.948],[1.178,1.768]]
 const list=s>0?quad:quad.slice().reverse(),p=list.map(([x,y])=>at(x,y))
 const shape=new T.BufferGeometry(),pos=[]
 for(const i of [0,1,2,0,2,3])pos.push(...p[i])
 shape.setAttribute('position',new T.Float32BufferAttribute(pos,3));shape.computeVertexNormals()
 b.detail(shape,gloss,0,0,0,0x0e1113)
 for(let i=0;i<4;i++)b.bar(at(...quad[i],.007),at(...quad[(i+1)%4],.007),.012,0x3b4043,look(30))
}
// 四隅の灯具。面の上に枠・反射器・レンズを重ね、両端が尾灯、その間に前照灯の小さなレンズが2列並ぶ。
function lampUnit(b,s,up){
 const [m1,m2,b1,b2,s0,s1,t0,t1]=up>0?[M[3],M[2],B[3],B[2],.25,.93,.15,.67]:[M[0],M[1],B[0],B[1],.20,.90,.08,.50]
 const at=(u,t)=>{const p=mix(m1,m2,u),q=mix(b1,b2,u),r=mix(p,q,t);return new T.Vector3(s*r[0],r[1],-.10-.38*t)}
 const c=at((s0+s1)/2,(t0+t1)/2),X=at(s1,(t0+t1)/2).sub(at(s0,(t0+t1)/2)),w=X.length();X.normalize()
 const Y=at((s0+s1)/2,t1).sub(at((s0+s1)/2,t0)),d=Y.length(),Z=X.clone().cross(Y).normalize()
 if(Z.z<0){Z.negate()}
 const V=Z.clone().cross(X).normalize(),f=V.dot(Y)>0?1:-1
 // 作業座標を灯具の面へ移す（前面の座標に重ねる）
 const o=c.clone().addScaledVector(Z,.002),g=v=>[v.z,v.y,-v.x]
 b.frame([NOSE+o.z,o.y,-o.x],g(X),g(V),g(Z))
 const l=w*.97,h=d*.90
 const body=k=>[[-l/2+.055,-h/2],[l/2-.055,-h/2],[l/2,-h/2+.05,l/2,-h/2],[l/2-.035,h/2-.035],[l/2-.085,h/2,l/2-.05,h/2],[-l/2+.085,h/2],[-l/2+.035,h/2-.035,-l/2+.05,h/2],[-l/2,-h/2+.05],[-l/2+.055,-h/2,-l/2,-h/2]].map(p=>p.map((v,i)=>v*k*(i%2?f:1)))
 b.detail(outline(body(1.09),.014),look(26),0,0,.002,0xe2e5e7)
 b.detail(outline(body(1),.012),look(20),0,0,.008,0x1c1f22)
 b.detail(outline(body(.95),.004),gloss,0,0,.016,0x0c0e10)
 const y=0
 b.move(5);b.detail(outline(body(.92)),lamp(.96),0,0,.0192,0xbc1d14);b.move(0)
 for(const k of [-1,1]){
   // 尾灯。点灯中は両端の2灯が橙白に、蓋の内側はその光で一面の赤に見える。
   const u=k*l*.285
   b.bar([u,y,.017],[u,y,.0232],.104,0x4a4d50,look(118))
   b.move(5);b.bar([u,y,.0232],[u,y,.0252],.098,0xff2a12,lamp(2.6));b.bar([u,y,.0246],[u,y,.0282],.066,0xffb27a,lamp(6.6));b.move(0)
 }
 // 前照灯。小さなレンズを2列に並べ、点灯中は奥の反射板ごと光る。
 b.move(4);b.box(0,0,.0200,l*.40,h*.66,.003,0xfff3df,lamp(3.2));b.move(0)
 for(const q of [-1,1])for(let i=-2;i<=2;i++){
   const u=i*l*.080,v=y+q*h*.19
   b.bar([u,v,.0175],[u,v,.0252],.047,0x8a8f93,look(110))
   b.move(4);b.bar([u,v,.0252],[u,v,.0280],.043,0xfffaf0,lamp(6.6));b.move(0)
 }
 b.frame(...FRONT)
}
function wipers(b){
 const dark=0x1d2023,l=look(38)
 for(const s of [-1,1]){
   const p=[s*.500,.655,.050],q=[s*.105,1.215,.066]
   for(const k of [-1,1])b.bar([p[0]+k*.018,p[1]+k*.012,.052],[q[0]+k*.010,q[1]+k*.006,.066],.014,dark,l)
   b.bar([p[0],p[1],.002],[p[0],p[1],.060],.062,dark,l);b.bar([p[0]+s*.052,p[1]-.004,.002],[p[0]+s*.052,p[1]-.004,.050],.046,dark,l)
   for(const k of [0,1])b.bar([p[0]+s*k*.052,p[1],.055],[p[0]+s*k*.052,p[1],.064],.020,chrome,'金属')
   b.box(s*.137,1.205,.058,.018,.56,.022,0x15171a,look(56));b.box(s*.137,1.205,.047,.006,.56,.014,0x0a0b0c,look(70))
   b.box(q[0]+s*.012,1.215,.068,.075,.020,.012,dark,l)
 }
}
// 台枠の下。黒い前板、薄灰の裾、連結器とその受け。
function under(b){
 const pale=0x9aada4,rust=0x9a8c6a
 b.box(0,-.115,-.09,1.21,.155,.10,0x101214,look(22))
 for(const s of [-1,1]){
   const list=[[s*1.13,-.205],[s*1.335,-.205],[s*1.355,-.540],[s*1.235,-.540]]
   b.detail(outline(s>0?list.slice().reverse():list,.030),look(36),0,0,-.40,0xc9cdc9)
   b.box(s*.505,-.37,-.24,.125,.30,.12,pale,look(46));b.box(s*.505,-.232,-.24,.165,.026,.165,pale,look(46))
   for(const k of [-1,1])b.bar([s*.505+k*.055,-.222,-.175],[s*.505+k*.055,-.262,-.175],.024,0xb9ab8a,'金属')
   b.box(s*.370,-.28,-.28,.115,.19,.03,pale,look(46));b.bar([s*.36,-.30,-.266],[s*.36,-.30,-.262],.052,0x2a2d2e,look(60))
   b.bar([s*1.25,-.50,-.405],[s*1.02,-.95,-.50],.036,0x17191b,look(50))
   b.box(s*.80,-.585,-.75,.36,.63,.40,0x33383c,look(60));b.bar([s*.92,-.42,-.58],[s*.92,-.78,-.58],.11,0x4a4f52,look(50))
 }
 b.box(0,-.530,-.20,1.16,.075,.16,pale,look(46))
 b.box(0,-.350,-.02,.330,.270,.36,0x6d7873,look(48));b.box(0,-.228,.02,.350,.030,.30,rust,look(142));b.box(0,-.455,.14,.355,.110,.10,rust,look(142))
 b.box(-.065,-.345,.17,.13,.130,.10,pale,look(44));b.detail(outline([[-.05,-.05],[.05,-.05],[.07,.05],[-.05,.05]],.09),look(44),.075,-.345,.18,pale)
 for(const k of [-1,0,1]){b.bar([k*.090,-.458,.185],[k*.090,-.458,.200],k?.056:.074,0xb29a62,'金属');b.bar([k*.090,-.458,.200],[k*.090,-.458,.203],k?.030:.044,ink,gloss)}
 b.bar([-.215,-.335,.05],[-.215,-.335,.12],.085,0x7f8a84,'梨地');b.bar([-.215,-.335,.12],[-.215,-.335,.13],.045,rust,'金属')
 b.box(0,-.66,-.62,2.0,.12,.30,0x25292b,look(60))
}
// 乗務員扉。外板から一段引いた細い窓の扉、上の雨樋、縦の手すり、足掛け。
function crewDoor(b,panes,inn){
 const x=8.51,hole=[[0,1.375,.372,.790,.070]]
 const leaf=pierced(.516,.012,1.904,hole),lining=pierced(.56,0,2.1,hole),frame=flange(.392,.810,.080,.014,.030)
 for(const s of [-1,1]){
   const a=s>0?0:Math.PI
   b.detail(leaf,look(133,12),x,0,s*1.384,silver,a);b.detail(frame,look(40),x,1.375,s*1.378,0x15181a,a)
   inn.detail(lining,look(48),x,0,s*1.305,slate,a+Math.PI)
   panes.box(x,1.375,s*1.372,.366,.784,.004,0x3b4a47,look(14,0,0,0,0,'側窓'))
   for(const k of [-1,1])b.box(x+k*.264,.955,s*1.391,.016,1.910,.020,0x23272a,look(50))
   b.box(x,1.916,s*1.391,.544,.020,.020,0x23272a,look(50));b.box(x,1.948,s*1.412,.640,.016,.030,0x9ba0a4,'梨地')
   b.box(x,-.004,s*1.410,.600,.030,.044,0x6f7376,'梨地')
   b.box(x-.205,.80,s*1.390,.050,.100,.012,0x7c8184,'金属');b.bar([x-.205,.80,s*1.396],[x-.205,.80,s*1.420],.024,chrome,'金属')
   b.bar([x-.318,.62,s*1.440],[x-.318,1.60,s*1.440],.026,chrome,'鏡面')
   for(const y of [.64,1.58])b.bar([x-.318,y,s*1.398],[x-.318,y,s*1.440],.020,chrome,'金属')
   for(const y of [-.36,-.62,-.86])b.box(x,y,s*1.27,.46,.026,.09,0xc7cac8,'梨地')
   for(const k of [-1,1])b.box(x+k*.23,-.545,s*1.27,.03,.69,.05,0xc7cac8,'梨地')
 }
}
// 仕切りと前窓の間。運転台、表示器、椅子、天井の機器を暗い色で置く。
function cabin(b){
 const dark=0x23272b,l=look(52)
 // 前面は四隅が斜めに絞られるため、前寄りほど床と天井の幅を詰めて灯具の裏へ収める。
 b.box(8.315,-.01,0,.97,.03,2.58,0x26292c,look(70));b.box(8.98,-.01,0,.36,.03,1.26,0x26292c,look(70))
 b.sheet(8.29,2.19,0,.98,2.56,0x3a3f44,l,0,Math.PI/2);b.sheet(8.97,2.19,0,.38,1.52,0x3a3f44,l,0,Math.PI/2)
 for(const s of [-1,1]){b.box(8.01,1.05,s*1.31,.45,2.1,.02,slate,l);b.box(8.82,1.05,s*1.29,.19,1.94,.02,slate,l)}
 b.frame([NOSE,0,0],[0,0,1],[0,1,0],[-1,0,0])
 // ここだけは運転士の向き（x が進行方向の右、z が手前）
 b.box(-.42,.72,.42,1.20,.45,.52,dark,l);b.box(-.42,.255,.60,1.20,.49,.16,dark,l);b.box(-.42,.965,.45,1.24,.05,.60,0x33383d,look(44));b.box(-.42,1.045,.28,1.14,.18,.10,0x1b1e21,look(40),0,-.42)
 for(const [x,w] of [[-.80,.26],[-.44,.30],[-.06,.26]]){b.box(x,1.060,.338,w,.150,.008,0x0a0c0e,look(8),0,-.42);b.box(x,1.058,.344,w-.04,.110,.004,0x1f5f55,lamp(.42),0,-.42)}
 for(let i=0;i<9;i++)b.bar([-.92+i*.055,.990,.60],[-.92+i*.055,1.004,.60],.020,[0x3fae63,0x8c9195,0xb9882a][i%3],look(34))
 b.bar([-.30,.99,.56],[-.30,1.10,.60],.030,0x111315,look(30));b.bar([-.38,1.11,.60],[-.22,1.11,.60],.036,0x111315,look(26))
 b.box(-.42,.52,1.02,.44,.10,.42,0x1a1c1f,look(80));b.box(-.42,.86,1.24,.42,.62,.09,0x1a1c1f,look(80),0,.12);b.bar([-.42,.004,1.04],[-.42,.48,1.04],.09,0x3a3e41,'金属')
 b.box(.72,.86,.36,.80,.72,.44,dark,l);b.box(.72,.255,.55,.80,.49,.10,dark,l);b.box(.72,1.24,.36,.84,.04,.50,0x33383d,look(44));b.box(.98,1.5125,.30,.30,.515,.22,0x4a4f52,l)
 for(const [x,w] of [[-.62,.10],[.12,.10]])b.box(x,1.815,.20,w,.17,.09,0xc6cabd,look(40))
 b.box(-.24,1.80,.22,.34,.16,.12,0x1b1d20,l);b.box(-.36,1.99,.32,1.00,.20,.32,0x30353a,l);b.box(.42,1.93,.10,.60,.26,.10,0x17191b,l)
 b.bar([-1.22,.9,.50],[-1.22,1.8,.50],.030,chrome,'金属');for(const y of [.96,1.74])b.bar([-1.22,y,.50],[-1.286,y,.50],.020,chrome,'金属')
 b.frame()
}
