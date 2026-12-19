// P30は同棟の建具原点、P32は registration.js の原点。正面向かって右が x、広場側が z。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {incandescent} from './fixtures.js'
import {labels} from './counter-letters.js'
const V=(...p)=>new T.Vector3(...p)
const half=Math.PI/2
const metalGrey=0x747985, dark=0x31343e, edge=0x989ca2, steel=0xb9b9b9
const bays=[[27.4922,29.9985],[30.5617,33.0502]]
const lampAxes=[24.26944,27.273,30.278,33.279,36.281]
const oldAxes=[24.269,27.273,30.278,33.279,36.078]
export function unSoffit(s,u){
 return s.key==='P29'&&s.group==='60'&&u>24.269&&u<36.078
}
export function seatedQueue(S){
 // 共通の最下段の中心高26mm、厚さ29mm。幅・間隔・衝突範囲は維持して全体を下げる。
 const contact=put=>(x,y,z,...args)=>put(x,y-.0115,z,...args)
 return {box:contact(S.box),pipe:contact(S.pipe)}
}
export function unFixture(s,u,door=false){
 if(s.key!=='P29'||s.group!=='60')return false
 return door?bays.some(([l])=>Math.abs(l-u)<.005):oldAxes.some(x=>Math.abs(x-u)<.005)
}

function kit(parent,light,name){
 const g=new T.Group()
 g.name=name
 parent.add(g)
 const metalMat=light.material(10,null,[1,1,1])
 const pieces={
  外装:batch(g,light.material(5,null,[1,1,1])),
  化粧板:batch(g,light.material(9,null,[1,1,1])),
  金具:batch(g,metalMat),
  軸:batch(g,metalMat,new T.CylinderGeometry(.5,.5,1,20)),
  灯面:batch(g,incandescent(light,[1,.822,.527],2.22,1.238))
 }
 return {g,light,box:pieces.外装,paint:pieces.化粧板,metal:pieces.金具,rod:pieces.軸,lens:pieces.灯面,
  add(){for(const [key,put] of Object.entries(pieces))put.add().name=key}}
}

// 小さな印刷は看板から突き出さない。文字が判別できない箇所には模擬の線も置かない。
function writing({g,light},text,x,y,z,w,h,tint,depth=0){
 const [u,v,paths]=labels[text]
 const shapes=paths.map(path=>{
  const [outer,...inner]=path.map(line=>{
   const p=[]
   for(let i=0;i<line.length;i+=2)p.push(new T.Vector2(x+w*(line[i]/u-.5),y+h*(line[i+1]/v-.5)))
   return p
  })
  const shape=new T.Shape(outer)
  shape.holes=inner.map(row=>new T.Path(row))
  return shape
 })
 const mat=light.material(9,null,tint)
 mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2
 const geo=depth?new T.ExtrudeGeometry(shapes,{depth,bevelEnabled:false}):new T.ShapeGeometry(shapes)
 const obj=new T.Mesh(geo,mat)
 obj.position.z=z;obj.name=text;g.add(obj)
}
function rounded(k,centers,z,w,h,r,d,mat,name){
 const shapes=centers.map(([x,y])=>{
  const a=w*.5,b=h*.5
  const s=new T.Shape()
  s.moveTo(x-a+r,y-b);s.lineTo(x+a-r,y-b);s.absarc(x+a-r,y-b+r,r,-half,0)
  s.lineTo(x+a,y+b-r);s.absarc(x+a-r,y+b-r,r,0,half);s.lineTo(x-a+r,y+b)
  s.absarc(x-a+r,y+b-r,r,half,Math.PI);s.lineTo(x-a,y-b+r);s.absarc(x-a+r,y-b+r,r,Math.PI,Math.PI+half)
  s.closePath()
  return s
 })
 const geo=d?new T.ExtrudeGeometry(shapes,{depth:d,curveSegments:6,bevelEnabled:false}):new T.ShapeGeometry(shapes,6)
 if(!d){mat.polygonOffset=true;mat.polygonOffsetFactor=-.5;mat.polygonOffsetUnits=-1}
 const obj=new T.Mesh(geo,mat)
 obj.position.z=z;obj.name=name;k.g.add(obj)
}

// 写真5の正面、0と2の斜めを参照。既存17色の角材を曲面の輪郭と白色の下地に合わせる。
function ring(k,shades){
 const {light,g}=k
 const pos=[],rgb=[]
 const place=(x,y,z,c)=>{pos.push(x+25.842,y+1.55,z);rgb.push(c.r,c.g,c.b)}
 const sector=(r,R,start,end,z,thick,n,hex)=>{
  const c=new T.Color(hex).convertLinearToSRGB()
  const point=(r,t,h)=>[r*Math.cos(t),r*Math.sin(t),h,c]
  const face=(a,b,d,e)=>{for(const p of [a,b,d,d,e,a])place(...p)}
  for(let j=0;j<n;j++){
   const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n
   const near=z+thick
   const p=point(r,a,near),q=point(R,a,near),s=point(R,b,near),t=point(r,b,near)
   const P=point(r,a,z),Q=point(R,a,z),S=point(R,b,z),T=point(r,b,z)
   face(p,q,s,t);face(q,Q,S,s);face(p,t,T,P)
   if(n<80){if(!j)face(p,P,Q,q);if(j===n-1)face(t,s,S,T)}
  }
 }
 sector(.494,.932,0,Math.PI*2,.257,.028,144,0xf7f7f7)
 const pitch=2*Math.PI/17
 for(let j=0;j<17;j++){
  const t=half-(j+.5)*pitch
  sector(.507,.927,t-pitch*.445,t+pitch*.445,.285,.011,12,shades[j])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.computeVertexNormals()
 const strip=new T.Mesh(geo,light.material(9,null,[1.17,1.17,1.14],true))
 strip.name='既存の色環と白い台板';g.add(strip)
 writing(k,'#UnitedForABetterFuture',25.842,.491,.257,1.215,.084,[1.23,1.23,1.23],.015)
}

function boards(k){
 const {paint,metal,light}=k
 const white=0xf3f5f7
 const x=34.671
 paint(x,2.46,.279,2.508,.608,.044,white)
 paint(x,1.197,.279,2.533,1.574,.044,white)
 for(const s of [-1,1])for(const [h,w] of [[2.46,2.508],[1.197,2.533]])
  metal(x+w*.5*s,h,.278,.006,h>2?.609:1.576,.048,0x8ca8b2)
 const blue=light.material(9,null,[.027,.603,.793])
 const paper=light.material(9,null,[1.052,1.061,1.082])
 const col=[.036,.346,.56],navy=[.041,.16,.303]
 rounded(k,[[33.834,2.458]],.3011,.437,.241,.119,.002,blue,'区画番号の地')
 writing(k,'P30',33.834,2.458,.3034,.302,.111,[1.16,1.2,1.22])
 // 実物の鳥のマークに当たる部分は未配置。
 writing(k,'国連パビリオン',34.959,2.659,.3014,.682,.078,navy)
 writing(k,'UN PAVILION',34.959,2.534,.3014,.691,.091,navy)
 writing(k,'EXPO 2025 | OSAKA | KANSAI',34.959,2.444,.3014,.687,.043,navy)
 writing(k,'United for a Better Future',34.959,2.351,.3014,.693,.052,col)
 writing(k,'Test your knowledge on the SDGs!',34.666,1.832,.3014,2.234,.122,col)
 writing(k,'あなたのSDGsの知識を試してみよう！',34.4,1.677,.3014,1.701,.088,col)
 // 6列3行、青と白の交互配置。細字や最下段の図案を補わない。
 const cards=[[],[]]
 for(let i=0;i<3;i++)for(let j=0;j<6;j++)
  cards[(i+j)%2].push([x+(j-2.5)*.373,1.414-i*.324])
 for(const [index,mat] of [blue,paper].entries())
  rounded(k,cards[index],.3014,.346,.294,.022,0,mat,'設問の枠')
}
function cladding(k){
 const {paint,box,metal}=k
 for(const [l,r] of [[24.213,27.4922],[29.9985,30.5617],[33.0502,36.31]]){
  const x=(l+r)/2,w=r-l
  const levels=[.052,.609,1.221,1.833,2.445,3.158]
  box(x,1.617,.111,w,3.131,.23,0x056497)
  for(let i=1;i<levels.length;i++){
   const a=levels[i-1],b=levels[i]
   paint(x,(a+b)/2,.2415,w-.006,b-a-.004,.031,0x12a6dc)
   if(i>1)paint(x,a,.24,w-.006,.004,.028,0x0b80ae)
  }
  for(const s of [-1,1]){
   const u=x+(w/2-.019)*s
   metal(u,1.606,.247,.036,3.105,.029,0x1389b8)
   metal(x+s*(w*.5-.083),.026,.116,.048,.052,.08,0xb0b0ad)
  }
 }
}

// 閉扉時を計測。両開きの会期映像と状態を混ぜない。
function doors(k){
 const {box,metal,paint,rod}=k
 const color=0x4b5360
 for(const [l,r] of bays){
  const cx=(l+r)/2,w=r-l,face=-1.694
  box(cx,1.625,face-.092,w,3.26,.03,0x121924)
  // 実写5で見える敷居の継ぎ目を残す。
  metal(cx,.006,-1.582,w,.012,.252,0x494e54)
  for(let j=-2;j<=2;j++)metal(cx+j*w*.2,.014,-1.582,w*.2-.005,.004,.252,0x898f95)
  metal(cx,3.192,-1.62,w,.172,.159,0x434957)
  box(cx,3.234,-.836,w,.211,1.45,0x383f47)
  for(const s of [-1,1]){
   const side=cx+s*w*.5
   const u=cx+s*.224
   const a=cx+s*.004,b=side-s*.046
   const center=(a+b)/2
   const slab=(x,y,width,height)=>paint(x,y,face-.024,width,height,.048,color)
   // 小窓の下端は地面から約0.12、上端約0.85。扉の中央には縦長の取っ手がない。
   slab(center,.069,Math.abs(b-a),.106)
   slab(center,1.976,Math.abs(b-a),2.256)
   for(const [x1,x2] of [[a,u-.078*s],[u+.078*s,b]])slab((x1+x2)/2,.485,Math.abs(x1-x2),.726)
   for(const t of [-1,1]){
    metal(u+t*.074,.485,face-.008,.008,.726,.022,0x303742)
    metal(u,.485+t*.359,face-.008,.14,.008,.022,0x303742)
   }
   // 閉扉写真5の小窓。下端だけ暖色が戻り、左側の一組のほうが明るい。
   const sill=l<30?.127:.073
   metal(u,.13+sill/2,face-.018,.14,sill,.009,l<30?0x926d53:0x52443f)
   // 写真5の上の暗部とその下の反射。左の一組は窓によって異なる。
   const stop=l<30&&s<0?.524:.505
   const paneLow=.13+sill
   metal(u,(paneLow+stop)/2,face-.018,.14,stop-paneLow,.009,l<30?(s<0?0x62534c:0x434f59):0x363c44)
   metal(u,(stop+.84)/2,face-.018,.14,.84-stop,.009,l<30?(s<0?0x594d47:0x3b444e):0x2c3440)
   metal(side-s*.023,1.57,face+.026,.046,3.114,.128,0x393f4a)
   // 見込みと奥の縦枠。左右は扉の端まで続く。
   paint(side+s*.015,1.584,-.822,.03,3.168,1.637,0x126c9c)
   metal(side+s*.021,1.589,-1.627,.042,3.178,.07,0x43464c)
  }
  rod(cx+.066,.948,face+.021,.051,.042,.051,steel,0,half)
  rod(cx+.066,1.028,face+.012,.028,.024,.028,steel,0,half)
  const end=V(cx+.187,.898,face+.074)
  rod(cx+.066,.948,face+.058,.022,.038,.022,steel,0,half)
  rod.bar(V(cx+.066,.948,face+.074),end,.022,steel)
 }
}

// PLATEAUの正面2612,2613は共通処理で除去済み。両端の焼き込まれた側面も透明にする。
function vitrine(k,glass){
 const {g,paint,metal}=k
 const l=24.798,r=35.694,front=1.279,base=3.873,top=6.204
 const x=(l+r)/2,y=(base+top)/2
 function pane(cx,cz,w,yaw=0){
  const m=new T.Mesh(new T.PlaneGeometry(w,top-base),glass)
  m.position.set(cx,y,cz);m.rotation.y=yaw
  m.name='球体ケースの透明面';g.add(m)
 }
 glass.side=T.DoubleSide
 pane(x,front,r-l)
 for(const s of [-1,1]){
  const u=s<0?l:r
  pane(u,(front+.078)/2,front-.078,s*half)
  metal(u,s<0?5.039:5.038,front,.012,top-base,.012,0x91c7d5)
 }
 // 実写0と5の双方で見える縦の継ぎ目。球への印刷は再現しない。
 for(const u of [28.54,30.246,31.98])metal(u,y,front,.008,top-base,.008,0x92bacc)
 const strips=batch(g,incandescent(k.light,[.8,.925,1],1.54,1.18))
 // 写真で明るい線が見える上奥と下の縁。発光特性は未測定。
 for(const [h,z] of [[6.175,.298],[3.886,1.257]]){
  metal(x,h,z-.018,r-l,.029,.031,0x92bacc)
  strips(x,h,z,r-l,.015,.006,0xffffff)
 }
 strips.add().name='ケースの上下の光'
 paint(x,y,.162,r-l,top-base,.161,0x0c749e)
 // 前縁・背後の青い立上りを別部材にする。ケース内の球の配置と標章は既存情報を使う。
 for(const [h,d] of [[3.805,.133],[6.303,.192]])paint(30.265,h,1.381,11.137,d,.022,0x20a6d8)
 // 連合5の上縁と点群の色境界。幅はケースより広く、上の笠木の下端まで続く。
 const ends=[24.33,27.274,30.278,33.279,36.238]
 for(let i=1;i<ends.length;i++){
  const l=ends[i-1],r=ends[i],mid=(l+r)/2
  for(const [a,b] of [[6.416,6.956],[6.956,7.346]])
   paint(mid,(a+b)/2,.055,r-l-.006,b-a-.005,.11,0x20a6d8)
  paint(mid,6.956,.054,r-l-.006,.005,.108,0x157fa7)
  if(i>1)paint(l,6.881,.054,.006,.93,.108,0x157fa7)
  const left=lampAxes[i-1],right=lampAxes[i],center=(left+right)/2
  metal(center,7.57,.072,right-left-.006,.419,.127,0x727984)
  metal(center,7.352,.062,right-left,.017,.105,metalGrey)
  for(const dx of [-1,0,1])for(const h of [7.417,7.687])
   k.rod(center+dx,h,.144,.025,.018,.025,edge,0,half)
 }
 for(const u of [ends[0],ends.at(-1)])metal(u,6.881,.072,.036,.93,.121,0x2399c4)
 // 透明面の上と下の見切り。左右に張り出す元の枠はそのまま使用。
 for(const [height,offset] of [[base,.004],[top,-.004]])
  metal(x,height+offset,1.295,r-l,.008,.051,0x9cc1cc)
}

function drain(k,x,z){
 const {metal,box}=k
 const w=.426,d=.217
 box(x,.001,z,w,.002,d,0x222833)
 for(const s of [-1,1])metal(x+s*.208,.003,z,.009,.006,d,0x424950)
 for(let i=0;i<4;i++)metal(x,.003,z-d/2+.007+i*(d-.014)/3,w-.016,.002,.014,0x959da4)
 for(let j=0;j<26;j++)metal(x+(j-12.5)*.0158,.0025,z,.004,.001,d-.008,0x747a83)
}

// 同棟の実写で確認した庇下の2灯と梁上の灯具。位置は区画別の点群に合わせる。
function lamp(k,x,z,y,up,sign,ceiling){
 const {metal,box,lens,rod}=k
 const p=V(x,y,z)
 const rot=new T.Euler(up?1.011:.487,sign*(up?.504:.457),0,'YXZ')
 const point=(a,b,c)=>V(a,b,c*(up?-1:1)).applyEuler(rot).add(p)
 function part(fn,a,b,c,w,h,d,color){
  const v=point(a,b,c)
  fn(v.x,v.y,v.z,w,h,d,color,rot.y,rot.x)
 }
 part(box,0,0,0,.242,.195,.081,0x2a2c31)
 part(metal,0,0,.045,.25,.201,.01,0x474b51)
 part(lens,0,0,.052,.219,.172,.004,0xfff7dd)
 if(up){
  metal(x,ceiling+.054,z+.085,.071,.145,.028,metalGrey)
  metal(x,ceiling+.121,z+.033,.151,.019,.129,edge)
  for(const h of [ceiling+.015,ceiling+.085])rod(x,h,z+.105,.023,.014,.023,steel,0,half)
 }else{
  const h=ceiling-y-.133
  rod(x,ceiling-h*.5,z,.021,h,.021,steel)
  metal(x,y+.124,z,.117,.018,.061,edge)
 }
 for(const s of [-1,1]){
  part(metal,s*.128,0,0,.008,.181,.088,metalGrey)
  part(box,s*.134,0,0,.005,.027,.027,0x252729)
  const root=up?V(x+s*.066,ceiling+.126,z+.034):V(x+s*.053,y+.123,z)
  metal.bar(root,point(s*.128,0,0),.014,metalGrey,.016)
 }
 if(!up)for(let j=-4;j<=4;j++)part(metal,0,j*.017,.055,.217,.001,.002,0xa59f96)
}
// 同棟の元の斜面に沿わせる。赤十字側と接する区間も同じ断面を用いる。
function canopy(k,edges,dz){
 const {g,metal,rod,light}=k
 const p=[],idx=[]
 const level=z=>3.305+.0415*(z-dz+.597)
 const vert=(x,z,drop)=>p.push(x,level(z+dz)-drop,z+dz)
 const pitch=(a,b)=>(b-a)/Math.round((b-a)/.114)
 for(let i=1;i<edges.length;i++){
  const a=edges[i-1],b=edges[i],n=Math.round((b-a)/.114)
  for(let j=0;j<=4*n;j++){
   const x=a+pitch(a,b)*(Math.floor(j/4)+[0,.23,.56,.79][j%4]),h=[0,.031,.031,0][j%4],t=p.length/3
   vert(x,-.596,h);vert(x,.487,h)
   if(j)idx.push(t-2,t-1,t,t,t-1,t+1)
  }
  metal((a+b)/2,3.341,.494+dz,b-a,.047,.014,edge)
  metal(a,3.243,-.055+dz,.065,.093,1.083,dark,0,-.0415)
  metal(a,3.191,-.055+dz,.085,.012,1.083,metalGrey,0,-.0415)
  if(!dz)for(const s of [1,-1])rod.bar(V(s===1?a+.075:b-.075,3.495,.805),V(s===1?b-.075:a+.075,3.515,-.183),.009,metalGrey)
 }
 if(dz){
  const end=edges.at(-1)
  metal(end,3.243,-.055+dz,.065,.093,1.083,dark,0,-.0415)
  metal(end,3.191,-.055+dz,.085,.012,1.083,metalGrey,0,-.0415)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geometry.setIndex(idx)
 const fold=new T.Mesh(geometry.toNonIndexed(),light.material(10,null,[.251,.258,.297]))
 fold.geometry.computeVertexNormals()
 fold.name=dz?'国連側の折板':'登録側の折板';g.add(fold)
 return (x,z)=>{
  const i=edges.findIndex(u=>u>x)
  if(i<0)return 3.307+.0415*(z-.325)
  const a=i?edges[i-1]:lampAxes[0]+18.908-21.905
  const t=(x-a)/pitch(a,edges[i]),phase=t-Math.floor(t)
  return level(z)-.031*Math.max(0,Math.min(1,phase/.23,(.79-phase)/.23))
 }
}
function lowerUN(k,S){
 const ceiling=canopy(k,lampAxes,.922184)
 // 両袖の中央で横長の照明が見える。
 for(const x of [25.842,34.66]){
  k.metal(x,3.199,.604,.971,.033,.102,metalGrey)
  k.lens(x,3.18,.604,.934,.006,.083,0xfffbed)
  for(const s of [-1,1]){
   const u=x+s*.367,h=ceiling(u,.604)
   k.rod(u,(3.215+h)/2,.604,.016,h-3.215,.016,steel)
  }
 }
 for(const [i,x] of lampAxes.entries()){
  // 中間3箇所には上向き投光器が無い。両端には外向きの1灯だけ見える。
  for(const sign of [-1,1]){
   const z=[.654,.647,.647,.676,.667][i]
   lamp(k,x+sign*.157,z,3.071,false,sign,ceiling(x+sign*.157,z))
   if((i===0&&sign===-1)||(i===4&&sign===1)){
    const u=i===0?24.112:36.441
    lamp(k,u,1.693,3.777,true,sign,3.461)
    S.beam(u,3.811,1.67,.218,[.72,.669,.513],3.8,.683,[sign*.393,.811,-.451])
   }
  }
  S.beam(x,3.024,.692,.372,[1.516,1.163,.751],4.07,.625,[0,-.874,.418])
 }
}

export function unitedFront(S,glass,shades){
 const k=kit(S.g,S.light,'P30 国連パビリオン正面')
 // 同棟の他の区画の三角形と配列長は維持する。
 const ids=S.cut['3-60-0']
 if(!ids.includes(2612)||!ids.includes(2613))throw Error('国連館の元形状を確認')
 ids.push(2,3,4,17,18,19,107,108,109,110,111,112,113,114,119,120,121,122,
          135,136,190,191,192,201,202,2614,2615,2616,2617)
 cladding(k)
 ring(k,shades)
 boards(k)
 doors(k)
 vitrine(k,glass)
 drain(k,30.273,.569)
 lowerUN(k,S)
 k.add()
}

const openings=[[1.024,3.713],[4.09,6.793]]
// 外壁の粒状の濃淡は実写0、1に基づく近似。標示を含む外観写真を貼らない。
function registrationSkin({g,light,metal,rod},edges){
 const panel=light.material(9,null,[1.16,1.16,1.18])
 const shader=`
 float aggregate(vec2 cell){
  vec3 h=fract(cell.xyx*vec3(.157,.217,.113));
  h+=dot(h.zxy,h+28.73);
  return fract((h.x+h.z)*h.y)-.5;
 }
 float facets(vec2 st){
  vec2 f=smoothstep(vec2(0.),vec2(1.),fract(st)),p=floor(st);
  return mix(mix(aggregate(p),aggregate(p+vec2(1,0)),f.x),
             mix(aggregate(p+vec2(0,1)),aggregate(p+vec2(1,1)),f.x),f.y);
 }
 `
 panel.fragmentShader=panel.fragmentShader.replace('void main(){',shader+'void main(){').replace('vec3 base=tint*col;',`
  vec2 wallUV=vec2(dot(P.xz,vec2(-.9590849,-.2831188)),P.y*1.17);
  vec2 footprint=fwidth(wallUV);
  float unit=max(footprint.x,footprint.y);
  float pattern=.212*facets(wallUV*8.)+.277*facets(wallUV*24.)*(1.-smoothstep(.014,.047,unit))
        +.287*facets(wallUV*54.)*(1.-smoothstep(.004,.016,unit));
  vec3 base=tint*col*(1.+pattern*(1.-smoothstep(.056,.155,unit)));`)
 const wall=batch(g,panel)
 // 隣接するP31の立面写真でも続いて見える高さ約0.45mの横目地。
 const levels=[3.369,3.494,3.944,4.394,4.844,5.294,5.744,6.194,6.644,7.094,7.344]
 const rim=[-2.3644,...edges.slice(1)]
 for(let i=1;i<rim.length;i++){
  const l=rim[i-1],r=rim[i],x=(l+r)/2
  for(let j=1;j<levels.length;j++){
   const lo=levels[j-1],hi=levels[j]
   wall(x,(lo+hi)*.5,-.912,r-l-.001,hi-lo-.004,.016,0x9c9b9c)
   if(j>1)wall(x,lo,-.913,r-l-.001,.004,.014,0x66676a)
  }
  metal(x,7.57,-.85,r-l-.006,.419,.127,0x727984)
  metal(x,7.352,-.86,r-l,.017,.105,metalGrey)
  for(const dx of [-1,0,1])for(const y of [7.417,7.687])
   rod(x+dx,y,-.778,.025,.018,.025,edge,0,half)
 }
 // 免税・当日登録の下段。白い看板の背面は -0.9175m。
 for(const [l,r] of [[-2.3644,1.024],[6.793,9.905]]){
  const x=(l+r)/2
  wall(x,1.585,-.934,r-l,3.17,.032,0x949395)
 }
 wall(3.9015,1.59,-.915,.159,3.16,.018,0x99989a)
 wall.add().name='登録窓口の外壁'
}
function registrationDoors(k){
 const {box,metal,rod}=k
 for(const [l,r] of openings){
  const w=r-l,c=(l+r)/2
  metal(c,3.094,-2.493,w,.044,.073,steel)
  box(c,3.2,-2.571,w,.174,.064,0x2c3039)
  box(c,3.185,-1.725,w,.13,1.62,0x333640)
  for(let j=0;j<23;j++)metal(c+(j-11)*.112,3.106,-1.726,.05,.028,1.562,0x555a61)
  metal(c,3.137,-.951,w,.074,.06,metalGrey)
  for(const s of [-1,1]){
   const side=c+s*w*.5
   const x=side-s*.124
   const len=(w-.161)/2,face=-2.465+len
   box(side+s*.016,1.572,-1.727,.032,3.146,1.612,0x424650)
   metal(side-s*.037,1.57,-.921,.074,3.14,.057,metalGrey)
   metal(side-s*.041,1.556,-2.478,.082,3.076,.067,steel)
   // 入口写真0、1、4は左右とも扉が手前に開いている。角度のアニメーションはしない。
   box(x,1.55,(face-2.465)/2,.058,3.003,len,0x494d55)
   metal(x,1.55,face+.004,.062,3.003,.008,0x55585c)
   for(const h of [.247,1.412,2.884])rod(x+s*.03,h,-2.46,.032,.13,.032,steel)
   metal(x,1.035,face+.011,.036,.207,.006,steel)
   rod(x-s*.047,1.027,face-.094,.036,.036,.036,steel,0,0,half)
   rod.bar(V(x-s*.063,1.027,face-.094),V(x-s*.063,1.006,face-.234),.022,steel)
  }
 }
 // 中央の柱。扉と掲示の境にはステンレスの細い角材が立つ。
 box(3.9015,1.585,-1.749,.377,3.17,1.662,0x777980)
 // 中央の白い掲示は会期中の写真0、1、4に共通。文面及び図版は保留。
 k.paint(3.995,1.855,-.861,.403,.296,.006,0xf0f1f1)
 metal(3.9015,.059,-.91,.149,.118,.046,0xb1b1ac)
 for(const s of [-1,1]){
  metal(3.9015+s*.107,1.583,-.892,.063,3.166,.057,0x666c72)
  const u=3.9015+s*2.994
  metal(u,1.585,-.758,.073,3.17,.073,0xaaa9a1)
  for(const h of [.255,1.688]){
   metal(u,h,-.852,.034,.041,.116,metalGrey)
   metal(u+s*.04,h,-.911,.092,.041,.012,steel)
   rod(u+s*.069,h,-.898,.017,.014,.017,dark,0,half)
  }
 }
 drain(k,3.9,-.36)
}
function registrationCanopy(k,light,local){
 const edges=[-2.104,.91,3.903,6.895,9.905]
 registrationSkin(k,edges)
 const ceiling=canopy(k,edges,0)
 for(let i=1;i<edges.length;i++){
  const a=edges[i-1]
  const z=i>2?-.30:-.312
  for(const s of [-1,1]){
   if(i===1&&s<0)continue
   const u=a+s*.16
   lamp(k,u,z,3.057,false,s,ceiling(u,z))
   lamp(k,u,.755,3.752,true,s,3.461)
  }
  const axis=(y,z)=>[.2831188*z,y,-.9590849*z]
  const t=i===1?a+.16:a-.17
  light.rig.line(local(t,3.024,z+.038),local(a+.17,3.024,z+.038),[1.635,1.273,.852],4.15,.634,0,axis(-.874,.418))
  light.rig.line(local(t,3.779,.72),local(a+.17,3.779,.72),[1.533,1.218,.821],4.34,.719,0,axis(.845,-.537))
 }
}

export function registrationFront(group,light,local){
 const k=kit(group,light,'P32 登録窓口正面')
 registrationDoors(k)
 registrationCanopy(k,light,local)
 k.add()
}
