// 細い角材だけに使用。実体の位置、照明、深度、影の形状は元の座標を使う。
// 左右の断面を投影し、画素と重なる区間の比率を前面一枚で合成する。
import * as T from './lib/three.module.min.js'

const beamVertex=`
  mat3 axes=mat3(viewMatrix)*mat3(modelMatrix)*mat3(instanceMatrix);
  // rails の横材は局所X、batch.bar の網線は局所Y。筐体や支柱を含む組には使わない。
  bool alongX=dot(axes[0],axes[0])>dot(axes[1],axes[1]);
  vec3 axis=alongX?axes[0]:axes[1];
  vec3 u=alongX?axes[1]:axes[0];
  vec3 vAxis=axes[2];
  vec3 offset=u*(alongX?position.y:position.x)+vAxis*position.z;
  vec3 spanEye=(viewMatrix*world).xyz-offset;
`
const finVertex=`
  mat3 axes=mat3(viewMatrix)*mat3(modelMatrix);
  vec3 axis=axes[1];
  // 15 mm 角。既存の隅から中心までのベクトルと、それに直交する対角線。
  vec3 offset=axes*vec3(rimOffset.x,0.,rimOffset.y);
  vec3 diagonal=axes*vec3(-rimOffset.y,0.,rimOffset.x);
  vec3 u=offset+diagonal;
  vec3 vAxis=offset-diagonal;
  vec3 spanEye=(viewMatrix*world).xyz-offset;
`
const head='varying vec4 partBand;\n'
const projection='gl_Position=projectionMatrix*viewMatrix*world;'
const tone='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
export function thinParts(mat,profile='mesh'){
  const fin=profile==='fin',rail=profile==='rail',bars=profile==='bars'
  if(!mat.vertexShader.includes(projection)||!mat.fragmentShader.includes(tone))return mat
  const viewport=new T.Vector4()
  mat.uniforms.partScale={value:new T.Vector4()}
  mat.vertexShader=head+'uniform vec4 partScale;\n'+(fin?'attribute vec2 rimOffset;\n':'')+
    mat.vertexShader.replace(projection,projection+`
  partBand=vec4(0.,1.,0.,1.)*max(.1,gl_Position.w);
  if(partScale.x>0.&&gl_Position.w>.1){
    `+(fin?finVertex:beamVertex)+`
    // 視点と軸を通る平面。手前と奥で投影幅が異なるので端点ごとに求める。
    vec3 planeN=cross(spanEye,axis);
    float axisLength=length(planeN.xy);
    if(axisLength>1.e-5){
      planeN/=axisLength;
      float scale=partScale.x/gl_Position.w;
      float halfSpan=.5*(abs(dot(planeN,u))+abs(dot(planeN,vAxis)))*scale;
      // 3px以上では位置も不透明度も原形。中心線の真上から見た端面は変えない。
      float blend=(1.-smoothstep(.75*partScale.w,1.5*partScale.w,halfSpan))*smoothstep(.015,.085,axisLength/max(.001,length(spanEye)*length(axis)));
      if(halfSpan>1.e-6){
        float d=dot(planeN,offset)*scale;
        float extra=d/halfSpan*(.5*partScale.z+partScale.y)*blend;
        gl_Position.xy+=planeN.xy*extra*vec2(projectionMatrix[0][0],projectionMatrix[1][1])/scale;
        // 透視補間を打ち消して、画面上の符号付き距離を線形に補間する。
        partBand=vec4(d+extra,halfSpan,blend*partScale.z,1.)*gl_Position.w;
      }
    }
  }`)
  mat.fragmentShader=head+mat.fragmentShader.replace(tone,tone+`
  if(partBand.z>0.){
    vec3 slice=partBand.xyz/partBand.w;
    float w=max(.0001,slice.z);
    float area=min(2.*slice.y/w,.5+(slice.y-abs(slice.x))/w);
    if(area<.001)discard;
    gl_FragColor.a=min(area,1.);
  }`)
  mat.side=T.FrontSide
  mat.transparent=true
  // 画素より細い横材は背景を隠さない。近くの笠木と横材の奥行きだけ scenery.js で補う。
  mat.depthWrite=false
  mat.onBeforeRender=(renderer,scene,camera)=>{
    renderer.getCurrentViewport(viewport)
    const height=camera.isPerspectiveCamera?viewport.w:0
    // 4標本ではハードウェアの境界処理がある。笠木の重なりと東広場の棒を別に扱う。
    const multi=renderer.getRenderTarget()?.samples>1
    let margin=multi?.46:0,width=1,limit=1
    // S12の15mm角は4標本のときだけ広がりを小さくし、近くで原形のまま描く。
    if(fin&&multi){margin=.19;width=.67;limit=.5}
    if(rail&&multi){margin=0;width=.5;limit=.5}
    if(bars){margin=multi?.22:0;width=.68;limit=multi?.66:1}
    mat.uniforms.partScale.value.set(.5*height*camera.projectionMatrix.elements[5],margin,width,limit)
  }
  return mat
}
