// C03 ドイツ館 Wa! Germany の館内。建物17の近景と一緒に作り、離れると解放する。
import * as T from './lib/three.module.min.js'
import {floor as level} from './hall-c03-plan.js'
import {build,openFacade} from './hall-c03-build.js'
import {signSheet,sceneSheet,muralSheet} from './hall-c03-art.js'
import {vertexShader,fragmentShader,glassShader} from './hall-c03-shader.js'
export function installHall({meshes,light,mobile}){
 const shell=meshes.find(m=>m.userData.label==='3-17-0')
 if(!shell)throw Error('C03 の外壁が見つかりません')
 openFacade(shell)
 const signs=signSheet(),scenes=sceneSheet(),mural=muralSheet(mobile)
 const uniforms={...light.uniforms,signs:{value:signs},scenes:{value:scenes},mural:{value:mural}}
 const {kit,glass}=build(mobile)
 const rooms=kit.mesh('館内',new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,vertexColors:true,side:T.DoubleSide}))
 const panes=glass.mesh('館内の硝子と球',new T.ShaderMaterial({vertexShader,fragmentShader:glassShader,uniforms,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true}))
 panes.renderOrder=4
 meshes.push(rooms,panes)
 return {
  floor:level,
  dispose(){for(const t of [signs,scenes,mural])t.dispose()}
 }
}
