// 第228回近景。正面の建具と壁画の面を避けて、庇の下面と高窓の三角形を二枚ずつ差し替える。
// 台帳023・024・041・084。原点と法線は中間/壁面、寸法と不明点は根拠/照合.md。
import * as T from './lib/three.module.min.js'

const east=[19503,19712,19714,19718,19722,19995,19997,20003,20011,20015,20041,20043,20045,20049,20051,20065,20067,20077,20081,20093,20101,20103,20105,20107,20113,20117,20127,20131,20143,20161,20163]
const west=[19708,20001,20005,20007,20013,20039,20053,20055,20059,20061,20063,20069,20075,20079,20087,20089,20091,20095,20099,20109,20111,20121,20125,20129,20135,20137,20141,20145,20147,20153,20159]
const aSide=[174.78474,-97.96316,.996041,.0888956]
const bSide=[-164.55753,-176.71752,-.9966403,-.0819029]
const pSide=[166.41484,-53.33618,.9772918,-.2118979]
const mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f)
const low=(p,h)=>[p[0],p[1]-h,p[2]]

export function sideEaves(key,meshes,light){
  const count=key==='19'?14783:key==='35'?21603:key==='67'?20165:0
  if(!count)return
  const label='3-'+key+'-0',name='棟間の庇と高窓 '+key
  const base=meshes.find(m=>m.userData.label===label)
  if(base?.geometry.index?.count!==count*3||meshes.some(m=>m.name===name))return
  const {index,attributes:{position:p,venue,uv}}=base.geometry,I=index.array
  const windows=key==='67',atlas=windows?base.material.uniforms?.tex?.value:null
  if(!p||!venue||(windows&&(!uv||!atlas)))return
  const P=[],C=[],J=[],V=[],U=[],cut=[]
  let building
  function face(t,...a){
    const i=V.length
    for(const q of a){
      P.push(q[0],q[1]+base.position.y,q[2])
      V.push(building)
      if(windows)U.push(q[3],q[4])
      else C.push(...t)
    }
    J.push(i,i+1,i+2)
    if(a.length===4)J.push(i,i+2,i+3)
  }
  // 頂点順に依存せず、四隅の位置と共有対角線を確かめる。既に切った面は触らない。
  function corners(a,b,[x,z,nx,nz],sill,length,height,offset,start){
    building=venue.getX(I[3*a])
    const pts=[]
    for(const id of [a,b]){
      for(let j=id*3;j<id*3+3;j++){
        const k=I[j],X=p.getX(k),Y=p.getY(k),Z=p.getZ(k)
        if(venue.getX(k)!==building)return
        const u=(X-x)*nz-(Z-z)*nx,d=(X-x)*nx+(Z-z)*nz
        if(windows?Math.abs(d)>.005:Math.abs(Y-sill)>.004)return
        pts.push([u,windows?Y:d,windows?[X,Y,Z,uv.getX(k),uv.getY(k)]:[X,Y,Z]])
      }
    }
    const l=start??Math.min(...pts.map(q=>q[0])),lo=windows?sill:offset
    const out=[],masks=[0,0]
    for(let j=0;j<6;j++){
      const [u,v,q]=pts[j],r=+(u>l+length*.5),t=+(v>lo+height*.5),k=r+2*t
      // P08は北端が斜めに切れている。軒先と壁際の長さの差を残す。
      const span=length+(a===13830&&t ? .093 : 0)
      if(Math.abs(u-l-r*span)>(windows ? .006 : .011)||Math.abs(v-lo-t*height)>.008)return
      if(out[k]?.some((n,i)=>Math.abs(n-q[i])>.0001))return
      out[k]=q
      masks[j<3?0:1]|=1<<k
    }
    if(!masks.every(n=>[7,11,13,14].includes(n))||(masks[0]|masks[1])!==15||![6,9].includes(masks[0]&masks[1]))return
    cut.push(a,b)
    return out
  }
  // 庇端と壁際に折り返す。上面、鼻隠し、柱と梁は元のまま。目地ごとに割付を止める。
  function fold(a,b,side,y,u,w,from,depth,pitch){
    const q=corners(a,b,side,y,w,depth,from,u)
    if(!q)return false
    const [l,r,L,R]=q,n=Math.round(w/pitch)
    const flat=[93,98,106],angled=[79,84,93],end=[134,140,149]
    let prev=[l,L]
    for(let i=0;i<n;i++){
      const edge=f=>[mix(l,r,(i+f)/n),mix(L,R,(i+f)/n)]
      const at=(f,h)=>edge(f).map(p=>low(p,h))
      const join=(a,b,t)=>face(t,a[0],b[0],b[1],a[1])
      const a=edge(.10),b=at(.32,.034),c=at(.68,.034),d=edge(.90)
      join(prev,a,flat);join(a,b,angled);join(b,c,flat);join(c,d,angled)
      face(end,a[1],b[1],c[1],d[1])
      face(angled,d[0],c[0],b[0],a[0])
      prev=d
    }
    face(flat,prev[0],r,R,prev[1])
    return true
  }
  if(key==='19'){
    if(!fold(10915,10916,aSide,3.151,.366,11.037,.361,1.189,.133)||
       !fold(13830,13831,pSide,3.048,20.514,5.861,0,1.189,.133))return
  }else if(key==='35'){
    if(!fold(4255,4258,bSide,3.218,34.293,9.078,.332,1.189,.132)||
       !fold(4256,4257,bSide,3.218,26.092,8.201,.332,1.194,.132))return
    bLights(face)
  }else{
    // 高窓は既存の外壁画像を各隅から補間して保持。両端の目地幅や途中の欠番は均さない。
    for(const [list,side,y] of [[east,[-184.01812,36.19655,.9992576,-.0385271],5.353],
                               [west,[-233.74226,-28.21823,-.999406,.0344613],5.503]]){
      for(const i of list){
        const q=corners(i,i+1,side,y,1.578,1.123)
        if(!q)return
        const [a,b,c,d]=q
        function point(s,t,h){
          const r=mix(mix(a,b,s),mix(c,d,s),t)
          r[0]+=side[2]*h;r[2]+=side[3]*h
          return r
        }
        const rim=(s,t,h)=>[point(s,t,h),point(1-s,t,h),point(1-s,1-t,h),point(s,1-t,h)]
        function surround(outer,inner){
          for(let k=0;k<4;k++){
            const j=(k+1)%4
            face(null,outer[k],outer[j],inner[j],inner[k])
          }
        }
        const f=rim(.026,.039,.012),g=rim(.026,.039,-.024)
        surround([a,b,d,c],f);surround(f,g)
        const strip=(u,h)=>[point(u,.039,h),point(u,.961,h)]
        const l=strip(.488,-.024),r=strip(.512,-.024),L=strip(.488,.002),R=strip(.512,.002)
        face(null,g[0],l[0],l[1],g[3]);face(null,r[0],g[1],g[2],r[1])
        face(null,l[0],L[0],L[1],l[1]);face(null,R[0],r[0],r[1],R[1])
        face(null,L[0],R[0],R[1],L[1])
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
  if(windows)g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  else g.setAttribute('color',new T.Uint8BufferAttribute(C,3,true))
  g.setIndex(J);g.computeVertexNormals()
  const m=new T.Mesh(g,light.material(0,atlas,windows?undefined:[1,1,1],!windows,true,+key))
  m.name=name;m.userData.group=+key
  for(const i of cut)I[i*3+1]=I[i*3+2]=I[i*3]
  index.needsUpdate=true
  meshes.push(m)
}

// Daichi08・09。西面で上下の組を読める箇所だけ。夜間の光源は増設しない。
function bLights(face){
  const [x,z,nx,nz]=bSide,body=[46,49,56],metal=[71,74,83],lens=[191,193,194]
  function box(u,h,v,w,t,d,paint,pitch=0,yaw=0,glass=false){
    const c=Math.cos(pitch),s=Math.sin(pitch),a=Math.cos(yaw),b=Math.sin(yaw)
    const point=(X,Y,Z)=>{
      const f=s*Y+c*Z,r=43.58-u+a*X+b*f,k=v-b*X+a*f
      return [x+nz*r+nx*k,h+c*Y-s*Z,z-nx*r+nz*k]
    }
    const layer=(z,q=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>point(i*(w/2-q),j*(t/2-q),z))
    const A=layer(d/2),B=layer(-d/2)
    face(paint,...A)
    const pane=glass?layer(-d/2+.006,.018):null
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      face(paint,B[i],B[j],A[j],A[i])
      if(glass)face(metal,B[j],B[i],pane[i],pane[j])
    }
    face(glass?lens:paint,...(pane||B).reverse())
  }
  for(const [u,double] of [[.25,false],[3.88,true],[7.48,true],[11.06,false],[12.84,false],[14.62,false]]){
    // 横梁の割れ目（最大約116 mm）を上下の板でまたぎ、梁と腕に両方接続。
    box(u,3.462,1.75,.084,.18,.026,metal)
    const width=double ? .418 : .214
    box(u,3.562,1.71,width,.032,.11,body)
    box(u,3.363,1.71,width,.032,.11,body)
    for(const sign of double?[-1,1]:[0]){
      const du=sign*.17
      box(u+du,3.64,1.735,.04,.13,.035,metal)
      box(u+du,3.283,1.672,.04,.13,.035,metal)
      box(u+du,3.73,1.767,.249,.211,.079,body,1.028,-sign*.227,true)
      box(u+du,3.20,1.65,.227,.195,.064,body,-1.111,-sign*.227,true)
    }
  }
}
