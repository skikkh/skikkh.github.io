// マイボトル洗浄機（象印）の掲示と本体の字。形は担当Q（ext-common-q-drink-set.js）、置き場所は vending.js。
// 文面と並び: 象印の発表写真2枚（2026年6月22日、リングの下のMYBO-09の全体と、MYBO-10の掲示の下半分）。
// リングの下の1台は写真と同じ白い見出し。広場の3台は、協会の実写870で見出しの地が青いので、字は同じと見て白で描く（推定）。
// 描いていない物: 二次元コード（読み取れる絵として確かめられない）、象の印、画面の中（ミャクミャクの絵が入る）。機械の番号は09の1台だけ。
import * as T from './lib/three.module.min.js'
import {record,plate,outline} from './ext-l-ink.js'
import {fit} from './ext-l-serbia.js'
const sky='#1fb0e0',blue='#3a9cc8',grey='#a9acaf',ink='#6f7376',W=858,H=1160
const ring=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 0 1 ${x+r} ${y}A${r} ${r} 0 0 1 ${x-r} ${y}Z`
function poster(c,white){
 const o=(d,col,wide)=>outline(c,d,col,wide?{wide}:{}),t=(s,a,b,y,h,col,w=400)=>fit({c},s,a,b,y,h,col,w)
 if(white)o('M0 40Q0 0 40 0H818Q858 0 858 40V80H0Z','#f2f5f8')
 o('M0 78H858V188H0Z',sky)
 if(!white)o('M0 40Q0 0 40 0H818Q858 0 858 40V80H0Z','#3fb6e3')
 const head=white?blue:'#f4f7f9',hole=white?'#f2f5f8':'#3fb6e3'
 o(ring(165,38,33),head);o('M155 60V52L151 47V22Q151 17 156 17H174Q179 17 179 22V47L175 52V60',hole,4)
 t('MyBottle Washer',222,749,60,64,head,400)
 t('無料でマイボトルを洗浄できます',124,745,130,46,'#f7f9fa',700);t('Wash your bottle for free!',217,664,173,40,'#f7f9fa',700)
 // 洗う、無料
 o(ring(260,312,99),blue,12);o('M238 350V338L229 332V250Q229 240 238 240H282Q291 240 291 250V332L282 338V350',blue,6)
 for(let y=262;y<352;y+=13)o(ring(260,y,3),blue);for(const [x,y]of [[246,266],[274,266],[236,276],[284,276],[241,258],[279,258]])o(ring(x,y,3),blue)
 t('WASH!',211,309,382,33,blue,700);o(ring(619,309,99),blue,12);t('FREE',552,686,331,62,blue,700)
 // 飲み残しを捨てない、透明なボトルは洗えない
 o('M252 548L305 487L352 527L300 588L284 592L276 586',blue,7);o('M252 548L256 562L246 574L262 578',blue,7);o('M244 590Q234 606 243 610Q252 606 244 590ZM262 604Q250 626 262 631Q274 626 262 604Z',blue)
 o(ring(260,552,100),grey,10);o('M190 481L330 623',grey,10)
 o('M590 484Q590 478 596 478H641Q647 478 647 484V506H590Z',blue);o('M594 512V520L588 528V606Q588 612 594 612H643Q649 612 649 606V528L643 520V512',grey,5);o('M600 530V600H637V530',grey,3)
 o(ring(619,545,100),grey,10);o('M549 474L689 616',grey,10)
 t('Do not pour leftover drinks',99,411,694,28,ink);t('飲み残しを捨てないでください',107,408,727,27,ink)
 t('Clear bottles cannot be washed',451,784,692,28,ink);t('透明なボトルは洗えません',494,743,725,27,ink)
 // 注意
 for(const y of [764,940])o(`M15 ${y}H843`,'#a9d3e8',2)
 o(ring(92,848,48),grey,7);o('M92 816Q101 816 100 826L95 862H89L84 826Q83 816 92 816Z',sky);o(ring(92,876,6),sky)
 t('除菌効果のあるオゾン水で洗浄しています',160,458,788,20,ink);t('わずかに特有のニオイを感じることがありますが人体には無害です',160,628,809,20,ink)
 t('Your bottle is washed with ozonated water, which has a sterilizing effect.',160,696,830,20,ink);t('You may notice a faint odor, but it is harmless to the human body.',160,644,850,20,ink)
 t('茶渋や乳製品などのこびりついた汚れはこの洗浄機では落ちない場合があります',160,718,884,20,ink);t('This washer may not be able to remove stubborn stains such as tea stains or dairy stains.',160,818,904,20,ink)
 t('もっと、快適なマイボトルライフを。',138,733,1002,46,sky);t('For a More Pleasant Life with MyBottle',147,722,1042,37,sky)
 // コ・デザイン・チャレンジの印と社名
 o('M314 1090A21 21 0 1 0 314 1104H292V1090Z','#b3bbb8');o('M326 1072L358 1096L326 1119Z','#0f86d6');o('M364 1078H402V1092H385V1101H402V1117H364Z','#e8483f')
 t('Co-Design Challenge',267,403,1140,15,ink);t('ZOJIRUSHI',479,634,1127,44,'#1787c8',700)
}
const back=-.18
const spots=(tag)=>[
 [-.237,1.505,back+.0148,.288,H/W*.288,0,W,H,c=>poster(c,tag)],
 // 画面の下の社名
 [-.06,.757,back+.3475,.12,.03,.0035,1200,300,c=>fit({c},'ZOJIRUSHI',630,1120,215,135,'#a5a19a',700)],
 ...(tag?[[.0,.958,back+.2985,.1,.02,.0055,1000,200,c=>fit({c},'MYBO-09',320,720,150,105,'#a5a19a',400)]]:[])]
export function washerWords(parent,light,parts){
 const sites=parts.filter(p=>p.type==='洗浄機').map(p=>({p,g:null}))
 return eye=>{
  for(const s of sites){
   const {center,matrix,key}=s.p,d=(eye.x-center.x)**2+(eye.z-center.z)**2+Math.max(0,eye.y-1.84)**2,on=d<34*34
   if(on&&!s.g){
    s.g=new T.Group();s.g.name='洗浄機の字 '+key;parent.add(s.g)
    for(const [x,y,z,w,h,lean,cw,ch,draw]of spots(key==='11番の柱')){
     const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;draw(record(cv))
     const at=new T.Vector3(x,y,z).applyMatrix4(matrix),r=new T.Vector3(w,0,0).transformDirection(matrix).multiplyScalar(w),q=new T.Vector3(0,-h,lean),dn=q.clone().transformDirection(matrix).multiplyScalar(q.length())
     plate(s.g,cv,light,{at:at.toArray(),right:r.toArray(),down:dn.toArray(),name:'洗浄機の字'})
    }
   }
   if(s.g)s.g.visible=on
  }
 }
}
