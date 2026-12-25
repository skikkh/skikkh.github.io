// X03 いのちの遊び場 クラゲ館（中島さち子）。丘の上の受付から昇降機で丘の中へ下り、
// 「わたしを聴く」「わたしを祝う」を通って北面の出口へ抜ける。
// 根拠と推定の区別は 調査/返却/親への報告.md を参照。共通処理には触れず、取付契約 {floor, update, dispose} だけで動く。
import * as T from './lib/three.module.min.js'
import {V,plan,carve,patch,extract,CU,SU} from './hall-x03-kit.js'
import {F0,F1,ring,gates,screens,spot,cab,elevator,access,EYE,things} from './hall-x03-plan.js'
import {upper} from './hall-x03-deck.js'
import {lower,car,leaf,leafWidth} from './hall-x03-den.js'
import {deckMaterial,denMaterial,seaMaterial,printMaterial,glassMaterial} from './hall-x03-look.js'
import {printSheet,seaArt,rootArt} from './hall-x03-print.js'
import {tiles} from './hall-x03-tiles.js'
import {forge} from './hall-x03-kit.js'

const within=(q,a,b,c,d,lo,hi)=>q.every(([u,y,v])=>u>a&&u<b&&v>c&&v<d&&y>lo&&y<hi)
// 昇降路の穴。丘の床を貫く範囲だけを抜く。
const shaft=[[2.87,-9.3],[5.34,-9.3],[5.34,-6.9],[2.87,-6.9]]

function openings(meshes){
  // 測量の建物だけを対象に、北面の口の行き止まり、棟の旧い壁、昇降路の床を抜く。隣の館の面には触れない。
  const report={removed:0,meshes:0,ground:[],film:[]}
  for(const m of meshes){
    if(!m.isMesh||m.isInstancedMesh||m.userData.label!=='3-53-0'&&!m.geometry?.attributes?.venue)continue
    const n=carve(m,q=>{
      if(within(q,-1.97,3.44,-16.54,-11.04,.19,2.74)&&q.some(p=>p[2]>-16.45))return true
      if(within(q,-2.37,7.17,-12.73,-9.63,3.9,7.12)&&q.some(p=>p[1]>4.02))return true
      if(q.every(p=>p[1]>3.9&&p[1]<4.02)){
        const u=q.map(p=>p[0]),v=q.map(p=>p[2])
        if(Math.max(...u)>2.87&&Math.min(...u)<5.34&&Math.max(...v)>-9.3&&Math.min(...v)<-6.9)return shaft
      }
      return null
    })
    if(!n)continue
    report.removed+=n;report.meshes++
    // 45度の面を写真の長さへ直した分だけ、北西の床を足す。
    patch(m,[-2.31,-12.3],[[-2.34,-12.68],[-2.34,-12.13],[-1.74,-11.55],[-1.74,-12.68]],3.9,4.02)
    // 丘の上の床は形を保ったまま土の仕上げへ移し、大屋根の膜は内側に張る面の型を取る。
    report.ground.push(...extract(m,(q,n)=>n>.9&&q.every(p=>p.y>3.9&&p.y<4.02&&Math.hypot(p.x,p.z)<22)))
    report.film.push(...extract(m,(q,n,a)=>n<-.3&&a>.3&&q.every(p=>p.y>5.9&&p.y<12.7&&Math.hypot(p.x,p.z)<26),true))
  }
  return report
}

function picture(canvas,renderer){
  const t=new T.CanvasTexture(canvas)
  t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
  t.anisotropy=Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()??1)
  return t
}

export function installHall({meshes,light,renderer,mobile,terrainMap}){
  const lift=elevator(),floor=access(lift),opened=openings(meshes)
  const sheet=printSheet(mobile),art=picture(seaArt(mobile),renderer),print=picture(sheet.canvas,renderer)
  const roots=picture(rootArt(mobile),renderer),wall=new T.Texture()
  roots.wrapS=T.RepeatWrapping
  wall.flipY=false;wall.magFilter=T.NearestFilter;wall.minFilter=T.LinearMipmapLinearFilter;wall.anisotropy=Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()??1)
  let alive=true
  const image=new Image()
  image.onload=()=>{if(alive){wall.image=image;wall.needsUpdate=true}}
  image.src=tiles
  const guest={value:new T.Vector4(0,9,0,0)}
  const deck=deckMaterial(light,wall),den=denMaterial(light,art,roots,guest),sea=seaMaterial(light,art,roots,guest),ink=printMaterial(light,print),glazing=glassMaterial(light)

  const {k,paper,sign,foot,glass:clear}=upper(sheet.rect)
  k.sheet(foot.map(row=>row.map(([x,y,z])=>{const [u,v]=plan(x,z);return V(u,y,v)})),0x9b9a96,12)
  for(const [a,b,c] of opened.ground)k.tri(a,b,c,0xcab493,12)
  const film=forge(),sink=p=>p.clone().setY(p.y-.022)
  for(const q of opened.film)film.tri(...q.map(sink),0xfaf1dc,15)
  opened.ground=opened.ground.length;opened.film=opened.film.length
  const {k:room,glass}=lower()
  // 丘の中の版面。題字は暗い壁へ映した光として置く。
  const inside=forge(),plate=(name,p,w,h,t,s)=>{const [a,b,c,d]=sheet.rect[name];inside.place(p,t,()=>inside.quad(V(-w/2,-h/2,0),V(w/2,-h/2,0),V(w/2,h/2,0),V(-w/2,h/2,0),0xffffff,s,[[a,b+d],[a+c,b+d],[a+c,b],[a,b]]))}
  plate('listen',[7.09,F0+1.62,-8.25],1.02,.54,-Math.PI/2,2)
  {const [u,v]=spot(gates.out,ring.r-.125);plate('run',[u,2.74,v],.30,.30*.5,Math.atan2(ring.u-u,ring.v-v),1)}
  // 一周の映像。開口には紐の暖簾が掛かる。
  const veil=forge(),turn=Math.PI*2,n=mobile?144:192
  veil.wall(Array.from({length:n+1},(_,i)=>spot(turn*i/n)),F0+.05,ring.top,0xffffff,0)

  const under=[room.mesh(den,'X03 丘の中'),veil.mesh(sea,'X03 一周の映像'),inside.mesh(ink,'X03 丘の中の文字'),glass.mesh(glazing,'X03 硝子')]
  const over=[k.mesh(deck,'X03 丘の上と北面'),paper.mesh(ink,'X03 丘の上の版面')],canopy=film.mesh(deck,'X03 大屋根の膜の内側')
  // 昇降機のかごと扉。位置だけを動かす。
  const cabin=car().mesh(den,'X03 昇降機のかご'),leaves=[]
  for(const [u,level] of [[2.82,1],[2.955,1],[5.105,0],[5.30,0]])for(const side of [-1,1]){
    const landing=u===2.82||u===5.30,m=leaf(u,side,landing?0xa98661:0xb3aea4).mesh(den,'X03 昇降機の扉')
    leaves.push({m,side,level,landing})
  }
  const lifts=[cabin,...leaves.map(l=>l.m)]
  for(const m of [...under,...over,...lifts,canopy]){m.matrixAutoUpdate=true;m.frustumCulled=true}
  // 転生オルガンの透明な筒。
  const tubes=clear.mesh(glazing,'X03 丘の上の硝子')
  for(const m of [under[3],tubes])m.renderOrder=3
  meshes.push(...under,...over,...lifts,canopy,tubes)

  function pose(){
    const s=lift.state
    cabin.position.y=s.y
    for(const {m,side,level,landing} of leaves){
      // かご側の戸は、かごが着いている階の戸だけが乗場の戸と揃って開く。
      const here=Math.abs(s.y-(level?F1:F0))<.01,open=landing||here?s.open[level]:0,e=open*open*(3-2*open),d=side*e*(leafWidth-.02)
      m.position.set(-SU*d,landing?(level?F1:F0):s.y,CU*d)
    }
  }
  pose()
  function update(camera,seconds){
    const {x,y,z}=camera.position,[u,v]=plan(x,z)
    lift.update(u,v,y-EYE,seconds)
    pose()
    // 丘の中は、中にいる時と北面の口が見える時だけ描く。
    const low=y<4.6&&u>-9&&u<14&&v>-17.2&&v<10,front=v<-14&&v>-75&&Math.abs(u-1)<60&&y<34
    for(const m of under)m.visible=low||front
    // 膜の内側は、屋根より低い所から見上げる時だけ要る。
    canopy.visible=y<8.4&&Math.hypot(u,v)<60
    tubes.visible=y>3.2&&Math.hypot(u-things.organ[0],v-things.organ[1])<26
    const close=Math.hypot(u-4,v+8)<34
    for(const m of lifts)m.visible=close
    const r=Math.hypot(u-ring.u,v-ring.v)
    guest.value.set(Math.atan2(v-ring.v,u-ring.u),ring.r-r,r<ring.r&&y<3.6?1:0,0)
  }
  function dispose(){
    alive=false;image.onload=null
    wall.dispose();art.dispose();roots.dispose();print.dispose()
  }
  return {floor,update,dispose,lift,opened,faces:{over:k.faces+paper.faces+film.faces+clear.faces,under:room.faces+veil.faces+inside.faces+glass.faces}}
}
