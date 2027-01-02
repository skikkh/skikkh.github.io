// 中央南東の47群の5棟（カタール館、フランス館、ベトナム館とロボット＆モビリティステーション、UAE館、フェスティバル・ステーション）。
// 立体は元のまま、ぼやけた写真がそのまま見えていた面だけを、素材の塗りへ替える。形の写真や字は貼らない。
// 根拠: 協会の360度実写の高精細。カタール館 171・588・590・592・594・596・598、フランス館 172-4・173-0、
// ベトナム館とロボット館 167・171（真北と東）・168-0・594・600-0、UAE館 566-4・590-0・733-2。夕方の写真と日陰の写真の両方で見える色だけを使った。
export const empoweringGLSL=/* glsl */`
float hair47(float x,float pitch,float half47,float w){return (1.-smoothstep(half47,half47+w,abs(fract(x/pitch+.5)-.5)*pitch))*min(1.,2.*half47/w);}
// 灰色の割肌の横板。高さ約3.5cm、長さは不ぞろい。遠くでは平均へ戻す。
vec3 split47(vec2 q,float dist){
  float w=max(.0012*dist,.001),row=floor(q.y/.035),far=smoothstep(.008,.03,w);
  float shift=fract(sin(row*78.233)*43758.545),cell=floor(q.x/.33+shift*7.);
  float tone=fract(sin(cell*12.9898+row*37.719)*24634.633);
  float lap=hair47(q.y,.035,.0022,w)+.6*hair47(q.x+shift*2.31,.33,.0015,w);
  return vec3(.425,.421,.417)*mix((.86+.30*tone)*(1.-.35*min(lap,1.)),1.,far);
}
// カタール館。d は長辺、u は短辺。内側の赤茶の箱（|u|=6.1m、上端9.3m、d=-29.5〜24）と、外側の白い膜を位置で分ける。
vec3 sail47(vec3 P,vec3 n,vec3 old,float dist){
  vec2 q=P.xz-vec2(253.43788,62.68449);
  float d=dot(q,vec2(.9324023,.3614221)),u=dot(q,vec2(.3614221,-.9324023));
  if(abs(u)>11.2||d< -32.||d>32.||P.y<.03||P.y>14.6)return old;
  float w=max(.0012*dist,.001);
  bool boxed=abs(u)<6.3&&d> -29.8&&d<24.3&&P.y<(abs(n.y)>.7?9.75:9.45);
  // 箱の屋上の手すり。171の実写では、細い支柱と横線の間から空が見える。
  if(!boxed&&abs(u)<6.3&&d<-19.&&d> -29.8&&P.y<10.5&&abs(n.y)<.5){
    float along=abs(dot(n.xz,vec2(.9324023,.3614221)))>.7?u:d;
    float bar=max(max(step(10.34,P.y),step(P.y,9.50)),max(step(abs(fract(along/1.55)-.5)*1.55,.022),step(abs(fract(P.y/.21)-.5)*.21,.006)));
    if(bar<.5)discard;
    return vec3(.36,.36,.355);
  }
  // 離れて見る形は、梁が屋上まで板のように下がり、写真の色で塗られていた。梁の下は抜き、梁は近い形の木の色にそろえる。
  if(!boxed&&P.y>9.6&&abs(u)<(abs(n.y)<.5?6.25:6.4)&&d>-21.2&&d<(abs(n.y)<.5?23.35:23.7)){
    float crown=12.85+.0545*(d-1.4),bay=(d-1.45)/7.3;
    if(abs(n.y)<.5&&P.y<crown-.95&&(P.y>10.45||abs(u)<5.85))discard;
    if(P.y>11.2&&P.y>crown-1.&&(min(abs(abs(u)-6.05),abs(abs(u)-2.3))<.3||abs(fract(bay+.5)-.5)*7.3<.4))return dot(old,vec3(.3,.5,.2))<.28&&old.r>old.b*1.35?old:vec3(.314,.204,.125);
    if(n.y>.5&&(P.y<crown-.5||dot(old,vec3(.3,.5,.2))<.55&&!(dot(old,vec3(.3,.5,.2))<.28&&old.r>old.b*1.35)))return vec3(.42,.42,.41);
  }
  // 膜の丸い張り出しの上も、実物は開いている。
  if(!boxed&&P.y>10.3&&n.y>.7&&abs(u)<9.&&(abs(u)>=6.4||d>=23.7)&&d>-21.2&&d<27.&&(dot(old,vec3(.3,.5,.2))>.28||old.r<old.b*1.35))discard;
  // 膜の上の口に渡る茶色の梁は、元の色のまま残す（白い筋交いは元も白）。
  if(!boxed&&P.y>10.2&&old.r>old.b*1.35)return old;
  float dark47=dot(old,vec3(.3,.5,.2));
  // 離れて見る形では、膜の口の中と脚の間の開口が写真の暗い所として入っている。白く塗りつぶさない。
  if(!boxed&&P.y>9.6&&dark47<.55&&(abs(n.y)>.5||abs(u)<5.9))return mix(vec3(.30,.27,.25),vec3(.50,.40,.34),smoothstep(.20,.50,dark47));
  if(!boxed&&P.y<4.9){
    bool end47=abs(u)<=abs(d)*.33;
    float leg=end47?u/4.6:(d-1.555)/3.641,span=(fract(leg+(end47?0.:.0))-.5)*2.;
    float arch=(end47?4.5:3.5)*sqrt(max(0.,1.-pow(abs(span)*1.12,1.45)));
    if(P.y<arch&&abs(n.y)<.75)return mix(vec3(.115,.10,.092),vec3(.200,.140,.118),smoothstep(.25,1.4,P.y)*(1.-smoothstep(1.6,max(arch,1.8),P.y)));
  }
  if(boxed){
    if(abs(n.y)>.7)return P.y>8.?vec3(.42,.42,.41):vec3(.27,.20,.175);
    // 赤茶の横目の板。段ごとに継ぎ目をずらし、細い溝で切る。
    float along=abs(dot(n.xz,vec2(.9324023,.3614221)))>.7?u:d;
    float row=floor(P.y/1.2),shift=fract(row*.37+.13)*3.4,cell=floor((along+shift)/3.4);
    float cut=max(hair47(P.y,1.2,.012,w),hair47(along+shift+1.7,3.4,.012,w));
    float louver=0.,hole=0.,pane=0.;
    // 北の面の西の端。171を館の面へ起こして読んだ割り付け（右の角が d=-29.5）。
    if(u>5.5&&d<-19.6&&n.y<.5&&dot(n.xz,vec2(.3614221,-.9324023))>.7){
      float x=d+29.5,y=P.y;cell=floor(x/2.66)+floor(y/2.4)*3.;cut=0.;
      #define LEVEL47(h,a,b) cut=max(cut,(1.-smoothstep(.014,.014+w,abs(y-h)))*step(a,x)*step(x,b))
      #define POST47(v,a,b) cut=max(cut,(1.-smoothstep(.014,.014+w,abs(x-v)))*step(a,y)*step(y,b))
      LEVEL47(7.07,5.47,9.3);LEVEL47(5.99,0.,9.3);LEVEL47(4.79,0.,4.10);LEVEL47(4.79,5.47,9.3);LEVEL47(1.15,0.,3.9);
      POST47(7.53,7.07,9.3);POST47(4.13,5.99,9.3);POST47(5.50,0.,5.99);POST47(2.66,1.15,4.79);
      #undef LEVEL47
      #undef POST47
      louver=max(step(4.13,x)*step(x,7.53)*step(7.69,y)*step(y,8.37),step(2.69,x)*step(x,5.44)*step(2.53,y)*step(y,3.85));
      hole=max(step(3.9,x)*step(x,5.47)*step(y,2.45),step(2.66,x)*step(x,3.21)*step(1.15,y)*step(y,2.45));
      pane=step(4.10,x)*step(x,5.47)*step(4.69,y)*step(y,7.14);
    }
    float tone=fract(sin(cell*41.7+row*17.3)*917.3);
    float grain47=noise2(vec2(along*.9+cell*9.,P.y*58.))*.6+noise2(vec2(along*3.1,P.y*131.))*.4;
    grain47=mix(grain47,0.,smoothstep(.004,.02,w));
    vec3 wood47=vec3(.465,.335,.290)*(.93+.12*tone+.20*grain47)*(1.-.55*min(cut,1.));
    float slat=fract(P.y/.115);
    wood47*=1.-louver*.5*mix(step(slat,.45),.45,smoothstep(.03,.1,w));
    wood47=mix(wood47,vec3(.075,.07,.07),hole);
    float sash=max(1.-smoothstep(.02,.02+w,abs(P.y-6.06)),1.-smoothstep(.015,.015+w,abs(P.y-6.62)));
    wood47*=mix(1.,1.75,(1.-smoothstep(-.02,.22,dot(n,sun)))*(1.-max(after,night)));
    return mix(wood47,mix(vec3(.46,.55,.52),vec3(.16),min(sash,1.)),pane);
  }
  // 膜。光を通す白い布なので、日陰でも白く見えるよう反射率を1より少し高くする。むらのない白で、柱脚と頂部を結ぶ縫い目だけが細く見える。
  float run=abs(u)>abs(d)*.33?d-1.555:u;
  float seam=max(hair47(run,3.641,.012,w),.7*hair47(run-1.8205,3.641,.010,w));
  float weld=hair47(P.y-1.,2.4,.008,w);
  vec3 lit47=mix(vec3(1.),vec3(1.40,1.26,1.24),(1.-smoothstep(-.02,.22,dot(n,sun)))*(1.-max(after,night)));
  return lit47*vec3(1.08,1.055,1.06)*(1.-.05*seam-.02*weld);
}
// フランス館の屋上。白い屋根に、乾いた緑の植え込みの区画が並ぶ。区画の形は大阪市の空中写真を館の向きへ回して測った（誤差約0.3m）。
// 色は空中写真へ寄せず、元の3Dの写真面の色（面ごとの中央の値）のままにした。
// a は長辺（南西の角から北東へ）、b は短辺（南東の縁が0、北西が負）。
float bed47(vec2 q,float a0,float a1,float b0,float b1){vec2 e=min(q-vec2(a0,b0),vec2(a1,b1)-q);return min(e.x,e.y);}
vec3 crown47(vec3 P,float dist){
  vec2 h=P.xz-vec2(168.5,29.),q=vec2(.8807*h.x-.4737*h.y,.4737*h.x+.8807*h.y);
  float w=max(.0012*dist,.01),west=-9.,east=-9.;
  if(q.x<34.){
    west=max(bed47(q,.2,6.,-28.35,-15.1),max(bed47(q,.2,6.,-14.1,-1.6),bed47(q,.2,3.1,-14.1,-.65)));
    west=max(west,max(max(bed47(q,7.9,14.4,-26.9,-15.1),bed47(q,7.9,11.4,-27.6,-15.1)),bed47(q,7.9,14.4,-14.1,-2.2)));
    west=max(west,max(max(bed47(q,16.5,23.,-25.6,-15.1),bed47(q,16.5,20.,-26.3,-15.1)),bed47(q,16.5,23.,-14.1,-3.)));
    west=max(west,max(max(bed47(q,25.,31.6,-24.4,-15.1),bed47(q,25.,28.5,-25.1,-15.1)),bed47(q,25.,31.6,-14.1,-3.9)));
  }else{
    east=max(bed47(q,38.9,53.6,-24.,-8.7),max(bed47(q,38.9,56.3,-24.,-22.2),bed47(q,38.9,56.3,-18.7,-8.7)));
    east=max(east,max(bed47(q,38.9,41.6,-24.,-4.1),bed47(q,38.9,56.6,-5.,-4.1)));
    east=max(east,max(bed47(q,50.,66.7,-22.9,-22.35),bed47(q,50.,66.7,-17.7,-16.9)));
    east=max(east,max(max(bed47(q,50.,66.7,-15.3,-14.1),bed47(q,50.,66.7,-12.3,-10.8)),bed47(q,50.,66.7,-9.2,-8.7)));
  }
  float bed=max(west,east);
  float tuft=noise2(q*9.)*.5+noise2(q*23.)*.5,patch47=noise2(q*1.7);
  tuft=mix(tuft,.5,smoothstep(.02,.12,w));
  vec3 plant=mix(vec3(.471,.490,.431),vec3(.457,.471,.443),step(q.x,34.))*(.72+.48*tuft+.05*patch47);
  // 植え込みの縁の細い金物の見切り
  float rim=(1.-smoothstep(.04,.04+w,abs(bed)))*min(1.,.08/w);
  vec3 deck=vec3(.925,.941,.937)*(.97+.05*noise2(q*.8));
  return mix(mix(deck,plant,smoothstep(-w,w,bed)),vec3(.62),rim*.6);
}
// フランス館。らせん階段の奥の黒い鏡面の板。幅約0.9m、高さ約2.7mの割り付けは 172-4 の見え方からの概数。
// 白い布の立体は別にある。離れて見る形では布も写真だったため、明るい所を布の塗りへ替える。
vec3 drape47(vec3 P,vec3 n,vec3 old,float dist){
  if(n.y>.8)return P.y>11.25?crown47(P,dist):P.y>2.?vec3(.80,.80,.795):old;
  float w=max(.0012*dist,.001),along=dot(P.xz,normalize(vec2(-n.z,n.x)+vec2(1e-5)));
  // 館の向きの座標。北東の正面が a=70、らせん階段の奥の壁が a=58.5。明るさでなく場所で分ける。
  vec2 h=P.xz-vec2(168.5,29.),q=vec2(.8807*h.x-.4737*h.y,.4737*h.x+.8807*h.y);
  float front=.8807*n.x-.4737*n.z;
  // 光を通す白い布と磨いた金属の縁。日の当たらない面にも、裏からの光と床の照り返しが回って白く見える。
  vec3 glow47=mix(vec3(1.),vec3(1.62,1.46,1.43),(1.-smoothstep(-.02,.22,dot(n,sun)))*(1.-max(after,night)));
  if(front>.8&&q.x>69.2&&P.y>15.25){
    // 正面の上の縁。173では、つなぎ目の細い平らな白い金属の板。
    return glow47*vec3(.86,.865,.87)*(1.-.45*hair47(along,1.5,.004,w));
  }
  if(front>.8&&abs(q.x-58.5)<1.1&&P.y<15.3){
    float cut=max(hair47(along,.9,.004,w),hair47(P.y-.3,2.7,.004,w));
    return vec3(.108,.108,.112)*(1.-.5*cut);
  }
  float fold=sin(along*7.3+1.3*sin(along*2.1))*.5+.5;
  return glow47*vec3(1.02,1.01,1.)*mix(.84+.18*fold,.93,smoothstep(.04,.2,w));
}
// ロボット館の棟。灰色の面だけを替える。色のある看板とミャクミャクの絵には触れない。
vec3 station47(vec3 P,vec3 n,vec3 old,float dist){
  float hue=max(old.r,max(old.g,old.b))-min(old.r,min(old.g,old.b));
  float vivid=hue/max(max(old.r,max(old.g,old.b)),.05); // 暗い色の看板も残す
  float grey=(1.-smoothstep(.13,.19,hue))*(1.-smoothstep(.34,.46,vivid))*(1.-smoothstep(.60,.72,dot(old,vec3(.3,.5,.2))));
  vec3 fresh=n.y>.7?old:n.y<-.7?vec3(.20,.205,.21):split47(vec2(dot(P.xz,normalize(vec2(-n.z,n.x)+vec2(1e-5))),P.y),dist);
  return mix(old,fresh,grey);
}
// 南東の長い壁。写真には前に止まった屋台の赤い屋根と看板まで写り込んでいたので、壁、2階の窓、幕、格子窓だけを形で描く。
// 位置は元の写真から（s は館の角からの長さ）、色は同じ写真の面ごとの中央の値。黒い1階（s=-11.2より右）は168の高精細でも黒い板。
float in47(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
vec3 long47(float s,float y,float dist){
  float w=max(.0012*dist,.004);
  float rib=hair47(s,.28,.010,w);
  vec3 c=mix(vec3(.50,.545,.585),vec3(.585,.632,.670),smoothstep(3.,6.6,y))*(1.-.16*rib-.10*hair47(y-.4,2.2,.006,w));
  // 2階の横長の窓。白い板硝子と、開いた所の暗い硝子、下の水切り
  float up=in47(y,5.75,6.5,w);
  float pale=in47(s,-36.3,-32.1,w)+in47(s,-30.7,-26.5,w)+in47(s,-25.1,-21.9,w)+in47(s,-18.6,-15.4,w);
  float gap=in47(s,-41.9,-41.,w)+in47(s,-21.9,-21.,w)+in47(s,-19.6,-18.6,w);
  c=mix(c,vec3(.655,.705,.722),up*pale);
  c=mix(c,vec3(.40,.435,.47),up*gap);
  c*=1.-.30*in47(y,5.70,5.75,w)*min(1.,pale+gap);
  // 2階の右側は淡い赤のひだの幕。下に明るい横桁
  float drape=in47(s,-11.05,-4.1,w)*in47(y,4.6,7.1,w),ply=.5+.5*sin(s*23.+2.1*sin(s*5.3));
  ply=mix(ply,.5,smoothstep(.03,.14,w));
  c=mix(c,mix(vec3(.560,.440,.500),vec3(.735,.700,.720),ply),drape);
  float black=in47(s,-11.2,-3.,w)*(1.-smoothstep(4.25-w,4.25+w,y));
  c=mix(c,vec3(.128,.126,.125)*(1.-.45*hair47(s,.91,.005,w)),black);
  c=mix(c,vec3(.58,.62,.65),in47(y,4.25,4.58,w)*in47(s,-11.2,-4.,w));
  // 1階の格子窓2組。枠、縦桟、上の明るい欄間
  for(int i=0;i<2;i++){
    float t=s-(i==0?-19.25:-13.85),f=in47(t,0.,4.02,w)*in47(y,1.2,3.,w);
    float pane=max(in47(t,.38,1.05,w),max(in47(t,1.2,1.98,w),max(in47(t,2.45,3.05,w),in47(t,3.15,3.92,w))))*in47(y,1.33,2.72,w);
    vec3 g=mix(vec3(.30,.31,.35),vec3(.42,.40,.44),smoothstep(1.4,2.5,y));
    g=mix(g,vec3(.74,.75,.79),in47(y,2.56,2.66,w));
    c=mix(c,mix(vec3(.215,.215,.245),g*(1.-.35*in47(y,1.9,1.96,w)),pane),f);
  }
  return mix(c,vec3(.31,.33,.37),1.-smoothstep(.28-w,.28+w,y));
}
// フェスティバル・ステーションの脇の壁。171では、舞台側の柱と下の壁はつや消しの黒い板。
vec3 fest47(vec3 P,vec3 n,vec3 old,float dist){
  if(dot(n.xz,vec2(.53981,.84179))>.95){
    float s=dot(P.xz-vec2(222.3,30.5),vec2(.84179,-.53981));
    // 黒い戸（s=-38.7〜-36.5）は元の面のまま。右の看板と柱は下の式で分ける。
    if(s<-3.75&&P.y<7.1&&!(s>-38.72&&s<-36.42&&P.y<2.24))return long47(s,P.y,dist);
  }
  float hue=max(old.r,max(old.g,old.b))-min(old.r,min(old.g,old.b));
  // 看板の上から軒までの明るい帯。写真のままだったので、同じ写真面の中央値の色の波板にする
  if(dot(n.xz,vec2(.53981,.84179))>.95&&P.y>3.&&P.y<7.12&&hue<.16&&dot(old,vec3(.3,.5,.2))>.42)return vec3(.53,.557,.594)*(1.-.22*hair47(dot(P.xz,vec2(.84179,-.53981)),.2,.012,max(.0012*dist,.001)));
  if(n.y>.7||hue>.16||hue>.40*max(old.r,max(old.g,old.b))||dot(old,vec3(.3,.5,.2))>.50)return old;
  float w=max(.0012*dist,.001),along=dot(P.xz,normalize(vec2(-n.z,n.x)+vec2(1e-5)));
  return vec3(.128,.126,.125)*(1.-.45*max(hair47(along,.91,.005,w),hair47(P.y-3.,2.7,.005,w)));
}
// UAE館。屋根の縁の金物と、白い屋根。離れて見る形のガラスは写真を使わず、段ごとの桟とガラスの色で塗る。
float ridge47(float x){
  return x< -5.594?14.743-(x+5.594)*.4487:x<.395?14.743-(x+5.594)*.3762:x<6.373?12.49-(x-.395)*.2340:x<12.433?11.091-(x-6.373)*.1411:x<18.391?10.236-(x-12.433)*.0705:9.80;
}
vec3 eaves47(vec3 P,vec3 n,vec3 old,float dist){
  vec2 h=P.xz-vec2(269.231127,88.590045);
  vec2 q=vec2(-.900891*h.x-.4340454*h.y,.4340454*h.x-.900891*h.y);
  float w=max(.0012*dist,.001);
  // 屋根はめっき鋼板。空中写真では光って白く、リングの上の歩行動画 vpPcCDuBP5g（1333・1382・1388秒）では隣の白い膜の約半分の明るさの灰色。
  if(n.y>.7)return vec3(.52,.536,.55)*(1.-.10*hair47(q.x,.45,.010,w)-.05*hair47(q.x,6.,.012,w));
  if(n.y<-.5||P.y>ridge47(q.x)-.75)return vec3(.74,.755,.76);
  float along=abs(n.x*-.900891-n.z*.4340454)>.7?q.y:q.x;
  float bar=max(hair47(along-.15,6.,.12,w),hair47(P.y,2.83,.06,w));
  return mix(vec3(.30,.335,.35),vec3(.80,.82,.825),bar);
}
`
