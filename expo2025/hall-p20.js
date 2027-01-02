// P20 ポルトガル館。受付・展示室1・綱の通路・展示室2・売店・正面までの館内と、正面左の飲食店。
// 平面は設計者の公開図、見え方は会期中の公開写真に基づく。推定箇所は調査/返却の報告に分けて記載。
import * as T from './lib/three.module.min.js'
import {portugalFrontBlocked} from './portugal-front.js'
import {ropeHouse} from './ext-h-portugal.js'
import {FLOOR,toWorld,toLocal,lobby,roomOne,passage,roomTwo,lobbyTwo,shop,openings,solidWalls,islands,outline,spline,ribbon,wallShelf,roundShelf,stampDesk,tableBack,tableFront,tableGrow,doorSets,doorLines,tasca,front as facade,glazing,hatch,galley,ring,benches,tables,stools,posts,inside,gap,level} from './hall-p20-plan.js'
import {builder,chance,recut} from './hall-p20-build.js'
import {K,interior,lettering} from './hall-p20-shade.js'
import {printing,rect} from './hall-p20-print.js'
const Z={lobby:0,one:1,passage:2,two:3,exit:4,shop:5,tasca:6}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const doors=[155,156,246,247],backWall=[220,221,250,251,377,378,484,485]
// 飲食店の硝子の下に残る低い壁。硝子面そのものは pavilion-bays の部品にある。
const sill=[106,116],bayName='P20 吊り綱の奥の窓台と縦枠'
// 既設のピロティ床のうち、奥の売店と一続きにする部分。
const frontFloor=Array.from({length:32},(_,i)=>409+i)
export function installHall({meshes,light,mobile}){
  const base=meshes.find(m=>m.userData.label==='3-56-0')
  if(!base)throw Error('P20 の外殻がありません')
  const {index,attributes:{position:pos,venue}}=base.geometry
  const at=(f,k)=>{const j=index.array[f*3+k],[u,d]=toLocal(pos.getX(j),pos.getZ(j));return [u,pos.getY(j),d,venue.getX(j)]}
  // 面番号だけに頼らず、属性と位置がこの館の扉・仮壁であることを確かめてから開く。
  for(const f of [...doors,...backWall])for(let k=0;k<3;k++){
    const [u,y,d,v]=at(f,k),door=doors.includes(f)
    if(v!==60||y<-.1||y>5.4||(door?Math.abs((u-20.015)*.7085+(d-13.405)*.7057)>.06:u<-2.6||u>5.5||d<19.3||d>28))throw Error('P20 の開口の面が一致しません '+f)
  }
  const floors=frontFloor.filter(f=>[0,1,2].every(k=>{const [u,y,d,v]=at(f,k);return v===60&&Math.abs(y-.03)<.02&&u>-3.1&&u<5.5&&d>19.3&&d<31.8}))
  for(const f of sill)for(let k=0;k<3;k++){
    const [u,y,d,v]=at(f,k)
    if(v!==60||y<-.1||y>.2||u<-15.3||u>-2.9||Math.abs(d-facade(u))>.05)throw Error('P20 の飲食店の窓下の面が一致しません '+f)
  }
  const pane=glassFaces(meshes)
  const own=[],add=m=>{own.push(m);meshes.push(m);return m}
  // 扉の開口。扉面に沿う t と高さで、欄間と両脇だけを元の外壁画像のまま残す。
  const [p,q]=[[20.76,12.66],[19.27,14.15]],w=Math.hypot(q[0]-p[0],q[1]-p[1]),cut=openings[0]
  const along=(x,z)=>{const [u,d]=toLocal(x,z);return ((u-p[0])*(q[0]-p[0])+(d-p[1])*(q[1]-p[1]))/w/w}
  const side=(x,z)=>toLocal(x,z)[0]
  const local=v=>[along(v[0],v[2]),v[1],toLocal(v[0],v[2])[1],side(v[0],v[2])]
  const outer=[
    [sill,[[(t,y,d,u)=>glazing.from-u],[(t,y,d,u)=>u-glazing.to]],'P20 飲食店の硝子の両脇'],
    ...[[doors,[[(t,y)=>y-cut[4]],[(t,y)=>cut[4]-y,t=>cut[2]-t],[(t,y)=>cut[4]-y,t=>t-cut[3]]],'P20 入口扉の欄間と脇壁']],
    ...(floors.length?[[floors,[[(t,y,d)=>d-29]],'P20 ピロティの手前の床']]:[])
  ]
  for(const [faces,keep,name] of outer){
    const g=recut(base,faces,keep,local)
    const m=new T.Mesh(g,light.material(0,base.material.uniforms.tex.value,undefined,false,true,56))
    ropeHouse(m.material);m.name=name;m.userData.group=56;add(m)
  }
  for(const f of backWall)index.array[f*3+1]=index.array[f*3+2]=index.array[f*3]
  index.needsUpdate=true
  // 飲食店の窓だけを、近景用・遠景用の両方の面番号で閉じる。同じ部品のほかの窓は残す。
  if(pane){const I=pane.index;for(const f of pane.faces)I.array[f*3+1]=I.array[f*3+2]=I.array[f*3];I.needsUpdate=true}
  const ink=printing()
  const rooms=builder(),store=builder(),words=builder(),storeWords=builder(),dine=builder(),clear=builder()
  buildRooms(rooms,words);buildStore(store,storeWords,mobile);buildTasca(dine,clear,mobile)
  const inner=add(rooms.mesh(interior(light,ink),'P20 館内の展示'))
  const front=add(store.mesh(interior(light,ink),'P20 売店と吊り綱'))
  const letters=add(words.mesh(lettering(light,ink),'P20 展示の文字'))
  const tags=add(storeWords.mesh(lettering(light,ink),'P20 売店の版面'))
  const cafe=add(dine.mesh(inner.material,'P20 ポルトガル料理の飲食店'))
  const panes=add(clear.mesh(letters.material,'P20 飲食店の硝子'))
  for(const m of [letters,tags,panes])m.renderOrder=3
  let done=false
  return {
    floor(x,z,eyeY){
      // 上空や2階テラスの視点には館内の床を適用しない。
      if(Number.isFinite(eyeY)&&(eyeY>3.4||eyeY<.6))return
      const [u,d]=toLocal(x,z)
      return level(u,d,(a,b)=>portugalFrontBlocked(...toWorld(a,b)))
    },
    update(camera){
      if(done)return
      const c=camera.position,[u,d]=toLocal(c.x,c.z)
      // 入口側か館内のときだけ展示室を描く。正面からは売店の奥で見えなくなる。
      // 飲食店は正面の硝子からしか見えず、店内からも展示室と売店は見えない。
      const seated=c.y<4.9&&(inside(tasca,u,d)||inside(hatch,u,d)&&d<facade(u)+.3)
      cafe.visible=panes.visible=seated||d>facade(u)-.4&&Math.hypot(u+10,d-31)<(mobile?95:160)
      const within=!seated&&c.y<5&&u>-15&&u<22&&d>3&&d<31
      const door=c.y<9&&(u-20)*.7085+(d-13.4)*.7057>-.3&&Math.hypot(u-20,d-13.4)<32
      inner.visible=letters.visible=within||door
      const far=Math.hypot(u,d-27)
      front.visible=!seated&&(within||c.y<14&&far<70)
      tags.visible=!seated&&(within||c.y<5&&far<16)
    },
    dispose(){
      if(done)return
      done=true
      // 頂点と材は共通の freeMeshes が解放する。ここでは専用の画像だけを一度解放。
      ink.dispose()
    }
  }
}
// pavilion-bays の窓の部品から、飲食店の硝子に当たる面を位置で選ぶ。
function glassFaces(meshes){
  const m=meshes.find(o=>o.name===bayName);if(!m)return
  const {index,attributes:{position:p,venue}}=m.geometry,faces=[]
  for(let f=0;f<index.count/3;f++)if([0,1,2].every(k=>{
    const j=index.array[f*3+k],[u,d]=toLocal(p.getX(j),p.getZ(j)),y=p.getY(j)+m.position.y
    return (!venue||venue.getX(j)===60)&&u>glazing.from-.03&&u<glazing.to+.03&&Math.abs(d-facade(u))<.12&&y>.1&&y<3.3
  }))faces.push(f)
  // 近景の枠18面と、遠くで使う元の硝子2面。
  if(faces.length!==20)throw Error('P20 の飲食店の窓の面が一致しません '+faces.length)
  return {index,faces}
}
// 壁の面を部屋の内側へ3cm寄せる。隣り合う部屋の壁が同じ面で重なり、ちらつくのを防ぐ。
function skin(room,a,c,extra=.04){
  const n=Math.hypot(c[0]-a[0],c[1]-a[1])||1,x=(c[0]-a[0])/n,z=(c[1]-a[1])/n,m=lerp(a,c,.5)
  const s=inside(room,m[0]-z*.06,m[1]+x*.06)?1:-1,e=[-z*s*.03,x*s*.03]
  return [[a[0]+e[0]-x*extra,a[1]+e[1]-z*extra],[c[0]+e[0]+x*extra,c[1]+e[1]+z*extra]]
}
function shellOf(b,room,look,height,{lintel=look,gate}={}){
  for(const wall of solidWalls(room)){
    const [a,c]=skin(room,...wall)
    b.quad([a[0],FLOOR,a[1]],[c[0],FLOOR,c[1]],[c[0],height,c[1]],[a[0],height,a[1]],look)
  }
  for(const [r,i,t,s,h] of openings)if(r===room){
    const a=room[i],c=room[(i+1)%room.length],[l,m]=skin(room,lerp(a,c,t),lerp(a,c,s),0)
    b.quad([l[0],h,l[1]],[m[0],h,m[1]],[m[0],height,m[1]],[l[0],height,l[1]],lintel)
    // 枠。壁の厚みを見せる小口。
    if(gate){
      const x=c[0]-a[0],z=c[1]-a[1],yaw=Math.atan2(z,x),n=Math.hypot(x,z)
      for(const e of [l,m])b.box(e[0],(h+FLOOR)/2,e[1],.05,h-FLOOR,.17,gate,yaw)
      b.box((l[0]+m[0])/2,h+.025,(l[1]+m[1])/2,n*(s-t)+.05,.05,.17,gate,yaw)
    }
  }
}
// 開いた両開き戸。hinge から見た向きは部屋の奥側へ90度。
function leaves(b,room,i,look){
  const set=doorSets.find(o=>o[0]===room&&o[1]===i)
  for(const {e,len,h,out,along} of doorLines(set)){
    b.box(e[0]+out[0]*(len/2+.05),(h+FLOOR)/2+.01,e[1]+out[1]*(len/2+.05),len,h-FLOOR-.04,.045,look,Math.atan2(out[1],out[0]))
    const g=len*.86+.05;for(const k of [-1,1])b.tube([[e[0]+out[0]*g+along[0]*.05*k,.82,e[1]+out[1]*g+along[1]*.05*k],[e[0]+out[0]*g+along[0]*.05*k,1.32,e[1]+out[1]*g+along[1]*.05*k]],.011,6,{c:0xb9bec4,z:look.z})
  }
}
function buildRooms(b,t){
  const night=0x1f2029,wall=z=>({c:night,z}),frame=z=>({c:0x2a2c33,z})
  // 受付から展示室1。平面図の前室1。
  shellOf(b,lobby,{c:0x50535e,z:Z.lobby},4.2,{gate:frame(Z.lobby)})
  b.flat(lobby,4.2,{c:0x24252a,z:Z.lobby},-1)
  b.flat(lobby,FLOOR,{c:0x7d8187,z:Z.lobby,k:K.concrete},1)
  leaves(b,lobby,3,{c:0x4c4e55,z:Z.lobby})
  weave(b)
  // 展示室1。
  shellOf(b,roomOne,wall(Z.one),5.12,{gate:frame(Z.one)})
  b.flat(roomOne,FLOOR,{c:0xffffff,z:Z.one,k:K.floorOne},1)
  b.flat(roomOne,5.12,{c:0x20222b,z:Z.one,k:K.soffit},-1)
  rig(b,roomOne,Z.one,4.55,[[2.4,6.4],[17.4,18.6]],11)
  contours(b)
  islands.forEach((o,i)=>stand(b,t,o,i))
  band(b)
  // 綱の通路。
  shellOf(b,passage,wall(Z.passage),4.15,{gate:frame(Z.passage)})
  b.flat(passage,FLOOR,{c:0x5c616a,z:Z.passage,k:K.concrete},1)
  b.flat(passage,4.15,{c:0x111217,z:Z.passage},-1)
  leaves(b,passage,0,{c:0x24262d,z:Z.passage})
  leaves(b,passage,3,{c:0x24262d,z:Z.passage})
  // 展示室2。映像は壁の下約3.9mまでと床全面。それより上は黒い帯。
  const high=3.92,screen={c:0xffffff,z:Z.two,k:K.wallTwo}
  for(const part of solidWalls(roomTwo)){
    const [a,c]=skin(roomTwo,...part)
    b.quad([a[0],FLOOR,a[1]],[c[0],FLOOR,c[1]],[c[0],high,c[1]],[a[0],high,a[1]],screen)
    b.quad([a[0],high,a[1]],[c[0],high,c[1]],[c[0],6.2,c[1]],[a[0],6.2,a[1]],wall(Z.two))
  }
  for(const [r,i,s,e,h] of openings)if(r===roomTwo){
    const [a,c]=skin(r,lerp(r[i],r[i+1],s),lerp(r[i],r[i+1],e),0),x=c[0]-a[0],z=c[1]-a[1],yaw=Math.atan2(z,x),n=Math.hypot(x,z)
    b.quad([a[0],h,a[1]],[c[0],h,c[1]],[c[0],high,c[1]],[a[0],high,a[1]],screen)
    b.quad([a[0],high,a[1]],[c[0],high,c[1]],[c[0],6.2,c[1]],[a[0],6.2,a[1]],wall(Z.two))
    for(const j of [a,c])b.box(j[0],(h+FLOOR)/2,j[1],.05,h-FLOOR,.17,frame(Z.two),yaw)
    b.box((a[0]+c[0])/2,h+.025,(a[1]+c[1])/2,n+.05,.05,.17,frame(Z.two),yaw)
  }
  b.flat(roomTwo,FLOOR,{c:0xffffff,z:Z.two,k:K.floorTwo},1)
  b.flat(roomTwo,6.2,{c:0x14161b,z:Z.two,k:K.soffit},-1)
  rig(b,roomTwo,Z.two,5.2,[[-12.6,5.8],[1.2,20.6]],16)
  mirrors(b)
  // 前室2。
  shellOf(b,lobbyTwo,wall(Z.exit),4.15,{gate:frame(Z.exit)})
  b.flat(lobbyTwo,FLOOR,{c:0x5c616a,z:Z.exit,k:K.concrete},1)
  b.flat(lobbyTwo,4.15,{c:0x111217,z:Z.exit},-1)
  leaves(b,lobbyTwo,0,{c:0x24262d,z:Z.exit})
  // 室内の綱。平面図の点の範囲に合わせる。床際まで届き、通り道は空ける。
  const r=chance(2025),px=(x,y)=>[1.45+(x-948)/24,(y-328)/24-.25]
  const fill=(poly,step,zone,low,top,keep=()=>true)=>{
    const us=poly.map(v=>v[0]),ds=poly.map(v=>v[1])
    for(let d=Math.min(...ds);d<=Math.max(...ds);d+=step)for(let u=Math.min(...us);u<=Math.max(...us);u+=step){
      const x=u+(r()-.5)*step*.6,y=d+(r()-.5)*step*.6
      if(inside(poly,x,y)&&keep(x,y))strand(b,r,x,y,low+r()*.3,top,zone)
    }
  }
  const two=[[[840,560],[873,560.5],[904,564],[901,592],[886,608],[876,596],[860,582]],[[944,588],[948,602],[943,662],[934,660],[920,644],[919,632],[934,612]],[[652,690],[675,679],[689,700],[668,742],[661,739],[656,722]]]
  for(const poly of two)fill(poly.map(v=>px(...v)),.2,Z.two,.09,5.1,(x,y)=>solidWalls(roomTwo).every(([a,c])=>gap(x,y,a,c)>.09))
  const lines=(room,zone,top,step,keep)=>{for(const [a,c] of solidWalls(room)){
    const n=Math.hypot(c[0]-a[0],c[1]-a[1]),x=-(c[1]-a[1])/n,z=(c[0]-a[0])/n
    for(let k=step*.5;k<n;k+=step)for(const s of [1,-1]){
      const m=lerp(a,c,k/n),o=.09+r()*.13,u=m[0]+x*o*s,d=m[1]+z*o*s
      if(inside(room,u,d)&&keep(u,d))strand(b,r,u,d,.08+r()*.5,top,zone)
    }
  }}
  lines(passage,Z.passage,4.1,.17,()=>true)
  lines(lobbyTwo,Z.exit,4.1,.2,()=>true)
  // 通路の頭上に下がる短い綱。
  for(const [room,zone] of [[passage,Z.passage],[lobbyTwo,Z.exit]])fill(room,.36,zone,2.35,4.1,(x,y)=>solidWalls(room).every(([a,c])=>gap(x,y,a,c)>.3))
  // 展示室2の壁の文字。写真の一場面から。壁の位置は推定。
  const [x0,y0,x1,y1]=rect('feed'),u=-13.29
  t.quad([u,1.72,13.8],[u,1.72,9.2],[u,2.975,9.2],[u,2.975,13.8],{c:0xffffff,k:K.glow,z:Z.two},[x0,y0,x1,y0,x1,y1,x0,y1])
}
function strand(b,r,u,d,low,top,zone,size){
  const v=.55+r()*.24,a=Math.round(v*243),e=Math.round(v*250),f=Math.round(v*255),R=size||[.017,.022,.03,.041][Math.floor(r()*r()*4)]
  const w=(top-low)*.012,q=r()*6.3
  b.tube([[u,top,d],[u+Math.sin(q)*w,top-(top-low)*.36,d+Math.cos(q)*w],[u-Math.cos(q)*w,top-(top-low)*.72,d+Math.sin(q)*w],[u,low,d]],R,5,{c:a<<16|e<<8|f,z:zone,k:K.rope},1)
}
// 天井の骨組みと機器。型番は投影機の台数資料のみで、形は写真の見え方に合わせた簡略。
function rig(b,room,z,y,[[u0,d0],[u1,d1]],lamps){
  const dark={c:0x343741,z},steel={c:0x4a4e5a,z}
  const span=(a,c,w,h,look)=>{
    const n=Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/.4);let from=null
    for(let i=0;i<=n+1;i++){
      const p=lerp(a,c,Math.min(1,i/n)),ok=i<=n&&inside(room,...p)
      if(ok&&!from)from=p
      if(!ok&&from){
        const e=lerp(a,c,Math.max(0,(i-1)/n)),l=Math.hypot(e[0]-from[0],e[1]-from[1])
        if(l>.5)b.box((e[0]+from[0])/2,look.y||y,(e[1]+from[1])/2,l,h,w,look,Math.atan2(c[1]-a[1],c[0]-a[0]))
        from=null
      }
    }
  }
  for(let u=u0+1;u<u1;u+=3)span([u,d0-1.5],[u,d1+1.5],.16,.3,{...dark,y:y+.32})
  for(let d=d0+.6;d<d1;d+=2.4)span([u0-1.5,d],[u1+1.5,d],.045,.045,steel)
  for(let u=u0+2.2;u<u1;u+=3.7)span([u,d0-1.5],[u,d1+1.5],.045,.045,{...steel,y:y-.08})
  span([u0-1.5,(d0+d1)/2+.5],[u1+1.5,(d0+d1)/2-.6],.3,.06,{...dark,y:y+.12})
  const mu=(u0+u1)/2,md=(d0+d1)/2,ru=(u1-u0)/2*.72,rd=(d1-d0)/2*.72
  for(let i=0;i<lamps;i++){
    const a=i*2*Math.PI/lamps+.17,u=mu+Math.cos(a)*ru,d=md+Math.sin(a)*rd
    if(!inside(room,u,d))continue
    if(z===Z.two){
      // Barco の事例に記載のある16台。壁と床へ向く白い筐体。
      b.box(u,y-.34,d,.5,.2,.55,{c:0x8f949c,z},a+Math.PI/2)
      b.box(u,y-.14,d,.06,.22,.06,steel)
      b.dome(u+Math.cos(a)*.31,y-.35,d+Math.sin(a)*.31,.045,{c:0xbfeaf5,z,k:K.glow,a:.5},6,10,1,true)
    }else{
      b.tube([[u,y-.02,d],[u,y-.16,d]],.012,5,steel)
      b.tube([[u,y-.14,d],[u-Math.cos(a)*.13,y-.32,d-Math.sin(a)*.13]],.05,8,dark)
      b.dome(u-Math.cos(a)*.135,y-.325,d-Math.sin(a)*.135,.036,{c:i%3?0x8a78ff:0xdcd6ff,z,k:K.glow,a:.75},5,9,1,true)
    }
  }
  if(z===Z.one)for(const [u,d] of [[6.2,9.4],[10.4,8.2],[9.8,14.8],[13.6,12.8]])b.box(u,y-.2,d,.36,.14,.3,{c:0x9da0a8,z},u)
}
// 五段の台。どの段も同じ端から始まり、下の段ほど尾の先まで延びる。
function stand(b,t,o,i){
  const z=Z.one,shell={c:0xcfcbe0,z},groove={c:0x35324d,z},step=.186
  const foot=outline(o,0,.075)
  b.skirt(foot,FLOOR,.1,{c:0xf2f3ff,z,k:K.glow,a:.55})
  let ring
  for(let k=0;k<5;k++){
    const from=o.top*k/5,y=.085+k*step,list=outline(o,from,k*.007)
    b.skirt(list,y,y+step-.024,shell);b.skirt(outline(o,from,k*.007+.022),y+step-.026,y+step+.002,groove)
    // 交流史の台は二段分の深さがあり、くぼみを横切る下段の天面を抜く。
    const open=i===3&&k>2?[outline(o,.42,.17,.97)]:[]
    b.flat(list,y,groove,-1,k===4?open:[])
    if(k<4)b.flat(list,y+step-.024,shell,1,k===3?open:[])
    ring=[list,y+step-.024]
  }
  const [edge,y]=ring,cut=(from,trim,to=1)=>outline(o,from,trim,to)
  const pan=(hole,depth,look,rim)=>{
    // 天面は同じ点数の輪郭どうしを結び、くぼみの内壁と底を別に張る。
    for(let j=0;j<edge.length;j++){
      const n=(j+1)%edge.length,[a,c]=[edge[j],edge[n]],[e,f]=[hole[j],hole[n]]
      b.quad([a[0],y,a[1]],[e[0],y,e[1]],[f[0],y,f[1]],[c[0],y,c[1]],shell)
    }
    b.skirt(hole,y-depth,y,rim);b.flat(hole,y-depth,look,1)
  }
  const arc=(key,line,k0,k1,size,low=0)=>{
    // 台の縁に沿う刻字。版面を短い区間に割り、曲線へ沿わせる。
    const [x0,v0,x1,v1]=rect(key),n=26,p=spline(line,n)
    let run=[0];for(let j=1;j<=n;j++)run.push(run[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]))
    for(let j=0;j<n;j++){
      const a=p[j],c=p[j+1],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/l*size,nz=(c[0]-a[0])/l*size
      const s=x0+(x1-x0)*(k0+(k1-k0)*run[j]/run[n]),e=x0+(x1-x0)*(k0+(k1-k0)*run[j+1]/run[n])
      t.quad([a[0]+nx,y+.004+low,a[1]+nz],[c[0]+nx,y+.004+low,c[1]+nz],[c[0],y+.004+low,c[1]],[a[0],y+.004+low,a[1]],{c:0xffffff,z},[s,v0,e,v0,e,v1,s,v1])
    }
  }
  if(i===0||i===1){
    const deep=i===0,hole=cut(deep?.42:.62,deep?.17:.2,deep?.84:.97)
    pan(hole,.022,{c:0xffffff,z,k:deep?K.deep:K.sea},{c:0x23233a,z})
    // 画面の uv を台の背骨の向きへ合わせる。
    fit(b,hole,o,deep)
    if(deep){
      // 目盛は画面の曲がりに沿わせ、台の外へ出さない。輪郭の前半が左、後半が右の縁。
      const [x0,v0,x1,v1]=rect('gauge'),V=j=>v1+(v0-v1)*j/22,q=([u,d])=>[u,y-.012,d]
      for(let j=0;j<22;j++)t.quad(q(hole[j]),q(hole[53-j]),q(hole[52-j]),q(hole[j+1]),{c:0xffffff,z,k:K.glow},[x0,V(j),x1,V(j),x1,V(j+1),x0,V(j+1)])
      // 画面の手前に、読む人から見て左から右へ三行。写真で切れている語はそこで止める。
      for(const [key,trim,size,k1] of [['techPt',.262,.034,.9],['techEn',.2,.043,.82],['techJa',.128,.056,1]])arc(key,outline(o,.6,trim).slice(19,35),0,k1,size)
    }
  }else if(i===2){
    b.flat(edge,y,{c:0x141a92,z,k:K.glow,a:.12},1)
    // 透明板の文字は四枚を少しずつ重ねて厚みを見せる。
    const [x0,v0,x1,v1]=rect('words'),c=[7.42,16.83],a=Math.PI+.12,W=2.3,H=1.32,k=Math.cos(a),s=Math.sin(a)
    const g=(p,q,h)=>[c[0]+p*W/2*k-q*H/2*s,y+h,c[1]+p*W/2*s+q*H/2*k]
    for(let j=0;j<4;j++)t.quad(g(-1,1,.004+j*.007),g(1,1,.004+j*.007),g(1,-1,.004+j*.007),g(-1,-1,.004+j*.007),{c:j<3?0x3aa8f0:0xffffff,z,k:K.glow,a:j<3?.42:1},[x0,v0,x1,v0,x1,v1,x0,v1])
  }else if(i===3){
    const hole=cut(.42,.17,.97)
    pan(hole,.3,{c:0x4a2c18,z,k:K.gold},{c:0xc79a62,z,k:K.gold,a:.6})
    b.skirt(cut(.415,.155,.975),y-.03,y-.012,{c:0xf4f6ff,z,k:K.glow,a:.62})
    // 側面の細い灯り。写真では上から二段目に点線状に並ぶ。
    const line=outline(o,.5,.0);for(let j=3;j<22;j++)if(j%3)for(const base of [0,31]){
      const a=line[base+j],c=line[base+j+1];if(!a||!c)continue
      const l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>.4||l<.02)continue
      b.box((a[0]+c[0])/2,y-.2,(a[1]+c[1])/2,l*.96,.016,.03,{c:0xffe9c4,z,k:K.glow,a:.5},Math.atan2(c[1]-a[1],c[0]-a[0]))
    }
    clouds(b,o,y)
  }else{
    b.flat(edge,y,shell,1)
    const u=11.62,d=9.92,R=.4
    b.dome(u,y-.02,d,R+.045,{c:0x0c0d16,z},3,40,.09)
    b.dome(u,y-.01,d,R,{c:0xffffff,z,k:K.globe},22,56,.94)
    const ring=(r,a0,a1)=>Array.from({length:12},(_,j)=>{const a=a0+(a1-a0)*j/11;return [u+Math.cos(a)*r,d+Math.sin(a)*r]})
    // 部屋の中央側に立つ人から読める向き。
    arc('cantino',ring(.47,1.86,-.34),0,.98,.05)
    arc('cantinoEn',ring(.515,-.5,-1.62),0,.56,.036)
    arc('cantinoPt',ring(.47,-.62,-1.5),0,.46,.03)
  }
}
function frameOf(hole,o){
  const s=spline(o.spine,40),x=s[38][0]-s[26][0],z=s[38][1]-s[26][1],l=Math.hypot(x,z),dir=[x/l,z/l]
  let a=[Infinity,-Infinity],c=[Infinity,-Infinity]
  for(const p of hole){const e=p[0]*dir[0]+p[1]*dir[1],f=-p[0]*dir[1]+p[1]*dir[0];a=[Math.min(a[0],e),Math.max(a[1],e)];c=[Math.min(c[0],f),Math.max(c[1],f)]}
  const m=(a[0]+a[1])/2,n=(c[0]+c[1])/2
  return [[m*dir[0]-n*dir[1],m*dir[1]+n*dir[0]],dir,[(a[1]-a[0])/2,(c[1]-c[0])/2]]
}
function fit(b,hole,o,deep){
  const [c,x,s]=frameOf(hole,o),n=hole.length,o0=b.count-n
  for(let j=0;j<n;j++){
    const p=hole[j],a=((p[0]-c[0])*x[0]+(p[1]-c[1])*x[1])/s[0],e=(-(p[0]-c[0])*x[1]+(p[1]-c[1])*x[0])/s[1]
    b.setUV(o0+j,deep?[.5+e*.5,.5-a*.5]:[a*1.05+1.7,e*.62+1.1])
  }
}
// 金雲を模した重なり。人物や南蛮船の絵柄は描かない。
function clouds(b,o,y){
  const s=spline(o.spine.map((p,i)=>[...p,o.width[i]]),60)
  const puff=(at,off,r,squash,h,look,n)=>{
    const p=s[at],q=s[Math.min(60,at+2)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,x=(q[0]-p[0])/l,z=(q[1]-p[1])/l
    const list=Array.from({length:n*7},(_,i)=>{
      const a=i*2*Math.PI/(n*7),m=1+.13*Math.abs(Math.sin(a*n/2)),e=Math.cos(a)*r*squash*m,f=Math.sin(a)*r*m+off
      return [p[0]+x*e-z*f,p[1]+z*e+x*f]
    })
    b.slab(list,h,h+.012,{c:0x8a5320,z:Z.one,k:K.gold},true,look)
  }
  const gold={c:0xe0a53c,z:Z.one,k:K.gold,a:1},pale={c:0xf0c56c,z:Z.one,k:K.gold,a:1},red={c:0xc56a2c,z:Z.one,k:K.gold,a:.5}
  puff(56,0,.36,.6,y-.27,gold,9);puff(50,.2,.24,1.1,y-.22,red,7);puff(47,-.2,.25,1.2,y-.2,gold,8)
  puff(39,.05,.33,.7,y-.17,pale,9);puff(33,-.17,.21,1.1,y-.13,gold,7);puff(30,.18,.18,1,y-.16,red,6)
  // 写真で白く光る二つの画面。
  for(const [at,r] of [[52,.21],[36,.15]]){
    const p=s[at];b.flat(Array.from({length:24},(_,i)=>{const a=i*Math.PI/12;return [p[0]+Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6*r*1.3,p[1]+Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6*r*.8]}),y-(at>40?.15:.1),{c:0xf4e6b8,z:Z.one,k:K.glow,a:.42},1)
  }
}
// 床の等高線。五つの台からの距離をならした高さの線を、幅6cmの帯として床へ載せる。
function contours(b){
  const legs=islands.flatMap(o=>{const s=spline(o.spine.map((p,i)=>[...p,o.width[i]]),6);return s.slice(1).map((q,i)=>[s[i],q])})
  const field=(u,d)=>{
    let near=9,soft=0
    for(const [p,q] of legs){
      const x=q[0]-p[0],z=q[1]-p[1],t=Math.max(0,Math.min(1,((u-p[0])*x+(d-p[1])*z)/(x*x+z*z))),r=Math.hypot(u-p[0]-x*t,d-p[1]-z*t)-p[2]-(q[2]-p[2])*t
      near=Math.min(near,r);soft+=Math.exp(-1.25*r)
    }
    // 台のすぐ外では輪郭に沿わせ、離れるほど五つの距離を溶け合わせる。
    const free=Math.max(0,Math.min(1,(near-.35)/1.1)),far=-Math.log(soft)/1.25+.34*Math.sin(u*.62+.5)*Math.sin(d*.7)+.3
    return near<.1?NaN:near+(far-near)*free*free*(3-2*free)
  }
  const step=.16,u0=1.6,d0=5,nx=108,nz=92,v=[],ink={c:0x0b0a18,z:Z.one,k:K.glow,a:.42}
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)v.push(field(u0+i*step,d0+j*step))
  const gap=.43
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const o=j*(nx+1)+i,q=[v[o],v[o+1],v[o+nx+2],v[o+nx+1]];if(q.some(n=>!Number.isFinite(n)))continue
    const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([x,z])=>[u0+x*step,d0+z*step])
    if(!inside(roomOne,c[0][0]+step/2,c[0][1]+step/2))continue
    for(let h=Math.max(1,Math.ceil(Math.min(...q)/gap))*gap;h<=Math.max(...q);h+=gap){
      const cut=[];for(let k=0;k<4;k++){const a=q[k],e=q[(k+1)%4];if((a<h)!==(e<h))cut.push(lerp(c[k],c[(k+1)%4],(h-a)/(e-a)))}
      for(let k=0;k+1<cut.length;k+=2){
        const [a,e]=[cut[k],cut[k+1]],l=Math.hypot(e[0]-a[0],e[1]-a[1]);if(l<.004)continue
        const x=(e[0]-a[0])/l,z=(e[1]-a[1])/l,w=.03,s=.008,y=FLOOR+.005
        b.quad([a[0]-x*s-z*w,y,a[1]-z*s+x*w],[e[0]+x*s-z*w,y,e[1]+z*s+x*w],[e[0]+x*s+z*w,y,e[1]+z*s-x*w],[a[0]-x*s+z*w,y,a[1]-z*s-x*w],ink)
      }
    }
  }
}
// 天井下を一周する映像帯。台の上で約2mまで下がり、その間で高くなる。
function band(b){
  const n=260,line=spline(ribbon,n,true),z=Z.one,heads=islands.map(o=>spline(o.spine,20)[15])
  let area=0;line.forEach((p,i)=>{const q=line[(i+1)%n];area+=p[0]*q[1]-q[0]*p[1]})
  const s=area>0?1:-1,rows=[]
  let run=0
  for(let i=0;i<=n;i++){
    const p=line[i%n],a=line[(i-2+n)%n],c=line[(i+2)%n],l=Math.hypot(c[0]-a[0],c[1]-a[1]),nx=-(c[1]-a[1])/l*s,nz=(c[0]-a[0])/l*s
    if(i)run+=Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1])
    const pull=heads.map(h=>(p[0]-h[0])**2+(p[1]-h[1])**2),near=Math.max(...pull.map(v=>Math.exp(-v/2.1)))
    const dip=Math.min(1,Math.sqrt(pull.reduce((m,v)=>m+Math.exp(-v/2.9)**2,0))),low=3.36-1.5*dip+.07*Math.sin(run*.7),tall=1.22+.12*Math.sin(run*.43+1)
    rows.push({p,nx,nz,low,tall,run,near})
  }
  // 谷が尖らないよう、高さを前後約1.4mでならす。
  for(let k=0;k<3;k++){const low=rows.map(r=>r.low);for(let i=0;i<n;i++){let m=0;for(let j=-6;j<=6;j++)m+=low[(i+j+n)%n];rows[i].low=m/13}rows[n].low=rows[0].low}
  rows[n].tall=rows[0].tall;rows[n].near=rows[0].near
  const at=(r,t,o)=>{const lean=.17*(t-.5);return [r.p[0]+r.nx*(o-lean),r.low+r.tall*t,r.p[1]+r.nz*(o-lean)]}
  const strip=(o,kind)=>{
    const m=8,first=b.count,sign=o>0?1:-1
    for(const r of rows)for(let k=0;k<=m;k++)b.vert(at(r,k/m,o),[r.nx*sign,.12*sign,r.nz*sign],{c:0xffffff,z,k:kind,a:r.near},r.run,k/m)
    for(let i=0;i<n;i++)for(let k=0;k<m;k++){const a=first+i*(m+1)+k,e=a+m+1;b.index.push(a,e,e+1,a,e+1,a+1)}
  }
  strip(.045,K.ribbonIn);strip(-.045,K.ribbonOut)
  // 厚みのある縁。下から見上げたときに明るい線として見える。
  for(const t of [0,1])for(let i=0;i<n;i++){
    const r=rows[i],q=rows[i+1];b.quad(at(r,t,-.05),at(q,t,-.05),at(q,t,.05),at(r,t,.05),{c:t?0x5a5590:0xc4bdf0,z,k:K.glow,a:t?.2:.24})
  }
  for(let i=0;i<n;i+=20){const p=at(rows[i],1,0);b.tube([p,[p[0],5.05,p[2]]],.005,4,{c:0x20222b,z},0,false)}
}
// 天井の鏡。輪郭と配置は写真の見え方からの推定。
function mirrors(b){
  const list=[[-10.7,7.6,1.5,.8,.4],[-7.3,6.9,1.25,.72,-.2],[-3.6,7.6,1.3,.62,.5],[-1.2,10.3,1.0,.62,1.2],[-4.7,10.4,1.6,.75,-.35],[-9.1,10.6,1.2,.8,.9],[-11.4,12.9,1.1,.7,1.5],[-7.0,13.6,1.55,.85,.2],[-2.4,13.7,1.35,.7,-.6],[-9.3,16.6,1.35,.72,-.3],[-5.2,17.1,1.5,.78,.35],[-1.3,17.0,1.1,.68,1.1],[-6.9,19.4,1.05,.55,0]]
  list.forEach(([u,d,r,f,a],i)=>{
    const c=Math.cos(a),s=Math.sin(a),y=4.16+(i%3)*.09
    const edge=Array.from({length:44},(_,j)=>{
      const t=j*Math.PI/22,m=r*(1+.13*Math.sin(2*t+i)+.07*Math.sin(3*t+i*2)),x=Math.cos(t)*m,z=Math.sin(t)*m*f
      return [u+x*c-z*s,d+x*s+z*c]
    })
    b.flat(edge,y,{c:0xffffff,z:Z.two,k:K.mirror},-1);b.skirt(edge,y,y+.045,{c:0x30343c,z:Z.two});b.flat(edge,y+.045,{c:0x1b1d22,z:Z.two},1)
    for(const k of [0,15,29])b.tube([[edge[k][0]*.8+u*.2,y+.04,edge[k][1]*.8+d*.2],[edge[k][0]*.8+u*.2,5.2,edge[k][1]*.8+d*.2]],.005,4,{c:0x2a2d34,z:Z.two},0,false)
  })
}
// 受付の左壁にある織物の作品。写真の位置関係から、毛足の異なる塊と房に分ける。
function weave(b){
  const a=lobby[3],c=lobby[2],n=Math.hypot(c[0]-a[0],c[1]-a[1]),x=[(c[0]-a[0])/n,(c[1]-a[1])/n],out=[x[1],-x[0]],z=Z.lobby,r=chance(61)
  // 写真の横210–705・縦696–1362を、幅約2.2m・高さ約2.75mに割り当てる。縮尺は推定。
  const spot=(h,v)=>[(705-h)/495*2.2+.55,3.12-(v-696)/666*2.75]
  const put=([s,y],o)=>[a[0]+x[0]*s+out[0]*o,y,a[1]+x[1]*s+out[1]*o]
  const yarn=(col,k=K.yarn)=>({c:col,z,k})
  const olive=0x8f8a2e,moss=0x77802f,blue=0x8fa9c4,cream=0xe6e1d5,leaf=0x7fa253,red=0xb3122a
  const pad=(h,v,w,t,thick,col)=>{
    const [s,y]=spot(h,v),R=12,o=b.count
    const at=(i,j)=>{const e=j*Math.PI/14,f=Math.sin(e),m=1+.07*Math.sin(i*5*Math.PI/R+h)+.05*Math.sin(i*4*Math.PI/R+v);return [s+Math.cos(i*Math.PI/R)*w*f*m,y+Math.sin(i*Math.PI/R)*t*f*m,Math.cos(e)*thick+.015]}
    for(let j=0;j<=7;j++)for(let i=0;i<=R*2;i++){
      const p=at(i,j),l=p[2]/thick,q=[(p[0]-s)/w,(p[1]-y)/t]
      b.vert(put([p[0],p[1]],p[2]),[x[0]*q[0]*.8+out[0]*l,q[1]*.8,x[1]*q[0]*.8+out[1]*l],yarn(col),i/R,j/7)
    }
    for(let j=0;j<7;j++)for(let i=0;i<R*2;i++){const p=o+j*(R*2+1)+i,q=p+R*2+1;b.index.push(p,q,q+1,p,q+1,p+1)}
  }
  const tassel=(h,v,w,l,col,count=54)=>{
    const [s,y]=spot(h,v)
    for(let i=0;i<count;i++){
      const f=(i+.5)/count*2-1,g=r()*2-1,e=l*(.78+r()*.24)*(1-.22*f*f),d=.1+.09*Math.sqrt(1-f*f)*(1+.3*g),tone=.78+r()*.4
      const col2=[16,8,0].reduce((m,k)=>m|Math.min(255,Math.round((col>>k&255)*tone))<<k,0)
      b.tube([put([s+f*w*.35,y],.06),put([s+f*w*.82,y-e*.3],d+.045),put([s+f*w,y-e*.68],d),put([s+f*w*(.98+g*.06),y-e],d*.6)],.0095,3,yarn(col2),0,false)
    }
  }
  const pompon=(h,v,w)=>{
    const [s,y]=spot(h,v),p=put([s,y],.13);b.dome(p[0],p[1],p[2],w,yarn(red),8,14,1,true)
    for(let i=0;i<9;i++){const e=i*2.4,q=w*Math.sqrt((i+.5)/9),f=put([s+Math.cos(e)*q*.9,y+Math.sin(e)*q*.9],.13+Math.sqrt(Math.max(.01,w*w-q*q*.81)));b.dome(f[0],f[1],f[2],.013,yarn(cream),3,6,1,true)}
  }
  for(const [h,v,w,t] of [[430,800,.3,.27],[600,920,.24,.32],[650,950,.2,.25],[430,1150,.22,.3],[540,1090,.25,.2]])pad(h,v,w,t,.05,blue)
  for(const [h,v,w,t] of [[300,930,.31,.27],[356,850,.21,.21],[468,962,.26,.15],[622,1000,.18,.2],[680,940,.13,.22],[570,870,.2,.16],[250,1050,.2,.16]])pad(h,v,w,t,.085,olive)
  for(const [h,v,w,t] of [[450,915,.27,.18],[588,985,.17,.21],[660,900,.13,.15]])pad(h,v,w,t,.1,cream)
  for(const [h,v,w,t] of [[528,765,.18,.15],[310,1040,.2,.1],[492,1000,.13,.13],[486,1096,.14,.13],[430,1180,.11,.17],[520,1160,.13,.12],[655,1108,.1,.13]])pad(h,v,w,t,.09,leaf)
  for(const [h,v,w,l] of [[458,765,.17,.34],[525,810,.17,.3],[402,1000,.24,.42],[300,1075,.32,.62],[545,940,.17,.36],[620,850,.15,.32],[500,1150,.22,.38],[640,1030,.17,.32],[602,1090,.16,.32],[672,1060,.12,.3]])tassel(h,v,w,l,h%4?olive:moss)
  for(const [h,v,w,l,k] of [[395,1215,.13,.24,3],[532,1010,.09,.2,3],[590,1110,.1,.22,3],[480,735,.09,.2,2],[668,1070,.06,.2,2]])for(let i=0;i<k;i++)tassel(h,v+i*46,w*(1-.12*i),l,cream,22)
  for(const [h,v,w] of [[405,752,.12],[240,990,.15],[470,1008,.09],[560,1040,.08],[584,832,.085],[655,852,.08],[699,970,.07],[614,1048,.08],[660,1042,.07],[497,770,.07]])pompon(h,v,w)
  for(const [h,v] of [[350,850],[300,905],[262,930],[330,940],[352,950],[640,985]]){const q=put(spot(h,v),.13);b.dome(q[0],q[1],q[2],.055,yarn(cream),5,9,.9,true)}
}
function buildStore(b,t,mobile){
  const z=Z.shop,plaster={c:0xaeb4ba,z},dim={c:0x5a5f67,z},pipe={c:0xe4e6e6,z},ash={c:0xdcc29c,z,k:K.wood}
  const high=4.46,walls=solidWalls(shop)
  walls.forEach(([a,c])=>{
    // 階段の登り口は壁を張らず、立入りできない階段として見せる。
    if(Math.abs(a[0]+6.104)<.02&&Math.abs(c[0]+6.104)<.02)return
    const mid=[(a[0]+c[0])/2,(a[1]+c[1])/2]
    // 既存の曲面壁と重なる部分は張らない。
    if(mid[0]>2.7&&mid[1]>22.4||mid[1]>27.7&&mid[0]<-1)return
    const cool=mid[0]<-2.6&&mid[1]>22.4+(mid[0]+13)*.3
    b.quad([a[0],FLOOR,a[1]],[c[0],FLOOR,c[1]],[c[0],high,c[1]],[a[0],high,a[1]],cool?dim:plaster)
  })
  const [,,s,e,h]=openings.find(o=>o[0]===shop),l=lerp(shop[0],shop[1],s),m=lerp(shop[0],shop[1],e)
  b.quad([l[0],h,l[1]],[m[0],h,m[1]],[m[0],high,m[1]],[l[0],high,l[1]],plaster)
  leaves(b,shop,0,{c:0x3b3e45,z})
  // 床。奥から d=29 まで。手前は既設の床を残す。
  const cut=shop.slice(0,18).concat([[3.24,29],[-1.26,29]],shop.slice(22))
  b.flat(cut,FLOOR,{c:0xffffff,z,k:K.porch},1)
  // 吹き抜けの既存天井より奥を閉じ、綱を吊る格子を手前まで渡す。
  const ceil=shop.slice(0,10).concat([[2.78,19.5],[-.72,22.18],[-2.49,22.7],[-2.49,27.8]],shop.slice(25))
  b.flat(ceil.filter(([u])=>u<2.5),high,{c:0x2b2e34,z},-1)
  const net=shop.slice(0,19).concat(shop.slice(21));b.flat(net,4.08,{c:0xc4c8cc,z,k:K.mesh},-1)
  for(let d=20;d<30;d+=1.5)for(const [u0,u1] of [[-13,-6.4],[-6.4,-.4],[-.4,3]]){const mid=(u0+u1)/2;if(inside(shop,u0+.6,d)&&inside(shop,u1-.6,d))b.box(mid,4.16,d,u1-u0,.09,.05,{c:0xd3d6d8,z})}
  stairs(b,z)
  // 綱。壁際は低く、通り道の上は約2.3–3.1mで切り揃わない。
  const r=chance(9972),step=mobile?.34:.27
  const near=(x,y)=>Math.min(...walls.map(([a,c])=>gap(x,y,a,c)))
  for(let d=19;d<30;d+=step)for(let u=-13;u<3.6;u+=step){
    const x=u+(r()-.5)*step*.8,y=d+(r()-.5)*step*.8,k=r(),j=r()
    if(!inside(shop,x,y)||k>.93)continue
    const g=near(x,y);if(g<.07)continue
    if(gap(x,y,wallShelf[0],wallShelf[1])<.42||gap(x,y,roundShelf[0],[2.4,25.4])<.4)continue
    const right=x<-3&&y>22+(x+13)*.42,low=g<.24&&right?.25+j*1.6:Math.min(3.35,2.28+j*.75+(g>.9?.2:0))
    strand(b,r,x,y,low,4.06,z)
    // 綱に混じる細い棒状の灯り。
    if(k<.035)b.tube([[x+.09,3.5,y],[x+.09,3.06,y]],.011,6,{c:0xfff3dc,z,k:K.glow,a:.75},0)
  }
  shelf(b,t,wallShelf,{z,bays:5,depth:.36,side:1,seed:31,drawers:true})
  shelf(b,t,roundShelf,{z,bays:1,depth:.34,side:1,seed:77})
  goods(b,t,z,ash,pipe)
}
function stairs(b,z){
  const look={c:0x8b9198,z},rail={c:0xd9dcde,z},a=[-6.1,21.786],n=11
  for(let i=0;i<n;i++){const u=a[0]+.15+i*.29,y=.17*(i+1);b.box(u,y/2+.02,22.4+(i>6?-(i-6)*.066:0),.3,y,1.18,look)}
  b.quad([-2.9,FLOOR,21.6],[-2.9,FLOOR,23],[-2.9,4.46,23],[-2.9,4.46,21.6],{c:0x3a3e45,z})
  // 登り口の仕切り。会期写真で階段の手前に置かれている。
  for(const d of [22.34,23.2]){b.tube([[-6.2,FLOOR,d],[-6.2,.95,d]],.022,8,rail,0);b.tube([[-6.2,FLOOR,d],[-6.2,.06,d]],.16,16,rail)}
  b.box(-6.2,.9,22.77,.006,.05,.84,{c:0x25272c,z})
}
// 白い管の支柱、ナラ系の棚板、棚裏の灯り。
function shelf(b,t,[p,q],{z,bays,depth,seed,drawers}){
  const n=Math.hypot(q[0]-p[0],q[1]-p[1]),x=[(q[0]-p[0])/n,(q[1]-p[1])/n],yaw=Math.atan2(x[1],x[0]),r=chance(seed)
  const face=inside(shop,p[0]+(q[0]-p[0])/2-x[1]*.7,p[1]+(q[1]-p[1])/2+x[0]*.7)?1:-1,o=[-x[1]*face,x[0]*face]
  const at=(s,k)=>[p[0]+x[0]*s+o[0]*k,p[1]+x[1]*s+o[1]*k],pipe={c:0xe6e8e8,z},ash={c:0xdec7a4,z,k:K.wood}
  const rows=[.47,.98,1.45,1.92,2.4,2.88]
  for(let i=0;i<=bays;i++)for(const k of [-depth/2,depth/2]){const c=at(n*i/bays,k);b.tube([[c[0],FLOOR,c[1]],[c[0],3.2,c[1]]],.017,8,pipe,0)}
  rows.forEach((y,j)=>{
    const c=at(n/2,0),g=at(n/2,-depth/2+.02);b.box(c[0],y,c[1],n,.028,depth,ash,yaw)
    b.box(g[0],y+.06,g[1],n-.06,.018,.014,{c:0xffdf9f,z,k:K.glow,a:.55},yaw)
    if(j<5)for(let s=.2;s<n-.15;s+=.24+r()*.2){
      const kind=r(),m=at(s,.02+r()*.05),h=y+.014
      if(kind<.24){const w=.12+r()*.05,H=.045+Math.floor(r()*6)*.02;b.box(m[0],h+H/2,m[1],w,H,.2,{c:r()<.6?0x25272c:0xa8582a,z},yaw)}
      else if(kind<.42){b.box(m[0],h+.09,m[1],.16,.17,.02,{c:0x1f2024,z},yaw);const f=at(s,.045);b.box(f[0],h+.09,f[1],.115,.115,.008,{c:0xf0ece2,z},yaw)}
      else if(kind<.6)b.box(m[0],h+.045,m[1],.2,.09,.11,{c:[0x5d7a55,0x46525c,0xc9b48e][Math.floor(r()*3)],z},yaw)
      else if(kind<.74){// 黒い燕の置物。写真左手前の棚。
        const c=0x141518;b.box(m[0],h+.025,m[1],.14,.03,.035,{c,z},yaw+.4);b.box(m[0],h+.035,m[1],.05,.012,.2,{c,z},yaw+.55)
      }else if(kind<.86)b.box(m[0],h+.05,m[1],.22,.1,.17,{c:[0xdccfb4,0xc79c62,0xe9e4d8][Math.floor(r()*3)],z},yaw)
    }
  })
  if(drawers){
    const c=at(n/2,.03);b.box(c[0],.24,c[1],n-.04,.41,depth-.02,ash,yaw)
    for(let i=1;i<bays*2;i++){const g=at(n*i/bays/2,depth/2+.022);b.box(g[0],.24,g[1],.006,.38,.004,{c:0x6e5a40,z},yaw)}
    const g=at(n/2,depth/2+.022);b.box(g[0],.25,g[1],n-.05,.005,.004,{c:0x6e5a40,z},yaw)
  }
}
function goods(b,t,z,ash,pipe){
  const r=chance(450),panel=(k,c,yaw,w,h,y,tilt,look)=>{
    const [x0,v0,x1,v1]=rect(k),s=Math.cos(yaw),n=Math.sin(yaw),lean=h*tilt
    const a=[c[0]-s*w/2,c[1]-n*w/2],e=[c[0]+s*w/2,c[1]+n*w/2]
    t.quad([a[0],y,a[1]],[e[0],y,e[1]],[e[0]+n*lean,y+h,e[1]-s*lean],[a[0]+n*lean,y+h,a[1]-s*lean],look,[x0,v0,x1,v0,x1,v1,x0,v1])
  }
  // 既設の窓口の背面を閉じ、段のある商品台を裏側まで続ける。既設の帯とは重ねない。
  const front=tableFront,back=tableBack,grow=tableGrow
  b.slab([...back,...front.slice().reverse()],1.092,1.133,ash,false)
  for(const [y,k] of [[.42,1.2],[.714,1.1]])b.slab([...grow(back,k),...front.slice().reverse()],y,y+.03,ash,false)
  b.slab([...grow(back,.72),...front.slice().reverse().map(([u,d])=>[u*.8-.06,25.1+(d-25.1)*.8])],FLOOR,1.09,{c:0xe9dfcd,z},false)
  b.skirt([...grow(back,1.16),...front.slice().reverse()],FLOOR,.42,ash,false)
  back.forEach((p,i)=>{
    const q=back[(i+1)%back.length];if(i===back.length-1)return
    const c=[(p[0]+q[0])/2,(p[1]+q[1])/2],yaw=Math.atan2(q[1]-p[1],q[0]-p[0])
    for(const [y,k] of [[.45,1.13],[.744,1.04]]){
      const g=grow([c],k)[0],dark=(i+(y>.6?1:0))%2
      const m=[g[0]+Math.cos(yaw)*.14,g[1]+Math.sin(yaw)*.14]
      const count=5+Math.floor(r()*5);for(let j=0;j<count;j++)b.box(m[0]+(r()-.5)*.012,y+.009+j*.017,m[1]+(r()-.5)*.012,.13,.014,.2,{c:dark?0x25272b:0xa9572a,z},yaw)
      const s=[g[0]-Math.cos(yaw)*.12,g[1]-Math.sin(yaw)*.12]
      // 表紙は客側へ向ける。
      const w=.128,h=.205,out=[c[0]+.32,c[1]-25.1],l=Math.hypot(...out),dir=[out[0]/l,out[1]/l],o=[s[0]+dir[0]*.02,s[1]+dir[1]*.02]
      const turn=Math.atan2(dir[1],dir[0])-Math.PI/2
      panel(dark?'book':'bookPale',o,turn+Math.PI,w,h,y+.012,-.24,{c:0xffffff,z})
      b.box(s[0]-dir[0]*.012,y+.1,s[1]-dir[1]*.012,w,.2,.008,{c:dark?0x202226:0x8f4a22,z},turn)
    }
  })
  // 天面の額と瓶、布。
  for(const [u,d,a] of [[-.55,24.72,.3],[-.3,24.68,.2],[-.02,24.62,.1],[-.6,25.02,.3],[-.3,24.98,.2]]){b.box(u,1.146,d,.17,.024,.17,{c:0x1f2024,z},a);b.box(u,1.16,d,.12,.004,.12,{c:0xefe9dc,z},a)}
  b.tube([[-.78,1.134,25.35],[-.78,1.34,25.35],[-.78,1.38,25.35],[-.78,1.45,25.35]],[.038,.038,.016,.014],12,{c:0x3c4a20,z})
  b.box(-.42,1.14,25.45,.26,.008,.2,{c:0xe9e5da,z},.5);b.box(-.1,1.14,25.3,.2,.008,.16,{c:0xf1eee6,z},-.2)
  // 集会室側の棚。既設の骨組みに載る商品だけを足す。
  for(const y of [.29,.844,1.399,1.95])for(let d=24.52;d<25.5;d+=.27){
    const k=r(),u=2.39
    if(k<.35){b.box(u,y+.055,d,.2,.11,.18,{c:[0xdccba8,0x6b7076,0xc58f52][Math.floor(r()*3)],z})}
    else if(k<.6){b.box(u+.04,y+.09,d,.02,.17,.16,{c:0x1f2024,z});b.box(u+.026,y+.09,d,.008,.115,.11,{c:0xefeadf,z})}
    else if(k<.85)b.box(u,y+.03,d,.16,.06,.2,{c:0x25272c,z})
  }
  // スタンプ台。平面図にないため、出口から売店へ向かう壁沿いに置いた推定位置。
  const [p,q]=stampDesk,n=Math.hypot(q[0]-p[0],q[1]-p[1]),yaw=Math.atan2(q[1]-p[1],q[0]-p[0]),c=[(p[0]+q[0])/2,(p[1]+q[1])/2],x=[Math.cos(yaw),Math.sin(yaw)],o=[-x[1],x[0]]
  const at=(s,k)=>[c[0]+x[0]*s+o[0]*k,c[1]+x[1]*s+o[1]*k]
  b.box(c[0],.86,c[1],n,.03,.5,ash,yaw);for(const s of [-.55,.55])for(const k of [-.2,.2]){const g=at(s,k);b.box(g[0],.44,g[1],.04,.82,.04,ash,yaw)}
  const mat=at(.05,.08);b.box(mat[0],.878,mat[1],.46,.006,.27,{c:0x1e2024,z},yaw)
  const cloth=at(.45,.12);b.box(cloth[0],.88,cloth[1],.3,.008,.24,{c:0x2f7fc4,z},yaw)
  for(const s of [-.06,.17]){const g=at(s,.08);b.box(g[0],.905,g[1],.07,.05,.07,{c:0xc4171f,z},yaw);b.tube([[g[0],.93,g[1]],[g[0],.985,g[1]]],.016,8,{c:0xc4171f,z});b.tube([[g[0],.985,g[1]],[g[0],1.005,g[1]]],.032,14,{c:0xd9dde2,z})}
  panel('stamp',at(-.3,-.17),yaw,.3,.4,.878,.16,{c:0xffffff,z});panel('nft',at(.22,-.17),yaw,.21,.295,.878,.16,{c:0xffffff,z})
}
// 飲食店。客席は会期前の店内写真三枚、来店口と間仕切りの棚は会期中の外観写真、厨房は平面図の外形だけに基づく。
function buildTasca(b,t,mobile){
  const z=Z.tasca,white={c:0xebebe8,z},lit={...white,a:1},ash={c:0xefcfa5,z,k:K.wood,a:1},oak={c:0xe9d4ac,z,k:K.wood},silver={c:0xa9b1b7,z},steel={c:0xb4babd,z},gloss={c:0xfff4e2,z,k:K.glow,a:.55}
  const high=4.9,net=4.2
  const wall=(a,c,y0,y1,look)=>b.quad([a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],y1,c[1]],[a[0],y1,a[1]],look)
  // 正面の内壁。硝子の両脇と上だけを張り、小口は外の壁の面まで通す。
  const skin=u=>lerp(tasca[1],tasca[2],(u-tasca[1][0])/(tasca[2][0]-tasca[1][0])),out=u=>[u,facade(u)-.012]
  const {from,to,top}=glazing
  wall(tasca[1],skin(from),FLOOR,high,white);wall(skin(to),skin(-7.25),FLOOR,high,white);wall(skin(-7.25),tasca[2],FLOOR,high,lit);wall(skin(from),skin(to),top,high,white)
  for(const u of [from,to])wall(skin(u),out(u),FLOOR,top,white)
  b.quad([from,top,skin(from)[1]],[to,top,skin(to)[1]],[to,top,out(to)[1]],[from,top,out(from)[1]],white)
  // 先端の曲面と、売店との境の壁。長椅子のある範囲は背の上から白い間接光が上がる。
  for(let i=2;i<12;i++)wall(tasca[i],tasca[i+1],FLOOR,high,lit)
  for(let i=12;i<15;i++)wall(tasca[i],tasca[i+1],FLOOR,high,white)
  // 西の間仕切り。戸口寄りは白い壁だけ、長椅子の上に灯りの付いた棚が三段。
  wall([-13.3,26.54],[-13.3,31.46],FLOOR,high,{...white,a:.7});wall([-13.3,31.46],tasca[1],FLOOR,high,white)
  for(const y of [1.98,2.4,2.82]){
    b.box(-13.19,y,29.13,.22,.055,4.66,white);b.box(-13.262,y+.043,29.13,.03,.03,4.6,gloss)
  }
  for(const [u,d,r] of posts)b.box(u,(high+FLOOR)/2,d,r*2,high-FLOOR,r*2,white,d>31?-.075:0)
  // 床。戸口では硝子の外の面まで延ばす。
  b.flat(tasca,FLOOR,{c:0xccc4b8,z,k:K.tile},1)
  b.flat([skin(from),skin(to),out(to),out(from)],FLOOR,{c:0xccc4b8,z,k:K.tile},1)
  wall(out(from),out(to),-.03,FLOOR,silver)
  // 天井。白い格子から綱を下げ、上に風道と暗い天井が透ける。
  b.flat(tasca,high,{c:0x63666a,z},-1);b.flat(tasca,net,{c:0xf4f4f0,z,k:K.mesh},-1)
  const beam=(a,c)=>{const n=Math.hypot(c[0]-a[0],c[1]-a[1]);b.box((a[0]+c[0])/2,net-.055,(a[1]+c[1])/2,n,.1,.075,white,Math.atan2(c[1]-a[1],c[0]-a[0]))}
  beam([-13.25,28.25],[-1.75,28.55]);beam([-13.25,30.35],[-1.6,30.2])
  for(const [u,d0,d1] of [[-11.9,23.9,32.05],[-9.9,25.6,31.9],[-7.9,26.65,31.75],[-5.9,27.15,31.6],[-3.9,27.7,31.5]])beam([u,d0],[u,d1])
  for(const [u,d,w,l] of [[-7.6,29.2,10.6,.46],[-9.4,26.9,3.4,.36],[-5.2,30.75,5.4,.3]])b.box(u,4.6,d,w,.32,l,{c:0x8d9296,z},.026)
  // 長椅子。木の座面と背、白い細い脚。
  for(const [edge,back] of benches){
    b.slab([...edge,...back.slice().reverse()],.4,.44,ash,false)
    for(let i=1;i<back.length;i++){
      const [a,c]=[back[i-1],back[i]],n=Math.hypot(c[0]-a[0],c[1]-a[1]),m=lerp(a,c,.5),e=lerp(edge[i-1],edge[i],.5),l=Math.hypot(e[0]-m[0],e[1]-m[1]),x=(e[0]-m[0])/l,q=(e[1]-m[1])/l
      b.box(m[0]+x*.02,.68,m[1]+q*.02,n+.02,.48,.04,ash,Math.atan2(c[1]-a[1],c[0]-a[0]))
      const count=Math.max(1,Math.round(n/.62))
      for(let k=0;k<count;k++)for(const o of [.14,.86]){const p=lerp(lerp(a,c,(k+.5)/count),lerp(edge[i-1],edge[i],(k+.5)/count),o);b.tube([[p[0],FLOOR,p[1]],[p[0],.4,p[1]]],.0135,6,white,0,false)}
    }
  }
  // 長椅子の下に見えた黒い壺。
  for(const [u,d] of [[-2.32,28.55],[-2.02,30.4]])b.tube([[u,FLOOR,d],[u,.09,d],[u,.19,d],[u,.27,d],[u,.31,d],[u,.34,d]],[.07,.115,.13,.085,.05,.06],14,{c:0x202226,z})
  for(const [u,d,a,w,l] of tables){
    const c=Math.cos(a),q=Math.sin(a),r=.27,list=[[-w/2,-l/2]]
    for(const [k,s] of [[-1,-90],[1,0]])for(let i=0;i<=6;i++){const g=(s+i*15)*Math.PI/180;list.push([w/2-r+Math.cos(g)*r,k*(l/2-r)+Math.sin(g)*r])}
    list.push([-w/2,l/2])
    const at=([x,y])=>[u+x*c-y*q,d+x*q+y*c]
    b.slab(list.map(at),.708,.742,oak)
    b.tube([[u,.05,d],[u,.708,d]],.034,12,white,0,false);b.tube([[u,FLOOR,d],[u,FLOOR+.014,d]],.235,24,white);b.tube([[u,FLOOR+.014,d],[u,FLOOR+.036,d]],.165,24,white)
  }
  for(const [u,d] of stools)b.tube([[u,FLOOR,d],[u,.415,d],[u,.44,d]],[.195,.152,.135],16,{c:0xf0eee8,z})
  counter(b,t,{c:0xc6ad88,z,k:K.wood},white,z)
  ropes(b,z,net,mobile)
  // 正面の三枚割り。右二枚は動かず、左の戸は中央の硝子の内側へ重なって開いている。
  const yaw=Math.atan(-.075),bar=(u0,u1,y,h,back=.06,w=.05)=>b.box((u0+u1)/2,y,facade((u0+u1)/2)-back,Math.hypot(u1-u0,(u1-u0)*.075),h,w,silver,yaw)
  const stile=(u,back,w=.045,l=.05,look=silver)=>b.box(u,(top+FLOOR)/2,facade(u)-back,w,top-FLOOR,l,look,yaw)
  bar(from,to,top-.03,.06,.075,.13);bar(from,to,FLOOR+.006,.012,.075,.13);bar(glazing.posts[0],to,FLOOR+.03,.05,.05)
  stile(from+.03,.075,.05,.13,{c:0x4b5258,z});stile(to-.025,.05);stile(glazing.posts[1],.05)
  const [l,r]=[-11.06,-9.53];stile(l,.115,.045,.035);stile(r,.115,.02,.012,{c:0x86b5a8,z});bar(l,r,FLOOR+.04,.05,.115,.03);bar(l,r,top-.085,.05,.115,.03)
  stile(glazing.posts[0]+.012,.05,.016,.012,{c:0x86b5a8,z})
  const [x0,v0,x1,v1]=rect('clear'),m=[(x0+x1)/2,(v0+v1)/2],flat=[...m,...m,...m,...m]
  const glass=(u0,u1,back)=>t.quad([u0,FLOOR+.05,facade(u0)-back],[u1,FLOOR+.05,facade(u1)-back],[u1,top-.06,facade(u1)-back],[u0,top-.06,facade(u0)-back],{c:0xc4dedb,z,k:K.glass,a:.13},flat)
  glass(glazing.posts[0],glazing.posts[1],.05);glass(glazing.posts[1],to,.05);glass(l,r,.115)
  // 衝突防止の小さな白い印。約42cmおき。
  for(const [u0,u1,back] of [[-10.88,-9.7,.044],[-9.36,-8.1,.044],[-10.83,-9.6,.109]])for(let u=u0;u<u1;u+=.42)b.box(u,1.43,facade(u)-back,.011,.055,.002,{c:0xf4f7f7,z},yaw)
  // 持ち帰り窓と来店口の間に張り出す丸い水色の袖看板。文字は写真で読めないため無地。
  const su=-13.62,sd=facade(su);b.tube([[su-.012,2.06,sd+.4],[su+.012,2.06,sd+.4]],.155,28,{c:0x86c3e0,z})
  for(const y of [1.97,2.15])b.tube([[su,y,sd-.01],[su,y,sd+.29]],.008,6,silver,0,false)
  kitchen(b,z,high,steel,white)
}
// 円形の台。木の天板と内側の幕板、白い粗い外側面、天板のすぐ下の灯り。
function counter(b,t,ash,white,z){
  const {at:[cu,cd],r,hole,turn,slot}=ring,n=48
  const arc=(q,s)=>Array.from({length:n+1},(_,i)=>{const a=turn+s+(2*Math.PI-2*s)*i/n;return [cu+Math.cos(a)*q,cd+Math.sin(a)*q]})
  const ringOf=(p,q)=>{const s=k=>Math.asin(slot/k);return [arc(p,s(p)),arc(q,s(q))]}
  const plate=(p,q,y0,y1,top,side,under=side)=>{
    const [o,i]=ringOf(p,q)
    for(let k=0;k<n;k++){
      const [a,c,e,f]=[o[k],o[k+1],i[k+1],i[k]],quad=(g,h,y2,y3,look)=>b.quad([g[0],y2,g[1]],[h[0],y2,h[1]],[h[0],y3,h[1]],[g[0],y3,g[1]],look)
      if(top)b.quad([a[0],y1,a[1]],[f[0],y1,f[1]],[e[0],y1,e[1]],[c[0],y1,c[1]],top)
      if(under)b.quad([a[0],y0,a[1]],[c[0],y0,c[1]],[e[0],y0,e[1]],[f[0],y0,f[1]],under)
      quad(a,c,y0,y1,side);quad(e,f,y0,y1,side)
    }
    for(const k of [0,n])b.quad([o[k][0],y0,o[k][1]],[i[k][0],y0,i[k][1]],[i[k][0],y1,i[k][1]],[o[k][0],y1,o[k][1]],side)
  }
  plate(r,hole,.985,1.05,ash,ash);plate(hole+.045,hole+.005,.8,.985,null,ash,ash)
  plate(r-.07,r-.1,FLOOR,.985,null,{...white,a:1},null);plate(r-.045,r-.066,.963,.98,null,{c:0xfff3df,z,k:K.glow,a:.62})
  // 内側の低い棚。写真では天板の下に木の面が続く。
  plate(r-.12,hole+.05,.7,.725,ash,ash)
  // 前日準備の写真にあるワイングラスを六つだけ置く。
  const [x0,v0,x1,v1]=rect('clear'),uv=[(x0+x1)/2,(v0+v1)/2]
  for(let i=0;i<6;i++){
    const a=2.72+(i%3)*.12,q=.84-Math.floor(i/3)*.13,u=cu+Math.cos(a)*q,d=cd+Math.sin(a)*q,first=t.count
    t.tube([[u,1.052,d],[u,1.056,d],[u,1.13,d],[u,1.16,d],[u,1.2,d],[u,1.25,d]],[.032,.005,.004,.03,.04,.029],10,{c:0xe9f1f2,z,k:K.glass,a:.3},0,false)
    for(let j=first;j<t.count;j++)t.setUV(j,uv)
  }
}
// 灰色の綱。中央は約2.1–2.9mで不揃いに切れ、壁際の数本だけが長椅子の背の近くまで届く。
function ropes(b,z,net,mobile){
  const r=chance(5603),step=mobile?.4:.31,edges=tasca.map((a,i)=>[a,tasca[(i+1)%tasca.length]]),sides=mobile?4:5
  const hang=(x,y,low,R)=>{
    const v=.62+r()*.27,c=Math.round(v*236)<<16|Math.round(v*246)<<8|Math.round(v*255),q=r()*6.3,w=(net-low)*.02,path=[[x,net,y],[x,net-.13,y]]
    if(low<1.7){
      // 長い綱は途中でゆるく曲がり、先が少し巻き上がる。
      const n=mobile?5:9;for(let i=1;i<=n;i++){const f=i/n,g=Math.sin(f*5.2)*.035*f+.09*f**6;path.push([x+Math.cos(q)*g,net-.13-(net-.13-low)*f,y+Math.sin(q)*g])}
    }else path.push([x+Math.sin(q)*w,(net+low)/2,y+Math.cos(q)*w],[x+Math.cos(q)*.02,low,y+Math.sin(q)*.02])
    b.tube(path,path.map((_,i)=>i?R:R*.35),sides,{c,z,k:K.rope},1)
  }
  for(let d=22.6;d<32.2;d+=step)for(let u=-13.4;u<-1.3;u+=step){
    const x=u+(r()-.5)*step*.85,y=d+(r()-.5)*step*.85,k=r(),j=r(),R=[.017,.021,.026,.026][Math.floor(r()*4)]
    if(!inside(tasca,x,y)||k>.94)continue
    const g=Math.min(...edges.map(([a,c])=>gap(x,y,a,c)));if(g<.1||posts.some(([a,c,w])=>Math.max(Math.abs(x-a),Math.abs(y-c))<w+.05))continue
    // 高さは大きなうねりに乱れを重ねる。来店口と棚の前は高めに揃える。
    const wave=2.31+.2*Math.sin(x*1.15+.6)*Math.cos(y*1.4)+.62*j*j-.14*(j<.2?1:0),door=x<-10.6&&y>30.6?.35:0
    const long=g<.5&&x>-7.4&&k<.36
    hang(x,y,long?1.02+j*.5:Math.max(2.02,Math.min(3.2,wave+door+(x<-12.7?.5:0))),R)
    if(k>.9){const h=2.34+j*.55;b.tube([[x+.1,h+.4,y+.06],[x+.1,h,y+.06]],.0105,6,{c:0xfffaf0,z,k:K.glow,a:.78},0)}
  }
  // 柱の脇に床近くまで下がる綱。
  for(const [x,y] of [[-7.86,26.9],[-7.2,27.05],[-4.86,27.72],[-4.22,27.86],[-1.86,29.42],[-1.88,29.98],[-4.84,31.36],[-4.2,31.34],[-7.14,31.42],[-7.9,31.28],[-7.87,31.56]])hang(x,y,.5+r()*.35,.021)
}
// 厨房と持ち帰り口。写真がなく、平面図の外形を簡素な箱で置く。高さは推定。中へは入れない。
function kitchen(b,z,high,steel,white){
  const wall={c:0xdcdedd,z},n=galley.length
  galley.forEach((a,i)=>{
    const c=galley[(i+1)%n];if(i===3||i===4)return
    b.quad([a[0],FLOOR,a[1]],[c[0],FLOOR,c[1]],[c[0],high,c[1]],[a[0],high,a[1]],wall)
  })
  b.flat(galley,FLOOR,{c:0xa9aba9,z,k:K.concrete},1);b.flat(galley,high,{c:0xb9bbba,z},-1)
  // 平面図の拡大画素で [左, 上, 右, 下, 高さ]。
  const put=(x0,y0,x1,y1,h,look=steel,low=FLOOR)=>b.box(-19.07+(x0+x1)/192,(low+h)/2,17.75+(y0+y1)/192,(x1-x0)/96,h-low,(y1-y0)/96,look)
  for(const o of [[103,405,180,478,1.9],[103,480,195,562,.85],[103,578,180,692,.85],[103,700,172,745,1.5],[103,748,168,835,1.9],[103,877,178,935,.85],[103,938,180,1107,.85],
    [290,455,360,598,1.9],[290,600,360,742,.85],[290,847,360,1022,.85],[293,1035,350,1165,1.6],[467,880,530,1005,1.9]])put(...o)
  for(const [x,y] of [[150,602],[150,650],[122,625],[122,676]])b.tube([[-19.07+x/96,.85,17.75+y/96],[-19.07+x/96,.875,17.75+y/96]],.085,14,{c:0x2b2d30,z})
  // 客席との境の受渡し台。写真で確認できないため無地。
  put(455,480,522,752,1,white);put(449,476,526,756,1.035,{c:0xd9dad6,z},1)
}
