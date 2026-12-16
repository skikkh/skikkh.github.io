// 東西ゲートの路面サイン。入場側から見た輪郭を cm で記録。
// 軸は gates.js。西の正面実写を点群地表色に射影し、両斜めの実写で開口を照合。
// 向きで図柄を入れ替えず、色の境界で面を分割。文字の中を元の舗装が通る。
import {fitWestSign} from './west-court.js'
import * as T from './lib/three.module.min.js'

function contour(coords){
  const p=[]
  for(let i=0;i<coords.length;i+=2)p.push(new T.Vector3(coords[i],coords[i+1],0))
  const curve=new T.CatmullRomCurve3(p,true)
  return curve.getPoints(p.length*6).slice(0,-1).map(q=>new T.Vector2(q.x,q.y))
}
function oval(x,y,a,b,degrees=0){
  const t=degrees*Math.PI/180,c=Math.cos(t),s=Math.sin(t)
  return Array.from({length:40},(_,k)=>{
    const u=a*Math.cos(k*Math.PI/20),v=b*Math.sin(k*Math.PI/20)
    return new T.Vector2(x+c*u-s*v,y+s*u+c*v)
  })
}
function signGeometry(){
  const red=[.938,.139,.137],blue=[.025,.692,.889],white=[.965,.969,.962]
  const vertices=[],colors=[],index=[]
  function face(rgb,outer,holes=[]){
    const offset=vertices.length/3
    const triangles=T.ShapeUtils.triangulateShape(outer,holes)
    for(const ring of [outer,...holes])for(const p of ring){
      vertices.push((p.x-550)*.01,0,(p.y-125)*.01)
      colors.push(...rgb)
    }
    for(const [a,b,c] of triangles)index.push(offset+a,offset+c,offset+b)
  }
  function mark(rgb,path,eye,dot,hole,split){
    const holes=hole?[contour(hole)]:[]
    if(eye){
      const iris=oval(...eye)
      holes.push(iris)
      const pupil=dot?oval(...dot):null
      face(white,iris,pupil?[pupil]:[])
      if(pupil)face(blue,pupil)
    }
    const shape=contour(path)
    if(split){
      // W の左葉の首で分ける。穴から遠い凹部へ三角形が飛ぶのを防ぐ。
      const [a,b]=split.map(i=>i*6)
      face(rgb,shape.slice(a,b+1))
      face(rgb,[...shape.slice(b),...shape.slice(0,a+1)],holes)
    }else face(rgb,shape,holes)
  }
  mark(red,[71,126,77,115,95,110,115,114,129,126,133,145,127,165,110,178,87,177,74,166,77,152,102,138,99,133,77,133],
    [102,159,11.6,10.2,-22],[106,157,5.5,5.5])
  mark(red,[140,87,146,46,164,19,184,9,201,14,208,30,202,45,183,66,178,82,179,91,185,92,205,70,219,66,231,73,233,104,242,107,251,99,261,78,271,80,281,99,282,123,271,147,255,160,235,161,221,150,207,115,199,112,191,120,182,150,173,159,162,155,149,133],
    [196.4,29.4,9,14.6,-3],[200.7,29.4,4,7],null,[10,27])
  mark(red,[293,98,302,84,321,78,356,78,374,82,380,91,375,100,354,98,332,102,328,110,359,113,365,120,359,129,333,132,331,141,344,146,364,143,371,151,362,166,338,171,310,168,292,158,290,144,303,121])
  mark(red,[368,176,375,159,375,131,379,108,389,85,400,74,411,74,416,83,403,110,399,131,403,144,425,144,431,156,426,166,395,170],
    [424,153,5.2,8.6,-15],[425.4,151,2.1,4,-15])
  mark(red,[440,129,447,106,470,84,499,75,530,78,546,90,545,101,538,111,541,128,534,135,520,136,513,125,520,106,504,103,480,109,466,121,467,134,480,146,514,150,536,142,545,144,550,155,543,166,517,171,482,167,455,155],
    [519.8,126,4.8,8.6,-17],[518.1,125,2.05,3.95,-20])
  mark(red,[556,122,562,98,579,79,604,72,632,76,657,89,672,107,675,134,665,157,643,173,617,178,590,173,567,157],
    [583,90,16,9.3,-36],[580,87,8.4,3.9,-30],[590,128,593,111,606,99,623,97,639,103,648,119,646,139,634,154,616,159,599,152])
  mark(red,[689,132,696,108,712,94,737,88,770,96,797,92,818,98,831,114,832,143,821,162,803,173,790,172,781,160,785,146,799,134,802,122,795,115,781,115,764,124,739,107,726,113,723,130,731,145,762,149,774,159,771,169,757,176,731,174,706,162],
    [790.3,160.7,6.4,11.5,-20],[788.3,161.1,2.6,5.8,-14])
  mark(red,[847,124,853,95,869,72,888,61,900,64,904,78,876,111,880,117,904,113,914,123,909,139,888,151,887,160,898,164,939,146,955,156,955,171,939,185,908,192,876,189,858,175],
    [934,157,16,7.6,-5],[935,153.5,7.7,3.3,-5])
  mark(red,[795,246,803,233,833,216,842,195,866,207,914,221,953,216,988,192,1001,160,997,143,980,133,957,132,931,134,919,126,920,113,935,99,966,92,1005,93,1034,102,1051,124,1054,158,1038,192,1005,221,960,238,909,245,845,236],
    [935,124,14.1,7.3,10],[934,127,7.2,3,9])
  mark(blue,[169,222,177,216,205,211,257,193,281,195,291,207,288,219,275,226,244,212,232,219,215,244,208,244,205,229,192,228],
    [284.8,208,4.8,9.5,-7],[287,207,1.7,4.8,-6])
  mark(blue,[353,38,357,28,374,21,429,28,482,26,483,32,468,40,451,44,453,57,447,59,420,43,400,39,377,52,361,51],
    [358.5,37.7,4.1,8.8,-5],[357,38,1.76,4.5,-5])
  mark(blue,[639,217,652,199,675,186,692,188,697,195,692,212,750,204,751,210,730,223,683,234,656,235,643,231],
    [655,225.9,15.4,7.2,15],[653,229,7.6,3.1,15])
  mark(blue,[914,52,921,33,935,25,945,29,962,51,980,70,977,76,946,79,925,75,916,65],
    [926,64,6.4,13.8,-43],[923.4,66,2.9,6.5,-43])
  face(white,contour([309,207,316,191,343,185,364,176,364,183,352,195,346,216,331,224,317,222]),[oval(313,208,2.3,5.7)])
  face(blue,oval(313,208,2.3,5.7))
  face(white,contour([582,53,590,42,625,31,658,30,686,36,702,53,702,72,690,85,672,85,642,63,617,55]),[oval(688,63,5.7,4.6)])
  face(blue,oval(688,63,5.7,4.6))
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.setIndex(index)
  geom.computeVertexNormals()
  return geom
}
export function gateGreeting(parent,light,east){
  const mat=light.material(1,null,[1,1,1],true)
  // 本体の路面照明、雨の鏡面反射、影を共用。舗装の細粒だけを透かす。
  mat.fragmentShader=mat.fragmentShader.replace('vitrified=(1.-max(leafCover,green))',
    'base=col*(.921+.127*sampleGrit.r+.052*luma(base));\n    vitrified=(1.-max(leafCover,green))')
  mat.side=T.FrontSide
  mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2
  const sign=new T.Mesh(signGeometry(),mat)
  sign.name=(east?'東':'西')+'門・Welcome と Good bye'
  sign.position.set(east?-2:-.21,0,east?-28.30:-25.04)
  if(!east)fitWestSign(sign)
  parent.add(sign)
  return sign
}
