import {destination} from './chuo-info.js'
import * as T from './lib/three.module.min.js'

// 車端の四隅は、車体側に沿って外端が狭まる。外板から反射器までの縁を別々に押し出す。
function lampShape(scale,depth){
 const body=new T.Shape()
 body.moveTo(-.26,-.075)
 body.quadraticCurveTo(-.273,-.117,-.229,-.126)
 body.lineTo(.212,-.11);body.quadraticCurveTo(.255,-.105,.25,-.058)
 body.lineTo(.215,.078);body.quadraticCurveTo(.21,.111,.161,.118)
 body.lineTo(-.112,.132);body.quadraticCurveTo(-.155,.132,-.181,.086)
 body.closePath()
 const lens=new T.ExtrudeGeometry(body,{depth,bevelThickness:.006,bevelSize:.007,bevelSegments:3,curveSegments:6})
 lens.scale(scale,scale,1)
 return lens
}
// 大阪市高速電気軌道 車両部資料17・22頁。第6編成は第8編成以降の大窓にしない。
export function cabs(group,b,hardware,glazing){
 const {box,bar,sign,facet,material}=b
 const silver=0xc9cdd0,ink=0x0a0e11,band=0x00a443,chrome=0xc5cada
 const painted=material({metalness:.46,roughness:.151})
 const windscreen=material({transparent:true,opacity:.287,metalness:.36,roughness:.105,depthWrite:false})
 const divider=glazing
 const shells=[lampShape(1.41,.157),lampShape(1,.024),lampShape(.94,.007)]
 let led
 const ends=[group(b.object),group(b.object)]
 for(const dir of [-1,1]){
   const x=dir*54.53,nose=dir*56.07,front=dir*Math.PI/2
   const num=dir>0?'409-06':'406-06'
   function bulk(y,z,h,w,c,depth=.074,offset=0,type=''){
     box(x-dir*offset,y,dir*z,depth,h,w,c,type)
   }
   // 運転台背面の左窓と乗務員扉で開口の下端が違う。
   bulk(1.988,0,.404,2.63,0x52555b)
   bulk(.562,-.421,1.12,1.787,0x56595d)
   bulk(.443,.866,.886,.79,0x505356)
   bulk(1.407,-1.193,.81,.232,0x545960)
   bulk(1.412,.084,.819,.686,0x53555a)
   bulk(1.346,1.201,.926,.18,0x45474b)
   for(const [u,v,w,h] of [[-.667,1.472,.778,.626],[.803,1.336,.622,.885]]){
     bulk(v,u,h,w,0xbacfd4,.016,0,divider)
     for(const k of [-1,1]){
       bulk(v,u+k*w/2,h+.026,.031,ink,.101)
       bulk(v+k*h/2,u,.034,w+.02,ink,.101)
     }
   }
   for(const j of [-.774,-.084]){
     bulk(.574,j,1.032,.648,ink,.022,.038)
     bulk(.574,j,1.019,.632,0x4e5255,.021,.044)
   }
   bulk(1.02,.447,1.976,.048,ink,.081,.028)
   bulk(1.02,1.157,1.976,.048,ink,.081,.028)
   bulk(2.002,0,.143,.198,0x44464a,.009,.041)
   hardware.cab(dir)
   sign(x-dir*.047,2.021,.032*dir,.118,.088,-front,dir>0?'1':'6','#111418')
   sign(x-dir*.047,1.944,0,.194,.047,-front,num,'#46484c')
   sign(x-dir*.048,2.021,.195*dir,.079,.082,-front,'SOS','#f15e30')
   // 折れ線の外枠、黒い面と環状の緑帯。座標は正面の左右対称な鉛直断面。
   const perimeter=[[-.661,2.132],[.661,2.132],[1.068,1.736],[1.068,.158],[.647,-.288],[-.647,-.288],[-1.068,.158],[-1.068,1.736]]
   const at=(i,r,d=0)=>{
     const [z,y]=perimeter[i%8]
     return [nose+dir*d,.922+(y-.922)*r,z*r]
   }
   function ring(r0,r1,d0,d1,col){
     for(let i=0;i<8;i++){
       const a=at(i,r0,d0),q=at(i+1,r0,d0),r=at(i+1,r1,d1),u=at(i,r1,d1)
       facet(a,q,r,col);facet(r,u,a,col)
     }
   }
   ring(1.254,1.12,-.284,-.048,silver)
   ring(1.12,1.055,-.048,-.012,0xedece4)
   ring(1.055,1,-.012,0,band)
   ring(1,.954,0,.002,ink)
   const panel=(y,z,h,w,c,d=.002)=>box(nose+dir*d,y,z,.058,h,w,c,painted)
   // 緑帯の内側から各窓の周囲まで前面板を張る。折れ角まで塞ぎ、窓を通して客室を見通す。
   const pf=(z,y)=>[nose+dir*.012,y,z]
   for(const s of [-1,1]){
     const face=[[0,-.29],[.649,-.29],[1.072,.157],[1.072,.92],[0,.92]]
     const brow=[[0,1.737],[1.073,1.737],[.661,2.132],[0,2.132]]
     for(const poly of [face,brow])for(let j=1;j<poly.length-1;j++){
       const point=([z,y])=>pf(s*z,y)
       facet(point(poly[0]),point(poly[j]),point(poly[j+1]),ink)
     }
     bar([nose+dir*.043,-.261,.007*s],[nose+dir*.043,2.09,.007*s],.013,0x121a1c)
   }
   panel(.408,0,1.033,1.514,ink)
   panel(1.878,0,.348,1.493,ink)
   panel(1.27,0,1.566,.081,ink)

   // 前面の視線を遮らない薄い合わせガラス。
   for(const side of [-1,1]){
     const z=side*.524
     panel(1.033,side*1.006,1.54,.118,ink)
     panel(.59,side*.862,.647,.247,ink)
     box(nose+dir*.029,1.316,z,.011,.846,.891,0x566774,windscreen)
     box(nose+dir*.036,1.316,z,.003,.846,.891,0xffffff,glazing)
     for(const t of [-1,1])box(nose+dir*.051,1.26+t*.47,z,.018,.025,.916,0x394547)
     // ワイパーと回転軸。
     bar([nose+dir*.087,.335,z],[nose+dir*.087,.964,side*.15],.019,0x292d31)
     bar([nose+dir*.089,.608,side*.371],[nose+dir*.089,1.045,side*.114],.026,0x171c20)
     bar([nose+dir*.053,.335,z],[nose+dir*.112,.335,z],.048,chrome)
     box(nose-dir*.153,1.042,side*1.298,.38,1.591,.152,0xbcc1c4,'金属')
     box(nose-dir*.154,1.032,side*1.376,.297,1.476,.008,0x101519,painted)
     // 乗務員扉の窓は車内の小窓より細長い。
     const dx=dir*54.95
     for(const k of [-1,1]){
       box(dx+k*.283,1.328,side*1.35,.091,.749,.111,silver,'金属')
       box(dx+k*.235,1.328,side*1.411,.027,.755,.018,ink)
       box(dx+k*.36,.988,side*1.406,.022,1.916,.012,0x5d6369)
       box(dx,.988+.948*k,side*1.408,.716,.024,.018,0x787f88)
     }
     bar([dx-dir*.339,.126,side*1.46],[dx-dir*.339,1.469,side*1.46],.028,chrome,'金属')
     for(const v of [.125,.958,1.468])bar([dx-dir*.339,v,side*1.406],[dx-dir*.339,v,side*1.46],.027,chrome,'金属')
     for(const t of [-1,1]){
       const y=.922+t*1.112,angle=dir*side*t*Math.PI/4
       for(const [j,shape] of shells.entries()){
         const form=shape.clone().rotateZ(angle+(t<0?Math.PI:0))
         b.detail(form,j===0?'金属':painted,nose+dir*[-.145,.014,.041][j],y,side*1.137,[silver,0x373a41,ink][j],front)
       }
       for(const p of [-1,1])for(const q of [-1,0,1]){
         const h=y+.071*q+.038*p,v=side*(1.137-.071*q*t+.038*p*t)
         bar([nose+dir*.05,h,v],[nose+dir*.061,h,v],.085,0x686c70,'金属')
         bar([nose+dir*.061,h,v],[nose+dir*.063,h,v],.075,0x1e2427,painted)
       }
       for(const [k,g] of ends.entries()){
         const head=(k===0?1:-1)===dir
         for(const p of [-1,1])for(const q of [-1,0,1]){
           if(!head&&(q===0||p!==(q<0?-1:1)))continue
           const h=y+.071*q+.038*p,v=side*(1.137-.071*q*t+.038*p*t)
           g.bar([nose+dir*.064,h,v],[nose+dir*.077,h,v],head?.066:.081,head?0xfffcf0:0xff2413,'灯')
         }
       }
     }
   }
   sign(nose+dir*.047,.221,dir*.534,.518,.132,front,num,'#101416','#ecf1e0')
   led=sign(nose+dir*.056,1.913,-dir*.477,.58,.177,front,'前面行先表示')
   box(nose-dir*.401,.803,0,.696,.349,2.022,0x272c31)
   for(const s of [-1,1]){
     box(nose-dir*.41,1.019,s*.44,.46,.139,.711,ink,'',dir*.2)
     box(nose-dir*.639,1.083,s*.44,.024,.104,.478,0x28343a)
     for(let i=0;i<7;i++)box(nose-dir*.644,.999,s*.44+(i-3)*.066,.044,.027,.027,0x656b6d)
   }
   box(nose-dir*.189,-.636,0,.89,.186,1.33,0x464847)
   box(nose+dir*.016,-.812,0,.173,.062,1.159,0x798681,'金属')
   box(nose+dir*.141,-.59,0,.385,.259,.365,0x353a38)
   box(nose+dir*.317,-.677,0,.085,.088,.388,0x968468,'金属')
   box(nose+dir*.309,-.458,0,.093,.044,.339,0x948363,'金属')
   for(const k of [-1,1]){
     box(nose+dir*.316,-.564,.154*k,.093,.174,.042,0x91a29a,'金属')
     box(nose+dir*.055,-.616,.521*k,.112,.296,.12,0x74817d,'金属')
     box(nose+dir*.055,-.473,.521*k,.15,.027,.165,0x828d89,'金属')
     for(const p of [-1,1])bar([nose+dir*.115,-.465,.521*k+p*.053],[nose+dir*.115,-.499,.521*k+p*.053],.019,0xbcab88,'金属')
   }
   for(const k of [-1,0,1]){
     bar([nose+dir*.362,-.676,k*.088],[nose+dir*.373,-.676,k*.088],k?.052:.071,0xbc9d66,'金属')
     bar([nose+dir*.374,-.676,k*.088],[nose+dir*.375,-.676,k*.088],k?.027:.042,ink)
   }
   for(const z of [-.38,.38])bar([nose-dir*.61,-.714,z],[nose+dir*.23,-.534,z*.376],.091,0x636667)
 }
 shells.forEach(g=>g.dispose())
 ends.forEach(g=>g.finish())
 const show=destination(led,true)
 return (side,t,s)=>{
   show(t,s)
   ends.forEach((g,k)=>g.object.visible=k===(side>0?1:0))
 }
}
