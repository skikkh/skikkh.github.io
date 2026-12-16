import {approachWear} from './approach-paving.js'
// 舗装のひび、低く水が集まる箇所、軒下の乾いた領域を別々に評価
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
  float dirt=.32*edge*vertical*(.36+streak.r)+runoff*vertical*.14;
  c*=1.-dirt*(.68+rain*.94)*(1.-smoothstep(50.,160.,range));
  float moss=pow(smoothstep(.39,.73,streak.g),2.)*edge;
  c=mix(c,c*vec3(.44,.632,.343),moss*(.44+.46*vertical));
  return c;
}
// 乾いた石の磨耗した頂面にも、低い角度からだけ光が返る。水のない目地と土は反射を抑える。
// 鏡像の解像度に応じて粗さの半径を決め、縦長の反射の明るさは線形光量のまま積算する。
vec3 satin(vec3 c,vec3 p,vec3 n,vec3 view,float road,float crack,float polish,float range){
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
  flux=min(flux,vec3(3.7));
  float k=(.032+.69*fres)*weight*polish*mix(.22,1.,n.y)*(1.-.81*road)*(1.-.93*crack);
  return sqrt(mix(c*c,flux,clamp(k,.0,.274)));
}
vec3 wetFinish(vec3 c,vec3 p,vec3 n,vec3 view,float openness,bool boards,float vis,float range,float vitrified,float smoothPaving){
  vec2 uv=mat2(.96,-.28,.28,.96)*p.xz;
  vec2 plan=uv*.068;
  vec4 wear=texture2D(grain,plan);
  vec3 surface=wear.rgb;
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
  float grit=clamp((surface.r-.435)*2.3,-.75,.88);
  vec3 tarmac=vec3(.351,.367,.383)*(1.+grit*.96+footfall*.155);
  float crack=smoothstep(.49,.765,.43-surface.r+1.-surface.b);
  // tokyo-platform の破断線を 14.7 m と 7.4 m の別々の座標で合成
  float joint=(1.-wear.a)*1.45;
  float fine=(1.-texture2D(grain,mat2(.826,.564,-.564,.826)*plan*1.985).a)*1.45;
  float openCrack=sat(joint+fine*.64)*smoothstep(.12,.68,micro.g+.34*surface.b);
  openCrack*=boards||mapped?0.:(1.-ring)*(1.-apron);
  openCrack*=smoothstep(.268,.778,surface.g)*.668;
  openCrack*=1.-smoothPaving;
  crack=sat(crack*(1.-apron)*(1.-smoothPaving)+openCrack);
  tarmac*=1.-.63*crack;
  c*=1.-openCrack*close*mix(.18,.42,road);
  c=mix(c,c*tarmac*2.03,road*(1.-smoothPaving)*(.36+.64*close));
  c*=1.-.11*close*crack*(1.-ring)*(mapped?.13:1.);
  if(captureFloor> -19.||abs(p.y-wetLevel)>2.)return c;
  float polish=clamp(.59+.228*footfall-.39*surface.g+.36*(micro.b-.46),.114,.92);
  polish*=vitrified*(1.-.45*ring);
  if(rain<.01)return satin(c,p,n,view,road,crack,polish,range);
  float exposed=boards?1.:mix(smoothstep(.14,.74,openness),smoothstep(3.,18.,abs(length(p.xz)-323.)),ring);
  exposed*=.87+.13*surface.b;
  if(exposed<.015)return satin(c,p,n,view,road,crack,polish,range);
  // 屋根の端から落ちた水。歩行帯の中央は先に乾く。
  if(exposed<.6)c=mix(satin(c,p,n,view,road,crack,polish,range),c,smoothstep(.046,.6,exposed));
  float water=sat(1.11-.655*surface.g-.19*micro.g-.258*depression-.143*footfall+.052*crack);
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
