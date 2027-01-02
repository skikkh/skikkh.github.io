import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {air,shade,vert,varying} from './light.js'
import {turnSwissCords} from './ext-h-swiss-vines.js'

// P22 だけを常設。ほかの3館と同じアトラス内の面番号は変えない。
function removeSwiss(meshes,near){
  let removed=0
  for(const m of meshes){
    if(m.userData.group!==56)continue
    const {attributes:{venue},index}=m.geometry
    const a=index.array
    for(let i=0;i<a.length;i+=3){
      if(venue.getX(a[i])!==62||venue.getX(a[i+1])!==62||venue.getX(a[i+2])!==62)continue
      a[i+1]=a[i+2]=a[i]
      ++removed
    }
    index.needsUpdate=true
  }
  if(removed!==(near?4754:1142))throw Error('P22 の元データと面数が合いません')
}

// signs にも旧小球が1個ある。専用の球と重なる202面だけをつぶし、他の面番号を保つ。
// 共有頂点はなく、旧球の中心から半径1.394m、頂点残差は19mm以内。
function removeOldBubble(scene){
  const shell=scene.children.find(m=>m.userData.group===103&&m.userData.label==='signs')
  const g=shell?.geometry
  if(!g?.index||g.attributes.position.count<9535)return
  const p=g.attributes.position, a=g.index.array
  for(let i=9363;i<=9534;i++){
    const r2=(p.getX(i)-156.04)**2+(p.getY(i)-.954)**2+(p.getZ(i)-134.495)**2
    if(r2<1.87||r2>2.02)return
  }
  // 周囲の建物を取り替えると索引の長さが変わるので、面番号に依存しない。
  let count=0
  for(let i=0;i<a.length;i+=3){
    if(a[i]<9363||a[i]>9534)continue
    if(a[i+1]<9363||a[i+1]>9534||a[i+2]<9363||a[i+2]>9534)return
    count++
  }
  if(count!==202)return
  for(let i=0;i<a.length;i+=3)if(a[i]>=9363&&a[i]<=9534)a[i+1]=a[i+2]=a[i]
  g.index.needsUpdate=true
}

const frag=varying+air+shade+`
uniform float captureFloor;
uniform sampler2D grain;
float fall(float x){return 1./(1.+x*x);}
float seam(float x,float width){
  float w=fwidth(x)+.0001;
  return (1.-smoothstep(width*.32,width+w,abs(fract(x+.5)-.5)))*width/(width+w*.52);
}
// 入口・小球の白い材料も影と空の色を残す。膜と室内灯には別の反射を与える。
void main(){
  if(P.y<captureFloor)discard;
  vec2 q=P.xz-vec2(173.813,127.539);
  vec3 k=vec3(dot(q,vec2(.667,.745)),P.y,dot(q,vec2(-.745,.667)));
  vec3 v=normalize(cameraPosition-P);
  vec3 n=normalize(toolNormal);
  if(dot(n,v)<0.)n=-n;
  int id=int(U.x+.5);
  float edge=pow(1.-sat(dot(v,n)),3.);
  float on=max(night,smoothstep(.023,.79,after));
  vec3 sky=atmosphere(reflect(-v,n));
  #ifdef CLEAR_BUBBLE
    if(id==5||id==11){
      float rim=pow(1.-sat(abs(dot(n,v))),2.);
      vec3 film=mix(sky*.71+vec3(.187,.184,.179),vec3(.729,.67,.583)+sky*.064,on);
      float alpha=(id==11?.113:.208)+rim*.36;
      gl_FragColor=vec4(haze(film,P),alpha);
      return;
    }
    float fleck=texture2D(grain,vec2(k.x+k.z,k.y)*.57).g;
    vec3 tint=mix(vec3(.303,.534,.61),vec3(.188,.567,.968),on);
    // 透明小球から反射方向に見える左右の膜。採寸した球面で輪郭を切る。
    vec3 ray=reflect(-v,n);
    vec3 rayLocal=normalize(vec3(dot(ray.xz,vec2(.667,.745)),ray.y,dot(ray.xz,vec2(-.745,.667))));
    float closest22=1.e5;
    for(int j=0;j<2;j++){
      vec3 delta=(j==0?vec3(-5.561,2.838,5.856):vec3(5.218,1.089,12.727))-k;
      float r=j==0?4.888:3.334;
      float hit=dot(rayLocal,delta);
      float offset=length(delta-hit*rayLocal);
      float entry=hit-sqrt(max(0.,r*r-offset*offset));
      float mask=(1.-smoothstep(r-.15,r+.15,offset))*step(0.,entry)*smoothstep(0.,.08,k.y+entry*rayLocal.y);
      vec3 color=j==0?vec3(1.017,.926,.714):vec3(1.052,.756,.364);
      // 重なった輪郭の手前を優先し、球の下部は接地陰、上部は空を返す。
      vec3 sphere22=(entry*rayLocal-delta)/r;
      float contact22=.63+.37*smoothstep(.015,1.12,k.y+entry*rayLocal.y);
      vec3 membrane22=mix(vec3(.77,.775,.78)*(.87+.13*sphere22.y),color,on)*contact22;
      sky=mix(sky,membrane22,mask*step(entry,closest22));
      if(mask>.5)closest22=min(entry,closest22);
    }
    vec3 ref=mix(tint,sky,.32+.44*edge)+vec3(.23,.28,.39)*edge;
    gl_FragColor=vec4(haze(ref,P),(.102+.49*edge+.057*fleck)*(.72+.42*on));
    return;
  #else
  float diffuse=max(0.,dot(n,sun));
  float vis=on>.999?0.:lightAt(P,n);
  float light=vis*diffuse;
  float level=.516+.133*n.y+.436*light;
  vec3 base=mix(vec3(.966,.987,1.),vec3(1.01,.901,.756),dusk);
  float h=length(v+sun);
  float gloss=pow(sat(dot(n,(v+sun)/max(.001,h))),87.)*vis;
  float d=distance(cameraPosition,P);
  float y=k.y;
  float contact=.63+.37*smoothstep(.015,1.12,y);
  vec3 day=base*level;
  vec3 evening=vec3(.083,.093,.114);
  if(id<8||id==30){
    // 半透明の外膜の光沢と内膜を通った光。面の法線は曲面、開口は独立した平面。
    vec2 uv=vec2(k.x*.508+k.z*.417,k.y*.371-k.z*.209);
    float weave=texture2D(grain,uv).g-.5;
    float crease=texture2D(grain,uv*vec2(.46,4.7)).r-.5;
    vec3 rib=normalize(n+vec3(.045*weave,.029*crease,.023*weave));
    float shine=pow(sat(dot(rib,(v+sun)/max(.001,h))),62.)*vis;
    float curvature=.10+.136*sat(n.y)+.16*edge;
    float translucent=(.108-.077*light)*(.74+.26*n.y);
    vec3 foil=mix(vec3(.997,.97,.925),vec3(.768,.816,.921),curvature);
    day=foil*base*(.456+.303*light+.107*n.y+translucent);
    day+=sky*(.032+.084*edge)+.079*shine;
    day*=contact*(.995+.044*weave+.029*crease);
    day=min(day,vec3(.935,.933,.925));
    vec3 cold=vec3(.151,.186,.232)*(.716+.269*n.y+.61*edge);
    evening=cold+.047*sky;
    if(id==3||id==1){
      vec3 center=id==3?vec3(-5.561,2.838,5.856):vec3(5.218,1.089,12.727);
      vec3 t=normalize(k-center);
      vec3 axis=id==3?vec3(-.02,.167,.986):vec3(-.49,.18,.853);
      float face=smoothstep(-.17,.361,dot(t,axis));
      float wash=.502+.224*sat(dot(n,v))+.206*sat(1.-t.y*t.y)+.164*edge;
      vec3 lamp=id==3?vec3(1.017,.926,.714):vec3(1.052,.756,.364);
      evening=mix(evening,lamp*wash,face*.905);
      evening+=vec3(.119,.091,.056)*fall((y-.412)*1.25);
    }
    if(id==30){
      vec3 t=normalize(k-vec3(3.925,11.613,-10.171));
      float high=smoothstep(-.75,.13,t.y);
      day=mix(day,sky*.57+vec3(.078,.083,.095),.57);
      evening+=vec3(1.071,.818,.507)*(.09+.512*high+.442*fall((y-10.83)*1.34));
      float band=fall((y-11.68)*6.);
      evening*=1.-.323*band;
      evening+=vec3(.38,.299,.207)*fall((y-10.277)*2.41);
    }
    evening*=contact*(.975+.083*weave+.048*crease);
  }else if(id==9){
    // 後部木壁の縦目。文字と開口は別メッシュの実輪郭。
    float t=abs(n.y)>.63?k.x+k.z:(abs(k.x)>10.69&&k.z< -9.79?k.z:k.x);
    float wall=1.-.281*seam(t/.129,.101);
    float wood=texture2D(grain,vec2(t*1.85,y*.159)).r;
    float lit=fall((k.x+9.572)*1.24)*smoothstep(8.31,10.,y)*(1.-smoothstep(14.75,15.72,y))*step(-10.,k.z);
    // 遠景では細い画線の高輝度を背面の壁で受ける。文字の形状は全距離で保持する。
    float longView=smoothstep(52.,154.,d);
    float stripe=fall((k.x+10.01)*4.14)*smoothstep(9.,9.43,y)+fall((k.x+9.07)*2.38)*smoothstep(11.15,11.78,y);
    lit+=2.19*stripe*longView*(1.-smoothstep(14.48,14.97,y))*step(-9.77,k.z);
    day=vec3(.263,.221,.192)*level*wall*(.69+.623*wood);
    if((n.y>.8&&P.y>3.)||(k.z<-9.93&&P.y>14.95&&distance(P,vec3(183.99,11.62,123.7))<4.9))day=vec3(.867,.910,.922)*level*(.97+.05*wood);
    evening=(vec3(.058,.048,.043)+vec3(.147,.111,.057)*lit)*wall;
  }else if(id==10){
    day=vec3(.911,.917,.891)*(.858+.116*light);
    evening=vec3(1.248,1.178,.969)*(.753+.312*abs(dot(n,v)))*(1.-.439*smoothstep(52.,154.,d));
  }else if(id==31||id==23){
    day=mix(vec3(.213,.303,.353),sky,.438+.324*edge);
    if(id==31){
      day+=vec3(.126,.116,.082);
      vec2 uv=vec2(k.x-3.927,(y-14.13)*1.336);
      float glow=fall(length(uv)*.536);
      float trim=fall((length(uv)-2.04)*7.1);
      evening=vec3(1.22,.937,.476)*(.711+.473*glow+.131*trim+.106*edge);
    }else evening+=sky*(.19+.33*edge);
  }else if(id==14||id==15||id==16){
    float t=id==14?.73046*k.x-.68295*k.z+8.004:
      (id==15?.76043*k.x+.64942*k.z-12.27:.7241*k.x-.6897*k.z-.384);
    float folds=.862+.087*seam(t/.153,.116)+.046*cos(t*40.);
    day=id==15?vec3(.208,.16,.115)*(.78+.29*fall(t)):vec3(.118,.117,.131)*folds;
    evening=id==15?vec3(.742,.509,.251)*(.543+.52*fall(t)+.201*y):
             vec3(.71,.763,.857)*(.29+.447*folds+.231*fall(y-1.14));
  }else if(id>=33&&id<=37){
    // 前庭の小球。白い丸い面は15-2・15-3と夜の実写で掲出。外膜と内部の環は別部材。
    float facing=abs(dot(n,v));
    float soft=(.78+.17*facing+.17*light)*(1.-.055*edge);
    day=vec3(.739,.832,.951)*soft;
    evening=vec3(.423,.581,.762)*(.71+.16*facing+.106*n.y);
    float printMix=1.-smoothstep(7.,24.,d);
    if(id==34||id==35){
      vec3 ink=id==34?vec3(.273,.043,.056):vec3(.542,.042,.051);
      day=mix(day,ink,printMix);
      evening=mix(evening,vec3(.022,.021,.026),printMix);
    }else if(id==36){
      day+=vec3(.172,.131,.097)*printMix;
      evening+=vec3(.018,.043,.067)*printMix;
    }else if(id==37){
      day*=1.-.11*printMix;
      evening*=1.-.17*printMix;
    }
  }else if(id==32){
    day=vec3(.893,.862,.818)*(.741+.18*abs(dot(n,v))+.11*light);
    evening=vec3(1.135,1.,.807)*(.732+.266*abs(dot(n,v)));
  }else if(id==17){
    day*=.782;
    evening=vec3(1.572,1.351,1.238);
  }else if(id==18||id==26){
    day=day*.87+.095;
    evening=vec3(.624,.859,1.139)*(.711+.239*abs(n.y)+.176*edge);
    if(id==26)evening+=vec3(.262,.32,.377);
  }else if(id==20||id==22||id==28){
    float u=k.x*.697-k.z*.717;
    float plank=1.-.46*seam(u/.131,.034);
    float stain=texture2D(grain,vec2(u*1.7,(k.x+k.z)*.131)).r;
    vec3 wood=vec3(.344,.282,.243)*(.79+.46*stain)*plank;
    if(id==28)wood=vec3(.351,.359,.346)*(.76+.56*texture2D(grain,k.xz*4.).r);
    day=wood*level;
    float localGlow=fall(length(k.xz-vec2(-6.65,17.72))*.79);
    evening=wood*(.321+.207*fall((k.z-10.)*.583))+vec3(.116,.219,.314)*localGlow;
    if(id==22){
      float foot=fall((length(k.xz-vec2(-5.561,5.856))-3.89)*1.1);
      evening+=vec3(.114,.088,.053)*foot;
      float shadeBench=fall((k.z-12.23+.071*pow(max(0.,k.x+5.8),2.))*3.3)*step(-7.04,k.x)*step(k.x,-2.12);
      shadeBench+=fall((length(k.xz-vec2(-3.96,14.86))-2.86)*3.2)*step(-3.91,k.x)*step(15.1,k.z);
      day*=1.-.34*shadeBench;
      evening*=1.-.38*shadeBench;
    }
  }else if(id==21||id==27){
    day=vec3(.13,.126,.119)*level+gloss*.39;
    evening=vec3(.044,.043,.048);
  }else if(id==24){
    day=vec3(.267,.381,.145)*level;
    evening=vec3(.137,.169,.095);
  }else{
    float front=smoothstep(2.,8.,k.z);
    float body=id==13?(P.y<11.?1.:.82):id==12?.86:id==8?.91:.685;
    day=day*body+gloss*.148+sky*edge*.074;
    evening=vec3(.202,.213,.238)*(.69+.621*front+.461*edge+.14*n.y);
    if(id==8)evening+=vec3(.27,.242,.182)*front;
    if(id==13&&k.z>5.)evening+=vec3(.104,.085,.064);
    if(id==12)evening+=vec3(.132,.126,.095);
    if(id==13&&k.z< -5.)evening+=vec3(.167,.137,.083);
  }
  gl_FragColor=vec4(haze(mix(day,evening,on),P),1.);
  #endif
}`


// 採寸した外装、前庭小球の透明膜、至近距離用の締結具・小鉢の3区画。
export async function swiss(scene,light,low){
  const data=await unpack('swiss')
  if(new DataView(data).getUint32(0,true)!==0x31304843)throw Error('P22 の形式が違います')
  const group=new T.Group()
  group.name='スイス館'
  group.position.set(173.813,0,127.539)
  group.rotation.y=-Math.atan2(.745,.667)
  group.scale.set(1.000043,1,1.000043)
  let offset=4
  const foil=new T.ShaderMaterial({uniforms:light.uniforms,side:T.DoubleSide,vertexShader:vert,fragmentShader:frag})
  const clear=new T.ShaderMaterial({defines:{CLEAR_BUBBLE:1},uniforms:light.uniforms,side:T.DoubleSide,
    vertexShader:vert,fragmentShader:frag,transparent:true,depthWrite:false,allowOverride:false})
  clear.forceSinglePass=true
  function section(name,material){
    const view=new DataView(data,offset)
    const n=view.getUint32(0,true),count=view.getUint32(4,true)
    offset+=8
    const raw=new Int16Array(data,offset,n*7)
    offset+=n*14
    const p=new Float32Array(n*3),normal=new Int16Array(n*3),uv=new Uint8Array(n*2)
    for(let i=0;i<n;i++){
      for(let k=0;k<3;k++){
        p[3*i+k]=raw[7*i+k]*.001
        normal[3*i+k]=raw[7*i+3+k]
      }
      uv[2*i]=raw[7*i+6]
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(p,3))
    geometry.setAttribute('normal',new T.BufferAttribute(normal,3,true))
    geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
    geometry.setIndex(new T.BufferAttribute(new Uint16Array(data,offset,count),1))
    offset+=count*2
    geometry.computeBoundingSphere()
    const mesh=new T.Mesh(geometry,material)
    mesh.name=name
    group.add(mesh)
    return mesh
  }
  const shell=section('気泡膜と鉄骨・円窓・館名',foil)
  section('前庭と上階の透明膜',clear)
  const small=section('締結具と植栽',foil)
  turnSwissCords(shell,small)
  // 前庭の木床。元の6面だけを畳み、手前と奥の植栽帯を抜いた板を同じ材質で置く。
  // 店の窓と出入口が参照する外装の面番号・頂点数は変えない。
  {
    const geo=shell.geometry,a=geo.index.array,u=geo.attributes.uv,first=45086*3
    let ok=a.length===45108*3&&u.count===29939
    for(let i=first;ok&&i<first+18;i++)ok=u.getX(a[i])===22
    if(ok){
      const mm=[-10800,1000,-2000,1000,5400,12690,4730,15670,1250,17840,-3000,18850,-6700,19000,-10800,17980,-648,8634,-455,8425,-163,8630,74,8641,308,8260,633,7926,903,7934,1161,8192,1198,8525,916,8783,430,8783,251,8859,-196,8985,-3198,15018,-3193,14440,-3156,13894,-2968,13702,-2722,13625,-2620,13686,-2589,13800,-2883,14181,-2941,14830,-3120,15045]
      const ix=[0,24,8,1,8,9,1,13,14,1,14,15,2,1,15,2,15,16,2,27,3,3,27,4,5,21,6,6,21,22,7,23,0,8,1,0,8,25,20,9,13,1,10,12,9,12,10,11,13,9,12,17,2,16,17,18,19,17,19,20,17,27,2,20,26,17,21,5,30,22,7,6,23,7,22,24,0,23,25,8,24,26,20,25,27,17,26,27,28,29,27,29,4,29,30,4,30,5,4]
      const pos=[],normal=[],uv=[],rings=[8,21,31]
      function point(j,y,nx,ny,nz,id){
        pos.push(mm[2*j]*.001,y,mm[2*j+1]*.001)
        normal.push(nx,ny,nz)
        uv.push(id,0)
      }
      for(let i=0;i<mm.length/2;i++)point(i,.016,0,1,0,22)
      for(let k=1;k<rings.length;k++)for(let i=rings[k-1];i<rings[k];i++){
        const j=i+1===rings[k]?rings[k-1]:i+1,p=pos.length/3
        const x=mm[2*j]-mm[2*i],z=mm[2*j+1]-mm[2*i+1],len=Math.hypot(x,z)
        for(const y of [.016,-.009])for(const t of [i,j])point(t,y,-z/len,0,x/len,21)
        ix.push(p,p+2,p+1,p+1,p+2,p+3)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
      g.setAttribute('uv',new T.Uint8BufferAttribute(uv,2))
      g.setIndex(ix)
      g.computeBoundingSphere()
      const deck=new T.Mesh(g,foil)
      deck.name='前庭の木床と植栽の縁'
      for(let i=first;i<first+18;i+=3)a[i+1]=a[i+2]=a[i]
      group.add(deck)
    }
  }
  if(offset!==data.byteLength)throw Error('P22 区画長が異なります')
  removeSwiss(low,false)
  removeOldBubble(scene)
  scene.add(group)
  small.visible=false
  function update(p){
    const d=Math.hypot(p.x-173.813,p.z-127.539,p.y-4)
    small.visible=d<(small.visible?47:43)
  }
  function blocked(x,z){
    const u=(x-173.813)*.667+(z-127.539)*.745
    const v=(z-127.539)*.667-(x-173.813)*.745
    if(v<10.8||v>19.4||u>-.62||u< -8.3)return false
    if((u+6.65)**2+(v-17.72)**2<1.57**2)return true
    if(u> -7.28&&u< -1.96&&Math.abs(v-12.23+.071*Math.max(0,u+5.8)**2)<.438)return true
    return u> -4.07&&v>14.98&&Math.abs(Math.hypot(u+3.96,v-14.86)-2.86)<.421
  }
  return {update,blocked,split(meshes){removeSwiss(meshes,true)}}
}
