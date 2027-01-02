// 共通部品: 細い割石を積んだ柄の、つやのない濃い灰色の外壁材（コモンズ棟）。画像は使わず、壁に沿った長さと高さ（m）から描く。
// 根拠は協会の360度実写 178-1（元の細かさの画像。段の高さ約4.5cm、石の長さ15〜35cm、縦の継ぎ目約0.91mごと）と 179-0。
// 使い方: シェーダーの main の前に slateGLSL を入れ、vec3 c=slateWall(vec2(壁に沿う長さ,高さ));
export const slateGLSL=`
float slateDot(vec2 p){return fract(sin(dot(p,vec2(12.7,78.23)))*4375.85);}
float slateMist(vec2 p){
  vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
  return mix(mix(slateDot(i),slateDot(i+vec2(1.,0.)),f.x),mix(slateDot(i+vec2(0.,1.)),slateDot(i+1.),f.x),f.y);
}
vec3 slateWall(vec2 m){
  vec2 px=max(fwidth(m),vec2(.0002));
  float near=1.-smoothstep(.012,.045,px.y),mid=1.-smoothstep(.05,.22,px.y);
  float row=floor(m.y/.045),y=fract(m.y/.045);
  // 段ごとに石の長さとずれを変える。所々で二段分の厚い石にする。
  float pair=step(.72,slateDot(vec2(floor(row*.5),3.)+floor(m.x/1.82)));
  float band=mix(row,floor(row*.5)+.37,pair);
  float len=mix(.15,.35,slateDot(vec2(band,11.))),x=m.x/len+slateDot(vec2(band,5.))*9.;
  float n=slateDot(vec2(floor(x),band)),k=slateDot(vec2(floor(x)*1.7,band+4.));
  float h=mix(y,(mod(row,2.)+y)*.5,pair),high=mix(.045,.09,pair);
  float below=1.-smoothstep(0.,.0045+px.y,h*high),above=1.-smoothstep(0.,.0045+px.y,(1.-h)*high);
  float side=1.-smoothstep(0.,.002+px.x,min(fract(x),1.-fract(x))*len);
  float rough=slateDot(floor(m*vec2(90.,260.)))-.5;
  float cloud=sin(m.x*2.3+3.*sin(m.y*1.7))*sin(m.y*5.1+1.3*sin(m.x*1.1));
  float tone=1.+(.17*(n-.5)+.07*(rough)*(1.-smoothstep(.002,.007,px.y)))*near+(.10*slateDot(vec2(floor(m.x/.55),floor(m.y/.09)))-.05)*mid+.035*cloud;
  // 元の細かさの実写では、段の線より、横に伸びた不ぞろいな濃淡が目立つ。
  float mist=.46*slateMist(m*vec2(7.,24.))*mid+.34*slateMist(m*vec2(19.,68.))*near+.20*slateMist(m*vec2(55.,150.))*(1.-smoothstep(.003,.012,px.y));
  tone+=.62*(mist-.23*mid-.17*near-.10*(1.-smoothstep(.003,.012,px.y)));
  tone*=1.-near*(.085*below+.045*side)+near*.045*above;
  float joint=abs(fract(m.x/.91+.5)-.5)*.91;
  tone*=1.-.30*(1.-smoothstep(.002,.004+px.x,joint))*min(1.,.006/px.x);
  return mix(vec3(.425,.390,.377),vec3(.408,.398,.408),k*near+.5*(1.-near))*tone;
}
`
// 波板。pitch 0.13m、山の高さ約4cm。world(長さ,高さ,出) が会場の座標を返す。
export function waveSheet(T,world,length,inner,outer,y,{pitch=.13,rise=.019,steps=8}={}){
 const n=Math.round(length/pitch*steps),P=[],J=[]
 for(let i=0;i<=n;i++){
  const u=i*pitch/steps,h=y+rise*Math.sin(i/steps*2*Math.PI)
  P.push(...world(u,h,inner),...world(u,h,outer))
  if(i)J.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setIndex(J);g.computeVertexNormals()
 return g
}
