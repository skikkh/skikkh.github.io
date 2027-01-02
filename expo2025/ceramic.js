import * as T from './lib/three.module.min.js'
// 太陽の下部は陶板の端で階段状に切れる。灯具と色分けの境界は同一の表を使う。
// 段の前端 z、左端、右端。リングの上から撮った来場者の写真（expo-keikei、立ち位置を解いた誤差2.0画素）で段ごとに測り、
// 陶板の幅30cmに丸めた。下端が4つ目の段の束で終わることは、正面から撮った別の来場者の写真（koneko2008）と一致。
export const sunRows=[[15.01,-7.8,8.1],[15.31,-7.8,8.1],[15.61,-7.8,8.1],[15.91,-7.8,8.1],
  [17.01,-7.5,7.8],[17.31,-7.5,7.8],[17.61,-7.2,7.5],[17.91,-7.2,7.5],
  [19.01,-6.6,7.2],[19.31,-6.6,6.9],[19.61,-6.3,6.9],[19.91,-6.3,6.6],
  [21.01,-5.1,5.7],[21.31,-4.8,5.4],[21.61,-4.2,5.4],[21.91,-3.9,5.1]]
// 蹴込みの青（下の式の蹴込みと同じ値）を、段鼻の下の帯に使う
export function seaRiser(z){
  const c=z<19?[.25,.42,.473]:z<25?[.28,.493,.546]:z<31?[.40,.588,.625]:z<37?[.50,.70,.70]:z<43?[.60,.77,.746]:[.71,.848,.798]
  return new T.Color(...c.map(v=>v*.85))
}
export function goldSpan(z){
  const r=sunRows.find(q=>z<q[0]+.02)
  return r?[r[1],r[2]]:[0,0]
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
  vec2 r=vec2(0.);
${[...sunRows].reverse().map(([a,l,b])=>`  if(z<${(a+.02).toFixed(3)})r=vec2(${l.toFixed(2)},${b.toFixed(2)});`).join('\n')}
  return step(r.x,x)*(1.-step(r.y,x));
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
// 店の入口の集成材。a は木目の向き、b は板を重ねた向き（どちらもm）。板の厚みは約3.4cm。
float tideTimber(float a,float b,vec3 fleck){
  float w=fwidth(b),lay=floor(b/.034),id=fract(sin(lay*12.989)*437.585);
  float piece=fract(sin(lay*7.13+floor(a/1.7+id*3.)*3.77)*158.55);
  float line=1.-smoothstep(.0012,.0012+w,abs(fract(b/.034+.5)-.5)*.034);
  float grain=sin(b*610.+3.*sin(a*2.1+id*6.)+fleck.g*3.)*(1.-smoothstep(.002,.008,w));
  return (1.+(piece-.5)*.26*(1.-smoothstep(.012,.05,w))+.05*grain-.16*line*min(1.,.003/max(w,.001)))*(.93+.14*fleck.b);
}
vec3 tidePaint(vec3 p,vec3 n,vec3 paint,vec3 fleck){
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
  // 店の入口まわりの木。太い柱と梁は集成材、ガラスの上と左の壁は合板と縦桟の通気口、段の縁の下は明るい木。
  // 来場者5人の写真（koduretabi2025、kao-kimagure、expo-keikei、kiroku-mania、snowmama-9126）で共通。
  if(x>5.2&&x<14.45&&z>11.8&&z<21.4&&y<7.4&&n.y<.75&&rel<.28){
    vec2 r=tideRecess(k);
    bool post=(x>12.9&&z<18.2&&rel<-.43)||(r.x>4.1&&r.x<5.02&&r.y> -.5&&r.y<.36);
    if(post)return vec3(.80,.50,.315)*tideTimber(y,abs(n.x*n.x-n.z*n.z)<.3?x-z:abs(face)>.7?x:z,fleck);
    bool lip=z>18.15&&z<18.6&&x>10.5&&y<6.21;
    if(z>14.8&&(face<.97||rel<-.43||lip)&&r.y> -.05){
      if(r.y<.05){
        float u=r.x,j=u<0.?abs(fract((u+1.)/1.33+.5)-.5)*1.33:abs(fract((u-1.94)/1.22+.5)-.5)*1.22;
        float w=fwidth(u);
        if(u<-.37&&y>3.88&&y<4.62){
          float slat=smoothstep(.028-w*.5,.028+w*.5,abs(fract(u/.105)-.5)*.105);
          float rim=step(min(min(-.37-u,y-3.88),4.62-y),.03);
          return mix(mix(vec3(.42,.40,.37),vec3(.045,.043,.042),mix(slat,.45,smoothstep(.04,.11,w))),vec3(.42,.40,.37),rim);
        }
        float seam=(1.-smoothstep(.005,.005+w,j))*min(1.,.010/max(w,.001));
        float ply=sin(u*31.+2.6*sin(y*1.7+floor(u/1.22)*2.)+fleck.g*2.)*.5+.5;
        return vec3(.74,.50,.275)*(.90+.10*ply+.10*fleck.b)*(1.-.75*seam);
      }
      if(abs(n.y)>.7)return vec3(.72,.44,.27)*tideTimber(r.x,r.y,fleck);
      bool rim=rel>-.62;
      return (rim?vec3(.80,.585,.395):vec3(.76,.46,.285))*tideTimber(r.x+r.y,y,fleck);
    }
  }
  // 階段の側面に並ぶ木の板にも、同じ集成材の目を入れる（色は元のまま）
  if(x>5.2&&z>15.&&z<41.&&n.y<.5&&n.y> -.5&&rel<.28&&paint.r>paint.b*2.2&&face<.97)
    paint*=rel>-.62?tideTimber(z,y,fleck):tideTimber(y,abs(face)>.7?x:z,fleck);
  // 段の上の腰掛けの両端は白（expo-keikei、koneko2008、協会の360度実写487番）
  if(z>16.&&z<40.&&abs(face)<.3&&abs(n.y)<.5&&rel>-.2&&rel<.75){
    float e=9.;
${[[-6.019,39.012],[6.559,37.012],[-10.565,35.012],[5.594,33.012],[-7.55,31.012],[4.608,29.012],[-5.515,27.011],[3.063,25.011],[-8.04,23.011],[-9.065,19.011],[9.093,17.011]].map(([u,v])=>`    e=min(e,max(min(abs(x-(${u.toFixed(3)})),abs(x-(${(u+Math.sign(u)*3.04).toFixed(3)})))-.05,abs(z-${(v-.25).toFixed(3)})-.32));`).join('\n')}
    if(e<0.)return vec3(.80,.83,.82)*(.96+.06*fleck.g);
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
    // 館名は白い粒の混じる紺がかった青（来場者4人の晴れと曇りの写真で共通）
    return mix(vec3(.16,.24,.30),vec3(.22,.385,.475),sat(face))*
           (.814+.35*fleck.g+.47*rough)+max(0.,rough-.26)*.47;
  }
  if(tideFrame(k))return vec3(.55,.59,.58)*(.922+.121*fleck.g);
  if(z>14.99&&z<49.37&&rel<.28&&rel>-.43&&y>-.01&&(face>(x>5.2?.97:.68)||n.y>.75)&&!(x>10.5&&z>18.15&&z<18.6&&y<6.21&&n.y<.75)){
    bool floorFace=n.y>.75;
    vec2 q=vec2(x,floorFace?z-.011:y-(z<23.1?.046:.096));
    vec2 pitch=vec2(.30,floorFace?.30:.15);
    float edge=bevelTide(q,pitch);
    float id=fract(sin(dot(floor(q/pitch),vec2(.2491,.7727)))*196.76);
    vec3 sea=tideBlue(z);
    // 踏面は白に近い灰みの青緑、蹴込みは濃い青緑。HETGALLERY（晴れの昼、2枚）、TECTURE MAG（曇り）、大阪市の空中写真2025年（晴れ）で一致。
    if(floorFace)sea=mix(vec3(.496,.625,.645),vec3(.607,.675,.650),smoothstep(17.,46.,z));
    else sea=mix(sea,vec3(.70,.85,.87),.10);
    if(!floorFace)sea=z<19.?vec3(.25,.42,.473):z<25.?vec3(.28,.493,.546):z<31.?vec3(.40,.588,.625):z<37.?vec3(.50,.70,.70):z<43.?vec3(.60,.77,.746):vec3(.71,.848,.798);
    vec3 tile=mix(sea,floorFace?vec3(.876,.755,.526):vec3(.895,.725,.425),tideSun(x,z)); // 太陽の円の踏面は砂色、蹴込みは黄色（TECTURE MAG とHETGALLERYの近い写真）
    tile*=(.955+.084*id)*(.928+.145*fleck.g);
    return mix(tile,vec3(.768,.783,.708),edge*.75);
  }
  // 横板の奥の立ち上がり。端まで暗い青緑
  if(face>.5&&z>-9.&&z<15.09&&y>7.368&&(y>12.3||abs(x)>10.9)&&abs(z-(.86+2.*floor((z-.86)*.5+.5)))>=.05)return vec3(.050,.205,.250)*(.80+.34*fleck.g);
  // 上の段の天面は、段鼻と同じ淡い青灰。奥の平らな屋根は、手前の区画が白に近い青、奥が明るい灰色（759-0 と空中写真の色）。
  if(n.y>.61&&y>=7.368&&z> -48.&&z<15.09){
    // 段を上りきった広場の床は砂色の板石（上と同じ4つの資料）
    if(z> -10.&&y<7.435){float slabQ=bevelTide(vec2(x,z),vec2(.60,.60));return vec3(.844,.735,.567)*(.93+.14*fleck.b)*(1.-.16*slabQ);}
    if(z> -4.3)return mix(vec3(.40,.52,.57),vec3(.58,.72,.74),smoothstep(-3.,12.,z))*(.92+.16*fleck.b);
    float slope=step(z,-12.4),lap=fract(z/(slope>.5?1.03:.92)),wide=fwidth(z)*1.1+.0001;
    float seam=(1.-smoothstep(.012,.012+wide,min(lap,1.-lap)))*min(1.,.024/wide);
    return mix(vec3(.72,.775,.80),vec3(.60,.635,.64),slope)*(.95+.10*fleck.g)*(1.-.22*seam);
  }
  if(y>=7.368&&z> -4.3&&z<15.09){
    // 横板の前の見付は淡い青灰の一枚、軒裏と奥は暗い青緑。木の色は端の小口だけ（487番の朝と759番の夕方）。
    float finS=floor((z-.86)*.5+.5),topS=finS<-1.5?16.787:finS<-.5?15.307:finS<.5?13.957:finS<1.5?12.757:finS<2.5?11.657:finS<3.5?10.657:finS<4.5?9.757:finS<5.5?8.907:8.107;
    if(face>.71&&abs(z-(.86+2.*finS))<.05&&y>topS-.375&&y<topS+.012){
      float joint=1.-smoothstep(.003,.003+fwidth(x),abs(fract(x/1.8288+.5)-.5)*1.8288);
      return vec3(.37,.49,.53)*(.90+.18*fleck.g)*(1.-.30*joint*min(1.,.010/max(fwidth(x),.001)));
    }
    if(n.y<-.3)return vec3(.050,.205,.250)*(.80+.34*fleck.g);
    if(abs(face)<.26&&y>7.98){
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
vec3 ceramics(vec3 p,vec3 n,vec3 paint,vec3 fleck){
  // スペイン館ではない区画の式から、この塗りを丸ごと落とす
  if(venueGroup<0||venueGroup==64||venueGroup==31)return tidePaint(p,n,paint,fleck);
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
      vec3 glaze=vec3(.045,.165,.205)*(.583+.481*grain); // 夜の館名は暗い青緑に沈む（HETGALLERY 9枚目、Wikimedia Commons の夜の写真）
      c+=glaze*beam*fade*(.43+.94*sat(f));
      c+=vec3(.206,.162,.095)*peak((y-1.96)*2.27)*beam;
      return c;
    }
    return c+raw*vec3(.62,.53,.40)*beam*fade*(.24+.71*sat(f));
  }
  if(z>14.99&&z<49.39&&y<7.433){
    float rel=tideStep(y,z);
    float sunTile=tideSun(x,z)*smoothstep(-.49,-.259,rel)*(1.-smoothstep(.24,.41,rel));
    float edge=peak(spacing(z-1.011,2.)*6.);
    float stair=smoothstep(-.46,-.27,rel)*(1.-smoothstep(.29,.51,rel));
    vec3 water=(raw+.07)*marine*(.082+.241*edge+.042*abs(f));
    vec3 reflection=gold*(.197+.31*edge+.172*sat(f))*(.6+.47*raw);
    c+=mix(water,reflection,sunTile)*stair*.34; // 段の面は暗く、光の線だけが明るい（同じ2つの写真）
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
