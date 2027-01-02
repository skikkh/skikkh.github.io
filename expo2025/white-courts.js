// X14。平面図の直線側中央、半径、方位、直線部、上端、扉の位置。
// 方位は右、下、左、上。平面図の1単位が実測で約38.8mm。
import {workbench} from './facility-kit.js'
import {ceramicFixtures} from './wall-ware.js'
import {whiteDetails,whiteWear,floorWear} from './ext-w-white-details.js'
import {guideBoard,whiteMap,whiteSize} from './ext-w-guide-maps.js'
const a=.0109682366,b=-.0372241764
const at=([x,z])=>[-91.2687768+a*x-b*z,167.594106+b*x+a*z]
const units=[
 [369,279,38,1,24,3.49,[[1,27]]],[320,318,38,0,26,3.05,[[0,27]]],
 [375,330,25,3,1,9,[[9,20]]],[188,356,36,0,14,2.89,[[-10,16],[10,16]]],
 [319,402,36,0,14,4.99,[[-10,16],[10,16]]],[260,463,28,1,2,3.49,[[4,20]]],
 [355,451,26,1,6,11.5,[[-8,20]]],[463,451,27,1,3,3.49,[[-5.8,21]]],
 [219,498,36,0,14,3.19,[[-10,16],[10,16]]],[390,495,36,2,14,4.55,[[-10,16],[10,16]]],
 [254,542,35,3,16,4.09,[[-10,16],[10,16]]],[407,571,31,0,24,2.75,[[-8.5,23.4]]],
 [503,526,27,2,3,3.05,[[0,21]]],[481.5,339,30.5,3,70,2.75,[[13,25]]]
]
export const courtyards={groups:[88],build,replaces(x,y,z){return x> -80&&x< -63.9&&z>151&&z<167.4&&y<12}}
// トイレ8。設計者の平面図B1〜B12を既存14棟の扉位置に合わせた値。
// 13番の戸口は、動画 oxSSeUH9O4Y の2つの向きで、AEDの箱の側へ寄っている。第31便の内張り用の照明は共有しない。
const posts=[[-73.8869,154.4982],[-70.7565,154.952],[-69.51,156.6443],[-66.4457,158.1451],[-67.5116,159.0753],[-70.2288,158.0969],[-67.536,162.5584],[-68.9038,165.5002],[-71.5334,164.2245],[-70.9298,160.4758],[-71.8052,161.8014],[-74.115,159.4403]]
function courtPosts(kit){
  const N=12
  for(const [x,z]of posts){
    // 上下の金属と光を通す短い帯。隣接する輪同士は蓋を重ねない。
    function tube(lo,hi,r,R,col){
      const p=[],f=[]
      for(let i=0;i<N;i++){
        const a=i*Math.PI*2/N,u=Math.cos(a),v=Math.sin(a),j=i*2,k=(j+2)%(N*2)
        p.push([x+r*u,lo,z+r*v],[x+R*u,hi,z+R*v])
        f.push(j,j+1,k,k,j+1,k+1)
      }
      kit.surface(p,f,col,'鋼板')
    }
    tube(-.008,.495,.061,.061,0xa79d88)
    tube(.495,.603,.061,.061,0xe4dfd0)
    tube(.603,.620,.061,.061,0x81775e)
    const pts=[],faces=[]
    for(let i=0;i<N;i++){
      const a=i*Math.PI*2/N
      pts.push([x+.061*Math.cos(a),.620,z+.061*Math.sin(a)])
      if(i>1)faces.push(0,i,i-1)
    }
    kit.surface(pts,faces,0x867d70,'鋼板')
    kit.collide([x-.006,z],[x+.006,z],.122)
  }
}
// 半円は8枚の平らな面。236〜238番の実写で、面の折れ目が22.5度ごとに並ぶことを確かめた。
// 戸口の上端は、実写の3棟で1.92〜2.05m。戸口の側の屋根は、円い壁の上端より低い。
const FACES=8,DOOR=1.96,DROP=.2
const inWorld=([x,z,,n],u,v)=>{const c=Math.cos(n*Math.PI/2),s=Math.sin(n*Math.PI/2);return at([x+c*u-s*v,z+s*u+c*v])}
function courtLight(o){
  const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  const steel=o.group.children.find(q=>q.name==='鋼板').material
  if(!steel.fragmentShader?.includes(end))return
  steel.fragmentShader=steel.fragmentShader.replace(end,`
    if(P.y<.63){
      float aaB=clamp(fwidth(P.y)*.6,.002,.05);
      float bandB=smoothstep(.495-aaB,.495+aaB,P.y)*(1.-smoothstep(.603-aaB,.603+aaB,P.y));
      result+=power*(vec3(.106,.069,.032)+vec3(2.9,2.16,.95)*bandB);
    }
    ${end}`)
  const wall=o.group.children.find(q=>q.name==='普通').material
  // 共通の汚れの式は大きなひび割れの線を描くが、実物の白い壁には無い。白い面だけ弱める。
  const spot='  if(kind==13){base=pow(',aged='base=weathered(base,n,P,dist,sampleGrit);'
  const paint=(m,code)=>{
    if(!m.fragmentShader?.includes(spot)||!m.fragmentShader.includes(aged))return false
    m.fragmentShader=m.fragmentShader.replace(aged,'{vec3 rawW=base;'+aged+'if(abs(base.r-base.b)<.09&&rawW.g>.6)base=mix(base,rawW,.8);}').replace(spot,code+spot);return true
  }
  paint(wall,whiteWear)
  const round=o.group.children.find(q=>q.name==='円い床')
  if(round&&paint(round.material,floorWear)){// 床の蓋（担当Q）より先に描き、奥行きを書かない。書くと、地面から2〜3mmの蓋が床の下に隠れる。
    round.material.polygonOffset=true;round.material.polygonOffsetUnits=-3;round.material.depthWrite=false;round.renderOrder=.5}
  // 外壁とその巾木。閉じた戸の奥や塔の上部に同じ光を加えない。
  const calls=posts.map(([x,z],i)=>`  levelB+=footWash(P,n,vec2(${x.toFixed(4)},${z.toFixed(4)}),${i===11?'.396':'1.22'});`).join('\n')
  wall.fragmentShader=`
float footWash(vec3 p,vec3 normalB,vec2 posB,float reachB){
  vec3 l=vec3(posB.x,.55,posB.y)-p;
  float d2=dot(l,l);
  float mask=1.-smoothstep(reachB*reachB*.21,reachB*reachB,d2);
  return mask*max(0.,dot(normalB,l))*inversesqrt(.002+d2)/(.049+d2);
}
`+wall.fragmentShader.replace(end,`
    if(P.y<1.79 && power>.001 && dist<90.){
      float levelB=0.;
      ${calls}
      result+=vec3(.094,.051,.017)*levelB*power*(1.-smoothstep(65.,90.,dist));
    }
    ${end}`)
}
function build(scene,light,ground){
  const O=at([347,408]),kit=workbench(scene,light,'トイレ8・半円の小棟と広場',...O,11,ground)
  const {strip,slab,pipe}=kit
  const porcelain=0xf2f1ed,white=0xefeded,gray=0xaba197,reveal=0x8d8c86
  // 外周の円形床は広場の舗装に含める。小棟の床と壁は引き続きここで生成。
  for(const [i,[x,z,r,n,tail,h,doors]]of units.entries()){
    const c=Math.cos(n*Math.PI/2),s=Math.sin(n*Math.PI/2),open=i<2
    const local=(u,v)=>at([x+c*u-s*v,z+s*u+c*v])
    const pt=(u,y,v)=>{const [x,z]=local(u,v);return [x,y,z]}
    const edge=(u,v,u1,v1,y,Y,w,col,stop=false,mat)=>strip(local(u,v),local(u1,v1),y,Y,w,col,mat,stop)
    // 外壁は点群の円弧、男性用の内壁は平面図の五つの直線部を使う。
    const ring=(R,div)=>i===13?[[-tail,R],[-tail,-R]]:Array.from({length:div+1},(_,j)=>[-tail-R*Math.sin(j*Math.PI/div),R*Math.cos(j*Math.PI/div)])
    const line=R=>[[0,R],...ring(R,FACES),[0,-R]]
    const outline=line(r).map(v=>local(...v))
    slab(outline,0,.131,gray,open?'内張り':'普通')
    function shell(R,y,Y,col,inside=false,div=FACES,mat='普通'){
      const a=[[0,R],...ring(R,div),[0,-R]]
      const points=[],faces=[]
      for(const [u,v]of a){
        const j=points.length
        if(j)faces.push(j-2,j-1,j,j,j-1,j+1)
        points.push(pt(u,inside?Y:y,v),pt(u,inside?y:Y,v))
      }
      kit.surface(points,faces,col,mat)
    }
    const tower=i===2||i===6,H=h-(tower?.15:DROP)
    shell(r,.129,h,white)
    // 2棟の塔の屋根。空撮と塔の内側から両方確認できる縦長の天窓を切り欠く。
    if(i===2||i===6){
      const length=i===2?17:25,half=i===2?2.95:3.18,lip=1.32
      const cap=(poly,y,Y,col)=>slab(poly.map(q=>local(...q)),y,Y,col)
      const roof=line(r-1)
      roof.push([0,-half],[-length-lip,-half],[-length-lip,half],[0,half])
      cap(roof,H-.106,H,0xbab9b6)
      cap([[0,-half],[-lip,-half],[-lip,half],[0,half]],H-.106,H,0xbab9b6)
      cap([[-lip,-half],[-length-lip,-half],[-length-lip,half],[-lip,half]],H-.058,H-.03,0x486c78)
      for(const v of [-half,half])edge(-length-lip-.24,v,-lip+.24,v,H,H+.026,.021,0x9a9e9f)
      for(const u of [-lip,-length-lip])edge(u,-half+.28,u,half-.28,H,H+.026,.021,0x9a9e9f)
      // 頂の平らな側の雨どい。中央に継ぎ目の箱。237番と動画 eBEulSMw58I で確かめた。
      edge(3.2,-r+.3,3.2,r-.3,H-.15,H,.12,0xb4b5b5);edge(3.3,-4.8,3.3,4.8,H-.19,H+.004,.145,0xbcbdbd)
    }
    // 屋根は円い壁の内側に一段低く納まり、戸口の側だけ黒い縁が見える。
    {
      if(!tower)slab(line(r-1).map(v=>local(...v)),H-.106,H,0xb4b3b1)
      const q=r-1.95
      shell(q,H,h,white,true)
      const a=line(r),b=line(q),pts=[],faces=[]
      for(let j=0;j<a.length;j++){pts.push(pt(a[j][0],h,a[j][1]),pt(b[j][0],h,b[j][1]));if(j)faces.push(2*j-2,2*j-1,2*j,2*j,2*j-1,2*j+1)}
      const [p0,p1,p2]=pts,ny=(p1[2]-p0[2])*(p2[0]-p0[0])-(p1[0]-p0[0])*(p2[2]-p0[2])
      if(ny<0)for(let j=0;j<faces.length;j+=3)[faces[j+1],faces[j+2]]=[faces[j+2],faces[j+1]]
      kit.surface(pts,faces,white)
      for(const v of [r-.98,-r+.98])edge(-.4,v,.35,v,H,h,.0756,white)
      if(!tower)edge(1.75,-r+1.4,1.75,r-1.4,H-.012,H+.022,.05,0x4d4c4f)
      if(!tower)edge(.9,-r+1.4,.9,r-1.4,H+.022,H+.03,.09,0xa9a8a8)
    }
    for(let j=1,a=line(r-.74);j<a.length;j++)kit.collide(local(...a[j-1]),local(...a[j]),.102)
    if(open){
      const R=32
      shell(R,.125,2.25,white,true,5,'内張り')
      shell(R,2.25,H-.102,0xb97447,true,5,'内張り')
      // 開放された二つの小棟で、陶器と床も既設の内壁と同じ暖色の光を受ける。
      const inside={...kit,surface:(p,f,col)=>kit.surface(p,f,col,'内張り')}
      const {urinals}=ceramicFixtures(inside,p=>p,(x,y,z)=>[x,y+.129,z])
      const points=[[0,R],...ring(R,5),[0,-R]]
      for(let j=1;j<points.length;j++){
        const [u,v]=points[j-1],[p,q]=points[j]
        kit.collide(local(u,v),local(p,q),.076)
        // 正面から見て奥と左右に二つずつ。
        if(j===3||j===5)continue
        const A=local(u,v),B=local(p,q)
        urinals(A,B,1,.006)
      }
      for(const v of [-1,1])edge(-1.78,v*R,-1.78,v*r,.13,2.26,.14,white,true)
    }
    let start=-r
    for(const [m,w]of doors){
      const lo=m-w/2,hi=m+w/2
      edge(0,start,0,lo,0,H,.138,white,true)
      edge(0,start,0,lo,0,.141,.156,gray)
      edge(0,lo,0,hi,DOOR,H,.138,white)
      edge(-1.7,lo,-1.7,hi,.113,.136,.248,0xc8c2bc)
      for(const v of [lo,hi])edge(i===3||i===12?-5.15:-3,v,1.71,v,.136,DOOR,.033,0xb4ada6)
      if(!open){
        // 88-4と88-15は戸の表面が外壁から退いた位置にある。元の歩行境界は維持。
        const recess=i===3?2.55:i===12?3.42:.58
        const setback=recess-.58
        edge(-1.3-setback,lo,-1.3-setback,hi,.14,DOOR,.047,reveal)
        kit.collide(local(-1.3,lo),local(-1.3,hi),.047)
        edge(-recess,lo+.24,-recess,hi-.24,.164,DOOR-.014,.039,porcelain)
        if(i===6||i===9){
          // 女性側の塔と正面2室。縦棒ではなく、開口の端に丸いつまみが付く。
          const v=i===6||m>0?lo+1.37:hi-1.37
          pipe(pt(-.1,.79,v),pt(.84,.79,v),.016,0x615947,'鋼板')
          pipe(pt(.84,.79,v),pt(1.33,.79,v),.026,0x726854,'鋼板')
        }else{
          pipe(pt(.7-setback,.77,hi-2),pt(.7-setback,1.14,hi-2),.012,0x6f6c65,'鋼板')
          for(const y of [.788,1.122])pipe(pt(-.12-setback,y,hi-2),pt(.7-setback,y,hi-2),.01,0x77746c,'鋼板')
        }
      }
      start=hi
    }
    edge(0,start,0,r,0,H,.138,white,true)
    edge(0,start,0,r,0,.141,.156,gray)
    if(doors.length===2)edge(0,0,-tail-r,0,.12,H-.11,.09,white,true)
  }
  courtPosts(kit)
  const boards=whiteDetails(kit,units,inWorld,FACES)
  const o=kit.end()
  boards.forEach((q,k)=>o.group.add(guideBoard(light,q,whiteSize,p=>whiteMap(p,k),'トイレ8の案内図'+(k+1),o.group.position,.80)))
  courtLight(o)
  // 実写で暖色灯が当たる小便器コーナー。照度と色温度の数値は未調査。
  const mat=o.group.children.find(v=>v.name==='内張り').material
  mat.fragmentShader=mat.fragmentShader.replace('if(kind==13){\n    // 曲面','if(P.y>.14||n.y>.87)result+=max(after,night)*vec3(.61,.423,.262)*base*(.45+.55*smoothstep(.1,2.38,P.y))*(.74+.26*max(n.y,0.)); $&')
  o.passage=(x,z)=>z<187+.292*x&&Math.hypot(x-O[0],z-O[1])<8.49
  return o
}
