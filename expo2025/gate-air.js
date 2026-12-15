// 門の外縁の散乱光と前後の板の照度。公式の演目時計を基準に、5 Hz で観測した局所値だけを補間する。
import * as T from './lib/three.module.min.js'
import {frame} from './arch-layout.js'

const byLight=new WeakMap()
const sizes=[162,162,216,32]
export function registerGate(light,buffer){
  const v=new DataView(buffer)
  if(v.byteLength<6||v.getUint32(0)!==0x47415432)throw Error('門の測光ヘッダー')
  let pos=6
  const rows=[[],[],[],[]]
  for(let j=0;j<v.getUint16(4,true);j++){
    if(pos+6>v.byteLength)throw Error('門の測光区間')
    const kind=v.getUint16(pos,true),a=v.getUint16(pos+2,true),n=v.getUint16(pos+4,true)
    const stride=sizes[kind],b=a+n-1
    pos+=6
    if(!stride||n<2||b>6940||pos+n*stride>v.byteLength||rows[kind].some(r=>a<=r.b&&b>=r.a))throw Error('門の測光範囲')
    const val=new Uint8Array(buffer,pos,n*stride)
    for(let k=stride;k<val.length;k++)val[k]+=val[k-stride]
    rows[kind].push({a,b,stride,val})
    pos+=val.length
  }
  if(pos!==v.byteLength)throw Error('門の測光の長さ')
  byLight.set(light,rows)
}

// 照り返しと同じ浮動小数点バッファを使う。0行目は既存、1行目は正面・背面、2行目は霧と点状の照射。
export const gateShader=`
uniform vec3 gateLevels;
vec3 gateFace(vec3 fallback, vec3 p, float panel){
  bool rear=p.z>0.;
  float amount=rear?gateLevels.y:gateLevels.x;
  if(amount<=0.)return fallback;
  float q=panel<.5?(p.y-.65)/.9-.5:8.5+p.x*1.25;
  if(!rear)q=panel<.5?(p.y-.08)/.933333-.5:8.5+p.x*1.375;
  int id=(rear?54:0)+(panel>.5?36:p.x<0.?0:18);
  q=clamp(q,0.,16.999);
  int i=id+int(q);
  vec3 e=mix(texelFetch(reflected,ivec2(i,1),0).rgb,texelFetch(reflected,ivec2(i+1,1),0).rgb,fract(q));
  if(rear&&gateLevels.z>.0){
    for(int k=0;k<8;k++){
      vec4 spot=texelFetch(reflected,ivec2(54+k,2),0);
      if(spot.w<=.0)continue;
      vec2 d=(p.xy-spot.xy)/max(.1,spot.z);
      float r=dot(d,d);
      e+=vec3(.85,1.04,1.23)*spot.w*(.74*exp(-1.7*r)+.19*exp(-.19*r));
    }
  }
  return mix(fallback,e,amount);
}`

const vertex=`
  varying vec3 point,eye;
  attribute float region;
  varying float kind;
  void main(){
    point=position;
    eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
    kind=region;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
const fragment=`
  varying vec3 point,eye;
  varying float kind;
  uniform highp sampler3D vapor;
  uniform sampler2D reflected;
  uniform float time;
  void main(){
    bool roof=kind>1.5;
    float side=kind<.5?-1.:1.;
    vec3 d=normalize(point-eye);
    float B=${frame.width/2},H=${frame.top};
    vec3 lo=roof?vec3(-B,H-1.8,.32):vec3(side*B-1.94,0.,.32);
    vec3 hi=roof?vec3(B,H+2.,4.25):vec3(side*B+1.94,H,4.25);
    vec3 end=max((lo-point)/(d+1e-7),(hi-point)/(d+1e-7));
    float stride=clamp(min(end.x,min(end.y,end.z)),0.,21.)/float(TAPS);
    if(stride<.0001)discard;
    float jitter=fract(dot(gl_FragCoord.xy,vec2(.754877,.5698403)));
    vec3 rgb=vec3(0.);
    float trans=1.;
    for(int k=0;k<TAPS;k++){
      vec3 p=point+d*stride*(float(k)+.21+.58*jitter);
      float edge=roof?p.y-H:abs(p.x)-B;
      if(!roof&&edge<0.&&p.y>H-1.8)continue;
      if(edge<0.&&p.z<1.815)continue;
      float q=roof?p.x+8.5:p.y-.5;
      q=clamp(q,0.,16.999);
      int j=int(kind+.5)*18+int(q);
      vec4 f=mix(texelFetch(reflected,ivec2(j,2),0),texelFetch(reflected,ivec2(j+1,2),0),fract(q));
      if(max(max(f.g,f.b),f.a)<.012)continue;
      // 空間内で縁を巻く霧。起点は鏡面の奥寄り。奥へ離れた分だけ広がり、濃度が落ちる。
      vec3 uv=p*vec3(.161,.147,.186)-time*vec3(.031,.097,.052);
      float a=textureLod(vapor,uv,0.).r;
      float b=textureLod(vapor,uv*3.3+.18*a-vec3(.0,time*.126,.0),0.).r;
      float puff=smoothstep(.267,.78,.58*a+.54*b);
      float z=p.z-1.81;
      float bias=roof?1.03:.66;
      float outside=edge-bias-.68*(a-.46)+.33*(b-.46);
      float body=exp(-4.91*outside*outside-1.39*(z+.44)*(z+.44))*smoothstep(-.02,.12,edge);
      body*=1.-smoothstep(1.57,1.93,edge);
      float wash=exp(-.93*(edge+.38)*(edge+.38)-1.05*(z-.75)*(z-.75))*smoothstep(.0,.29,z);
      float core=exp(-3.32*edge*edge-2.63*z*z)*smoothstep(-.014,.079,edge);
      body+=core*.68;
      float density=.044+1.49*puff*puff;
      float occlusion=(body*max(f.g,f.b)+wash*f.a)*density;
      vec3 source=f.rgb*body*mix(.72,1.98,smoothstep(.69,1.,d.z))+vec3(.46,.73,.72)*wash*f.a;
      rgb+=trans*source*density*stride;
      trans*=exp(-.83*occlusion*stride);
    }
    gl_FragColor=vec4(rgb,1.-trans);
  }`

function plume(light,reflected,mobile){
  const g=new T.BufferGeometry(),pos=[],zone=[],index=[]
  const half=frame.width/2,H=frame.top
  function box(x,y,w,h,r){
    const base=pos.length/3
    const b=new T.BoxGeometry(w,h,3.93).translate(x,y,2.285)
    pos.push(...b.attributes.position.array)
    for(let i=0;i<b.attributes.position.count;i++)zone.push(r)
    for(const i of b.index.array)index.push(base+i)
    b.dispose()
  }
  box(-half,H/2,3.88,H,0)
  box(half,H/2,3.88,H,1)
  box(0,H+.1,frame.width,3.8,2)
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('region',new T.Float32BufferAttribute(zone,1))
  const {time,vapor}=light.uniforms
  const mesh=new T.Mesh(g,new T.ShaderMaterial({
    uniforms:{time,vapor,reflected:{value:reflected}},defines:{TAPS:mobile?9:16},
    transparent:true,premultipliedAlpha:true,depthWrite:false,vertexShader:vertex,fragmentShader:fragment
  }))
  mesh.name='門の外縁のミスト'
  mesh.renderOrder=5
  return mesh
}

export function gateAir(group,light,reflected,mobile){
  const levels=new T.Vector3(),data=reflected.image.data,n=reflected.image.width
  if(n<108)throw Error('門の照り返しの領域')
  let mesh,prev=-1,live=0
  let j=0,u=0,val,stride
  function get(){
    const c=val[j]*(1-u)+val[j+stride]*u
    j++
    return c
  }
  function set(rows,k,t,at){
    let r
    for(const s of rows[k])if(s.a<=t&&t<=s.b){r=s;break}
    // 逆シークでも使い終えた区間が照り返しの配列に残らないよう、区間を出る時だけ消す。
    const bit=1<<k
    if(!r){
      if(live&bit)data.fill(0,at,at+(k===3?32:216))
      live&=~bit
      return 0
    }
    live|=bit
    const {a,b}=r
    const i=Math.min(b-a-1,Math.floor(t-a))
    stride=r.stride;val=r.val;u=t-a-i;j=i*stride
    let peak=0
    if(k<2){
      const factor=k===0?1.26:1.13
      for(let p=0;p<54;p++,at+=4)for(let d=0;d<3;d++)data[at+d]=Math.pow(get()/255,.89)*factor
      return Math.min(1,(t-a)/3,(b-t)/3)
    }
    if(k===2){
      for(let p=0;p<216;p++)peak=Math.max(peak,data[at++]=get()/255)
    }else{
      for(let p=0;p<8;p++){
        data[at++]=get()/12-10;data[at++]=get()/14;data[at++]=get()/200
        peak=Math.max(peak,data[at++]=get()/255)
      }
    }
    return peak
  }
  function update(t){
    const rows=byLight.get(light)
    if(light.uniforms.waterNight.value<.5||light.uniforms.night.value<.5||!rows){
      levels.setScalar(0)
      if(mesh)mesh.visible=false
      prev=-1
      return
    }
    if(prev===t)return
    prev=t
    const f=t*5
    levels.set(set(rows,0,f,4*n),set(rows,1,f,4*(n+54)),set(rows,3,f,4*(2*n+54)))
    const fog=set(rows,2,f,8*n)>.032
    if(fog&&!mesh){mesh=plume(light,reflected,mobile);group.add(mesh)}
    if(mesh)mesh.visible=fog
  }
  return {update,levels}
}
