// 051 固定掲示。Kaze-80、81で確認したNAGATA。印刷の黒と白は同一平面で三角形を共有しない。
// 右掲示を130×25の正規化座標に直した輪郭。Aの中抜きとGの斜めの切り口を保持。
import * as T from './lib/three.module.min.js'
function shapes(){
  const white=new T.Shape([new T.Vector2(0,0),new T.Vector2(0,25),new T.Vector2(130,25),new T.Vector2(130,0)])
  const ink=[],paper=[white]
  function add(points,counter){
    const ring=points.map(([x,y])=>new T.Vector2(x,25-y))
    const glyph=new T.Shape(ring)
    white.holes.push(new T.Path(ring))
    if(counter){
      const inner=counter.map(([x,y])=>new T.Vector2(x,25-y))
      glyph.holes.push(new T.Path(inner))
      paper.push(new T.Shape(inner))
    }
    ink.push(glyph)
  }
  add([[6,4.4],[10.8,4.4],[19.2,14.1],[19.2,4.4],[24,4.4],[24,20.9],[19.3,20.9],[10.9,11.3],[10.9,20.9],[6,20.9]])
  for(const x of [26.6,68.6,104]){
    add([[x,20.9],[x+7.4,4.4],[x+13,4.4],[x+20.4,20.9],[x+15.1,20.9],[x+13.8,17.7],[x+6.5,17.7],[x+5.2,20.9]],
        [[x+10.2,8.6],[x+7.9,14.2],[x+12.5,14.2]])
  }
  const g=[]
  for(let j=0;j<=36;j++){
    const t=(-52-308*j/36)*Math.PI/180
    g.push([57.5+10.3*Math.cos(t),12.6+9.2*Math.sin(t)])
  }
  g.push([67.8,9.1],[58,12.1],[58,14.8],[63,13.5])
  for(let j=0;j<=32;j++){
    const t=(10+298*j/32)*Math.PI/180
    g.push([57.5+5.9*Math.cos(t),12.6+5.5*Math.sin(t)])
  }
  add(g)
  add([[88.2,4.4],[105.8,4.4],[105.8,8.4],[99.4,8.4],[99.4,20.9],[94.5,20.9],[94.5,8.4],[88.2,8.4]])
  return [paper,ink]
}
export function arenaBoards(wings,pieces){
  const [paper,ink]=shapes()
  for(const [shapes,color] of [[paper,0xf4f5f6],[ink,0x181c25]]){
    const surface=pieces(9,new T.ShapeGeometry(shapes))
    for(const {board:[a,b,l,h,z]} of wings)surface(a,l,z,(b-a)/130,(h-l)/25,1,color)
  }
}
