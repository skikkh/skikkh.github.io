// 門の内法・梁裏の開口と同じ水面基準に合わせる。測光面の座標系は維持する。
import {cladding,frame} from './arch-layout.js'
const slot=cladding().find(f=>f.kind==='slot').points
const center=slot.reduce((a,p)=>a+p[2],0)/slot.length
export const waterPath=`
const float sill=${slot[0][1].toFixed(6)};
const float span=${frame.opening.toFixed(6)};
const float turn=${frame.skew.toFixed(7)};
vec3 curtainPoint(float side,float height,float depth){
  vec2 xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*vec2(side*span*.5,${center.toFixed(6)}+depth);
  return vec3(xz.x-.06,height-.1,xz.y+.05);
}
float fallTime(float distanceM){
  return sqrt(max(0.,distanceM)/4.905);
}
// 上昇側の水は先端で減速する。落下側と同じ自由落下式を頂点から逆に読む。
float risingTime(float h,float top){
  return fallTime(top)-fallTime(top-h);
}
// 門上の測光原点と屋根との段差だけを補う。左右の扇は従来の水面上の原点。
float fanBase(float height){
  return height>31.?${(frame.top-17.88).toFixed(6)}:0.;
}
float fanDepth(float x,float width){
  float s=x/(width*.5);
  return 1.7*s*s;
}
`
