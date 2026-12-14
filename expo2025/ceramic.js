// スペイン館。正面の段床、陶板、奥の照明、庇の裏の集成材を分けて扱う。
export const kuroSurface=`
#ifdef FACADES
vec3 tidePosition(vec3 p){
  vec2 q=p.xz+vec2(42.77061,237.97895);
  return vec3(dot(q,vec2(-.9848864,.1732015)),p.y,dot(q,vec2(-.1732015,-.9848864)));
}
float tideStep(float y,float z){
  float run=z>=27.01?.151*(49.-z)+.391:3.756+.302*(27.-max(15.,z));
  return y-run;
}
float tideSun(float x,float z){
  // 蹴上と踏面に色が回り込む。上部中央の開口に合わせた下の半円。
  vec2 uv=vec2((x+.48)/8.01,(z-14.94)/10.86);
  uv.x=floor(uv.x*26.33+.5)/26.33;
  uv.y=ceil(uv.y*6.16-.45)/6.16;
  return 1.-step(1.02,dot(uv,uv));
}
float bevelTide(vec2 uv,vec2 tile){
  vec2 z=abs(fract(uv/tile+.5)-.5)*tile;
  vec2 a=fwidth(uv)+.0004;
  return max((1.-smoothstep(.0001,a.x+.0017,z.x))*.0025/(a.x+.002),
             (1.-smoothstep(.0001,a.y+.0017,z.y))*.0025/(a.y+.002));
}
vec3 ceramics(vec3 p,vec3 n,vec3 paint,vec3 fleck){
  vec3 k=tidePosition(p);
  float z=k.z,x=k.x,y=k.y;
  float face=dot(n.xz,vec2(-.1732,-.98489));
  float rel=tideStep(y,z);
  if(z>14.97&&z<49.371&&rel<.306&&rel>-.459&&y>-.01&&(face>.68||n.y>.75)){
    vec2 q=vec2(x,n.y>.75?z-.011:y);
    float wear=bevelTide(q,vec2(.2995,n.y>.75?.300:.1496));
    float stepIndex=clamp(floor((z-13.7)/6.04),0.,5.);
    vec3 tile=mix(vec3(.063,.336,.417),vec3(.51,.77,.723),stepIndex*.2);
    float sunDisc=tideSun(x,z);
    vec3 gold=vec3(.908,.586,.101)*(.871+.23*fleck.r);
    tile=mix(tile,gold,sunDisc);
    float tileID=fract(sin(dot(floor(q/.3),vec2(.2491,.7727)))*196.76);
    tile*=(.94+.063*tileID)*(.916+.172*fleck.g)*(1.-.372*wear);
    return tile;
  }
  if(z>40.4&&z<46.5&&y>1.177&&abs(x)>6.35&&z>=44.538&&z<=44.95){
    return mix(vec3(.177,.216,.219),vec3(.133,.688,.747),max(0.,face));
  }
  if(y>=7.368&&z> -4.3&&z<15.09){
    if(y<7.435&&n.y>.61)return vec3(.802,.518,.173)*(.89+.24*fleck.b);
    if(n.y<-.3||(abs(face)<.26&&y>7.98)){
      vec2 q=vec2(x*.069+z*.199,39.*y+z*3.41);
      float grain=.102*sin(q.y+fleck.g*1.79+.81*sin(q.x*35.6));
      return vec3(.672,.417,.219)*(.86+grain+.195*fleck.b);
    }
    if(face>.71&&z> -3.65){
      float seam=bevelTide(vec2(x,y),vec2(.3048,.17));
      return vec3(.034,.156,.207)*(.778+.34*fleck-.342*seam);
    }
  }
  return paint;
}
vec3 tideLight(vec3 p,vec3 n,vec3 raw,vec3 view){
  vec3 k=tidePosition(p);
  float z=k.z,x=k.x,y=k.y;
  float f=dot(n.xz,vec2(-.1732015,-.9848864));
  vec3 gold=vec3(1.,.471,.096),marine=vec3(.096,.929,1.38);
  vec3 c=raw*vec3(.148,.208,.324)*.481;
  // 入口の金属切文字。足元の照明は板の表と側面に当たる。
  if(z>40.1&&y>1.12&&abs(x)>5.31){
    float lamp=peak((z-44.772)*1.23);
    float lobe=.46+.54*peak(spacing(x+.781,2.3)*1.781);
    c+=raw*vec3(1.07,.851,.526)*lobe*(.41+1.211*sat(f))*lamp;
    c+=vec3(.78,.718,.542)*lamp*.182*peak(y-1.26);
  }
  if(z>14.96&&z<49.39&&y<7.433){
    float rel=tideStep(y,z);
    float arc=spacing(z-.011,2.);
    float lit=peak((arc-.951)*2.91);
    float sun=tideSun(x,z)*smoothstep(-.51,-.269,rel)*(1.-smoothstep(.253,.4,rel));
    float haze=.16+.21*lit+.153*peak(1.29*x);
    c+=raw*marine*haze*(.231+.54*abs(f)+.28*max(0.,n.y));
    c+=gold*(.126+.212*(1.-sat(n.y))+.077*lit)*sun;
    c+=gold*.113*peak((z-15.6)*.65);
  }
  if(y>6.88&&z<15.241){
    float openWidth=7.33*sqrt(sat(1.-pow(sat((y-7.4)/5.41),2.)));
    float inside=peak(max(0.,abs(x)-openWidth)*.433);
    float soft=peak((z-3.02)*.121);
    c+=raw*marine*(.078+.103*sat(f));
    c+=vec3(1.17,.183,.035)*(raw*.88+.184)*inside*soft*(.361+sat(-n.y)+.83*abs(dot(n.xz,vec2(.9848864,-.1732015))));
    if(y>7.37&&y<7.437)c+=vec3(.921,.308,.064)*soft*(.374+.391*inside)*(.74+.74*raw);
    c+=gold*.177*peak((y-7.36)*3.34)*peak(z*.052);
  }
  return c;
}
#endif
`
