import * as T from './lib/three.module.min.js'
import {thinParts} from './thin-parts.js'
import {bendEdge,edgeInset,edgeSpan,underRails} from './ext-r-bed-edge.js'
import {belowDeck} from './ext-r-ramp-beams.js'

// 大屋根リングの上の手すり。協会の360度実写 777-0、784-0・3、820-3・4、834-1、752-1・2 から。
// 縁と高い歩廊: 約1m間隔の鋼の枠（上端1.17m、中段0.74m、下段0.07m、継ぎ目は縦材2本）に菱網を張り、
// 歩く側へ12cm離れて直径48mmの握り棒が高さ0.78mで続く。
// 植栽の前: 枠と網がなく、握り棒と3本の細い索、足元の桟だけ。支柱は厚さ14mmの板を手すりと直角に立てた形。
const zinc=0xb2bbc2,plate=0xa8b2b9,wire=0x99a3aa,timber=0xb3b0b2
const V=(x,y,z)=>new T.Vector3(x,y,z)
// 土を留める縁は3種類（協会の360度実写41地点）。通路へ丸く張り出す植え床だけ灰色の角材、
// ほかは北から東回りに南西までが淡い立ち上がりの上に黒い板、残りは黒い板だけ。
const beams=[[9.95,15.6],[43.9,48.2],[93.5,99.2],[112.6,119],[131.9,135.6],[146.4,154.4],[181.4,187.8],[208.9,214.5],[227,238.2],[254.8,261.7],[277.45,284.1],[304.2,308.4],[334.25,342.05]]
const bearing=(x,z)=>(Math.atan2(x,-z)*180/Math.PI+360)%360
// 南と南西の階段へ向かう通路。手すりは ext-r-south-rails.js と ext-r-passages.js が描く。二重に立てない。
const crossing=line=>line.every(([x,,z])=>{const a=bearing(x,z),r=Math.hypot(x,z);return r>314&&r<330.5&&[167.16,225.95].some(b=>Math.abs(a-b)<.45)})
const beamed=a=>beams.some(([p,q])=>a>=p&&a<=q)
// 旧い網のうち植栽の前の低い柵を、上端の線分として取り出す。描画からは外す（面の数と順番は変えない）。
function lowLines(net,sky,lines){
  const p=net.attributes.position.array,ix=net.index.array,found=new Map(),out=[]
  const drop=t=>{ix[t+1]=ix[t+2]=ix[t]}
  for(let t=0;t<ix.length;t+=3){
    const q=[ix[t]*3,ix[t+1]*3,ix[t+2]*3].map(k=>[p[k],p[k+1],p[k+2]]).sort((a,b)=>b[1]-a[1])
    const low=q[2][1]
    if(low<10.9)continue
    const x=(q[0][0]+q[1][0]+q[2][0])/3,z=(q[0][2]+q[1][2]+q[2][2])/3,r=Math.hypot(x,z)
    // 高い歩廊の下に、測量の網の切れ端が薄く残る（735、736。実物は草と柱板だけ）
    if(r>315.05&&r<330&&belowDeck(bearing(x,z),r,q[0][1])){drop(t);continue}
    if(r>315.05||r<308.1)continue
    // 斜路の下に薄く残る、測量の網。低い手すりは underRails が受け持つ。
    const at=bearing(x,z);if(underRails.some(e=>at>e.path[0][0]&&at<e.path.at(-1)[0]&&low<e.floor(at)+(q[0][1]-low<.05?1.3:.3))&&r>311){drop(t);continue}
    // 縦の面だけ。上端の2点と下の1点の差が柵の高さ。
    const a=q[0],b=q[1],c=q[2],side=Math.hypot(a[0]-b[0],a[2]-b[2])
    const near=Math.hypot(a[0]-c[0],a[2]-c[2])<Math.hypot(b[0]-c[0],b[2]-c[2])?a:b,h=near[1]-c[1]
    const edge=r>314.25
    // 高い歩廊と斜路の柵（1.17m）は対象外。斜面の際だけは高さによらず植栽の前の形。
    const s=1+.9/r,up=sky.high(x*s,z*s)??sky.high(x*(2-s),z*(2-s))
    if(up!==undefined||h>(edge?1.32:.97)||h<.05&&side>.2)continue
    if(side>.2&&h>.7&&a[1]-b[1]<.45){
      const key=Math.round((a[0]+b[0])*1.6)+'/'+Math.round((a[2]+b[2])*1.6)
      let dup=false
      for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const [m,n]=key.split('/').map(Number);dup||=found.has((m+i)+'/'+(n+j))}
      if(!dup){found.set(key,1);out.push([V(a[0],a[1]-h,a[2]),V(b[0],b[1]-h,b[2])])}
    }
    drop(t)
  }
  net.index.needsUpdate=true
  // 高い歩廊の枠は、820-3・4では中段より上に網がない。縁（777-0、784-3）は上端まで網。
  const cut=new Map()
  for(let t=0;t<ix.length;t+=3)for(let i=0;i<3;i++){
    const a=ix[t+i]*3,b=ix[t+(i+1)%3]*3
    if(a===b||p[a+1]<10.9||p[b+1]<10.9||Math.abs(p[a]-p[b])>.12||Math.abs(p[a+2]-p[b+2])>.12)continue
    const [u,v]=p[a+1]>p[b+1]?[a,b]:[b,a],h=p[u+1]-p[v+1]
    if(h>1&&h<1.3&&Math.hypot(p[u],p[u+2])>311)cut.set(u,p[v+1]+.74)
  }
  for(const [u,y]of cut)p[u+1]=y
  net.attributes.position.needsUpdate=true
  // 縁の線（既存の接触判定と同じ折れ線）のうち、斜面の際だけは植栽の前の形へ回す。
  const high=[]
  for(const line of lines)if(!crossing(line))for(let j=1;j<line.length;j++){
    const a=line[j-1],b=line[j],x=(a[0]+b[0])/2,z=(a[2]+b[2])/2,r=Math.hypot(x,z),s=1+.9/r
    const up=sky.high(x*s,z*s)??sky.high(x*(2-s),z*(2-s))
    high.push([V(...a),V(...b),r>314.25&&r<315.05&&up===undefined])
  }
  return {out,high}
}
export function roofRails(scene,light,sky,net,batch,nearRailDepth){
  const {out,high}=lowLines(net,sky,sky.rails)
  const steel=light.material(5,null,[1,1,1]),thin=thinParts(light.material(5,null,[1,1,1]),'rail')
  const cube=new T.BoxGeometry(),pipe=new T.CylinderGeometry(.5,.5,1,8,1,true)
  // 一周を24の方位に分け、画面の外の区画を描かない。約100mより遠い区画は、握り棒と索を四角い断面、
  // 2本組の縦材を同じ幅の1本にする（1画素の2割ほどの細さで、見える濃さは変わらない）。
  // 遠い区画は、横材・握り棒・索・縦材を1つの束、支柱と縁の角材をもう1つの束で描く。
  const prism=new T.CylinderGeometry(Math.SQRT1_2,Math.SQRT1_2,1,4,1,true).rotateY(Math.PI/4),arcs=new Map()
  const arc=p=>{
    const k=Math.floor((Math.atan2(p.z,p.x)/Math.PI+1)*12)%24
    if(!arcs.has(k)){
      const near=new T.Group(),far=new T.Group();far.visible=false
      near.name='手すりの近い形 '+k;far.name='手すりの遠い形 '+k;scene.add(near,far)
      arcs.set(k,{k,near,far,sum:V(0,0,0),n:0,bars:batch(near,thin,cube),curbs:batch(near,steel,cube),posts:batch(near,steel,cube),
        grip:batch(near,thin,pipe),tubes:batch(near,thin,pipe),farGrip:batch(far,thin,prism),farSteel:batch(far,steel,cube)})
    }
    const s=arcs.get(k);s.sum.add(p);s.n++
    return s
  }
  const sectors=new Map(),seen=new Map()
  const sector=p=>{
    const k=Math.floor((Math.atan2(p.z,p.x)/Math.PI+1)*24)%48
    if(!sectors.has(k)){
      const near=new T.Group();near.visible=false;near.name='手すりの支柱と金具 '+k;scene.add(near)
      sectors.set(k,{near,detail:batch(near,steel,cube),sum:V(0,0,0),n:0})
    }
    const s=sectors.get(k);s.sum.add(p);s.n++
    return s
  }
  // 歩く側の向き。床のある側へ握り棒を寄せる。
  function inward(m,nx,nz){
    // 植え床の角で折れる短い辺は、張り出しの小さい側が通路。
    const w=[.3,-.3].map(k=>{const x=m.x+nx*k,z=m.z+nz*k,e=edgeSpan(x,z);return e?edgeInset(...e):0}),t=Math.hypot(m.x,m.z)
    if(Math.abs(nx*m.x+nz*m.z)<t*.4&&t>312.5&&t<315&&Math.abs(w[0]-w[1])>.2)return w[0]<w[1]?1:-1
    const floor=(x,z)=>{const y=sky.high(x,z)??sky.slab(x,z);return y!==undefined&&Math.abs(y-m.y)<.7}
    const a=floor(m.x+nx*.9,m.z+nz*.9),b=floor(m.x-nx*.9,m.z-nz*.9),r=Math.hypot(m.x,m.z)
    if(a!==b)return a?1:-1
    return (nx*m.x+nz*m.z)*(r<311?1:-1)>0?1:-1
  }
  // 別の線が近くを通る所で、支柱を二重に立てない（0.45m以内は1本）。
  const once=p=>{
    const u=Math.floor(p.x),v=Math.floor(p.z)
    for(let i=-1;i<2;i++)for(let k=-1;k<2;k++)for(const q of seen.get((u+i)+'/'+(v+k))??[])
      if(Math.abs(q.y-p.y)<.5&&Math.hypot(q.x-p.x,q.z-p.z)<.45)return false
    const key=u+'/'+v;seen.has(key)||seen.set(key,[]);seen.get(key).push(p.clone());return true
  }
  // 横材は線分ごと、支柱は折れ線をつないだ長さで等間隔に置く。
  function rail(a,b,low){
    const L=a.distanceTo(b);if(L<.05)return
    const {ux,uz,nx,nz}=frame(a,b),m=a.clone().lerp(b,.5),{bars,grip,farGrip,...s}=arc(m),yaw=-Math.atan2(uz,ux),roll=Math.asin((b.y-a.y)/L)
    // 植え床の角の短い辺は、縁の材を通路側の面にそろえ、前へ出さない。
    const R=Math.hypot(m.x,m.z),short=low>1&&L<1&&Math.abs(ux*m.x+uz*m.z)>.8*R?.08:0
    const curbs=(x,y,z,l,...t)=>{for(const put of [s.curbs,s.farSteel])put(x+m.x/R*short/2,y,z+m.z/R*short/2,l-short,...t)}
    const run=(h,d,w,color)=>{for(const put of [grip,farGrip])put.bar(V(a.x+nx*d,a.y+h,a.z+nz*d),V(b.x+nx*d,b.y+h,b.z+nz*d),w,color)}
    if(low){
      run(.78,0,.048,zinc)
      for(const h of [.55,.35,.16])run(h,0,.007,wire)
      run(.05,0,.022,plate)
      // 植栽の土を留める灰色の角材（784-0、784-3、777-0）。床より約18cm高い。
      const at=bearing(m.x,m.z),open=at>196&&at<208.9,board=low>1&&!open&&Math.hypot(m.x,m.z)<318&&!beamed(at)
      if(board&&at>15.6&&at<246){
        curbs(m.x-nx*.13,m.y+.05,m.z-nz*.13,L+.02,.14,.08,timber,yaw,0,roll)
        curbs(m.x-nx*.16,m.y+.155,m.z-nz*.16,L+.02,.07,.025,0x2b2c30,yaw,0,roll)
      }else if(board)curbs(m.x-nx*.10,m.y+.055,m.z-nz*.10,L+.02,.13,.025,0x2b2c30,yaw,0,roll)
      else if(low>1&&!open)curbs(m.x-nx*.13,m.y+.08,m.z-nz*.13,L+.03,.20,.10,timber,yaw,0,roll)
    }else{
      const bar=(h,w)=>{bars(m.x,m.y+h,m.z,L+.02,w,w,zinc,yaw,0,roll);farGrip.bar(V(a.x,a.y+h,a.z),V(b.x,b.y+h,b.z),w,zinc)}
      bar(1.155,.028);bar(.74,.026);bar(.07,.026)
      run(.78,.12,.048,zinc)
    }
  }
  function frame(a,b){
    const flat=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/flat,uz=(b.z-a.z)/flat,m=a.clone().lerp(b,.5),side=inward(m,-uz,ux)
    return {ux,uz,nx:-uz*side,nz:ux*side}
  }
  function posts(line,low){
    const run=[0];for(let i=1;i<line.length;i++)run.push(run[i-1]+line[i].distanceTo(line[i-1]))
    const total=run.at(-1),n=Math.max(1,Math.round(total/(low?1.09:1.02)))
    for(let i=0,j=1;i<=n;i++){
      const at=total*i/n;while(j<line.length-1&&run[j]<at)j++
      const a=line[j-1],b=line[j],p=a.clone().lerp(b,Math.min(1,(at-run[j-1])/Math.max(.001,run[j]-run[j-1])))
      if(!once(p))continue
      const {ux,uz,nx,nz}=frame(a,b),yaw=-Math.atan2(uz,ux),s=sector(p),{tubes,farGrip,posts:post,farSteel}=arc(p)
      const box=(put,along,h,off,w,t,d,color)=>put(p.x+ux*along+nx*off,p.y+h,p.z+uz*along+nz*off,w,t,d,color,yaw)
      if(low){
        for(const put of [post,farSteel])box(put,0,.38,0,.014,.76,.078,plate)
        box(s.detail,0,.008,.0,.12,.016,.15,plate)
        for(const q of [-.042,.042])for(const d of [-.052,.052])box(s.detail,q,.022,d,.018,.014,.018,0x6f787f)
      }else{
        farGrip(p.x,p.y+.576,p.z,.054,1.152,.027,zinc,yaw)
        for(const q of [-.022,.022])tubes(p.x+ux*q,p.y+.576,p.z+uz*q,.027,1.152,.027,zinc,yaw)
        for(const put of [post,farSteel])box(put,0,.375,.075,.014,.75,.075,plate)
        box(s.detail,0,.765,.115,.020,.022,.030,plate)
        for(const h of [.20,.66])box(s.detail,0,h,.026,.085,.040,.022,plate)
        box(s.detail,0,.008,.075,.13,.016,.17,plate)
        for(const q of [-.045,.045])for(const d of [.02,.135])box(s.detail,q,.022,d,.018,.014,.018,0x6f787f)
      }
    }
  }
  // 端点が一致する線分を、1本の折れ線につなぐ。
  function chains(list){
    const key=p=>Math.round(p.x*4)+'/'+Math.round(p.z*4),ends=new Map(),used=new Set(),made=[]
    const near=p=>{const [x,z]=key(p).split('/').map(Number),r=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)r.push(...ends.get((x+i)+'/'+(z+j))??[]);return r}
    list.forEach((s,i)=>s.forEach(p=>{const k=key(p);ends.has(k)||ends.set(k,[]);ends.get(k).push(i)}))
    const next=p=>{for(const i of near(p))if(!used.has(i))for(const e of [0,1])if(list[i][e].distanceTo(p)<.25){used.add(i);return list[i][1-e]}}
    list.forEach((s,i)=>{
      if(used.has(i))return
      used.add(i);const line=[...s]
      for(let q;q=next(line.at(-1));)line.push(q)
      for(let q;q=next(line[0]);)line.unshift(q)
      made.push(line)
    })
    return made
  }
  const drop=([a,b])=>[a.clone().setY(a.y-1.15),b.clone().setY(b.y-1.15)]
  const edge=high.map(drop),tall=high.filter(v=>!v[2]).map(drop)
  // 旧い網から拾った低い柵のうち、縁の線と重なる物は縁の線にまとめる。
  const flat=(p,a,b)=>{const x=b.x-a.x,z=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)));return Math.hypot(p.x-a.x-t*x,p.z-a.z-t*z)}
  const covered=([a,b])=>{const m=a.clone().lerp(b,.5);return edge.some(([c,d])=>Math.abs((c.y+d.y)/2-m.y)<.6&&flat(m,c,d)<.4)}
  // 植え床の縁だけ、実写の折れた線へ移す（ext-r-bed-edge.js）。
  const bent=[],rest=[]
  for(const v of [...high.filter(v=>v[2]).map(drop),...out.filter(v=>!covered(v))])
    {
    const x=(v[0].x+v[1].x)/2,z=(v[0].z+v[1].z)/2,r=Math.hypot(x,z)
    if(r>314.25||r>311.9&&edgeSpan(x,z))bent.push(...bendEdge(...v));else rest.push(v)
  }
  // 角の短い辺の高さは、つながる長い辺にそろえる。
  const cross=([a,b])=>Math.abs(Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))>.8*a.distanceTo(b)
  for(const v of bent)if(cross(v)){
    const y=bent.filter(u=>!cross(u)).flat().filter(p=>v.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<.12)).map(p=>p.y)
    if(y.length)v[0].y=v[1].y=Math.max(...y)
  }
  // 高い歩廊へ上る斜路の下。元の測量に低い手すりの線が無い所を、実写のとおり斜路の内側に沿って続ける。
  const had=[...bent,...rest],near=(a,b)=>{const m=a.clone().lerp(b,.5);return had.some(([c,d])=>flat(m,c,d)<.3)}
  for(const e of underRails)for(let i=1;i<e.path.length;i++){
    const [p,r]=e.path[i-1],[q,t]=e.path[i],n=Math.ceil((q-p)*5),at=f=>{const a=p+(q-p)*f,k=r+(t-r)*f,s=a*Math.PI/180;return V(k*Math.sin(s),e.floor(a)-.05,-k*Math.cos(s))}
    for(let j=0;j<n;j++){const a=at(j/n),b=at((j+1)/n),m=p+(q-p)*(j+.5)/n;if(!near(a,b))(m>=e.bed[0]&&m<=e.bed[1]?bent:rest).push([a,b])}
  }
  const lows=[...bent,...rest]
  for(const [list,low]of [[tall,0],[bent,2],[rest,1]])for(const [a,b]of list)rail(a,b,low)
  for(const [list,low]of [[tall,false],[lows,true]]){
    for(const line of chains(list.filter(([a,b])=>a.distanceTo(b)>=.05))){
      // 764、773。低い手すりは、直角に折れる角の前後に必ず支柱が立つ。
      let s=0
      for(let i=1;low&&i<line.length-1;i++){
        const [a,b,c]=[line[i-1],line[i],line[i+1]],u=[b.x-a.x,b.z-a.z],v=[c.x-b.x,c.z-b.z]
        if(Math.abs(u[0]*v[0]+u[1]*v[1])<.6*Math.hypot(...u)*Math.hypot(...v)){posts(line.slice(s,i+1),low);s=i}
      }
      posts(s?line.slice(s):line,low)
    }
  }
  // 743-4。草の斜面の北の端は、隣の芝より最大0.84m高い。側面は芝と同じ勾配で重ねた灰色の板、柵の芝側にも板の縁。
  {
    const at=(r,off,y)=>{const t=(59.43-.0043*(r-314.43))*Math.PI/180,s=Math.sin(t),c=Math.cos(t);return V(r*s+off*c,y,-r*c+off*s)}
    const plank=(r0,off,up,h,d)=>{
      const q=r=>at(r,off,12.39+.2137*(r-315.2)+up),a=q(r0),b=q(321.45),m=a.clone().lerp(b,.5),L=a.distanceTo(b),s=arc(m)
      for(const put of [s.curbs,s.farSteel])put(m.x,m.y,m.z,L,h,d,timber,-Math.atan2(b.z-a.z,b.x-a.x),0,Math.asin((b.y-a.y)/L))
    }
    for(let k=0;k<4;k++)plank(315.2+(k*.225+.05)/.135,-.03-k%2*.008,.1125+k*.225,.225,.04)
    plank(314.95,.21,.03,.12,.18)
  }
  const rows=[],spans=[]
  for(const s of arcs.values()){
    for(const [put,name]of [[s.bars,'笠木と横材'],[s.curbs,'植栽の縁の角材'],[s.grip,'握り棒と索'],[s.tubes,'枠の縦材'],[s.farGrip,'遠い横材と縦材'],[s.farSteel,'遠い支柱と縁の角材']]){
      const m=put.add();m.name='大屋根リング・'+name
      if(put===s.bars)rows.push(m)
      // 区画ごとの中心で並べ替えると、奥の網や縦材が握り棒の手前に出る。網、枠、握り棒の順を固定する。
      if(m.material===thin)m.renderOrder=put===s.grip||put===s.farGrip?.02:.01
      if(!m.count)m.removeFromParent()
    }
    s.posts.add().name='手すりの支柱'
    spans.push([s.near,s.far,s.sum.multiplyScalar(1/s.n),s.k])
  }
  const quarters=gather(scene,spans)
  // 近い横材の奥行きは一周分の位置から選ぶ。区画ごとの行列を同じ順でつなぐ。
  const beams={geometry:cube,count:rows.reduce((n,m)=>n+m.count,0)},all=new Float32Array(beams.count*16)
  rows.reduce((at,m)=>(all.set(m.instanceMatrix.array.subarray(0,m.count*16),at),at+m.count*16),0)
  beams.instanceMatrix={array:all}
  const parts=[]
  for(const {near,detail,sum,n}of sectors.values()){
    detail.add()
    parts.push([near,sum.multiplyScalar(1/n)])
  }
  const depth=nearRailDepth(scene,light,beams,sky)
  return p=>{
    depth(p)
    const r=Math.hypot(p.x,p.z),up=p.y>9&&r>285&&r<360
    for(const [near,far,c]of spans)far.visible=!(near.visible=(p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2<100*100)
    quarters()
    for(const [near,c]of parts)near.visible=up&&(p.x-c.x)**2+(p.z-c.z)**2<62*62
  }
}
// 遠い区画は四半分ごとに1つの束で描く（同じ材質を区画ごとに分けて描くと、広場から26回になる）。
// 近い形に替わった区画の分だけ束から抜く。並べ直すのは、区画の遠近が替わった時だけ。
function gather(scene,spans){
  const sets=[]
  for(let q=0;q<4;q++)for(const name of ['大屋根リング・遠い横材と縦材','大屋根リング・遠い支柱と縁の角材']){
    const list=spans.filter(v=>v[3]/6>>0===q).map(([,far])=>[far,far.children.find(m=>m.name===name)]).filter(v=>v[1])
    if(!list.length)continue
    const one=list[0][1],m=new T.InstancedMesh(one.geometry,one.material,list.reduce((n,[,o])=>n+o.count,0))
    m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(m.count*3),3)
    m.name=name;m.renderOrder=one.renderOrder;m.castShadow=one.castShadow;m.receiveShadow=one.receiveShadow
    const parts=list.map(([far,o])=>{far.remove(o);return [far,o.instanceMatrix.array.subarray(0,o.count*16),o.instanceColor.array.subarray(0,o.count*3),o.count]})
    sets.push([m,parts]);scene.add(m)
  }
  const fill=([m,parts],all)=>{
    let n=0
    for(const [far,at,tone,count]of parts)if(all||far.visible){m.instanceMatrix.array.set(at,n*16);m.instanceColor.array.set(tone,n*3);n+=count}
    m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
  for(const s of sets){fill(s,true);s[0].computeBoundingBox();s[0].computeBoundingSphere()}
  let state=''
  return ()=>{
    const now=spans.map(v=>+v[1].visible).join('')
    if(now!==state){state=now;for(const s of sets)fill(s)}
  }
}
