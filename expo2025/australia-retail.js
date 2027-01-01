// C15 前庭。点群06OC95880B/Cと既設のsteps。店の左手前が原点に近い。
// 店の x は窓に向かって右、z は列の側。庭の u,d は australia-arch と共通。
import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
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
 // 木格子の上段にある無地の面だけを退避。背後の躯体と天端は保持する。
 const lintel=patch(main,46251,[[24690,24690],[24693,24693],[24696,24696],[24699,24699],[24702,24702],[24706,24706],[24711,24715],[24720,24731],[24741,24741],[24757,24758],[24760,24760],[24764,24764]],
  (x,y,z)=>x>-.14&&x<11.74&&y>2.17&&y<2.95&&Math.abs(z-face(x))<.016)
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
 return {toggle,letters,lintel}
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
 // 球の極と円周の頂点を共有。袋物の丸みは滑らかにし、蓋の折れだけ独立させる。
 function rings(rows,col,k,cap=false){
  const r=(col>>16)/255,g=(col>>8&255)/255,b=(col&255)/255
  function add(row){
   const start=P.length/3
   for(const q of row){P.push(...q);C.push(r,g,b);U.push(k,0)}
   return start
  }
  let last,count
  for(const row of rows){
   const now=add(row),n=row.length
   if(count)for(let j=0;j<Math.max(count,n);j++){
    const a=last+j%count,d=now+j%n
    const c=now+(j+1)%n,b=last+(j+1)%count
    if(count>1)J.push(a,b,c)
    if(n>1)J.push(a,c,d)
   }
   last=now;count=n
  }
  if(cap){
   const a=add(rows[0]),b=add(rows[1])
   for(let i=1;i<count-1;i++)J.push(a,a+i+1,a+i,b,b+i,b+i+1)
  }
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(J);g.computeVertexNormals()
  return g
 }
 return {quad,geometry,rings}
}
const inkHeight=1280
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
  const near=[],far=[]
  for(let i=0;i<n;i++){
   const cos=Math.cos(i*tau/n),sin=Math.sin(i*tau/n)
   const dx=u*cos+y*v*sin/len,dy=h*sin/len,dz=v*cos-y*u*sin/len
   near.push(point(a[0]+dx*r,a[1]+dy*r,a[2]+dz*r))
   far.push(point(b[0]+dx*t,b[1]+dy*t,b[2]+dz*t))
  }
  if(n>=6||cap)solid.rings([near,far],col,k,cap)
  else for(let i=0;i<n;i++){
   const j=(i+1)%n
   solid.quad(near[i],near[j],far[j],far[i],col,k)
  }
 }
 function cyl(x,y,z,r,h,col,k=0,n=10,t=r){rod([x,y-h/2,z],[x,y+h/2,z],r,col,k,n,t,true)}
 function oval(x,y,z,w,h,d,col,k=0,n=8,m=5){
  const rows=[[point(x,y-h,z)]]
  for(let i=1;i<m;i++){
   const angle=Math.PI*(i/m-.5),r=Math.cos(angle),layer=[]
   for(let j=0;j<n;j++)layer.push(point(x+w*r*Math.sin(j*tau/n),y+h*Math.sin(angle),z+d*r*Math.cos(j*tau/n)))
   rows.push(layer)
  }
  rows.push([point(x,y+h,z)])
  solid.rings(rows,col,k)
 }
 function shadow(x,z,w,d,y=.038){
  glass.quad(point(x-w,y,z+d),point(x+w,y,z+d),point(x+w,y,z-d),point(x-w,y,z-d),0x1a1214,0,[-2,-1,-2,1,-4,1,-4,-1])
 }
 // 袋と缶の曲面を短冊に分ける。画像は看板、印刷面とラベル専用。
 function panel(left,right,top,corner,[a,f,r,t],tint=0xffffff){
  quad(left,right,top,corner,tint,0,[a,t,r,t,r,f,a,f].map((v,i)=>i%2?1-v/inkHeight:v/1024))
 }
 function print(x,y,z,w,h,rect){
  panel([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],rect)
 }
 function wrap(x,y,z,r,h,[u,v,w,d],arc=1.25,n=7){
  const at=(i,t)=>[x+r*Math.sin(arc*(2*i/n-1)),y+t*h,z+r*Math.cos(arc*(2*i/n-1))]
  for(let i=0;i<n;i++)panel(at(i,-.5),at(i+1,-.5),at(i+1,.5),at(i,.5),[u+(w-u)*i/n,v,u+(w-u)*(i+1)/n,d])
 }
 return {quad,box,rod,cyl,oval,shadow,pane,print,panel,wrap}
}

function shopPrint(){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=inkHeight
 const g=pen(canvas.getContext('2d'),inkLetters)
 function text(x,y,h,label,width,color='#25242a',weight=500){
  g.font=weight+' '+h+'px Arial, "Hiragino Kaku Gothic ProN", sans-serif'
  g.fillStyle=color;g.fillText(label,x,y,width)
 }
 function dot(x,y,r,col,h=r,angle=0){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,h,angle,0,tau);g.fill()
 }
 function line(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function logo(x,y,r,plain=false){
  const mono=plain==='black'?'#272323':plain?'white':null
  const red=mono||'#e94128'
  g.save();g.translate(x,y);g.scale(r,r)
  g.lineCap='round'
  for(const [size,width,a,t,col] of [[.7,.21,1,4.29,mono||'#ec237e'],[.416,.137,0,tau,red],[.171,.115,0,tau,red]]){
   g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.ellipse(0,0,size*1.06,size,-.15,a,t);g.stroke()
  }
  for(const [i,col] of ['#ffc038','#5985b7','#da2d29','#ffd53d','#85bae4','#e8311d','#ffdb4b','#85bae4','#e62e25','#fbc140','#6295bf','#dc2035'].entries()){
   const a=4.72+i*.41
   dot(.97*Math.cos(a),Math.sin(a),i<7?.153:.07,mono||col,i<7?.114:.052,a)
  }
  g.restore()
 }
 // 文字が判読できない細い行は、インクの切れ目と印刷域までに留める。
 function strokes(x,y,w,h,ink){
  for(let i=0;i<w-2;i+=4){
   if(Math.sin(i*15+y*23)<-.87)continue
   line(x+i,y+.35*Math.sin(i*8),2.43+Math.cos(i*4),h*(.69+.26*Math.sin(y+i)),ink)
  }
 }
 function curve(x,y,r,size,name,sweep,color){
  g.save();g.translate(x,y);g.rotate(-sweep/2);g.textAlign='center'
  for(const char of name){
   text(0,-r,size,char,1.11*r*sweep/name.length,color,600)
   g.rotate(sweep/(name.length-1))
  }
  g.restore()
 }
 function food(x,y,type){
  g.save();g.translate(x,y)
  dot(0,0,43,['#b6aba0','#dad9d2','#faf7ef','#bc9468','#bc926e','#dedbd2'][type])
  for(let i=0;i<54;i++){
   const a=i*2.38,r=Math.sqrt(i/54)*40
   dot(Math.cos(a)*r,Math.sin(a)*r,2.6,'rgba(59,35,22,.14)',.85,.3)
  }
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
   dot(1,7,35,'#99572c',23);dot(0,-3,37,'#e3bf82',20)
   for(let i=0;i<28;i++)dot(33*Math.sin(i*.224),-2+17*Math.cos(i*.224),2,'#a7734c',1.6)
   dot(-5,-7,23,'#8d2b22',14);dot(-14,12,15,'#583522',10,.44)
   for(let i=0;i<15;i++)dot(-24+i*1.53,12+6*Math.sin(i*4),2.2,i%2?'#785134':'#a87754')
  }else if(type===3){
   line(-23,-14,45,45,'#9a5029')
   for(let i=0;i<12;i++){
    g.save();g.rotate(Math.sin(i)*.46);line(-26+4.2*i,-31,5,43,'#ffcb48');g.restore()
   }
   dot(7,2,16,'#b82d17',7)
  }else if(type===4){
   for(const [i,col] of ['#bf6b2b','#8dae49','#4b2718','#fbb63b','#d4351d','#bf6420'].entries())dot(0,22-i*7,32,col,9)
   dot(0,-19,31,'#d89049',14)
   for(let i=0;i<21;i++)dot(26*Math.sin(i*5),-19+7*Math.sin(i*2),1.9,i%3?'#e4ac72':'#c77b39',1,.3)
  }else{
   g.rotate(-.33);dot(0,6,40,'#a24a1f',19);dot(0,0,39,'#f2ac4e',16)
   for(let i=0;i<30;i++)dot(-30+i*2.1,3*Math.sin(i*4),2.8,i%3?'#e6debe':'#788044',5.2)
  }
  g.restore()
 }
 for(let j=0;j<2;j++){
  g.save();g.translate(j*512,0);g.beginPath();g.rect(0,0,512,660);g.clip()
  line(0,0,512,660,'#fffefa')
  for(const [x,y,r,col] of [[192,66,53,'#8dabbf'],[45,176,56,'#cb8172'],[1,362,39,'#edcb95'],[60,524,54,'#8aa5b9'],[216,624,43,'#ca7969'],[366,661,55,'#f1cb8c'],[466,614,33,'#94aeca'],[302,20,31,'#e3c29b']])dot(j?512-x:x,y,r,col,r*.86,-.27)
  logo(213,33,23,'black');text(244,34,16,'AUSTRALIA',90);text(244,45,7,'EXPO 2025 OSAKA, KANSAI',90)
  line(50,68,412,1,'#333');text(212,91,16,'カ フ ェ コ コ',95)
  text(64,145,46,j?'ドリンクメニュー':'フードメニュー',382,'#252326',700)
  line(50,165,412,1,'#333')
  if(!j){
   text(22,302,10,"FOUR’N TWENTY PIE",131,'#362e23',700)
   const detail=[['スポンジケーキ・いちごジャム','チョコレート・ココナッツ'],['クリームチーズ・ハム・','トースト'],['味付け牛肉・チーズ・','グレービー・ペストリー'],['フライドポテト・','チキンソルト'],['牛ブリスケット・レタス・','トマト・オニオン・チーズ・','アイオリ'],['ワニの切り身・レモンマート','ルマヨネーズ・ネギ・','ブリオッシュロール']]
   for(const [i,[title,price]] of [['ラミントン','600'],['ホットサンド|トースト','1000'],['オージー・|ミート・パイ','850'],['フレンチ|フライ','850'],['ビーフブリスケット|バーガー','1750'],['クロコダイルロール','1650']].entries()){
    const x=22+i%2*246,y=201+Math.floor(i/2)*123
    title.split('|').forEach((str,i)=>text(x,y+i*20,18,str,132,'#232022',650))
    text(x,y+46,16,'¥'+price,100);food(x+175,y+25,i)
    detail[i].forEach((str,h)=>text(x,y+58+h*10,9,str,130,'#463f39'))
    for(let h=0;h<[3,2,2,1,3,3][i];h++){
     dot(x+7+h*15,y+88,6,'#296477')
     dot(x+7+h*15,y+88,h===1?1.6:2.9,'#e9e8dc',3.8)
    }
   }
   ;['フィッシュ ＆ チップス','ミックス リーフサラダ','オージー エビサラダ'].forEach((name,i)=>{
    text(18+164*i,583,14,name,118);text(18+164*i,603,14,['¥1800','¥300','¥1900'][i],70)
    for(let j=0;j<4;j++)strokes(19+i*164,613+5*j,73-j*8,2.4,'#776f66')
    if(i===2){
     g.save();g.translate(419,601);g.rotate(-.39);strokes(0,0,44,9,'#b62d2a');g.restore()
    }
    dot(134+164*i,613,34,'#f1dcbf')
    for(let j=0;j<12;j++){
     const a=j*2.4,r=j*2.1
     dot(134+164*i+r*Math.cos(a),610+r*Math.sin(a),8,i===0?(j%2?'#b46927':'#ffbe4b'):(i===2&&j%3?'#d9a269':j%3?'#678638':'#495320'),6,a)
    }
   })
  }else{
   line(19,274,222,222,'#fceadf')
   line(19,171,222,98,'#e6f4f9')
   text(190,295,12,'R',14);text(219,295,12,'L',14)
   text(144,192,11,'（ワンサイズ提供）',94)
   const drinks={'21,192':[[650],[650],[850]],'21,295':[[550,650],[550,650],[550,650],[550,650],[650,750],[600,700],[350],[500],[550],[550],[600,700],[500]],'21,517':[[700],[700],[700],[],[],[],[250]],'266,192':[[1000],[1000],[1000],[1000],[1000]]}
   for(const [x,y,title,items] of [[21,192,'アイスドリンク',['アイスカフェラテ','アイスロングブラック','エスプレッソ ＆ トニック']],[21,295,'ホットドリンク',['ホットカフェラテ','フラットホワイト','カプチーノ','ロングブラック（ブラックコーヒー）','モカ','チャイラテ','ベビーチーノ','エスプレッソ','リストレット','ココ・マジック','ホットチョコレート','季節の紅茶（ホットのみ）']],[21,517,'ソフトドリンク',['カピ・コーラ','カピ・レモネード','カピ・ブラッドオレンジ','','','','ボトルウォーター']],[266,192,'ビール',['','','クーパーズ マイルドエール','クーパーズ パシフィックペールエール','']],[266,346,'白ワイン',['グラント・バージ シャルドネ']],[266,439,'赤ワイン',['グラント・バージ シラーズ']],[266,541,'カクテル',[]]]){
    text(x,y,16,title,192,'#232022',700)
    items.forEach((str,i)=>{
     if(str)text(x,y+19+16*i,12,str,158)
     else strokes(x,y+14+16*i,141,5,'#9e9182')
     const amount=drinks[x+','+y]?.[i]
     if(amount?.length)amount.forEach((p,j)=>text(x+169+29*j,y+19+16*i,10,'¥'+p,27,'#242025',650))
     else line(x+172,y+14+16*i,29,2.6,'#948d81')
    })
    if(!items.length)for(let i=0;i<4;i++){
     strokes(x,y+17+12*i,160-i*9,5,'#635c54');strokes(x+172,y+17+12*i,29,5,'#665a51')
    }
   }
   for(const [y,h] of [[198,31],[260,18],[578,40]]){
    const x=y===578?19:265
    line(x,y,167,h,'rgba(248,243,231,.76)');line(x,y+h,167,1,'#bab5ac')
   }
   line(152,504,25,12,'#ad392b');text(154,514,11,'CAPI',22,'white',700)
   for(let i=0;i<6;i++){
    const x=181+10*i
    line(x,504,8,13,['#eae6cc','#dfba5a','#fcaa24','#fb8f3f','#92231b','#392b29'][i]);line(x+2,497,4,8,'#c5b28d')
   }
   for(const [x,y,color] of [[365,336,'#936f37'],[359,421,'#551a28'],[386,421,'#591423']]){
    line(x,y-34,17,35,color);line(x+5,y-54,7,23,color);line(x+1,y-23,15,12,'#f6d996')
   }
  }
  g.restore()
 }
 line(0,664,768,175,'#fffdfa');logo(112,750,66)
 text(224,755,58,'A U S T R A L I A',388,'#706c6b',400)
 text(224,793,24,'EXPO 2025 OSAKA, KANSAI',388,'#706c6b',400)
 logo(736,749,68)
 line(780,670,236,170,'#596047');logo(899,763,52,true)
 curve(899,763,63,14,'AUSTRALIA',1.68,'white')
 for(let j=0;j<2;j++){
  line(j*144,846,140,178,'#fffcfa')
  for(const [k,str] of (j?['PICK UP','COFFEE']:['FOOD','PICK UP']).entries())
   for(let i=0;i<str.length;i++)text(144*j+44+29*k,870+21*i,19,str[i],19)
 }
 line(300,851,286,160,'#d37d73')
 for(let i=0;i<280;i+=15)for(const y of [852,1003]){
  g.save();g.translate(i+301,y);g.rotate(.6);line(0,0,4,10,'#ffe3d1');g.restore()
 }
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
 for(let i=0;i<4;i++)strokes(812,975+i*9,183-i%3*29,4,'#e9edf4')

 // ワゴン右端。飲食カウンターの献立と混同しない。
 for(const [i,[a,b,c,p]] of [['ニューピュア','スプリングウォーター','Nu-Pure Spring Water',250],['クーパーズ','ビール','Coopers Beer',1000],['カピ','ソフトドリンク','Capi Soft Drink',700]].entries()){
  const x=i*191
  line(x,1026,188,109,'#ba392a')
  for(let j=0;j<19;j++)for(const y of [1027,1127]){
   g.save();g.translate(x+j*10+6,y);g.rotate(.57);line(0,0,4,8,'#fff1d6');g.restore()
  }
  line(x+6,1033,176,94,'#fff6e4')
  g.save();g.textAlign='center'
  text(x+94,1054,16,a,159,'#26201b',700);text(x+94,1076,20,b,163,'#26201b',700)
  text(x+94,1091,13,c,161);text(x+89,1120,30,p,81,'#28221b',750);text(x+148,1117,14,'yen',36)
  g.restore()
 }
 for(const [i,color] of ['#008979','#cc391e','#097e9e'].entries()){
  const x=69+137*i
  line(x-67,1138,135,141,color);dot(x,1205,63,'#2d231d');dot(x,1205,60,'#f2e5c8');dot(x,1205,44,color)
  curve(x,1205,47,12,'COOPERS BREWERY',2.83,'#28201b')
  g.save();g.translate(x,1209);g.rotate(-.23);g.font='italic 700 26px Georgia';g.lineWidth=2
  g.strokeStyle='#2f2824';g.strokeText('Coopers',-47,5,95);g.fillStyle='#fff7e6';g.fillText('Coopers',-47,5,95)
  g.restore()
  text(x-21,1276,9,'375mL',42,'#ffe8ba')
 }
 line(414,1138,106,141,'#f8a515')
 dot(467,1191,51,'#faf3de',48);curve(467,1191,31,12,'CAPILANO',2.27,'#bc332e')
 text(430,1194,15,'MANUKA',77,'#622239',800)
 text(426,1209,10,'ACTIVE HONEY',85,'#672f36',750)
 dot(467,1232,17,'#532250');text(455,1237,15,'30+',25,'white',700)
 line(523,1140,129,133,'#57211a');line(526,1159,55,21,'#b02922');text(529,1176,18,'CAPI',49,'white',800);text(528,1220,38,'COLA',118,'#fff4e7',800)
 line(576,1027,216,108,'#252427')
 text(638,1048,15,'OFFICIAL',113,'#fcfbeb',700);text(584,1067,16,'AUSTRALIA PAVILION',202,'#fcfbeb',700)
 text(633,1087,18,'GIFT SHOP',127,'#fcfbeb',700)
 line(639,1094,87,36,'#f2ebdc')
 for(let j=0;j<6;j++)for(let i=0;i<16;i++)if(Math.sin(i*17+j*21)>0)line(648+i*4.5,1098+j*5,4,4,'#5f554b')
 dot(683,1112,12,'#f4eee1');dot(683,1112,9,'#554e45');dot(683,1112,6,'#f4eee1')
 // 折り目のある扇とメッシュに掛かる小袋。
 line(798,1027,224,109,'#fff5d9')
 for(const [x,y,r,c] of [[813,1053,20,'#d7463d'],[844,1080,21,'#ebb444'],[969,1081,27,'#d9bda3'],[857,1044,10,'#78acbc'],[997,1064,20,'#dc6453']])dot(x,y,r,c)
 logo(881,1070,24);text(915,1074,12,'AUSTRALIA',71)
 for(let j=0;j<2;j++){
  const x=656+122*j
  line(x,1140,120,138,'#fff2d4');line(x,1140,120,35,['#cd3743','#438caa','#eca039'][j])
  text(x+17,1163,13,'AUSTRALIA',93,'white',700)
  logo(x+60,1222,37)
 }
 line(900,1140,122,138,'#fffdf5')
 for(const i of [-1,1]){
  dot(961+39*i,1178,20,'#262932',29,i*.46)
  dot(961+39*i,1178,16,'#a8afb6',26,i*.46)
 }
 dot(961,1200,45,'#2b2d33',34)
 for(const i of [-1,1]){
  dot(961+22*i,1196,15,'#f9f5ec',16,i*.26)
  dot(961+22*i,1197,11,'#1b1b21',13)
  dot(956+22*i,1194,5,'#f4f3ed',4)
 }
 dot(961,1220,21,'#fcfbef',16);dot(961,1208,11,'#22232b',13)
 logo(969,1250,18)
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
function shell(k,letters,lintel){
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
  slats(-.126,-.002,11.716,.055,169,y,h,y>2.2&&lintel)
  if(h<1.16||y>2.2&&!lintel)quad([-.127,y,-.001],[11.714,y,.057],[11.714,h,.057],[-.127,h,-.001],0x36221d)
 }
 if(lintel){
  for(const y of [2.244,2.845])rod([-.116,y,-.024],[11.716,y,.035],.018,black,metal,4)
  for(const x of [.195,1.99,3.79,5.78,7.74,9.54,11.35])box(x,2.539,face(x)-.033,.043,.686,.052,black,metal)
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
 box(5.87,1.08,-2.59,11.54,2.16,.05,0xc5c6bc,inside)
 box(5.86,1.12,-.4,11.48,.118,.315,0xbab3a8,metal)
 box(5.86,2.148,-1.34,11.48,.03,2.46,0xe6e5d8,inside)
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
  box(x,1.149,z+.066,w+.018,.011,.051,0x47231f,wood)
  box(x,1.19,z+.097,w+.014,.007,.004,0xe5a974,wood)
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
 const {box,rod,cyl,oval,quad,print,panel,wrap,shadow}=k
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
 for(const x of [.222,.803,1.381,1.973,2.554])box(x,1.402,-2.537,.009,.591,.024,0xa4a9a5,metal)
 for(const x of [.3,2.492]){
  box(x,1.495,-2.439,.037,.372,.053,steel,metal)
  for(const h of [1.364,1.638])box(x,h,-2.487,.047,.027,.113,0x555352,metal)
 }
 box(1.339,1.664,-2.315,2.202,.014,.088,0xfffee0,glow)
 box(1.414,2.078,-.715,.624,.11,.463,0x8e897d,metal)
 for(const x of [.697,1.862,2.111])box(x,2.112,-.826,.198,.037,.956,0xfffbe9,glow)
 for(let j=0;j<22;j++){
  const x=.392+j*.094
  rod([x,1.698,-1.662],[x,1.652,-2.233],.007,0xa9adae,metal,4)
 }
 // 食事受渡しの右隅。黒い筒、木のカトラリー、二つの白い容器。
 cyl(1.882,1.251,-.08,.049,.111,0x342624,goods,12)
 for(let i=0;i<14;i++){
  const a=tau*i/14,dx=Math.sin(a),dz=Math.cos(a)
  rod([1.882+.021*dx,1.276,-.08+.021*dz],[1.882+.056*dx,1.392+.021*Math.sin(4*a),-.08+.054*dz],.0046,i%3?0xe7c38e:0xc69864,goods,5)
 }
 box(1.707,1.205,-.065,.21,.02,.132,0xf2eee0,inside)
 for(const side of [-1,1]){
  box(1.707+side*.099,1.235,-.065,.012,.071,.132,white,inside)
  box(1.707,1.226,-.065+side*.064,.207,.052,.007,white,inside)
 }
 for(let i=0;i<9;i++)box(1.703,1.214+.006*i,-.067,.161,.004,.113,0xede4d9,inside)
 box(1.694,1.262,-.216,.182,.137,.127,white,inside)
 for(const x of [1.419,1.501])cyl(x,1.243,-.283,.039,.087,black,metal)
 for(let i=0;i<4;i++){
  const x=1.357+.113*i
  cyl(x,1.216,-.597,.058,.091,white,inside,10,.046)
  cyl(x,1.263,-.597,.047,.008,cream,goods)
 }
 shadow(1.771,-.141,.289,.231,1.195)

 for(let j=0;j<4;j++)box(1.303+j*.046,1.922,-1.531,.022,.022,.02,j===3?0x76382e:0x2a4831)
 for(let i=0;i<14;i++)box(.36+i*.153,1.536,-2.49,.14,.297,.05,0x979995,metal)
 box(1.43,1.105,-2.101,2.6,.113,.73,0x717475,metal)
 for(let i=0;i<4;i++)cyl(.66+i*.46,1.249,-2.01,.18,.19,i===0?steel:0x484944,metal,12)
 box(.18,1.699,-1.4,.071,1.018,2.21,0xb5b2a6,inside)
 box(.36,2,-.923,.242,.26,.728,white,inside)
 for(let i=0;i<5;i++)box(.486,1.908+i*.018,-.93,.02,.009,.546,0x494745)
 // 第二窓、上下の容量が異なる二つの保温・陳列部。620.954秒と624.958秒。
 const a=3.043
 box(2.665,1.674,-.964,.751,.953,.031,0x736158,metal)
 // 右は厨房へ抜けて見える。金物と背面のガラスの奥に収納の継ぎ目を置く。
 k.pane([3.056,1.272,-.965],[3.792,1.272,-.965],[3.792,1.985,-.965],[3.056,1.985,-.965],0xb2bcb5,1)
 box(3.419,1.581,-1.691,1.097,.791,.51,0xd8d3c6,inside)
 for(const x of [3.093,3.412,3.743])box(x,1.574,-1.429,.006,.732,.011,0x747670,metal)
 box(3.427,1.811,-1.401,1.052,.012,.165,steel,metal)
 box(3.433,1.976,-.614,.676,.015,.057,0xffe2c8,lamp)
 // 左の下端は丸く折り返す。側面の黒い斜材はガラスの奥。
 rod([2.311,1.294,-.392],[3.036,1.294,-.392],.085,steel,metal,16,.085,true)
 for(const x of [2.326,2.983]){
  rod([x,1.353,-.313],[x,1.98,-.569],.008,black,metal,6)
  for(const y of [1.372,1.942])rod([x,y,-.437],[x,y,-.317],.009,steel,metal,6,.009,true)
 }
 box(a,1.259,-.569,1.521,.084,.593,steel,metal)
 box(a,2.038,-.62,1.512,.137,.634,steel,metal)
 for(const x of [2.292,a,3.786])box(x,1.654,-.569,.027,.82,.603,steel,metal)
 for(const y of [1.391,1.579,1.767,1.953]){
  if(y<1.95){
   for(let j=0;j<24;j++)rod([2.329+j*.0297,y,-.872],[2.329+j*.0297,y,-.319],.0027,steel,metal,4)
   for(const z of [-.839,-.622,-.325])rod([2.312,y-.004,z],[3.027,y-.004,z],.005,steel,metal,5)
   rod([2.312,y+.019,-.318],[3.027,y+.019,-.318],.003,steel,metal,5)
   for(let j=0;j<5;j++)rod([2.315+j*.177,y,-.318],[2.315+j*.177,y+.019,-.318],.003,steel,metal,4)
  }
  if(y>1.4)box(2.669,y-.018,-.387,.664,.009,.014,0xffd78f,lamp)
 }
 for(const y of [1.321,1.584,1.843,1.942]){
  rod([3.055,y,-.325],[3.762,y,-.325],.0038,0x7d8984,metal,5)
  k.pane([3.055,y,-.325],[3.762,y,-.325],[3.762,y,-.861],[3.055,y,-.861],0xc1c8bc,1)
 }
 for(let j=0;j<38;j++)box(3.079+j*.018,1.317,-.49,.008,.006,.342,steel,metal)
 for(const x of [3.068,3.743]){
  for(const y of [1.318,1.579,1.839])box(x,y,-.747,.012,.026,.191,0x514b44,metal)
  rod([x,1.281,-.771],[x,1.986,-.771],.007,steel,metal,5)
 }
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
  const x=2.403+i*.175,y=1.397+j*.188,z=-.47+.022*Math.sin(6.2*j+9*i)
  if(j<2){
   // 膨らんだ袋に沿って帯を曲げ、折り目の上端を三角に立てる。
   const tilt=.032*Math.sin(7*i+j*4)
   const at=(u,v,d=0)=>[x+u*.088+tilt*v,y+v,z+.105-.051*u*u-.13*v+.005*Math.sin(u*7+i)+d]
   for(let h=0;h<6;h++){
    const u=h/3-1,l=u+1/3
    const top=t=>.159-.091*Math.abs(t-.12)+tilt*t
    quad(at(u,0),at(l,0),at(l,top(l)),at(u,top(u)),white,goods)
    const band=t=>.052-.023*t*t+tilt*t
    const point=(k,h)=>at(k*.921,band(k)+h,.0045)
    panel(point(u,0),point(l,0),point(l,.036),point(u,.036),[601+413*h/6,853,601+413*(h+1)/6,939])
   }
   for(const side of [-1,1])quad(at(side,0),at(side,.079),[x+side*.077,y+.072,z-.075],[x+side*.08,y,z-.09],0xece5d3,goods)
   quad(at(-1,.079),at(0,.146),[x,y+.094,z-.115],[x-.08,y+.079,z-.08],0xece8dd,goods)
   quad(at(1,.079),at(0,.146),[x,y+.094,z-.115],[x+.08,y+.079,z-.08],0xfbf2df,goods)
   // 後列の袋は手前の折り目越しに少しずつ見える。
   const h=y+.132+.035*Math.sin(i*5+j)
   quad([x-.08,y,z-.123],[x+.08,y,z-.116],[x+.077,y+.082,z-.165],[x+.006,h,z-.155],white,goods)
   quad([x-.08,y,z-.123],[x+.006,h,z-.155],[x-.086,y+.066,z-.153],[x-.081,y+.04,z-.138],cream,goods)
  }else{
   oval(x,y+.054,z,.076,.051,.088,0xe69b48,goods)
   quad([x-.083,y,z+.091],[x+.083,y,z+.093],[x+.08,y+.034,z+.084],[x-.066,y+.076,z+.068],0xe1bc8c,goods)
  }
 }
 // 右ケース上段の五つのロールと下段の白い二段、茶色の三段。
 for(let i=0;i<5;i++){
  const x=3.128+i*.139
  const dz=.01*Math.sin(i*9)
  for(const t of [-1,1]){
   oval(x+t*.024,1.628,-.472+dz,.036,.039,.127,t<0?0xbb6f32:0xe4933d,goods,9,6)
   quad([x+t*.056,1.588,-.331],[x+t*.065,1.588,-.601],[x+t*.063,1.694,-.559],[x+t*.062,1.639,-.366],0xc89863,goods)
  }
  oval(x,1.619,-.376+dz,.051,.031,.036,0xd5883d,goods,8,4)
  shadow(x,-.462,.095,.193,1.586)
  for(let j=0;j<6;j++)oval(x+.014*Math.sin(j),1.671+.008*Math.cos(j),-.562+j*.035,.021,.017,.021,j%3?0xffedd1:0x85a552,goods,6,3)
 }
 for(let i=0;i<6;i++){
  const x=3.116+i*.116
  for(let j=0;j<(i<3?2:3);j++){
   const h=i<3?.091:.062,y=1.327+h*j
   if(i<3){
    cyl(x,y+.032,-.432,.039,.064,white,goods,12,.057)
    cyl(x,y+.068,-.432,.058,.009,cream,goods,12)
    cyl(x,y+.075,-.432,.057,.005,steel,metal,14,.056)
    cyl(x,y+.081,-.432,.055,.012,0xb2c0b8,metal,14,.052)
    for(const t of [-1,1])oval(x+.017*t,y+.088,-.437,.016,.004,.026,0x71844e,goods,7,3)
   }else{
    const rim=(d,h)=>[[x-d,y+h,-.448+d*1.47],[x+d,y+h,-.448+d*1.47],[x+d,y+h,-.448-d*1.47],[x-d,y+h,-.448-d*1.47]]
    const a=rim(.046,0),b=rim(.055,.044),l=rim(.056,.046),m=rim(.052,.061)
    quad(...b,0x855430,goods)
    for(let j=0;j<4;j++){
     const n=(j+1)%4
     quad(a[j],a[n],b[n],b[j],0xb98f60,goods)
     rod(l[j],l[n],.002,steel,metal,4)
     k.pane(l[j],l[n],m[n],m[j],0xedf7fa,1)
    }
    k.pane(...m,0xe2edf1,1)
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
  for(const side of [-1,1])box(x+side*.306,1.56,-1.134,.012,.805,.015,0xe4ddd0,lamp)
  for(const dy of [1.135,1.918])box(x,dy,-1.127,.641,.017,.012,0x8c8e8e,metal)
  box(x,1.573,-1.37,.637,.832,.066,0x525450)
  box(x,1.061,-1.431,.687,.211,.615,0x99958c,metal)
  for(let j=0;j<4;j++){
   const y=1.185+j*.193
   box(x,y,-1.232,.62,.018,.221,steel,metal)
   for(let i=0;i<6;i++){
    const u=x-.25+i*.099
    const hue=[0x609faa,0xde8937,0xad3542,0x588961][(j+(i>>1))%4]
    cyl(u,y+.081,-1.22,.039,.144,hue,inside,8)
    cyl(u,y+.151,-1.22,.037,.01,steel,metal,7)
    const label=(t,h)=>[u+.04*Math.sin(t),y+h,-1.22+.04*Math.cos(t)]
    for(let l=0;l<4;l++){
     const a=(l-2)*.7854,b=a+.7854
     quad(label(a,.06),label(b,.06),label(b,.114),label(a,.114),i%2?0xf1deae:white,inside)
    }
    for(let l=0;l<6;l++){
     const p=t=>[u+.014*Math.sin(t*tau/6),y+.086+.016*Math.cos(t*tau/6),-1.179]
     const a=[u,y+.086,-1.179]
     quad(a,p(l),p(l+1),a,hue,goods)
    }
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
 for(let i=0;i<2;i++){
  const x=10.452+.193*i,z=i?-.236:-.053
  cyl(x,1.261,z,.035,.132,white,goods,16,.049)
  cyl(x,1.328,z,.05,.006,white,goods,16)
  if(i){
   for(let j=1;j<=5;j++){
    const y=1.328+.011*j
    cyl(x,y-.005,z,.048,.011,white,goods,12)
    cyl(x,y,z,.05,.004,0xf2e7d3,goods,12)
   }
   cyl(x,1.385,z,.045,.002,0x978b77,inside,12)
  }else cyl(x,1.3315,z,.0465,.004,0xc89051,goods,16)
  for(let j=0;j<9;j++){
   const p=(a,t)=>[x+(.0365+t*.0136)*Math.sin((2*a/9-1)*1.33),1.198+t*.127,z+(.0365+t*.0136)*Math.cos((2*a/9-1)*1.33)]
   panel(p(j,0),p(j+1,0),p(j+1,1),p(j,1),[902+13*j,1142,915+13*j,1274])
  }
  if(!i)for(const s of [-1,1])for(let j=0;j<5;j++){
   const t=j/4
   oval(x+s*(.011-.009*t),1.334,z-.012+.032*t,.013-.009*t,.0006,.012-t*.006,0xfff0cb,goods,7,3)
  }
  shadow(x,z,.078,.074,1.1947)
 }
 // コーヒー受取の前縁に金色の缶、奥に紙筒とストローをまとめたバスケット。
 cyl(8.71,1.266,.042,.061,.142,0xc19962,metal,14)
 for(const h of [1.199,1.242,1.303,1.339])cyl(8.71,h,.042,.063,.008,steel,metal,14)
 for(let j=0;j<14;j++){
  const u=8.71+.062*Math.sin(tau*j/14),w=.042+.062*Math.cos(tau*j/14)
  rod([u,1.205,w],[u,1.335,w],.0018,0xb8966e,metal,4)
 }
 shadow(8.71,.042,.112,.112,1.196)
 for(let i=0;i<4;i++){
  const x=8.112+.078*i
  box(x,1.256,-.497,.068,.173,.048,0xfaf8e7,inside)
  box(x,1.319,-.469,.06,.031,.004,[0x669aab,0xb53744,0xe2b77f,0x495b49][i],goods)
 }
 for(let i=0;i<9;i++){
  const x=8.12+i*.024
  rod([x,1.225,-.36],[x+(i%3-1)*.017,1.36+.03*(i%4),-.37+i%2*.045],.009,i%2?cream:white,goods,5)
 }
 for(const y of [1.217,1.279])box(8.216,y,-.315,.245,.01,.008,steel,metal)
 for(let i=0;i<9;i++)box(8.098+.03*i,1.247,-.316,.005,.093,.005,steel,metal)
 for(const [i,x] of [[0,.458],[1,9.556]]){
  const side=i?-1:1,z=face(x)+.086,a=x-side*.015
  const start=i?z-.199:z,end=i?z:z-.199
  panel([x,1.598,start],[x,1.598,end],[x,1.896,end],[x,1.896,start],[i*144+15,849,i*144+110,1021])
  quad([a,1.598,z],[x,1.598,z],[x,1.896,z],[a,1.896,z],white,goods)
 }
}

function lineAndShade(k){
 const {rod,cyl,quad,shadow}=k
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
   const m=at(j+.5,.75,2.257),c=at(j+.5,.125,2.491)
   const e=at(j,.76,2.319),f=at(j+1,.76,2.319)
   quad(a,e,m,c,0xf4ead8,-7);quad(c,m,f,l,0xefe3ca,-7)
   quad(e,p,h,m,0xf6ead5,-7);quad(m,h,q,f,0xf4e7d0,-7)
   rod(e,p,.005,0xe1cbb1,0,4)
   rod([x,2.515,z],a,.008,0x986e51,0,4)
   const tip=at(j+.5,1.309,2.019)
   quad(p,h,tip,at(j,1.416,2.058),0xac896b)
   quad(h,q,at(j+1,1.416,2.058),tip,0xac896b)
   const mid=at(j,.76,2.296)
   rod([x,2.497,z],mid,.016,0x452a21,metal,4)
   rod(mid,at(j,1.413,2.057),.016,0x452a21,metal,4)
   rod([x,1.997,z],at(j,.625,2.31),.012,0x4f3427,metal,4)
  }
  cyl(x,2.52,z,.191,.061,0xe7d8bb,-7,8,.043)
  cyl(x,2.566,z,.043,.05,black)
  for(let i=0;i<7;i++)cyl(x,1.883+.012*i,z,.034+.004*Math.sin(i),.012,0xd3c4a8,0,9)
  rod([x-.029,1.895,z+.027],[x-.041,1.76,z+.044],.004,0xd8c7a7,0,4)
  shadow(x,z,.38,.38)
  shadow(x,z,1.69,1.56)
 }
}
// 6月の黒枠の単独写真で裏の中央支柱と傾斜、8月の写真で左右の紙面と黒帯を確認。
function menuBoards(solid,glass,k){
 const [x,z]=menu,{rod,cyl,box,shadow}=k
 for(let j=0;j<2;j++){
  const u=x-.271+.542*j,alpha=.208,co=Math.cos(alpha),sn=Math.sin(alpha)
  const board=kit(solid,glass,(a,b,c)=>shop(u+a,1.307+co*b+sn*c,z-sn*b+co*c))
  const post=z-.048
  cyl(u,.675,post,.019,1.286,black,metal,9)
  cyl(u,.174,post,.023,.312,black,metal,10)
  box(u,.031,post,.366,.048,.374,black,metal)
  shadow(u,post,.342,.362)
  rod([u-.081,1.3,post],[u+.081,1.3,post],.021,steel,metal,8)
  board.box(0,0,-.024,.524,.718,.031,0x1e1e22)
  board.print(0,0,-.007,.466,.658,[2+512*j,3,510+512*j,657])
  // 四隅を留め継ぎにした黒い押さえ。ガラスの反射は紙面の前だけ。
  function frame(a,b,h){return [[-a,-b,h],[a,-b,h],[a,b,h],[-a,b,h]]}
  const rim=[frame(.232,.328,-.008),frame(.237,.333,.009),frame(.251,.347,.018),frame(.264,.36,.014),frame(.264,.36,-.037)]
  for(let i=1;i<rim.length;i++)for(let j=0;j<4;j++){
   const t=(j+1)%4,a=rim[i-1],b=rim[i]
   board.quad(a[j],a[t],b[t],b[j],j%2?0x272429:0x232024,metal)
  }
  board.pane(...frame(.233,.329,.002),0xcfdfe2,2)
 }
 // 黒帯は既設の列と同じ高さに置く。
 box(x,.898,z-.05,.552,.048,.008,0x28232a)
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
  for(const i of [-1,1]){
   rod([x+.047*i,.114,z],[x+.047*i,.222,z+.049],.012,steel,metal,6)
   rod([x+.045*i,.109,z],[x+.056*i,.109,z],.024,black,metal,8,.024,true)
  }
  shadow(x,z,.162,.192)
 }
 shadow(0,0,1.41,.71)
 shadow(0,.12,1.88,.975)
 for(const x of [-1.33,1.33])shadow(x,0,.633,.542)
 box(0,.551,0,1.923,.613,.745,0xeee7d6)
 box(0,.241,0,1.982,.065,.811,black,metal)
 print(0,.554,.375,1.881,.549,[1,665,767,838])
 box(0,.895,.016,1.99,.044,1.01,teak,wood)
 box(0,.852,.396,1.99,.05,.046,black,metal)
 for(const x of [-.95,.95])box(x,.553,.376,.024,.585,.014,black,metal)
 box(0,2.227,0,1.92,.016,.779,0xc59359,wood)
 for(const x of [-.744,-.42,-.08,.211,.54,.782]){
  box(x,2.212,-.061,.017,.029,.631,0x735238,wood)
  rod([x,2.183,-.321],[x,2.183,.288],.005,steel,metal,4)
 }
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
  rod([x,2.218,.23],[x,2.221,-.365],.004,black,metal,4)
  cyl(x,2.209,.23,.036,.097,black,metal)
  oval(x,2.105,.23,.05,.069,.05,0xffdda4,lamp)
  for(let i=0;i<6;i++){
   const s=Math.sin(i*tau/6),c=Math.cos(i*tau/6)
   rod([x+.029*s,2.186,.23+.029*c],[x+.07*s,2.118,.23+.07*c],.004,0xc19b57,metal,4)
   rod([x+.07*s,2.118,.23+.07*c],[x+.036*s,2.029,.23+.036*c],.004,0xc19b57,metal,4)
  }
 }
}
// 物販台の缶は右端の緑・赤・青。写真で読めた値札は飲料3種のみ。
function drinkShelf({rod,cyl,box,print,wrap,shadow,oval}){
 const table=.899
 for(const [i,x] of [1.217,1.294,1.369].entries()){
  const z=.045+.008*Math.cos(i*3),n=12,color=[0x139978,0xd03b20,0x097e9e][i]
  cyl(x,table+.064,z,.036,.115,color,metal,n)
  cyl(x,table+.125,z,.036,.012,color,metal,n,.031)
  cyl(x,table+.132,z,.033,.004,steel,metal,n)
  cyl(x,table+.1343,z,.029,.001,0x989991,metal,n)
  oval(x+.004,table+.136,z,.007,.002,.014,steel,metal,7,3)
  cyl(x,table+.004,z,.033,.008,steel,metal,n,.035)
  wrap(x,table+.066,z,.0366,.092,[3+i*137,1140,134+i*137,1277],1.42,9)
  shadow(x,z,.057,.061,table+.0006)
 }
 for(const [i,x] of [1.055,1.134,1.453,1.557,1.628].entries()){
  const z=i<2?.076-i*.046:i===2?.063:-.083,tall=i>2,h=tall?.221:.191,n=12
  const body=[0xb9c7bf,0xc3cfc6,0x47241c,0xe7ad39,0x66315e][i]
  cyl(x,table+h*.365,z,.036,h*.73,body,metal,n)
  rod([x,table+h*.73,z],[x,table+h*.854,z],.036,body,metal,n,.018)
  cyl(x,table+h*.913,z,.018,h*.12,body,metal,n)
  cyl(x,table+h*.988,z,.019,.017,tall?0xb88944:i===2?steel:white,metal,n)
  if(i<2){
   for(let j=0;j<5;j++)cyl(x,table+.012+.012*j,z,.037,.004,0x91aba0,metal,n)
   cyl(x,table+.1,z,.0365,.056,0xece4d4,goods,n)
   oval(x,table+.099,z+.036,.021,.022,.004,0x287184,goods,9,4)
  }else if(i===2)wrap(x,table+.091,z,.0366,.073,[525,1141,650,1271],1.33)
  else for(let j=0;j<3;j++)rod([x-.022,table+.061+j*.014,z+.03],[x+.019,table+.111+j*.014,z+.031],.004,0xdba435,metal,4)
  shadow(x,z,.055,.062,table+.0007)
 }
 for(const [i,x] of [1.105,1.267,1.468].entries()){
  const z=.193+i*.017,y=i?1.001:1.089
  box(x,.917,z,.041,.036,.037,0xc48c5b,wood)
  rod([x,.922,z-.007],[x,y-.014,z-.007],.0017,steel,metal,5)
  box(x,y,z-.003,.104,.063,.005,white,goods)
  print(x,y,z,.104,.063,[i*191+1,1027,i*191+187,1134])
  rod([x,y-.038,z-.007],[x,y-.027,z+.002],.0014,steel,metal,4)
  shadow(x,z,.059,.046,table+.001)
 }
 // 右の立て札。読み取れない二次元コードは模様の濃淡だけ。
 cyl(1.608,.904,.197,.043,.008,steel,metal,12)
 rod([1.608,.907,.197],[1.608,1.133,.197],.002,steel,metal,5)
 box(1.608,1.103,.196,.13,.173,.004,0xd77a7a,goods)
 print(1.608,1.125,.199,.126,.112,[578,1028,790,1133])
}

function souvenirs(k,mobile){
 const {box,quad,rod,cyl,oval,print,panel,wrap,shadow}=k
 function honey(x,y,z,high){
  function rect(j,h,t){
   const a=j*tau/12,s=Math.sin(a),c=Math.cos(a),r=.046*t/Math.pow(s**4+c**4,.25)
   return [x+r*s,y+h,z+r*c]
  }
  const levels=[[0,.86],[.009,.971],[.021,1],[.092,1],[.103,.844],[.108,.841]]
  for(let l=1;l<levels.length;l++)for(let j=0;j<12;j++){
   const [a,t]=levels[l-1],[b,f]=levels[l]
   quad(rect(j,a,t),rect(j+1,a,t),rect(j+1,b,f),rect(j,b,f),0x452318,metal)
  }
  cyl(x,y+.119,z,.045,.026,0x322423,metal,16)
  for(let j=-2;j<2;j++){
   panel(rect(j,.024,1.017),rect(j+1,.024,1.017),rect(j+1,.088,1.017),rect(j,.088,1.017),[603+(j+2)*47.6,948,603+(j+3)*47.6,1011])
   quad(rect(j,.016,1.017),rect(j+1,.016,1.017),rect(j+1,.024,1.017),rect(j,.024,1.017),high?0x56234d:0x174256,goods)
  }
 }
 function tray(x,y,z,w,h){
  box(x,y+.018,z,w,.034,.294,0xc19464,goods)
  for(const side of [-1,1]){
   box(x+side*(w-.019)/2,y+h/2,z,.018,h,.294,0xddac72,wood)
   box(x,y+h/2,z+side*.146,w,h,.015,0xecbe86,wood)
  }
  box(x,y+.081,z+.157,.132,.074,.006,white,goods)
  print(x,y+.081,z+.162,.125,.067,[302,852,585,1010])
  for(const i of [-1,1])for(const j of [.026,h-.022])
   rod([x+i*(w/2-.013),y+j,z+.151],[x+i*(w/2-.013),y+j,z+.156],.0027,0x997345,metal,5,.0027,true)
 }
 function koala(x,y,z,r){
  const fur=0xaaa699,silver=0xbab6a7,n=mobile?6:8
  oval(x,y-.84*r,z,r*.85,1.12*r,.72*r,silver,goods,n,4)
  oval(x,y+.55*r,z,r,.85*r,.79*r,fur,goods,n,5)
  for(const d of [-1,1]){
   oval(x+d*.866*r,y+1.03*r,z,r*.505,r*.51,.304*r,silver,goods,n,4)
   oval(x+d*.89*r,y+1.04*r,z+.24*r,.32*r,.33*r,.134*r,0xeadbc1,goods,6,3)
   oval(x+d*.446*r,y+.634*r,z+.667*r,.199*r,.225*r,.081*r,white,goods,6,3)
   oval(x+d*.441*r,y+.628*r,z+.739*r,.139*r,.183*r,.073*r,black,goods,6,3)
   oval(x+d*.74*r,y-.63*r,z+.381*r,.294*r,.413*r,.309*r,fur,goods,6,4)
   oval(x+d*.452*r,y-1.54*r,z+.43*r,.394*r,.393*r,.512*r,fur,goods,6,4)
   oval(x+d*.428*r-.055*r,y+.703*r,z+.808*r,.039*r,.044*r,.029*r,white,goods,5,3)
  }
  oval(x,y+.135*r,z+.676*r,.543*r,.421*r,.186*r,white,goods,7,4)
  oval(x,y+.41*r,z+.754*r,.247*r,.326*r,.247*r,0x2d2320,goods,n,4)
  cyl(x,y-.785*r,z,.884*r,.847*r,white,goods,n,.719*r)
  cyl(x,y-1.157*r,z,.9*r,.121*r,0xf0bb58,goods,n,.879*r)
  wrap(x,y-.758*r,z,.858*r,.671*r,[34,670,195,835],.437,4)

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
 box(-1.247,1.185,.044,.182,.189,.01,black)
 print(-1.247,1.185,.05,.167,.151,[301,853,585,1010])
 tray(.305,.919,-.148,.501,.332)
 tray(.752,.919,-.146,.382,.211)
 for(let i=0;i<6;i++){
  const x=.128+i*.12+(i>3?.065:0),y=i<4?1.252:1.135
  box(x,y+.088,-.085,.114,.187,.112,[0x4a2632,0xebc98c,0xc57770,0x455037,0xf9c670,0x186876][i],goods)
  print(x,y+.077,-.026,.092,.048,[301,853,585,1009])
  box(x,y+.182,-.088,.117,.01,.117,[0x572d38,0xa99668,0xc17079,0x435544,0xc49742,0x165964][i],goods)
 }
 for(let j=0;j<2;j++)for(let i=0;i<5-j;i++){
  const x=-.878+i*.095,y=.917+j*.132
  honey(x,y,.216,j===1)
  for(let i=0;i<9;i++){
   const a=(i-4)*.31
   rod([x+.045*Math.sin(a),y+.108,.216+.045*Math.cos(a)],[x+.045*Math.sin(a),y+.129,.216+.045*Math.cos(a)],.001,0x4b3931,metal,4)
  }
  if(!j)shadow(x,.216,.072,.064,y+.001)
 }
 // パビリオンの物販写真に写る扇面、帽子、木箱の縁と小さな商品札。
 rod([.045,1.867,-.38],[.045,1.867,-.291],.012,black,metal)
 rod([.045,2.108,-.38],[.045,2.108,-.291],.01,black,metal)
 for(let i=0;i<16;i++){
  const at=(j,r)=>[.045+r*Math.sin(-1.1+2.2*j/16),1.859+r*Math.cos(-1.1+2.2*j/16),-.311+(j%2)*.019]
  panel(at(i,.071),at(i+1,.071),at(i+1,.286),at(i,.286),[800+13.75*i,1029,800+13.75*(i+1),1133],i%2?0xffffff:0xc6ac9a)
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
  for(let i=0;i<5;i++){
   const h=.191-.015*i,z=.111+i*.05
   const a=x+.012*Math.sin(i*4+x*22)
   const hue=[0x953b46,0xe2b45d,0xe5c8a1,0x577890,0xaac5c5][i]
   box(a,.938+h/2,z,.196,h,.028,hue,goods)
   for(let j=0;j<3;j++)box(a,.935+h-j*.003,z,.188,.001,.021,white,goods)
   print(a,.897+h,z+.015,.057,.054,[35,670,194,835])
  }
 }
 for(const d of [.156,.349])k.pane([.49,.918,d],[.904,.918,d],[.904,1.146,d],[.49,1.146,d],0xe7d7d7,1)
 for(const a of [.49,.904]){
  k.pane([a,.918,.156],[a,.918,.349],[a,1.146,.349],[a,1.146,.156],0xf5e8e1,1)
  rod([a,.918,.349],[a,1.146,.349],.0017,steel,metal,4)
 }
 k.pane([.49,1.146,.156],[.904,1.146,.156],[.904,1.146,.349],[.49,1.146,.349],0xf8ebed,1)
 rod([.49,1.146,.349],[.904,1.146,.349],.0018,steel,metal,4)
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
  wrap(x,1.202,.151,.05,.108,[416,1140,517,1276],1.17)
  box(x,1.013,.118,.096,.19,.14,0xdca771,goods)
 }
 drinkShelf(k)
 // 中心をつまんだ布と両側のまちを、持ち手の張りに沿って絞る。
 function tote(x,y,z,hook,tone,lean,across=false){
  const n=10,count=6
  function at(i,j,side=1){
   const u=2*i/n-1,v=j/count,t=1-u*u
   const fold=.011*Math.sin(8*u+v*4)+.005*Math.sin(15*u-3*v)
   const width=.16-.032*v-.023*v**3
   const height=y-.172+.344*v+.041*v**3*Math.abs(u)-.026*t*(1-v)
   const s=u*width+lean*(v-.5),depth=side*(.008+.068*t*(1-.77*v)+fold*t)+.026*u
   return across?[x+depth,height,z-s]:[x+s,height,z+depth]
  }
  for(let i=0;i<n;i++){
   const edge=i/n,end=(i+1)/n
   for(let j=0;j<count;j++){
    panel(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),[782+232*edge,837-166*(j+1)/count,782+232*end,837-166*j/count],tone)
    quad(at(i+1,j,-1),at(i,j,-1),at(i,j+1,-1),at(i+1,j+1,-1),tone===0xffffff?0x39442b:0x1f1c1d,goods)
   }
   quad(at(i,0),at(i,0,-1),at(i+1,0,-1),at(i+1,0),0x27291c,goods)
  }
  const fabric=tone===0xffffff?0x48513a:0x252423
  for(const i of [0,n]){
   for(let j=0;j<count;j++)quad(at(i,j),at(i,j+1),at(i,j+1,-1),at(i,j,-1),fabric,goods)
   const a=at(i,count),b=across?[1.082,1.936,.064]:[hook,1.848,.425],d=i===0?-1:1
   let last
   for(let j=0;j<=6;j++){
    const u=j/6
    const p=[a[0]*(1-u)+b[0]*u+.021*d*Math.sin(u*3.14),a[1]*(1-u)+b[1]*u,a[2]*(1-u)+b[2]*u+.013*Math.sin(u*6)]
    const q=[p[0]-.022*d,p[1]-.004,p[2]+.01*Math.cos(u*3.14)]
    if(last)quad(last[0],p,q,last[1],fabric,goods)
    last=[p,q]
   }
  }
  if(across)rod([.976,1.936,.064],[1.113,1.936,.064],.006,steel,metal,6)
  else rod([hook,1.847,.39],[hook,1.847,.456],.006,steel,metal,6)
 }
 tote(-1.132,1.276,.463,-.981,0x6b6768,.08)
 tote(-.901,1.235,.536,-.981,0xffffff,-.079)
 // 昼の右支柱の暗い袋は側面へ寄せる。
 tote(1.08,1.485,.029,.981,0x716e76,-.032,true)
 for(let i=0;i<16;i++)box(-.921+i*.121,1.632,-.379,.005,1.234,.005,black)
 for(let j=0;j<12;j++)box(0,1.002+.104*j,-.379,1.914,.006,.005,black)
 // 奥の網に付く金具と、小袋の赤と青の台紙。右側に垂れるキーホルダー。
 for(let i=0;i<8;i++){
  const x=.152+(i%4)*.145,y=1.89-.178*Math.floor(i/4)+.018*Math.sin(i*3)
  rod([x,y,-.22],[x,y,-.39],.004,steel,metal,5)
  for(let j=0;j<2;j++){
   const a=x+.013*Math.cos(30*i+3*j),d=-.31+j*.067
   box(a,y-.083,d,.096,.169,.013,0xf4e3d8,goods)
   const color=(i+j)%2
   panel([a-.044,y-.16,d+.011],[a+.044,y-.16,d+.011],[x+.044,y-.004,d+.008],[x-.044,y-.004,d+.008],[658+122*color,1142,774+122*color,1276])
   rod([x,y-.009,d+.008],[x,y-.008,d+.013],.005,steel,metal,6,.005,true)
  }
  const q=i%2?.03:-.018
  oval(x+q, y-.123,-.218,.02,.032,.009,[0xc5493c,0xffbf56,0x488098][i%3],goods,7,4)
 }
 function ring(x,y,z,r){
  const p=i=>[x+r*Math.cos(tau*i/8),y+r*Math.sin(tau*i/8),z]
  for(let j=0;j<8;j++)rod(p(j),p(j+1),.0027,steel,metal,4)
 }
 for(let i=0;i<6;i++){
  const x=.749+.073*(i%3),y=1.863-.215*Math.floor(i/3),z=-.246+.024*Math.sin(i)
  rod([x,y,-.39],[x,y,z+.023],.004,steel,metal,5)
  ring(x,y-.026,z,.026)
  rod([x,y-.048,z],[x,y-.101,z],.003,steel,metal,4)
  oval(x,y-.132,z,.023,.048,.019,[0x6e9987,0x9b775a,0x4a4a49][i%3],goods,6,4)
 }
 // ぬいぐるみは左右の房に分け、中央は扇を見せる。
 for(const [i,x] of [-.836,-.674,-.513,-.349,.411,.577,.746,.889].entries()){
  const z=i%2?.028:-.106,y=2.054+.019*Math.sin(7*i)
  rod([x,2.226,z],[x,y+.101,z],.003,steel,metal,5)
  ring(x,y+.101,z,.024)
  koala(x,y,z,.055)
 }
 // 左の小物と布帽子。黒い案内札は網棚から下げる。
 oval(-1.538,.974,.245,.105,.073,.088,0xf7edde,goods,10,5)
 oval(-1.538,.925,.327,.091,.012,.065,0xfff3de,goods,10,4)
 for(let j=0;j<3;j++){
  const x=-1.428+j*.116
  for(let i=0;i<4;i++){
   const a=x+.011*Math.sin(i*5+j),z=.094-i*.054
   oval(a,1.055+.011*Math.cos(i),z,.046,.059,.037,[0xa24533,0xc5a664,0x372d2b,0x607783][(i+j)%4],goods,6,4)
  }
 }
 for(const x of [-1.542,-1.387])rod([x,1.34,.021],[x,1.239,.033],.003,steel,metal,4)
 box(-1.458,1.201,.034,.202,.203,.008,0x272828,goods)
 print(-1.458,1.219,.039,.197,.152,[578,1028,790,1133])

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
   float shadeAlpha=.32*(1.-smoothstep(.12,1.,q));
   vec3 shadeColor=col*.19;
   // 4月の営業中に窓前で見える赤い反射。既設の傘の接地影の範囲だけに留める。
   if(P.y<.05&&max(night,after)>.01){
    vec2 dp=P.xz-vec2(-110.52514,-270.70783);
    vec2 p=vec2(dot(dp,vec2(.40515325,.91424868)),dot(dp,vec2(-.91424868,.40515325)));
    float open=smoothstep(.32,.73,p.y)*(1.-smoothstep(1.43,1.92,p.y));
    float light=step(.0,p.x)*step(p.x,11.8)*open*max(night,after)*(.62+.38*sin(4.4*p.x+2.8*p.y));
    shadeColor+=light*vec3(.581,.088,.053);
   }
   gl_FragColor=vec4(shadeColor,shadeAlpha);return;
  }
  vec3 v=normalize(P-cameraPosition),n=normalize(toolNormal),ref=reflect(v,n);
  float on=max(after,night);
  float gloss=pow(1.-abs(dot(n,v)),3.);
  float f=smoothstep(.08,.33,ref.y);
  // ガラスには空と直前の傘。鏡映方向で各八角傘の投影範囲を求める。
  float cover=0.;
  vec2 axis=vec2(.40515,.91425);
  vec2 p=P.xz-vec2(-110.52514,-270.70783);
  float xx=dot(p,axis),zz=dot(p,vec2(-axis.y,axis.x));
  float vz=dot(ref.xz,vec2(-axis.y,axis.x));
  float t=(1.64-zz)/max(.01,vz),x=xx+t*dot(ref.xz,axis);
  float h=P.y+t*ref.y;
  float r=abs(x-(1.66+2.817*clamp(floor((x-.251)/2.817),0.,3.)));
  if(vz>.02&&r<1.41)cover=smoothstep(2.025,2.06,h)*(1.-smoothstep(2.51-.29*r,2.56-.29*r,h));
  // 木枠、列の支柱、窓の縁の反射。主反射は空と日傘。
  float rib=1.-smoothstep(.004,.021,abs(h-2.49+.303*r));
  float upright=1.-smoothstep(.019,.06,r);
  vec3 tint=mix(vec3(.28,.262,.237),vec3(.86,.895,.937),f);
  tint=mix(tint,vec3(1.29,1.21,1.11)-vec3(.78)*rib,cover);
  tint=mix(tint,vec3(.18,.14,.11),upright*(1.-smoothstep(1.95,2.09,h))*.65);
  tint=mix(tint,vec3(.52,.162,.327)+vec3(.36,.22,.086)*cover,on);
  float edge=1.-smoothstep(.012,.058,abs(P.y-2.086));
  tint+=vec3(.74,.687,.526)*(edge+.17*gloss);
  float strength=U.x==2.?.056:U.x>0.?.113:.07;
  gl_FragColor=vec4(haze(tint*col,P),strength*(1.+1.05*f+2.3*cover+1.98*gloss));
 }`:head+shade+`
 uniform sampler2D ink;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
  n*=dot(n,v)<0.?-1.:1.;
  float on=max(night,after);
  float k=U.x<0.?floor(U.x+.5):U.x;
  vec3 base=col;
  if(k>0.){
   vec3 printColor=texture2D(ink,U).rgb;
   base=printColor*mix(col,vec3(1.),smoothstep(.55,.93,printColor.g));
  }
  vec2 axis=vec2(.40515325,.91424868),lateral=vec2(-axis.y,axis.x);
  vec2 dp=P.xz-vec2(-110.52514,-270.70783);
  vec2 windowPos=vec2(dot(dp,axis),dot(dp,lateral));
  vec2 cartPos=vec2(windowPos.y+1.78,-windowPos.x-1.95);
  float booth=1.-smoothstep(1.51,2.01,max(abs(cartPos.x),1.26*abs(cartPos.y)));
  float front=1.-smoothstep(.36,1.83,abs(windowPos.y));
  float kind=abs(dot(n.xz,lateral));
  if(k== -1.){
   // 竪羽目の柾目と水平の窓台の木口を分ける。画素より細かな木目は遠くで弱める。
   float across=mix(windowPos.y,windowPos.x,kind);
   float along=P.y;
   if(abs(n.y)>.7||booth>.5){
    across=booth>.5?cartPos.y:windowPos.y;
    if(abs(n.y)<.7)across=P.y;
    along=booth>.5?cartPos.x:windowPos.x;
   }
   float grain=across*186.+1.73*sin(along*2.63+sin(across*18.))+.62*sin(along*9.71+across*35.);
   float fine=1.-smoothstep(.38,2.4,fwidth(grain));
   float broad=.038*sin(grain*.251+sin(along*4.7));
   base*=.987+broad+fine*(.065*sin(grain+1.3*sin(grain*1.36))+.036*sin(grain*4.3+cos(along*9.)));
  }
  vec3 diffuse=mix(vec3(.617,.653,.69)+vec3(.62,.567,.49)*max(dot(n,sun),0.)*lightAt(P,n),vec3(.252,.199,.238),on);
  float stage=1.-smoothstep(2.,17.,distance(P,vec3(-116.,1.,-254.)));
  float inside=step(.1,windowPos.x)*step(windowPos.x,11.61)*step(1.16,P.y)*step(P.y,2.17)*(1.-smoothstep(-.34,.055,windowPos.y));
  float caseLight=step(2.26,windowPos.x)*step(windowPos.x,3.819)*inside;
  float slat=front*(1.-booth)*step(-.22,windowPos.x)*step(windowPos.x,11.8);
  float sunshade=smoothstep(1.2,2.08,P.y)*(1.-smoothstep(2.07,2.32,P.y));
  diffuse+=on*(stage*vec3(.53,.112,.271)+slat*vec3(.526,.24,.258));
  diffuse+=on*slat*vec3(.372,.039,.092)*(.5+.5*cos(2.91*windowPos.x+.77*P.y));
  if(inside>.001){
   float vertical=mix(.83,1.13,.5+.5*n.y);
   vec3 ceiling=mix(vec3(.88,.901,.866),vec3(1.22,1.18,1.079),on);
   ceiling+=caseLight*vec3(.184,.073,-.032);
   diffuse=mix(diffuse,ceiling*vertical*(.882+.115*smoothstep(-2.3,.0,windowPos.y)),inside);
  }
  if(booth>.001){
   float dx=min(abs(cartPos.x+.77),min(abs(cartPos.x+.16),abs(cartPos.x-.58)));
   vec3 bulb=vec3(dx,(P.y-2.105)*.73,cartPos.y-.23);
   float shine=.365/(.101+dot(bulb,bulb));
   float down=1.-smoothstep(2.17,2.238,P.y);
   float local=down*shine*(.763+.37*n.y);
   diffuse=mix(diffuse,diffuse*vec3(.82,.81,.78)+vec3(.49,.41,.26)*local*(.29+on),booth);
   diffuse+=booth*on*vec3(.16,.42,.31)*smoothstep(-.7,.8,cartPos.x);
   diffuse+=booth*on*vec3(.224,.122,.06)*down;
   if(k== -6.||k>0.)diffuse=max(diffuse,mix(vec3(.683,.644,.599),vec3(.826,.61,.364),on)*(.884+.216*n.y));
  }
  if(k== -4.||k== -6.)diffuse=max(diffuse,mix(vec3(.702,.659,.61),vec3(.819,.688,.518),on)*(.796+.204*n.y));
  if(k>0.)diffuse=max(diffuse,vec3(.511,.477,.421));
  if(k== -7.&&n.y<0.)diffuse=mix(vec3(.628,.379,.209),vec3(.19,.107,.088),on)+vec3(.083,.065,.027)*front;
  if(k== -1.&&booth<.01){
   diffuse*=.69+.31*max(kind,abs(n.y));
   diffuse*=1.-.122*slat*sunshade;
   diffuse+=on*slat*(vec3(.377,.085,.155)+vec3(.463,.296,.129)*max(n.y,0.));
  }
  vec3 result=pow(max(vec3(0.),base),vec3(1.62))*diffuse;
  if(k== -1.)result+=vec3(.031,.021,.014)*(.52+.48*abs(dot(v,n)))*(1.-.41*on);
  if(k== -2.){
   vec3 r=reflect(-v,n);
   float edge=pow(max(0.,1.-abs(dot(v,n))),2.);
   float glint=1.-smoothstep(.0,.084,abs(r.y-.38+.089*dot(axis,r.xz)));
   float brush=sin(P.y*1141.+2.13*sin(windowPos.x*8.1))*(1.-smoothstep(.16,1.3,fwidth(P.y)*802.));
   float bands=.122+.193*edge+.069*sin(r.y*16.)+.154*max(r.y,0.)+.04*brush;
   vec3 steel=mix(vec3(.795,.832,.87),vec3(.657,.393,.302),on*(1.-inside));
   result+=base*(steel*bands+(.225+.198*inside)*glint*vec3(1.,.961,.865));
   result+=base*inside*vec3(.096,.052,.039)*(1.-smoothstep(.015,.095,abs(r.y+.116)));
  }
  if(k== -3.)result=vec3(.877,.854,.825)+on*vec3(1.4,1.33,1.17);
  if(k== -5.)result=vec3(1.57,1.305,.859)+on*vec3(1.24,.991,.756);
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
   shell(shopKit,opening.letters,opening.lintel)
   lineAndShade(shopKit)
   menuBoards(solid,glass,shopKit)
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
