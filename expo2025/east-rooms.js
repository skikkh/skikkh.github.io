// 東ゲート東棟。会期中点群の床高を基準とし、既存の屋根と取り合う。
// WC36・38 は前室、WC37 は迷子／ベビーセンター側の窓列。
import {workbench} from './facility-kit.js'
import {plan,elevation,finish} from './gate-room-kit.js'
const first=plan(646,-119,39.15),second=plan(626,-93,39.15),third=plan(605,-69,39.15)
function east1(kit){
  const {aside,above,front,side,windowrow,board,lobby}=elevation(kit,first)
  const z=-10.87
  above(-27.245,28.095,z,4.205)
  for(const [a,b]of [[-27.245,-21.205],[-17.62,-6.7],[-5.17,5.84],[7.45,28.095]])aside(a,b,z)
  for(const x of [-27.19,28.03])side(x,z-.412,z,null,2.59,0x595659,.11,'外壁')
  lobby(-21.205,-17.62,z,2.18,[[-21.065,-19.61],[-19.19,-17.79]],[[-19.4,.327,.45]])
  board(-21.89,z)
  // 2か所は 0.4 m 奥に実測面がある。閉じたままにする。
  for(const [a,b]of [[-6.7,-5.17],[5.84,7.45]]){
    front(a,b,z+.056,2.29,2.59)
    front(a,b,z+.42,null,2.3,0x676567,.081,'普通')
    for(const x of [a,b])side(x,z,z+.42,null,2.3,0x8b8781,.044,'鋼板')
    front(a,b,z+.244,2.287,2.32,0x958f89,.338,'普通')
  }
  windowrow(-4.91,5.52,z,12,2.28,2.55)
  windowrow(13.12,26.48,z,15,2.28,2.55)
}
function east2(kit){
  const {front,side,windowrow}=elevation(kit,second)
  const z=14.744
  front(-28.18,27.12,z-.066,null,2.59)
  front(-28.18,27.12,15.025,2.59,4.383,0x656369,.619)
  front(-28.18,27.12,15.317,4.372,4.414,0x494747,.092,'鋼板')
  for(const x of [-28.125,27.064])side(x,z-.057,15.331,null,2.59,0x58575a,.109,'外壁')
  // 実写の引き戸と欄間。公衆トイレの位置は施設内までしか確認できない。
  for(const [l,r,n]of [[-25.65,-18.55,8],[-16.7,-9.45,8],[-6.85,-2.35,5],[-.45,8.45,10]]){
    windowrow(l,r,z,n,.079,2.033,1)
  }
  for(const [l,r,n]of [[-19.24,-2.32,19],[-.45,13.69,16],[21.24,22.89,2]])windowrow(l,r,z,n,2.195,2.563,1)
  for(const [l,r,n]of [[-18.43,-9.76,10],[-7.58,-2.39,6],[1.33,4.67,4],[5.04,8.21,4],[10.3,13.68,4],[17.51,22.75,6],[24.71,26.28,2]])windowrow(l,r,-15.092,n,2.212,2.562)
  for(const [l,r,n]of [[-18.43,-9.76,5],[-7.58,-2.39,3],[1.33,4.67,2],[10.3,13.68,2],[17.51,22.75,3]])windowrow(l,r,-15.092,n,.823,1.823)
  front(-28.17,27.06,15.317,2.577,2.622,0x444142,.07,'鋼板')
}
function east3(kit){
  const {pos}=third
  const {front,aside,side,board,lobby}=elevation(kit,third)
  const z=-7.52
  // 斜めに分割された上部の一面まで同じ仕上げにする。右半分の既存窓は保持。
  const p=(u,y,v)=>{const [x,w]=pos(u,v);return [x,y,w]}
  kit.surface([p(-27.09,4.18,z-.408),p(.61,2.71,z-.408),p(.61,2.59,z-.408),p(-27.09,2.59,z-.408),p(28.22,4.18,z-.408)],[0,1,2,0,2,3,0,4,1],0x656369,'外壁')
  front(-27.09,.61,z-.177,2.576,2.601,0x4e494a,.465,'鋼板')
  aside(-27.09,-13.77,z);aside(-8.52,.61,z)
  for(const x of [-27.036,.553])side(x,z-.409,z,null,2.59,0x595659,.109,'外壁')
  lobby(-13.77,-8.52,z,3.45,[[-13.59,-12.22],[-11.78,-10.45],[-10.04,-8.645]],[[-12.055,.271,.87],[-10.226,.29,.88]])
  board(-14.46,z)
}
function build(scene,light,ground){
  const kit=workbench(scene,light,'東棟トイレ E31 E32 E33',626,-93,75,ground)
  east1(kit);east2(kit);east3(kit)
  const out=finish(kit.end())
  out.passage=(x,z)=>{
    if(Math.abs(x-626)>66||Math.abs(z+93)>66)return false
    const [a,b]=first.uv(x,z)
    if(a> -21.19&&a< -17.64&&b> -12.28&&b< -8.69)return true
    const [u,v]=third.uv(x,z)
    return u> -13.77&&u< -8.52&&v> -8.77&&v< -4.07
  }
  return out
}
export const eastRooms={groups:[0],build,
  replaces(x,y,z){
    if(y>4.42||y<-.1)return false
    const [a,b]=first.uv(x,z)
    if(a> -27.38&&a<28.28&&Math.abs(b+11.26)<.11)return true
    const [r,t]=second.uv(x,z)
    if(r> -28.32&&r<27.26&&Math.abs(t-15.33)<.085)return true
    const [u,v]=third.uv(x,z)
    return u> -27.15&&(u<.75||u>28.175&&u<28.265&&y>4.11)&&Math.abs(v+7.925)<.086
  }}
