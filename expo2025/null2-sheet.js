// 主描画と鏡同士の二次反射で、同じ膜のたわみと法線を使う。
export const deformation=`
uniform vec4 flexion[4],strokes[4],twists,eastTwists;
uniform vec3 singleTravel,singleTilt;
uniform float annexAmount;
vec2 singleCentre(float panel){
  return panel<.5?vec2(7.01,1.13):vec2(13.079,1.11);
}
vec2 sheetAxes(vec2 uv,bool west){
  return west?uv-vec2(-3.015,6.30):vec2(-uv.x-1.01,uv.y-4.25);
}
vec2 supports(bool west,int k){
  float index=float(k);
  if(west)return vec2(-1.179+2.358*mod(index,2.),.806-1.612*step(2.,index));
  // 補正面の画素座標を60画素/mで戻す。右上は跡だけが見える。
  vec2 loc=k==0?vec2(81.,73.):(k==1?vec2(176.,81.):(k==2?vec2(80.,167.):vec2(176.,173.)));
  return vec2((loc.x-60.)/60.-1.01,(377.-loc.y)/60.-4.25);
}
// 接合部の境界。膜の外側へ別の円板を重ねない。
float contactEdge(vec2 uv,float panel){
  if(panel>4.5)return length(uv-vec2(1.98,3.205))-.14;
  if(panel>3.5)return 100.;
  if(panel<1.5)return length(uv-singleCentre(panel))-.082;
  bool west=panel>2.5;
  vec2 mid=sheetAxes(uv,west);
  float r=16.;
  for(int k=0;k<4;k++)r=min(r,length(mid-supports(west,k)));
  return r-(west?.101:.086);
}
float sheetHeight(vec2 uv,float panel){
  if(panel>3.5&&panel<4.5){
    // 反射方向の従来近似から作る仮の立体。符号と奥行きは実測ではない。
    vec2 q=(uv-vec2(-21.02,2.30))/vec2(1.985,2.109);
    float r=dot(q,q);
    return .16*annexAmount*exp(-6.*r)*(1.-smoothstep(.50,.91,r));
  }
  if(panel<1.5||panel>4.5){
    bool hanging=panel>4.5;
    vec2 uv0=hanging?vec2(1.98,3.205):singleCentre(panel);
    vec2 local=uv-uv0;
    float r=length(local);
    // 中央の円形接合部から固定辺まで。周囲の枠を動かさない。
    float fall=hanging?1.-smoothstep(.143,.824,r):1.-smoothstep(.093,.89,r);
    float travel=hanging?singleTravel.z:(panel<.5?singleTravel.x:singleTravel.y);
    float tilt=hanging?singleTilt.z:(panel<.5?singleTilt.x:singleTilt.y);
    return (travel+tilt*local.x)*fall*fall;
  }
  bool west=panel>2.5;
  vec2 mid=sheetAxes(uv,west);
  vec2 edge=west?vec2(2.012,1.969)-abs(mid):vec2(1.99,2.00)-abs(mid);
  if(!west)edge.x=min(edge.x,1.33-mid.x);
  float clampEdge=smoothstep(0.,.48,min(edge.x,edge.y));
  float z=0.;
  for(int k=0;k<4;k++){
    vec2 st=supports(west,k);
    vec2 local=mid-st;
    float r2=dot(local,local);
    float d=sqrt(r2+.00001);
    vec4 stroke=west?strokes[k]:flexion[k];
    float neck=smoothstep(.065,.154,d);
    float root=1./(1.+r2*9.);
    float load=mix(1.,pow(root,.88),neck);
    float tilt=dot(local,stroke.yz*vec2(.322,-.307))*root*root;
    vec2 xy=vec2(local.x*local.x-local.y*local.y,2.*local.x*local.y);
    float curl=dot(xy,vec2(stroke.w,west?twists[k]:eastTwists[k]))*root*root;
    z+=-stroke.x*load+tilt+neck*curl;
  }
  return z*clampEdge;
}
vec3 sheetNormal(vec2 uv,float panel){
  const float h=.008;
  float dx=sheetHeight(uv+vec2(h,0.),panel)-sheetHeight(uv-vec2(h,0.),panel);
  float dy=sheetHeight(uv+vec2(0.,h),panel)-sheetHeight(uv-vec2(0.,h),panel);
  vec2 slope=-vec2(dx,dy)*(.5/h);
  return normalize(panel<1.5?vec3(1.,slope.y,slope.x):vec3(slope,panel>2.5?1.:-1.));
}
`
export const sheetVertex=deformation+`
varying vec3 P,rest,axisN;
varying float faceNumber;
attribute float panel;
void main(){
  vec3 u=vec3(-.367,0.,.93),v=vec3(-.93,0.,-.367);
  vec3 outward=panel<1.5?u:(panel>2.5?v:-v);
  vec3 across=panel<1.5?v:u;
  rest=position;
  faceNumber=panel;
  vec2 st=vec2(dot(position-vec3(-16.434,0.,150.559),across),position.y);
  vec3 n=sheetNormal(st,panel);
  axisN=normalize(u*n.x+vec3(0.,n.y,0.)+v*n.z);
  P=position+sheetHeight(st,panel)*normalize(outward);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
