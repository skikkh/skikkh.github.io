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
  // ガラスの奥が明るい区間を、RL-out23〜25の戸・方立と対応付けた。
  // 濃淡は昼の下がり壁の影の中での相対値。方立、印刷面、点状の明部と分ける。
  const treatment=[]
  let kind=0,tone=0
  function inside(u){
    if(u< -13.63)return u< -38.8?93:u< -31.52?51:u< -28.65?16:u< -24.82?179:22
    if(u<31.32)return u< -6.74?36:u< -3.14?153:u<2.47?19:u<8.34?96:u<10.26?49:u<15.90?103:u<24.37?27:77
    return u<34.99?142:u<38.72?207:u<40.53?111:u<48.78?16:u<52.49?92:u<62.73?4:54
  }
  function poly(ink,...vs){
    const n=positions.length/3
    for(const p of vs){
      treatment.push(kind*51,tone)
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
    kind=2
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
        kind=1
        tone=inside((x+r)/2)
        face(x,r,sill,2.395,z,shade)
        tone=Math.round(tone*.52)
        face(x,r,2.395,2.85,z,0x252933)
        kind=2
        tone=0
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
    kind=5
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
    kind=0
  }
  storefront(seam[0],-13.63,-4.49,seam[0],-3.964,1.95,[-37.84,-30.56,-18.13])
  side(seam[0],base,head,-4.49,-3.964,wall)
  storefront(-13.63,31.32,4.597,-14.2,5.107,1.76,[-8.6,.53,9.3,17.81,26.27])
  storefront(31.32,68.236,13.69,30.81,14.148,1.59,[35.95,46.90,61.77])
  // ガラス面の掲示。料理の濃淡・器の配置と判読できた文字だけを低い浮きで区別。
  // 店名、値段、説明や日除けの下に隠れた字は補わない。
  kind=3
  let z=-4.49
  const red=0xc3353a,cream=0xf0d9b5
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
  // 飲料は売場ごとに底・泡・薄い縁の見える形を分ける。銘柄の文字は省く。
  function glass(x,y,w,h,amber=false){
    function band(a,b,l,r,k,d){
      poly(k,[x-w*l,y+h*a,z+d],[x+w*l,y+h*a,z+d],
        [x+w*r,y+h*b,z+d],[x-w*r,y+h*b,z+d])
    }
    band(-.50,.40,.362,.495,0xbfc0c3,.031)
    band(-.457,.236,.307,.448,amber?0x983915:0xc5801b,.037)
    band(-.446,-.13,.301,.36,amber?0xe18624:0xf4c348,.041)
    band(.236,.427,.446,.455,0xe4decf,.043)
    oval(x,y+h*.422,w*.456,h*.077,0xf3ebdc,.047)
    poly(0xf0d9a1,[x-w*.301,y-h*.423,z+.051],[x-w*.222,y-h*.423,z+.051],
      [x-w*.279,y+h*.282,z+.051],[x-w*.381,y+h*.282,z+.051])
    card(x+w*.205,y-h*.24,w*.08,h*.173,0xe6c47e,.053)
  }
  function mug(x,y,w,h){
    card(x,y,w,h,0x363338)
    card(x,y+h*.42,w*.91,h*.105,0x696366,.027)
    glass(x-w*.064,y-h*.068,w*.61,h*.719,x<0)
    card(x+w*.333,y-h*.071,w*.048,h*.348,al,.044)
    for(const sign of [-1,1])card(x+w*.256,y-h*.071+sign*h*.174,.18*w,.04*h,0xced1d2,.056)
  }
  // 各写真の中で区切れる明部・器の輪郭と料理の暖色部。料理名・写真の細部は未確定。
  function dish(x,y,w,h,k,i){
    const pale=i%3===0,side=i%2?1:-1
    const plate=pale?0xecd8b6:i%3===1?0x694436:0xc9956f
    const l=x-side*w*.045
    if(i%4===0){
      card(x,y,w*.956,h*.955,0x633e31,.032)
      card(x,y,w*.91,h*.84,plate,.036)
      card(l,y,w*.712,h*.71,k,.04)
    }else{
      oval(x,y,w*.495,h*.495,plate,.035)
      oval(l,y,w*.404,h*.398,k,.04)
    }
    poly(pale?0xa4552c:0xd1874f,[x-side*.328*w,y-.051*h,z+.046],[x-side*.115*w,y-.28*h,z+.046],
      [x+side*.133*w,y-.171*h,z+.046],[x+side*.063*w,y+.118*h,z+.046],[x-side*.186*w,y+.227*h,z+.046])
    poly(i%4===2?0x8d9d57:0xe2bd85,[x+side*.04*w,y+.09*h,z+.052],[x+side*.232*w,y+.012*h,z+.052],
      [x+side*.296*w,y+.137*h,z+.052],[x+side*.11*w,y+.311*h,z+.052])
    if(w>.43)oval(x-side*.09*w,y+.16*h,w*.092,h*.11,i%3?0x9b3524:0xdd9b52,.057)
  }
  function notice(x,y,w,h,k=0xd1c9c1){
    card(x,y,w,h,k)
    card(x-w*.23,y+.31*h,w*.39,h*.12,0x75635e,.032)
    card(x,y-h*.19,w*.81,h*.22,0x968e85,.036)
  }
  function gleam(x,y,w){
    kind=4
    oval(x,y,w,w*.47,0xcdc2af,.042)
    oval(x,y,w*.59,w*.29,0xfff0cf,.054)
    kind=3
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
  function menu(x,y,w,h,bg,cols,rows,center=x){
    card(center,y,w,h,bg)
    const W=w/cols,H=.89*h/rows,deep=bg===ink||x===-26.78
    const tiles=fills.get(x)
    card(center,y+.455*h,w*.94,h*.061,deep?0x7f5a46:0xaa7963,.029)
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const u=center-w/2+W*(i+.5),v=y-.45*h+H*(j+.50)
      const food=tiles[j*cols+i],id=j*cols+i+Math.abs(Math.floor(x))
      const left=cols===1&&rows===3?(j%2?-.086:.084):0
      card(u,v,W*.94,H*.916,deep?0x452e27:id%2?0xceac94:0xad8067,.028)
      dish(u+W*left,v+H*.035,W*(left ? .748 : .873),H*.783,food,id)
      if(left)card(u-Math.sign(left)*W*.372,v,W*.12,H*.51,deep?0x99846c:0xefd5ad,.033)
      if(!deep&&H>.33)card(u,v-H*.414,W*.44,H*.048,0x7e5447,.032)
    }
  }
  // 693-0、693-1。西端は縦長の青と朱の三面。その右はガラスに貼った小札。
  card(-41.86,1.31,.821,2.13,0x8994a3)
  oval(-41.86,1.96,.288,.226,0xa36375,.031)
  ice(-41.86,1.08,.646)
  menu(-41,1.28,.78,2.06,0xa36853,1,3)
  card(-40.12,1.26,.787,2.16,0x455c7d)
  card(-40.12,.52,.75,.43,0xe2ddd5,.03)
  card(-40.12,1.81,.176,.57,0x9d3d3c,.032)
  ice(-40.12,1.23,.469)
  card(-39.24,1.98,.69,.46,0x598292)
  card(-39.24,.797,.55,.397,0x907058)
  card(-38.52,1.33,.244,.61,0xb3495b)
  card(-38.22,1.33,.267,.60,0x5f8b84)
  card(-37.36,2.063,.611,.17,0x9c4e4b)
  card(-36.42,1.34,.79,1.78,0x476583)
  card(-36.42,1.978,.72,.332,0xc08553,.031)
  ice(-36.42,1.34,.53)
  menu(-35.51,1.39,.804,1.864,paper,1,3)
  notice(-34.66,1.474,.637,.994)
  card(-33.75,1.58,.49,1.11,0x93868a)
  card(-32.869,1.41,.666,.964,0x87b978)
  card(-32.869,1.56,.508,.254,0x2e4837,.032)
  card(-31.966,1.457,.578,.903,paper)
  oval(-31.966,1.60,.151,.192,0xb55636,.033)
  card(-30.967,1.991,.757,.342,0x53717c)
  card(-30.08,1.914,.559,.249,0x9e4e4b)
  card(-29.18,1.366,.458,.412,0xb77569)
  // 西面の低い横掲示と、その上の明部。灯具の種類・奥行きは特定しない。
  notice(-28.124,1.865,.633,.77)
  gleam(-27.399,2.312,.093)
  gleam(-27.12,2.343,.081)
  gleam(-25.388,2.295,.135)
  menu(-26.78,.874,2.715,1.113,0x673d30,3,2,-27.212)
  card(-25.316,.868,.808,1.109,0x634138)
  dish(-25.316,1.065,.647,.598,0x854533,7)
  card(-24.35,1.375,.807,1.722,0x372a30)
  oval(-24.35,1.813,.33,.304,0xa83927,.038)
  mug(-23.39,1.295,.814,1.736)
  notice(-20.536,1.453,.571,.31)
  card(-19.59,1.376,.809,1.894,0xc58966)
  oval(-19.59,1.90,.26,.241,0x933e34,.034)
  card(-19.46,1.074,.351,.406,0x749b79,.036)
  menu(-19.09,1.28,.801,1.84,0x8c614b,1,2,-18.61)
  card(-17.65,1.496,.33,.26,0xcebfab)
  notice(-15.84,1.897,.633,.818)
  card(-15.84,.83,.693,1.129,0x926d57)
  card(-14.956,1.314,.772,1.867,0x7097a9)
  card(-14.956,1.652,.746,.367,0xcb8b79,.038)
  // 692-0、1、2。ガラス一枚に納まる部分は銀の方立で途中を切らない。
  z=4.597
  // 692-0の左側。縦長の明暗と、掲示上の暖色の点。ひさしの陰の細字は不明。
  menu(-12.38,1.114,.908,1.927,0x968379,1,2,-13.135)
  card(-12.10,1.186,.801,1.965,0xbbb39b)
  dish(-12.10,1.722,.738,.677,0x886b57,3)
  dish(-12.10,.644,.741,.788,0x8c775f,6)
  card(-11.087,1.274,.819,1.855,0xbc9890)
  for(const h of [.794,1.294,1.794])oval(-11.087,h,.187,.176,0x9e3840,.036)
  card(-9.983,1.287,.583,1.306,0x5f5848)
  notice(-9.058,1.537,.453,.679,0xaf8272)
  notice(-6.288,1.723,.769,.931,0xb0977c)
  card(-6.288,.711,.68,.476,0x80615a)
  card(-5.389,1.643,.803,1.204,0x854d47)
  dish(-5.389,1.613,.657,.673,0xa55b44,3)
  mug(-4.49,1.635,.796,1.207)
  for(const u of [-6.288,-5.493,-5.109,-4.43,-3.78])gleam(u,2.327,.115)
  for(const u of [-3.78,-3.42])glass(u,1.071,.309,.629)
  card(-2.76,1.15,.596,1.88,0x296696)
  oval(-2.76,1.86,.255,.219,0xd2d4d1,.039)
  oval(-2.76,1.86,.211,.186,0x243048,.045)
  card(-2.35,1.453,.135,.77,0x704529)
  card(-2.35,1.082,.161,.245,0xc04c23,.036)
  for(const [x,u] of [[-1.5,-1.788],[3.77,3.934]]){
    menu(x,1.058,.811,1.546,paper,2,4,u)
    card(u,2.108,.815,.50,0x4e4342)
    dish(u,2.11,.766,.455,0x7a4432,3)
  }
  notice(.054,1.85,.491,.473)
  card(.054,2.23,.302,.162,0xe0d9d3)
  card(.054,1.426,.34,.252,0xd2c7bf)
  card(1.015,1.396,.351,.292,0xcac3b8)
  card(1.871,1.103,.706,1.586,0x33232e)
  card(1.871,1.686,.583,.139,0xc5a693,.032)
  dish(1.871,.693,.682,.561,0x987145,1)
  card(1.871,2.157,.749,.193,0x8e4248)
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
  // 両側の縦札、中央の引戸、黒地に淡い泡と琥珀色のグラスが二つ並ぶ掲示。
  card(3.111,1.369,.504,1.94,0xc8bdb2)
  oval(3.111,1.968,.191,.163,0x535058,.035)
  card(3.111,.894,.401,.787,0xc48052,.039)
  mug(4.912,1.516,.872,1.647)
  notice(5.896,2.554,.414,.226)
  card(5.896,.668,.861,1.071,0x87a3a0)
  card(5.896,.454,.746,.569,0xd8c2aa,.033)
  poly(red,[5.732,.903,z+.038],[5.818,.918,z+.038],[6.006,.643,z+.038],[5.89,.634,z+.038])
  card(5.896,1.808,.858,1.051,0xd6c6ae)
  dish(5.896,1.824,.71,.654,0xb4977a,5)
  for(const [x,u] of [[7.10,6.871],[11.65,11.671]]){
    menu(x,1.427,.858,1.829,cream,1,3,u)
    card(u,.367,.86,.233,0x35525b)
  }
  menu(8.02,1.837,.863,1.045,paper,2,2,7.851)
  notice(8.49,1.857,.231,.423)
  ice(8.886,1.017,.624)
  card(9.762,1.46,.476,.294,0xe2d6c6)
  menu(10.68,1.31,.834,1.989,paper,2,4,10.728)
  menu(12.59,1.81,.826,1.06,paper,2,2,12.611)
  card(13.554,1.776,.815,1.077,0xbfc5c3)
  oval(13.554,1.799,.163,.204,0xc69386,.036)
  notice(13.554,.979,.396,.441)
  card(14.49,1.353,.842,1.931,0x263443)
  card(15.44,1.353,.841,1.931,0x283932)
  glass(14.597,1.14,.618,1.117,true)
  glass(15.342,1.135,.635,1.137,true)
  card(16.349,1.412,.668,1.631,0x5f2b38)
  notice(17.219,1.692,.397,.239)
  notice(18.305,1.879,.341,.261)
  card(19.235,1.027,.373,.967,0x946336)
  menu(21.37,1.25,.852,2.10,ink,1,3,21.108)
  card(22.04,1.225,.746,1.905,0x243141)
  oval(22.04,1.408,.177,.269,0x804039,.039)
  menu(23.63,1.23,1.756,2.04,ink,2,3,23.44)
  notice(24.85,1.437,.54,.732)
  for(const x of [-8.17,25.85,26.76])notice(x,1.51,.37,.23)
  notice(25.849,1.981,.47,.341)
  notice(27.732,1.829,.429,.629)
  card(28.76,1.68,.79,1.27,0xe1c5a6)
  card(29.79,1.353,.839,1.91,0xafa681)
  card(29.79,.684,.808,.476,0x7b94a4,.039)
  // 691-0。左の暖かな明部と貼り紙、その右の三枚、奥の細長い赤の順。
  z=13.69
  card(31.795,1.801,.756,1.205,0xcbb89f)
  card(31.795,.726,.736,.842,0x9da5b4)
  card(32.69,1.744,.815,1.324,0xc7af96)
  card(32.69,.647,.769,.725,0x546580)
  card(33.61,1.847,.798,1.118,0xbca185)
  card(34.55,2.011,.77,.759,0xcab9ae)
  card(35.468,1.838,.719,1.082,0xb58778)
  card(35.468,1.551,.521,.257,0x90634f,.033)
  notice(37.347,1.621,.511,.326,0xc7c1b1)
  for(const [x,y,w] of [[35.38,2.246,.147],[36.642,2.331,.108],[37.081,2.331,.171],
    [38.103,2.32,.153],[38.973,2.384,.146],[36.536,1.529,.089]])gleam(x,y,w)
  notice(39.142,1.846,.778,.622)
  notice(40.034,1.693,.714,.538)
  card(40.034,.749,.516,.861,0x9fa8b2)
  oval(41.867,1.992,.311,.254,0x7c543d,.039)
  notice(41.867,1.414,.508,.347)
  // 三枚は上端が揃い、左だけ下端が短い。茶色の大きな皿と小さい皿の列を分ける。
  for(const [x,y,w,h]of [[42.795,1.518,.757,1.21],[43.684,1.257,.781,1.737],[44.589,1.257,.801,1.737]]){
    card(x,y,w,h,0xa38e86)
    card(x,y+h*.418,w*.931,h*.092,0x744c47,.029)
    const left=x<43
    const count=left?2:3
    for(let j=0;j<count;j++){
      const v=y+h*(.357-(j+.478)*.841/count)
      if(j===0||x<44) dish(x,v,.681,h*.767/count,j===1?0xb56938:0x6f554e,j+(left?3:6))
      else for(const a of [-1,1])dish(x+a*.179,v,.335,.371,a===1?0x824539:0xa7987a,j+a+3)
    }
  }
  for(const x of [45.475,46.451,47.357]){
    notice(x,1.593,.342,.267)
    notice(x,1.172,.463,.304)
  }
  card(48.34,1.309,.782,1.563,0x9f7c70)
  dish(48.34,1.689,.704,.593,0xb79267,2)
  card(48.34,.904,.497,.347,0xd9c3ab,.036)
  notice(56.696,1.712,.376,.357)
  card(58.495,1.361,.777,1.696,0x913c3b)
  card(58.495,.943,.651,.746,0x537685,.034)
  card(59.431,1.336,.775,1.777,0x864639)
  for(let i=0;i<4;i++)oval(59.431,1.863-i*.361,.173,.145,i%2?0xd4ae89:0xb58269,.036)
  notice(60.32,1.689,.583,.38)
  for(const u of [63.181,64.103]){
    card(u,1.983,.814,.873,0x771e2e)
    card(u,.799,.781,.571,0x687978)
  }
  card(65.927,1.428,.522,.246,0xd42330)
  card(65.927,.874,.805,.625,0x6d7a44)
  // 同一棟に元からある昼夜の配光とガラス反射を使う。追加の画像、照明、毎フレーム更新なし。
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  geo.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(positions.length/3).fill(row),1))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  // uv はこの店の材質区分と窓ごとの奥の明るさ。色表も照明も既存の一つを使う。
  geo.setAttribute('uv',new T.Uint8BufferAttribute(treatment,2,true))
  const mat=light.material(0,null,[1,1,1],true,true,1)
  const anchor='  if(any(isnan(result))'
  if(mat.fragmentShader?.includes(anchor))mat.fragmentShader=mat.fragmentShader.replace(anchor,`
  // 軒下の店先。日中のガラス越しの明暗と紙面への回り込みだけを分離。
  // 日没後は既設の棟別照明をそのまま使い、雨天は反射の補いを抑える。
  if(U.x>.1&&power<1.){
    float shopDay=(1.-power)*(1.-.7*dusk)*(1.-.48*rain);
    vec3 shopTone=result;
    if(U.x<.3){
      float shopU=dot(P.xz-vec2(182.858,-305.846),vec2(.95794036,.28696737));
      float shopFront=dot(view.xz,vec2(-.28696737,.95794036));
      float shopTop=smoothstep(.96,2.22,P.y);
      float shopWindow=U.y*(.33+.67*shopTop);
      vec3 shopLamp=mix(vec3(.211,.209,.204),vec3(.275,.221,.178),step(31.32,shopU));
      // 卓より上に見える傘の淡い反射と、腰高より下で戻る路面の光。
      float shopEdge=2.14+.29*view.y+.21*dot(view.xz,vec2(.95794,.28697));
      float shopSky=.081*(1.-smoothstep(.01,.28,abs(P.y-shopEdge)));
      shopSky+=.085*(1.-smoothstep(.10,.78,P.y))+.054*(1.-abs(shopFront));
      shopTone=result*.40+vec3(.144,.112,.093)+col*.195+shopWindow*shopLamp+vec3(.83,.91,1.)*shopSky;
    }else if(U.x<.5){
      shopTone=result*.39+col*vec3(.408,.354,.318)+vec3(.035,.025,.015);
    }else if(U.x<.7){
      shopTone=result*.25+col*vec3(.525,.492,.467)+vec3(.041,.024,.020);
    }else if(U.x<.9){
      shopTone=result*.16+col*vec3(.866,.854,.849);
    }else{
      shopTone=result*.47+col*vec3(.389,.395,.397);
    }
    result=mix(result,shopTone,shopDay);
  }
`+anchor)
  const shop=new T.Mesh(geo,mat)
  shop.name=name
  shop.position.set(ox,0,oz)
  shop.rotation.y=Math.atan2(-S,C)
  for(const list of faces)for(const j of list)ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  meshes.push(shop)
}
