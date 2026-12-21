// C15 前庭。点群06OC95880B/Cと既設のsteps。店の左手前が原点に近い。
// 店の x は窓に向かって右、z は列の側。庭の u,d は australia-arch と共通。
import * as T from './lib/three.module.min.js'
import {vert,varying,air,shade} from './light.js'

const c=-.99433920747,s=.10625133529,X=-102.96172333,Z=-254.71366882,b=.866025404
const yard=(u,y,d)=>[X+c*u+s*d,y,Z-s*u+c*d]
const shop=(x,y,z)=>yard(9.22-.5*x+b*z,y,15.1-b*x-.5*z)
const cart=(x,y,z)=>shop(-1.95-z,y,-1.78+x)
const face=x=>-.0106+.00496*x
const bays=[[.438,2.038],[2.237,3.837],[4.044,5.746],[6.072,7.774],[7.978,9.576],[9.78,11.379]]
const parasols=[1.66,4.47,7.33,10.11]
// 竣工写真は収納時。会期中の開傘状態で窓口まで抜けられる列を採る。
const belts=[
 [[-.12,1.68],[2.06,1.68],[3.4,1.68],[5.25,1.68],[6.93,1.68]],
 [[10.52,1.68],[10.52,3.18],[8.7,3.29],[7,3.34],[5.17,3.36],[3.47,3.36],[1.72,3.36]],
 [[-.12,1.68],[-.12,2.58],[1.72,2.58],[3.46,2.58],[5.18,2.55],[7.05,2.51],[8.96,2.45]],
 [[1.72,3.36],[3.45,4],[5.22,4.2],[7.05,4.19],[8.66,3.96]]
]
const menu=[.14,4.05]
// ES Global 舞台からの逆方向と Buchan の高所。可動席の中心・角度は近似。
const seating=[
 [8.08,-.54,1,.3,3],[10.53,-.43,0,.1,3],[14.96,-.32,1,1.8,3],
 [17.3,-.3,1,.65,3],[19.33,.06,0,1.35,2],
 [8.42,2.15,0,.82,3],[10.94,2.29,1,1.42,3],[13.38,1.85,0,.38,3],
 [15.87,2.08,1,1.8,3],[18.66,2.02,1,.25,3],
 [12.42,4.29,0,2.32,3],[15.28,4.27,0,.73,3],[18.06,4.24,1,.31,3]
]
function chairAt(row,i){
 const [u,d,,start,n]=row,a=start+Math.PI*2*i/n,r=.67+.052*Math.sin(u*i+3*d)
 return [u+r*Math.sin(a),d+r*Math.cos(a),a+.11*Math.sin(2*u+i)]
}
function nearLine(x,z,a,h,j,k,r){
 const dx=j-a,dz=k-h,t=Math.max(0,Math.min(1,((x-a)*dx+(z-h)*dz)/(dx*dx+dz*dz)))
 return (x-a-dx*t)**2+(z-h-dz*t)**2<r*r
}
export function retailWay(xw,zw){
 if(xw< -125||xw> -100||zw< -278||zw> -250)return
 const u=c*(xw-X)-s*(zw-Z),d=s*(xw-X)+c*(zw-Z)
 const x=-.5*(u-9.22)-b*(d-15.1),z=b*(u-9.22)-.5*(d-15.1)
 if(x> -2.64&&x< -.93&&z> -3.72&&z<.13)return false
 if(x>-.4&&x<11.9&&z> -4.6&&z<.29)return false
 if(x>=11.9&&x<18.13&&z> -4.16&&z<.29-.3665*(x-11.716))return false
 if(x>-.65&&x<11.96&&z>=.29&&z<4.72){
  if(Math.abs(x-menu[0])<.71&&Math.abs(z-menu[1])<.34)return false
  for(const a of parasols)if((x-a)**2+(z-1.64)**2<.095)return false
  for(const path of belts)for(let i=1;i<path.length;i++){
   const a=path[i-1],q=path[i]
   if(nearLine(x,z,a[0],a[1],q[0],q[1],.157))return false
  }
  // 既設地図の庇の真下だけ、窓前の水平な歩道に戻す。
  if(x>=0&&x<=11.71&&z<1.49)return true
 }
 if(u<6.44||u>20.6||d< -1.8||d>5.71)return
 for(const a of seating){
  if(Math.abs(a[0]-u)>1.28||Math.abs(a[1]-d)>1.28)continue
  if((u-a[0])**2+(d-a[1])**2<.3025)return false
  for(let i=0;i<a[4];i++){
   const [h,k]=chairAt(a,i)
   if((u-h)**2+(d-k)**2<.1764)return false
  }
 }
 // 軒の投影が通行セルを覆う範囲。舞台・手すり・既設の弧状ベンチには広げない。
 if(u<19.51&&d>.54)return true
}

// 共有の階段・案内の index は差し替えた箇所だけ保存。元の窓枠・天板・庇を残す。
function openings(ring){
 const main=ring.find(m=>m.userData.group===101)?.geometry
 const sign=ring.find(m=>m.userData.group===206)?.geometry
 const patches=[]
 function patch(g,count,ranges,test){
  if(g?.index?.count!==count*3)return false
  const p=g.attributes.position,I=g.index.array,at=[]
  for(const [from,to] of ranges)for(let f=from;f<=to;f++){
   for(let j=f*3;j<f*3+3;j++){
    const t=I[j],x=p.getX(t)-X,z=p.getZ(t)-Z,u=c*x-s*z-9.22,d=s*x+c*z-15.1
    if(!test(-.5*u-b*d,p.getY(t),b*u-.5*d,f))return false
   }
   at.push([f*3,I[f*3+1],I[f*3+2]])
  }
  patches.push([g.index,at])
  return true
 }
 const windows=bays.map((_,i)=>[24830+i*12,24831+i*12])
 if(!patch(main,46251,[...windows,[24780,24787]],(x,y,z,f)=>{
  if(f<24830)return x>11.68&&x<18&&Math.abs(z-.048+.3665*(x-11.716))<.026
  const [l,r]=bays[Math.floor((f-24830)/12)]
  return Math.min(Math.abs(l-x),Math.abs(r-x))<.02&&Math.abs(z-face(x)+.333)<.019&&y>1.16&&y<2.19
 }))return
 const letters=patch(sign,10714,[[8732,9043],[9627,10106]],(x,y,z)=>x>.48&&x<3.61&&y>2.91&&y<3.33&&z>-.13&&z<.04)
 function toggle(open){
  for(const [index,at] of patches){
   const I=index.array
   for(const [j,a,h] of at){I[j+1]=open?I[j]:a;I[j+2]=open?I[j]:h}
   const positions=at.map(tri=>tri[0]),lo=Math.min(...positions),hi=Math.max(...positions)
   index.addUpdateRange(lo,hi-lo+3)
   index.needsUpdate=true
  }
 }
 return {toggle,letters}
}

const tau=2*Math.PI,black=0x24252a,steel=0xb5b7af,white=0xf8f4e9,teak=0x995139,cream=0xe7ccb0
const wood=-1,metal=-2,glow=-3,inside=-4,lamp=-5,goods=-6
// 各距離の不透明面をひとまとめにする。薄物・ガラスだけ最後に描画。
function batch(){
 const P=[],C=[],U=[],J=[]
 function quad(a,b,c,d,col,k=0,uv){
  const n=P.length/3,r=(col>>16)/255,g=(col>>8&255)/255,h=(col&255)/255
  for(const q of [a,b,c,d]){P.push(...q);C.push(r,g,h)}
  if(uv)U.push(...uv)
  else U.push(k,0,k,0,k,0,k,0)
  J.push(n,n+1,n+2)
  if(d!==a)J.push(n,n+2,n+3)
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(J);g.computeVertexNormals()
  return g
 }
 return {quad,geometry}
}
function kit(solid,glass,point){
 function quad(a,b,c,d,...t){const q=point(...a);solid.quad(q,point(...b),point(...c),a===d?q:point(...d),...t)}
 function pane(a,b,c,d,col,k){glass.quad(point(...a),point(...b),point(...c),point(...d),col,k)}
 function box(x,y,z,w,h,d,col,k){
  const a=x-w/2,r=x+w/2,l=y-h/2,t=y+h/2,f=z+d/2,j=z-d/2
  const A=point(a,l,f),B=point(r,l,f),C=point(r,t,f),D=point(a,t,f)
  const E=point(a,l,j),F=point(r,l,j),G=point(r,t,j),H=point(a,t,j)
  solid.quad(A,B,C,D,col,k);solid.quad(F,E,H,G,col,k)
  solid.quad(B,F,G,C,col,k);solid.quad(E,A,D,H,col,k)
  solid.quad(D,C,G,H,col,k);solid.quad(E,F,B,A,col,k)
 }
 function rod(a,b,r,col,k=0,n=6,t=r,cap=false){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=Math.hypot(x,y,z)
  if(len<1e-6)return
  const h=Math.hypot(x,z),u=h?z/h:1,v=h?-x/h:0
  let A,B
  const oa=cap&&point(...a),ob=cap&&point(...b)
  for(let i=0;i<=n;i++){
   const cos=Math.cos(i*tau/n),sin=Math.sin(i*tau/n)
   const dx=u*cos+y*v*sin/len,dy=h*sin/len,dz=v*cos-y*u*sin/len
   const l=point(a[0]+dx*r,a[1]+dy*r,a[2]+dz*r),m=point(b[0]+dx*t,b[1]+dy*t,b[2]+dz*t)
   if(i){
    solid.quad(A,l,m,B,col,k)
    if(cap){solid.quad(oa,l,A,oa,col,k);solid.quad(ob,B,m,ob,col,k)}
   }
   A=l;B=m
  }
 }
 function cyl(x,y,z,r,h,col,k=0,n=10,t=r){rod([x,y-h/2,z],[x,y+h/2,z],r,col,k,n,t,true)}
 function oval(x,y,z,w,h,d,col,k=0,n=8,m=5){
  let last
  for(let i=0;i<=m;i++){
   const angle=Math.PI*(i/m-.5),r=Math.cos(angle),layer=[]
   for(let j=0;j<n;j++)layer.push(point(x+w*r*Math.sin(j*tau/n),y+h*Math.sin(angle),z+d*r*Math.cos(j*tau/n)))
   if(last)for(let j=0;j<n;j++){
    const l=(j+1)%n
    solid.quad(last[j],last[l],layer[l],layer[j],col,k)
   }
   last=layer
  }
 }
 function shadow(x,z,w,d,y=.038){
  glass.quad(point(x-w,y,z+d),point(x+w,y,z+d),point(x+w,y,z-d),point(x-w,y,z-d),0x1a1214,0,[-2,-1,-2,1,-4,1,-4,-1])
 }
 function print(x,y,z,w,h,rect){
  const [a,f,r,t]=rect
  quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],0xffffff,0,
   [a,t,r,t,r,f,a,f].map((v,i)=>i%2?1-v/1024:v/1024))
 }
 return {quad,box,rod,cyl,oval,shadow,pane,print}
}

function shopPrint(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const g=canvas.getContext('2d')
 function text(x,y,h,label,width,color='#25242a',weight=500){
  g.font=weight+' '+h+'px Arial, "Hiragino Kaku Gothic ProN", sans-serif'
  g.fillStyle=color;g.fillText(label,x,y,width)
 }
 function dot(x,y,r,col,h=r,angle=0){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,h,angle,0,tau);g.fill()
 }
 function line(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function logo(x,y,r,plain=false){
  const red=plain?'white':'#e94128'
  g.save();g.translate(x,y);g.scale(r,r)
  g.lineCap='round'
  for(const [size,width,a,t,col] of [[.7,.21,1,4.29,plain?'white':'#ec237e'],[.416,.137,0,tau,red],[.171,.115,0,tau,red]]){
   g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.ellipse(0,0,size*1.06,size,-.15,a,t);g.stroke()
  }
  for(const [i,col] of ['#ffc038','#5985b7','#da2d29','#ffd53d','#85bae4','#e8311d','#ffdb4b','#85bae4','#e62e25','#fbc140','#6295bf','#dc2035'].entries()){
   const a=4.72+i*.41
   dot(.97*Math.cos(a),Math.sin(a),i<7?.153:.07,plain?'white':col,i<7?.114:.052,a)
  }
  g.restore()
 }
 function food(x,y,type){
  g.save();g.translate(x,y)
  dot(0,0,43,'#dbc5a4')
  if(type===0){
   for(const i of [-1,1]){
    g.save();g.rotate(i*.33)
    line(i*13-13,-20,27,42,'#49291e');line(i*13-10,-16,21,33,'#fcd671');line(i*13-10,-1,21,3,'#f8f6dc')
    g.restore()
   }
  }else if(type===1){
   for(let j=0;j<2;j++){
    g.beginPath();g.moveTo(-35,17-20*j);g.lineTo(31,17-20*j);g.lineTo(-8,-12-20*j);g.fillStyle='#dc923f';g.fill()
    line(-34,17-20*j,66,4,'#994819')
   }
  }else if(type===2){
   dot(1,7,35,'#a45d27',23);dot(0,-3,37,'#f8cb75',20);dot(0,-6,23,'#b32518',14)
  }else if(type===3){
   line(-23,-14,45,45,'#9a5029')
   for(let i=0;i<12;i++){
    g.save();g.rotate(Math.sin(i)*.46);line(-26+4.2*i,-31,5,43,'#ffcb48');g.restore()
   }
   dot(7,2,16,'#b82d17',7)
  }else if(type===4){
   for(const [i,col] of ['#bf6b2b','#8dae49','#4b2718','#fbb63b','#d4351d','#bf6420'].entries())dot(0,22-i*7,32,col,9)
   dot(0,-19,31,'#ec9f48',14)
  }else{
   g.rotate(-.33);dot(0,6,40,'#a24a1f',19);dot(0,0,39,'#f2ac4e',16)
   for(let i=0;i<10;i++)dot(-30+i*6.3,Math.sin(i)*4,5,i%3?'#fff1db':'#6f9021',7)
  }
  g.restore()
 }
 for(let j=0;j<2;j++){
  g.save();g.translate(j*512,0);g.beginPath();g.rect(0,0,512,660);g.clip()
  line(0,0,512,660,'#fffefa')
  for(const [x,y,r,col] of [[192,66,53,'#a7c9de'],[45,176,56,'#f79c85'],[1,362,39,'#ffe1a0'],[60,524,54,'#99bed9'],[216,624,43,'#f89074'],[366,661,55,'#ffe395'],[466,614,33,'#94c7dd']])dot(j?512-x:x,y,r,col,r*.86,-.27)
  logo(213,33,23);text(244,34,16,'AUSTRALIA',90);text(244,45,7,'EXPO 2025 OSAKA, KANSAI',90)
  line(50,68,412,1,'#333');text(212,91,16,'カ フ ェ コ コ',95)
  text(64,145,46,j?'ドリンクメニュー':'フードメニュー',382,'#252326',700)
  line(50,165,412,1,'#333')
  if(!j){
   text(22,305,12,"FOUR’N TWENTY PIE",131,'#362e23',700)
   for(const [i,[title,price]] of [['ラミントン','600'],['ホットサンド|トースト','1000'],['オージー・|ミート・パイ','850'],['フレンチ|フライ','850'],['ビーフブリスケット|バーガー','1750'],['クロコダイルロール','1650']].entries()){
    const x=22+i%2*246,y=201+Math.floor(i/2)*123
    title.split('|').forEach((str,i)=>text(x,y+i*20,18,str,132,'#232022',650))
    text(x,y+46,16,'¥'+price,100);food(x+175,y+25,i)
    for(let h=0;h<3;h++)line(x,y+56+h*6,[93,81,61][h],2,'#938d88')
    for(let h=0;h<[3,2,2,1,3,3][i];h++)dot(x+7+h*15,y+84,5,'#248194')
   }
   ;['フィッシュ ＆ チップス','ミックス リーフサラダ','オージー エビサラダ'].forEach((name,i)=>{
    text(18+164*i,583,14,name,118);text(18+164*i,603,14,['¥1800','¥300','¥1900'][i],70)
    for(let j=0;j<4;j++)line(19+i*164,613+5*j,73-j*8,1.8,'#918981')
    dot(134+164*i,613,34,'#f1dcbf')
    for(let j=0;j<12;j++){
     const a=j*2.4,r=j*2.1
     dot(134+164*i+r*Math.cos(a),610+r*Math.sin(a),8,i===0?(j%2?'#b46927':'#ffbe4b'):(i===2&&j%3?'#d9a269':j%3?'#678638':'#495320'),6,a)
    }
   })
  }else{
   line(19,274,222,222,'#fceadf')
   line(19,171,222,98,'#e6f4f9')
   text(188,295,13,'R       L',45)
   text(144,192,11,'（ワンサイズ提供）',94)
   for(const [x,y,title,items] of [[21,192,'アイスドリンク',['アイスカフェラテ','アイスロングブラック','エスプレッソ ＆ トニック']],[21,295,'ホットドリンク',['ホットカフェラテ','フラットホワイト','カプチーノ','ロングブラック（ブラックコーヒー）','モカ','チャイラテ','ベビーチーノ','エスプレッソ','リストレット','ココ・マジック','ホットチョコレート','季節の紅茶（ホットのみ）']],[21,517,'ソフトドリンク',['カピ・コーラ','カピ・レモネード','カピ・ブラッドオレンジ','','','','ボトルウォーター']],[266,192,'ビール',['','','クーパーズ マイルドエール','クーパーズ パシフィックペールエール','']],[266,346,'白ワイン',['グラント・バージ シャルドネ']],[266,439,'赤ワイン',['グラント・バージ シラーズ']],[266,541,'カクテル',[]]]){
    text(x,y,17,title,200,'#232022',700)
    items.forEach((str,i)=>{
     if(str)text(x,y+19+16*i,12,str,158)
     else line(x,y+14+16*i,141,4,'#ccc6bc')
     if(y===192&&x===21&&i===0)text(x+171,y+19+16*i,11,'¥650',39)
     else line(x+172,y+14+16*i,y===295?16:29,2.6,'#948d81')
     if(y===295&&(i<6||i===10))line(x+201,y+14+16*i,16,2.6,'#948d81')
    })
    if(!items.length)for(let i=0;i<4;i++)line(x,y+17+12*i,160-i*9,3,'#77716d')
   }
   for(let i=0;i<6;i++){
    const x=151+11*i
    line(x,491,9,13,['#eae6cc','#dfba5a','#fcaa24','#fb8f3f','#92231b','#392b29'][i]);line(x+2,484,4,8,'#c5b28d')
   }
   for(const [x,y,color] of [[365,329,'#936f37'],[359,421,'#551a28'],[386,421,'#591423']]){
    line(x,y-34,17,35,color);line(x+5,y-54,7,23,color);line(x+1,y-23,15,12,'#f6d996')
   }
  }
  g.restore()
 }
 line(0,664,768,175,'#fffdfa');logo(112,750,66)
 text(224,755,58,'A U S T R A L I A',388,'#706c6b',400)
 text(224,793,24,'EXPO 2025 OSAKA, KANSAI',388,'#706c6b',400)
 logo(736,749,68)
 line(780,670,236,170,'#414935');logo(899,754,49,true)
 text(825,693,17,'A U S T R A L I A',145,'white')
 for(let j=0;j<2;j++){
  line(j*144,846,140,178,'#fffcfa')
  for(const [k,str] of (j?['PICK UP','COFFEE']:['FOOD','PICK UP']).entries())
   for(let i=0;i<str.length;i++)text(144*j+44+29*k,870+21*i,19,str[i],19)
 }
 line(300,851,286,160,'#d37d73')
 line(307,858,272,146,'#fffcf3')
 for(let j=0;j<3;j++)for(let i=0;i<21-j*3;i++){
  if(i%6===4)continue
  line(325+11*i,880+j*28,7+(i%3),j?9:12,j?'#847665':'#423326')
 }
 line(588,840,436,7,'#a8a28d')
 text(414,987,23,'¥',30);line(446,974,59,8,'#645049')

 line(600,852,416,88,'#ae3f19');line(606,858,404,76,'#f6bd4e');text(615,912,52,"FOUR’N TWENTY",390,'#322537',800)
 line(602,947,193,76,'#fffaf4')
 text(635,966,18,'Barnes Naturals',127,'#67472e',600)
 text(644,977,11,'AUSTRALIAN',105,'#67472e');text(624,996,24,'MANUKA',151,'#49212d',800)
 text(631,1009,13,'ACTIVE HONEY',141,'#532031',600);line(602,1012,193,11,'#462055')
 line(800,947,222,74,'#7c99b4');text(803,967,21,'KOALA DARUMA',214,'white',700)
 for(let i=0;i<4;i++)line(812,975+i*9,183-i%3*29,3,'#e9edf4')

 const tex=new T.CanvasTexture(canvas)
 tex.anisotropy=4
 return tex
}

// 既設の文字では O の中まで塞がっている。厚みと抜きを分けて発光面を作る。
function cafeSign({quad,box}){
 function stroke(x,y,u,v,t=.061){
  const f=t*.5/Math.hypot(x-u,y-v),a=(y-v)*f,b=(u-x)*f
  const p=[[x+a,y+b],[x-a,y-b],[u-a,v-b],[u+a,v+b]]
  const sides=z=>p.map(([x,y])=>[x,y,z])
  const front=sides(.029),back=sides(-.078)
  quad(...front,white,glow);quad(...back,0xb2ada0)
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   quad(front[j],front[k],back[k],back[j],0x8b8b81,metal)
  }
 }
 function arc(x,open){
  const a=open?.71:0,n=24
  function at(i,r){const q=a+i*(tau-2*a)/n;return [x+r*.96*Math.cos(q),3.135+r*Math.sin(q)]}
  for(let i=0;i<n;i++){
   const ring=z=>[at(i,.17),at(i+1,.17),at(i+1,.11),at(i,.11)].map(p=>[...p,z])
   const f=ring(.029),g=ring(-.078)
   quad(...f,white,glow);quad(...g,0xb6b4ae)
   for(const [j,k] of [[0,1],[2,3],...(open&&i===0?[[3,0]]:[]),...(open&&i===n-1?[[1,2]]:[])])
    quad(f[j],f[k],g[k],g[j],0x8a8b82,metal)
  }
 }
 box(2.04,2.962,-.037,3.2,.036,.07,black)
 arc(.685,true)
 stroke(.89,2.969,1.036,3.286);stroke(1.03,3.286,1.163,2.969)
 stroke(.94,3.073,1.11,3.073,.049)
 for(const x of [1.262,1.588]){
  stroke(x,2.973,x,3.296);stroke(x-.027,3.268,x+.205,3.268,.056)
  stroke(x,3.137,x+.18,3.137,.053)
  if(x>1.5)stroke(x-.027,2.996,x+.207,2.996,.057)
 }
 for(const x of [2.133,2.897]){
  stroke(x,2.974,x,3.296);stroke(x+.004,3.091,x+.229,3.282)
  stroke(x+.095,3.166,x+.231,2.98)
  arc(x+.488,false)
 }
}
function shell(k,letters){
 const {box,quad,rod,cyl}=k
 const timbers=[0xa9694b,0x8b4b34,0x9a5a43,0x97543d,0xb26b52,0x915037,0xaa6846]
 function slats(a,d,x,z,n,base,top,open){
  const dx=(x-a)/n,dz=(z-d)/n,l=Math.hypot(dx,dz)
  for(let j=0;j<n;j++){
   const p=(h,t,y)=>[a+dx*(j+h)-dz/l*t,y,d+dz*(j+h)+dx/l*t]
   if(!open){
    const right=a+dx*(j+1),left=a+dx*j
    const cut=bays.some(([u,v])=>left<v&&right>u)
    if(cut&&top<2.4&&base>1)continue
   }
   const col=timbers[(j*17+Math.floor(j/5))%7],b=p(.16,.054,base),r=p(.84,.054,base),q=p(.84,.054,top),h=p(.16,.054,top)
   const i=p(.16,0,base),m=p(.84,0,base),u=p(.84,0,top),v=p(.16,0,top)
   quad(b,r,q,h,col,wood);quad(i,b,h,v,col,wood);quad(r,m,u,q,col,wood)
   quad(h,q,u,v,teak,wood)
   if(open)quad(m,i,v,u,col,wood)
  }
 }
 for(const [y,h] of [[.05,1.149],[1.149,2.21],[2.22,2.939]]){
  slats(-.126,-.002,11.716,.055,169,y,h,false)
  if(h<1.16||y>2.2)quad([-.127,y,-.001],[11.714,y,.057],[11.714,h,.057],[-.127,h,-.001],0x36221d)
 }
 box(-.148,1.493,-2.377,.021,2.89,4.75,0x311e1b)
 slats(-.157,-4.741,-.172,.016,68,.054,2.937,true)
 slats(11.707,.056,17.958,-2.238,94,.07,2.939,true)
 for(const h of [.11,1.04,2.22,2.88])rod([11.697,h,.01],[17.944,h,-2.276],.036,black,metal,4)
 for(const i of [0,1,2,3]){
  const x=11.71+i*2.047,z=.012-i*.75
  box(x,1.49,z-.08,.075,2.91,.085,black,metal)
 }
 box(11.593,1.13,-1.375,.075,2.17,2.65,0x736e63,metal)
 box(5.87,1.08,-2.59,11.54,2.16,.05,0x8a8780,inside)
 box(5.86,1.12,-.4,11.48,.118,.315,0xbab3a8,metal)
 box(5.86,2.148,-1.34,11.48,.03,2.46,0x9d9b8e,inside)
 box(5.78,.044,.021,11.85,.088,.077,black)
 for(const z of [-.35,-.78,-1.22,-1.65,-2.09,-2.43])box(5.854,2.685,z,11.52,.027,.032,0xa9afb1,metal)
 for(const x of [6.66,7.18,7.7]){
  box(x,3.05,-.35,.12,.09,.34,black)
  rod([x,3.12,-.41],[x,3.36,-.09],.118,0x33343c,metal,10,.097,true)
  rod([x,3.36,-.09],[x,3.38,-.065],.081,steel,metal,10,.081,true)
 }
 for(const [i,[l,r]] of bays.entries()){
  const x=(l+r)/2,z=face(x),w=r-l
  box(x,1.174,z-.103,w+.014,.04,.399,0xc17b50,wood)
  box(x,2.168,z+.07,w+.015,.028,.78,0x252123)
  for(const a of [l,r])box(a,1.68,z-.121,.034,1.024,.4,0x272328,metal)
  box(x,2.137,z-.31,w-.018,.042,.038,steel,metal)
  box(x,2.111,z-.327,w-.098,.012,.017,0xffedd1,lamp)
  if(i===1||i===4){
   const left=i===4?x:l+.018
   for(const a of i===4?[x,r-.033]:[l+.033,x,r-.033])box(a,1.65,z-.229,.032,.97,.042,0xd6d3cd,metal)
   for(const y of [1.225,2.095])box(x,y,z-.234,w-.045,.053,.058,0xe2ddd9,metal)
   const a=z-.212
   k.pane([left,1.241,a],[r-.018,1.241,a],[r-.018,2.084,a],[left,2.084,a],0xc7e0e9,1)
  }
 }
 if(letters)cafeSign(k)
}

function kitchen(k){
 const {box,rod,cyl,oval,quad,print}=k
 // 引違い窓のレール、木部の小ビス。
 for(const [l,r] of bays){
  const x=(l+r)/2,z=face(x)
  box(x,1.201,z-.287,r-l-.035,.016,.024,steel,metal)
  for(const a of [l-.075,r+.075])for(const y of [.17,.961,1.296,2.116,2.363,2.812])
   rod([a,y,face(a)+.052],[a,y,face(a)+.071],.007,steel,metal,5,.007,true)
 }
 // 第一窓の換気フード、ステンレスの折り返しとフィルタ。599.566秒。
 box(1.37,1.961,-1.96,2.48,.41,.8,steel,metal)
 box(1.37,1.733,-1.928,2.42,.08,.71,0x373735)
 box(1.37,1.678,-1.603,2.35,.044,.08,0x888886,metal)
 box(1.37,1.923,-1.551,.237,.073,.021,0xd3cbbf)
 for(let j=0;j<4;j++)box(1.303+j*.046,1.922,-1.531,.022,.022,.02,j===3?0x76382e:0x2a4831)
 for(let i=0;i<14;i++)box(.36+i*.153,1.536,-2.49,.14,.297,.05,0x979995,metal)
 box(1.43,1.105,-2.101,2.6,.113,.73,0x717475,metal)
 for(let i=0;i<4;i++)cyl(.66+i*.46,1.249,-2.01,.18,.19,i===0?steel:0x484944,metal,12)
 box(.18,1.699,-1.4,.071,1.018,2.21,0xb5b2a6,inside)
 box(.36,2,-.923,.242,.26,.728,white,inside)
 for(let i=0;i<5;i++)box(.486,1.908+i*.018,-.93,.02,.009,.546,0x494745)
 // 第二窓、上下の容量が異なる二つの保温・陳列部。620.954秒と624.958秒。
 const a=3.043
 box(a,1.674,-.964,1.526,.953,.031,0x5b5550,metal)
 box(a,1.259,-.569,1.521,.084,.593,steel,metal)
 box(a,2.038,-.62,1.512,.137,.634,steel,metal)
 for(const x of [2.292,a,3.786])box(x,1.654,-.569,.027,.82,.603,steel,metal)
 for(const y of [1.315,1.519,1.724,1.926]){
  box(2.669,y,-.648,.713,.013,.436,steel,metal)
  for(let j=0;j<16;j++)rod([2.338+j*.044,y,-.445],[2.338+j*.044,y,-.319],.003,steel,metal,4)
  rod([2.312,y,-.318],[3.027,y,-.318],.007,steel,metal,6)
  box(2.669,y-.013,-.314,.685,.009,.012,0xffd78f,lamp)
 }
 for(const y of [1.321,1.584,1.942])box(3.41,y,-.592,.692,.012,.54,steel,metal)
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
  const x=2.403+i*.175,y=1.323+j*.205,z=-.46
  if(j<2){
   // 膨らんだ袋に沿って帯を曲げ、折り目の上端を三角に立てる。
   const tilt=.016*Math.sin(3*i+j*4)
   const at=(u,v,d=0)=>[x+u*.085,y+v,z+.105-.043*u*u-.1*v+d]
   for(let h=0;h<6;h++){
    const u=h/3-1,l=u+1/3
    const top=t=>.148-.064*Math.abs(t-.12)+tilt*t
    quad(at(u,0),at(l,0),at(l,top(l)),at(u,top(u)),white,goods)
    const band=t=>.052-.023*t*t+tilt*t
    const point=(k,h)=>at(k*.89,band(k)+h,.0025)
    const l0=(601+413*h/6)/1024,l1=(601+413*(h+1)/6)/1024
    quad(point(u,0),point(l,0),point(l,.036),point(u,.036),0xffffff,0,[l0,.083,l1,.083,l1,.167,l0,.167])
   }
   for(const side of [-1,1])quad(at(side,0),at(side,.079),[x+side*.077,y+.072,z-.075],[x+side*.08,y,z-.09],0xece5d3,goods)
   quad(at(-1,.079),at(0,.146),[x,y+.094,z-.115],[x-.08,y+.079,z-.08],0xece8dd,goods)
   quad(at(1,.079),at(0,.146),[x,y+.094,z-.115],[x+.08,y+.079,z-.08],0xfbf2df,goods)
  }else{
   oval(x,y+.054,z,.076,.051,.088,0xe69b48,goods)
   quad([x-.083,y,z+.091],[x+.083,y,z+.093],[x+.08,y+.034,z+.084],[x-.066,y+.076,z+.068],0xe1bc8c,goods)
  }
 }
 // 右ケース上段の五つのロールと下段の白い二段、茶色の三段。
 for(let i=0;i<5;i++){
  const x=3.128+i*.139
  for(const t of [-1,1])oval(x+t*.024,1.628,-.472,.036,.041,.127,0xe9983b,goods,8,5)
  for(let j=0;j<6;j++)oval(x+.014*Math.sin(j),1.671+.008*Math.cos(j),-.562+j*.035,.021,.017,.021,j%3?0xffedd1:0x85a552,goods,6,3)
  quad([x-.066,1.59,-.32],[x-.064,1.59,-.586],[x-.063,1.732,-.55],[x-.056,1.635,-.337],0xcf975f,goods)
 }
 for(let i=0;i<6;i++){
  const x=3.116+i*.116
  for(let j=0;j<(i<3?2:3);j++){
   const h=i<3?.091:.062,y=1.327+h*j
   if(i<3){
    cyl(x,y+.032,-.432,.039,.064,white,goods,12,.057)
    cyl(x,y+.068,-.432,.058,.009,cream,goods,12)
    cyl(x,y+.082,-.432,.056,.019,steel,metal,12,.052)
   }else{
    box(x,y+.022,-.448,.106,.044,.16,0xc6996b,goods)
    box(x,y+.052,-.448,.112,.018,.164,steel,metal)
   }
  }
 }
 function bottle(x,y,z,col,h){
  cyl(x,y+h*.32,z,.036,h*.64,col,goods)
  rod([x,y+h*.64,z],[x,y+h*.8,z],.036,col,goods,9,.016)
  cyl(x,y+h*.91,z,.016,h*.24,col,goods)
  cyl(x,y+h*1.042,z,.017,.016,0xa07238,metal)
  cyl(x,y+h*.33,z,.037,h*.273,cream,goods)
 }
 for(const x of [4.53,6.5]){
  box(x,1.449,-1.627,1.138,.593,.486,0xceccc2,metal)
  box(x,1.788,-1.635,1.238,.089,.53,0x6c6a65,metal)
  box(x+.25,1.292,-.256,.208,.163,.19,0xdedbd2,inside)
  box(x+.25,1.394,-.234,.235,.129,.027,black)
  box(x+.25,1.392,-.218,.207,.103,.014,0x465056,inside)
  for(let i=0;i<3;i++)bottle(x+.451+i*.088,1.196,-.061,[0x38291d,0x342d23,0x164d36][i],.262)
  for(let i=0;i<4;i++){
   const u=x-.139+i*.078
   cyl(u,1.256,-.059,.035,.119,[0x5d8fb2,0xe58633,0x34704b,0xc94437][i],goods)
   cyl(u,1.316,-.059,.032,.007,steel,metal)
   box(u,1.265,-.023,.034,.025,.004,white,goods)
  }
  box(x+.259,1.235,-.107,.256,.027,.216,black)
  box(x-.287,1.285,-.083,.145,.18,.103,0xe6ddc9,inside)
  print(x-.287,1.284,-.03,.132,.164,[302,853,582,1008])
  box(x+.192,1.586,-1.37,.416,.293,.057,black)
  box(x+.192,1.586,-1.337,.378,.259,.006,0x576064,inside)
  box(x-.267,1.461,-1.364,.35,.357,.077,steel,metal)
  for(let i=0;i<6;i++)box(x-.266,1.408+i*.026,-1.318,.292,.008,.015,black)
 }
 for(const x of [8.39,9.16,10.87]){
  box(x,1.58,-1.66,.734,1.112,.558,0xe2e1dc,inside)
  box(x,1.573,-1.37,.637,.832,.066,0x525450)
  box(x,1.061,-1.431,.687,.211,.615,0x99958c,metal)
  for(let j=0;j<4;j++){
   const y=1.185+j*.193
   box(x,y,-1.232,.62,.018,.221,steel,metal)
   for(let i=0;i<6;i++){
    const u=x-.25+i*.099
    cyl(u,y+.081,-1.22,.039,.144,[0x629ea9,0xe79435,0xaa3340,0x5c9955][(j+(i>>1))%4],inside,7)
    cyl(u,y+.151,-1.22,.037,.013,steel,metal,7)
    box(u,y+.084,-1.181,.045,.042,.007,i%2?cream:white,inside)
   }
  }
  box(x,1.955,-1.157,.613,.014,.034,white,lamp)
  box(x,2.033,-1.358,.397,.043,.047,0x475361,inside)
  for(const q of [-1,1])box(x+q*.329,1.582,-1.158,.023,.823,.019,steel,metal)
  k.pane([x-.33,1.185,-1.11],[x+.33,1.185,-1.11],[x+.33,1.988,-1.11],[x-.33,1.988,-1.11],0xc8d8db,1)
 }
 box(10.053,1.143,-.906,.643,.117,.816,steel,metal)
 box(10.053,1.455,-.946,.539,.506,.551,steel,metal)
 for(let i=0;i<8;i++)box(9.78,1.464+i*.024,-.961,.01,.011,.322,0x393c3b,metal)
 box(10.053,1.385,-.655,.488,.31,.056,black)
 box(10.053,1.247,-.595,.51,.072,.195,steel,metal)
 for(const x of [9.945,10.18]){
  cyl(x,1.5,-.575,.032,.081,steel,metal)
  cyl(x,1.339,-.575,.048,.109,white,inside)
 }
 for(let i=0;i<4;i++){
  const x=10.35+.136*i
  cyl(x,1.266,-.209,.042,.143,i===1?cream:white,goods,12,.051)
  cyl(x,1.34,-.209,.052,.009,white,goods)
  cyl(x,1.345,-.209,.046,.002,0x866346,goods)
  oval(x,1.263,-.165,.026,.027,.007,0x493829,goods,8,4)
 }
 // コーヒー受取の前縁に金色の缶、奥に紙筒とストローをまとめたバスケット。
 cyl(8.71,1.266,.042,.061,.142,0xc19962,metal,14)
 for(const h of [1.199,1.242,1.303,1.339])cyl(8.71,h,.042,.063,.008,steel,metal,14)
 for(let i=0;i<9;i++){
  const x=8.12+i*.024
  rod([x,1.225,-.36],[x+(i%3-1)*.017,1.36+.03*(i%4),-.37+i%2*.045],.009,i%2?cream:white,goods,5)
 }
 for(const y of [1.217,1.279])box(8.216,y,-.315,.245,.01,.008,steel,metal)
 for(let i=0;i<9;i++)box(8.098+.03*i,1.247,-.316,.005,.093,.005,steel,metal)
 for(const [i,x] of [[0,.458],[1,9.556]]){
  // 窓の両脇へ折り返した紙。受渡しは外側まで回り込む。
  const side=i?-1:1,z=face(x)+.086,a=x-side*.101
  const u=(i*144+1)/1024,v=(i*144+139)/1024,m=u+(v-u)*.47
  function label(x0,z0,x1,z1,l,r){
   quad([x0,1.598,z0],[x1,1.598,z1],[x1,1.896,z1],[x0,1.896,z0],0xffffff,0,[l,.003,r,.003,r,.171,l,.171])
  }
  label(a,z,x,z,i?v:u,m)
  label(x,z,x,z-.125,m,i?u:v)
 }
}

function lineAndShade(k){
 const {box,rod,cyl,quad,shadow,print}=k
 const used=new Set()
 for(const path of belts)for(let i=0;i<path.length;i++){
  const [x,z]=path[i]
  if(!used.has(x+','+z)){
   cyl(x,.023,z,.166,.046,steel,metal,14,.144)
   cyl(x,.453,z,.026,.872,steel,metal)
   cyl(x,.896,z,.032,.131,steel,metal)
   shadow(x,z,.26,.26)
   used.add(x+','+z)
  }
  if(i){
   const [a,b]=path[i-1],u=(x+a)/2,d=(z+b)/2
   for(const [h,t,w,l,m,n] of [[a,b,.909,u,d,.877],[u,d,.877,x,z,.909]])
    quad([h,w,t],[l,n,m],[l,n-.046,m],[h,w-.046,t],0x28232a)
  }
 }
 for(const x of parasols){
  const z=1.64
  cyl(x,.101,z,.198,.201,0x948c82,0,12,.17)
  cyl(x,.207,z,.092,.022,0x4b433c,metal,10)
  cyl(x,1.323,z,.027,2.33,0x53362a,metal)
  cyl(x,1.998,z,.062,.104,black)
  const at=(t,r,y)=>[x+Math.sin(tau*t/8)*r,y,z+Math.cos(tau*t/8)*r]
  for(let j=0;j<8;j++){
   const p=at(j,1.416,2.078),q=at(j+1,1.416,2.078)
   const h=at(j+.5,1.309,2.039),a=at(j,.136,2.503),l=at(j+1,.136,2.503)
   quad(a,p,h,l,0xf5ebd8);quad(l,h,q,l,0xeee1ca)
   quad(p,q,at(j+1,1.416,2.058),at(j,1.416,2.058),0x9b7961)
   rod([x,2.509,z],at(j,1.413,2.057),.016,0x4b3328,metal,4)
   rod([x,1.997,z],at(j,.625,2.31),.012,0x4f3427,metal,4)
  }
  cyl(x,2.52,z,.191,.061,0xe7d8bb,0,8,.043)
  cyl(x,2.566,z,.043,.05,black)
  shadow(x,z,.38,.38)
 }
 const [x,z]=menu
 for(const a of [-.49,.49]){
  box(x+a,.83,z,.04,1.66,.05,black,metal)
  box(x+a,.031,z,.065,.062,.539,black,metal)
 }
 box(x,1.307,z,1.039,.734,.049,black)
 for(let j=0;j<2;j++)print(x-.249+.498*j,1.307,z+.028,.464,.668,[2+512*j,3,510+512*j,657])
 box(x,.898,z,1.037,.061,.054,black)
}
function furniture(solid,glass,mobile){
 const {rod,cyl,shadow}=kit(solid,glass,yard)
 const mint=0xb3d9dc,red=0xd83c43
 for(const a of seating){
  const [u,d,hue]=a,y=u>16&&d<.5?1.017:.747
  const top=hue?red:mint
  cyl(u,y,d,.418,.026,top,0,mobile?20:28)
  cyl(u,y-.026,d,.159,.032,black,metal)
  cyl(u,y/2,d,.026,y-.062,black,metal,7)
  for(let j=0;j<3;j++)rod([u,.168,d],[u+.351*Math.cos(tau*j/3),.017,d+.351*Math.sin(tau*j/3)],.015,black,metal,5)
  shadow(u,d,.643,.643)
  for(let i=0;i<a[4];i++){
   const [x,z,t]=chairAt(a,i),cs=Math.cos(t),sn=Math.sin(t),level=y-.305
   const col=(hue+i)%3===1?0xa23c40:0x92c2c6
   const loc=(v,b,w)=>[x+cs*v+sn*w,b,z-sn*v+cs*w]
   const wire=(a,b,r=.007)=>rod(loc(...a),loc(...b),r,col,0,4)
   for(const j of [-1,1]){
    wire([j*.201,.007,.216],[j*.12,level,-.174],.011)
    wire([j*.201,.007,-.215],[j*.12,level,.17],.011)
    wire([j*.195,level,-.177],[j*.201,level,.159])
    if(y>.9)wire([j*.168,.263,-.18],[j*.168,.263,.18],.009)
   }
   if(y>.9)wire([-.17,.263,-.18],[.17,.263,-.18])
   for(const z of [-.174,.156])wire([-.196,level,z],[.196,level,z],.009)
   let prev
   const n=mobile?7:10
   for(let j=0;j<=n;j++){
    const v=j*2/n-1,k=.196*v,p=[k,level-.017+.027*v*v,.197-.061*v*v]
    const upper=[k*1.09,level+.389-.091*v**6,.295-.063*v*v]
    wire([k,level+.005,-.19],p,.006)
    wire(p,upper,j===0||j===n?.009:.005)
    if(prev)wire(prev,upper,.009)
    prev=upper
   }
   wire([-.2,level+.05,.158],[.2,level+.05,.158])
   shadow(x,z,.349,.349)
  }
 }
}

function trolley(k){
 const {box,quad,rod,cyl,oval,print,shadow}=k
 // 物販台の両側に張り出す天板と支持材。笠は上部に鎖で吊る三方の跳ね上げ。
 for(const x of [-.78,.78])for(const z of [-.283,.283]){
  rod([x-.036,.108,z],[x+.036,.108,z],.108,black,0,12,.108,true)
  rod([x-.041,.108,z],[x+.041,.108,z],.074,steel,metal,12,.074,true)
  box(x,.191,z,.102,.111,.065,steel,metal)
 }
 shadow(0,0,1.41,.71)
 box(0,.551,0,1.923,.613,.745,0xeee7d6)
 box(0,.241,0,1.982,.065,.811,black,metal)
 print(0,.554,.375,1.881,.549,[1,665,767,838])
 box(0,.882,.016,1.99,.07,1.01,teak,wood)
 box(0,2.362,0,2.039,.246,.88,0xe9e0cc)
 for(const y of [2.24,2.49])box(0,y,0,2.066,.046,.933,black,metal)
 for(const x of [-1,1])for(const z of [-.433,.433])box(x,2.368,z,.044,.231,.044,black,metal)
 for(let i=-13;i<=13;i++)box(i*.074,2.519,0,.032,.023,.933,steel,metal)
 for(const x of [-.981,.981]){
  for(const z of [-.399,.399])box(x,1.25,z,.044,2.035,.044,black,metal)
  for(let j=0;j<9;j++)box(x,1.58,-.356+j*.089,.007,1.31,.008,black)
  for(let j=0;j<15;j++)box(x,.966+j*.086,0,.008,.006,.8,black)
 }
 for(const side of [-1,1]){
  box(side*1.336,.877,0,.713,.043,.751,teak,wood)
  for(const z of [-.326,.326]){
   rod([side*.99,.278,z],[side*1.683,.812,z],.021,black,metal)
   rod([side*1.683,.812,z],[side*1.683,.868,z],.021,black,metal)
  }
  rod([side*1.683,.813,-.326],[side*1.683,.813,.326],.019,black,metal)
  for(let i=0;i<10;i++){
   const z=-.399+i*.08,y=2.356+i%2*.012,ny=2.356+(1-i%2)*.012
   quad([side*.99,2.23,z],[side*.99,2.23,z+.08],[side*1.81,ny,z+.08],[side*1.81,y,z],0xd1c8b6,metal)
  }
  for(const z of [-.4,.4]){
   rod([side*.99,2.215,z],[side*1.81,2.35,z],.021,black,metal,4)
   for(let j=0;j<12;j++){
    const at=t=>[side*(1.015+.795*t),2.482-.122*t-.033*Math.sin(t*3.14),z]
    rod(at(j/12),at((j+1)/12),j%2?.005:.008,steel,metal,4)
   }
  }
  rod([side*1.81,2.36,-.401],[side*1.81,2.36,.401],.022,black,metal,5)
 }
 for(let i=0;i<24;i++){
  const x=-.992+i*.0827,y=2.41+i%2*.012,ny=2.41+(1-i%2)*.012
  quad([x,2.227,.396],[x+.0827,2.227,.396],[x+.0827,ny,1.272],[x,y,1.272],0xe2dacc)
  rod([x,2.222,.399],[x,2.396,1.272],.009,0xbdb6a7,metal,4)
 }
 for(const z of [.398,.839,1.272])box(0,2.142+.195*z,z,2.014,.032,.028,black)
 for(const x of [-.992,0,.992])rod([x,2.214,.392],[x,2.393,1.279],.023,black,metal,4)
 for(const x of [-.947,.947]){
  // 両端から笠の角へ渡す鎖
  for(let i=0;i<12;i++){
   const h=i/12,j=(i+1)/12
   rod([x,2.49-.077*h-.026*Math.sin(h*3.14),.296+h*.973],[x,2.49-.077*j-.026*Math.sin(j*3.14),.296+j*.973],i%2?.005:.008,steel,metal,4)
  }
 }
 for(const x of [-.77,-.16,.58]){
  cyl(x,2.209,.23,.036,.097,black,metal)
  oval(x,2.105,.23,.05,.069,.05,0xffdda4,lamp)
  for(let i=0;i<6;i++){
   const s=Math.sin(i*tau/6),c=Math.cos(i*tau/6)
   rod([x+.029*s,2.186,.23+.029*c],[x+.07*s,2.118,.23+.07*c],.004,0xc19b57,metal,4)
   rod([x+.07*s,2.118,.23+.07*c],[x+.036*s,2.029,.23+.036*c],.004,0xc19b57,metal,4)
  }
 }
}
function souvenirs(k,mobile){
 const {box,quad,rod,cyl,oval,print}=k
 function tray(x,y,z,w,h){
  box(x,y+.018,z,w,.034,.294,0xc19464,goods)
  for(const side of [-1,1]){
   box(x+side*(w-.019)/2,y+h/2,z,.018,h,.294,0xddac72,goods)
   box(x,y+h/2,z+side*.146,w,h,.015,0xe7bc86,goods)
  }
  box(x,y+.081,z+.157,.132,.074,.006,white,goods)
  print(x,y+.081,z+.162,.125,.067,[302,852,585,1010])
 }
 function koala(x,y,z,r){
  const fur=0x989389,silver=0xc5c4b9,n=mobile?6:8
  oval(x,y-.84*r,z,r*.85,1.12*r,.72*r,silver,goods,n,4)
  oval(x,y+.55*r,z,r,.85*r,.79*r,fur,goods,n,5)
  for(const d of [-1,1]){
   oval(x+d*.866*r,y+1.03*r,z,r*.505,r*.51,.304*r,silver,goods,n,4)
   oval(x+d*.89*r,y+1.04*r,z+.24*r,.32*r,.33*r,.134*r,0xeadbc1,goods,6,3)
   oval(x+d*.446*r,y+.634*r,z+.667*r,.199*r,.225*r,.081*r,white,goods,6,3)
   oval(x+d*.441*r,y+.628*r,z+.739*r,.139*r,.183*r,.073*r,black,goods,6,3)
   oval(x+d*.648*r,y-.71*r,z+.4*r,.295*r,.462*r,.32*r,fur,goods,6,4)
  }
  oval(x,y+.135*r,z+.676*r,.543*r,.421*r,.186*r,white,goods,7,4)
  oval(x,y+.41*r,z+.754*r,.247*r,.326*r,.247*r,0x2d2320,goods,n,4)
  box(x,y-.715*r,z+.709*r,r*1.23,.834*r,.15*r,white,goods)
  box(x,y-1.107*r,z+.715*r,r*1.23,.099*r,.161*r,0xeaaf37,goods)
  print(x,y-.688*r,z+.789*r,.69*r,.68*r,[34,670,195,835])
 }
 tray(-1.39,.901,0,.477,.135)
 for(let i=0;i<5;i++)box(-1.558+i*.084,1.017,-.048,.068,.145,.1,[0x28395a,0xf8d68b,0x433627,0x7a2f2a,0x352536][i],goods)
 tray(-.702,.919,-.101,.461,.307)
 tray(-.691,1.226,-.112,.447,.22)
 for(const x of [-.795,-.583])koala(x,1.603,-.108,.082)
 // 左の増設棚、持ち手と立て札。天板の縁とメッシュに保持。
 for(const x of [-1.631,-1.146]){
  rod([x,.9,-.245],[x,1.414,-.245],.008,black,metal,4)
  rod([x,.9,.018],[x,1.414,.018],.008,black,metal,4)
 }
 box(-1.39,1.326,-.112,.495,.014,.279,black)
 for(let j=0;j<11;j++)box(-1.633+.0485*j,1.368,.019,.003,.084,.003,black)
 box(-1.39,1.414,.019,.502,.008,.008,black)
 for(const x of [-1.518,-1.265])koala(x,1.486,-.09,.079)
 box(-1.247,1.148,.044,.182,.214,.01,black)
 print(-1.247,1.147,.05,.167,.151,[301,853,585,1010])
 tray(.305,.919,-.148,.501,.332)
 tray(.752,.919,-.146,.382,.211)
 for(let i=0;i<6;i++){
  const x=.128+i*.12+(i>3?.065:0),y=i<4?1.252:1.135
  box(x,y+.088,-.085,.114,.187,.112,[0x4a2632,0xebc98c,0xc57770,0x455037,0xf9c670,0x186876][i],goods)
  print(x,y+.077,-.026,.092,.048,[301,853,585,1009])
 }
 for(let j=0;j<2;j++)for(let i=0;i<5-j;i++){
  const x=-.878+i*.095,y=.922+j*.132
  cyl(x,y+.054,.216,.046,.104,0x532717,goods)
  cyl(x,y+.119,.216,.045,.026,0x2e2522,metal)
  cyl(x,y+.055,.216,.0467,.066,0xfff2dd,goods)
  print(x,y+.055,.263,.077,.063,[603,948,794,1022])
 }
 // パビリオンの物販写真に写る扇面、帽子、木箱の縁と小さな商品札。
 rod([.045,1.867,-.38],[.045,1.867,-.291],.012,black,metal)
 rod([.045,2.108,-.38],[.045,2.108,-.291],.01,black,metal)
 for(let i=0;i<16;i++){
  const at=(j,r)=>[.045+r*Math.sin(-1.1+2.2*j/16),1.859+r*Math.cos(-1.1+2.2*j/16),-.311+(j%2)*.019]
  quad(at(i,.071),at(i+1,.071),at(i+1,.286),at(i,.286),i%2?0xffedd7:0xdfac87,goods)
  rod(at(i,.012),at(i,.188),.004,0xa8683a,goods,4)
 }
 for(const x of [-.329,-.156]){
  oval(x,.982,.282,.082,.072,.094,white,goods,10,5)
  oval(x,.945,.358,.077,.009,.066,0xf1eada,goods,9,3)
  print(x,.989,.377,.059,.042,[35,670,194,835])
 }
 for(const [x,y,w] of [[-.702,1.052,.455],[-.691,1.343,.439],[.352,1.096,.574],[.751,1.044,.381]]){
  for(const q of [-1,1])box(x,y+q*.067,.055,w,.014,.011,0xbc885f,goods)
 }
 box(-.69,1.236,.127,.462,.027,.183,0xefbb88,goods)
 for(const x of [-.893,-.488])box(x,1.144,.18,.024,.178,.026,0xdfa571,goods)
 for(const x of [-.836,-.735,-.634,-.533]){cyl(x,1.323,.132,.038,.147,0x512c21,goods);cyl(x,1.403,.132,.04,.02,black,metal);print(x,1.318,.171,.073,.069,[603,948,794,1022])}
 box(.502,1.27,-.013,.182,.096,.013,steel,metal)
 box(.53,1.367,-.015,.209,.113,.013,steel,metal)
 print(.53,1.367,-.007,.196,.101,[801,948,1020,1019])
 for(const x of [.073,.337]){
  tray(x,.918,.231,.254,.127)
  for(let i=0;i<5;i++)box(x,1.011,.111+i*.05,.201,.172,.042,[0x953b46,0xe2b45d,0xe5c8a1,0x577890,0xaac5c5][i],goods)
 }
 for(let i=0;i<3;i++){
  const x=.558+i*.137
  if(!i){koala(x,1.024,.249,.052);continue}
  oval(x,1.002,.249,.06,.076,.058,0xcd2e27,goods,9,6)
  oval(x,1.022,.291,.05,.046,.029,0xc9b993,goods,9,5)
  for(const side of [-1,1]){
   oval(x+.048*side,1.062,.282,.023,.023,.014,0x968e81,goods,7,4)
   oval(x+.022*side,1.034,.317,.008,.009,.006,black,goods,6,4)
  }
  oval(x,1.021,.32,.009,.015,.009,black,goods,7,4)
 }
 for(let i=0;i<2;i++){
  const x=-.33+i*.097
  cyl(x,1.126,.151,.048,.04,0xfbb22b,goods,8)
  cyl(x,1.189,.151,.042,.112,0xba5f1e,goods,8,.049)
  cyl(x,1.247,.151,.05,.054,0xf9aa19,goods,8,.044)
  print(x,1.201,.201,.071,.061,[603,948,794,1022])
  box(x,1.013,.118,.096,.19,.14,0xdca771,goods)
 }
 for(let i=0;i<6;i++){
  const x=1.061+i*.096
  cyl(x,.981,0,.044,.162,[0x168989,0xa33118,0xd4a367][i%3],goods)
  cyl(x,1.067,0,.044,.016,steel,metal)
 }
 for(const x of [-1.127,-.902,1.252]){
  const y=x>0?1.113:1.204,z=x>0?.214:.432
  const hook=x<0?-.978:.98
  for(const i of [-1,1])rod([x+.083*i,y+.155,z],[hook,y+.564,.395],.009,0x383c29,goods,5)
  const h=.129
  box(x,y,z,.258,.35,.081,0x414935,goods)
  print(x,y,z+(x< -1?.046:.043),.237,.245,[781,671,1014,837])
  for(const i of [-1,1])quad([x+i*h,y-.175,z+.04],[x+i*.199,y-.124,z],[x+i*.143,y+.183,z],[x+i*h,y+.175,z+.04],0x31392a,goods)
 }
 for(let i=0;i<16;i++)box(-.921+i*.121,1.632,-.379,.005,1.234,.005,black)
 for(let j=0;j<12;j++)box(0,1.002+.104*j,-.379,1.914,.006,.005,black)
 for(let i=0;i<10;i++){
  const x=-.438+i*.136,y=1.832-.146*(i%2)
  rod([x,y,-.254],[x,y,-.39],.007,steel,metal,4)
  for(let j=0;j<2;j++){
   box(x,y-.108,-.31+j*.068,.11,.196,.018,0xf6e4d6,goods)
   box(x,y-.065,-.299+j*.068,.101,.027,.009,j?0xac2948:0x5380a1,goods)
  }
  oval(x,y-.139,-.216,.042,.039,.019,[0xd95943,0xe7b438,0x347998][i%3],goods,7,4)
 }
 for(let i=0;i<9;i++){
  const x=-.656+.182*i
  rod([x,2.244,-.112],[x,2.133,-.112],.004,steel,metal,5)
  cyl(x,2.144,-.112,.009,.027,steel,metal,6)
  koala(x,2.071,-.112,.054)
 }
}

// 木口と縦目、ステンレス、白色の箱文字、店内灯を同一描画内で区別する。
function material(light,tex,clear){
 const head=varying+air+`
 uniform float captureFloor;
 `
 const fragmentShader=clear?head+`
 void main(){
  if(P.y<captureFloor)discard;
  if(U.x<0.){
   float q=length(vec2(U.x+3.,U.y));
   gl_FragColor=vec4(col*.19,.32*(1.-smoothstep(.12,1.,q)));return;
  }
  vec3 v=normalize(P-cameraPosition),n=normalize(toolNormal),ref=reflect(v,n);
  float on=max(after,night);
  float gloss=pow(1.-abs(dot(n,v)),3.);
  float f=smoothstep(.08,.33,ref.y);
  // ガラスには空と直前の傘。鏡映方向で各八角傘の投影範囲を求める。
  float cover=0.;
  vec2 axis=vec2(.40515,.91425);
  vec2 p=P.xz-vec2(-110.502,-270.693);
  float xx=dot(p,axis),zz=dot(p,vec2(-axis.y,axis.x));
  float vz=dot(ref.xz,vec2(-axis.y,axis.x));
  float t=(1.64-zz)/max(.01,vz),x=xx+t*dot(ref.xz,axis);
  float h=P.y+t*ref.y;
  float r=abs(x-(1.66+2.817*clamp(floor((x-.251)/2.817),0.,3.)));
  if(vz>.02&&r<1.41)cover=smoothstep(2.025,2.06,h)*(1.-smoothstep(2.51-.29*r,2.56-.29*r,h));
  vec3 tint=mix(vec3(.27,.275,.247),vec3(.91,.935,.99),f);
  tint=mix(tint,vec3(1.34,1.27,1.12),cover);
  tint=mix(tint,vec3(.52,.162,.327)+vec3(.36,.22,.086)*cover,on);
  gl_FragColor=vec4(haze(tint*col,P),.12+.17*f+.26*cover+.28*gloss);
 }`:head+shade+`
 uniform sampler2D ink;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
  n*=dot(n,v)<0.?-1.:1.;
  float on=max(night,after);
  float k=U.x<0.?floor(U.x+.5):U.x;
  vec3 base=col;
  if(k>0.)base=texture2D(ink,U).rgb;
  if(k== -1.){
   float a=dot(P.xz,vec2(.405,.914))*81.;
   float b=P.y*7.+P.z*1.53;
   float face=abs(dot(n.xz,vec2(-.914,.405)));
   a=mix(dot(P.xz,vec2(-.914,.405))*81.,a,face);
   base*=.98+(.056*sin(a*3.1+sin(a+b)+sin(b*.3))+.041*sin(a*1.3+b*.4))*(1.-smoothstep(.23,1.9,fwidth(a)));
  }
  vec3 diffuse=mix(vec3(.617,.653,.69)+vec3(.62,.567,.49)*max(dot(n,sun),0.)*lightAt(P,n),vec3(.252,.199,.238),on);
  float cartLight=1.-smoothstep(.1,3.5,distance(P,vec3(-109.69,2.17,-273.21)));
  float stage=1.-smoothstep(2.,17.,distance(P,vec3(-116.,1.,-254.)));
  float front=1.-smoothstep(.35,2.1,abs(dot(P.xz-vec2(-110.50,-270.70),vec2(-.914,.405))));
  diffuse+=on*(cartLight*vec3(.79,.545,.274)+stage*vec3(.64,.122,.307)+front*vec3(.477,.409,.279));
  diffuse+=on*cartLight*vec3(.38,.17,.089)*max(0.,n.y+.29);
  if(k== -4.||k== -6.)diffuse=max(diffuse,mix(vec3(.706,.653,.57),vec3(.84,.686,.461),on)*(.776+.224*abs(n.y)));
  if(k>0.)diffuse=max(diffuse,vec3(.52,.48,.421));
  vec3 result=pow(base,vec3(1.62))*diffuse;
  if(k== -1.)result+=vec3(.056,.034,.019)*(.52+.48*abs(dot(v,n)))*(1.-.5*on);
  if(k== -2.){
   vec3 r=reflect(-v,n);
   float edge=pow(1.-abs(dot(v,n)),2.);
   result+=base*(.19+.353*edge+.124*sin(r.y*16.)+.19*max(r.y,0.))*mix(vec3(.71,.757,.78),vec3(.603,.383,.327),on);
  }
  if(k== -3.)result=vec3(.877,.854,.825)+on*vec3(1.4,1.33,1.17);
  if(k== -5.)result=vec3(1.68,1.27,.719)+on*vec3(1.6,1.,.6);
  gl_FragColor=vec4(haze(result,P),1.);
 }`
 return new T.ShaderMaterial({vertexShader:vert,fragmentShader,vertexColors:true,side:T.DoubleSide,
  transparent:clear,depthWrite:!clear,forceSinglePass:true,uniforms:clear?light.uniforms:{...light.uniforms,ink:{value:tex}}})
}

export function australiaRetail(scene,ring,light,mobile){
 let base,detail,tex,mats,opening
 function create(close){
  const solid=batch(),glass=batch(),shopKit=kit(solid,glass,shop),cartKit=kit(solid,glass,cart)
  if(close){
   kitchen(shopKit)
   souvenirs(cartKit,mobile)
  }else{
   shell(shopKit,opening.letters)
   lineAndShade(shopKit)
   trolley(cartKit)
   furniture(solid,glass,mobile)
  }
  const name=close?'C15 受渡し・陳列・土産':'C15 店頭・日傘・物販台・客席'
  const meshes=[solid,glass].map((q,i)=>{
   const m=new T.Mesh(q.geometry(),mats[i])
   m.name=name+(i?' ガラスと接地影':'')
   return m
  })
  scene.add(...meshes)
  return meshes
 }
 function drop(set){
  for(const m of set){scene.remove(m);m.geometry.dispose()}
 }
 return function({x,y,z}){
  const d=(x+112)**2+(z+264)**2+y*y
  if(!base){
   if(d>48**2)return
   opening??=openings(ring)
   if(!opening)return
   tex=shopPrint()
   mats=[material(light,tex,false),material(light,tex,true)]
   base=create(false);opening.toggle(true)
  }
  if(!detail&&d<27**2)detail=create(true)
  if(detail&&d>33**2){drop(detail);detail=null}
  if(d>59**2){
   drop(base);base=null;opening.toggle(false)
   for(const m of mats)m.dispose()
   tex.dispose();tex=null;mats=null
  }
 }
}
