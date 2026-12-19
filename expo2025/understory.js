import {buildVenueNormals} from './normal-fast.js'
// 園内の格子越しに見える小葉、暗色の広葉、斑入りの葉、細い赤葉、直立した茎。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {air,shade,vert,varying} from './light.js'
const V=(...a)=>new T.Vector3(...a)
const tau=Math.PI*2
const wash=`
float poolLight(vec3 p){
  vec2 diff=p.xz-vec2(36.691,-54.448);
  vec2 q=vec2(dot(diff,vec2(.9041,-.4274)),dot(diff,vec2(.4274,.9041)));
  float local=exp(-1.13*dot(q-vec2(1.48,-1.53),q-vec2(1.48,-1.53)));
  return smoothstep(.06,.91,p.y)*(1.-smoothstep(1.67,2.73,p.y))*local;
}`
const herb=varying+air+shade+wash+`
uniform float captureFloor;
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal);
  float direct=lightAt(P,normalize(vec3(n.x*.36,.96,n.z*.36)));
  float through=.34+.43*abs(dot(n,sun))+.23*pow(max(.0,dot(normalize(P-cameraPosition),sun)),4.);
  vec3 light=vec3(.784,.819,.844)+direct*through*mix(vec3(.862,.855,.67),vec3(1.,.573,.31),dusk);
  vec3 color=(col+vec3(.015,.027,.02))*mix(light,vec3(.413,.457,.439)+poolLight(P)*vec3(1.37,1.19,.97),max(night,after));
  gl_FragColor=vec4(haze(color,P),1.);
}`

export function gardenFinish(light,rock=false){
  const mat=light.material(rock?5:10,null,[1,1,1])
  const extra=rock?`
    vec3 q=P*57.;
    float fine=fract(sin(dot(floor(q),vec3(19.117,93.19,73.712)))*9237.11);
    float vein=sin(q.x*.37+q.y*.24+q.z*.3+sin(q.z*.15));
    result*=.88+.21*fine+.079*vein;
    result+=col*poolLight(P)*vec3(.65,.62,.57)*max(night,after);
  `:`
    float frame=smoothstep(.12,.7,P.y)*(1.-smoothstep(2.,3.27,P.y));
    result+=col*(frame*.109+poolLight(P)*1.41)*max(night,after)*vec3(.97,.898,.957);
  `
  mat.fragmentShader=wash+mat.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P)',extra+'gl_FragColor=vec4(clamp(haze(result,P)')
  return mat
}
function stone(){
  const g=new T.IcosahedronGeometry(.5,2)
  const p=g.getAttribute('position')
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    let f=1+.112*Math.sin(8*x-5*z+y)+.064*Math.cos(16*y+9*z-25*x)+.038*Math.sin(27*x+33*z)
    p.setXYZ(i,(x+y*.094)*f,y*f,(z+.056*x)*f)
  }
  buildVenueNormals(g)
  return g
}

export function planting(group,light,mobile,scene,origin,yaw){
  let seed=354
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const metal=light.material(5,null,[1,1,1])
  const sticks=batch(group,metal,new T.CylinderGeometry(.41,.5,1,6))
  const rocks=batch(group,gardenFinish(light,true),stone())
  const leaves=new T.ShaderMaterial({vertexShader:vert,fragmentShader:herb,uniforms:light.uniforms,vertexColors:true,side:T.DoubleSide})
  function shrub(parent,inner){
    let xyz=[],rgb=[],idx=[]
    const palette=new Map()
    function vertex(x,y,z,tint,f){
      if(inner){
        const limit=Math.min(2.863,4.29-z,3.034-.289*z)
        x=Math.max(.722,Math.min(x,limit))
        z=Math.max(.722,Math.min(z,4.29-x,3.034-.289*x))
      }
      xyz.push(x*sx,y,z*sz)
      if(!palette.has(tint))palette.set(tint,new T.Color(tint).convertLinearToSRGB())
      const k=palette.get(tint)
      rgb.push(k.r*f,k.g*f,k.b*f)
    }
    let sx=1,sz=1
    // 帯状の葉の中央に稜を持たせ、茎から先へ反らす。
    function blade(x,y,z,a,l,h,w,curve,tint,vein=tint,segments=4){
      const dx=Math.cos(a),dz=Math.sin(a),off=xyz.length/3
      const tilt=.97*(rnd()-.5),swing=w*.63*(rnd()-.5)
      for(let j=0;j<=segments;j++){
        const p=j/segments,f=.63+.37*p,b=Math.sin(Math.PI*p)
        const r=l*(p+.096*b),v=y+h*p+curve*b
        const width=w*(.018+Math.pow(b,.76))
        for(let k=-1;k<=1;k++){
          const t=width*k+swing*b
          vertex(x+dx*r-dz*t,v+tilt*t+(k===0?.18:-.09)*width,z+dz*r+dx*t,k===0?vein:tint,f*(k===1?.91:1.))
        }
        if(j===0)continue
        let i=off+j*3
        idx.push(i-3,i-2,i,i,i-2,i+1,i-2,i-1,i+1,i+1,i-1,i+2)
      }
    }
    if(inner){
      for(sx of [-1,1])for(sz of [-1,1]){
        const p=(x,y,z)=>V(sx*x,y,sz*z)
        // 東南寄り。砂色の割石、球形・柱形の株、斑入りの剣葉。
        if(sx===1&&sz===1){
          for(let i=0;i<62;i++){
            const a=.86+rnd()*1.69,b=.89+rnd()*1.62
            if(a+b>4.02||Math.max(a,b)>2.46)continue
            rocks(a,.21+.12*rnd(),b,.235+.34*rnd(),.18+.33*rnd(),.3+.33*rnd(),[0xa99373,0x927b64,0xab937a,0x65554c][i%4],rnd(),.4)
          }
          function cactus(x,y,z,w,height,ribs,ball=false){
            const steps=mobile?10:15,N=ribs*2,base=xyz.length/3,spines=[]
            for(let j=0;j<=steps;j++){
              const h=j/steps
              const a=ball?Math.PI*(h-.5):Math.PI*.5*(h**4)
              const radius=Math.max(.001,w*Math.cos(a))
              const v=y+height*(ball?.5+.5*Math.sin(a):h*.75+Math.sin(a)*.25)
              for(let k=0;k<N;k++){
                const b=tau*k/N,r=radius*(k%2?.816:1.)
                const color=ball?(k%2?0x667132:0xd2b943):(k%2?0x224134:0x648855)
                vertex(x+Math.cos(b)*r,v,z+Math.sin(b)*r,color,.7+.3*h)
                const m=base+N*j+k,i=base+N*j+(k+1)%N
                if(j)idx.push(m-N,i-N,m,m,i-N,i)
                if(k%2===0&&j>0&&j<steps&&(ball||j%2===0)){
                  spines.push([b,r,v])
                }
              }
            }
            for(const [b,r,v] of spines){
              const si=xyz.length/3
              const radial=(u,dy)=>vertex(x+Math.cos(b)*u,v+dy,z+Math.sin(b)*u,0xe3cf85,1)
              radial(r,-.006);radial(r,.006);radial(r+.017,.009)
              idx.push(si,si+1,si+2)
            }
          }
          for(let i=0;i<15;i++){
            cactus(.95+rnd()*.67,.203,.93+.79*rnd(),.049+.055*rnd(),.44+.87*rnd(),10)
          }
          for(const [x,y,z,w] of [[1.867,.435,1.79,.253],[2.01,.232,1.974,.153],[1.38,.22,2.23,.162],[2.317,.21,1.57,.149],[1.767,.254,1.056,.122]]){
            rocks(x,y-.111,z,w*2.4,w*1.99,w*2.17,0x836956,.76)
            cactus(x,y,z,w,w*1.97,22,true)
          }
          for(const [x,z,h] of [[2.484,1.07,.52],[2.25,1.31,.49],[1.91,.945,.737],[1.14,2.41,.45],[.94,2.13,.572]]){
            for(let j=0;j<16;j++){
              blade(x,.204,z,j*2.4,.04+.273*j/16,h*(.97-.671*j/16),.042+rnd()*.03,.08,0xc3cc7e,0x49694e)
            }
          }
          continue
        }
        // 直立する細茎の群れ、粗い石、針葉の房。
        if(sx===1&&sz===-1){
          for(const [x,z,w,h] of [[1.06,1.89,.483,.94],[1.35,2.04,.653,.493],[1.94,1.88,.479,.387],[2.26,1.28,.575,.482],[1.35,1.56,.472,.316]]){
            rocks(x,h*.33+.145,-z,w,h,w,0x686c5e,.72,.2,.15)
          }
          for(let i=0;i<56;i++){
            const x=.866+rnd()*.44,z=.816+rnd()*.63
            const h=.84+.736*rnd(),d=.016+.018*rnd()
            sticks.bar(p(x,.175,z),p(x+.04*rnd(),h,z),d,0x3e6626)
          }
          // 現地夜景の細かく裂けた黄緑の葉。位置は葉群の範囲内で近似する。
          const root=p(1.38,.179,1.069)
          const crown=p(1.47,1.383,1.18)
          sticks.bar(root,crown,.032,0x604832)
          for(let j=0;j<22;j++){
            const a=j*2.38,r=.53*rnd()
            const x=1.42+r*Math.cos(a),z=1.4+r*Math.sin(a),h=1.05+.62*rnd()
            const point=p(x,h,z)
            sticks.bar(root.clone().lerp(crown,j%2?.71:.54),point,.011,0x745033)
            for(let k=0;k<(mobile?6:11);k++){
              const dx=x+.183*(rnd()-.5),dz=z+.179*(rnd()-.5)
              const dy=h+.132*rnd()
              sticks.bar(point,p(dx,dy,dz),.004,0x735e37)
              for(let n=0;n<6;n++)blade(dx,dy,dz,k*.82+n*.68,.068+rnd()*.047,-.05*rnd(),.009,.027,0x809843,0xa2b950,2)
            }
          }
          const trunk=p(1.871,.165,1.26),fork=p(1.634,.72,1.27)
          sticks.bar(trunk,fork,.114,0x675338)
          for(let i=0;i<19;i++){
            const a=i*2.4,r=.49*rnd()
            const x=1.737+Math.cos(a)*r,z=1.38+Math.sin(a)*r
            const height=.86+.51*rnd()
            sticks.bar(fork,p(x,height,z),.032,0x654728)
            for(let j=0;j<(mobile?24:46);j++){
              blade(x,height,z,j*2.4,.227*rnd(),.04+.098*rnd(),.008,.021,0x4f722d,0x6a872b,2)
            }
          }
          for(let i=0;i<25;i++){
            const x=.844+1.53*rnd(),z=Math.min(4.1-x,2.91-.302*x)-.12*rnd()
            for(let j=0;j<9;j++)blade(x,.163,z,j*2.4,.06+.21*rnd(),.123+.279*rnd(),.021,.13,0x477336,0x799a42)
          }
          continue
        }
        // 低い草本と細い花穂、奥の濃い緑の株。
        if(sx===-1&&sz===1){
          for(let i=0;i<51;i++){
            const x=.888+rnd()*1.69,z=.923+rnd()*1.655
            if(x+z>4.077)continue
            const tall=x+z<2.78
            const h=tall?.96+rnd()*.51:.451+.376*rnd(),tint=tall?0x385931:[0x5a9435,0x7b9c32,0x86ae31,0x356c2e][i%4]
            sticks.bar(p(x,.168,z),p(x,h,z),.009,0x606f34)
            for(let j=0;j<(mobile?18:28);j++){
              const t=rnd(),a=j*2.41,l=.108+.198*(1.-t)
              blade(x,.22+t*(h-.221),z,a,l,.02+.07*rnd(),tall?.019:.057,.059,tint,tall?0x476e29:0x85b93a,3)
            }
          }
          for(let i=0;i<13;i++){
            const x=1.1+.33*rnd(),z=1.596+.48*rnd(),h=.701+.25*rnd()
            sticks.bar(p(x,.166,z),p(x,h,z),.006,0x889551)
            for(let j=0;j<8;j++)blade(x,h-.063+j*.008,z,j*2.4,.023,.04,.011,.008,0x7774a4,0xb3a8d4,2)
          }
          continue
        }
        // 広葉の緑と赤の混植。
        for(let j=0;j<6;j++){
          const x=.99+rnd()*.97,z=.92+rnd()*(2.23-x)
          rocks(sx*x,.262,sz*z,.25+.25*rnd(),.28+rnd()*.2,.31+rnd()*.26,0x70665a,rnd(),.26)
        }
        for(let i=0;i<30;i++){
          const x=.81+rnd()*.57,z=.84+rnd()*.75
          const h=.68+.45*rnd()
          sticks.bar(p(x,.16,z),p(x,h,z),.012+rnd()*.006,0x366a26)
        }
        for(let j=0;j<22;j++){
          const x=.927+.73*rnd(),z=.93+.82*rnd(),h=.774+.72*rnd()
          const u=x+.53*(rnd()-.37),v=z+.54*(rnd()-.33)
          sticks.bar(p(x,.135,z),p(u,h,v),.015,0x556637)
          for(let k=0;k<(mobile?9:14);k++){
            const t=.39+.61*rnd(),a=k*2.4,l=.11+rnd()*.14
            blade(x+t*(u-x),.135+(h-.135)*t,z+t*(v-z),a,l,.09-rnd()*.18,.046+rnd()*.05,.08,k%3?0x548943:0x386835,0x76a654)
          }
        }
        for(let j=0;j<51;j++){
          const x=.938+rnd()*1.638,z=.951+rnd()*1.62
          if(x+z>3.932||Math.max(x,z)>2.453)continue
          const height=(.48+.60*rnd())*(1.-.32*Math.max(.0,x+z-2.9))
          const hue=j%4?0x36383d:0x476036
          for(let k=0;k<(mobile?8:13);k++){
            const p=k*.073
            blade(x,.175,z,k*2.4+sx*j,.37-.26*p,height*(.35+p*.74),.054+rnd()*.076,.14+rnd()*.20,hue,j%4?0x63404a:0x728e51)
          }
        }
        for(let j=0;j<16;j++){
          const t=rnd(),x=.875+1.72*t,z=Math.min(4.23-x,2.97-.279*x,(2.97-x)/.279)-rnd()*.068
          const narrow=j%4===2
          for(let k=0;k<(mobile?11:17);k++){
            const a=k*2.4+j,w=narrow?.016:.057
            blade(x,.165,z,a,.12+.16*rnd(),.11+.455*rnd(),w,.123,narrow?0x994843:0x6b942e,narrow?0xcf907a:0xe6ef75)
          }
        }
      }
    }else{
      // 林縁の点群を10度ごとに集計。園路の開口は植えない。
      const rows=[6.5,6,6,5.9,6,6.2,6.4,6.6,6.5,6.4,5.9,5.9,5.9,6.5,6.5,0,5.8,5.9,6.1,6,6.2,0,0,0,6.8,6.4,6.6,0,0,5.9,5.7,5.7,6,6.3,6.1,6.4]
      for(let i=0;i<rows.length;i++){
        if(!rows[i])continue
        for(let j=0;j<(mobile?10:16);j++){
          const a=(i+rnd()-.5)*tau/36-yaw,d=rows[i]-.23+rnd()*.71
          const x=Math.cos(a)*d,z=Math.sin(a)*d
          const h=(.389+.841*rnd())*([11,14,20,25].includes(i)?.58:1.)
          for(let k=0;k<10;k++){
            const t=tau*rnd()
            blade(x,.002,z,t,.19+.31*rnd(),h*(.35+.65*rnd()),.012+.031*rnd(),h*.31,k%3?0x587231:0x38581f,0x678143,3)
          }
        }
      }
    }
    const shape=new T.BufferGeometry()
    shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    shape.setIndex(idx)
    buildVenueNormals(shape)
    const mesh=new T.Mesh(shape,leaves)
    mesh.name=inner?'植栽の四区画':'円形広場の林縁'
    parent.add(mesh)
    return mesh
  }
  const soilMat=light.material(5,null,[.207,.167,.134])
  const cross=new T.Shape([[.68,.68],[.68,2.92],[1.825,2.58],[2.58,1.825],[2.92,.68]].map(([x,z])=>new T.Vector2(x,-z)))
  const soil=new T.ShapeGeometry(cross).rotateX(-Math.PI/2)
  for(let j=0;j<4;j++){
    const base=new T.Mesh(soil,soilMat)
    base.position.y=.155;base.rotation.y=j*tau/4
    group.add(base)
  }
  shrub(group,true)
  const outside=shrub(scene,false)
  outside.position.copy(origin);outside.rotation.y=-yaw
  sticks.add();rocks.add()
}
