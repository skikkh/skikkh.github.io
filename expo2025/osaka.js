import {buildVenueNormals} from './normal-fast.js'
// 大阪ヘルスケアパビリオン E02。座標・照明の照合条件は作業側の統合.md。
import * as T from './lib/three.module.min.js'
import {rebornInterior,northGlazing} from './osaka-reborn.js'
import {roofDetail} from './osaka-veil.js'
import {osakaEntry} from './osaka-entry.js'
import {unpack,texture,releaseTexture} from './data.js'
import {air,shade,vert,varying,wrap} from './light.js'

const V=(...p)=>new T.Vector3(...p),tau=Math.PI*2
function batch(){
  const xyz=[],rgb=[],uv=[],ids=[]
  function pt(p,c,u=0,v=0){
    rgb.push(c>>16&255,c>>8&255,c&255)
    uv.push(u,v)
    return xyz.push(p.x,p.y,p.z)/3-1
  }
  function face(a,b,c,d){
    ids.push(a,b,c,a,c,d)
  }
  function quad(a,b,c,d,col,key=0){
    face(pt(a,col,key),pt(b,col,key),pt(c,col,key),pt(d,col,key))
  }
  function bar(a,b,r,color=steel,n=6,key=0){
    const axis=b.clone().sub(a).normalize()
    const u=V(0,Math.abs(axis.y)>.94?0:1,Math.abs(axis.y)>.94?1:0).cross(axis).normalize()
    const v=axis.clone().cross(u)
    const j=xyz.length/3
    for(let i=0;i<n;i++){
      const d=u.clone().multiplyScalar(r*Math.cos(i*tau/n)).addScaledVector(v,r*Math.sin(i*tau/n))
      pt(a.clone().add(d),color,key)
      pt(b.clone().add(d),color,key)
      const p=j+2*i,q=j+2*((i+1)%n)
      face(p,q,q+1,p+1)
      if(n>4&&i>0&&i<n-1)ids.push(j,q,p,j+1,p+1,q+1)
    }
  }
  function finish(group,mat,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    g.setIndex(ids)
    if(mat.userData.tubes)buildVenueNormals(g)
    g.computeBoundingSphere()
    const m=new T.Mesh(g,mat);m.name=name
    group.add(m)
    return m
  }
  return {pt,face,bar,quad,ids,finish}
}
const steel=0xc0bdb5,ivory=0xe2e0dd
const cm=a=>V(...a).multiplyScalar(.01)
const exclusions=[[348.235,-248.558],[350.745,-246.873],[351.748,-246.48],[341.862,-244.119],[355.959,-243.905],[331.038,-231.556]]
export function osakaTree(x,z){
  return z< -230&&z> -250&&x>330&&x<357&&exclusions.some(([a,b])=>Math.abs(x-a)<.02&&Math.abs(z-b)<.02)
}
function split(meshes){
  for(const m of meshes)if(m.userData.group===10){
    const g=m.geometry,I=g.index.array,v=g.attributes.venue.array,left=[]
    for(let i=0;i<I.length;i+=3)if(v[I[i]]!==95||v[I[i+1]]!==95||v[I[i+2]]!==95)left.push(I[i],I[i+1],I[i+2])
    if(I.length!==left.length)g.setIndex(left)
  }
}

// 1階平面図上の水際を、外周の11支点に合わせる。水盤と反射カメラ自体は basins.js を使う。
const pool=(x,y)=>V(333.094805+.116179521*x-.034830623*y,.038,-279.068083+.034830623*x+.116179521*y)
const mainBank=[[311,744],[397.9,766.65],[389.73,814.89],[449.01,824.58],[457.22,782.78],[481.26,821.62],[532.55,789.72],[504.53,748.8],[551.30,760.08],[563.43,701.79],[515.28,691.35],[560.22,633.38]]
const rims=[
  [mainBank,[[575,663],[579,690],[575,716],[568,735],[585,767],[596,803],[599,841],[595,873],[582,901],[564,914],[541,917],[520,911],[494,896],[468,868],[460,890],[445,919],[423,938],[404,944],[385,940],[366,925],[351,895],[346,888],[326,895],[310,893],[302,883],[302,858],[310,832],[325,809],[338,797],[326,780]]],
  [[[67,796],[81,781],[96,799],[108,816],[98,845],[90,877]],[[79,890],[63,881],[50,867],[45,852],[46,833],[53,813]]],
  [[[90,877],[164,900]],[[160,919],[129,913],[90,898]]],
  [[[164,900],[182,858],[205,851],[221,844]],[[226,867],[224,890],[214,907],[193,917],[165,920]]]
]
function shore([bank,extra]){
  const profile=bank.map(q=>pool(...q))
  const curve=new T.CatmullRomCurve3([profile.at(-1),...extra.map(q=>pool(...q)),profile[0]],false)
  return [...profile,...curve.getPoints(extra.length*3).slice(1,-1)]
}
// 共創広場の白い縁。各組は舗装目地の方向に取った距離と、その直角方向の距離（m）。
// 散策 53.120〜59.459秒の複数角度と外周点を使用。欠測部は両端の接線でつなぐ。
const westRimSamples=[[4.56,2.975],[4.9,2.810816],[5.4,2.638686],[6,2.481823],[6.4,2.411005],[7,2.354868],[7.4,2.362403],[7.63386,2.378519],[8,2.409778],[8.4,2.455012],[9,2.554859],[9.4,2.628224],[10,2.774657],[10.5,2.933693],[10.7908,3.033284],[11,3.115476],[11.5,3.303237],[12,3.56016],[12.2,3.654073],[12.7,3.917043],[13,4.103157],[13.5,4.419816],[13.99218,4.770705]]
function arcPoints(){
  const xs=westRimSamples,pts=[]
  const slope=i=>{
    const [s0,t0]=xs[Math.max(0,i-1)],[s1,t1]=xs[Math.min(xs.length-1,i+1)]
    return (t1-t0)/(s1-s0)
  }
  // t は舗装との境界。水は実物の白い縁の中央まで接続する。
  for(let i=1;i<xs.length;i++){
    const [a,b]=xs[i-1],[e,f]=xs[i],d=e-a
    const m=slope(i-1),n=slope(i)
    const count=Math.ceil(d/.28)
    for(let j=i===1?0:1;j<=count;j++){
      const u=j/count,v=1-u,k=a+u*d
      const t=b+(f-b)*u*u*(3-2*u)+d*u*v*(m*v-n*u)
      const tangent=6*u*v*(f-b)/d+m*v*(1-3*u)+n*u*(3*u-2)
      const shift=.079/Math.hypot(1,tangent)
      const h=k-shift*tangent,g=t+shift
      pts.push(V(304.537257+.28497956*h+.95853359*g,.038,-173.419919-.95853359*h+.28497956*g))
    }
  }
  return pts
}
const outlines=rims.map(shore)
// 入口の直線、木館の水際に続く平面、背後の水面は共有したまま手前の曲線を更新。
const oldReborn=outlines[1]
outlines[1]=[...oldReborn.slice(1,13),...arcPoints()]
function inside(a,x,z){
  let hit=false
  for(let i=0,j=a.length-1;i<a.length;j=i++){
    const p=a[i],q=a[j]
    if((p.z>z)!==(q.z>z)&&x<p.x+(z-p.z)*(q.x-p.x)/(q.z-p.z))hit=!hit
  }
  return hit
}

// 水際の断面。舗装寄りは丸く、水面側は水の下まで伸ばす。頂部の高さは実写からの仮定。
// 裏側の建物の直線を残す。接線を平均して小口の隙間や縁の重複を避ける。
function rebornBorder(layer,material){
  const path=outlines[1].slice(4)
  path.push(outlines[1][0])
  const profile=[[-.079,-.014],[-.079,.029],[-.075,.046],[-.064,.06],[-.048,.068],[-.029,.073],[.025,.073],[.047,.068],[.066,.058],[.076,.041],[.079,.022],[.079,-.014]]
  const n=profile.length,vertices=[],faces=[],uv=[]
  const delta=i=>path[i+1].clone().sub(path[i]).normalize()
  // kind 5 は U.x が8を越すと別施設の濃色石に切り替わるため、全長で正規化。
  const length=path.slice(1).reduce((l,p,i)=>l+p.distanceTo(path[i]),0)
  let u=0
  for(let i=0;i<path.length;i++){
    const p=path[i]
    const a=delta(Math.max(0,i-1)),b=delta(Math.min(i,path.length-2))
    const side=a.clone().add(b).normalize()
    const scale=1/Math.max(.68,side.dot(a))
    if(i)u+=p.distanceTo(path[i-1])
    for(let j=0;j<n;j++){
      const [w,h]=profile[j]
      vertices.push(p.x-side.z*w*scale,h,p.z+side.x*w*scale)
      uv.push(u/length,j/(n-1))
      const k=i*n+j
      if(j&&i)faces.push(k-n-1,k-n,k-1,k-1,k-n,k)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(faces)
  buildVenueNormals(geo)
  const edge=new T.InstancedMesh(geo,material,1)
  edge.setColorAt(0,new T.Color(0xf0eeea).convertLinearToSRGB())
  edge.name='共創広場の白い水際'
  edge.computeBoundingSphere()
  layer.add(edge)
  return edge
}
// 最寄りの縁材と歩行者の半径を含む。内側は水面と共通の多角形で判定。
function onRebornBorder(x,z){
  if(x<307.9||x>316.1||z< -187.2||z> -172.5)return false
  const path=outlines[1]
  for(let i=4;i<path.length;i++){
    const p=path[i],q=path[(i+1)%path.length]
    const a=x-p.x,b=z-p.z,u=q.x-p.x,v=q.z-p.z
    const k=Math.min(1,Math.max(0,(a*u+b*v)/(u*u+v*v)))
    if((a-u*k)**2+(b-v*k)**2<.279**2)return true
  }
  return false
}

export function osakaPools(curb,led,layer,material){
  const pos=[],uv=[],idx=[],lines=[]
  let along=0
  for(const [i,path]of outlines.entries()){
    const base=pos.length/3,n=i===1?5:rims[i][0].length
    const flat=path.map(p=>new T.Vector2(p.x,p.z))
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(flat,[]))idx.push(base+a,base+b,base+c)
    for(let j=0;j<path.length;j++){
      const p=path[j],q=path[(j+1)%path.length]
      pos.push(...p.toArray())
      uv.push(i<2?-1:along,j<n?0:1)
      if(i>1&&j>=n-1)curb.bar(p,q,.068,0x67635b,.12)
      if(i===0&&j<n-1){
        const d=q.clone().sub(p),extent=d.length()
        lines.push({a:p,d,extent,start:along})
        along+=extent
      }
    }
  }
  // 台数は施工事例。公開図に器具座標がないため水盤側の木壁沿いに長さで配分。
  const samples=[]
  for(const {a,d,extent,start} of lines){
    const normal=V(-d.z,0,d.x).normalize()
    for(let n=.13;n<extent;n+=.07){
      const p=a.clone().addScaledVector(d,n/extent)
      const near=p.clone().addScaledVector(normal,.46)
      if(inside(outlines[0],near.x,near.z))samples.push([near,start+n])
    }
  }
  for(let i=0;i<172;i++){
    const [p,along]=samples[Math.floor((i+.5)*samples.length/172)]
    p.y=.071
    led.push([p,along,1])
    curb(p.x,.041,p.z,.17,.033,.21,0x697481)
  }
  return {pos,uv,idx,border:rebornBorder(layer,material)}
}

// 点灯式の映像で同定した南西の4頂点、間の2区画、下部2区画を調光する。
const lighting=`
uniform vec3 sampleE02[8];
vec3 roofLight(vec3 p){
  float x=p.x;
  vec3 top=mix(sampleE02[0],sampleE02[1],smoothstep(315.18,318.4,x));
  top=mix(top,sampleE02[2],smoothstep(318.4,321.69,x));
  top=mix(top,sampleE02[3],smoothstep(321.69,334.33,x));
  top=mix(top,sampleE02[4],smoothstep(334.33,344.37,x));
  top=mix(top,sampleE02[5],smoothstep(344.37,360.37,x));
  float y=mix(15.51,16.58,smoothstep(321.69,344.37,x));
  y=mix(y,18.52,smoothstep(344.37,360.37,x));
  vec3 low=mix(sampleE02[6],sampleE02[7],smoothstep(321.69,344.37,x));
  vec3 wash=mix(low,top,smoothstep(y-7.2,y-1.25,p.y));
  float side=smoothstep(-194.,-184.,p.z)*(1.-smoothstep(360.37,369.,x));
  float crown=smoothstep(7.,16.6,p.y);
  vec3 outside=mix(vec3(.288,.276,.257),vec3(.592,.592,.532),crown);
  return mix(outside,wash,side);
}`
function membrane(light,signal){
  const m=new T.ShaderMaterial({uniforms:{...light.uniforms,sampleE02:signal},side:T.DoubleSide,
    transparent:true,depthWrite:false,allowOverride:false,vertexShader:vert,
    fragmentShader:varying+air+shade+lighting+`
    void main(){
      vec3 v=normalize(cameraPosition-P);
      vec3 n=normalize(cross(dFdx(P),dFdy(P)));
      float graze=pow(1.-sat(abs(dot(n,v))),3.);
      float diffuse=abs(dot(n,sun));
      vec3 refl=reflect(-v,n);
      vec3 spec=atmosphere(refl);
      float duskLight=max(night,smoothstep(.08,.91,after));
      if(U.x>.5){
        // アグリガラスは膜とは別に各三角面の法線を使い、視線に沿った反射率を求める。
        float f=.042+.958*pow(1.-sat(abs(dot(v,n))),5.);
        vec3 env=spec*.78+.22*atmosphere(normalize(refl+vec3(.004,-.009,.002)));
        bool tank=U.x>1.5;
        float tint=(tank?.159:.068)+.038*diffuse;
        float alpha=mix(tint,.975,f);
        vec3 tintRGB=tank?vec3(.094,.149,.156):vec3(.337,.469,.453);
        tintRGB=mix(tintRGB,tank?vec3(.018,.093,.217):vec3(.416,.188,1.876),duskLight);
        vec3 glass=(tintRGB*tint*(1.-f)+f*env)/max(.001,alpha);
        glass+=vec3(3.31,3.17,2.88)*pow(sat(dot(refl,sun)),260.)*(1.-duskLight);
        gl_FragColor=vec4(haze(glass,P),alpha);
        return;
      }
      vec3 sky=vec3(.56,.598,.63)*(.65+.48*diffuse)+spec*(.31+.29*graze);
      sky+=vec3(.96,.88,.79)*pow(sat(dot(refl,sun)),130.);
      vec3 lit=roofLight(P);
      float foot=(1.-smoothstep(3.6,6.7,P.y))*smoothstep(.3,2.6,P.y);
      vec3 color=mix(sky,lit*1.47+spec*.084+foot*vec3(.68,.591,.503),duskLight);
      float opacity=mix(.409,.26,duskLight)+graze*.17+.124*foot;
      gl_FragColor=vec4(haze(color,P),opacity);
    }`})
  m.forceSinglePass=true
  return m
}
function solid(light,signal,frame){
  const m=light.material(9,null,[1,1,1],true)
  m.userData.tubes=true
  const before='if(any(isnan(result))'
  const code=frame?`
    if(U.x>4.5){
      if(U.x<5.5){
        float seed=fract((U.x-5.)*327.374);
        float blink=fract(e02Clock*(.56+.93*seed)+seed*8.1);
        float shimmer=smoothstep(.28,.44,blink)*(1.-smoothstep(.46,.65,blink));
        float hit=smoothstep(0.,.6,e02Clock)*(1.-smoothstep(58.,60.,e02Clock));
        result+=power*vec3(2.43,2.28,2.05)*hit*shimmer;
      }else{
        result=mix(result,result*.37+roofLight(P)*2.52,power);
      }
    }else if(U.x>3.5){
      float edge=pow(1.-sat(abs(dot(view,n))),3.);
      vec3 sky=atmosphere(reflect(-view,n));
      result=mix(result,base*(.029+.05*edge)+sky*(.016+.08*edge),power);
    }else{
      float spread=smoothstep(4.2,7.15,P.y);
      vec3 lit=roofLight(P)*1.58;
      float down=max(0.,-n.y);
      vec3 pool=mix(vec3(.615,.543,.445),vec3(1.15,1.03,.94),.13+.87*down);
      result=mix(result,result*.46+base*mix(pool,lit,spread),power);
    }
  `:`
    if(U.x>12.5){
      vec3 ref=atmosphere(reflect(-view,n));
      float edge=pow(1.-sat(abs(dot(view,n))),5.);
      result=U.x>13.5?result*.67+ref*(.045+.648*edge):result*.66+ref*base*(.241+.54*edge);
    }else if(U.x>11.5){
      float fibre=texture2D(grain,vec2(.178*P.z,2.24*P.x+.716*P.z+3.51*P.y)).r;
      result=(result+.098*base*(1.-power))*(.879+.25*fibre);
    }else if(U.x>4.5){
      float top=1.-smoothstep(.005,.22,abs(P.y-1.17));
      float shine=pow(1.-sat(abs(dot(view,n))),3.);
      vec3 purple=vec3(.179,.054,.94);
      float wash=exp(-2.36*(7.62-P.y))+.8*exp(-3.28*abs(P.y-4.24))+.64*exp(-2.99*abs(P.y-2.72));
      if(U.x<5.5){
        if(P.x<351.2){
          result=mix(result+.22*base,base*vec3(.198,.163,.461),power);
        }else{
          result+=base*(.14+.065*max(n.y,0.))*(1.-power);
          result=mix(result,base*(vec3(.056,.052,.184)+purple*(.119+.304*top)),power);
        }
      }else if(U.x<6.5){
        result=mix(result*.64+.099*base,result*.08+base*mix(vec3(.312,.263,1.71),purple*2.37,.16+.48*shine)*(.46+1.47*wash),power);
      }else if(U.x<7.5){
        float w=texture2D(grain,vec2((P.z-P.x)*.479,P.y*.97)).r;
        float gravel=1.-smoothstep(.228,.263,P.y);
        float surface=smoothstep(.924,.94,P.y);
        float caustic=sin(P.y*14.+sin((P.x-P.z)*7.)+.9*w);
        vec3 water=base*(.56+.52*w+.065*caustic)*(.43+.75*P.y);
        vec3 lower=mix(water,vec3(.042,.065,.056)*(.37+1.11*texture2D(grain,P.xz*7.8).r),gravel);
        lower=mix(lower,vec3(.044,.124,.121),surface);
        result=lower*mix(vec3(.94,.97,.88),vec3(.13,.63,2.17),power);
      }else if(U.x<8.5){
        result=mix(result*.51+base*.091,base*(.19+1.56*wash)*vec3(.79,.81,2.47)+purple*.132,power);
      }else if(U.x<9.5){
        float leaf=.49+.51*abs(dot(n,sun));
        result=mix(base*leaf*.74,base*(.21+wash)*vec3(.64,.59,1.72),power);
      }else{
        float lid=step(10.5,U.x);
        vec3 env=atmosphere(reflect(-view,n));
        float amt=mix(.185,.312,lid)+.34*shine;
        vec3 aluminum=mix(result*.61+base*.19,env*base,amt);
        result=mix(aluminum,base*(vec3(.063,.064,.295)+purple*(.26+.42*shine))+.088*env,power);
      }
    }else if(U.x>.5&&U.x<1.5){
      float u=U.y;
      float gap=min(fract(u),1.-fract(u)),pix=max(fwidth(u),.0005);
      float joint=(1.-smoothstep(.006,.018+.48*pix,gap))*min(1.,.049/pix);
      float grit=texture2D(grain,vec2(u*.147,P.y*.064)).r;
      float stripe=fract(sin(floor(u)*.843)*1047.92);
      float seam=1.-smoothstep(.002,.022,min(fract(P.y/3.),1.-fract(P.y/3.)));
      float nearGrain=(1.-smoothstep(.29,.91,pix));
      float slat=.963+nearGrain*(.37*(grit-.48)+.103*(stripe-.5))-.475*joint-.116*seam;
      // 入口側の水中投光を、下方から上へ減衰させてヒノキ板の縦目に残す。
      float side=smoothstep(-195.,-184.,P.z);
      float rise=exp(-.275*max(0.,P.y-.05));
      vec3 wash=vec3(1.354,1.024,.849)*(.123+.977*rise);
      float rimLight=smoothstep(333.,338.,P.x)*(1.-smoothstep(363.,371.,P.x));
      wash+=rimLight*vec3(.435,.255,.34)*rise;
      result=(result+power*side*wash*mix(base,vec3(.818,.615,.474),.36))*slat;
    }else if(U.x>1.5&&U.x<2.5){
      vec3 reflection=atmosphere(reflect(-view,n));
      result=mix(result*.64,reflection,.19+.44*pow(1.-sat(abs(dot(view,n))),3.));
    }else if(U.x<.5&&P.x<332.&&P.z> -187.&&P.y<10.5){
      result+=power*base*vec3(.218,.202,.177);
    }else if(U.x>3.5){
      result+=power*vec3(2.28,1.55,.68);
    }else if(U.x>2.5){
      result=mix(result,result*.45+base*vec3(.026,.026,.023),power);
    }
  `
  if(!m.fragmentShader.includes(before))throw Error('大阪館の照明式を確認してください')
  if(frame){
    m.uniforms.sampleE02=signal
    m.fragmentShader='uniform float e02Clock;\n'+lighting+m.fragmentShader
  }
  m.fragmentShader=m.fragmentShader.replace(before,code+before)
  return m
}


// 大阪館「いのちの湧水」。Viking Dome Japanの施工値φ7.0×H6.4m。
// 周方向に5区画を繰り返す。下端の10点と上部の76点。各段の回転は点群の周期と公式145,146で照合。
const aqX=356.346,aqZ=-152.575,taX=356.387,taZ=-152.623,taAngle=-.44374
function aquaHit(x,z){
  const dx=x-taX,dz=z-taZ
  if(dx*dx+dz*dz>15.7)return false
  const c=.903152326,s=-.429320249
  const u=Math.abs(dx*c+dz*s),v=Math.abs(-dx*s+dz*c)
  return Math.max(u,.5*u+.866025404*v)<3.405
}
function aquaStructure(solid,panes,small){
  const polar=(a,r,y)=>V(aqX+r*Math.cos(a),y,aqZ+r*Math.sin(a))
  const rings=[[2.045,1.222,0.499831,1.128149],
    [3.003,2.316,0.737434,1.128147,1.518862],
    [3.467,3.433,0.49983,0.921875,1.334422],
    [3.477,4.678,0.706102,1.128148,1.550194],
    [3.049,5.745,0.499829,0.890542,1.365755],
    [2.18,6.78,0.499829,1.128147],
    [1.26,7.389,0.49983],
    [0,7.622,0]]
  const faces=[66,65,77,63,47,62,39,54,25,50,49,65,80,84,85,74,60,73,74,73,82,74,75,62,74,82,75,35,50,36,35,49,50,33,18,17,33,17,32,64,65,49,53,54,39,5,17,18,37,21,36,51,50,66,51,66,67,78,67,66,78,68,67,81,82,73,46,32,31,46,31,45,3,15,4,61,46,45,16,4,15,16,5,4,16,17,5,16,15,31,16,31,32,16,32,17]
  const bottom=[0,10,25,40,55,70,80,85,86]
  const nodes=[],bands=[]
  for(const [k,[r,y,...angles]]of rings.entries()){
    for(let j=0;j<(r?5:1);j++){
      for(const a of angles){
        bands.push(k)
        nodes.push(polar(a+j*tau/5,r,y))
      }
    }
  }
  const rotate=(i,k)=>{
    const a=bottom[bands[i]],n=bottom[bands[i]+1]-a
    return n===1?i:a+(i-a+k*n/5)%n
  }
  const edge=new Set(),ball=V(aqX,4.122,aqZ),white=0xeceae0
  // 三角ガラスを挟む押縁。辺の直交断面を外周法線に沿わせる。
  function strut(i,j){
    const k=Math.min(i,j)*86+Math.max(i,j)
    if(edge.has(k))return
    edge.add(k)
    const a=nodes[i],b=nodes[j],axis=b.clone().sub(a).normalize()
    const t=a.clone().lerp(b,.5).sub(ball)
    const u=t.cross(axis).normalize(),v=axis.clone().cross(u)
    const row=(p,s)=>([[-1,-1],[1,-1],[1,1],[-1,1]]).map(([x,y])=>p.clone()
      .addScaledVector(u,x*.024).addScaledVector(v,y*.035-.008).addScaledVector(axis,s))
    const A=row(a,.008),B=row(b,-.008)
    for(let l=0;l<4;l++){
      const m=(l+1)%4
      solid.quad(A[l],B[l],B[m],A[m],l===0?0xa8a89f:white,6)
    }
  }
  const glassIDs=nodes.map(p=>panes.pt(p,0xffffff,1))
  for(let k=0;k<5;k++){
    for(let j=0;j<faces.length;j+=3){
      const a=rotate(faces[j],k),b=rotate(faces[j+1],k),c=rotate(faces[j+2],k)
      strut(a,b);strut(b,c);strut(c,a)
      panes.ids.push(glassIDs[a],glassIDs[b],glassIDs[c])
    }
  }
  for(const [i,p]of nodes.entries()){
    const n=p.clone().sub(ball).normalize()
    if(i<10)solid.bar(p.clone().setY(1.127),p.clone().setY(1.241),.077,white,8,6)
    else solid.bar(p.clone().addScaledVector(n,-.064),p.clone().addScaledVector(n,.041),.061,white,6,6)
    small.bar(p.clone().addScaledVector(n,.04),p.clone().addScaledVector(n,.054),.016,0x8b908e,6,6)
  }
  // 4枚の奥まった水槽窓。X正・Z負の2面は点検扉のある側。
  for(let i=0;i<6;i++){
    const a=taAngle+i*tau/6,c=Math.cos(a),s=Math.sin(a)
    const at=(x,y,d=0)=>V(taX+c*(3.19+d)-s*x,y,taZ+s*(3.19+d)+c*x)
    const strip=(l,b,r,t,d,col,key=5)=>solid.quad(at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d),col,key)
    const tube=(l,y,r,z,d=.013,w=.012)=>small.bar(at(l,y,d),at(r,z,d),w,0x737a78,5,5)
    const end=3.19/Math.sqrt(3),w=1.476
    const near=at(-end,1.174),far=at(end,1.174)
    solid.ids.push(solid.pt(near,white,5),solid.pt(far,white,5),solid.pt(V(taX,1.174,taZ),white,5))
    strip(-end,-.028,end,.076,0,0x696d69)
    if(i===5||i===0){
      strip(-end,.076,end,1.174,0,white)
      for(const x of [-1.23,0,1.23]){
        tube(x,.079,x,1.16,.004,.0055)
        tube(x-.065,.521,x-.065,.637,.011,.0135)
      }
      tube(-1.23,1.127,1.23,1.127,.004,.006)
    }else{
      const l=.221,h=1.001
      strip(-end,.076,-w,1.174,0,white)
      strip(w,.076,end,1.174,0,white)
      strip(-w,.076,w,l,0,white)
      strip(-w,h,w,1.174,0,white)
      const corners=[[-w,l],[w,l],[w,h],[-w,h]]
      for(let j=0;j<4;j++){
        const A=corners[j],B=corners[(j+1)%4]
        solid.quad(at(...A),at(...B),at(...B,-.089),at(...A,-.089),j===0?0xc0beba:0xa3a399,5)
        tube(...A,...B,-.068,.013)
      }
      lid(at,small,i)
      const inner=1.26,deep=-.923
      strip(-inner,l,inner,h,deep,[0,0x63908e,0x548883,0x87a779,0x638e7f][i],7)
      for(let j=0;j<4;j++){
        const A=corners[j],B=corners[(j+1)%4]
        const back=([u,y])=>at(u*inner/w,y,deep)
        solid.quad(at(...A,-.089),at(...B,-.089),back(B),back(A),0x496660,7)
      }
      panes.quad(at(-w,l,-.074),at(w,l,-.074),at(w,h,-.074),at(-w,h,-.074),white,2)
    }
  }
  cradleCase(solid,small)
  return {nodes,frames:edge.size}
}

// アクアポニックスの機器と説明板。公式145-1と146-0、8月の西面の手前。
// 文字盤の正面と背後の機器は別々に計測した。筐体の最小厚みが10cmの測点間隔以下の部分は推定。
function cradleAt(u,y,d=0){
  return V(349.496+.99843*u-.0560*d,y,-154.436+.0560*u+.99843*d)
}
function cradleHit(x,z){
  if(x<347.97||x>351.02||z< -155.54||z> -154.02)return false
  const u=.99843*(x-349.496)+.0560*(z+154.436)
  const v=-.0560*(x-349.496)+.99843*(z+154.436)
  const a=Math.max(0,Math.abs(u)-1.184),b=Math.max(0,Math.abs(v+.106)-.145)
  const h=Math.max(0,Math.abs(u-.545)-.452),t=Math.max(0,Math.abs(v+.47)-.302)
  return Math.min(a*a+b*b,h*h+t*t)<.21**2
}
function cradleCase(body,trim){
  function cabinet(l,r,b,t,a,e,hue){
    const p=(u,v,z)=>cradleAt(u,v,z)
    const A=p(l,b,e),B=p(r,b,e),C=p(r,t,e),D=p(l,t,e)
    const E=p(l,b,a),F=p(r,b,a),G=p(r,t,a),H=p(l,t,a)
    body.quad(A,B,C,D,hue,5)
    body.quad(H,G,F,E,hue,5)
    body.quad(A,D,H,E,hue,5)
    body.quad(B,F,G,C,hue,5)
    body.quad(D,C,G,H,hue,5)
  }
  cabinet(-1.184,1.184,-.016,.067,-.258,.039,0xa6a5a0)
  cabinet(-1.163,1.163,.067,.831,-.242,.021,0xebebe6)
  cabinet(-1.143,1.143,.831,2.224,-.208,0,0xecece7)
  cabinet(.093,.997,.121,2.052,-.772,-.195,0xd3d4cd)
  for(let i=0;i<11;i++){
    const h=1.693+.018*i
    trim.bar(cradleAt(.195,h,-.779),cradleAt(.89,h,-.779),.0052,0x7a7972,5,5)
  }
}
// アルミ引違い桟、受け、クランプと小札。水平方向を眺める側の右から左へ測る。
function lid(at,batch,i){
  const mt=0x939492,cap=0xcacaca
  function rail(a,b,d,e,h,r,c=mt){batch.bar(at(a,h,d),at(b,h,e),r,c,6,10)}
  for(let j=0;j<=4;j++){
    const u=(j-2)*.727
    for(const v of [-.018,.018])rail(u+v,u+v,-.044,-.639,1.203,.011,cap)
    rail(u,u,-.047,-.635,1.199,.015,0x797b80)
    if(j<4){
      const left=u+.029,right=u+.697
      batch.quad(at(left,1.193,-.059),at(right,1.193,-.059),at(right,1.193,-.623),at(left,1.193,-.623),0x858c8d,11)
      rail(left,right,-.05,-.05,1.203,.012,cap)
      rail(left,right,-.636,-.636,1.203,.012)
      for(const x of [u+.099,u+.629])rail(x,x,-.492,-.586,1.22,.009,0x414547)
    }
  }
  rail(-1.474,1.474,-.024,-.024,1.187,.012,0x6b7072)
  for(const x of [-1.31,-.651,.651,1.31]){
    batch.bar(at(x,1.186,-.036),at(x,1.223,-.036),.011,0x363735,6,10)
  }
}

// 2025年8月の印刷と映像。主板・上段のモニターと水槽札を近くでのみ読み込む。
// 4K散策43.210・44.845・46.046秒。現場の壁角を原点に投影。表示面と接地点を別々に合わせる。
// 後扉・車体上端の位置と車輪の接地は独立。見えない車体前方の長さは従来値。
const aleCos=.2519547,aleSin=.967739,aleScale=.732626
const aleVan=(w,h,t)=>westAt(-3.38137+aleCos*w*aleScale-aleSin*t,h,-.27694-aleSin*w*aleScale-aleCos*t)
const aleBars=[[-.19622,1.17322],[.78867,1.21214],[1.32975,1.16836],[-.09489,.23419],[-1.72,-.89]]
const aleBoards=[[-3.044,.887,1.465,1.206,.806,.618],[-4.181,.711,.983,1.172,.918,.563]]
// 角の白地と色柄が接する面。43～49秒の6方向で向きを検算。
const aleCorner=[307.612,-188.3],caseC=.9991498,caseS=.041228
function aleHit(x,z){
  if(x<303.2||x>310.65||z< -195.88||z> -186.88)return false
  const dx=x-aleCorner[0],dz=z-aleCorner[1]
  const a=-dx*caseC+dz*caseS,b=dx*caseS+dz*caseC
  if(a>=-.216&&a<1.658&&b>=-.216&&b<1.171)return true
  const u=westU(x,z),d=westD(x,z)
  for(const [p,w,,,,back] of aleBoards){
    if(Math.abs(u-p)<w*.5+.223&&d>back-.215&&d<1.455)return true
  }
  if(aleBars.some(([a,b])=>Math.hypot(u-a,d-b)<.39))return true
  if(u>aleBars[0][0]&&u<aleBars[2][0]&&Math.abs(d-1.194)<.22)return true
  const w=(u+3.38137)*aleCos-(d+.27694)*aleSin,t=-(u+3.38137)*aleSin-(d+.27694)*aleCos
  return w>-.22&&w<2.6*aleScale+.22&&t>-.22&&t<4.05||w>.569&&w<1.633&&t>-.99&&t<=0
}
// 47.180〜49.516秒に前面と左側が映るミスト機。固定設備ではないため、この瞬間の位置の1台のみ。
// 通常仕様の幅0.57m・奥行0.55mと、3時点の外形・窓の四隅を使用。移動経路と裏側の操作部は不明。
const mistStand=[311.145,-191.493]
function mistModel(b){
  const c=.96816,s=.25033
  const at=(u,y,d)=>V(mistStand[0]-c*u+s*d,y,mistStand[1]-s*u-c*d)
  const white=0xf3f2ec,edge=0xd8d5ce,rubber=0x242328,ink=0x18191e
  // 黒いバンパー、車輪、側板、肩の丸み。上下の縁以外では法線を連続させる。
  const profile=(bands,col,n=28,power=1,key=0)=>{
    let old
    for(const [h,r,d,k=0] of bands){
      const row=[]
      const sp=t=>Math.sign(t)*Math.pow(Math.abs(t),power)
      for(let j=0;j<n;j++){
        const a=-j*tau/n
        row.push(b.pt(at(sp(Math.cos(a))*r,h,sp(Math.sin(a))*d+k),col,key))
      }
      if(old)for(let i=0;i<n;i++){
        const j=(i+1)%n
        b.face(old[i],old[j],row[j],row[i])
      }
      old=row
    }
  }
  profile([[.001,.198,.204],[.014,.217,.212],[.037,.225,.217]],rubber)
  profile([[.012,.225,.219],[.033,.243,.239],[.086,.263,.254],[.11,.265,.254]],white)
  profile([[.106,.266,.255],[.116,.269,.256],[.143,.269,.256],[.154,.259,.25]],0x555352)
  profile([[.149,.262,.252],[.203,.264,.251]],rubber)
  profile([[.197,.268,.261],[.209,.276,.267],[.229,.277,.268],[.294,.277,.268],[.318,.265,.25]],white)
  profile([[.292,.279,.26],[.315,.279,.259],[.342,.277,.255]],rubber,32,.78)
  profile([[.322,.264,.242],[.342,.272,.252],[.397,.275,.25],[.942,.273,.246],[1.064,.265,.235],[1.115,.25,.213,-.009],[1.169,.22,.179,-.014],[1.214,.168,.126,-.016],[1.247,.084,.082,-.019],[1.252,.001,.001,-.019]],white,32,.72)
  // 三つの窓は角の半径の違う前面埋込み。上のガラスは後ろに傾斜。
  const panel=(u,h,w,H,r,d,lean,color,key=0)=>{
    const point=(x,y)=>at(x+u,y+h,d-y*lean)
    const rows=[]
    for(let i=0;i<4;i++){
      const x=(i===0||i===3?1:-1)*(w*.5-r),y=(i<2?1:-1)*(H*.5-r)
      for(let j=0;j<=4;j++){
        const a=(4*i+j)*tau/16
        rows.push(b.pt(point(x+r*Math.cos(a),y+r*Math.sin(a)),color,key))
      }
    }
    const o=b.pt(point(0,0),color,key)
    for(let i=0;i<rows.length;i++)b.ids.push(o,rows[i],rows[(i+1)%rows.length])
  }
  panel(0,.663,.268,.503,.043,.255,0,0x232326)
  panel(0,.679,.243,.395,.032,.258,0,0x605b59,14)
  panel(0,1.008,.119,.024,.012,.245,.09,ink)
  for(const side of [-1,1]){
    panel(.132*side,.919,.022,.021,.009,.241,.17,ink)
    panel(.093*side,.138,.048,.021,.009,.255,0,ink)
    // 上部の角と側面の噴霧ノズル、パネルの縦継ぎ。
    const atSide=(x,y,d)=>at(side*x,y,d)
    b.bar(atSide(.261,1.005,-.041),atSide(.283,1.005,-.041),.014,0xbebdbc,10,13)
    b.bar(atSide(.283,1.005,-.041),atSide(.286,1.005,-.041),.005,ink,8)
    b.bar(atSide(.225,.345,.168),atSide(.225,1.013,.161),.0022,0xb5b4b2,4)
    b.bar(atSide(.156,1.168,-.071),atSide(.185,1.211,-.074),.024,edge,8)
    b.bar(atSide(.185,1.21,-.074),atSide(.185,1.214,-.074),.013,ink,8)
  }
  // 上の斜面の裏は曲面の肩で止める。
  const P=(u,v,h)=>at(u,1.145+v,.218-1.003*v+h)
  for(const j of [-1,1]){
    b.quad(P(j*.171,-.071,0),P(j*.167,.103,0),P(j*.139,.102,-.064),P(j*.139,-.071,-.114),ink)
  }
  panel(0,1.151,.339,.202,.057,.209,1.003,0x202631,13)
  panel(0,1.151,.301,.167,.047,.212,1.003,0x484c59,14)
  panel(0,.305,.222,.076,.035,.267,.047,white)
  panel(.01,.365,.019,.011,.005,.256,.019,rubber)
  panel(0,.129,.092,.017,.006,.256,0,ink)
  // M字の徽章と下のロゴ。文字の点や細い線も面として残す。
  const stroke=(x,y,z,t,r,col=0x365d75)=>{
    const L=Math.hypot(z-x,t-y),dx=(t-y)*r/L,dy=(x-z)*r/L
    b.quad(at(x-dx,y-dy,.277),at(z-dx,t-dy,.277),at(z+dx,t+dy,.277),at(x+dx,y+dy,.277),col)
  }
  const logo=[[-.024,.267],[-.012,.29],[.001,.267],[.012,.29],[.024,.267]]
  for(let j=1;j<logo.length;j++)stroke(...logo[j-1],...logo[j],.0031)
  const glyph=['0600234046','2026','06003041422303|2346','062046|1333','0600304142230343453606','000646','40000646|0333']
  for(const [i,letter] of glyph.entries()){
    for(const path of letter.split('|')){
      const pt=j=>[-.028+i*.0082+.00138*Number(path[j]),.251-.00138*Number(path[j+1])]
      for(let j=2;j<path.length;j+=2)stroke(...pt(j-2),...pt(j),.00048,0x4c5967)
    }
  }
}

function eventPaper(light,uniform){
  return new T.ShaderMaterial({
    uniforms:{...light.uniforms,plaque:uniform},vertexShader:vert,vertexColors:true,
    side:T.FrontSide,allowOverride:false,fragmentShader:varying+air+`
    uniform sampler2D plaque;
    void main(){
      vec3 ink=texture2D(plaque,U).rgb;
      float d=max(night,smoothstep(.08,.91,after));
      vec3 paper=ink*ink*mix(vec3(.937,.941,.986),vec3(.127,.117,.207),d);
      gl_FragColor=vec4(haze(paper,P),1.);
    }`
  })
}
function eventGuide(group,light,mobile){
  const atlas=batch(),uniform=wrap(null)
  const corner=(u,v)=>{
    const dx=(u-.5)*.545
    return atlas.pt(V(306.135-.951*dx+.309*.038,1.719-.772*v,-171.738-.309*dx-.951*.038),0xffffff,u,v)
  }
  atlas.face(corner(0,1),corner(1,1),corner(1,0),corner(0,0))
  const mesh=atlas.finish(group,eventPaper(light,uniform),'6月1〜3日のボールプール案内')
  mesh.visible=false
  return postAt(mesh,uniform,mobile,'osaka-stage-guide',mobile?48:64)
}
function aleStand(group,light,walls,mobile){
  const atlas=batch(),metal=batch()
  function paper(at,x,y,w,h,flip=false){
    const p=(u,v)=>atlas.pt(at(u,v),0xffffff,(x+w*(flip?v:u))/2048,(y+h*(flip?u:v))/1536)
    atlas.face(p(0,1),p(1,1),p(1,0),p(0,0))
  }
  function box(pos,x,y,z,w,h,d,c,key=0){
    const a=pos(x,y,z),b=pos(x+w,y,z),e=pos(x,y+h,z),f=pos(x+w,y+h,z)
    const i=pos(x,y,z+d),j=pos(x+w,y,z+d),k=pos(x,y+h,z+d),l=pos(x+w,y+h,z+d)
    metal.quad(i,j,l,k,c,key)
    metal.quad(b,a,e,f,c,key)
    metal.quad(a,i,k,e,c,key)
    metal.quad(j,b,f,l,c,key)
    metal.quad(e,k,l,f,c,key)
    metal.quad(a,b,j,i,c,key)
  }
  const silver=0xbebebc,enamel=0xe7e7e0,blue=0x183976
  // 映像で白い面が途中まで見える筐体。短辺には別の印刷が回る。
  const front=(u,h,d)=>{
    const s=u*.801,t=d*.809
    return V(aleCorner[0]-caseC*s-caseS*t,h*.9911,aleCorner[1]+caseS*s-caseC*t)
  }
  box(front,0,.017,-1.18,1.8,2.552,1.18,0xcad2d6)
  box(front,.032,0,-1.14,1.736,.019,1.118,0x454447)
  paper((u,v)=>front(u*1.8,2.569-2.552*v,.005),1194,8,836,1205)
  paper((u,v)=>front(-.004,2.569-2.552*v,(u-1)*1.18),8,1222,696,302,true)
  for(const y of [.075,1.816])box(front,.048,y,.007,1.703,.004,.004,0x747571,13)
  for(const x of [.048,1.747])box(front,x,.075,.007,.004,1.741,.004,0x747571,13)
  metal.bar(front(.122,1.002,.005),front(.122,1.002,.033),.027,0x8b8e96,12,13)
  box(front,.108,.999,.033,.021,.006,.004,0x232323)
  for(const [center,w,H,near,topD,back] of aleBoards){
    const white=w>.8
    const pos=(x,h,d=0)=>westAt(center+x,h,near+(topD-near)*(h-.06)/H+d)
    const plate=(u,v)=>pos((u-.5)*w,.06+H*(1-v),.004)
    const foot=(x,h)=>westAt(center+x,h,back+(topD-.036-back)*(h-.017)/(H+.006))
    box(pos,-w/2,.06,-.019,w,H,.019,white?enamel:0x976132)
    if(white)paper(plate,8,8,632,1200)
    else paper(plate,664,12,475,811)
    for(const edge of [-1,1]){
      const x=edge*(w/2-.039)
      const top=pos(x,H+.023,-.036)
      metal.bar(pos(x,.02,-.033),top,.016,silver,5,13)
      metal.bar(foot(x,.017),top,.016,silver,5,13)
      metal.bar(pos(x,.26,-.043),foot(x,.26),.009,silver,5,13)
      box(westAt,center+x-.026,0,back-.056,.052,.03,.112,0x29292b)
      box(westAt,center+x-.026,0,near-.081,.052,.03,.104,0x29292b)
    }
    for(const h of [.044,.244])metal.bar(foot(.5*w-.04,h),foot(.04-.5*w,h),.016,silver,6,13)
    box(westAt,center-.266,.034,back+.006,.532,.21,.421,0xe4e3de)
    box(westAt,center-.093,.146,back,.186,.063,.011,0x918d7e)
    if(white)continue
    const at=(u,v,t=.038)=>pos((u-.5)*.796,1.461-.492*v,t)
    const badge=[[.007,.508],[.044,.333],[.144,.166],[.311,.045],[.522,.006],[.708,.045],[.864,.161],[.959,.297],[.996,.5],[.984,.655],[.922,.78],[.833,.819],[.735,.811],[.612,.751],[.505,.735],[.413,.75],[.272,.812],[.159,.825],[.062,.749],[.023,.674]]
    const corner=(u,v)=>atlas.pt(at(u,v),0xffffff,(659+u*509)/2048,(842+v*342)/1536)
    const mid=corner(.5,.477)
    const stem=metal.pt(at(.5,.477,.005),0xd2b17b)
    const f=badge.map(p=>corner(...p))
    for(let j=0;j<f.length;j++){
      const k=(j+1)%f.length
      const a=at(...badge[j],.005),b=at(...badge[k],.005)
      atlas.ids.push(mid,f[k],f[j])
      metal.quad(at(...badge[j]),at(...badge[k]),b,a,0x886640,12)
      metal.ids.push(stem,metal.pt(a,0xdabb86),metal.pt(b,0xdabb86))
    }
  }
  // 側を開いた青い車体、薄い庇、後ろの扉、梯子と移動式の送風機。
  const van=(w,h,t)=>aleVan(w,.1173+.98361*h,t)
  const part=(x,y,z,w,h,d,c,key=0)=>box((a,b,k)=>van(a,b,-k),x,y,-z-d,w,h,d,c,key)
  part(0,.438,0,2.596,.111,3.8,blue)
  part(0,2.258,0,2.596,.247,3.8,blue)
  part(2.551,.54,0,.048,1.718,3.801,0xd2d0c7)
  part(0,.54,3.74,2.558,1.718,.072,blue)
  for(const w of [0,.436,2.521])part(w,.496,.002,.07,1.78,.098,blue)
  part(0,.54,.02,.42,1.718,.04,blue)
  part(.48,.545,.88,1.87,.847,2.846,0xa3a4a3)
  part(.42,1.301,.547,1.91,.105,2.971,0xd4d3cc,13)
  for(let i=0;i<2;i++){
    const q=1.579+i*.5
    part(q,.55,-.066,.493,1.778,.065,0xd2d0c7,13)
    part(q,2.306,-.074,.5,.024,.064,silver,13)
    part(q+.434,1.48,-.086,.053,.1,.029,0xa09c91,13)
    part(q+.434,1.513,-.115,.144,.034,.061,silver,13)
    part(.028+.374*i,.448,-.155,.034,1.959,.036,silver,13)
    part(.264+1.853*i,.314,-.03,.215,.106,.066,0x972f20)
    part(.182+1.85*i,2.382,-.028,.162,.059,.019,0x993c31)
    part(.4+1.362*i,2.51,1.61,.66,.216,.941,0x929496)
    for(const t of [.876,3.034]){
      const x=.13+i*2.332
      metal.bar(aleVan(x-.123,.311,t),aleVan(x+.123,.311,t),.311,0x202127,14)
      metal.bar(aleVan(x-.141,.311,t),aleVan(x+.141,.311,t),.163,0x696963,12,13)
    }
  }
  for(let j=0;j<6;j++)part(.036,.55+j*.319,-.154,.382,.024,.038,steel,13)
  part(.996,2.401,-.052,.173,.056,.062,enamel)
  const canopy=(s,h,t)=>van(-s,h-.123*s,t)
  // 先端は筐体の手前。奥行きは柱と上端の見える範囲から推定。
  box(canopy,0,2.291,.032,1.767,.046,2.552,0x8d9297,13)
  for(const z of [.134,2.49])metal.bar(van(.016,1.025,z),canopy(1.734,2.309,z),.022,silver,6,13)
  const cooler=(x,y,z,w,h,d,c,key=0)=>box((a,b,k)=>aleVan(a,b,-k),x,y,-z-d,w,h,d,c,key)
  cooler(1.095,.091,-.755,.575,.859,.649,0xc3bfae)
  cooler(1.108,.941,-.74,.547,.039,.63,0x4bcaba,13)
  cooler(1.665,.417,-.657,.02,.534,.46,0x414646)
  for(const w of [1.173,1.592])for(const t of [-.692,-.173])metal.bar(aleVan(w-.021,.048,t),aleVan(w+.018,.048,t),.047,0x353333)
  for(const side of [-1,1]){
    const hose=t=>aleVan(1.38+side*(.085+.32*t),.978+.413*t+.029*Math.sin(t*3),-.435+.164*t*t)
    for(let i=0;i<7;i++)metal.bar(hose(i/7),hose((i+1)/7),i%2===0?.097:.094,i===0||i===6?0x43a8a1:enamel,10)
  }
  for(let idx=0;idx<aleBars.length;idx++){
    const [u,d]=aleBars[idx]
    const stand=[[.166,0],[.165,.025],[.126,.065],[.067,.084],[.022,.087],[.022,.751],[.042,.775],[.04,.81],[.018,.829],[0,.832]]
    for(let k=1;k<stand.length;k++){
      const at=(j,r)=>westAt(u+stand[r][0]*Math.sin(j*tau/12),stand[r][1],d+stand[r][0]*Math.cos(j*tau/12))
      for(let j=0;j<12;j++)metal.quad(at(j,k-1),at(j+1,k-1),at(j+1,k),at(j,k),k<5?0x403d3b:0xf5f3ec)
    }
    if(idx>=2)continue
    const [a,b]=aleBars[idx+1]
    const chain=t=>westAt(u*(1-t)+a*t,.759-(idx?.919:.48)*t*(1-t),d*(1-t)+b*t)
    for(let j=0;j<26;j++)metal.bar(chain(j/26),chain((j+1)/26),j%2?.011:.009,enamel,4)
  }
  const postLabel=(w,h,d)=>westAt(aleBars[3][0]+.92388*w+.38268*d,h,aleBars[3][1]-.38268*w+.92388*d)
  box(postLabel,-.165,.675,.031,.33,.21,.018,0x868889)
  box(postLabel,-.162,.678,.049,.324,.204,.004,0xf0ede8)
  metal.bar(postLabel(0,.697,.031),postLabel(0,.781,-.009),.039,0xdddcd8,8)
  // 仕切りの小札と関西館通用口のコーン。正面の印刷面だけを使用。
  paper((u,v)=>postLabel(-.16+.32*u,.877-.194*v,.054),756,1232,406,246)
  paper((u,v)=>{
    const h=(.5-v)*.149
    return westAt(12.728+(u-.5)*.108,.638+.9901*h+.00121,.317-.14053*h+.0087)
  },1196,1232,154,266)
  mistModel(metal)
  const physical=metal.finish(group,walls,'共創の売り場と白い仕切り')
  physical.visible=false
  const uniform=wrap(null),m=eventPaper(light,uniform)
  const label=atlas.finish(group,m,'アサヒグループと大阪府との共創')
  label.visible=false
  const visible=mobile?69:96,show=postAt(label,uniform,mobile,'osaka-ale-guide',visible)
  return d=>{
    physical.visible=d<visible
    return show(d)
  }
}
function cradleInfo(group,light,trim,mobile){
  const atlas=batch()
  function face(at,x,y,w,h,k=0){
    const p=(u,v)=>atlas.pt(at(u,v),k,(x+w*u)/2048,(y+h*v)/2048)
    atlas.face(p(0,1),p(1,1),p(1,0),p(0,0))
  }
  // 注記と符号は元の1枚の余白に2倍・1セル5画素で配置。背面・発光部や負荷を増やさず、印刷位置で面を分割する。
  const print=(l,t,r,b,x,y,w,h)=>face((u,v)=>cradleAt(2.282*((l-1)+(r-l)*u)/2046-1.141,2.222-1.379*((t-1)+(b-t)*v)/1234,.006),x,y,w,h,0xffffff)
  const paper=(l,t,r,b)=>{if(r>l&&b>t)print(l,t,r,b,1964,926,48,56)}
  print(1,1,2047,913,1,1,2046,912)
  print(1,913,1214,1235,1,913,1213,322)
  let right=1214
  for(const [l,w,lines] of [
    [1233.2,50.6,[[931,51.5,1231,1040,145,145]]],
    [1292,141,[[925,67,1757,1041,282,134]]],
    [1441.5,51.6,[[932.3,52.3,1397,1034,165,165]]],
    [1501,168,[[925,35,251,1652,336,70],[960,34,604,1652,336,68],[994,15,952,1652,336,30]]],
    [1674.8,51.5,[[933,52.45,1581,1034,165,165]]],
    [1735,177,[[928,33,1298,1652,354,66],[964,28,1666,1652,354,56]]]
  ]){
    paper(right,913,l,1235)
    let bottom=913
    for(const [y,h,px,py,pw,ph]of lines){
      paper(l,bottom,l+w,y)
      print(l,y,l+w,y+h,px,py,pw,ph)
      bottom=y+h
    }
    paper(l,bottom,l+w,1235)
    right=l+w
  }
  paper(right,913,2047,1235)
  // 左の枠は映像用。3秒と5秒の間で同じ図を確認。画面の切替周期は不明。
  // 会期8月7.975秒は手前の接点を挟み左が槽4、右が槽3。窓の右柱に循環・各段・魚種の別々の札が並ぶ。
  function mount(i){
    const a=taAngle+i*tau/6,c=Math.cos(a),s=Math.sin(a)
    return (x,y,d)=>V(taX+c*(3.19+d)-s*x,y,taZ+s*(3.19+d)+c*x)
  }
  function legend(i,idx){
    const local=mount(i)
    const at=(x,y,d=.0035)=>local(-1.657+x,y,d)
    const panel=(x,y,w,h,px,py,pw,ph)=>{
      trim.quad(at(x+w/2,y-h,.002),at(x-w/2,y-h,.002),at(x-w/2,y,.002),at(x+w/2,y,.002),0x363738,5)
      face((u,v)=>at(x+(.5-u)*w,y-v*h),px,py,pw,ph)
    }
    panel(0,1.056,.316,.118,5,1736,655,302)
    panel(0,.926,.316,.309,670+317*(i-2),1734,308,308)
    idx.forEach((n,j)=>panel(j%2?-.085:.085,.602-Math.floor(j/2)*.118,.145,.104,1624+n%3*139,1735+(n>2?105:0),130,97))
  }
  legend(4,[0,1,2])
  legend(3,[3,4])
  legend(2,[5])
  // 青い傾斜札は蓋の前、別紙は蓋の奥。側面、背、左右の薄い折り返しと底を同じ筐体バッチで作る。
  function card(i,off,k,back=false){
    const local=mount(i),w=back?.305:.312,h=back?.196:.145,b=back?1.175:1.216,depth=back?-.675:-.077
    const pos=(u,v,r=0)=>local(off+(.5-u)*w,b+h*(1-v),depth-(back?.055:.091)*(1-v)+.071*v*(1-v)+r)
    const [x,y,p,q]=back?[[1623,1947,127,91],[1762,1947,130,91],[1902,1947,135,91]][k]:
      k===3?[1262,1210,53,28]:k===4?[1340,1210,53,28]:[8+680*k,1248,672,392]
    let left,right
    for(let j=0;j<=8;j++){
      const v=j/8
      const a=atlas.pt(pos(0,v,.0015),0,x/2048,(y+q*v)/2048)
      const b=atlas.pt(pos(1,v,.0015),0,(x+p)/2048,(y+q*v)/2048)
      if(j){
        const t=(j-1)/8
        atlas.face(a,b,right,left)
        trim.quad(pos(0,t),pos(1,t),pos(1,v),pos(0,v),0xd8dcd9,5)
        for(const side of [0,1])trim.quad(pos(side,t),pos(side,t,.0015),pos(side,v,.0015),pos(side,v),0xdcdedc,13)
      }
      left=a;right=b
    }
    trim.quad(pos(0,0),pos(1,0),pos(1,1,-.165),pos(0,1,-.165),0xd7d9d5,5)
    trim.quad(pos(0,1),pos(1,1),pos(1,1,-.165),pos(0,1,-.165),0xe2e3e0,5)
  }
  card(4,.614,3)
  card(4,-.451,0)
  card(3,.42,1)
  card(3,-.753,4)
  card(2,.04,2)
  card(4,-.046,0,true)
  card(3,.167,1,true)
  card(2,.05,2,true)
  // 水面の縁にある白枠の注意板。3.070秒の金具と縁を投影。黒い台座の裏は見えない。
  {
    const at=(x,y,z=.0)=>V(352.846+.7738*x+.6335*z,y+.028,-157.320-.6335*x+.7738*z)
    const pole=(x,y)=>at(x-.044*y,y)
    const arch=(i,r=.147)=>[r*Math.cos(Math.PI*i/16),.444+r*Math.sin(Math.PI*i/16)]
    const edge=(i)=>pole(...arch(i))
    trim.bar(pole(-.147,-.014),edge(16),.021,ivory,10,5)
    trim.bar(pole(.147,-.014),edge(0),.021,ivory,10,5)
    for(let j=0;j<16;j++){
      const f=trim.pt(pole(0,.442),0xd5d7d5,5)
      trim.ids.push(f,trim.pt(edge(j),0xd5d7d5,5),trim.pt(edge(j+1),0xd5d7d5,5))
      trim.bar(edge(j),edge(j+1),.021,ivory,8,5)
    }
    trim.quad(pole(-.138,.146),pole(.138,.146),pole(.138,.444),pole(-.138,.444),0xd6d8d8,5)
    trim.bar(pole(-.144,.146),pole(.144,.146),.008,ivory,6,5)
    const point=(u,v)=>{
      const h=.166+.349*(1-v)
      return atlas.pt(at((u-.5)*.194-.044*h,h,.004),0, (8+230*v)/2048,(1658+60*u)/2048)
    }
    atlas.face(point(0,1),point(1,1),point(1,0),point(0,0))
    const base=[[.199,-.015],[.196,.031],[.158,.071],[.102,.111],[.046,.116],[.023,.149]]
    for(let j=1;j<base.length;j++)for(let i=0;i<18;i++){
      const p=(k,a)=>at(.594*base[k][0]*Math.cos(tau*a/18),base[k][1],base[k][0]*Math.sin(tau*a/18))
      trim.quad(p(j-1,i),p(j,i),p(j,i+1),p(j-1,i+1),0x242322,13)
    }
  }

  const uniform=wrap(null)
  const m=new T.ShaderMaterial({
    uniforms:{...light.uniforms,plaque:uniform},vertexShader:vert,vertexColors:true,
    side:T.FrontSide,allowOverride:false,
    fragmentShader:varying+air+`
    uniform sampler2D plaque;
    void main(){
      vec2 mm=U*vec2(2048.,2048.);
      vec3 ink=texture2D(plaque,U).rgb;
      float d=max(night,smoothstep(.08,.91,after));
      vec2 q=abs(mm-vec2(676.,567.))-vec2(503.,264.);
      float glow=col.r*(1.-smoothstep(55.,58.,length(max(q,vec2(0.)))));
      vec3 direction=normalize(cameraPosition-P);
      float edge=pow(1.-sat(dot(normalize(vec3(-.056,0.,.9984)),direction)),4.);
      // 映像と右の印刷図は会期写真の表示階調。二重に暗部を圧縮せず、片側だけ自発光させる。
      float art=col.r*step(101.,mm.x)*step(mm.x,1949.)*step(238.,mm.y)*step(mm.y,899.);
      vec3 tone=ink*(vec3(1.021,1.046,1.078)+ink*(.224*ink-.286));
      vec3 pigment=ink*ink*vec3(1.022,1.069,1.106);
      // 背後の札と図は水槽脇の反射光。発光面は主板の左だけ。
      float aqua=step(1730.,mm.y)+step(1244.,mm.y)*step(mm.y,1643.);
      vec3 printDay=mix(mix(pigment,tone,art),mix(pigment,tone,.78),aqua);
      vec3 panel=mix(printDay,mix(ink*ink,ink,.38*art)*vec3(.213,.192,.552),d);
      vec3 monitor=mix(tone,ink*vec3(1.04,1.13,1.21)+vec3(.025,.039,.064),d)+vec3(.011,.016,.022)*edge;
      gl_FragColor=vec4(haze(mix(panel,monitor,glow),P),1.);
    }`
  })
  const mesh=atlas.finish(group,m,'いのちの湧水の解説と水槽札')
  mesh.visible=false
  return postAt(mesh,uniform,mobile,'osaka-water-guide',mobile?77:118)
}
function postAt(mesh,uniform,mobile,label,visible){
  let task=null,stop,next=0,near=false
  return d=>{
    near=d<visible
    if(task&&d>(mobile?137:202)){
      stop.abort()
      uniform.value=null
      releaseTexture(label,task)
      task=null
    }
    if(!task&&d<visible+16&&performance.now()>next){
      stop=new AbortController()
      const work=task=texture(label,false,stop.signal)
      work.then(t=>{
        if(task!==work)return
        t.name=label
        t.anisotropy=8
        t.minFilter=T.LinearMipmapLinearFilter
        if(mobile)t.onUpdate=()=>{t.onUpdate=null;t.image.removeAttribute?.('src')}
        uniform.value=t
        mesh.visible=near
      },()=>{
        if(task!==work)return
        task=null
        next=performance.now()+4000
      })
    }
    mesh.visible=near&&!!uniform.value
    if(near&&!uniform.value&&task)return task
  }
}
// 8月の水槽窓。見えたシルエットに基づく回遊の近似。個体の数・全時刻での位置は未確定。
// フグとコイ、ニジマス、チョウザメなどの体高、背びれの位置、尾びれの形を別々に作る。
function aquaShoal(group,light,mobile){
  const verts=batch(),traits=[]
  function fish(tank,k,len,cy,phase,mark){
    const angle=taAngle+tank*tau/6
    const high=[.113,.177,.222,.061,.196][k]
    const width=[.084,.105,.153,.065,.086][k]
    const rings=[[-.41,.17],[-.37,.57],[-.286,.85],[-.136,1],[.065,.88],[.21,.51],[.32,.217],[.378,.2]]
    const shades=[
      [0x29372e,0x7f9786,0xb7c8b3],[0x584329,0xe59323,0xffede4],
      [0x39352a,0x8f8462,0xd0c69e],[0x27312d,0x615f56,0xd2cab6],
      [0x212825,0x3b4443,0x697469]
    ]
    const point=(x,y,z,col)=>{
      traits.push(cy,phase,k,len)
      return verts.pt(V(x*len,y*len,z*len),col,x,angle)
    }
    const brand=(x,j,h)=>{
      if(k===1){
        if(mark===1)return x<-.31?0xcb5333:(x>.13&&x<.29&&j>1&&j<8?0xe8ba70:0xf1e7da)
        if(mark===2)return h>.4?0x875320:h>-.6?0xf3ba42:0xffe881
      }
      if(k===3&&Math.abs(h)<.04)return 0xa69e8c
      if(k===0&&Math.abs(h)<.04)return 0x916262
      return shades[k][h>.3?0:h<-.36?2:1]
    }
    const at=(x,r,j)=>{
      const a=tau*j/10,h=Math.cos(a)
      const f=k===2?(x<-.2?.99:x>.12?.51:1):1
      const y=k===3?.19*high+x*.042:k===2?-.018:0
      return point(x,y+high*h*r*f,Math.sin(a)*width*r*f,brand(x,j,h))
    }
    let prev
    for(const [x,r]of rings){
      const row=Array.from({length:10},(_,j)=>at(x,r,j))
      if(prev)for(let j=0;j<10;j++){
        const a=(j+1)%10
        verts.face(prev[j],prev[a],row[a],row[j])
      }
      if(!prev){
        const tip=point(k===3?-.538:-.444,k===3?.018:0,0,shades[k][0])
        for(let j=0;j<10;j++)verts.ids.push(tip,row[j],row[(j+1)%10])
      }
      prev=row
    }
    const tip=point(.392,k===3?.04:0,0,shades[k][1])
    for(let j=0;j<10;j++)verts.ids.push(tip,prev[(j+1)%10],prev[j])
    function fin(col,a,b,c,d){
      const tri=[a,b,c].map(t=>point(...t,col))
      verts.ids.push(...tri)
      if(d)verts.ids.push(tri[0],tri[2],point(...d,col))
    }
    const tail=k===3?.147:k===2?.095:.124
    const edge=k===3?.56:k===2?.518:.496
    const hue=mark===1?0xd4d2c3:mark===2?0xefcd77:shades[k][0]
    fin(hue,[.301,.008,0],[edge,tail,0],[.467,k===3?.009:-.008,.009],[k===3?.47:.521,k===3?-.065:-tail,.014])
    const u=k===3?.131:k===2?.116:-.106
    fin(hue,[u,.52*high,0],[u+.035,1.46*high,.005],[u+.15,.94*high,.015],[u+.192,.35*high,0])
    for(const s of [-1,1]){
      fin(hue,[-.245,-.08*high,s*width*.77],[-.061,-.78*high,s*width*1.42],[-.129,.043*high,s*width*.87])
      const eye=(x,y,z,c=0x101b1b)=>point(x,.24*high+y,s*(.836*width+z),c)
      verts.face(eye(-.327,-.017,0),eye(-.294,-.015,.012),eye(-.298,.021,.013),eye(-.327,.016,0))
    }
  }
  // 各面の割当は撮影順と三角ガラスの位置から推定。端の点検扉側には窓を増設しない。
  fish(1,0,.372,.552,2.4);fish(1,4,.329,.793,1.1);fish(1,4,.286,.340,4.6)
  fish(2,3,.512,.395,1.6);fish(2,3,.451,.603,4.26);fish(2,3,.471,.812,6.17)
  fish(4,0,.378,.354,1.51);fish(4,4,.313,.572,4.78);fish(4,4,.284,.820,2.16)
  fish(3,2,.286,.352,.68);fish(3,1,.336,.587,4.15,2);fish(3,1,.359,.818,4.05,1)
  const clock=wrap(0)
  const material=new T.ShaderMaterial({uniforms:{...light.uniforms,swim:clock},vertexColors:true,allowOverride:false,side:T.DoubleSide,
    vertexShader:varying+`
    attribute vec4 shoal;
    uniform float swim;
    void main(){
      float phase=shoal.y, L=shoal.w;
      float a=swim*(.164+.093*fract(phase))+phase;
      float t=uv.x;
      float swing=swim*(6.45+1.88*fract(phase))+.8*phase;
      float wave=sin(swing-6.73*t)*(.012+.113*smoothstep(-.2,.6,t));
      // 端では減速し、軌道の接線へ体を向ける。尾が手前のガラスに当たらない余裕を取る。
      float sa=sin(a),ca=cos(a);
      vec2 axis=normalize(vec2(.929*ca*(.2+1.2*ca*ca),-sa*.158));
      vec2 side=vec2(-axis.y,axis.x);
      vec2 q=vec2(.929*sa*(1.+.4*ca*ca),-.486+.158*ca) - axis*position.x+side*(position.z+wave*L);
      vec2 n=vec2(cos(uv.y),sin(uv.y));
      float h=shoal.x+.026*cos(.522*swim+phase)+position.y;
      vec2 center=vec2(356.387,-152.623)+n*(3.19+q.y)+vec2(-n.y,n.x)*q.x;
      P=vec3(center.x,h,center.y);
      U=vec2(position.x/L,position.y/L);
      toolNormal=vec3(shoal.z,q.y,swing);
      col=color.rgb;
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
    fragmentShader:varying+air+`
    void main(){
      float d=max(night,smoothstep(.08,.91,after));
      vec3 n=normalize(cross(dFdx(P),dFdy(P)));
      float glow=.8+.28*n.y+.063*cos(P.y*14.7+toolNormal.z*.27);
      vec3 silver=col*col;
      if(abs(toolNormal.x-2.)<.2&&U.y>0.){
        vec2 dotPos=fract(U*vec2(15.,21.))-.5;
        silver*=.52+.48*smoothstep(.08,.26,length(dotPos));
      }
      vec3 ray=mix(vec3(.74,.92,.69),vec3(.18,.41,1.02),d);
      vec3 color=mix(silver*ray*glow,vec3(.115,.214,.182)*ray,-.26*toolNormal.y);
      gl_FragColor=vec4(haze(color,P),1.);
    }`
  })
  const m=verts.finish(group,material,'4面の水槽の魚')
  m.geometry.setAttribute('shoal',new T.Float32BufferAttribute(traits,4))
  m.geometry.boundingSphere=new T.Sphere(V(taX,.63,taZ),3.63)
  m.visible=false
  return (dist,t)=>{
    m.visible=dist<(mobile?26:37)
    if(m.visible)clock.value=t
  }
}
// 栽培装置内の接点。会場の10cm点群を使い、隠れたトレイ数と時刻によるずれは推定。
// 呼出し側で同じ中心を共用。iは0始まり、角度は+Xから+Zへ正。
const aqSites=[
  [18,1.86,1.667,.078], // 耐塩性植物
  [24,2.716,3.269,.113], // 機能性野菜
  [24,2.629,4.747,.113], // ミニトマト
  [12,1.754,5.976,.078+Math.PI/12] // 吊り鉢
]
function aquaSpot(level,i){
  const [n,r,y,offset]=aqSites[level]
  const a=i*Math.PI*2/n+offset
  return [356.346+r*Math.cos(a),y,-152.575+r*Math.sin(a),a]
}

function aquaInterior(batch){
  const at=(a,r,y)=>V(aqX+r*Math.cos(a),y,aqZ+r*Math.sin(a))
  const rim=0xdcded5,steel=0x858e88,green=0x617450
  // 構造用支柱と上部の吊り架台。隠れた断面・配置は点群を元にした推定。
  for(let i=0;i<6;i++){
    const a=.078+i*tau/6,b=a+tau/6
    batch.bar(at(a,1.37,1.172),at(a,1.37,6.505),.074,rim,8,6)
    batch.bar(at(a,1.37,6.5),at(b,1.37,6.5),.055,rim,6,6)
    batch.bar(at(a,1.37,6.502),at(a,2.09,6.499),.04,steel,6,6)
    for(const [r,y]of [[2.875,2.824],[2.786,4.303]]){
      batch.bar(at(a,1.37,y-.468),at(a,r-.13,y),.043,rim,6,6)
    }
  }
  batch.bar(at(.19,.54,1.172),at(.19,.54,5.21),.081,rim,6,6)
  function bracket(r,y,v,h,n,color,code=6){
    for(let j=0;j<n;j++){
      const a=.078+j*tau/n,b=.078+(j+1)*tau/n
      batch.quad(at(a,r,y),at(b,r,y),at(b,v,h),at(a,v,h),color,code)
    }
  }
  for(const [i,[n,r,y,offset]]of aqSites.entries()){
    if(i===3){
      bracket(r,6.473,r,6.539,36,rim)
      bracket(r-.052,6.473,r,6.473,36,steel)
      for(let j=0;j<n;j++){
        const a=offset+j*tau/n,O=at(a,r,y)
        batch.bar(O.clone().setY(y-.19),O,.122,0x77766b,8,8)
        for(const s of [-1,1]){
          const tip=at(a+s*.064,r,y-.02)
          batch.bar(tip,at(a,r,6.5),.0065,steel,4,6)
        }
      }
      continue
    }
    const outer=r+(i?.322:.132),inner=i?.88:1.408,bot=y-(i?.363:.164)
    bracket(outer,bot-.055,outer,bot+.058,48,rim)
    bracket(inner,bot+.058,outer,bot+.058,48,0x969d96,8)
    bracket(inner,bot-.055,outer,bot-.055,48,rim)
    bracket(inner,bot-.055,inner,bot+.058,48,steel)
    bracket(outer-.044,bot+.063,outer-.044,bot+.092,48,steel)
    const dy=i?.174:.014
    for(let j=0;j<n;j++){
      const a=offset+j*tau/n
      const atTray=(s,h)=>at(a+s*.481*tau/n,r+h*(i?.298:.109),y-h*dy)
      const p=[atTray(-1,1),atTray(1,1),atTray(1,-1),atTray(-1,-1)]
      batch.quad(...p,green,8)
      for(let k=0;k<4;k++){
        const l=p[k],u=p[(k+1)%4]
        batch.quad(l,u,u.clone().add(V(0,-.093,0)),l.clone().add(V(0,-.093,0)),rim,6)
      }
      if(i)batch.bar(at(a,r-.21,bot),at(a,r-.21,y+.118),.022,steel,5,6)
    }
  }
}
// 001 いのちの湧水。公式145-1・146-0、三進金属工業「ドーム内部淡水野菜」。
// 栽培段と傾斜側から見える葉群を表す。個体数・枝分かれ・時期は描画近似。
// 既存の棚と同じ接点に一度だけ生成。判別できない果実と開花、移動を加えない。
function aquaPlants(part){
 const point=(q,c)=>part.pt(q,c,9)
 const vec=(a,d,y)=>V(Math.cos(a)*d,y,Math.sin(a)*d)
 const extend=(p,a,d,y)=>p.clone().add(vec(a,d,y))
 let seed=145146
 const rand=()=>((seed=Math.imul(seed,1664525,seed)+1013904223>>>0)/4294967296)
 // 根元から中肋を持ち上げ、縁と先端を別の高さで折り返す。
 function blade(p,angle,length,h,w,curl,c0,c1,c2){
  const b=extend(p,angle,length*.49,h*.59+curl)
  const dir=angle+1.570796
  const a=point(p,c0),l=point(extend(b,dir,w,-w*.26),c1)
  const r=point(extend(b,dir,-w,-w*.42),c1),m=point(b,c2)
  const tip=point(extend(p,angle+.11*(rand()-.5),length,h),c2)
  part.ids.push(a,l,m,a,m,r,m,l,tip,m,tip,r)
 }
 // 細い茎の断面を二方向に取る。
 function stalk(a,b,yaw,w){
  const p=point(a,0x38501c),q=point(b,0x718332)
  for(let k=0;k<2;k++){
   const angle=yaw+1.570796*k
   const u=a.clone().lerp(b,.51)
   const j=point(extend(u,angle,w,0),0x4c6928)
   const t=point(extend(u,angle,-w,0),0x5e7226)
   part.ids.push(p,j,q,p,q,t)
  }
 }
 for(let level=0;level<4;level++){
  for(let i=0;i<aqSites[level][0];i++){
   const [x,y,z,a]=aquaSpot(level,i)
   // トレー上面は円弧の両端を直線で結ぶ。接点の高さで弦の中央へ合わせる。
   const [n,r]=aqSites[level]
   const root=extend(V(x,y,z),a,level===3?0:r*(Math.cos(.481*Math.PI*2/n)-1),0)
   const phase=a+rand()*2.6,vigor=.71+.275*rand()
   if(level===2){
    // 上の棚は主茎と左右に小葉を持つ葉柄。
    const stem=extend(root,phase,.022,.399*vigor)
    stalk(root,stem,phase,.011)
    for(let n=0;n<5;n++){
     const t=phase+n*2.39996
     const foot=root.clone().lerp(stem,.266+.147*n)
     const end=extend(foot,t,(.122-.009*n)*vigor,.041-.027*rand())
     stalk(foot,end,t+.97,.0041)
     for(let k=0;k<5;k++){
      const turn=t+(k===4?0:(k%2?-1:1)*(.969-.071*k))
      const p=foot.clone().lerp(end,.36+.16*k)
      blade(p,turn,.038+.022*rand(),.027*rand()-.033,.013+.008*rand(),.012,0x304b19,0x487128,n<3?0x659239:0x75a242)
     }
    }
   }else if(level===1){
    // 淡水棚。資料で見える明緑と少数の暗赤色を二つの葉群で表現。
    for(const sign of [-1,1]){
     const base=extend(root,a+1.570796,sign*.059,0)
     const dark=rand()<.115
     for(let n=0;n<13;n++){
      const f=n/12,t=phase+sign*(.68+n*2.39996)
      const h=(.087+.179*f+.018*rand())*vigor
      const length=(.154-.091*f)*(.83+.163*rand())
      const rise=Math.max(h,-.59*Math.cos(t-a)*length+.017)
      blade(base,t,length,rise,.055-.017*f,.038,
       dark?0x382529:0x364f12,dark?0x5c3534:n%3?0x659b19:0x47861c,dark?0x815343:n%2?0x91bb2d:0x74ad27)
     }
    }
   }else if(level===0){
    // 8月の見上げ映像29.429秒。棚上の弦に沿う細葉と、手前に折り返す先端。
    // 7組の基部と分岐は描画近似。次段に渡す乱数の位置は維持する。
    const params=Array.from({length:48},rand)
    for(let k=0;k<7;k++){
     const m=k*6,f=k-3,skew=params[m]-.5
     const p=extend(root,a+1.570796,f*.046+.012*skew,0)
     const l=point(extend(p,a+1.570796,-.015,0),0x24371a)
     const r=point(extend(p,a+1.570796, .015,0),0x324824)
     const scale=(.92+.08*vigor)*(1-.034*Math.abs(f))
     for(let u=0;u<4;u++){
      const fall=u===3,d=params[m+u],turn=params[(m+u+20)%48]
      const q=fall?a+.57*skew-.087*f:phase+u*2.214+k*2.39996+.48*d
      const length=fall?.148-.013*Math.abs(f):(.117-.025*Math.abs(f))*(.53+.44*turn)
      const h=scale*(fall?.118+.105*turn:.149+.155*d)
      const dir=a+1.57+1.51*(turn-.5),w=.007+.007*params[(m+u+33)%48]
      const b=extend(p,q+.3*skew,length*(fall?.39:.52),h*(fall?.81:.77))
      const i0=point(extend(b,dir,-w,-.013),u%2?0x3b572e:0x526735)
      const i1=point(extend(b,dir,w,.004),u%2?0x577237:0x435c28)
      part.ids.push(l,r,i0,i0,r,i1)
      if(fall){
       const curl=extend(p,q,length*.75,h)
       const u0=point(extend(curl,dir+.24,-.008,-.003),0x46602e)
       const u1=point(extend(curl,dir+.24,.008,.002),0x708846)
       const tip=point(extend(p,q+.24*skew,length,.014+.079*d),0x596f36)
       part.ids.push(i0,i1,u0,u0,i1,u1,u0,u1,tip)
      }else{
       const tip=point(extend(p,q+.49*skew,length,h*(.84+.16*turn)),u===1?0x738945:0x577135)
       part.ids.push(i0,i1,tip)
      }
     }
    }
   }else{
    // 最上段は吊線をよける。
    for(let n=0;n<16;n++){
     const f=n/15,t=phase+n*2.39996
     const reach=.116*(.96-.51*f)*(.83+.17*rand())
     const h=.181*(.35+.634*f)*vigor
     const len=Math.abs(Math.cos(t-a))<.28?Math.min(.076,reach):reach
     blade(root,t,len,h,.026*(.62+.35*rand()),.017,0x263d14,0x49732a,n%3?0x649839:0x78a74a)
    }
   }
  }
 }
}

function canopy(group,light,signal,model,main,web,lattice,body,trim){
  const [coords,normals,faces,beams,feet,nOuter]=model
  const points=coords.map(cm)
  const upper=[],lower=[],rim=batch()
  for(let i=0;i<points.length;i++){
    const p=points[i],n=cm(normals[i]).normalize()
    upper.push(p.clone().addScaledVector(n,-.105))
    lower.push(p.clone().addScaledVector(n,-Math.min(1.58,.6+.092*(p.y-3.5))))
    rim.pt(p,ivory)
  }
  for(let j=0;j<faces.length;j+=3)rim.ids.push(faces[j],faces[j+1],faces[j+2])

  const rails=[]
  for(const [i,j,type] of beams){
    if(type===2)rails.push([i,j])
    if(type>0){
      main.bar(points[i],points[j],type===2?.091:.054,type===2?0xd8d5cd:0x89898b,6,i<nOuter&&j<nOuter?4:0)
      main.bar(lower[i],lower[j],.047,ivory,5)
    }else{
      web.bar(upper[i],upper[j],.036,ivory,4)
      lattice.bar(lower[i],lower[j],.031,ivory,4)
    }
    // 外周の斜材も上弦材と同じ距離まで表示。両メッシュとも16ビット索引に収まる。
    const brace=type===2?web:lattice
    brace.bar(upper[i],lower[j],.023,steel,4)
  }
  // 協会 East-052・053 と施工事例誌54号。外膜の稜の押さえは昼は明るく、夜は透過光を遮る。
  // 写真の見付けから幅を推定。8分割の共通節点では両側の接線を平均して隙間を避ける。
  const joints=new Map()
  for(const [i,j,k] of beams){
    if(!k||i>=nOuter||j>=nOuter)continue
    for(const [a,b] of [[i,j],[j,i]]){
      if(!joints.has(a))joints.set(a,[])
      joints.get(a).push(b)
    }
  }
  function cap(i,j,k){
    const p=points[i],normal=cm(normals[i]).normalize()
    const axis=points[j].clone().sub(p).normalize()
    const incoming=joints.get(i)
    if(incoming.length===2){
      const other=points[incoming[0]===j?incoming[1]:incoming[0]]
      axis.add(p.clone().sub(other).normalize()).normalize()
    }
    const side=axis.clone().cross(normal).normalize()
    const out=side.clone().cross(axis)
    const half=k===2?.108:.122
    const at=(v,h)=>p.clone().addScaledVector(side,v).addScaledVector(out,h)
    return [at(half,.008),at(half,.068),at(-half,.068),at(-half,.008)]
  }
  for(const [i,j,k] of beams){
    if(!k||i>=nOuter||j>=nOuter)continue
    const a=cap(i,j,k),b=cap(j,i,k).reverse()
    for(let e=0;e<3;e++)main.quad(a[e],b[e],b[e+1],a[e+1],e===1?0xe5e5e3:0x9c9da2,4)
  }
  // 全周の採寸範囲の外にある2組は竣工写真3を維持。残りはosaka-veil.jsの測点に置換。
  for(const i of [1125,1057]){
    const center=upper[i].clone().lerp(lower[i],.5)
    const span=V(.959,0,.284)
    for(const j of [-1,0,1]){
      const p=center.clone().addScaledVector(span,j*.298)
      const q=p.clone().setY(p.y+.361),b=p.clone().setY(p.y-.361)
      const d=span.clone().multiplyScalar(.139)
      const a=q.clone().sub(d),r=q.clone().add(d),t=b.clone().add(d),w=b.clone().sub(d)
      const offset=V(-.284,0,.959).multiplyScalar(.02)
      const back=p=>p.clone().add(offset)
      lattice.quad(a,r,t,w,0x252532)
      lattice.quad(back(w),back(t),back(r),back(a),0x252532)
      for(const [l,h]of [[a,r],[r,t],[t,w],[w,a]])lattice.quad(l,back(l),back(h),h,0x454653)
      if(j)lattice.bar(q,upper[i],.009,steel,4)
    }
    lattice.bar(center.clone().addScaledVector(span,-.443),center.clone().addScaledVector(span,.443),.016,steel,4)
  }
  // 外膜の下に見える二次材。斜面の縦方向だけ、弦材の中間にも細い受けを通す。
  for(let j=0;j<faces.length;j+=3){
    const ids=[faces[j],faces[j+1],faces[j+2]]
    if(ids[0]>=nOuter)continue
    let a=0,dy=0
    for(let i=0;i<3;i++){
      const h=Math.abs(points[ids[i]].y-points[ids[(i+1)%3]].y)
      if(h>dy){a=i;dy=h}
    }
    if(dy<.75)continue
    const opposite=upper[ids[(a+2)%3]]
    const left=upper[ids[a]].clone().lerp(opposite,.5)
    const right=upper[ids[(a+1)%3]].clone().lerp(opposite,.5)
    web.bar(left,right,.017,ivory,4)
  }
  for(let i=0;i<points.length;i++){
    const ties=i>=nOuter||i%3===0?web:lattice
    ties.bar(points[i],lower[i],.025,ivory,4)
  }
  // 納入例の2種類を屋根の節点に配置。台数は概数、配列は節点を使った推定で個々の施工位置は未確定。
  const dots=[10,11,13,19,22,26,27,33,36,40,54,56,66,82,84,94,97,99,108,143,144,145,150,163,165,170,172,174,176,179,184,198,199,200,201,202,204,205,210,211,212,213,215,216,219,220,222,234,236,240,242,247,251,272,274,276,280,283,285,289,292,294,318,321,324,330,343,345,348,351,360,377,379,384,413,415,416,417,420,421,422,423,424,426,427,428,429,468,471,476,480,506,509,513,516,518,529,530,531,532,533,534,536,537,538,539,540,542,543,544,545,547,548,549,552,578,579,580,581,584,585,588,590,603,604,605,606,608,614,615,617,620,626,651,657,662,673,682,691,711,714,716,719,724,727,732,734,745,748,750,758,760,768,774,776,784,787,793,798,809,811,814,817,820,822,824,828,831,839,840,841,848,850,851,852,855,857,859,862,866,869,872,874,879,881,883,885,888,890,901,903,906,908,910,911,914,916,919,921,923,926,929,930,933,934,938,947,948,949,954,957,959,962,965,967,970,972,976,982,985,986,987,988,989,990,992,993,994,995,996,998,999,1000,1001,1003,1004,1005,1007,1008,1010]
  const spots=[0,1,2,3,4,5,9,17,24,29,30,35,38,39,42,43,46,48,81,96,101,106,110,111,115,142,146,149,151,155,156,157,158,159,160,178,185,188,191,192,193,194,195,196,209,214,218,221,223,224,226,227,228,229,230,264,266,268,275,281,286,290,293,295,296,326,331,335,337,347,358,362,370,373,407,409,419,425,430,434,437,464,469,470,475,478,479,482,483,510,514,517,519,522,523,524,525,526,527,535,541,546,550,553,582,586,589,591,592,595,596,597,598,599,600,613,625,628,654,661,667,669,703,704,705,706,708,715,721,726,730,733,735,736,738,740,742,744,762,769,772,779,794,799,802,805,808,815,821,826,830,833,835,836,849,858,863,871,877,882,886,889,891,893,896,899,907,913,918,922,925,927,928,941,950,955,963,969,974,978,981,983,984,991,997,1002,1006,1009,1011,1012]
  function fixture(i,dot){
    const n=cm(normals[i]).normalize(),base=lower[i]
    const side=V(Math.abs(n.x)<.84?1:0,0,Math.abs(n.x)<.84?0:1).cross(n).normalize()
    const foot=base.clone().addScaledVector(side,dot?.126:.178).addScaledVector(n,.072)
    const aim=n.clone().addScaledVector(side,dot?.08:.54).normalize()
    const tip=foot.clone().addScaledVector(aim,dot?.098:.252)
    web.bar(base,foot,.019,0x97989a,4)
    web.bar(foot,tip,dot?.05:.076,0xd2d2cd,6)
    // 納入写真の投光器のコの字金物・側方の回転軸・前縁。近くで見える節点だけ。
    if(!dot&&base.y<13.7){
      const axis=aim.clone().cross(side).normalize()
      const at=(t,w)=>foot.clone().addScaledVector(aim,t).addScaledVector(axis,w)
      lattice.bar(at(-.021,-.101),at(-.021,.101),.014,0xbcc1c1,4)
      for(const s of [-1,1]){
        lattice.bar(at(-.021,s*.101),at(.122,s*.101),.013,0xc3c3c2,4)
        lattice.bar(at(.121,s*.073),at(.121,s*.116),.022,0x737676,6)
      }
      lattice.bar(at(.23,0),at(.253,0),.082,0x98999c,8)
    }
    if(base.y<9){
      const across=aim.clone().cross(side).normalize()
      const normal=across.clone().cross(aim).normalize()
      const at=(up,s=0,u=0)=>foot.clone().addScaledVector(aim,up).addScaledVector(across,s).addScaledVector(normal,u)
      const radius=dot?.05:.076
      web.bar(at(-.014),at(.006),radius+.006,0xc1c0bc,8)
      if(dot){
        web.bar(at(-.043,-.071),at(-.043,.071),.012,0xbfc2c0,4)
        for(const s of [-1,1]){
          web.bar(at(-.043,.061*s),at(.048,.061*s),.008,0xeae9e0,4)
          web.bar(at(.046,.048*s),at(.046,.072*s),.013,0x8d9296,6)
        }
      }else{
        const boot=at(-.105,0,.015)
        web.bar(boot,at(-.041),.064,0xd0cfc9,8)
        web.bar(at(-.041),at(-.031),.068,0x949494,8)
        web.bar(at(.183),at(.189),radius+.002,0x939590,8)
      }
      const via=at(-.075,-.052,.041)
      web.bar(at(0,-.024),via,.006,0xa19d93,4)
      web.bar(via,base,.006,0x787977,4)
    }
    web.bar(tip,tip.clone().addScaledVector(aim,.027),dot?.049:.064,0xe7e8df,6,dot?5+i/2048:6)
  }
  for(const i of dots)fixture(i,true)
  for(const i of spots)fixture(i,false)
  // 実測の独立柱。柱頭から膜縁の左右へ開く弧状の支持材。
  for(const [node,x,y,z] of feet){
    const root=cm([x,y,z]),p=points[node]
    const split=root.clone().setY(.36)
    main.bar(root,split,.235,0x8a8581,10)
    const top=lower[node]
    main.bar(split,top,.118,ivory,8)
    for(const pair of rails.filter(r=>r.includes(node))){
      let a=node,b=pair[0]===node?pair[1]:pair[0]
      let length=p.distanceTo(points[b])
      while(length<4.3){
        const next=rails.find(([i,j])=>i===b&&j!==a||j===b&&i!==a)
        if(!next)break
        a=b;b=next[0]===a?next[1]:next[0]
        length+=points[a].distanceTo(points[b])
      }
      const target=points[b]
      const ctrl=split.clone().lerp(target,.26).setY(target.y-.23)
      const arch=new T.QuadraticBezierCurve3(split,ctrl,target)
      const pts=arch.getPoints(9)
      const topEdge=new T.QuadraticBezierCurve3(p,p.clone().lerp(target,.51).add(V(0,.235,0)),target).getPoints(9)
      for(let q=0;q<9;q++){
        main.bar(pts[q],pts[q+1],.088,ivory,6)
        // 弧と膜の終端は同じ位置なので最後は三角形に閉じる。
        if(q===8)rim.ids.push(rim.pt(pts[q],ivory),rim.pt(pts[q+1],ivory),rim.pt(topEdge[q],ivory))
        else rim.quad(pts[q],pts[q+1],topEdge[q+1],topEdge[q],ivory)
        if(q%2===0){
          web.bar(pts[q],topEdge[q+1],.026,ivory,5)
          web.bar(topEdge[q],pts[q+1],.025,steel,5)
        }
        if(q===3||q===6){
          const edge=p.clone().lerp(target,q/9)
          web.bar(pts[q],edge,.041,steel)
          web.bar(pts[q],top,.038,ivory)
        }
      }
    }
    main.bar(split,p,.082,ivory,6)
    if(node<nOuter&&p.z> -190){
      const lamp=root.clone().setY(.35)
      light.rig.line(lamp.toArray(),split.clone().lerp(top,.22).toArray(),[.63,.61,.56],2.9,.41,0,[0,1,0])
    }
  }
  aquaStructure(body,rim,trim)
  aquaInterior(trim)
  aquaPlants(trim)
  return rim.finish(group,membrane(light,signal),'ETFE 外周とアトリウム')
}


// 35・39秒の木壁。測点は舗装の方向をu軸、通りを渡る向きをd軸として集計。
const laneCos=.28670537,laneSin=-.95801880
const westAt=(u,h,d)=>V(308.64+laneCos*u-laneSin*d,h,-194.499+laneSin*u+laneCos*d)
const westU=(x,z)=>laneCos*(x-308.64)+laneSin*(z+194.499)
const westD=(x,z)=>-laneSin*(x-308.64)+laneCos*(z+194.499)
const westFace=[
  [-5.18,10.04],[-4.275,9.67],[-3.55,9.27],[-2.819,8.994],[-2.08,8.733],[-1.4,8.485],[-.715,8.328],
  [0,8.16],[.78,7.993],[1.5,7.865],[2.19,7.747],[2.95,7.668],[3.617,7.622],[4.391,7.571],
  [5.09,7.542],[5.826,7.522],[6.53,7.532],[7.21,7.576],[7.98,7.66],[8.67,7.717],
  [9.403,7.788],[10.12,7.878],[10.805,7.988],[11.59,8.092],[12.273,8.23],[13.017,8.45],
  [13.68,8.63],[14.42,8.93],[15.215,9.11],[15.865,9.364],[16.582,9.643],[17.3,9.937],[18.,10.31],[19.71,11.84]
]
function westLine(u){
  let k=1
  while(k<westFace.length-1&&westFace[k][0]<u)k++
  const [x,z]=westFace[k-1],[a,b]=westFace[k]
  return z+(b-z)*((u-x)/(a-x))
}
const seatSpans=[[-.84,.958],[3.375,5.201],[5.914,7.727],[8.416,10.231],[11.09,12.911],[13.912,15.736]]
const eastSeats=seatSpans.map(([a,b])=>{
  const width=b-a,s=(a+b)*.5
  const u=s<1?s:5.1033+35.31362*Math.sin((s-5.1033)/35.00362)
  const d=westLine(u),t=Math.atan2(westLine(u+.81)-westLine(u-.81),1.62)
  const c=Math.cos(t),n=Math.sin(t)
  return {u,d,c,n,w:width*.5}
})
function seatHit(x,z){
  if(x<314.75||x>322.8||z< -208.6||z> -190.3)return false
  const a=westU(x,z),b=westD(x,z)
  for(const {u,d,c,n,w}of eastSeats){
    const t=a-u,v=b-d
    const dx=Math.max(0,Math.abs(c*t+n*v)-w)
    const dz=Math.max(0,Math.abs(c*v-n*t+.308)-.244)
    if(dx*dx+dz*dz<.23*.23)return true
  }
  return false
}
function westWood(casing,body,trim,edgeWalls){
  // 外壁の旧10面だけを除く。屋根・入口・東面は元の頂点を保持。
  const bank=new Set([0,1,5,6,11,12,20,21,22,25,30,31])
  const f=casing[1]
  const filter=f.filter(([k,a,b,c])=>k!==1||!bank.has(a)||!bank.has(b)||!bank.has(c))
  if(f.length-filter.length!==10||casing[0][20][0]!==32285)throw Error('E02西の壁面割を確認してください')
  casing[1]=filter
  const positions=i=>cm(casing[0][i])
  let span=0
  function wood(pt,s,h){
    return body.pt(pt,0xb88053,1,s*6.9)
  }
  for(const [A,B] of [[1,6],[6,12],[12,21],[21,22],[22,25],[25,31]]){
    const a=positions(A),b=positions(B)
    const l=westU(a.x,a.z),r=westU(b.x,b.z)
    const cuts=[l,...westFace.map(q=>q[0]).filter(u=>u>l+.006&&u<r-.006),r]
    const point=(u,h)=>westAt(u,h,westLine(u))
    function piece(u){
      const back=a.clone().lerp(b,(u-l)/(r-l))
      const p=point(u,back.y)
      if(Math.abs(u-l)<1e-6&&A===1||Math.abs(u-r)<1e-6&&B===31)p.copy(back)
      return [p.clone().setY(-.02),p,back]
    }
    for(let i=1;i<cuts.length;i++){
      const [lo,hi,lip]=piece(cuts[i-1]),[end,top,rev]=piece(cuts[i])
      const len=lo.distanceTo(end)
      const s=span
      span+=len
      body.face(wood(lo,s),wood(hi,s),wood(top,span),wood(end,span))
      if(hi.distanceToSquared(lip)<1e-9)body.ids.push(body.pt(hi,0x827468),body.pt(rev,0x827468),body.pt(top,0x827468))
      else if(top.distanceToSquared(rev)<1e-9)body.ids.push(body.pt(hi,0x827468),body.pt(lip,0x827468),body.pt(top,0x827468))
      else body.quad(hi,lip,rev,top,0x827468)
      edgeWalls.push([lo.x,lo.z,end.x-lo.x,end.z-lo.z])
    }
  }
  // 木の座面を前後に4本に分け、幅の狭い角形の金属脚を両端へ通す。
  for(const {u,d,c,n,w}of eastSeats){
    const at=(t,y,v)=>westAt(u+c*t+n*v,y,d+n*t-c*v)
    function beam(a,b,y,h,e,f,color,k){
      const l=at(a,y,e),r=at(b,y,e),q=at(b,y,f),p=at(a,y,f)
      const L=at(a,h,e),R=at(b,h,e),Q=at(b,h,f),P=at(a,h,f)
      for(const corners of [[l,L,R,r],[r,R,Q,q],[p,q,Q,P],[l,p,P,L],[L,P,Q,R],[l,r,q,p]]){
        trim.quad(...corners,color,k)
      }
    }
    for(let i=0;i<4;i++)beam(-w+.032,w-.032,.326,.444,.066+.122*i,.184+.122*i,[0xbb8f69,0xca9870,0xbb875e,0xc89871][i],12)
    for(const side of [-1,1]){
      const x=side*(w-.021),l=x-.02,r=x+.02,tone=0xb9b6b2
      beam(l,r,-.006,.026,.064,.552,tone,13)
      beam(l,r,.422,.447,.064,.552,tone,13)
      beam(l,r,.026,.422,.064,.094,tone,13)
      beam(l,r,.026,.422,.522,.552,tone,13)
      beam(x-.049,x+.049,.297,.326,.096,.52,0x6e665d,13)
    }
  }
}

function building(data,body,light){
  const [coords,faces]=data
  const points=coords.map(cm)
  const colors=[0xb7b8b6,0xc39f86,0x33454a]
  for(const [type,a,b,c]of faces){
    const A=points[a],B=points[b],C=points[c]
    const n=B.clone().sub(A).cross(C.clone().sub(A))
    if(n.lengthSq()<1.e-15)continue
    n.normalize()
    const pt=p=>body.pt(p,colors[type],type,((p.x-350)*n.z-(p.z+210)*n.x)*6.9)
    body.ids.push(pt(A),pt(B),pt(C))
  }
  // 入口本体は osaka-entry.js に集約。既存の水盤と照明登録を残す。
  light.rig.line([338.313,3.88,-184.65],[342.212,3.88,-182.267],[2.8,2.33,1.63],5,.56,1)
  const edge=mainBank.map(v=>pool(...v))
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i],d=b.clone().sub(a).normalize(),front=V(-d.z,0,d.x)
    const lamp=v=>v.clone().addScaledVector(front,.46).setY(.115).toArray()
    light.rig.line(lamp(a),lamp(b),[.29,.32,.34],3.8,.55,0,[0,1,0])
  }
}

function letters(detail,words){
  // サイン前の弧の内側。灯りの写真3と4の両方で読める区間だけを細い線で表す。
  const edge=outlines[0]
  for(let i=mainBank.length+14;i<mainBank.length+41;i++){
    const a=edge[i],b=edge[i+1],d=b.clone().sub(a).normalize()
    const inner=p=>V(p.x-.047*d.z,.094,p.z+.047*d.x)
    detail.bar(inner(a),inner(b),.009,0xa68c69,5,13)
  }
  const theta=-17.19182*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta)
  const at=(x,y,z)=>V(367.9+c*x-s*z,y,-154.886+s*x+c*z)
  for(const [i,word]of words.slice(0,2).entries()){
    const space=i===0?8:7
    const width=i===0?2.84:2.54
    let x=i===0?-.84:-.70
    const y=i===0?1.395:.488
    const scale=width/(word.reduce((n,[w])=>n+w+space,0)-space)
    for(const [w,loops]of word){
      if(loops.length){
        const shape=loops.map(line=>line.map(([a,b])=>new T.Vector2(a,b)))
        const tri=T.ShapeUtils.triangulateShape(shape[0],shape.slice(1))
        const front=[],back=[]
        for(const line of shape){
          const N=front.length
          for(const p of line){
            front.push(detail.pt(at(x+p.x*scale,y-p.y*scale,.084),0xf4f3ef,3))
            back.push(detail.pt(at(x+p.x*scale,y-p.y*scale,-.046),0xc0c0bd,3))
          }
          for(let j=0;j<line.length;j++){
            const a=N+j,b=N+(j+1)%line.length
            detail.face(front[a],front[b],back[b],back[a])
          }
        }
        for(const [a,b,c]of tri)detail.ids.push(front[a],front[b],front[c],back[c],back[b],back[a])
      }
      x+=(w+space)*scale
    }
  }
  // East-053。水盤内の基台は標章の下にも続く。
  detail.bar(at(-2.126,.064,-.014),at(2.136,.064,-.014),.066,0xb0a9a1,8)
  for(let j=0;j<16;j++){
    const x=-1.884+j*.262
    detail.bar(at(x,.079,-.055),at(x,1.71,-.055),.009,0x74736a)
  }
  // 左の卵形の標章。輪郭と色の重なりをそれぞれ別の立体として張る。
  for(const [x,y,w,h,col,z]of [[-1.505,.841,.488,.732,0x20236a,.052],[-1.59,.708,.403,.511,0x197047,.069],[-1.388,1.052,.348,.521,0x225d9e,.086],[-1.327,1.096,.234,.324,0xe1e4dc,.101]]){
    const points=[]
    for(let j=0;j<48;j++){
      const t=j*tau/48
      points.push(at(x+w*Math.cos(t)*(1-.168*Math.sin(t)),y+h*Math.sin(t),z))
    }
    const center=detail.pt(at(x,y,z),col,3)
    for(let j=0;j<48;j++){
      const a=points[j],b=points[(j+1)%48]
      detail.ids.push(center,detail.pt(a,col,3),detail.pt(b,col,3))
      const offset=V(s,0,-c).multiplyScalar(z===.052?.142:.018)
      detail.quad(a,b,b.clone().add(offset),a.clone().add(offset),col)
    }
  }
}


// 点灯式の最初の外観カットからの時間。最後の測定以降は終端色のままにする。
// リボーンステージ側の備品。散策の53～60秒。給排水の奥や、幕の中の機種は推定しない。
const shadeTables=[[301.974,-168.988,2.709,1.41],[299.895,-170.632,2.963,1.55],[299.211,-174.16,2.731,1.63]]
const stageTrees=[[304.7057,-169.6719,-1.2341],[306.263,-162.765,-9.207],[314.634,-157.366,-7.9154]]
function terraceBlocks(x,z,festival){
  if(z> -171&&z< -156&&x>303&&x<316)for(const [a,b]of stageTrees)if((x-a)**2+(z-b)**2<.48**2)return true
  if(x<297||x>312||z< -184.4||z> -166.5)return false
  for(const [a,b]of shadeTables)if((x-a)**2+(z-b)**2<1.28**2)return true
  const dx=x-305.33,dz=z+179.285
  const along=dx*.28497956-dz*.95853359,across=dx*.95853359+dz*.28497956
  if(along>-.21&&along<3.58&&across> -1.02&&across<.21)return true
  if((x-311.9)**2+(z+174.05)**2<.503**2)return true
  if(festival){
    const a=x-306.24,b=z+171.93,u=.951*a+.309*b,d=-.309*a+.951*b
    if(u> -1.41&&u<2.7&&d>-.22&&d<2.46)return true
  }
  return false
}
function stageSetting(group,walls,festival){
  const m=batch(),lead=0x242326,iron=0x343436,ash=0xe7e7e2
  function basis(x,z,c=1,s=0){return (u,h,d)=>V(x+c*u-s*d,h,z+s*u+c*d)}
  function slab(at,u,y,d,w,h,b,col,key=0){
    const left=u-w/2,right=u+w/2,near=d-b/2,far=d+b/2
    const A=at(left,y,near),B=at(right,y,near),C=at(right,y,far),D=at(left,y,far)
    const E=at(left,y+h,near),F=at(right,y+h,near),G=at(right,y+h,far),H=at(left,y+h,far)
    m.quad(E,H,G,F,col,key);m.quad(A,B,C,D,col,key)
    m.quad(A,E,F,B,col,key);m.quad(B,F,G,C,col,key)
    m.quad(C,G,H,D,col,key);m.quad(D,H,E,A,col,key)
  }
  function line(a,b,r,color,key=0,n=4){m.bar(a,b,r,color,n,key)}
  // 浅い水盤の奥、薄い金属縁と黒い蹴込み。実測できた前縁から寸法を取る。
  const pier=basis(315.049,-177.483,-.51129,.85941)
  slab(pier,2,.03,-1.32,3.97,.211,2.55,0x62564a)
  slab(pier,2,.241,-1.32,4,.071,2.64,0xb0a694,13)
  slab(pier,2,.312,-1.32,4,.014,2.64,0xe3dcd0)
  const posts=[]
  for(const u of [.31,1.5,2.83,3.82]){
    line(pier(u,.326,-.22),pier(u,.352,-.22),.15,0xe5e3dc,0,10)
    line(pier(u,.343,-.22),pier(u,1.035,-.22),.019,ash,0,7)
    line(pier(u,1.022,-.22),pier(u,1.064,-.22),.031,ash,0,8)
    posts.push(pier(u,1.007,-.22))
  }
  for(let i=1;i<posts.length;i++){
    let a=posts[i-1]
    for(let j=1;j<=12;j++){
      const t=j/12,b=posts[i-1].clone().lerp(posts[i],t)
      b.y-=.193*4*t*(1-t)
      line(a,b,.012,ash)
      a=b
    }
  }
  // 三脚の開きと、覆いの幅を別々に合わせる。
  for(const [x,z,h,w,turn,index]of [[313.909,-177.208,2.19,.52,.26,0],[312.598,-175.378,2.012,.445,.09,1],[312.347,-174.997,2.055,.424,.21,2]]){
    const p=basis(x,z,Math.cos(turn),Math.sin(turn)),k=h-.686
    for(let j=0;j<3;j++){
      const t=j*tau/3+index*.76,u=.397*Math.cos(t),d=.397*Math.sin(t)
      line(p(0,.498,0),p(u,.041,d),.016,lead,0,6)
      line(p(0,.156,0),p(u*.728,.165,d*.728),.009,lead)
      line(p(u,.039,d),p(u,.061,d),.026,iron,0,5)
    }
    line(p(0,.12,0),p(0,k,0),.019,lead,0,7)
    for(const y of [.157,.472,1,k-.12])line(p(0,y,0),p(0,y+.047,0),.034,iron)
    slab(p,0,k,0,w,.658,.374,0xd3d3ce)
    slab(p,0,h-.031,0,w+.016,.026,.392,0xdadbd6)
    slab(p,0,k+.381,0,w+.011,.013,.389,0xc8c8c4)
    slab(p,0,k-.014,0,w+.021,.018,.382,0x373637)
    if(index===0)slab(p,-.085,k+.243,.193,.136,.166,.016,0x292927)
  }
  const truss=basis(311.9,-174.05,.95,.312)
  slab(truss,0,.033,0,.623,.05,.622,0xb8bab9,13)
  for(let j=0;j<4;j++){
    const side=(k,y)=>truss(.266*Math.cos((j+k+.5)*tau/4),y,.266*Math.sin((j+k+.5)*tau/4))
    line(side(0,.073),side(0,5.29),.027,0xe0e1de,13,7)
    for(let i=0;i<13;i++){
      const y=.082+.399*i
      line(side(0,y),side(1,y),.016,0xd3d4d1,13)
      line(side(i%2,y),side((i+1)%2,y+.399),.016,0xe0e1da,13)
    }
  }
  slab(truss,.344,.058,.131,.201,.671,.22,0xd4d2cc)
  slab(truss,.35,.696,.13,.218,.033,.234,0xe4e2dc)
  // 06OC95891C・92Cの高さ別断面。10本の腕木と隣り合う木の間に掛かる短冊形の日よけ。
  for(const [x,z,deg]of stageTrees){
    const dir=deg*tau/360
    const wood=0xd5b793
    for(let j=0;j<10;j++){
      const a=dir+tau*j/10,c=Math.cos(a),s=Math.sin(a),p=basis(x,z,c,s)
      const white=j%2?0xeae8e3:0xf0eee8
      slab(p,.2,.046,0,.131,2.989,.128,wood,12)
      slab(p,.217,.009,0,.139,.179,.136,0x888780,13)
      slab(p,.196,2.565,0,.158,.159,.139,0xbdb09b,13)
      // 斜材は四角い木口を残す。金具の頭は手前の折れまで。
      const tilt=(t,h,d)=>p(.264+t*.895-.446*h,2.754+t*.446+.895*h,d)
      slab(tilt,1.804,0,0,3.64,.25,.132,wood,12)
      slab(tilt,3.626,.012,0,.008,.222,.10,0xc59e79,12)
      for(const k of [-1,1]){
        line(p(.201,2.618,.065*k),p(.225,2.618,.078*k),.017,0xb6b4ae,13,5)
        line(tilt(.241,.049,.062*k),tilt(.241,.049,.083*k),.018,0x777672,13,5)
      }
      const cloth=(radius,w,slat)=>{
        const d=w*radius*.59
        const pleat=Math.sin(slat*Math.PI)
        return p(radius-.191*w*radius,2.963+.439*radius-.178*Math.sin(w*Math.PI)-.048*pleat,d)
      }
      for(let b=0;b<6;b++){
        const r0=.66+b*.467,r1=r0+.408
        const left=cloth(r0,0,0),right=cloth(r0,1,0)
        line(left,right,.009,iron)
        for(let i=0;i<5;i++){
          const u=i*.2,v=(i+1)*.2,q=(t,w)=>cloth(r0+(r1-r0)*t,w,t)
          m.quad(q(0,u),q(.55,u),q(.55,v),q(0,v),white)
          m.quad(q(.55,u),q(1,u),q(1,v),q(.55,v),0xe7e5df)
        }
      }
    }
    line(V(x,0,z),V(x,2.999,z),.194,0xb99c7d,12,10)
    line(V(x,.005,z),V(x,.05,z),.293,0x85827d,13,10)
  }
  // 天幕は縁に近づくほど張りが弛み、放射状の骨が裏に回る。
  for(const [cx,cz,peak,radius]of shadeTables){
    const at=basis(cx,cz,.95853,.28498)
    const tip=at(0,peak,0),hub=at(0,peak-.567,0)
    line(at(0,.027,0),tip,.029,iron,0,8)
    line(at(0,peak-.62,0),at(0,peak-.53,0),.056,iron,0,8)
    line(at(0,peak,0),at(0,peak+.04,0),.035,ash,0,8)
    for(let j=0;j<8;j++){
      const edge=k=>at(radius*Math.cos(tau*(k+.5)/8),peak-.351,radius*Math.sin(tau*(k+.5)/8))
      const a=edge(j),b=edge(j+1)
      line(tip,a,.013,iron)
      line(hub,a.clone().lerp(tip,.494),.013,iron)
      line(a,b,.009,0xcfb79b)
      function wing(q,v){
        const p=a.clone().lerp(b,q),s=tip.clone().lerp(p,v)
        s.y-=.023*Math.sin(v*Math.PI)+.055*Math.sin(q*Math.PI)*v
        s.y+=.012
        return s
      }
      for(let l=0;l<3;l++){
        const a=l/3,b=(l+1)/3
        for(const [r,t]of [[.004,.29],[.29,.59],[.59,1]])m.quad(wing(a,r),wing(b,r),wing(b,t),wing(a,t),l===1?0xebe2d3:0xeee4d4)
        m.quad(wing(a,.017).add(V(0,.018,0)),wing(b,.017).add(V(0,.018,0)),wing(b,.286).add(V(0,.057,0)),wing(a,.286).add(V(0,.057,0)),0xe2d8c9)
      }
    }
    slab(at,0,0,0,.5,.059,.5,iron)
    slab(at,0,.712,0,1.18,.046,.81,0x494442)
    for(const d of [-1,1])for(const u of [-1,1]){
      line(at(u*.53,.708,d*.34),at(u*.56,.013,d*.376),.022,iron)
      const chair=basis(cx+u*.315*.95853-d*.784*.28498,cz+u*.315*.28498+d*.784*.95853,d*.95853,d*.28498)
      slab(chair,0,.437,0,.43,.032,.456,0x393636)
      for(const x of [-.19,.19]){
        line(chair(x,.012,-.219),chair(x,.436,-.164),.014,iron)
        line(chair(x,.012,.214),chair(x,.854,.266),.014,iron)
      }
      m.quad(chair(-.201,.574,.244),chair(.201,.574,.244),chair(.204,.859,.27),chair(-.204,.859,.27),0x383737)
    }
  }
  const desk=basis(305.33,-179.285,.28497956,-.95853359)
  slab(desk,1.68,.015,-.392,3.35,.889,.768,0xbebebb)
  for(let i=0;i<6;i++){
    const a=.28+.56*i
    slab(desk,a,.022,-.008,.554,.875,.025,i%2?0xe5e3de:0xe9e7e4)
    if(i%2===0)slab(desk,a,.732,.006,.542,.004,.003,0xceccca)
  }
  slab(desk,.004,.018,-.399,.018,.878,.789,0xe2e0dc)
  slab(desk,1.68,.894,-.394,3.38,.026,.821,0xf1eeea)
  // 6月1～3日の体験会。常設の案内とは別に、この景色を指定した場合だけ設置。
  if(festival){
    const pen=basis(306.24,-171.93,.951,.309)
    function fence(a,b,l){
      const spot=(t,h)=>pen(a[0]+(b[0]-a[0])*t,h,a[1]+(b[1]-a[1])*t)
      const foot=spot(0,0)
      slab(basis(foot.x,foot.z,.951,.309),0,.005,0,.197,.099,.196,0xc5c4bc)
      line(spot(0,.058),spot(0,.65),.014,0xededeb,0,6)
      for(let j=0;j<=9;j++)line(spot(0,.068+j*.064),spot(1,.068+j*.064),j===9?.007:.0043,0xebece9)
      const num=Math.ceil(l/.057)
      for(let i=1;i<num;i++){
        const p=spot(i/num,.064),r=spot(i/num,.647)
        m.quad(p.clone().add(V(-.0035,0,-.003)),p.clone().add(V(.0035,0,.003)),r.clone().add(V(.0035,0,.003)),r.clone().add(V(-.0035,0,-.003)),0xecece6)
      }
    }
    const outer=[[-1.22,.11],[0,.11],[1.26,.11],[2.39,.11],[2.39,1.23],[2.39,2.205],[1.12,2.205],[-.05,2.205],[-1.22,2.205],[-1.22,1.16]]
    for(let i=0;i<outer.length;i++){
      const a=outer[i],b=outer[(i+1)%outer.length]
      fence(a,b,Math.hypot(a[0]-b[0],a[1]-b[1]))
    }
    // 明るい水色の分岐した外枠。裏側の形状は前面の映像からの推定。
    function poolEdge(ax,az,bx,bz){
      for(const start of [.095,.199,.303]){
        line(pen(ax,start,az),pen(bx,start,bz),.066,0xc4e2ec,0,8)
      }
    }
    for(const [j,rot] of [0,2.42,4.11].entries()){
      const len=j===0?1.12:.836,c=Math.cos(rot),s=Math.sin(rot)
      const at=(u,v,h)=>pen(.52+c*u-s*v,h,1.127+s*u+c*v)
      m.quad(at(.004,-.423,.237),at(len,-.423,.237),at(len,.423,.237),at(.004,.423,.237),0xa0cbdf)
      for(const d of [-.459,.459]){
        poolEdge(.52+c*.257-s*d,1.127+s*.257+c*d,.52+c*len-s*d,1.127+s*len+c*d)
      }
      for(let k=0;k<9;k++){
        const pos=f=>[.52+c*len+.459*Math.cos(rot+f),1.127+s*len+.459*Math.sin(rot+f)]
        const p=k*Math.PI/9-Math.PI/2
        poolEdge(...pos(p),...pos(p+Math.PI/9))
      }
      for(let a=0;a<13;a++)for(let b=0;b<7;b++){
        const u=.068+a*(len+.28)/13,v=b*.104-.318+.03*(a%2)
        if(u>len&&Math.hypot(u-len,v)>.368)continue
        const h=.257+.019*Math.sin(2.57*a+7.7*b),col=[0xafdbf2,0xf1f6f7,0x94c6de,0x68afd3][(13*a+3*b+j)%4]
        const top=m.pt(at(u,v,h+.057),col),ids=[]
        for(let k=0;k<6;k++)ids.push(m.pt(at(u+.058*Math.cos(k*tau/6),v+.058*Math.sin(k*tau/6),h),col))
        for(let k=0;k<6;k++)m.ids.push(top,ids[(k+1)%6],ids[k])
      }
    }
    const pole=basis(306.135,-171.738,-.951,-.309)
    slab(pole,0,.004,0,.254,.105,.23,0x9e9e9a)
    line(pole(0,.108,0),pole(0,1.591,0),.013,0x626363,13,7)
    slab(pole,0,.947,.028,.546,.772,.013,0xe8e8e3)
    slab(pole,0,1.214,.002,.135,.125,.036,0x73787a,13)
  }
  return m.finish(group,walls,'共創広場の三脚と天幕')
}

export async function osaka(scene,light,low,mobile){
  const [roof,casing,readings,words]=JSON.parse(new TextDecoder().decode(await unpack('osaka')))
  const frames=readings.map(([s,colors])=>[s-readings[0][0],colors.map(c=>V(...c.map(v=>(v/255)**2.2)))])
  const signal=wrap(frames[0][1].map(v=>v.clone()))
  // 旧入口の折れ壁2面をガラス・木壁・通路に差し替える。
  const gate=casing[1].slice(21,25)
  if(gate.length!==4||!gate.every(([t,...ids])=>t===1&&ids.every(i=>{
    const [x,,z]=casing[0][i]
    return x===33788&&z===-18515||x===33183&&z===-17934||x===35262&&z===-17614
  })))throw Error('E02入口の基準面を再照合してください')
  // 内覧会12.01・18.00秒と点群38～50層。低い白壁の上と背後は木の外壁。
  for(let j=11;j<=20;j++)casing[1][j][0]=1
  const panes=casing[1].slice(936,1310)
  if(panes.length!==374||panes.some(f=>f[0]!==2))throw Error('E02スロープのガラスを再照合してください')
  const northPanes=panes.map(f=>f.slice(1).map(i=>cm(casing[0][i])))
  casing[1].splice(936,374)
  // 図2の物販側。頂点番号は第157回の外殻に対して検査してから2面を扉に置換。
  if(JSON.stringify(casing[1].slice(165,167))!=='[[0,3,1,2],[0,1,0,2]]')throw Error('E02物販側の開口を再照合してください')
  casing[1].splice(165,2)
  casing[1].splice(21,4)
  // 元の歩行マスクで通行可になっている壁際だけを補う。外装の地際の辺を再利用。
  const edgeWalls=[]
  for(const [,i,j,k]of casing[1]){
    const xyz=[i,j,k].map(h=>casing[0][h])
    if(!xyz.some(a=>a[1]>185))continue
    const line=xyz.filter(a=>a[1]<32)
    if(line.length!==2)continue
    const [[x,,z],[a,,b]]=line
    if(Math.hypot(a-x,b-z)<4)continue
    edgeWalls.push([x*.01,z*.01,(a-x)*.01,(b-z)*.01])
  }
  const group=new T.Group()
  group.name='大阪ヘルスケアパビリオン E02'
  const body=batch(),trim=batch(),main=batch(),web=batch(),lattice=batch()
  const skin=canopy(group,light,signal,roof,main,web,lattice,body,trim)
  let veil
  const upperFaces=[]
  casing[1]=casing[1].filter(face=>{
    const levels=face.slice(1).map(i=>casing[0][i][1])
    if(Math.max(...levels)<=1300||Math.min(...levels)>=1220)return true
    upperFaces.push(face.slice(1).map(i=>cm(casing[0][i])))
    return false
  })
  if(upperFaces.length!==41)throw Error('E02吹抜の外殻を再照合してください')
  const northGlass=northGlazing(group,light,northPanes)
  const [ep,eq]=[1,3].map(i=>cm(casing[0][i]))
  body.quad(ep,eq,eq.clone().setY(3.39),ep.clone().setY(3.39),0xd8d7ce)
  westWood(casing,body,trim,edgeWalls)
  building(casing,body,light)
  letters(trim,words)
  const steelwork=solid(light,signal,true),walls=solid(light,signal,false)
  const e02Clock=steelwork.uniforms.e02Clock=wrap(0)
  const woodShell=body.finish(group,walls,'本館の木壁と隣接棟')
  const {position:wallPoints,color:wallTint,uv:wallUv}=woodShell.geometry.attributes
  const strips=[]
  for(let i=0;i<wallUv.count;i++){
    if(wallUv.getX(i)!==1||wallPoints.getZ(i)<-196||wallPoints.getX(i)<334)continue
    const b=3*i
    const blend=T.MathUtils.smoothstep(wallPoints.getZ(i),-196,-183)
    // 足元の線光源だけが白飛びするため、上端へ向かうほど補整を弱める。
    const h=T.MathUtils.clamp(wallPoints.getY(i)/11.77,0,1)
    strips.push([b,blend,h,wallTint.array[b],wallTint.array[b+1],wallTint.array[b+2]])
  }
  let duskStep=0
  function wallBalance(){
    const q=Math.round(Math.max(light.uniforms.night.value,light.uniforms.after.value)*24)
    if(q===duskStep)return
    duskStep=q
    for(const [i,s,h,r,g,b]of strips){
      const t=q*s/24
      wallTint.array[i]=Math.round(r*(1-(.359-.314*h)*t))
      wallTint.array[i+1]=Math.round(g*(1-(.249-.23*h)*t))
      wallTint.array[i+2]=Math.round(b*(1-(.071-.237*h)*t))
    }
    wallTint.needsUpdate=true
  }
  main.finish(group,steelwork,'大屋根の稜線と独立柱')
  const upper=web.finish(group,steelwork,'上弦材')
  const under=lattice.finish(group,steelwork,'下弦材と斜材')
  // 和かみシェードを通る影。鋭い影は稜線と上弦に限る。
  light.cutouts.push({m:under,mat:steelwork,cutout:new T.MeshBasicMaterial({visible:false})})
  // 出展者資料で日付を特定できる短期の催事は専用の視点だけで復元する。
  const festival=typeof location!=='undefined'&&new URLSearchParams(location.search).get('view')==='stage-june'
  let terrace
  const screens=cradleInfo(group,light,trim,mobile)
  const swarm=aquaShoal(group,light,mobile)
  const stalls=aleStand(group,light,walls,mobile)
  const june=festival?eventGuide(group,light,mobile):null
  const sign=trim.finish(group,walls,'入口とOSAKAサイン')
  under.visible=upper.visible=sign.visible=false
  const entry=osakaEntry(group,light,mobile,words,upperFaces)
  const visit=rebornInterior(group,entry,light,mobile,postAt,eventPaper,outlines[0],outlines[1])
  split(low)
  scene.add(group)
  let start=null,last=-1
  // 案内の直近だけ。遠方での初期通信を増やさず、回線待ちを歩行ループに持ち込まない。
  let activePrint,readyPrint
  function prepareSigns({x,y,z}){
    const aquarium=Math.hypot(x-taX,z-taZ,y-1.18),shop=Math.hypot(x-307,z+190,y-1.3)
    let job=aquarium<28?screens(aquarium):shop<28?stalls(shop):null
    if(june&&Math.hypot(x-306.135,z+171.738)<28)job=june(0)||job
    const insideReady=visit.prepare({x,y,z})
    if(!job)return insideReady
    if(job!==activePrint){
      activePrint=job
      readyPrint=new Promise(resolve=>{
        const timer=setTimeout(resolve,1800)
        const done=()=>{
          clearTimeout(timer)
          if(activePrint===job){activePrint=readyPrint=null}
          resolve()
        }
        job.then(done,done)
      })
    }
    return insideReady?Promise.all([readyPrint,insideReady]):readyPrint
  }
  function update(position,seconds){
    wallBalance()
    entry.update(position)
    northGlass.visible=position.distanceToSquared(northGlass.geometry.boundingSphere.center)<(mobile?192:275)**2
    visit.update(position,seconds)
    const close=Math.hypot(position.x-307,position.z+175,position.y-1.5)<(mobile?75:112)
    if(!terrace&&close)terrace=stageSetting(group,walls,festival)
    if(terrace)terrace.visible=close
    if(june)june(Math.hypot(position.x-306.135,position.z+171.738,position.y-1.33))
    const nearAqua=Math.hypot(position.x-taX,position.z-taZ,position.y-1.18)
    screens(nearAqua)
    stalls(Math.hypot(position.x-307,position.z+190,position.y-1.3))
    swarm(nearAqua,seconds)
    const dist=skin.geometry.boundingSphere.center.distanceTo(position)
    if(!veil&&dist<(mobile?141:234))veil=roofDetail(group,light,roof,mobile)
    if(veil)veil(dist)
    upper.visible=dist<(mobile?133:210)
    under.visible=dist<(mobile?91:144)
    sign.visible=dist<(mobile?102:156)
    if(!upper.visible||!(light.uniforms.night.value||light.uniforms.after.value>.1)||(start===null&&dist>86))return
    if(start===null)start=seconds
    // 開始位相は夜に近づいた時点。点灯式で読める14秒は実測し、その後は通常光へ補間する。
    // 15分周期はドットだけに適用。映像の続きやフルカラーの再演時刻は未確認。
    const elapsed=Math.max(0,seconds-start)
    e02Clock.value=elapsed%900
    const end=frames.at(-1)[0]
    const now=Math.min(elapsed,end+3)
    if(last===now)return
    last=now
    let j=0
    while(j<frames.length-2&&frames[j+1][0]<now)j++
    const [a,A]=frames[j],[b,B]=frames[j+1]
    const t=(Math.min(b,now)-a)/(b-a),fade=T.MathUtils.smoothstep(now,end,end+3)
    for(let i=0;i<A.length;i++)signal.value[i].lerpVectors(A[i],B[i],t).lerp(frames[0][1][i],fade)
  }
  function blocked(x,z,eye=1.67){
    if(aleHit(x,z)||onRebornBorder(x,z)||terraceBlocks(x,z,festival))return true
    if((x-mistStand[0])**2+(z-mistStand[1])**2<.499**2)return true
    if(x<300||x>405||z< -273||z> -148.55)return false
    if(aquaHit(x,z)||cradleHit(x,z)||seatHit(x,z))return true
    if(z> -152)return false
    if(z> -191&&outlines.some(path=>inside(path,x,z)))return true
    const level=visit.access(x,z,eye)
    if(level!==undefined)return level===false
    const decision=entry.access(x,z)
    if(decision!==undefined)return !decision
    for(const [a,b,u,v]of edgeWalls){
      const t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1)
      if((x-a-t*u)**2+(z-b-t*v)**2<.0625)return true
    }
    const a=x-367.9,b=z+154.886
    if(Math.abs(a*.955-b*.296)<2.16&&Math.abs(a*.296+b*.955)<.32)return true
    return roof[4].some(([,X,,Z])=>(x-X*.01)**2+(z-Z*.01)**2<.47)
  }
  function level(x,z,eye=1.67){
    const h=visit.access(x,z,eye)
    return h===false?undefined:h??entry.level(x,z)
  }
  return {group,split,prepareSigns,update,blocked,entry,visit,level}
}
