import {printedPanel} from './panel-print.js'
import {japanMap,japanMapBlocked} from './map-at-japan.js'
import {eastLanternAt} from './east-lantern.js'
// 協会 RL-mid24〜26 と会期点群 06OC95991C。X、Z、長手の方位、幅、奥行き。
// 現地の外観だけを表現。用途や機構は断定しない。
import {deckPosts} from './deck-posts.js'
import * as T from './lib/three.module.min.js'
import {waterShade,waterBlocked} from './shore-bamboo.js'
import {contacts} from './contacts.js'
import {eastLiftBlocked} from './escalators.js'
import {eastSigns,eastSignsBlocked} from './east-signs.js'
import {entrySigns,entrySignsBlocked} from './entry-information.js'
import {terminal,terminalBlocked} from './gate-screen.js'
import {inochiFurniture,inochiFurnitureBlocked} from './inochi-furniture.js'
import {plazaLampBlocked} from './plaza-lamps.js'
import {westGatePost,westGateBlocked} from './west-gate-post.js'
import {pavementSigns} from './pavement-signs.js'
import {westPaving} from './west-paving.js'
import {chowaFittings,chowaBlocked} from './chowa-fittings.js'
import {ringDrains} from './ring-drain.js'
import {southStreet,southBlocked} from './south-street.js'
import {discAt} from './philippine-walk.js'
import {directory,mapAt77} from './ring-directory.js'

const board=[310.269,81.231,.2389,.916,.916]
const panel=[298.846,83.790,.264,.854,.264]
const box=[301.089,76.953,.234,.566,.264]
// 06OC95991C。近くの柱から測量座標のずれを補正。外周は低反射域、色は協会記録の周囲の舗装との相対値。
// この地点のメーカー、中央文字、用途、刻印は未特定。
const lids=[
  [301.138,79.706,.695,0x636e8f],
  [304.111,76.683,.278,0x65697e],
  [300.627,75.627,.302,0xaec5ff],
  [304.975,72.717,.286,0xa0a6b1],
  [298.190,84.707,.311,0xbbc2dc],
  [296.307,88.147,.292,0xbfc3d2],
  [297.132,88.410,.284,0x879fcc],
  [314.499,79.429,.285,0xad8c80]
]
function place([x,z,a],u,v){return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]}
const pipe=place(panel,.502,0)
const board77=[221.095,232.498,.817,.916,.916]
const fixed=[board,panel,box,board77]
export function ringStreetBlocked(x,z){
  if(japanMapBlocked(x,z))return true
  if(discAt(x,z)||eastLanternAt(x,z)||entrySignsBlocked(x,z)||terminalBlocked(x,z))return true
  if(plazaLampBlocked(x,z)||waterBlocked(x,z)||chowaBlocked(x,z)||westGateBlocked(x,z)||southBlocked(x,z)||inochiFurnitureBlocked(x,z)||eastSignsBlocked(x,z)||eastLiftBlocked(x,z))return true
  if((x<297||x>312||z<75||z>85)&&(x<219||x>223||z<230||z>235))return false
  for(const [u,v,a,w,d] of fixed){
    const c=Math.cos(a),s=Math.sin(a),p=x-u,q=z-v
    const l=Math.max(0,Math.abs(p*c+q*s)-w*.5)
    const b=Math.max(0,Math.abs(q*c-p*s)-d*.5)
    if(l*l+b*b<.19*.19)return true
  }
  return (x-pipe[0])**2+(z-pipe[1])**2<.236**2
}

export function ringStreet(scene,light,nav,batch,mobile){
  const japaneseGuide=japanMap(scene,light)
  const markers=deckPosts(scene,light,nav.sky,batch)
  const waterside=waterShade(scene,light,nav,batch)
  const western=westGatePost(scene,light,nav,batch)
  const signs=pavementSigns(scene,light,nav)
  const westLids=westPaving(scene,light,nav)
  const chowa=chowaFittings(scene,light,nav,batch)
  const drain=ringDrains(scene,light)
  const southern=southStreet(scene,light,nav,batch)
  const eastPlaza=eastSigns(scene,light,nav,batch)
  const entrance=entrySigns(scene,light,nav,batch,mobile)
  const screen=terminal(scene,light,batch,mobile)
  const park=inochiFurniture(scene,light,nav,batch)
  const group=new T.Group()
  group.name='大屋根リング・66番の地図と67番の設備'
  scene.add(group)
  const surface=light.material(5,null,[1,1,1])
  const bar=batch(group,surface),round=batch(group,surface,new T.CylinderGeometry(.5,.5,1,36))
  const shade=contacts(group)
  function frame(base){
    const [x,z,a,w,d]=base
    const put=(u,y,v,l,h,b,t,k=0,p=bar)=>{
      const [qx,qz]=place(base,u,v)
      p(qx,y,qz,l,h,b,t,-a,k)
    }
    shade(x,z,w,d,.42,-a,.0015,.23)
    return put
  }

  // 暗色の角枠と引っ込んだ台座。地図面は周方向、矢印の面は径方向。
  const edge=0x22242b
  const sign=frame(board)
  sign(0,.148,0,.822,.296,.822,0x292b32)
  sign(0,.303,0,.913,.014,.913,0x191a22)
  sign(0,1.33,0,.916,2.04,.916,edge)
  sign(0,2.362,0,.928,.024,.928,0x2a2a2e)
  const paper=printedPanel(light,5,()=>directory())
  paper.fragmentShader=paper.fragmentShader.replace('vec3 base=tint*col;','vec3 base=texture2D(tex,U).rgb;')
  paper.fragmentShader=paper.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P)',`
    result=mix(result,max(result,base*.718),.61*(1.-power));
    gl_FragColor=vec4(clamp(haze(result,P)`)
  const panels=new T.BufferGeometry(),pts=[],uv=[],faces=[]
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2,c=Math.cos(a),s=Math.sin(a),start=pts.length/3
    for(const [u,y] of [[0,0],[1,0],[1,1],[0,1]]){
      const x=(u-.5)*.887
      pts.push(c*x-.459*s,.326+2.009*y,s*x+.459*c)
      uv.push(.25*k+.001+.248*u,.002+.996*y)
    }
    faces.push(start,start+1,start+2,start,start+2,start+3)
  }
  panels.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  panels.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  panels.setIndex(faces)
  panels.computeVertexNormals()
  const sheet=new T.Mesh(panels,paper)
  sheet.position.set(board[0],0,board[1]);sheet.rotation.y=-board[2]
  sheet.name='周辺地図と誘導面'
  group.add(sheet)

  // 77番柱の反対側も地図。色丸のある短辺だけ印刷を確認。
  const group77=new T.Group()
  group77.name='77番柱横の案内地図'
  scene.add(group77)
  // 515-3/4と516-2。柱側の小さい2枚と線状面沿いの丸い2枚は同じ舗装高さ。
  {
    const pts=[],normals=[],colors=[],indices=[]
    function vertex(x,z,hex){
      pts.push(x,0,z)
      normals.push(0,1,0)
      colors.push(hex>>16,(hex>>8)&255,hex&255)
      return pts.length/3-1
    }
    function cover(x,z,r,rim,tone,n){
      const mid=vertex(x,z,tone)
      for(let j=0;j<n;j++){
        const t=j*(2*Math.PI/n),c=Math.cos(t),s=-Math.sin(t)
        const k=vertex(x+c*(r-rim),z+s*(r-rim),tone)
        vertex(x+c*(r-rim),z+s*(r-rim),0x212329)
        vertex(x+c*r,z+s*r,0x54535b)
        const l=mid+1+3*((j+1)%n)
        indices.push(mid,k,l,k+1,k+2,l+1,l+1,k+2,l+2)
      }
    }
    cover(224.865,228.675,.319,.012,0x817b83,72)
    cover(226.308,231.658,.320,.014,0x635860,72)
    cover(227.453,228.987,.093,.009,0x86868c,32)
    const i=pts.length/3
    for(const [a,b] of [[-.114,-.143],[-.114,.143],[.114,.143],[.114,-.143]]){
      vertex(227.763+.716*a+.698*b,228.738-.698*a+.716*b,0x77696b)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
    geo.setIndex(indices)
    geo.computeBoundingSphere()
    const mat=light.material(5,null,[1,1,1],true)
    mat.polygonOffset=true
    mat.polygonOffsetFactor=-1
    mat.polygonOffsetUnits=-1
    mat.fragmentShader=mat.fragmentShader.replace('if((kind==9||kind==10)&&dist<31.){',`
  // 515から見ると内周側の空が映る。昇降機側へ戻る反射と屋根で隠れる方向を除く。
  vec2 here=P.xz-vec2(226.308,231.658);
  float q=dot(here,vec2(.087,.9962))/.0248;
  float ridge=cos(6.2831853*q)*(1.-smoothstep(.24,.65,fwidth(q)));
  if(length(here)<.306)result*=1.+.138*ridge;
  if(P.x<226.7){
    vec3 reflected=reflect(-view,n);
    float span=12./max(.14,reflected.y);
    float openRing=1.-smoothstep(300.,309.,length(P.xz+reflected.xz*span));
    float fresnel=.091+.89*pow(1.-clamp(reflected.y,0.,1.),2.);
    result=mix(result,atmosphere(reflected),openRing*fresnel*(1.-after));
  }
  if((kind==9||kind==10)&&dist<31.){`)
    const lids77=new T.Mesh(geo,mat)
    lids77.name='77番柱・昇降機前の地面の4枚'
    group77.add(lids77)
  }
  const bar77=batch(group77,surface)
  const shade77=contacts(group77)
  shade77(board77[0],board77[1],.916,.916,.42,-board77[2],.0015,.23)
  const at77=(u,y,v,w,h,d,t)=>{
    const [x,z]=place(board77,u,v)
    bar77(x,y,z,w,h,d,t,-board77[2],0)
  }
  at77(0,.148,0,.822,.296,.822,0x252b38)
  at77(0,.303,0,.913,.014,.912,edge)
  at77(0,1.33,0,.916,2.04,.916,edge)
  at77(0,2.362,0,.928,.024,.926,edge)
  bar77.add();shade77.add()
  for(const [side,u,v,yaw,w] of [[1,-.46,0,-Math.PI/2,.89],[-1,.46,0,Math.PI/2,.89],[0,0,-.46,Math.PI,.89]]){
    const face77=new T.Mesh(new T.PlaneGeometry(w,2.012),printedPanel(light,10,()=>mapAt77(side)))
    const [x,z]=place(board77,u,v)
    face77.position.set(x,1.33,z)
    face77.rotation.y=yaw-board77[2]
    face77.name='77番柱・地図と側面'
    group77.add(face77)
  }

  // 67番の側管付筐体。扉、金属の端、赤い丸窓、上と下の通気口。
  const grey=0x73797d,metal=0xa6a6a2
  const shell=frame(panel)
  shell(0,.041,0,.866,.082,.276,0xa4a29c)
  shell(0,.819,0,.841,1.474,.238,0x56595b)
  shell(0,1.565,0,.854,.018,.264,0x808284)
  shell(0,.668,.124,.831,1.155,.022,grey)
  shell(0,1.403,.124,.831,.292,.022,0x73797d)
  shell(-.351,.644,.142,.021,.115,.016,0xcbc9bf)
  for(let i=0;i<6;i++){
    const y=1.46-.021*i
    shell(.253,y,.136,.091,.010,.005,0x393a3b)
    shell(.253,y+.007,.140,.092,.008,.011,0x949798,-.32)
  }
  for(const x of [-.205,.205])for(let j=0;j<3;j++){
    const y=.194+j*.021
    shell(x,y,.136,.064,.008,.005,0x494a4a)
    shell(x,y+.007,.139,.065,.006,.009,0x858685,-.32)
  }
  shell(0,1.406,.140,.148,.01,.148,0x743d44,Math.PI*.5,round)
  shell(0,1.406,.152,.126,.016,.126,0xc12038,Math.PI*.5,round)
  shell(0,1.406,.162,.079,.006,.079,0x9c192c,Math.PI*.5,round)
  shell(.502,.369,0,.074,.738,.074,metal,0,round)
  for(const [y,h] of [[.069,.138],[.155,.028],[.689,.029]])shell(.502,y,0,.09,h,.09,0x888881,0,round)
  const elbow=new T.TorusGeometry(.08,.037,10,16,Math.PI*.5)
  const bend=new T.Mesh(elbow,light.material(5,null,[.58,.58,.55]))
  const [ex,ez]=place(panel,.422,0)
  bend.position.set(ex,.738,ez);bend.rotation.y=-panel[2]
  group.add(bend)
  shade(...pipe,.084,.084,.5,0,.0015,.1)

  // 66番の柱の反対側。外枠と灰色の面、白い小片が見える。67番の配管は増やさない。
  const plain=frame(box)
  plain(0,.041,0,.562,.082,.263,0x9e9e98)
  plain(0,.783,0,.551,1.402,.248,0x666a6f)
  plain(0,1.492,0,.566,.016,.264,0x838588)
  plain(0,.602,.126,.539,1.016,.01,0x71767b)
  plain(0,1.282,.126,.539,.319,.01,0x72777a)
  plain(0,1.385,.132,.088,.033,.006,0xd2d1cc)

  // 近景で見える枠、溝と開口。明るい蓋・暗い蓋を別々に照合。
  for(const [i,[x,z,d,tone]] of lids.entries()){
    const w=i===0?.015:.009
    round(x,.001,z,d,.002,d,0x514f50)
    round(x,.0023,z,d-.005,.0006,d-.005,tone)
    round(x,.0028,z,d-2*w,.0004,d-2*w,0x28282c)
    round(x,.00325,z,d-2*w-.009,.0005,d-2*w-.009,tone)
    if(i===1||i===3){
      for(const [j,q] of [.72,.53,.33].entries()){
        const y=.00365+.0006*j
        round(x,y,z,q*d,.0003,q*d,0x393b41)
        round(x,y+.0003,z,q*d-.009,.0003,q*d-.009,tone)
      }
    }
    if(i===1||i===3||i===5||i===6||i===7){
      round(x+.385*d,.0041,z+.102*d,.021,.0014,.021,0x262429)
    }
  }
  const casing=bar.add(),parts=round.add()
  casing.name='台座・角枠・設備箱'
  parts.name='丸蓋・丸窓・側管'
  shade.add()
  return p=>{
    japaneseGuide(p)
    park(p)
    eastPlaza(p)
    entrance(p)
    screen(p)
    markers(p)
    drain(p)
    waterside(p)
    signs(p)
    westLids(p)
    chowa(p)
    western(p)
    southern(p)
    const d=(p.x-305)**2+(p.z-80)**2
    group.visible=d<148**2&&p.y<65
    sheet.visible=d<88**2
    group77.visible=(p.x-board77[0])**2+(p.z-board77[1])**2<148**2&&p.y<65
  }
}
