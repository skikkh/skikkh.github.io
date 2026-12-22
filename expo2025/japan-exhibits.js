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
 // 下端が光るガラスの手摺と、左右に回り込む投影の暗い縁。
 o.cyl(p,3.37,9.43,9.57,0x110f1e,0,48)
 o.turn(p,[[9.35,3.02],[9.41,3.42],[9.56,3.57]],0x15131e,0,48,false)
 // 吹抜け上端は軒の手前で絞る。外側へ伸ばすと回廊の上に露出する。
 o.turn(p,[[6.402,6.28],[7.55,5.19],[9.58,3.57]],0x17151e,26,48,false)
 o.cyl(p,3.589,9.58,9.615,0x13111a,26,48)
 const rings=[[0,3],[.185,2.39],[.61,1.72],[1.139,1.16],[1.96,.717],[2.86,.368],[3.8,.161],[4.5,.061]]
 const shape=rings.concat(rings.slice(0,-1).reverse().map(([d,r])=>[9-d,r]))
 o.turn(p,shape.map(([d,r])=>[d+y+.19,r]),0x7585ee,8,36)
 o.block(p,p,3.13)
 for(let i=0;i<36;i++){
  const u=i*10,l=polar(3.39,u,p),m=polar(3.39,u+10,p)
  const Y=h(l),Z=h(m)
  o.face([at(l,Y-.18),at(m,Z-.18),at(m,Z+1.04),at(l,Y+1.04)],glass,9)
  o.rod(at(l,Y+1.04),at(m,Z+1.04),.018,iron,3,7)
  o.rod(at(l,Y+.057),at(m,Z+.057),.056,black,0,6)
  o.rod(at(l,Y+.024),at(m,Z+.024),.017,0xffecd0,5,5)
  if(i%3===0)o.rod(at(l,Y+.038),at(l,Y+1.03),.008,iron,3,4)
  o.face([at(l,Y),at(m,Z),at(m,.142),at(l,.142)],black)
  const rel=(u+360-a)%360
  if(rel>324||rel<32){
   const b=polar(4.25,u,p),c=polar(4.25,u+10,p)
   o.panel(b,c,.15,10.53,0x201f27)
   o.block(b,c,.028)
  }
 }
 // 砂時計の両端は下がり壁で囲う。1階床から上部までの背面だけを延長する。
 const low=x===827?58:64,high=x===827?89:78
 for(const sign of [-1,1]){
  for(let u=low;u<high;u+=5){
   const b=polar(4.21,a+sign*u,p),c=polar(4.21,a+sign*Math.min(u+5,high),p)
   o.panel(b,c,.14,9.62,0x17161e)
   o.block(b,c,.022)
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
   o.cyl(p,.82,.069,top,0x704525,24,12)
   o.cyl(p,.866,top,top+.086,0x9b7c55,3,12)
   o.cyl(p,.734,top+.088,top+.095,0x573a21,0,12)
   o.turn(p,[[.097,.827],[.166,.827]],0xaaa18f,3,12,false)
   for(let j=0;j<6;j++)o.cyl(polar(.79,j*60,p),.033,top+.086,top+.136,0xcdaf78,3,4)
  }
 }
 for(let i=0,j=0;i<700&&j<5000;j++){
  const r=15.12+o.random()*19.1,a=84.6+o.random()*44.2
  if(!under(r,a)||!under(r-.28,a-.8)||!under(r+.28,a+.8))continue
  const p=polar(r,a),top=1.97+.517*Math.sin(.466*r+.22*a)+.24*o.random()
  const span=.117+.137*o.random()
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
 // 日本デザインセンターの正面写真。奥の木壁と5基の間に手摺と印字した透明面が続く。
 for(let i=0;i<19;i++){
  const a=26.53+i*1.38
  const p=polar(26.26,a),q=polar(26.26,a+1.38)
  o.panel(p,q,2.75,8.746,i%3?0xb88359:0x9e6947,1,i*.762)
  o.block(p,q,.059)
  const g=polar(24.68,a),f=polar(24.68,a+1.38),base=h(g)
  o.panel(g,f,base,base+1.592,0x688484,9)
  o.bar(g,f,.037,base+.007,base+.085,0x292929,3)
  o.rod(at(g,base+1.04),at(f,base+1.04),.017,0x88958f,3,6)
  if(i%2===0){
   o.rod(at(g,base+.023),at(g,base+1.59),.006,0x647070,3,4)
   o.rod(at(g,base+.976),at(polar(24.626,a),base+1.04),.013,iron,3,5)
  }
  o.block(g,f,.022)
 }
 const level=h(polar(24.68,33))
 const ink=(a,w,y,height,x,z,W,H)=>{
  const d=w*.5/(rad*24.659)
  o.plantPrint(polar(24.659,a-d),polar(24.659,a+d),level+y,height,x,z,W,H)
 }
 ink(32.14,1.049,.113,.755,533,8,449,370)
 ink(38.20,1.074,.298,.492,1012,12,518,228)
 ink(35.21,1.823,1.176,.286,523,397,1006,155)
 // 発光する縦の画面。拡大図と注記は正面記録の一場面に限る。
 const display=polar(25.4,28.7),caseBase=h(display),t0=118.7*rad
 const front=(x,z)=>step(display,x,z,t0)
 o.box(display,1.413,.536,caseBase-.21,caseBase+3.118,0x686467,22,t0,true)
 o.box(front(0,.272),1.134,.031,caseBase+.552,caseBase+2.82,0x10131e,0,t0)
 o.plantPrint(front(-.558,.289),front(.558,.289),caseBase+.604,2.008,2,2,506,913)
 const down=polar(26.192,28.71)
 o.rod(at(down,level-.15),at(down,caseBase+3.195),.071,iron,3,8)
 o.rod(at(down,caseBase+3.195),at(polar(26.192,33),caseBase+3.195),.071,iron,3,8)
 // 天端3.28 m。アクリル15 mm。250 Lから見積もった水の内寸は625×318×1258 mm。
 for(let i=0;i<5;i++){
  const a=33+4.36*i,s=polar(25.49,a),b=h(s),r=(a+90)*rad
  const pt=(x,z)=>step(s,x,z,r)
  o.box(s,.712,.557,b-.26,b+1.032,0x313136,22,r,true)
  o.box(pt(0,-.151),.699,.144,b+1.03,b+2.338,0x10131a,0,r)
  o.box(pt(0,.053),.705,.615,b+2.317,b+2.649,0x6f6969,22,r)
  for(const side of [-1,1]){
   o.box(pt(side*.343,-.039),.024,.226,b+1.027,b+2.322,0x25252a,22,r)
   o.box(pt(side*.317,.166),.015,.348,b+1.029,b+2.317,0xbadbd9,9,r)
  }
  const tank=pt(0,.166)
  o.box(tank,.655,.348,b+1.029,b+2.317,glass,9,r)
  o.box(pt(0,-.022),.652,.021,b+1.029,b+2.317,0x496266,20,r)
  o.box(tank,.625,.318,b+1.03,b+1.045,0xdbfafd,5,r)
  o.box(pt(0,.151),.314,.276,b+1.589,b+1.604,0x44454a,3,r)
  o.box(pt(0,.018),.095,.076,b+1.523,b+1.594,0x202429,3,r)
  const bend=pt(0,.04),elbow=pt(0,-.112)
  o.rod(at(bend,b+2.636),at(bend,b+3.048),.071,iron,3,10)
  let prev=at(bend,b+3.048)
  for(let k=1;k<=6;k++){
   const w=k*Math.PI/12
   const joint=at(step(elbow,0,.152*Math.cos(w),r),b+3.048+.152*Math.sin(w))
   o.rod(prev,joint,.071,0x737174,3,8)
   prev=joint
  }
  o.rod(prev,at(pt(0,-.702),b+3.2),.071,iron,3,8)
  for(const v of [2.658,2.766,2.988])o.cyl(bend,.081,b+v,b+v+.021,0x525052,3,10)
  if(i>0)o.rod(at(polar(26.192,a-4.36),b+3.2),at(polar(26.192,a),b+3.2),.073,0x828284,3,10)
  o.cyl(polar(26.192,a),.09,b+3.13,b+3.28,0x828284,3,9)
  // 器自体の外形は5点とも直径23 cm、高さ13 cm。表面から桜の模様が現れる。
  const low=b+1.604
  const rim=[[0,.036],[.008,.037],[.016,.042],[.038,.069],[.061,.087],[.091,.102],[.126,.112],[.13,.115],[.13,.112],[.091,.099],[.056,.081],[.024,.043],[.018,.019]]
  o.turn(tank,rim.map(([z,r])=>[low+z,r]),0xf5f4ec,30,22,false)
  for(const x of [-.32,.32])o.rod(at(pt(x,.34),b+1.03),at(pt(x,.34),b+2.317),.005,0xabb8b9,3,4)
  // 溶け残った白い小片が展示台に落ちた場面。
  for(let j=0;j<(4-i)*4;j++){
   const q=polar(.085+.048*o.random(),23*j,tank)
   o.cyl(q,.009*o.random(),b+1.604,b+1.607,0xe0f0f4,0,4)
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
 o.box(step(g,0,-.856,.43),.42,3.49,b-.62,b+4.12,0x27411d,0,.43,true)
 for(let i=0;i<122;i++){
  const s=step(g,-.26,o.random()*3.36-2.5,.43),a=b+o.random()*3.81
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
// 流路178本の中心線。高さは会場の床から測る。緩いU字と投影が交差する二列を作る。
function photoTubes(o,local,L,height,endGap=2.429973106){
 const ceiling=x=>Math.min(8.33,height(x)+5.88)
 const hood=x=>len(local(x,0),C)>28.22?6.21:ceiling(x)
 function cord(n,f,i){
  const color=[0x819a51,0x769453,0x8ea658,0x9eb45b,0x597445,0x779041][i%6]
  let prev=f(0)
  for(let j=0;j<=n;j++){
   const p=f(j/n)
   if(j>0)o.rod(prev,p,.0134,color,18,3)
   if(j===0||j===n){
    const xz=[p[0],p[2]]
    const top=len(xz,C)>29.32?6.27:8.36
    if(top>p[1]+.012)o.rod(p,at(xz,top),.0026,0x333632,0,3)
   }
   prev=p
  }
 }
 for(const sign of [-1,1])for(let bank=0;bank<2;bank++){
  for(let k=0;k<32;k++){
   const u=k/31,w=(k%8)/7,tier=Math.floor(k/8),phase=sign*2.44+bank*.64+tier*2.2
   const mid=(bank?[11.76,13.23,10.93,13.31]:[4.52,6.72,7.99,4.03])[tier]
   cord(18,t=>{
    const center=mid+(.98*w-.49)*Math.cos(phase)+.119*sign
    const x=center+(t-.5)*(L*.5-endGap)+.16*Math.sin(phase+u+t*4.31)
    const c=4*t*(1-t)
    const z=sign*(1.388+.19*Math.sin(t*5.3+phase)+.19*(w-.5)+.045*Math.cos(u*4.75))
    const bottom=.085+.41*u+.45*tier+.232*w+.19*Math.cos(phase+.74*u)
    const y=Math.min(hood(x)-.12,height(x)+3.13+.95*u+.43*Math.cos(phase+2.7*t+.71*u))
    return at(local(x,z),y*(1-c)+(height(x)+Math.max(.091,bottom))*c)
   },k+bank)
  }
 }
 for(let k=0;k<50;k++){
  const u=(k%10)/9,bundle=Math.floor(k/10),ph=bundle*1.242
  cord(16,t=>{
   const x=.36+bundle*2.246+u*1.86+t*5.42
   const z=(bundle%2?1:-1)*(1.723-3.446*t)+.096*Math.sin(6.283*t)
   const ceilingY=hood(x)-.07
   const target=height(x)+2.58+.81*(.5+.5*Math.cos(u*3.44+ph))+.22*Math.sin(6*t+u)
   const y=ceilingY*(1-4*t*(1-t))+target*4*t*(1-t)
   return at(local(x,z),Math.min(ceilingY,Math.max(y,height(x)+2.39)))
  },k)
 }
}
function farm(o,data){
 // 円卓の両脇。壁と同一面になっていた縦木に、押縁と鋼の小口を加える。
 for(let i=0;i<16;i++){
  const u=191.9+i*1.44
  o.bar(polar(34.79,u),polar(34.51,u+.534),.125,1.986,6.59,i%3?0xb08050:0xc39163,1)
  o.bar(polar(34.546,u+.481),polar(34.493,u+.556),.097,1.974,6.58,0x393537,3)
 }
 const b=polar(33.47,185.58),y=h(b)
 o.box(b,1.57,6.04,y-.39,y+.76,black,0,.09,true)
 o.box(b,1.55,5.99,y+.76,y+.8,0xedffdf,5,.09)
 for(let i=0;i<24;i++){
  const p=step(b,(i%3-1)*.432,(Math.floor(i/3)-3.5)*.684,.09)
  o.turn(p,[[y+.8,.142],[y+1.98,.142],[y+2.097,.084],[y+2.11,.038]],0x6abd36,0,9)
  o.cyl(p,.032,y+2.1,y+2.2,iron,3,6)
  o.box(p,.142,.042,y+2.17,y+2.22,black,3)
 }
 // 政府出展報告の円卓奥。ガラス越しに見える台の手前の縁と緑の列。
 // 台の背後に十分な通路を残し、角を通行帯へ出さない。
 const end=plan(402,278),axis=bearing(end,plan(502,352))
 const rear=(x,z)=>step(end,x,z,axis)
 o.panel(rear(.001,.097),rear(5.24,.097),1.971,6.618,0x201e25,0)
 o.panel(rear(3.02,.098),rear(5.24,.098),6.618,8.763,0x201e25,0)
 o.panel(rear(.006,.108),rear(5.238,.108),2.213,6.446,0x45525b,9)
 for(let i=0;i<4;i++){
  const a=.06+i*1.227,b=a+1.223,base=h(rear(b,.32))
  o.bar(rear(a,.277),rear(b,.277),.339,2.011,base+.593,0x242329,0,true)
  o.bar(rear(a,.285),rear(b,.285),.359,base+.593,base+.619,0x526263,3)
  o.panel(rear(a,.446),rear(b,.446),base+.619,base+1.192,glass,9)
  o.bar(rear(a,.441),rear(b,.441),.014,base+1.192,base+1.209,0x788482,3)
  if(i!==1)continue
  o.bar(rear(a+.051,.262),rear(b-.063,.262),.222,base+.621,base+.634,0xe8ffdb,5)
  for(let j=0;j<7;j++){
   const q=rear(a+.133+j*.156,.256)
   o.turn(q,[[base+.636,.067],[base+1.051,.067],[base+1.097,.031]],0x8dc855,0,8)
   o.cyl(q,.024,base+1.097,base+1.127,iron,3,6)
  }
 }
 // 光る円形展示台。来場記11の46〜49で比較対象の1個と樹脂の模型群を識別。
 for(const [slot,[x,z]]of data.farm.entries()){
  // 手前左CO₂・右Water、奥左Oil・右Protein。図面の4座標は奥左から行順。
  const j=[2,1,0,3][slot]
  // 2階平面で読み取った角度を保持し、現行の3-46内壁から卓の縁を離す。
  const p=polar(j%2?30.01:33.23,bearing(C,plan(x,z))/rad),v=h(p),n=[14,36,14,50][j]
  o.block(p,p,1)
  o.turn(p,[[v-.26,.83],[v+.082,.83],[v+.14,1],[v+.75,1],[v+.78,.994]],0x737780,23,40)
  o.turn(p,[[v+.75,1.001],[v+.76,1.001]],0x959398,3,40,false)
  o.cyl(p,.876,v+.052,v+.124,0xfff9d9,5,22)
  o.cyl(p,.996,v+.781,v+.79,0x969598,22,40)
  o.cyl(p,.821,v+.79,v+.794,0xfff9ed,5,42)
  o.cyl(p,.791,v+.794,v+.796,0xf9f5eb,5,42)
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
 for(let i=0;i<12;i++){
  const p=lerp(plan(392,391),plan(418,315),(i+.46)/12),t=1.9004
  const q=step(p,0,.181,t)
  if(i<4||i>7){
   o.bar(q,step(p,.13,.33,t),.115,2.43,8.61,0xab764b,1)
   o.bar(step(p,.153,.327,t),step(p,.187,.343,t),.041,2.43,8.61,0x493c38,3)
  }
 }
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
  o.bar(p,q,.085,1.96,8.56,0x101511,19,true)
  for(let i=0;i<16;i++){
   const x=L*i/16,X=L*(i+1)/16
   const l=local(x,sign*1.014),r=local(X,sign*1.014)
   const top=t=>height(t)+.928
   o.rod(at(l,top(x)),at(r,top(X)),.023,0x1f261f)
   o.block(l,r,.032)
   if(i%4===0)o.cyl(l,.033,height(x),top(x),0x20231e,3,5)
  }
 }
 photoTubes(o,local,L,height)
 // 写真1533秒の明るい壁は床まで連続し、手前の通路から横に回れる。
 // 手摺の延長上にあった袖を外し、案内位置から配布側へ曲がる通路を確保。
 o.panel(local(L+1.294,-1.87),local(L+1.294,1.88),1.89,8.58,0xb9eb84,16)
 o.block(local(L+1.294,-1.87),local(L+1.294,1.88),.035)
 o.bar(local(0,0),local(L+1.3,0),3.78,8.379,8.46,0x12191d,19)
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
  o.plantPrint(headline(labelX-.113,.451),headline(labelX+.113,.451),v+.658,.074,769,628,223,93)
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
 // PDF 65枚目、来場0-40・41、1-27・28にある2台、球の敷かれた台、積層体、格納棚。
 // 製作工程や運転周期は実時間を確認できないため、ヘッドは一場面の姿勢に固定。
 const along=297.35*rad,anchor=polar(31.25,297.35)
 const part=(x,z)=>step(anchor,x,z,along)
 const stool=(p,b,h,d,n=10)=>{
  const profile=[[0,.94],[.057,1],[.36,.69],[.64,.674],[.95,.91],[1,.91]]
  o.turn(p,profile.map(([t,r])=>[b+t*h,d*r]),0xad8558,24,n)
  o.cyl(p,d*.924,b+h,b+h+.012,0xbdb087,3,n)
  o.cyl(p,d*.737,b+h+.012,b+h+.014,0x4e4434,0,n)
 }
 function unit(p,a,h){
  o.box(p,.93,.95,.195,.299,0x777879,3,a)
  o.box(p,.77,.845,.297,.535,0xe6e3dc,22,a)
  o.cyl(p,.344,.532,.586,iron,3)
  o.cyl(p,.302,.586,.636,cream,22)
  for(let i=0;i<8;i++)o.cyl(polar(.318,45*i,p),.021,.581,.612,0x454349,3,5)
  const q=step(p,-.3,0,a),r=step(p,.943,0,a)
  const joint=(s,H,w)=>{
   const l=x=>at(step(s,0,x,a),H)
   o.rod(l(-w),l(w),w,0xf6f4eb,22,10)
   for(const side of [-1,1]){
    o.rod(l(side*w),l(side*(w+.014)),w*.718,0xc0bbae,3,10)
    o.rod(l(side*(w+.014)),l(side*(w+.018)),w*.475,0xcacccd,22,8)
    for(let j=0;j<6;j++){
     const m=j*rad*60,x=w*.63*Math.cos(m),y=w*.63*Math.sin(m)
     const atPin=d=>at(step(s,x,side*d,a),H+y)
     o.rod(atPin(w+.013),atPin(w+.028),.009,0x232428,3,4)
    }
   }
  }
  for(const [l,u,z,J,K]of [[p,q,.207,.734,h],[q,r,.127,h,h-.087]]){
   const x=at(l,J),y=at(u,K)
   o.rod(x,y,z,0xf1eee6,22,10)
   const interp=t=>x.map((v,k)=>v+(y[k]-v)*t)
   o.rod(interp(.14),interp(.59),z*1.07,0xfbf7f1,22,8)
   o.rod(interp(.12),interp(.143),z*1.071,0xb9b5ad,3,8)
   o.rod(interp(.585),interp(.605),z*1.066,0xdedcd3,3,8)
  }
  joint(p,.763,.245);joint(q,h,.187);joint(r,h-.071,.148)
  o.cyl(r,.109,h-.472,h-.105,cream,22,10)
  o.cyl(r,.14,h-.486,h-.408,iron,3,10)
  o.box(r,.232,.246,h-.692,h-.491,0xf2efe4,22,a)
  o.cyl(r,.048,h-.767,h-.691,0x272831,3,8)
  for(let j=0;j<3;j++){
   const cord=(x,y,d)=>at(step(p,x,-d-j*.021,a),y+.004*j)
   const seq=[cord(.084,.515,.354),cord(-.27,.772,.321),cord(-.534,h-.172,.246),cord(-.48,h+.212,.228),
    cord(-.303,h+.28,.183),cord(.321,h+.176,.141),cord(.821,h+.141,.105),cord(.952,h+.065,.09),cord(1.018,h-.439,.117)]
   for(let k=1;k<seq.length;k++)o.rod(seq[k-1],seq[k],.0134,j===0?0x2f3547:0x191719,0,4)
  }
  stool(r,h-1.317,.537,.213,14)
 }
 unit(part(-.654,-.944),along+.896,2.155)
 unit(part(.844,.891),along-2.476,1.87)
 for(const [x,z]of [[-.71,.631],[.843,-.623]]){
  const center=part(x,z)
  o.box(center,.816,.831,.192,.202,0x27272c,0,along)
  for(let j=0;j<8;j++)for(let n=0;n<8;n++){
   const p=step(center,(n-3.5)*.097,(j-3.5)*.097,along)
   o.turn(p,[[.205,.037],[.214,.046],[.248,.023]],n%3?0x98999a:0x7b7d80,3,5,false)
  }
  const p=at(step(center,-.25,.016,along),.396),q=at(step(center,.25,.016,along),.396)
  o.rod(p,q,.149,0xa27e4e,24,14)
 }
 // 奥の角パイプ棚。仕切りごとに中空の成形品が並ぶ。
 const far=polar(31.39,288)
 for(let j=0;j<=5;j++){
  o.box(far,3.64,.662,.203+.635*j,.229+.635*j,0xa7aba7,3,288*rad)
  for(const side of [-1,1])o.box(step(far,.719*(j-2.5),.293*side,288*rad),.032,.032,.193,3.431,0x989998,3,288*rad)
  if(j===5)continue
  for(let i=0;i<5;i++)stool(step(far,(i-2)*.719,0,288*rad),.229+.635*j,.553,.205,8)
 }
 // 外周壁沿いの押出機、供給機、操作盤、台車。操作面を歩廊の側へ向ける。
 for(const [d,w] of [[292.23,1.83],[302.6,2.27],[307.62,1.84]]){
  const p=polar(33.71,d),a=(d+90)*rad,loc=(x,z)=>step(p,x,z,a)
  o.box(p,w,.823,.19,1.13,0xdbdadc,22,a)
  o.box(p,w+.053,.867,1.129,1.18,0x828183,3,a)
  o.box(loc(w*.23,-.257),w*.38,.365,1.18,1.56,0xe5e2db,22,a)
  o.box(loc(w*.23,-.065),.314,.027,1.235,1.49,0x191c1d,3,a)
  o.box(loc(w*.23,-.047),.262,.009,1.27,1.464,0x628297,22,a)
  for(const dx of [-.302,-.135,.035]){
   o.cyl(loc(w*dx,.165),.089,1.18,1.835,0x82827a,3,8)
   o.cyl(loc(w*dx,.165),.101,1.634,1.848,0xc69871,24,9)
  }
  o.box(loc(0,.412),w-.027,.012,.251,.299,0x1d1e1f,0,a)
 }
 for(const [u,r]of [[303,31.43],[306.74,32.21],[309.37,31.14]]){
  const t=polar(r,u),a=u*rad
  o.box(t,.832,.719,.24,.346,iron,3,a)
  o.box(t,.782,.629,.347,.78,0xb19069,1,a)
  o.box(t,.85,.742,.778,.822,0xb6c5b2,22,a)
  for(const x of [-.34,.34])for(const z of [-.3,.3])o.cyl(step(t,x,z,a),.051,.192,.244,black,0,6)
 }
 for(let a=288;a<320;a+=5){
  const p=polar(29.18,a)
  o.turn(p,[[.201,.15],[.36,.102],[.62,.147],[.65,.15]],0xcccbba,0,12)
 }
 // 記録65-0の二股と細長い台。角度は曲がった外周から読み取った近似。
 for(const [u,fork]of [[314.1,true],[318.71,false]]){
  const p=polar(31.94,u),a=u*rad
  const border=[]
  for(let i=0;i<48;i++){
   const t=i*Math.PI/24,radius=fork?.866+.287*Math.cos(t*3):1.
   border.push(step(p,Math.cos(t)*radius*(fork?1.24:1.35),Math.sin(t)*radius*(fork?.976:.381),a))
  }
  for(let i=0;i<48;i++){
   const l=border[i],r=border[(i+1)%48]
   o.face([at(p,.569),at(l,.569),at(r,.569)],0x7dc84e,22)
   o.panel(l,r,.55,.575,0xb8c8ac,22)
   o.panel(l,r,.196,.55,0x757e70,22)
  }
 }
 // ギャラリー6台。ガラスケース、底板、棚、灯具を別に持たせる。
 for(const [i,[x,z,d]]of data.factory.entries()){
  const p=plan(x,z),a=d*rad,v=h(p),w=i>3?3.28:2.57,high=i%2?2.194:2.38
  o.box(p,w,.97,v-.33,v+.36,0x171619,0,a,true)
  // 竣工時の張り出す天板、手前の額縁、接地部の細い台輪。
  for(const s of [-1,1]){
   o.box(step(p,s*(w*.5-.088),-.408,a),.051,.041,v+.21,v+high,0x191b1e,3,a)
   o.box(step(p,s*(w*.5+.008),0,a),.02,1.04,v+.19,v+.244,0x151618,3,a)
  }
  o.box(step(p,0,.063,a),w+.375,1.311,v+high+.104,v+high+.142,0x141516,22,a)
  o.box(step(p,0,.45,a),w+.118,.103,v+high+.139,v+high+.164,0x35363a,22,a)
  o.box(step(p,0,.501,a),w-.128,.014,v+.051,v+.076,0xf5ecdb,5,a)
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
  // 108口それぞれの直下だけに水滴を通す。開始時刻と位相は映像の近似。
  const l=step(q,0,-.004,-.47),r=step(q,0,.004,-.47)
  o.face([at(l,y+.722),at(r,y+.722),at(r,7.424),at(l,7.424)],0xd2d2d7,25,j)
 }
 // Factory-05。館内売場は白い陳列棚と会計台、協賛展示はケースの中。
 for(const a of [334,338.2,342.4,346.6]){
  const p=polar(33.69,a),y=h(p),t=(a+90)*rad
  o.box(p,2.39,.474,y-.31,y+.33,cream,0,t,true)
  o.panel(polar(34.114,a-2.12),polar(34.114,a+2.12),2.095,5.974,0xfffef9,0)
  o.box(step(p,0,-.31,t),2.498,.542,y+2.596,y+2.841,0xfffdf2,0,t)
  o.box(step(p,0,-.184,t),2.39,.076,y+.33,y+2.55,0xe2e1dc,0,t)
  for(const x of [-1.18,0,1.18])o.box(step(p,x,0,t),.027,.426,y+.32,y+2.57,0xe6e8e9,3,t)
  for(let j=0;j<5;j++){
   const b=y+.33+j*.441
   o.box(p,2.36,.42,b,b+.022,0xdedbd6,3,t)
   for(let k=0;k<8;k++){
    const q=step(p,(k-3.5)*.293,.052,t)
    const col=[0x719459,0xbda993,0x735e48,0xb8b9ae,0xc47069,0x293441,0xe2d7c5,0x56626a][(j+k+3*Math.floor(a))%8]
    if(j===4){
     const base=b+.027
     o.turn(q,[[base,.079],[base+.162,.067],[base+.197,.052]],col,0,8)
     for(const sign of [-1,1])o.rod(at(step(q,.043*sign,0,t),base+.191),at(step(q,.034*sign,0,t),base+.263),.007,0xcaaf8a,0,3)
     o.rod(at(step(q,-.034,0,t),base+.263),at(step(q,.034,0,t),base+.263),.007,0xcaaf8a,0,3)
    }else{
     const top=b+.253+o.random()*.072
     const twist=t+.193*Math.sin(29*j+11*k)
     o.box(q,.19,.069,b+.044,top,col,0,twist)
     const left=step(q,-.107,.039,twist),right=step(q,.107,.039,twist)
     o.panel(left,right,b+.03,top+.042,0xb9c9cb,9)
     o.panel(left,right,top+.042,top+.051,0xcdccc5,3)
     if(k%3===j%3)o.print(step(q,-.053,.044,twist),step(q,.053,.044,twist),b+.123,.106,1808,1669,222,220)
     o.rod(at(step(q,0,.084,t),top+.062),at(step(q,0,-.17,t),top+.071),.0044,iron,3,3)
    }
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
  // 低い面を広く見せ、角張った暗灰色の割栗石で板端を包む。
  o.face([f(-1.6,.01),f(1.31,.01),f(1.323,.84),f(-1.66,.97)].map(q=>at(q,.049)),0x625e57,27)
  const colors=[0x696766,0x878681,0x777a78,0x444646,0xa5a297,0xc1bbae,0x555451,0x63686b,0x808580]
  for(let j=0;j<10;j++)for(let i=0;i<30;i++){
   const x=-1.57+2.893*(i+.83*o.random())/30
   const p=f(x,.037+(.92-.11*i/30)*(j+.94*o.random())/10)
   const sz=.051+.057*o.random()
   o.rock(p,.043+.017*Math.sin(j*.69+i*1.18),sz,colors[(i*7+j*5+j*i)%9])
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
