import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {incandescent} from './fixtures.js'
import {vert,varying} from './light.js'

// null² の構造グリッドに沿う。入口・鏡面の隅は建物形状、柵は点群と入口の記録に基づく概形。
const V=(...x)=>new T.Vector3(...x)
export function gallery(scene,light,uniforms,common){
  const frame=new T.Group()
  frame.name='null²　入口のガラスと待機列'
  frame.rotation.y=Math.atan2(-.93,-.367)
  frame.position.set(-16.434,0,150.559)
  frame.updateMatrixWorld()
  scene.add(frame)
  const where=(...q)=>V(...q).applyMatrix4(frame.matrixWorld).toArray()
  const steel=light.material(10,null,[1,1,1])
  const post=batch(frame,steel,new T.CylinderGeometry(.5,.5,1,14))
  const metal=batch(frame,steel)
  const rubber=batch(frame,light.material(6,null,[1,1,1]))
  const glow=batch(frame,incandescent(light,[1.01,.91,.758],4.66,.493))
  const frost=batch(frame,incandescent(light,[.776,.695,.559],.412,.227))
  const reflect=new T.ShaderMaterial({
    uniforms,vertexShader:vert,side:T.DoubleSide,transparent:true,depthWrite:false,
    fragmentShader:varying+common+`
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(cross(dFdx(P),dFdy(P)));
      vec3 r=reflectCity(P,n,.25);
      float fres=pow(1.-abs(dot(normalize(P-cameraPosition),n)),4.);
      vec3 c=r*vec3(.68,.772,.776)+mix(vec3(.074,.084,.1),vec3(.193,.156,.098),night);
      gl_FragColor=vec4(haze(c,P),min(.92,.39+.591*fres));
    }`
  })
  const glass=batch(frame,reflect,new T.PlaneGeometry(1,1))
  // 後退したガラス戸。手前側に２枚、奥に開口の奥行きを持たせる
  const grey=0x879194,silver=0xc5c4ba,black=0x1c2024
  rubber(-.05,.019,-1.931,2.044,.041,3.81,0x393836)
  rubber(-.05,1.146,-3.804,2.048,2.21,.056,0x2d2826)
  frost(-.073,1.117,-3.76,1.896,2.077,.026,0xa99e8a)
  for(const side of [-1,1]){
    const x=-.05+side*.516
    glass(x,1.139,-.061,1.011,2.138,1,0xffffff)
    for(const dx of [-.5,.5])metal(x+dx,1.138,-.058,.021,2.157,.048,grey)
    for(const y of [.071,2.214])metal(x,y,-.057,1.003,.047,.065,grey)
    const u=x-side*.374
    post(u,1.05,.016,.024,.742,.024,silver)
    for(const y of [.77,1.33])post.bar(V(u,y,-.054),V(u,y,.017),.019,grey)
    metal(-.05+side*1.012,1.13,-1.95,.028,2.24,3.78,grey)
    glow(-.05+side*.917,2.16,-2.041,.021,.032,3.576,0xf8f5ef)
    light.rig.line(where(x,2.16,-1.364),where(x,2.16,-.137),[2.65,2.22,1.56],5.96,.538,.51)
  }
  // 透明な風除室の角。見切り、照明器具と足元の巾木は面と独立
  frost(-2.055,1.113,.003,1.86,2.181,.034,0xdbd4c2)
  frost(-2.055,1.113,1.664,1.844,2.128,.019,0xc4c6c3)
  for(const u of [-3.02,-1.09]){
    glass(u,1.147,.958,1.962,2.106,1,0xffffff,Math.PI/2)
    for(const z of [-.026,1.948])metal(u,1.156,z,.028,2.203,.033,grey)
    for(const y of [.13,2.201])metal(u,y,.955,.045,.075,1.956,grey)
    glow(u,2.149,.955,.025,.021,1.857,0xf6fcff)
  }
  glass(-2.055,1.152,1.961,1.901,2.106,1,0xffffff)
  for(const y of [.13,2.201])metal(-2.055,y,1.943,1.901,.085,.038,grey)
  glow(-2.055,2.143,1.907,1.876,.035,.038,0xfffcf8)
  glow(-2.055,.174,1.912,1.876,.041,.049,0xf6fcff)
  light.rig.line(where(-2.913,.284,1.963),where(-1.162,.284,1.963),[2.15,2.026,1.837],5.21,.492,.162)
  for(const [u0,v0,u1,v1] of [[-8.76,.029,-3.131,.029],[1.18,.086,4.849,.086],[-2.94,5.913,.931,5.913],[5.153,.066,9.042,.066]]){
    const a=V(u0,.203,v0),b=V(u1,.203,v1)
    metal.bar(a,b,.054,grey)
    glow.bar(a.clone().add(V(0,-.044,0)),b.clone().add(V(0,-.044,0)),.024,0xfcfcff)
    light.rig.line(where(u0,.185,v0),where(u1,.185,v1),[1.41,1.31,1.134],4.211,.61,.22)
  }
  const installed=new Set()
  const stand=(u,v)=>{
    const id=[u.toFixed(2),v.toFixed(2)].join(',')
    if(installed.has(id))return
    installed.add(id)
    post(u,.026,v,.317,.052,.317,grey)
    post(u,.065,v,.142,.026,.142,silver)
    post(u,.457,v,.049,.778,.049,silver)
    post(u,.877,v,.086,.137,.086,black)
    post(u,.958,v,.085,.021,.085,grey)
  }
  function row(line){
    let [x,z]=line[0]
    stand(x,z)
    for(const [u,v] of line.slice(1)){
      const n=Math.ceil(Math.hypot(u-x,v-z)/2.62)
      for(let i=0;i<n;i++){
        const a=V(x,.881,z).lerp(V(u,.881,v),i/n)
        const b=V(x,.881,z).lerp(V(u,.881,v),(i+1)/n)
        stand(b.x,b.z)
        const mid=a.clone().lerp(b,.5).add(V(0,-.027,0))
        for(const [p,q] of [[a,mid],[mid,b]]){
          const d=q.clone().sub(p)
          rubber((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,Math.hypot(d.x,d.z)+.004,.064,.007,black,-Math.atan2(d.z,d.x),0,Math.asin(d.y/d.length()))
        }
      }
      x=u;z=v
    }
  }
  for(const path of [
    [[1.57,4.63],[6.69,4.65],[10.56,4.58]], [[8.77,6.54],[5.89,6.32],[1.43,6.24],[1.62,8.89]],
    [[2.93,7.86],[5.53,7.95],[8.3,8.39]], [[-.74,17.7],[2.89,9.36],[5.38,9.41],[6.69,9.73],[5.35,12.98]],
    [[-6.85,.563],[-3.56,.593],[-3.51,2.499],[-1.48,2.63]], [[5.08,2.53],[5.77,4.029]]
  ])row(path)
  for(const layer of [post,metal,rubber,glow,frost,glass])layer.add()
  return {frame,reflect}
}
