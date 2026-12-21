// 公式ショップの屋外棟。既設の架台、階段、引戸枠は plazaShop と共用する。
import {plazaShop} from './japan-plaza-shop.js'
import {at,step} from './japan-parts.js'
const a=.252,origin=[333.101,106.993]
const doors=[5.5635,1.6285],blackStore=0x1b1d24,ironStore=0x41434b
function inStore(x,z){
 const dx=x-origin[0],dz=z-origin[1],u=dx*Math.cos(a)+dz*Math.sin(a),t=dz*Math.cos(a)-dx*Math.sin(a)
 if(u>7.18&&u<15.2){
  for(const [l,r] of [[7.52,-1.298],[7.593,-.35],[14.67,-1.016]])if((u-l)**2+(t-r)**2<.183)return false
  const f=u-7.91,g=t-.29
  if(f<-.136||f>6.745||g< -1.818||g>4.62)return
  const d=Math.min(Math.abs(f-3.196),Math.abs(f-5.241))
  if(Math.abs(f-4.228)<.35&&Math.abs(g+1.19)<.43)return false
  if(g<-.734){
   if(d>.77)return f>-.09&&f<1.985&&g> -1.014?false:undefined
   if(d>.423)return false
   return .148*Math.max(0,Math.floor((g+1.702)/.242)+1)
  }
  if(g<.244&&d>(g<-.14?.42:.26))return false
  if(f<.354||f>6.226||g>3.48)return false
  if(f<1.56&&g>1.294&&g<2.439)return false
  return .74
 }
 if(u>2.32&&u<4.572&&t> -1.54&&t<-.766)return false
 if(u<-.12||u>7.18||t< -2.025||t>5.34)return
 const d=Math.min(...doors.map(m=>Math.abs(m-u)))
 if(t<-.734){
  if(d>.87)return
  if(d>.53)return false
  return .88*Math.max(0,Math.floor((t+1.929)/.242)+1)/6
 }
 if(t<.34&&d>(t<-.16?.54:.418))return false
 if(u<.81||u>6.24||t>4.41)return false
 if(u<1.97&&t>2.14&&t<3.45)return false
 return .883
}
export function japanStore(o){
 const q=(u,t)=>step(origin,u,t,a)
 o.section(6)
 {
  function quad(a,b,c,d,col,k){o.face([a,b,c,d],col,k===15?15:2)}
  function face(f,l,r,b,t,v,c,k){
   if(v===.094)return
   quad(f(l,b,v),f(r,b,v),f(r,t,v),f(l,t,v),c,k)
  }
  function block(f,l,r,b,t,d,D,c){
   // 開扉時。元の閉じた位置にある中央の召合せと把手だけを外す。
   if(doors.some(u=>Math.abs((l+r)*.5-u)<.101)&&b>.86&&b<2.5&&t<2.9&&D<=.11&&d>=-.04&&r-l<.1)return
   face(f,l,r,b,t,D,c);face(f,l,r,b,t,d,c)
   for(const v of [b,t])quad(f(l,v,d),f(r,v,d),f(r,v,D),f(l,v,D),c)
   for(const x of [l,r])quad(f(x,b,d),f(x,b,D),f(x,t,D),f(x,t,d),c)
  }
  plazaShop({quad,face,block,strut:(p,q,r,c)=>o.rod(p,q,r,c,3,5)})
 }
 // 8月掲載の点灯写真にある2面の扉と白い棚。文字面は入口左、出口右。
 for(const [u,l,r]of [[5.563,4.72,6.407],[1.628,.775,2.482]]){
  for(const [x,k]of [[l,1],[r,-1]]){
   const e=x+.19*k
   o.panel(q(x,.094),q(e,.094),.903,2.876,0x97a8af,9)
   o.box(q(e,.065),.05,.087,.906,2.861,0x1e1e21,3,a)
   o.box(q(e-.05*k,-.026),.025,.033,1.59,1.916,0x737576,3,a)
  }
  o.box(q(u,.91),1.72,.058,3.32,3.411,0xfff4d2,5,a)
  for(const k of [-1,1])o.box(q(u+k*.63,.91),.162,.208,3.211,3.341,0xfffef8,5,a)
  o.print(q(u+.82,-.024),q(u+.48,-.024),2.056,.137,660,u>4?16:142,281,111)
 }
 o.print(q(5.08,-.024),q(4.835,-.024),1.62,.083,660,280,282,95)

 o.box(q(3.52,2.603),6.805,4.924,.879,.883,0x28252a,0,a)
 o.box(q(3.52,2.603),6.805,4.924,3.424,3.456,0xedeae5,0,a)
 // 公式記録の白い連結棚。帽子、巾着、袋入りの小物と箱の陳列。品目の順は暫定。
 function rack(u,t,w,theta){
  const center=q(u,t),p=(x,z)=>step(center,x,z,theta)
  o.box(center,w,.392,.884,1.102,0xe3dfda,0,theta)
  o.box(p(0,.181),w,.038,1.1,3.189,0xefeae8,0,theta)
  for(const x of [-.5,0,.5])o.box(p(x*w,0),.031,.384,.933,3.207,0xf4f3f0,3,theta)
  for(let i=0;i<5;i++){
   const y=1.11+i*.414
   o.box(p(0,0),w,.37,y,y+.018,i<4?0xc2ceca:0xe2ebe3,9,theta)
   o.box(p(0,-.19),w,.02,y,y+.019,0xe8e4df,3,theta)
   const n=i===4?4:8
   for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*w,b=y+.022,s=p(x,-.046)
    const c=[0xede7d1,0x2b2a2c,0xc6bda4,0x5d5741,0xded4be,0xb7a77f][(i+3*j+Math.floor(j/3))%6]
    if(i===4){
     o.cyl(s,.114,b,b+.018,c,0,9)
     o.turn(s,[[b+.018,.103],[b+.095,.086],[b+.134,.034]],c,0,9)
    }else{
     const top=b+.205+.14*o.random()
     o.box(s,w/n*.74,i?.058:.176,b,top,c,0,theta)
     if(i>0){
      o.box(p(x,-.067),w/n*.86,.09,b-.002,top+.021,0xb8c3c9,9,theta)
      o.rod(at(p(x,.04),top+.063),at(p(x,-.085),top+.038),.004,0xb3b4ae,3,3)
     }
    }
   }
  }
  o.box(p(0,-.55),w*.615,.068,3.36,3.417,0xfff8e7,5,theta)
 }
 for(const u of [1.38,3.54,5.70])rack(u,4.81,2.151,a)
 for(const t of [1.31,3.46])rack(6.65,t,2.14,a-Math.PI/2)
 o.box(q(1.09,2.78),1.34,.83,.886,1.889,0xf0e9de,0,a)
 o.box(q(1.09,2.78),1.412,.857,1.889,1.932,0xecebe6,3,a)
 o.box(q(1.15,2.77),.367,.182,1.932,2.13,0x2b292c,3,a)
 // 第89枚の全景と6月の来場記。右棟は2扉の中央に店名、黒・茶・青・緑の順に4枚。
 o.print(q(4.425,-.028),q(3.297,-.028),2.527,.538,0,512,625,297)
 function stand(u,t,n){
  const base=q(u,t),p=(x,z)=>step(base,x,z,a)
  for(const s of [-1,1]){
   o.rod(at(p(.236*s,-.24),.011),at(p(.236*s,.077),1.084),.014,0x212125)
   o.rod(at(p(.236*s,.226),.011),at(p(.236*s,.077),1.084),.014,0x212125)
   o.bar(p(-.236,s*.228),p(.236,s*.228),.033,.012,.034,blackStore,3)
  }
  o.box(base,.192,.382,.014,.19,0x505154,0,a)
  o.cyl(p(0,-.061),.052,.19,.213,0xe4e5dd,0,8)
  const face=(w,h,z,col,k,uv)=>{
   const atFace=(s,u)=>at(p(s*w*.5,z-.151+.212*u),.723+(u-.5)*h)
   o.face([atFace(1,0),atFace(-1,0),atFace(-1,1),atFace(1,1)],col,k,0,false,uv)
  }
  face(.487,.708,0,blackStore,0)
  const x=n*448
  face(.456,.663,-.006,0xffffff,0,[[x,2300],[x+448,2300],[x+448,1664],[x,1664]].map(([x,z])=>[x/2048,z/2304]))
  o.box(p(0,-.308),.186,.075,1.091,1.118,0xffedcd,5,a)
 }
 for(let i=0;i<4;i++)stand(4.30-.513*i,-1.12,i)
 // 別棟。左側は幅の短い中央袖、4段と踊場、袖に白文字。位置・奥行は写真比から推定。
 const L=(u,t)=>q(7.91+u,t+.29),body=0x494850,top=3.26
 function box(u,t,w,d,y,Y,c,k=0){o.box(L(u,t),w,d,y,Y,c,k,a)}
 box(3.295,2.246,6.59,4.492,.49,.73,blackStore)
 box(3.295,2.246,6.59,4.492,.73,.74,0x3b3735)
 box(3.295,2.246,6.65,4.54,top-.048,top,0x2e303a,3)
 box(3.295,2.25,6.54,4.426,top-.146,top-.049,0xe5e4e2)
 for(const u of [.056,6.534]){
  box(u,2.246,.112,4.492,.735,top-.048,body)
  for(let i=0;i<42;i++)box(u<1?-.003:6.593,.08+i*.105,.026,.011,.746,top-.054,0x30313b,3)
  for(const t of [.21,2.27,4.24]){
   box(u,t,.087,.092,.032,.511,blackStore)
   box(u,t,.191,.25,.002,.04,0x888581,3)
  }
 }
 for(const [u,w]of [[1.175,2.35],[4.24,.39],[6.307,.535]])box(u,.043,w,.086,.734,top-.05,body)
 box(3.29,4.438,6.58,.096,.74,top-.05,body)
 box(3.29,-.329,6.51,.708,.668,.74,0xaaa7ab,3)
 box(3.29,.061,6.52,.119,2.713,top-.05,body)
 for(const u of [3.196,5.241]){
  for(const side of [-1,1]){
   box(u+.806*side,-.013,.051,.145,.729,2.745,blackStore)
   box(u+.631*side,.047,.336,.024,.738,2.707,0x8e999e,9)
   box(u+.464*side,-.021,.034,.062,.738,2.717,blackStore)
   box(u+.522*side,-.079,.022,.035,1.39,1.82,0x7a7e89,3)
   const x=u+.61*side
   o.rod(at(L(x,-1.702),.79),at(L(x,-.734),1.461),.016,blackStore)
   o.rod(at(L(x,-.734),1.461),at(L(x,-.087),1.461),.016,blackStore)
   o.rod(at(L(x,-1.702),.072),at(L(x,-.734),.718),.025,blackStore)
   for(const [t,y]of [[-1.695,.076],[-.734,.735],[-.062,.735]])box(x,t,.026,.025,y,y+.725,blackStore)
   o.rod(at(L(u+.686*side,-.03),3.071),at(L(u+.686*side,-.394),2.726),.015,ironStore)
  }
  box(u,-.204,1.927,.417,2.72,2.768,blackStore)
  box(u,-.046,1.879,.089,3.041,3.104,ironStore,3)
  for(let j=0;j<4;j++){
   const t=-1.702+j*.242,h=(j+1)*.148
   box(u,t+.119,1.23,.231,h-.032,h,0x4f4e55,3)
   for(let k=0;k<4;k++)box(u,t+.037+k*.049,1.19,.011,h,h+.003,0x212329,3)
  }
  o.print(L(u+.756,-.044),L(u+.493,-.044),1.69,.115,660,u>4?16:142,281,111)
  box(u,.77,1.593,.087,3.054,3.107,0xfff4d1,5)
 }
 o.print(L(4.392,-.069),L(4.099,-.069),1.977,.105,660,280,282,95)
 o.print(L(2.254,-.035),L(.747,-.035),2.134,.713,0,512,625,297)
 // 記録89の全景と6月の左右の店頭。裾の柄は壁面で終わり、透明な引戸に掛けない。
 function hem(p,left,right,y){
  for(let a=left;a<right-.001;a+=.932){
   const b=Math.min(a+.932,right)
   o.print(p(b,-.009),p(a,-.009),y,.434,779,388,240*(b-a)/.932,114)
  }
 }
 for(const [l,r]of [[.011,.775],[2.482,4.72],[6.407,7.018]])hem(q,l,r,.889)
 for(const [l,r]of [[.014,2.342],[4.048,4.435],[6.051,6.572]])hem(L,l,r,.751)
 // 2つの階段の間にある白い告知板。
 for(const j of [-1,1]){
  const x=4.229+.232*j
  o.rod(at(L(x,-1.39),.03),at(L(x,-1.08),1.051),.016,blackStore)
  o.rod(at(L(x,-.886),.03),at(L(x,-1.08),1.051),.016,blackStore)
 }
 box(4.229,-1.205,.207,.369,.009,.169,ironStore)
 o.cyl(L(4.229,-1.301),.048,.169,.184,0xcfd0d0)
 const front=(x,y,z)=>at(L(4.229+x,-1.396+.295*y+z),y)
 o.face([front(.235,.347,0),front(-.235,.347,0),front(-.235,1.085,0),front(.235,1.085,0)],blackStore)
 o.face([front(.216,.373,-.01),front(-.216,.373,-.01),front(-.216,1.069,-.01),front(.216,1.069,-.01)],0xffffff,0,0,false,
   [[1837,2291],[2009,2291],[2009,2002],[1837,2002]].map(([x,z])=>[x/2048,z/2304]))
 // 右袖の外に記録された二つの薄い端末。機種は決めない。
 for(let i=0;i<2;i++){
  const u=.535+i*.883
  box(u,-.478,.788,.62,.061,1.847,0x858587,3)
  box(u,-.797,.671,.032,.81,1.65,0x202028)
  box(u,-.818,.607,.021,.856,1.592,0xd9dad5,5)
  box(u,-.841,.261,.038,.533,.59,0x31313b)
  box(u,-.48,.855,.717,.005,.063,0x47484b)
 }
 for(const x of [.932,2.457,3.982,5.507]){
  box(x,4.186,1.51,.428,.741,3.057,0xe9e2d8)
  for(let i=0;i<5;i++){
   const h=.921+i*.416
   box(x,3.926,1.493,.42,h,h+.022,0xd6e3e2,9)
   for(let j=0;j<6;j++){
    const c=[0xdfdbcf,0x404042,0xc8b69d,0x83985a,0xf0e4dd][(i+j*3)%5]
    box(x+(j-2.5)*.227,3.906,.162,.118,h+.024,h+.248+((i+2*j)%4)*.026,c)
   }
  }
 }
 box(.745,1.862,1.13,.654,.74,1.528,0xe7e3de)
 box(.798,1.896,.46,.133,1.533,1.773,blackStore)
 // 店頭写真の鉢植え。隣の棟との間の2鉢と、入口左の鉢。
 for(const [u,t]of [[7.52,-1.298],[7.593,-.35],[14.67,-1.016]]){
  const p=q(u,t)
  o.turn(p,[[.01,.164],[.46,.219],[.487,.225]],0x98958a,2,11)
  for(let i=0;i<7;i++){
   const r=step(p,.295,0,i*2.4),y=.805+i*.111
   o.rod(at(p,.46),at(r,y),.013,0x72543b)
   for(let j=0;j<12;j++){
    const t=step(r,.173,0,j*2.4),h=y+.082*Math.sin(j*.514)
    o.face([at(r,y),at(step(t,-.068,.059,j*2.4),h+.048),at(t,h),at(step(t,-.052,-.04,j*2.4),h-.013)],j%2?0x476735:0x829c34,2)
   }
  }
 }
 return inStore
}
