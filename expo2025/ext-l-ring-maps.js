// 大屋根リングの下の会場地図の板7台と、広場の箱3台の面の印刷。板の形は ext-common-q-shore-cabinet.js、版は ring-directory.js の besidePage。
import * as T from './lib/three.module.min.js'
import {mapPanelFocus} from './map-panel-focus.js'
import {besideBoards,besidePage} from './ring-directory.js'
export function ringMaps(scene,light,nav,mobile){
  const sites=besideBoards.map(b=>({b,g:null,panels:null}))
  return p=>{for(const [id,s]of sites.entries()){
    const {b}=s,on=Math.hypot(p.x-b.x,p.z-b.z)<90
    if(on&&!s.g){
      const g=s.g=new T.Group();g.name='リング下の会場地図 '+(id+1)
      g.position.set(b.x,nav.park.ground(b.x,b.z)||0,b.z);g.rotation.y=-(b.t+Math.PI)
      scene.add(g);g.updateMatrixWorld(true);s.panels=mapPanelFocus(mobile)
      for(let k=0;k<4;k++){
        if(b.faces&&!b.faces.includes(k))continue
        const wide=k%2?b.d:b.w,out=(k%2?b.w:b.d)/2+.004,a=k*Math.PI/2
        const m=new T.Mesh(new T.PlaneGeometry(wide-.034,b.tall||2.018),light.material(10,new T.Texture(),[1,1,1]))
        m.name=g.name+' 面'+k;m.position.set(Math.sin(a)*out,b.mid||1.343,Math.cos(a)*out);m.rotation.y=a;g.add(m);m.updateMatrixWorld(true)
        s.panels.add(m,scale=>besidePage(nav,id,k,scale))
      }
    }
    if(s.g){s.g.visible=on;s.panels.update(p,on)}
  }}
}
