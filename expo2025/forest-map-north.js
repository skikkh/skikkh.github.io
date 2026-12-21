// 公式Mori-10_1209、06OC95882E。北と区画色の並び、現在地、コードの側が異なる。
import * as T from './lib/three.module.min.js'
import {rangePrint} from './east-plaza-posts.js'
import {forestPage} from './forest-map-east.js'
import {contacts} from './contacts.js'
const x=38.352,z=-161.213,angle=3.637266
export function forestNorthBlocked(X,Z){
 if(Math.abs(X-x)>1.12||Math.abs(Z-z)>1.1)return false
 const c=Math.cos(angle),s=Math.sin(angle),i=X-x,j=Z-z
 return Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.767),Math.max(0,Math.abs(j*c-i*s)-.23))<.19
}
export function forestNorth(scene,light,nav,mobile){
  const root=new T.Group()
  root.name='静けさの森北・現在地付き傾斜地図'
  root.rotation.y=-angle;root.position.set(x,nav.ground(x,z),z)
  const metal=light.material(5,null,[.24,.25,.29])
  const add=(g,a,b,c)=>{const m=new T.Mesh(g,metal);m.position.set(a,b,c);root.add(m);return m}
  const profile=new T.Shape()
  profile.moveTo(-.23,0);profile.lineTo(.23,0);profile.lineTo(.23,.690);profile.lineTo(-.143,1.245);profile.lineTo(-.23,1.245);profile.closePath()
  const side=new T.ExtrudeGeometry(profile,{depth:.05,bevelEnabled:false}).rotateY(-Math.PI/2)
  for(const u of [-.717,.767])add(side,u,0,0)
  add(new T.BoxGeometry(1.44,.057,.46),0,.0285,0)
  const tilt=-Math.atan2(.373,.555)
  add(new T.BoxGeometry(1.436,.669,.05),0,.954,.021).rotation.x=tilt
  const tex=new T.Texture();tex.anisotropy=mobile?4:8;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
  const panel=new T.Mesh(new T.PlaneGeometry(1.434,.668),light.material(10,tex,[1,1,1]))
  panel.rotation.x=tilt;panel.position.set(0,.968,.044);root.add(panel)
  const shade=contacts(root);shade(0,0,1.53,.46,.51,0,.003,.16);shade.add()
  panel.name='森北・6行の案内と12凡例'
  root.visible=panel.visible=false;scene.add(root)
  const print=rangePrint(tex,panel,ratio=>forestPage((mobile?1936:2816)*ratio,'北'),10,14)
  const s=Math.sin(angle),c=Math.cos(angle)
  return p=>{
    const y=p.y-root.position.y-.968
    const d=(p.x-x)**2+(p.z-z)**2+y*y
    root.visible=d<72*72
    print(d,root.visible&&((p.z-z)*c-(p.x-x)*s)*.83+y*.558>.038)
  }
}
