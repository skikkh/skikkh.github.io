import * as T from './lib/three.module.min.js'
// 客席に映った線分の時間、向き、相対光量。再生位置を戻しても同じ画になる。
export function rays(raw){
  const stream=new Float32Array(raw),n=14,stride=1+n*7,last=stream.length/stride-1
  const data=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(2,1)
  data.setIndex(plane.index)
  data.setAttribute('position',plane.attributes.position)
  const from=new T.InstancedBufferAttribute(new Float32Array(n*6),3)
  const to=new T.InstancedBufferAttribute(new Float32Array(n*6),3)
  const power=new T.InstancedBufferAttribute(new Float32Array(n*2),1)
  data.setAttribute('root',from);data.setAttribute('tip',to);data.setAttribute('photons',power)
  const shafts=new T.Mesh(data,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    vertexShader:`attribute vec3 root,tip;attribute float photons;
    varying vec3 uv0;
    void main(){
      float h=position.y+.5;
      vec3 p=mix(root,tip,h);
      vec3 side=normalize(cross(tip-root,cameraPosition-root)+vec3(.00001,0.,0.));
      vec3 loc=p+side*position.x*(.90+6.5*h);
      gl_Position=projectionMatrix*viewMatrix*vec4(loc,1.);
      uv0=vec3(position.x*(.90+6.5*h),h,photons);
    }`,
    fragmentShader:`varying vec3 uv0;
    void main(){
      float h=uv0.y,x=uv0.x/(.90+6.5*h),r=x*x;
      float shaft=(exp(-r*13.)*.393+.115*exp(-r*3.4))*(1.-r);
      float fall=(1.-smoothstep(.52,1.,h))/(.82+2.10*h);
      gl_FragColor=vec4(vec3(.412,.665,1.)*(uv0.z*shaft*fall),1.);
    }`
  }))
  shafts.frustumCulled=false;shafts.renderOrder=38
  function update(t){
    let a=0,b=last,k=0
    while(b-a>1){
      const m=(a+b)>>1
      if(stream[m*stride]>t)b=m
      else a=m
    }
    const u=T.MathUtils.clamp((t-stream[a*stride])/(stream[b*stride]-stream[a*stride]),0,1)
    for(let i=a;i<=b;i++){
      const offset=i*stride+1
      for(let j=offset;j<offset+n*7&&stream[j+6]>0;j+=7){
        from.setXYZ(k,stream[j],stream[j+1],stream[j+2])
        to.setXYZ(k,stream[j+3],stream[j+4],stream[j+5])
        power.setX(k++,stream[j+6]*(i===a?1-u:u))
      }
    }
    shafts.visible=!!k
    data.instanceCount=k
    if(k)from.needsUpdate=to.needsUpdate=power.needsUpdate=true
  }
  return {shafts,update}
}
