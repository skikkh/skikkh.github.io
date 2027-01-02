// 団体休憩所（52-6）。ぼやけた写真の壁を、黒い正面と白い断熱板の側面へ作り直す。
// 根拠: 協会の360度実写 28-0（正面と東の側面、夕方）、27-0（正面、日の当たる向きが違う）。寸法は元の外形と 28-0 の見え方の比。
// 窓、縦樋、正面の羽目の立体は event-walls.js にあるので足さない。ここは写真の残る面の塗り分けだけを受け持つ。
// 側面の板の幅1.0mは推定。裏側（北）の写真はない。
export const restHallGLSL=/* glsl */`
vec3 rest52(vec3 P,vec3 n,vec3 old,float dist){
  vec2 q=P.xz-vec2(123.8,95.4);
  float a=dot(q,vec2(.930,.367)),d=dot(q,vec2(.367,-.930)),w=clamp(dist*.0014,.002,.4);
  if(a<-1.3||a>11.4||d<-1.6||d>31.4||P.y<.03)return old;
  if(n.y>.7){
    float rib=1.-smoothstep(.02,.034+w,abs(fract(d/.5)-.5)*.5);
    return vec3(.696,.69,.650)*(1.-.16*rib*min(1.,.06/w));
  }
  if(n.y<-.7)return vec3(.10,.102,.11);
  // 正面から出た鉄骨の支柱と庇。
  if(d<-.10)return vec3(.348,.34,.334)*(1.-.10*step(3.3,P.y)*step(n.y,-.3));
  // 正面の羽目と、1階の右の引っ込んだ入口（間口4.7m、奥行き1.6m、天井3.3m）。
  if(d<.25||(P.y<3.35&&d<1.75&&a>5.&&a<9.9)){
    float board=(1.-smoothstep(.003,.007+w,abs(fract(a/.91)-.5)*.91))*min(1.,.014/w);
    float lap=(1.-smoothstep(.003,.007+w,abs(P.y-3.3)))*min(1.,.014/w);
    return vec3(.216,.21,.209)*(1.-.35*max(board,lap));
  }
  // 窓のガラスは元の暗さを残し、枠の外だけを白い板にする。
  if(P.y>5.45&&P.y<6.35&&dot(old,vec3(.3,.5,.2))<.30)return vec3(.13,.15,.17);
  float along=abs(dot(n.xz,vec2(.930,.367)))>.7?d:a;
  float joint=(1.-smoothstep(.004,.009+w,abs(fract(along/1.)-.5)))*min(1.,.018/w);
  float drip=1.-smoothstep(.0,.16,P.y);
  return vec3(.80,.81,.82)*(1.-.17*joint)*(1.-.35*drip);
}
`
