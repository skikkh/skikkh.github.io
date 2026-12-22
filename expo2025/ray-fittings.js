// レイガーデン専用の内装部材。頂点は u, 高さ, v。配置と歩行の共通座標を最後に現地の傾きへ変換する。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {tilt,local} from './ray-plan.js'
export const point=(u,h,v)=>[u,h,v+.06235*u]
// 角を半径 r で丸めた長方形の外周
export function rounded(a,A,b,B,r,n=5){
 const out=[]
 for(const [x,z,s] of [[A-r,B-r,0],[a+r,B-r,1],[a+r,b+r,2],[A-r,b+r,3]])for(let i=0;i<=n;i++){const q=(s+i/n)*Math.PI/2;out.push([x+r*Math.cos(q),z+r*Math.sin(q)])}
 return out
}
export function fittings(parent,light){
 const mat=light.material(5,null,[1,1,1],true)
 mat.side=T.DoubleSide
 mat.fragmentShader=mat.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   // 室内の拡散光。天井灯の発光、布、木、織り、金属の反射を別に扱う。
   vec2 origin75=P.xz-vec2(286.008,253.556);
   vec2 loc75=vec2(dot(origin75,vec2(-.88448605,.46656664)),dot(origin75,vec2(-.46656664,-.88448605)));
   loc75.y-=loc75.x*.06235;
   float room75=step(0.,loc75.x);
   float open75=smoothstep(8.,20.,loc75.y)*(1.-room75)+room75*smoothstep(-4.,-1.,.83065*loc75.x-27.-loc75.y);
   float facing75=.76+.225*n.y+.131*dot(n.xz,vec2(.78,-.62));
   vec2 wall75=vec2(dot(n.xz,vec2(-.88448605,.46656664)),dot(n.xz,vec2(-.46656664,-.88448605)));
   float edge75=pow(1.-abs(clamp(dot(n,view),-1.,1.)),3.);
   float height75=max(0.,P.y-4.586*room75);
   vec3 bounce75=mix(vec3(.99,.91,.80),vec3(.72,.58,.43),night);
   bounce75=mix(bounce75,mix(vec3(1.13,1.09,1.04),vec3(.27,.25,.28),night),open75*.64);
   // 客席後方と窓からの拡散光、舞台の前明かりと間接光。実測照度ではない。
   float x75=loc75.x+21.55;
   float stage75=(1.-room75)*(1.-smoothstep(6.4,10.2,loc75.y))*(1.-smoothstep(9.5,15.2,abs(x75)));
   float aisle75=smoothstep(2.,14.,loc75.y)*(1.-room75);
   float window75=room75*(1.-smoothstep(.0,9.,loc75.y-max(.83065*loc75.x-27.,-9.8)));
   float along75=(loc75.x-4.4)*(1.-room75)+loc75.y*room75;
   float distance75=min(abs(loc75.x-(room75>.5?4.49:-37.27)),abs(loc75.y-(room75>.5?14.18:-7.06)));
   float corner75=.75+.25*smoothstep(.0,1.14,distance75);
   vec3 daylight75=mix(vec3(.91,.937,1.00),vec3(1.41,1.43,1.59),window75+.61*aisle75);
   float pooling75=.52+.34*cos(along75*1.21)+.13*cos(loc75.x*2.73+loc75.y*.24);
   vec3 glow75=mix(vec3(.84,.869,.869),vec3(1.47,1.32,1.13),pooling75);
   bounce75*=mix(daylight75,glow75,night)*mix(1.,corner75,.74);
   vec2 front75=vec2((x75+1.23)*.11,(loc75.y-2.7)*.19);
   float key75=1.-smoothstep(.03,1.92,dot(front75,front75));
   bounce75+=vec3(.42,.36,.31)*stage75*key75*(.74+night*.34);
   if(P.y<1.16&&P.y>.85&&n.y>.92)bounce75+=.14*vec3(1.,.81,.55)*stage75*pow(.5+.5*cos(x75*.926+loc75.y*.052),3.);
   bounce75+=vec3(.159,.147,.14)*room75*(1.-smoothstep(5.31,7.87,P.y))*(.4+.6*window75+.4*night);
   vec3 finish75=col*facing75*bounce75;
   float fleck75=sampleGrit.r-.5;
   if(U.x>.5&&U.x<1.5){
     vec2 cut75=mix(vec2(loc75.y*abs(wall75.x)+loc75.x*abs(wall75.y),P.y),loc75,abs(n.y));
     vec3 oak75=texture2D(wood,cut75*vec2(.18,.47)).rgb;
     float joint75=cut75.y*6.;
     float aa75=fwidth(joint75);
     float gap75=(1.-smoothstep(.01,.045+.44*aa75,abs(fract(joint75+.5)-.5)))*(1.-smoothstep(.16,.74,aa75));
     float stripe75=fract(sin(floor(joint75)*43.65)*713.46);
     finish75*=.807+.42*oak75.r-.123*gap75+.08*fleck75+.079*stripe75;
     finish75*=vec3(1.,.975+.068*oak75.g,.944+.139*oak75.b);
     finish75+=vec3(.048,.041,.028)*edge75;
   }else if(U.x>1.5&&U.x<2.5){
     float fold75=loc75.x+loc75.y;
     float weave75=cos(fold75*520.)*cos(P.y*670.)*(1.-smoothstep(.002,.012,fwidth(fold75)));
     finish75*=.84+.19*U.y+.041*weave75+.041*fleck75;
     finish75+=col*(.10*edge75+.09)*bounce75;
   }else if(U.x>2.5&&U.x<3.5){
     // 直線の平編みと窓際の細かな丸編み。交点の上・下を交互に返し、帯が細い距離で平均化する。
     float round75=step(1.5,U.y);
     vec2 cell75=vec2((U.x-2.625)/.75,U.y-2.*round75)*mix(vec2(9.,8.),vec2(96.,104.),round75);
     vec2 rate75=fwidth(cell75);
     float thin75=1.-smoothstep(.22,.82,max(rate75.x,rate75.y));
     vec2 cross75=abs(fract(cell75)-.5);
     float layer75=step(.4,fract(.5*(floor(cell75.x)+floor(cell75.y))));
     float top75=mix(cross75.x,cross75.y,layer75);
     float across75=mix(cross75.y,cross75.x,layer75);
     float dark75=1.-smoothstep(.33,.454,top75);
     if(thin75>.91&&min(cross75.x,cross75.y)>.42)discard;
     float loop75=mix(.46-.19*cos(6.283185*across75),1.13+.24*cos(6.283185*top75),dark75);
     finish75*=1.+(loop75-1.)*thin75+.28*fleck75;
     finish75+=vec3(.056,.055,.051)*edge75*(1.+.35*thin75*loop75);
   }else if(U.x>3.5&&U.x<4.5){
     vec3 sheen75=reflect(-view,n);
     float glint75=pow(max(0.,dot(sheen75,vec3(.27,.83,-.34))),6.);
     finish75+=vec3(.077,.068,.062)*edge75+.085*glint75;
     finish75*=.91+.16*smoothstep(-.278,.22,sheen75.y)+.053*fleck75;
   }else if(U.x>4.5&&U.x<5.5){
     finish75=col*(1.4+.8*night);
   }else if(U.x>5.5&&U.x<6.5){
     vec2 warp75=vec2(loc75.x+loc75.y*(1.-abs(n.y)),mix(P.y,loc75.y,abs(n.y)));
     float rug75=texture2D(stone,warp75*.237).r;
     float pile75=texture2D(stone,warp75.yx*vec2(1.43,2.39)).g;
     finish75*=.78+.73*(rug75-.33)+.541*(pile75-.33)+.397*fleck75+.087*sin(warp75.x*3.4+sin(warp75.y*2.3+7.*rug75));
     finish75+=vec3(.028,.025,.037)*edge75;
   }else if(U.x>6.5&&U.x<7.5){
     // LEDビジョン、消灯中のモジュール目地。
     vec2 panel75=vec2(loc75.x+loc75.y,P.y)*2.;
     vec2 join75=1.-smoothstep(vec2(.003),vec2(.009)+fwidth(panel75),abs(fract(panel75+.5)-.5));
     finish75+=col*vec3(.15,.19,.23)*(.21+edge75);
     finish75*=.98+.117*fleck75-.087*max(join75.x,join75.y);
   }else if(U.x>7.5&&U.x<8.5){
     // リブが１画素に収まる距離で陰影を平均し、縞の反転をなくす。
     float ridge75=(loc75.y+3.31)/.172;
     float wide75=max(.0001,fwidth(ridge75));
     float a75=6.283185*ridge75;
     float tone75=.125*cos(a75)-.047*sin(a75);
     tone75-=.049*cos(a75*2.)*(1.-smoothstep(.09,.276,wide75));
     float amplitude75=1.-smoothstep(.15,.54,wide75);
     finish75=col*bounce75*(.765+tone75*amplitude75+.039*fleck75);
   }else if(U.x>8.5&&U.x<9.5){
     vec2 grille75=vec2(loc75.x,mix(P.y,loc75.y,abs(n.y)))*18.;
     vec2 delta75=abs(fract(grille75+.5)-.5);
     vec2 footprint75=fwidth(grille75);
     if(min(footprint75.x,footprint75.y)>.751||min(delta75.x,delta75.y)>.048)discard;
     finish75*=.69;
   }else if(U.x>9.5&&U.x<10.5){
     // レンズだけを光らせ、金物、背面や幕に発光色を転写しない。
     float facingLens75=max(0.,dot(view,n));
     finish75=col*(.61+(.52+night)*pow(facingLens75,4.));
   }else if(U.x>10.5&&U.x<11.5){
     vec2 face75=vec2(loc75.x+loc75.y,P.y)*166.;
     float holes75=1.-smoothstep(.21,.38,length(fract(face75)-.5));
     finish75*=.91+.27*fleck75-.42*holes75*(1.-smoothstep(.24,.81,fwidth(face75.x)));
   }
   if(U.x>11.5&&U.x<12.5){
     vec3 ray75=reflect(-view,n);
     float curve75=abs(sin(ray75.x*5.7+ray75.z*4.27));
     finish75=col*(.52+.325*curve75)+.29*vec3(.9,1.,.871)*pow(curve75,22.)+vec3(.15,.218,.105)*edge75;
   }
   if(U.x>12.5&&U.x<13.5){
     // 光沢仕上げのカウンターと銅色のフード。窓割りに沿う反射を局所座標で計算する。
     vec3 dir75=reflect(-view,n);
     float du75=dot(dir75.xz,vec2(-.88448605,.46656664));
     float dv75=dot(dir75.xz,vec2(-.46656664,-.88448605))-.06235*du75;
     float t75=(-9.56-loc75.y)/min(dv75,-.001);
     vec2 hit75=vec2(loc75.x,P.y)+t75*vec2(du75,dir75.y);
     float shine75=smoothstep(7.91,8.14,hit75.x)*(1.-smoothstep(13.14,13.36,hit75.x));
     shine75*=smoothstep(5.45,5.74,hit75.y)*(1.-smoothstep(7.36,7.69,hit75.y));
     shine75*=.43+.57*smoothstep(.016,.052,abs(fract((hit75.x-8.035)/2.653+.5)-.5));
     finish75+=vec3(.33,.35,.38)*shine75*(.59+edge75)*(1.-night*.67)+.08*edge75;
     finish75+=vec3(.27,.179,.09)*pow(max(.0,dot(dir75,normalize(vec3(.71,.46,.55)))),14.);
     finish75*=.985+.142*fleck75;
   }
   // 建物の軸に合わせた座標。仕上げの割付と木目はこの向きで取る。
   vec2 axis75=vec2(loc75.x+(loc75.y+loc75.x*.06235)*.06235,loc75.y);
   float side75=abs(wall75.x);
   vec2 face75b=mix(vec2(mix(axis75.x,axis75.y,side75),P.y),axis75,step(.7,abs(n.y)));
   if(U.x>13.5&&U.x<14.5){
     // 高窓の向こうの空。昼は明るい曇り空、夜は群青。
     finish75=col*mix(mix(vec3(1.02,1.08,1.15),vec3(.86,1.0,1.22),smoothstep(8.,14.,P.y)),vec3(.030,.040,.115),night);
     // 14.3 は窓を囲む色硝子。夜は外光ではなく室内の灯りで見える。
     if(U.x>14.2)finish75=mix(finish75,col*facing75*bounce75*.72,night);
   }else if(U.x>14.5&&U.x<15.5){
     // 濃灰の大理石調の化粧板。白い筋は向きの違う二段の曲線。
     vec2 slab75=face75b+.16*(texture2D(stone,face75b*.21).rg-.5);
     float cloud75=texture2D(stone,slab75*.33).r;
     float a76=slab75.x*.9+slab75.y*1.5+2.6*texture2D(stone,slab75*.17).g;
     float b76=slab75.x*2.3-slab75.y*1.1+3.1*texture2D(stone,slab75.yx*.19).b;
     float vein75=(1.-smoothstep(.0,.035+fwidth(a76)*.7,abs(fract(a76)-.5)))*.75+(1.-smoothstep(.0,.028+fwidth(b76)*.7,abs(fract(b76)-.5)))*.42;
     finish75*=.72+.55*cloud75;
     finish75+=vec3(.15,.15,.155)*vein75*bounce75*(.15+.85*cloud75);
     finish75+=vec3(.05)*edge75;
   }else if(U.x>15.5&&U.x<16.5){
     // 継ぎ目のない柾目の化粧板。U.y が 0 なら奥行き方向、1なら横方向へ木目を通す。
     vec2 grain75=mix(face75b.yx,face75b,step(.5,U.y));
     float fine75=texture2D(wood,grain75*vec2(.09,.83)).r;
     float line75=sin(grain75.y*190.+7.*texture2D(wood,grain75*vec2(.05,.21)).g+2.*sin(grain75.x*.9));
     finish75*=.86+.27*fine75+.045*line75*(1.-smoothstep(.25,.9,fwidth(grain75.y*190.)))+.04*fleck75;
     finish75+=vec3(.045,.041,.034)*edge75;
   }else if(U.x>16.5&&U.x<17.5){
     // 青銅色のむら塗りの帯壁。
     float patch76=texture2D(stone,face75b*vec2(.37,.51)).r+.6*texture2D(stone,face75b.yx*.93).g;
     finish75*=.63+.50*patch76+.05*fleck75;
     finish75+=vec3(.075,.070,.050)*edge75;
   }else if(U.x>17.5&&U.x<18.5){
     // 節のある杉板。幅約17cm、建物の長手に通す。節は板ごとに散らす。
     float row75=axis75.y*6.;
     float id75=floor(row75),aa76=fwidth(row75);
     float rnd75=fract(sin(id75*43.17)*18317.17);
     float gap76=(1.-smoothstep(.02,.06+.44*aa76,abs(fract(row75+.5)-.5)))*(1.-smoothstep(.2,.9,aa76));
     vec3 cedar75=texture2D(wood,vec2(axis75.x*.21+rnd75*7.3,axis75.y*.71+rnd75)).rgb;
     float cell76=axis75.x*1.55+rnd75*11.;
     float pick75=fract(sin(floor(cell76)*91.7+id75*57.3)*43758.5);
     vec2 knot76=vec2((fract(cell76)-.25-.5*pick75)*.645,(fract(row75)-.3-.4*fract(pick75*7.1))*.167);
     float spot76=(1.-smoothstep(.006,.022,length(knot76*vec2(.72,1.))))*step(.34,pick75)*(1.-smoothstep(.18,.7,aa76));
     finish75*=.76+.36*cedar75.r+.15*rnd75-.24*gap76;
     finish75*=mix(vec3(1.),vec3(.40,.30,.24),spot76*.85);
     finish75*=vec3(1.05,.985,.90);
   }else if(U.x>18.5&&U.x<19.5){
     // 擦れた灰紫のタイルカーペット。50cm角の目地はごく薄い。
     vec2 tile76=axis75*2.;
     float worn75=texture2D(stone,axis75*.47).r+.7*texture2D(stone,axis75.yx*vec2(1.3,.38)).g;
     float speck75=texture2D(stone,axis75*3.1).b;
     finish75=mix(vec3(.31,.285,.30),vec3(.60,.565,.555),smoothstep(.45,1.05,worn75+.14*(speck75-.4)))*col*facing75*bounce75;
     vec2 seam76=1.-smoothstep(vec2(.004),vec2(.011)+fwidth(tile76),abs(fract(tile76+.5)-.5));
     finish75*=1.+.10*fleck75-.05*max(seam76.x,seam76.y);
   }else if(U.x>19.5&&U.x<20.5){
     // 槌目の銅板。小さな凹みごとに反射の向きを変える。
     vec2 dent75=face75b*vec2(30.,30.);dent75.x+=.5*mod(floor(dent75.y),2.);
     vec2 bowl75=fract(dent75)-.5;float close76=1.-smoothstep(.3,1.2,fwidth(dent75.x));
     vec3 bent75=normalize(n+vec3(bowl75.x,bowl75.y,-bowl75.x)*.20*close76);
     vec3 mirror75=reflect(-view,bent75);
     finish75*=.80+.42*smoothstep(-.5,.8,mirror75.y)+.10*fleck75;
     finish75+=vec3(.62,.34,.15)*pow(max(0.,dot(mirror75,normalize(vec3(.35,-.25,-.8)))),7.)*.34+vec3(.10,.05,.02)*edge75;
   }else if(U.x>21.5){
     // 土色の平滑な舗装。写真06・07に板目はなく、細かな骨材と広い色むらだけが見える。
     float broad75=texture2D(stone,loc75*.083).r,grit75=texture2D(stone,loc75*1.7).g;
     finish75*=.90+.20*broad75+.10*(grit75-.4)+.10*fleck75;
     finish75+=vec3(.030,.026,.020)*edge75;
   }else if(U.x>20.5){
     // 赤い絨毯。金茶の蔓と小花を千鳥に散らす。図柄は写真5の密度に合わせた近似。
     vec2 bloom75=axis75*6.4;bloom75.x+=.5*mod(floor(bloom75.y),2.);
     vec2 petal75=fract(bloom75)-.5;float seed76=fract(sin(dot(floor(bloom75),vec2(12.9,78.2)))*43758.5);
     float turn76=atan(petal75.y,petal75.x)+6.28*seed76,near76=1.-smoothstep(.25,.9,fwidth(bloom75.x));
     float flower75=1.-smoothstep(.0,.05,length(petal75)-(.13+.065*cos(5.*turn76)));
     float vine75=1.-smoothstep(.03,.075,abs(petal75.y-.27*sin(6.283*petal75.x+seed76)));
     finish75=mix(finish75*(.86+.3*fleck75),vec3(.52,.36,.15)*facing75*bounce75,mix(.17,max(flower75*.85,vine75*.5),near76));
   }
   float leg75=smoothstep(.0,.32,height75);
   if(height75>.009&&height75<.32)finish75*=.74+.26*leg75;
   float external75=U.x>4.5&&U.x<5.5||U.x>9.5&&U.x<10.5?0.:.11+.09*open75;
   if(U.x>7.5&&U.x<8.5)external75=.035;
   if(U.x>13.5&&U.x<14.5)external75=0.;
   if(U.x>14.5)external75*=.5;
   result=mix(finish75,result,external75);
   if(any(isnan(result))`)
 // turn を立てると建物の軸 (a,b) で受け取り、せん断ではなく回転で u,z へ移す。
 return function part(label,instances=null,alpha=1,turn=false){
  const C=Math.cos(tilt),S=Math.sin(tilt)
  const pos=[],colors=[],uv=[],ix=[]
  let integral=true
  function quad(a,b,c,d,t,k=0){
   const n=pos.length/3
   for(const q of [a,b,c,d]){
    if(turn&&!instances)pos.push(q[0]*C-q[2]*S,q[1],q[0]*S+q[2]*C)
    else pos.push(q[0],q[1],q[2]+(instances?0:q[0]*.06235))
    colors.push(t>>16,(t>>8)&255,t&255)
    const x=q[4]??k,y=q[3]??1
    if(integral&&(!Number.isInteger(x)||!Number.isInteger(y)))integral=false
    uv.push(x,y)
   }
   ix.push(n,n+1,n+2,n,n+2,n+3)
  }
  function box(x,y,z,w,h,d,t,k=0,angle=0){
   const c=Math.cos(angle),s=Math.sin(angle)
   const p=(i,j,l)=>[x+(c*w*i-s*d*l)*.5,y+j*h*.5,z+(s*w*i+c*d*l)*.5]
   for(const a of [-1,1]){
    quad(p(-1,a,-1),p(-1,a,1),p(1,a,1),p(1,a,-1),t,k)
    quad(p(a,-1,-1),p(a,-1,1),p(a,1,1),p(a,1,-1),t,k)
    quad(p(-1,-1,a),p(1,-1,a),p(1,1,a),p(-1,1,a),t,k)
   }
  }
  function tube(u,v,b,h,r,t,n=12,k=0){
   const p=(i,y)=>[u+r*Math.cos(2*Math.PI*i/n),y,v+r*Math.sin(2*Math.PI*i/n)]
   for(let i=0;i<n;i++)quad(p(i,b),p(i,h),p(i+1,h),p(i+1,b),t,k)
  }
  // 二点を結ぶ角材。w は水平方向、d はそれと直交する方向の太さ。
  function beam(a,b,w,d,t,k=0){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],m=Math.hypot(x,y,z)||1,D=[x/m,y/m,z/m]
   const l=Math.hypot(D[0],D[2]),R=l>.001?[-D[2]/l,0,D[0]/l]:[1,0,0]
   const N=[D[1]*R[2]-D[2]*R[1],D[2]*R[0]-D[0]*R[2],D[0]*R[1]-D[1]*R[0]]
   const p=(e,i,j)=>[0,1,2].map(q=>(e?b:a)[q]+R[q]*w*.5*i+N[q]*d*.5*j)
   const ring=[[-1,-1],[1,-1],[1,1],[-1,1]]
   for(let i=0;i<4;i++){const [e,f]=ring[i],[g,h]=ring[(i+1)%4];quad(p(0,e,f),p(0,g,h),p(1,g,h),p(1,e,f),t,k)}
   for(const e of [0,1])quad(...ring.map(([i,j])=>p(e,i,j)),t,k)
  }
  // 平面の折線に沿う面と、角の丸い天板。
  function wall(path,y,Y,t,k=0){for(let i=1;i<path.length;i++){const [a,b]=path[i-1],[A,B]=path[i];quad([a,y,b],[A,y,B],[A,Y,B],[a,Y,b],t,k)}}
  function slab(path,y,Y,t,k=0,edge=t,e=k){
   const c=path.reduce(([a,b],[x,z])=>[a+x/path.length,b+z/path.length],[0,0])
   for(let i=0;i<path.length;i++){
    const [a,b]=path[i],[A,B]=path[(i+1)%path.length]
    quad([c[0],Y,c[1]],[a,Y,b],[A,Y,B],[c[0],Y,c[1]],t,k);quad([c[0],y,c[1]],[a,y,b],[A,y,B],[c[0],y,c[1]],edge,e)
    quad([a,y,b],[A,y,B],[A,Y,B],[a,Y,b],edge,e)
   }
  }
  function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
   g.setAttribute('uv',integral?new T.Uint8BufferAttribute(uv,2):new T.Float32BufferAttribute(uv,2))
   // ４頂点は部材の一面専用。共用ライトの法線入力は符号付き１バイトにして一度だけ生成。
   const norm=new Int8Array(pos.length)
   for(let i=0;i<pos.length;i+=12){
    const x=pos[i+3]-pos[i],y=pos[i+4]-pos[i+1],z=pos[i+5]-pos[i+2]
    const X=pos[i+6]-pos[i],Y=pos[i+7]-pos[i+1],Z=pos[i+8]-pos[i+2]
    const a=y*Z-z*Y,b=z*X-x*Z,c=x*Y-y*X,m=127/Math.max(.0000000001,Math.hypot(a,b,c))
    for(let j=i;j<i+12;j+=3){
     norm[j]=Math.round(a*m);norm[j+1]=Math.round(b*m);norm[j+2]=Math.round(c*m)
    }
   }
   g.setAttribute('normal',new T.BufferAttribute(norm,3,true))
   g.setIndex(ix)
   let mesh,m=mat
   if(alpha<1){
    m=light.material(5,null,[1,1,1],true)
    m.side=T.DoubleSide;m.transparent=true;m.depthWrite=false;m.forceSinglePass=true
    m.fragmentShader=mat.fragmentShader.replace('haze(result,P),0.,16.),1.);','haze(result,P),0.,16.),'+alpha+');')
    if(!instances){
     // 写真08の透かし編み。画素より細かくなった網目は平均の透過率に馴染ませる。
     m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),'+alpha+');',`
       vec2 thread75=vec2((U.x-2.)*384.,P.y*147.);
       vec2 rate75=fwidth(thread75);
       vec2 knot75=fract(thread75+vec2(floor(thread75.y)*.5,0.))-.5;
       float hole75=smoothstep(.256,.449,length(knot75));
       float screen75=1.-smoothstep(.17,.62,max(rate75.x,rate75.y));
       float net75=mix(.49,.116+.80*hole75,screen75);
       gl_FragColor=vec4(clamp(haze(result,P),0.,16.),net75);`)
    }else{
     // 各椅子に追従する局所的な接地の陰。遠くでは消し、床の色や壁に書き込まない。
     m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2
     m.fragmentShader=m.fragmentShader.replace('haze(result,P),0.,16.),'+alpha+');',`haze(result,P),0.,16.),
       .264*(1.-smoothstep(.002,.248,dot(U-.5,U-.5)))*(1.-smoothstep(18.,31.,dist)));`)
    }
   }
   if(instances){
    mesh=new T.InstancedMesh(g,m,instances.length)
    const transform=new T.Matrix4(),color=new T.Color()
    for(let i=0;i<instances.length;i++){
     const [u,y,v,a0,t,pitch=0]=instances[i],a=a0+(turn?tilt:0),c=Math.cos(a),s=Math.sin(a),b=Math.cos(pitch),d=Math.sin(pitch)
     const z=turn?c:c-.06235*s,[U,Z]=turn?local(u,v):[u,v+.06235*u]
     transform.set(c,s*d,-s*b,U,0,b,d,y,turn?s:s+.06235*c,-z*d,z*b,Z,0,0,0,1)
     mesh.setMatrixAt(i,transform)
     if(t!==undefined)mesh.setColorAt(i,color.setHex(t).convertLinearToSRGB())
    }
    // releaseChildren は geometry/material を解放する。個別の行列バッファも同時に返す。
    g.addEventListener('dispose',()=>mesh.dispose())
   }else mesh=new T.Mesh(g,m)
   mesh.name='E12 '+label
   attachDetail(parent,mesh)
  }
  return {quad,box,tube,beam,wall,slab,finish}
 }
}
