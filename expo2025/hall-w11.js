// W11 EXPOメッセ「WASSE」の館内。イベントホール2に代表の催事（会期中の「未来…ロボットWEEK」）を、
// イベントホール1に図面と公式の館内画像にある常設の姿を組む。外装は messe.js のまま、
// 入口の仮の奥板を外して戸を開くだけにし、離れるときに元の配置へ戻す。
import * as T from './lib/three.module.min.js'
import {firstPrint} from './panel-print.js'
import {kit,hallMaterial,shadeMaterial,shades} from './hall-w11-kit.js'
import {shell,roof} from './hall-w11-frame.js'
import {event} from './hall-w11-event.js'
import {printSheet} from './hall-w11-print.js'
import {doorsU,opened,doorV,toLocal,hallFloor} from './hall-w11-plan.js'

// 外装の部材は「庇と入口　W11」の群に、plan と同じ枠で並ぶ。
// 奥板と仮の柱は4か所とも外し、開ける3か所は戸板8枚ずつを内側へ回す。
export function entranceParts(group){
  const moves=[]
  for(const mesh of group.children){
    if(!mesh.isInstancedMesh||!mesh.instanceMatrix.array)continue
    const a=mesh.instanceMatrix.array
    for(let i=0;i<mesh.count;i++){
      const e=16*i,u=a[e+12],y=a[e+13],v=a[e+14]
      if(v>-1.05||v<-6.4||y>2.95)continue
      const g=doorsU.findIndex(c=>Math.abs(u-c)<2.76)
      if(g<0)continue
      const c=doorsU[g],w=Math.hypot(a[e],a[e+1],a[e+2]),h=Math.hypot(a[e+4],a[e+5],a[e+6])
      const plate=v<-6.1&&w>5&&h>3,post=Math.abs(v+5.4)<.03&&Math.abs(Math.abs(u-c)-1.776)<.01
      if(plate||post){moves.push({mesh,i,old:a.slice(e,e+16)});continue}
      // 中央の固定ガラスと、戸枠の縦材は動かさない。
      if(!opened[g]||v<doorV-.06||v>doorV+.16||y<.08||y>2.2||Math.abs(u-c)<.3)continue
      const pair=c+Math.sign(u-c)*1.235,off=u-pair
      if(Math.abs(off)>.6)continue
      moves.push({mesh,i,old:a.slice(e,e+16),hinge:pair+Math.sign(off)*1.0,turn:Math.sign(off)})
    }
  }
  return moves
}
function openEntrance(group){
  const moves=entranceParts(group),m=new T.Matrix4(),r=new T.Matrix4(),p=new T.Matrix4()
  const touched=new Set(moves.map(q=>q.mesh))
  const flush=()=>{for(const q of touched)q.instanceMatrix.needsUpdate=true}
  for(const {mesh,i,old,hinge,turn} of moves){
    if(!turn){mesh.instanceMatrix.array.fill(0,16*i,16*i+12);continue}
    // 蝶番を軸に、館内側へ88度。
    m.fromArray(old).premultiply(p.makeTranslation(-hinge,0,-doorV)).premultiply(r.makeRotationY(-turn*88*Math.PI/180)).premultiply(p.makeTranslation(hinge,0,doorV))
    m.toArray(mesh.instanceMatrix.array,16*i)
  }
  flush()
  return ()=>{for(const {mesh,i,old} of moves)mesh.instanceMatrix.array?.set(old,16*i);flush()}
}

export function installHall({meshes,light,mobile}){
  const print=new T.CanvasTexture(null)
  print.anisotropy=mobile?2:4
  const solid=firstPrint(hallMaterial(light,print),print,()=>printSheet(mobile?.5:1)),soft=shadeMaterial(light)
  const body=kit(),frame=kit(),show=kit(),under=shades()
  shell(body);roof(frame);event(show,under)
  const own=[body.mesh(solid,'メッセ館内 床・壁・設備の囲い'),frame.mesh(solid,'メッセ館内 小屋組と照明'),show.mesh(solid,'メッセ館内 ロボットの催事'),under.mesh(soft,'メッセ館内 足元の影')]
  own[3].renderOrder=1
  meshes.push(...own)
  const root=own[0]
  let restore=null,alive=true
  // 取付の直後に外装の群が見つかる。順番が前後しても、描画のたびに一度だけ探し直す。
  function open(){
    if(restore||!alive)return
    const group=root.parent?.children.find(o=>o.name==='庇と入口　W11')
    if(group)restore=openEntrance(group)
  }
  root.addEventListener('added',open)
  function update(camera){
    if(!alive)return
    if(!restore)open()
    const p=camera.position,[u,v]=toLocal(p.x,p.z)
    // 窓のない建物なので、館内か、開いた戸口の正面側にいる時だけ描く。
    const inside=u<0&&u>-72.83&&v<0&&v>-64.6&&p.y<10
    const outside=v>=0&&v<75&&u>-125&&u<52&&p.y<16
    body.shown=inside||outside
    for(const m of own)m.visible=body.shown
    // 屋外の遠目では、戸口から判別できない足元の影と小屋組を省く。
    if(!inside&&v>38)own[1].visible=own[3].visible=false
  }
  return {
    floor:(x,z,eye)=>alive?hallFloor(x,z,eye):undefined,
    update,
    dispose(){
      if(!alive)return
      alive=false
      root.removeEventListener('added',open)
      restore?.();restore=null
    }
  }
}
