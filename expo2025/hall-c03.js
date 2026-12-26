// C03 ドイツ館 Wa! Germany の館内。建物17の近景と一緒に作り、離れると解放する。
import * as T from './lib/three.module.min.js'
import {floor as level} from './hall-c03-plan.js'
import {build,buildMeal,openFacade} from './hall-c03-build.js'
import {signSheet,sceneSheet,muralSheet} from './hall-c03-art.js'
import {vertexShader,fragmentShader,glassShader} from './hall-c03-shader.js'
export function installHall({meshes,light,mobile}){
 const shell=meshes.find(m=>m.userData.label==='3-17-0')
 if(!shell)throw Error('C03 の外壁が見つかりません')
 openFacade(shell)
 const signs=signSheet(),scenes=sceneSheet(),mural=muralSheet(mobile)
 const uniforms={...light.uniforms,signs:{value:signs},scenes:{value:scenes},mural:{value:mural}}
 const {kit,glass}=build(mobile),meal=buildMeal(mobile)
 const solid=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,vertexColors:true,side:T.DoubleSide}),clear=new T.ShaderMaterial({vertexShader,fragmentShader:glassShader,uniforms,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})
 // 展示室と、地上の飲食・売店。材質と画像は共有し、面群だけを分ける
 const parts=[kit.mesh('館内',solid),glass.mesh('館内の硝子と球',clear),meal.kit.mesh('飲食と売店',solid),meal.glass.mesh('飲食と売店の硝子',clear)]
 parts[1].renderOrder=parts[3].renderOrder=4
 meshes.push(...parts)
 return {
  floor:level,
  dispose(){for(const t of [signs,scenes,mural])t.dispose()}
 }
}
