// S14 コモンズ-D　会期中の館内。25か国の区画と島、折板天井、吊り旗、二つの両開き戸。
import {toolkit,atlas,S,T} from './hall-s14-kit.js'
import {SITE,DOORS,BAY,FLOOR,main,island,STAGE,DIRECTORY,COLUMNS,BACK,centre,toLocal,at,walkway,floorLevel} from './hall-s14-plan.js'
import {bannerRecipes,signRecipes,wideRecipes} from './hall-s14-prints.js'
import {buildBooths} from './hall-s14-booths.js'
import {buildIslands} from './hall-s14-islands.js'
import {attachDetail} from './detail-assets.js'
const {PI,sin,cos,hypot,atan2,abs}=Math
const W=SITE.w,BACKWALL=BACK.wall,WALL=0x4c5058,BEAM=0x2a2c30,GIRDER=0x656d79,STEEL=0x4b515c
const DOORTOP=3.45

// 国ごとの間仕切り。隣と共有する辺は一枚だけにし、通路に面した辺は開ける。
const OPEN={palestine:[1],mongolia:[1],burkina:[1],congo:[1],saotome:[1],tajikistan:[1],antigua:[1],liberia:[1],marshall:[1],eqguinea:[1],bhutan:[1],guinea:[1],cuba:[1],mali:[1],laos:[1],belize:[1],
  nigeria:[1],pakistan:[1],togo:[1],honduras:[1],cameroon:[0,1,2,3,4,5],southsudan:[0,1],moldova:[0,1],madagascar:[2,3],sudan:[2,3]}
function partitions(k){
  k.use('間仕切り')
  const done=[]
  for(const [id,p] of Object.entries(main))p.forEach((a,i)=>{
    if(OPEN[id].includes(i))return
    const b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]),t=atan2(b[1]-a[1],b[0]-a[0])
    // 既に立てた仕切りと同じ線の重なりは省く。
    const same=done.some(([c,d])=>{
      const m=hypot(d[0]-c[0],d[1]-c[1]),e=[(d[0]-c[0])/m,(d[1]-c[1])/m]
      return [a,b].every(q=>{const x=q[0]-c[0],y=q[1]-c[1],s=x*e[0]+y*e[1];return abs(x*e[1]-y*e[0])<.14&&s>-.15&&s<m+.15})
    })
    if(same)return
    done.push([a,b])
    k.place(a[0],a[1],t,()=>{k.box(-.05,l+.05,.016,3.6,-.05,.05,0x4d5159);k.stop.box(-.05,l+.05,-.05,.05)})
  })
  // 東西列の裏と外壁の隙間は見学通路ではないので、両端を同じ仕切りで閉じる（端の納まりは推定）。
  k.place(0,0,0,()=>{for(const d of [4.62,52.36])for(const [x0,x1] of [[.1,1.28],[46.3,W-.1]]){k.box(x0,x1,.016,3.6,d-.05,d+.05,0x4d5159);k.stop.box(x0,x1,d-.05,d+.05)}})
}

function shell(k){
  k.use('床と外壁')
  k.place(0,0,0,()=>{
    k.flat([[.05,0],[W-.05,0],[W-.05,BACKWALL],[.05,BACKWALL]],FLOOR,0xc3c5c1,S.resin)
    const wall=(x0,x1,y0,y1)=>{if(x1>x0&&y1>y0)k.face([[x1,y0,.16],[x0,y0,.16],[x0,y1,.16],[x1,y1,.16]],WALL)}
    const holes=[...DOORS.map(d=>[d.u0-.02,d.u1+.02]),[BAY[0]-.06,BAY[1]+.06]].sort((a,b)=>a[0]-b[0])
    let from=.1
    for(const [a,b] of holes){wall(from,a,0,DOORTOP);from=b}
    wall(from,W-.1,0,DOORTOP);wall(.1,W-.1,DOORTOP,7.3)
    // 開口の見込みと上端。
    for(const [a,b] of holes){
      k.face([[a,DOORTOP,.0],[b,DOORTOP,.0],[b,DOORTOP,.16],[a,DOORTOP,.16]],0x363c44)
      for(const x of [a,b])k.face([[x,0,.0],[x,0,.16],[x,DOORTOP,.16],[x,DOORTOP,0]],0x363c44)
    }
    k.face([[.1,0,.1],[.1,0,BACKWALL],[.1,7.3,BACKWALL],[.1,7.3,.1]],WALL)
    k.face([[W-.1,0,BACKWALL],[W-.1,0,.1],[W-.1,7.3,.1],[W-.1,7.3,BACKWALL]],WALL)
    k.face([[.1,0,BACKWALL],[W-.1,0,BACKWALL],[W-.1,7.3,BACKWALL],[.1,7.3,BACKWALL]],WALL)
    // 通行の外周。戸口だけを開ける。
    let u=-.3
    for(const {u0,u1} of DOORS){k.stop.box(u,u0-.02,-.12,.16);u=u1+.02}
    k.stop.box(u,W+.3,-.12,.16);k.stop.box(-.3,.1,0,BACKWALL);k.stop.box(W-.1,W+.3,0,BACKWALL);k.stop.box(-.3,W+.3,BACKWALL,SITE.depth+.3)
    // 奥のトイレ案内。区画の内部と扉の寸法は写真がなく、壁面と案内だけを置く。
    const [t0,t1]=BACK.toilet,m=(t0+t1)/2
    k.sign('toilets',m-1.3,2.45,BACKWALL-.04,2.6,.6);k.box(m-1.33,m+1.33,2.42,3.08,BACKWALL-.036,BACKWALL-.004,0x2b2e33)
    // 島の外周の白い床線。
    const rim={burkina:[0,1,2],saotome:[0],tajikistan:[0,1,2],congo:[3],moldova:[2,3,4],antigua:[1,2],bhutan:[0,1,2],cuba:[0],mali:[0,1,2],guinea:[3],sudan:[2,3,4],laos:[1,2],palestine:[1,2,3,4,5,6],mongolia:[1,2,3,4,5,6],nigeria:[1,2,3,4,5,6],pakistan:[1,2,3,4,5,6],honduras:[1,2,3,4,5,6],togo:[1,2,3,4,5,6],marshall:[1,2,3,4,5,6],eqguinea:[1,2,3,4,5,6],southsudan:[0,1,2],cameroon:[1,2],madagascar:[1,2,3],liberia:[2,3],belize:[2,3]}
    for(const [id,list] of Object.entries(rim))for(const i of list){
      const p=island[id],a=p[i],b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*.028,(b[0]-a[0])/l*.028]
      k.flat([[a[0]-n[0],a[1]-n[1]],[b[0]-n[0],b[1]-n[1]],[b[0]+n[0],b[1]+n[1]],[a[0]+n[0],a[1]+n[1]]],.03,0xf4f5f3)
    }
    // 館内図の「センターステージ」の円。床の仕上げを写した写真がないため、床色は変えず島と同じ白線で範囲だけ示す。
    const ring=(r,n=64)=>Array.from({length:n},(_,i)=>[STAGE.at[0]+r*cos(i*2*PI/n),STAGE.at[1]+r*sin(i*2*PI/n)])
    const o=ring(STAGE.r+.05),n=ring(STAGE.r-.01);o.forEach((p,i)=>{const j=(i+1)%o.length;k.flat([p,o[j],n[j],n[i]],.03,0xf4f5f3)})
  })
}

function ceiling(k){
  k.use('天井')
  k.place(0,0,0,()=>{
    // 山形折板。山は奥行方向、ピッチ50cm。南東の一画は採光板。
    const flute=(x,z0,z1,style,col)=>{const p=[[0,7.1],[.12,7.1],[.2,7.27],[.42,7.27],[W/95,7.1]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];k.face([[x+a[0],a[1],z0],[x+a[0],a[1],z1],[x+b[0],b[1],z1],[x+b[0],b[1],z0]],i%2?col:(style===S.sky?0xc3d6e2:0x6d7277),style)}}
    for(let i=0;i<95;i++){
      const x=i*(W/95),sky=x>=38&&x<46.5
      if(sky){flute(x,.1,3.02,S.deck,0x9da1a4);flute(x,3.02,15.12,S.sky,0xe4eef5);flute(x,15.12,BACKWALL,S.deck,0x9da1a4)}
      else flute(x,.1,BACKWALL,S.deck,0x9da1a4)
    }
    // 黒い小梁と、柱列をつなぐ灰色の箱形大梁。
    for(let j=1;j<BACKWALL/2.52;j++){const z=j*2.52;k.box(.1,W-.1,6.74,7.08,z-.012,z+.012,BEAM,0,'t');k.box(.1,W-.1,6.7,6.74,z-.075,z+.075,BEAM,0,'t')}
    const us=[...new Set(COLUMNS.map(c=>c[0]))],ds=[...new Set(COLUMNS.map(c=>c[1]))]
    for(const u of us)k.box(u-.21,u+.21,5.95,6.7,.16,BACKWALL,GIRDER,0,'b')
    for(const d of ds)k.box(.1,W-.1,5.95,6.7,d-.21,d+.21,GIRDER,0,'b')
    // 小梁の下の振れ止め。
    for(let i=0;i<us.length+1;i++)for(let j=0;j<ds.length+1;j++){
      const a=i?us[i-1]:.3,b=i<us.length?us[i]:W-.3,c=j?ds[j-1]:.4,d=j<ds.length?ds[j]:BACKWALL-.3
      k.tube([[a,6.6,c],[b,6.6,d]],.034,GIRDER,0,4);k.tube([[b,6.62,c],[a,6.62,d]],.034,GIRDER,0,4)
    }
    // 銀色の角ダクトと吹出し。
    for(const u of [17.6,30]){
      k.box(u-.36,u+.36,6.08,6.52,2.2,55.6,0xb9bdc0,S.metal)
      for(let d=4;d<55;d+=2.52)k.box(u-.38,u+.38,6.06,6.54,d-.02,d+.02,0x9da2a6,S.metal)
      for(let d=6.3;d<54;d+=5.04)k.box(u-.24,u+.24,6.04,6.08,d-.24,d+.24,0x34373b)
    }
  })
  k.use('照明')
  k.place(0,0,0,()=>{
    // 直管灯は1.2m。床への映り込みと同じ割付で、向きを交互に変える。
    for(let i=0;i<15;i++)for(let j=0;j<23;j++){
      const u=(i+.5)*3.15,d=(j+.5)*2.52,e=(i+j)%2
      const a=e?.024:.6,b=e?.6:.024
      k.box(u-a,u+a,5.7,5.735,d-b,d+b,0xfffaf0,S.glow,'t');k.box(u-a,u+a,5.735,5.77,d-b,d+b,0x303236)
      for(const s of [-.5,.5]){const x=u+(e?0:s),z=d+(e?s:0);k.face([[x-.004,5.77,z],[x+.004,5.77,z],[x+.004,7.05,z],[x-.004,7.05,z]],0x25272a)}
    }
    // 黒い投光器。通路の両側と島の上。
    const spot=(u,d,a)=>{k.tube([[u,6.66,d],[u,5.62,d]],.011,0x1b1c1f,0,4);k.tube([[u,5.62,d],[u+cos(a)*.1,5.42,d+sin(a)*.1]],.055,0x1b1c1f,S.metal,8);k.ball(u+cos(a)*.105,5.41,d+sin(a)*.105,.045,.03,.045,0xfff1d6,S.glow,6)}
    for(let d=5;d<56;d+=2.52)for(const [u,a] of [[12.4,PI],[35.1,0]])spot(u,d+.9,a)
    for(const p of Object.values(island)){const c=centre(p);for(const e of [-1,1])spot(c[0]+e*.75,c[1]+.4,PI/2*e)}
  })
}

function fittings(k){
  k.use('柱と案内')
  k.place(0,0,0,()=>{
    COLUMNS.forEach(([u,d],i)=>{
      k.box(u-.1,u+.1,.016,5.95,d-.1,d+.1,0x3a3d43);k.box(u-.17,u+.17,.016,.04,d-.17,d+.17,0x33363b);k.stop.box(u-.1,u+.1,d-.1,d+.1)
      // 消火器。
      if(i%2===0){const e=u<20?-1:1;k.lathe(u+e*.02,d-.22,[[.05,.075],[.46,.075],[.53,.03],[.56,.03],[.56,0]],0xc62424,{n:12});k.tube([[u+e*.02,.55,d-.22],[u+e*.12,.5,d-.24],[u+e*.13,.2,d-.25]],.012,0x1c1c1e,0,5);k.stop.disc(u+e*.02,d-.22,.09)}
    })
    // センターステージの脇に立つ館内案内板。
    const [u,d]=DIRECTORY;k.box(u-1.06,u+1.06,.82,2.2,d-.035,d+.035,0xe7e8e8);for(const s of [-1,1]){k.sign('directory',u-s*1.0,.87,d-s*.04,2.0,1.28,[s,0]);k.box(u+s*.92-.025,u+s*.92+.025,.016,.82,d-.025,d+.025,0x8d9194,S.metal);k.box(u+s*.92-.03,u+s*.92+.03,.016,.04,d-.24,d+.24,0x8d9194,S.metal)};k.stop.box(u-1.06,u+1.06,d-.12,d+.12)
    // 戸口上と奥の誘導灯。
    for(const {u0,u1} of DOORS){const m=(u0+u1)/2;k.box(m-.42,m+.42,3.62,3.96,.165,.24,0xf2f4f3);k.sign('exitSign',m+.4,3.64,.246,.8,.3,[-1,0],S.screen)}
    for(const c of [11.15,36.35]){k.box(c-.42,c+.42,4.35,4.69,BACKWALL-.14,BACKWALL-.05,0xf2f4f3);k.sign('exitSign',c-.4,4.37,BACKWALL-.146,.8,.3,[1,0],S.screen)}
    // 外へ90度開いた四枚の扉。実寸は閉じた扉の外形による。
    const leaf=(u,e)=>{const x0=e<0?u:u-.05,x1=x0+.05;k.box(x0,x1,.03,3.43,-1.53,-.005,STEEL);for(const s of [-1,1]){const x=s<0?x0-.004:x1+.004;k.face([[x,1.1,-1.35],[x,1.1,-1.21],[x,2.1,-1.21],[x,2.1,-1.35]],0x1d262c,S.metal);k.tube([[x+s*.05,.95,-1.42],[x+s*.05,1.25,-1.42]],.013,0xb7babc,S.metal,6)}}
    for(const {u0,u1} of DOORS){leaf(u0,-1);leaf(u1,1)}
    // 入口の掲示二枚と、出口側の支柱。
    k.sign('entrance',DOORS[0].u1+.004,1.5,-.28,.5,.33,[0,-1]);k.sign('noReserve',DOORS[0].u1+.004,1.12,-.28,.5,.33,[0,-1])
  })
}

// 国名の吊り旗。通路に直角に下がり、正面側に地図と国旗、奥側に橙の曲線模様。
function flags(k){
  k.use('吊り旗')
  const hang=(id,u,d,back)=>{
    k.place(u,d,back?PI:0,()=>{
      k.sign('b_'+id,-.45,2.65,-.006,.9,2.7,[1,0],S.banner,k.banners);k.sign('wave',.45,2.65,.006,.9,2.7,[-1,0],S.banner,k.banners)
      for(const y of [2.64,5.36])k.tube([[-.47,y,0],[.47,y,0]],.012,0xd7d9da,S.metal,5)
      for(const x of [-.44,.44])k.face([[x-.003,5.36,0],[x+.003,5.36,0],[x+.003,7.08,0],[x-.003,7.08,0]],0x3a3c40)
    })
  }
  const east=['palestine','mongolia','burkina','congo','saotome','tajikistan','antigua','liberia'],west=['marshall','eqguinea','bhutan','guinea','cuba','mali','laos','belize']
  // 東西の列は、各区画の南の境目に下がる（マリ・キューバ・ブルキナファソ・赤道ギニア・マーシャルの写真で確認）。柱とは重ねない。
  const edge=(id,u)=>{let d=Math.min(...main[id].map(p=>p[1]))+.12;for(const [a,b] of COLUMNS)if(Math.abs(a-u)<.62&&Math.abs(b-d)<.24)d=b-.24;return d}
  for(const id of east)hang(id,36.62,edge(id,36.62))
  for(const id of west)hang(id,10.86,edge(id,10.86))
  for(const id of ['nigeria','pakistan','togo','honduras']){const [a,b]=[main[id][1],main[id][2]];hang(id,(a[0]+b[0])/2,(a[1]+b[1])/2-1)}
  hang('cameroon',centre(main.cameroon)[0]-2.2,39)
  hang('southsudan',34.35,centre(main.southsudan)[1],true);hang('moldova',34.35,centre(main.moldova)[1]);hang('madagascar',13.1,centre(main.madagascar)[1]);hang('sudan',13.1,centre(main.sudan)[1])
  for(const [id,p] of Object.entries(island)){const c=centre(p);hang(id,c[0],c[1])}
}

// 閉じた扉と、ガラス裏の目隠し板の三角形。戸枠の見込み面だけは残す。
const inRange=(v,a,b)=>v>=a&&v<=b
function covered(q){
  const lo=[0,1,2].map(j=>Math.min(...q.map(p=>p[j]))),hi=[0,1,2].map(j=>Math.max(...q.map(p=>p[j])))
  if(lo[2]<-.37||hi[2]>.14)return false
  if(hi[2]<-.345&&inRange(lo[0],16.7,30.83)&&inRange(hi[0],16.7,30.83))return true
  for(const {u0,u1} of DOORS){
    if(hi[2]<-.125&&lo[0]>u0-.06&&hi[0]<u1+.07)return true
    if(lo[0]<u0-.026||hi[0]>u1+.036||lo[1]<-.05||hi[1]>3.445)continue
    if(hi[0]-lo[0]<.008&&[u0,u1].some(e=>abs(lo[0]-e)<.008))continue
    return true
  }
  return false
}
function openFront(front){
  const saved=[]
  for(const mesh of front.children){
    const g=mesh.geometry,I=g?.index,P=g?.attributes.position
    if(!I||!P)continue
    const old=I.array.slice()
    let n=0
    for(let i=0;i<I.count;i+=3){
      const a=[I.array[i],I.array[i+1],I.array[i+2]]
      if(a[0]===a[1]||!covered(a.map(j=>[P.getX(j),P.getY(j),P.getZ(j)])))continue
      I.array[i+1]=I.array[i+2]=I.array[i];n++
    }
    if(n){I.needsUpdate=true;saved.push([I,old])}
  }
  return ()=>{for(const [I,old] of saved){I.array.set(old);I.needsUpdate=true}saved.length=0}
}
// 外殻の腰壁を戸口とガラス面で切り抜く。残りは属性を補間した小片に置き換える。
function openShell(base){
  const g=base.geometry,I=g.index,P=g.attributes.position,A=Object.values(g.attributes),names=Object.keys(g.attributes)
  const holes=[...DOORS.map(d=>[d.u0-.03,d.u1+.03,-.2,DOORTOP]),[BAY[0]-.05,BAY[1]+.05,-.2,DOORTOP]]
  const more=A.map(()=>[]),add=[]
  const clip=(p,j,t,s)=>{
    const out=[]
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],u=s*(a[j]-t),v=s*(b[j]-t)
      if(u>=0)out.push(a)
      if(u*v<0)out.push(a.map((n,k)=>n+(b[k]-n)*u/(u-v)))
    }
    return out
  }
  const edits=[]
  for(let i=0;i<I.count;i+=3){
    const id=[I.array[i],I.array[i+1],I.array[i+2]]
    if(id[0]===id[1]||id[1]===id[2])continue
    if(P.getY(id[0])>7||abs(P.getX(id[0])-SITE.x)>50)continue
    const q=id.map(j=>{const [u,d]=toLocal(P.getX(j),P.getZ(j));return [u,P.getY(j),d]})
    if(q.some(v=>abs(v[2])>.14||v[0]<-1||v[0]>W+1))continue
    if(!holes.some(([a,b,,t])=>Math.min(...q.map(v=>v[0]))<b&&Math.max(...q.map(v=>v[0]))>a&&Math.min(...q.map(v=>v[1]))<t))continue
    let pieces=[id.map((j,n)=>[q[n][0],q[n][1],...A.flatMap(t=>Array.from(t.array.subarray(j*t.itemSize,(j+1)*t.itemSize)))])]
    for(const [a,b,c,t] of holes){
      const rest=[]
      for(let p of pieces){
        for(const [j,v,s] of [[0,a,-1],[0,b,1],[1,c,-1],[1,t,1]]){const r=clip(p,j,v,s);if(r.length>2)rest.push(r);p=clip(p,j,v,-s);if(p.length<3)break}
      }
      pieces=rest
    }
    edits.push(i,...id)
    I.array[i+1]=I.array[i+2]=I.array[i]
    for(const p of pieces){
      const n=more[0].length/A[0].itemSize
      p.forEach((v,m)=>{let o=2;A.forEach((t,j)=>{for(let e=0;e<t.itemSize;e++)more[j].push(v[o++])});if(m>1)add.push(n,n+m-1,n+m)})
    }
  }
  if(!edits.length)return ()=>{}
  I.needsUpdate=true
  if(add.length){
    const t=new T.BufferGeometry()
    A.forEach((a,j)=>t.setAttribute(names[j],new T.BufferAttribute(new a.array.constructor(more[j]),a.itemSize,a.normalized)))
    t.setIndex(add);t.computeBoundingSphere()
    const m=new T.Mesh(t,base.material);m.name='S14 腰壁の残り';attachDetail(base,m)
  }
  return ()=>{for(let i=0;i<edits.length;i+=4)I.array.set(edits.slice(i+1,i+4),edits[i]);I.needsUpdate=true}
}

export function installHall({meshes,light,renderer,mobile}){
  const scale=mobile?.75:1.5
  const signs=atlas(2048,2720,scale,signRecipes),banners=atlas(2048,2448,mobile?.5:1,{...bannerRecipes,...wideRecipes})
  if(renderer?.capabilities)for(const a of [signs,banners])a.texture.anisotropy=Math.min(mobile?2:8,renderer.capabilities.getMaxAnisotropy?.()||1)
  const k=toolkit({light,mobile,signs,banners})
  shell(k);ceiling(k);partitions(k);fittings(k);flags(k);buildBooths(k);buildIslands(k)
  const way=walkway(k.shapes)
  const own=k.build()
  const base=meshes.filter(m=>m.userData.group===67&&m.geometry?.index)
  const undo=base.map(openShell)
  meshes.push(...own)
  let restore,wait=0,shown=true
  return {
    way,
    parts:own,
    atlases:{signs,banners},
    floor:(x,z,eye)=>floorLevel(way,x,z,eye),
    update(camera){
      if(!restore&&wait--<=0){
        const front=own[0].parent?.getObjectByName('コモンズ-D　正面')
        if(front)restore=openFront(front);else wait=30
      }
      // 外殻が不透明なので、正面のガラスと戸口が見える側と館内だけで描く。
      const p=camera.position,[u,d]=toLocal(p.x,p.z),near=d>-70&&d<SITE.depth+3&&u>-40&&u<W+40&&p.y<14&&(d<1.2||(u>-1&&u<W+1))
      if(near!==shown){shown=near;for(const m of own)m.visible=near}
    },
    dispose(){
      restore?.();restore=null
      for(const f of undo)f()
      signs.texture.dispose();banners.texture.dispose()
      signs.canvas.width=signs.canvas.height=banners.canvas.width=banners.canvas.height=1
    }
  }
}
export {at}
