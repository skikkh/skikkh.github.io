// 018　館名側の下段と中段のうち3区間。上部9区間とは元の三角形・支持位置とも別。
import * as T from './lib/three.module.min.js'
const sections=[{"ids":[799,805,807,809,798,800,801,802,806,808],"edge":[234.46341,3.63705,-112.80969,234.43608,0.54441,-112.63326,236.09387,3.84322,-112.29997,236.17194,0.28339,-113.1367],"stems":[[0.09598,0.658,3.101],[0.20069,0.658,3.105],[0.29571,0.778,3.105],[0.40007,0.778,3.104],[0.50596,0.538,3.099],[0.5965,0.538,3.096],[0.71033,0.538,3.094],[0.81468,0.658,3.102],[0.90654,0.658,3.11]],"rails":[[1.5,1.5],[2.386,2.61]]},{"ids":[1168,1169,1176,1177,1173,1175,1178,1179,1180,1181],"edge":[234.46936,6.15552,-112.77341,234.48679,3.67792,-112.96837,236.12082,7.58259,-112.64187,236.12875,4.43614,-112.70216],"stems":[[0.08708,3.778,6.27979],[0.19038,4.018,6.418],[0.2737,3.898,6.538],[0.38363,4.018,6.70299],[0.50051,4.05742,6.778],[0.6003,4.138,6.898],[0.70346,4.2113,7.018],[0.80422,4.2877,7.258],[0.91074,4.378,7.138]],"rails":[[4.395,5.125],[5.977,6.9]]},{"ids":[1960,1963,1976,1977,1962,1964,1965,1973,1974,1975],"edge":[234.40161,8.54815,-112.01472,234.42816,5.59675,-112.31303,236.0495,7.98252,-111.85577,236.08002,5.33263,-112.20654],"stems":[[0.08631,5.578,8.124],[0.18432,5.578,8.088],[0.2751,5.578,8.057],[0.36955,5.578,8.022],[0.45946,5.578,7.989],[0.5512,5.578,7.958],[0.64547,5.458,7.923],[0.74529,5.458,7.886],[0.83459,5.37632,7.852],[0.92947,5.35126,7.818]],"rails":[[6.37,5.926],[8.13,7.424]]}]
export function malaysiaLower(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-13-1'),name='P02 下段・中段の竹'
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,venue}}=base.geometry,I=index.array
 if(I.length!==9323*3)return
 const P=[],N=[],C=[],J=[],remove=[]
 function pipe(start,end,r,n,col){
  const axis=end.clone().sub(start).normalize()
  const a=new T.Vector3(0,0,1).cross(axis).normalize(),b=axis.clone().cross(a)
  const first=P.length/3
  // 竹だけに長手の明暗差を与える。周方向は連続、横材・壁のテクスチャは維持。
  const bamboo=r===.029
  const phase=start.x*5.2+start.z*1.3
  function point(t,v){P.push(t.x,t.y,t.z);N.push(v.x,v.y,v.z)
   if(bamboo){
    const factor=.982+.048*Math.sin(phase)+.051*(v.x*v.x-v.z*v.z)
    C.push(col[0]*factor,col[1]*factor,col[2]*factor)
   }else C.push(...col)}
  for(let k=0;k<n;k++){
   const t=k*2*Math.PI/n,v=a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t))
   point(start.clone().addScaledVector(v,r),v)
   point(end.clone().addScaledVector(v,r),v)
   const i=first+2*k,j=first+2*((k+1)%n)
   J.push(i,j,i+1,i+1,j,j+1)
  }
  for(const side of [0,1]){
   const off=P.length/3,v=axis.clone().multiplyScalar(side?1:-1)
   for(let k=0;k<n;k++)point(new T.Vector3().fromArray(P,(first+side+k*2)*3),v)
   for(let k=2;k<n;k++)J.push(off,off+k-side,off+k-1+side)
  }
 }
 for(const {ids,edge,stems,rails} of sections){
  const corners=[0,3,6,9].map(i=>new T.Vector3().fromArray(edge,i))
  for(const i of ids){
   const j=i*3
   if(I[j]===I[j+1]||I[j]===I[j+2]||I[j+1]===I[j+2])return
   for(let k=0;k<3;k++){
    const v=new T.Vector3().fromBufferAttribute(p,I[j+k])
    if(!corners.some(o=>o.distanceTo(v)<.057))return
   }
   remove.push(j)
  }
  const [A,B,D,E]=corners
  function at(t,y){
   const top=A.clone().lerp(D,t),foot=B.clone().lerp(E,t)
   return top.lerp(foot,(y-top.y)/(foot.y-top.y))
  }
  for(const [t,lo,hi] of stems)pipe(at(t,lo),at(t,hi),.029,12,[.541,.47,.358])
  // 横材はねじれた面の内側を通る。各竹との取付点ごとに向きを取り直す。
  for(const [l,r] of rails){
   let previous
   for(const t of [0,...stems.map(o=>o[0]),1]){
    const y=l+(r-l)*t,v=at(t,y)
    const inward=at(t+.001,y).sub(v).cross(at(t,y-.01).sub(v)).normalize()
    v.addScaledVector(inward,.046)
    // 竹と横材の重なりに沿う留め輪。中間の竹だけに限定。
    if(t>0&&t<1){
     pipe(at(t,y-.011),at(t,y+.011),.031,12,[.24,.184,.119])
    }
    if(previous)pipe(previous,v,.019,8,[.065,.047,.035])
    previous=v
   }
  }
 }
 // 外側の間に見える灰色の壁。元の色と座標を保ち、竹の直射光を奥の壁と分離する。
 const UV=new Float32Array(P.length/3*2+12)
 const uv=base.geometry.attributes.uv
 const wall=base.material.uniforms?.tex?.value
 if(!uv||!wall)return
 for(const i of [9098,9099]){
  const j=3*i
  for(let k=j;k<j+3;k++){
   const v=I[k],x=p.getX(v),y=p.getY(v),z=p.getZ(v)
   const side=Math.abs(x-238.367)<.002&&Math.abs(z+113.235)<.002
   const other=Math.abs(x-233.565)<.002&&Math.abs(z+113.667)<.002
   if((!side&&!other)||Math.min(Math.abs(y+.025),Math.abs(y-10.628))>.002)return
   UV.set([uv.getX(v),uv.getY(v)],P.length/3*2)
   J.push(P.length/3);P.push(x,y,z);N.push(-.08942,0,.995994);C.push(0,0,0)
  }
  remove.push(j)
 }
 const g=new T.BufferGeometry()
 for(const [label,data]of [['position',P],['normal',N],['color',C]])g.setAttribute(label,new T.Float32BufferAttribute(data,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue.getX(I[remove[0]])),1))
 g.setIndex(J)
 g.setAttribute('uv',new T.BufferAttribute(UV,2))
 const mat=light.material(0,null,[1,1,1],true,true,13)
 // 既存の壁のテクスチャを同じ有効期間だけ借りる。竹と横材は頂点色。
 mat.uniforms.tex={value:wall}
 mat.fragmentShader=mat.fragmentShader
  .replace('if(mapped)base=texture2D(tex,U).rgb;','if(mapped||col.r<.001)base=texture2D(tex,U).rgb;else if(col.r>.4){float grain02=texture2D(grain,vec2((P.x+.63*P.z)*6.2,P.y*.16)).g;base*=.924+.152*grain02;}')
  .replace('fixtures=facadeLight(P,n,view,base,sampleGrit);','fixtures=facadeLight(P,n,view,base,sampleGrit);if(col.r<.001)fixtures*=mix(1.,.205,smoothstep(.0,.96,P.y)*smoothstep(233.565,234.62,P.x)*(1.-smoothstep(236.72,238.367,P.x)));')
 const m=new T.Mesh(g,mat)
 m.name=name;m.userData.group=13
 for(const j of remove)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;meshes.push(m)
}
