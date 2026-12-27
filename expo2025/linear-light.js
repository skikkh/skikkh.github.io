import {DataTexture,RGBAFormat,FloatType,Vector3} from './lib/three.module.min.js'

// 各灯具の放射範囲が交わる 6 m 四方の区画に登録する。
// 移動で光が脱落しないようカメラの位置やフレーム番号は表の構築に使わない。
// 320×240 区画。先頭に索引、次に参照番号、最後に始点・線分・強度・照射方向を置く。
const cols=320,rows=240,start=cols*rows,pitch=6,wide=1024
export function areaRig(mobile,course,tones,future){
  const all=[],stats={}
  const lightList={value:null}
  const uniforms={lightList,barCount:{value:0}}
  let dirty=true
  // axis は光の進む方向。台座や外壁に光が突き抜けないよう、任意に半空間を指定する。
  function line(a,b,c,range=5,soft=.28,down=0,axis=null,day=0){
    const va=new Vector3().fromArray(a),vb=new Vector3().fromArray(b)
    const center=va.clone().lerp(vb,.5),delta=vb.clone().sub(va)
    const forward=axis?new Vector3().fromArray(axis).normalize():null
    all.push({center,delta,va,range,soft,c,down,forward,day,radius:.5*delta.length()+range})
    dirty=true
  }
  function update(){
    if(!dirty)return
    dirty=false
    let links=0,max=0
    const cells=new Map()
    for(const [i,{va,delta,range}] of all.entries()){
      const lenSq=delta.x**2+delta.z**2
      const x0=va.x+960,z0=va.z+960,x1=x0+delta.x,z1=z0+delta.z
      const lo=(a,b)=>Math.max(0,Math.floor((Math.min(a,b)-range)/pitch))
      const hi=(a,b,n)=>Math.min(n-1,Math.floor((Math.max(a,b)+range)/pitch))
      for(let z=lo(z0,z1);z<=hi(z0,z1,rows);z++){
        for(let x=lo(x0,x1);x<=hi(x0,x1,cols);x++){
          const dx=(x+.5)*pitch-x0,dz=(z+.5)*pitch-z0
          const f=lenSq?Math.max(0,Math.min(1,(dx*delta.x+dz*delta.z)/lenSq)):0
          if(Math.hypot(dx-f*delta.x,dz-f*delta.z)>range+pitch*.70711)continue
          const k=x+z*cols
          if(!cells.has(k))cells.set(k,[])
          max=Math.max(max,cells.get(k).push(i))
          links++
        }
      }
    }
    const base=start+Math.ceil(links/4)
    const pavingRows=tones?tones.length/(wide*12):0
    if(tones&&pavingRows!==1&&pavingRows!==2&&pavingRows!==4)throw Error('敷材の位置の記録に誤りがあります')
    const futureRows=future?future.length/(wide*12):0
    if(!Number.isInteger(futureRows))throw Error('未来区画の舗装の記録に誤りがあります')
    if(course&&(course.length>start*3||course.length%3))throw Error('舗装データの長さが違います')
    const h=Math.ceil((base+4*all.length)/wide)+futureRows+pavingRows
    // 携帯で転送待ち・解放済みの表は従来どおり入れ替え、呼出側の再転送と解放を保つ。
    const previous=lightList.value,image=previous?.image
    const reuse=image?.width===wide&&image.height===h&&image.data instanceof Float32Array&&
      image.data.length===wide*h*4&&!previous.onUpdate&&previous.source.dataReady!==false
    // 灯具が増えると同じ高さでも参照列の端や光源の開始位置が動く。空き領域も新規配列と揃える。
    const data=reuse?image.data.fill(0):new Float32Array(wide*h*4)
    // 未来区画の床は末尾の敷材の行の直前。末尾からの行番号で読む既存の参照は変わらない。
    if(future){
      for(let i=0,j=(h-pavingRows-futureRows)*wide*4;i<future.length;i+=3,j++)data[j]=future[i]+256*future[i+1]+65536*future[i+2]
    }
    // 最終行はいのちの未来、直前はNTT。照明索引と始端位置は変えない。
    if(tones){
      for(let i=0,j=(h-pavingRows)*wide*4;i<tones.length;i+=3,j++)data[j]=tones[i]+256*tones[i+1]+65536*tones[i+2]
    }
    // 舗装用。索引の先頭320×240件の未使用の第4成分に3バイトずつ置く。
    // 24ビットの整数はFloat32に正確に収まる。照明索引のxyzと後続の参照配列は保つ。
    if(course){
      for(let i=0,j=3;i<course.length;i+=3,j+=4)data[j]=course[i]+256*course[i+1]+65536*course[i+2]
    }
    let offset=start*4
    for(const [cell,indices] of cells){
      data[cell*4]=offset
      data[cell*4+1]=indices.length
      data[cell*4+2]=indices.some(i=>all[i].day>0)?1:0
      for(const j of indices)data[offset++]=base+4*j
    }
    for(const [i,{va,delta,range,c,soft,down,forward,day}] of all.entries()){
      const n=(base+4*i)*4
      data.set([va.x,va.y,va.z,1/(range*range),delta.x,delta.y,delta.z,soft*soft,
                c[0],c[1],c[2],down,forward?.x||0,forward?.y||0,forward?.z||0,(forward?2:0)+Math.max(0,Math.min(1,day))],n)
    }
    if(reuse)previous.needsUpdate=true
    else{
      const tex=new DataTexture(data,wide,h,RGBAFormat,FloatType)
      tex.needsUpdate=true
      previous?.dispose()
      lightList.value=tex
    }
    uniforms.barCount.value=all.length
    Object.assign(stats,{count:all.length,max,links,bytes:data.byteLength})
  }
  return {uniforms,line,update,all,stats}
}

export const localLight=`
uniform int barCount;
uniform highp sampler2D lightList;
vec4 barFetch(int i){return texelFetch(lightList,ivec2(i&1023,i>>10),0);}
vec3 nearFixtures(vec3 p,vec3 n,vec3 v,vec3 albedo,float smoothness,float dimmer){
  ivec2 cell=ivec2(floor((p.xz+960.)/6.));
  if(any(lessThan(cell,ivec2(0)))||cell.x>=320||cell.y>=240)return vec3(0.);
  ivec3 entry=ivec3(barFetch(cell.x+320*cell.y).xyz);
  if(entry.y<1||(entry.z==0&&dimmer<.0001))return vec3(0.);
  vec3 sum=vec3(0.);
  vec3 r=reflect(-v,n);
  // 直近の点で拡散光、反射方向に最も近い位置で、面粗度に応じた反射光を計算。
  for(int i=0;i<entry.y;i++){
    int at=entry.x+i;
    int k=int(barFetch(at>>2)[at&3]);
    vec4 start=barFetch(k),span=barFetch(k+1);
    vec3 d=start.xyz-p,line=span.xyz;
    float ll=max(.00001,dot(line,line));
    float along=-dot(d,line)/ll;
    vec3 l=d+line*sat(along);
    float r2=dot(l,l)+span.w;
    float cutoff=1.-r2*start.w;
    if(cutoff<=0.)continue;
    vec4 flux=barFetch(k+2),axis=barFetch(k+3);
    float fall=inversesqrt(max(.0001,r2));
    float beam=mix(1.,smoothstep(-.37,.64,l.y*fall),flux.w);
    beam*=mix(mod(axis.w,2.),1.,dimmer);
    if(axis.w>=2.)beam*=smoothstep(-.065,.22,-dot(axis.xyz,l)*fall);
    if(beam<.00001)continue;
    vec3 finish=d+line;
    float fraction=2./(sqrt(dot(d,d)+span.w)+sqrt(dot(finish,finish)+span.w));
    float integrated=fraction*fall;
    float ndl=dot(n,l)*fall;
    float diffuse=clamp(.081+.919*ndl,.023,1.);
    vec3 perp=line-r*dot(r,line);
    vec3 specRay=d+line*sat(-dot(perp,d)/max(.00001,dot(perp,perp)));
    vec3 lightDir=normalize(specRay+vec3(.00001));
    vec3 h=normalize(v+lightDir+vec3(.00001));
    float nv=sat(dot(n,v)),nl=sat(dot(n,lightDir));
    float graze=pow(1.-sat(dot(v,h)),5.);
    float rough=mix(.446,.117,smoothness);
    float alpha2=min(.64,rough*rough+.113*span.w*fall*fall);
    float nh=sat(dot(n,h));
    float den=nh*nh*(alpha2-1.)+1.;
    float spec=(.036+.81*graze)*alpha2/(12.56637*den*den+.00001);
    spec*=nl/(max(.07,nv*nl)+.49*rough*(nv+nl)+.026);
    vec3 f=albedo*diffuse+min(1.78,spec*(.39+.86*smoothness));
    sum+=f*flux.rgb*(integrated*beam*cutoff*cutoff);
  }
  return min(sum,albedo*1.86+vec3(.334));
}
`
