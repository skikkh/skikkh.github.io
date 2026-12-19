import {buildVenueNormals} from './normal-fast.js'
// 案内・トイレ用の形状を材質ごとにまとめる。座標は会場内の m。
import * as T from './lib/three.module.min.js'
const C=new T.Color()
const toColor=v=>C.setHex(v).convertLinearToSRGB()
export function workbench(scene,light,name,X,Z,radius,ground){
  const g=new T.Group()
  g.name=name;g.position.set(X,0,Z)
  const sets=new Map(),spans=[]
  const local=(x,z)=>[x-X,z-Z]
  function mesh(geo,kind,color){
    let layer=sets.get(kind)
    if(!layer){layer={p:[],col:[],uv:[],faces:[]};sets.set(kind,layer)}
    const offset=layer.p.length/3
    const p=geo.getAttribute('position'),uv=geo.getAttribute('uv')
    const col=toColor(color)
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
      layer.p.push(x-X,y,z-Z)
      layer.col.push(col.r,col.g,col.b)
      // UVの8以上は会場シェーダーの材質識別用に予約。
      layer.uv.push(geo.isExtrudeGeometry||geo.type==='ExtrudeGeometry'?0:(uv?.getX(j)||0),uv?.getY(j)||0)
    }
    if(geo.index)for(const v of geo.index.array)layer.faces.push(v+offset)
    else for(let j=0;j<p.count;j++)layer.faces.push(j+offset)
    geo.dispose()
  }
  function collide(a,b,depth){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
    if(len<1e-6)return
    spans.push([a[0],a[1],dx/len,dz/len,len,depth/2])
  }
  function block(x,z){
    if(Math.abs(x-X)>radius||Math.abs(z-Z)>radius)return false
    for(const [ax,az,u,v,w,r] of spans){
      const a=x-ax,b=z-az
      const along=a*u+b*v
      const normal=Math.max(0,Math.abs(b*u-a*v)-r)
      const delta=Math.max(-along,0,along-w)
      if(normal*normal+delta*delta<.027225)return true
    }
    return false
  }
  function box(x,y,z,w,h,d,angle,color,kind='普通'){
    if(!(Math.min(w,h,d)>0))throw Error(name+' 寸法')
    const geo=new T.BoxGeometry(w,h,d)
    geo.rotateY(-angle).translate(x,y,z)
    mesh(geo,kind,color)
  }
  function strip(a,b,y1,y2,w,color,kind='普通',stop=false){
    const [x,z]=a,[u,v]=b
    const angle=Math.atan2(v-z,u-x)
    if(y1===null)y1=Math.min(ground(x,z),ground(u,v),ground((x+u)*.5,(z+v)*.5),0)
    box((x+u)/2,(y1+y2)/2,(z+v)/2,Math.hypot(x-u,z-v),y2-y1,w,angle,color,kind)
    if(stop)collide(a,b,w)
  }
  function pipe(a,b,r,color,kind='普通',n=10){
    const u=new T.Vector3(...a),v=new T.Vector3(...b)
    const geo=new T.CylinderGeometry(r,r,u.distanceTo(v),n)
    const p=u.clone().lerp(v,.5)
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())).translate(p.x,p.y,p.z)
    mesh(geo,kind,color)
  }
  function surface(points,faces,color,kind='普通'){
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
    geom.setIndex(faces)
    mesh(geom,kind,color)
  }
  function slab(loop,low,high,color,kind='普通'){
    const arr=loop.map(([x,z])=>new T.Vector2(x,-z))
    const geo=new T.ExtrudeGeometry(new T.Shape(arr),{depth:high-low,bevelEnabled:false})
    geo.rotateX(-Math.PI/2).translate(0,low,0)
    mesh(geo,kind,color)
  }
  function end(){
    for(const [kind,layer]of sets){
      const geom=new T.BufferGeometry()
      geom.setAttribute('position',new T.Float32BufferAttribute(layer.p,3))
      geom.setAttribute('color',new T.Float32BufferAttribute(layer.col,3))
      geom.setAttribute('uv',new T.Float32BufferAttribute(layer.uv,2))
      geom.setIndex(layer.faces);buildVenueNormals(geom)
      const metal=kind==='鋼板'
      const mat=light.material(metal?9:5,null,[1,1,1],true)
      if(metal)mat.fragmentShader=mat.fragmentShader.replace('gloss=.168;',`
        vec3 steelView=reflect(-view,n);
        vec3 skyTone=atmosphere(steelView);
        float steelHorizon=smoothstep(-.23,.19,steelView.y);
        float brush=texture2D(grain,vec2(P.x*.25+P.z*.31,P.y*1.81)).r;
        base=mix(base*.845,vec3(.444,.421,.37)+.39*skyTone,.17+.55*steelHorizon);
        base*=.956+.112*brush;
        gloss=.371;`)
      if(kind==='石')mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',`
        float sp=texture2D(grain,vec2(P.x+P.z*.37,P.y+P.z*.21)*1.15).r;
        base*=.47+.73*sp+.41*sampleGrit.r;
        gloss=.045;`)
      const obj=new T.Mesh(geom,mat)
      obj.name=kind
      g.add(obj)
    }
    g.userData.walls=spans
    scene.add(g)
    return {block,update(p){g.visible=Math.hypot(p.x-X,p.z-Z,p.y)<radius+178},group:g}
  }
  return {mesh,strip,box,pipe,slab,collide,surface,end}
}
