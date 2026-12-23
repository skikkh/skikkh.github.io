// 団体休憩所 西（L78、建築物154・156・166）の近景。丸柱、縦樋と軒樋、膜屋根の押さえ、照明、卓・長椅子、柵、札と案内。
// 位置は west-rest-plan.js。屋根の面と梁は group-roofs.js のまま使い、LOD3の角柱だけを丸柱へ替える。
import * as T from './lib/three.module.min.js'
import {serviceKit,frame,line,rounded} from './service-kit.js'
import {roofs,seats,size,boards,pillars,panels,chains,grates,poles,columnU} from './west-rest-plan.js'
const {PI,cos,sin,hypot,atan2}=Math
const wood=[0xd3ab8a,0xcba383,0xd8b393,0xc79d7c],iron=0x26282c,white=0xe9e7e3,pipe=0xe4e2de,steel=0xb3b8be,green='#5fb92f'

// 角柱の三角形だけを一点へ畳む。索引の数は変えない（くら寿司の処理が数を確認しているため）。
function removePosts(meshes,r){
  const [cx,cz,dx,dz]=r.at
  for(const m of meshes){
    if(m.isInstancedMesh||String(m.userData.group)!==r.key)continue
    const g=m.geometry,idx=g.index?.array,p=g.attributes.position;if(!idx)continue
    let n=0
    for(let i=0;i<idx.length;i+=3){
      const q=[idx[i],idx[i+1],idx[i+2]].map(j=>{const a=p.getX(j)-cx,b=p.getZ(j)-cz;return [a*dx+b*dz,-a*dz+b*dx]})
      const k=Math.round(q[0][0]/10+4.5);if(k<0||k>9)continue
      const u=columnU(k),v=q[0][1]<0?r.back[k]:r.front[k]
      if(q.every(([a,b])=>Math.abs(a-u)<.23&&Math.abs(b-v)<.23)){idx[i+1]=idx[i+2]=idx[i];n++}
    }
    if(n)g.index.needsUpdate=true
  }
}

// 同じ形を並べる。build は原点に置いた一つを描く。places は [u,v,向き,明るさ]。
function repeat(meshes,light,r,name,places,build){
  if(!places.length)return
  const parts=[],k=serviceKit(parts,light,name,frame(0,0,1,0),{kind:9});build(k.skin,k);k.done()
  const [x,z,dx,dz]=r.at,q=new T.Matrix4(),tone=new T.Color()
  for(const part of parts){
    const obj=new T.InstancedMesh(part.geometry,part.material,places.length)
    places.forEach(([u,v,a=0,f=1],i)=>{
      obj.setMatrixAt(i,q.makeRotationY(-a).setPosition(u,0,v));obj.setColorAt(i,tone.setRGB(f,f,f))
    })
    obj.position.set(x,0,z);obj.rotation.y=atan2(-dz,dx);obj.name=name;obj.computeBoundingSphere()
    part.geometry.addEventListener('dispose',()=>obj.dispose())
    meshes.push(obj)
  }
}
const shade=(u,v)=>{const f=sin(u*12.9898+v*78.233)*43758.5453;return .955+.085*(f-Math.floor(f))}

// 両端の黒い角環の脚。床に接する横材まで一続き。
function loops(s,v,w,reach,t,h){
  for(const e of [-1,1]){
    const u=e*reach
    for(const i of [-1,1])s.box(u-t/2,u+t/2,0,h,v+i*(w/2-t/2)-t/2,v+i*(w/2-t/2)+t/2,iron,{back:true,top:false,bottom:false})
    for(const y of [0,h-t])s.box(u-t/2,u+t/2,y,y+t,v-w/2+t,v+w/2-t,iron,{back:true})
  }
}
function planks(s,v,l,w,y,h,n){
  for(let i=0;i<n;i++){const a=v-w/2+w*i/n;s.box(-l/2,l/2,y,h,a+.003,a+w/n-.003,wood[(i*3+1)%4],{back:true})}
}
const [L,D,H]=size.bench,[TL,TW,TH]=size.table
function seat(s,v){planks(s,v,L,D,H-.095,H,4);loops(s,v,D-.05,L/2-.2,.034,H-.095)}
function woodTable(s){
  planks(s,0,TL,TW,TH-.07,TH,5);loops(s,0,TW-.08,TL/2-.22,.05,TH-.07);s.box(-TL/2+.24,TL/2-.24,.3,.36,-.025,.025,iron,{back:true})
}
// 天板の薄い白い折り畳み卓。脚は丸い管で、筋交いが天板の裏へ届く。
function foldingTable(s){
  s.box(-TL/2,TL/2,TH-.032,TH,-TW/2,TW/2,0xe3e1da,{back:true,bottom:false})
  s.box(-TL/2+.02,TL/2-.02,TH-.05,TH-.032,-TW/2+.02,TW/2-.02,0x3a3b3e,{back:true,top:false})
  for(const e of [-1,1]){
    const u=e*(TL/2-.2)
    for(const v of [-1,1]){s.tube([[u,TH-.05,v*(TW/2-.07)],[u,.012,v*(TW/2-.07)]],.013,iron,6);s.tube([[u,.42,v*(TW/2-.07)],[u-e*.27,TH-.05,v*(TW/2-.13)]],.009,iron,4)}
    s.tube([[u,.13,-TW/2+.07],[u,.13,TW/2-.07]],.011,iron,5)
  }
}
// 角の丸い銀色の柵。縦桟9本、直交する足2本。幅は置くときの長さに合わせず2mの現物のまま。
function rail(s,width){
  const l=-width/2+.02,r=width/2-.02,q=.13,arc=(u,f,g)=>Array.from({length:4},(_,i)=>{const o=f+(g-f)*i/3;return [u+q*cos(o),.97+q*sin(o),0]})
  s.tube([[l,.14,0],...arc(l+q,PI,PI/2),...arc(r-q,PI/2,0),[r,.14,0]],.019,steel,6);s.tube([[l,.14,0],[r,.14,0]],.016,steel,5)
  for(let i=1;i<10;i++){const u=l+(r-l)*i/10;s.tube([[u,.14,0],[u,1.1,0]],.0085,steel,4)}
  for(const u of [l+.36,r-.36]){s.tube([[u,.14,0],[u,.02,0]],.016,steel,4);s.tube([[u,.018,-.3],[u,.018,.3]],.016,steel,4)}
}

export function westRest(name){
  return (meshes,light,mobile)=>{
    const r=roofs[name],{at,h,s:slope,eave}=r,title='団体休憩所 西'+name
    if(meshes.some(m=>m.name.startsWith(title)))return
    removePosts(meshes,r)
    const b=serviceKit(meshes,light,title,frame(...at),{kind:9,size:1024,mobile}),s=b.skin
    const under=(v,drop=0)=>h+slope*v-drop // 屋根の下面からの高さ
    // 丸柱。径0.19m。通路側だけ縦樋が外に添い、足元に白い箱が付く。
    r.back.forEach((v,i)=>s.lathe(columnU(i),v,[[.13,0],[.13,.012],[.095,.013],[.095,under(v,.02)]],white,14))
    r.front.forEach((v,i)=>{
      const u=columnU(i),p=v+.17,lip=under(eave)-.02
      s.lathe(u,v,[[.13,0],[.13,.012],[.095,.013],[.095,.2],[.1,.205],[.1,.225],[.095,.23],[.095,under(v,.02)]],white,14)
      s.tube([[u,.02,p],[u,under(v)-.62,p],[u,under(v)-.5,p+.05],[u,lip-.08,eave-.05],[u,lip+.02,eave+.03]],.055,pipe,8)
      for(const y of [.45,1.9,3.3])s.lathe(u,p,[[.055,y],[.063,y+.004],[.063,y+.032],[.055,y+.036]],0x9da1a5,8)
      s.box(u-.085,u+.085,0,.55,v-.32,v-.15,0xe2e1de,{back:true,bottom:false})
    })
    // 柱の左右で弦材をつなぐ板。
    for(const line of [r.back,r.front])line.forEach((v,i)=>{for(const e of [-1,1]){const u=columnU(i)+e*.7;s.box(u-.165,u+.165,under(v,.5),under(v,.06),v-.035,v+.035,0xdfddd8,{back:true})}})
    // 軒樋。低い軒の先に箱形で付き、2.5mごとに暗い帯金。
    const gy=under(eave)
    s.box(-46.05,46.05,gy-.03,gy+.13,eave+.005,eave+.145,0xdde1e4,{back:true,top:false})
    s.box(-46.0,46.0,gy-.005,gy,eave+.015,eave+.135,0x9ea4a8,{bottom:false})
    for(let i=0;i<=36;i++){const u=-45+i*2.5;s.box(u-.018,u+.018,gy-.034,gy+.136,eave,eave+.151,0x3c4043,{back:true})}
    // 膜の裏。光を通す白い布なので、昼は明るく、夜は照明を受ける。梁の際をわずかに暗くする。
    b.on(1.28,1)
    for(let i=0;i<18;i++){
      const u=-45+5*i,l=i?u:-46.02,e=i<17?u+5:46.02,vs=[-eave,-2.6,0,2.6,eave]
      for(let j=0;j<4;j++)for(const [p,q,f,g]of [[l,u+2.5,.93,1.02],[u+2.5,e,1.02,.93]])
        b.room.quad(b.P(p,under(vs[j],.014),vs[j]),b.P(q,under(vs[j],.014),vs[j]),b.P(q,under(vs[j+1],.014),vs[j+1]),b.P(p,under(vs[j+1],.014),vs[j+1]),0xefe9df,[f,g,g,f])
    }
    // 膜を押さえる細い横材（梁の間に2本）と、対角の引き線。
    for(let i=0;i<18;i++)for(const f of [1/3,2/3]){
      const u=-45+5*(i+f),q=.02
      s.quad(b.P(u-q,under(-eave+.1,.035),-eave+.1),b.P(u+q,under(-eave+.1,.035),-eave+.1),b.P(u+q,under(eave-.05,.035),eave-.05),b.P(u-q,under(eave-.05,.035),eave-.05),0xd2cfc9)
      for(const e of [-1,1])s.quad(b.P(u+e*q,under(-eave+.1,.035),-eave+.1),b.P(u+e*q,under(eave-.05,.035),eave-.05),b.P(u+e*q,under(eave-.05,.004),eave-.05),b.P(u+e*q,under(-eave+.1,.004),-eave+.1),0xbdbab5)
    }
    for(let i=0;i<9;i++){
      const u=-45+10*i;for(const [p,q]of [[-4.5,4.35],[4.35,-4.5]])s.tube([[u+.1,under(p,.1),p],[u+9.9,under(q,.1),q]],.007,0x9b9893,3)
    }
    // 直管の照明。5mの区画の中央に二列、短い吊り金具で下げる。2025年8月30日の夜の写真3枚では消えていて、電球だけが点く。
    for(let i=0;i<18;i++)for(const v of [-2.15,2.15]){
      const u=-42.5+5*i,y=under(v,.24)
      for(const e of [-.38,.38])s.box(u+e-.012,u+e+.012,y,under(v,.05),v-.012,v+.012,0x55585b,{back:true,top:false})
      s.box(u-.62,u+.62,y-.03,y,v-.06,v+.06,0xe6e6e3,{back:true})
      b.on(.86,.62);b.room.box(u-.6,u+.6,y-.07,y-.03,v-.045,v+.045,0xfbf6ea,{back:true,top:false})
    }
    // ビアテラスの電球。5mごとの梁に沿って海側から通路側へ垂れる。CもKaze-07の軒裏に黒い点列が見える。
    for(let i=0;i<19;i++){
      const u=-45+5*i,a=-4.45,c=4.3,n=14,path=t=>[u+.12,under(a+(c-a)*t,.6)-1.5*t*(1-t),a+(c-a)*t]
      s.tube(Array.from({length:n+1},(_,j)=>path(j/n)),.0065,0x1d1e20,3)
      for(let j=0;j<n;j++){
        const [x,y,z]=path((j+.5)/n);s.lathe(x,z,[[.019,y-.085],[.021,y-.02],[.008,y]],0x1d1e20,5)
        b.on(.4,2.5,2);b.room.ball(x,y-.13,z,.031,.047,.031,0xf2d6a6,6,4)
      }
    }
    // 番号札。字は亀井小学校の学校だよりの B-6 と VR の A-2・A-6 で確認した。
    const tag=t=>b.cell(420,420,(c,w,y)=>{
      c.fillStyle='#e9edf1';rounded(c,0,0,w,y,14);c.fill()
      if(t)line(c,t,w*.5,y*.4,118,green,{weight:600})
      c.fillStyle=green;rounded(c,w*.05,y*.765,w*.265,y*.155,32);c.fill();line(c,'L 78',w*.183,y*.845,42,'#f7faf4',{weight:700,width:w*.2})
      line(c,'団体休憩所',w*.585,y*.815,43,'#33373d',{weight:600,width:w*.49});line(c,'西',w*.905,y*.815,41,green,{weight:700})
      line(c,'Group Rest area',w*.61,y*.91,28,'#3c4046',{weight:600,width:w*.5})
    }),made=new Map()
    for(const [text,u,v,a]of boards[name]){
      const c=cos(a),d=sin(a),P=(i,y,j)=>b.P(u+c*i+d*j,y,v-d*i+c*j)
      s.turned(u,v,.6,.018,1.02,1.62,-a,0xe3e6e9);s.turned(u-d*.03,v-c*.03,.045,.04,.03,1.5,-a,0xe2e3e4)
      s.turned(u,v,.46,.46,0,.03,-a,0xdedfde);for(const [i,j]of [[-.12,.08],[.1,.1],[.02,-.12]])s.ball(u+c*i+d*j,.085,v-d*i+c*j,.12,.06,.085,0x6d6a64,8,5)
      if(!made.has(text))made.set(text,tag(text))
      b.on(.9,.46);b.print(made.get(text),[P(-.3,1.02,.013),P(.3,1.02,.013),P(.3,1.62,.013),P(-.3,1.62,.013)])
    }
    // 縦型の案内。VRで閉場中の紙に隠れる「団体」は、同じ形のBの面で読めた。下の額は無地。
    for(const [text,u,v]of pillars[name]){
      const face=b.cell(420,1440,(c,w,y)=>{
        c.fillStyle='#eceef1';c.fillRect(0,0,w,y)
        c.fillStyle=green;rounded(c,96,62,228,146,72);c.fill();line(c,'L 78',210,137,88,'#f7faf4',{weight:700,width:170})
        for(const [i,t]of Array.from('団体休憩所').entries())line(c,t,250,300+i*98,88,'#2c3440',{weight:700})
        line(c,'西',250,812,88,green,{weight:700});line(c,text,250,922,92,'#2c3440',{weight:700})
        c.save();c.translate(140,262);c.rotate(PI/2);line(c,'Group Rest area',0,0,46,'#2c3440',{weight:600,align:'left'});c.restore()
        c.fillStyle='#8b8a88';c.fillRect(66,1000,288,262);c.fillStyle='#dcc6a2';c.fillRect(82,1018,256,228)
      })
      s.box(u-.28,u+.28,0,1.92,v-.28,v+.28,0xe8eaed,{back:true,bottom:false});b.on(.95,.52);b.print(face,[u-.27,u+.27,.03,1.9,v+.284])
    }
    // 白い柱と鎖。
    for(const path of chains[name])path.forEach(([u,v],i)=>{
      s.lathe(u,v,[[.16,0],[.16,.045],[.12,.085],[.03,.09]],0x222225,10);s.lathe(u,v,[[.026,.08],[.026,.83],[.034,.84],[.034,.87],[.02,.885],[.03,.915],[0,.94]],0xe6e7e8,7)
      const w=path[i+1];if(w)s.tube(Array.from({length:7},(_,j)=>{const t=j/6;return [u+(w[0]-u)*t,.84-1*t*(1-t),v+(w[1]-v)*t]}),.011,0xe6e7e9,4)
    })
    // 縦樋から北へ寄った排水蓋。舗装から2mmだけ上に置く。
    for(const [u,v]of grates(name)){
      s.box(u-.33,u+.33,0,.002,v-.23,v+.23,0x84888b,{bottom:false})
      for(let i=0;i<14;i++)s.slab(u-.3+i*.0445,u-.3+i*.0445+.022,.003,v-.2,v+.2,0x3a3d40)
    }
    // 監視カメラの柱。
    for(const [u,v]of poles[name]){
      s.lathe(u,v,[[.16,0],[.16,.03],[.09,.035],[.075,8.2],[.05,8.22],[0,8.24]],0x3a3d44,12)
      s.box(u-.02,u+.4,4.55,4.6,v-.02,v+.02,0x3a3d44,{back:true});s.lathe(u+.36,v,[[0,4.3],[.07,4.33],[.09,4.42],[.09,4.55]],0x2b2d31,10);s.box(u-.13,u+.13,3.85,4.15,v+.07,v+.22,0x4a4d54,{back:true})
    }
    b.done()
    const {benches,sets}=seats[name],spot=([u,v])=>[u,v,0,shade(u,v)]
    repeat(meshes,light,r,title+' 長椅子',[...benches.map(spot),...sets.flatMap(([u,v])=>[-1,1].map(e=>spot([u,v+e*size.reach])))],k=>seat(k,0))
    repeat(meshes,light,r,title+' 木の卓',sets.filter(p=>!p[2]).map(spot),woodTable)
    repeat(meshes,light,r,title+' 折り畳み卓',sets.filter(p=>p[2]).map(([u,v])=>[u,v]),foldingTable)
    const rails=panels(name).map(([u,v,U,V])=>({p:[(u+U)/2,(v+V)/2,atan2(V-v,U-u)],w:hypot(U-u,V-v)}))
    for(const w of new Set(rails.map(p=>p.w.toFixed(2))))repeat(meshes,light,r,title+' 柵',rails.filter(p=>p.w.toFixed(2)===w).map(p=>p.p),k=>rail(k,+w))
  }
}
