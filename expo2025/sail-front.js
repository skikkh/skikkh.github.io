// C16。既存の円壇、パラソル8基（205）、独立看板（206）は生成しない。
// 11278–11279と11469–11470の折れたガラスの縦材。点群のピークと丸八テントの写真。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const plane=[
 [-152.627965,-244.703807,-.998733,-.0503224,[-5.288,-4.387,-3.488,-2.662,-1.762,-.862,.038,.788,1.612,2.512]],
 [-150.134613,-248.858546,.532881,-.84619,[-4.612,-3.787,-2.887,-2.062,-1.162,-.337,.562,1.388,2.438]]
]
const wash='fixtures=facadeLight(P,n,view,base,sampleGrit);'
const ink='if(building==12.)base=ceramics(P,n,base,sampleGrit);'
const axes=`
        vec2 side=P.xz-vec2(-152.627965,-244.703807);
        vec2 edge=P.xz-vec2(-150.134613,-248.858546);
        float ux=dot(side,vec2(-.0503224,.998733));
        float dz=dot(side,vec2(-.998733,-.0503224));
        float ux2=dot(edge,vec2(-.84619,-.532881));
        float dz2=dot(edge,vec2(.532881,-.84619));
        bool wingA=abs(dz)<.006&&ux> -5.557&&ux<2.78;
        bool wingB=abs(dz2)<.006&&ux2> -5.234&&ux2<2.62;
        bool panes=(wingA||wingB)&&P.y>4.274&&P.y<7.775;
        bool nameFace=dz>.284&&dz<.343&&ux> -4.79&&ux< -1.19&&P.y>6.704&&P.y<7.412;`
export function sailFront(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-31-2')
 const mat=m?.material
 if(!mat?.defines?.FACADES||m.geometry.index.count!==12271*3||!mat.fragmentShader.includes(wash)||!mat.fragmentShader.includes(ink))return
 mat.fragmentShader=mat.fragmentShader.replace(ink,ink+axes+`
        if(nameFace)base=vec3(.824,.849,.861);
        if(panes){
          float grazingPane=pow(1.-clamp(abs(dot(view,n)),0.,1.),4.);
          base=mix(base,vec3(.24,.326,.377),.55);
          base=mix(base,atmosphere(reflect(-view,n)),.046+.21*grazingPane);
        }
      `).replace(wash,wash+axes+`
        if(nameFace)fixtures=vec3(1.48,1.57,1.71);
        if(panes)fixtures=vec3(.105,.089,.066)+base*vec3(.61,.471,.295)*(.43+.45*smoothstep(5.,7.8,P.y));
        if(building==15.&&abs(P.y-4.275)<.025&&dz<.02&&dz2<.02&&dz> -6.8&&dz2> -7.&&n.y<-.8)
          fixtures=base*vec3(.855,.674,.419);
      `)
 mat.needsUpdate=true
 // 断面の外寸と中心は保持。外側の角だけ3mm落として斜光を受ける。
 const outline=new T.Shape()
 outline.moveTo(-.026,-.047)
 for(const [x,z] of [[.026,-.047],[.026,.044],[.023,.047],[-.023,.047],[-.026,.044]])outline.lineTo(x,z)
 outline.closePath()
 const profile=new T.ExtrudeGeometry(outline,{depth:3.5,bevelEnabled:false})
 profile.rotateX(Math.PI/2);profile.translate(0,1.75,0)
 const frame=new T.ShaderMaterial({uniforms:{...light.uniforms},vertexShader:vert,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal);
  float solar=.44+.48*sat(dot(n,sun));
  vec3 day=vec3(.586,.603,.605)*solar;
  vec3 lit=vec3(.096,.084,.072)*(.86+.26*abs(n.x));
  gl_FragColor=vec4(haze(mix(day,lit,max(night,after)),P),1.);
 }`})
 const strips=new T.InstancedMesh(profile,frame,24)
 const M=new T.Matrix4()
 let i=0
 for(const [x,z,a,b,columns]of plane){
  M.makeRotationY(Math.atan2(a,b))
  for(const u of columns)strips.setMatrixAt(i++,M.setPosition(x+b*u+a*.033,6.0245,z-a*u+b*.033))
 }
 // 角の上下枠と二面の合せ柱。張り出しは既設の縦材内、既存ガラスはそのまま。
 const clampFrame=(x,h,z,yaw,w,r,d)=>{
  M.makeRotationY(yaw).scale(new T.Vector3(w/.052,r/3.5,d/.094))
  strips.setMatrixAt(i++,M.setPosition(x,h,z))
 }
 for(const [j,[x,z,a,b]]of plane.entries()){
  const left=j===0?-5.285:-5.228,right=j===0?2.772:2.433,u=(left+right)*.5
  for(const h of [4.306,7.743])clampFrame(x+b*u+a*.023,h,z-a*u+b*.023,Math.atan2(a,b),right-left,.061,.048)
 }
 const axis=Math.atan2(-.998733+.532881,-.0503224-.84619)
 clampFrame(-152.349,6.0245,-250.253,axis,.296,3.5,.134)
 strips.name='第14便 035 角ガラスの縦材';strips.userData.group=31
 meshes.push(strips)
}
