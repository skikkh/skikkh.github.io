// 西ゲートマーケットプレイス K棟・J棟の正面の硝子と、硝子ごしに見える店内。
// 協会の360度の実写921〜924・947〜953（会期中の朝）で見える範囲を対象にする。実写では通路からも棚、灯り、天井が見えるが、
// 元の面は一色の板だった。店内は硝子の面から奥へ視線を延ばして棚・床・天井に当てる計算で、立体の什器は置かない。
// 棚の段と島の間隔は写真の見え方に合わせた推定。品物は色と大きさの分布だけで、商品・人物・キャラクターの絵は写していない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
// 局所Xの区間と店の種類。0＝白く明るい売場（近鉄の公式店）、1＝白い天井に青い線の灯り（JR西日本の公式店）、
// 2＝木の棚の土産店、3＝灯りを落とした飲食、4＝橙の灯りが並ぶ食堂。
const stores={
 '206':{z:5.018,h:3.235,zones:[[-47.9,-6.27,0],[-6.27,36.49,1],[36.49,47.9,3]]},
 '207':{z:5.055,h:3.29,zones:[[-47.86,-23.18,3],[-23.04,-15.58,3],[-15.44,-6.34,2],[-6.2,6.31,2],[6.45,14.73,2],[14.87,21.03,4],[21.17,28.76,4],[28.9,35.68,4]]}
}
export const storeDepth=.055
export function storeWindows(id,light,[X,Z,dx,dz]){
 const {z,h,zones}=stores[id],P=[],U=[],C=[],J=[]
 for(const [a,b,kind]of zones){
  const i=P.length/3
  for(const [x,y]of [[a,.045],[b,.045],[b,h],[a,h]]){P.push(x,y,z-.012);U.push(kind*10+(x===a?0:1),y);C.push((a+60)/120,(b+60)/120,0)}
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(J);g.computeVertexNormals()
 const material=new T.ShaderMaterial({side:T.FrontSide,vertexColors:true,uniforms:{...light.uniforms,place:{value:new T.Vector4(X,Z,dx,dz)}},vertexShader:vert,fragmentShader:varying+air+`
 uniform vec4 place;
 vec3 within(vec3 p){vec2 d=p.xz-place.xy;return vec3(dot(place.zw,d),p.y,place.z*d.y-place.w*d.x);}
 float toss(vec2 p){vec3 h=fract(p.xyx*vec3(.1031,.1130,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 vec3 ware(float s,float kind){
  if(kind<.5)return s<.24?vec3(.80,.13,.13):s<.42?vec3(.12,.30,.66):s<.60?vec3(.90,.87,.80):s<.72?vec3(.93,.70,.72):s<.86?vec3(.62,.42,.25):vec3(.95,.76,.24);
  if(kind<1.5)return s<.25?vec3(.80,.12,.15):s<.50?vec3(.10,.33,.72):s<.66?vec3(.93,.93,.92):s<.80?vec3(.12,.63,.68):s<.90?vec3(.95,.60,.68):vec3(.96,.80,.30);
  if(kind<2.5)return s<.26?vec3(.74,.14,.14):s<.44?vec3(.90,.84,.74):s<.60?vec3(.13,.14,.17):s<.76?vec3(.86,.52,.55):s<.88?vec3(.55,.34,.18):vec3(.90,.72,.25);
  return s<.4?vec3(.42,.30,.20):s<.7?vec3(.70,.60,.46):vec3(.24,.17,.13);
 }
 // 実写の棚は、包みや布で色がくすみ、品ごとに明るさが違う。
 vec3 soft(vec3 c){return mix(vec3(dot(c,vec3(.30,.55,.15))),c,.60)*.90;}
 // 棚の一面。段の板、段の奥の影、品物の幅・高さ・色。遠くでは平均の色へ寄せる。
 vec3 rack(vec2 p,float kind,float seed,float foot){
  float pitch=kind>1.5?.34:.31,row=floor(p.y/pitch),f=fract(p.y/pitch),w=.13+.13*toss(vec2(row,seed+3.));
  float n=p.x/w+7.*toss(vec2(row+9.,seed)),i=floor(n),e=fract(n),s=toss(vec2(i,row*3.7+seed)),tall=.42+.44*toss(vec2(i+5.,row+seed));
  vec3 board=kind<1.5?vec3(.86,.86,.84):kind<2.5?vec3(.60,.42,.25):vec3(.30,.21,.15),back=board*.42;
  vec3 good=soft(ware(s,kind))*(.66+.52*toss(vec2(i+11.,row+2.*seed)));
  good=mix(good,vec3(.70,.68,.63),step(.5,toss(vec2(i+23.,row+seed)))*step(.22,e)*step(e,.78)*step(.24,f)*step(f,.24+.3*tall)*.42);
  vec3 near=f<.075?board:f<tall?good*(.80+.28*f)*(e>.93||e<.05?.55:1.):back;
  vec3 far=mix(back,soft(mix(ware(.1,kind),mix(ware(.35,kind),ware(.55,kind),.5),.5))*.94,.66);
  return mix(near,far,smoothstep(.22,.95,foot/w));
 }
 void main(){
  vec3 e=within(cameraPosition),q=within(P),v=normalize(q-e);
  float kind=floor(U.x*.1+.0001),l=col.r*120.-60.,r=col.g*120.-60.,open=1.-.8*after,dark=max(night,after),day=1.-dark;
  float iz=1./max(.03,-v.z),dist=length(q-e),H=kind<1.5?3.62:3.34,D=kind<1.5?11.5:kind>3.5?7.5:6.2;
  // 奥の壁、床か天井、島の棚、区画の境の順に、いちばん手前の面を選ぶ。
  float t=D*iz;int hit=0;
  float up=v.y>0.?(H-q.y)/max(v.y,1e-4):(q.y-.03)/max(-v.y,1e-4);
  if(up<t){t=up;hit=v.y>0.?1:2;}
  float side=v.x>0.?(r-q.x)/max(v.x,1e-4):(l-q.x)/min(v.x,-1e-4);
  if(side<t){t=side;hit=3;}
  float seed=0.;
  if(kind<2.5){
   for(int i=0;i<4;i++){
    float d=(kind<1.5?1.35:.62)+float(i)*2.35,s=d*iz;
    if(s>=t||d>D)continue;
    vec3 g=q+v*s;float high=kind<1.5?(i==0?1.12:1.58):(i==0?1.32:1.75),run=kind<1.5?5.2:3.6;
    float m=fract(g.x/run+float(i)*.37);
    // 近鉄の公式店の右端は会計の台が並び、奥まで床が見える。
    if(kind<.5&&g.x>-17.){high=.98;m=fract(g.x/2.1);if(i>1)continue;}
    if(g.y<high&&m<.80){t=s;hit=4;seed=float(i)*17.+floor(g.x/run+float(i)*.37);}
   }
  }else for(int i=0;i<3;i++){
    // 食堂の卓と椅子の背。低い位置の帯だけ。
    float s=(1.1+float(i)*1.9)*iz;if(s>=t)continue;
    vec3 g=q+v*s;float m=fract(g.x/1.9+float(i)*.43);
    if(g.y<.74&&g.y>.69&&m<.62||g.y<.86&&(abs(m-.12)<.075||abs(m-.50)<.075)||g.y<.70&&abs(m-.31)<.014){t=s;hit=5;}
  }
  vec3 h=q+v*t;float foot=(dist+t)*.0017,deep=-(h.z-q.z);
  vec3 c;
  if(hit==1){
   // 天井の灯り。白い売場は細い線、食堂は橙に照らされた木の桟。
   float gap=kind<1.5?1.55:kind>3.5?.42:1.9,a=abs(fract(deep/gap+.3)-.5)*gap,wide=kind<1.5?.045:kind>3.5?.055:.03;
   float line=(1.-smoothstep(wide,wide+.01+foot*2.,a))*clamp(wide*2.4/(foot+wide),.35,1.);
   if(kind>3.5)line*=step(.24,toss(vec2(floor(deep/gap+.3),floor(h.x/2.3))));
   vec3 lamp=kind<.5?vec3(1.9,1.78,1.55):kind<1.5?vec3(1.55,1.9,2.1):kind>3.5?vec3(1.45,.80,.38):vec3(1.2,.92,.6);
   c=(kind<.5?vec3(.54,.51,.46):kind<1.5?vec3(.58,.61,.63):kind>3.5?vec3(.150,.098,.062):vec3(.050,.047,.046))+lamp*line;
  }else if(hit==2){
   c=kind<.5?vec3(.47,.42,.36):kind<1.5?vec3(.52,.54,.55):kind>3.5?vec3(.18,.135,.10):vec3(.17,.14,.115);
   c*=.80+.25*smoothstep(0.,3.,deep);
  }else if(hit==4||hit==0&&kind<2.5&&h.y<2.25){
   if(hit==4&&kind<.5&&h.x>-17.)c=mix(vec3(.72,.60,.44),vec3(.86,.84,.80),step(.86,h.y));
   else c=rack(vec2(h.x,h.y),kind,seed+(hit==0?41.:0.),foot);
   c*=kind<1.5?.96:.50+.18*step(1.,h.y);
  }else if(hit==5)c=kind>3.5?vec3(.30,.16,.08):vec3(.145,.105,.075);
  else{
   c=kind<.5?vec3(.80,.75,.67):kind<1.5?vec3(.80,.83,.85):kind<2.5?vec3(.13,.12,.115):kind>3.5?vec3(.235,.155,.100):vec3(.125,.10,.085);
   if(kind>2.5&&h.y>1.0&&h.y<2.1){float m=toss(floor(vec2(h.x*1.25,h.y*2.)));c+=smoothstep(.62,.95,m)*(kind>3.5?vec3(.42,.28,.16):vec3(.30,.21,.12))*(1.-smoothstep(.2,.8,foot));}
  }
  // 奥ほど灯りが重なって明るさがそろい、硝子のすぐ内側は外の光も受ける。
  c*=kind<1.5?.80:kind<2.5?1.12:1.;c+=c*day*.22*exp(-deep*.9);c*=mix(.94,1.06,dark)*open;
  // 硝子の映り込み。上は庇の裏、水平に近い帯は広場の空と日傘、下は舗装。
  float face=abs(v.z),F=.055+.62*pow(1.-face,4.),el=v.y/max(length(v.xz),.01);
  float leaf=toss(floor(vec2((q.x+v.x*iz*14.)*.55,el*22.)));
  vec3 sky=mix(vec3(.60,.65,.71),vec3(.045,.055,.095),dark)*(.62+.5*leaf),pave=mix(vec3(.30,.31,.34),vec3(.030,.034,.052),dark);
  vec3 mirror=el>0.?mix(sky,vec3(.022),smoothstep(.16,.30,el)):mix(sky*.7,pave,smoothstep(0.,.12,-el));
  c=c*vec3(.93,.965,.955)*(1.-F)+mirror*(F+.04*day);
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
 const mesh=new T.Mesh(g,material);mesh.name='一般施設'+id+' 店内の見える硝子'
 return mesh
}
