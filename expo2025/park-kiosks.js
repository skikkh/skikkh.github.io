// 協会の Chowa-01〜03 と Inochi-27、28。同じ2台を表・裏から位置合わせ。
// 方向は後部から運転席へ向かう長辺。営業前のシャッターと天幕。車名・型式や通年の停車は未確定。
import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
const rows=[
 // 荷箱の後端（通路側） X,Z,回転,長さ,幅,上端,後軸,軸距,庇,色
 [20.141,80.494,.297,3.56,1.747,2.63,1.284,2.446,.612,0xe19437],
 [25.926,81.591,.345,3.196,1.726,2.601,1.216,2.485,1.09,0xecabbc]
]
const stops=[],tau=Math.PI*2
function frame(x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 const map=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
 const stop=(u,v,w,d,r=.19)=>{const [X,_,Z]=map(u,0,v);stops.push([X,Z,c,s,w*.5,d*.5,r])}
 return {map,stop}
}
for(const [x,z,a,l,w] of rows){
 const {stop}=frame(x,z,a)
 const nose=l+(x>23?1.38:.892)
 stop(nose*.5,w*.5,nose+.089,w)
 stop(.26,-.207,.92,.394)
 if(x>23){stop(l+1.71,w*.5-.06,.21,2.2);stop(-.413,w*.5,.68,w+.1);stop(-.929,.25,.28,.52)}
 else{stop(-.68,.736,1.02,1.578);stop(l*.588,-.21,.158,.158)}
 stop(l-.242,-.207,.918,.394)
}
export function westKiosksBlocked(x,z){
 if(x<4||x>40||z<76||z>87)return false
 for(const [u,v,c,s,w,d,r] of stops){
   const x0=x-u,z0=z-v
   const a=Math.max(0,Math.abs(c*x0+s*z0)-w),b=Math.max(0,Math.abs(-s*x0+c*z0)-d)
   if(a*a+b*b<r*r)return true
 }
 return false
}
function sheets(material,texture){
 const pos=[],uv=[],rgb=[],ids=[]
 function face(points,paint){
   const n=pos.length/3
   for(let i=0;i<points.length;i++){
     pos.push(...points[i])
     if(texture)uv.push(...paint[i])
     else rgb.push(paint>>16,(paint>>8)&255,paint&255)
     if(i>=2)ids.push(n,n+i-1,n+i)
   }
 }
 function mesh(name){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   if(texture)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   else geo.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
   geo.setIndex(ids);geo.computeVertexNormals();geo.computeBoundingSphere()
   const m=new T.Mesh(geo,material)
   m.name=name;return m
 }
 return {face,mesh}
}
function shop(base,ink,frame,shadow,a){
 const {map}=frame
 const face=(p,color)=>base.face(p.map(v=>map(...v)),color)
 function label(l,r,b,h,[x,y,w,d]){
   // 左から右へ。上側を反転させ、印刷面が外から正読になるよう四辺を取る。
   ink.face([[...l],[...r],[...r],[...l]].map(([u,v],i)=>map(u,i<2?b:b+h,v)),
    [[x,y+d],[x+w,y+d],[x+w,y],[x,y]].map(([u,v])=>[u/1024,1-v/512]))
 }
 function box(u,y,v,L,H,W,color){
   const x=u-L/2,X=u+L/2,z=v-W/2,Z=v+W/2,t=y+H/2,b=y-H/2
   face([[x,b,z],[x,t,z],[X,t,z],[X,b,z]],color)
   face([[X,b,Z],[X,t,Z],[x,t,Z],[x,b,Z]],color)
   face([[x,b,Z],[x,t,Z],[x,t,z],[x,b,z]],color)
   face([[X,b,z],[X,t,z],[X,t,Z],[X,b,Z]],color)
   face([[x,t,z],[x,t,Z],[X,t,Z],[X,t,z]],color)
   face([[x,b,Z],[x,b,z],[X,b,z],[X,b,Z]],color)
 }
 function pipe(p,q,r,col,n=8,s=r){
   const a=new T.Vector3(...p),b=new T.Vector3(...q),v=b.clone().sub(a).normalize()
   const h=v.clone().cross(Math.abs(v.y)<.97?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize()
   const j=v.clone().cross(h)
   const end=(point,size)=>Array.from({length:n},(_,i)=>point.clone().addScaledVector(h,size*Math.cos(i*tau/n)).addScaledVector(j,size*Math.sin(i*tau/n)).toArray())
   const A=end(a,r),B=end(b,s)
   for(let i=0;i<n;i++){const t=(i+1)%n;face([A[i],A[t],B[t],B[i]],col)}
   face(A.reverse(),col);face(B,col)
 }
 const drop=(u,v,w,d,amount=.39,spread=.24)=>{
   const [X,_,Z]=map(u,0,v);shadow(X,Z,w,d,amount,-a,.005,spread)
 }
 return {box,pipe,face,label,drop,ink:(p,q)=>ink.face(p.map(v=>map(...v)),q.map(([x,y])=>[x/1024,1-y/512]))}
}
function vehicle(o,r,i){
 const {box,pipe,face,label,drop,ink}=o
 const [,,,l,w,H,ax,span,canopy,body]=r
 const dark=0x28242a,tire=0x222128,alloy=0xa5a3a5,trim=0xd7d4cf
 const shade=i?0xc18798:0xb56925,top=i?0xffd2d6:0xf4ab41
 const back=w*.5,front=l+(i?1.38:.892)
 // 荷台のフレーム、軸、ゴム輪、リム、ナット。タイヤ半径に車高を合わせる。
 drop(front*.5,back,front-.07,w-.18,.63,.48)
 for(const z of [.31,w-.31])box(front*.5,.401,z,front-.1,.159,.115,dark)
 box(1.97,.327,w-.272,.8,.286,.307,0x726e6c)
 box(1.95,.32,.229,.672,.31,.335,0x443d3d)
 for(const s of [ax,ax+span]){
   pipe([s,.29,.136],[s,.29,w-.136],.076,0x303039)
   for(const side of [0,1]){
     const k=side?-1:1;const z=side?w:0
     const rim=(from,to,r,col,n=16,end=r)=>pipe([s,.29,z+k*from],[s,.29,z+k*to],r,col,n,end)
     rim(.013,.044,.268,tire,20,.29)
     rim(.044,.197,.29,0x19191f,20)
     rim(.197,.224,.29,tire,20,.253)
     rim(.013,-.004,.187,0xaaa4a4,18,.179)
     rim(-.004,-.012,.151,0x342c30)
     rim(-.012,-.044,.109,0x3f3b3c,12,.094)
     for(let n=0;n<6;n++){
       const a=tau*n/6,u=s+.127*Math.cos(a),v=.29+.127*Math.sin(a)
       pipe([u,v,z-k*.012],[u,v,z-k*.021],.021,dark,5)
     }
     if(s===ax){
       for(let j=0;j<9;j++){
         const edge=t=>[s+.403*Math.cos(t),.254+.403*Math.sin(t)]
         const [a,b]=edge((j+1)*.27+.356),[c,d]=edge(j*.27+.356)
         pipe([a,b,z+k*.013],[c,d,z+k*.013],.029,body,5)
       }
     }
     drop(s,z+k*.102,.32,.166,.73,.087)
   }
 }
 // 片側が販売口。フレームを少し下げたキャブの下に車輪を収める。
 const C=l+.021,X=front-.005,J=X-(i?.226:.151)
 box((C+X)/2,.772,back,X-C,.337,w-.132,body)
 box(X-.08,.487,back,.173,.236,w-.106,body)
 box(X+.011,.55,back,.024,.157,w-.54,0x363039)
 box(X+.026,.549,back,.018,.144,.293,0xecdfce)
 box((C+J)/2,1.975,back,J-C+.084,.096,w-.076,top)
 box(C+.079,1.44,back,.12,1.068,w-.13,shade)
 box(X-.291,1.035,back,.564,.226,w-.135,body)
 const W=.103
 face([[X,1.143,W],[X,1.143,w-W],[J,1.945,w-W],[J,1.945,W]].reverse(),0x404959)
 face([[J+.006,1.936,W],[J+.006,1.936,w-W],[J+.04,1.837,w-W],[J+.04,1.837,W]],0x656c78)
 for(const sign of [-1,1]){
   const s=back+(back-W)*sign,V=s+.037*sign
   const line=(a,b,c,d,rad,col)=>pipe([a,b,V],[c,d,V],rad,col,6)
   const side=(v,list,col)=>face((sign<0?list:list.slice().reverse()).map(([x,y])=>[x,y,v]),col)
   side(s,[[C+.11,.942],[C+.11,1.939],[J,1.939],[X,1.139],[X,.942]],body)
   side(s+sign*.012,[[C+.176,1.195],[C+.176,1.88],[J-.052,1.88],[X-.114,1.194]],0x35373e)
   side(s+sign*.016,[[C+.22,1.259],[C+.22,1.835],[J-.083,1.835],[X-.16,1.257]],0x454958)
   line(J,1.93,X,1.134,.045,body)
   line(C+.091,1.946,J,1.946,.026,shade)
   box(C+.262,1.085,V,.144,.052,.028,dark)
   box(X-.043,.84,s-sign*.09,.103,.232,.161,0xf6eee3)
   box(X+.013,.695,s-sign*.1,.014,.055,.131,0xf3b141)
   const z=V+sign*.186
   pipe([X-.127,1.214,V],[X+.009,1.409,z],.014,dark)
   box(X-.014,1.495,z,.1,.229,.139,dark)
   pipe([X+.014,1.147,s-sign*.148],[X-.01,1.238,s-sign*.575],.013,dark,5)
 }
 box(X+.005,.92,back,.033,.174,w*.48,shade)
 for(let j=0;j<3;j++)box(X+.024,.866+.048*j,back,.013,.018,w*.466,dark)


 // 荷箱と販売口。天幕の外端、巻取り軸、庇を支える斜材を分ける。
 box(l/2,(.58+H)/2,back,l,H-.58,w,body)
 box(l/2,H+.014,back,l+.021,.043,w+.026,trim)
 box(l/2,.544,back,l+.004,.049,w,shade)
 for(const z of [0,w]){
   box(l/2,.693,z,l+.023,.049,.022,dark)
   box(l/2,H-.066,z,l+.03,.076,.034,shade)
   for(const s of [.024,l-.022])box(s,(.58+H)/2,z,.034,H-.544,.045,top)
 }
 const fw=l-.588,mid=l*.506
 box(mid,1.372,-.021,fw,.388,.048,shade)
 box(mid,1.357,-.051,fw-.048,.361,.017,body)
 box(mid,1.942,-.018,fw+.004,.746,.047,shade)
 box(mid,1.949,-.046,fw-.051,.691,.018,body)
 for(const y of [.78,1.145,1.547,2.32]){
   box(mid,y,-.051,fw+.011,.016,.024,shade)
 }
 for(const s of [mid-fw*.296,mid+fw*.296]){
   box(s,1.626,-.063,.127,.064,.023,alloy)
   box(s,1.619,-.079,.058,.04,.012,dark)
   box(s,.776,-.075,.116,.04,.044,alloy)
 }
 label([mid+.58,-.062],[mid-.58,-.062],1.226,.246,words(i))
 for(const s of [mid+fw*.43,mid-fw*.43]){
   box(s,1.447,-.072,.29,.135,.007,0xe8ded6)
   box(s,1.469,-.081,.217,.023,.013,0x967972)
 }
 if(i){
   box(l+.208,2.306,back,.415,.572,w-.029,body)
   label([l+.422,w-.166],[l+.422,.16],2.115,.353,words(i))
 }else{
   label([-.014,.074],[-.014,w-.074],1.42,.38,words(i))
   label([l+.728,-.006],[l+.123,-.006],.837,.136,words(i))
 }
 const cap=i?0xe3a3bb:0x275051,lip=i?0xcc8798:0x263838
 face([[0,H,0],[l,H,0],[l,H-.04,-canopy],[0,H-.04,-canopy]],cap)
 box(l/2,H-.14,-canopy,l+.074,.214,.031,cap)
 box(l/2,H-.244,-canopy,l+.074,.017,.038,lip)
 pipe([-.022,H+.011,-.039],[l+.022,H+.011,-.039],.034,alloy)
 for(const s of [.12,l-.11]){
   pipe([s,H-.632,-.067],[s,H-.116,-canopy],.017,trim)
   pipe([s,H-.1,-.023],[s,H-.079,-canopy],.021,alloy)
 }
 for(const z of [.191,w-.19]){
   box(-.036,.422,z,.09,.142,.241,dark)
   box(-.089,.444,z,.026,.103,.127,0xab3027)
   box(-.089,.444,z+.087,.026,.103,.045,0xe5992e)
 }
 box(-.025,.281,back,.082,.109,w-.075,dark)
 box(-.076,.333,back,.021,.139,.305,0xf1e3cb)
 if(!i){
   box(-.017,.907,back,.026,.131,w-.091,shade)
   for(const z of [.23,w-.23])pipe([-.045,.93,z],[.09,.93,z],.012,trim)
 }else{
   // 車間の幕。後端から離れた布の位置・巻込みには誤差を含む。
   const A=[-1.039,.037,.072],B=[-.829,.047,1.38],C0=[-.407,H-.078,1.381],D=[-.219,H-.119,.054]
   const middle=[-.663,1.24,.694]
   face([A,D,middle],0xc69eb9);face([middle,D,C0],0xdbaeca)
   face([A,middle,B],0xc698b7);face([middle,C0,B],0xcea2be)
   pipe(A,B,.021,shade)
   pipe(A,D,.014,shade)
 }
 // 販売面の両側に立つ縦長のメニュー。幕の反りは上下3区間に分ける。
 for(const edge of [0,1]){
   const s=edge?l-.143:.116
   const z=-.304
   for(const u of [s-.21,s+.215]){
     pipe([u,0,z],[u,.065,z],.126,0x313435,9,.105)
     pipe([u,.065,z],[u,.191,z],.022,0x5c5f5f)
     drop(u,z,.212,.212,.58,.142)
   }
   pipe([s,.113,z],[s,H-.028,z],.019,0x444743)
   const u0=s+.33,u1=s-.33,B=.192,F=H+.023
   const xx=[0,.311,.723,1],rr=[0,.046,-.021,.038]
   for(let j=0;j<3;j++){
     const a=xx[j],b=xx[j+1]
     const points=[[u0,B+(F-B)*a,z-rr[j]],[u1,B+(F-B)*a,z-rr[j]],[u1,B+(F-B)*b,z-rr[j+1]],[u0,B+(F-B)*b,z-rr[j+1]]]
     const X=8+124*(i*2+edge)
     ink(points,[[X,506-403*a],[X+112,506-403*a],[X+112,506-403*b],[X,506-403*b]])
   }
   pipe([u1,B,z],[u0,B,z],.014,dark)
   pipe([u1,F,z-.038],[u0,F,z-.038],.012,alloy)
 }
 if(!i){
   // 閉店時のポールと青い箱。背面の掲示下を遮り過ぎないよう収納形状に合わせる。
   for(const [u,v] of [[-1.056,.074],[-1.042,.253],[-.902,.383],[-.774,.162],[-.75,.361]]){
     pipe([u,0,v],[u,.075,v],.091,0x262731,10)
     pipe([u,.075,v],[u,.704,v],.033,0xefede9,8)
     pipe([u,.669,v],[u,.735,v],.041,0xdddce4,8)
     drop(u,v,.16,.16,.52,.163)
   }
   box(-.462,.163,1.258,.63,.326,.481,0x497587)
   box(-.462,.33,1.258,.652,.045,.507,0x739ba6)
   box(-.562,.131,.69,.492,.262,.427,0xdad7d8)
   for(const u of [-.159,-.297,-.427,-.56,-.697])box(u,.16,1.009,.018,.282,.022,0x628d9b)
   pipe([l*.588,.006,-.21],[l*.588,.382,-.21],.073,0x8d201c,10)
   box(l*.588,.409,-.212,.153,.048,.05,dark)
 }else{
   // 運転台の前に置かれた白いポールと低い連結材
   for(let j=0;j<5;j++){
     const v=-.214+j*.497
     pipe([front+.331,0,v],[front+.331,.071,v],.119,dark)
     pipe([front+.331,.071,v],[front+.331,.642,v],.028,0xe6e5e2)
     if(j)pipe([front+.331,.463,v],[front+.331,.463,v-.497],.012,0xe5e6da)
   }
 }
}

// 柱頭、機器と旗。06OC95981D/E。コーンは協会6-3、228-3、7-2、8-0の双方から求めた会期中の一時点。
const lamps=[[7.282,77.459,-1.09,7.207,77.793],[38.6684,85.0807,-1.3551,38.642,85.411]]
for(const [x,z,a,u,v] of lamps){
 const f=frame(x,z,a)
 f.stop(0,0,0,0,.301);f.stop(-.226,x<15?.052:-.036,.235,.247)
 frame(u,v,0).stop(0,0,.351,.351)
}
function discs(base,ink,shadow,light,group){
 const lenses=sheets(incandescent(light,[1,.879,.676],2.04,.9),false)
 for(const [index,[x,z,a,X,Z]] of lamps.entries()){
   const F=frame(x,z,a)
   const {pipe,box,drop,ink:band}=shop(base,ink,F,shadow,a)
   const gray=0x333438,black=0x242429
   const shaft=(y,h,r,R=r,paint=gray)=>pipe([0,y,0],[0,y+h,0],r,paint,18,R)
   shaft(0,.034,.181);shaft(.034,2.513,.112,.102)
   shaft(2.547,1.962,.092,.084)
   shaft(4.509,.882,.071,.065);shaft(5.391,.466,.039)
   for(const h of [1.14,1.726,2.556,4.357,4.521])shaft(h,.036,h>4?.098:.119,h>4?.098:.119,black)
   const off=index?-.036:.052
   box(-.223,1.406,off,.231,.544,.246,black)
   box(-.347,1.411,off,.018,.522,.226,0x32333a)
   box(.188,2.343,-.064,.195,.055,.054,gray)
   box(.276,2.343,-.064,.074,.327,.222,black)
   box(.156,5.03,-.177,.189,.326,.224,gray)
   box(.06,5.056,-.098,.195,.072,.095,black)
   box(.258,5.03,-.177,.022,.311,.208,black)
   box(.477,4.365,0,.84,.027,.028,gray)
   for(const u of [.224,.746])box(u,4.307,0,.023,.128,.017,0x858381)
   shaft(5.811,.077,.082)
   shaft(5.879,.092,.326,.313)
   shaft(5.971,.031,.302,.233,0x55575c)
   shop(lenses,ink,F,shadow,a).pipe([0,5.84,0],[0,5.881,0],.291,0xffffff,24)
   // P09で確認した同型の色と下向きの配光を使う。ここでの個別実測照度は不明。
   light.rig.line([x-.155,5.823,z],[x+.155,5.823,z],[16.2,13.02,8.63],11.56,.83,.983,[0,-1,0])
   drop(0,0,.23,.23,.433,.264)
   // 表裏で異なる配色。波打ちの大きさは撮影ごとに異なる。
   for(const side of [-1,1]){
     const part=2*index+(side>0?1:0)
     const at=(i,j)=>[.158+i*(.65+.049*j),2.728+1.526*j+.034*i*(1-j),side*.009+.042*(1-j)*Math.sin(7.6*i+3*j+index)]
     const uv=(i,j)=>[508+128*part+(side>0?i:1-i)*121,378-j*271]
     for(let i=0;i<5;i++)for(let j=0;j<5;j++){
       const p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([r,s])=>[r/5,s/5])
       if(side<0)p.reverse()
       band(p.map(t=>at(...t)),p.map(t=>uv(...t)))
     }
   }
   const cone=shop(base,ink,frame(X,Z,.174),shadow,.174)
   cone.box(0,.022,0,.356,.044,.356,0x5b232c)
   const h=[.044,.157,.257,.355,.453,.548,.69],r=k=>.139-.171*k
   for(let i=1;i<h.length;i++)cone.pipe([0,h[i-1],0],[0,h[i],0],r(h[i-1]),i%2===0&&i<6?0xe9d6c6:0xb42732,12,r(h[i]))
   cone.drop(0,0,.329,.329,.42,.126)
 }
 group.add(lenses.mesh('円盤灯の下面'))
}
function patterns(c){
 for(let i=0;i<4;i++){
   c.save();c.translate(508+i*128,107);c.beginPath();c.rect(-2,-2,126,276);c.clip()
   const ramp=c.createLinearGradient(0,0,0,271)
   ramp.addColorStop(0,['#eadbdb','#b0d7ee','#315092','#ffd275'][i])
   ramp.addColorStop(1,['#38bfd7','#82cac6','#4b90b9','#dae5ca'][i])
   c.fillStyle=ramp;c.fillRect(-2,-2,126,276)
   const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
   c.lineCap='round';c.strokeStyle=['#aca0c7','#2f6ba9','#299ba3','#26b9b6'][i]
   c.lineWidth=71;c.beginPath()
   if(i===3){
     c.moveTo(21,275);c.bezierCurveTo(119,252,50,205,72,164);c.bezierCurveTo(103,109,37,80,84,63)
   }else{
     c.moveTo(-23,42);c.bezierCurveTo(59,181,103,66,77,160);c.bezierCurveTo(45,243,-2,173,-29,220)
   }
   c.stroke();dot(i===3?91:63,i===3?79:143,24,'#edf4ee');dot(i===3?100:67,i===3?71:135,12,'#286893')
   c.fillStyle='rgba(255,255,255,.74)';c.fillRect(0,0,122,6)
   c.restore()
 }
}
// 長辺方位は+Xを0、+Zを正に取る。各筐体の縁や隙間を残す。
// 6-2、6-3、228-3。機器の種類や内部は特定していない。
const cases=[
 [5.431,80.657,-.055,1.608,.825,1.099],
 [5.383,79.88,-.052,1.611,.202,1.071],
 [7.68,81.141,.474,1.61,.823,1.092],
 [9.395,82.071,.462,1.59,.51,1.432]
]
for(const [x,z,a,w,d] of cases)frame(x,z,a).stop(0,0,w,d)
function serviceBoxes(base,ink,shadow){
 for(const [j,[x,z,a,l,w,h]] of cases.entries()){
   const {box,drop}=shop(base,ink,frame(x,z,a),shadow,a)
   const color=j===2?0xdee1e5:0xdadce2,trim=0xc6cbd0
   drop(0,0,l-.021,w-.02,.401,.225)
   box(0,.054,0,l-.036,.108,w-.042,0xa1a3a6)
   box(0,(h+.054)*.5,0,l,h-.134,w,color)
   box(0,h-.047,0,l+.01,.014,w+.01,0x989c9f)
   box(0,h-.02,0,l+.029,.04,w+.024,0xecebed)
   const v=-.5*w
   if(j<2){
     for(const k of [-1,1]){
       box(k*l*.246,h*.516,v-.004,l*.485,h-.175,.011,color)
       box(.086*k,h*.52,v-.023,.027,.094,.027,0x4e5659)
       box(.086*k,h*.557,v-.034,.042,.02,.023,0x8e939a)
       box(.496*l*k,h*.52,v-.009,.012,h-.111,.024,trim)
     }
     box(0,h*.52,v-.007,.012,h-.159,.01,trim)
   }
   if(j===3||j===0){
     const t=-l/2-.007
     box(t,h*.746,0,.016,.455,Math.min(.316,w-.058),0xafb4ba)
     for(let m=0;m<9;m++)box(t-.008,.748*h-.181+m*.045,0,.018,.028,.313,0xd5d8dc)
   }
   if(j===3)box(0,.612,-w*.5-.012,.013,.99,.018,trim)
 }
}
// 228-3と6-3の蓋は同じもの。点群の暗部と縁を別に取り、生成済みの誘導帯との間を確保。
// 西側と東側で約3cmずつ南北を調整。受枠は接地表示のみで通行判定は追加しない。
const lids=[[-.38,74.924,.318,.399],[4.905,74.948,.305,.401],[25.146,81.112,.316,.377]]
function sockets(base,ink,shadow){
 for(const [x,z,r,R] of lids){
   const {face}=shop(base,ink,frame(x,z,.231),shadow,.231)
   function point(i,r,h){
     const t=i*tau/36
     return [r*Math.cos(t),h,r*Math.sin(t)]
   }
   // 鋳物の外周溝、縁取り、環状の受枠を段違いにする。
   for(let j=0;j<36;j++){
     const band=(a,u,b,v,col)=>face([point(j,b,v),point(j,a,u),point(j+1,a,u),point(j+1,b,v)],col)
     face([[0,.004,0],point(j+1,r-.025,.004),point(j,r-.025,.004)],0x565767)
     band(r-.025,.004,r-.019,.002,0x373b43)
     band(r-.019,.002,r,.004,0x50505e)
     band(r,.004,r+.009,.003,0x76747b)
     band(r+.009,.003,R,.002,0xb6b2b1)
   }
 }
}
// 読める車体の文字はレタリングで描き、縦長の幕は飲み物とメニューの色域まで。小さい品名・価格は保留。
function words(i){return [8+498*i,4,486,84]}
function makePrint(tex){
 const page=document.createElement('canvas')
 page.width=1024;page.height=512
 const c=page.getContext('2d')
 c.fillStyle='#e4dfd5';c.fillRect(0,0,1024,512)
 for(let i=0;i<2;i++){
   const x=498*i
   c.fillStyle=i?'#ecabbc':'#e19437';c.fillRect(x,0,500,94)
   c.save();c.fillStyle=i?'#65373d':'#211819'
   c.font='950 100px "Arial Black", "Helvetica Neue", sans-serif'
   c.textAlign='center';c.textBaseline='middle'
   const t='SPY×FAMILY'
   c.translate(x+251,48);c.scale(445/c.measureText(t).width,1.02);c.fillText(t,0,0);c.restore()
 }
 for(let j=0;j<4;j++){
   c.save();c.translate(8+j*124,103)
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const oval=(x,y,w,h,col,a=0)=>{c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill()}
   const b='#38232a',bg=j===1?'#8c6f54':'#dfd3c6'
   rect(-2,-2,117,407,bg)
   c.beginPath();c.rect(0,0,112,402);c.clip()
   const base=c.createLinearGradient(0,0,102,378)
   base.addColorStop(0,j===1?'#c7ad75':'#c1b3ac')
   base.addColorStop(.46,j===1?'#9e7566':'#e6deda')
   base.addColorStop(.85,j===1?'#6f3d46':'#bca69f')
   base.addColorStop(1,'#f7eeda')
   rect(0,0,112,402,base)
   for(let a=0;a<31;a++)oval((a*29)%120,(a*59)%371,4+a%7,2+a%9,a%2?'#ecd6af66':'#f8efe161')
   const text=(x,y,px,msg,color)=>{c.fillStyle=color;c.font='bold '+px+'px sans-serif';c.fillText(msg,x,y)}
   const photo=(x,y,tilt,light,dark,scale=1)=>{
     c.save();c.translate(x,y);c.rotate(tilt);c.scale(scale,scale)
     const g=c.createLinearGradient(-24,0,22,0);g.addColorStop(0,dark);g.addColorStop(.41,light);g.addColorStop(.7,light);g.addColorStop(1,dark)
     oval(2,53,22,8,'#49302877');c.fillStyle=g;c.beginPath()
     c.moveTo(-25,-39);c.lineTo(25,-39);c.lineTo(17,49);c.quadraticCurveTo(0,58,-17,49);c.closePath();c.fill()
     for(let a=0;a<10;a++)oval(-14+(a*29)%29,-34+a*8,2+a%3,3+a%4,a%4?'#ffffe84a':'#381a1952')
     rect(-13,-35,3,76,'#fff9d858');rect(14,-36,1,72,'#fff9cf7e')
     oval(0,-40,26,7,dark);oval(0,-43,25,7,'#efe2c9')
     rect(-22,-43,44,3,'#fff0e2');rect(12,-69,3,26,'#6b3d2e')
     oval(-6,-47,11,7,'#fff2da');oval(0,-52,11,6,light)
     text(-17,4,5,'SPY×FAMILY','#362021');c.restore()
   }
   if(j===0){
     for(let a=0;a<4;a++){
       const x=a%2===0?38:75,y=87+76*a
       c.save();c.translate(x,y);c.rotate(-.166)
       oval(0,12,36,18,'#5e352d94');oval(0,9,37,17,'#a46237')
       rect(-32,2,65,9,'#592d1d')
       for(let k=0;k<6;k++)oval(-29+k*11,2+k%2,10,4,k%2?'#77703c':'#a56d2d')
       oval(0,-5,34,13,'#9b5232');oval(0,-9,34,12,'#bf7952')
       oval(-3,-12,31,9,'#db996b')
       for(let k=0;k<19;k++)oval(-22+(k*19)%45,-6-(k*29)%14,1.7,1,'#fdddaa',k*.51)
       oval(a%2?-21:24,-8,10,11,'#57352e');oval(a%2?-21:24,-8,8,8,'#e4c797')
       c.restore();rect(x-28,y+20,58,9,'#57352d');rect(x-21,y+22,38,2,'#fff2df')
       oval(x-24,y+30,7,5,'#a6212b',-.35)
     }
   }else if(j===1){
     photo(24,104,-.211,'#fbc968','#cc6950',1.28)
     photo(81,143,.16,'#d5cf6d','#92814a',1.49)
     photo(27,245,-.053,'#d54958','#72212f',1.38)
     photo(80,281,.232,'#673841','#251920',1.29)
     oval(32,374,55,38,'#ded4c0',.71)
   }else if(j===2){
     for(let a=0;a<4;a++){
       const x=28+a%2*55,y=a<2?106:255
       c.save();c.translate(x,y);c.rotate(a%2?.116:-.092)
       c.beginPath();c.moveTo(-19,0);c.lineTo(20,0);c.lineTo(4,74);c.lineTo(-4,74);c.fillStyle=['#447579','#cd9d68','#6c3438','#b0915b'][a];c.fill()
       for(let k=0;k<14;k++)oval(-18+k%5*9,-48+(k*23)%57,9,13,['#f2dec1','#b08a65','#734332','#d3ad7b','#904131'][k%5],k*.81)
       oval(-4,-26,11,14,'#f9edd8');oval(4,-39,7,8,a===2?'#b33b3d':'#745435')
       text(-18,20,6,'SPY×FAMILY','#efebdd');c.restore()
       rect(x-22,y+77,44,5,'#895444')
     }
   }else{
     photo(32,99,-.17,'#f0c7af','#af625f')
     photo(79,142,.115,'#eddbc4','#815c52')
     photo(42,268,-.21,'#daa7ba','#9d587b',1.44)
   }
   rect(0,7,112,34,b);text(36,21,9,'SPY×FAMILY','#ebe5da')
   for(let a=0;a<3;a++)for(let m=0;m<2;m++)oval(6+a*11,17+m*12,4,4,'#ddd6cd')
   for(let a=0;a<4;a++)rect(39+14*a,27,12,3,'#bfbab4')
   rect(0,368,112,23,b);rect(12,374,84,3,'#d8c1b1');rect(27,380,51,2,'#b39582')
   c.restore()
 }
 patterns(c)
 tex.image=page;tex.anisotropy=2;tex.needsUpdate=true
}
export function westKiosks(parent,light,metal,shadow){
 const tex=new T.Texture()
 const printed=light.material(10,tex,[1,1,1])
 const base=sheets(metal,false),ink=sheets(printed,true)
 for(const [i,r] of rows.entries()){
   const o=shop(base,ink,frame(...r.slice(0,3)),shadow,r[2])
   vehicle(o,r,i)
 }
 const group=new T.Group()
 group.name='いのちパーク西の販売車'
 sockets(base,ink,shadow)
 serviceBoxes(base,ink,shadow)
 discs(base,ink,shadow,light,group)
 const printing=ink.mesh('販売面の表示とメニュー')
 printing.onBeforeRender=(_r,_s,_c,_g,mat)=>{if(mat===printed&&!tex.image)makePrint(tex)}
 group.add(base.mesh('販売車・運転席と箱、庇、足回り'),printing)
 parent.add(group)
 return p=>{
   const h=(p.x-24.8)**2+(p.z-82.4)**2
   group.visible=h<125**2&&p.y<83
   printing.visible=h<74**2&&p.y<50
 }
}
