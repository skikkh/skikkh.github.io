// P12 南東側。GrandPalaisRmn の屋外複製。原型ごとの帰属と改変は model/cour-credits.txt。
// 06OC95894B の壁面方向を u、通路側を d とする。前庭と反対側の器物は変更しない。
import * as T from './lib/three.module.min.js'
import {surface,castFigures,castMaterial} from './statues.js'
import {incandescent} from './fixtures.js'
import {batch} from './scenery.js'
import {modelSignal} from './resources.js'
import {unpack} from './data.js'
import {asset} from './assets.js'
const angle=Math.atan2(.47969,.87744)
const point=(x,y,z)=>new T.Vector3(x,y,z)
const poles=[[-3.51,.1,1],[.245,.1,-1],[1.52,.08,1],[5.03,.04,-1]]
const plinths=[[-2.325,.18,1.244,1.215,1.192,0],[-.72,.157,.697,.699,1.36,-Math.PI/4],[3.273,.153,1.679,1.064,1.445,0]]
const titles=['ベルヴェデーレのアポロン','アフロディーテ（ウェヌス・ゲネトリクス型）','アモルの接吻で蘇るプシュケ']
const name='フランス館　南東側の三像'
const preparing=new WeakMap()
function sources(){
 const notes=globalThis.document?.getElementById('notes')
 if(!notes||notes.querySelector('#courSources'))return
 const link=(title,url)=>{
  const a=document.createElement('a')
  a.textContent=title;a.href=url;a.target='_blank';a.rel='noopener'
  return a
 }
 const p=document.createElement('p')
 p.id='courSources'
 p.append('フランス館南東側の屋外複製像。アポロンには rigsters「',link('Apollo Belvedere','https://doi.org/10.5281/zenodo.10262220'),
  '」（コペンハーゲンの別鋳造、',link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/deed.ja'),
  '）、残る2点には Scan-the-World「',link('Venus Genetrix at The Louvre, Paris','https://doi.org/10.5281/zenodo.21161796'),
  '」「',link("Psyche Revived by Cupid's Kiss at The Louvre, Paris",'https://doi.org/10.5281/zenodo.21377727'),
  '」（',link('CC BY-NC-SA 4.0','https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ja'),
  '）を使用。会場点群と写真に基づき位置、寸法、輪郭、接地、面数、陰影を変更。加工形状にも各出典と同じ条件を適用。',link('加工と出典',asset('model/cour-credits.txt')),' ／ ',
  link('遠景',asset('model/cour-marble.dat')),' ／ ',link('中景',asset('model/cour-walk.dat')),' ／ ',link('近景',asset('model/cour-close.dat')))
 const ref=notes.querySelector('#psycheSource')
 if(ref)ref.after(p)
 else notes.append(p)
}
export function marbleLampBlock(x,z){
 const a=x-224,b=z+4
 if(Math.abs(a)>5.35||Math.abs(b)>3.3)return false
 const u=.87744*a-.47969*b,v=.47969*a+.87744*b
 if(poles.some(([c,t])=>(u-c)**2+(v-t)**2<.054))return true
 return plinths.some(([c,t,w,d,,theta])=>{
  const dx=u-c,dz=v-t
  const h=theta?(dx+dz)*Math.SQRT1_2:dx,k=theta?(dz-dx)*Math.SQRT1_2:dz
  return Math.max(0,Math.abs(h)-w/2)**2+Math.max(0,Math.abs(k)-d/2)**2<.16**2
 })
}
function figures(group,light,body,threads){
 const material=castMaterial(light)
 material.uniforms.tint.value.set(.89,.884,.855)
 const lod=new T.LOD(),far=new T.Mesh(body,material)
 const lite=globalThis.document?.body?.dataset?.recovery==='lite'||new URLSearchParams(globalThis.location?.search).get('lite')==='1'
 lod.name='南東側三像の距離切替'
 far.name='添付6 側面の三像'
 const eye=point(0,0,0)
 const levels=[far,null,null],pending=[null,null,null],retry=[0,0,0]
 let stopped=false,cleanup=false,last=Infinity
 const distance=cam=>{
  const p=eye.setFromMatrixPosition(cam.matrixWorld)
  return Math.hypot(p.x-224,p.y-2.12,p.z+4)/Math.max(.01,cam.zoom)
 }
 const main=cam=>cam.isPerspectiveCamera&&!cam.parent?.isCubeCamera&&!cam.isArrayCamera
 const wanted=d=>!lite&&d<12?2:d<36?1:0
 function drop(j){
  pending[j]?.abort();pending[j]=null
  const g=levels[j]
  if(!g)return
  lod.remove(g);g.traverse(o=>o.geometry?.dispose());levels[j]=null
 }
 // 透視カメラの描画対象になった時だけ取得する。近くから開始した場合は中景の転送を省く。
 function request(_,scene,cam){
  if(stopped||!main(cam)||modelSignal.aborted)return
  const d=distance(cam)
  let j=wanted(d)
  if(j===2&&performance.now()<retry[2])j=1
  if(!j||levels[j]||pending[j]||performance.now()<retry[j])return
  const task=pending[j]=new AbortController()
  unpack(j===2?'cour-close':'cour-walk',task.signal).then(data=>{
   if(stopped||task.signal.aborted||modelSignal.aborted||pending[j]!==task)return
   const shapes=castFigures(data),g=new T.Group()
   g.name=j===2?'南東側の至近':'南東側の中景'
   for(let i=0;i<3;i++){
    const m=new T.Mesh(shapes[i],material)
    m.position.set(plinths[i][0],0,plinths[i][1])
    m.name=titles[i];m.onBeforeRender=request;g.add(m)
   }
   g.visible=false;levels[j]=g;lod.add(g)
   light.nearChanged?.()
  }).catch(error=>{
   if(stopped||task.signal.aborted||modelSignal.aborted)return
   retry[j]=performance.now()+20000
   console.warn('フランス館側面の三像は取得済みの形状を維持します',error)
  }).finally(()=>{if(pending[j]===task)pending[j]=null})
 }
 far.onBeforeRender=request
 lod.addLevel(far,0)
 // 反射・投影だけで読込と破棄を繰り返さない。描画列の処理が終わってから専用形状のみを解放。
 lod.update=cam=>{
  if(!main(cam)||stopped)return
  const d=last=distance(cam)
  threads.visible=d<34
  const j=levels[2]&&(d<12||levels[2].visible&&d<14||!levels[1]&&d<21)?2:
   levels[1]&&(d<36||levels[1].visible&&d<42)?1:0
  for(let k=0;k<3;k++)if(levels[k])levels[k].visible=k===j
  if(!cleanup&&((d>28&&(levels[2]||pending[2]))||(d>60&&(levels[1]||pending[1])))){
   cleanup=true
   queueMicrotask(()=>{
    cleanup=false
    if(last>28)drop(2)
    if(last>60)drop(1)
   })
  }
 }
 group.add(lod)
 return ()=>{stopped=true;drop(1);drop(2)}
}
// 掲示は読めない文字を補わず、3枚それぞれの実写で採った印刷の位置・長さ・濃度だけ。
const lines=
[[[167,118,412,7,10],[185,118,412,6,8],[221,118,412,5,7],[329,118,500,9,13],[365,118,647,5,7],[392,88,676,5,7],[428,235,706,5,6],[473,88,853,6,8],[545,118,618,8,11],[581,88,824,6,9],[608,176,618,5,7],[626,118,500,5,8],[644,147,676,5,7],[671,88,441,4,5],[698,147,647,5,8],[761,118,441,7,10],[797,147,412,3,5],[815,147,471,4,6],[833,118,824,5,7],[851,118,824,6,8],[869,382,882,5,7],[896,353,824,6,8]],[[160,150,450,11,11],[224,100,400,8,8],[327,100,750,17,24],[378,125,900,12,12],[404,100,850,7,7],[429,100,925,8,8],[455,100,850,8,8],[532,100,425,10,10],[583,100,550,9,9],[609,175,650,14,13],[660,125,600,12,11],[750,100,375,14,14],[801,100,675,13,12],[827,100,900,12,12],[865,100,925,7,6]],[[206,192,500,9,6],[363,154,654,8,5],[520,192,500,14,9],[559,115,731,8,5],[618,115,615,11,7],[696,115,654,11,7],[755,115,692,8,5]]]
function bases(group,light){
 const block=batch(group,marble(light,[.68,.672,.663]))
 for(const [i,[x,z,w,d,h,a]]of plinths.entries()){
  block(x,(h-.024)*.5,z,w,h-.024,d,0xe1dfdf,a)
  block(x,h-.023,z,w+.003,.006,d+.003,0xcac6c5,a)
  block(x,h-.01,z,w+.01,.02,d+.01,0xf2f0eb,a)
  const turn=i===1?a:-Math.PI/2
  const t=(i===1?w:d)*.5-.165
  const r=(i===1?d:w)*.5
  const plate=(u,y,v,W,H,D,c)=>{
   const dx=t+u,dz=r+v
   block(x+Math.cos(turn)*dx+Math.sin(turn)*dz,y,z-Math.sin(turn)*dx+Math.cos(turn)*dz,W,H,D,c,turn)
  }
  plate(0,h-.246,.006,.26,.42,.012,0xf9f9f8)
  for(const [y,start,end,weight,strength]of lines[i]){
   const gray=Math.round(201-strength*3)
   plate((start+end-1000)*.00013,h-.036-y*.00042,.0128,(end-start)*.00026,weight*.00042,.0017,gray*0x10101)
  }
 }
 block.add().name='南東側の角台と作品札'
}
function cords(group,light){
 const mat=light.material(9,null,[.78,.034,.061])
 const parts=new T.Group()
 parts.name='南東側の赤い綱'
 function cord(name,points,count,radius){
  const path=new T.CatmullRomCurve3(points.map(p=>point(...p).multiplyScalar(.001)))
  path.arcLengthDivisions=480
  const tube=new T.TubeGeometry(path,count,radius,8,false)
  const {position:p,normal:n,uv}=tube.attributes,d=point(),normal=point()
  for(let j=0;j<p.count;j++){
   const phase=2*Math.PI*(uv.getX(j)*Math.round(path.getLength()/.029)+3*uv.getY(j))
   d.fromBufferAttribute(p,j).addScaledVector(normal.fromBufferAttribute(n,j),.00052*Math.cos(phase))
   p.setXYZ(j,d.x,d.y,d.z)
  }
  tube.computeVertexNormals()
  const m=new T.Mesh(tube,mat)
  m.name=name;parts.add(m)
 }
 // 5月の正面・左斜めと9月5日。右手の小指側から手首を回し、アフロディーテの上げた手へ。
 cord('両立像を結ぶ綱',[
  [-2527,2354,826],[-2527,2340,834],[-2538,2334,835],[-2549,2342,829],
  [-2540,2394,783],[-2498,2456,716],[-2482,2501,695],[-2466,2509,699],
  [-2372,2475,697],[-2228,2431,674],[-2079,2409,634],[-1933,2412,583],
  [-1780,2440,521],[-1625,2497,449],[-1472,2576,368],[-1328,2680,279],
  [-1190,2798,194],[-1066,2923,114],[-956,3026,47],[-922,3050,33],
  [-908,3060,25],[-897,3066,3],[-905,3058,-23],[-918,3048,-37],
  [-927,3036,-44]
 ],248,.008)
 // プシュケの手元からアモルの脚へ。実写にない側の経路を貫通させない。
 cord('手元と脚を回る綱',[
  [3270,2302,532],[3266,2289,550],[3247,2281,559],[3234,2284,561],
  [3217,2278,557],[3211,2219,551],[3197,2162,540],[3173,2112,516],
  [3148,2066,485],[3123,2021,453],[3092,1970,416],[3057,1919,380],
  [3029,1875,356],[2996,1831,334],[2961,1795,323],[2944,1787,326],
  [2926,1784,328],[2909,1787,324],[2896,1795,317],[2881,1806,301],
  [2871,1812,281],[2866,1814,255],[2864,1810,231],[2860,1800,205],
  [2860,1776,171],[2878,1741,135],[2925,1723,127],[2980,1723,105]
 ],134,.0087)
 cord('背を支える腕の綱',[
  [3519,2108,354],[3548,2108,386],[3569,2094,399],[3581,2074,401],
  [3583,2051,407],[3583,2027,422],[3580,2008,444],[3579,1999,463],
  [3575,1992,482],[3570,1988,487]
 ],52,.0087)
 group.add(parts)
 return parts
}
function crown(group,light){
 const paint=0xf1f0ed,black=0x25252a
 const metal=batch(group,marble(light,[.69,.684,.675]),new T.CylinderGeometry(.5,.5,1,16))
 const lamp=batch(group,incandescent(light,[1,.878,.68],1.17,.79),new T.CylinderGeometry(.5,.5,1,16))
 const hardware=batch(group,light.material(10,null,[.90,.89,.87]))
 // 角形ベースの三角リブ。9月5日の雨天時に見える左右の分岐脚の納まり。
 const prism=new T.BufferGeometry()
 prism.setAttribute('position',new T.Float32BufferAttribute([0,0,-.5,1,0,-.5,0,1,-.5,0,0,.5,1,0,.5,0,1,.5],3))
 prism.setIndex([0,2,1,3,4,5,0,1,3,3,1,4,1,2,4,4,2,5,2,0,5,5,0,3])
 prism.computeVertexNormals()
 const braces=batch(group,marble(light,[.65,.642,.637]),prism)
 for(const [x,z,s]of poles){
  const q=(dx,y,d)=>point(x+s*dx,y,z+d)
  const base=q(0,.029,0),arm=q(0,3.525,0),fork=q(-.081,4.128,.544)
  hardware(x,.011,z,.323,.022,.323,0x787677)
  hardware(x,.029,z,.307,.017,.307,paint)
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2
   braces(x+.033*Math.cos(a),.037,z-.033*Math.sin(a),.103,.211,.011,paint,a)
   const dx=i&1?.12:-.12,dz=i&2?.12:-.12
   metal(x+dx,.042,z+dz,.025,.01,.025,0xafada9)
   metal(x+dx,.051,z+dz,.017,.014,.017,0x817f7b)
  }
  metal.bar(base,arm,.079,paint)
  metal.bar(base,q(0,.293,0),.096,paint)
  metal.bar(arm,fork,.058,paint)
  for(const [a,b,dx,dz] of [[arm,q(.254,5.291,-.423),.057,.132],[fork,q(-.047,5.081,.57),.127,-.013],[fork,q(.526,5.506,.973),.065,-.152]]){
   metal.bar(a,b,.049,paint)
   const head=b.clone().add(q(dx,0,dz).sub(q(0,0,0)))
   const to=i=>head.clone().addScaledVector(point(-.026*s,-.153,-dz*.32),i)
   metal.bar(b,head,.032,paint)
   metal.bar(head,to(.19),.058,black)
   metal.bar(to(.16),to(.76),.128,black)
   metal.bar(to(.717),to(.789),.131,0x333338)
   lamp.bar(to(.778),to(.798),.105,0xfff4dc)
  }
 }
 metal.add().name='南東側の白い分岐支柱と黒い灯具'
 lamp.add().name='南東側の投光面'
 hardware.add().name='分岐支柱の角形ベース'
 braces.add().name='分岐支柱の三角リブ'
}
export async function sideMarbles(scene,light,ring){
 if(scene.getObjectByName(name))return
 if(preparing.has(scene))return preparing.get(scene)
 const job=mount(scene,light,ring)
 preparing.set(scene,job)
 try{await job}finally{preparing.delete(scene)}
}
async function mount(scene,light,ring){
 const proxy=ring.find(m=>m.userData.group===208),g=proxy?.geometry
 if(!g||g.index.count!==10968||g.drawRange.start!==984)return
 const p=g.attributes.position,I=g.index.array,intervals=[[328,638],[638,842],[914,1042]]
 for(const [a,b]of intervals)for(let k=3*a;k<3*b;k++){
  const n=I[k]
  if(p.getX(n)<221.19||p.getX(n)>227.96||p.getZ(n)<-6.32||p.getZ(n)>-1.88||p.getY(n)>3.62)return
 }
 let body
 try{body=await surface('cour-marble')}catch(e){if(!modelSignal.aborted)console.warn('フランス館側面の既存形状を保持',e);return}
 if(modelSignal.aborted||scene.getObjectByName(name)){body.dispose();return}
 const group=new T.Group()
 group.name=name;group.position.set(224,0,-4);group.rotation.y=angle
 const colors=body.attributes.color,uv=new Uint8Array(body.attributes.position.count*2)
 if(colors){
  for(let i=0;i<colors.count;i++){
   uv[2*i]=colors.array[i*3];uv[2*i+1]=colors.array[i*3+1]
  }
  body.deleteAttribute('color')
 }else{
  // 旧配信の遠景しか取れない際は座標と各角台上端の差だけを戻す。
  body.rotateY(-angle)
  const a=body.attributes.position
  for(let i=0;i<a.count;i++){
   const x=a.getX(i)
   a.setY(i,a.getY(i)-(x< -1.19 ? .065 : x<1 ? .075 : .070))
   uv[2*i]=198;uv[2*i+1]=63
  }
 }
 body.setAttribute('uv',new T.BufferAttribute(uv,2,true))
 body.computeBoundingSphere()
 sources()
 const threads=cords(group,light)
 const release=figures(group,light,body,threads)
 bases(group,light);crown(group,light)
 const saved=intervals.map(([a,b])=>I.slice(3*a,3*b))
 for(const [a,b]of intervals)for(let j=3*a;j<3*b;j+=3)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 const unmount=()=>{
  group.removeEventListener('removed',unmount)
  modelSignal.removeEventListener('abort',stop)
  release()
  const mats=new Set()
  group.traverse(o=>{
   o.geometry?.dispose()
   if(o.material)mats.add(o.material)
   if(o.isInstancedMesh)o.dispose()
  })
  for(const m of mats)m.dispose()
  if(I?.length===10968&&g.index?.array===I){
   for(let i=0;i<intervals.length;i++)I.set(saved[i],3*intervals[i][0])
   g.index.needsUpdate=true
  }
 }
 const stop=()=>group.removeFromParent()
 group.addEventListener('removed',unmount)
 modelSignal.addEventListener('abort',stop,{once:true})
 scene.add(group)
}
function marble(light,tint){
 const mat=light.material(12,null,tint)
 const hook='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 mat.fragmentShader=mat.fragmentShader.replace(hook,`
    float litMarble=max(night,smoothstep(.26,.88,after));
    vec3 toL=normalize(vec3(.22,.84,.47));
    vec3 toR=normalize(vec3(-.51,.76,.38));
    float wash=.315+.615*max(0.,dot(n,toL))+.468*max(0.,dot(n,toR));
    wash*=.49+.51*smoothstep(.041,1.477,P.y);
    result+=litMarble*base*(vec3(.954,.755,.502)*wash+vec3(.135,.013,.008)*max(.0,-n.z));
  `+hook)
 return mat
}
// 点群の高さ 0.18、1.43、4.90 m の横断に沿って既存の両面を同じだけ移動。
// 動いている布の点には幅があり、角・上端は固定。通路側にある灯具や人をひだとして足さない。
function drape(vertices){
 const bands=[
  [0,.23,.07,.16,-.07,-.03,-.07,-.09,-.04,.01,-.09,.16,0],
  [0,.23,.01,.15,-.20,-.25,-.24,-.28,-.29,-.03,-.03,.16,0],
  [0,.22,.01,.15,-.11,-.12,-.21,-.28,-.28,.03,.08,.16,0]
 ]
 const out=[]
 function emit([x,y,z]){
  const u=.87744*(x-224)-.47969*(z+4)
  if(u<=-4||u>=5||y>5){out.push(x,y,z);return}
  const k=(u+4)/.75,i=Math.floor(k),r=k-i
  // 背後の角部を保ち、両端の取付面へ滑らかにつなぐ
  const row=y<.9?0:y<3?1:2
  const a=bands[row],delta=a[i]+(a[i+1]-a[i])*r
  out.push(x+.47969*delta,y,z+.87744*delta)
 }
 function part(poly){
  for(let i=2;i<poly.length;i++){emit(poly[0]);emit(poly[i-1]);emit(poly[i])}
 }
 for(let n=0;n<vertices.length;n+=9){
  let poly=[vertices.slice(n,n+3),vertices.slice(n+3,n+6),vertices.slice(n+6,n+9)]
  for(const h of [1.43,4.9]){
   const low=[],high=[]
   for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length]
    ;(a[1]<h?low:high).push(a)
    if((a[1]<h)!==(b[1]<h)){
     const f=(h-a[1])/(b[1]-a[1]),v=[a[0]+(b[0]-a[0])*f,h,a[2]+(b[2]-a[2])*f]
     low.push(v);high.push(v)
    }
   }
   part(low);poly=high
  }
  part(poly)
 }
 return out
}
// 既存の幕の3区間のみ。元の分類で同じひだの半分だけが異なる材になっていた箇所を含む。
export function sideVeil(meshes){
 const m=meshes.find(o=>o.userData.label==='3-47-0')
 const src=m?.material?.[6],tag='#elif LAYER == 6'
 if(!src?.fragmentShader?.includes(tag)||meshes.some(o=>o.name==='添付6 側面の幕'))return
 const g=m.geometry,p=g.attributes.position,I=g.index.array,cut=[],vertices=[]
 for(let j=0;j<I.length;j+=3){
  let low=20,high=0,ok=true
  for(let k=j;k<j+3;k++){
   const i=I[k],x=p.getX(i)-224,z=p.getZ(i)+4,h=p.getY(i)
   const u=.87744*x-.47969*z,d=.47969*x+.87744*z
   if(u< -8.47||u>5.52||d< -1.66||d>-.78){ok=false;break}
   low=Math.min(low,h);high=Math.max(high,h)
  }
  if(!ok||Math.abs(low-.074)>.009||high<15.9||high>16.67)continue
  cut.push(j)
  for(let k=j;k<j+3;k++)vertices.push(p.getX(I[k]),p.getY(I[k]),p.getZ(I[k]))
 }
 if(cut.length!==216)return
 const before=src.fragmentShader.indexOf(tag),end=src.fragmentShader.indexOf('#endif',before)
 if(end<before)return
 const shader=src.fragmentShader.slice(0,before)+tag+`
  vec2 at=P.xz-vec2(224.,-4.);
  float u=dot(at,vec2(.87744,-.47969));
  float facing=abs(dot(n.xz,vec2(.47969,.87744)));
  float fold=.537+.379*facing+.052*sat(P.y/16.);
  float hem=1.-smoothstep(.012,.051,abs(P.y-.166));
  float stitch=stroke(P.y/.758,.0025);
  vec3 linen=vec3(.788,.828,.873)*(.744+.174*sat(dot(n,sun))+.067*sat(P.y/15.))*fold;
  float down=exp(-.359*(16.7-P.y));
  float ridge=.5+.5*cos(2.741*(u-4.68));
  float flank=(.251+.471*ridge+.262*down+.51*down*ridge)*fold;
  vec3 side=mix(vec3(1.349,.127,.136),vec3(1.318,.427,.135),ridge*down)*flank;
  // 退場口の側は白、彫刻の背後は赤。上端投光の間で色をなじませる。
  vec3 neutral=vec3(.79,.893,.995)*(.425+.43*ridge+.343*down)*fold;
  side=mix(neutral,side,smoothstep(-7.72,-6.21,u));
  float uplight=(1.-smoothstep(.4,4.57,P.y))*(.5+.5*cos((u-3.38)*1.179));
  side+=vec3(.53,.361,.167)*uplight*smoothstep(-6.1,-4.3,u);
  color=mix(linen,side,on)*(1.-.18*hem-.074*stitch);
 `+src.fragmentShader.slice(end)
 const material=new T.ShaderMaterial({defines:{LAYER:6},uniforms:src.uniforms,side:T.DoubleSide,vertexShader:src.vertexShader,fragmentShader:shader})
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(drape(vertices),3))
 const curtain=new T.Mesh(geo,material)
 curtain.name='添付6 側面の幕';curtain.userData.group=47
 const saved=cut.map(j=>[I[j+1],I[j+2]])
 geo.addEventListener('dispose',function restore(){
  geo.removeEventListener('dispose',restore)
  if(g.index?.array===I&&I?.length)for(let i=0;i<cut.length;i++){
   const j=cut[i]
   if(I[j]===I[j+1]&&I[j]===I[j+2]){I[j+1]=saved[i][0];I[j+2]=saved[i][1]}
  }
  if(g.index?.array===I&&I?.length)g.index.needsUpdate=true
  curtain.name='解放済みの側幕'
 })
 for(const j of cut)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 meshes.push(curtain)
}
