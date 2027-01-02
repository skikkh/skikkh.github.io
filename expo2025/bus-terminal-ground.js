import {record,follow} from './ext-l-ink.js'
import {road,walk,stand,connection,guidingLines} from './terminal-edges.js'
// 西ゲート座標。51357380、51357381と団体受入マニュアル6頁。
// タクシー専用路と外周道路は各既存面を使う。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
const steel=0xb3b5b8,white=0xe8e8e4,paint=0xcbcdc9
function asphalt(group,light,name,points,walks=[],island=[]){
 const geometry=new T.BufferGeometry(),pos=[],indices=[],colors=[]
 const plane=ring=>ring.map(([x,z])=>new T.Vector2(x,z))
 function surface(path,k,hole=[]){
  const base=pos.length/3
  const faces=T.ShapeUtils.triangulateShape(plane(path),hole.length?[plane(hole)]:[])
  for(const [a,b,c] of faces)indices.push(base+a,base+c,base+b)
  for(const [x,z] of path.concat(hole)){
   pos.push(x,.0035,z)
   if(walks.length)colors.push(k,k,k)
  }
 }
 // 既設の歩道色を基準に、オルソで読める車路と待機通路の相対明度だけを反映。
 surface(points,1.30,island)
 for(const walk of walks)surface(walk,1)
 if(island.length)surface(island,1.56)
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 if(colors.length)geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 const m=light.material(17,null,[.249,.255,.267],!!colors.length)
 m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',
  'vec3 base=tint*col*(.785+.242*texture2D(grain,P.xz*.81).g+.174*texture2D(grain,P.xz*2.7).r);')
 const mesh=new T.Mesh(geometry,m)
 mesh.name=name
 group.add(mesh)
}
// 51357380を西ゲート軸に投影。上屋を挟む濃い待機通路と、明るい車路で頂点を共有する。
// 第1の環道側は taxi-access、taxi-dawn-road の出庫端、outer-walk の車道端で切る。
function firstGround(group,light){
 asphalt(group,light,'乗降場・第1乗車側と中待機列',road,[walk,stand],
  Array.from({length:128},(_,i)=>circle(12.52,i*Math.PI/64)))
}
// オルソ上の環道の明部を同心円に当てはめた値。1画素約0.37～0.44m。線幅は近似。
const circle=(r,a)=>[-197.74+r*Math.cos(a),213.72+r*Math.sin(a)]
function firstPaint(group,material){
 // 塗膜の側面・底面は作らず、環道と中待機列を1回で描く。
 const put=batch(group,material,new T.PlaneGeometry().rotateX(-Math.PI/2))
 function line([x,z],[u,v],w=.15){
  put((x+u)/2,.009,(z+v)/2,Math.hypot(x-u,z-v),1,w,paint,-Math.atan2(v-z,u-x))
 }
 const tau=2*Math.PI
 // 出庫端の既存面は環道の外円に少し入る。白線はその手前で止める。
 const clear=([x,z])=>x> -213.54||z>209.28
 for(const r of [12.52,18.83]){
  for(let i=0;i<128;i++){
   const p=circle(r,tau*i/128),q=circle(r,tau*(i+1)/128)
   if(clear(p)&&clear(q))line(p,q,.19)
  }
 }
 // 半径13～18.5mの各断面で38周期。内側から外側へ約17度進む直線。
 for(let i=0;i<38;i++){
  const a=i*tau/38,p=circle(12.52,a-.06),q=circle(18.83,a+.241)
  if(!clear(q)){
   const t=Math.max((-213.39-p[0])/(q[0]-p[0]),(209.43-p[1])/(q[1]-p[1]))
   q[0]=p[0]+t*(q[0]-p[0]);q[1]=p[1]+t*(q[1]-p[1])
  }
  line(p,q,.46)
 }
 // A/B、C/D間の囲い。斜めの個別枠とD-1～6は既設のまま。
 for(const [lo,hi,z,v] of [[-150.18,36.65,204.75,226.60],[-155.65,11.08,137.20,159.05]]){
  const r=8
  for(const y of [z,v])line([lo+r,y],[hi-r,y])
  for(const x of [lo,hi]){
   line([x,z+r],[x,v-r])
   for(const y of [z,v]){
    const dx=x===lo?r:-r,dz=y===z?r:-r
    const corner=i=>[x+dx*(1-Math.cos(i*tau/48)),y+dz*(1-Math.sin(i*tau/48))]
    for(let i=0;i<12;i++)line(corner(i),corner(i+1))
   }
  }
 }
 // A列端、環道へ入る分岐の山形。先端で解像しない部分は延長しない。
 for(let i=0;i<7;i++){
  const x=-166.6-2.04*i,w=.65+.31*i
  for(const dir of [-1,1])line([x,233.04],[x-w,233.04+dir*w],.39)
 }
 // B-9端の導流帯。オルソの両縁を別々に追う。歩道側の内周と環道側の白線をつながない。
 for(const [x,z,u,v] of [
  [-145.23,194.81,-146.38,193.96],[-147.08,195.19,-149.25,194.38],[-148.77,195.88,-151.85,195.39],
  [-150.85,197.12,-153.35,196.95],[-152.08,198.5,-154.86,198.5],[-153.08,199.88,-156.17,199.85],
  [-153.69,201.35,-157.57,201.3],[-154.23,202.81,-158.5,202.75],[-154.69,204.35,-159.33,204.28],
  [-155.08,205.81,-159.82,205.73],[-155.38,207.35,-159.85,207.19],[-155.69,208.73,-159.85,208.58],
  [-155.92,210.12,-159.92,209.58],[-156.31,211.5,-160.23,210.65],[-156.77,212.81,-160.46,211.58],
  [-157.31,214.04,-160.92,212.38],[-158.15,215.19,-161.36,213.27],[-159.15,216.27,-162.15,213.93],
  [-160.23,217.12,-163.01,214.4],[-161.38,217.81,-163.82,214.85],[-162.62,218.27,-164.56,215.17],
  [-163.92,218.58,-165.48,215.33],[-165.23,218.81,-166.25,215.46],[-166.54,218.81,-167.05,215.58],
  [-167.85,218.5,-167.91,215.35],[-169.15,218.12,-168.77,215.12],[-170.38,217.5,-169.63,214.88],
  [-171.54,216.73,-170.54,214.53],[-172.46,215.58,-171.24,213.69],[-173.23,214.27,-171.99,212.79],
  [-173.77,212.88,-172.73,211.85]
 ])line([x,z],[u,v],.43)
 // C-8、D-9から環道に向かう分離線の起点。中待機列末端と外周の三角形。
 for(const [x,z,u,v] of [
  [-158.85,159.18,-161.97,151.62],[-160.24,159.65,-163.26,153.97],[-161.64,160.02,-164.37,155.82],
  [-163.06,160.43,-165.4,157.47],[-164.58,161.08,-166.52,159.41],[-166.07,162,-167.44,160.99],
  [-167.62,163.23,-168.35,162.71],[-161.97,151.62,-156,150.97]
 ])line([x,z],[u,v],.41)
 line([-161.97,151.62],[-183.77,189.32],.15)
 for(const [x,z,u,v] of [[-155.39,226.35,-154.18,225.43],[-158,226.35,-154.65,224.12],
  [-160.75,226.35,-155.29,222.72],[-163.45,226.35,-157.86,222.92],[-165.84,226.32,-161.18,223.96],
  [-168.17,226.05,-164.14,224.72],[-170.55,225.43,-167.39,224.57]])line([x,z],[u,v],.43)
 line([-155.29,222.72],[-150.37,220.91],.17)

 // A・Cの各6本の直進標示。先端方向は入庫側から環道へ。B・Dは判読できず置かない。
 for(const [x,z] of [[24.76,229.85],[-5.09,229.83],[-39.19,229.87],[-70.67,229.88],[-96.67,229.78],[-124.39,229.81],
  [-.28,162.24],[-31.22,162.28],[-60.85,162.24],[-91.57,162.38],[-120.25,162.31],[-150.8,162.35]]){
  line([x+2.54,z],[x-.92,z],.207)
  for(const t of [-1,1])line([x+.05,z+t*.202],[x-2.16,z],.205)
 }
 // 第2連絡歩道脇の進入車線。直線で読める導流帯だけ、隣の道路端の手前まで。
 line([-209.22,256.1],[-209.22,436.6],.17)
 line([-213.02,256.1],[-213.02,316.2],.17)
 for(let i=0;i<28;i++){
  const q=258.74+2.065*i
  line([-213.03,q],[-215.65,q-2.62],.43)
 }
 put.add().name='乗降場・環道と待機列の白線'
}
function stroke(put,x,z,u,v,width=.127,k=paint){
 put((x+u)*.5,.011,(z+v)*.5,Math.hypot(x-u,z-v),.011,width,k,-Math.atan2(v-z,u-x))
}
// 西の第2専用。第1の上屋・案内紙・材料には接続しない。
import {incandescent as westSecondLamp229} from './fixtures.js'
import {fixedPrint as westSecondPrint229} from './static-memory.js'

// 4月の第2北側、7月の団体バス乗務員と西ゲートからの歩行写真。
// 南から1～8、北は9～16。土台の実寸・膜の厚さ・器具の寸法は概形。
function tent(S,kit,x,z){
 const {body,near,wire,bulb,tag,ground}=kit
 const width=21.45,depth=21.23,b=width/2,e=depth/2
 const west=x> -167,north=z>465,band=west?(north?0x159e99:0xc73544):(north?0xedbb2a:0x206db8)
 const y=.0035,h=4.31,rise=3.81,len=Math.hypot(b,rise),a=Math.atan2(rise,b)
 const alloy=0xbec3c4,grey=0x808789,trim=0xd3d5d3,ink=0x424542
 const pt=(u,H,v)=>new T.Vector3(x+u,H,z+v)
 const rod=(p,q,w,k)=>near.bar(pt(...p),pt(...q),w,k)
 const cable=(p,q,w,k)=>wire.bar(pt(...p),pt(...q),w,k)
 const row=j=>3*(j-3.5)
 const roof=u=>h+rise*(1-Math.abs(u)/b)
 body(x,h+rise+.025,z,.157,.113,depth+.04,trim)
 for(const s of [-1,1]){
  const u=s*b,code=(west?3:1)+(s===1?1:0)
  // 棟は南北方向。布面・軒の見付け・軒先の返しは別の断面。
  body(x+u/2,h+rise/2,z,len+.081,.043,depth,0xecece7,0,0,-s*a)
  body(x+u,h-.101,z,.187,.247,depth+.023,white)
  near(x+u+s*.078,h-.188,z,.092,.062,depth+.04,trim)
  ground(x+u,.009,z,3.09,1,22.89,0x69b2bc)
  for(const scale of [.27,.57,.84]){
   const q=u*scale
   near(x+q,roof(q)-.121,z,.055,.076,depth-.12,alloy)
  }
  for(let j=0;j<8;j++){
   const v=row(j),X=x+u,V=z+v,n=north?j+9:j+1
   const edge=j===0||j===7
   const base=north&&!west&&j===0&&s===1?.91:1.32
   // 同じ柱心・台座を歩行判定にも渡す。ゲート側が歩行者半径を足す。
   S.stop(X,V,.878,.878)
   body(X,y+base/2,V,.878,base,.878,band)
   const low=code===2&&n===9,notice=code===2&&n===5
   const center=y+base*(low?.51:.617),height=base*(low?.636:.435)
   if(!low&&!notice)body(X,center,V,.884,height,.884,0xf0f0eb)
   else{
    // 2-9は低い脚の内側に白札。2-5の通路と反対の一面は掲示紙で、番号を重ねない。
    const w=low?.785:.878
    for(const d of [-1,1]){
     if(notice&&d===-1)near(X-.441,.938,V,.004,.708,.534,0xe5e6de)
     else body(X+d*.441,center,V,.004,height,w,0xf0f0eb)
     body(X,center,V+d*.441,w,height,.004,0xf0f0eb)
    }
   }
   // 一面の数字を小さな共通の字形から組む。声掛け用の営業案内やQRは転写しない。
   for(const dir of [-1,1]){
    if(!notice||dir>0)tag(X+dir*.446,center,V,dir*Math.PI/2,code,n,height)
    tag(X,center,V+dir*.446,dir>0?0:Math.PI,code,n,height)
   }
   body(X,(h+base+y)*.5,V,.244,h-base-y,.164,trim)
   near(X,h-.331,V,.271,.216,.19,alloy)
   near(X,y+base+.019,V,.891,.038,.891,0xbabdbb)
   near(x+u*.5,h+rise*.5-.162,V,len,.25,.122,alloy,0,0,-s*a)
   rod([u,h-1.23,v],[u*.734,roof(u*.734)-.15,v],.108,alloy)
   wire(X-s*.114,h-1.22,V,.075,.195,.143,grey)
   wire(x+u*.5,h+rise*.5-.285,V,len-.11,.035,.164,grey,0,0,-s*a)
   if(s===1)wire(x,h+rise-.198,V,.28,.275,.154,grey)
   if(j===0||j===6){
    for(const dir of [-1,1]){
     const w=dir<0?v:v+3,t=dir<0?v+3:v
     cable([u+s*.24,.438,w-dir*.4],[u+s*.08,h-.24,t],.021,alloy)
     cable([u,h-.235,w],[u*.57,roof(u*.57)-.158,t],.019,grey)
     cable([u*.57,roof(u*.57)-.158,w],[0,h+rise-.155,t],.019,grey)
    }
   }
   if(edge){
    const q=u+s*.233
    // 角の雨樋と曲がり、留め金。
    rod([q,1.61,v],[q,h-.163,v],.087,white)
    rod([q,1.61,v],[u+s*.51,1.53,v],.087,white)
    rod([u+s*.51,.146,v],[u+s*.51,1.53,v],.087,white)
    for(const H of [1.85,3.41])wire(x+q,H,V,.122,.042,.122,grey)
    wire(x+u+s*.51,.135,V,.102,.07,.104,ink)
   }
   if(!edge){
    const r=u*.575,H=roof(r)-.32
    wire(x+r,H-.083,V,.098,.205,.095,grey)
    near(x+r,H-.213,V,.26,.119,.246,0x848682)
    bulb(x+r,H-.285,V,.231,.042,.219,white)
   }
   if(north&&!west&&s===1&&j===0){
    near(X,1.22,V,.76,.607,.626,0xd3d3cb)
    wire(X+.201,1.208,V-.318,.042,.09,.013,ink)
   }
  }
 }
}

function secondTentNumbers229(parent){
 const pos=[],uv=[],idx=[]
 function stamp(x,y,z,a,code,num,band){
  const s=Math.sin(a),c=Math.cos(a),text=code+'-'+num
  const h=Math.min(.371,band*.84),w=Math.min(.192,h*.565)
  for(let j=0;j<text.length;j++){
   const k=text[j]==='-'?10:+text[j]
   const u=(j-text.length/2)*w,n=pos.length/3
   for(const [p,q] of [[0,0],[1,0],[1,1],[0,1]]){
    const t=u+p*w
    pos.push(x+c*t,y+(q-.5)*h,z-s*t)
    uv.push((k*56+1+p*54)/616,(1+q*94)/96)
   }
   idx.push(n,n+1,n+2,n,n+2,n+3)
  }
 }
 function finish(light){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  const tex=new T.Texture(),mat=follow(light.material(10,tex,[1,1,1]),tex)
  mat.side=T.FrontSide
  const mesh=new T.Mesh(g,mat)
  mesh.name='第2・団体集合の土台番号'
  mesh.onBeforeRender=(_r,_s,_c,_g,m)=>{
   if(m!==mat||tex.image)return
   const page=document.createElement('canvas')
   page.width=924;page.height=144
   const ctx=record(page,page.getContext('2d',{alpha:false}))
   ctx.scale(1.5,1.5)
   ctx.fillStyle='#f0f0eb';ctx.fillRect(0,0,616,96)
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#24282d'
   ctx.font='bold 82px Arial, sans-serif'
   for(let i=0;i<11;i++)ctx.fillText(i===10?'-':String(i),28+56*i,51,49)
   tex.image=page;tex.anisotropy=4;westSecondPrint229(tex);tex.needsUpdate=true
  }
  parent.add(mesh)
 }
 return {stamp,finish}
}

function secondBusNorth229(S,kit){
 const {body,near,wire,ground}=kit
 // 正射で二つずつ明るい足元、4月の正面写真で暗い筐体と二脚。
 // 到着状況や紙面は日・時刻・個々の団体に依存するので表示しない。
 for(const x of [-145.77,-152.15,-158.3,-164.5,-170.75,-177.13,-183.36,-189.45]){
  const v=494.12
  for(const s of [-1,1]){
   const u=x+s*.934
   body(u,.864,v,.132,1.72,.154,0x41484a)
   body(u,.0435,v,.771,.08,.784,0xadaeaa)
   S.stop(u,v,.771,.784)
   near(u,1.32,v+.144,.154,.604,.069,0x6c7273)
  }
  S.stop(x,v,2.19,.228)
  body(x,1.801,v,2.19,1.287,.183,0x4e5557)
  body(x,1.805,v-.097,2.033,1.123,.023,0x30414a)
  near(x,1.251,v-.114,2.031,.084,.014,0x8a9598)
  near(x,1.705,v+.129,2.04,.109,.071,0x757a79)
  near(x,2.458,v,2.227,.04,.22,0x7e8485)
 }
 // 北の低棟。正射の主屋の外形だけを使う。車の退出軌跡に近い別棟は保留。
 const low=(a,b,v,d,h)=>{
  const x=(a+b)*.5,w=b-a
  S.stop(x,v,w,d)
  body(x,(h+.0035)*.5,v,w,h-.0035,d,0xcacbc7)
  body(x,h+.086,v,w+.25,.172,d+.25,0xbfc2c1)
  // 正面と斜めから見える折板。山の幅と間隔は現地写真の壁高に対する比から近似。
  const count=Math.round(w/.42)
  for(let i=0;i<count;i++)wire(a+(i+.5)*w/count,h+.166,v,.121,.121,d+.249,0xc7c9c8,0,0,Math.PI/4)
  near(x,.17,v,w+.08,.33,d+.05,0x8c8f8c)
  for(const s of [-1,1]){
   const p=v+s*(d/2+.043)
   near(x,h-.093,p,w+.1,.178,.095,0xa5a7a4)
   for(const u of [a,b])near(u,h/2+.12,p,.073,h-.24,.107,0xa3a6a5)
  }
 }
 low(-186.95,-145.87,517.71,9.99,3.44)
 // 第2の北側と東側の縦向き白枠。写真の切れた端部へ延長しない。
 const segment=(x,z,u,v,w=.112,k=paint)=>ground((x+u)/2,.0145,(z+v)/2,Math.hypot(x-u,z-v),1,w,k,-Math.atan2(v-z,u-x))
 function outline(x,z,u,v,w){
  const a=Math.atan2(v-z,u-x),c=Math.cos(a)*w/2,s=Math.sin(a)*w/2
  for(const t of [-1,1]){
   segment(x-s*t,z+c*t,u-s*t,v+c*t)
   const [k,l]=t>0?[x,z]:[u,v]
   segment(k-s,l+c,k+s,l-c)
  }
 }
 // 3列それぞれの濃度断面から求めた間隔と向き。柵側で既存の縁線と共用する部分は開ける。
 for(let j=0;j<9;j++){
  const z=556.44+25*j
  outline(-189.19,z-6.49,-187.22,z+6.49,3.55)
  const t=551.75+25*j
  segment(-151.36,t-6.36,-149.37,t+6.89)
  segment(-149.37,t+6.89,-146.46,t+6.45)
  segment(-151.36,t-6.36,-147.88,t-6.89)
  segment(-147.88,t-6.89,-146.45,t+2.57)
 }
 for(let j=0;j<26;j++){
  const z=547.78+7.5*j
  outline(-177.16,z-3.07,-165.69,z+3.07,3.50)
 }
 segment(guidingLines.d,495.87,-192.81,495.87,.265,0xdabc65)
 segment(-192.81,495.87,-192.81,435.37,.265,0xdabc65)
}
export function terminalGround(S){
 const {light,group}=S
 firstGround(group,light)
 // 第2へは同じゲート座標の別グループを使う。第1の近景を遠くまで表示し続けない。
 const second=new T.Group()
 second.name='乗降場・第2交通ターミナル'
 second.position.copy(group.position);second.rotation.copy(group.rotation);group.parent.add(second)
 asphalt(second,light,'乗降場・団体バス南北',[
  [-18,430.32],[-18,819.04],[-197.63,819.04],[-197.63,430.32]
 ])
 // 連絡歩道の車道側。外周の分岐では、乗降場側の導流帯を越えて延ばさない。
 // 入口で第1に、北寄りで taxi-dawn-road の車道端に合わせる。
 const entry=[[-208.96,255.62],[-218.1315,255.62],[-217.883,257.644],[-216.363,272.158],
  [-216.04,275.591],[-215.938,294.931],[-216.12,305.071],[-216.695,313.875],
  [-217.5,321.02],[-217.5,385.24],[-216.938,386.256],[-216.009,388.135],
  [-215.167,390.046],[-214.406,391.987],[-213.724,393.959],[-213.124,395.966],
  [-212.628,398.075],[-212.329,400.264],[-212.249,402.449],[-212.331,404.566],
  [-212.489,406.601],[-212.654,408.582],[-212.789,410.538],[-212.879,412.483],
  [-212.918,414.43],[-212.921,416.389],[-212.921,440.45],[-208.96,440.45]]
 asphalt(second,light,'乗降場・西ゲート連絡歩道',entry,connection)
 const material=light.material(17,null,[1,1,1])
 material.polygonOffset=true;material.polygonOffsetFactor=-.22;material.polygonOffsetUnits=-4
 firstPaint(group,material)
 // 進入路から続く舗装は残し、区画線とテントだけを従来の距離で切り替える。
 const detail=new T.Group()
 detail.name='乗降場・第2の区画線とテント'
 second.add(detail)
 // 白線は上面だけを張る。元の矩形の上端と材質を保持する。
 const plane=new T.PlaneGeometry().rotateX(-Math.PI/2)
 const lines=batch(detail,material,plane.clone().translate(0,.5,0))
 const close=new T.Group(),middle=new T.Group()
 close.name='第2・テントと集合番号の近景'
 middle.name='第2・テントの梁と灯具'
 detail.add(middle,close)
 const alloy=light.material(10,null,[1,1,1]),shape=new T.BoxGeometry()
 const body=batch(detail,alloy,shape),near=batch(middle,alloy,shape),wire=batch(close,alloy,shape)
 const lamp=westSecondLamp229(light,[1,.975,.923],1.24,.7)
 const bulb=batch(middle,lamp,new T.CylinderGeometry(.5,.5,1,8))
 const plate=secondTentNumbers229(close)
 const ground=batch(detail,material,plane),kit={body,near,wire,bulb,tag:plate.stamp,ground}
 for(const x of [-154.2,-180.65])for(const z of [452.88,479.72])tent(S,kit,x,z)
 secondBusNorth229(S,kit)
 body.add().name='乗降場・団体待機テント4張'
 ground.add().name='第2・足元の色帯と北側の車室'
 near.add().name='第2・門型の梁と軒先'
 wire.add().name='第2・交差材と取付金具'
 bulb.add().name='第2・膜屋根の下の灯具'
 plate.finish(light)
 // 白線は解像した繰返し区間。番号と当日割当ては読めない。端の不整形枠は保留。
 for(const [x,dir,lo,hi,pitch] of [[-32.37,-1,474,746,5],[-76.93,1,478,742,5],[-88.45,-1,464,747,4.75],[-132.82,1,465,748,5]]){
  for(let z=lo;z<hi;z+=pitch){
   const side=x<-80?1:-1
   stroke(lines,x,z,x+dir*8.59,z+side*8.59)
   stroke(lines,x+dir*8.59,z+side*8.59,x+dir*10.55,z+side*6.64)
  }
 }
 for(const x of [-32.37,-51.6,-57.46,-76.93,-88.45,-107.41,-113.62,-132.82]){
  stroke(lines,x,463.4,x,745.4,.107)
 }
 // 南端の横断部と連絡路側に並ぶ点字誘導の黄線。
 for(let k=0;k<8;k++)stroke(lines,-78.4,448.84+.92*k,-88.86,448.84+.92*k,.456)
 // 51357380。Aの外側、B・Cの間、Dの黄柵側。白い横断帯の上は空ける。
 const {a,bc,d,aEnd,bcEnd,dEnd}=guidingLines
 for(const [x,lo,hi] of [[a,435.247,aEnd],[bc,435.247,448.3],[bc,455.7,bcEnd],[d,435.247,dEnd]]){
   stroke(lines,x,lo,x,hi,.28,0xd4ac58)
 }
 for(const [x,z,u,v] of [[a+.14,435.1,-205.22,435.1],[-205.22,435.1,-205.22,256.59],
  [-205.22,256.59,-201.93,252.07],[-201.93,252.07,55.14,252.07],[55.14,252.07,55.14,190.41]]){
  stroke(lines,x,z,u,v,.293,0xe1b550)
 }
 lines.add().name='乗降場・団体バス枠と横断部'
 return (x,z,y)=>{
  detail.visible=Math.hypot(Math.max(0,x-55,-209-x),Math.max(0,247-z,z-820),y)<554
  const range=Math.hypot(Math.max(0,x+141,-194-x),Math.max(0,440-z,z-524),Math.max(0,y-8.5))
  middle.visible=range<225
  close.visible=range<76
 }

}
