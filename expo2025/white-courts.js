// X14。平面図の直線側中央、半径、方位、直線部、上端、扉の位置。
// 方位は右、下、左、上。平面図の1単位が実測で約38.8mm。
import {workbench} from './facility-kit.js'
import {ceramicFixtures} from './wall-ware.js'
const a=.0109682366,b=-.0372241764
const at=([x,z])=>[-91.2687768+a*x-b*z,167.594106+b*x+a*z]
const units=[
 [369,279,38,1,24,3.49,[[1,27]]],[320,318,38,0,26,3.05,[[0,27]]],
 [375,330,25,3,1,9,[[9,20]]],[188,356,36,0,14,2.89,[[-10,16],[10,16]]],
 [319,402,36,0,14,4.99,[[-10,16],[10,16]]],[260,463,28,1,2,3.49,[[4,20]]],
 [355,451,26,1,6,11.5,[[-8,20]]],[463,451,27,1,3,3.49,[[-5,20]]],
 [219,498,36,0,14,3.19,[[-10,16],[10,16]]],[390,495,36,2,14,4.55,[[-10,16],[10,16]]],
 [254,542,35,3,16,4.09,[[-10,16],[10,16]]],[407,571,31,0,24,2.75,[[0,24]]],
 [503,526,27,2,3,3.05,[[0,21]]],[481.5,339,30.5,3,70,2.75,[[-13,25]]]
]
export const courtyards={groups:[88],build,replaces(x,y,z){return x> -80&&x< -63.9&&z>151&&z<167.4&&y<12}}
function build(scene,light,ground){
  const O=at([347,408]),kit=workbench(scene,light,'トイレ8・半円の小棟と広場',...O,11,ground)
  const {strip,slab,pipe}=kit
  const porcelain=0xf2f1ed,white=0xefefeb,gray=0xaba197,reveal=0x8d8c86
  // 外周の円形床は広場の舗装に含める。小棟の床と壁は引き続きここで生成。
  for(const [i,[x,z,r,n,tail,h,doors]]of units.entries()){
    const c=Math.cos(n*Math.PI/2),s=Math.sin(n*Math.PI/2),open=i<2
    const local=(u,v)=>at([x+c*u-s*v,z+s*u+c*v])
    const pt=(u,y,v)=>{const [x,z]=local(u,v);return [x,y,z]}
    const edge=(u,v,u1,v1,y,Y,w,col,stop=false,mat)=>strip(local(u,v),local(u1,v1),y,Y,w,col,mat,stop)
    // 外壁は点群の円弧、男性用の内壁は平面図の五つの直線部を使う。
    const ring=(R,div)=>i===13?[[-tail,R],[-tail,-R]]:Array.from({length:div+1},(_,j)=>[-tail-R*Math.sin(j*Math.PI/div),R*Math.cos(j*Math.PI/div)])
    const line=R=>[[0,R],...ring(R,20),[0,-R]]
    const outline=line(r).map(v=>local(...v))
    slab(outline,0,.131,gray,open?'内張り':'普通')
    slab(outline,h-.106,h,white)
    function shell(R,y,Y,col,inside=false,div=20,mat='普通'){
      const a=[[0,R],...ring(R,div),[0,-R]]
      const points=[],faces=[]
      for(const [u,v]of a){
        const j=points.length
        if(j)faces.push(j-2,j-1,j,j,j-1,j+1)
        points.push(pt(u,inside?Y:y,v),pt(u,inside?y:Y,v))
      }
      kit.surface(points,faces,col,mat)
    }
    shell(r,.129,h,white)
    slab(line(r+.114).map(v=>local(...v)),h,h+.039,0xbab9b6)
    for(let j=1,a=line(r-.74);j<a.length;j++)kit.collide(local(...a[j-1]),local(...a[j]),.102)
    if(open){
      const R=32
      shell(R,.125,2.25,white,true,5,'内張り')
      shell(R,2.25,h-.102,0xb97447,true,5,'内張り')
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
      edge(0,start,0,lo,0,h,.138,white,true)
      edge(0,start,0,lo,0,.141,.156,gray)
      edge(0,lo,0,hi,2.26,h,.138,white)
      edge(-1.7,lo,-1.7,hi,.113,.136,.248,0xc8c2bc)
      for(const v of [lo,hi])edge(-3,v,1.71,v,.136,2.26,.033,0xb4ada6)
      if(!open){
        edge(-1.3,lo,-1.3,hi,.14,2.26,.047,reveal,true)
        edge(-.58,lo+.24,-.58,hi-.24,.164,2.246,.039,porcelain)
        pipe(pt(.7,.77,hi-2),pt(.7,1.14,hi-2),.012,0x6f6c65,'鋼板')
        for(const y of [.788,1.122])pipe(pt(-.12,y,hi-2),pt(.7,y,hi-2),.01,0x77746c,'鋼板')
      }
      start=hi
    }
    edge(0,start,0,r,0,h,.138,white,true)
    edge(0,start,0,r,0,.141,.156,gray)
    edge(0,-r,0,r,h,h+.034,.16,0xbebdb9)
    if(doors.length===2)edge(0,0,-tail-r,0,.12,h-.11,.09,white,true)
  }
  const o=kit.end()
  // 実写で暖色灯が当たる小便器コーナー。照度と色温度の数値は未調査。
  const mat=o.group.children.find(v=>v.name==='内張り').material
  mat.fragmentShader=mat.fragmentShader.replace('if(kind==13){\n    // 曲面','if(P.y>.14||n.y>.87)result+=max(after,night)*vec3(.61,.423,.262)*base*(.45+.55*smoothstep(.1,2.38,P.y))*(.74+.26*max(n.y,0.)); $&')
  o.passage=(x,z)=>z<187+.292*x&&Math.hypot(x-O[0],z-O[1])<8.49
  return o
}
