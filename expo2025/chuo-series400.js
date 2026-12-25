import {look,lamp} from './chuo-build.js'
import {cabs} from './chuo-cab.js'
import {crest,doorArt,heart,stroller,wheelchair} from './chuo-decals.js'
import {cabinFinish,slant,slantTurn} from './chuo-finish.js'
import {fittings} from './chuo-hardware.js'
import {cabinLCD,destination} from './chuo-info.js'
import {outline,pierced} from './chuo-parts.js'
import {cars,doorX} from './chuo-trip.js'
import {cabinKit} from './chuo-upholstery.js'

// 400系6両。外板の割付は側面写真、号車ごとの扉と車端の設備は資料18頁の側面図に合わせる。
// 先頭車・中間車・4号車の3種類を一度だけ作り、残りは形も行列も共用して置く。
const half=Math.PI/2,silver=0xcdd1d6,green=0x0d9a52,blue=0x1a4fb0,grey=0x6c7078,ink=0x14171a
const skin=look(133,12),paint=look(24,12),numbers=['409-06','402-06','403-06','408-06','401-06','406-06']
const slope=Math.atan2(.27,.29),crown=Math.atan2(1.13,.13),SMALL=8.24175
export function* series400(w){
 const {group,repeat,shared}=w,root=group(undefined,'車外',0)
 const kit=cabinKit(),finish=cabinFinish(),metal=fittings()
 const big=pierced(3.033,-.20,2.15,[[0,1.39,1.474,.779,.10]]),small=pierced(1.5165,-.20,2.15,[[0,1.39,.697,.779,.09]])
 // 車端の妻板。屋根の丸みに沿い、貫通路の分だけ抜いてある。
 const cap=outline([[-1.4,-.20],[1.4,-.20],[1.4,2.15],[1.13,2.44],[0,2.57],[-1.13,2.44],[-1.4,2.15]],.024,[[[-.585,0],[.585,0],[.585,2.1],[-.585,2.1]]])
 const count=[]
 // 肩から屋根まで。裾から折れ線までの平らな面は窓の有無で別に張る。
 function eaves(b,x0,x1,s,c,l){
   const a=s>0?0:Math.PI,m=(x0+x1)/2,d=x1-x0
   b.sheet(m,2.295,s*1.265,d,.3963,c,l,a,-slope);b.sheet(m,2.505,s*.565,d,1.138,c===silver?0xb9bdc2:c,l,a,-crown)
 }
 const flat=(b,x0,x1,y0,y1,s,c,l)=>b.sheet((x0+x1)/2,(y0+y1)/2,s*1.4,x1-x0,y1-y0,c,l,s>0?0:Math.PI)
 // 扉まわりの色帯、開口の縁、雨樋、踏み段
 function band(b,x,s,c){
   for(const k of [-1,1]){flat(b,x+k*.69175-.04175,x+k*.69175+.04175,-.20,2.15,s,c,paint);b.box(x+k*.654,.93,s*1.386,.012,1.87,.030,ink,look(52))}
   flat(b,x-.65,x+.65,1.864,2.15,s,c,paint);flat(b,x-.65,x+.65,-.20,-.012,s,c,paint);eaves(b,x-.7335,x+.7335,s,c,paint)
   b.box(x,1.880,s*1.408,1.445,.018,.022,c,paint);b.box(x,1.862,s*1.386,1.30,.012,.030,ink,look(52))
   b.box(x,-.008,s*1.417,1.470,.036,.050,0x77746f,look(140,3,3,5,2));b.box(x,-.031,s*1.408,1.470,.010,.024,0x33363a,'半艶')
   for(const k of [-1,1])b.box(x+k*.7335,.975,s*1.4004,.004,2.35,.002,0x4a4e52,look(60,0,0,0,0))
 }
 function side(b,x,s,wide){
   const a=s>0?0:Math.PI,l=wide?3.033:1.5165
   b.detail(wide?big:small,skin,x,0,s*1.4,silver,a);eaves(b,x-l/2,x+l/2,s,silver,skin)
 }
 function undercarriage(b,lead){
   const dark=0x4d5459,iron=look(62)
   for(const t of [-1,1]){
     const x=t*6.05
     for(const k of [-1,1]){
       const u=x+k*1.075
       for(const s of [-1,1]){
         b.bar([u,-.745,s*.66],[u,-.745,s*.79],.80,0x2c2f32,look(58));b.bar([u,-.745,s*.79],[u,-.745,s*.805],.60,0x55595c,look(140));b.bar([u,-.745,s*.80],[u,-.745,s*1.02],.26,0x3b4044,look(50))
         b.box(u-k*.30,-.60,s*.96,.62,.16,.14,dark,iron,k*.20)
       }
       b.bar([u,-.745,-.66],[u,-.745,.66],.17,0x3a3d40,look(60))
     }
     for(const s of [-1,1]){b.box(x,-.52,s*.96,.72,.22,.18,dark,iron);b.bar([x,-.40,s*.86],[x,-.22,s*.86],.46,0x17191b,look(66));b.box(x+.10,-.725,s*1.03,.22,.20,.10,0xb0b4b2,look(48))}
     b.box(x,-.46,0,.50,.24,1.70,dark,iron)
   }
   for(const [x,l,h] of [[-2.55,1.08,.50],[-.95,1.10,.60],[.20,1.15,.60],[1.33,.98,.60],[2.90,1.05,.58],[-3.75,.80,.36]])for(const s of [-1,1]){
     b.box(x,-.22-h/2,s*.98,l,h,.62,0x62696e,look(48));b.box(x,-.22-h/2,s*1.292,l-.12,h-.12,.012,0x6b7277,look(44))
     for(const k of [-1,1])b.box(x+k*(l/2-.16),-.30,s*1.302,.020,.10,.014,0x25282a,'半艶')
     if(h>.55)b.box(x,-.22-h*.80,s*1.300,.09,.07,.004,0xd9bd3a,look(40))
   }
   b.box(lead?.0:0,-.245,0,17.6,.07,2.4,0x34383b,look(70));b.box(0,-.115,0,17.98,.19,2.74,0x565b5f,look(60))
 }
 // 車体の外側。屋根の冷房、妻面、側面の札と器具まで。
 function shell(b,type){
   const lead=type==='先頭'
   for(const s of [-1,1]){
     const a=s>0?0:Math.PI,X=u=>s*u
     for(const x of [-4.5,0,4.5])side(b,x,s,true)
     for(const dx of doorX)band(b,dx,s,tint(type,dx))
     // 先頭車の後ろ寄りは、z<0 側だけ小窓がない。
     if(lead&&s<0){flat(b,-9,-7.4835,-.20,2.15,s,silver,skin);eaves(b,-9,-7.4835,s,silver,skin)}else side(b,-SMALL,s,false)
     if(lead){
       flat(b,7.4835,8.240,-.20,2.15,s,silver,skin);flat(b,8.240,8.785,1.926,2.15,s,silver,skin);flat(b,8.240,8.785,-.20,-.012,s,silver,skin);flat(b,8.775,8.792,-.012,1.926,s,silver,skin);eaves(b,7.4835,8.792,s,silver,skin)
     }else side(b,SMALL,s,false)
     for(const u of [-5.62,5.62])b.sign(X(u),1.555,s*1.4022,.30,.35,a,'社章','#1e2a78','#fff',{px:168,rough:26,art:crest})
     for(const u of [-4.5,4.5]){b.box(X(u),2.0,s*1.4015,.25,.18,.004,0xb4b8bc,look(140,10,22,128,0));for(const k of [-1,1])b.box(X(u)+k*.042,2.0,s*1.4038,.006,.18,.002,0xc9cdd0,'金属')}
     b.bar([X(-.455),2.03,s*1.400],[X(-.455),2.03,s*1.410],.110,0xc4c8cb,'金属');b.bar([X(-.455),2.03,s*1.410],[X(-.455),2.03,s*1.421],.074,0xe7e5de,look(12))
     b.move(6);b.bar([X(-.455),2.03,s*1.421],[X(-.455),2.03,s*1.4225],.060,0xff3322,lamp(3.4));b.move(0)
     b.box(X(.305),2.03,s*1.4015,.690,.190,.006,ink,look(14))
     const at=lead?-1:s
     b.bar([at*8.58,.13,s*1.399],[at*8.58,.13,s*1.404],.115,0x6b7075,look(140));b.bar([at*8.58,.13,s*1.404],[at*8.58,.13,s*1.406],.082,0x3c4044,'半艶')
     b.box(at*8.84,.13,s*1.4015,.22,.13,.005,0x26356b,look(40))
     for(const dx of doorX){
       const [l,r]=signs(type,dx)
       for(const [k,name] of [[-1,l],[1,r]])if(name){
         const wide=name==='優先席'||name==='着席',size=wide?.42:.36
         b.move(X(k)<0?1:2)
         b.decal(X(k*.325)+dx,.43,s*1.3772,size,name==='優先席'?.40:.36,a,'扉 '+name,0xf0f4f6,{px:name==='優先席'?190:150,rough:24,art:doorArt[name]})
         if(name==='優先席')b.decal(X(k*.325)+dx+X(.139),.375,s*1.3776,.042,.042,a,'ハート',0x6cc04a,{px:28,art:(p,q,h)=>heart(p,q/2,h/2,h)})
         b.move(0)
       }
       if(l==='車いす'){
         const u=dx+Math.sign(dx)*.885
         for(const [y,art,name] of [[1.65,wheelchair,'車いすの札'],[1.51,stroller,'ベビーカーの札']])
           b.sign(u,y,s*1.4022,.128,.128,a,name,'#0f63b4','#fff',{px:84,rough:24,art:(p,W,H)=>{p.rect(0,0,W,H,'#0f63b4');art(p,W/2,H*.5,H*.78)}})
       }
     }
   }
   for(const [x,l] of [[4.3,3.6],[-3.975,3.45]]){b.box(x,2.595,0,l,.13,2.0,0xc7cbcf,look(134,14));for(const k of [-1,1])b.box(x+k*l*.24,2.663,0,l*.36,.008,1.5,0x4a4f53,look(50,16,30,40,0))}
   for(const t of lead?[-1]:[-1,1]){
     b.detail(cap,look(58),t*9.0125,0,0,0x73787c,t*half)
     for(const s of [-1,1])b.box(t*9.03,1.04,s*.64,.10,2.2,.10,0x2a2d30,look(64));b.box(t*9.03,2.13,0,.10,.10,1.36,0x2a2d30,look(64))
   }
   undercarriage(b,lead)
 }
 // 客室。床・天井・座席・手すりと、近くでだけ見える金物は組を分ける。
 function cabin(b,fine,panes,ext,type){
   const lead=type==='先頭',x0=-8.95,x1=lead?7.74:8.95,arms=[]
   for(let x=-8.4;x<x1-.2;x+=1.12)arms.push(+x.toFixed(2))
   finish.ceiling(b,x0,x1,arms);finish.floor(b,x0,x1)
   const seats=[]
   for(const s of [-1,1]){
     for(const x of [-4.5,0,4.5]){
       finish.window(b,panes,x,s,true)
       if(type==='クロス')kit.cross(b,x,s);else kit.bench(b,x,s)
       kit.rack(b,x,s,2.39);seats.push([x,2.39,[s]])
     }
     for(const t of [-1,1]){
       const x=t*SMALL
       if(lead&&t>0){b.sheet(7.58,.925,s*1.302,.36,1.85,0xcfcdc9,look(33),s>0?Math.PI:0);continue}
       if(lead&&s<0)b.sheet(-8.24,.925,s*1.302,1.60,1.85,0xcfcdc9,look(33),0);else finish.window(b,panes,x,s,false)
       if(t>0){kit.bench(b,x,s,3,true);kit.rack(b,x,s,1.45)}
       else if(lead&&s>0)desk(b,x,s)
       else metal.freeSpace(b,fine,x,s,t)
       seats.push([x,1.4,[s]])
     }
     for(const dx of doorX){
       finish.doorway(b,dx,s);metal.doorside(fine,dx,s)
       for(const t of [-1,1])finish.leaf(ext,b,panes,dx+t*.325,s,t,tint(type,dx))
     }
   }
   kit.rails(b,fine,x0+.05,x1-.02,seats,doorX,x=>!lead&&x>8)
   metal.endWall(b,fine,-8.965,-1);if(!lead)metal.endWall(b,fine,8.965,1)
 }
 // 先頭車の後ろにある机と窓
 function desk(b,x,s){
   const z=s*1.10,white=0xe4e2de,r=look(30)
   b.box(x,.47,z,1.42,.94,.38,white,look(34));b.box(x,.962,z-s*.02,1.46,.036,.46,0xeeece7,r);b.box(x,.945,z-s*.245,1.46,.05,.012,0xb9bcbe,'金属')
   for(const k of [-1,0,1])b.box(x+k*.47,.46,z-s*.192,.006,.84,.006,0x5d6266,look(60));b.box(x,.05,z-s*.194,1.42,.09,.012,0x8f9396,'梨地')
   b.bar([x-.66,1.06,z-s*.20],[x+.66,1.06,z-s*.20],.028,0xcfd2d4,'鏡面');for(const k of [-1,1])b.bar([x+k*.60,.98,z-s*.20],[x+k*.60,1.06,z-s*.20],.020,0xcfd2d4,'金属')
   for(let i=0;i<3;i++)b.box(x-.30,.24+.05*i,z-s*.193,.46,.010,.008,0x4f5458,look(60))
 }
 const kinds=['先頭','中間','中間','クロス','中間','先頭'],made={},list=[]
 for(const [i,c] of cars.entries()){
   const type=kinds[i]
   let object
   if(made[type])object=repeat(made[type],root.object)
   else{
     const b=group(root.object,'車外',0),out=group(b.object,'車外',0),inn=group(b.object,'車内',2),fine=group(b.object,'車内',2),panes=group(b.object,'窓',0)
     out.object.name='外板';inn.object.name='客室';fine.object.name='客室の金物';panes.object.name='窓'
     const before={...kit.count}
     shell(out,type);cabin(inn,fine,panes,out,type)
     if(type==='先頭'){cabs(out,panes,inn);metal.partition(inn,fine,panes,7.78,1)}
     made[type]=object=b.object;b.object.name=type+'車'
     for(const g of [out,inn,fine,panes,b])g.finish()
     made[type+'席']=Object.fromEntries(Object.keys(before).map(k=>[k,kit.count[k]-before[k]]))
     yield
   }
   count.push(made[type+'席'])
   object.position.x=c;object.rotation.y=i===5?Math.PI:0
   list.push({x:c,lead:type==='先頭',out:object.getObjectByName('外板'),inn:object.getObjectByName('客室'),fine:object.getObjectByName('客室の金物')})
 }
 // 号車ごとに違う番号と、全車で同じ内容の表示器
 const plates=group(root.object,'車外',0),tags=group(root.object,'車内',2),leds=[],stop=[],map=[]
 for(const [i,c] of cars.entries()){
   const lead=kinds[i]==='先頭',dir=i===5?-1:1
   for(const s of [-1,1]){
     const a=s>0?0:Math.PI,u=lead?-dir*8.58:s*8.58
     plates.decal(c+u,1.87,s*1.4014,.47,.110,a,numbers[i],0x17191c,{px:64,rough:30,art:(p,w,h)=>p.text(numbers[i],w/2,h*.54,h*.96,w*.99,'#fff','center',700)})
     leds.push([c+s*.305,2.03,s*1.4052,.655,.164,a])
     for(const [k,dx] of doorX.entries()){
       for(const t of [-1,1])metal.doorLabel(tags,c+dx,s,t,i+1,4-k)
       const [turn,tilt]=slantTurn(s)
       for(const [q,to] of [[-.42,stop],[.10,map]]){const [x,y,z]=slant(c+dx,s,q,.02,.0295);to.push([x,y,z,.475,.268,turn,tilt])}
     }
   }
   for(const t of lead?[-dir]:[-1,1]){
     // 車端の鴨居にある号車と車号
     tags.frame([c+t*8.965,0,0],[0,0,t],[0,1,0],[-t,0,0])
     tags.sign(-.30,2.095,.0355,.200,.150,0,'車端 '+(i+1),'#1b1d20','#fff',{px:84,rough:24,art:(p,w,h)=>{p.rect(0,0,w,h,'#202326');p.text(String(i+1),w*.60,h*.33,h*.56,w*.3);p.text('号車',w*.82,h*.48,h*.13,w*.2);p.ring(w*.26,h*.32,h*.17,h*.05,'#d5542a');p.text(numbers[i],w*.5,h*.80,h*.24,w*.9)}})
     tags.frame()
   }
 }
 const joints=group(root.object,'車内',2)
 for(const c of cars.slice(0,5))metal.gangway(joints,c-9.35)
 const front=[]
 for(const dir of [1,-1]){
   const x=dir*56.07,a=dir*half
   plates.decal(x+dir*.006,.545,dir*.500,.490,.105,a,'前面 '+numbers[dir>0?0:5],0xdfe8d8,{px:72,rough:30,art:(p,w,h)=>p.text(numbers[dir>0?0:5],w/2,h*.54,h*.98,w*.99,'#fff','center',700)})
   front.push([x+dir*.0325,1.945,-dir*.392,.560,.200,a])
 }
 const lcd=cabinLCD(tags.screen('車内停車駅',608,342,stop,.92),false),route=cabinLCD(tags.screen('車内路線図',608,342,map,.92),true)
 const nose=destination(plates.screen('前面行先表示',512,186,front,1),true),flank=destination(plates.screen('側面行先表示',640,160,leds,.9),false)
 for(const g of [plates,tags,joints,root])g.finish()
 tags.object.name='車内の札'
 root.object.userData.seats=count.reduce((a,c)=>{for(const k in c)a[k]=(a[k]||0)+c[k];return a},{})
 return {root:root.object,panes:w.make(w.area('窓'),'側窓'),
   update(side,open,passenger,t,s){
     lcd(t,s);route(t,s);nose(t,s);flank(t,s)
     // 扉・貫通扉・灯火は描画側が番号で動かす。ここでは開き・側・人の位置だけを渡す。
     shared.slide.value.set(open*.65,side,root.object.position.z,passenger==null?1e4:passenger)
     const inside=passenger!=null,x=(inside?passenger:s.x)-root.object.position.x,away=Math.abs(Math.abs(s.z)-6.54)
     for(const car of list){
       const d=Math.abs(car.x-x)
       car.inn.visible=inside||d<(away<6?30:20)
       car.fine.visible=d<(inside?15:12)
       // 車内からは、隣より先の中間車の外板は見えない。
       car.out.visible=!inside||car.lead||d<14
     }
     tags.object.visible=inside||Math.abs(x)<70
   }}
}
function tint(type,dx){
 if(type==='先頭')return dx<-4?blue:green
 return Math.abs(dx)>4?blue:type==='クロス'?grey:green
}
// 見る人の左・右の扉に入る図記号
function signs(type,dx){
 if(dx<-4)return ['車いす','ベビーカー']
 if(type==='先頭')return []
 if(dx>4)return [null,'優先席']
 return type==='クロス'?[null,'着席']:[]
}
