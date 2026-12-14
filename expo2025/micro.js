// 水・金属・洗い出しの一部を次のMITライセンスのライブラリから移植・改変。
// glsl-studies © 2026 Gökay Aydoğan / shader-skills © 2026 gokayfem
// ライセンスと第三者表示は lib/ に同梱。参照した作品名は各関数の直前に記載。
// シーン座標は m、時間は秒。反射、影、画素の占める面積は会場側から渡す。

// shader-skills / water.glsl
export const reflectiveInterface=`
float fresnelDielectric(float cosIncident, float etaIncident, float etaTransmitted) {
    float ci = clamp(abs(cosIncident),0.0,1.0);
    float ei = max(etaIncident,0.000001), et = max(etaTransmitted,0.000001);
    if (abs(ei-et)<0.0000001) return 0.0;
    float sinT2 = (ei*ei)/(et*et)*max(0.0,1.0-ci*ci);
    if (sinT2>=1.0) return 1.0;
    float ct = sqrt(max(0.0,1.0-sinT2));
    float rs = (ei*ci-et*ct)/max(ei*ci+et*ct,0.000001);
    float rp = (et*ci-ei*ct)/max(et*ci+ei*ct,0.000001);
    return clamp(0.5*(rs*rs+rp*rp),0.0,1.0);
}
vec3 beerTransmittance(vec3 extinction, float pathLength) {
    return exp(-max(extinction,vec3(0.0))*max(pathLength,0.0));
}
float causticLace(vec2 p, float time, float footprint) {
    vec2 q=p+0.22*vec2(sin(1.7*p.y+time),cos(1.3*p.x-0.7*time));
    float f=sin(2.9*q.x+q.y)+0.80*sin(2.6*q.y-1.2*q.x);
    float width=clamp(2.0*footprint,0.015,0.30);
    float line=1.0-smoothstep(0.055,0.055+width,abs(f));
    return mix(line,0.085,smoothstep(0.08,0.32,footprint));
}
`

// glsl-studies / liquids/lib/02_expanding_capillary_wave_packet.glsl
// 重力波と表面張力。分散関係の2次展開から変位、径方向勾配、曲率を求める。
export const residualDrops=`
vec3 capillary(float r,float a){
    float k=58.,g=9.81/.12,b=.000073/(.12*.12*.12);
    float w=sqrt(k*(g+b*k*k)), v=(g+3.*b*k*k)/(2.*w);
    float t=a*.235;
    float chirp=(3.*b*k-v*v)/w*100.*t;
    float R=sqrt(r*r+.0004), dr=r/R;
    float d=R-v*t, inv=1./(1.+chirp*chirp);
    float env=exp(-50.*d*d*inv)*sqrt(sqrt(inv));
    float ph=k*R-w*t-.5*atan(chirp)+50.*d*d*chirp*inv;
    float A=.00348*env*exp(-.24*t)*smoothstep(0.,.24,a)
           *(1.-smoothstep(2.58,3.3,a))*inversesqrt(sqrt(.0676+R*R));
    float f=k+100.*d*chirp*inv, l=-100.*d*inv-.5*R/(.0676+R*R);
    float c=cos(ph),s=sin(ph);
    float dl=-100.*inv+.5*(R*R-.0676)/((.0676+R*R)*(.0676+R*R));
    float dy=l*c-f*s, ddy=(l*l-f*f+dl)*c-(2.*l*f+100.*chirp*inv)*s;
    return A*vec3(c,dr*dy,dr*dr*ddy+.0004*dy/(R*R*R));
}
vec2 dripGradient(vec2 p,float elapsed,float footprint,float damp){
 float visible=1.-smoothstep(.003,.018,footprint);
 if(visible*damp<.004)return vec2(.0);
 vec2 pitch=vec2(.73,.81);
 vec2 cell=floor(p/pitch);
 vec2 seed=fract((cell*vec2(5.687,.871)+cell.yx*vec2(.1533,7.156))*.847);
 float age=mod(elapsed*4.25532+dot(seed,vec2(63.,213.3)),14.);
 if(age>=3.3)return vec2(0.);
 vec2 local=p-(cell+vec2(.382)+seed*.236)*pitch;
 float dist=length(local);
 if(dist>.264)return vec2(.0);
 vec3 wave=capillary(dist/.12,age);
 return wave.y*local/max(dist,.0001)*(.34*visible*damp)*(1.-smoothstep(.181,.264,dist));
}
`

// glsl-studies / urban/lib/06_exposed_aggregate_sidewalk_slab.glsl
// David Hoskins の Hash without Sine。石と石の間の細粒は近接時のみ計算。
export const microSurface=`
vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
}
vec3 hash32(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yxz + 33.33);
    return fract((p3.xxy + p3.yzz) * p3.zyx);
}
float urbanValue(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = woodSeed(i);
    float b = woodSeed(i + vec2(1.0, 0.0));
    float c = woodSeed(i + vec2(0.0, 1.0));
    float d = woodSeed(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float noise2(vec2 p){return urbanValue(p)-.5;}
vec4 cobble(vec2 p){
    vec2 uv=mat2(.96,.28,-.28,.96)*p*30.;
    uv+=.24*vec2(noise2(uv*1.36),noise2(uv*1.36+17.));
    vec2 base=floor(uv),f=uv-base;
    float a=9.,b=9.;
    vec2 id=base,delta=vec2(0.);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 o=vec2(x,y);
        vec2 q=f-o-.07-.86*hash22(base+o);
        float r=dot(q,q);
        if(r<a){b=a;a=r;id=base+o;delta=q;}
        else b=min(b,r);
    }
    vec3 seed=hash32(id+37.);
    vec2 axis=vec2(cos(seed.z*3.14159265),sin(seed.z*3.14159265));
    float k=dot(delta,axis);
    float rim=.425+.32*seed.y-sqrt(a+.72*k*k);
    float gap=.5*(sqrt(b)-sqrt(a))-.024;
    float blend=max(.19-abs(rim-gap),0.);
    float edge=min(rim,gap)-blend*blend/.76;
    float h=smoothstep(0.,.135,edge)*(.0028+.0020*seed.z-.004*a+.002*k);
    return vec4(h,seed.xy,edge);
}
vec4 gravel(vec2 p){
    vec4 a=cobble(p);
    if(a.w<0.){
        vec4 b=cobble(p*2.48+vec2(2.54,3.71));
        float keep=1.-smoothstep(-.039,0.,a.w);
        b.x*=.51*keep;
        b.w=min(b.w,-2.3*a.w);
        if(b.x>a.x)return b;
    }
    return a;
}
void washAggregate(inout vec3 base,inout vec3 n,vec2 point,float cover,float pixel,float damp){
 float near=1.-smoothstep(.0021,.0105,pixel);
 if(near*cover<.003)return;
 vec2 s=point*2.68;
 vec4 g=gravel(s);
 float grain=smoothstep(.004,.069,g.w);
 float detail=1.-smoothstep(.001,.006,pixel);
 float fine=noise2(point*361.);
 float pores=smoothstep(.245,.453,noise2(point*614.)+.16*fine);
 vec3 granule=mix(vec3(.293,.264,.246),vec3(.81,.755,.644),g.y);
 granule=mix(granule,vec3(.201,.22,.235),1.-smoothstep(.17,.295,g.z));
 granule=mix(granule,vec3(.711,.713,.72),smoothstep(.79,.97,g.z));
 float occlusion=.76+.24*smoothstep(.0,.0038,g.x);
 vec3 finish=mix(base*(1.-pores*.44*detail),granule,grain*.65);
 finish*=occlusion*(1.+.52*fine*detail);
 float wt=near*cover;
 base=mix(base,finish,wt);
 vec2 fall=vec2(dFdx(g.x),dFdy(g.x))*.60;
 vec2 dx=dFdx(point),dy=dFdy(point);
 float J=dx.x*dy.y-dy.x*dx.y;
 vec2 grad=vec2(fall.x*dy.y-fall.y*dx.y,dx.x*fall.y-dy.x*fall.x)*sign(J)/max(1.e-9,abs(J));
 grad=clamp(grad,-.38,.38)*wt*(.48+.41*detail)*(1.-.51*damp);
 n=normalize(n-vec3(grad.x,0.,grad.y));
}
// glsl-studies / metals/lib/01_radial_turned_brushed_aluminum.glsl
float fan(vec3 v,vec3 light,vec3 t,vec3 b,vec3 n,float width,float spread){
    vec3 h=v+light;
    float d=max(.15,dot(h,n));
    float a=dot(t,h)/(width*d), c=dot(b,h)/(spread*d);
    float q=a*a+c*c;
    return (.81*exp(-q)+.19/((1.+.32*q)*(1.+.32*q)))*smoothstep(.0,.42,dot(light,n));
}
vec3 brushedRail(vec3 n,vec3 v,vec3 p,vec3 base,float light){
 vec3 t=normalize(abs(n.y)>.994?vec3(.623,0.,.782):cross(n,vec3(0.,1.,0.)));
 vec3 b=cross(n,t);
 float groove=dot(p,b)*589.;
 float grain=noise2(vec2(groove,dot(p,t)*7.))*(1.-smoothstep(.16,1.,fwidth(groove)));
 float az=fan(v,sun,t,b,n,.068,.318)*light;
 vec3 lamp=normalize(vec3(.021,1.,.142));
 float overhead=fan(v,lamp,t,b,n,.091,.39);
 float lightStrip=exp(-abs(dot(reflect(-v,n),normalize(vec3(.142,1.,.541))))*8.);
 float edge=pow(1.-clamp(dot(v,n),0.,1.),4.);
 vec3 steel=atmosphere(reflect(-v,n))*(.072+.175*edge)*(1.-night*.61);
 steel+=vec3(.97,.92,.842)*(.245*az+.146*overhead+.085*lightStrip);
 steel+=night*vec3(.97,.747,.467)*(.246*overhead+.083*lightStrip);
 return steel*clamp(base*.79,.18,1.)*(.94+.35*grain);
}
`
