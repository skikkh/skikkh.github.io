// C06 EXPO2025 デジタルウォレットパーク。2025年8月の会期中の姿。
// 受付のテント → 階段 → 記念撮影室 → デッキ → レジェンドラウンジ → テラス → 階段 → 景品・撮影機。
import * as T from './lib/three.module.min.js'
import {assembly,site,frame,finish,pane,printed,M,Z} from './hall-c06-kit.js'
import {printSheet,posters} from './hall-c06-print.js'
import {wallCut} from './hall-c06-walls.js'
import {entrance} from './hall-c06-entrance.js'
import {rooms} from './hall-c06-rooms.js'
import {terrace} from './hall-c06-terrace.js'
import {walletFront} from './ext-d-wallet-front.js'
import {ground} from './hall-c06-floor.js'

export function installHall({meshes,light,mobile=false}){
  const solid=assembly(),glass=assembly(),sheet=printSheet(mobile),prints=posters(sheet.at)
  const blocks=[],seats=[]
  // 掲示の向きは面の外向き。center は中心 [u,y,v]、幅から高さを決める。
  const ways={'u+':[0,0,-1],'u-':[0,0,1],'v+':[1,0,0],'v-':[-1,0,0]}
  function sign(F,name,way,center,width,zone,{glow=0,shade=1,height,tilt=0,yaw=0}={}){
    const h=height||width/sheet.at[name].ratio,d=ways[way],o=F.at(0,0,0)
    const go=(u,y,v)=>{const p=F.at(u,y,v);return [p[0]-o[0],y,p[2]-o[2]]}
    let r=d.slice();if(yaw){const c=Math.cos(yaw),s=Math.sin(yaw);r=[d[0]*c-d[2]*s,0,d[0]*s+d[2]*c]}
    // 外向き＝右×上。tilt は上端を奥へ倒す角度。
    const out=[-r[2],0,r[0]],up=[-out[0]*Math.sin(tilt),Math.cos(tilt),-out[2]*Math.sin(tilt)]
    const R=r.map(e=>e*width),U=up.map(e=>e*h)
    const a=[0,1,2].map(i=>center[i]-R[i]*.5-U[i]*.5)
    prints.put(name,F.at(...a),go(...R),go(...U),zone,glow,shade)
  }
  const kit={solid,glass,sign,M,Z,mobile,
    // 天面へ置く札。左下・右下・左上の角を世界座標で渡す。
    lay:(name,a,r,u,zone)=>prints.put(name,a,r.map((e,i)=>e-a[i]),u.map((e,i)=>e-a[i]),zone),
    // 通れない範囲。棟の座標の矩形で、人の半身ぶんは床の判定側で足す。
    block:(F,u0,u1,v0,v1)=>blocks.push([F,Math.min(u0,u1),Math.max(u0,u1),Math.min(v0,v1),Math.max(v0,v1)]),
    seat:(kind,F,u,y,v,turn=0,tone)=>seats.push([kind,F,u,y,v,turn,tone])}
  entrance(kit);rooms(kit);terrace(kit);walletFront(kit)

  const body=finish(light),clear=pane(light),paper=printed(light,sheet.map)
  const added=[]
  function add(geometry,material,name,instances){
    const mesh=instances?new T.InstancedMesh(geometry,material,instances):new T.Mesh(geometry,material)
    mesh.name=name;mesh.userData={hall:'C06'}
    added.push(mesh);meshes.push(mesh)
    return mesh
  }
  const main=add(solid.geometry(),body,'C06 部材')
  add(prints.geometry(),paper,'C06 掲示')
  for(const [kind,build] of Object.entries(lawnSeats)){
    const list=seats.filter(e=>e[0]===kind)
    if(!list.length)continue
    const g=assembly();build(g.use(frame(0,0,0),kind==='armchair'||kind==='lowTable'?Z.lounge:Z.tent),mobile)
    const mesh=add(g.geometry(),body,'C06 '+kind,list.length)
    const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),tone=new T.Color()
    list.forEach(([,F,u,y,v,turn,k],i)=>{
      q.setFromAxisAngle(up,turn-Math.atan2(F.s,F.c))
      mesh.setMatrixAt(i,m.compose(new T.Vector3(...F.at(u,y,v)),q,one))
      mesh.setColorAt(i,k?tone.setRGB(...k):tone.setRGB(1,1,1))
    })
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
    mesh.computeBoundingSphere()
  }
  const window=add(glass.geometry(),clear,'C06 透明板')
  window.renderOrder=3

  const cut=wallCut(),level=ground(blocks)
  cut.apply(meshes)
  let next=0,live=true
  return {
    floor:(x,z,eye)=>live?level(x,z,eye):undefined,
    update(camera,seconds=0){
      // 撮影室とラウンジの外壁は隣の読込区画にある。近景と遠景の入替えを追って開口する。
      if(seconds<next&&seconds>next-2)return
      next=seconds+.4
      if(main.parent)cut.apply(main.parent.children)
    },
    dispose(){
      if(!live)return
      live=false;cut.restore()
      // 形状と材質は会場側の一括解放に任せる。ここでは個体の配列と掲示の画像を片付ける。
      for(const mesh of added)if(mesh.isInstancedMesh)mesh.dispose()
      sheet.map.dispose()
    },
    stats:()=>({triangles:solid.triangles+glass.triangles,seats:seats.length,sheet:sheet.used,blocks:blocks.length})
  }
}

// 席と卓。局所座標は座る人の向きを +v とする。
const lawnSeats={
  armchair(g,mobile){
    // 灰色の布張り。背から肘へ続く湾曲した殻と、濃茶の細い脚。
    const k=[.625,.625,.59],dark=[.125,.085,.075],n=mobile?8:14,path=[]
    for(let i=0;i<=n;i++){
      const t=i/n*2-1,a=Math.PI*(.5+t*.5),e=Math.abs(t)
      const u=-Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.62)*.315,v=-.30*Math.pow(Math.sin(a),.7)
      const tail=Math.max(0,(e-.86)/.14)
      path.push([u,v+tail*.56,.80-.235*Math.pow(e,1.9)])
    }
    g.kind(M.cloth)
    const off=(i,d)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [path[i][0]+(b[1]-a[1])/l*d,path[i][1]-(b[0]-a[0])/l*d]}
    for(let i=0;i<n;i++){
      const a=path[i],b=path[i+1],A=off(i,-.062),B=off(i+1,-.062)
      g.face([[a[0],.20,a[1]],[b[0],.20,b[1]],[b[0],b[2],b[1]],[a[0],a[2],a[1]]],k)
      g.face([[A[0],.36,A[1]],[B[0],.36,B[1]],[B[0],b[2],B[1]],[A[0],a[2],A[1]]],k)
      g.face([[a[0],a[2],a[1]],[b[0],b[2],b[1]],[B[0],b[2]+.004,B[1]],[A[0],a[2]+.004,A[1]]],k.map(e=>e*1.05))
    }
    for(const i of [0,n]){const a=path[i],A=off(i,-.062);g.face([[a[0],.20,a[1]],[A[0],.20,A[1]],[A[0],a[2],A[1]],[a[0],a[2],a[1]]],k)}
    g.box(-.26,.26,.20,.425,-.24,.31,k,'y-').box(-.275,.275,.19,.25,-.26,.27,k.map(e=>e*.8))
    for(const u of [-.25,.25])for(const v of [-.24,.25])g.kind(M.paint).bar([u,.21,v],[u*1.07,0,v*1.09],.038,.038,dark,false)
  },
  lowTable(g){
    const k=[.165,.122,.115]
    g.kind(M.paint).box(-.60,.60,.385,.43,-.30,.30,k).box(-.57,-.53,0,.385,-.28,.28,k,'y-y+').box(.53,.57,0,.385,-.28,.28,k,'y-y+').box(-.53,.53,.10,.385,-.02,.02,k,'y+')
    for(const u of [-.38,.38])for(const v of [-.15,.15])g.rod([u,.43,v],[u,.436,v],.047,.045,[.23,.22,.22],12)
    g.box(-.06,.05,.43,.4325,.08,.15,[.80,.79,.76],'y-')
  },
  resin(g,mobile){
    // テラスの樹脂椅子。後ろ脚から肘まで一筆につながる。
    const k=[1,1,1],n=mobile?8:12
    g.kind(M.paint)
    const seat=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;seat.push([Math.cos(a)*.225*(1+.08*Math.cos(2*a)),.445+.012*Math.cos(2*a),Math.sin(a)*.215])}
    g.face(seat,k,[0,1,0]);g.face(seat.map(p=>[p[0],p[1]-.026,p[2]]),k.map(e=>e*.86),[0,-1,0])
    for(let i=0;i<n;i++){const a=seat[i],b=seat[(i+1)%n];g.face([a,b,[b[0],b[1]-.026,b[2]],[a[0],a[1]-.026,a[2]]],k.map(e=>e*.93))}
    const arc=i=>{const t=i/n*2-1,a=Math.PI*(.5+t*.5);return [-Math.cos(a)*.265,.755-.115*t*t,-.245*Math.sin(a)+.10*Math.max(0,Math.abs(t)-.72)/.28]}
    for(let i=0;i<n;i++){
      const a=arc(i),b=arc(i+1),h=t=>.055+.075*(1-Math.pow(Math.abs(t/n*2-1),1.5))
      const ha=h(i),hb=h(i+1)
      g.face([[a[0],a[1]-ha,a[2]],[b[0],b[1]-hb,b[2]],b,a],k)
      g.face([a,b,[b[0]*.90,b[1],b[2]*.90],[a[0]*.90,a[1],a[2]*.90]],k)
    }
    for(const s of [-1,1]){
      g.bar([s*.262,.63,.09],[s*.235,0,.235],.032,.028,k,false)
      g.bar([s*.155,.70,-.205],[s*.225,0,-.265],.032,.028,k,false)
      g.bar([s*.20,.435,.12],[s*.245,.36,.16],.026,.026,k,false)
    }
  },
  longTable(g){
    // 天板 .90×1.25。長い辺は局所の v。前後2組の斜め脚が交差し、足先は横へ開く。
    const w=[.945,.94,.905],m=[.86,.86,.85]
    g.kind(M.paint).box(-.445,.445,.697,.725,-.622,.622,w).box(.33,.425,.725,.7265,-.60,-.54,[.47,.48,.48],'y-')
    g.kind(M.metal)
    for(const s of [-1,1]){
      g.bar([-.33,.697,s*.40],[.36,.02,s*.46],.028,.028,m,false).bar([.33,.697,s*.34],[-.36,.02,s*.40],.028,.028,m,false)
      g.bar([.36,.018,s*.46-.04],[.36,.018,s*.46+.04],.036,.03,w).bar([-.36,.018,s*.40-.04],[-.36,.018,s*.40+.04],.036,.03,w)
    }
    for(const u of [-.33,.33])g.bar([u,.685,-.42],[u,.685,.42],.026,.022,m,false)
  }
}
