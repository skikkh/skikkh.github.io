import {approachWear} from './approach-paving.js'
// 舗装の骨材、低く水が集まる箇所、軒下の乾いた領域を別々に評価
export const stains=`
float fadeEdge(float a,float b,float x){return 1.-smoothstep(a,b,x);}
float asphaltZone(vec2 p){
  float east=dot(p-vec2(566.,-156.),vec2(.632,-.775));
  float west=dot(p-vec2(-581.,-297.),vec2(.553,-.833));
  float gates=max(step(430.,p.x)*smoothstep(-16.,-6.,east),step(p.x,-446.)*smoothstep(-19.,-8.,west));
  return max(gates,smoothstep(505.,561.,length(p)));
}
vec3 weathered(vec3 c,vec3 n,vec3 p,float range,vec3 surface){
  float h=max(.0,p.y);
  float vertical=1.-abs(n.y);
  float edge=exp(-h*2.8);
  vec2 side=vec2(p.x*n.z-p.z*n.x,h);
  vec3 streak=texture2D(grain,side*vec2(.197,.023)).rgb;
  float line=texture2D(grain,side*vec2(.88,.051)).g;
  float grime=smoothstep(.19,.83,streak.g*line+.13)*(.39+.61*surface.r);
  float runoff=grime*(.38+.62*pow(.5+.5*cos(4.12*h),3.));
  // 協会の360度実写（689-1、690-0、625-1）の壁は開幕した年の新しい面で、苔が無く、雨だれもごく薄い。
  float dirt=(.32*edge*vertical*(.36+streak.r)+runoff*vertical*.14)*.3;
  c*=1.-dirt*(.68+rain*.94)*(1.-smoothstep(50.,160.,range));
  return c;
}
// 乾いた石の磨耗した頂面にも、低い角度からだけ光が返る。水のない目地と土は反射を抑える。
// 鏡像の解像度に応じて粗さの半径を決め、縦長の反射の明るさは線形光量のまま積算する。
vec3 satin(vec3 c,vec3 p,vec3 n,vec3 view,float road,float roughPatch,float polish,float range){
  if(range>97.||n.y<.72||abs(p.y-wetLevel)>.51||polish<.003)return c;
  vec4 q=wetProjection*vec4(p.x,wetLevel,p.z,1.);
  if(q.w<.002)return c;
  vec2 at=q.xy*.5/q.w+.5;
  vec2 edge=min(at,1.-at);
  float weight=smoothstep(0.,.085,min(edge.x,edge.y));
  weight*=1.-smoothstep(63.,97.,range);
  weight*=1.-smoothstep(.075,.51,abs(p.y-wetLevel));
  if(weight<.001)return c;
  float ndv=sat(dot(view,n));
  float fres=.039+.659*pow(1.-ndv,4.15);
  float rough=mix(.48,.23,polish);
  vec2 slope=n.xz;
  at+=vec2(dot(slope,vec2(.49,.21)),dot(slope,vec2(-.15,.61)))*vec2(.092,.061);
  float h=float(textureSize(wetMirror,0).y);
  float mip=max(.87,log2(max(1.,h)*(.0026+.0247*rough)));
  vec2 dy=vec2(0.,mix(.019,.047,1.-polish)*(.69+.45*ndv));
  vec3 a=textureLod(wetMirror,at,mip).rgb;
  vec3 b=textureLod(wetMirror,at+dy,mip+.49).rgb;
  vec3 d=textureLod(wetMirror,at-dy,mip+.49).rgb;
  vec3 e=textureLod(wetMirror,at-dy*2.43,mip+1.18).rgb;
  vec3 f=textureLod(wetMirror,at+dy*2.43,mip+1.18).rgb;
  vec3 flux=.392*a*a+.211*(b*b+d*d)+.093*(e*e+f*f);
  // 鏡像に計算できない画素が1つでも混ざると、縮小した段で約2m四方の白い四角に広がる。そこは映り込みを足さない。
  if(any(isnan(flux))||any(isinf(flux)))return c;
  flux=min(flux,vec3(3.7));
  float k=(.032+.69*fres)*weight*polish*mix(.22,1.,n.y)*(1.-.81*road)*(1.-.93*roughPatch);
  return sqrt(mix(c*c,flux,clamp(k,.0,.274)));
}
vec3 wetFinish(vec3 c,vec3 p,vec3 n,vec3 view,float openness,bool boards,float vis,float range,float vitrified,float smoothPaving){
  vec2 uv=mat2(.96,-.28,.28,.96)*p.xz;
  vec2 plan=uv*.068;
  vec3 surface=texture2D(grain,plan).rgb;
  vec3 micro=texture2D(grain,vec2(-plan.y,plan.x)*3.13).rgb;
  float road=boards?0.:asphaltZone(p.xz);
  vec2 apronDelta=p.x>0.?p.xz-vec2(556.63,-147.41):p.xz-vec2(-589.42,-286.1);
  vec2 along=p.x>0.?vec2(.77591,.63085):vec2(.83236,.55424);
  float apron=(1.-smoothstep(79.,105.,abs(dot(apronDelta,along))))*(1.-smoothstep(74.,124.,abs(dot(apronDelta,vec2(along.y,-along.x)))));
  ${approachWear}
  road*=1.-apron;
  float close=1.-smoothstep(54.,384.,range);
  float ring=1.-smoothstep(12.8,17.6,abs(length(p.xz)-323.));
  float depression=texture2D(grain,p.xz*.018).g;
  float trail=sin(uv.x*.24+sin(uv.y*.115));
  float footfall=pow(sat(.5+.5*trail),2.)*.61+.32;
  // 外周は車道・歩道・ヤードの下地も共通。ほかの路面写真の割れ目を
  // この上に反復させず、同じ粒度の骨材の濃淡だけを使う。雨だまりは別に残す。
  // 島外周の粒は地表の描画に合わせる。反射用は割れの細線を含まない広い範囲の平均で決める。
  if(road>.0){
    float field=textureLod(grain,plan,6.).g;
    float runoff=textureLod(grain,plan.yx*.63,6.).g;
    surface=mix(surface,vec3(.466,field,.715),road);
    micro=mix(micro,vec3(.466,runoff,.715),road);
    depression=mix(depression,textureLod(grain,p.xz*.018,6.).g,road);
  }
  float roughPatch=smoothstep(.58,.84,surface.g)*(1.-smoothPaving)*(1.-apron);
  float aggregateWeight=road*(1.-smoothPaving);
  c*=mix(vec3(1.),vec3(.788,.81,.827)*(.992+close*.018*(footfall-.63)),aggregateWeight);
  if(captureFloor> -19.||abs(p.y-wetLevel)>2.)return c;
  float polish=clamp(.59+.228*footfall-.39*surface.g+.36*(micro.b-.46),.114,.92);
  polish*=vitrified*(1.-.45*ring);
  if(rain<.01)return satin(c,p,n,view,road,roughPatch,polish,range);
  float exposed=boards?1.:mix(smoothstep(.14,.74,openness),smoothstep(3.,18.,abs(length(p.xz)-323.)),ring);
  exposed*=.87+.13*surface.b;
  if(exposed<.015)return satin(c,p,n,view,road,roughPatch,polish,range);
  // 屋根の端から落ちた水。歩行帯の中央は先に乾く。
  if(exposed<.6)c=mix(satin(c,p,n,view,road,roughPatch,polish,range),c,smoothstep(.046,.6,exposed));
  float water=sat(1.11-.655*surface.g-.19*micro.g-.258*depression-.143*footfall+.052*roughPatch);
  float puddle=smoothstep(.489,.546,water)*exposed;
  if(boards)puddle*=.34;
  float saturated=smoothstep(.13,.57,water)*exposed;
  float rough=mix(.64*micro.b+.19*surface.g+.16,.048,puddle);
  rough*=1.-.21*saturated;
  float fres=fresnelDielectric(sat(dot(view,n)),1.,1.333);
  c*=vec3(1.-.53*saturated,1.-.491*saturated,1.-.423*saturated);
  vec3 normal=normalize(mix(n,vec3(0.,1.,0.),.21+.75*puddle));
  vec2 fineDrop=dripGradient(p.xz,time,max(length(dFdx(p.xz)),length(dFdy(p.xz))),puddle*rain);
  normal=normalize(normal-vec3(fineDrop.x,0.,fineDrop.y));
  vec4 coord=wetProjection*vec4(p.x,wetLevel,p.z,1.);
  vec2 q=coord.xy/max(.01,coord.w)*.5+.5;
  vec2 gritXY=vec2(surface.r-.45,micro.b-.68);
  float ripple=sin(uv.y*31.+time*1.8+micro.g)*.00054*rain;
  vec2 delta=(gritXY*.041+normal.xz*.147)*mix(.95,.063,puddle)-fineDrop*.24;
  q+=vec2(delta.x,.3*delta.y+ripple)*close;
  vec2 border=min(q,1.-q);
  float coverage=smoothstep(.0,.04,min(border.x,border.y))*step(.0,coord.w);
  coverage*=fadeEdge(.45,2.,abs(p.y-wetLevel));
  float mip=.15+5.*rough;
  vec3 reflection=textureLod(wetMirror,clamp(q,.001,.999),mip).rgb;
  float stretch=(.0014+.049*rough)*smoothstep(0.,.3,saturated);
  vec3 a=textureLod(wetMirror,clamp(q+vec2(0.,stretch),.001,.999),mip+.72).rgb;
  vec3 b=textureLod(wetMirror,clamp(q-vec2(0.,stretch),.001,.999),mip+.72).rgb;
  reflection=mix(reflection,(a+b)*.5,min(.57,rough*.78));
  float strength=min(1.,vitrified*1.69)*exposed*(.052+.16*saturated+.45*puddle+.223*fres);
  strength*=boards?.64:1.;
  vec3 ray=reflect(-view,normal);
  vec3 environmental=atmosphere(ray);
  if(any(isnan(reflection))||any(isinf(reflection)))reflection=environmental*.414;
  reflection=mix(environmental*.53,clamp(reflection,0.,8.),coverage);
  float shine=pow(sat(dot(ray,sun)),18.+puddle*246.)*vis;
  vec3 glare=mix(vec3(1.,.943,.81),vec3(1.,.613,.312),dusk)*shine;
  c=mix(c,reflection,clamp(strength,0.,.935));
  c+=glare*(.088+.63*saturated)*(1.-night)*(1.-after);
  return c;
}
`
