import {court27,finish27} from './kuwait-court.js'
import {service27} from './kuwait-service.js'
import {display27} from './kuwait-display.js'
import {dome27} from './kuwait-dome.js'
import {dining27} from './kuwait-sidra.js'
import {sand27} from './kuwait-hall.js'
import {pearl27} from './kuwait-pearl.js'
import * as T from './lib/three.module.min.js'
// 演奏26・27・28の下面、RH3219_0002の正面と0093の夜景。
// 位置は前後の縁の三角形へ戻した値。吊り長、姿勢、配線の曲げは画像からの近似。
import {parts27,turn} from './kuwait-parts.js'
const front27=[[.66,'筐体'],[1.0921,'首振'],[1.6528,'丸'],[1.9433,'首振'],[2.2263,'丸'],[2.7566,'筐体'],[3.4478,'丸'],[4.1999,'丸'],[4.8743,'筐体'],[5.4792,'丸'],[5.9686,'首振'],[6.5388,'丸'],[7.157,'首振'],[8.024,'筐体']]
const back27=[[3.245,'首振'],[4.51,'丸'],[5.609,'首振'],[6.979,'丸'],[7.971,'首振']]
const backEdge27=[[.4562,3.0367,51.0938],[.6451,3.0929,50.6611],[.7804,3.16,50.4766],[1.1445,3.3212,50.1334],[1.547,3.4772,49.8356],[1.978,3.6214,49.5844],[2.436,3.7404,49.3803],[2.9097,3.8352,49.2202],[3.395,3.9059,49.1015],[3.8887,3.9529,49.025],[4.3883,3.9863,48.9937],[4.887,4.0031,49.0184],[5.4257,4.0077,49.088],[5.9576,4.0031,49.1898],[6.4397,3.9863,49.3224],[6.9046,3.9532,49.5077],[7.3491,3.9059,49.7358],[7.7744,3.8352,50.0001],[8.1744,3.7406,50.3024],[8.5426,3.6214,50.6384],[8.8749,3.4774,51.0115],[9.1655,3.3214,51.4194],[9.4016,3.16,51.8597],[9.4733,3.0932,52.0786],[9.5177,3.0367,52.5481]]
const equipment27=`
 float sheen27=pow(sat(dot(reflect(-V,N),sun)),22.);
 vec3 bounce27=mix(vec3(.824,.822,.772),vec3(.767,.651,.538),late);
 float edge27=pow(1.-sat(dot(V,N)),3.);
 rgb=col*(bounce27+vec3(.151*diffuse+.088*N.y+.085*edge27));
 if(k<1.5&&P.y>2.51)rgb+=vec3(.09,.079,.05)*sat(-N.y)*late;
 if(k>.5&&k<1.5)rgb+=vec3(.144*glint+.245*sheen27)*(1.-.56*late);
 vec2 rate27=vec2(dFdx(U.y),dFdy(U.y));
 // 網を折り曲げた展開面の座標。吊り角度で縞の間隔が変わらないようにする。
 vec2 step27=vec2(dFdx(U.x),dFdy(U.x))*96.;
 if(k>1.5&&k<2.5){
  vec2 holes27=vec2(U.y,(k-2.)*96.);
  holes27.x+=.5*mod(floor(holes27.y),2.);
  float area27=max(length(rate27),length(step27));
  float mask27=smoothstep(.225,.393,length(fract(holes27)-.5));
  rgb*=mix(.181+.819*mask27,.658,smoothstep(.23,.69,area27));
  rgb+=vec3(.139,.147,.157)*(.41*edge27+sheen27);
 }
 if(k>2.5&&k<3.5){
  float lines27=smoothstep(.136,.235,abs(fract(U.y)-.5));
  float slat27=mix(.29+.71*lines27,.731,smoothstep(.29,.92,length(rate27)));
  rgb*=k>3.1 ? .74+.26*slat27 : slat27;
 }
 if(k>3.5){
  rgb+=vec3(.08,.104,.135)*(.13+glint)+vec3(.053)*sheen27;
  if(k<5.5){
   // 6月の演奏写真。消灯時はレンズに外の白い縁が弧状に映る。
   vec2 glass27=vec2((k-floor(k+.5))*5.,U.y);
   float shine27=1.-smoothstep(.029,.14,abs(length(glass27)-.76));
   float ring27=shine27*sat(.36-.7*glass27.y+.37*glass27.x);
   vec2 catch27=glass27-vec2(-.27,-.36);
   float pin27=exp(-34.*dot(catch27,catch27));
   rgb+=vec3(.341,.385,.417)*(ring27+.82*pin27);
   if(k>4.5)rgb=mix(rgb,vec3(4.63,3.817,2.986)*(.69+.31*exp(-1.6*dot(glass27,glass27))),late);
  }
  if(k>5.5&&k<6.5)rgb=mix(rgb,vec3(.795,.69,.54),late);
  if(k>6.5)rgb+=vec3(.39,.299,.196)*late;
 }
`
function rig27(meshes,light,base,lip,name){
 const {beam,face,grid,finish}=parts27(meshes,light,base)
 const white=[.937,.944,.945],edge=[.73,.743,.749,1],rail=[.805,.816,.821,1],shadow=[.305,.31,.33],cable=[.062,.065,.07],grille=[.889,.898,.906,2],vent=[.912,.923,.926,3]
 const vector=(...q)=>new T.Vector3(...q)
 const add=(p,a,r)=>p.clone().addScaledVector(a,r)
 const dir=(a,b)=>b.clone().sub(a).normalize()
 const rod=(col,a,b,r,n=6)=>beam(col,a.toArray(),b.toArray(),r,n)
 // 同じ支持枠の局所基底で、曲がった庇に合わせて全体を傾ける。
 function basis(origin,X,Y,Z){
  return (a,b,h)=>origin.clone().addScaledVector(X,a).addScaledVector(Y,b).addScaledVector(Z,h)
 }
 function slab(mat,at,u,y,z,w,h,d){
  const corners=[[-1,-1],[-1,1],[1,1],[1,-1]]
  const plate=l=>corners.map(([i,j])=>at(u+w*i*.5,y+h*l*.5,z+d*j*.5).toArray())
  const a=plate(-1),b=plate(1)
  face(mat,...a);face(mat,...b)
  for(let i=0;i<4;i++){const j=(i+1)%4;face(mat,a[i],a[j],b[j],b[i])}
 }
 function wire(a,mid,b){
  let p=a
  for(let i=1;i<=5;i++){
   const t=i/5,q=a.clone().lerp(mid,t).lerp(mid.clone().lerp(b,t),t)
   rod(cable,p,q,.005,4);p=q
  }
 }
 function row(devices,edgePoints,inner){
  const railPts=edgePoints.map(([u,y,z])=>vector(u,y+.009,z+(inner?.042:-.041)))
  // 横架管、上側の細い縁と結束。幕側の支持部材に重なる位置まで通す。
  const tube=inner?.052:.064,up=vector(0,1,0)
  for(let i=1;i<railPts.length;i++){
   const a=railPts[i-1],b=railPts[i],axis=dir(a,b)
   const out=vector(-axis.z,0,axis.x).normalize().multiplyScalar(inner?-1:1)
   const top=t=>add(add(t,out,tube+.023),up,.124)
   rod(white,add(a,axis,-.013),add(b,axis,.013),tube,10)
   rod(edge,top(a),top(b),.012)
   for(const k of [0,.5]){
    const p=a.clone().lerp(b,k)
    rod(rail,add(p,axis,-.011),add(p,axis,.011),tube+.004,10)
    rod(rail,add(p,out,tube*.84),top(p),.009,5)
   }
  }
  for(const [u,kind]of devices){
   const j=railPts.findIndex(p=>p.x>u),a=railPts[j-1],b=railPts[j]
   const origin=a.clone().lerp(b,(u-a.x)/(b.x-a.x))
   const X=dir(a,b),Z=vector(-X.z,0,X.x).normalize(),D=Z.clone().cross(X).negate()
   const wide=kind==='筐体',moving=kind==='首振'
   const pivot=wide?.384:moving?.36:.283
   const width=wide?.282:moving?.137:.127
   const at=basis(origin,X,D,Z)
   const root=at(0,pivot,0)
   const steel=wide?edge:white
   const yoke=wide?.11:moving?.202:.114
   // 吊り金具と首振り灯の上部に見える黒い制御面。
   slab(shadow,at,0,.074,0,wide?.143:.097,.067,.082)
   if(moving){
    slab(white,at,0,.128,0,.225,.079,.153)
    slab(cable,at,0,.128,.079,.18,.052,.006)
    slab(shadow,at,0,.128,.083,.054,.029,.004)
    for(const x of [-.068,.054,.07])slab(rail,at,x,.128,.084,.008,.009,.005)
    rod(edge,at(0,.162,0),at(0,.199,0),.045,10)
   }
   const thick=moving?.036:.013,depth=moving?.071:wide?.066:.042
   slab(steel,at,0,yoke,0,width*2+thick,thick,depth)
   for(const sign of [-1,1]){
    const x=sign*width
    slab(steel,at,x,(yoke+pivot)*.5,0,thick,pivot-yoke+(wide?0:.034),depth)
    rod(edge,at(x-sign*.031,pivot,0),at(x+sign*.009,pivot,0),wide?.033:.026,10)
    if(moving){
     // 可動灯の支持枠の内隅と、表に並ぶ固定孔。
     const corner=z=>[[x-sign*.017,yoke+.017],[x-sign*.048,yoke+.017],[x-sign*.017,yoke+.048]].map(([u,y])=>at(u,y,z).toArray())
     const a=corner(.032),b=corner(-.032)
     face(white,...a);face(white,...b);face(rail,a[1],a[2],b[2],b[1])
     for(const y of [yoke,yoke+.078,pivot]){
      face(shadow,...Array.from({length:6},(_,i)=>at(x+.003*Math.cos(i*turn/6),y+.003*Math.sin(i*turn/6),.036).toArray()))
     }
    }
    if(wide){
     // 6月演奏写真の側板の丸い耳。貫通ボルト、ワッシャと上の小孔。
     const disc=(p,r,mat)=>face(mat,...Array.from({length:12},(_,j)=>add(add(p,D,r*Math.cos(turn*j/12)),Z,r*Math.sin(turn*j/12)).toArray()))
     disc(at(x+sign*.009,pivot,0),.033,rail)
     disc(at(x+sign*.01,pivot,0),.012,edge)
     disc(at(x+sign*.007,pivot-.056,0),.003,shadow)
     disc(at(x+sign*.007,pivot-.17,0),.003,shadow)
    }
    rod(shadow,at(x+sign*.008,pivot,0),at(x+sign*.021,pivot,0),.009,6)
    const center=at(x+sign*.021,pivot,0)
    face(shadow,...Array.from({length:6},(_,k)=>add(add(center,D,.009*Math.cos(k*turn/6)),Z,.009*Math.sin(k*turn/6)).toArray()))
   }
   // 正面から見える傾き。奥列と左右で照射方向が異なる。
   const tilt=wide?1.08:inner?.534:moving?(u<3?.415:-.61):-1.018
   const F=D.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(Z,Math.sin(tilt))
   const Y=F.clone().cross(X)
   const head=basis(root,X,Y,F)
   if(wide){
    // BeWunderの設営写真と演奏26〜28。白い折り曲げ網・細い端枠・側板固定点。
    const shape=[[-.126,.096],[-.126,-.041],[-.122,-.058],[-.086,-.133],[-.074,-.139],[.074,-.139],[.086,-.133],[.122,-.058],[.126,-.041],[.126,.096],[.123,.114],[.114,.129],[.101,.136],[-.101,.136],[-.114,.129],[-.123,.114]]
    const corner=(i,x)=>head(x,...shape[i]).toArray()
    for(const sign of [-1,1]){
     const x=.269*sign
     face(white,...shape.map((_,i)=>corner(i,x)))
     for(let j=9;j<16;j++){
      const k=(j+1)%16,b=x-sign*.012
      face(white,corner(j,x),corner(k,x),corner(k,b),corner(j,b))
     }
     for(const y of [-.093,0,.093]){
      face(shadow,...Array.from({length:6},(_,i)=>head(sign*.263+.0026*Math.cos(i*turn/6),y+.0026*Math.sin(i*turn/6),.137).toArray()))
     }
    }
    for(let j=0;j<9;j++)face(white,corner(j,-.269),corner(j+1,-.269),corner(j+1,.269),corner(j,.269))
    let span=-.153
    for(let j=9;j<16;j++){
     const k=(j+1)%16,h=span+Math.hypot(shape[k][0]-shape[j][0],shape[k][1]-shape[j][1])
     const mesh=(i,x,t)=>[...corner(i,x),x*192,2+2*t]
     face(grille,mesh(j,-.257,span),mesh(k,-.257,h),mesh(k,.257,h),mesh(j,.257,span))
     span=h
    }
    slab(cable,head,-.246,0,.139,.023,.052,.006)
    slab(edge,at,0,.129,0,.46,.019,.047)
    for(const x of [-.188,.188])rod(rail,at(x,.001,0),at(x,.112,0),.012)
    for(let j=-3;j<=3;j++){
     const x=j*.042
     slab(shadow,at,x,.115,.034,.016,.006,.002)
    }
    slab(shadow,head,-.105,0,-.14,.068,.044,.005)
    rod(cable,head(-.105,0,-.142),head(-.105,0,-.174),.012)
    wire(head(-.105,0,-.174),at(-.208,.047,-.173),at(-.169,.041,0))
    continue
   }
   // 放熱溝の帯、段付き鏡胴と奥まった発光面。
   function ring(r,z,a){return head(r*Math.cos(a*turn),r*Math.sin(a*turn),z).toArray()}
   function band(mat,r,z,s,h,lines=0){
    grid(mat,20,1,(a,t)=>[...ring(t?s:r,t?h:z,a),a*lines])
   }
   function disk(mat,x,y,z,r,n){
    face(mat,...Array.from({length:n},(_,l)=>head(x+r*Math.cos(turn*l/n),y+r*Math.sin(turn*l/n),z).toArray()))
   }
   const lit=moving&&(inner||u<3)
   disk(edge,0,0,-.125,.099,20)
   band(white,.099,-.125,.11,-.103)
   band(moving?[.92,.929,.935,3.2]:vent,.11,-.103,.11,-.037,moving?24:64)
   band(white,.111,-.037,.111,.057)
   band(edge,.111,.057,.113,.062)
   band(white,.113,.062,.113,.112)
   band(rail,.113,.112,.103,.122)
   band(cable,.103,.122,.099,.106)
   // 面板、凹んだレンズ枠、受光方向で表情の変わるガラスを分離。
   disk(moving?[.662,.671,.693,1]:cable,0,0,.106,.1,20)
   const rim=lit?[.214,.217,.222,7]:[.147,.16,.177,1]
   const lens=lit?[.082,.092,.118,5]:[.045,.051,.074,4]
   for(const n of [3,9])for(let l=0;l<n;l++){
    const a=turn*l/n+(n===3?-1:1)*Math.PI/2,r=n===3?.028:.072
    const x=r*Math.cos(a),y=r*Math.sin(a)
    disk(cable,x,y,.107,.022,8)
    grid(rim,8,1,(t,h)=>{
     const w=h?.017:.021
     return head(x+w*Math.cos(turn*t),y+w*Math.sin(turn*t),.107+h*.005).toArray()
    })
    face(lens,...Array.from({length:8},(_,i)=>{
     const u=Math.cos(i*turn/8),v=Math.sin(i*turn/8)
     return [...head(x+.0179*u,y+.0179*v,.111).toArray(),v,lens[3]+.2*u]
    }))
    if(moving&&n===3)disk(cable,-x,-y,.1068,.002,6)
   }
   for(let j=0;j<6;j++){
    const a=j*turn/6
    disk(shadow,.108*Math.cos(a),.108*Math.sin(a),.119,.0027,5)
   }
   for(const x of [-.036,.036]){
    rod(cable,head(x,.025,-.125),head(x,.025,-.148),.008)
    wire(head(x,.025,-.148),at(x*1.9,.033,.076),at(x,.041,-.012))
   }
  }
 }
 row(front27,lip,false)
 row(back27,backEdge27,true)
 // 施工時の下面とRH3219_0093。前後の縁を結ぶ白い桟の高さは下面96面と各線の交点。
 function arch(a,b,y){
  const pts=y.map((h,i)=>vector(...lip[a]).lerp(vector(...backEdge27[b]),i/(y.length-1)).setY(h))
  for(let j=1;j<pts.length;j++){
   const p=pts[j-1],q=pts[j],axis=dir(p,q)
   rod(white,add(p,axis,-.009),add(q,axis,.009),.044,8)
   if(j===1||j===pts.length-1){
    const t=j===1?p:q
    rod(edge,add(t,axis,-.042),add(t,axis,.042),.058,8)
   }
  }
 }
 arch(8,8,[4.6674,4.5449,4.4136,4.3013,4.1457,3.9566,3.7561,3.6327,3.6084,3.66,3.7206,3.7723,3.8092,3.7892,3.8181,3.8472,3.8719])
 arch(13,13,[4.8576,4.7229,4.5856,4.4831,4.3812,4.2513,4.1618,3.9819,3.9817,3.9882,3.9304,3.9344,3.9202,3.9024,3.9172,3.9446,3.9691])
 arch(17,17,[4.5535,4.4229,4.3037,4.1537,3.9793,3.7918,3.6272,3.5258,3.4956,3.5288,3.5892,3.644,3.6917,3.7304,3.7626,3.7661,3.8012])
 // RH3219_0002 と BeWunder 64で共通に見える舞台床の機器。
 // 写真間で入れ替わるマイク・調整卓や映像モニターは置かない。
 const black=[.068,.074,.086],panel=[.81,.84,.885,6]
 const floor=(x,z,a)=>basis(vector(x,.332,z),vector(Math.cos(a),0,Math.sin(a)),vector(0,1,0),vector(-Math.sin(a),0,Math.cos(a)))
 // 背の曲面に沿う4本。黒い枠の下部に箱と背面の配線。
 for(const [x,z,a]of [[1.873,51.153,-.426],[3.292,50.721,-.19],[6.84,50.963,.49],[7.953,52.196,.884]]){
  const at=floor(x,z,a)
  slab(black,at,0,.024,0,.235,.048,.231)
  slab(black,at,0,.484,0,.088,.896,.068)
  slab(black,at,0,.269,-.066,.079,.432,.068)
  slab(panel,at,0,.489,.035,.049,.843,.008)
  wire(at(.029,.612,-.031),at(.083,.531,-.103),at(.025,.421,-.074))
 }
 // 床上の短い引き回し。左右の壁際に収まる長さのみ。
 const cord=(x,z)=>vector(x,.339,z)
 wire(cord(1.881,51.09),cord(2.372,50.862),cord(2.621,50.753))
 wire(cord(2.621,50.753),cord(2.925,50.583),cord(3.292,50.682))
 wire(cord(6.848,50.965),cord(7.312,51.334),cord(7.523,51.666))
 wire(cord(7.523,51.666),cord(7.67,51.986),cord(7.955,52.18))
 // 横置きの灯具は舞台の見切りから少し内側に置く。
 for(const [x,z,a]of [[3.14,55.193,.434],[7.111,55.441,-.468]]){
  const at=floor(x,z,a)
  slab(black,at,0,.075,0,.934,.092,.095)
  for(const j of [-.39,.39])slab(shadow,at,j,.017,0,.053,.034,.145)
  for(let i=0;i<18;i++){
   const x=(i-8.5)*.051
   face(rail,...Array.from({length:8},(_,j)=>at(x+.017*Math.cos(j*turn/8),.078+.017*Math.sin(j*turn/8),.049).toArray()))
  }
 }
 // 側面の白い筐体と二段の手掛かり。音響機種・出力は不明。
 for(const [x,z,a]of [[1.736,52.527,-.26],[8.122,53.453,.193]]){
  const at=floor(x,z,a)
  // 側面写真にある2本の暗い手掛け。白い化粧面に開口をあけ奥板まで折り返す。
  slab(white,at,0,.269,-.016,.382,.538,.517)
  slab(edge,at,0,.272,-.276,.363,.512,.006)
  for(const sign of [-1,1])slab(white,at,.145*sign,.269,.258,.092,.538,.033)
  for(const [a,b]of [[0,.073],[.163,.374],[.464,.538]])slab(white,at,0,(a+b)/2,.258,.198,b-a,.033)
  for(const y of [.118,.419]){
   slab(cable,at,0,y,.244,.198,.09,.002)
   for(const sign of [-1,1]){
    const pt=(i,h)=>at(sign*(.054+.045*Math.cos(i)),y+.045*Math.sin(i),h).toArray()
    for(let i=-3;i<3;i++){
     const a=pt(i*Math.PI/6,.2745),b=pt((i+1)*Math.PI/6,.2745)
     face(white,a,b,at(.099*sign,y+(i<0?-.045:.045),.2745).toArray())
     face(shadow,a,b,pt((i+1)*Math.PI/6,.245),pt(i*Math.PI/6,.245))
    }
    face(shadow,at(-.054,y+sign*.045,.245).toArray(),at(.054,y+sign*.045,.245).toArray(),at(.054,y+sign*.045,.2745).toArray(),at(-.054,y+sign*.045,.2745).toArray())
   }
  }
 }
 finish(name,56,equipment27)
}

export function kuwaitRim(meshes,light){
 const name='小庇前縁の吊下げ器具'
 const base=meshes.find(m=>m.userData.label==='3-52-0')
 if(!base||meshes.some(m=>m.name==='P27 '+name))return
 const x=99.24571991,z=26.77737045,s=-.30447328,c=.95252088
 const {index,attributes:{position,venue}}=base.geometry,k=index.array[8436*3]
 if(k==null)return
 const X=position.getX(k)-x,Z=position.getZ(k)-z
 if(Math.hypot(X*c-Z*s-6.204,position.getY(k)-4.781,X*s+Z*c-54.679)>.003)return
 // 実写庇と別0軒。厚さ150mmの軒先の上縁と下縁を別の見切りにする。
 const lip=[[0.3753,3.1533,51.6354],[0.3994,3.2716,51.8867],[0.4841,3.4078,52.125],[0.5957,3.5723,52.3461],[0.8983,3.9038,52.7437],[1.2492,4.1938,53.1003],[1.6294,4.4259,53.426],[2.043,4.5875,53.7068],[2.4822,4.7014,53.9452],[2.9363,4.7811,54.1553],[3.3996,4.8458,54.3411],[3.8756,4.8916,54.4971],[4.5346,4.9134,54.6395],[5.2048,4.8916,54.7099],[5.7044,4.8458,54.7107],[6.204,4.7811,54.6795],[6.7008,4.7014,54.6234],[7.1939,4.5875,54.5343],[7.6745,4.4259,54.3956],[8.1368,4.194,54.205],[8.5821,3.9041,53.9771],[8.9926,3.5723,53.6939],[9.1688,3.4081,53.5199],[9.3242,3.2716,53.3183],[9.4258,3.1536,53.0868],[9.4871,3.0888,52.8468]]
 rig27(meshes,light,base,lip,name)
 // 別0軒と夜の14.63秒。26点の下端から隣接する下面96面だけを選び、外側の白い膜と器具を分ける。
 const roofFaces=[7862,7863,8180,8181,8182,8183,8184,8185,8186,8187,8188,8189,8190,8194,8196,8198,8200,8202,8206,8207,8208,8210,8213,8214,8217,8218,8219,8223,8224,8225,8226,8227,8228,8229,8230,8231,8233,8239,8240,8241,8248,8250,8252,8254,8256,8264,8265,8266,8269,8270,8272,8273,8274,8275,8277,8280,8282,8287,8288,8289,8290,8291,8293,8299,8301,8302,8303,8309,8314,8315,8316,8317,8318,8328,8329,8330,8331,8332,8333,8334,8335,8346,8347,8348,8349,8375,8376,8389,8390,8417,8418,8419,9847,9848,9849,9850]
 if(index.count<3*(roofFaces.at(-1)+1)||!base.material.uniforms.tex?.value)return
 const soffit=new T.BufferGeometry()
 const ids=roofFaces.flatMap(j=>Array.from(index.array.subarray(3*j,3*j+3)))
 if(ids.some(i=>venue.getX(i)!==65))return
 const xyz=[]
 for(const i of ids){
  const X=position.getX(i)-x,Z=position.getZ(i)-z,H=position.getY(i)
  const u=X*c-Z*s,d=X*s+Z*c
  if(u<.36||u>9.54||d<48.96||d>54.74||H<3||H>4.94)return
  xyz.push(X+x,H,Z+z)
 }
 soffit.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 const uv=base.geometry.attributes.uv
 soffit.setAttribute('uv',new T.Float32BufferAttribute(ids.flatMap(i=>[uv.getX(i),uv.getY(i)]),2))
 soffit.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(ids.length).fill(65),1))
 soffit.setIndex(ids.map((_,i)=>i));soffit.computeBoundingSphere()
 const mat=light.material(0,base.material.uniforms.tex.value,undefined,false,true,52)
 const tag='fixtures=facadeLight(P,n,view,base,sampleGrit);'
 if(!mat.fragmentShader.includes(tag))return
 mat.fragmentShader=mat.fragmentShader.replace(tag,tag+' fixtures=mix(fixtures,vec3(1.02,.92,.765)*(.31+.69*base),.83);')
 const end='if(any(isnan(result))'
 mat.fragmentShader=mat.fragmentShader.replace(end,`
  vec2 local27=P.xz-vec2(99.24572,26.77737);
  float ax27=dot(local27,vec2(.952521,.304473)),depth27=dot(local27,vec2(-.304473,.952521));
  float span27=abs(ax27-4.97);
  float mid27=depth27-51.88-.158*(ax27-5.);
  float glow27=.5+.5*cos(2.92*ax27);
  float arch27=exp(-.29*mid27*mid27-.032*span27*span27);
  vec3 noon27=vec3(.857,.815,.691)*(.91+.085*arch27);
  vec3 night27=vec3(.842,.668,.538)*(.884+.145*arch27+.083*glow27);
  result=mix(result,mix(noon27,night27,max(after,night)),.856);
 `+end)
 const canopy=new T.Mesh(soffit,mat)
 canopy.position.copy(base.position);canopy.userData.group=52;canopy.name='P27 小庇下面'
 for(const j of roofFaces)index.array[3*j+1]=index.array[3*j+2]=index.array[3*j]
 index.needsUpdate=true
 meshes.push(canopy)
 service27(meshes,light,base)
 court27(meshes,light,base)
 finish27(base)
 display27(meshes,light,base)
 pearl27(meshes,light,base)
 sand27(meshes,light,base)
 dining27(meshes,light,base)
 dome27(meshes,light,base)
}
