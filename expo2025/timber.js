// 大屋根リング。GBRC No.1 と木材利用の公表資料を参照。
// UV の整数部は変換/木取り.py で部材の向きを判定。木目の一本ごとの揺らぎは推定。
export const timberShader=`
float woodSeed(vec2 cell) {
  vec3 p=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float filteredRings(float t,float pixel){
  float fade=1.-smoothstep(.166,.72,pixel);
  float late=smoothstep(.39,.92,cos(6.2831853*t));
  return mix(.264,late,fade);
}
vec3 glulam(vec2 source,vec2 ring,vec3 p,inout vec3 n,float dist){
  bool cutEnd=source.x>13.9;
  bool post=source.x>7.9;
  float east=step(-.515,ring.x/322.)*step(ring.x/322.,.256);
  vec3 tone=post?mix(vec3(1.532,1.519,1.562),vec3(1.581,1.604,1.665),east):vec3(1.334,1.231,1.181);
  vec2 metres=source/vec2(.203,.269);
  float variation=post?ring.x*.096+ring.y*.047:p.y*.17+ring.x*.014+ring.y*.075;
  float fluted=metres.y*(post?33.3333:31.25);
  float lamella=floor(fluted);
  float r0=woodSeed(vec2(lamella,post?31.:5.));
  float r1=woodSeed(vec2(lamella+1.,post?31.:5.));
  float px=clamp(fwidth(fluted),.003,2.);
  float board=fract(fluted);
  float margin=min(board,1.-board);
  float seam=(1.-smoothstep(.002,.022+px,margin))*min(1.,.039/px);
  // 原画は13段の床板。板間の溝を避け、節を含む中央部だけを抽出する。
  float strip=source.y*13.;
  float t=fract(strip);
  float fold=t;
  vec2 coord=vec2(source.x*.821+.24*sin(variation), (floor(strip)+.077+.846*fold)/13.);
  vec2 ddx=dFdx(source)*vec2(.821,.846);
  vec2 ddy=dFdy(source)*vec2(.821,.846);
  vec3 stock=textureGrad(wood,coord,ddx,ddy).rgb;
  vec2 along=vec2(source.x*1.115+.51,source.y*.89+.179);
  vec3 grainTint=texture2D(wood,along).rgb;
  stock=max(stock,stock*.65+grainTint*.31);
  float distanceFade=1.-smoothstep(9.,30.,dist);
  vec3 base=stock*tone;
  if(dist<32.){
    // 木口の波紋、板目、接着層。画面の1画素より細い夏目は面積平均に移る。
    vec2 face=metres+vec2(0.,(r0-.5)*.019);
    float wave=sin(metres.x*3.33+variation);
    float path=metres.y+.00073*wave+.00321*sin(metres.x*1.091+variation*.37);
    path+=.00019*cos(metres.x*12.67+variation);
    float rings=path*238.+.78*sin(path*114.)+.166*wave+.193*(r0-.5);
    if(cutEnd){
      vec2 origin=vec2(.263,-.129+lamella*.032);
      vec2 delta=vec2(mod(face.x,1./.203),metres.y)-origin;
      rings=length(delta)*213.+.46*sin(14.*delta.y+variation);
      base=mix(base,vec3(.595,.427,.269)*(.93+.15*r0),.45);
    }
    float late=filteredRings(rings,fwidth(rings));
    float grainDetail=1.+(.268-late)*.128;
    float band=mix(.958,1.041,mix(r0,r1,smoothstep(.93,1.,board)));
    float shade=mix(1.,band,1.-smoothstep(.35,1.12,px));
    base*=mix(1.,grainDetail*shade*(1.-.289*seam),distanceFade);
    vec3 woodN=textureGrad(woodNormal,coord,ddx,ddy).xyz*2.-1.;
    vec3 dir=post?vec3(.0,1.,.0):normalize(vec3(p.x,.0,p.z)+vec3(.0001));
    vec3 tangent=cross(n,dir);
    vec3 bump=tangent*(woodN.y*.53+seam*.125*sign(board-.5))+cross(tangent,n)*woodN.x*.42;
    n=normalize(n+bump*distanceFade);
  }
  float warm=.988+.028*cos(variation*2.15);
  return base*warm;
}
`
