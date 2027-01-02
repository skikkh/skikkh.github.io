// トイレ棟で使う面の質感を、金属板と同じ1つの式にまとめる（トイレ担当W）。式の種類を増やさないため、棟ごとの方位は変数で渡す。
// 「灯の下」は、日中も灯りがついている入口の中の白い壁（ext-w-metal.js の finish.room）。
// 「石目」は縦と横に継ぎ目のある石目柄の外壁板。place は壁の向きで、長さに継ぎ目の位置を入れる（1〜2=幅1mの板で横の継ぎ目あり、3〜4=継ぎ目の間が4mの縦長の板）。
// 「灯」は線状の灯り。「灯の下」と同じ種類で、fill の値だけ大きくして光らせる。
// 種類の番号は材質ごとの変数 wKind。0は頂点に持たせた番号（ext-w-metal.js の finish）を使う。
export const kindOf={灯の下:7,水:9,板:10,波板:11,床:12,梁:13,板壁:14,砂:15,白石:16,石目:17,灯:7,室内の杉:18}
export const kinds=`if(wMode<9.5){
base=vec3(.115,.098,.078);
      // 池の底の玉石。大小2段の丸い石を重ね、大きい石のすき間から小さい石がのぞく。色みは別のカメラ2台（VaeIOBhszuo、7dlElxq2uVA）の赤:緑:青に合わせた。
      vec3 bedW=vec3(.21,.168,.115);float seen=1.;
      for(int s=1;s>=0;s--){float k=s==0?1.:2.3;vec2 q=P.xz*vec2(5.6,7.0)*k+.9*vec2(noise2(P.xz*1.7*k),noise2(P.zx*1.9*k+5.))+float(s)*3.7;vec2 c=floor(q);float m=9.,m2=9.,id=0.;
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 g=c+vec2(float(i),float(j));vec2 o=vec2(noise2(g*3.17+1.3),noise2(g*5.71+7.9));float d=length(g+o-q);if(d<m){m2=m;m=d;id=noise2(g*2.3+4.4);}else if(d<m2)m2=d;}
        seen=1.-smoothstep(.35,1.5,fwidth(q.x)+fwidth(q.y));
        float body=smoothstep(.04,.20,m2-m)*(1.-smoothstep(.56,.70,m)),dome=1.-.42*smoothstep(.10,.62,m);
        vec3 peb=mix(vec3(.43,.35,.245),vec3(.72,.585,.41),smoothstep(-.3,.35,id));peb=mix(peb,vec3(.57,.52,.45),smoothstep(.12,.3,noise2(vec2(id*37.,2.))));
        bedW=mix(vec3(.45,.36,.25),mix(bedW*(s==0?.80:1.),peb*dome*(.78+.44*noise2(P.xz*23.)),body),seen);}
      base=bedW*(.655+.29*noise2(P.xz*.8+2.));
      {vec3 wn=normalize(n+vec3(.018*(noise2(P.xz*9.)-.5),0.,.018*(noise2(P.zx*8.+3.)-.5)));
      float fr=.03+.97*pow(1.-sat(dot(view,wn)),5.);base=mix(base,atmosphere(reflect(-view,wn)),fr*.75);}
      gloss=.5;
      }else if(wMode<10.5){
{vec2 dW=P.xz-vec2(67.75,-178.53);vec2 lW=vec2(dW.x*.997516+dW.y*.070442,dW.y*.997516-dW.x*.070442);
      float bW=lW.x/.145,wW=fwidth(bW),eW=.5-abs(fract(bW)-.5),idW=floor(bW);
      float seamW=(1.-smoothstep(.012,.03+wW,eW))*min(1.,.12/max(wW,.01));
      float grW=texture2D(wood,vec2(lW.y*.31+idW*.37,lW.x*1.3)).r;
      float wornW=smoothstep(.42,.62,noise2(vec2(lW.y*.75+3.,idW*.9))*.55+.62*smoothstep(-2.6,.9,lW.y)*(1.-smoothstep(4.4,6.,lW.y)));
      if(lW.x>-9.4)wornW=.85*(1.-smoothstep(.55,.95,abs(lW.y+.82)))*(.75+.25*noise2(vec2(lW.y*1.5,idW)));
      base=mix(vec3(.60,.665,.675),vec3(.70,.60,.51),wornW)*(.88+.24*grW)*(1.-.45*seamW*step(.5,n.y));
      if(n.y<.5)base*=.42;}
      gloss=.05;
      }else if(wMode<11.5){
    if(abs(n.y)<.5){
      // 画素の差から求めた向きは揺れて波の位相が粒になるため、頂点に持たせた面の向きを使う。
      vec3 flatW=normalize(toolNormal);if(dot(flatW,view)<0.)flatW=-flatW;
      n=flatW;
      vec3 alongW=normalize(vec3(-flatW.z,0.,flatW.x));
      float pitchW=dot(P,alongW)/.032,wideW=dot(fwidth(P),abs(alongW))/.032;
      float waveW=sin(pitchW*6.2831853)*(1.-smoothstep(.18,.5,wideW));
      n=normalize(n+alongW*waveW*.42);
      base*=.97+.05*waveW+.05*(texture2D(grain,vec2(dot(P,alongW)*.9,P.y*.3)).r-.5);
    }
    gloss=.2;
      }else if(wMode<12.5){
    float roomU=dot(P.xz,vec2(-wPlace.y,wPlace.x)),roomV=dot(P.xz,wPlace);
    float plank=roomU/.142,plankId=floor(plank),plankW=fwidth(plank),plankE=.5-abs(fract(plank)-.5);
    float plankG=texture2D(grain,vec2(roomU*2.3+plankId*.31,roomV*.17)).r;
    base*=.96+.04*fract(plankId*.618)+.20*(plankG-.5);
    base*=1.-.05*(1.-smoothstep(.012,.028+plankW,plankE))*min(1.,.14/max(plankW,.01));
    gloss=.06;
      }else if(wMode<13.5){
    float roomU=dot(P.xz,vec2(-wPlace.y,wPlace.x)),roomV=dot(P.xz,wPlace);
    float beamG=texture2D(grain,vec2(P.y*1.9+roomV*.7,roomU*.11)).r;
    base*=.86+.28*beamG;
    gloss=.06;
      }else if(wMode<14.5){
    vec2 grainDir=wPlace;
    vec2 grainAcross=vec2(-grainDir.y,grainDir.x);
    float along=dot(P.xz,grainDir),across=dot(P.xz,grainAcross);
    float u=abs(dot(n.xz,grainDir))>.65||abs(n.y)>.6?across:along;
    float v=abs(n.y)>.6?along:P.y;
    float joint=abs(fract(u*6.12+.5)-.5);
    float colorStep=texture2D(grain,vec2(floor(u*6.12)*.071,.013)).r;
    float wave=texture2D(grain,vec2(u*.72,v*.097)).r;
    float line=texture2D(grain,vec2(u*1.67+wave*.08,v*.013)).g;
    base*=.628+.198*colorStep+.245*line+.105*wave;
    base*=.74+.26*smoothstep(.0,.014+fwidth(u)*1.6,joint);
    // 杉の節。板1枚の中に散らす。
    {vec2 kn=vec2(u*6.12,v*3.1),kc=floor(kn),kf=kn-kc,ko=vec2(.25+.5*fract(sin(dot(kc,vec2(12.99,78.23)))*437.58),.2+.6*fract(sin(dot(kc,vec2(39.35,11.13)))*437.58));
    float kd=length((kf-ko)*vec2(.163,.22)),kr=.003+.007*fract(sin(dot(kc,vec2(73.16,52.24)))*437.58),kp=fwidth(u)+fwidth(v);
    base*=mix(vec3(1.),vec3(.50,.36,.28),step(.62,fract(sin(dot(kc,vec2(27.17,61.7)))*437.58))*(1.-smoothstep(kr*.5,kr+kp,kd)));}
    gloss=.092;
      }else if(wMode<15.5){
{float g=noise2(P.xz*95.)*.6+noise2(P.xz*31.)*.4,w=1.-smoothstep(.2,1.5,fwidth(P.x)*95.+fwidth(P.z)*95.);
      base*=mix(1.,.80+.40*g,w)*(.93+.14*noise2(P.xz*2.3));}
      gloss=.02;
      }else if(wMode<16.5){
{vec2 q=P.xz*24.,c=floor(q);float m=9.,id=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 g=c+vec2(float(i),float(j));float d=length(g+vec2(noise2(g*3.17+1.3),noise2(g*5.71+7.9))-q);if(d<m){m=d;id=noise2(g*2.3+4.4);}}
      float w=1.-smoothstep(.3,1.4,fwidth(q.x)+fwidth(q.y));base*=mix(.84,mix(.42,.86+.2*id,1.-smoothstep(.34,.58,m)),w);}
      gloss=.04;
      }else if(wMode<17.5){
{float longW=length(wPlace),tallW=step(2.5,longW);vec2 dirW=wPlace/longW;
      float sW=abs(dot(n.xz,dirW))<.7?dot(P.xz,dirW):dot(P.xz,vec2(-dirW.y,dirW.x))+3.7;
      vec2 mW=vec2(sW,P.y);float pxW=fwidth(sW)+fwidth(P.y);
      vec2 qW=mW+vec2(.03,.012)*noise2(mW*vec2(17.,23.));
      float fbW=.5+.30*noise2(qW*vec2(3.1,10.))+.32*mix(0.,noise2(qW*vec2(9.3,25.)+7.),1.-smoothstep(.03,.12,pxW))+.27*mix(0.,noise2(qW*vec2(26.,58.)+3.),1.-smoothstep(.012,.045,pxW))+.17*mix(0.,noise2(qW*vec2(71.,130.)),1.-smoothstep(.005,.018,pxW));
      float fleck=smoothstep(.60,.74,.5+.45*noise2(qW*vec2(19.,34.)+11.)+.55*noise2(qW*vec2(52.,84.)+5.))*(1.-smoothstep(.006,.026,pxW));
      base*=mix(1.05,1.72,smoothstep(.26,.76,fbW))+.36*fleck*smoothstep(.38,.6,fbW);
      float pitchW=mix(1.,4.,tallW),atW=abs(fract(sW/pitchW-(longW-mix(1.,3.,tallW)))-.0);atW=min(atW,1.-atW)*pitchW;
      base*=1.-.38*(1.-smoothstep(.0015,.004+pxW,atW))*min(1.,.008/max(pxW,.001));
      float rowW=abs(fract(P.y/.46+.45)-.5)*.46;
      base*=1.+.30*(1.-tallW)*(1.-smoothstep(.001,.003+pxW,rowW))*min(1.,.006/max(pxW,.001));}
      gloss=.08;
      }else if(wMode<18.5){
    // 灯りの下の杉板。立った面は高さの向き、天井は wPlace の向きに木目が通る。節は板の中に散らす。継ぎ目は形で作る。
    vec2 dirW=wPlace,sideW=vec2(-dirW.y,dirW.x);float upW=step(.6,abs(n.y));
    float alongW=mix(P.y,dot(P.xz,dirW),upW),acrossW=mix(dot(P.xz,dirW)+dot(P.xz,sideW),dot(P.xz,sideW),upW);
    float waveW=texture2D(grain,vec2(acrossW*.72,alongW*.097)).r,lineW=texture2D(grain,vec2(acrossW*1.67+waveW*.08,alongW*.013)).g;
    base*=.70+.30*lineW+.22*waveW;
    vec2 kn=vec2(acrossW*4.65,alongW*2.3),kc=floor(kn),kf=kn-kc,ko=vec2(.2+.6*fract(sin(dot(kc,vec2(12.99,78.23)))*437.58),.2+.6*fract(sin(dot(kc,vec2(39.35,11.13)))*437.58));
    float kd=length((kf-ko)*vec2(.215,.29)),kr=.005+.011*fract(sin(dot(kc,vec2(73.16,52.24)))*437.58),kp=fwidth(acrossW)+fwidth(alongW);
    base*=mix(vec3(1.),vec3(.52,.36,.27),step(.62,fract(sin(dot(kc,vec2(27.17,61.7)))*437.58))*(1.-smoothstep(kr*.5,kr+kp,kd)));
    gloss=.05;
      }`
