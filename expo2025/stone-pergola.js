// 休憩所2「石のパーゴラ」。点群で取り出せた柱、曲梁、主な吊り列と切石。
// 外構の樹木判定でコンクリート柱そのものに立った幹は座標を指定して除く。
import * as T from './lib/three.module.min.js'
import {posts,beams,rows,collisions} from './measured-stone.js'
import {contacts} from './contacts.js'
const c=Math.cos(.574),s=Math.sin(.574)
export function pergolaTree(x,z){
  if(x< -247||x> -197||z< -314||z> -265)return false
  return collisions.some(([a,b])=>x===a&&z===b)
}
const meters=v=>new T.Vector3(...v).multiplyScalar(.001)
// 同一バッファを直接参照し、文字列や頂点の複製を残さない。
function sections(buffer){
  const dv=new DataView(buffer)
  if(dv.getUint32(0)!==0x53544e31)throw Error('石のパーゴラの形式')
  let at=24
  const arrays=[Uint16Array,Uint16Array,Uint16Array,Uint16Array,Int8Array].map((Type,i)=>{
    const n=dv.getUint32(4+4*i,true)
    const a=new Type(buffer,at,n/Type.BYTES_PER_ELEMENT)
    at+=n
    return a
  })
  if(at!==buffer.byteLength)throw Error('石のパーゴラの長さ')
  return arrays
}
function sweep(paths,section,mat,name,target){
  const verts=[],faces=[]
  for(const [radius,coords] of paths){
    const p=coords.map(meters)
    let n=new T.Vector3(0,1,0)
    for(let i=0;i<p.length;i++){
      const along=p[Math.min(i+1,p.length-1)].clone().sub(p[Math.max(0,i-1)]).normalize()
      n.addScaledVector(along,-n.dot(along)).normalize()
      const b=new T.Vector3().crossVectors(along,n)
      const offset=verts.length/3
      for(let k=0;k<section;k++){
        const a=k/section*Math.PI*2
        const v=p[i].clone().addScaledVector(n,Math.cos(a)*radius*.001).addScaledVector(b,Math.sin(a)*radius*.001)
        verts.push(v.x,v.y,v.z)
        if(i){
          const x=offset+k,y=offset+(k+1)%section
          faces.push(x-section,y-section,y,y,x,x-section)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setIndex(faces);g.computeVertexNormals()
  const mesh=new T.Mesh(g,mat)
  mesh.name=name
  target.add(mesh)
  return mesh
}
// 石の下にある網の測量面。格子は写真上で見える石幅に対する概略の密度。
function guard(g,samples){
  const verts=[],indices=[]
  for(let a=0;a<3;a++){
    const at=(i,j)=>3*(a*47*41+i*41+j)
    for(let t=0;t<2;t++)for(let i=0;i<(t?40:46)*5+1;i++){
      const n=Math.floor(i/5),v=i/5-n
      for(let j=0;j<(t?47:41);j++){
        const k=t?at(j,n):at(n,j)
        for(let d=0;d<3;d++){
          const b=samples[k+d]
          verts.push((v?b*(1-v)+samples[k+d+(t?3:123)]*v:b)*.001)
        }
        const id=verts.length/3-1
        if(j)indices.push(id-1,id)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setIndex(indices)
  const m=new T.LineSegments(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying float range;
      void main(){vec4 w=modelMatrix*vec4(position,1.);range=distance(cameraPosition,w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying float range;
      void main(){gl_FragColor=vec4(.15,.16,.16,.19*(1.-smoothstep(2.,10.,range)));}`
  }))
  m.name='石の下の網'
  g.add(m)
  return m
}
function climbing(g,light,centers,axes){
  const verts=[],indices=[]
  for(let k=0;k<centers.length;k+=3){
    const i=verts.length/3
    for(const [a,b] of [[-1,0],[0,-1],[1,0],[0,1]]){
      for(let j=0;j<3;j++)verts.push(.001*(centers[k+j]+a*axes[2*k+j]+b*axes[2*k+j+3]))
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,light.material(5,null,[.345,.476,.215]))
  m.name='蔓の緑の測点'
  g.add(m)
  return m
}
function uprights(g,light,ground){
  const geo=new T.CylinderGeometry(1,1,1,42)
  const foot=contacts(g)
  for(const j of [0,1]){
    const mat=light.material(j?9:5,null,j?[.8,.814,.801]:[.63,.605,.57])
    const parts=new T.InstancedMesh(geo,mat,posts.length)
    parts.name=j?'柱頭':'円柱'
    for(const [k,[x,z,r,elbow,cap,collar]] of posts.entries()){
      const radius=(j?collar:r)*.001
      let low=0
      for(let t=0;t<48;t++){
        const a=x*.001+radius*Math.cos(t*Math.PI/24),b=z*.001+radius*Math.sin(t*Math.PI/24)
        low=Math.min(low,ground(-238+c*a-s*b,-322+s*a+c*b))
      }
      const h=(j?cap-elbow:elbow)*.001-(j?0:low)
      const m=new T.Matrix4().makeScale(radius,h,radius)
      m.setPosition(.001*x,h/2+(j?elbow*.001:low),.001*z)
      parts.setMatrixAt(k,m)
      if(!j)foot(x*.001,z*.001,radius*1.36,radius*1.36,.49,0,.003,radius*.87)
    }
    g.add(parts)
  }
  foot.add()
}
export function stonePergola(scene,light,ground,buffer){
  const [positions,faces,meshPoints,growth,growthExtent]=sections(buffer)
  const g=new T.Group()
  g.name='休憩所2・石のパーゴラ'
  g.position.set(-238,0,-322)
  g.rotation.y=-.574
  scene.add(g)
  uprights(g,light,ground)
  const cover=guard(g,meshPoints)
  const vines=climbing(g,light,growth,growthExtent)
  sweep(beams,18,light.material(9,null,[.817,.824,.8]),'曲梁',g)
  const cable=sweep(rows.map(a=>[10,a]),6,light.material(9,null,[.306,.312,.322]),'吊り列',g)
  const geo=new T.BufferGeometry()
  const p=Float32Array.from(positions,n=>n*.001)
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setIndex(new T.BufferAttribute(faces,1))
  geo.computeVertexNormals()
  const rock=light.material(5,null,[.787,.766,.724])
  rock.fragmentShader=rock.fragmentShader.replace('base*=.89+tile*.237;',`
    vec2 q=vec2(P.x+.68*P.y,P.z+.53*P.y);
    float stoneDust=texture2D(grain,q*1.18).r;
    float fineDust=texture2D(grain,q*2.47).r;
    float chip=texture2D(grain,q*.42).r;
    float variation=texture2D(grain,q*.11).r;
    base*=.32+.89*stoneDust+.38*fineDust+.22*chip;
    base*=mix(vec3(.83,.85,.89),vec3(1.13,1.071,.984),smoothstep(.22,.76,variation));
    vec3 sr=texture2D(stoneNormal,q*.81).xyz*2.-1.;
    n=normalize(n+sr.xzy*.22*vec3(1.,.08,1.));
    gloss=.056;`)
  const stones=new T.Mesh(geo,rock)
  stones.name='吊り石の実測外形'
  g.add(stones)
  function block(x,z){
    if(x< -246||x> -197||z< -314||z> -265)return false
    const i=(x+238)*c+(z+322)*s,j=-(x+238)*s+(z+322)*c
    for(const [u,v,r] of posts){
      if((i-u*.001)**2+(j-v*.001)**2<(r*.001+.19)**2)return true
    }
    return false
  }
  return {block,update(p){
    const d=Math.hypot(p.x+224,p.z+289,p.y*.72)
    g.visible=d<360
    cable.visible=d<167
    cover.visible=d<52
    vines.visible=d<88
  }}
}
