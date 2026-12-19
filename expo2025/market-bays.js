// 169、くら寿司・団体休憩所側。元の上部標章と端部、反対側の入口は維持。
// 圧縮後の三角形2枚を照合し、標章の矩形だけ元のUVで残す。軒下の壁は実測の奥行差で後退。
import * as T from './lib/three.module.min.js'
const X=-728.809,Z=-524.317,dx=-.55555464,dz=.83148003
const eave=4.405,edge=11.154,wall=edge-.72,half=20.383
const mark=[.56,1.91,5.35,6.69],top=7.25
function recess(g){
  const p=g.attributes.position,ix=g.index.array,cut=[],corners=new Map()
  function corner(i){
    const x=p.getX(i)-X,z=p.getZ(i)-Z
    const u=x*dx+z*dz,v=z*dx-x*dz,h=p.getY(i)
    if(Math.abs(v-edge)>.017||Math.abs(Math.abs(u)-half)>.012||Math.min(Math.abs(h-top),Math.abs(h+.025))>.015)return
    return (h>0?2:0)+(u>0?1:0)
  }
  for(let j=0;j<ix.length;j+=3){
    const ids=[ix[j],ix[j+1],ix[j+2]],c=ids.map(corner)
    if(c.includes(undefined)||new Set(c).size!==3)continue
    cut.push(j)
    c.forEach((k,i)=>corners.set(k,ids[i]))
  }
  if(cut.length!==2||corners.size!==4)return false
  const [a,b,l,h]=mark,rect=[[a,l],[b,l],[a,h],[b,h]]
  for(const [name,attr] of Object.entries(g.attributes)){
    const n=attr.itemSize,v=attr.array,data=new v.constructor(v.length+n*4)
    data.set(v)
    let i=v.length
    for(const [u,y] of rect){
      if(name==='position'){
        data.set([X+dx*u-dz*edge,y,Z+dz*u+dx*edge],i)
        i+=3
      }else for(let j=0;j<n;j++){
        const value=k=>v[corners.get(k)*n+j],t=(u+half)/(half*2),r=(y+.025)/(top+.025)
        data[i++]=name==='venue'?value(0):(value(0)*(1-t)+value(1)*t)*(1-r)+(value(2)*(1-t)+value(3)*t)*r
      }
    }
    g.setAttribute(name,new T.BufferAttribute(data,n,attr.normalized))
  }
  const index=Array.from(ix),n=p.count
  index.splice(cut[0],3,n,n+1,n+2)
  index.splice(cut[1],3,n+2,n+1,n+3)
  g.setIndex(index)
  return true
}
export function marketBays(key,meshes,light){
  if(key==='1')return ringShopFronts(meshes,light)
  if(key!=='27'||meshes.some(m=>m.name==='くら寿司・休憩所側'))return
  const src=meshes.find(m=>m.userData.label==='3-27-0')
  if(!src||!recess(src.geometry))return
  const pos=[],colors=[]
  const color=new T.Color(),lime=0xeee9e4,porcelain=0x1f2230,metal=0xd3d1cf
  function face(a,b,c,col){
    pos.push(...a,...b,...c)
    color.setHex(col).convertLinearToSRGB()
    for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b)
  }
  function quad(a,b,c,d,col){
    face(a,b,c,col);face(c,d,a,col)
  }
  function front(a,b,l,h,z,col){
    quad([a,l,z],[b,l,z],[b,h,z],[a,h,z],col)
  }
  function trim(a,b,l,h,z,w,col){
    front(a,b,l,h,w,col)
    for(const x of [a,b])quad([x,l,z],[x,l,w],[x,h,w],[x,h,z],col)
    for(const y of [l,h])quad([a,y,z],[b,y,z],[b,y,w],[a,y,w],col)
  }
  // 元写真の窓の残像が軒先の白面に重ならないよう標章の四方を実体化。
  const [left,right,low,high]=mark
  front(-half,half,eave,low,edge,lime)
  front(-half,half,high,top,edge,lime)
  front(-half,left,low,high,edge,lime)
  front(right,half,low,high,edge,lime)
  // 庇下面から壁まで。高窓の反射と白い閉鎖面で桟の見付けを分ける。
  quad([-half,eave,wall],[half,eave,wall],[half,eave,edge],[-half,eave,edge],0xd9d4d0)
  front(-half,half,-.026,eave,wall,lime)
  function frame(a,b,l,h,z,r,w,col){
    front(a,b,l,l+r,z,col)
    front(a,b,h-r,h,z,col)
    for(const [x,y] of [[a,a+r],[b-r,b]])front(x,y,l+r,h-r,z,col)
    for(const x of [a,b])quad([x,l,z-w],[x,l,z],[x,h,z],[x,h,z-w],col)
    for(const y of [l,h])quad([a,y,z-w],[b,y,z-w],[b,y,z],[a,y,z],col)
    for(const x of [a+r,b-r])quad([x,l+r,z-w],[x,l+r,z],[x,h-r,z],[x,h-r,z-w],col)
    for(const y of [l+r,h-r])quad([a+r,y,z-w],[b-r,y,z-w],[b-r,y,z],[a+r,y,z],col)
  }
  const banks=[[-13.04,-8.29,5],[-7.33,-2.58,5],[-1.63,3.12,5],[6,8.26,3],[9.28,14.85,6]]
  for(const [a,b,n]of banks){
    const high=n===5,l=high?3.405:2.11,h=high?4.235:2.81
    const w=(b-a)/n
    for(let i=0;i<n;i++){
      const x=a+w*i
      frame(x+.002,x+w-.002,l,h,wall+.034,.008,.034,0x625f60)
      frame(x+.01,x+w-.01,l+.008,h-.008,wall+.065,.054,.046,metal)
      front(x+.064,x+w-.064,l+.062,h-.062,wall+.022,high?0x67737e:0xdedbd7)
    }
  }
  // Kaze-34 の軒下。フードの半円形の開口を下に向け、壁まで戻す。
  for(const x of [4.81,6.54,7.96,8.54,17.16,17.81]){
    const rim=(k,t)=>{
      const angle=k*Math.PI/12
      return [x+.139*Math.cos(angle),3.57+.31*t+.023*t*Math.sin(angle),wall+.185*(1-t)*Math.sin(angle)]
    }
    for(let i=0;i<12;i++){
      quad(rim(i,0),rim(i,1),rim(i+1,1),rim(i+1,0),lime)
      face([x,3.57,wall],rim(i,0),rim(i+1,0),0x39383a)
    }
  }
  // 有効長40mで約74周期。上下端と端部の菱形は見切りで切る。
  const pitch=.54,d=.218
  function clip(poly,k,val,s){
    const next=[]
    for(let j=0;j<poly.length;j++){
      const a=poly[j],b=poly[(j+1)%poly.length]
      const m=(a[k]-val)*s,n=(b[k]-val)*s
      if(m>=0)next.push(a)
      if(m*n<0)next.push(a.map((v,i)=>v+(b[i]-v)*m/(m-n)))
    }
    return next
  }
  trim(-half,half,.072,1.473,wall,wall+.02,0xf9f7f5)
  for(let j=0;j<=5;j++)for(let k=-1;k<77;k++){
    const x=-half+(k+(j%2)*.5)*pitch,y=.097+j*pitch/2,z=wall+.031
    let poly=[[x-d,y,z],[x,y-d,z],[x+d,y,z],[x,y+d,z]]
    for(const args of [[0,-half+.029,1],[0,half-.029,-1],[1,.097,1],[1,1.447,-1]])poly=clip(poly,...args)
    for(let i=2;i<poly.length;i++)face(poly[0],poly[i-1],poly[i],porcelain)
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length]
      quad(a,b,[b[0],b[1],wall+.02],[a[0],a[1],wall+.02],0x484651)
    }
  }
  // 縦樋。端部は目視できる範囲に限定する。
  for(const x of [-13.33,-7.82,-1.90,3.68,9.05,15.46,20.14]){
    function tube(a,b,r,col){
      const point=(i,y)=>[x+r*Math.sin(i*Math.PI/6),y,wall+.112+r*Math.cos(i*Math.PI/6)]
      for(let j=0;j<12;j++)quad(point(j,a),point(j+1,a),point(j+1,b),point(j,b),col)
    }
    tube(-.025,eave,.071,lime)
    for(const y of [.47,1.53,2.93,4.15]){
      tube(y-.013,y+.013,.081,0xa09c9a)
      trim(x-.026,x+.026,y-.012,y+.012,wall,wall+.045,metal)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const obj=new T.Mesh(geo,light.material(9,null,[1,1,1],true))
  obj.name='くら寿司・休憩所側'
  obj.position.set(X,0,Z);obj.rotation.y=Math.atan2(-dz,dx)
  meshes.push(obj)
}

// 109 リングサイドマーケットプレイス東、RL-out23〜25。E46の開口処理後に限る。
// 東端は前面2枚をここで処理。後続の eastShop は対象なしで戻り、重ならない。
function ringShopFronts(meshes,light){
  const name='リングサイド東・三列の店先'
  if(meshes.some(m=>m.name===name))return
  const g=meshes.find(m=>m.userData.label==='3-1-0')?.geometry
  if(!g?.index||!g.attributes.venue)return
  const ox=182.858,oz=-305.846,C=.95794036,S=.28696737
  const {position:p,venue}=g.attributes,ix=g.index.array
  const faces=[[],[],[],[],[]],near=(a,b)=>Math.abs(a-b)<.014
  function vertex(i){
    const x=p.getX(i)-ox,z=p.getZ(i)-oz
    return [C*x+S*z,p.getY(i),C*z-S*x]
  }
  // 西の三角形の一つは、隣のトイレの戸口より上の三角を含む。切断点を保存する。
  let crown,seam
  for(let i=0;i<ix.length;i+=3){
    if(ix[i]===ix[i+1])continue
    const a=vertex(ix[i])
    if(a[0]< -52.84||a[0]>68.26||a[2]< -3.99||a[2]>14.17)continue
    const t=[a,vertex(ix[i+1]),vertex(ix[i+2])]
    if(t.every(([u,y,v])=>near(v,-3.964)&&u>=-52.825&&u<=-14.18)&&t.some(([u])=>near(u,-14.2))){
      const end=t.find(([u,y])=>near(u,-52.805)&&near(y,4.767))
      if(end)crown=end
      else if(!t.every(([u])=>near(u,-42.32)||near(u,-14.2)))continue
      for(const q of t)if(near(q[0],-42.32)&&near(q[1],3.47))seam=q
      faces[0].push(i)
    }else if(t.every(([u,y,v])=>near(v,5.107)&&(near(u,-14.2)||near(u,30.81))))faces[1].push(i)
    else if(t.every(([u,y,v])=>near(u,-14.2)&&(near(v,5.107)||near(v,-3.964))))faces[2].push(i)
    else if(t.every(([u,y,v])=>near(u,30.81)&&(near(v,5.107)||near(v,14.148))))faces[3].push(i)
    else if(t.every(([u,y,v])=>near(v,14.148)&&(near(u,30.81)||near(u,68.236))))faces[4].push(i)
  }
  if(!crown||!seam||faces.some((v,i)=>v.length!==(i?2:3)))return
  const row=venue.getX(ix[faces[1][0]])
  if(faces.some(list=>list.some(j=>venue.getX(ix[j])!==row)))return
  const positions=[],colors=[],indices=[]
  function poly(ink,...vs){
    const n=positions.length/3
    for(const p of vs){
      positions.push(...p)
      colors.push(ink>>>16,(ink>>8)&255,ink&255)
    }
    for(let i=2;i<vs.length;i++)indices.push(n,n+i-1,n+i)
  }
  function face(a,b,l,h,z,k){
    poly(k,[a,l,z],[b,l,z],[b,h,z],[a,h,z])
  }
  function side(x,l,h,z,q,k){
    poly(k,[x,l,z],[x,h,z],[x,h,q],[x,l,q])
  }
  function bed(l,r,h,z,q,k){
    poly(k,[l,h,z],[r,h,z],[r,h,q],[l,h,q])
  }
  function rail(a,b,l,h,z,q,k){
    face(a,b,l,h,q,k)
    for(const x of [a,b])side(x,l,h,z,q,k)
    for(const y of [l,h])bed(a,b,y,z,q,k)
  }
  const base=-.024,top=4.768,head=3.425,ink=0x24252a,wall=0x404148,rib=0x484950
  const edge=0x787471,al=0x999895,paper=0xeddfc9
  // 立上りと二か所の入隅は折板。既設の東端と同方向、弱い山で陰影を抑える。
  function ribs(a,b,l,h,z,turn=false){
    const n=Math.round((b-a)/.173),w=(b-a)/n
    const pt=(x,y,d)=>turn?[z-d,y,x]:[x,y,z+d]
    for(let i=0;i<n;i++){
      const x=a+w*i,m=x+w/2,t=x+w
      poly(rib,pt(x,l,0),pt(m,l,.011),pt(m,h,.011),pt(x,h,0))
      poly(rib,pt(m,l,.011),pt(t,l,0),pt(t,h,0),pt(m,h,.011))
    }
  }
  poly(wall,crown,[seam[0],top,seam[2]],seam)
  for(const [x,q,z,e]of [[-14.2,-13.63,-3.964,5.107],[30.81,31.32,5.107,14.148]]){
    ribs(z,e,head,top,x,true)
    const stop=x<0?4.597:13.69
    ribs(z-(x<0 ? .526 : .51),stop,base,head,q,true)
    bed(x,q,head,z-(x<0 ? .526 : .51),stop,ink)
    side(x,head-.08,head,z,e,ink)
  }
  // 692-1右奥、692-2の曲がり角の黒い小札。印刷は特定できない。
  side(31.283,1.16,1.91,12.37,13.07,0x232630)
  for(const t of [12.37,13.07])face(31.283,31.32,1.16,1.91,t,edge)
  for(const h of [1.16,1.91])bed(31.283,31.32,h,12.37,13.07,edge)
  function storefront(a,b,z,w,v,d,doors){
    // z はガラス面。w は上の折板の始端、v は前縁、d は日除けの出。
    const end=b===-13.63?-14.2:b===31.32?30.81:b
    ribs(w,end,head,top,v)
    bed(w,end,head,z,v,ink)
    face(w,end,head-.081,head,v+.012,ink)
    face(a,b,2.94,head,z,wall)
    rail(a,b,2.85,2.94,z,z+.079,al)
    rail(a,b,3.164,3.312,z,z+.44,ink)
    const doorW=.96
    let l=a
    const spans=[]
    for(const c of doors){
      spans.push([l,c-doorW,0],[c-doorW,c,1],[c,c+doorW,-1])
      l=c+doorW
    }
    spans.push([l,b,0])
    for(const [left,right,door]of spans){
      const n=door?1:Math.max(1,Math.round((right-left)/.92)),step=(right-left)/n
      const sill=door ? .254 : .102
      face(left,right,base,sill,z+.076,door?edge:al)
      bed(left,right,sill,z,z+.076,door?edge:al)
      if(door)side(door>0?left:right,.102,sill,z,z+.076,edge)
      for(let i=0;i<n;i++){
        const x=left+i*step,r=x+step
        const shade=door?0x29272f:(i%3===1?0x37353f:0x323039)
        face(x,r,sill,2.395,z,shade)
        face(x,r,2.395,2.85,z,0x252933)
        rail(x===a?x:x-.025,x+.025,sill,2.85,z,z+.084,door?edge:al)
      }
      if(door){
        rail(left+.025,right-.025,2.347,2.411,z,z+.061,edge)
        // C-102だけは卓・柱と掲示が重なる。平面の戸位置を採り、把手は保留。
        if(z<0&&left>-20)continue
        const u=door>0?right-.14:left+.14
        rail(u-.018,u+.018,.82,1.36,z+.067,z+.102,al)
        for(const h of [.838,1.342])rail(u-.018,u+.018,h-.016,h+.016,z,z+.067,al)
        face(u-.018,u+.018,.854,1.326,z+.067,edge)
      }
    }
    rail(b-.033,b,base,2.85,z,z+.082,edge)
    // 実測の傾斜と端部。幕板・下面・巻取り側とは別の面にする。
    let left=a+.18
    for(const c of doors){
      const last=doors.indexOf(c)+1
      const right=last===doors.length?b-.32:(c+doors[last])*.5
      const q=z+d,t=z+.47,h=z<0?2.865:2.813,rise=z<0?3.345:3.28
      poly(0xcccdd0,[left,rise,t],[right,rise,t],[right,h,q],[left,h,q])
      poly(0xacaeb4,[left,rise-.052,t],[right,rise-.052,t],[right,h-.05,q],[left,h-.05,q])
      for(const u of [left,right])poly(0x818388,[u,rise,t],[u,h,q],[u,h-.05,q],[u,rise-.052,t])
      face(left,right,h-.122,h,q,0xb7bbbf)
      face(left,right,rise-.052,rise,t,al)
      for(const u of [left+.14,right-.14]){
        side(u,3.128,rise,z,t,edge)
        poly(edge,[u,3.142,z+.12],[u,h-.122,q],[u,h-.05,q],[u,3.192,z+.12])
      }
      left=right+.027
    }
  }
  storefront(seam[0],-13.63,-4.49,seam[0],-3.964,1.95,[-37.84,-30.56,-18.13])
  side(seam[0],base,head,-4.49,-3.964,wall)
  storefront(-13.63,31.32,4.597,-14.2,5.107,1.76,[-8.6,.53,9.3,17.81,26.27])
  storefront(31.32,68.236,13.69,30.81,14.148,1.59,[35.95,46.90,61.77])
  // ガラス面の掲示。料理の濃淡・器の配置と判読できた文字だけを低い浮きで区別。
  // 店名、値段、説明や日除けの下に隠れた字は補わない。
  let z=-4.49
  const red=0xc3353a,cream=0xf0d9b5,gold=0xd38738,tea=0x885138
  function card(x,y,w,h,k,d=.024){
    face(x-w/2,x+w/2,y-h/2,y+h/2,z+d,k)
  }
  function oval(x,y,w,h,k,d){
    const v=[]
    for(let i=0;i<10;i++){
      const t=i*Math.PI/5
      v.push([x+w*Math.cos(t),y+h*Math.sin(t),z+d])
    }
    poly(k,...v)
  }
  function strokes(x,y,w,h,k,paths,depth=z+.061){
    for(const s of paths)for(let i=2;i<s.length;i+=2){
      const a=x+(s[i-2]-5)*w/10,b=y+(5-s[i-1])*h/10
      const u=x+(s[i]-5)*w/10,v=y+(5-s[i+1])*h/10
      const r=Math.min(w,h)*.069/Math.hypot(u-a,v-b),p=(b-v)*r,q=(u-a)*r
      poly(k,[a-p,b-q,depth],[u-p,v-q,depth],[u+p,v+q,depth],[a+p,b+q,depth])
    }
  }
  function ice(x,y,w){
    card(x,y,w,w*1.2,0xe3e5d9,.04)
    card(x,y-.48*w,w,w*.23,0x547890,.044)
    strokes(x,y+.07*w,w*.86,w*.84,red,[[2,.6,3.75,2.35],[.6,3.9,3.4,3.9,2.5,6.3,.6,8.4],[5,.34,5,9.1,3.14,9.1],[8.93,2.1,5.97,4.53],[5.05,2.56,6.48,5.74,9.55,8.41]])
  }
  function mug(x,y,w,h){
    card(x,y,w,h,0x302f32)
    const l=x-.32*w,r=x+.26*w
    poly(gold,[l,y+.26*h,z+.039],[r,y+.26*h,z+.039],[r-.07*w,y-.36*h,z+.039],[l+.07*w,y-.36*h,z+.039])
    card(x+.32*w,y-.03*h,.08*w,.39*h,al,.045)
    for(const s of [-1,1])card(x+.275*w,y-.03*h+s*.174*h,.12*w,.05*h,paper,.046)
    oval(x-.03*w,y+.26*h,.30*w,.104*h,paper,.047)
  }
  // 原寸で確認できる各メニュー枠の主色。影と反射を含むため、額面の輝度は近似。
  const fills=new Map([
    [-41,[0x875752,0x8e6d67,0x735f65]],
    [-35.51,[0xa47668,0x93615a,0xa27568]],
    [-26.78,[0x875145,0x77594c,0x714d48,0x7b5a54,0x68534d,0x5c4b4c]],
    [-19.09,[0x7e4d48,0x615650]],
    [-12.38,[0x7e5c58,0xb4b3c2]],
    [-1.5,[0x907a71,0x7c6762,0x836b61,0x857875,0x87766c,0x72605b,0x896e64,0x8e6f66]],
    [3.77,[0x886959,0x948c8e,0x998878,0x7b624b,0x917e74,0xaa8570,0x8c7573,0x887670]],
    [7.1,[0x948583,0xb7938a,0xb5846f]],
    [8.02,[0xc6a9a4,0xc0a191,0xb8a09f,0xb69b9a]],
    [10.68,[0x967a79,0x8c6d69,0xc69a8d,0xd0a291,0xd0a28e,0xc58d76,0xb0948c,0xbfa097]],
    [11.65,[0x8d7d77,0xc29888,0xb89b93]],
    [12.59,[0xd9b2a0,0xceaa95,0xcdafa4,0xc2a598]],
    [21.37,[0x686158,0x6f5a56,0x9a8080]],
    [23.63,[0x725c52,0x876554,0x78594f,0x836453,0x6c5b50,0x8b5c46]]
  ])
  function menu(x,y,w,h,bg,cols,rows){
    card(x,y,w,h,bg)
    const W=w/cols,H=.87*h/rows
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const u=x-w/2+W*(i+.5),v=y-.42*h+H*(j+.52)
      const food=fills.get(x)[j*cols+i]
      card(u,v,W*.91,H*.81,bg===ink?0x504338:0x8b6149,.03)
      oval(u,v,W*.415,H*.366,bg===ink?0x9d8164:0xdab680,.037)
      oval(u-.02*W,v+.01*H,W*.32,H*.288,food,.045)
    }
  }
  // 693-0、693-1。青白い氷の絵札、入口脇の縦掲示、低い料理写真と飲料。
  card(-41.77,1.32,.82,2.13,0x99aebe)
  ice(-41.77,1.21,.64)
  menu(-41,1.19,.73,1.97,0xb78665,1,3)
  card(-40.17,1.22,.77,2.12,0x5a768b)
  card(-39.32,1.68,.68,.61,0x618482)
  card(-36.42,1.33,.79,1.64,0x7093a7)
  ice(-36.42,1.31,.53)
  menu(-35.51,1.49,.82,1.77,paper,1,3)
  card(-34.66,1.43,.63,1.21,0xe3d8ca)
  card(-33.41,1.39,.52,.91,0x28714b)
  card(-32.76,1.54,.45,.94,paper)
  menu(-26.78,.82,2.54,1.20,0x673d30,3,2)
  mug(-23.95,1.27,1.19,1.76)
  card(-20.03,1.27,.51,1.89,0xc78060)
  menu(-19.09,1.24,1.19,1.92,0x8c614b,1,2)
  card(-18.05,1.48,.33,.26,0xcebfab)
  card(-16.1,1.64,.63,.91,paper)
  card(-15.18,1.42,.77,1.66,0x7097a9)
  // 692-0、1、2。手前から数えて2・3番目の建具間は青い短冊・黒い縦組みとジョッキ。
  z=4.597
  menu(-12.38,1.12,1.21,1.97,0x968379,1,2)
  card(-10.68,1.3,.61,1.94,0xb38768)
  mug(-4.26,1.44,1.18,1.68)
  card(-2.45,1.15,.565,1.88,0x226288)
  oval(-2.45,1.86,.23,.213,0xd2d4d1,.039)
  oval(-2.45,1.86,.197,.185,0x243048,.045)
  for(const x of [-1.5,3.77]){
    menu(x,1.086,.88,1.74,paper,2,4)
    oval(x,2.11,.357,.18,cream,.037)
    oval(x,2.1,.277,.14,tea,.046)
  }
  // 縦札は方立に掛かるため手前に納め、文字の途中で銀枠を通さない。
  rail(2.295,2.805,.12,2.44,z+.084,z+.097,0x202332)
  // 縦書き「ソフトクリ」まで。残りは卓と柱の陰。
  const kana=[
    [[1,1,3,5],[9,1,8,4,6,7,2,9]],
    [[1,1.5,9,1.5,8,5,6,7.4,2,9.2]],
    [[3,.5,3,9.5],[3,3.9,9,6.6]],
    [[4,.3,3,3,1,5],[3.4,2,9,2,8,5,6,7.2,2,9.2]],
    [[2,.6,2,5.5],[8,.5,8,5,7,7.3,3.5,9.5]]
  ]
  kana.forEach((s,i)=>strokes(2.55,2.266-.343*i,.39,.31,0xeee9df,s,z+.106))
  mug(4.74,1.48,.91,1.59)
  card(6.11,.73,.63,1.04,0x76a0a3)
  menu(7.10,1.31,.82,1.91,cream,1,3)
  menu(8.02,1.82,.87,1.03,paper,2,2)
  ice(8.91,1.02,.626)
  card(9.73,1.46,.43,.29,0xe2d6c6)
  menu(10.68,1.31,.83,1.88,paper,2,4)
  menu(11.65,1.29,.82,1.91,cream,1,3)
  menu(12.59,1.81,.77,1.06,paper,2,2)
  card(13.49,1.73,.71,1.06,0xb6c4c2)
  mug(14.81,1.24,1.49,1.81)
  menu(21.37,1.25,1.28,2.10,ink,1,3)
  menu(23.63,1.23,2.24,2.04,ink,2,3)
  for(const x of [-8.17,.12,17.18,25.85,26.76])card(x,1.51,.37,.23,0xcac3b8)
  card(28.76,1.68,.79,1.27,0xe1c5a6)
  card(30.09,1.31,1.03,1.94,0xafa681)
  // 691-0 の右に延びる別の連窓。C-107〜109の計画上の戸位置と照合。
  // 向かって左の明るいガラス、中央手前の縦長3枚、右端の暗い窓と赤い表示を分ける。
  z=13.69
  card(32.32,1.67,1.05,1.56,0xc7af96)
  card(32.32,.61,.97,.69,0x9ba2a9)
  card(33.52,1.83,.94,1.43,0xbca185)
  card(34.55,1.97,.77,.97,0xb09b88)
  for(const u of [34.11,35.52,36.64,37.42,38.73,40.05]){
    oval(u,2.39,.16,.073,0xffeed4,.039)
  }
  card(39.51,1.83,.79,.64,0x969797)
  card(40.32,1.69,.69,.56,0x939798)
  card(42.17,1.31,.73,.67,0x92857c)
  for(const x of [42.92,43.96,44.86]){
    card(x,1.21,.77,1.71,0x9c8475)
    for(let j=0;j<3;j++){
      const h=.69+.46*j
      oval(x,h,.292,.196,0xcfb599,.032)
      oval(x,h,.219,.143,j===1?0x966854:0x775045,.042)
    }
  }
  for(const x of [45.98,46.42,47.55,56.85,60.03]){
    card(x,1.47,.36,.31,0xcac6bd)
    if(x<48)card(x,1.08,.59,.32,0xb7b5b3)
  }
  card(48.65,1.29,.78,1.57,0xa8826a)
  card(58.33,1.36,.82,1.78,0x6c3d3f)
  card(59.21,1.33,.73,1.82,0x936e5c)
  card(63.15,1.77,1.16,.97,0x7e2733)
  card(65.59,1.31,.72,.51,0xab2632)
  // 同一棟に元からある昼夜の配光とガラス反射を使う。追加の画像、照明、毎フレーム更新なし。
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  geo.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(positions.length/3).fill(row),1))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const shop=new T.Mesh(geo,light.material(0,null,[1,1,1],true,true,1))
  shop.name=name
  shop.position.set(ox,0,oz)
  shop.rotation.y=Math.atan2(-S,C)
  for(const list of faces)for(const j of list)ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  meshes.push(shop)
}
