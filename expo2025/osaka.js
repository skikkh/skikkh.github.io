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
  function bar(a,b,r,color=steel,n=6){
    const axis=b.clone().sub(a).normalize()
    const u=V(0,Math.abs(axis.y)>.94?0:1,Math.abs(axis.y)>.94?1:0).cross(axis).normalize()
    const v=axis.clone().cross(u)
    const j=xyz.length/3
    for(let i=0;i<n;i++){
      const d=u.clone().multiplyScalar(r*Math.cos(i*tau/n)).addScaledVector(v,r*Math.sin(i*tau/n))
      pt(a.clone().add(d),color)
      pt(b.clone().add(d),color)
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
  return mix(vec3(.105,.088,.067),wash,side);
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
      vec3 sky=vec3(.56,.598,.63)*(.65+.48*diffuse)+spec*(.31+.29*graze);
      sky+=vec3(.96,.88,.79)*pow(sat(dot(refl,sun)),130.);
      vec3 lit=roofLight(P);
      vec3 color=mix(sky,lit*1.77+spec*.084,duskLight);
      float opacity=mix(.542,.426,duskLight)+graze*.28;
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
    float spread=smoothstep(2.5,6.5,P.y);
    vec3 lit=roofLight(P)*1.41;
    result=mix(result,result*.48+base*mix(vec3(.63,.516,.421),lit,spread),power);
  `:`
    if(U.x>.5&&U.x<1.5){
      float u=U.y;
      float joint=(1.-smoothstep(.008,.024,min(fract(u),1.-fract(u))))*(1.-smoothstep(12.,38.,dist));
      float grit=texture2D(grain,vec2(u*.147,P.y*.064)).r;
      result*=.82+.37*grit-.31*joint;
      if(P.z> -194.)result+=power*vec3(.118,.093,.076)*base;
    }else if(U.x>1.5&&U.x<2.5){
      vec3 reflection=atmosphere(reflect(-view,n));
      result=mix(result*.64,reflection,.19+.44*pow(1.-sat(abs(dot(view,n))),3.));
    }else if(U.x<.5&&P.x<332.&&P.z> -187.&&P.y<10.5){
      result+=power*base*vec3(.218,.202,.177);
    }else if(U.x>2.5){
      result+=power*base*.28;
    }
  `
  if(!m.fragmentShader.includes(before))throw Error('大阪館の照明式を確認してください')
  if(frame){
    m.uniforms.sampleE02=signal
    m.fragmentShader=lighting+m.fragmentShader
  }
  m.fragmentShader=m.fragmentShader.replace(before,code+before)
  return m
}

function canopy(group,light,signal,model,main,web,lattice){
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
      main.bar(points[i],points[j],type===2?.091:.054,type===2?0xd8d5cd:0x89898b,6)
      main.bar(lower[i],lower[j],.047,ivory,5)
    }else{
      web.bar(upper[i],upper[j],.036,ivory,4)
      lattice.bar(lower[i],lower[j],.031,ivory,4)
    }
    lattice.bar(upper[i],lower[j],.023,steel,4)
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
        rim.quad(pts[q],pts[q+1],topEdge[q+1],topEdge[q],ivory)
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
  return rim.finish(group,membrane(light,signal),'ETFE 外周とアトリウム')
}

function building(data,body,light){
  const [coords,faces]=data
  const points=coords.map(cm)
  const colors=[0xc8c6bf,0xb76e3c,0x33454a]
  for(const [type,a,b,c]of faces){
    const A=points[a],B=points[b],C=points[c]
    const n=B.clone().sub(A).cross(C.clone().sub(A)).normalize()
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
  const skin=canopy(group,light,signal,roof,main,web,lattice)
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
  body.finish(group,walls,'本館の木壁と隣接棟')
  main.finish(group,steelwork,'大屋根の稜線と独立柱')
  const upper=web.finish(group,steelwork,'上弦材')
  const under=lattice.finish(group,steelwork,'下弦材と斜材')
  const sign=trim.finish(group,walls,'入口とOSAKAサイン')
  under.visible=upper.visible=sign.visible=false
  const entry=osakaEntry(group,light,mobile,words,upperFaces)
  split(low)
  scene.add(group)
  let start=null,last=-1
  function update(position,seconds){
    entry.update(position)
    const dist=skin.geometry.boundingSphere.center.distanceTo(position)
    upper.visible=dist<(mobile?133:210)
    under.visible=dist<(mobile?91:144)
    sign.visible=dist<(mobile?102:156)
    if(!upper.visible||!(light.uniforms.night.value||light.uniforms.after.value>.1)||(start===null&&dist>86))return
    if(start===null)start=seconds
    const now=T.MathUtils.clamp(seconds-start,0,frames.at(-1)[0])
    if(last===now)return
    last=now
    let j=0
    while(j<frames.length-2&&frames[j+1][0]<now)j++
    const [a,A]=frames[j],[b,B]=frames[j+1]
    for(let i=0;i<A.length;i++)signal.value[i].lerpVectors(A[i],B[i],(now-a)/(b-a))
  }
  function blocked(x,z){
    if(x<308||x>392||z< -263||z> -152)return false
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
