// 大屋根リング地上の排水帯。側溝は幅95mm、5列の開口と約100mmピッチの横桟。
// 会期の RL-in06、RL-in09、RL-out13、利用者写真、06OC95991Cと06OC95993Bを参照。
import * as T from './lib/three.module.min.js'
import {runs,sumps} from './ring-drain-points.js'
import {underRoof} from './ext-common-q-ground-lid.js'

const half=.0475,pitch=.1
const dark=[.604,.706,.865],metal=[.992,1.065,1.191],edge=[.738,.875,1.006]
const ink=rgb=>new T.Color().setRGB(...rgb)

export function ringDrains(scene,light){
  const group=new T.Group()
  group.name='大屋根リング・柱際の側溝と集水部'
  const xyz=[],rgb=[],uv=[],index=[],cells=new Map()
  function insert(row){
    const key=Math.floor(row.x/12)*1000+Math.floor(row.z/12)
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(row)
  }
  // 描かれる床は測量の面で、0mより最大で約14mm高い。溝が床に埋もれない高さを、3Dの画面で上げ比べて決めた。
  // 北側だけを上げていた間は、方位311〜314度でも埋もれていたので、一周同じ高さにする。
  const base=()=>.0205
  function floor(x,z,tx,tz,nx,nz,l,w,c,type){
    const y=base(x,z)
    const i=xyz.length/3
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      xyz.push(x+tx*l*u*.5+nx*w*v*.5,y,z+tz*l*u*.5+nz*w*v*.5)
      uv.push(type,(v+1)*.5)
      rgb.push(...c)
    }
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(const points of runs){
    let at=0
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      const x=(a[0]+b[0])*.0005,z=(a[1]+b[1])*.0005
      const dx=(b[0]-a[0])*.001,dz=(b[1]-a[1])*.001
      const l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l
      floor(x,z,tx,tz,tz,-tx,l+.003,2*half,dark,0)
      insert({x,z,tx,tz,l,w:2*half,at})
      at+=l
    }
  }
  for(const [X,Z,theta,L,W,outer,count] of sumps){
    const x=X*.001,z=Z*.001,tx=-Math.sin(theta),tz=Math.cos(theta)
    const l=L*.001,w=W*.001
    floor(x,z,tx,tz,tz,-tx,l,w,[.567,.672,.817],1)
    insert({x,z,tx,tz,l,w,bars:count||(outer?5:8)})
  }
  const landscape=new T.BufferGeometry()
  landscape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  landscape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  landscape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  landscape.setIndex(index)
  landscape.computeVertexNormals()
  const finish=light.material(5,null,[1,1,1],true)
  // 遠方は開口と桟の平均色へ移行し、細い桟の明滅を抑える。
  finish.fragmentShader=finish.fragmentShader.replace('vec3 base=tint*col;',`
    vec3 base=tint*col;
    vec3 fill=mix(vec3(.741,.845,.964),vec3(.649,.743,.871),U.x);
    base=mix(base,fill,smoothstep(3.2,5.3,dist));`)
  finish.polygonOffset=true
  finish.polygonOffsetUnits=-1
  // 床と一緒の平らな面として扱う。奥行きを書くと、接地の影（post.js）が縁の段差を拾い、離れた溝が暗い線になる。床の後に描く。
  finish.depthWrite=false
  const strip=new T.Mesh(landscape,finish)
  strip.name='排水帯の底面'
  strip.renderOrder=1
  group.add(strip)

  // 視線の近くにだけ縦桟、横桟、外枠の立体を加える。歩行用地形を変更しない。
  const detail=light.material(5,null,[1,1,1])
  // 露出した金属の反射は直射下と柱の陰で異なる。会期の路面との明度比を参照。
  for(const m of [finish,detail]){
    underRoof(m)
    m.fragmentShader=m.fragmentShader.replace('float direct=vis*',`
      float sunlit=smoothstep(.13,.77,vis*lambert);
      float sheen=texture2D(grain,P.xz*4.7).r;
      // 亜鉛めっきの青みは、広い溝蓋（light.js の marketWidth）で協会の実写と来場者の写真の両方から決めた比にそろえる。明るさは元のまま。
      base=dot(base,vec3(.2126,.7152,.0722))*vec3(.956,1.009,1.042);
      base*=mix(mix(vec3(.91,.837,.815),vec3(1.069,1.088,1.161),sunlit),vec3(1.),after);
      base*=.920+.155*sheen;
      float direct=vis*`)
  }
  const limit=1024
  const rails=new T.InstancedMesh(new T.BoxGeometry(),detail,limit)
  rails.name='側溝の縦桟・横桟と集水部の外枠'
  rails.instanceMatrix.setUsage(T.DynamicDrawUsage)
  rails.frustumCulled=false
  rails.count=0
  group.add(rails)
  scene.add(group)
  const matrix=new T.Matrix4(),iron=ink(metal),rim=ink(edge),shade=ink([.372,.416,.492])
  let n=0,lastX=Infinity,lastZ=Infinity
  function bars({x,z,tx,tz,l,w,at,bars}){
    const y=base(x,z)
    function put(u,v,a,b,h,c){
      // 箱の長辺は接線方向、中心の下面は底面と接する。
      matrix.set(tx*a,0,-tz*b,x+tx*u+tz*v, 0,h,0,y+h*.5,
        tz*a,0,tx*b,z+tz*u-tx*v, 0,0,0,1)
      rails.setMatrixAt(n,matrix)
      rails.setColorAt(n++,c)
    }
    if(!bars){
      for(const s of [-1,1])put(0,s*.0425,l+.0025,.01,.0021,rim)
      for(const v of [-.0225,-.0075,.0075,.0225])put(0,v,l+.0025,.0041,.0024,iron)
      for(let t=(Math.ceil(at/pitch)*pitch-at);t<l;t+=pitch){
        put(t-l*.5,0,.0056,.075,.00195,iron)
      }
    }else{
      for(const s of [-1,1]){
        put(s*(l-.014)*.5,0,.014,w,.0024,shade)
        put(0,s*(w-.014)*.5,l-.028,.014,.0024,shade)
      }
      // 内側は周方向、外側は約100mmごとに径方向への太い桟が観測される。
      for(let j=0;j<bars;j++){
        const f=(j+.5)/bars-.5
        if(bars===5)put(f*(l-.028),0,.011,w-.028,.0024,iron)
        else put(0,f*(w-.028),l-.028,.011,.0024,iron)
      }
    }
  }
  return p=>{
    group.visible=p.y<59&&Math.abs(Math.hypot(p.x,p.z)-322.6)<108
    if(!group.visible)return
    rails.visible=p.y<5.3&&rails.count>0
    if(p.y>=5.3||(p.x-lastX)**2+(p.z-lastZ)**2<.36)return
    lastX=p.x
    lastZ=p.z
    n=0
    const i=Math.floor(p.x/12),j=Math.floor(p.z/12)
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const entries=cells.get(a*1000+b)
      if(entries)for(const row of entries){
        if((row.x-p.x)**2+(row.z-p.z)**2<7.3**2)bars(row)
      }
    }
    rails.visible=n>0
    rails.count=n
    rails.instanceMatrix.needsUpdate=true
    if(rails.instanceColor)rails.instanceColor.needsUpdate=true
  }
}
