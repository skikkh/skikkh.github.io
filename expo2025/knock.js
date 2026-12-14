import * as T from './lib/three.module.min.js'

// 映像で大きな膨らみを確認した箇所をパネルの縁からの比率で配置。
// 座標はパビリオンの直交軸での推定値。値は静止中の膜からの距離（m）。
const positions=[[-3.04,1.09,7.16],[-2.055,1.16,1.96],[-.16,3.54,7.96],[-.72,5.02,7.96]]
export const emitters=positions.map(([u,y,v])=>[-16.434-.367*u-.93*v,y,150.559+.93*u-.367*v])
// 先頭は立ち上がり。次に面番号、押し出し量、戻りまでの秒数。
// 待機列の録画の連打と、側面の録画で観察したねじれ。異なる撮影は別の区間に分ける。
const sequences=[
  [[27.68,0,-.118,.72],[28.50,0,-.144,.69],[29.19,0,.113,.48],[29.67,0,-.149,.58],
   [30.42,0,.11,.39],[30.95,0,-.151,.64],[31.63,0,.08,.5],[32.29,0,-.115,.81],
   [33.18,0,-.058,.34],[33.57,0,.089,.71],[34.55,1,-.092,1.7],[35.24,0,.051,1.24],
   [36.27,1,.056,.89],[37.03,0,-.035,.56]],
  [[7.72,2,.069,.81],[12.83,2,-.038,.65],[16.3,2,.047,.42],[23.29,3,.038,.68],
   [36.63,2,-.139,3.21],[38.37,3,.089,3.51],[41.24,2,.138,2.73],[44.11,2,-.096,1.66],
   [46.72,2,.111,2.07],[48.64,2,-.126,2.41],[51.42,3,-.086,4.67],[53.02,2,.091,3.45],
   [55.81,3,.094,2.7],[57.33,2,-.114,3.02],[60.16,2,.115,3.9],[61.33,3,-.061,2.71],
   [64.34,2,-.101,3.2],[68.71,2,.069,1.45],[72.92,2,.103,2.66],[75.61,2,-.154,3.87],
   [79.32,2,.12,2.74],[82.36,3,.105,2.57],[84.34,2,-.11,3.32],[85.46,3,-.103,2.64],
   [87.7,2,.117,2.86],[90.65,2,-.119,2.29],[93.41,2,.108,1.46],[95.11,2,-.092,1.32],[97.41,2,.071,1.39]],
  // 夜間の録画では人に隠れている。音圧から機構の動作を推論しない。
  []
]
const rise=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
export function impulses({scene,second},visit){
  for(const [at,k,h,duration] of sequences[scene]){
    const dt=second-at
    if(dt<0)break
    if(dt<duration+.65)visit(k,dt,h,duration,scene*200+at)
  }
}
export function deflect(state,uniform){
  for(const v of uniform)v.set(0,0,0,0)
  impulses(state,(k,t,depth,d)=>{
    const a=uniform[k],attack=Math.min(.33,d*.245)
    const onset=rise(t/attack)
    const release=rise((t-d*.668)/(d*.332))
    const after=Math.max(0,t-d*.946)
    const force=onset*(1-release)-.143*Math.sin(32.7*after)*Math.exp(-after*7.63)
    a.x+=depth*force
    a.y+=Math.abs(depth)*onset*(Math.exp(-t*3.65)+.69*Math.exp(-after*5.24)*release)
    a.z+=t*24.5
    a.w+=force*(.66*Math.sin(6.28*t/d)+.34*Math.sin(2.79*t))
  })
}
// フレーム上の頂点は固定。膜の変位の微分から反射用の法線を作る。
// 竣工写真の左側面。四つの引き込み位置は枠から計測し、相対位相は制御会社の映像。奥行きの実測値は未公表。
export const sheetVertex=`
varying vec3 P,rest,axisN;
varying float faceNumber;
attribute float panel;
uniform vec4 flexion[4],strokes[4],twists;
uniform float time,pulse;
float surface(vec2 st,float radius,vec4 drive){
  float x=length(st)/radius;
  float f=1.-smoothstep(.042,.999,x);
  float s=f*f;
  float tip=inversesqrt(1.+16.*x*x);
  float radial=drive.x*(.45+.55*tip);
  float folded=drive.w*.012*tip*sin(18.*x+drive.z*.11+2.*atan(st.y+.0001,st.x+.0001))*smoothstep(.053,.21,x);
  float wave=.09*drive.y*sin(25.*x-drive.z);
  float tremor=.00068*pulse*sin(22.*st.x+time*36.)*sin(16.*st.y-time*12.);
  return (radial+wave+folded+tremor)*s;
}
float heightAt(vec2 uv){
  if(panel<.5)return surface(uv-vec2(7.16,1.09),.985,flexion[0]);
  if(panel<1.5)return surface(uv-vec2(-2.055,1.16),.941,flexion[1]);
  if(panel>2.5){
    vec2 mid=uv-vec2(-3.015,6.30);
    vec2 edge=vec2(2.012,1.969)-abs(mid);
    float clampEdge=smoothstep(.0,.68,min(edge.x,edge.y));
    float z=0.;
    for(int k=0;k<4;k++){
      float index=float(k);
      vec2 st=vec2(-1.179+2.358*mod(index,2.),.806-1.612*step(2.,index));
      vec2 local=mid-st;
      float r2=dot(local,local);
      float d=sqrt(r2+.00001);
      vec4 stroke=strokes[k];
      // 支点近くの平坦部から、二軸の傾き、ひねり、張力で減衰する撓みへ。
      float neck=smoothstep(.056,.151,d);
      float root=1./(1.+r2*7.34);
      float load=mix(1.,pow(root,.785),neck);
      float tilt=dot(local,stroke.yz*vec2(.322,-.307))*root*root;
      vec2 xy=vec2(local.x*local.x-local.y*local.y,2.*local.x*local.y);
      float curl=dot(xy,vec2(stroke.w,twists[k]))*root*root*1.025;
      float angle=atan(local.y+.0001,local.x+.0001);
      float crease=sin(angle*7.+1.22*stroke.w-4.*d);
      z+=-stroke.x*load+tilt+neck*(curl+.033*stroke.x*root*crease);
    }
    return z*clampEdge;
  }
  return surface(uv-vec2(-.16,3.54),1.105,flexion[2])+
    surface(uv-vec2(-.72,5.02),1.115,flexion[3]);
}
void main(){
  vec3 u=normalize(vec3(-.367,0.,.93)),v=normalize(vec3(-.93,0.,-.367));
  vec3 outward=panel<.5?u:(panel<1.5||panel>2.5?v:-v);
  vec3 across=panel<.5?v:u;
  rest=position;
  faceNumber=panel;
  vec2 st=vec2(dot(position-vec3(-16.434,0.,150.559),across),position.y);
  const float h=.008;
  float dx=heightAt(st+vec2(h,0.))-heightAt(st-vec2(h,0.));
  float dy=heightAt(st+vec2(0.,h))-heightAt(st-vec2(0.,h));
  axisN=normalize(outward-(dx*across+dy*vec3(0.,1.,0.))*(.5/h));
  P=position+heightAt(st)*outward;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
export function adaptiveSkin(group,mobile,material){
  const vertices=[],plates=[],indices=[]
  let ready=false
  function face(position,index,offset,k){
    if(ready)return
    const a=new T.Vector3().fromBufferAttribute(position,index[offset])
    const b=new T.Vector3().fromBufferAttribute(position,index[offset+1]).sub(a)
    const c=new T.Vector3().fromBufferAttribute(position,index[offset+2]).sub(a)
    const n=k===3?(mobile?65:132):(mobile?24:44)*(k===1?3:2)
    for(let row=0;row<=n;row++){
      const width=n-row
      for(let col=0;col<=width;col++){
        const start=plates.length
        for(let j=0;j<3;j++)vertices.push(a.getComponent(j)+(b.getComponent(j)*col+c.getComponent(j)*row)/n)
        plates.push(k)
        if(col<width){
          indices.push(start,start+1,start+width+1)
          if(col<width-1)indices.push(start+1,start+width+2,start+width+1)
        }
      }
    }
  }
  function finish(){
    if(ready||!plates.length)return
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('panel',new T.Float32BufferAttribute(plates,1))
    geometry.setIndex(indices)
    geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.26
    const skin=new T.Mesh(geometry,material)
    skin.name='null²　待機列・ホルン側面の可動膜'
    group.add(skin)
    ready=true
    vertices.length=plates.length=indices.length=0
  }
  return {face,finish}
}
