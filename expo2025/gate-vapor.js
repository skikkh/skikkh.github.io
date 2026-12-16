// 門の外縁と梁の内側。視点側の散乱は正面固定の同一収録、板裏はリング側の観測を維持。
// 実機の放出口、噴出速度、風向、奥行きの実測値ではない。
import * as T from './lib/three.module.min.js'
import {frame} from './arch-layout.js'

const byLight=new WeakMap()
const count=54,base=62,stride=4*count

export function registerVapor(light,buffer){
  const v=new DataView(buffer)
  if(v.byteLength<6||v.getUint32(0)!==0x56505232)throw Error('門の霧のヘッダー')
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
  // 門内は3つの散乱域の位置、広がりと色。正面に投影する画像は持たない。
  if(!rows.length||pos+2>v.byteLength||v.getUint16(pos,true)!==201||pos+2+201*21!==v.byteLength)
    throw Error('門の霧の長さ')
  byLight.set(light,{rows,inside:new Uint8Array(buffer,pos+2,201*21)})
}

// 既存の照り返し配列3行目、霧54点・光斑8点より後ろの未使用領域にだけ書く。
export function gateVapor(group,light,reflected,mobile){
  const {width,data}=reflected.image
  if(width<base+count)throw Error('門の霧の領域')
  const offset=4*(2*width+base)
  const slide=new T.Vector3()
  const clouds=new Float32Array(24)
  let mesh,active=false
  return function update(t,rear=false){
    let row
    const record=byLight.get(light),rows=record?.rows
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
    const inside=record?.inside
    let inner=false
    if(inside&&t>=0&&t<200){
      const k=Math.floor(t),u=t-k
      for(let i=0;i<3;i++)for(let j=0;j<7;j++){
        const base=k*21+i*7+j,v=inside[base]*(1-u)+inside[base+21]*u
        clouds[i*8+j]=j===0?v/16-7:j===1?v/26+7.6:j===2?v/65:j===3?v/61:v/255
        if(j===6&&v>2)inner=true
      }
    }
    const visible=peak>1||rear||inner
    if(visible&&!mesh){mesh=plume(light,reflected,mobile,slide,clouds);group.add(mesh)}
    if(mesh){
      mesh.visible=visible
      mesh.geometry.setDrawRange(0,inner?144:108)
    }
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
  uniform vec4 clouds[6];
  uniform float time;
  vec2 textureAt(vec3 pos){
    vec3 uv=pos*vec3(.161,.147,.186);
    float a=textureLod(vapor,uv,0.).r;
    return vec2(a,textureLod(vapor,uv*3.3+.18*a,0.).r);
  }
  void main(){
    bool inner=kind>2.5;
    bool roof=kind>1.5&&!inner;
    float side=kind<.5?-1.:1.;
    vec3 d=normalize(point-eye);
    float B=${frame.width/2},H=${frame.top};
    vec3 lo=inner?vec3(-7.,7.4,.32):roof?vec3(-B-3.1,H-1.8,.32):vec3(side*B-3.1,0.,.32);
    vec3 hi=inner?vec3(7.,16.4,4.25):roof?vec3(B+3.1,H+2.,4.25):vec3(side*B+3.1,H,4.25);
    vec3 end=max((lo-point)/(d+1e-7),(hi-point)/(d+1e-7));
    float stride=clamp(min(end.x,min(end.y,end.z)),0.,21.)/float(TAPS);
    if(stride<.0001)discard;
    float jitter=fract(dot(gl_FragCoord.xy,vec2(.754877,.5698403)));
    vec3 rgb=vec3(0.);
    float trans=1.;
    for(int k=0;k<TAPS;k++){
      vec3 p=point+d*stride*(float(k)+.21+.58*jitter);
      if(inner){
        // 梁の下を横に流れる霧。密度の細部と実測した発光域の動きは独立。
        vec2 flow=textureAt(p*vec3(.65,1.18,.79)-time*vec3(.31,.122,-.085));
        float a=smoothstep(.27,.76,.69*flow.x+.31*flow.y);
        vec2 xy=p.xy+vec2(flow.x-.5,flow.y-.5)*1.36;
        vec3 lit=vec3(0.);
        for(int j=0;j<3;j++){
          vec4 center=clouds[2*j];
          vec2 r=(xy-center.xy)/max(center.zw*vec2(1.17,1.22),vec2(.15));
          lit+=clouds[2*j+1].rgb*exp(-.67*dot(r,r));
        }
        float dz=p.z-2.26;
        float radial=exp(-.86*dz*dz)*smoothstep(7.4,8.91,p.y)*(1.-smoothstep(15.28,16.4,p.y));
        radial*=1.-smoothstep(5.81,7.,abs(p.x));
        float m=stride*(.12+1.41*a*a)*radial;
        rgb+=trans*(lit+vec3(.087,.036,.0)*lit.b)*m*.78;
        trans*=exp(-.38*lit.b*m);
        continue;
      }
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
      // 拡大した柱脇の体積。時間とともに上下・奥行きへ崩し、横から見た板状の端を避ける。
      float falloff=1.-smoothstep(9.,13.,p.y);
      vec3 sidePos=p-vec3(0.,p.x<0.?slide.x:slide.y,0.);
      sidePos-=time*vec3(.062,.19,.108);
      vec3 roofPos=p-vec3(slide.z,time*.12,time*.051);
      vec2 noisePair=textureAt(roof?roofPos:sidePos);
      if(corner)noisePair=mix(textureAt(sidePos),noisePair,along);
      float a=noisePair.x,b=noisePair.y;
      float puff=smoothstep(.267,.78,.58*a+.54*b);
      float z=p.z-${frame.depth/2};
      float entry=1.-smoothstep(36.,42.,time);
      float thickness=max(.16,f.a)*(1.+.283*entry);
      float parallax=mix(B-side*1.61,H-3.33,along)*(1./scale-1.);
      float center=parallax+mix(.39,.46,along)*thickness+.32*(a-.46)-.20*(b-.46);
      float outside=(edge-center)/(.075+mix(.65,.69,along)*thickness);
      float body=exp(-outside*outside-1.39*(z+.44)*(z+.44))*smoothstep(-.02,.12,edge);
      body*=1.-smoothstep(1.57,roof?1.93:3.08,edge);
      if(corner)body*=1.-smoothstep(1.86,2.24,length(vec2(lateral,p.y-H)));
      // リング側の画角で測った色を、散乱域の奥行きに応じて板面へ戻す。
      float shift=roof?20.668-H:side*33.946-B;
      float offset=edge-shift*(p.z-1.477)/(85.358-1.477)+.77;
      float wash=exp(-.77*offset*offset-1.05*(z-.75)*(z-.75))*smoothstep(.0,.29,z);
      wash*=smoothstep(roof?-1.8:-1.94,-1.51,edge)*(1.-smoothstep(1.59,1.94,edge));
      if(!roof&&edge<0.)wash*=1.-smoothstep(H-2.14,H-1.8,p.y);
      float core=exp(-3.32*edge*edge-2.63*z*z)*smoothstep(-.014,.079,edge);
      body+=core*.48;
      float density=mix(.35+.81*puff*puff,.21+1.08*puff*puff,falloff)+entry*.21;
      float occlusion=(body*value+wash*rear)*density;
      float gain=mix(1.92,1.40,smoothstep(.42,.9,value))+.31*along;
      float confidence=smoothstep(.13,.85,max(measured.r,max(measured.g,measured.b)));
      vec3 hue=mix(vec3(.46,.73,.72),measured.rgb*(roof?1.21:1.45),confidence);
      vec3 incident=f.rgb*(1.+.115*entry*(1.-falloff));
      // 下部は水面から返る白い光を含む。青や赤に単色化せず、左右の測光値で広がりを変える。
      vec3 lamp=mix(incident,vec3(value*.83),.48*falloff*entry);
      lamp*=1.-.28*falloff*entry;
      vec3 source=lamp*body*mix(.7,gain,smoothstep(.54,1.,d.z))+hue*wash*rear;
      float attenuation=exp(-.83*occlusion*stride);
      rgb+=trans*source*density*stride*(.5+.5*attenuation);
      trans*=attenuation;
    }
    gl_FragColor=vec4(rgb,1.-trans);
  }`

function plume(light,reflected,mobile,slide,clouds){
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
  box(-half,H/2,6.2,H,0)
  box(half,H/2,6.2,H,1)
  box(0,H+.1,frame.width+6.2,3.8,2)
  box(0,11.9,14,9,3)
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('region',new T.Float32BufferAttribute(zone,1))
  const {vapor}=light.uniforms
  const mesh=new T.Mesh(g,new T.ShaderMaterial({
    uniforms:{slide:{value:slide},clouds:{value:clouds},time:light.uniforms.time,vapor,reflected:{value:reflected}},defines:{TAPS:mobile?9:16},
    transparent:true,premultipliedAlpha:true,depthWrite:false,vertexShader:vertex,fragmentShader:fragment
  }))
  mesh.name='門の外縁のミスト'
  mesh.renderOrder=5
  return mesh
}
