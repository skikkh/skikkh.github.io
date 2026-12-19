import * as T from './lib/three.module.min.js'
import {substitute,truss} from './jelly-frame.js'
import {air,shade,vert,varying} from './light.js'
import {drop,split,xyz,tri,edge} from './jelly-surface.js'

const V=(x,y,z)=>new T.Vector3(x,y,z)
const W=0xf1f2f1, ivory=0xe6e4de, stone=0xe5ddd2, steel=0xb5b4b0
const side=0xd4cfc7, dark=0x29292e, flat=0x464346
function words(data){
  const raw=atob(data),v=new Uint16Array(raw.length/2)
  for(let i=0;i<v.length;i++)v[i]=raw.charCodeAt(i*2)+raw.charCodeAt(i*2+1)*256
  return v
}

// 53の詳細外皮のうち、西側の二つの通路だけを分割。切断点で既存のUV、外壁区分を保つ。
function splitPaving(mesh,parts){
  const g=mesh.geometry,i=g.index.array
  if(i.length!==13703*3||g.attributes.position.count!==14532)throw Error('クラゲ館の測量基準が変わりました')
  const removed=new Set([...words(drop),...words(substitute)]),rem=words(split),count=rem.length/7
  parts.windows(g,removed)
  const n=g.attributes.position.count,m=n+count*3
  const index=new Uint16Array(i.length+3*(count-removed.size))
  let at=0
  for(let j=0;j<i.length;j+=3)if(!removed.has(j/3)){
    index[at++]=i[j];index[at++]=i[j+1];index[at++]=i[j+2]
  }
  for(let j=n;j<m;j++)index[at++]=j
  for(const [key,b]of Object.entries(g.attributes)){
    const s=b.itemSize,a=b.array,values=new a.constructor(m*s)
    values.set(a)
    let out=n*s
    for(let j=0;j<rem.length;j+=7){
      const it=rem[j]*3,p=i[it]*s,q=i[it+1]*s,r=i[it+2]*s
      for(let v=1;v<=5;v+=2){
        const t=rem[j+v]/65534,u=rem[j+v+1]/65534
        for(let k=0;k<s;k++){
          const start=a[p+k]
          values[out++]=key==='venue'||key==='onShell'?start:start+(a[q+k]-start)*t+(a[r+k]-start)*u
        }
      }
    }
    g.setAttribute(key,new T.BufferAttribute(values,s,b.normalized))
  }
  g.setIndex(new T.BufferAttribute(index,1))
  for(const [i,x,y,z]of [[4745,-5.18426,0.193,87.54346],[4747,-5.37821,0.051,87.4948],[4748,-5.53296,0.126,87.49185],[4749,-5.54502,0.079,87.38569],[4750,-5.65858,0.126,87.33555],[4751,-5.60934,0.053,87.19547],[4752,-5.23752,0.041,86.29748],[4753,-5.3561,0.049,86.13675],[4754,-5.23953,0.037,86.49654],[4755,-5.51286,0.043,86.01289],[4756,-5.40433,0.04,86.86223],[4757,-5.541,0.043,87.00673],[4761,-5.88167,0.046,85.85954],[4762,-6.07763,0.047,85.8212],[4763,-6.27761,0.054,85.81088],[4770,-6.47557,0.054,85.84037],[4771,-6.66048,0.059,85.91705],[4772,-6.9308,0.061,86.40217],[4773,-6.82328,0.058,86.03354],[4774,-6.9298,0.055,86.20163],[4775,-6.79413,0.037,86.77818],[4776,-6.83433,0.039,86.97429],[4777,-6.96497,0.058,87.12617],[4789,-7.00617,0.089,87.32228],[4792,-7.08556,0.102,87.50513],[4794,-7.28252,0.07,87.54051],[4795,-7.4825,0.09,87.54199],[4800,-7.58802,0.079,87.51397],[4801,-7.77,0.114,87.473],[4802,-7.873,0.108,87.447],[4805,-7.67042,0.075,87.47269],[4806,-7.92868,0.078,87.39896],[4807,-8.01008,0.083,87.48448],[4809,-8.10555,0.095,87.65995],[4822,-8.17991,0.071,87.84574],[4825,-8.2382,0.067,88.03743],[4830,-8.26734,0.067,88.23502],[4832,-8.26131,0.113,89.23476],[4834,-8.30854,0.088,89.4294],[4835,-8.30151,0.075,89.62846],[4837,-8.22312,0.084,90.02069],[4839,-8.17891,0.134,90.41881],[6927,-5.33821,-0.02574,87.4028],[6928,-8.32031,-0.02574,89.22776],[6929,-7.19556,-0.02574,87.36513],[6937,-8.32512,-0.02574,90.03669],[6938,-7.10117,-0.02574,87.29228],[6939,-6.89533,-0.02574,86.94429],[6940,-5.43134,-0.02574,87.19747],[6973,-5.83967,-0.02574,85.70154],[6974,-5.391,-0.02574,87.09973],[6975,-6.97213,-0.02574,86.79118],[6988,-8.20691,-0.02574,90.41881],[6989,-5.17726,-0.02574,87.50646],[6994,-8.37351,-0.02574,89.63646],[7016,-7.29652,-0.02574,87.38851],[7017,-8.30634,-0.02574,88.23202],[7018,-8.36354,-0.02574,89.4234],[7036,-5.46002,-0.02574,87.32069],[7043,-8.2762,-0.02574,88.02843],[7044,-7.4615,-0.02574,87.37799],[7052,-5.62774,-0.02574,85.76895],[7053,-5.29333,-0.02574,86.93623],[7057,-8.25191,-0.02574,87.82074],[7058,-7.52072,-0.02574,87.35896],[7065,-7.04497,-0.02574,87.08717],[7066,-7.61809,-0.02574,87.39658],[7067,-8.19183,-0.02574,87.62082],[7075,-7.1058,-0.02574,86.43217],[7076,-6.74548,-0.02574,85.76505],[7077,-7.77285,-0.02574,87.4122],[7078,-8.09181,-0.02574,87.44601],[7079,-5.41686,-0.02574,85.86289],[7080,-5.06553,-0.02574,86.53454],[7100,-7.9808,-0.02574,87.31176],[7101,-7.86025,-0.02574,87.36878],[7102,-5.2281,-0.02574,86.01275],[7103,-5.11652,-0.02574,86.25848],[7106,-7.1008,-0.02574,86.15163],[7107,-6.95128,-0.02574,85.91254],[7125,-6.52357,-0.02574,85.66837],[7130,-6.28461,-0.02574,85.67088],[7133,-6.05763,-0.02574,85.6622],[7377,-8.20691,-0.02574,90.41881],[7380,-8.17891,0.134,90.41881],[7381,-8.32512,-0.02574,90.03669],[7382,-8.22312,0.084,90.02069],[7383,-8.37351,-0.02574,89.63646],[7384,-8.30151,0.075,89.62846],[7385,-8.36354,-0.02574,89.4234],[7386,-8.30854,0.088,89.4294],[7387,-8.32031,-0.02574,89.22776],[7388,-8.26131,0.113,89.23476],[7389,-8.30634,-0.02574,88.23202],[7390,-8.26734,0.067,88.23502],[7391,-8.2762,-0.02574,88.02843],[7392,-8.2382,0.067,88.03743],[7393,-8.25191,-0.02574,87.82074],[7394,-8.17991,0.071,87.84574],[7395,-8.19183,-0.02574,87.62082],[7396,-8.25191,-0.02574,87.82074],[7397,-8.09181,-0.02574,87.44601],[7398,-7.9808,-0.02574,87.31176],[7399,-7.86025,-0.02574,87.36878],[7400,-7.77285,-0.02574,87.4122],[7401,-7.61809,-0.02574,87.39658],[7402,-7.77285,-0.02574,87.4122],[7403,-7.77,0.114,87.473],[7404,-7.67042,0.075,87.47269],[7405,-7.52072,-0.02574,87.35896],[7406,-7.61809,-0.02574,87.39658],[7407,-7.67042,0.075,87.47269],[7408,-7.58802,0.079,87.51397],[7409,-7.4615,-0.02574,87.37799],[7410,-7.52072,-0.02574,87.35896],[7411,-7.29652,-0.02574,87.38851],[7412,-7.19556,-0.02574,87.36513],[7413,-7.10117,-0.02574,87.29228],[7414,-7.04497,-0.02574,87.08717],[7415,-7.10117,-0.02574,87.29228],[7416,-7.00617,0.089,87.32228],[7417,-6.96497,0.058,87.12617],[7418,-6.89533,-0.02574,86.94429],[7419,-7.04497,-0.02574,87.08717],[7420,-6.97213,-0.02574,86.79118],[7421,-6.89533,-0.02574,86.94429],[7422,-6.83433,0.039,86.97429],[7423,-6.79413,0.037,86.77818],[7424,-7.1058,-0.02574,86.43217],[7425,-6.9308,0.061,86.40217],[7426,-7.1008,-0.02574,86.15163],[7427,-6.9298,0.055,86.20163],[7428,-6.95128,-0.02574,85.91254],[7429,-7.1008,-0.02574,86.15163],[7430,-6.74548,-0.02574,85.76505],[7431,-6.52357,-0.02574,85.66837],[7432,-6.74548,-0.02574,85.76505],[7433,-6.28461,-0.02574,85.67088],[7434,-6.05763,-0.02574,85.6622],[7435,-5.83967,-0.02574,85.70154],[7436,-5.69174,0.046,85.92295],[7437,-5.62774,-0.02574,85.76895],[7438,-5.41686,-0.02574,85.86289],[7439,-5.62774,-0.02574,85.76895],[7440,-5.69174,0.046,85.92295],[7441,-5.51286,0.043,86.01289],[7442,-5.2281,-0.02574,86.01275],[7443,-5.41686,-0.02574,85.86289],[7444,-5.51286,0.043,86.01289],[7445,-5.3561,0.049,86.13675],[7446,-5.11652,-0.02574,86.25848],[7447,-5.23752,0.041,86.29748],[7448,-5.06553,-0.02574,86.53454],[7449,-5.23953,0.037,86.49654],[7450,-5.29333,-0.02574,86.93623],[7451,-5.40433,0.04,86.86223],[7452,-5.391,-0.02574,87.09973],[7453,-5.541,0.043,87.00673],[7454,-5.43134,-0.02574,87.19747],[7455,-5.60934,0.053,87.19547],[7456,-5.46002,-0.02574,87.32069],[7457,-5.54502,0.079,87.38569],[7458,-5.33821,-0.02574,87.4028],[7459,-5.37821,0.051,87.4948],[7460,-5.17726,-0.02574,87.50646],[7461,-5.33821,-0.02574,87.4028]])g.attributes.position.setXYZ(i,x,y,z)
}

function sections(){
  const v=words(xyz),a=words(tri),s=words(edge)
  const points=[]
  for(let i=0;i<v.length;i+=3)points.push(V((v[i]-30000)*.001,(v[i+1]-500)*.001,(v[i+2]+80000)*.001))
  const tile=[]
  for(let j=0;j<a.length;j+=4){
    const p=points[a[j]],q=points[a[j+1]],r=points[a[j+2]]
    const det=(q.x-p.x)*(r.z-p.z)-(r.x-p.x)*(q.z-p.z)
    if(Math.abs(det)<1e-8)continue
    const tol=.00094/Math.abs(det)
    tile.push({p,q,r,alertU:tol*Math.hypot(r.x-p.x,r.z-p.z),alertV:tol*Math.hypot(q.x-p.x,q.z-p.z),alertW:tol*Math.hypot(r.x-q.x,r.z-q.z),step:a[j+3],inv:1/det,x0:Math.min(p.x,q.x,r.x)-.001,
      x1:Math.max(p.x,q.x,r.x)+.001,z0:Math.min(p.z,q.z,r.z)-.001,z1:Math.max(p.z,q.z,r.z)+.001})
  }
  function level(x,z){
    if(x< -18.99||x>4.12||z<85.9||z>127.66)return
    for(const k of tile){
      if(x<k.x0||x>k.x1||z<k.z0||z>k.z1)continue
      const {p,q,r,inv}=k,dx=x-p.x,dz=z-p.z
      const u=(dx*(r.z-p.z)-dz*(r.x-p.x))*inv
      if(u< -k.alertU)continue
      const v=((q.x-p.x)*dz-(q.z-p.z)*dx)*inv
      if(v>= -k.alertV&&u+v<=1+k.alertW)return p.y+u*(q.y-p.y)+v*(r.y-p.y)
    }
  }
  return {points,tile,s,level}
}
function fabric(light){
  // 近景だけに使う材質。白い曲管全体は発光させず、下地の色と周囲から受ける光を分ける。
  return new T.ShaderMaterial({uniforms:{...light.uniforms},vertexColors:true,side:T.DoubleSide,vertexShader:vert,
    fragmentShader:varying+air+shade+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 N=normalize(toolNormal);
      vec3 view=normalize(cameraPosition-P);
      if(dot(view,N)<0.)N=-N;
      float direct=lightAt(P,N)*max(0.,dot(N,sun));
      float sky=smoothstep(-.68,1.,N.y);
      float sideShade=.55+.25*sky;
      float rough=.5+.5*sin(dot(P,vec3(.715,1.247,-.382))*11.);
      float glint=pow(max(0.,dot(N,normalize(view+sun))),26.);
      vec3 base=col;
      if(U.x>.5&&U.x<1.5){
        float close=1.-smoothstep(2.5,8.,distance(P,cameraPosition));
        float grain=fract(sin(dot(floor(P.xz*177.),vec2(9.74,5.59)))*1573.7);
        base*=.991+.013*rough+close*(.04*grain-.02);
        // 227-3の通り口。06OC95981Dで2本の暗線を分け、撮影時の影と断定できない濃淡だけを残す。
        if(P.x> -6.9&&P.x< -1.7&&P.z>85.8&&P.z<92.9&&P.y<.52&&N.y>.94){
          vec2 loc=P.xz-vec2(-3.108,86.57);
          vec2 j=vec2(dot(loc,vec2(-.244897,.969549)),dot(loc,vec2(-.245708,.969344)));
          vec2 px=clamp(fwidth(j),vec2(.001),vec2(.55));
          vec2 rim=vec2(.030,.0175)-abs(j-vec2(.925655,1.264084));
          vec2 mask=clamp(rim/px+.5,0.,1.)-clamp((rim-vec2(.060,.035))/px+.5,0.,1.);
          float slope=dot(loc,vec2(-.45009,.89298));
          base*=mix(vec3(.856,.827,.849),vec3(1.),smoothstep(3.25,5.55,slope));
          base*=1.-dot(mask,vec2(.113,.102));
        }
      }
      vec3 day=base*(vec3(.94,.97,1.)*sideShade+vec3(.477,.422,.355)*direct)
        +vec3(1.,.96,.9)*glint*direct*.165;
      vec3 dim=base*vec3(.111,.13,.178)*(.65+sky*.65);
      float warm=exp(-.125*dot(P.xz-vec2(-5.6,89.9),P.xz-vec2(-5.6,89.9)));
      float spill=smoothstep(-14.,-5.,P.x);
      dim+=vec3(.99,.53,.239)*base*(.37*warm+.185*spill*smoothstep(1.,4.,P.y));
      if(U.x<-.5)dim+=base*vec3(.67,.55,.29)*(.78+.34*sky);
      if(U.x>1.5&&U.x<2.5)dim+=base*vec3(.71,.327,.105)*.87;
      if(U.x>2.5&&U.x<3.5){
        day*=.67;
        dim+=base*vec3(.69,.338,.132)*(.85+.13*sky);
      }
      if(U.x>3.5){
        float under=smoothstep(4.1,5.,P.y);
        float glow=smoothstep(-11.,2.,P.x)*(.54+.46*smoothstep(4.,8.,P.y));
        day=base*(vec3(.459,.441,.425)+vec3(.358,.368,.37)*sky+vec3(.33,.294,.224)*direct)
          +vec3(.162,.148,.139)*direct*glint;
        dim=base*(vec3(.13,.164,.216)+vec3(1.,.481,.184)*glow*(.28+.37*under));
      }
      gl_FragColor=vec4(haze(mix(day,dim,max(night,after)),P),1.);
    }`})
}

function loom(){
  const pos=[],norm=[],idx=[],rgb=[],mode=[]
  const d=V(0,0,0),e=V(0,0,0)
  function point(v,n,m,k=0){
    pos.push(v.x,v.y,v.z)
    norm.push(Math.round(n.x*127),Math.round(n.y*127),Math.round(n.z*127))
    rgb.push((m>>16)&255,(m>>8)&255,m&255)
    mode.push(k,0)
  }
  function face(a,b,c,color,k=0,t=null){
    const n=d.subVectors(b,a).cross(e.subVectors(c,a))
    if(n.lengthSq()<1e-16)return
    n.normalize()
    const j=pos.length/3
    point(a,n,color,k);point(b,n,color,k);point(c,n,color,k)
    idx.push(j,j+1,j+2)
    if(t){point(t,n,color,k);idx.push(j,j+2,j+3)}
  }
  const quad=(a,b,c,t,m,k)=>face(a,b,c,m,k,t)
  function beam(a,b,w,m,h=w,k=0){
    const t=b.clone().sub(a).normalize()
    const side=V(0,1,0).cross(t)
    if(side.lengthSq()<1e-5)side.set(1,0,0)
    side.normalize().multiplyScalar(w*.5)
    const up=t.clone().cross(side).normalize().multiplyScalar(h*.5)
    const corners=p=>[p.clone().sub(side).sub(up),p.clone().add(side).sub(up),
      p.clone().add(side).add(up),p.clone().sub(side).add(up)]
    const u=corners(a),v=corners(b)
    for(let j=0;j<4;j++){const r=(j+1)%4;quad(u[j],u[r],v[r],v[j],m,k)}
    quad(u[3],u[2],u[1],u[0],m,k);quad(v[0],v[1],v[2],v[3],m,k)
  }
  function tube(path,r,color,n=7,k=0,radii,seat){
    const ring=pos.length/3,axis=V(0,0,0),x=V(0,0,0),y=V(0,0,0),normal=V(0,0,0),world=V(0,0,0)
    for(let j=0;j<path.length;j++){
      const p=path[j]
      axis.subVectors(path[Math.min(path.length-1,j+1)],path[Math.max(0,j-1)]).normalize()
      if(!j)x.set(0,1,0)
      if(Math.abs(x.dot(axis))>.99)x.set(1,0,0)
      x.addScaledVector(axis,-axis.dot(x)).normalize()
      y.copy(axis).cross(x)
      for(let u=0;u<n;u++){
        const a=u*2*Math.PI/n
        normal.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a))
        const s=radii?radii[j]:r
        world.copy(p).addScaledVector(normal,s)
        if(seat)world.y+=seat(world.x,world.z)
        point(world,normal,color,k)
        if(j){
          const off=ring+(j-1)*n,i=off+u,l=off+(u+1)%n
          idx.push(i,l,i+n,l,l+n,i+n)
        }
      }
    }
    const end=ring+(path.length-1)*n
    for(let i=1;i<n-1;i++)idx.push(ring,ring+i+1,ring+i,end,end+i,end+i+1)
  }
  function mesh(light,title){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Int8BufferAttribute(norm,3,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(mode,2))
    g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    g.setIndex(idx)
    g.computeBoundingSphere()
    const m=new T.Mesh(g,fabric(light))
    m.name=title
    return m
  }
  // 227-3・228-3。06OC95981D西斜路の高さ別の半径。上面の傾きは奥ほど高い。
  function vessel(x,z,profile){
    const n=24,k=pos.length/3
    for(let j=0;j<profile.length;j++){
      const [r,h,tilt,color]=profile[j]
      const [ra,ha]=profile[Math.max(0,j-1)],[rb,hb]=profile[Math.min(profile.length-1,j+1)]
      for(let i=0;i<n;i++){
        const a=i*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a)
        point(d.set(x+r*c,h+tilt*s,z+r*s),e.set((hb-ha)*c,ra-rb,(hb-ha)*s-(ra-rb)*tilt/r).normalize(),color)
        if(j){
          const l=k+(j-1)*n+i,t=k+(j-1)*n+(i+1)%n
          idx.push(l,l+n,t,t,l+n,t+n)
        }
      }
    }
    const end=k+(profile.length-1)*n
    for(let i=1;i<n-1;i++)idx.push(k,k+i,k+i+1,end,end+i+1,end+i)
  }
  // 北折り返し。46.32秒と48.77秒。既存の口縁と奥側の輪郭は保ち、見込みの角だけを内へ丸める。
  function windows(g,removed){
    const attr=g.attributes.position,index=g.index.array
    const near=v=>(v.x+.36)**2+(v.z-93.51)**2<6.6564
    const ids=words('Gw0cDR0NHg0gDSENIg0vDTANMQ00DTUNNg08Hz0fPh8/H0AfQR9CH0MfRB9FH0kfSh9LH0wfUx9UH1UfVh9XH1gfWR9aH1sfXB9dH14fXx9gH2EfYh9lH2YfZx9oH2kfbB9tH24fbx9wH3Efch9zH3QfeR96HxMNQxNEE0UTRhNHE0wTTRNOE08TUBNRE1QTVRNWE1sTXBNhE2MTZBOfHaAdoR2iHaMdpB2lHaYdpx2oHakdqh2uHa8dGA1+E38TgBOEE4UThhOKE4sTjBOOE48TkBORE5MTlBOVE50TnhOfE6AToROiE4AdgR2GHYcdiB2JHY4djx2SHZMdlB2VHZYdlx11H3Yfdx94Hw==')
    for(let j=0;j<ids.length;j++){
      const id=ids[j]
      removed.add(id)
      const [x,y,z,dx,dz,r]=j<59?[.908,2.707,91.582,.698,-.716,.033]:
        j<93?[-.04,2.384,91.131,.073,-.997,.014]:[-.714,2.264,91.036,-.21,-.978,.014]
      const v=[0,1,2].map(k=>V().fromBufferAttribute(attr,index[id*3+k]))
      const sign=v.map(near)
      const k=sign.findIndex((s,i)=>s!==sign[(i+1)%3]&&s!==sign[(i+2)%3])
      const a=v[k],b=v[(k+1)%3],c=v[(k+2)%3],front=sign[k]
      const emit=(p,q,h,depth,tilt)=>{
        const t=front?h:1-h
        const u=(front?p:q).clone().lerp(front?q:p,t)
        const w=(x-u.x)*(-dz)+(z-u.z)*dx
        const n=V(-dz*w,y-u.y,dx*w).normalize()
        u.addScaledVector(n,r*depth)
        n.multiplyScalar(1-Math.abs(tilt)).addScaledVector(V(dx,0,dz),front?tilt:-tilt).normalize()
        point(u,n,0xf4f2ed,-1)
      }
      const start=pos.length/3
      for(const [h,d,t] of [[0,0,-1],[.019,.7,-.48],[.065,1,0],[.935,1,0],[.981,.7,.48],[1,0,1]]){
        emit(a,b,h,d,t)
        if(h)emit(a,c,h,d,t)
      }
      idx.push(start,start+1,start+2)
      for(let i=start+1;i<start+9;i+=2)idx.push(i,i+2,i+3,i,i+3,i+1)
    }
    // 黄三角の注意表示。判読できない文字と絵は省く。
    const label=(u,v,d=0)=>V(.468+.909*u-.416*d,3.101+v,91.305+.416*u+.909*d)
    quad(label(-.073,-.063),label(.073,-.063),label(.073,.063),label(-.073,.063),W,-1)
    const triangle=(r,d,m)=>face(label(-r,-.72*r+.008,d),label(r,-.72*r+.008,d),label(0,.99*r+.008,d),m,-1)
    triangle(.045,.002,0x392e22)
    triangle(.034,.003,0xe4ac38)
    beam(V(.17,3.587,91.192),V(.278,2.807,91.22),.008,0x908d88,undefined,-1)
    beam(V(.278,2.807,91.22),V(.35,1.979,91.254),.008,0x908d88,undefined,-1)
    beam(V(1.785,2.785,93.781),V(1.804,2.45,93.599),.009,0x908d88,undefined,-1)
    beam(V(1.804,2.45,93.599),V(1.781,1.982,93.425),.009,0x908d88,undefined,-1)
  }
  return {face,quad,beam,tube,mesh,vessel,windows}
}

// 高さは頂部の外側、向きは +X から +Z。先端で垂下する点を確認できた軸に絞る。
const bends=[
  [2,-7.78,89.341,0.53,1.06,135,0.129],
  [3,-6.248,89.464,0.649,1.483,56,0.129],
  [6,-6.345,90.557,0.612,1.424,19,0.178],
  [22,-10.769,95.901,0.314,1.174,116,0.178],
  [31,-11.941,97.14,0.335,1.221,179,0.178],
  [44,-8.189,98.256,1.05,1.627,179,0.178],
  [45,-12.951,98.346,0.501,1.198,177,0.178],
  [46,-13.312,98.442,0.416,1.21,318,0.178],
  [47,-8.38,98.546,0.987,2.95,54,0.178],
  [49,-9.273,99.251,0.924,1.66,340,0.178],
  [53,-9.782,99.746,0.964,1.709,301,0.178],
  [57,-15.102,100.062,0.456,1.289,101,0.178],
  [60,-15.435,100.406,0.419,1.306,236,0.129],
  [72,-16.226,101.619,0.472,2.626,291,0.178],
  [76,-16.236,102.121,0.572,1.482,98,0.178],
  [77,-11.577,102.173,0.976,1.838,146,0.178],
  [79,-12.031,102.314,0.995,1.83,320,0.178],
  [80,-10.885,102.57,1.151,1.991,328,0.178],
  [86,-10.166,102.822,1.353,3.445,40,0.178],
  [89,-11.802,102.996,1.311,2.08,0,0.178],
  [90,-11.519,102.987,1.292,2.088,175,0.178],
  [91,-11.065,103.05,1.311,3.302,253,0.178],
  [95,-11.785,103.559,1.557,2.33,340,0.178],
  [97,-16.711,103.632,0.532,1.427,92,0.178],
  [98,-12.941,103.853,1.543,3.691,274,0.178],
  [100,-13.116,104.302,1.511,2.35,162,0.178],
  [115,-15.507,106.784,0.996,3.165,357,0.178],
  [117,-15.256,107.303,1.003,1.886,13,0.178],
  [120,-11.855,108.004,1.26,2.137,8,0.178],
  [121,-12.55,108.086,1.262,2.158,111,0.129],
  [123,-12.078,108.281,1.281,3.344,234,0.178],
  [126,-15.497,108.737,1.147,2.008,194,0.178],
  [137,-15.516,110.098,1.343,3.431,73,0.178],
  [139,-13.696,110.233,2.097,2.94,334,0.178],
  [141,-14.094,110.396,2.061,3.965,202,0.178],
  [146,-15.123,110.666,1.544,2.401,46,0.178],
  [154,-14.159,111.261,1.884,2.731,85,0.178]
]
const step=(u,w,y)=>V(-10+.888617*u-.45865*w,y,101+.45865*u+.888617*w)
const outer=(a,b,y)=>V(-18.992+.819152*a-.573576*b,y,112.593+.573576*a+.819152*b)

function installPipes(parts,line){
  const {tube,beam}=parts
  for(const [id,x,z,base,high,bearing,width]of bends){
    const rad=width/2,a=bearing*Math.PI/180
    const at=(u,y)=>V(x+u*Math.cos(a),y,z+u*Math.sin(a))
    const r=high-base>1.5?.023:.019
    // 06OC95981D の下向き先端まで残る10本。Iv_siMPuyEM 58.04秒では曲がりの先に首がある。
    const pear=[6,22,31,44,47,53,77,86,90,91].includes(id)
    const path=[at(0,base-.048),at(0,high-rad-.055)]
    for(let i=0;i<=9;i++){
      const f=Math.PI*i/9
      path.push(at(rad*(1-Math.cos(f)),high-rad*(1-Math.sin(f))))
    }
    const low=high-(pear?.221:.157)
    path.push(at(width,low+(pear?.047:.009)))
    tube(path,r,W,8)
    if(pear){
      const bulb=[.055,.037,.011,-.014,-.036,-.052,-.056].map(k=>at(width,low+k))
      tube(bulb,r,ivory,12,0,[.019,.033,.047,.049,.041,.024,.007])
    }else{
      const bulb=[.062,.052,.039,.013,-.015,-.023].map(k=>at(width,low+k))
      tube(bulb,r,ivory,9,0,[.021,.033,.044,.043,.029,.009])
    }
    tube([at(0,base-.017),at(0,base+.043)],r*1.43,steel,8)
    if(high>.45)line(path[0],path[0],.108)
  }

  // 西側。折り返しは上端だけで、下り側の最初の柱は半円弧で滑らかにつなぐ。
  const top=z=>Math.min(1.528,.919+Math.max(0,z-105.54)*.1065)
  const west=(z,y)=>V(-18.944,y,z)
  const path=[west(105.132,.041),west(105.132,.5)]
  for(let j=0;j<=10;j++){
    const a=j*Math.PI*.05
    path.push(west(105.567-.435*Math.cos(a),.484+.435*Math.sin(a)))
  }
  for(const z of [105.824,106.824,107.823,108.824,109.838,110.842,111.235,111.848,112.15])
    path.push(west(z,top(z)))
  tube(path,.024,W,9);line(west(105.131,0),west(112.15,0),.134)
  for(const z of [105.824,106.824,107.823,108.824,109.838,110.842,111.838]){
    const b=Math.max(.012,Math.min(.69,.107*(z-104.79)+.014))
    tube([west(z,b-.105),west(z,top(z))],.023,W,9)
    tube([west(z,b-.044),west(z,b+.047)],.032,steel,8)
  }
  // 正面4段、実測の傾斜27.3度。手すりは階段を上る左手のみ。
  const hang=(u,y)=>step(u,-.754,y)
  const rail=[hang(-.506,.768),hang(-.506,1.302)]
  for(let a=0;a<=6;a++){
    const j=1.108*a/6
    rail.push(hang(-.102-.404*Math.cos(j),1.287+.404*Math.sin(j)))
  }
  // 上端は踊り場の支柱へ横に曲がる。高さ1.55〜2.02mの支柱点群の中央値へ接続。
  rail.push(hang(.774,2.152),V(-8.874,2.171,100.747),step(.912,-.783,2.182),step(.923,-.828,2.191),step(0.925000011920929,-0.8920000195503235,2.191))
  tube(rail,.024,W,9)
  tube([hang(.2,1.041),hang(.2,1.887)],.022,ivory)
  line(rail[0],hang(.959,1.334),.147)
  for(let i=0;i<4;i++){
    const a=-.174+.3*i,y=[.947,1.096,1.244,1.394][i]-.017
    // 226-1。既存の踏み面の前後端をつなぐ蹴上げ。歩行面は変更しない。
    const bottom=[.802,.947,1.096,1.244][i],top=y+.017
    parts.quad(step(a,-.55,bottom),step(a,1.188,bottom),step(a,1.188,top),step(a,-.55,top),0xa28f86,1)
    beam(step(a-.002,-.546,y),step(a-.002,1.184,y),.011,0xc6bbad,.023)
  }
  // 踊り場に面する外壁の笠木と斜路の内側の手すり。
  const slope=a=>Math.min(3.974,.686+.13*Math.max(0,a-.992))
  const follow=[]
  const post=[1.396,2.894,4.452,5.954,7.458,8.962,10.455,11.949,13.444,14.943,16.428,17.955,19.442,20.96,22.463,23.947,25.446,26.72]
  for(const a of post){
    const h=slope(a)
    follow.push(outer(a,-.536,h+.81))
    tube([outer(a,-.519,h+.654),outer(a,-.536,h+.81)],.016,W,7)
    tube([outer(a,-.403,h+.654),outer(a,-.536,h+.654)],.014,steel,6)
  }
  tube(follow,.023,W,9)
  line(outer(1.18,-.536,0),outer(26.77,-.536,0),.127)
}

const gate=(u,v,y)=>V(-20.35565+.815219*u-.579152*v,y,119.73132+.579152*u+.815219*v)
function gatePanel(parts,line){
  const {beam,quad,tube}=parts
  // 点群では門扉が閉じ気味。225-0では扉下端(664,366)と赤い円に合わせて奥へ回してある。
  function fence(a,b,c,d,y,h,m,s,open=false){
    const f=(t,z)=>gate(a+(c-a)*t,b+(d-b)*t,z)
    const span=Math.hypot(c-a,d-b)
    const posts=Math.max(1,Math.round(span/1.63))
    for(let i=0;i<=posts;i++){
      const t=i/posts
      tube([f(t,open?y-.04:.077),f(t,y+h+.014)],.031,m,8)
      if(!open)beam(f(t,.12),f(t,.212),.105,dark,.114)
    }
    for(const e of [y,y+h])beam(f(0,e),f(1,e),.028,m,.038)
    if(s){
      const count=Math.round(span/.083)
      for(let i=1;i<count;i++)beam(f(i/count,y),f(i/count,y+h),.009,m,.008)
      beam(f(0,y+.51),f(1,y+.51),.017,m,.021)
    }
    line(f(0,0),f(1,0),.12)
  }
  fence(4.26,-6.08,4.26,-4.02,.232,1.081,dark,true)
  fence(4.26,-4.02,5.173,-4.318,.233,1.082,0x181a1f,true,true)
  // 奥の低い柵は敷居の隅から機器の手前まで。前の既設コーンを維持。
  // 225-0、門奥の格子と06OC95981D門前。既存の衝突線を維持し、測点に沿って柱と横線を配置。
  const axes=[[4.28, -0.243], [5.66, -0.227], [7.03, -0.237], [9.02, -0.255], [11.01, -0.264], [13.02, -0.283], [14.21, -0.295], [15.41, -0.29]]
  const heights=[[0.282, 0.405, 0.528, 0.644, 0.772, 0.889, 1.008, 1.122], [0.29, 0.402, 0.533, 0.655, 0.776, 0.89, 1.006, 1.124], [0.273, 0.409, 0.527, 0.642, 0.769, 0.89, 1.006, 1.125], [0.274, 0.401, 0.52, 0.635, 0.763, 0.879, 0.998, 1.114], [0.279, 0.399, 0.511, 0.633, 0.758, 0.88, 0.996, 1.114], [0.271, 0.394, 0.531, 0.641, 0.761, 0.886, 0.999, 1.118], [0.274, 0.393, 0.517, 0.628, 0.751, 0.863, 0.998, 1.11]]
  const pin=(i,y)=>gate(...axes[i],y)
  for(let i=0;i<axes.length;i++){
    const top=i===7?1.28:1.333
    tube([pin(i,.077),pin(i,top)],.031,0x222424,8)
    beam(pin(i,.12),pin(i,.212),.105,dark,.114)
    if(!i)continue
    const edge=i===7?1.239:1.285
    beam(pin(i-1,1.285),pin(i,edge),.035,0x222424,.083)
    beam(pin(i-1,.216),pin(i,.216),.026,0x222424,.031)
    for(const h of heights[i-1])beam(pin(i-1,h),pin(i,h),.006,dark,.006)
  }
  line(gate(4.26,-.203,0),gate(15.54,-.203,0),.12)
  // 225-0・1。門の右半分。門奥の格子の測点はU4.27付近に集中し、左の開口は空ける。
  const sideNet=(v,y)=>gate(4.271,v,y)
  tube([sideNet(-2.095,.014),sideNet(-2.095,1.322)],.048,dark,9)
  tube([sideNet(-.636,.017),sideNet(-.636,1.286)],.029,0x202224,8)
  for(const y of [.23,.445,.565,.655,.76,.885,.995,1.12,1.235,1.29]){
    const r=y===1.29||y===.23?.014:.003
    quad(sideNet(-2.095,y-r),sideNet(-.243,y-r),sideNet(-.243,y+r),sideNet(-2.095,y+r),0x27282a)
  }
  for(let j=1;j<37;j++){
    const v=-2.095+j*1.852/37
    if(Math.abs(v+.636)<.03)continue
    quad(sideNet(v-.002,.23),sideNet(v+.002,.23),sideNet(v+.002,1.29),sideNet(v-.002,1.29),0x27282a)
  }
  // 公式写真の白い紐。表示や通行の条件は加えない。
  const cord=[]
  for(let j=0;j<=12;j++){
    const a=j/12
    cord.push(gate(4.21,-2.095+a*1.459,1.01+.105*a-.176*4*a*(1-a)))
  }
  tube(cord,.008,ivory,6)
  line(gate(4.26,-2.095,0),gate(4.26,-2.095,0),.144)
  function sign(t,u,delta=0){
    const a=4.26+.913*t,b=-4.02-.298*t
    return gate(a-.31*delta,b-.951*delta,u)
  }
  quad(sign(.24,.804,.041),sign(.78,.804,.041),sign(.78,1.259,.041),sign(.24,1.259,.041),0x292a31)
  for(let j=0;j<28;j++){
    const disk=(n,r,d)=>sign(.51+Math.cos(n*Math.PI/14)*r/.96,1.037+r*Math.sin(n*Math.PI/14),d)
    quad(disk(j,.181,.047),disk(j+1,.181,.047),disk(j+1,.137,.047),disk(j,.137,.047),0xd24757)
    parts.face(sign(.51,1.037,.049),disk(j,.137,.049),disk(j+1,.137,.049),0xeeeeeb)
  }
  beam(sign(.423,1.12,.055),sign(.597,.953,.055),.032,0xc73643,.032)

}

// 斜柱は、実測した軸の下端を既設の芝面に合わせ、上端を接合部まで伸ばす。
const pillars=[
  [-0.122,3.544,118.959,0.215,6.658,122.412],
  [-2.814,3.199,112.209,-4.307,6.101,114.467],
  [0.189,2.355,103.95,0.947,6.58,103.08],
  [0.503,3.65,121.602,0.214,6.732,122.5],
  [-5.966,3.077,111.658,-5.597,5.68,111.975],
  [-5.223,2.417,107.564,-5.629,4.986,104.091],
  [-4.957,2.485,109.46,-4.528,6.03,109.86],
  [-4.571,3.08,114.018,-4.387,5.83,114.57],
  [-0.915,2.412,107.628,-0.42,6.734,108.121],
  [0.772,3.843,113.137,0.397,7.542,112.027],
  [2.44,2.041,96.174,-0.114,5.563,97.773],
  [1.099,2.184,100.197,-0.044,5.519,97.696],
  [5.149,2.744,98.169,4.98,6.506,97.045],
  [2.733,3.756,125.173,3.371,7.087,124.924],
  [4.432,3.972,127.748,5.401,6.842,126.211],
  [9.112,3.513,98.074,8.551,5.929,97.85]
]
function canopy(parts){
  const axis=words(truss),p=V(0,0,0),q=V(0,0,0)
  for(let i=0;i<axis.length;i+=6){
    p.set(axis[i]*.001-14,axis[i+1]*.001,axis[i+2]*.001+90)
    q.set(axis[i+3]*.001-14,axis[i+4]*.001,axis[i+5]*.001+90)
    const outer=p.x< -4||p.z<96||p.z>130
    parts.tube([p,q],outer?.031:.029,outer?0xe8e4e0:0xc5a68d,5,4)
  }
  // 設計者03。独立した3方向の測線の端が中心から42mm以内に集まる12点のみ。
  for(const [x,y,z] of [[13710, 6426, 15696], [24544, 7754, 28060], [11509, 7235, 31709], [23043, 9531, 27022], [14916, 7034, 32923], [8396, 5463, 15975], [15632, 6812, 36883], [7669, 5462, 12058], [11348, 5584, 14241], [12068, 6440, 32056], [19399, 6822, 36381], [26199, 7737, 31105]]){
    const c=V(x*.001-14,y*.001,z*.001+90)
    const rings=[],radii=[]
    for(let i=0;i<=8;i++){
      const a=Math.PI*(i/8-.5)
      rings.push(c.clone().add(V(0,.078*Math.sin(a),0)))
      radii.push(.078*Math.cos(a))
    }
    parts.tube(rings,.078,0x926c55,12,4,radii)
  }
  for(const [x,y,z,u,h,w]of pillars){
    const down=V(x,y,z),up=V(u,h,w)
    const along=up.clone().sub(down).normalize()
    parts.tube([down.clone().addScaledVector(along,-.04),up.clone().addScaledVector(along,.068)],.079,0xb38972,8,4)
    parts.tube([down,down.clone().addScaledVector(along,.116)],.097,0x796a5d,9,4)
    parts.tube([up.clone().addScaledVector(along,-.145),up.clone().addScaledVector(along,.055)],.089,0x847466,8,4)
  }
}
// 226-0,1,4の白い鎖。固定の欄干と違い台座位置は撮影時の推定。上端と底を別々に読む。
const posts226=[
  [-7.7693,87.2594,.893,0,.1461],[-6.7412,85.4224,.882,.197,.1435],
  [-5.0652,85.8875,.882,.226,.142],[-4.61,87.172,.901,.027,.142],
  [-3.4347,87.565,.893,.146,.138],[-1.6081,88.1618,.893,.35,.143],
  [-8.781,91.619,.886,.159],[-9.937,93.895,.897,.126],[-10.892,95.25,.9,.126],
  [-12.827,97.172,.888,.176],[-15.85,100.043,.835,.118]
]
// 226-0・1。白い鎖の輪と重りが見える西側の4区間のみ。
// 1枚の輪の形状を共有し、接線に沿って一つおきに縦横を入れ替える。
function chain226(light,meshes){
  const ring=loom(),path=[],frames=[]
  for(let j=0;j<=12;j++){
    const a=j*Math.PI/6
    path.push(V(.016*Math.cos(a),.009*Math.sin(a),0))
  }
  ring.tube(path,.0033,W,5)
  function strand(p,q,sag){
    const delta=q.clone().sub(p)
    const sideways=V(delta.z,0,-delta.x)
    if(sideways.lengthSq()<1e-8)sideways.set(1,0,0)
    sideways.normalize()
    const pt=t=>p.clone().lerp(q,t).addScaledVector(V(0,1,0),-4*sag*t*(1-t))
    const lengths=[0]
    for(let j=1;j<=64;j++)lengths.push(lengths[j-1]+pt(j/64).distanceTo(pt((j-1)/64)))
    const count=Math.max(1,Math.round(lengths[64]/.025))
    let j=1
    for(let k=0;k<count;k++){
      const dist=lengths[64]*(k+.5)/count
      while(j<64&&lengths[j]<dist)j++
      const t=(j-1+(dist-lengths[j-1])/(lengths[j]-lengths[j-1]))/64
      const x=delta.clone().addScaledVector(V(0,1,0),4*sag*(2*t-1)).normalize()
      const y=k%2?sideways:V(0,0,0).crossVectors(sideways,x)
      frames.push(new T.Matrix4().makeBasis(x,y,V(0,0,0).crossVectors(x,y)).setPosition(pt(t)))
    }
  }
  return {strand,finish(){
    const ringMesh=ring.mesh(light,'白い鎖の一輪')
    const chain=new T.InstancedMesh(ringMesh.geometry,ringMesh.material,frames.length)
    frames.forEach((m,i)=>chain.setMatrixAt(i,m))
    chain.computeBoundingSphere()
    chain.name='クラゲ館西・低い白鎖4区間と垂れ端'
    meshes.push(chain)
  }}
}
function lowFence(parts,line,level,chain){
  const {tube}=parts
  let old
  for(const [x,z,h,sag,r=.183]of posts226){
    // 北口の二つは斜路上。支柱は鉛直、台座の輪は支柱中心からの高低差だけを載せる。
    const floor=r===.183?undefined:level(x,z),base=floor??0
    const seat=floor===undefined?undefined:(u,v)=>(level(u,v)??base)-base
    const pin=y=>V(x,y+base,z),at=pin(h)
    line(at,at,r===.183?.174:r+.008)
    tube([pin(seat?0:.001),pin(.009),pin(.018),pin(.025)],.177,0xb7b9bf,18,0,[r,r,r-.014,r-.073],seat)
    tube([pin(.022),pin(.028)],r-.024,ivory,18,0,null,seat)
    tube([pin(.027),pin(.048),pin(.056),pin(h-.031),pin(h-.019),at,pin(h+.029)],.021,W,8,0,
      [.039,.039,.021,.021,.031,.032,.018])
    // 226-0の画像横座標約50、495と226-1の585。間の2本は薄い台座だけ。
    if(chain&&[-8.781,-10.892,-15.85].includes(x)){
      tube([pin(.027),pin(.037),pin(.111),pin(.124)],.145,0x999da9,20,0,[.124,.143,.143,.127])
      tube([pin(.124),pin(.128)],.126,steel,20)
    }
    if(chain&&x===-9.937){
      const end=pin(h-.022).add(V(-.034,0,-.018))
      chain.strand(end,end.clone().add(V(0,-.143,0)),0)
    }
    if(old&&x!==-8.781){
      const path=[]
      for(let i=0;i<=16;i++){
        const t=i/16,p=old.clone().lerp(at,t)
        p.y-=4*sag*t*(1-t)
        path.push(p)
      }
      if(chain&&r===.183)chain.strand(old,at,sag)
      else tube(path,.009,W,5)
      line(old,at,.093)
    }
    old=at
  }
}

// 上の斜面の白い欄干。内側の弧は中ほどが草で隠れ、両端の線間を補間した。
const rims=[
  [[-8.874,100.747,2.171,1.414],[-8.665,100.487,2.294,1.506],[-8.516,100.184,2.287,1.511],[-8.358,99.885,2.286,1.546],[-8.203,99.585,2.345,1.534],[-8.032,99.294,2.232,1.547],[-7.864,99.001,2.258,1.557],[-7.693,98.71,2.28,1.569],[-7.519,98.422,2.292,1.59],[-7.341,98.135,2.312,1.575],[-7.16,97.851,2.328,1.587],[-6.976,97.568,2.339,1.601],[-6.79,97.287,2.352,1.616],[-6.602,97.007,2.373,1.633],[-6.412,96.728,2.384,1.652],[-6.22,96.45,2.407,1.672],[-6.027,96.174,2.429,1.724],[-5.832,95.898,2.434,1.739],[-5.635,95.624,2.448,1.753],[-5.437,95.351,2.464,1.769],[-5.235,95.08,2.484,1.774],[-5.03,94.812,2.496,1.791],[-4.82,94.548,2.521,1.811],[-4.604,94.288,2.54,1.834],[-4.386,94.031,2.563,1.854],[-4.167,93.774,2.589,1.867],[-3.947,93.518,2.602,1.88],[-3.725,93.264,2.617,1.893],[-3.5,93.012,2.639,1.906],[-3.273,92.762,2.671,1.92],[-3.047,92.511,2.687,1.933],[-2.822,92.259,2.698,1.946],[-2.595,92.009,2.711,1.96],[-2.358,91.767,2.727,1.97]],
  [[-1.887,95.302,2.877,2.054],[-2.114,95.557,2.899,2.059],[-2.329,95.821,2.905,2.072],[-2.547,96.083,2.911,2.083],[-2.756,96.352,2.925,2.099],[-2.968,96.619,2.942,2.113],[-3.176,96.889,2.959,2.13],[-3.382,97.16,2.975,2.147],[-3.586,97.432,2.99,2.166],[-3.788,97.706,3.004,2.166],[-3.988,97.982,3.019,2.174],[-4.184,98.26,3.037,2.186],[-4.376,98.541,3.055,2.2],[-4.565,98.824,3.075,2.217],[-4.752,99.109,3.097,2.237],[-4.935,99.396,3.096,2.236],[-5.117,99.684,3.083,2.251],[-5.295,99.975,3.143,2.272],[-5.469,100.268,3.194,2.282],[-5.642,100.562,3.162,2.289],[-5.813,100.858,3.12,2.299],[-5.982,101.154,3.105,2.313],[-6.146,101.454,3.126,2.341],[-6.311,101.753,3.076,2.367],[-6.477,102.052,3.057,2.379],[-6.642,102.351,3.094,2.39],[-6.803,102.652,3.11,2.4],[-6.961,102.955,3.119,2.407],[-7.114,103.26,3.149,2.421],[-7.266,103.565,3.15,2.428],[-7.416,103.872,3.172,2.427],[-7.559,104.181,3.236,2.438],[-7.701,104.49,3.291,2.451],[-7.843,104.799,3.32,2.463],[-7.985,105.107,3.319,2.487],[-8.127,105.415,3.298,2.489],[-8.262,105.725,3.285,2.499],[-8.393,106.037,3.312,2.514],[-8.525,106.349,3.336,2.538],[-8.647,106.665,3.353,2.563],[-8.764,106.984,3.375,2.586],[-8.902,107.295,3.387,2.587],[-9.041,107.606,3.455,2.587],[-9.132,107.937,3.484,2.642],[-9.233,108.266,3.497,2.67],[-9.349,108.59,3.464,2.683],[-9.459,108.919,3.446,2.712],[-9.567,109.25,3.51,2.747],[-9.673,109.584,3.533,2.762],[-9.775,109.919,3.553,2.777],[-9.877,110.253,3.562,2.792],[-9.976,110.585,3.573,2.807],[-10.072,110.916,3.558,2.821],[-10.164,111.244,3.553,2.836],[-10.248,111.57,3.604,2.85],[-10.328,111.893,3.7,2.864],[-10.408,112.213,3.786,2.878],[-10.481,112.533,3.865,2.892],[-10.552,112.855,3.933,2.906],[-10.626,113.183,3.961,2.92],[-10.676,113.519,3.977,2.934],[-10.691,113.863,3.986,2.94],[-10.668,114.211,3.984,2.94],[-10.587,114.553,3.972,2.94],[-10.458,114.888,4.012,2.94],[-10.28,115.201,4.001,2.94],[-10.054,115.481,3.966,2.94],[-9.808,115.73,4.063,2.94],[-9.538,115.934,4.158,2.94],[-9.235,116.083,4.077,2.94],[-8.911,116.192,4.001,2.94],[-8.57,116.274,4.056,2.94]],
  [[-4.457,102.895,3.117,2.423],[-4.639,103.186,3.089,2.438],[-4.787,103.493,3.102,2.453],[-4.933,103.801,3.128,2.468],[-5.083,104.107,3.136,2.483],[-5.231,104.415,3.153,2.498],[-5.379,104.722,3.171,2.513],[-5.526,105.03,3.188,2.528],[-5.672,105.339,3.205,2.543],[-5.817,105.648,3.223,2.558],[-5.961,105.957,3.24,2.573],[-6.103,106.267,3.257,2.588],[-6.245,106.578,3.275,2.603],[-6.385,106.89,3.293,2.618],[-6.5,107.212,3.279,2.633],[-6.643,107.523,3.295,2.648],[-6.78,107.836,3.35,2.663],[-6.89,108.16,3.37,2.678],[-7.015,108.478,3.379,2.693],[-7.127,108.801,3.386,2.708],[-7.245,109.121,3.393,2.723],[-7.356,109.443,3.416,2.738],[-7.466,109.764,3.425,2.753],[-7.576,110.086,3.457,2.768],[-7.681,110.409,3.477,2.783],[-7.784,110.733,3.489,2.798],[-7.883,111.058,3.517,2.813],[-7.98,111.384,3.535,2.827],[-8.07,111.712,3.538,2.842],[-8.159,112.042,3.549,2.857],[-8.248,112.372,3.583,2.872],[-8.328,112.704,3.568,2.887],[-8.403,113.037,3.593,2.902],[-8.47,113.373,3.621,2.917],[-8.525,113.711,3.637,2.932],[-8.55,113.88,3.622,2.94]]
]
function guards(parts,line,screen){
  for(const [id,row]of rims.entries()){
    const path=row.map(([x,z,h])=>V(x,h,z))
    const lower=row.map(([x,z,h,y])=>V(x,Math.max(y+.078,h-.762),z))
    let d=0
    for(let j=0;j<row.length;j++){
      const [x,z,h,y]=row[j]
      if(j===0||j===row.length-1||j%4===0&&j<row.length-2){
        if(parts){
          if(id===0&&j===0)parts.tube([step(0.925000011920929,-0.8920000195503235,1.334),step(0.925000011920929,-0.8920000195503235,2.191)],.022,W,7)
          else parts.tube([V(x,y-.039,z),path[j]],.022,W,7)
        }
      }
      if(!j)continue
      const a=path[j-1],b=path[j],s=d
      d+=a.distanceTo(b)
      if(line)line(a,b,.114)
      if(screen&&id!==2)screen(lower[j-1],lower[j],a,b,s,d)
    }
    if(parts){
      parts.tube(path,.023,W,8)
      if(id===0)lower.unshift(step(0.925000011920929,-0.8920000195503235,lower[0].y))
      parts.tube(lower,.014,ivory,6)
    }
  }
}
// 斜めの網は手すりの曲がりと高さに従う。投影した網目が画素を下回ると平均の被覆率にする。
function net(light,parts){
  const pos=[],uv=[],idx=[]
  guards(parts,null,(a,b,c,d,s,t)=>{
    const k=pos.length/3
    for(const v of [a,b,c,d])pos.push(v.x,v.y,v.z)
    uv.push(s,c.y-a.y,t,d.y-b.y,s,0,t,0)
    idx.push(k,k+1,k+2,k+2,k+1,k+3)
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  const mat=new T.ShaderMaterial({uniforms:{...light.uniforms},transparent:true,side:T.DoubleSide,depthWrite:false,
    vertexShader:`varying vec2 tex;varying vec3 q;
      void main(){tex=uv;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      uniform float night;uniform float after;uniform float captureFloor;
      varying vec2 tex;varying vec3 q;
      float wire(float s){
        float footprint=max(.004,fwidth(s));
        float a=abs(fract(s+.5)-.5);
        float c=1.-smoothstep(-.52*footprint,.52*footprint,a-.022);
        return mix(c*min(1.,.075/footprint),.043,smoothstep(.08,.9,footprint));
      }
      void main(){
        if(q.y<captureFloor)discard;
        float h=wire(tex.x*5.85+tex.y*10.75),v=wire(tex.x*5.85-tex.y*10.75);
        vec3 b=mix(vec3(.856,.861,.856),vec3(.508,.612,.664),max(night,after));
        gl_FragColor=vec4(b,(h+v-h*v)*.91);
      }`})
  mat.forceSinglePass=true
  const m=new T.Mesh(g,mat)
  m.name='クラゲ館の白い網'
  return m
}

// 創造の木。点群の芯と高さごとの広がり、写真の開口と6種の材長を使った外観近似。
// 測量で見えない継手・個々の組み方と長さは実寸未確定。
function creationTree({tube,beam,quad}){
  const wood=[0xb48a63,0xd3aa7c,0xc59669,0xb7885c,0xa47c54,0xcdad88]
  const cards=[0xd35948,0xecb946,0x5a92bc,0x728c54,0xe5c594,0xeb9cb3,0xa6699b]
  const tau=2*Math.PI,center=(t,r,y)=>V(11.177+r*Math.cos(t),y,112.471+r*Math.sin(t))
  let s=37527
  function f(){s=(s*16807)%2147483647;return s/2147483647}
  const lengths=[.51,.72,.895,1.048,1.224,1.516]
  function branch(a,b,color,width=.071){
    const len=a.distanceTo(b)
    const target=lengths.find(l=>l>=len+.026)||lengths[5]
    const n=b.clone().sub(a).normalize().multiplyScalar((target-len)*.5)
    beam(a.clone().sub(n),b.clone().add(n),width,color,width,3)
  }
  const profiles=[[4.148,1.965],[4.79,1.838],[5.5,1.823],[6.11,1.889],[6.788,2.059],
    [7.339,2.322],[7.855,2.74],[8.318,3.125],[8.71,3.6],[9.043,4.11],
    [9.211,4.76],[9.16,5.49],[9.149,6.16],[8.962,6.78],[8.776,7.41],[8.575,8.104],[8.212,8.706],[7.991,9.246]]
  const links=profiles.map(([high,r],j)=>{
    const count=Math.ceil(r*7.82)
    return Array.from({length:count},(_,i)=>{
      const t=tau*(i+(j%2?.41:0)+(f()-.5)*.42)/count
      const v=center(t,r+.288*(f()-.5),high+(f()-.5)*.39)
      return {v,t,pass:j<5&&Math.abs(Math.sin(t+.16))<.245}
    })
  })
  const choose=()=>wood[Math.floor(wood.length*f())]
  for(let l=0;l<links.length;l++){
    const row=links[l],next=links[l+1]
    row.forEach(({v,t,pass},j)=>{
      if(pass)return
      const pair=row[(j+1)%row.length]
      if(!pair.pass&&f()>.22&&v.distanceTo(pair.v)<1.43)branch(v,pair.v,choose())
      if(!next)return
      const mid=Math.round(t*next.length/tau)
      for(const q of [mid-1,mid,mid+1]){
        const {v:end,pass:open}=next[(q+next.length)%next.length]
        if(open||v.distanceTo(end)>1.48)continue
        branch(v,end,choose())
        if(l<5&&f()>.41){
          const low=v.clone().lerp(end,.21),high=v.clone().lerp(end,.61)
          beam(low,high,.103,cards[Math.floor(cards.length*f())],.093,3)
        }
      }
    })
  }
  // 基壇の丸い腰掛けと脚。周囲の間隔は設計者の竣工写真04から。
  for(let i=0;i<32;i++){
    const a=tau*i/32,t=a+tau/32
    if(Math.abs(Math.sin(a+.16))<.216)continue
    const A=(r,y)=>center(a,r,y),B=(r,y)=>center(t,r,y)
    quad(A(1.742,4.36),B(1.742,4.36),B(2.47,4.36),A(2.47,4.36),0xcea77b,3)
    quad(A(2.47,4.36),B(2.47,4.36),B(2.47,4.307),A(2.47,4.307),0xab7a52,3)
    beam(A(2.35,3.958),B(2.27,4.307),.071,0xaf865a,.071,3)
    beam(B(2.36,3.958),A(2.32,4.307),.062,0xb39269,.062,3)
  }
  // 幹の中の採光部と外側の垂下材。展示物の動画と音声は含めない。
  for(const [j,r,h]of [[9,4.07,7.39],[13,5.98,6.91]]){
    for(let i=0;i<j;i++){
      const t=i*tau/j+.14+.18*(f()-.5),bottom=h+.65*(f()-.5)
      const axis=y=>center(t,r,y)
      tube([axis(bottom),axis(bottom+.16),axis(bottom+1.11),axis(bottom+1.26)],.124,0xe5dbc5,6,3,[.048,.128,.134,.075])
      tube([axis(bottom+1.24),axis(9.237)],.012,0xbca991,4)
    }
  }
  for(let i=0;i<4;i++)tube([center(0,0,9.18),links[9][i*8].v],.014,0x978477,4)
  const axis=y=>center(0,0,y)
  tube([axis(6.972),axis(7.25),axis(8.84),axis(9.21)],.245,0xf4e9d9,9,2,[.095,.291,.318,.114])
}

// 北裾の色のある部分は、色付き測点の外郭と傾きに合わせる。裏側と支持部は近似。
const sideCaps=[
  [-2.263,.875,89.338,.195,.2,0xc8353c,-.35,-.31,.49],
  [-2.643,.688,89.581,.136,.125,0xf8ce54,-.46,-.06,.35],
  [-2.954,.982,90.248,.213,.115,0x59beca,-.61,-.18,.47],
  [-3.235,.943,90.655,.202,.163,0xd56c32,-.36,-.44,.51],
  [-2.59,1.551,90.61,.169,.152,ivory,-.36,-.04,1.21],
  [-2.263,1.724,90.281,.215,.212,W,-.42,-.19,1.15],
  [-1.848,1.483,90.066,.203,.169,ivory,-.4,-.17,1.14],
  [-1.367,1.683,89.902,.208,.186,W,-.42,-.25,1.28]
]
// 公式建築写真01、Iv_siMPuyEM 11.63・13.84秒。斜面の白い4個と上の色文字は同じ順。
const jellyLetters=[
  [[2,5,4,2,8,2,7,5,4,9]],
  [[3,2,7,2],[2,4,8,4,7,7,4,9]],
  [[1.5,5.5,3.5,1.5],[2.8,3.5,8,3.5],[6,3.5,5.6,6.6,4,9],[7,1,7.5,2],[8.7,.7,9.2,1.7]],
  [[.5,3,2.5,.6,4.4,2.4],[2.5,2.5,2.5,3.5],[1.4,9,1.4,3.5,4,3.5,4,6.7,1.4,6.7],[1.4,5,4,5],[1.4,9,3.6,8],[3,7.2,4.6,9.3],[7,.6,7,1.8],[4.9,3,4.9,1.8,9.5,1.8,9.5,3],[5.6,9.2,5.6,3.4,8.6,3.4,8.6,5.3,5.6,5.3],[5.6,6.6,9,6.6,9,9.1,5.6,9.1]]
]
function jellyLetter(a,id,c,n,size,color){
  const right=V(0,1,0).cross(n).normalize(),up=n.clone().cross(right)
  const half=id===3?.36:.79
  const point=(x,y)=>c.clone().addScaledVector(right,(x-5)*size).addScaledVector(up,(5-y)*size)
  for(const path of jellyLetters[id])for(let j=2;j<path.length;j+=2){
    const x=path[j-2],y=path[j-1],u=path[j],v=path[j+1],r=half/Math.hypot(u-x,v-y)
    const dx=(u-x)*r,dy=(v-y)*r
    a.quad(point(x-dx*.43-dy,y-dy*.43+dx),point(u+dx*.43-dy,v+dy*.43+dx),
      point(u+dx*.43+dy,v+dy*.43-dx),point(x-dx*.43+dy,y-dy*.43-dx),color)
  }
}
function sidePieces(a,line){
  let id=3
  for(const [x,y,z,r,h,m,dx,dz,foot]of sideCaps){
    const c=V(x,y,z),axis=V(dx,1,dz).normalize(),end=c.clone().addScaledVector(axis,-h*.68)
    const bot=V(end.x,foot,end.z)
    line(bot,c,r)
    if(!a)continue
    if(m===W||m===ivory){
      const n=V(-.42,.47,-.88).normalize()
      const at=t=>c.clone().addScaledVector(n,h*t)
      a.tube([bot,at(-.56)],r*.39,m,8)
      a.tube([at(-.86),at(-.48),at(.08),at(.50),at(.69),at(.725)],r,m,16,0,[r*.39,r*.84,r,r*.91,r*.78,r*.71])
      jellyLetter(a,id--,at(.75),n,r*.119,0x292933)
      continue
    }
    a.tube([bot,end],r*.39,m,8)
    const path=[],radii=[]
    for(let j=-4;j<=4;j++){
      const angle=j*.368
      path.push(c.clone().addScaledVector(axis,h*Math.sin(angle)))
      radii.push(r*Math.cos(angle))
    }
    a.tube(path,r,m,12,0,radii)
  }
}

export function jellyHill(light){
  const {points,tile,s,level}=sections()
  const lines=[]
  function line(a,b,r){
    const dx=b.x-a.x,dz=b.z-a.z
    lines.push({x:a.x,z:a.z,r2:r*r,dx,dz,inv:1/(dx*dx+dz*dz||1)})
  }
  function blocked(x,z){
    if(x< -22||x>4.6||z<84||z>133)return false
    for(const q of lines){
      const dx=x-q.x,dz=z-q.z,u=Math.min(1,Math.max(0,(dx*q.dx+dz*q.dz)*q.inv))
      if((dx-u*q.dx)**2+(dz-u*q.dz)**2<q.r2)return true
    }
    return false
  }
  // 先に通行検査の線を用意し、遠景でも近景でも同じ所で止める。
  const quiet={tube(){},beam(){},quad(){},face(){}}
  guards(null,line)
  lowFence(quiet,line,level)
  installPipes(quiet,line)
  gatePanel(quiet,line)
  sidePieces(null,line)
  function install(meshes){
    const old=meshes.find(m=>m.userData.label==='3-53-0')
    if(!old)throw Error('クラゲ館の床がありません')
    const a=loom(),noop=()=>{}
    splitPaving(old,a)
    for(const {p,q,r,step}of tile)a.face(p,q,r,step>2&&step<7?0xb7a898:stone,1)
    for(let i=0;i<s.length;i+=4){
      const p=points[s[i]],q=points[s[i+1]],r=points[s[i+2]],t=points[s[i+3]]
      a.face(p,q,r,side,1);a.face(r,t,p,side,1)
    }
    installPipes(a,noop)
    gatePanel(a,noop)
    const chain=chain226(light,meshes)
    lowFence(a,noop,level,chain)
    chain.finish()
    canopy(a)
    creationTree(a)
    sidePieces(a,noop)
    // 227-3左の階段。3-53-0 の踏面10178〜10096と踊り場。既存の階段と通行は変更しない。
    const edgeRail=[
      [8.474,.378,90.236],[8.337,.533,90.454],[8.221,.678,90.696],[8.156,.838,90.964],
      [8.146,.998,91.23],[8.18,1.128,91.513],[8.233,1.128,91.752],[8.302,1.128,91.986],
      [8.389,1.128,92.213],[8.502,1.128,92.432],[8.629,1.128,92.639],
      [8.823,1.275,92.869],[9.016,1.421,93.098],[9.21,1.568,93.328],[9.403,1.714,93.557],
      [9.597,1.861,93.787],[9.79,2.008,94.016],[9.983,2.154,94.245],[10.177,2.301,94.475]]
    const topRail=[],midRail=[]
    for(const [x,y,z] of edgeRail){
      const top=V(x,y+.878,z)
      topRail.push(top)
      midRail.push(V(x,y+.536,z))
      a.tube([V(x,y-.029,z),top],.014,W,6)
    }
    // 227-3と建築写真01の細い縦格子。段鼻の左右で踏面の高い側が変わる。
    for(let j=0;j<topRail.length-1;j++){
      for(const t of [1/3,2/3]){
        const top=topRail[j].clone().lerp(topRail[j+1],t)
        const foot=top.clone().setY(edgeRail[j<10?j:j+1][1])
        a.tube([foot,top],.009,W,5)
      }
    }
    a.tube(topRail,.021,W,8)
    a.tube(midRail,.015,W,6)
    // 3-53-0、面5047・5054・5059・5071。未判読の小さい文は追加しない。
    const title=[[-1.6267,2.581,90.9447,-.421,.359,-.833,0x3495c2],[-1.8696,2.53,91.0686,-.495,.341,-.799,0xd08b39],[-2.1027,2.4815,91.2262,-.583,.351,-.733,0x30975b],[-2.3286,2.4347,91.4182,-.661,.329,-.675,0xb5353a]]
    title.forEach(([x,y,z,i,j,k,m],id)=>{
      const n=V(i,j,k).normalize()
      jellyLetter(a,id,V(x,y,z).addScaledVector(n,.004),n,.019,m)
    })
    a.vessel(1.18,88.09,[[.367,-.008,0,side],[.426,.054,0,ivory],[.481,.154,.006,W],[.503,.254,.023,W],[.494,.343,.058,W],[.428,.373,.066,ivory],[.286,.446,.053,ivory],[.122,.523,.027,W],[.032,.542,.006,W]])
    a.vessel(-.566,87.62,[[.291,-.008,0,side],[.309,.061,0,ivory],[.365,.511,0,W],[.369,.546,0,W],[.342,.548,0,ivory],[.322,.533,0,side],[.285,.56,.008,stone],[.164,.611,.019,stone],[.042,.622,.005,stone]])
    meshes.push(net(light,a))
    meshes.push(a.mesh(light,'クラゲ館西・斜路と階段・曲管・門'))
  }
  return {level,blocked,install}
}
