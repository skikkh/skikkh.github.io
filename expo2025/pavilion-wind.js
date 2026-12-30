// 屋外の竿旗と軒下の小旗に限定。会期の風速の記録がない時は、各館の元の垂れ方と取付方向を基準にする。
import * as T from './lib/three.module.min.js'
import {air,smooth,windResponse} from './flag-weave.js'
const fields=new WeakMap()
export function clothAir(light){
 if(fields.has(light))return fields.get(light)
 const flow=windResponse(light,0,0,3.3),v=new T.Vector3()
 let last
 const uniform={get value(){
   const t=light.uniforms.time.value
   if(t!==last){
     last=t
     const f=flow(t)
     const calm=1.02+.28*air(.43*t+1.6)
     const speed=f.external?f.speed:calm+(f.speed-calm)*smooth((air(.153*t+2.1)-.12)/.68)*smooth((t-3.5)/5)
     v.set(speed*Math.cos(f.heading),speed*Math.sin(f.heading),f.external?1:0)
   }
   return v
 }}
 fields.set(light,uniform)
 return uniform
}

// 長手方向の曲げ。r は同じ高さの支持点から元頂点への差、u は支持点から自由端までの割合。
// 風圧の増減と風下へ伝わる波で方向を変え、支持点からの距離を保つ。取付側への回り込みは制限。
export const windVertex=`
uniform vec3 clothVelocity;
float textileHash(float k){
  float x=fract(k*.1031);
  x*=x+33.33;
  return fract(x*(x+x))*2.-1.;
}
float textileNoise(float t){
  float h=floor(t),q=t-h;
  return mix(textileHash(h),textileHash(h+1.),q*q*(3.-2.*q));
}
vec2 textileAir(){
  vec3 w=vec3(clothVelocity.x,0.,clothVelocity.y);
  return vec2(dot(w,modelMatrix[0].xyz),dot(w,modelMatrix[2].xyz));
}
vec3 flyPanel(vec3 r,float u,float v,float key,float sec,float height){
  if(u<.00001)return vec3(0.);
  vec2 wind=textileAir();
  float speed=min(30.,length(wind));
  float load=speed*speed/(1.92+speed*speed);
  float travel=sec-length(r)/(.94+.61*speed);
  float slow=textileNoise(.79*travel+.17*key);
  float crease=textileNoise(3.42*travel+key+.21*v);
  float crinkle=textileNoise(6.17*travel+3.2*key+.29*v);
  vec2 along=normalize(r.xz+vec2(.000001,0.)),across=vec2(-along.y,along.x);
  float turn=clothVelocity.z*dot(wind,across)/max(.1,speed);
  float yaw=load*(.53*turn+.12*slow+(.068+.109*u)*crease+.049*crinkle);
  float slope=atan(r.y,max(.0001,length(r.xz)));
  float pitch=mix(-1.436,slope+.15+.15*slow+.079*crease+.041*crinkle,load);
  vec2 axis=cos(yaw)*along+sin(yaw)*across;
  vec3 open=length(r)*vec3(axis.x*cos(pitch),sin(pitch),axis.y*cos(pitch));
  if(speed>=2.66)return open-r;
  // 上留具を起点とした折り線。緯糸が下へ落ちるとき、縦の列は同じ量だけ落とさない。
  float w=length(r),drop=height*(1.-v);
  float theta=atan(w,drop);
  float fan=theta*1.91;
  float corrugation=1.-abs(2.*fract(fan+.21)-1.);
  float twist=(corrugation-.42)*.32+load*(.07*crease+.04*crinkle);
  float fore=w*(.128+.55*load+.026*textileNoise(key)+.052*load*slow);
  float side=w*twist;
  vec2 horizontal=axis*fore+vec2(-axis.y,axis.x)*side;
  float y=drop-sqrt(max(0.,w*w+drop*drop-dot(horizontal,horizontal)));
  vec3 folded=vec3(horizontal.x,y,horizontal.y);
  return mix(folded,open,smoothstep(1.34,2.66,speed))-r;
}
// オランダ館の別読込側から渡される関数名を維持。
vec3 flyCloth(vec3 r,float u,float v,float key,float sec){
  return flyPanel(r,u,v,key,sec,1.012);
}
`
export const streamers=windVertex+`
vec3 hangCloth(vec3 r,float v,float key,float sec){
  if(v<.00001)return vec3(0.);
  vec2 w=textileAir();
  float speed=min(30.,length(w)),load=speed*speed/(speed*speed+3.8);
  float t=sec-.144*v;
  float along=mix(.4,w.y/max(.1,speed),clothVelocity.z);
  float across=mix(.13,w.x/max(.1,speed),clothVelocity.z);
  float a=load*(.47*along+.193*textileNoise(t*2.7+.16*key)+.102*v*textileNoise(t*6.4+key));
  float b=load*(.123*across+.08*textileNoise(t*2.2+key));
  vec3 q=vec3(r.x,r.y*cos(a)+r.z*sin(a),r.z*cos(a)-r.y*sin(a));
  return vec3(q.x*cos(b)-q.y*sin(b),q.x*sin(b)+q.y*cos(b),q.z)-r;
}
`
export function movingStreamers(mat,light){
 mat.uniforms={...mat.uniforms,clothVelocity:clothAir(light)}
 mat.vertexShader=streamers+'uniform float time;\n'+mat.vertexShader.replace('world=modelMatrix*world;',`
  #ifdef USE_INSTANCING
    vec3 pin=(instanceMatrix*vec4(position.x,.5,0.,1.)).xyz;
    world.xyz+=hangCloth(world.xyz-pin,1.-uv.y,instanceMatrix[3].x*4.1+instanceMatrix[3].z*7.5,time);
  #endif
  world=modelMatrix*world;
 `)
}
