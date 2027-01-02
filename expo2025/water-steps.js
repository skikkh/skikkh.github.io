// F43 トイレ6。上りと下りで位置が一致する2列の階段と、直下の地上通路。
import {workbench} from './facility-kit.js'
import {washFittings} from './ext-w-fabric-wash.js'
import {roomFittings,roomArrows,ceiling} from './ext-w-steps-room.js'
import {stepsFinish} from './ext-w-steps-wood.js'
import {stepStream,inBridge,inPond} from './ext-w-steps-stream.js'
import {surfaces} from './ext-w-metal.js'
import {doors,stepSigns,stepBoards} from './ext-w-steps-signs.js'
const t=.0705,c=Math.cos(t),s=Math.sin(t),cx=67.75,cz=-178.53
const world=(x,z)=>[cx+x*c-z*s,cz+z*c+x*s]
const inv=(x,z)=>[(x-cx)*c+(z-cz)*s,(z-cz)*c-(x-cx)*s]
const pt=(x,y,z)=>{const [u,v]=world(x,z);return [u,y,v]}
const timber=0xb39580
function stair(X,Z,eye){
  if(Math.abs(X-cx)>20||Math.abs(Z-cz)>10)return
  const [x,z]=inv(X,Z)
  if(inBridge(x,z)&&!(eye>3))return .075
  const flight=z> -4.185&&z< -2.259||z>.611&&z<2.524
  const over=eye>3.56&&eye<8.58
  if(x< -9.55||x>14.11||z< -5.25||z>3.63)return
  if(x< -1.14){
    if(!flight){
      if(over||x< -1.388&&z> -2.259&&z< -2.022||x< -1.388&&z>.36&&z<=.611)return false
      return
    }
    if(x> -3.01&&!over&&Number.isFinite(eye)&&eye<2.47)return false
  }else{
    if(!over)return
    if(x>13.32||z< -4.133||z>2.487||x<-.731&&!flight)return false
  }
  // 乗り上げ判定は歩行用の踏面と同じ段の上端を使用する。
  if(x< -9.16)return .12
  if(x<2.927)return .27+.15*Math.floor((x+9.16)/.5036)
  if(x<5.376)return 3.87
  return 4.02+.15*Math.floor((x-5.376)/.5036)
}
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ6・水の階段',cx,cz,24,ground)
  const {pipe,strip}=kit
  stepStream(kit,{world,pt})
  // 入口の上部を維持しつつ、通路幅だけ開ける。
  for(const z of [-1.851,.186])strip(world(-9.51,z),world(-1.22,z),null,.117,.043,timber,'普通',true)
  roomFittings(kit,{world,pt,...washFittings({...kit,surface:(a,b,col,kind='灯の下')=>kit.surface(a,b,col,kind)},(x,z)=>world(x,z),q=>q)})
  // 外から直接入る戸。既存の引き込み面を残し、取手・閉鎖時の戸面を加える。
  for(const [u,v,z]of doors)strip(world(u+.024,z+.018),world(v-.024,z+.018),.055,1.977,.026,0x72857d,'普通',true)
  const plates=stepSigns(kit,{world,pt})
  // 南から撮影された夜景。既設の金属手すりの下向き光と、向かいの板壁を伝う間接光。
  // 斜面・踊り場・斜面に分ける。区切りは器具の分割数ではない。
  const wash=(z,path,flux,range,soft,axis)=>{
    const [dy,dz]=axis
    for(let i=1;i<path.length;i++){
      const [a,y]=path[i-1],[b,h]=path[i]
      light.rig.line(pt(a,y,z),pt(b,h,z),flux.map(q=>q*Math.hypot(b-a,h-y)),range,soft,.64,[-dz*s,dy,dz*c])
    }
  }
  wash(2.791,[[-9.05,1.063],[3.45,4.744],[5.346,4.744],[14.69,7.5]],[.875,.744,.487],2.626,.378,[-.59,-1])
  wash(-6.298,[[-9.49,1.34],[3.447,5.207],[5.34,5.207],[18.25,9.03]],[.201,.159,.094],1.27,.195,[-.54,-1])
  // 入口側は青い小庇の内側から木の壁へ向く既存の光。外の通路に抜ける分を絞る。
  wash(6.143,[[-3.079,2.085],[15.397,2.085]],[.729,.544,.383],2.524,.396,[-.825,-1])
  // 室内の線状の灯り。天井に沿って3列。
  for(const z of [-5.6,-2.7,1.0])for(const [a,b]of [[-.8,2.7],[3.1,6.4],[6.8,10.1],[10.5,z>0?13.8:15.6]])
    light.rig.line(pt(a,ceiling(a)-.09,z),pt(b,ceiling(b)-.09,z),[3.6,3.2,2.6].map(q=>q*(b-a)),9,.6,.9)
  // 東の斜めの壁の縦の管。写真の絵から立体へ。
  pipe(pt(18.55,.04,-6.24),pt(18.55,7.74,-6.24),.045,0xa9a395,'鋼板')
  pipe(pt(18.55,7.74,-6.24),pt(18.44,7.80,-6.27),.045,0xa9a395,'鋼板')
  pipe(pt(18.55,3.16,-6.24),pt(18.55,3.30,-6.24),.062,0xa9a395,'鋼板')
  const item=kit.end()
  for(const mesh of item.group.children)if(mesh.name==='鋼板'){
    mesh.material.fragmentShader=mesh.material.fragmentShader.replace('vec3 skyTone=atmosphere(steelView);','vec3 skyTone=(P.y<1.25?vec3(.43,.399,.371):atmosphere(steelView));')
  }
  surfaces(item.group,['水','板']);surfaces(item.group,['灯の下'],{fill:.10});surfaces(item.group,['灯'],{fill:1.5});surfaces(item.group,['室内の杉'],{fill:.10,place:[c,s]});surfaces(item.group,['梁'],{fill:.10,place:[s,-c]})
  stepBoards(item.group,light,plates)
  roomArrows(item.group,light,{world})
  item.stair=stair
  item.passage=(x,z)=>{
    if(Math.abs(x-cx)>21||Math.abs(z-cz)>10)return false
    const [a,b]=inv(x,z)
    if(inPond(a,b)&&!inBridge(a,b))return false
    if(inBridge(a,b)&&b<5.2)return true
    if(a>=-9.92&&a<.08&&b> -1.676&&b<.011)return true
    if(a> -11.6&&a< -9.41&&b> -4.1&&b<2.51)return true
    return a> -1.08&&a<15.36&&b> -6.365&&b<2.526&&a<17.65-.23*(b+6.35)
  }
  return item
}
export const waterSteps={groups:[17],build,finish:stepsFinish,
  replaces(x,y,z){
    const [a,b]=inv(x,z)
    // 入口の奥をふさいでいた、低い天井と行き止まりの壁の箱。
    if(Math.abs(y-.035)<.015||Math.abs(y-1.978)<.015){
      if(Math.abs(b-1.22)<.06&&(Math.abs(a-14.12)<.05||Math.abs(a-16.44)<.05))return true
      if(Math.abs(b-5.46)<.03&&(Math.abs(a-14.05)<.05||Math.abs(a-15.43)<.05))return true
    }
    return Math.abs(a+1.196)<.031&&b>=-1.875&&b<.21&&y<3.89
  }
}
