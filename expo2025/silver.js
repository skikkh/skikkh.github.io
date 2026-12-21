// 点群と立体の輪郭から作った三角形を束ね、鏡に映り込む次の壁を視線ごとに探す。
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {deformation} from './null2-sheet.js'
import {prepareReflections} from './null2-reflections.js'
export async function field(){
  const raw=await unpack('silver')
  if(raw.byteLength%4096)throw Error('鏡の反射面を読み取れません')
  const smooth=prepareReflections(raw)
  const t=new T.DataTexture(smooth,256,smooth.byteLength/4096,T.RGBAFormat,T.FloatType)
  t.magFilter=t.minFilter=T.NearestFilter
  t.unpackAlignment=1
  t.needsUpdate=true
  return t
}
export const optics=deformation+`
// 別棟の張出し下。集中する像の外側へ向かうほど、反射方向の補正をゼロにする。
vec2 annexSlope(vec3 q){
  vec2 v=(q.xy-vec2(-21.02,2.30))/vec2(1.985,2.109);
  float r=dot(v,v);
  float falloff=exp(-6.*r)*(1.-smoothstep(.50,.91,r));
  return v*(.49*annexAmount*falloff);
}
uniform highp samplerCube localScene;
uniform highp sampler2D silverField;
uniform vec4 secondaryLED[6];
uniform vec3 origin;
uniform float captureFloor;
const vec2 U0=vec2(-.367,.93);
const vec2 V0=vec2(-.93,-.367);
const mat3 axes=mat3(U0.x,0.,U0.y, 0.,1.,0., V0.x,0.,V0.y);
#ifdef SADDLE
 uniform float id;
#endif
const vec3 pivot=vec3(-16.434,0.,150.559);
vec4 item(int i){return texelFetch(silverField,ivec2(i&255,i>>8),0);}
#ifdef ACTUATOR
 varying float faceNumber;
#endif
vec4 closest(vec3 p,vec3 d,out float slot,float skip){
  float hit=64.;
  vec3 facing=vec3(0.);
  int row=-1;
  vec2 barycentric=vec2(0.);
  vec3 safe=mix(vec3(-1.),vec3(1.),step(vec3(.0),d))/max(abs(d),vec3(.000001));
  int at=0;
  int stop=int(item(1).w);
  slot=0.;
  for(int i=0;i<112;i++){
    if(at>=stop)break;
    vec4 a=item(at),b=item(at+1);
    vec3 lo=(a.xyz-p)*safe,hi=(b.xyz-p)*safe;
    vec3 enter=min(lo,hi),exitT=max(lo,hi);
    float nearAt=max(.016,max(enter.x,max(enter.y,enter.z)));
    float farAt=min(hit,min(exitT.x,min(exitT.y,exitT.z)));
    if(nearAt>farAt+.0001){at=int(b.w);continue;}
    at+=2;
    for(int j=0;j<3;j++){
      if(float(j)>=a.w)break;
      vec4 pt=item(at);
      vec3 u=item(at+1).xyz,v=item(at+2).xyz;
      at+=3;
      // 変形前の近似形状と、今見ている鏡の裏側との偽の交点を作らない。
      if(abs(pt.w-skip)<.01)continue;
      vec3 aux=cross(d,v);
      float det=dot(u,aux);
      if(abs(det)<1e-8)continue;
      vec3 line=(p-pt.xyz)/det;
      float x=dot(line,aux);
      if(x<0.||x>1.)continue;
      vec3 aux2=cross(line,u);
      float y=dot(d,aux2);
      if(y<0.||x+y>1.)continue;
      float z=dot(v,aux2);
      if(z>.016&&z<hit&&(pt.w<=0.||z>.361)){
        vec3 point=p+z*d;
        #ifdef ACTUATOR
          // EとFの元の平面は隣接区画と索引を共有。置換範囲でのみ自己反射を避ける。
          if(skip== -5.&&abs(point.z-12.106)<.018&&point.x> -23.&&point.x< -19.03&&point.y>.25&&point.y<4.468)continue;
          if(skip== -6.&&abs(point.z+.039)<.012&&point.x>.991&&point.x<2.95&&point.y>2.231&&point.y<4.061)continue;
        #endif
        if(point.y<2.228&&((abs(point.z+.038)<.015&&abs(point.x+4.069)<.97)||
          (abs(point.x-.981)<.012&&abs(point.z+13.03)<.985)))continue;
        hit=z;
        facing=cross(u,v);
        row=at-3;
        barycentric=vec2(x,y);
        slot=pt.w;
      }
    }
  }
  if(row>=0&&(slot==1.||slot==3.||slot==5.||slot==6.)){
    int i=row+textureSize(silverField,0).y*128;
    vec3 pn=item(i).xyz*(1.-barycentric.x-barycentric.y)+item(i+1).xyz*barycentric.x+item(i+2).xyz*barycentric.y;
    if(dot(pn,pn)>.01)facing=pn;
  }
  return vec4(facing,hit);
}
vec3 courtyard(vec3 p,vec3 ray,float rough){
  vec3 delta=p-origin;
  // 手前の舗装と鉛直な周辺建物を別々に視差補正する。
  vec3 s=mix(vec3(-1.),vec3(1.),step(vec3(0.),ray))*max(abs(ray),vec3(.0001));
  vec3 reach=(mix(vec3(-29.,-4.06,-42.),vec3(49.,34.,29.),step(vec3(0.),s))-delta)/s;
  float d=max(.01,min(reach.x,min(reach.y,reach.z)));
  vec3 coord=normalize(delta+ray*d);
  vec3 st=mix(coord,ray,smoothstep(.23,.7,ray.y));
  vec3 col=textureLod(localScene,st,rough).rgb;
  float lum=dot(col,vec3(.286,.626,.088));
  col=mix(col,vec3(lum*.989,lum,lum*1.012),mix(.413,.077,night));
  col+=vec3(4.,3.78,3.48)*pow(sat(dot(ray,sun)),1289.)*(1.-night)*(1.-after);
  return col;
}
vec3 closeLight(vec3 p,vec3 ray){
  if(ray.y>=.0)return vec3(0.);
  vec2 v=p.xz+ray.xz*((.21-p.y)/min(-.01,ray.y));
  float a=1.-smoothstep(1.,1.5,abs(v.x+2.04));
  float b=1.-smoothstep(.01,.24,abs(v.y-1.944));
  float c=(1.-smoothstep(.01,.16,abs(v.y-.042)))*(1.-smoothstep(7.4,9.6,abs(v.x)));
  float d=(1.-smoothstep(.01,.16,abs(v.y-5.94)))*(1.-smoothstep(1.93,2.09,abs(v.x+1.)));
  return vec3(.66,.795,.97)*(a*b*1.67+c+d);
}
vec3 cityRay(vec3 place,vec3 ray,float rough){
  vec3 pos=(place-pivot)*axes;
  vec3 d=normalize(ray*axes);
  float through=1.;
  vec3 radiance=vec3(0.);
  if(distance(cameraPosition,place)<68.){
    for(int j=0;j<2;j++){
      float slot;
      float skip=100.;
      #ifdef ACTUATOR
        if(j==0)skip=-1.-floor(faceNumber+.5);
      #endif
      #ifdef SADDLE
        if(j==0)skip=id;
      #endif
      vec4 intersection=closest(pos,d,slot,skip);
      if(intersection.w>=63.)break;
      pos+=intersection.w*d;
      if(slot>6.){
        vec4 color=secondaryLED[int(slot)-7];
        return color.rgb*color.a*through*(.72+night*1.29)+radiance;
      }
      vec3 n=normalize(intersection.xyz);
      if(slot<-.5){
        // 隣の鏡に映った膜の法線も同じ時刻で変える。交点は加速構造の静止面による近似。
        float panel=-slot-1.;
        n=sheetNormal(vec2(panel<1.5?pos.z:pos.x,pos.y),panel);
      }
      if(singleTravel.z>0.&&abs(pos.z+.039)<.012&&abs(n.z)>.99&&length(pos.xy-vec2(1.98,3.205))<.84){
        n=sheetNormal(pos.xy,5.)*sign(n.z);
      }
      if(annexAmount>0.&&abs(pos.z-12.106)<.018&&abs(n.z)>.99){
        vec2 q=(pos.xy-vec2(-21.02,2.30))/vec2(1.985,2.109);
        if(dot(q,q)<.91){
          // 二次反射でも直接見える別棟膜と同じ変位の法線を使う。
          // 反射の交点は従来通り静止面による近似。
          n=sheetNormal(pos.xy,4.)*sign(n.z);
        }
      }
      if(slot>.5){
        vec4 color=secondaryLED[int(slot)-1];
        radiance+=through*color.rgb*color.a*(.043+.116*night);
        through*=.91;
      }
      through*=.953;
      rough+=slot>.5?1.:.22;
      d=reflect(d,n);
    }
  }
  vec3 outRay=normalize(axes*d);
  vec3 city=courtyard(pivot+axes*pos,outRay,rough);
  float warm=exp(-.00161*dot(pos-vec3(0.,2.,3.),pos-vec3(0.,2.,3.)));
  float skyEdge=exp2(-max(0.,abs(outRay.y-.093)-.014)*26.);
  city+=night*(closeLight(pos,d)*1.41+vec3(.53,.348,.184)*warm*(.015+.28*skyEdge));
  return radiance+through*city;
}
vec3 reflectCity(vec3 p,vec3 n,float rough){return cityRay(p,reflect(normalize(p-cameraPosition),n),rough);}
`
