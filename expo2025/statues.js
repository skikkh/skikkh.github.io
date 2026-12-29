import {asset} from './assets.js'
import {modelSignal} from './resources.js'
import {buildVenueNormals} from './normal-fast.js'
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {batch} from './scenery.js'
const V=(...p)=>new T.Vector3(...p)
export async function surface(name){
  const data=await unpack(name)
  const [vertices,faces,color]=new Uint32Array(data,0,3)
  if(data.byteLength!==12+vertices*(6+3*color)+faces*6)throw Error('立体の形状情報が不正です')
  const buffer=new T.BufferGeometry()
  buffer.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(data,12,vertices*3),v=>v/2048),3))
  buffer.setIndex(new T.BufferAttribute(new Uint16Array(data,12+vertices*6,faces*3),1))
  if(color)buffer.setAttribute('color',new T.BufferAttribute(new Uint8Array(data,12+(vertices+faces)*6,vertices*3),3,true))
  buildVenueNormals(buffer)
  return buffer
}
// Scan-the-World, Mercury Abducting Psyche at The Louvre, Paris. CC BY-NC-SA 4.0.
// https://doi.org/10.5281/zenodo.21167138  原型の円台を外し、会場での姿勢、陰影、詳細度を加工。
// 継承対象は独立した model/psyche-158.dat。出典ダイアログにも表示する。
function credits(){
  if(typeof document==='undefined')return
  const notes=document.getElementById('notes')
  if(!notes||notes.querySelector('#psycheSource'))return
  const link=(text,href)=>{
    const a=document.createElement('a')
    a.href=href;a.textContent=text;a.target='_blank';a.rel='noopener'
    return a
  }
  const p=document.createElement('p')
  p.id='psycheSource'
  p.append('フランス館前の群像には Scan-the-World「',
    link('Mercury Abducting Psyche at The Louvre, Paris','https://doi.org/10.5281/zenodo.21167138'),
    '」を使用。原型の台を除き、寸法、姿勢、陰影、描画用の面数を調整しました。原資料と加工後の',
    link('立体データ',asset('model/psyche-158.dat')),'の利用条件は ',
    link('CC BY-NC-SA 4.0','https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ja'),' です。')
  const ref=notes.querySelector('a[href*="franceosaka2025"]')?.closest('p')
  if(ref)ref.after(p)
  else notes.append(p)
}
function figures(data){
  const read=new DataView(data)
  let cursor=0
  function decode(){
    const n=read.getUint32(cursor,true),f=read.getUint32(cursor+4,true)
    cursor+=8
    if(!n||n>65535||!f||f>140000||cursor+8*n+6*f>data.byteLength)throw Error('群像の頂点数が不正です')
    // 頂点は1/8192 m単位の差分。面は次に初出する頂点番号との差分。
    const delta=new Int16Array(data,cursor,n*3)
    const pos=new Float32Array(n*3)
    let value=0
    for(let axis=0;axis<3;axis++)for(let j=0;j<n;j++){
      value+=delta[n*axis+j]
      pos[3*j+axis]=value/8192
    }
    const ids=new Uint16Array(data,cursor+n*6,f*3)
    let next=0
    for(let i=0;i<ids.length;i++){
      const d=ids[i]
      ids[i]=next-d
      if(!d)next++
    }
    if(next!==n)throw Error('群像の頂点番号が不正です')
    const values=new Uint8Array(data,cursor+6*(n+f),2*n)
    const uv=new Uint8Array(2*n)
    for(let i=0;i<n;i++){uv[2*i]=values[i];uv[2*i+1]=values[i+n]}
    cursor+=8*n+6*f
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(pos,3))
    geo.setIndex(new T.BufferAttribute(ids,1))
    geo.setAttribute('uv',new T.BufferAttribute(uv,2,true))
    buildVenueNormals(geo)
    geo.computeBoundingSphere()
    return geo
  }
  return [decode(),decode(),decode()]
}
function marble(light){
  const ma=light.material(12,null,[.935,.918,.875])
  // 直射の方向と影は会場共通。重なる腕や髪と羽根の陰、柵の投光器からの遮蔽を別々に効かせる。
  const first=ma.fragmentShader.indexOf('  if(kind==12){')
  const end=ma.fragmentShader.indexOf('  if(kind==10){',first)
  if(first<0||end<0)throw Error('群像の石粉入り樹脂用の照明を確認してください')
  ma.fragmentShader=ma.fragmentShader.slice(0,first)+`
  {
    float cavity=clamp(U.x,0.,1.);
    float resinLight=.46+.54*cavity;
    float rim=pow(1.-sat(dot(n,view)),3.);
    float pale=.5+.5*dot(n,normalize(vec3(.72,.73,.21)));
    float fine=texture2D(grain,(P.xz+P.yy*vec2(.69,.42))*2.73).r-.5;
    // 白い角台と高さの違う陰を分けつつ、大理石粉による拡散で日陰も白さを残す。
    vec3 soft=vec3(.384,.327,.291)*(.68+.32*pale);
    vec3 day=base*((light*(.79+.29*pale)+soft)*resinLight+key*direct*(.57+.43*cavity));
    day+=vec3(.08,.076,.070)*direct*pow(nh,18.);
    // 側庭は頭上の分岐した灯具、前庭は柵の下の4灯。U.y にはそれぞれの遮蔽を含む入射の強さが入る。
    // 側庭の三像は Z=-4 m 付近、前庭の群像は Z=-22.4 m 付近。前庭だけに足元の減光を適用。
    float courtyard=step(-13.,P.z);
    float incident=clamp(U.y,0.,1.);
    float frontBeam=(.47+.5*smoothstep(1.13,2.65,P.y))*mix(incident,sqrt(incident),.24);
    float tallBeam=incident*(1.1+.22*smoothstep(.84,2.54,P.y));
    // 幕の反射と白い床からの回り込みを分ける。手指、羽根の間は自己遮蔽を保つ。
    float fill=.82+.18*sat(.5-.5*n.y);
    vec3 lamps=mix(vec3(1.065,.947,.744)*frontBeam,vec3(1.67,1.53,1.208)*tallBeam,courtyard);
    vec3 stray=mix(vec3(.227,.19,.159),vec3(.326,.307,.264)*fill,courtyard);
    vec3 lit=min(result*.31,vec3(.206,.194,.179))*resinLight;
    lit+=base*(stray*resinLight+lamps*(.67+.33*cavity));
    // 保持する陰影を日中から独立させ、近くから見た手・頬で赤の飽和を抑える。
    float peak=max(lit.r,max(lit.g,lit.b));
    // 側庭は高い位置の羽根、手の上面だけを緩やかに抑える。幕側の頬の陰と前庭の照明は変えない。
    float knee=mix(.82,.61,courtyard);
    float bright=max(0.,peak-knee);
    lit*=(1.-bright*bright/((mix(.34,.415,courtyard)+bright)*max(peak,knee)));
    result=mix(day,lit,power)*(1.+fine*.032)+vec3(.064,.07,.076)*rim*cavity;
  }
`+ma.fragmentShader.slice(end)
  ma.side=T.FrontSide
  return ma
}
function relief(g,light,coarse){
  const level=new T.LOD()
  level.name='前庭の群像・距離別の表示'
  // 最初の形状でも同じ材質を使い、配信前の材質収集と実行中の読込順の違いをなくす。
  const material=marble(light)
  const uv=new Uint8Array(coarse.attributes.position.count*2)
  for(let i=0;i<uv.length;i+=2){uv[i]=211;uv[i+1]=90}
  coarse.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  const far=new T.Mesh(coarse,material)
  far.name='メルクリウスとプシュケ'
  far.scale.y=(3.388-.866)/(3.5498-.9321)
  far.position.y=.866-.9321*far.scale.y
  level.addLevel(far,53,.1)
  g.add(level)
  let pending=false,retry=0
  const eye=V()
  // 会場の遠景、影用の平行投影、画面外の起動では元の輪郭のみ。取得中も同じ位置に残す。
  far.onBeforeRender=(_,scene,camera)=>{
    if(pending||!camera.isPerspectiveCamera||camera.parent?.isCubeCamera||
       eye.setFromMatrixPosition(camera.matrixWorld).distanceToSquared(g.position)>43*43||
       performance.now()<retry)return
    pending=true
    unpack('psyche-158').then(data=>{
      if(modelSignal.aborted)return
      const [near,mid,distant]=figures(data)
      const detail=new T.Mesh(near,material),square=new T.Mesh(mid,material)
      detail.name=far.name+'・至近'
      square.name=far.name+'・広場'
      const cord=thread(light)
      detail.add(cord);square.add(cord.clone())
      projectors(detail,light)
      const label=caption(light)
      detail.add(label);square.add(label.clone())
      level.addLevel(detail,0)
      level.addLevel(square,13,.14)
      // 読込後は遠くに離れても元の粗い輪郭には戻さない。直前の代替表示の専用資源を解放。
      far.onBeforeRender=()=>{}
      const old=far.geometry
      far.geometry=distant
      far.name+='・遠景'
      far.scale.y=1;far.position.y=0
      old.dispose()
    }).catch(error=>{
      if(modelSignal.aborted)return
      pending=false;retry=performance.now()+30000
      console.warn('群像の近景を再取得するまで遠景を表示します',error)
    })
  }
}
function surroundings(g,light){
  // 角台と円台の中心は少しずれる。大阪の会場では二段の円台、上面は地上約87cm。
  const ma=light.material(12,null,[.904,.894,.871])
  const stone=batch(g,ma)
  stone(.041,.35,-.044,1.039,.7,1.037,0xf1f0ef)
  stone(.041,.708,-.044,1.047,.02,1.045,0xf5f4f3)
  stone(.41,.496,.4795,.269,.425,.012,0xf6f6f5)
  stone.add().name='白い角台'
  const rim=[
    [0,.716],[.328,.716],[.334,.717],[.337,.72],[.338,.725],[.338,.821],
    [.337,.826],[.334,.829],[.329,.83],[.276,.83],[.272,.831],[.271,.834],
    [.271,.867],[.27,.87],[.266,.872],[0,.872]]
  const pedestal=new T.Mesh(new T.LatheGeometry(rim.map(p=>new T.Vector2(...p)),88),ma)
  pedestal.name='足元の円台'
  pedestal.position.set(.035,0,.017)
  g.add(pedestal)
  const metal=light.material(10,null,[.69,.69,.73])
  const stand=batch(g,metal,new T.CylinderGeometry(.5,.5,1,22))
  const tape=batch(g,light.material(5,null,[.86,.86,.87]))
  for(const u of [-1.49,.009,1.51])for(const v of [-1.528,-.024,1.109]){
    if(u===.009&&v!==-1.528)continue
    stand(u,.014,v,.302,.028,.302,0x363637)
    stand(u,.032,v,.274,.009,.274,0x454548)
    stand(u,.046,v,.073,.024,.073,0x222224)
    stand(u,.424,v,.048,.75,.048,0x343234)
    stand(u,.787,v,.081,.014,.081,0x212124)
    stand(u,.836,v,.077,.085,.077,0x28282b)
    stand(u,.882,v,.079,.008,.079,0x3d3d3e)
    for(const j of [-1,1]){
      if(u*j<1.4&&v!==-.024)tape(u+j*.042,.835,v,.016,.068,.023,0x181819)
      if(v*j<1.06&&u!==.009)tape(u,.835,v+j*.042,.023,.068,.016,0x181819)
    }
  }
  for(const u of [-.741,.759])tape(u,.835,-1.528,1.419,.048,.004,0x252329)
  tape(.01,.835,1.109,2.921,.048,.004,0x252329)
  for(const u of [-1.49,1.51]){
    tape(u,.835,-.776,.004,.048,1.422,0x252329)
    tape(u,.835,.542,.004,.048,1.052,0x252329)
  }
  stand.add().name='柵の支柱と巻取部'
  tape.add().name='群像の黒いベルト'
}
// 9月30日の正面と8月14日の背面を照合。肩を経て腕の内側を通る1本の糸。
// 控えの点は会場の向きでミリメートル。両端は小指の周りを一周する。
function thread(light){
  const points=[
    [-161,3153,63],[-156,3163,54],[-158,3175,50],[-166,3182,57],[-170,3178,69],[-174,3167,72],
    [-170,3153,68],[-135,3114,86],[-91,3076,96],[-40,3043,104],[11,3014,116],[63,2987,129],
    [114,2959,143],[164,2930,157],[216,2905,174],[259,2875,203],[284,2852,248],[288,2843,305],
    [277,2837,363],[248,2826,412],[214,2800,448],[180,2758,456],[157,2709,437],[140,2654,422],
    [121,2598,423],[105,2542,435],[93,2485,450],[89,2429,466],[79,2376,500],[57,2319,516],
    [45,2259,518],[31,2202,526],[15,2145,536],[-6,2090,547],[-36,2040,551],[-79,2007,542],
    [-131,2003,525],[-178,2029,507],[-213,2073,494],[-236,2127,490],[-249,2186,492],
    [-254,2245,498],[-257,2305,506],[-257,2363,517],[-244,2414,530],[-236,2420,542],
    [-236,2432,546],[-240,2443,539],[-245,2443,526],[-249,2435,519],[-249,2421,521],[-243,2416,532]
  ].map(p=>V(...p).multiplyScalar(.001))
  const path=new T.CatmullRomCurve3(points)
  path.arcLengthDivisions=700
  const tube=new T.TubeGeometry(path,312,.0086,9,false)
  const {position,normal,uv}=tube.attributes
  // 撚りに合わせて外周を0.6ミリ変化させ、小指にかける両端を細くする。
  const vertex=V(),direction=V()
  for(let i=0;i<position.count;i++){
    const t=uv.getX(i),turn=2*Math.PI*(t*96+uv.getY(i)*3)
    const loop=1-T.MathUtils.smoothstep(Math.min(t,1-t),.032,.048)
    vertex.fromBufferAttribute(position,i).addScaledVector(direction.fromBufferAttribute(normal,i),.0006*Math.cos(turn)-.0054*loop)
    position.setXYZ(i,vertex.x,vertex.y,vertex.z)
  }
  buildVenueNormals(tube)
  const cord=new T.Mesh(tube,light.material(9,null,[.835,.033,.065]))
  cord.name='プシュケの両手を結ぶ赤い糸'
  return cord
}
// 公式VRと背面写真で見える柵の取付金具と小型の丸形投光器。幕の光とは分ける。
function projectors(g,light){
  const cases=batch(g,light.material(10,null,[.64,.64,.69]),new T.CylinderGeometry(.5,.5,1,20))
  const lens=light.material(10,null,[.55,.55,.52])
  const dots=batch(g,lens,new T.CylinderGeometry(.5,.5,1,9))
  for(const u of [-1.49,1.51])for(const v of [-1.528,1.109]){
    const base=V(u,.817,v)
    const p=V(u<0?-1.375:1.395,.813,v<0?-1.426:1.007)
    const dir=V(0,2.25,0).sub(p).normalize()
    const right=dir.clone().cross(V(0,1,0)).normalize()
    const up=right.clone().cross(dir)
    const at=(d,x=0,y=0)=>p.clone().addScaledVector(dir,d).addScaledVector(right,x).addScaledVector(up,y)
    cases.bar(base,at(-.051,0,-.058),.021,0x343638)
    cases.bar(at(-.058,0,-.062),at(-.048),.03,0x2a2928)
    cases.bar(at(-.076),at(.021),.103,0x2a2827)
    cases.bar(at(.013),at(.034),.116,0x444448)
    cases.bar(at(.033),at(.036),.099,0x101011)
    for(let i=0;i<7;i++){
      const angle=i*Math.PI/3,r=i===6?0:.032
      const xy=[r*Math.cos(angle),r*Math.sin(angle)]
      dots.bar(at(.037,...xy),at(.04,...xy),.021,0xb5b4af)
    }
  }
  cases.add().name='前庭の群像・投光器と支持金具'
  const glass=dots.add()
  glass.name='前庭の群像・投光器のレンズ'
  glass.onBeforeRender=()=>{
    const k=Math.max(light.uniforms.night.value,light.uniforms.after.value)
    lens.uniforms.tint.value.set(.52+7.6*k,.54+5.1*k,.55+2.47*k)
  }
}
// 柵越しの正面と側面で見える作者欄と仏日英の見出し。小さい本文は行の印刷濃度のみ復元。
function caption(light){
  const sheet=document.createElement('canvas')
  sheet.width=512;sheet.height=740
  const ctx=sheet.getContext('2d')
  ctx.fillStyle='#fafafa';ctx.fillRect(0,0,512,740)
  ctx.fillStyle='#272727'
  function line(y,width,value){
    ctx.font='600 22px "Helvetica Neue","Hiragino Sans",sans-serif'
    ctx.fillText(value,62,y,width)
  }
  line(115,148,'Adriaen de Vries')
  line(238,241,'Mercure enlevant Psyché')
  line(371,312,'プシュケを誘拐するメリクリウス')
  line(509,256,'Mercury abducting Psyche')
  // 各行を原寸の8pxごとに区切った濃度。確認できない語句や数字は組まない。
  const rows=[
    [125,'455444464421782255444584'],
    [256,'56546534326664343368544335664444444454'],
    [272,'3456545434446633543247875322445444432342'],
    [294,'4654554445554687642'],
    [310,'232223211112323432221023421222244200111111221231'],
    [386,'688543564465456662'],
    [403,'342242445885235630120011223456764345555641'],
    [430,'5764234443334322343221'],
    [446,'234565654322455321112486644335995'],
    [528,'443223443565434652'],
    [539,'1221012322343454432334223333333445433202432'],
    [566,'222100011012112333322232222221323444332222100']
  ]
  for(const [y,row] of rows)for(let i=0;i<row.length;i++){
    const ink=Number(row[i])
    ctx.globalAlpha=ink*.095
    ctx.fillRect(62+8*i,y+4-ink*.55,6,ink+1)
  }
  const map=new T.CanvasTexture(sheet)
  map.anisotropy=4
  const label=new T.Mesh(new T.PlaneGeometry(.268,.424),light.material(11,map,[.968,.965,.95]))
  label.position.set(.41,.496,.486)
  label.name='角台の作品札'
  return label
}
export async function parvis(scene,light,ring){
  // 街路設備 4203 のうち、フランス館前の円筒形の代替形状だけを外す
  const proxy=ring.find(m=>m.userData.group===208)
  const geo=proxy.geometry
  if(geo.index.count!==10968)throw Error('群像の部材索引を更新してください')
  geo.setDrawRange(328*3,geo.index.count-328*3)
  const g=new T.Group()
  g.name='フランス館　前庭の群像'
  g.position.set(229.48,0,-22.4)
  g.rotation.y=T.MathUtils.degToRad(119.15)
  credits()
  relief(g,light,await surface('mercury'))
  surroundings(g,light)
  g.updateMatrixWorld()
  const pos=(...p)=>V(...p).applyMatrix4(g.matrixWorld).toArray()
  light.rig.line(pos(-.73,.412,1.12),pos(.74,.412,1.12),[1.867,1.687,1.351],4.81,.923,.02)
  scene.add(g)
}
export function plinthBlock(x,z){
  const u=x-229.48,v=z+22.4
  return Math.abs(-.487*u-.8734*v)<1.698&&Math.abs(.8734*u-.487*v+.209)<1.519
}

// 南東側の屋外三像にも前庭と同じ展開、樹脂の陰影を用いる。
export {figures as castFigures,marble as castMaterial}
