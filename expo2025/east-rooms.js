// 東ゲート東棟。会期中点群の床高を基準とし、既存の屋根と取り合う。
// WC36・38 は前室、WC37 は迷子／ベビーセンター側の窓列。
import {workbench} from './facility-kit.js'
import {plan,elevation,finish} from './gate-room-kit.js'
import {eastEntry,eastBoards} from './ext-w-east3.js'
const first=plan(646,-119,39.15),second=plan(626,-93,39.15),third=plan(605,-69,39.15)
// 近景（service-east-wing.js）が出ている間は隠す、東棟2の入口の窓。
export const eastFront={far:null}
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
  // 軒の下端2.88m、側面の壁が軒より0.57m奥にあることは East-001・011 から。
  // u=3.11〜4.89 はヤマト運輸 東ゲート店の扉。衝突線だけを切り、遠景の壁は残す。
  front(-27.62,-25.65,z-.066,null,2.9);front(-25.65,-18.55,z-.066,2.0,2.9);front(-18.55,3.11,z-.066,null,2.9);front(3.11,4.89,z-.066,0,2.9);front(4.89,27.12,z-.066,null,2.9)
  front(-28.18,27.12,15.025,2.87,4.383,0x656369,.619)
  front(-28.18,27.12,15.317,4.372,4.414,0x494747,.092,'鋼板')
  side(27.064,z-.057,15.331,null,2.9,0x58575a,.109,'外壁')
  side(-27.56,-15.07,z-.01,null,2.9,0x5b514d,.12,'外壁');side(-27.93,-15.07,15.33,2.87,4.383,0x6a605b,.52,'外壁');side(-28.17,-15.07,15.33,4.372,4.414,0x494747,.07,'鋼板');side(-27.63,-15.07,z,0,.081,0x3c393a,.02)
  // 側面の高窓。手前の4枚は実写。奥は2枚組の窓が約0.11mの壁をはさんで3つずつ2組（実写94-0と94-1の2枚から解き、位置のずれは2cm以内）。
  // 奥の組の左の2つは柱と看板に一部が隠れ、幅は手前の3つと同じとした。
  for(const [a,b,n]of [[7.36,10.84,4],...[4.55,2.78,1.04,-2.51,-4.27,-6.03].map(v=>[v-.78,v+.78,2])]){
    side(-27.62,a,b,2.2,2.63,0x364048,.03,'窓')
    for(let i=0;i<=n;i++){const v=a+i*(b-a)/n;side(-27.63,v-.045,v+.045,2.16,2.67,0x9a8269,.07,'鋼板')}
    for(const y of [2.17,2.66])side(-27.63,a-.045,b+.045,y-.03,y+.03,0x9a8269,.075,'鋼板')
  }
  // 実写の引き戸と欄間。公衆トイレの位置は施設内までしか確認できない。
  front(-25.65,-18.55,z+.048,.11,2.0,0x364048,.032,'窓口')
  for(let i=0;i<=8;i++){const x=-25.65+i*.8875;front(x-.026,x+.026,z+.048,.079,2.033,0xbbb4a8,.076,'鋼板')}
  for(const y of [.079,2.033])front(-25.67,-18.53,z+.048,y-.029,y+.029,0xbbb4a8,.08,'鋼板')
  for(const [l,r,n]of [[-16.7,-9.45,8],[-6.85,-2.35,5],[-.45,8.45,10]]){
    windowrow(l,r,z,n,.079,2.033,1)
  }
  for(const [l,r,n]of [[-24.7625,-2.32,25],[-.45,13.69,16],[21.24,22.89,2]])windowrow(l,r,z,n,2.195,2.563,1)
  windowrow(-25.65,-24.7625,z,1,2.05,2.61,1)
  for(const [l,r,n]of [[-18.43,-9.76,10],[-7.58,-2.39,6],[1.33,4.67,4],[5.04,8.21,4],[10.3,13.68,4],[17.51,22.75,6],[24.71,26.28,2]])windowrow(l,r,-15.092,n,2.212,2.562)
  for(const [l,r,n]of [[-18.43,-9.76,5],[-7.58,-2.39,3],[1.33,4.67,2],[10.3,13.68,2],[17.51,22.75,3]])windowrow(l,r,-15.092,n,.823,1.823)
  front(-28.17,27.06,15.317,2.857,2.902,0x444142,.07,'鋼板')
}
function east3(kit,ground){
  const {pos}=third
  const {front,aside,side}=elevation(kit,third)
  const z=-7.52
  // 広場に向く端と、南西の通路側。軒は0.5m出て、壁はその奥（East-012から）。
  side(-26.53,-7.62,7.42,null,2.83,0x5f5f62,.12,'外壁');side(-26.84,-7.92,7.92,2.8,4.19,0x6c6d71,.5,'外壁')
  front(-26.59,28.2,7.36,null,2.83,0x5b5552,.12);front(-26.6,28.22,7.67,2.8,4.19,0x77706b,.5)
  side(-27.06,-7.92,7.92,4.17,4.215,0x46464a,.07,'鋼板');front(-27.09,28.22,7.89,4.17,4.215,0x46464a,.07,'鋼板')
  // 斜めに分割された上部の一面まで同じ仕上げにする。右半分の既存窓は保持。
  const p=(u,y,v)=>{const [x,w]=pos(u,v);return [x,y,w]}
  kit.surface([p(-27.09,4.18,z-.408),p(.61,2.71,z-.408),p(.61,2.59,z-.408),p(-27.09,2.59,z-.408),p(28.22,4.18,z-.408)],[0,1,2,0,2,3,0,4,1],0x656369,'外壁')
  front(-27.09,.61,z-.177,2.576,2.601,0x4e494a,.465,'鋼板')
  aside(-26.59,-13.77,z);aside(-8.52,.61,z)
  for(const x of [-26.535,.553])side(x,z-.409,z,null,2.59,0x595659,.109,'外壁')
  eastEntry(kit,{front,side,aside},pos,ground)
}
function build(scene,light,ground){
  const kit=workbench(scene,light,'東棟トイレ E31 E32 E33',626,-93,75,ground)
  east1(kit);east2(kit);east3(kit,ground)
  const out=finish(kit.end()),far=out.group.getObjectByName('窓口')
  far.material=out.group.getObjectByName('窓').material;eastFront.far=far
  eastBoards(light,third.pos,out.group)
  out.passage=(x,z)=>{
    if(Math.abs(x-626)>66||Math.abs(z+93)>66)return false
    const [a,b]=first.uv(x,z)
    if(a> -21.19&&a< -17.64&&b> -12.28&&b< -8.69)return true
    const [u,v]=third.uv(x,z)
    return u> -13.77&&u< -8.52&&v> -8.77&&v< -4.07||u> -8.6&&u< -6.05&&v> -7.2&&v< -5.28
  }
  return out
}
// 東棟2・3の広場側の端と、東棟3の通路側にあった、上から下まで1枚の仮の外壁。
const flank=(x,z)=>Math.abs(second.uv(x,z)[0]+28.195)<.07
const plain=(x,y,z)=>{const [u,v]=third.uv(x,z);return y<4.42&&flank(x,z)&&Math.abs(second.uv(x,z)[1])<15.5||u> -27.2&&u<28.4&&Math.abs(v)<8.1&&y<4.42}
export const eastRooms={groups:[0],build,
  replaces:(x,y,z)=>faces(x,y,z)||plain(x,y,z),
  vertical(pos,...tri){
    const q=tri.map(i=>[pos.getX(i),pos.getY(i),pos.getZ(i)]);if(q.every(p=>faces(...p)))return true
    if(q.every(p=>flank(p[0],p[2])))return true
    const w=q.map(([x,,z])=>third.uv(x,z));return w.every(p=>Math.abs(p[0]+27.09)<.07)||w.every(p=>Math.abs(p[1]-7.915)<.07)
  }}
function faces(x,y,z){
    if(y>4.42||y<-.1)return false
    const [a,b]=first.uv(x,z)
    if(a> -27.38&&a<28.28&&Math.abs(b+11.26)<.11)return true
    const [r,t]=second.uv(x,z)
    if(r> -28.32&&r<27.26&&Math.abs(t-15.33)<.085)return true
    const [u,v]=third.uv(x,z)
    return u> -27.15&&(u<.75||u>28.175&&u<28.265&&y>4.11)&&Math.abs(v+7.925)<.086
}
