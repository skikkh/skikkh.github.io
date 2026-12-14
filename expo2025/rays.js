import * as T from './lib/three.module.min.js'

// 閉幕日の客席像で追えた光軸。原点は時刻に依らず、補間中も１軸に１本。
const n=8,head=n*3,stride=1+7*n
export function rays(raw){
  const stream=new Float32Array(raw),last=(stream.length-head)/stride-1
  if(!Number.isInteger(last)||last<2)throw Error('光軸の記録が不完全です')
  const data=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(2,1,1,24)
  data.setIndex(plane.index)
  data.setAttribute('position',plane.attributes.position)
  function attr(name,size){
    const buf=new T.InstancedBufferAttribute(new Float32Array(n*size),size)
    data.setAttribute(name,buf)
    return buf
  }
  const from=attr('root',3),dir=attr('axis',3),profile=attr('profile',4),tone=attr('tone',3)
  const shafts=new T.Mesh(data,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    vertexShader:`attribute vec3 root,axis,tone;varying vec3 radiance;attribute vec4 profile;
    varying vec4 uv0;varying float width;
    void main(){
      radiance=tone;float h=position.y+.5;
      float z=(.175*h+.825*h*h)*740.;
      vec3 path=normalize(axis);
      vec3 k=cameraPosition-root;
      vec3 side=normalize(cross(path,k)+vec3(.0000001,0.,0.));
      // 半値幅と、軸方向の変化量を持たせる。投射口のすぐ近くは絞る。
      width=max(.12,profile.x+z*profile.y)*mix(.205,1.,smoothstep(.0,24.,z));
      float off=position.x*width*1.97;
      vec3 loc=root+side*off+path*z;
      gl_Position=projectionMatrix*viewMatrix*vec4(loc,1.);
      uv0=vec4(off,z,profile.z,profile.w);
    }`,
    fragmentShader:`varying vec3 radiance;varying vec4 uv0;varying float width;
    void main(){
      float z=uv0.y,x=uv0.x/width,r=x*x;
      float fall=1.-smoothstep(295.,735.,z);
      float k=clamp(uv0.w,.24,2.15);
      float gain=mix(1.,k,smoothstep(28.,158.,z))/mix(1.,k,.44);
      float aa=clamp(fwidth(x),0.,3.);
      float v=1.+.47*aa*aa;
      float core=.86*exp(-r*3.27/v)*inversesqrt(v);
      float bloom=.14*exp(-r*.901);
      float flux=pow(uv0.z/57.,1.06)*gain*fall;
      vec3 scattered=radiance*(core+bloom*vec3(.87,.78,.90));
      gl_FragColor=vec4(scattered*flux*.403,1.);
    }`
  }))
  shafts.frustumCulled=false;shafts.renderOrder=38
  const R=i=>head+i*stride
  function update(t){
    shafts.visible=false
    if(t<stream[head]||t>stream[R(last)])return
    let a=0,b=last,k=0
    while(b-a>1){
      const m=(a+b)>>1
      if(stream[R(m)]>t)b=m
      else a=m
    }
    const start=R(a),end=R(b),dt=stream[end]-stream[start]
    if(dt>.46)return
    const u=(t-stream[start])/dt
    const before=R(Math.max(0,a-1)),after=R(Math.min(last,b+1))
    const lu=dt/(stream[end]-stream[before]),ru=dt/(stream[after]-stream[start])
    for(let i=0;i<n;i++){
      let f=start+1+7*i,g=end+1+7*i
      const power=stream[f+5]+(stream[g+5]-stream[f+5])*u
      if(power<.095)continue
      if(!stream[f+3])f=g
      if(!stream[g+3])g=f
      const interpolate=j=>{
        const x=stream[f+j],y=stream[g+j]
        if(x===y)return x
        const s=before+1+7*i,h=after+1+7*i
        const slope=y-x
        const p=stream[s+3]?(y-stream[s+j])*lu:slope
        const q=stream[h+3]?(stream[h+j]-x)*ru:slope
        // 単調な振りでの凸凹、静止中に隣の時刻から伝わる逆振れを防ぐ
        const clamp=m=>slope*Math.min(2.,Math.max(0.,m/slope))
        return x+slope*u*u*(3-2*u)+u*(1-u)*((1-u)*clamp(p)-u*clamp(q))
      }
      from.setXYZ(k,stream[i*3],stream[i*3+1],stream[i*3+2])
      dir.setXYZ(k,interpolate(0),interpolate(1),interpolate(2))
      // 斜めの帯の実写と描画の断面を比較し、光源の色と画素の広がりを補正する
      const low=i===0||i===2||i===5||i===7,center=i===3||i===4
      const narrow=t>36&&t<438
      const white=!narrow
      const s=low?.848:center&&!narrow?Math.min(1.23,.634+interpolate(3)*.307):narrow?.749:1.
      const gain=low?(narrow?.66:i===0?.56:.80):narrow?.944:center?.91:.788
      if(white)tone.setXYZ(k,.492,.782,1.082)
      else tone.setXYZ(k,.31,.722,1.)
      profile.setXYZW(k++,s*interpolate(3),s*interpolate(4),power*gain,interpolate(6))
    }
    shafts.visible=k!==0
    data.instanceCount=k
    if(k)from.needsUpdate=dir.needsUpdate=tone.needsUpdate=profile.needsUpdate=true
  }
  return {shafts,update}
}
