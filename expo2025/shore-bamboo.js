// ウォータープラザ。点群の柱芯から座面を復元。屋根は長手を u、水側を v とする。
// 照射分布はコトブキの薄暮写真・会期夜間映像との見比べによる近似。機器柱を発光させない。
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {contacts} from './contacts.js'
import {roofs,pairs} from './shore-bamboo-data.js'
import {sunned,benchRows,benchShade} from './ext-common-p-bench.js'

const lines=[-5.4,-1.8,1.8,5.4]
const sections=roofs.map(([x,z,a,h,m,rows])=>{
  const c=Math.cos(a),s=Math.sin(a)
  const chairs=[]
  for(const row of rows)row.forEach((v,i)=>{
    const l=row[i-1],r=row[i+1]
    const grad=l===undefined?(r-v)/1.8:r===undefined?(v-l)/1.8:(r-l)/3.6
    const u=-4.5+1.8*i
    const clear=Math.max(0,Math.abs(Math.abs(v)-2.7)-.301)
    // 10 cm 格子の誤差で脚や柱を貫かない範囲で列の緩い曲がりに合わせる。
    const b=Math.atan(Math.min(clear,Math.max(-clear,grad)))
    chairs.push({u,v,b,c:Math.cos(b),s:Math.sin(b)})
  })
  return {x,z,a,h,m,c,s,chairs}
})
function rectangle(u,v,w,d){
  const r=Math.max(0,Math.abs(u)-w),t=Math.max(0,Math.abs(v)-d)
  return r*r+t*t<.0361
}
export function waterBlocked(x,z){
  if(x< -202||x>91||z<126||z>226)return false
  for(const [X,Z] of pairs)if((x-X)**2+(z-Z)**2<.283**2)return true
  for(const p of sections){
    const dx=x-p.x,dz=z-p.z
    if(dx*dx+dz*dz>58)continue
    const u=dx*p.c+dz*p.s,v=dz*p.c-dx*p.s
    for(const l of lines)if(rectangle(u-l,Math.abs(v)-2.7,.099,.093))return true
    for(const b of p.chairs){
      const i=u-b.u,j=v-b.v
      if(Math.abs(i)<1.14&&Math.abs(j)<.52&&rectangle(i*b.c+j*b.s,j*b.c-i*b.s,.89,.2))return true
    }
  }
  return false
}

// 一つの材質で近影・反射・既存の会場照明を共有。発光部は上向きの小さなレンズのみ。
function finish(light){
  const mat=new T.ShaderMaterial({uniforms:light.uniforms})
  const vary='varying vec3 localSeat; varying float element;\n'
  mat.vertexShader=vary+'attribute vec4 address;\n'+vert.replace('P=world.xyz;',`
    P=world.xyz;
    vec2 delta=P.xz-address.xy,axis=vec2(cos(address.z),sin(address.z));
    localSeat=vec3(dot(delta,axis),P.y,dot(delta,vec2(-axis.y,axis.x)));
    element=address.w;`)
  mat.fragmentShader=vary+varying+air+shade+`
    uniform float captureFloor;
    void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(toolNormal);
    vec3 base=col;
    if(element>.5&&element<2.5)base=pow(base,vec3(.883));
    float woodU=localSeat.x,woodV=localSeat.z;
    float axisGap=abs(mod(woodU,3.6)-1.8);
    float fromLight=abs(woodV);
    float projected=exp(-.96*axisGap*axisGap-.58*pow(abs(fromLight-.83),2.));
    if(element>0.5&&element<2.5){
      float grainV=woodV*47.+P.y*39.+.28*sin(woodU*3.+woodV*4.)+.13*sin(woodU*9.-woodV);
      float rings=woodU+.43*floor(woodV*11.4);
      float joint=abs(fract(rings*2.4)-.5);
      float detail=1.-smoothstep(.07,.41,fwidth(grainV));
      base*=1.+(.047*sin(grainV*6.283)+.022*cos(grainV*17.4)) * detail;
      if(element>1.5)base*=1.-.13*(1.-smoothstep(.016,.046,joint))*detail;
    }
    float power=max(night,smoothstep(.023,.79,after));
    float upward=sat(n.y*.56+.52);
    float direct=sat(dot(n,sun));
    if(power<.995&&direct>.01)direct=lightAt(P,n)*sqrt(direct);
    vec3 sky=mix(vec3(.546,.541,.565),vec3(.822,.831,.859),upward);
    vec3 sunLight=mix(vec3(.705,.591,.481),vec3(.904,.489,.217),dusk);
    vec3 glow=vec3(.154,.138,.149)*(.72+.32*upward);
    vec3 result=base*mix(sky+sunLight*direct,glow,power);
    if(element<.5){
      float spec=pow(sat(dot(n,normalize(normalize(cameraPosition-P)+sun))),23.);
      result+=.092*spec*direct*(1.-power)+.013*upward;
    }
    if(element>1.5&&element<2.5){
      float under=1.-smoothstep(-.2,.48,n.y);
      result+=base*vec3(1.24,.914,.381)*projected*under*power;
    }else if(element>.5&&element<1.5){
      result+=base*vec3(.247,.19,.087)*power*(.48+.52*projected)*(.77+.23*n.y);
    }else if(element>2.5){
      result+=vec3(3.5,1.96,.67)*power;
    }
    gl_FragColor=vec4(haze(result,P),1.);
    }`
  return mat
}
const steel=0x24252a,edge=0x14171a
function build(group,material,batch){
  const boxes=batch(group,material),tubes=batch(group,material,new T.CylinderGeometry(.5,.5,1,8))
  const b=[],r=[]
  function origin(x,z,a){
    const c=Math.cos(a),s=Math.sin(a)
    return (u,y,v,w,h,d,k,type=0,turn=0,pitch=0,roll=0,round=false)=>{
      const put=round?tubes:boxes
      put(x+c*u-s*v,y,z+s*u+c*v,w,h,d,k,-a-turn,pitch,roll)
      ;(round?r:b).push(x,z,a,type)
    }
  }
  function add(){
    for(const [attrs,put] of [[b,boxes],[r,tubes]]){
      if(!attrs.length)continue
      const o=put.add()
      o.geometry.setAttribute('address',new T.InstancedBufferAttribute(new Float32Array(attrs),4))
    }
  }
  return {origin,add}
}
// 屋根の投光器の明かり。昼と日没直後の色は共通の材質のまま、夜だけ灯りの下へ足す。
const lamplight=`
    vec3 result=base*(light*occ+key*direct);
    float lampPower=max(night,smoothstep(.023,.79,after));
    if(lampPower>.001){
      vec3 roofs[${roofs.length}]=vec3[](${roofs.map(([x,z,a])=>`vec3(${[x,z,a].map(q=>q.toFixed(4))})`)});
      for(int i=0;i<${roofs.length};i++){
        vec2 d=P.xz-roofs[i].xy;
        if(dot(d,d)>58.)continue;
        float s=sin(roofs[i].z),c=cos(roofs[i].z),gap=abs(mod(dot(d,vec2(c,s)),3.6)-1.8);
        float beam=exp(-.96*gap*gap-.58*pow(abs(abs(dot(d,vec2(-s,c)))-.83),2.));
        result+=base*vec3(.247,.19,.087)*lampPower*(.48+.52*beam)*(.77+.23*n.y);
        break;
      }
    }`
function surface(p,nav,core,near,far,shadow,rows){
  const {x,z,a,c,s,h,m,chairs}=p
  const put=core.origin(x,z,a),detail=near.origin(x,z,a),low=far.origin(x,z,a)
  const world=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
  const y=nav.ground(x,z),pitch=-Math.atan(m)
  for(const u of lines){
    for(const sign of [-1,1]){
      const v=sign*2.7,[X,Z]=world(u,v),f=nav.ground(X,Z)
      const end=y+h+v*m-.03,H=end-f
      // 箱形に見える幅のあるフランジと薄いウェブ。
      put(u,f+H*.5,v,.028,H,.164,steel)
      for(const d of [-.081,.081])put(u,f+H*.5,v+d,.19,H,.016,steel)
      put(u,f+.019,v,.22,.038,.207,edge)
      shadow(X,Z,.19,.18,.48,-a,f+.003,.251)
      const lens=end-1.038,Z0=v-sign*.216
      put(u,lens-.034,v-sign*.134,.087,.13,.095,steel)
      put(u,lens,Z0,.088,.192,.088,steel,0,0,-sign*1.116,0,true)
      put(u,lens+.043,Z0-sign*.088,.074,.005,.074,0xf8d899,3,0,-sign*1.116,0,true)
    }
    put(u,y+h+.139,0,.151,.172,9.34,steel,0,0,pitch)
    put(u,y+h+.225,0,.196,.019,9.34,0x36373c,0,0,pitch)
    for(const d of [-.088,.088]){
      put(u+d,y+h-.037,0,.018,.021,9.23,edge,0,0,pitch)
      for(let j=-17;j<=17;j++)detail(u+d,y+h+.009+j*.265*m,j*.265,.009,.112,.012,edge)
    }
  }
  // 頂部金物の下に竹を通す。梁の下に隠れる継ぎ目は一体化する。
  const bamboo=[0xd5b587,0xd8b98d,0xe6c999,0xd5ae7a,0xe4c796,0xe2c38f,0xcda875]
  for(let j=0;j<105;j++){
    const v=(j-52)*.087,d=.058+(j%5)*.002
    const k=bamboo[(3*j+j%4)%7]
    detail(0,y+h+m*v,v,d,11.755,d,k,2,0,0,Math.PI*.5,true)
    if(j%2===0)low(0,y+h+m*v,v,11.75,.05,.13,k,2,0,pitch)
  }
  // 長椅子は会場の共通の型K（角材4本、平鋼を曲げたU字の脚）。協会の360度実写 895-3、897-3・4、898-0・4、900-2。
  for(const t of chairs){
    const [X,Z]=world(t.u,t.v)
    rows.push([X,Z,a+t.b,'K',sunned,nav.ground(X,Z)])
    benchShade((x,z,w,d,o,r,q,p)=>shadow(x,z,w,d,o,r,nav.ground(X,Z)+q,p),X,Z,a+t.b)
  }
}
function cabinets([x,z,H,a],nav,core,shadow){
  const y=nav.ground(x,z),put=core.origin(x,z,a)
  put(0,y+H*.5,0,.14,H,.14,steel,0,0,0,0,true)
  put(0,y+.735,-.067,.127,.526,.055,edge)
  put(0,y+.735,-.098,.108,.501,.011,steel)
  put(0,y+.013,0,.35,.026,.35,0x414041,0,0,0,0,true)
  put(0,y+H-.404,0,.71,.049,.075,steel)
  for(const sign of [-1,1]){
    const u=sign*.313,h=y+H-.404
    put(u,h,0,.183,.338,.201,edge,0,0,0,-sign*.185)
    put(u,h,-.103,.16,.308,.009,0x333435,0,0,0,-sign*.185)
  }
  shadow(x,z,.18,.18,.42,-a,y+.003,.234)
}
// 近影マップの解像度では均される竹の隙間だけ、太陽位置から舗装上に解像する。
function stripes(light,nav){
  const geometry=new T.PlaneGeometry(11.75,9.13).rotateX(-Math.PI/2)
  const mat=new T.ShaderMaterial({uniforms:light.uniforms,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.DoubleSide,
    vertexShader:`
    attribute vec2 top;
    uniform vec3 sun;
    varying vec3 q;
    void main(){
      vec3 w=(instanceMatrix*vec4(position,1.)).xyz;
      float y=top.x+position.z*top.y;
      w.xz-=sun.xz*y/max(sun.y,.27);
      q=vec3(position.xz,distance(cameraPosition,w));
      gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
    }`,fragmentShader:`
    varying vec3 q;
    uniform vec3 sun;
    uniform float night,after,rain;
    void main(){
      float aa=fwidth(q.y)*.57+.003;
      float r=abs(mod(q.y+.0435,.087)-.0435);
      float a=(1.-smoothstep(.029-aa,.029+aa,r))*(1.-smoothstep(.008,.043,aa));
      float light=smoothstep(.27,.51,sun.y)*(1.-max(night,max(after,rain)));
      gl_FragColor=vec4(.025,.026,.044,a*light*.416*(1.-smoothstep(23.,43.,q.z)));
    }`})
  mat.forceSinglePass=true
  const mesh=new T.InstancedMesh(geometry,mat,sections.length)
  const t=new T.Object3D(),data=[]
  sections.forEach(({x,z,a,h,m},i)=>{
    t.position.set(x,nav.ground(x,z)+.003,z)
    t.rotation.y=-a;t.updateMatrix()
    mesh.setMatrixAt(i,t.matrix);data.push(h,m)
  })
  geometry.setAttribute('top',new T.InstancedBufferAttribute(new Float32Array(data),2))
  mesh.computeBoundingSphere();mesh.boundingSphere.radius+=18
  mesh.name='竹屋根の透過影'
  return mesh
}
export function waterShade(scene,light,nav,batch){
  const root=new T.Group(),mat=finish(light),zones=[]
  root.name='水辺の竹屋根'
  scene.add(root)
  const shadowMask=stripes(light,nav)
  root.add(shadowMask)
  for(const indexes of [[0,1],[2,3,4,5],[6],[7,8,9],[10,11]]){
    const base=new T.Group(),close=new T.Group(),distant=new T.Group()
    const core=build(base,mat,batch),near=build(close,mat,batch),far=build(distant,mat,batch)
    const shadow=contacts(base)
    const list=indexes.map(i=>sections[i])
    const rows=[]
    for(const p of list)surface(p,nav,core,near,far,shadow,rows)
    const seatsNear=benchRows(base,light,rows,{extra:lamplight,name:'水辺の竹屋根・木の長椅子',open:true})
    for(const pair of pairs){
      let j=0,d=Infinity
      sections.forEach(({x,z},i)=>{const v=(x-pair[0])**2+(z-pair[1])**2;if(v<d){j=i;d=v}})
      if(indexes.includes(j))cabinets(pair,nav,core,shadow)
    }
    core.add();near.add();far.add();shadow.add()
    base.name='竹屋根 '+indexes.join('・')
    base.add(close,distant);distant.visible=false;root.add(base)
    zones.push({base,close,distant,list,seatsNear})
  }
  return p=>{
    shadowMask.visible=false
    for(const z of zones){
      let d=Infinity
      for(const q of z.list)d=Math.min(d,(q.x-p.x)**2+(q.z-p.z)**2+p.y*p.y)
      if(d<63**2&&light.uniforms.night.value<.5)shadowMask.visible=true
      z.base.visible=d<440**2
      z.close.visible=d<54**2
      z.seatsNear(d<24**2)
      z.distant.visible=!z.close.visible
    }
  }
}
