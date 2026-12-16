// 西門の内側。t は上屋の長手、d は場内側。06OC95870B の縦断を排水境基準の比高で保持。
// 地図の標高原点が未整備のため、両端は既存の平面に戻す接続区間。
import * as T from './lib/three.module.min.js'
const u=.83236,v=.55424,norm=u*u+v*v
const x0=-589.42,z0=-286.10
const width=[-15,-12.5,-10,-7.5,-5,0,6,10,15,20,25,30,35,40,42.5,45,47.5,50,52.5,55]
const depth=[20.45,22,24,27.25,30,32,34,37,40,42,43.75]
const rise=[0,.022,.051,.097,.137,.161,.137,.089,.047,.021,0]
const nw=width.length
const y=(i,j)=>rise[j]*Math.min(1,(width[i]+15)/10,(55-width[i])/15)
const point=(t,d)=>[x0+(u*t-v*d)/norm,z0+(v*t+u*d)/norm]
export function westHeight(x,z){
  if(x< -630||x> -554||z< -278||z> -218)return 0
  const a=x-x0,b=z-z0,t=a*u+b*v,d=b*u-a*v
  if(t<=-15||t>=55||d<=20.45||d>=43.75)return 0
  let i=0,j=0
  while(t>width[i+1])i++
  while(d>depth[j+1])j++
  const s=(t-width[i])/(width[i+1]-width[i]),r=(d-depth[j])/(depth[j+1]-depth[j])
  return s+r<=1?y(i,j)*(1-s-r)+y(i+1,j)*s+y(i,j+1)*r:
    y(i+1,j+1)*(s+r-1)+y(i,j+1)*(1-s)+y(i+1,j)*(1-r)
}
// 既存サインの各頂点のみ地表へ。西門の文字域は同じ勾配内。
export function fitWestSign(sign){
  const p=sign.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const [x,z]=point(-p.getX(i)-sign.position.x,-p.getZ(i)-sign.position.z)
    p.setY(i,westHeight(x,z))
  }
  p.needsUpdate=true
  sign.geometry.computeVertexNormals()
}
// 1行目は100mmごとの積算ずれ、2行目は各列の端部ずれ。
// 残りはブロックごとの相対反射区分。欠測部は階調を加えない。
export const westFinish=`
    vec2 m=gateUV(P.xz,false)*vec2(1.,-1.);
    float sx=m.x+5.;
    float d=m.y;
    float cell=clamp(sx*10.,0.,599.999);
    int k=int(cell);
    float shift=mix(texelFetch(tex,ivec2(k,0),0).r,texelFetch(tex,ivec2(k+1,0),0).r,fract(cell));
    float colX=sx/.0746-(shift*255.-127.)/64.;
    int lane=clamp(int(floor(colX)),0,815);
    float code=floor(texelFetch(tex,ivec2(lane,1),0).r*255.+.5);
    float row=(d-20.5)/.2997-(code-128.)/252.;
    int rr=clamp(int(floor(row))+3,2,74);
    float level=floor(texelFetch(tex,ivec2(lane,rr),0).r*255.+.5);
    vec2 loc=vec2(colX,row);
    vec2 aa=max(vec2(.00008),fwidth(m)*.57);
    vec2 gap=(fract(loc+.5)-.5)*vec2(.0746,.2997);
    vec2 seam=(1.-smoothstep(max(vec2(0.),.0013-aa),.0023+aa,abs(gap)))*min(vec2(1.),.0021/aa);
    seam.y*=step(.5,code);
    float detail=1.-smoothstep(.012,.063,aa.x);
    float tone=(level-3.5)*.068*step(.5,level)*detail;
    float grit=texture2D(grain,m*.93).r;
    vec3 mixStone=vec3(.487,.508,.553)*(1.+tone)*(.79+.14*sampleGrit.r+.30*grit);
    float w=1.-smoothstep(37.7,38.4,d);
    w*=smoothstep(.0,.3,sx)*(1.-smoothstep(59.7,60.,sx))*smoothstep(20.49,20.53,d);
    // 上屋下や他区画に地表法線を伝えない。目地の斜面だけを近接で表現。
    vec2 bevel=sign(gap)*seam*(1.-seam)*.51*w*detail;
    n=normalize(n-vec3(.83236*bevel.x-.55424*bevel.y,0.,.55424*bevel.x+.83236*bevel.y));
    base=mix(base,mixStone*(1.-.46*max(seam.x,seam.y)),w);
`
export function westCourt(scene,light,shape,raw){
  const p=[],index=[]
  for(let j=0;j<depth.length;j++)for(let i=0;i<nw;i++){
    const [x,z]=point(width[i],depth[j])
    p.push(x,y(i,j),z)
    const a=j*nw+i
    if(i+1<nw&&j+1<depth.length)index.push(a,a+nw,a+1,a+nw,a+nw+1,a+1)
  }
  const corners=[[-15,20.45],[55,20.45],[55,43.75],[-15,43.75]]
  shape.holes.push(new T.Path(corners.map(([t,d])=>{
    const [x,z]=point(t,d)
    return new T.Vector2(x,-z)
  })))
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  if(raw.byteLength!==816*75)throw Error('西門の列別測量データが不正です')
  const data=new T.DataTexture(new Uint8Array(raw),816,75,T.RedFormat)
  data.needsUpdate=true
  const mat=light.material(1,data)
  mat.uniforms.mapped.value=false
  mat.uniforms.measuredWest.value=true
  const mesh=new T.Mesh(geo,mat)
  mesh.name='西門内側・舗装と排水勾配'
  scene.add(mesh)
}
