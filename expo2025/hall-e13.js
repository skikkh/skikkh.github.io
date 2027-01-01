// E13 ギャラリー EAST 館内。2025年5月20〜25日の Craft x Tech 展示の一状態。
// 57区画の E12（劇場・ダイニング・外階段）と同じ棟に入るため、展示室に掛かる仮の面だけを切り取って部材を足す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {contact,interior,kit,printed} from './hall-e13-kit.js'
import {drawSheet,sheet} from './hall-e13-print.js'
import {exhibits,targets} from './hall-e13-exhibits.js'
import {fixtures,glassMesh,openShell,shell} from './hall-e13-shell.js'
import {hallFloor,world} from './hall-e13-plan.js'
const C=Math.cos(.06223),S=Math.sin(.06223)
// 刷り物と陰は頂点の形式が違うので、建物の軸から局所座標への変換だけを共通にする。
function plain(pos,uv,ix,colour){
 const g=new T.BufferGeometry(),p=new Float32Array(pos.length)
 for(let i=0;i<pos.length;i+=3){p[i]=pos[i]*C-pos[i+2]*S;p[i+1]=pos[i+1];p[i+2]=pos[i]*S+pos[i+2]*C}
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.BufferAttribute(new Uint8Array(pos.length).fill(colour),3,true))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}
export function installHall({meshes,light,renderer,mobile}){
 const opened=openShell(meshes),{front}=opened
 const canvas=document.createElement('canvas'),scale=mobile?.5:1
 canvas.width=sheet[0]*scale;canvas.height=sheet[1]*scale
 const c=pen(canvas.getContext('2d'),letters);c.scale(scale,scale);drawSheet(c)
 const texture=new T.CanvasTexture(canvas)
 texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter
 texture.anisotropy=Math.min(mobile?4:8,renderer?.capabilities?.getMaxAnisotropy?.()||4)
 const solid=interior(light),room=kit(),show=kit(),glass=[],shade={pos:[],uv:[],ix:[]},page={pos:[],uv:[],ix:[]}
 const prints={quad(a,b,c,d,[u,v,U,V]){const i=page.pos.length/3;page.pos.push(...a,...b,...c,...d);page.uv.push(u,v,U,v,U,V,u,V);page.ix.push(i,i+1,i+2,i,i+2,i+3)}}
 shell(room,glass,mobile);exhibits(show,prints,shade,mobile);fixtures(show,targets(),mobile)
 const parts=[room.finish(front,solid,'展示室の床・壁・天井')]
 const inner=[show.finish(front,solid,'展示と灯具')]
 for(const [data,material,colour,name] of [[page,printed(light,texture),255,'垂れ布の刷り物'],[shade,contact(light),255,'足元の陰']]){
  const mesh=new T.Mesh(plain(data.pos,data.uv,data.ix,colour),material);mesh.name='E13 '+name
  attachDetail(front,mesh);inner.push(mesh)
 }
 parts.push(glassMesh(glass,opened))
 const [x,z]=world(23,5)
 let near=true
 return {
  floor:hallFloor,
  // ガラス越しに中身が読める距離だけ展示を描く。遠くでは床・壁・天井だけを残し、奥行は変えない。
  update(camera){
   const p=camera.position,d=Math.hypot(p.x-x,p.z-z,p.y*.6),show=d<(near?78:74)
   if(show===near)return
   near=show;for(const m of inner)m.visible=show
  },
  // 共通の後始末より先に画像を返し、元の描画面も空にする。
  dispose(){texture.dispose();canvas.width=canvas.height=0},
  stats:()=>({report:opened.report,parts:[...parts,...inner].map(m=>[m.name,(m.geometry.index?.count??m.geometry.attributes.position.count)/3,m.geometry.attributes.position.count])})
 }
}
