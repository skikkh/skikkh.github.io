// カナダ館（56-0）の屋根、両側の壁、裏の棟。色は元の写真面の中央の値。空と影の写り込んだ写真の面を、白い膜の屋根と板の壁へ作り直す。
// 根拠: 大阪市の2025年の空中写真（昼。前の棟の屋根は白、裏の棟の屋根は薄い灰色）と、協会の360度実写 520-1（リングの下）。広場側の壁は H01 で直した。
// 裏の棟の壁は来場者から見えず、実写がない。薄い灰色の板としたのは推定。継ぎ目の間隔も推定。
export const canadaRearGLSL=/* glsl */`
vec3 rear56(vec3 P,vec3 n,vec3 old,float dist){
  vec2 r=P.xz-vec2(221.,102.),q=vec2(.765*r.x+.643*r.y,-.643*r.x+.765*r.y);
  if(q.x<-37.8||q.x>49.8||q.y<-.5||q.y>33.8||P.y<.1)return old;
  float w=clamp(dist*.0014,.002,.4);
  bool annex=q.x<-.2;
  if(n.y>.72){
    if(P.y<3.2)return old;
    vec2 g=annex?vec2(3.,3.):vec2(4.8,2.4);
    vec2 e=abs(fract(q/g)-.5)*g;
    float seam=(1.-smoothstep(.006,.014+w,min(.5*g.x-e.x,.5*g.y-e.y)))*min(1.,.022/w);
    float dust=.5+.5*sin(q.x*.37+1.3*sin(q.y*.29));
    return (annex?vec3(.808,.824,.816)*(.95+.07*dust):vec3(.867,.875,.886)*(.98+.02*dust))*(1.-.18*seam);
  }
  if(n.y<-.72)return annex?vec3(.52,.525,.53):old;
  float ahead=.765*n.x+.643*n.z;
  if(!annex&&(abs(ahead)>.6||q.x>41.))return old;
  float u=abs(ahead)>.7?q.y:q.x;
  float seam=(1.-smoothstep(.004,.010+w,abs(fract(u/2.4)-.5)*2.4))*min(1.,.018/w);
  float foot=1.-smoothstep(0.,.3,P.y);
  return (annex?vec3(.816,.824,.847):vec3(.855,.863,.875))*(1.-.15*seam)*(1.-.2*foot);
}
`
