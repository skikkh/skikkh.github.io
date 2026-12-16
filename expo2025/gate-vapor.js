// 門の外縁だけ。視点側の散乱は正面固定の同一収録、板裏は従来のリング側の値を維持。
// 実機の放出口、噴出速度、風向、奥行きの実測値ではない。
import * as T from './lib/three.module.min.js'
import {frame} from './arch-layout.js'

const byLight=new WeakMap()
const count=54,base=62,stride=4*count

export function registerVapor(light,buffer){
  const v=new DataView(buffer)
  if(v.byteLength<6||v.getUint32(0)!==0x56505231)throw Error('門の霧のヘッダー')
  const rows=[]
  let pos=6,last=-1
  for(let i=0;i<v.getUint16(4,true);i++){
    if(pos+4>v.byteLength)throw Error('門の霧の時刻')
    const a=v.getUint16(pos,true),b=v.getUint16(pos+2,true),n=b-a+1
    pos+=4
    if(a<=last||b>6940||n<2||pos+n*(stride+6)>v.byteLength)throw Error('門の霧の区間')
    const values=new Uint8Array(buffer,pos,n*stride)
    pos+=n*stride
    const drift=new Float32Array(n*3)
    for(let j=0;j<drift.length;j++,pos+=2)drift[j]=v.getInt16(pos,true)/1024
    rows.push({a,b,values,drift})
    last=b
  }
  if(!rows.length||pos!==v.byteLength)throw Error('門の霧の長さ')
  byLight.set(light,rows)
}

// 既存の照り返し配列3行目、霧54点・光斑8点より後ろの未使用領域にだけ書く。
export function gateVapor(group,light,reflected,mobile){
  const {width,data}=reflected.image
  if(width<base+count)throw Error('門の霧の領域')
  const offset=4*(2*width+base)
  const slide=new T.Vector3()
  let mesh,active=false
  return function update(t,rear=false){
    let row
    const rows=byLight.get(light)
    if(rows&&t>=0)for(const r of rows)if(t>=r.a&&t<=r.b){row=r;break}
    let peak=0
    if(row){
      const {a,b,values,drift}=row
      const i=Math.min(b-a-1,Math.floor(t-a)),u=t-a-i
      for(let j=0;j<3;j++){
        const k=3*i+j
        slide.setComponent(j,drift[k]*(1-u)+drift[k+3]*u)
      }
      for(let j=0;j<stride;j++){
        const k=stride*i+j
        const v=values[k]*(1-u)+values[k+stride]*u
        if((j&3)!==3)peak=Math.max(peak,v)
        data[offset+j]=v/((j&3)===3?128:255)
      }
      active=true
      reflected.needsUpdate=true
    }else if(active){
      data.fill(0,offset,offset+stride)
      slide.setScalar(0)
      active=false
      reflected.needsUpdate=true
    }
    const visible=peak>1||rear
    if(visible&&!mesh){mesh=plume(light,reflected,mobile,slide);group.add(mesh)}
    if(mesh)mesh.visible=visible
  }
}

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
  uniform vec3 slide;
  vec2 textureAt(vec3 pos){
    vec3 uv=pos*vec3(.161,.147,.186);
    float a=textureLod(vapor,uv,0.).r;
    return vec2(a,textureLod(vapor,uv*3.3+.18*a,0.).r);
  }
  void main(){
    bool roof=kind>1.5;
    float side=kind<.5?-1.:1.;
    vec3 d=normalize(point-eye);
    float B=${frame.width/2},H=${frame.top};
    vec3 lo=roof?vec3(-B-1.94,H-1.8,.32):vec3(side*B-1.94,0.,.32);
    vec3 hi=roof?vec3(B+1.94,H+2.,4.25):vec3(side*B+1.94,H,4.25);
    vec3 end=max((lo-point)/(d+1e-7),(hi-point)/(d+1e-7));
    float stride=clamp(min(end.x,min(end.y,end.z)),0.,21.)/float(TAPS);
    if(stride<.0001)discard;
    float jitter=fract(dot(gl_FragCoord.xy,vec2(.754877,.5698403)));
    vec3 rgb=vec3(0.);
    float trans=1.;
    for(int k=0;k<TAPS;k++){
      vec3 p=point+d*stride*(float(k)+.21+.58*jitter);
      float lateral=abs(p.x)-B;
      bool corner=roof&&lateral>0.;
      if(corner&&p.y<=H)continue;
      float edge=roof?p.y-H:lateral;
      // 入射点から先にある不透明な柱・梁を貫いて向こう側を積算しない。
      if(edge<0.&&p.z<${frame.depth/2})break;
      if(!roof&&edge<0.&&p.y>H-1.8)continue;
      int lane=int(kind+.5);
      // 正面板の平面上で採った帯を、既存の散乱域の重心に合わせて門の局所座標へ戻す。
      // 1.37 は従来描画の z 中心。視点で変化させず、画面の投影面も作らない。
      const float scale=(45.37-1.815)/(45.37+1.37);
      float q=roof?p.x+8.5:p.y-.5;
      float w=roof?(p.x-1.61)*scale+1.61+8.5:(p.y-3.33)*scale+3.33-.5;
      q=clamp(q,0.,16.999);
      w=clamp(w,0.,16.999);
      int j=lane*18+int(q),l=${base}+lane*18+int(w);
      vec4 measured=mix(texelFetch(reflected,ivec2(j,2),0),texelFetch(reflected,ivec2(j+1,2),0),fract(q));
      float rear=measured.a;
      vec4 f=mix(texelFetch(reflected,ivec2(l,2),0),texelFetch(reflected,ivec2(l+1,2),0),fract(w));
      // 梁の上端の角。奥にある柱先端と梁端が正面から見える範囲まで、両辺の測光を継ぐ。
      float along=roof?1.:0.;
      if(corner){
        int k2=p.x<0.?0:1;
        float h=clamp((p.y-3.33)*scale+3.33-.5,0.,16.999);
        int m=${base}+18*k2+int(h);
        vec4 upper=mix(texelFetch(reflected,ivec2(m,2),0),texelFetch(reflected,ivec2(m+1,2),0),fract(h));
        along=smoothstep(-.24,.24,edge-lateral);
        f=mix(upper,f,along);
        edge=mix(lateral,edge,along);
        side=sign(p.x);
        rear=0.;
      }
      float value=max(max(f.r,f.g),f.b);
      if(max(value,rear)<.008)continue;
      // 光学フローで支持された見かけの移動だけを積算した位相。視点・フレームレートに依存しない。
      // 梁と柱の累積位相の差を狭い角に押し込まず、独立に積分した二つの密度場をここだけで合成。
      vec3 sidePos=p-vec3(0.,p.x<0.?slide.x:slide.y,0.);
      vec3 roofPos=p-vec3(slide.z,0.,0.);
      vec2 noisePair=textureAt(roof?roofPos:sidePos);
      if(corner)noisePair=mix(textureAt(sidePos),noisePair,along);
      float a=noisePair.x,b=noisePair.y;
      float puff=smoothstep(.267,.78,.58*a+.54*b);
      float z=p.z-${frame.depth/2};
      float thickness=max(.16,f.a);
      float parallax=mix(B-side*1.61,H-3.33,along)*(1./scale-1.);
      float center=parallax+mix(.39,.46,along)*thickness+.32*(a-.46)-.20*(b-.46);
      float outside=(edge-center)/(.075+mix(.65,.69,along)*thickness);
      float body=exp(-outside*outside-1.39*(z+.44)*(z+.44))*smoothstep(-.02,.12,edge);
      body*=1.-smoothstep(1.57,1.93,edge);
      if(corner)body*=1.-smoothstep(1.86,2.24,length(vec2(lateral,p.y-H)));
      // リング側の画角で測った色を、散乱域の奥行きに応じて板面へ戻す。
      float shift=roof?20.668-H:side*33.946-B;
      float offset=edge-shift*(p.z-1.477)/(85.358-1.477)+.77;
      float wash=exp(-.77*offset*offset-1.05*(z-.75)*(z-.75))*smoothstep(.0,.29,z);
      wash*=smoothstep(roof?-1.8:-1.94,-1.51,edge)*(1.-smoothstep(1.59,1.94,edge));
      if(!roof&&edge<0.)wash*=1.-smoothstep(H-2.14,H-1.8,p.y);
      float core=exp(-3.32*edge*edge-2.63*z*z)*smoothstep(-.014,.079,edge);
      body+=core*.48;
      float density=.42+.71*puff*puff;
      float occlusion=(body*value+wash*rear)*density;
      float gain=mix(1.92,1.40,smoothstep(.42,.9,value))+.31*along;
      float confidence=smoothstep(.13,.85,max(measured.r,max(measured.g,measured.b)));
      vec3 hue=mix(vec3(.46,.73,.72),measured.rgb*(roof?1.21:1.45),confidence);
      vec3 source=f.rgb*body*mix(.45,gain,smoothstep(.69,1.,d.z))+hue*wash*rear;
      float attenuation=exp(-.83*occlusion*stride);
      rgb+=trans*source*density*stride*(.5+.5*attenuation);
      trans*=attenuation;
    }
    gl_FragColor=vec4(rgb,1.-trans);
  }`

function plume(light,reflected,mobile,slide){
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
  box(0,H+.1,frame.width+3.88,3.8,2)
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('region',new T.Float32BufferAttribute(zone,1))
  const {vapor}=light.uniforms
  const mesh=new T.Mesh(g,new T.ShaderMaterial({
    uniforms:{slide:{value:slide},vapor,reflected:{value:reflected}},defines:{TAPS:mobile?9:16},
    transparent:true,premultipliedAlpha:true,depthWrite:false,vertexShader:vertex,fragmentShader:fragment
  }))
  mesh.name='門の外縁のミスト'
  mesh.renderOrder=5
  return mesh
}
