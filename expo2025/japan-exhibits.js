// 2025年日本国際博覧会 政府出展報告 pp.98–137。平面図の紙面座標を plan() で会場に移す。
import {C,rad,at,plan,polar,step,bearing,len,lerp} from './japan-parts.js'
const black=0x252531,iron=0x62626b,glass=0x93aeb2,cream=0xe4e0d7
const h=p=>2.085+1.3*Math.min(1,Math.max(0,(len(p,C)-14.4)/9.3))*Math.min(1,Math.max(0,(34.85-len(p,C))/10.6))
function entry(o,[x,z,a]){
 const p=plan(x,z),y=.155
 const t=a*rad
 // 直径6m、高さ9mの上下の曲面。曲線は側面写真からの近似。
 o.cyl(p,3.24,y,y+.15,black,0,40)
 o.cyl(p,3.18,y+.151,y+.18,0xffeabc,5,40)
 const rings=[[0,3],[.24,2.43],[.68,1.7],[1.18,1.11],[1.9,.72],[2.82,.42],[3.75,.22],[4.5,.113]]
 const shape=rings.concat(rings.slice(0,-1).reverse().map(([d,r])=>[9-d,r]))
 o.turn(p,shape.map(([d,r])=>[d+y+.19,r]),0x7585ee,8,36)
 o.block(p,p,3.13)
 for(let i=0;i<36;i++){
  const u=i*10,l=polar(3.39,u,p),m=polar(3.39,u+10,p)
  const Y=h(l),Z=h(m)
  o.face([at(l,Y-.18),at(m,Z-.18),at(m,Z+1.04),at(l,Y+1.04)],glass,9)
  o.rod(at(l,Y+1.04),at(m,Z+1.04),.025,iron)
  o.face([at(l,Y),at(m,Z),at(m,.142),at(l,.142)],black)
  if((u+360-a)%360>324||(u+360-a)%360<32){
   const b=polar(4.25,u,p),c=polar(4.25,u+10,p)
   o.panel(b,c,.15,10.53,0x201f27)
   o.block(b,c,.028)
  }
 }
 // 入口から見える側面に扉のない黒い前室。
 for(const s of [-1,1]){
  const b=step(p,2.87,s*3.16,t),c=step(p,1.32,s*4.26,t)
  o.bar(b,c,.097,1.96,9.8,black,0,true)
 }
}
function pit(o,a,b,side){
 const bot=.22
 for(let u=a;u<b;u+=2){
  const t=Math.min(b,u+2)
  for(const r of side?[27.53,34.84]:[27.53,29.97])o.panel(polar(r,u),polar(r,t),.14,r>34?2.088:2.94,black)
  if(side){
   o.panel(polar(34.81,u),polar(34.81,t),.19,6.43,u%4?0x986343:0xb67b52,1)
   o.rod(at(polar(27.46,u),3.94),at(polar(27.46,t),3.94),.022,iron)
  }
  if(side===0){
   o.panel(polar(30.33,u),polar(30.33,t),2.38,6.91,0x24232a)
   o.panel(polar(34.51,u),polar(34.51,t),2.1,6.91,0x181822)
   o.rod(at(polar(34.46,u),4.19),at(polar(34.46,t),4.19),.024,0xffce7c,5)
   o.rod(at(polar(30.28,u),3.61),at(polar(30.28,t),3.61),.024,0xffe9ad,5)
  }
 }
 if(side===0){
  for(let j=0;j<48;j++){
   const u=a+(j+.5)*(b-a)/48
   o.box(polar(28.75,u),1.74,.47,bot,bot+.22,0x434046,0,u*rad)
   o.box(polar(28.75,u),1.37,.05,bot+.22,bot+.262,0x99928a,3,u*rad)
   const p=polar(28.75+o.random()*.7-.35,u)
   o.turn(p,[[.45,.085],[.55,.17],[.61,.115],[.71,.014]],0xc69963,0,6)
  }
 }
}
function plant(o){
 pit(o,32,81,0)
 // 政府出展報告 p.101 の2階平面。外側から中へ折り返す渡り廊下。
 const rail=(p,q)=>{
  const y=h(p),v=h(q)
  o.face([at(p,y-.28),at(q,v-.28),at(q,v+1.065),at(p,y+1.065)],glass,9)
  o.face([at(p,.074),at(q,.074),at(q,v+.068),at(p,y+.068)],black,0)
  o.rod(at(p,y+1.065),at(q,v+1.065),.031,iron)
  o.rod(at(p,y+.16),at(q,v+.16),.019,0xffdfaa,5)
  o.block(p,q,.053)
 }
 for(const [r,end]of [[30.96,112],[28.52,106],[21.61,106],[19.11,112]]){
  for(let a=83.5;a<end;a+=1.5)rail(polar(r,a),polar(r,Math.min(a+1.5,end)))
 }
 for(const [a,r,R]of [[112,19.11,30.96],[106,21.61,28.52]]){
  for(let d=r;d<R;d++)rail(polar(d,a),polar(Math.min(R,d+1),a))
 }
 const under=(r,a)=>a>=83.5&&a<130&&r>=14.5&&r<34.5&&
   !(a<112&&(a>=106&&r>19.04&&r<31.07||r>19.04&&r<21.65||r>28.46&&r<31.07))
 // 37台のタンクと約700枚の円形発光面。見通しのある一階床上に立て、廊下は空ける。
 for(const [r,n,lo,hi] of [[16.65,6,87,126],[23.5,5,87,103],[26.7,5,87,103],[32.72,11,86,127],[21.25,3,117,126],[24.78,3,117,126],[28.59,4,116,127]]){
  for(let i=0;i<n;i++){
   const p=polar(r,lo+(hi-lo)*i/(n-1)),top=.95+o.random()*.64
   o.cyl(p,.82,.069,top,0x443d32,0,12)
   o.cyl(p,.866,top,top+.086,0x9b7c55,3,12)
   o.cyl(p,.734,top+.088,top+.095,0x573a21,0,12)
  }
 }
 for(let i=0,j=0;i<700&&j<5000;j++){
  const r=15.12+o.random()*19.1,a=84.6+o.random()*44.2
  if(!under(r,a)||!under(r-.28,a-.8)||!under(r+.28,a+.8))continue
  const p=polar(r,a),top=1.97+.517*Math.sin(.466*r+.22*a)+.24*o.random()
  const span=.091+.137*o.random()
  o.face([at(step(p,-.009,0),.116),at(step(p,.009,0),.116),at(step(p,.009,0),top),at(step(p,-.009,0),top)],0x432c1d,3)
  const ring=[]
  for(let k=0;k<9;k++)ring.push(at(polar(span,40*k,p),top+.021*Math.cos(k*.698)))
  o.face(ring,i%9?0xe5f0ff:0xffd394,14,i*.72)
  i++
 }
 for(let u=83.5;u<130;u+=2.5){
  const a=Math.min(u+2.5,130)
  o.face([at(polar(14.35,u),.066),at(polar(14.35,a),.066),at(polar(34.95,a),.066),at(polar(34.95,u),.066)],0x242023)
 }
 // 麹菌標本、12点。拡散照明のケースと着色した微細な枝。
 const p=plan(682,594),t=-.427,y=h(p)
 o.box(p,5.84,.48,y-.45,y+2.32,black,0,t,true)
 o.box(step(p,0,.26,t),5.54,.11,y+1.05,y+1.75,0xddebea,5,t)
 for(let i=0;i<12;i++){
  const s=step(p,(i-5.5)*.455,.33,t)
  o.cyl(s,.108,y+1.064,y+1.109,0xcfcaca,0,8)
  for(let l=0;l<5;l++){
   const q=polar(.078,l*72,s)
   o.rod(at(s,y+1.108),at(q,y+1.22+o.random()*.14),.011,i%2?0x415eac:0x6e62a7,0,3)
  }
 }
 // 3 m 水槽と奥の受け枠。各槽の照明と透明面を分ける。
 for(let i=0;i<5;i++){
  const a=33+4.36*i,s=polar(25.49,a),b=h(s),r=(a+90)*rad
  o.box(s,1.43,.91,b-.26,b+.18,black,0,r,true)
  o.box(step(s,0,-.22,r),1.41,.35,b+.18,b+3.23,0x2c2d31,0,r)
  const tank=step(s,0,.377,r)
  o.box(tank,.827,.45,b+.91,b+2.58,glass,9,r)
  o.box(step(tank,0,-.205,r),.79,.021,b+.91,b+2.58,0x496266,0,r)
  o.box(tank,.814,.414,b+.91,b+.921,0xdbfafd,5,r)
  for(const sign of [-1,1])o.box(step(tank,.409*sign,0,r),.015,.447,b+.9,b+2.59,0xb5c6ca,9,r)
  const bend=step(s,0,.04,r)
  o.rod(at(bend,b+3.22),at(bend,b+3.69),.092,iron,3,8)
  o.rod(at(bend,b+3.69),at(step(bend,0,-1.85,r),b+3.69),.092,iron,3,8)
  o.box(s,1.42,.87,b+3.215,b+3.28,iron,3,r)
  o.box(s,1.21,.66,b+.188,b+.208,0xd6fff9,5,r)
  for(const d of [-.64,.64])o.box(step(s,d,-.33,r),.05,.058,b+.18,b+3.29,iron,3,r)
  const f=1-.148*i
  o.turn(tank,[[b+1.69,.049*f],[b+1.727,.084*f],[b+1.817,.115*f],[b+1.82,.115*f]],0xe0edf4,0,16)
  for(let j=0;j<i*4;j++){
   const q=polar(o.random()*.173,23*j,tank)
   o.cyl(q,.021*o.random(),b+1.29+j*.027,b+1.297+j*.027,0xe0f0f4,0,4)
  }
 }
 // 水の再生設備。緑化壁、ろ過筒、曲がり配管。
 const q=plan(753,496),b=h(q)
 o.box(q,2.1,2.18,b-.34,b+.057,black,0,0,true)
 for(let j=0;j<3;j++){
  const s=step(q,-.7+.69*j,0)
  o.cyl(s,.292,b+.065,b+1.32,iron,3)
  for(const v of [.14,1.24])o.cyl(s,.317,b+v,b+v+.053,0x343534,3)
  o.rod(at(s,b+1.32),at(s,b+1.63),.046,iron)
  o.rod(at(s,b+1.63),at(step(s,0,.95),b+1.63),.046,iron)
 }
 const g=plan(773,502)
 o.box(g,.42,5.2,b-.62,b+4.12,0x27411d,0,.43,true)
 for(let i=0;i<122;i++){
  const s=step(g,-.26,o.random()*4.93-2.45,.43),a=b+o.random()*3.81
  leaf(o,s,a,0x66883f,.24+.15*o.random(),o.random()*6)
 }
 // 火星の石、白い退出回廊。
 const m=plan(752,428),v=h(m)
 o.box(m,4.42,.77,v-.45,v+2.7,0xe0ded9,0,.1,true)
 o.print(step(m,-2.13,.394,.1),step(m,-1.213,.394,.1),v+.46,1.79,1792,182,256,330)
 o.box(step(m,0,.41,.1),1.73,.26,v+.81,v+2.1,black,0,.1)
 const s=step(m,0,.59,.1)
 o.box(s,.746,.465,v+1.162,v+1.179,0xecf1ff,5,.1)
 let prev
 for(const [j,[y,r]]of [[1.182,.273],[1.214,.314],[1.335,.281],[1.41,.188],[1.46,.063]].entries()){
  const line=[]
  for(let i=0;i<13;i++){
   const t=i*2*Math.PI/13,d=r*(1+.101*Math.sin(i*8+j*2.79))
   line.push(at(step(s,d*Math.cos(t),.67*d*Math.sin(t),.1),v+y+.014*Math.sin(t*5+j)))
  }
  if(prev)for(let i=0;i<13;i++){
   const k=(i+1)%13
   o.face([prev[i],prev[k],line[k]],0x74695f,0)
   o.face([line[k],line[i],prev[i]],i%3?0x786e61:0x524f46,0)
  }
  if(j===4)o.face(line,0x9d9888,0)
  prev=line
 }
 o.box(s,1.3,.46,v+.84,v+1.99,glass,9,.1)
}
function farm(o,data){
 const b=polar(33.47,185.58),y=h(b)
 o.box(b,1.57,6.04,y-.39,y+.76,black,0,.09,true)
 o.box(b,1.55,5.99,y+.76,y+.8,0xedffdf,5,.09)
 for(let i=0;i<24;i++){
  const p=step(b,(i%3-1)*.432,(Math.floor(i/3)-3.5)*.684,.09)
  o.turn(p,[[y+.8,.142],[y+1.98,.142],[y+2.097,.084],[y+2.11,.038]],0x6abd36,0,9)
  o.cyl(p,.032,y+2.1,y+2.2,iron,3,6)
  o.box(p,.142,.042,y+2.17,y+2.22,black,3)
 }
 // 光る円形展示台。来場記11の46〜49で比較対象の1個と樹脂の模型群を識別。
 for(const [slot,[x,z]]of data.farm.entries()){
  // 手前左CO₂・右Water、奥左Oil・右Protein。図面の4座標は奥左から行順。
  const j=[2,1,0,3][slot]
  // 2階平面で読み取った角度を保持し、現行の3-46内壁から卓の縁を離す。
  const p=polar(j%2?30.01:33.23,bearing(C,plan(x,z))/rad),v=h(p),n=[14,36,14,50][j]
  o.block(p,p,1)
  o.turn(p,[[v-.26,.83],[v+.082,.83],[v+.14,1],[v+.78,1]],0x47494b,0,26)
  o.cyl(p,.876,v+.052,v+.124,0xfff9d9,5,22)
  o.cyl(p,.996,v+.781,v+.79,0x5a595d,0,40)
  o.cyl(p,.821,v+.79,v+.794,0xfff9ed,5,42)
  o.cyl(p,.791,v+.794,v+.796,0xefece5,0,42)
  const theta=[-.17,.896,-.057,.828][j],bottom=v+.796
  const gap=Math.PI/(n+1)
  // 左の扇形に1個の比較物。残りが緑色の樹脂。1 : 14 のときは計15個。
  o.face([p,...[-gap,0,gap].map(a=>step(p,-.791,0,theta+a))].map(q=>at(q,bottom+.001)),0xbab9b4)
  for(let i=0;i<=n;i++){
   const az=theta+Math.PI+i*gap*2,q=step(p,.695,0,az)
   const pos=(x,z=0)=>step(q,x,z,az),k=i?0x58852f:[0xd4ae7a,0xe0bd8d,0xd7a639,0xb96043][j]
   const hi=i?0xa5cb55:0xf8dfbb
   if(j===0){
    o.box(q,.171,.064,bottom,bottom+.048,k,0,az)
    o.box(pos(.012,-.01),.13,.004,bottom+.048,bottom+.049,hi,0,az)
    o.box(q,.174,.067,bottom,bottom+.05,0xabbfa6,9,az)
   }else if(j===1){
    o.turn(q,[[bottom,.021],[bottom+.01,.034],[bottom+.014,.035]],0xf3f3e1,0,7)
    for(let m=0;m<6;m++){
     const r=m?polar(.016,m*72,q):q
     o.turn(r,[[bottom+.013,.0086],[bottom+.022+(m?0:.008),.01],[bottom+.029+(m?0:.008),.004]],m%3?k:hi,0,4)
    }
   }else if(j===2){
    // 瓶は卓面の円周に沿って寝かせ、細い首を一方にそろえる。
    const b=bottom+.028,pt=z=>at(pos(0,z),b)
    o.rod(pt(-.084),pt(.05),.028,k,0,7)
    o.rod(pt(.046),pt(.084),.015,hi,0,7)
    o.rod(pt(.08),pt(.094),.017,0xdfdbb6,3,7)
    o.rod(pt(-.086),pt(.054),.03,0xb8c6ae,9,7)
    o.box(pos(0,-.084),.036,.005,b-.017,b+.017,k,0,az)
   }else{
    // 小さな牛の頭が外側を向く。四肢は胴の下で離す。
    o.box(pos(-.008),.091,.036,bottom+.031,bottom+.075,k,0,az)
    for(const x of [-.04,.019])for(const z of [-.012,.012])o.rod(at(pos(x,z),bottom+.036),at(pos(x*1.12,z),bottom),.0055,k,0,3)
    o.box(pos(.048),.034,.025,bottom+.053,bottom+.079,k,0,az)
    o.box(pos(.046),.008,.05,bottom+.073,bottom+.08,hi,0,az)
    o.box(pos(-.021),.04,.033,bottom+.075,bottom+.077,hi,0,az)
   }
  }
  // 中央の比率と小字、外縁の白い英字を別の高さに置く。
  const u=j%2?1344:1024,w=j<2?512:768
  function label(x,z,d,y,v0,v1){
   o.face([[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>at(step(p,a*x,z+b*d,theta),v+y)),0xffffff,0,0,false,
    [[u,w+v0],[u,w+v1],[u+320,w+v1],[u+320,w+v0]].map(([x,z])=>[x/2048,z/2304]))
  }
  label(.423,.105,.334,.799,0,181)
  label(.247,.898,.068,.793,181,256)
 }
 const a=lerp(plan(392,391),plan(418,315),.5)
 o.bar(plan(392,391),plan(418,315),.33,1.94,8.67,0xbf8b5e,1,true)
 const cy=h(a)
 o.print(step(a,-1.01,.207,1.9004),step(a,1.02,.207,1.9004),cy+.5,1.35,1024,0,768,512)
 // FRPとアクリルの42槽。資料のキャラクター造形は含めず、藻類の観察槽と架台を独立させる。
 for(const [u,v]of [[[450,333],[508,359]],[[432,385],[491,403]]]){
  const p=plan(...u),q=plan(...v),t=bearing(p,q),y=h(lerp(p,q,.5))
  o.bar(p,q,.25,1.96,8.55,black,0,true)
  for(let j=0;j<21;j++){
   const b=step(lerp(p,q,(j%7+.5)/7),0,v[1]>380?-.19:.19,t)
   const m=y+.51+Math.floor(j/7)*.893
   o.box(b,.76,.175,m,m+.58,0x18291f,0,t)
   o.box(b,.72,.203,m+.065,m+.48,0x438338,9,t)
   for(let i=0;i<3;i++)o.cyl(step(b,(i-1)*.123,0,t),.059,m+.058,m+.33+o.random()*.14,0x93bf59,0,6)
  }
 }
 // 培養室。実写にある側壁のたるみと頭上を横切る束、黒い手摺、反射面。
 const from=plan(412,257),to=plan(512,337),ang=bearing(from,to),L=len(from,to)
 const local=(x,z)=>step(from,x,z,ang)
 const height=x=>h(local(x,0))
 for(const sign of [-1,1]){
  const p=local(0,sign*1.85),q=local(L,sign*1.85)
  o.bar(p,q,.085,1.96,8.56,0x101511,0,true)
  for(let i=0;i<16;i++){
   const x=L*i/16,X=L*(i+1)/16
   const l=local(x,sign*1.014),r=local(X,sign*1.014)
   const top=t=>height(t)+.928
   o.rod(at(l,top(x)),at(r,top(X)),.023,0x1f261f)
   o.block(l,r,.032)
   if(i%4===0)o.cyl(l,.033,height(x),top(x),0x20231e,3,5)
  }
 }
 // 2列の奥行き、各2波。両端と中点で曲線の高さを決める。
 function cord(n,f,i){
  const color=[0x739d32,0x517b2e,0x415b15,0x82ae43,0x355729][i%5]
  let prev=f(0)
  for(let j=1;j<=n;j++){
   const p=f(j/n)
   o.rod(prev,p,.0117,color,5,3)
   prev=p
  }
 }
 for(const sign of [-1,1])for(let bank=0;bank<2;bank++){
  for(let k=0;k<32;k++){
   const u=k/31
   cord(15,t=>{
    const x=.13+bank*(L*.5-.13)+t*(L*.5-.17)
    const c=4*t*(1-t)
    const z=sign*(1.144+.53*u+.106*Math.sin(5.3*t+u*2.26))
    const y=height(x)+2.24+1.15*u+.4*Math.cos(u*3.6+t*2.4)-c*(2.24-.89*u)
    return at(local(x,z),Math.max(height(x)+.031,y))
   },k)
  }
 }
 for(let k=0;k<50;k++){
  const u=k/49
  cord(16,t=>{
   const x=.17+u*(L-4.99)+t*4.55,z=(k%2?1:-1)*(1.745-3.49*t)
   return at(local(x,z),height(x)+3.86+.36*Math.cos(u*10.31+t*2.2)-4*t*(1-t)*1.06)
  },k)
 }
 // 明るい面の直前で右に抜ける分の間隔を空ける。
 o.panel(local(L+.04,-1.83),local(L+.04,.86),1.89,7.94,0xb9eb84,16)
 o.block(local(L+.04,-1.83),local(L+.04,.86),.035)
 o.bar(local(0,0),local(L,0),3.78,8.379,8.46,0x12191d,0)
 const counter=plan(532,233),v=h(counter)
 o.box(counter,4.72,.69,v-.33,v+.925,cream,0,-.33,true)
 // 2025年6月18日以降。カウンターの試供品と透明な説明立て。
 const center=step(counter,-.3,.089,-.33)
 o.box(center,.277,.086,v+.925,v+.935,0xd9d7d0,3,-.33)
 o.box(center,.238,.009,v+.933,v+1.266,glass,9,-.33)
 o.print(step(center,-.11,.006,-.33),step(center,.11,.006,-.33),v+.938,.308,1680,516,360,504)
 o.box(step(counter,.281,0,-.33),.868,.486,v+.926,v+.945,0xd5d6d4,3,-.33)
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){
  const s=step(counter,-.062+i*.113,(j-1.5)*.104,-.33),b=v+.945+.0046*j
  o.box(s,.102,.126,b,b+.016,0x43832f,0,-.33)
  o.face([[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,z])=>at(step(s,.051*x,.065*z,-.33),b+.022-.005*z)),0xffffff,0,0,false,
   [[664,382],[664,508],[763,508],[763,382]].map(([x,z])=>[x/2048,z/2304]))
 }
 const wall=plan(521,191),yy=h(wall)
 o.box(wall,5.7,.47,yy-.22,yy+3.16,0xc9cbc0,5,-.36,true)
 for(let j=0;j<6;j++)for(let i=0;i<9;i++){
  const p=step(wall,(i-4)*.59,.316,-.36)
  o.cyl(p,.102,yy+.14+j*.46,yy+.474+j*.46,0x627242,0,7)
  o.cyl(p,.106,yy+.474+j*.46,yy+.515+j*.46,iron,3,7)
 }
}
function collection(o,p,a,v,i){
 // Factory-03 の対になる素材。割付は展示平面に合わせ、個品の高さは会期写真からの近似。
 const atShelf=(x,z=0)=>step(p,x,z,a)
 const cloth=(x,y,w,l,c,z=0)=>o.box(atShelf(x,z),w,.048,v+y,v+y+l,c,0,a)
 const panel=(x,y,w,b=.47)=>{
  o.box(atShelf(x,0),w,.811,v+y,v+y+.023,0x505050,3,a)
  o.box(atShelf(x,.055),w*b,.21,v+y-.027,v+y,0xfaf6e7,5,a)
 }
 const line=(x,y,z,X,Y,Z,b,c)=>o.rod(at(atShelf(x,z),v+y),at(atShelf(X,Z),v+Y),b,c,3,5)
 // ガラス手前の吹出しと側面の見出し。平面図で正面を決め、ケースに沿って回す。
 const w=i>3?3.28:2.57,edge=w/2-.163
 const labelX=i===3?-edge:i===4?0:edge
 const headline=(x,y)=>step(p,x,y,a)
 o.box(atShelf(labelX,.401),.332,.093,v+.35,v+2.09,0x131219,0,a)
 o.print(headline(labelX-.081,.449),headline(labelX+.081,.449),v+1.048,.804,646+i*62,512,62,307)
 for(const j of [0,1]){
  const x=(j?1:-1)*(edge-.12),y=i===3&&j===1||i===5&&j===0?1.834:.376
  o.print(headline(x-.176,.5),headline(x+.176,.5),v+y,.201,i*168,828+j*96,168,96)
 }
 // 上下の張り出し、奥行きのあるケース、床際の間接照明。
 o.box(atShelf(0),w+.19,1.18,v+.192,v+.22,0x202128,0,a)
 o.box(atShelf(0,.42),w-.06,.134,v+.139,v+.162,0xfffbeb,5,a)
 o.box(atShelf(0),w+.27,1.29,v+(i%2?2.194:2.38),v+(i%2?2.23:2.411),black,0,a)
 for(const q of [-1,1])o.box(atShelf(q*(w/2-.09),.48),.021,.021,v+.188,v+(i%2?2.19:2.38),black,3,a)
 if(i===0){
  // サッカーボールと木桶。中央から放射する構成部品。
  for(const k of [-1,1]){
   const x=k*.522
   panel(x,.733,.639,.75)
   for(let j=0;j<12;j++){
    const t=j*Math.PI/6
    const c=Math.cos(t),s=Math.sin(t)
    line(x+.13*c,1.5+.13*s,-.19,x+.31*c,1.5+.31*s,-.19,k>0?.032:.018,k>0?0xd8ae76:0xeeeeed)
    if(k<0)line(x+.31*c,1.5+.31*s,-.19,x+.34*c-.04*s,1.5+.34*s+.04*c,-.19,.018,iron)
   }
  }
  const q=atShelf(.522),b=v+.762
  o.turn(q,[[b,.112],[b+.152,.133]],0xd7ac79,1,18,false)
  for(const h of [.024,.113])o.cyl(q,h>.1?.132:.119,b+h,b+h+.011,0x695745,3,16)
  const ball=atShelf(-.522)
  o.turn(ball,[[b,.033],[b+.049,.112],[b+.128,.136],[b+.21,.108],[b+.263,.046]],0xdddede,0,10)
  for(let k=0;k<6;k++){
   const t=k*Math.PI/3
   line(-.522+.108*Math.cos(t),.889+.108*Math.sin(t),.085,-.522+.071*Math.cos(t+.45),.889+.071*Math.sin(t+.45),.117,.015,iron)
  }
 }else if(i===1){
  for(const [j,c]of [0x433fd9,0x6930d8,0x9b4fa8,0xc04086].entries()){
   cloth(-.967+.154*j,.55,.118,1.39-j*.056,c)
  }
  cloth(.116,.982,.322,.851,0x7552c6)
  for(const k of [-1,1])cloth(.116+k*.247,1.49,.161,.333,0xab64b2)
  cloth(.116,1.011,.043,.82,0xe54c96,.041)
  line(-.318,1.843,.07,.55,1.843,.07,.009,cream)
  for(let k=0;k<4;k++)o.box(atShelf(.548+.082*k,.05),.04,.155,v+.78,v+1.024+k*.103,k%2?0xb6af9e:0x383940,3,a)
 }else if(i===2){
  // 東京スカイツリーの制振技術と和釘。XTX2CHgS_SQ 1960–1968秒。
  for(const k of [-1,1]){
   const x=.468*k
   for(const [d,e,g,h,c]of [
    [.375,.827,.157,.104,k<0?0xad3240:0x49469b],[.827,1.57,.104,.058,cream],
    [1.57,1.688,.058,.108,0xf5f6ef],[1.688,1.819,.087,.068,cream],
    [1.819,2.002,.064,.042,cream],[2.002,2.249,.025,.019,cream]]){
    const face=(l,z,b)=>at(atShelf(x+l,z),v+b)
    const y=.086
    o.face([face(-g,y,d),face(g,y,d),face(h,y,e),face(-h,y,e)],c,0)
    for(const side of [-1,1])o.face([face(side*g,y,d),face(side*g,-y,d),face(side*h,-y,e),face(side*h,y,e)],c,0)
   }
   cloth(x,.81,.036,.891,k<0?0xd44643:0x696bcc,.09)
  }
  line(.758,1.561,.06,.792,1.131,.07,.016,0xb4b4b2)
  line(.792,1.131,.07,.894,1.007,.062,.017,0x89877f)
  cloth(.758,1.552,.095,.024,0xc1b79e,.06)
 }else if(i===3){
  // 吊られた小型月着陸実証機 SLIM と、白い月面、流れ橋。
  const body=atShelf(.117),H=v+1.706
  const gold=[0xb57506,0xc9900a,0xeab611,0xfade40]
  const rim=(t,b,r)=>at(step(body,Math.sin(t)*r,Math.cos(t)*r,a),H+b+Math.sin(t+.2)*.074)
  for(let j=0;j<24;j++){
   const u=j*Math.PI/12,b=u+Math.PI/12
   const c=rim(u,-.239,.378),d=rim(b,-.239,.378),e=rim(b,.19,.399),f=rim(u,.19,.399)
   const center=rim(u+.104,0,.406+.038*Math.sin(11*u))
   for(const [q,t] of [[c,d],[d,e],[e,f],[f,c]])o.face([q,center,t],gold[(j*5+Math.round(q[1]*7))%4],17)
   o.face([e,f,rim(0,.263,.002)],gold[(j+2)%4],17)
   o.face([c,d,rim(0,-.323,.002)],gold[(j+1)%4],17)
   if(j%6===0){
    const foot=rim(u,-.306,.453)
    o.rod(d,foot,.012,0xffe158,17)
    o.rod(c,foot,.013,0xfbce22,17)
    o.cyl([foot[0],foot[2]],.041,foot[1]-.016,foot[1]+.012,0xc48a0a,17,7)
   }
  }
  for(let i=0;i<24;i++){
   const rim=t=>at(atShelf(.072+.157*Math.cos(t),.433),H+.157*Math.sin(t))
   const q=rim(i*Math.PI/12),t=rim((i+1)*Math.PI/12)
   o.rod(q,t,.014,0xe5deac,3,5)
   o.face([q,t,at(atShelf(.072,.391),H)],0xeac51e,17)
  }
  line(.12,2.18,0,.12,1.94,0,.008,iron)
  const moon=atShelf(.232,-.021)
  o.turn(moon,[[v+.362,.469],[v+.51,.424],[v+.69,.312],[v+.775,.144],[v+.795,.042]],0xebeafa,0,19)
  for(let j=0;j<5;j++){
   const x=-.908+j*.079
   cloth(x,.68,.067,.034,0x957151,.184)
   line(x,.378,.159,x,.683,.159,.012,iron)
  }
  panel(.831,.873,.471,.67)
  o.box(atShelf(.82),.382,.362,v+.898,v+1.136,glass,9,a)
 }else if(i===4){
  // 風呂敷を折る、包む、結ぶ。対側は資料で確認できた棚まで。
  for(const x of [-.846,.846])for(let j=0;j<6;j++){
   const y=.433+j*.298
   panel(x,y,1.11,.38)
   if(x>0)continue
   for(let i=-1;i<=1;i++){
    const q=atShelf(x+i*.33)
    const b=v+y+.026
    o.turn(q,[[b,.082],[b+.08,.112],[b+.143,.074],[b+.16,.031]],j%2?0xe0d6b6:i?0xa685b7:0x7fb3be,0,6)
    for(const sign of [-1,1])line(x+i*.33,y+.186,0,x+i*.33+.058*sign,y+.238,.026,.021,0x969086)
   }
  }
 }else{
  // カプセルの積層試料と炭化させた杉材。
  for(let k=0;k<6;k++)cloth(.58+k*.104,.545,.108,1.491,[0x48413b,0x65605b,0x574c3d][k%3])
  for(const x of [-.929,-.207]){
   panel(x,.74,.707)
   const q=atShelf(x)
   for(let j=0;j<3;j++){
    const b=v+.772+j*.181
    o.turn(q,[[b,.087],[b+.044,.172],[b+.067,.177],[b+.11,.101]],j===1?0xbe8753:0xaab0bf,3,16)
   }
   o.box(q,.605,.523,v+.771,v+1.3,glass,9,a)
  }
 }
}
function factory(o,data){
 pit(o,286,322,1)
 // 製造部の大・小ロボット。台座・リンク・手首・ヘッドの姿勢は竣工時の一場面。
 for(const [a,k]of [[298,1.35],[310,.94]]){
  const p=polar(31.4,a),q=polar(31.24,a-1.38),r=polar(30.54,a+2.03)
  o.box(p,1.08,.89,.2,.52,cream,0,a*rad)
  o.cyl(p,.334,.52,.782,iron,3)
  for(const [u,v,d]of [[at(p,.774),at(q,.8+k),.182],[at(q,.8+k),at(r,1.2+.82*k),.115],[at(r,1.2+.82*k),at(r,1.03),.062]])
   o.rod(u,v,d,0xf3eee2,0,8)
  o.cyl(q,.206,.661+k,.88+k,iron,3)
  o.cyl(r,.056,.95,1.086,black)
  for(const [j,t,y]of [[0,p,.798],[1,q,.77+k],[2,r,1.2+.82*k]]){
   const pin=(d,z)=>at(step(t,d,0,a*rad),y+z)
   o.rod(pin(-.18,0),pin(.18,0),.175,cream,0,10)
   o.rod(pin(-.2,0),pin(.2,0),.102,0xd6bb5e,3,8)
   o.rod(pin(-.203,0),pin(.203,0),.057,iron,3,8)
  }
  o.box(polar(31.8,a+3),1.19,.67,.2,.927,0xeae9e6,0,a*rad)
  o.box(polar(31.8,a+3),1.33,.74,.926,.981,iron,3,a*rad)
  for(const [i,c]of [0xffffff,0xc1c2cc,0xe3a3a8,0xd5d3d1].entries()){
   const q=polar(31.24+.32*i,a+3)
   o.cyl(q,.11,1,1.45,c,0,8)
   o.cyl(q,.118,1.46,1.498,0x88415b,3,8)
  }
  const far=polar(33.63,a-2.37),ang=(a+90)*rad
  for(const u of [-1,0,1]){
   o.box(step(far,u,0,ang),.046,.49,.19,2.56,iron,3,ang)
   for(let j=0;j<5;j++)o.box(step(far,.47*u,0,ang),.423,.38,.29+.432*j,.594+.432*j,j%2?0x666365:0xc3bcb8,0,ang)
  }
  for(let j=0;j<6;j++)o.box(far,2.09,.61,.222+.432*j,.263+.432*j,0xaaa698,3,ang)
  for(const u of [2.6,6.6]){
   const t=polar(30.1,a+u)
   o.box(t,.81,.68,.21,.41,iron,3,ang)
   o.box(t,.713,.574,.41,.85,0xb19069,1,ang)
   for(const x of [-.31,.31])for(const z of [-.3,.3])o.cyl(step(t,x,z,ang),.056,.18,.239,black,0,6)
  }
 }
 for(let a=288;a<320;a+=5){
  const p=polar(29.18,a)
  o.turn(p,[[.201,.15],[.36,.102],[.62,.147],[.65,.15]],0xcccbba,0,12)
 }
 // 公式記録の手前にある二つの緑の成形面。輪郭は平面上で補間。
 for(const u of [291,295]){
  const p=polar(30.5,u)
  const edge=[]
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,c=Math.cos(a),s=Math.sin(a)
   edge.push(step(p,c*1.6,s*(.34+.44*c*c),u*rad))
  }
  for(let i=0;i<32;i++){
   const l=edge[i],r=edge[(i+1)%32]
   o.face([at(p,.386),at(l,.386),at(r,.386)],0x8be231,5)
   o.panel(l,r,.195,.391,cream,0)
  }
 }
 // ギャラリー6台。ガラスケース、底板、棚、灯具を別に持たせる。
 for(const [i,[x,z,d]]of data.factory.entries()){
  const p=plan(x,z),a=d*rad,v=h(p),w=i>3?3.28:2.57,high=i%2?2.194:2.38
  o.box(p,w,.97,v-.33,v+.36,black,0,a,true)
  o.box(step(p,0,-.45,a),w,.11,v+.35,v+high,0x1f1f24,0,a)
  o.box(p,w,.94,v+.36,v+high,glass,9,a)
  for(const x of [-.5,.5])o.box(step(p,x*w,0,a),.042,.955,v+.34,v+high,black,0,a)
  collection(o,p,a,v,i)
  o.box(p,w,1,v+high,v+high+.114,black,0,a)
  o.box(step(p,0,.111,a),w*.8,.18,v+high-.018,v+high,0xe5f1fd,5,a)
 }
 const p=plan(748,385),y=h(p)
 o.block(p,p,3.1)
 o.cyl(p,3.1,y-.41,y+.704,black,0,60)
 o.cyl(p,3.064,y+.704,y+.715,0xd6d6ce,13,108)
 for(let k=1;k<6;k++){
  const r=.51*k
  o.turn(p,[[y+.714,r],[y+.718,r+.009]],0x9f9d9a,0,48,false)
 }
 o.cyl(p,3.12,7.64,7.94,black,0,54)
 o.cyl(p,2.91,7.625,7.637,0x8e8780,0,54)
 o.box(step(p,1.525,0,-.47),3.16,.121,7.462,7.625,iron,3,-.47)
 for(let j=0;j<108;j++){
  const q=step(p,.018+j*.0278,0,-.47)
  o.cyl(q,.008,7.419,7.466,black,3,3)
 }
 // Factory-05。館内売場は白い陳列棚と会計台、協賛展示はケースの中。
 for(const a of [334,338.2,342.4,346.6]){
  const p=polar(33.69,a),y=h(p),t=(a+90)*rad
  o.box(p,2.39,.474,y-.31,y+.33,cream,0,t,true)
  o.box(step(p,0,-.184,t),2.39,.076,y+.33,y+2.55,0xe2e1dc,0,t)
  for(const x of [-1.18,0,1.18])o.box(step(p,x,0,t),.027,.426,y+.32,y+2.57,0xe6e8e9,3,t)
  for(let j=0;j<5;j++){
   const b=y+.33+j*.441
   o.box(p,2.36,.42,b,b+.022,0xdedbd6,3,t)
   for(let k=0;k<8;k++){
    const q=step(p,(k-3.5)*.293,.052,t)
    const col=[0xd0c0a8,0x4a4441,0xb6a181,0xdbd8d1,0xf5f3ef,0x8c947c][(j*k+k)%6]
    if(j===4)o.turn(q,[[b+.023,.061],[b+.231,.079],[b+.234,.067]],col,0,9)
    else o.box(q,.226,.117,b+.027,b+.23+o.random()*.12,col,0,t)
   }
  }
  o.box(p,2.387,.47,y+2.55,y+2.596,0xfffbf1,5,t)
 }
 const counter=plan(784,355),ch=h(counter)
 o.box(counter,3.68,.776,ch-.238,ch+1.018,0xe5e5e3,0,1.24,true)
 for(const dx of [-.925,.874]){
  const r=step(counter,dx,.22,1.24)
  o.box(r,.31,.274,ch+1.018,ch+1.079,0x6b6a64,0,1.24)
  o.box(r,.446,.063,ch+1.08,ch+1.372,0x2b2a28,3,1.24)
 }
 const s=plan(747,297),v=h(s)
 o.box(s,1.8,.6,v-.22,v+2.2,cream,5,.82,true)
 for(let j=0;j<9;j++){
  const q=step(s,(j%3-1)*.52,.37,.82),b=v+.31+Math.floor(j/3)*.56
  o.box(q,.446,.25,b,b+.03,iron,3,.82)
  o.cyl(q,.091,b+.03,b+.36,0x65977e,0,8)
 }
}
function leaf(o,p,y,c,r,a){
 const q=step(p,r,0,a),m=step(p,r*.49,r*.21,a),n=step(p,r*.49,-r*.19,a)
 o.face([at(p,y),at(m,y+r*.52),at(q,y+r*.32),at(n,y+r*.36)],c,2)
}
function pot(o,p,y,r){
 o.block(p,p,r*.82)
 o.turn(p,[[y,.55*r],[y+.94*r,.81*r],[y+r,.83*r]],0x484740,2,10)
 o.cyl(p,r*.74,y+1.001*r,y+1.026*r,0x28251b,0,9)
 for(let j=0;j<5;j++){
  const a=2.4*j,q=step(p,r*(.46+o.random()*.76),0,a),v=y+r*(2.5+o.random()*2.97)
  o.rod(at(p,y+r*.95),at(q,v),.015,0x665031,2,4)
  for(let i=0;i<22;i++){
   const s=.47+.54*o.random(),m=lerp(p,q,s),b=(y+r)*(1-s)+v*s
   leaf(o,m,b,[0x416331,0x749049,0x859944,0x37552f][i%4],r*(.24+.48*o.random()),i*2.4)
  }
 }
}
function signs(o){
 // 一般入口の低い木壁。原面3656・3658の外側に印字を載せる。
 {
  const f=(x,d)=>step([343.858,100.437],x,d,.675)
  o.print(f(-.426,.012),f(.426,.012),.559,1.183,1799,1666,240,315)
  for(const x of [-.54,.57]){
   o.rod(at(f(x,.005),2.039),at(f(x,.252),2.11),.019,iron)
   o.rod(at(f(x,.252),2.11),at(f(x,.21),1.988),.055,black)
  }
  for(let i=0;i<95;i++){
   const p=f(-1.21+2.62*o.random(),.072+o.random()*.44)
   const y=.088+o.random()*.053
   o.turn(p,[[y-.069,.073],[y,.128],[y+.112,.05]],i%3?0x837f78:0x6b6867,2,5)
  }
 }

 // 一般入口の進行右手に縦型3面。会期映像 783、785.5、789、792、795、799 秒。
 for(const u of [158.98,162.98,166.98]){
  const p=polar(48.72,u),a=(u+194)*rad,y=.045+.776*Math.max(0,(u-165)/25)
  const q=(x,z)=>step(p,x,z,a)
  o.box(p,.872,.267,y,y+1.928,0x323033,0,a,true)
  o.box(q(0,.142),.657,.035,y+.717,y+1.823,0x1e1d23,3,a)
  o.print(q(-.305,.164),q(.305,.164),y+.734,1.076,6,1034,328,620)
  o.box(p,.818,.577,y+.009,y+.049,0x242425,3,a)
 }
 const plant=polar(38.82,-5.4),d=84.6*rad
 o.box(plant,2.56,.093,2.066,5.647,0xc28c63,1,d,true)
 o.print(step(plant,1.1,-.055,d),step(plant,-1.1,-.055,d),2.838,1.35,1792,0,256,178)
 // 入口の向きは平面図の各開口。表示のうち距離が読めたのは設計写真の一面。
 for(const a of [0,141,253]){
  const p=polar(38.86,a+6.3),d=(a+96.3)*rad
  o.box(p,3.18,.102,2.08,4.876,0xbd8a60,1,d,true)
  if(a===253)o.print(step(p,1.05,-.058,d),step(p,-1.05,-.058,d),2.73,1.65,0,0,640,512)
  for(let i=0;i<2;i++)pot(o,polar(39.5+i*.22,a+8.6+i),2.085,.48-i*.1)
  o.box(polar(39.47,a+11.6),2.78,.59,2.085,2.516,0xce9e6b,1,d,true)
 }
 for(const [p,y,r]of [[polar(53.26,229.6),.823,.49],[polar(53.27,228.26),.823,.37],[polar(53.24,230.6),.823,.43],[polar(49.66,224.76),.80,.39],[polar(49.59,225.82),.8,.44],[[350.2,104.81],.063,.55],[[351.45,105.82],.062,.48]])pot(o,p,y,r)
}
export function japanExhibits(o,data){
 for(let i=0;i<3;i++){o.section(3+i);entry(o,data.hourglasses[i])}
 o.section(3);plant(o)
 for(let k=0;k<data.plant.length;k++){
  const [x,z,w]=data.plant[k],p=plan(x,z),y=h(p)
  o.box(p,w,w,y-.28,y+.13,black,0,0,true)
  o.box(p,w,w,y+.13,y+.91,glass,9)
  o.box(p,w,.025,y+.907,y+.923,iron,3)
  for(let j=0;j<16;j++){
   const q=polar((.08+.016*j)*w,j*24,p)
   o.cyl(q,.037,y+.134,y+.158,[0x5fc1db,0xd6b156,0xce5950,0x8677ac][k],5,5)
  }
 }
 o.section(4);farm(o,data)
 o.section(5);factory(o,data)
 o.section(6);signs(o)
}
