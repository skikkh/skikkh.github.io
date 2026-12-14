// 同じ駆動信号を発光体と濡れた床の照度の評価に渡す。
export const iris=`
vec3 irisColor(float second,float number,float hour){
  float cycle=mod(second+number*.44,44.);
  float ruby=smoothstep(8.,11.,cycle)*(1.-smoothstep(18.,23.,cycle));
  float violet=smoothstep(12.,19.,cycle)*(1.-smoothstep(28.,30.,cycle));
  float amber=1.-smoothstep(3.,9.,cycle);
  vec3 led=mix(vec3(.146,.372,1.1),vec3(1.43,.035,.088),ruby);
  led=mix(led,vec3(.686,.116,1.36),violet);
  return mix(led,vec3(1.36,.391,.026),amber*(1.-hour));
}
float irisPhase(float second,float number){
  float cycle=mod(second+number*.44,44.);
  return 1.-smoothstep(32.,33.,cycle)*(1.-smoothstep(37.,39.,cycle));
}
`
export const reflectedIris=iris+`
vec3 irisFall(vec3 p,vec3 n,vec3 v,vec3 center,vec3 axis,float k,float brilliance){
  vec3 delta=p-center;
  float rr=dot(delta,delta)+1.;
  vec3 outgoing=delta*inversesqrt(rr);
  float beam=smoothstep(.39,.991,dot(outgoing,axis));
  float lobe=pow(sat(dot(n,normalize(v-outgoing))),mix(26.,75.,rain));
  vec3 tint=irisColor(time,k,night)*irisPhase(time,k);
  vec3 c=mix(tint,vec3(.95,1.,1.),.294);
  return c*(brilliance/rr)*beam*max(.02,-outgoing.y)*(.17+lobe*(.6+3.19*rain));
}
vec3 forecourt(vec3 p,vec3 n,vec3 v,vec3 base){
  vec3 indirect=irisFall(p,n,v,vec3(-19.086,9.31,149.351),vec3(-.749,-.577,.325),1.,53.);
  indirect+=irisFall(p,n,v,vec3(-17.329,2.272,157.84),vec3(-.93,.0,-.367),5.,12.);
  indirect+=irisFall(p,n,v,vec3(-25.474,4.25,146.164),vec3(-.367,.0,.93),6.,16.);
  indirect+=irisFall(p,n,v,vec3(-28.552,6.289,142.874),vec3(-.367,.0,.93),3.,15.);
  vec2 x=p.xz-vec2(-18.43,149.22);
  float warm=1./(1.+dot(x,x)*.016);
  return indirect*(.51+base*2.)+base*(vec3(.391,.304,.226)*warm+vec3(.14,.153,.189));
}
`
