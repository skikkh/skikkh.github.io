// 西ゲート。会期後半の固定設備。運用は協会の輸送実績報告書48頁、写真128・129・134・135頁。
// 位置を動かすときは taxi-access.js の区画と bus-terminal.js のD列を基準にする。
import * as T from './lib/three.module.min.js'
import {standFront} from './taxi-stand-front.js'
import {signShop,secondSigns229} from './taxi-stand-signs.js'
import {batch} from './scenery.js'
import {incandescent} from './fixtures.js'

const half=Math.PI/2
const steel=0xbac0c2,dark=0x353638,white=0xe3e4de,red=0xb71e36,yellow=0xe9ad22
const a1=Math.atan2(-1,-2),a2=Math.atan2(.55424,-.83236)
function axes(x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 return (u,v,y=0)=>new T.Vector3(x+c*u+s*v,y,z-s*u+c*v)
}
export const first=axes(-313.46,-289.77,a1)
export const second=axes(-589.42,-286.1,a2)
// 通常、全枠降車、11台一斉乗車は互いに排他。場内の時計から混雑の発生を推測しない。
export function taxiAllocation(use='通常'){
 if(!['通常','朝混雑','夜一斉'].includes(use))throw RangeError('運用区分が不明です')
 return {上屋側:use==='朝混雑'?'降車':'乗車',外周側:use==='夜一斉'?'乗車':'降車',
   第2:use==='朝混雑'?'早朝降車':'アプリ乗車'}
}
function kit(S,point,angle,light,round=false){
 let led,emit
 function lamp(...args){
   if(!led){
     const shape=round?new T.CylinderGeometry(.5,.5,1,16):undefined
     led=batch(S.plot,incandescent(light,[1,.982,.943],1.36,.78),shape)
     emit=put(led)
   }
   emit(...args)
 }
 function put(fn){
   return (u,v,y,w,d,h,k,r=0,pitch=0)=>{
     const p=point(u,v)
     fn(p.x,y,p.z,w,h,d,k,angle+r,pitch)
   }
 }
 function shadow(u,v,w,d,r=0,h=.018,opacity=.47,spread=.15){
   const p=point(u,v)
   S.contact(p.x,p.z,w,d,opacity,angle+r,h,spread)
 }
 function block(u,v,x,z,r){S.stop(point(u,v),point(x,z),r)}
 function rod(u,v,y,x,z,h,w,k){S.post.bar(point(u,v,y),point(x,z,h),w,k)}
 function rail(u,v,x,z,y,w,h,k,near=false){
   const p=point(u,v),q=point(x,z)
   ;(near?S.wire:S.bar)((p.x+q.x)/2,y,(p.z+q.z)/2,p.distanceTo(q),h,w,k,-Math.atan2(q.z-p.z,q.x-p.x))
 }
 return {S,point,angle,shadow,block,rod,rail,box:put(S.bar),fine:put(S.wire),pole:put(S.post),
   lamp,finish(){if(led)led.add().name='乗降場・灯具の発光面'}}
}
// 円盤、段付きの下端、ベルト収納部、継ぎ目。固定柵の開口を横断して衝突を張らない。
function belt(K,u,v,x,z,base=.009){
 const {pole,shadow,rail,block}=K,n=Math.ceil(Math.hypot(x-u,z-v)/2.06)
 for(let i=0;i<=n;i++){
   const a=u+(x-u)*i/n,b=v+(z-v)*i/n
   for(const [h,d,l,c] of [[.012,.34,.024,0x787f83],[.029,.302,.013,steel],[.047,.094,.028,0x92989b],
     [.453,.048,.788,steel],[.856,.071,.113,0x858c91],[.917,.074,.009,0xd0d2d1]]){
     pole(a,b,h+base,d,d,l,c)
   }
   shadow(a,b,.311,.311,0,base+.002)
 }
 rail(u,v,x,z,.86+base,.012,.053,red)
 block(u,v,x,z,.058)
}
// 第1の一般車。誘導員が開ける箇所はベルトを渡さず、車両のドア側に横断幅を取る。
function firstEdge(K){
 const {box,fine}=K
 // 長辺は既存の三色の標示の歩道側。点字の既存帯 v=31.91〜32.13 を覆わない。
 for(let i=0;i<54;i++){
   const u=1.8+i,edge=32.33+.0025*u
   box(u,edge,.032,.992,.158,.04,0xbcc0be,-.0025)
   box(u,edge-.074,.037,.992,.016,.032,0xd1d1cb,-.0025)
 }
 // 8月の近接。枠沿いは開放、低い側溝と切れ目。車路上の青黄線・文字には触れない。
 for(let i=0;i<54;i++){
   const u=1.8+i,v=32.54+.0025*u
   box(u,v,.021,.993,.242,.023,0xc2c5c6,-.0025)
   for(const t of [-1,1])fine(u,v+t*.119,.035,.995,.012,.008,0x787c82,-.0025)
   for(const t of [-1,1])fine(u+t*.462,v,.034,.015,.079,.005,0x83878c)
 }
 // ⑦から⑥を過ぎた所までが黄、列側の青い帯は黄色と並走する。
 box(26.47,36.19,.013,47.84,1.29,.006,0x407c9b)
 box(42.845,34.701,.013,15.09,1.685,.006,0xd4a940)
}
function firstLine(K,cones,sign){
 const {point,S}=K
 board(K,sign,58.33,37.05,half,'分岐')
 board(K,sign,58.33,37.81,half,'移設',true)
 board(K,sign,56.28,35.05,half,'閉鎖',true)
 // 8月の撮影で桟橋の左矢印、福祉の右上矢印、禁煙を一緒に確認できる角柱脇。
 const u=56.51,v=34.26
 K.box(u,v,.769,.071,.079,1.52,0xbb976c)
 K.box(u,v,.047,.262,.31,.062,0x8e8f8b)
 K.box(u+.048,v,1.294,.037,.592,.466,white)
 sign(S,point(u+.07,v,1.294),K.angle+half,0,.578,.45,'桟橋')
 K.block(u,v,u,v,.073)
 for(const [key,q] of [['福祉',33.51],['禁煙',33.88]]){
   const x=56.84,p=point(x,q)
   K.box(x,q,.032,.36,.36,.043,0xc84022)
   S.cone(p.x,.011,p.z,1,1,1,0xffffff,K.angle)
   K.box(x+.136,q,.394,.323,.037,.438,0x969795,half,-.182)
   sign(S,point(x+.16,q,.398),K.angle+half,-.182,.318,.432,key)
   K.block(x,q,x,q,.173)
 }
 // 写真128頁右下。西通路側からの折返しは既存の赤い舗装帯・ベルトの外に置く。
 for(const [a,b] of [[2.55,12.2],[13.55,22.95],[24.34,34.36],[50.75,54.42]])belt(K,a,34.67,b,34.67)
 belt(K,3.94,36.1,50.05,36.1,.016)
 belt(K,50.5,36.1,54.55,36.1)
 belt(K,2.55,37.59,53.04,37.59)
 belt(K,55.9,34.9,55.9,37.58)
 // 車路の曲がり角。既存ベルト内側を歩いて案内まで到達できる幅を残す。
 const path=(a,b)=>Array.from({length:8},(_,j)=>point(a+j*1.30,b+j*2.27))
 cones(S,path(59.1,8.15),false,.016)
 cones(S,path(60.4,7.41),false,.016)

}
// 第2の南行車が左から降ろす側。上の角を曲げた黄色鋼管、短辺の独立した基礎。
// 第2専用。半径を保った曲げ部分と直線部を同じ周上でつなぐ。
// 上面と縦材の境に二重の小口を残さない。上下の接続位置は元の鋼管に合わせる。
function secondRail229(K,light){
 const p=[],ix=[],n=10,points=[]
 // 歩行誘導帯の6 mm目地は上面以外が埋まるため、近景でだけ同じ高さに一枚で張る。
 const seams=batch(K.S.near,light.material(10,null,[1,1,1]),new T.PlaneGeometry().rotateX(-half))
 function joint(v){
  const a=K.point(-139.47,v)
  seams(a.x,.022,a.z,.29,1,.006,0x9d8450,K.angle)
 }
 function arch(x,z,t,r){
  points.push(K.point(x,z))
  // 第2の同寸法15基は曲げ・脚の頂点列を共有する。
  if(points.length>1)return
  const b=0,side=t-r
  function ring(v,h,dy,dz){
   for(let k=0;k<n;k++){
    const a=k*2*Math.PI/n,u=Math.cos(a)*.0295,l=Math.sin(a)*.0295
    p.push(u,h+l*dz,v-l*dy)
   }
  }
  ring(-t,.038,1,0)
  for(const s of [-1,1])for(let i=0;i<=7;i++){
   const a=(s<0?i:7-i)*Math.PI/14,c=Math.cos(a),d=Math.sin(a)
   ring(s*(side+r*c),.649+r*d,-s*c,d)
  }
  ring(t,.038,-1,0)
  for(let i=b;i<p.length/3-n;i+=n)for(let j=0;j<n;j++){
   const a=i+j,d=i+(j+1)%n
   ix.push(a,d,a+n,d,d+n,a+n)
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(ix);g.computeVertexNormals()
  const t=g.attributes.normal.array,h=new Int8Array(t.length)
  for(let j=0;j<h.length;j++)h[j]=Math.round(127*t[j])
  g.setAttribute('normal',new T.Int8BufferAttribute(h,3,true))
  const rail=batch(K.S.plot,light.material(10,null,[1,1,1]),g)
  for(const q of points)rail(q.x,0,q.z,1,1,1,yellow,K.angle)
  rail.add().name='タクシー第2・黄鋼管の曲げと脚'
  seams.add().name='タクシー第2・誘導帯目地'
 }
 return {arch,joint,finish}
}
function hoop(K,x,z,len,rail){
 const {rod,box,block}=K
 const r=.173,t=len/2
 for(const sign of [-1,1]){
   const a=z+sign*t
   box(x,a,.021,.238,.246,.034,0xc4c4bf)
   K.pole(x,a,.052,.083,.083,.041,0xc49937)
   K.shadow(x,a,.238,.24,0,.016,.44,.106)
 }
 rail.arch(x,z,t,r)
 rod(x,z-t,.328,x,z+t,.328,.04,yellow)
 block(x,z-t,x,z+t,.047)
}
function blackRail(K,x,z){
 for(let i=0;i<5;i++){
   const v=z-4+2*i
   K.box(x,v,.026,.152,.15,.038,steel)
   K.pole(x,v,.473,.073,.073,.875,dark)
   K.pole(x,v,.933,.081,.081,.055,0xd4ad5e)
   const cap=K.point(x,v,.964)
   K.S.top(cap.x,cap.y,cap.z,.077,.071,.077,0xc9a658)
   K.pole(x,v,.898,.077,.077,.018,0xd6d5ca)
   for(const h of [.241,.536,.821])K.fine(x,v,h,.084,.102,.063,0x302c2a)
   for(const t of [-1,1])K.fine(x+t*.054,v,.052,.022,.022,.02,steel)
   K.shadow(x,v,.15,.15,0,.015,.43,.081)
 }
 for(const h of [.241,.536,.821])K.rod(x,z-4,h,x,z+4,h,.047,dark)
 K.block(x,z-4,x,z+4,.047)
}
// 10月の通常展示では両乗車場が開くまで整列用具を出さない。
// 全枠降車・一斉乗車は混雑時だけ。時刻とは独立に車列側が選べる。
export function taxiStand(section,light,cones,use='通常'){
 const sign=signShop(light)
 standFront(section,light,kit,axes,second,a2)
 const allocation=taxiAllocation(use)
 const hour=()=>light.sceneHour??12
 const firstOpen=()=>!light.summerDrop&&hour()>=6.75&&hour()<23.5&&allocation.上屋側==='乗車'
 const secondOpen=()=>hour()>=7&&hour()<23&&allocation.第2==='アプリ乗車'
 function movable(S,active){
   S.plot.userData.taxiVisible=active
   return {...S,stop:(a,b,r)=>S.stop(a,b,r,active)}
 }
 section('タクシー第1・軒と乗車端',S=>{
   canopy(S,light,sign)
   const K=kit(S,first,a1,light)
   apron(K,light,false)
   firstEdge(K)
 })
 section('タクシー第1・一般とUDの案内と乗車列',S=>{
   firstLine(kit(movable(S,firstOpen),first,a1,light),cones,sign)
 })
 if(use==='夜一斉')section('タクシー第1・外周側の乗車待ち',S=>{
   cones(movable(S,firstOpen),Array.from({length:8},(_,j)=>first(63.48+j*1.30,6.35+j*2.27)),false,.016)
 })
 for(let j=0;j<3;j++)section('タクシー第2・乗降区画 '+(j+1),S=>{
   const K=kit(S,second,a2,light)
   const rail=secondRail229(K,light),numbers=secondSigns229(light,S.near)
   if(j===1)apron(K,light,true)
   for(let i=j*3;i<j*3+3;i++){
     const z=525+i*24
     secondGround(K,z,i,rail)
     for(const t of [-8,-4,0,4,8])hoop(K,-132.82,z+t,2.33,rail)
     for(const t of [-5,5])blackRail(K,-146.1,z+22+t)
     numberPlate(K,numbers.add,-132.82,z,-1,1+i)
     numberPlate(K,numbers.add,-146.1,z+24,1,18-i)
   }
   rail.finish();numbers.finish();K.finish()
 })
 section('タクシー第2・乗車ゾーン図と誘導帯',S=>secondWalk(kit(S,second,a2,light),sign))
 section('タクシー第2・アプリ配車待ち',S=>{
   const parts=movable(S,secondOpen)
   for(const a of [-135.39,-143.19])cones(parts,[505,507,509,511,513].map(z=>second(a,z)),false,.006)
 })
 return allocation
}

// D折曲部と同じ基準点・スパン。重なる既存の柱、屋根板、D番号箱、点字は再生成しない。
function canopy(S,light,sign){
 const p=second(-170.30,124.1),a=a2+Math.PI/3
 const K=kit(S,axes(p.x,p.z,a),a,light,true),{box,fine,lamp,rod}=K
 const step=54.25/9,top=v=>3.165+.405*(1-(v/1.414)**2)
 for(let j=0;j<9;j++){
   const u=-step*j,m=u-step/2
   // 既存8分割の円弧に合わせた押縁と、下から見える先端の返し。
   for(let n=0;n<8;n++){
     const l=1.414*(n/4-1),r=l+1.414/4,d=top(r)-top(l)
     const pitch=-Math.atan2(d,r-l),width=Math.hypot(r-l,d),y=(top(l)+top(r))/2
     box(m,(l+r)/2,y+.031,step-.012,width+.002,.013,0x334458,0,pitch)
     for(let k=0;k<6;k++)fine(u-step*k/6,(l+r)/2,y+.048,.038,width,.026,0xcdd2d4,0,pitch)
   }
   for(const t of [-1,1]){
     box(m,t*1.47,3.123,step,.035,.164,0x9fa7a9)
     fine(m,t*1.437,3.035,step,.102,.018,steel)
     fine(m,t*1.483,3.203,step,.046,.026,white)
   }
   // 8月22日付近接の丸い下面。既存バス用角形灯との二重描画を取付差分で除く。
   for(let n=0;n<8;n++){
     const v=1.414*(n/4-1)
     for(let j=1;j<=2;j++){
       const r=v+j*1.414/12,y=top(v)+(top(v+1.414/4)-top(v))*j/3
       fine(m,r,y-.032,step-.063,.027,.021,0xb8b9b9)
     }
   }
   K.pole(m,0,2.827,.161,.161,.179,0xa3a7a9)
   K.pole(m,0,2.746,.194,.194,.064,white)
   K.pole(m,0,2.708,.158,.158,.021,0x4c535a)
   lamp(m,0,2.692,.115,.115,.021,white)
   const number=[7,0,6,0,5,4,3,2,1][j]
   if(number){
     const px=u-step
     box(px+.113,0,1.916,.024,.283,.389,white)
     sign(S,K.point(px+.128,0,1.916),a+half,0,.28,.381,'柱'+number)
     box(px,-.118,1.685,.355,.021,.265,white)
   }
   if(j===0){
     K.pole(u-step,-.338,2.944,.174,.174,.099,0xe1e3de)
     K.pole(u-step,-.338,2.859,.139,.139,.072,0x5a6166)
     K.pole(u-step,-.338,2.81,.105,.105,.038,0x202532)
   }
   // 柱脚と取付部、細い縦管と巻き金物。
   const x=u-step
   for(const t of [-1,1]){
     if(t<0){
       K.pole(x,-.141,1.431,.049,.049,2.845,steel)
       for(const y of [.31,1.29,2.52])fine(x,-.139,y,.087,.074,.026,0x707679)
     }
     for(const h of [.16,2.66,2.737])fine(x,t*.11,h,.234,.022,.043,steel)
     for(const side of [-1,1]){
       fine(x+side*.096,t*.131,2.74,.044,.039,.17,0x919ba1)
       rod(x+side*.096,t*.149,2.762,x+side*.096,t*.178,2.762,.025,dark)
       fine(x+side*.117,t*.116,.055,.031,.031,.039,0x727579)
     }
   }
 }
 K.finish()
}
// 第2はバス白線の外側。鋼管の黒柵側にも平行な枠を残す。
function secondGround(K,z,i,rail){
 const {box,fine,pole,rod,lamp,block}=K
 const east=z+22
 box(-146.38,east,.014,.109,24,.009,white)
 // 黒柵の車道側は第2の斜め枠に合わせる。6m刻みの仮の短辺は重ねない。
 box(-139.47,z,.014,.294,24,.013,0xd6b567)
 for(const t of [-1.5,-.5,.5,1.5])fine(-139.47+t*.066,z,.024,.021,24,.007,0xead095)
 for(let j=0;j<80;j++)rail.joint(z-11.997+.3*j)
 if(i===8){
   box(-139.47,z+23,.014,.294,22,.013,0xd6b567)
   for(const t of [-1.5,-.5,.5,1.5])fine(-139.47+t*.066,z+23,.024,.021,22,.007,0xead095)
 }
 if(i%2!==0)return
 const x=-145.71,v=east+5
 pole(x,v,.142,.315,.315,.275,0x64696a)
 pole(x,v,3.875,.137,.137,7.24,steel)
 for(const dir of [-1,1]){
   rod(x,v,6.94,x+dir*.561,v,7.188,.063,steel)
   box(x+dir*.61,v,7.19,.602,.283,.131,0x899398)
   fine(x+dir*.61,v,7.27,.483,.238,.044,0xa6acab)
   fine(x+dir*.314,v,7.19,.132,.164,.091,0x676c6d)
   lamp(x+dir*.65,v,7.116,.499,.222,.026,white)
 }
 block(x,v,x,v,.15)
 K.shadow(x,v,.32,.32,0,.016)
}

// 青い正面枠、橙の脚、裏桟、重し。紙は脚と同じ勾配を持つ別面。
function board(K,sign,x,z,turn,key,narrow=false){
 const w=narrow ? .462 : .925,h=1.19,pitch=-.194,base=.018,cy=.755
 const c=Math.cos(turn),s=Math.sin(turn),blue=0x28669a,orange=0xd26532
 const at=(u,v,y)=>[x+u*c+v*s,z-u*s+v*c,y]
 const box=(fn,u,v,y,W,D,H,k,r=0)=>fn(...at(u,v,y),W,D,H,k,turn,r)
 const vf=.151,foot=.296
 box(K.box,0,vf,cy,w,.026,h,white,pitch)
 const d=.017
 sign(K.S,K.point(...at(0,vf+d*Math.cos(pitch),cy-d*Math.sin(pitch))),K.angle+turn,pitch,w-.012,h-.012,key)
 for(const t of [-1,1]){
   const u=t*(w/2+.012)
   box(K.box,u,.163,.699,.033,.037,1.384,blue,pitch)
   box(K.box,u,-.123,.699,.029,.032,1.39,orange,-.236)
   box(K.fine,u,.03,1.322,.046,.076,.055,steel)
   box(K.fine,u,0,.181,.027,.526,.022,steel)
   box(K.fine,u,foot,.055,.039,.042,.067,orange,pitch)
   box(K.fine,u,-.284,.055,.036,.038,.071,0x4d5158,-.236)
   box(K.fine,0,vf+t*h*.5*Math.sin(pitch),cy+t*h*.5*Math.cos(pitch),w+.018,.041,.023,blue,pitch)
 }
 for(const y of [.163,.77])box(K.fine,0,-.123+(y-.699)*.241,y,w,.029,.031,blue)
 for(const y of [.063,.124]){
   box(K.box,0,-.036,y,w*.82,.342,.057,0x9c9d99)
   box(K.fine,0,.136,y,w*.258,.006,.021,0x4a4d50)
 }
 K.shadow(x,z,w,.517,turn,base,.48,.23)
 // 第2の案内板は幅方向に脚の奥行を二重に加えない。足の外端までを前後と中央の3本で覆う。
 if(key==='位置'||key==='案内'){
   for(const v of [-.274,.006,.286]){
     const l=at(-w*.5-.012,v),r=at(w*.5+.012,v)
     K.block(l[0],l[1],r[0],r[1],.047)
   }
 }else{
   const l=at(-w*.5,0),r=at(w*.5,0)
   K.block(l[0],l[1],r[0],r[1],.293)
 }
}
function numberPlate(K,sign,x,z,d,n){
 const y=.562
 K.box(x+d*.058,z,y,.021,.36,.276,0xe4e1da)
 for(const t of [-1,1]){
   K.fine(x+d*.047,z+t*.13,.75,.022,.012,.194,0x767772)
   K.fine(x+d*.026,z+t*.13,.847,.062,.015,.016,0x888988)
   K.fine(x+d*.071,z+t*.13,.68,.009,.015,.015,steel)
 }
 sign(K.S,K.point(x+d*.071,z,y),K.angle+d*half,0,.35,.266,n)
}
function secondWalk(K,sign){
 // 北端への誘導帯を、白テント東西の通路から続く既設の黄線まで結ぶ。
 const x=-139.47
 K.box(x,474.05,.014,.294,77.8,.013,0xd6b567)
 for(const t of [-1.5,-.5,.5,1.5])K.fine(x+t*.066,474.05,.024,.021,77.8,.007,0xead095)
 // 立て看板の右脚をDの黄線の外に納める。待機帯の真ん中の位置と方向は変えない。
 board(K,sign,-136.82,511.52,Math.PI,'位置')
 board(K,sign,-199.76,435.99,-half,'案内')
}

// 上空写真・既存路面に含まれる車両と影を、列の下で二重に見せない。
// 深度を白線より下に保つ。軒と双灯の間接光は本体と同じ power に追従する近似。
function apron(K,light,app){
 const x=app?-139.47:29.2,z=app?631.5:36.38
 const width=app?13.23:55.7,depth=app?237:7.75
 const center=K.point(x,z,app ? .007 : .009)
 const g=new T.PlaneGeometry(width,depth)
 g.rotateX(-half);g.rotateY(K.angle);g.translate(center.x,center.y,center.z)
 const material=light.material(17,null,app?[.325,.329,.336]:[.313,.315,.327])
 material.fragmentShader=material.fragmentShader.replace('vec3 base=tint*col;',
   'vec3 base=tint*col*(.763+.273*texture2D(grain,P.xz*.95).g+.163*texture2D(grain,P.xz*4.17).r);')
 const exposure=app?
   'vec2 loc=P.xz+vec2(589.42,286.10);float dx=dot(loc,vec2(-.83236,-.55424))+145.71;float dz=mod(dot(loc,vec2(.55424,-.83236))-552.+24.,48.)-24.;float f=1.+(dx*dx+dz*dz)/102.;':
   'vec2 loc=P.xz+vec2(313.46,289.77);float r=dot(loc,vec2(-.44721360,-.89442719))-32.86;float f=1.+r*r*.023;'
 material.fragmentShader=material.fragmentShader.replace('if(any(isnan(result))',
   'if(power>0.){'+exposure+' result+=power*(base*vec3(.87,.81,.73)+vec3(.041,.038,.032))/(f*f);} if(any(isnan(result))')
 const surface=new T.Mesh(g,material)
 surface.name=app?'アプリ乗車ゾーン・待合舗装':'一般乗車ゾーン・待合舗装'
 K.S.plot.add(surface)
}
