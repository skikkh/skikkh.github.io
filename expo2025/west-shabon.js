// 西ゲートの芝生。測量点群06OC95871D、協会West-45、コトブキの写真と会期の来場記録を照合。
// 腕は取付順に4本。角度は会場の+Xから+Zへ。高さはレベル22を路面にした推定値。
import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {workbench} from './facility-kit.js'
import {printedPanel} from './panel-print.js'

const X=-373.3473,Z=-206.3931,tau=2*Math.PI,d2r=Math.PI/180
const steel='鋼板',paint='普通',skin=0xc4c9ce,lightRim=0xf1f0ed,edge=0xb6babd,seal=0x72777c,charcoal=0x282b30
const spouts=[[306.4,2.38,1.435],[37.4,2.54,1.36],[126.5,2.975,1.326],[216.9,3.565,1.19]]
const shell=y=>.8891-.14555*y
function at(x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 return (r,y,t=0)=>[x+r*c-t*s,y,z+r*s+t*c]
}
function ring(w,x,z,y,r,thick,color,kind=steel,sides=80){
 w.mesh(new T.TorusGeometry(r,thick,5,sides).rotateX(-Math.PI/2).translate(x,y,z),kind,color)
}
function pad(w,x,z,r,y){
 w.pipe([x,-.012,z],[x,y-.004,z],r,0x484a4f,paint,64)
 w.pipe([x,y-.009,z],[x,y,z],r-.018,0x527737,paint,64)
 ring(w,x,z,y-.003,r-.009,.009,0xc9cbd1,steel,64)
}
function curved(w,p,a,x,y,z,b,h,depth,r,tint,kind=steel,pitch=0){
 const g=new RoundedBoxGeometry(b,h,depth,h>.7?5:2,r)
 if(pitch)g.rotateZ(pitch)
 w.mesh(g.rotateY(-a).translate(...p(x,y,z)),kind,tint)
}
function face(w,p,x,y,r,depth,tint,kind=steel){
 w.pipe(p(x-depth*.5,y),p(x+depth*.5,y),r,tint,kind,28)
}
function rivet(w,p,x,y,z,r=.0095,tint=seal){
 w.pipe(p(x,y,z),p(x+r*1.28,y,z),r,tint,steel,6)
}
function port(w,p,a){
 // 取付板の両脚と上の半円を側面の曲率へ合わせる。
 const loop=[]
 for(let i=0;i<=8;i++)loop.push([-.382+.074*i/8,.13+.578*i/8])
 for(let i=1;i<=26;i++){
  const t=i*Math.PI/26
  loop.push([-.308*Math.cos(t),.708+.417*Math.sin(t)])
 }
 for(let i=1;i<=8;i++)loop.push([.308+.074*i/8,.708-.578*i/8])
 const curve=(z,y,d)=>p(Math.sqrt(Math.max(0,shell(y)**2-z*z))+d,y,z)
 const band=(a,b,d,c)=>{
  const pts=[],faces=[]
  for(const [i,[z,y]]of loop.entries()){
   for(const f of [a,b])pts.push(curve(z*f,.13+(y-.13)*f,d))
   if(i){const n=i*2;faces.push(n-2,n,n+1,n-2,n+1,n-1)}
  }
  w.surface(pts,faces,c,steel)
 }
 band(.929,1.012,.029,seal)
 band(.951,1,.035,edge)
 band(.025,.949,.022,skin)
 for(let i=1;i<loop.length;i+=4){
  const [z,y]=loop[i]
  w.pipe(curve(z*.979,y,.034),curve(z*.979,y,.052),.01,seal,steel,7)
 }
 const y=.729,x=shell(y)
 face(w,p,x+.022,y,.131,.027,0x85898b)
 face(w,p,x+.041,y,.117,.03,lightRim)
 face(w,p,x+.055,y,.096,.016,0x151923,paint)
 for(let j=0;j<10;j++)rivet(w,p,x+.052,y+.113*Math.sin(tau*j/10),.113*Math.cos(tau*j/10),.006)
 const pos=p(shell(.25)+.027,.25)
 curved(w,p,a,shell(.25)+.026,.25,0,.046,.161,.387,.039,0x87898a)
 curved(w,p,a,shell(.25)+.047,.25,0,.032,.133,.362,.022,edge)
 curved(w,p,a,shell(.25)+.06,.25,0,.017,.104,.316,.008,0x545554,paint)
 for(let j=-2;j<=2;j++)w.box(pos[0]+Math.cos(a)*.043,.25+j*.018,pos[2]+Math.sin(a)*.043,.003,.005,.297,a,0x848684)
 w.pipe(curve(-.253,.517,.031),curve(.253,.517,.031),.006,seal,paint,6)
 for(const s of [-1,1])w.pipe(curve(.25*s,.48,.035),curve(.25*s,.56,.035),.014,seal,steel,8)
}
function arm(w,[deg,y,r],fine){
 const a=deg*d2r,p=at(X,Z,a),h=.206,tip=r-.019,back=shell(y)-.044
 // 末端より根元側の板を深くし、下面から上へ傾斜をつける。
 if(!fine){
 const pts=[]
 for(const z of [-.16,.16])pts.push(p(back,y,z),p(tip,y,z),p(tip,y-h,z),p(back+.046,y-.44,z))
 w.surface(pts,[0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,3,2,6,3,6,7],skin,steel)
 const len=tip-back
 w.box(...p((tip+back)/2,y-.104),len,.21,.334,a,0xe0e1df,steel)
 w.box(...p(tip+.004,y-.106),.033,.211,.33,a,edge,steel)
 return
 }
 w.box(...p(tip+.022,y-.11),.006,.124,.22,a,seal)
 for(let i=0;i<7;i++)w.box(...p(tip+.027,y-.161+.017*i),.011,.008,.225,a,lightRim,steel)
 for(const z of [-.167,.167]){
  w.pipe(p(back+.035,y-.207,z),p(tip,y-.207,z),.005,seal,steel,6)
  w.pipe(p(back+.052,y-.44,z),p(tip,y-h,z),.007,seal,steel,6)
  w.pipe(p(back+.116,y-.418,z),p(back+.055,y+.003,z),.007,seal,steel,6)
  for(let i=0;i<3;i++){
   const b=p(back+.097+i*.019,y-.059-i*.121,z)
   w.pipe(b,p(back+.097+i*.019,y-.059-i*.121,z*1.078),.01,seal,steel,6)
  }
 }
 w.box(...p(back+.135,y-.419),.19,.018,.28,a,0x383933)
}
function tower(w,fine){
 if(!fine){
  // 2.5mは東西90%幅。放射断面に合わせて台座の外径を3.1mとした。
  pad(w,X,Z,1.55,.128)
  w.mesh(new T.CylinderGeometry(shell(4.11),shell(.117),3.993,80).translate(X,2.1135,Z),steel,skin)
  for(const y of [.14,1.642,3.091,4.105])ring(w,X,Z,y,shell(y),.012,seal)
  for(const d of [103.8,148.8,283.8,328.8]){
   const a=d*d2r,p=at(X,Z,a)
   curved(w,p,a,.916,.626,0,.427,.973,.575,.169,0xadb4b6,steel,.143)
   w.box(...p(.896,.17),.218,.084,.328,a,0x3d4243)
  }
  w.collide([X-.02,Z],[X+.02,Z],2.32)
  for(const s of spouts)arm(w,s,false)
  return
 }
 for(const [d,y,r]of spouts){
  const a=d*d2r,p=at(X,Z,a),f=at(X,Z,a+.3927)
  port(w,p,a)
  arm(w,[d,y,r],true)
  w.pipe(f(shell(.125),.125),f(shell(4.11),4.11),.0071,seal,steel,7)
  for(let h=.186;h<4.09;h+=.18){
   for(const z of [-.032,.032])rivet(w,f,shell(h),h,z,.0081)
  }
  for(let i=0;i<8;i++)for(const h of [1.642,3.091]){
   const pt=at(X,Z,a+i*Math.PI/16)
   rivet(w,pt,shell(h-.032),h-.032,0,.0086)
   rivet(w,pt,shell(h+.032),h+.032,0,.0086)
  }
  face(w,p,shell(1.75)+.033,1.75,.066,.071,edge)
  face(w,p,shell(1.75)+.07,1.75,.04,.01,0x858987)
 }
 for(const d of [103.8,148.8,283.8,328.8]){
  const a=d*d2r,p=at(X,Z,a)
  for(const side of [-1,1]){
   let last
   for(let i=0;i<=16;i++){
    const t=(i-8)*Math.PI/16
    const b=p(.915+.172*Math.cos(t)-.07*Math.sin(t),.631+.472*Math.sin(t),side*.231)
    if(last)w.pipe(last,b,.008,edge,steel,5)
    last=b
   }
  }
 }
 for(const a of [1.687,4.828]){
  const p=at(X,Z,a)
  for(let i=0;i<4;i++){
   const y=2.78+i*.284,r=shell(y)
   for(const t of [-.101,.101])w.pipe(p(r-.035,y,t),p(r+.112,y,t),.011,0xecc531,paint,8)
   w.pipe(p(r+.112,y,-.101),p(r+.112,y,.101),.011,0xeec51c,paint,8)
  }
 }
}
function notice(){
 const c=document.createElement('canvas');c.width=256;c.height=352
 const g=c.getContext('2d')
 g.fillStyle='#f6f7f5';g.fillRect(0,0,256,352)
 g.fillStyle=g.strokeStyle='#282829';g.lineWidth=12;g.lineJoin='round';g.lineCap='round'
 for(const x of [146,195]){g.beginPath();g.moveTo(x,55);g.lineTo(x,192);g.stroke()}
 for(const y of [66,97,128,159,190]){g.beginPath();g.moveTo(145,y);g.lineTo(195,y);g.stroke()}
 g.beginPath();g.arc(93,78,16,0,tau);g.fill()
 g.lineWidth=19;g.beginPath();g.moveTo(87,111);g.lineTo(98,142);g.lineTo(127,131);g.lineTo(145,156)
 g.moveTo(98,142);g.lineTo(82,190);g.moveTo(87,111);g.lineTo(123,101);g.lineTo(139,80);g.stroke()
 g.lineWidth=22;g.strokeStyle='#c33229';g.beginPath();g.arc(128,121,97,0,tau);g.moveTo(60,52);g.lineTo(196,189);g.stroke()
 // 会期写真の2行の濃淡を採取。原文未特定につき文言は補作しない。
 const ink=['00000301031011422045421200','06220560011000532020022300','00041620458323701424515000','02402201000000000000000100','00010000000001000012000000','03110001000231025050465500','04506052130010253050531310','04015061610544020202000000','01001000000000000000000200']
 for(let j=0;j<ink.length;j++)for(let i=0;i<ink[j].length;i++){
  g.fillStyle='rgba(30,32,33,'+(Number(ink[j][i])*.139)+')';g.fillRect(10+i*9,246+j*9,9,9)
 }
 return c
}
function sticker(core,light){
 const v=[],f=[],uv=[],a=2.356
 for(let i=0;i<=10;i++){
  for(const y of [1.296,1.569]){
   const r=shell(y)+.004
   const p=at(0,0,a+(.5-i/10)*.208/r)
   v.push(...p(r,y));uv.push(i/10,y>1.4?1:0)
  }
  if(i){const n=i*2;f.push(n-2,n,n-1,n-1,n,n+1)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(f);g.computeVertexNormals()
 const sign=new T.Mesh(g,printedPanel(light,10,notice));sign.name='塔の注意表示';core.add(sign)
}

// 左奥の塀を基準に壁際の腰掛けと芝を局所座標で記録する。
const bearing=.58863797
const point=at(-381.792249,-233.199157,bearing)
const groundPlan=([x,y,z])=>[x,z]
function bench(w,cx,cz,angle,length=1.94,width=.464){
 const pt=at(cx,cz,angle),n=width>.7?7:4
 const wood=[0xe0bf93,0xdaba90,0xe2c59b,0xe1c397]
 for(let i=0;i<n;i++)w.box(...pt(0,.407,width*((i+.5)/n-.5)),length,.071,width/n-.005,angle,wood[i%4])
 for(const end of [-1,1]){
  const side=end*(length/2-.178)
  w.box(...pt(side,.35),.062,.045,width-.078,angle,0x393b3b)
  for(const s of [-1,1]){
   const v=s*(width/2-.06)
   w.box(...pt(side,.169,v),.047,.35,.047,angle,0x343535)
   w.box(...pt(side,.014,v),.091,.018,.083,angle,0x4d4d4a)
  }
 }
 w.collide(groundPlan(pt(-length/2,0)),groundPlan(pt(length/2,0)),width)
}
function screen(w,ax,az,bx,bz,ports,fine){
 const l=Math.hypot(bx-ax,bz-az),a=Math.atan2(bz-az,bx-ax)
 const p=at(ax,az,a),n=Math.round(l/1.96)
 if(!fine){
  w.strip([ax,az],[bx,bz],-.018,2.125,.065,0x38373a,paint,true)
  w.box(...p(l/2,2.131),l,.036,.088,a,0x6a6e6e)
  for(let i=0;i<=n;i++)w.box(...p(l*i/n,1.068),.085,2.154,.119,a,0x55585b)
 }else{
  for(let i=0;i<18;i++){
   const y=.065+i*.115
   w.box(...p(l/2,y,.044),l,.08,.027,a,0x545861,paint)
   w.box(...p(l/2,y-.045,.042),l,.012,.02,a,0x393a3d)
  }
  w.pipe(p(.04,.958,.078),p(l-.04,.958,.078),.012,seal,steel,8)
  for(const u of ports){
   w.pipe(p(u,.958,.069),p(u,.958,.13),.024,edge,steel,8)
   w.pipe(p(u,.958,.124),p(u,.958,.148),.013,0xd8dac2,steel,8)
  }
 }
 const dx=-Math.sin(a),dz=Math.cos(a)
 return ports.map(u=>[...p(u,.958,.155),dx,dz])
}
function edges(w,fine){
 const [x0,,z0]=point(0,0,-1.18),[x1,,z1]=point(28.69,0,-1.18)
 const [x2,,z2]=point(-.02,0,30.04)
 const ports=screen(w,x0,z0,x1,z1,[1.73,3.62,5.52,7.48,9.33,12.71,14.7,16.5,18.48,20.44,22.35],fine)
 ports.push(...screen(w,x2,z2,x0,z0,[1.44,3.36,5.34,7.19,9.26,11.2,19.73,22.05,23.9,25.97,27.9,29.73],fine))
 if(fine)return ports
 for(const u of [2.12,4.19,6.21,8.15,13.39,15.67,17.65,20.01,22.43]){
  const [x,,z]=point(u,0,-.148-u*.004)
  bench(w,x,z,bearing)
 }
 for(const v of [1.34,3.29,5.16,7.12,10.24,19.08,21.26,23.55,25.64,27.78,29.81]){
  const [x,,z]=point(v<10?.818:.64,0,v)
  bench(w,x,z,bearing+Math.PI/2,1.829)
 }
 for(const [u,v]of [[24.72,7.56],[26.2,7.52],[27.66,7.27],[25.54,10.59],[26.4,10.58],[27.64,10.37]]){
  const [x,,z]=point(u,0,v)
  bench(w,x,z,bearing+1.51,1.96,u===25.54||u===26.4?.512:.956)
 }
 // 黄色の機器函、上は裏側に水勾配をつけた片流れ。
 const [cx,,cz]=point(11.13,0,.744),q=at(cx,cz,bearing)
 const yellow=0xf4b41b
 w.box(cx,.688,cz,1.125,1.39,.9,bearing,yellow)
 w.collide(groundPlan(q(-.567,0)),groundPlan(q(.567,0)),.909)
 const points=[q(-.65,1.484,.568),q(.65,1.484,.568),q(.65,1.919,-.665),q(-.65,1.919,-.665)]
 w.surface(points,[0,1,2,0,2,3],0xffc631)
 for(const [a,b]of [[0,1],[1,2],[2,3],[3,0]])w.pipe(points[a],points[b],.032,0xe39c16,paint,8)
 for(const x of [-.56,.56])w.surface([q(x,1.375,.451),q(x,1.52,.451),q(x,1.82,-.451),q(x,1.375,-.451)],[0,1,2,0,2,3],0xf0b018)
 w.box(...q(0,1.674,-.446),1.125,.48,.033,bearing,yellow)
 w.box(...q(0,1.446,.446),1.125,.13,.03,bearing,yellow)
 w.box(...q(0,.712,.454),.012,1.39,.012,bearing,0xa27b21)
 for(const s of [-1,1])w.box(...q(.04*s,.777,.472),.018,.111,.033,bearing,0x3b3631)
 return ports
}
function playSlope(w){
 // 点群の天端を56×53cmの区画で集計。会期の側面写真と背面写真に合わせて五段に分ける。
 const [x,,z]=point(6.295,0,14.592),a=bearing+.03705,p=at(x,z,a)
 const snow=0xe6eff3,ice=0xc2e3f4,blue=0x8ad3f5,band=0x36568c
 const colors=[snow,ice,snow,blue,ice,snow,ice,snow]
 const edges=Array.from({length:18},(_,j)=>.53*(j-8)+.009)
 const step=[0,.409,.818,1.232,1.637,2.036]
 // 0 は段のない部分。手前の中央は曲面の滑り台。
 const rows=[
  '00000110111001100',
  '00011111111111000',
  '00122222222221100',
  '00123333333332110',
  '01234444444433210',
  '01234555555544321',
  '01234000000044321',
  '00123000000044321',
  '00012000000033311',
  '00011000000022110',
  '00001000000011000'
 ]
 for(let i=0;i<rows.length;i++){
  const left=(i-6)*.56,right=left+.56
  for(let j=0;j<rows[i].length;j++){
   const h=step[+rows[i][j]],v=(edges[j]+edges[j+1])/2
   if(!h)continue
   const shade=i>=6&&j>11?blue:i>4&&j<6?ice:colors[(i*3+5*j+Math.floor(j/2))%8]
   w.box(...p((left+right)/2,h/2,v),.557,h,.527,a,shade)
   // 目地を跨ぐ最下段と、踵側の白い縁。
   w.box(...p((left+right)/2,h-.024,v),.56,.023,.53,a,ice)
   w.collide(groundPlan(p(left,0,v)),groundPlan(p(right,0,v)),.53)
  }
 }
 // 全体を支える芯。上から見たときに目地から芝が見えない厚さ。
 w.box(...p(-.837,.166,.269),2.23,.333,4.764,a,ice)
 const profile=[[0,2.036],[.106,2.025],[.229,1.977],[.353,1.893],[.49,1.779],[.872,1.277],[1.287,.799],[1.501,.612],[1.692,.482],[1.878,.39],[2.046,.328],[2.22,.291],[2.374,.282],[3.312,.282]]
 for(let j=5;j<12;j++){
  const left=edges[j],right=edges[j+1],tint=[snow,ice,band,snow,ice,blue,ice][j-5]
  const pts=[],faces=[]
  for(const [k,[u,h]]of profile.entries()){
   pts.push(p(u,h,left),p(u,h,right))
   if(!k)continue
   const t=2*k
   faces.push(t-2,t-1,t,t-1,t+1,t)
   if(j===5||j===11){
    const v=j===5?left:right,[b,d]=profile[k-1]
    w.surface([p(b,0,v),p(b,d,v),p(u,h,v),p(u,0,v)],[0,1,2,0,2,3],ice)
   }
  }
  w.surface(pts,faces,tint)
  w.box(...p(3.305,.14,(left+right)/2),.017,.282,right-left,a,snow)
 }
 w.collide(groundPlan(p(0,0,.274)),groundPlan(p(3.312,0,.274)),3.71)
}
// 薄膜の光沢と霧を同じ描画で処理。塔は周期的な放出、壁面は連続噴霧。
// 周期と風は会期の記録で秒数・風速が取れないため近似。
const sprayVertex=`
 attribute vec4 sprayData;
 uniform float playSeconds;
 varying vec2 film;
 varying vec3 drop;
 void main(){
   film=uv*2.-1.;
   float s=sprayData.x,phase=sprayData.y,scale=sprayData.z;
   float t=playSeconds;
   vec3 q=position;
   float fade=0.,r=0.;
   if(sprayData.w<.5){
     float age=mod(t+46.-phase,46.);
     float life=3.5+7.5*fract(s*41.99);
     fade=smoothstep(.0,.22,age)*(1.-smoothstep(life-.13,life,age));
     age=min(age,life);
     // 吹出しの剥離直後は下面の風に沿い、減衰しながら広場側へ流れる。
     float jet=1.-exp(-age*1.25);
     q.xz+=normal.xz*jet*(.52+.62*fract(s*197.3));
     vec2 wind=vec2(-.53,.11)+.22*vec2(sin(t*.39+age*.5),cos(t*.537+age*.2));
     q.xz+=age*(wind+vec2(.23*sin(s*178.6),.26*cos(s*337.693)));
     q.xz+=vec2(sin(age*1.13+s*23.),cos(t*.89+s*27.))*.22*jet;
     q.y+=jet*(.22*sin(age*1.16+s*39.)-.37)+age*(.57-.56*scale+.24*sin(phase*9.));
     fade*=smoothstep(.02,.18,q.y);
     r=.018+.032*scale;
   }else{
     float life=1.23+1.61*scale;
     float age=fract(t/life+phase);
     fade=smoothstep(.0,.16,age)*(1.-smoothstep(.34,1.,age));
     float speed=1.-exp(-3.6*age);
     q+=normal*speed*(.74+1.45*scale);
     q.xz+=age*vec2(-.28+.64*sin(s*67.+t*.77),.53*cos(s*83.+t*.64));
     q.y+=age*(.025+scale*.46+.41*sin(s*137.+t*1.07));
     r=.033+age*(.36+scale*.47);
   }
   vec4 a=modelViewMatrix*vec4(q,1.);
   a.xy+=film*r;
   drop=vec3(fade*smoothstep(.11,.47,-a.z),s,sprayData.w);
   gl_Position=projectionMatrix*a;
 }
`
const sprayFragment=`
 varying vec2 film;
 varying vec3 drop;
 uniform float playSeconds,night,dusk;
 void main(){
   float r2=dot(film,film);
   if(r2>1.||drop.x<.001)discard;
   float pulse=drop.y;
   if(drop.z>.5){
     float density=1.-r2;
     float flow=.72+.24*sin(5.11*film.x+playSeconds*1.7+29.3*pulse)*cos(film.y*3.4+playSeconds*.56);
     gl_FragColor=vec4(mix(vec3(.87,.92,.975),vec3(.445,.425,.38),night),.177*drop.x*density*density*flow);
     return;
   }
   float q=sqrt(max(0.,1.-r2));
   float rim=pow(1.-q,1.88);
   vec3 spectrum=.75+.25*cos((q+film.y*.11)*11.+pulse*24.+playSeconds*.48+vec3(0.,2.09,4.19));
   float glint=exp(-69.*dot(film-vec2(-.41,.62),film-vec2(-.41,.62)))+.67*exp(-115.*dot(film-vec2(.41,-.69),film-vec2(.41,-.69)));
   float arc=smoothstep(.48,.92,r2)*(.46+.44*cos(atan(film.y,film.x)*2.+1.53));
   vec3 c=mix(spectrum,vec3(1.,.983,.941),min(1.,glint+.36*arc));
   c*=mix(vec3(1.),vec3(1.,.88,.71),dusk)*(1.-.47*night);
   float alpha=(.034+.33*rim+.46*arc+.93*glint)*drop.x;
   gl_FragColor=vec4(c,min(.94,alpha));
 }
`
function spray(light,nozzles,mobile){
 const pts=[],uv=[],normal=[],extra=[],index=[]
 let seed=913632
 function next(){seed=Math.imul(seed,1664525)+1013904223|0;return(seed>>>0)/4294967296}
 function quad(x,y,z,dx,dz,time,kind){
  const j=pts.length/3,s=next(),r=next()
  for(let i=0;i<4;i++){
   pts.push(x-X,y,z-Z);normal.push(dx,0,dz)
   uv.push(i===1||i===2?1:0,i>=2?1:0)
   extra.push(s,time,r,kind)
  }
  index.push(j,j+1,j+2,j,j+2,j+3)
 }
 for(const [x,y,z,dx,dz]of nozzles)for(let n=0;n<(mobile?13:21);n++)quad(x,y,z,dx,dz,next(),1)
 for(const [deg,y,r]of spouts){
  const a=d2r*deg,p=at(X,Z,a)
  for(let i=0;i<(mobile?86:145);i++){
   const [x,h,z]=p(r-.16+next()*.12,y-.239,next()*.16-.08)
   quad(x,h,z,Math.cos(a),Math.sin(a),next()*13.5,0)
  }
 }
 const g=new T.BufferGeometry()
 for(const [n,v,k]of [['position',pts,3],['normal',normal,3],['uv',uv,2],['sprayData',extra,4]])g.setAttribute(n,new T.Float32BufferAttribute(v,k))
 g.setIndex(index)
 const playSeconds={value:0},mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{playSeconds,night:light.uniforms.night,dusk:light.uniforms.dusk},vertexShader:sprayVertex,fragmentShader:sprayFragment})
 const m=new T.Mesh(g,mat)
 m.name='塔からのシャボン玉とベンチの背面のミスト';m.renderOrder=32;m.frustumCulled=false
 return {m,playSeconds}
}

// ライト ハント。二つの支柱と傾斜した水色の天板。照準点は人が近づいたときに遠ざける。
const poles=[[-378.88,-221.105],[-366.91,-221.121]]
function post(w,x,z){
 pad(w,x,z,.902,.088)
 w.box(x,.455,z,.669,.745,.652,-.042,0x45484b)
 for(const side of [-1,1])for(const front of [-1,1]){
  w.box(x+.338*side,.452,z+.32*front,.033,.75,.036,-.042,0xccccbd,steel)
  w.box(x+.192*side,.272,z+.333*front,.078,.146,.034,-.042,0x999891)
 }
 const q=new T.CylinderGeometry(.515,.515,.043,36)
 w.mesh(q.rotateX(.34).translate(x,.91,z),paint,0x8bc5da)
 w.pipe([x,.808,z],[x,3.59,z],.047,0x33383b,paint,18)
 for(const [r,y,d]of [[.068,2.53,.073],[.119,2.827,.046],[.092,2.916,.124],[.061,3.562,.081]]){
  w.pipe([x,y,z],[x,y+d,z],r,0x353b40,paint,18)
 }
 w.pipe([x,3.232,z],[x,3.232,z+.11],.099,0x454850,paint,14)
 w.mesh(new T.SphereGeometry(.059,12,8).translate(x,3.664,z),steel,edge)
 w.collide([x-.36,z],[x+.36,z],.741)
}
const poolVertex='varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const poolFragment='varying vec2 q;uniform float night,rain,dusk;void main(){float a=dot(q,q);gl_FragColor=vec4(1.,.95,.696,.52*(1.-smoothstep(.63,1.,a))*(1.-night)*(1.-rain)*(1.-dusk));}'
function lightHunt(group,light,[x,z],i,stamp){
 const u=light.uniforms
 const glass=light.material(9,null,[.85,.924,.938])
 const mirror=new T.Mesh(new T.CylinderGeometry(.231,.239,.046,32),glass)
 mirror.name='ライト ハントの可動鏡'
 mirror.position.set(x-X,3.238,z-Z+.216)
 group.add(mirror)
 const spot=new T.Mesh(new T.PlaneGeometry(.59,.65),stamp)
 spot.name='芝に映る反射光';spot.rotation.x=-Math.PI/2;spot.renderOrder=17;group.add(spot)
 const up=new T.Vector3(0,1,0),normal=new T.Vector3(),target=new T.Vector3(),center=mirror.position
 const cx=x+(i?-2.75:2.16),cz=z+4.716
 let last=-999,dx=0,dz=0
 return (eye,s)=>{
  let a=cx+1.52*Math.sin(s*.61+i)*Math.sin(.36*s+1.7),b=cz+1.64*Math.cos(s*.421+2*i)
  const dist=Math.hypot(eye.x-a,eye.z-b)
  if(dist<1.46&&eye.y<3){
   const q=1.46-dist
   a+=q*(a-eye.x)/Math.max(dist,.13);b+=q*(b-eye.z)/Math.max(dist,.13)
  }
  const gain=last<0||last>s?1:1-Math.exp(-4.6*(s-last))
  dx+=(a-dx)*gain;dz+=(b-dz)*gain;last=s
  spot.position.set(dx-X,.012,dz-Z)
  target.copy(spot.position).sub(center).normalize()
  normal.copy(u.sun.value).add(target).normalize()
  mirror.quaternion.setFromUnitVectors(up,normal)
  spot.visible=u.sun.value.y>.14&&u.night.value<.15&&u.rain.value<.32
 }
}
export function westGarden(scene,light,ground,mobile){
 let site
 function enter(){
  const main=workbench(scene,light,'西ゲートの遊び場',X,Z,45,ground)
  tower(main,false)
  const ports=edges(main,false)
  playSlope(main)
  for(const [x,z] of poles)post(main,x,z)
  const core=main.end()
  const group=core.group
  sticker(group,light)
  const u=light.uniforms
  const stamp=new T.ShaderMaterial({uniforms:{night:u.night,rain:u.rain,dusk:u.dusk},transparent:true,depthWrite:false,vertexShader:poolVertex,fragmentShader:poolFragment})
  const aim=poles.map((v,i)=>lightHunt(group,light,v,i,stamp))
  let fine=null,started=NaN
  function close(){
   const b=workbench(scene,light,'西の塔の鋲と手掛かり',X,Z,45,ground)
   tower(b,true)
   edges(b,true)
   const part=b.end().group,fx=spray(light,ports,mobile)
   part.add(fx.m)
   return {part,clock:fx.playSeconds}
  }
  return {
   block:core.block,
   leave(){
    const used=new Set()
    for(const m of group.children){
     m.geometry.dispose()
     if(!used.has(m.material)){
      m.material.uniforms.tex?.value?.dispose()
      m.material.dispose()
      used.add(m.material)
     }
    }
    scene.remove(group)
   },
   update(eye,s){
    const d=Math.hypot(eye.x+378.48,eye.z+216.2,Math.max(0,eye.y-3))
    group.visible=d<150
    if(d<(mobile?39:53)&&!fine)fine=close()
    if(group.visible){
     if(!Number.isFinite(started)&&d<31)started=s-3.74
     const t=Number.isFinite(started)?s-started:s
     for(const q of aim)q(eye,t)
     if(fine)fine.clock.value=t
    }
    if(fine){
     fine.part.visible=d<(mobile?45:59)
     if(d>85){
      for(const m of fine.part.children){m.geometry.dispose();m.material.dispose()}
      scene.remove(fine.part);fine=null;started=NaN
     }
    }
   }
  }

 }
 // 西ゲートから離れた場所では形状も紙面も作らない。地図の直行と歩行の照会のどちらにも対応。
 return {
  block(x,z){
   if(Math.abs(x-X)>34||Math.abs(z-Z)>34)return false
   if((x-X)**2+(z-Z)**2<1.55*1.55)return true
   if(!site)site=enter()
   return site.block(x,z)
  },
  update(eye,s){
   const d=(eye.x+378.48)**2+(eye.z+216.2)**2+Math.max(0,eye.y-3)**2
   if(!site&&d<150*150)site=enter()
   if(!site)return
   site.update(eye,s)
   if(d>195*195){site.leave();site=null}
  }
 }
}
