// NTTパビリオン E03。座標は各分棟の芯を基準にする。
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {air,shade,vert,varying,wrap} from './light.js'

const V=(...p)=>new T.Vector3(...p),tau=Math.PI*2
const steel=0xcccac6,white=0xebeae5,wire=0x9d9b99
function split(meshes){
  for(const m of meshes){
    if(m.userData.group!==0)continue
    const g=m.geometry,v=g.attributes.venue.array,I=g.index.array,keep=[]
    for(let i=0;i<I.length;i+=3)
      if(v[I[i]]!==96||v[I[i+1]]!==96||v[I[i+2]]!==96)keep.push(I[i],I[i+1],I[i+2])
    if(keep.length!==I.length)g.setIndex(keep)
  }
}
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
      if(i>0&&i<n-1)ids.push(j,q,p,j+1,p+1,q+1)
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
function wing(desc,index){
  const [x,z,degree,ox,oz,h,H]=desc
  const a=degree*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  function space(u,y,v){
    return V(x+(u+ox)*c-(v+oz)*s,y,z+(u+ox)*s+(v+oz)*c)
  }
  // 正面、右、背面、左の順。wは正面から見た横方向、dは外向き。
  function panel(f){
    const l=[1,0,-1,0][f],r=[0,1,0,-1][f]
    const pos=(w,y,d=h)=>space(w*l+r*d,y,d*l-r*w)
    const extent=index===1?(f<2?13.26:11.79):0
    const profile=(w)=>extent||10.88+Math.abs(w)*.16
    const high=w=>index===1?10.79:(index===0?7.92:5.59)+Math.abs(w)*(index===0?.061:.095)
    const edge=(w,y=high(w))=>pos(w,y,profile(w))
    return {pos,profile,high,edge}
  }
  function coords(X,Z){
    return [(X-x)*c+(Z-z)*s-ox,(Z-z)*c-(X-x)*s-oz]
  }
  return {space,h,H,panel,index,coords}
}

function structure(o,plain,detail,signs,rig){
  const {space:p,h,H,panel,index:j}=o
  plain.quad(p(-h,H,-h),p(-h,H,h),p(h,H,h),p(h,H,-h),0xdeddd7)
  const ends=[]
  for(let f=0;f<4;f++){
    const {pos,edge}=panel(f)
    plain.quad(pos(-h,0),pos(h,0),pos(h,H),pos(-h,H),0xe2e0da)
    const side=j===1?[-11.79,13.26]:[-9,9]
    if(j===1&&(f===1||f===2)){side[0]=-13.26;side[1]=11.79}
    const N=j===1?9:6
    const nodes=[]
    for(let i=0;i<=N;i++){
      const w=T.MathUtils.lerp(side[0],side[1],i/N)
      const a=pos(-h+h*2*i/N,H),b=edge(w)
      nodes.push([a,b])
      plain.bar(a,b,.054,white,8)
      if(j!==1||i!==N)plain.bar(b,edge(w,0),.012,wire,5)
      if(i>0){
        const [u,v]=nodes[i-1]
        plain.bar(u,a,.048,steel)
        plain.bar(v,b,.039,steel)
        plain.bar(a,v,.018,wire,5)
        plain.bar(u,b,.018,wire,5)
        const mid=u.clone().lerp(a,.5)
        detail.bar(mid.clone().add(V(0,-.24,0)),mid,.023)
      }
    }
    ends.push([nodes[0][1],nodes[N][1]])
    if(j===0&&f===3){
      lettering(pos,detail,signs)
      // 西面。近接映像で看板の上に見える格子と点群の約86cm間隔の縦材。
      detail.quad(pos(3.43,2.93,8.046),pos(7.76,2.93,8.046),pos(7.76,H,8.046),pos(3.43,H,8.046),0x615e61)
      for(let q=0;q<=25;q++){
        const x=3.43+4.33*q/25
        detail.bar(pos(x,2.93,8.068),pos(x,H,8.068),q%5?.007:.024,steel,5)
      }
      for(let q=0;q<=22;q++){
        const y=2.93+(H-2.93)*q/22
        detail.bar(pos(3.43,y,8.072),pos(7.76,y,8.072),.009,white,5)
      }
    }
  }
  if(j!==1)for(let i=0;i<4;i++){
    const [a,b]=[ends[i][1],ends[(i+1)%4][0]]
    const tip=panel(i).pos(h,H)
    const mid=a.clone().lerp(b,.5)
    plain.bar(a,b,.029,wire)
    plain.bar(mid,tip,.04,white)
    for(const t of [.33,.67]){
      const b=a.clone().lerp(ends[(i+1)%4][0],t)
      const foot=V(b.x,0,b.z)
      detail.bar(b,foot,.009,wire,4)
      if(j===0&&i===3){
        detail.bar(foot,V(b.x,.014,b.z),.071,steel,12)
        const pool=V(b.x,.36,b.z).toArray()
        rig.line(pool,pool,[.98,1.82,2.28],1.13,.36,1)
      }
    }
  }
}
function lettering(pos,detail,letters){
  let at=4.21
  const k=.00155
  for(const [width,loops] of letters){
    if(loops.length){
      const profiles=loops.map(loop=>loop.map(([x,y])=>new T.Vector2(x,y)))
      const tri=T.ShapeUtils.triangulateShape(profiles[0],profiles.slice(1))
      const pts=profiles.flat().map(p=>detail.pt(pos(at+p.x*k,1.985-p.y*k,8.012),0x38363a))
      for(const [a,b,c] of tri)detail.ids.push(pts[a],pts[b],pts[c])
    }
    at+=k*(width+38)
  }
  // 入口脇にある4つの傾いた小片。案内映像の表示器は含めない。
  for(const [x,y,t] of [[0,0,.17],[.218,0,-.28],[.045,-.219,-.43],[.281,-.208,.45]]){
    const q=(a,b)=>pos(at+.24+x+a*Math.cos(t)-b*Math.sin(t),1.994+y+b*Math.cos(t)+a*Math.sin(t),8.016)
    detail.quad(q(-.072,-.085),q(.072,-.085),q(.072,.085),q(-.072,.085),0x39373b)
  }
}

// 内側の色の幕。計測区画ごとに卓越した色群と張り出しを用いて折れを作る。
function fibres(o,layer,fabric,lamps,rig,reduced){
  const [,f,cols,rows,shares,depth]=layer
  const {pos}=o.panel(f),{h,H}=o
  const palette=[[231,225,215],[223,169,149],[233,216,151],[216,167,180],[152,190,192],[185,177,194]]
  const step=2*h/cols
  const index=(i,j)=>Math.min(Math.max(i,0),cols-1)+cols*Math.min(Math.max(j,0),rows-1)
  const mix=weights=>{
    const rgb=[0,0,0]
    let sum=0
    for(let i=0;i<6;i++){
      const a=Math.pow(weights[i],1.28)
      sum+=a
      for(let j=0;j<3;j++)rgb[j]+=a*palette[i][j]
    }
    return sum===0?0xd5d1c8:rgb.reduce((v,n)=>256*v+Math.round(n/sum),0)
  }
  for(let i=0;i<cols;i++){
    let prev,coarse
    for(let j=0;j<=rows;j++){
      const a=index(i,j),b=index(i,j-1),c=index(i-1,j),d=index(i+1,j)
      const active=depth[a]>.0||depth[b]>.0
      if(!active){prev=coarse=null;continue}
      const y=.092+(H-.115)*j/rows
      const D=(depth[a]||depth[b])*.01
      const left=depth[c]*.01||D,right=depth[d]*.01||D
      const w=-h+i*step
      const color=mix(shares[a]),rim=mix(shares[c])
      const edge=fabric.pt(pos(w,y,h+(left+D)*.5-.046),rim,1)
      const crest=fabric.pt(pos(w+step*.5+(right-left)*.18,y,h+D+.036),color,1)
      const tail=fabric.pt(pos(w+step,y,h+(right+D)*.5-.046),mix(shares[d]),1)
      if(prev&&depth[b]>0){
        fabric.face(prev[0],prev[1],crest,edge)
        fabric.face(prev[1],prev[2],tail,crest)
      }
      if(!coarse||j%2===0||j===rows||!depth[a]){
        if(coarse&&depth[b]>0)reduced.push(coarse[0],coarse[1],tail,coarse[0],tail,edge)
        coarse=[edge,tail]
      }
      prev=[edge,crest,tail]
    }
  }
  rig.line(pos(-h,.18,h+.51).toArray(),pos(h,.18,h+.51).toArray(),[2.96,2.62,2.07],2.1,.54)
  lamps.bar(pos(-h,.054,h+.43),pos(h,.054,h+.43),.034,0x78766e)
  lamps.quad(pos(-h,.078,h+.411),pos(h,.078,h+.411),pos(h,.089,h+.459),pos(-h,.089,h+.459),0xf8ebcf,2)
}
// 幕の足元の植栽。点群が連続する区画だけに葉群を置く。
function border(o,[f,start,clusters],detail){
  const {pos,profile}=o.panel(f)
  for(const [a,b]of [[start,0],[0,9]]){
    const base=(w,d)=>pos(w,.028,profile(w)+d)
    detail.quad(base(a,.16),base(b,.16),base(b,1.15),base(a,1.15),0x40342c,-1)
    detail.bar(base(a,1.15),base(b,1.15),.021,0x594733,4)
  }
  for(const [u,v,x,z,h]of clusters){
    const p=pos(u*.01,.028,v*.01),q=pos(x*.01,h*.01,z*.01)
    const t=Math.atan2(z-v,x-u)
    detail.bar(p,q,.006,0x514732,3)
    for(let n=0;n<7;n++){
      const d=t+n*2.4
      const root=p.clone().lerp(q,.28+.113*n)
      const dir=V(Math.cos(d),.53,Math.sin(d))
      const side=V(-dir.z,0,dir.x).multiplyScalar(.029)
      const mid=root.clone().addScaledVector(dir,.063)
      const end=root.clone().addScaledVector(dir,.122)
      const c=n>4?0x79833e:0x4c5e2a
      detail.quad(root,mid.clone().add(side),end,mid.clone().sub(side),c,-1)
    }
  }
}
const spans=[
  // 棟、面、始端、終端、下端。幕が無い開口とワイヤーだけの側を残す。
  [0,0,-9,9,.285],[0,3,-4.5,9,.285],
  [1,0,-11.79,-4.72,.285],[1,0,-4.72,13.26,3.75],
  [1,1,-13.26,.32,3.75],
  [2,0,-9,-6.3,2.59],[2,0,-6.3,9,.285],[2,1,-9,7.2,.285]
]
function skin(o,span,sheet,far,frame,detail,dynamic,clips,rig){
  const [j,f,start,end,low]=span,{edge,profile,high,pos}=o.panel(f)
  const wide=end-start,n=Math.round(wide/.15),du=wide/n
  const rows=Math.round((high(0)-low)/.18)
  const at=(w,i,d=0)=>pos(w,low+(high(w)-low)*i/rows,profile(w)+d)
  const major=Math.round(wide/.90)
  if(low<1)for(const w of start<0&&end>0?[start,0]:[start]){
    const a=w,b=w<0&&end>0?0:end
    const on=x=>pos(x,.21,profile(x)+.13).toArray()
    rig.line(on(a),on(b),[2.21,1.87,1.57],1.64,.41)
  }
  for(let i=0;i<=major;i++){
    const x=start+wide*i/major
    frame.bar(at(x,0),edge(x),.018,0xbebbb6,5)
    if(i>0){
      const l=start+wide*(i-1)/major
      frame.bar(edge(l),edge(x),.014,steel)
      frame.bar(at(l,0),at(x,0),.015,steel)
      if(low<1){
        detail.bar(edge(l,.051),edge(x,.051),.038,0x797774,5)
        const glow=(w,z)=>pos(w,.092,profile(w)+z)
        frame.quad(glow(l,.073),glow(x,.073),glow(x,.132),glow(l,.132),0xffedd3,2)
      }
      far.quad(at(l,0),at(x,0),at(x,rows),at(l,rows),0xbbbabc,3)
    }
  }
  // 一辺をワイヤーにとめた銀色の小片。下辺の頂点だけに追跡した差分を加える。
  for(let i=0;i<n;i++){
    const w=start+i*du,r=w+du
    for(let k=0;k<rows;k++){
      const mid=(w+r)/2
      const y=at(mid,k+.5).y
      const a=sheet.pt(at(w,k+1),0xc0bfbc,.0,0)
      const b=sheet.pt(at(r,k+1),0xc0bfbc,1,0)
      const c=sheet.pt(at(r,k+.033,.012),0xb7b5b3,1,1)
      const d=sheet.pt(at(w,k+.033,.012),0xb7b5b3,0,1)
      const e=sheet.pt(at(mid,k+.42,.027),0xbab8b5,.5,.52)
      sheet.ids.push(a,b,e,b,c,e,c,d,e,d,a,e)
      if(j||f)continue
      const sources=[]
      for(let q=0;q<clips.length;q++){
        const [[x0,x1,y0,y1],W,H]=clips[q],x=mid-start
        if(x<x0||x>=x1||y<y0||y>=y1)continue
        const ix=Math.floor((x-x0)*W/(x1-x0)),iy=Math.floor((y1-y)*H/(y1-y0))
        const key=2*(ix+iy*W)
        if(clips[q][3].some(([,a])=>a[key]||a[key+1]))sources.push([q,key])
      }
      if(sources.length)dynamic.push([c,d,e,sources])
    }
  }
}
function animation(clips,mesh,dynamic,origin){
  const p=mesh.geometry.attributes.position
  const base=p.array.slice(0,3*(dynamic.at(-1)[2]+1))
  const angle=origin[2]*Math.PI/180,c=Math.cos(angle)*.001,s=Math.sin(angle)*.001
  const sample=([,,,frames],t)=>{
    let j=0
    while(j+1<frames.length&&frames[j+1][0]<t)j++
    const [ta,a]=frames[j],[tb,b]=frames[Math.min(j+1,frames.length-1)]
    const w=tb===ta?0:T.MathUtils.clamp((t-ta)/(tb-ta),0,1)
    return [a,b,w,frames[0][1]]
  }
  let previous=-1
  return t=>{
    if(t===previous)return
    if(t>previous&&previous>=0&&clips.every(([,,,list])=>t<=list[0][0]||previous>=list.at(-1)[0]))return
    previous=t
    const current=clips.map(q=>sample(q,t))
    let min=Infinity,max=0
    for(const [a,b,e,keys]of dynamic){
      let x=0,y=0
      for(const [i,k] of keys){
        const [u,v,f,ref]=current[i]
        x+=u[k]+f*(v[k]-u[k])-ref[k]
        y+=u[k+1]+f*(v[k+1]-u[k+1])-ref[k+1]
      }
      for(const j of [a,b,e]){
        const d=j===e?.58:1
        const k=3*j
        p.setXYZ(j,base[k]+d*x*c,base[k+1]+d*y*.001,base[k+2]+d*x*s)
        min=Math.min(min,k);max=Math.max(max,k+3)
      }
    }
    p.clearUpdateRanges();p.addUpdateRange(min,max-min);p.needsUpdate=true
  }
}

// 銀の小片の法線は描画時の変形後の面から求める。近傍は会場の反射、遠景は同じ空の反射。
function textile(light,local,detail){
  const material=new T.ShaderMaterial({
    uniforms:{...light.uniforms,local,probeReady:wrap(0)},
    vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,
    depthWrite:false,allowOverride:false,
    fragmentShader:varying+air+shade+`
    uniform samplerCube local;
    uniform float probeReady;
    void main(){
      vec3 view=normalize(cameraPosition-P);
      vec3 N=normalize(cross(dFdx(P),dFdy(P)));
      vec3 R=reflect(-view,N);
      vec3 color=atmosphere(R);
      if(probeReady>0.)color=mix(color,textureLod(local,R,1.37).rgb,.69*probeReady);
      float fr=pow(1.-sat(abs(dot(view,N))),3.);
      float light=max(0.,dot(N,sun));
      float power=max(night,smoothstep(.1,.93,after));
      float lamp=1./(.75+.23*P.y);
      float fine=${detail?'max(1.-smoothstep(.03,.086,1.-U.y),1.-smoothstep(.018,.069,.5-abs(U.x-.5)))':'0.'};
      // 遠くで格子の間隔が画素に近づいたら線幅の平均被覆率に移る。
      fine=${detail?'mix(fine,.139,smoothstep(.25,.95,max(fwidth(U.x),fwidth(U.y))))':'.139'};
      float shine=pow(sat(dot(R,sun)),71.);
      vec3 day=col*(.34+.34*light)+color*(.35+.21*fr)+vec3(.47,.431,.319)*shine;
      vec3 nightFabric=color*.41+col*vec3(.378,.35,.325)*lamp+vec3(.078,.082,.091);
      vec3 result=mix(day,nightFabric,power);
      result+=fine*mix(vec3(.14),vec3(1.01,.90,.735)*(.29+1.02*lamp),power);
      float opacity=min(.91,.55+.12*fr+.32*fine+.04*power);
      gl_FragColor=vec4(haze(result,P),opacity);
    }`
  })
  material.forceSinglePass=true
  return material
}

export async function ntt(renderer,scene,light,low,mobile){
  const [spec,layers,clips,letters,beds]=JSON.parse(new TextDecoder().decode(await unpack('ntt')))
  const pavilions=spec.map(wing),group=new T.Group()
  group.name='NTTパビリオン　3棟と幕'
  const reduced=[]
  const body=batch(),ornaments=batch(),lining=batch(),sheet=batch(),far=batch(),moving=[]
  for(const o of pavilions)structure(o,body,ornaments,letters,light.rig)
  for(const layer of layers)fibres(pavilions[layer[0]],layer,lining,body,light.rig,reduced)
  for(const span of spans)skin(pavilions[span[0]],span,sheet,far,body,ornaments,moving,clips,light.rig)
  for(const bed of beds)border(pavilions[0],bed,ornaments)
  const metal=light.material(9,null,[1,1,1],true)
  metal.userData.tubes=true
  const before='if(any(isnan(result))'
  metal.fragmentShader=metal.fragmentShader.replace(before,`
    if(U.x>1.5)result+=power*vec3(2.5,2.29,1.97);
    else if(U.x>-.5)result+=power*base*vec3(.162,.147,.131);
  `+before)
  const textileColor=light.material(9,null,[1,1,1],true)
  textileColor.fragmentShader=textileColor.fragmentShader.replace(before,`
    float fiber=texture2D(grain,P.xz*vec2(2.7,2.7)+P.yy*vec2(.038,.076)).g;
    float falloff=1./(.81+.126*P.y);
    result=mix(result*.69+base*.16,result*.4+base*base*vec3(1.235,1.12,1.02)*falloff,power);
    result*=.77+.37*fiber;
  `+before)
  const primary=body.finish(group,metal,'白い外壁、テンション架構と地際灯')
  const lettersAndDetail=ornaments.finish(group,metal,'NTT PAVILION切文字・端部の支持材')
  const liner=lining.finish(group,textileColor,'内幕のひだ').geometry
  const full=liner.index,simple=new T.Uint16BufferAttribute(reduced,1)
  const capture=new T.WebGLCubeRenderTarget(mobile?96:160,{
    type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  const cube=new T.CubeCamera(.14,6200,capture)
  cube.position.copy(pavilions[0].space(-8.2,3.9,13.78))
  const entrance=pavilions[0].panel(0).edge(-6,2)
  const local=wrap(capture.texture)
  const near=sheet.finish(group,textile(light,local,true),'銀幕の小片')
  const distant=far.finish(group,textile(light,local,false),'銀幕遠景')
  const animate=animation(clips,near,moving,spec[0])
  split(low);scene.add(group)
  near.visible=false;liner.setIndex(simple);lettersAndDetail.visible=false
  let start=null,last=''
  function update(camera,seconds,loaded){
    const p=camera.position
    const dist=p.distanceTo(primary.geometry.boundingSphere.center)
    const close=dist<(mobile?79:132)
    near.visible=close;distant.visible=!close
    liner.setIndex(close?full:simple)
    lettersAndDetail.visible=dist<(mobile?68:87)
    if(!close)return
    if(start===null&&p.distanceTo(entrance)<30)start=seconds
    if(start!==null)animate(Math.max(0,seconds-start))
    if(dist>=68){near.material.uniforms.probeReady.value=0;return}
    const weight=1-T.MathUtils.smoothstep(dist,55,68)
    const u=light.uniforms
    const key=[loaded,u.skyReady.value,u.night.value,u.rain.value,u.dream.value,Math.round(u.after.value*8),Math.round(u.dusk.value*7),Math.round(u.sun.value.x*6)].join('/')
    if(last===key){near.material.uniforms.probeReady.value=weight;return}
    const old=u.wetMirror.value,level=u.wetLevel.value
    u.wetMirror.value=null;u.wetLevel.value=-100
    near.visible=false
    try{
      cube.update(renderer,scene)
      near.material.uniforms.probeReady.value=weight
      last=key
    }finally{
      near.visible=true;u.wetMirror.value=old;u.wetLevel.value=level
    }
  }
  function blocked(x,z){
    if(x<380||x>436||z< -204||z> -147)return false
    for(const o of pavilions){
      const [u,v]=o.coords(x,z)
      if(Math.max(Math.abs(u),Math.abs(v))<o.h+.62)return true
      for(const [j,f,a,b,low] of spans){
        if(j!==o.index||low>1.91)continue
        const w=f===0?u:f===1?-v:v
        const d=f===0?v:f===1?u:-u
        if(w<a-.2||w>b+.2)continue
        const gap=d-o.panel(f).profile(w)
        if(gap>-.21&&gap<(j===0?1.29:.21))return true
      }
    }
    return false
  }
  return {group,split,update,blocked}
}
