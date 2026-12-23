// 着色の待機画面。竣工写真を各LED面の正面図に直し、絵柄の位置・大きさ・配色だけを式で描き直す。
// 写真に写らない範囲（天井の西端、床の大半、東の壁の南半分）は、写っている範囲の調子を延ばした推定。
export const COLOR={
// 天井。東の辺から西へ、南北に走る青い縞、赤黒い割れ目、乳白の塊と黒い輪郭の網、暗い破片の一帯。
ceil:`
vec3 idle(vec2 p){
  float X=p.x+4.375,Y=p.y+4.355,drift=t*.011;
  float mid=4.33+.16*sin(Y*1.7+.4)+.22*(fbm(vec2(Y*2.1,drift))-.5),side=X-mid;
  float v=threads(Y*1.2+.010*sin(X*.8+drift*3.)+.004*X),w=threads(Y*.62+9.+.006*X),fine=threads(Y*3.1+.03*n2(vec2(X*.6,Y*2.))+4.);
  float low=smoothstep(.3,3.,Y);
  // 割れ目の北側。上ほど濃い青で、半透明の面が重なる。
  vec3 a=mix(vec3(.02,.24,.70),vec3(.07,.58,.93),smoothstep(.36,.58,v+.20*low));
  a=mix(a,vec3(.005,.07,.36),smoothstep(.54,.38,w)*(1.-.75*low));
  a=mix(a,vec3(.40,.84,.97),smoothstep(.56,.74,v)*(.30+.55*low));
  a=mix(a,vec3(.22,.76,.96),.55*smoothstep(1.9,3.1,Y));
  vec4 o=cells(p*vec2(.95,.8)+vec2(3.+drift,1.)+.5*vec2(fbm(p*.9)-.5,fbm(p*.8+4.)-.5),1.);
  float leaf=hash(vec2(o.z,o.w)),haze=smoothstep(2.7,1.2,Y)*smoothstep(-.5,-1.,side);
  a=mix(a,leaf<.40?vec3(.02,.20,.31):leaf<.6?a*1.18+vec3(.02,.07,.08):a,haze*smoothstep(.0,.05,o.y)*.55);
  a+=vec3(.70,.84,.88)*haze*smoothstep(.62,.80,fbm(turn(p,.9)*vec2(1.6,4.2)))*.5;
  // 南側。橙の光から乳白、白と水色の縞へ抜ける。
  float r=max(side,0.);
  vec3 b=mix(vec3(.06,.60,.90),vec3(.42,.87,.98),smoothstep(.36,.60,v+.10*low));
  b=mix(b,vec3(.93,.98,1.),smoothstep(.57,.70,v)*(1.-.65*smoothstep(2.4,3.6,Y))*.85);
  b=mix(b,vec3(.03,.34,.72),smoothstep(.40,.30,fine)*(1.-.6*low)*.7);
  float deep=exp(-pow((Y-.24)/.12,2.))+exp(-pow((Y-.86)/.15,2.))+.7*exp(-pow((Y-1.52)/.06,2.));
  b=mix(b,mix(vec3(.02,.12,.52),vec3(.05,.34,.80),fine),min(1.,deep)*smoothstep(.70,.40,v)*smoothstep(.2,1.,r));
  float under=smoothstep(4.15,4.5,Y+.25*(v-.5))*smoothstep(.9,2.6,r+.5*(w-.5));
  b=mix(b,mix(vec3(.01,.12,.48),vec3(.08,.45,.84),smoothstep(.35,.7,v)),under);
  float cream=exp(-pow((Y-.52)/.20,2.))+.55*exp(-r*1.3)*smoothstep(2.6,.8,Y);
  b=mix(b,vec3(1.,.95,.89),min(1.,cream)*.9);
  vec2 sun=vec2(side-.32,(Y-.30)*1.15);
  b=mix(b,mix(vec3(1.,.44,.24),vec3(1.,.74,.60),smoothstep(.25,.75,length(sun))),(1.-smoothstep(.30,.95,length(sun)+.3*(v-.5)))*.95);
  vec3 c=mix(a,b,smoothstep(-.12,.12,side+.2*(v-.5)));
  c*=.70+.55*fine;
  // 割れ目。横へ伸びた破片が黒い輪郭で詰まる。
  float hw=.50-.24*smoothstep(1.2,2.7,Y),crack=(1.-smoothstep(hw-.10,hw+.06,abs(side+.5*(fbm(p*3.1)-.5))))*(1.-smoothstep(2.4,3.,Y));
  vec4 k=cells(vec2(X*4.6,Y*25.)+2.4*vec2(fbm(p*5.)-.5,fbm(p*5.+3.)-.5),1.);
  float id=hash(vec2(k.z,k.w));
  vec3 shard=id<.42?vec3(.58,.07,.10):id<.56?vec3(.92,.40,.32):id<.76?vec3(.03,.17,.24):id<.90?vec3(.32,.64,.74):vec3(.94,.88,.82);
  c=mix(c,shard*(.20+1.1*n2(vec2(X*5.,Y*62.)))*smoothstep(.02,.20,k.y),crack*(.80+.20*step(.25,n2(vec2(X*7.,Y*30.)))));
  // 乳白の塊。縁は溶けて入り組む。
  float cx=4.22+.13*(Y-3.)+.12*sin(Y*2.1),wide=mix(-.10,.70,smoothstep(2.4,3.7,Y))*(1.-.30*smoothstep(4.8,6.4,Y));
  float blob=wide-abs(X-cx)+.75*(fbm(p*1.9+vec2(3.,drift))-.5)+.20*(n2(p*7.)-.5);
  // 塊の周りの黒い輪郭の網。中は明るい水色か乳白。
  float ring=smoothstep(-1.35,-.15,blob)*smoothstep(2.3,3.1,Y)*(1.-smoothstep(5.6,6.4,Y));
  vec4 h=cells(p*3.3+1.1*vec2(fbm(p*2.3)-.5,fbm(p*2.1+5.)-.5),.95);
  float on=step(hash(vec2(h.z+3.,h.w)),ring*.95),line=max(1.-smoothstep(.02,.05+.13*n2(p*6.),h.y),.9*curl(p*3.1,7.)*step(.55,n2(p*2.6+8.)));
  float tint=hash(vec2(h.w,h.z+7.));
  vec3 fill=tint<.45?vec3(.58,.88,.95):tint<.75?vec3(.93,.95,.96):tint<.88?vec3(.55,.78,.80):mix(vec3(.9,.5,.8),vec3(.5,.9,.7),fract(h.x*3.));
  c=mix(c,mix(fill,vec3(.015,.05,.07),line),on*(.45+.55*line));
  // 塊から離れた暗い一帯。色の破片が横に並ぶ。
  float gloom=smoothstep(4.75,5.55,Y+1.3*(fbm(p*1.05+vec2(7.,drift))-.5)+.25*smoothstep(1.,3.,abs(X-4.3)))*(1.-smoothstep(-.12,.10,blob));
  vec4 g=cells(vec2(X*2.4,Y*4.4)+1.7*vec2(fbm(p*1.7)-.5,fbm(p*1.6+4.)-.5),.95);
  float pick=hash(vec2(g.z+3.,g.w+8.)),far=smoothstep(6.0,6.8,Y);
  vec3 night=mix(vec3(.006,.040,.055),vec3(.03,.24,.27),n2(p*1.9+3.)*n2(p*4.3)*(.7+.9*far));
  vec3 rock=pick<.10?vec3(.96,.38,.17):pick<.17?vec3(.72,.09,.12):pick<.27?vec3(.42,.80,.86):pick<.34?vec3(.10,.27,.76):pick<.42?vec3(.95,.86,.76):pick<.47?vec3(.72,.52,.82):vec3(.04,.20,.23);
  // 色の破片は群れになり、間は暗いまま。どれも横へ刷毛で引いたような筋が入る。
  float herd=smoothstep(.44,.60,fbm(vec2(X*.9,Y*1.5)+11.))*(1.-.35*far),brush=n2(vec2(X*2.2,Y*26.)+pick*9.);
  rock=mix(vec3(.03,.17,.20),rock,herd)*(.30+1.0*brush);
  c=mix(c,mix(night*(.6+.8*brush),rock,smoothstep(.03,.22,g.y+.10*(brush-.5))),gloom);
  c+=vec3(.62,.80,.82)*curl(vec2(X*1.5,Y*2.6),6.)*gloom*.55*step(.5,n2(p*1.7+2.));
  // 西寄りの大きな淡い破片。
  vec2 q=turn(vec2(X-2.6,Y-7.25),.35);
  float e=abs(q.x)/.80+abs(q.y)/.62+.35*(fbm(p*2.7)-.5);
  c=mix(c,vec3(.40,.78,.80)*(.72+.42*fbm(p*5.)),(1.-smoothstep(.96,1.02,e))*gloom);
  c=mix(c,vec3(1.,.93,.86)*(.90+.12*n2(p*4.))*(1.-.85*(1.-smoothstep(.05,.09,length(fract(p*3.7+.4*n2(p*9.))-.5)))*step(.80,hash(floor(p*3.7)))),smoothstep(-.02,.05,blob));
  return c;
}`,
// 床：黒に近い青緑の流れ。東寄りに、東西へ走る青と赤紫の縞の束がある。
floor:`
vec3 idle(vec2 p){
  float drift=t*.013;
  vec2 q=turn(p,.42);
  q=q+vec2(0.,.62*sin(q.x*.62+.6+drift)+.95*(fbm(q*.55+vec2(drift,3.))-.5));
  float v=threads(q.y*1.15),h=n1(q.y*2.3+1.);
  float thin=smoothstep(.57,.72,v)*(.25+.9*n2(q*vec2(.55,3.)));
  vec3 c=mix(vec3(.004,.014,.020),mix(ink(fract(h*3.1+.42)),vec3(.16,.52,.62),.45),clamp(thin,0.,1.)*.62);
  c+=vec3(.01,.12,.15)*smoothstep(.35,.7,n2(q*vec2(.4,1.9)+5.));
  c+=vec3(.04,.07,.40)*smoothstep(.70,.90,n1(q.y*5.3+8.))*smoothstep(.3,.8,n2(q*vec2(.3,1.)+2.));
  // 塊は縁に沿って同じ流線が密になる。
  for(int i=0;i<5;i++){
    vec2 m=i==0?vec2(-2.2,1.55):i==1?vec2(.35,2.75):i==2?vec2(2.55,-.35):i==3?vec2(-.75,-1.05):vec2(-2.9,-2.75);
    vec2 r=i==0?vec2(1.45,.50):i==1?vec2(1.05,.34):i==2?vec2(1.05,.44):i==3?vec2(.30,.18):vec2(.85,.34);
    vec2 g=turn(p-m-.06*vec2(sin(drift*3.+float(i)),cos(drift*2.+float(i)*2.)),i==0?.12:i==1?-.15:i==2?.62:i==3?-.4:.25);
    float e=length(g/r)-1.-.55*(fbm(g*1.9+float(i)*5.)-.5);
    vec3 dye=i==0?mix(vec3(.97,.72,.58),vec3(.90,.66,.74),smoothstep(-.6,.6,g.x)):i==1?mix(vec3(.80,.70,.88),vec3(.50,.82,.88),smoothstep(-.5,.7,g.x)):i==2?vec3(.36,.80,.86):i==3?vec3(.86,.14,.14):vec3(.96,.90,.80);
    float ring=smoothstep(.0,.75,e),band=.5+.5*sin(e*46.+2.*n2(p*2.));
    c=mix(c,mix(vec3(.06,.42,.48),vec3(.010),smoothstep(.2,.9,band)),(1.-ring)*step(0.,e)*.85*(i==3?.3:1.));
    c=mix(c,dye*(.84+.20*n2(p*3.)),1.-smoothstep(-.02,.015,e));
  }
  // 縞の束。西の端は細く閉じる。
  float along=smoothstep(-1.75,-2.35,p.y),x=(p.x-1.2)/(.30+.24*along);
  float s=threads(p.x*2.6+.02*sin(p.y*2.));
  vec3 dye=x<-.35?mix(vec3(.05,.25,.72),vec3(.25,.70,.92),s):x<.15?mix(vec3(.10,.20,.62),vec3(.88,.86,.96),smoothstep(.45,.65,s)):x<.55?mix(vec3(.55,.12,.45),vec3(.92,.45,.62),s):mix(vec3(.04,.20,.55),vec3(.30,.60,.88),s);
  c=mix(c,dye*(.45+.8*smoothstep(.36,.62,s)),along*(1.-smoothstep(.85,1.05,abs(x)))*.92);
  // 白い飛沫。
  float field=smoothstep(.50,.74,fbm(q*vec2(.8,1.7)+11.));
  c+=vec3(.86,.94,.96)*max(grain(p,.052,.26*field,0.),grain(p+3.1,.031,.30*field,1.))*.9;
  return c;
}`,
// モノリス：上から流れ込む色糸と、中央で噛み合う角の丸い石。左上に大きな水色の面。
slab:`
vec3 idle(vec2 p){
  float drift=t*.02;
  // 糸の流れ。上半分は右へ寄りながら石へ集まる。
  float fall=clamp((2.24-p.y)/1.05,0.,1.),xi=p.x-.52*fall*sqrt(fall)+.05*(fbm(p*2.3+drift)-.5);
  float v=threads(xi*2.9+.02*p.y),h=n1(xi*8.+3.);
  vec3 c=vec3(.006,.016,.024);
  vec3 silk=xi<-.24?mix(vec3(.50,.80,.95),vec3(.88,.86,.98),smoothstep(-.52,-.30,xi)):xi<.02?mix(vec3(.04,.18,.60),vec3(.30,.66,.94),v):ink(fract(h*2.7+.1));
  float lay=xi<-.24?smoothstep(-.60,-.50,xi)*(.78+.3*v):xi<.02?.35+.85*smoothstep(.40,.60,v):smoothstep(.57,.66,v)*(xi<.30?.95:.55)*smoothstep(1.,.5,xi);
  lay*=1.-smoothstep(.0,.10,abs(xi+.23)-.45)*0.;
  c=mix(c,silk,clamp(lay,0.,1.)*smoothstep(1.02,1.30,p.y));
  c=mix(c,vec3(.80,.12,.14),smoothstep(.05,.0,abs(xi+.13)-.012)*smoothstep(1.35,1.5,p.y)*(1.-smoothstep(1.75,1.9,p.y)));
  c=mix(c,vec3(.95,.90,.82),(1.-smoothstep(.006,.018,abs(xi-.36-.03*sin(p.y*9.))))*smoothstep(1.35,1.5,p.y));
  // 左上の水色の面と、縁の黒い切れ込み。
  float sky=(-.52-xi-.10*(fbm(p*3.)-.5))*2.;
  float cut=1.-smoothstep(.012,.03,abs(p.y-1.86-.35*(p.x+.75)+.12*sin(p.x*13.)));
  c=mix(c,mix(vec3(.12,.52,.88),vec3(.34,.82,.95),smoothstep(1.3,2.2,p.y+.3*p.x))*(1.-.85*cut),smoothstep(-.02,.05,sky)*smoothstep(1.36,1.46,p.y+.25*p.x));
  // 右上の暗い青緑。
  c=mix(c,vec3(.02,.17,.21)*(.5+n2(p*vec2(5.,2.))),smoothstep(.55,.70,p.x)*smoothstep(1.0,1.5,p.y));
  // 右下と左下へ抜ける糸の束。
  float low=smoothstep(.98,.72,p.y),bend=p.x-.78+.16*(1.-p.y)*(1.-p.y);
  float s=threads(bend*3.1+4.);
  vec3 dye=s<.5?vec3(.42,.06,.30):n1(bend*21.)<.4?vec3(.16,.34,.82):vec3(.96,.80,.88);
  c=mix(c,dye*(.35+.9*smoothstep(.38,.62,s)),low*(1.-smoothstep(.13,.20,abs(bend)))*.95);
  vec2 g=p-vec2(-.02,.72);
  float a=atan(g.x,-g.y),f=threads(a*1.5+7.);
  c=mix(c,ink(fract(n1(a*9.)*2.9+.3))*(.4+.8*f),smoothstep(.52,.64,f)*smoothstep(.55,.28,p.y)*step(p.x,.22)*.95);
  // 左下の青い陰と、白く細い筋の網。
  c+=vec3(.02,.09,.15)*smoothstep(.75,.2,length((p-vec2(-.35,.80))/vec2(1.,.8)))*(.4+n2(p*7.));
  float zone=smoothstep(1.30,1.05,p.y)*smoothstep(.12,.30,p.y);
  c+=vec3(.72,.82,.84)*max(curl(p*4.1+vec2(2.,drift),8.),curl(p*8.3,6.))*zone*.75;
  c+=vec3(.86,.90,.92)*max(grain(turn(p,.5),.027,.20*zone+.06,2.),grain(turn(p,1.1),.016,.16*zone+.05,3.))*.6;
  // 石。
  for(int i=0;i<14;i++){
    vec2 m=i==0?vec2(.16,1.22):i==1?vec2(.25,.82):i==2?vec2(.57,1.12):i==3?vec2(.50,.36):i==4?vec2(-.07,1.05):i==5?vec2(-.77,1.51):i==6?vec2(-.80,1.21):i==7?vec2(-.28,1.16):i==8?vec2(-.50,1.37):i==9?vec2(-.35,1.77):i==10?vec2(-.40,1.60):i==11?vec2(.14,.53):i==12?vec2(.17,.41):vec2(-.20,1.36);
    vec2 r=i==0?vec2(.225,.165):i==1?vec2(.185,.145):i==2?vec2(.095,.195):i==3?vec2(.31,.38):i==4?vec2(.085,.080):i==5?vec2(.20,.080):i==6?vec2(.165,.080):i==7?vec2(.11,.070):i==8?vec2(.09,.052):i==9?vec2(.11,.080):i==10?vec2(.055,.11):i==11?vec2(.07,.065):i==12?vec2(.065,.055):vec2(.10,.06);
    float k=i==0?.62:i==1?-.60:i==2?.42:i==3?.06:i==4?.7:i==5?-.62:i==6?-.52:i==7?.35:i==8?.5:i==9?-.3:i==10?.4:i==11?0.:i==12?.2:.6;
    vec2 e=abs(turn(p-m-.010*vec2(sin(drift*4.+float(i)*2.),cos(drift*3.+float(i))),k)),q=turn(p-m,k);
    if(i==3)e.x*=1.+.75*smoothstep(-.30,.38,q.y);
    e/=r;
    float z=pow(pow(e.x,3.4)+pow(e.y,3.4),.294)-1.;
    vec3 stone=i==0?mix(vec3(.22,.72,.92),vec3(.42,.84,.90),q.x*2.+.5):i==1?mix(vec3(.98,.72,.70),vec3(.70,.68,.96),q.y*3.4+.5):i==2?mix(vec3(1.,.80,.46),vec3(.99,.92,.74),q.y*2.5+.5):i==3?mix(vec3(1.,.90,.68),vec3(.97,.94,.90),q.y*1.5+.5):i==4?vec3(.18,.74,.88):i==5?vec3(.44,.06,.20):i==6?mix(vec3(.90,.10,.16),vec3(.52,.36,.86),q.x*2.6+.4):i==7?vec3(.90,.30,.28):i==8?vec3(.85,.10,.22):i==9?vec3(.99,.72,.56):i==10?vec3(.80,.76,.96):i==11?vec3(.98,.76,.34):i==12?vec3(.86,.18,.10):vec3(.62,.10,.30);
    float lo=min(r.x,r.y),edge=z*lo;
    c*=1.-.9*(1.-smoothstep(.004,.018,edge))*step(0.,edge);
    c=mix(c,stone*(.90+.12*n2(p*9.))+vec3(.12)*(1.-smoothstep(.0,.02,abs(edge+.012))),1.-smoothstep(-.006,.004,edge));
  }
  // 右の赤い石。横の割れ目で何枚にも分かれる。
  vec2 q=p-vec2(.84,1.0);
  float z=max(abs(q.x+.25*q.y)/.12,abs(q.y)/.24)+.30*(fbm(p*9.)-.5);
  c=mix(c,vec3(.95,.24,.13)*(.55+.6*smoothstep(.2,.4,abs(fract(p.y*14.+1.2*n2(p*8.))-.5))),1.-smoothstep(.92,1.,z));
  return c;
}`,
// 回廊。帯の左端から：花弁、縞の尾、ぼけた光、赤と青の波紋、白い網と水色の細胞、糸の幕、蝶。角を曲がって扇の幕、淡い水色の面。
side:`
vec3 petal(vec2 g,vec2 r,float warm){
  // 先の尖った花弁。芯は乳白、縁は橙から青へ変わる。
  float e=length(vec2(g.x/(r.x*(1.05-.62*smoothstep(-r.y,r.y,g.y))),g.y/r.y));
  vec3 c=mix(vec3(1.,.94,.86),mix(vec3(.99,.62,.46),vec3(.45,.86,.88),warm),smoothstep(.50,.90,e));
  c=mix(c,mix(vec3(.72,.10,.08),vec3(.10,.22,.62),warm),smoothstep(.86,1.02,e));
  return c*(1.-smoothstep(.98,1.12,e));
}
// 蝶の翅。付け根から広がる細い脈。
vec4 wing(vec2 g,vec2 r,vec3 vein,vec2 root){
  vec2 q=g-root;
  float a=atan(q.x,q.y),v=smoothstep(.38,.62,threads(a*1.7+7.)),l=length(q);
  float e=length(g/r)+.22*(fbm(g*3.)-.5)+.05*v;
  vec3 c=mix(vec3(.93,.98,1.),vec3(.36,.82,.90),smoothstep(.2,.95,e)*(.5+.6*v));
  c=mix(c,vein,v*.75*smoothstep(.1,.35,l)*(1.-smoothstep(.55,.95,e)));
  c=mix(c,vec3(.10,.22,.30),smoothstep(.84,1.,e)*.8);
  return vec4(c,1.-smoothstep(.95,1.03,e));
}
vec3 idle(vec2 p){
  float drift=t*.012;
  vec3 c=vec3(.003,.012,.020);
  float north=1.-smoothstep(12.45,12.55,p.x);
  // ぼけた光の粒。手前の大きなものほど柔らかい。
  float near=smoothstep(4.2,2.2,p.x)*north;
  for(int i=0;i<2;i++){
    float k=i==0?2.9:6.1;
    vec4 f=cells(p*k+vec2(drift*2.,float(i)*9.),.9);
    float id=hash(vec2(f.z,f.w+float(i)*5.));
    vec3 dye=id<.4?vec3(.20,.56,.62):id<.7?vec3(.30,.26,.62):id<.9?vec3(.10,.30,.66):vec3(.62,.80,.84);
    c+=dye*(1.-smoothstep(.05,.34+.26*near,f.x*(1.+.8*n2(p*5.))))*step(fract(id*7.),.62*near)*smoothstep(1.45,.75,p.y)*.9;
  }
  vec2 g=(p-vec2(.75,1.05))/vec2(.95,.72);
  c+=mix(vec3(.10,.40,.48),vec3(.66,.86,.88),smoothstep(.9,.1,length(g)))*(1.-smoothstep(.35,1.15,length(g)+.4*(fbm(p*1.7)-.5)))*.85;
  // 赤と青の波紋。
  float wave=sin((p.y+.22*sin(p.x*3.1)+.30*fbm(p*2.7+drift))*46.+4.*n2(p*3.)),band=exp(-pow((p.x-4.05-.35*(p.y-.7))/.52,2.))*smoothstep(1.55,1.0,p.y);
  c=mix(c,mix(vec3(.80,.06,.09),mix(vec3(.12,.16,.72),vec3(.92,.90,.95),n2(p*9.)),step(.52,n2(p*2.6+4.))),smoothstep(.15,.75,wave)*band*.95);
  // 白く桃色がかった網。泡の縁が途切れながらつながる。
  float web=smoothstep(4.1,5.0,p.x)*(1.-smoothstep(8.2,8.9,p.x))+smoothstep(20.3,20.9,p.x)*(1.-smoothstep(24.2,25.,p.x))*.7;
  vec4 h=cells(p*6.4+1.5*vec2(fbm(p*2.6+drift)-.5,fbm(p*2.4+7.)-.5),1.),m=cells(p*13.+2.*vec2(fbm(p*5.)-.5,fbm(p*5.+3.)-.5),1.);
  float cord=max(max(curl(p*2.3+vec2(drift,0.),9.),curl(p*4.7+5.,6.)*.9),(1.-smoothstep(.02,.085,h.y))*step(.62,n2(p*5.)));
  c+=mix(vec3(.92,.76,.72),vec3(.76,.80,.96),n2(p*3.))*cord*web*smoothstep(.36,.52,fbm(p*1.3+vec2(5.,0.)))*.9;
  // 水色の細胞。
  for(int i=0;i<6;i++){
    vec2 at=i==0?vec2(5.32,1.86):i==1?vec2(5.88,.84):i==2?vec2(7.22,1.78):i==3?vec2(6.85,1.22):i==4?vec2(22.55,1.30):vec2(23.85,.62);
    vec2 r=i==0?vec2(.62,.27):i==1?vec2(.54,.25):i==2?vec2(.44,.24):i==3?vec2(.18,.10):i==4?vec2(.42,.62):vec2(.50,.28);
    vec2 q=turn(p-at,i==1?.62:i==4?.3:.1);
    float e=pow(pow(abs(q.x)/r.x,2.6)+pow(abs(q.y)/r.y,2.6),.385)+.42*(fbm(p*3.4+float(i)*3.)-.5);
    c=mix(c,vec3(.01,.02,.03),1.-smoothstep(1.0,1.16,e));
    c=mix(c,(i==2||i==3?vec3(.30,.74,.76):mix(vec3(.34,.82,.90),vec3(.62,.93,.97),n2(p*2.3)))*(.88+.2*n2(p*8.)),1.-smoothstep(.93,.98,e));
  }
  // 下から立つ細い糸の幕。右ほど赤い。
  float lean=(p.x-7.25)/(1.+.42*p.y),hang=threads(lean*2.7);
  float curtain=smoothstep(-1.35,-1.0,lean)*(1.-smoothstep(.95,1.12,lean))*smoothstep(1.15,.55,p.y+.35*(n1(lean*9.)-.5));
  c=mix(c,mix(vec3(.90,.80,.84),lean>.45?vec3(.78,.14,.16):vec3(.52,.48,.74),n1(lean*31.))*(.4+.9*hang),smoothstep(.50,.62,hang)*curtain);
  // 花弁と、縞の入った尾。
  for(int i=0;i<3;i++){
    vec2 at=i==0?vec2(2.52,1.78):i==1?vec2(1.72,1.52):vec2(1.05,1.92);
    float a=i==0?2.75:i==1?2.35:2.6;
    vec3 b=petal(turn(p-at-.03*vec2(sin(drift*5.+float(i)),cos(drift*4.+float(i))),a),i==0?vec2(.40,.56):i==1?vec2(.13,.62):vec2(.24,.60),0.);
    c=mix(c,b,clamp(max(b.x,max(b.y,b.z))*3.,0.,1.));
  }
  vec2 tail=p-vec2(3.05,1.45);
  float bow=tail.y+.72*tail.x-.20*sin(tail.x*3.2),reach=smoothstep(-.10,.10,tail.x)*(1.-smoothstep(.85,1.05,tail.x)),half_=.05+.17*smoothstep(0.,.7,tail.x);
  c=mix(c,mix(mix(vec3(.62,.42,.34),vec3(.95,.90,.84),step(.5,fract(bow*17.))),vec3(.42,.34,.62),smoothstep(.4,.9,tail.x)*.7),reach*(1.-smoothstep(half_-.03,half_,abs(bow)))*.95);
  // 蝶。
  for(int i=0;i<2;i++){
    vec2 o=p-(i==0?vec2(9.75,1.0):vec2(21.35,1.12));
    if(i==1)o.x=-o.x;
    vec4 a=wing(turn(o-vec2(-.12,.62),.15),vec2(.52,.56),vec3(.55,.80,.86),vec2(.1,-.5)),b=wing(turn(o-vec2(-.64,-.06),-.15),vec2(.70,.56),vec3(.95,.40,.20),vec2(.62,.05)),d=wing(turn(o-vec2(.28,-.50),-.25),vec2(.74,.46),vec3(.70,.88,.92),vec2(-.3,.45));
    float show=i==0?1.:.8;
    c=mix(c,d.rgb,d.a*show);c=mix(c,a.rgb,a.a*show);c=mix(c,b.rgb,b.a*show);
  }
  // 桃色の細かな網の三角。
  float tip=1.-smoothstep(0.,.10,max((1.15-p.y)*.9+abs(p.x-11.75)*.95-.06,p.x-12.5));
  c=mix(c,mix(vec3(.62,.42,.50),vec3(.80,.78,.98),n2(p*4.))*(.25+.9*(1.-smoothstep(.03,.14,cells(p*vec2(9.,13.),1.).y))),tip*step(p.x,12.52)*.85);
  // 東の壁の扇の幕。白・水色・青の細い糸で、縁はほつれて粒になる。
  float a=(p.x-16.28)/(.87+.42*p.y),e=abs(a)+.16*(n1(a*47.+p.y*2.)-.5),s=threads(a*4.3),z=n1(a*41.+2.);
  vec3 veil=mix(vec3(.01,.05,.12),z<.44?vec3(.93,.97,.98):z<.70?vec3(.44,.82,.90):z<.82?vec3(.18,.42,.84):z<.95?vec3(.90,.76,.84):vec3(.80,.24,.20),smoothstep(.34,.52,s))*(.72+.45*n1(a*9.+5.));
  c=mix(c,veil,1.-smoothstep(.86,1.02,e));
  float fringe=smoothstep(1.55,1.02,e)*smoothstep(.92,1.02,e)*smoothstep(.55,1.6,p.y);
  c+=mix(vec3(.92,.94,.96),vec3(.22,.36,.92),step(.7,n2(p*5.)))*max(grain(p,.040,.62*fringe,3.),curl(p*5.,6.)*fringe);
  // 淡い水色の大きな面。
  vec2 q=(p-vec2(19.28,1.12))/vec2(.86,1.30);
  float pale=pow(pow(abs(q.x),5.)+pow(abs(q.y),5.),.2)+.34*(fbm(p*1.9)-.5);
  c=mix(c,vec3(.50,.80,.84)*(.92+.14*fbm(p*2.)),1.-smoothstep(.93,.97,pale));
  // 糸のほつれ。
  float loose=exp(-pow((p.x-20.65-.25*p.y)/.34,2.));
  c=mix(c,mix(vec3(.94,.82,.86),vec3(.55,.60,.92),z),smoothstep(.56,.64,threads((p.x-.25*p.y)*2.3))*loose*smoothstep(.2,1.4,p.y)*.9);
  return c;
}`}
