// W06 館内の壁・床・劇場・映像の材質。色は写真の明るさを基準にした表示値。
import * as T from './lib/three.module.min.js'
import {finish} from './hall-w06-kit.js'
const texture='uniform sampler2D map;uniform float printed;'
const image=t=>({map:{value:t},printed:{value:t?1:0}})
// 白い塗装壁、棚、器具。1を超える頂点色は発光面。
export function paint(light){
  return finish(light,`
  float edge=pow(1.-sat(dot(n,eye)),4.),bright=max(col.r,max(col.g,col.b));
  if(bright>1.02)tint=min(col*.90,vec3(1.35));
  else{
    float up=n.y,fill=.80+.17*max(up,0.)-.24*max(-up,0.)+.035*dot(n.xz,vec2(.6,-.8));
    float cloud=.018*field(P.xz*.8+P.y*.5)+.008*field(P.xz*31.+P.y*27.)*smoothstep(6.,1.5,dist);
    vec3 day=tint*(fill+cloud)*vec3(1.,1.005,.992)+vec3(.045)*edge;
    float low=exp(-max(P.y-.3,0.)*.18);
    vec3 eve=tint*(fill+cloud)*mix(vec3(.62,.51,.37),vec3(.90,.80,.63),low)+vec3(.045,.034,.018)*edge;
    tint=mix(day,eve,on);
  }`)
}
// kind 0:ドームAの白い塗床　1:ドームCの古紙タイル　2:触知鋲
export function flooring(light,kind){
  const m=finish(light,`
  float edge=pow(1.-sat(dot(n,eye)),3.),near=smoothstep(9.,1.6,dist),alpha=1.;
  if(kind<.5||kind>1.5){
    vec3 r=reflect(-eye,n);
    float beam=smoothstep(.13,.30,abs(field(P.xz*.62+r.xz*3.1)));
    float sheen=edge*(.085+.028*beam);
    tint*=.925+.016*field(P.xz*.33)+.01*near*field(P.xz*23.);
    tint+=vec3(sheen);
    if(kind>1.5){
      vec2 q=U/.060,f=fract(q)-.5;float d=length(f),fw=fwidth(q.x)+fwidth(q.y);
      float dome=1.-smoothstep(.185-.4*fw,.185+.4*fw,d);
      float lit=dot(normalize(f+1e-4),normalize(vec2(.6,-.8)))*smoothstep(.07,.18,d);
      alpha=dome*mix(1.,.55,smoothstep(.4,1.4,fw));
      tint=vec3(.60,.61,.60)+.20*lit;
    }
  }else{
    // 古紙を混ぜた白いタイル。角度を変えた約60cm角
    vec2 q=abs(toolNormal.y)>.5?mat2(.914,-.406,.406,.914)*P.xz/.60:U/.60;float row=floor(q.y);q.x+=.5*mod(row,2.);
    vec2 id=floor(q),f=abs(fract(q)-.5);float fw=max(fwidth(q.x),fwidth(q.y));
    float joint=1.-smoothstep(.0025,.004+fw,.5-max(f.x,f.y));
    vec2 z=abs(toolNormal.y)>.5?P.xz:U;float fleck=grain(floor(z*330.))*step(.37,abs(grain(floor(z*330.)+7.)));
    tint*=.955+.016*grain(id)+near*(.085*fleck+.02*field(z*38.))-.095*joint*min(1.,.012/max(fw,.004));
    tint+=vec3(.075)*edge;
  }
  vec3 eve=tint*vec3(.88,.79,.63)*(.80+.12*field(P.xz*.5));
  tint=mix(tint,eve,on);`,{uniforms:{kind:{value:kind}},head:'uniform float kind;',transparent:kind>1.5,alpha:'alpha'})
  if(kind>1.5){m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=-4}
  return m
}
// 中央棟の黒い壁・客席・絨毯。lobby=1 は通路で、客電と映像の影響を受けない。
export function dark(light,stage,lobby){
  return finish(light,`
  float bright=max(col.r,max(col.g,col.b)),edge=pow(1.-sat(dot(n,eye)),3.);
  if(bright>1.02)tint=min(col*.92,vec3(1.5));
  else{
    float pile=n.y>.9&&bright<.5?.24*field(P.xz*61.)+.34*grain(floor(P.xz*240.))*smoothstep(7.,1.,dist):.05*field(vec2(P.x+P.z,P.y)*3.);
    vec3 base=tint*(1.+pile);
    float up=.5+.5*n.y;
    vec3 house=base*(.60+.52*up)+vec3(.018)*edge;
    vec3 toward=led-P;float reach=length(toward);toward/=max(reach,.01);
    float spread=sat(dot(n,toward))/(1.+.018*reach*reach);
    vec3 r=reflect(-eye,n);float gloss=pow(sat(dot(r,toward)),18.)*(n.y>.9?.10:.05);
    vec3 dim=base*.10+base*glow*spread*8.5+glow*gloss*1.6;
    vec3 passage=base*(.50+.40*up)+vec3(.030,.033,.037)*edge*(1.-.6*up);
    tint=mix(mix(house+base*glow*spread*(1.-show)*1.4,dim,show),passage,lobby);
  }`,{uniforms:{...stage,lobby:{value:lobby}},head:'uniform float show,lobby;uniform vec3 glow,led;'})
}
// 床や壁に広がる間接光。U.x は光源からの距離(0〜1)
export function halo(light){
  const m=finish(light,`
  float fall=pow(1.-sat(U.x),2.2);
  tint=col*fall;`,{transparent:true,alpha:'1.'})
  m.blending=T.AdditiveBlending;m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=-4
  m.fragmentShader=m.fragmentShader.replace('vec4(haze(tint,P),1.)','vec4(tint,1.)')
  return m
}
// 掲示。white は紙面の明るさ、self は液晶などの自発光の割合
export function print(light,t,self,rail=0,swap=0){
  return finish(light,`
  // 待機通路の画面は、3台そろって隣の図版へ切り替わる
  vec3 ink=printed>.5?texture2D(map,U+vec2(.5*swap*step(9.,mod(time,18.)),0.)).rgb:col;
  float edge=pow(1.-sat(dot(n,eye)),4.);
  vec3 day=ink*.945+vec3(.03)*edge;
  vec3 eve=ink*vec3(.86,.76,.60)+vec3(.03,.022,.012)*edge;
  // 退場通路は天井の小灯が壁を縦に洗う
  float s=abs(fract(col.r*22.)-.5)*2.;
  vec3 wash=ink*(.50+.62*exp(-s*s*3.)*smoothstep(-.2,1.1,U.y>.5?U.y*2.-1.:U.y*2.));
  tint=mix(mix(day,eve,on),ink*1.02,self);
  tint=mix(tint,wash,rail);`,{uniforms:{...image(t),self:{value:self},rail:{value:rail},swap:{value:swap}},head:texture+'uniform float self,rail,swap;'})
}
export function glazing(light,tone=[.70,.82,.77],amount=.15){
  return finish(light,`
  float edge=pow(1.-abs(dot(n,eye)),3.);
  vec3 r=reflect(-eye,n);
  float streak=.5+.5*sin(r.x*9.+r.y*13.+P.y*2.);
  vec3 day=pane*(.80+.22*edge)+vec3(.10)*edge*streak;
  vec3 eve=pane*vec3(.42,.38,.30)+vec3(.30,.23,.12)*edge*streak;
  tint=mix(day,eve,on);`,{transparent:true,alpha:'clamp(amount+.52*edge,0.,.86)',uniforms:{pane:{value:new T.Vector3(...tone)},amount:{value:amount}},head:'uniform vec3 pane;uniform float amount;'})
}
// 直径10mの半球LED。写真で確認できた地球、鯨の目、プラスチックの球だけを映す。
export function sphereScreen(light,stage,earth,film){
  return finish(light,`
  vec2 p=U;float r2=dot(p,p),z=sqrt(max(0.,1.-r2));
  vec3 q=vec3(p,z),blank=vec3(.040,.041,.043)*(.65+.8*sat(.5+.5*p.y));
  vec3 a=vec3(0.),b=vec3(0.),c=vec3(0.);
  if(cue.x>.002){
    // 昼夜の境が中央付近にある地球。陸の配置は経緯度の折れ線から。
    float tilt=.36,spin=time*.022-2.35;
    vec3 g=vec3(q.x*cos(tilt)+q.y*sin(tilt),-q.x*sin(tilt)+q.y*cos(tilt),q.z);
    float lon=atan(g.x,g.z)+spin,lat=asin(clamp(g.y,-1.,1.));
    vec2 uv=vec2(fract(lon/6.2831853+.5),lat/3.1415927+.5);
    vec3 m=printed>.5?texture2D(map,uv+.0035*vec2(field(uv*vec2(260.,130.)),field(uv*vec2(240.,120.)+9.))).rgb:vec3(0.);
    float landA=max(m.g,m.r);
    vec3 sea=mix(vec3(.010,.075,.27),vec3(.03,.29,.56),pow(1.-z,1.6)+.18*field(uv*vec2(40.,20.)));
    vec3 ground=mix(vec3(.11,.19,.10),vec3(.45,.36,.23),m.b)+.13*field(uv*vec2(170.,85.));
    ground=mix(ground,vec3(.86,.92,.97),m.r);
    a=mix(sea,ground,landA*.92);
    vec2 w=vec2(lon*3.,lat*5.)+vec2(time*.004,0.);
    float swirl=field(w*1.3)+.55*field(w*2.9+vec2(field(w*1.1)*4.,0.))+.32*field(w*7.3)+.18*field(w*17.);
    a=mix(a,vec3(.90,.95,1.),smoothstep(.10,.52,swirl));
    float day=smoothstep(-.10,.34,dot(q,normalize(vec3(.86,.18,.32))));
    a*=day*1.12;a+=vec3(.05,.23,.55)*pow(1.-z,3.2)*day;
  }
  // 鯨の目と、プラスチックの塊。どちらも描き起こした絵を正面から投影する。
  if(cue.y>.002){vec2 h=p*(.972-.02*sin(time*.11))+vec2(.006*sin(time*.17),.0);b=texture2D(film,vec2(.25+.249*h.x,.5+.498*h.y)).rgb*(.86+.14*z);
    // 皮膚のざらつき
    b*=1.+(.55*field(h*vec2(46.,61.))+.60*field(h*vec2(150.,190.))+.35*field(h*9.))*(1.-.72*b.g);b=b*b*.55+b*.50;}
  if(cue.z>.002){float t=.05*sin(time*.09);vec2 h=mat2(cos(t),-sin(t),sin(t),cos(t))*p;c=texture2D(film,vec2(.75+.249*h.x,.5+.498*h.y)).rgb;c=c*c*1.05+c*.30;}
  float lines=1.-.05*smoothstep(2.5,1.,dist)*step(.5,fract(p.y*250.));
  vec3 film=a*cue.x+b*cue.y+c*cue.z;
  tint=blank*(1.-.7*show)+film*1.06*lines;`,{uniforms:{...stage,...image(earth),film:{value:film}},head:texture+'uniform sampler2D film;uniform float show;uniform vec3 cue;'})
}
// ドームCの横長曲面映像。海岸の海と空、題字
export function seaScreen(light,small){
  return finish(light,`
  vec2 p=U;float wide=3.8,x=p.x*wide,y=p.y;
  float phase=mod(time,44.),title=smoothstep(20.,22.,phase)*(1.-smoothstep(41.,43.,phase));
  float horizon=.45;
  vec3 sky=mix(vec3(.74,.82,.90),vec3(.37,.555,.835),smoothstep(horizon,1.,y));
  float cloud=field(vec2(x*1.4-time*.012,y*7.))+.5*field(vec2(x*3.7-time*.02,y*17.))+.25*field(vec2(x*9.,y*39.));
  sky=mix(sky,vec3(.90,.92,.95),.62*smoothstep(.02,.62,cloud)*smoothstep(.46,.74,y));
  float coast=horizon+.030*smoothstep(2.0,3.4,x)+.012*field(vec2(x*8.,1.))*smoothstep(1.9,2.4,x);
  vec3 scene=y>horizon?mix(sky,vec3(.12,.20,.17),step(y,coast)*step(1.9,x)):vec3(0.);
  if(y<=horizon){
    float depth=.10/(horizon-y+.018);vec2 w=vec2(x*depth*3.3,depth*9.+time*.35);
    float wave=field(w)+.55*field(w*2.3+vec2(time*.4,0.))+.3*field(w*5.1);
    scene=mix(vec3(.06,.20,.34),vec3(.15,.40,.58),.5+.7*wave)+vec3(.20,.27,.31)*smoothstep(.30,.70,wave);
    scene=mix(scene,vec3(.23,.46,.63),smoothstep(.11,.0,horizon-y)*.55);
    float rock=smoothstep(.05,.0,length((vec2(x,y)-vec2(1.02,horizon-.055))*vec2(.17,1.6))-.035-.022*field(vec2(x*9.,y*22.)));
    scene=mix(scene,vec3(.075,.078,.070)+.05*field(vec2(x*30.,y*60.)),rock);
    scene+=vec3(.5)*smoothstep(.03,.0,abs(y-(horizon-.103+.01*sin(x*6.+time))))*rock*.6;
  }
  // 題は右寄りの縦書きと左寄りの英文。分岐の外で参照し、縮小画像の選び方が縁で乱れないようにする
  vec2 a=vec2((p.x-.776)/.042,(1.-y-.012)/.976),ga=clamp(a,0.,1.),b=vec2((p.x-.240)/.206,(y-.185)/.205),gb=clamp(b,0.,1.);
  float inkA=texture2D(map,vec2((660.+1360.*ga.y)/2048.,1.-(1908.-206.*ga.x)/2048.)).r,inkB=texture2D(map,vec2((660.+492.*gb.x)/2048.,1.-(1912.+118.*(1.-gb.y))/2048.)).r;
  float inA=step(0.,a.x)*step(a.x,1.)*step(0.,a.y)*step(a.y,1.),inB=step(0.,b.x)*step(b.x,1.)*step(0.,b.y)*step(b.y,1.);
  scene=mix(scene,vec3(1.),printed*title*max(inA*smoothstep(.30,.72,inkA),inB*smoothstep(.30,.72,inkB)));
  float edge=max(smoothstep(.030,.028,p.x),smoothstep(.970,.972,p.x));
  // 題の場面は面いっぱい、海の場面だけ両端に黒い帯が残る
  tint=mix(scene*1.04,vec3(.030),edge*(1.-title));`,{uniforms:image(small),head:texture})
}
