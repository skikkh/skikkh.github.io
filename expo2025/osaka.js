// 大阪ヘルスケアパビリオン E02。座標・照明の照合条件は作業側の統合.md。
import * as T from './lib/three.module.min.js'
import {osakaEntry} from './osaka-entry.js'
import {unpack} from './data.js'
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
    if(mat.userData.tubes)g.computeVertexNormals()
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
const outlines=rims.map(shore)
function inside(a,x,z){
  let hit=false
  for(let i=0,j=a.length-1;i<a.length;j=i++){
    const p=a[i],q=a[j]
    if((p.z>z)!==(q.z>z)&&x<p.x+(z-p.z)*(q.x-p.x)/(q.z-p.z))hit=!hit
  }
  return hit
}
export function osakaPools(curb,led){
  const pos=[],uv=[],idx=[],lines=[]
  let along=0
  for(const [i,path]of outlines.entries()){
    const base=pos.length/3,n=rims[i][0].length
    const flat=path.map(p=>new T.Vector2(p.x,p.z))
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(flat,[]))idx.push(base+a,base+b,base+c)
    for(let j=0;j<path.length;j++){
      const p=path[j],q=path[(j+1)%path.length]
      pos.push(...p.toArray())
      uv.push(along,j<n?0:1)
      if(j>=n-1)curb.bar(p,q,.068,0x67635b,.12)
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
  return {pos,uv,idx}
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
    if(U.x>4.5){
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
      strip(-inner,l,inner,h,deep,[0,0x63908e,0x548883,0x638e7f,0x87a779][i],7)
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

// 槽上の小札と白い掲示板。カメラ近くでだけ案内用の画像を生成し、遠くへ離れたらGPUから外す。
function cradleInfo(group,light,trim,mobile){
  const atlas=batch()
  function face(at,x,y,w,h,k=0){
    const p=(u,v)=>atlas.pt(at(u,v),k,(x+w*u)/1536,1-(y+h*v)/1280)
    atlas.face(p(0,1),p(1,1),p(1,0),p(0,0))
  }
  face((u,v)=>cradleAt(2.282*u-1.141,2.222-1.379*v,.006),2,1,1532,922,0xffffff)
  // 左の枠は映像用。3秒と5秒の間で同じ図を確認。画面の切替周期は不明。
  const card=(i,off,k)=>{
    const a=taAngle+i*tau/6,c=Math.cos(a),s=Math.sin(a)
    function pos(u,v,r=0){
      const x=off+(.5-u)*.317,d=3.084-.124*(1-v)+r
      return V(taX+c*d-s*x,1.219+.144*(1-v),taZ+s*d+c*x)
    }
    trim.quad(pos(0,1),pos(1,1),pos(1,0),pos(0,0),0xeeeeeb,5)
    trim.quad(pos(0,0),pos(1,0),pos(1,1,-.228),pos(0,1,-.228),0xd7d9d5,5)
    face((u,v)=>pos(u,v,.003),k*512+11,940,490,288,0x15151a)
  }
  card(3,.26,0)
  card(4,-.61,1)
  card(2,.04,2)
  const uniform=wrap(null)
  const m=new T.ShaderMaterial({
    uniforms:{...light.uniforms,plaque:uniform},vertexShader:vert,vertexColors:true,
    side:T.FrontSide,allowOverride:false,
    fragmentShader:varying+air+`
    uniform sampler2D plaque;
    void main(){
      vec2 mm=(U*vec2(1536.,-1280.)+vec2(0.,1280.));
      vec3 ink=texture2D(plaque,U).rgb;
      float d=max(night,smoothstep(.08,.91,after));
      float glow=col.r*step(95.,mm.x)*step(mm.x,902.)*step(178.,mm.y)*step(mm.y,642.);
      vec3 direction=normalize(cameraPosition-P);
      float edge=pow(1.-sat(dot(normalize(vec3(-.056,0.,.9984)),direction)),4.);
      vec3 panel=ink*ink*mix(vec3(1.03),vec3(.193,.18,.568),d);
      vec3 monitor=pow(ink,vec3(1.8))*mix(1.,1.9,d)+vec3(.018,.026,.039)*(.27+edge);
      gl_FragColor=vec4(haze(mix(panel,monitor,glow),P),1.);
    }`
  })
  const mesh=atlas.finish(group,m,'いのちの湧水の解説と水槽札')
  mesh.visible=false
  mesh.onBeforeRender=()=>{if(!uniform.value)uniform.value=cradlePrint()}
  return d=>{
    mesh.visible=d<(mobile?77:118)
    if(d>(mobile?137:202)&&uniform.value){uniform.value.dispose();uniform.value=null}
  }
}
// 展示解説の見付けを会期8月の映像の図版から構成。本文は要点、細かな電飾の切替とコード印刷は未確定。
function cradlePrint(){
  const el=document.createElement('canvas')
  el.width=1536;el.height=1280
  const ctx=el.getContext('2d',{alpha:false})
  function text(t,x,y,sz,c='#23272b',weight=500,max=1400){
    ctx.fillStyle=c
    ctx.font=weight+' '+sz+'px "Hiragino Sans","Noto Sans JP",sans-serif'
    ctx.fillText(t,x,y,max)
  }
  function rect(x,y,w,h,c,r=0){
    ctx.fillStyle=c
    if(!r){ctx.fillRect(x,y,w,h);return}
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
  }
  function disc(x,y,r,c){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
  }
  function bowl(x,y,r){
    ctx.save()
    ctx.translate(x,y);ctx.scale(r/130,r/130)
    disc(0,-55,130,'#b5cbd8');disc(0,-55,124,'#7695ad')
    ctx.strokeStyle='#ccdae1';ctx.lineWidth=1.7
    for(let i=0;i<6;i++){
      ctx.beginPath()
      ctx.ellipse(0,-55,125,125*Math.sin(.52*i),Math.PI*.5,0,tau)
      ctx.stroke()
    }
    for(let i=0;i<3;i++){
      const y=-127+62*i
      rect(-93,y,186,17,'#76d5ec',3);rect(-93,y+14,186,7,'#2d6179')
      for(let j=-2;j<=2;j++){
        const x=j*32
        rect(x,y-17,3,17,'#3c743f')
        for(const s of [-1,1]){
          disc(x+s*6,y-11,6,i?'#567c32':'#7b8427')
          disc(x+s*3,y-18,6,i?'#3e842d':'#4d7620')
        }
        if(i===0)disc(x+3,y-6,4,'#ed645a')
      }
    }
    rect(-122,55,244,41,'#274f77',5)
    for(const s of [-2,-1,0,1,2]){
      rect(s*47-20,61,41,28,'#78b7e1',2)
      ctx.fillStyle='#51505a';ctx.beginPath();ctx.ellipse(s*47,74,12,6,.18,0,tau);ctx.fill()
    }
    ctx.restore()
  }
  rect(0,0,1536,1280,'#edeee8')
  text('いのちの湧水',65,97,58,'#111417',800)
  text('（いのちのいずみ）',436,95,34,'#111417',700)
  text('Cradle of Life',70,143,38,'#0f1013',650)
  rect(1394,42,82,82,'#1b222a')
  for(const [x,y,w,h,c]of [[0,0,1,4,'#81c6d5'],[1,0,2,1,'#e1b352'],[1,2,1,2,'#c7c4d4'],[2,1,2,1,'#da6088'],[3,2,2,1,'#e3b355'],[4,3,1,2,'#83bec0'],[2,4,2,1,'#e86c66']]){
    rect(1403+13*x,51+13*y,13*w,13*h,c)
  }
  rect(66,164,1406,496,'#393d48',35)
  rect(90,178,817,468,'#171e2c',26)
  rect(103,191,791,442,'#9a9db3',18)
  text('3段目の栽培棚　汽水と準耐塩性植物',130,230,25,'#1c2132',700,554)
  text('3rd shelf    Brackish water and semi-salt-tolerant plants',544,229,13,'#1c2132',600,309)
  rect(149,262,315,221,'#537390',19)
  for(let i=0;i<2;i++){
    rect(170,300+99*i,274,49,'#9cd9ed')
    rect(174,331+99*i,267,21,'#356eab')
    for(let z=0;z<6;z++){
      disc(216+34*z,305+99*i,10,i?'#7f7b25':'#48581a')
      disc(224+34*z,305+99*i,9,'#34644e')
    }
  }
  text('3段目',242,293,18,'#e5e6ed',600)
  text('汽水',259,384,19,'#e5e6ed',600)
  for(const [s,i]of ['フグ','コイ','野菜'].map((s,i)=>[s,i])){
    rect(146+110*i,508,95,90,'#c2c7d2',4);text(s,161+110*i,562,22)
  }
  bowl(674,455,132)
  rect(780,251,84,41,'#efdc59',3);text('3段目',789,279,21,'#323025',700)
  bowl(1098,473,165)
  for(const [i,t]of ['植物の育成','栽培棚','水の循環','魚の飼育'].entries()){
    rect(1181,259+84*i,258,1,'#d7dde1')
    text(t,1293,249+84*i,18,'#fff',640,144)
  }
  text('いのちの湧水（いのちのいずみ）　～地球儀型アクアポニックス～',80,710,23,'#181d21',720,813)
  text('魚が育つ水を微生物がきれいにし、その水に含まれる養分で植物が育ちます。',80,752,21,'#181d21',640,800)
  text('植物を育てた水は、また魚たちの水槽に戻ります。',80,787,21,'#181d21',640)
  text('Cradle of Life',80,834,19,'#252d30',700)
  text('Water circulates between the fish tanks and the growing plants.',81,860,18)
  for(const [i,t]of ['淡水','汽水','海水'].entries()){
    rect(951+166*i,690,6,59,'#464849')
    text(t,975+166*i,717,22,'#292f36',680)
    text(['Freshwater','Brackish water','Seawater'][i],975+166*i,744,15,'#3d474a')
  }
  // 水槽の小札。種名と見える解説の要点のみを描く。
  const notes=[
    ['ニジマスはサケの仲間です。','川で育つ魚ですが、','海へ下るニジマスもいます。','海で育つと、体の色や','大きさが変わります。'],
    ['フグ（海にすむ魚）とコイ（川や池','にすむ魚）が一緒に泳いでいます。','海水と淡水の中間にある汽水を','利用して、この水で上の棚の','トマトを育てます。'],
    ['チョウザメ','サメの仲間とはちがう魚です。','横に並んだ硬いうろこと、','上下で形のちがう尾びれが','特徴です。']
  ]
  for(const [i,rows]of notes.entries()){
    const x=i*512
    rect(x+9,939,494,292,'#f6f7f7')
    const bg=ctx.createLinearGradient(0,941,0,1226)
    bg.addColorStop(0,'#1461ac');bg.addColorStop(1,'#217cc4')
    rect(x+20,950,472,270,bg,2)
    for(const [j,t]of rows.entries())text(t,x+42,993+49*j,28,'#fff',500,425)
  }
  const tex=new T.CanvasTexture(el)
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.anisotropy=8
  return tex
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
  fish(3,0,.378,.354,1.51);fish(3,4,.313,.572,4.78);fish(3,4,.284,.820,2.16)
  fish(4,2,.286,.352,.68);fish(4,1,.336,.587,4.15,2);fish(4,1,.359,.818,4.05,1)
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
   const [x,y,z,a]=aquaSpot(level,i),root=V(x,y,z)
   const phase=a+rand()*2.6,vigor=.71+.275*rand()
   if(level===2){
    // 上の棚は主茎と左右に小葉を持つ葉柄。
    const stem=extend(root,phase,.022,.399*vigor)
    stalk(root,stem,phase,.011)
    for(let n=0;n<5;n++){
     const t=phase+n*2.39996
     const foot=root.clone().lerp(stem,.21+.161*n)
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
      blade(base,t,(.154-.091*f)*(.83+.163*rand()),h,.055-.017*f,.038,
       dark?0x382529:0x364f12,dark?0x5c3534:n%3?0x659b19:0x47861c,dark?0x815343:n%2?0x91bb2d:0x74ad27)
     }
    }
   }else{
    const pot=level===3
    for(let n=0;n<16;n++){
     const f=n/15,t=phase+n*2.39996
     const reach=(pot?.116:.196)*(.96-.51*f)*(.83+.17*rand())
     const h=(pot?.181:.287)*(.35+.634*f)*vigor
     blade(root,t,reach,h,(pot?.026:.047)*(.62+.35*rand()),pot?.017:.026,
      0x263d14,pot?0x49732a:0x3f6d28,n%3?0x649839:0x78a74a)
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
  // 竣工写真3の上方で確認できる黒色部材のうち、投影誤差30px以内の区画。
  for(const i of [1162,1024,1125,1057,1066,1293,1147]){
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
    lattice.bar(points[i],lower[i],.025,ivory,4)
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
      light.rig.line(lamp.toArray(),split.clone().lerp(top,.22).toArray(),[1.28,1.04,.72],3,.47,0,[0,1,0])
    }
  }
  aquaStructure(body,rim,trim)
  aquaInterior(trim)
  aquaPlants(trim)
  return rim.finish(group,membrane(light,signal),'ETFE 外周とアトリウム')
}

function building(data,body,light){
  const [coords,faces]=data
  const points=coords.map(cm)
  const colors=[0xc8c6bf,0xb76e3c,0x33454a]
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
    light.rig.line(lamp(a),lamp(b),[3,1.78,.955],5.2,.61,0,[0,1,0])
  }
}

function letters(detail,words){
  // サイン前の弧の内側。灯りの写真3と4の両方で読める区間だけを細い線で表す。
  const edge=outlines[0]
  for(let i=mainBank.length+14;i<mainBank.length+41;i++){
    const a=edge[i],b=edge[i+1],d=b.clone().sub(a).normalize()
    const inner=p=>V(p.x-.047*d.z,.094,p.z+.047*d.x)
    detail.bar(inner(a),inner(b),.012,0xccbb94,5,4)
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
    detail.bar(at(x,.079,-.055),at(x,1.71,-.055),.015,0x74736a)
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
  const upperFaces=[]
  casing[1]=casing[1].filter(face=>{
    const levels=face.slice(1).map(i=>casing[0][i][1])
    if(Math.max(...levels)<=1300||Math.min(...levels)>=1220)return true
    upperFaces.push(face.slice(1).map(i=>cm(casing[0][i])))
    return false
  })
  if(upperFaces.length!==41)throw Error('E02吹抜の外殻を再照合してください')
  building(casing,body,light)
  letters(trim,words)
  const steelwork=solid(light,signal,true),walls=solid(light,signal,false)
  const e02Clock=steelwork.uniforms.e02Clock=wrap(0)
  body.finish(group,walls,'本館の木壁と隣接棟')
  main.finish(group,steelwork,'大屋根の稜線と独立柱')
  const upper=web.finish(group,steelwork,'上弦材')
  const under=lattice.finish(group,steelwork,'下弦材と斜材')
  const screens=cradleInfo(group,light,trim,mobile)
  const swarm=aquaShoal(group,light,mobile)
  const sign=trim.finish(group,walls,'入口とOSAKAサイン')
  under.visible=upper.visible=sign.visible=false
  const entry=osakaEntry(group,light,mobile,words,upperFaces)
  split(low)
  scene.add(group)
  let start=null,last=-1
  function update(position,seconds){
    entry.update(position)
    const nearAqua=Math.hypot(position.x-taX,position.z-taZ,position.y-1.18)
    screens(nearAqua)
    swarm(nearAqua,seconds)
    const dist=skin.geometry.boundingSphere.center.distanceTo(position)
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
  function blocked(x,z){
    if(x<308||x>392||z< -263||z> -148.55)return false
    if(aquaHit(x,z)||cradleHit(x,z))return true
    if(z> -152)return false
    if(z> -191&&outlines.some(path=>inside(path,x,z)))return true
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
  return {group,split,update,blocked,entry,level:entry.level}
}
