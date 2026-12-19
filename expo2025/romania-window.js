// S21　食堂横、既存の見込み250mmの大窓。館名と側壁は残す。
import {wallKit,facade,panel} from './glazing.js'
const pose=[-203.301751,83.359881,-.92175058,.38778328]
function create(light){
  const {glass,metal,finish}=wallKit(light,'089',...pose)
  const x=[-2.726,-1.53,-.412,.701,1.83,2.956,4.106]
  const y=[.717,2.82,4.638,6.50]
  const frame=0x2f3036
  for(let i=0;i<x.length;i++){
    const a=x[i],w=i===0 ? .162 : i===6 ? .143 : .074
    metal(a,3.672,-.093,w,6.04,.189,frame)
    if(i===0)continue
    const b=x[i-1],u=(a+b)/2
    for(let j=1;j<y.length;j++){
      const l=y[j-1],h=y[j]
      glass(u,(l+h)/2,-.127,a-b,h-l,.036,0x3f4d59)
    }
    for(let j=0;j<y.length;j++){
      const h=j===0 ? .13 : j===3 ? .33 : .078
      const left=b+(i===1?.162:.074)*.5,right=a-w*.5
      metal((left+right)*.5,j===3?6.526:y[j],-.081,right-left,h,.16,frame)
    }
  }
  const root=finish(),mat=root.children[1].material
  // 既存の時刻別の空と地面を視線の反射方向で分ける。
  mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
    vec3 ray=reflect(-view,n);
    vec3 below=vec3(.338,.294,.235)*mix(.65,.188,power);
    vec3 above=atmosphere(ray)*mix(.67,.14,power);
    vec3 env=mix(below,above,smoothstep(-.04,.29,ray.y));
    result=mix(result,env,(.27-.14*power)+.56*pow(1.-sat(dot(view,n)),5.));
    // 会期映像29.52秒で縦枠の間から白く見える食堂側。室内映像は置かない。
    float facingWindow=clamp(abs(dot(n,view)),0.,1.);
    result=mix(result,vec3(1.18,1.2,1.124)*(.88+.12*smoothstep(.1,2.8,P.y)),power*(.59+.35*facingWindow));
    if(any(isnan(result))`)
  return root
}
const mount=facade('3-70-0',create,panel(...pose,-2.81,4.18,.65,6.70,2))

// 近景の建物70-0は一棟一体。点群地表を基準に元の足元が652mm浮くため館名ごと降ろす。
export function install(meshes,light){
  if(meshes.length!==1)return
  const m=meshes[0]
  if(m.userData.label!=='3-70-0'||m.geometry.index.count!==9618)return
  mount(meshes,light)
  if(m.getObjectByName('外装089'))m.position.y=-.652
}
