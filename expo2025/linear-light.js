import {Vector3,Vector4} from './lib/three.module.min.js'

// 棚下・窓枠・庇・階段で使う有限の線光源。地面の照度と、磨いた金物に返るハイライトを同じ灯具から求める。
export function areaRig(mobile){
 const count=mobile?9:16,all=[]
 const arr=()=>({value:Array.from({length:16},()=>new Vector4())})
 const uniforms={barCount:{value:0},barStart:arr(),barSpan:arr(),barFlux:arr(),barCenter:{value:new Vector4()}}
 const previous=new Vector3(999,0,0)
 let dirty=true
 function line(a,b,c,range=5,soft=.28,down=0){
   const va=new Vector3().fromArray(a),vb=new Vector3().fromArray(b)
   const center=va.clone().lerp(vb,.5),delta=vb.clone().sub(va)
   all.push({center,delta,va,range,soft,c,down,radius:.5*delta.length()+range})
   dirty=true
 }
 function update(p){
   if(!dirty&&previous.distanceToSquared(p)<.45)return
   previous.copy(p);dirty=false
   const closest=[]
   for(const f of all){
     const score=p.distanceTo(f.center)-f.radius
     if(score<41)closest.push({f,score})
   }
   closest.sort((a,b)=>a.score-b.score)
   const n=Math.min(count,closest.length)
   uniforms.barCount.value=n
   if(!n)return
   const center=new Vector3()
   for(let j=0;j<n;j++)center.add(closest[j].f.center)
   center.multiplyScalar(1/n)
   let r=0
   for(let j=0;j<n;j++){
     const {f,score}=closest[j],{va,delta,range,c,soft,down}=f
     const w=Math.min(1,(41-score)*.107)
     uniforms.barStart.value[j].set(va.x,va.y,va.z,1/(range*range))
     uniforms.barSpan.value[j].set(delta.x,delta.y,delta.z,soft*soft)
     uniforms.barFlux.value[j].set(c[0]*w,c[1]*w,c[2]*w,down)
     r=Math.max(r,center.distanceTo(f.center)+f.radius)
   }
   uniforms.barCenter.value.set(center.x,center.y,center.z,r*r)
 }
 return {uniforms,line,update,all}
}
export const localLight=`
uniform int barCount;
uniform vec4 barStart[16],barSpan[16],barFlux[16],barCenter;
vec3 nearFixtures(vec3 p,vec3 n,vec3 v,vec3 albedo,float smoothness){
  vec3 d0=p-barCenter.xyz;
  if(barCount==0||dot(d0,d0)>barCenter.w)return vec3(0.);
  vec3 sum=vec3(0.);
  for(int i=0;i<16;i++){
    if(i>=barCount)break;
    vec3 d=barStart[i].xyz-p;
    vec3 line=barSpan[i].xyz;
    float ll=max(.00001,dot(line,line));
    float along=-dot(d,line)/ll;
    vec3 l=d+line*sat(along);
    float r2=dot(l,l)+barSpan[i].w;
    float cutoff=1.-r2*barStart[i].w;
    if(cutoff<=.0)continue;
    float ndl=dot(n,l)*inversesqrt(r2);
    vec3 end=d+line;
    float fraction=2./(sqrt(dot(d,d)+barSpan[i].w)+sqrt(dot(end,end)+barSpan[i].w));
    float solidAngle=fraction*inversesqrt(r2);
    float facing=mix(1.,smoothstep(-.37,.64,l.y*inversesqrt(r2)),barFlux[i].w);
    float diffuse=clamp(.081+.919*ndl,.023,1.);
    vec3 h=normalize(v+normalize(l+vec3(.00001)));
    float spec=pow(sat(dot(n,h)),mix(9.,64.,smoothness));
    vec3 f=albedo*diffuse+spec*(.032+.251*smoothness);
    sum+=f*barFlux[i].rgb*(solidAngle*facing*cutoff*cutoff);
  }
  return min(sum,albedo*1.5+vec3(.145));
}
`
