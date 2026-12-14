// 太陽の下部は陶板の端で階段状に切れる。灯具と色分けの境界は同一の式を使う。
export function goldWidth(z){
  const t=Math.max(0,(z-15.01)/12.24)
  return .30*Math.round(8.1*Math.sqrt(Math.max(0,1-t*t))/.30)
}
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
  float t=max(0.,(z-15.01)/12.24);
  float r=.30*floor(27.*sqrt(max(0.,1.-t*t))+.5);
  return (1.-step(26.,z))*(1.-step(r,abs(x)));
}
float bevelTide(vec2 uv,vec2 tile){
  vec2 z=abs(fract(uv/tile+.5)-.5)*tile;
  vec2 aa=fwidth(uv)+.00035;
  vec2 gap=(1.-smoothstep(vec2(.0004),.0023+aa,z))*(.0024/(aa+.0024));
  return max(gap.x,gap.y);
}
// 切文字の厚さ 80 mm。後ろの銀色の横桟と縦柱には文字の釉薬を回さない。
bool tideSign(vec3 k){
  if(k.x<0.)return k.x< -8.94&&k.x> -14.72&&k.z>44.794&&k.z<44.88&&k.y>1.895&&k.y<4.78;
  return k.x>6.93&&k.x<11.43&&k.z>44.734&&k.z<44.82&&k.y>2.39&&k.y<3.52;
}
bool tideBed(vec3 k){
  return k.z>43.256&&k.z<47.27&&(k.x< -7.59||k.x>5.18)&&k.y<.91;
}
bool tideFrame(vec3 k){
  return k.z>43.77&&k.z<44.88&&k.y>.889&&k.y<4.78&&
      ((k.x< -8.94&&k.x> -14.72)||(k.x>6.93&&k.x<11.43));
}
vec3 tideBlue(float z){
  if(z<19.)return vec3(.075,.372,.429);
  if(z<25.)return vec3(.093,.453,.51);
  if(z<31.)return vec3(.172,.559,.598);
  if(z<37.)return vec3(.344,.682,.679);
  if(z<43.)return vec3(.536,.763,.732);
  return vec3(.712,.848,.79);
}
// 階段右下の開口は正面軸に対し斜めに折れる。奥の引込みを含め実測した面だけ。
vec2 tideRecess(vec3 k){
  vec2 q=k.xz-vec2(9.793,18.373);
  return vec2(dot(q,vec2(.8502,-.52619)),dot(q,vec2(.52619,.8502)));
}
vec3 ceramics(vec3 p,vec3 n,vec3 paint,vec3 fleck){
  vec3 k=tidePosition(p);
  float z=k.z,x=k.x,y=k.y;
  float face=dot(n.xz,vec2(-.1732015,-.9848864));
  float rel=tideStep(y,z);
  if(x>5.2&&z>15.9&&z<20.4&&y<5.22){
    vec2 r=tideRecess(k);
    if(abs(r.y)<.007&&r.x>0.&&r.x<4.06&&y>.01&&y<5.156)
      return vec3(.239,.235,.211)*(.62+.7*paint);
    if(r.x> -3.78&&r.x<.01&&r.y<.01&&r.y> -2.38&&y<3.48)
      return vec3(.167,.143,.108)*(.892+.23*fleck.g);
  }
  if(tideBed(k)){
    if(n.y>.82)return vec3(.363,.336,.243)*(.69+.49*fleck.g);
    return vec3(.548,.565,.52)*(.96-.23*bevelTide(vec2(x,y),vec2(.30,.30)));
  }
  if(tideSign(k)){
    // 正面の青緑の粒状の仕上げ。遠景でのちらつきを抑える。
    vec2 cell=floor(k.xy*79.);
    float grain=fract(sin(dot(mod(cell,127.),vec2(3.271,5.43)))*1863.79);
    float rough=(grain-.5)*(1.-smoothstep(.004,.023,length(fwidth(k.xy))));
    return mix(vec3(.108,.223,.264),vec3(.127,.469,.513),sat(face))*
           (.814+.35*fleck.g+.47*rough)+max(0.,rough-.26)*.47;
  }
  if(tideFrame(k))return vec3(.55,.59,.58)*(.922+.121*fleck.g);
  if(z>14.99&&z<49.37&&rel<.28&&rel>-.43&&y>-.01&&(face>.68||n.y>.75)){
    bool floorFace=n.y>.75;
    vec2 q=vec2(x,floorFace?z-.011:y-(z<23.1?.046:.096));
    vec2 pitch=vec2(.30,floorFace?.30:.15);
    float edge=bevelTide(q,pitch);
    float id=fract(sin(dot(floor(q/pitch),vec2(.2491,.7727)))*196.76);
    vec3 sea=tideBlue(z);
    sea=mix(sea,vec3(.75,.86,.81),floorFace?.22:.0);
    if(!floorFace)sea*=vec3(.68,.83,.87);
    vec3 tile=mix(sea,vec3(.929,.687,.144),tideSun(x,z));
    tile*=(.955+.084*id)*(.928+.145*fleck.g);
    return mix(tile,vec3(.768,.783,.708),edge*.75);
  }
  if(y>=7.368&&z> -4.3&&z<15.09){
    if(y<7.435&&n.y>.61)return vec3(.888,.64,.248)*(.89+.24*fleck.b);
    if(n.y<-.3||(abs(face)<.26&&y>7.98)){
      vec2 q=vec2(x*.069+z*.199,39.*y+z*3.41);
      float grain=.102*sin(q.y+fleck.g*1.79+.81*sin(q.x*35.6));
      float lay=fract((y-.016)*16.);
      return vec3(.742,.469,.259)*(.82+grain+.195*fleck.b-.193*step(.88,lay));
    }
    if(face>.71&&z> -4.22){
      float seam=bevelTide(vec2(x,y),vec2(.3048,.17));
      return mix(vec3(.039,.19,.235)*(.812+.34*fleck),vec3(.55,.606,.632),.56*seam);
    }
  }
  return paint;
}

vec3 tideLight(vec3 p,vec3 n,vec3 raw,vec3 view){
  vec3 k=tidePosition(p);
  float z=k.z,x=k.x,y=k.y;
  float f=dot(n.xz,vec2(-.1732015,-.9848864));
  vec3 gold=vec3(1.19,.489,.087),marine=vec3(.052,.713,1.085);
  vec3 c=raw*vec3(.092,.129,.183);
  if(x>5.2&&z>15.9&&z<20.4&&y<5.22){
    vec2 r=tideRecess(k);
    if(abs(r.y)<.007&&r.x>0.&&r.x<4.06&&y>.01&&y<5.156){
      float reflectance=pow(1.-sat(abs(dot(n,view))),3.);
      float wash=.36+.58*peak((y-4.05)*.67)+.237*peak((r.x-2.93)*.88);
      return c+vec3(1.11,.579,.148)*wash*(.55+raw)*(1.-.72*reflectance);
    }
    if(r.x> -3.78&&r.x<.01&&r.y<.01&&r.y> -2.38&&y<3.48)
      return c+vec3(.382,.089,.015)*peak((r.y+2.37)*.93)*(.52+.38*sat(f));
  }
  if(tideBed(k))return c+raw*vec3(.761,.583,.292)*(.13+.73*peak((z-45.55)*2.1));
  if(tideSign(k)||tideFrame(k)){
    float u=x<0.?(x+14.69)/5.714:(x-6.95)/4.46;
    float nearLamp=peak(spacing(u-.125,.25)*12.);
    float beam=.58+.42*nearLamp;
    float fade=1.-.40*smoothstep(2.26,4.77,y);
    if(tideSign(k)){
      float grain=raw.g/.38;
      vec3 glaze=vec3(.385,.73,.727)*(.583+.481*grain);
      c+=glaze*beam*fade*(.43+.94*sat(f));
      c+=vec3(.206,.162,.095)*peak((y-1.96)*2.27)*beam;
      return c;
    }
    return c+raw*vec3(1.35,1.151,.861)*beam*fade*(.24+.71*sat(f));
  }
  if(z>14.99&&z<49.39&&y<7.433){
    float rel=tideStep(y,z);
    float sunTile=tideSun(x,z)*smoothstep(-.49,-.259,rel)*(1.-smoothstep(.24,.41,rel));
    float edge=peak(spacing(z-1.011,2.)*6.);
    float stair=smoothstep(-.46,-.27,rel)*(1.-smoothstep(.29,.51,rel));
    vec3 water=(raw+.07)*marine*(.082+.241*edge+.042*abs(f));
    vec3 reflection=gold*(.197+.31*edge+.172*sat(f))*(.6+.47*raw);
    c+=mix(water,reflection,sunTile)*stair;
    c+=gold*.116*peak((z-15.6)*.65);
  }
  if(y>6.88&&z<15.241&&z> -4.4){
    float openWidth=7.86*sqrt(sat(1.-pow(sat((y-7.4)/5.41),2.)));
    float inside=peak(max(0.,abs(x)-openWidth)*.433);
    float soft=peak((z-3.02)*.128);
    c+=raw*marine*(.06+.065*sat(f));
    c+=vec3(1.14,.193,.041)*(raw*.88+.184)*inside*soft*(.28+sat(-n.y)+.83*abs(dot(n.xz,vec2(.9848864,-.1732015))));
    if(y>7.37&&y<7.437)c+=vec3(1.06,.248,.063)*(.21+soft)*(.262+.54*inside)*(.66+.67*raw);
    c+=gold*.177*peak((y-7.36)*3.34)*peak(z*.052);
  }
  return c;
}
#endif
`
