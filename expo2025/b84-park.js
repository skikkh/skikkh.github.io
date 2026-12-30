// SUNTORY PARK CAFE（サントリーパークカフェ）。ウォータープラザマーケットプレイス西の1階、会場番号84-0、セブン‐イレブンの左隣。
// 左の戸が店内、右の戸が持帰り。席で携帯から注文し、番号の表示を見て奥の受取口へ行く。注文・決済・二次元コードの機能は持たない。
// 二階の店、物販、セブン、奥の階段と便所は別の担当。この棟の近景が組まれた時だけ読み込まれ、離れると一緒に返す。
import * as T from './lib/three.module.min.js'
import {builder,clearMaterial,lighting,M,printMaterial,solidMaterial} from './b84-park-kit.js'
import {FLOOR,POSE,WIDE,floor,toLocal} from './b84-park-plan.js'
import {DAYLIGHT,LAMPS,backing,ceiling,frames,openFront,panes,sheetBacks,shell,takeoutPlate} from './b84-park-shell.js'
import {bank,cask,ledge,lounge,tables} from './b84-park-room.js'
import {garden,greens,sign} from './b84-park-garden.js'
import {glassSigns,pass,takeout,water} from './b84-park-counter.js'
import {prints} from './b84-park-print.js'
const [OX,OZ,DX,DZ]=POSE
export function installHall({meshes,light,mobile}){
 const reach=mobile?34:46,text=prints(mobile),front=openFront(meshes)
 const solid=solidMaterial(light),clear=clearMaterial(light,reach),print=printMaterial(light);print.uniforms.parkPrint.value=text.texture
 const lamp=lighting({ambient:[.36,.345,.315],lamps:LAMPS,window:DAYLIGHT}),own=[]
 const add=(b,m,name,order=0,outdoor=false)=>{
  const mesh=new T.Mesh(b.geometry(outdoor),m);mesh.name='B84-0 '+name;mesh.renderOrder=order;mesh.userData.group=84
  mesh.position.set(OX,0,OZ);mesh.rotation.y=Math.atan2(-DZ,DX);mesh.updateMatrix();mesh.matrixAutoUpdate=false
  meshes.push(mesh);own.push(mesh);return mesh
 }
 for(const m of front.patches){meshes.push(m);own.push(m)}
 const C=builder(mobile,lamp),P=builder(mobile,lamp),part=list=>{const B=builder(mobile,lamp);for(const f of list)f({B,C,P,at:text.at,mobile});return B}
 const inside=[
  add(part([({B})=>shell(B,mobile)]),solid,'床と壁'),add(part([({B})=>ceiling(B,mobile)]),solid,'天井と灯り'),
  add(part([ledge,bank,cask,lounge,tables]),solid,'客席'),add(part([garden,greens,sign]),solid,'庭と看板'),
  add(part([pass,water,takeout]),solid,'受取口・給水・持帰り')
 ]
 inside.push(add(P,print,'壁画と表示',2),add(C,clear,'透ける器と樽の板',3))
 // 遠くからも見える部材。硝子は届く距離で不透明へ寄るので、中を描かなくても抜けて見えない。
 const A=builder(mobile),G=builder(mobile),S=builder(mobile,lamp),D=builder(mobile,()=>[.32,.32,.32,.2])
 frames(A);add(A,light.material(9,null,[1,1,1],true),'枠と開いた戸',0,true)
 panes(G,mobile);add(G,clear,'窓と戸の硝子',4)
 takeoutPlate({P:S,at:text.at});glassSigns({P:S,at:text.at});add(S,print,'戸の文字',5)
 sheetBacks(D);const plain=add(D,solid,'貼り紙の裏')
 const Q=builder(mobile);backing(Q);const doors=add(Q,solid,'遠景の戸口')
 let done=false,shown=-1
 // 正面と水辺側の硝子から見える時だけ中を描く。壁の裏・右隣・二階からは描かない。
 const show=(a,y,q)=>{
  const within=a>-.05&&a<WIDE&&q>-.05&&q<27.2&&y<3.6,faces=(q<.3||a<.3)&&y<14
  const da=Math.max(0,-a,a-WIDE),dq=Math.max(0,-q,q-14.6),open=within||faces&&Math.hypot(da,dq,Math.max(0,y-3))<reach,key=(open?1:0)+(within?2:0)
  if(key===shown)return
  shown=key;for(const m of inside)m.visible=open;doors.visible=!open;plain.visible=true
 }
 show(6,1.7,-9)
 return {
  floor,
  update(camera){if(done)return;const {x,y,z}=camera.position,[a,q]=toLocal(x,z);show(a,y,q)},
  // 外した外壁を元の並びへ戻し、足した面を隠す。形と材質は棟の近景と一緒に返る。
  dispose(){if(done)return;done=true;front.close();text.dispose();print.uniforms.parkPrint.value=null;for(const m of own)m.visible=false},
  cut:{wall:front.wall,door:front.door,sheet:front.sheet},used:text.used,own
 }
}
export {FLOOR}
