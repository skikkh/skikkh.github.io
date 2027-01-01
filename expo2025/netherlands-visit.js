// 094 S13。球の真下が原点。RAU上下階、ramps-section、sphere-sectionの輪郭を
// 3-81-0の外周39.18mに合わせた。実測できない床高・手摺・什器は近似。
// T は館専用の呼出側から受け取り、Three.js の二重読み込みを避ける。
import {pen} from './outline-share.js'
const ground=.036,deck=4.32,mid=(ground+deck)/2
// x始点、終点、床高さ、奥行の範囲。水平な折返しも床と判定の双方で使う。
const ramps=[
 [5.72,11.06,ground,.35,-6.23,-4.07],
 [11.06,12.89,.35,.35,-8.38,-4.07],
 [-10.27,11.06,1.60,.35,-8.38,-6.23],
 [-12.09,-10.27,1.60,1.60,-8.38,-4.07],
 [-10.27,15.02,1.60,3.04,-6.23,-4.07],
 [15.02,17.96,3.04,3.04,-8.38,-4.07],
 [-9.67,15.02,deck,3.04,-8.38,-6.23],
 [-12.09,-9.67,deck,deck,-8.38,-4.07]
]
const height=([a,b,h,k],x)=>h+(k-h)*(x-a)/(b-a)
const steps=12,step=(deck-ground)/(2*steps),stairX=10.02,stairZ=.46
const rack=[9.644,12.28,4.282,4.844]
const counters=[rack,[9.94,18.92,1.57,2.72],[9.45,11.93,5.829,6.52],[13.15,15.8,5.34,6.52],[17.36,18.44,3.9,6.36],[18.85,19.48,1.57,6.71]]
const westBeds=[[-7.84,-5.38,-23.17],[-5.38,-1.46,-24.28],[1.04,5.45,-24.32],[5.45,7.72,-24.62]]
// 前庭の樹島に沿う三台。建築7と点群の座面の帯を対応させた。最後の角度は近似。
const forecourt=[[-17.34,13.37,.024],[-15.18,13.3,-.044],[-16.71,17.76,-.164]]
// 9月掲載の西角からの写真。片持ちの中心が順に見える部分。数とピッチは近似。
const shades=[-20.34,-17.54,-14.74,-11.94,-9.14,-6.34]
const pillars=[10.4,13.4,16.37]
const solar=(x,z)=>Math.hypot(x,z)
function stairLevel(i){return ground+step*Math.max(0,Math.min(steps,Math.ceil(i)))}
// 訪問者の眼高で上下に重なる通路を選択。非公開室・転落側は通路を設定しない。
export function netherlandsLevel(x,z,eye){
 if(z>8.48&&z<9.83&&x< -5.6&&shades.some(a=>Math.abs(a-x)<.68))return false
 if(z>12.4&&z<18.55&&x< -13.7&&x> -18.69){
   for(const [a,b,t] of forecourt){
     const u=(x-a)*Math.cos(t)+(z-b)*Math.sin(t),v=(z-b)*Math.cos(t)-(x-a)*Math.sin(t)
     if(Math.abs(u)<1.168&&Math.abs(v)<.477)return false
   }
 }
 if(x< -20.03&&westBeds.some(([a,b,west])=>z>=a-.12&&z<=b+.12&&x>west-.11))return false
 if(x< -20.15||x>20.93||z< -8.77||z>10.01)return
 const ok=y=>Math.abs(eye-1.67-y)<.53?y:false
 const inArea=(a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d
 if(z>=6.82){
   if(x< -3.77&&z<=(x< -12?8.32:8.76)||x>2.50&&x<7.1&&z<9.82||x>9.16&&z<9.82)return false
   if(z<7.49&&x>7.1&&x<9.16&&(x<7.53||x>8.56))return false
   if(z>=9.82||z>8.8&&x< -4)return
   if(x> -3.77&&x<2.5||x>=7.1&&x<=9.16)return ok(ground)
   return
 }
 if(x>19.83||x< -19.83)return
 if(z< -4.06){
   for(const ramp of ramps){
     const [a,b,h,k,lo,hi]=ramp
     if(inArea(a,b,lo,hi)&&ok(height(ramp,x))!==false){
       if(z< -8.11||x< -11.72||x>17.36||z> -4.36&&!(x>4.04&&x<5.48&&eye<2.15||x< -6.55&&x> -8.13&&eye>5.5))return false
       if(Math.abs(z+6.23)<.275&&(hi-lo<3||hi-lo>3&&Math.min(x-a,b-x)<.22))return false
       if(h===.35&&k===.35&&x>12.45)return false
       return height(ramp,x)
     }
   }
   if(inArea(4.04,5.72,-5.94,-4.06)&&(z< -4.41||x<5.48))return ok(ground)
   if(inArea(-9.7,-6.55,-5.93,-4.06)&&(z< -4.41||x> -8.13))return ok(deck)
   return false
 }
 // 二階の踊り場、二方向に折れる階段とアクセス廊下。
 if(inArea(16.99,19.11,-3.61,stairZ))return ok(mid+stairLevel((z+1.94)/.2)-ground)
 if(inArea(13.61,17,-3.62,-1.94)&&!(x>16.38&&z> -2.21))return ok(mid)
 if(inArea(stairX,13.61,-3.62,-1.94))return ok(stairLevel((x-stairX)/.299))
 if(eye>4.3){
   if(inArea(-8.13,-6.55,-4.08,.91))return ok(deck)
   if(inArea(-7.36,7.36,-.92,.92)||solar(x,z)<2.09)return ok(deck)
   if(x>18.48&&z>2.61)return false
   if(inArea(6.61,9.29,-1.08,5.93)||inArea(9,19.09,1.73,5.93)||inArea(16.99,19.11,.45,2.14))return ok(deck)
   return false
 }
 // 階段室と売店の境は、開いた引戸の中央だけを通す。
 if(z>1.2&&z<1.64&&x>6.4&&x<9.7&&(x<7.56||x>8.76))return false
 if(inArea(-5.87,5.84,-3.2,6.82)||inArea(4.04,5.48,-4.08,-2.97)){
   if(solar(x,z)<1.46||inArea(-.49,.49,.98,1.64))return false
   if(inArea(5.31,5.9,-1.24,4.7)||inArea(2.15,3.72,-3.23,-1.84)||inArea(3.19,3.71,-2.24,2.58))return false
   return ok(ground)
 }
 if(inArea(7.53,8.56,5.81,6.82))return ok(ground)
 if(inArea(6.82,9.27,-3.63,2.47)||inArea(8.76,10.03,-3.62,-1.94)||inArea(6.82,19.11,1.86,6.09)){
   if(inArea(6.8,7.32,-1.43,1.52)||counters.some(([a,b,c,d])=>inArea(a-.24,b+.24,c-.24,d+.24)))return false
   if(z>5.55&&pillars.some(q=>Math.abs(x-q)<.34))return false
   return ok(ground)
 }
 return false
}

// 発光、木、室内の拡散面、球内スクリーン、鏡、文字を一つの描画にまとめる。
const vertex=`
attribute vec4 finish;
uniform float time;
varying vec3 q;
varying vec4 paint;
varying vec2 st;
void main(){
 q=position;
 paint=finish;
 st=uv;
 if(finish.a>13.5&&finish.a<16.5){
   float x=finish.a<14.5?-24.29:finish.a<15.5?-22.839:-21.396;
   float z=finish.a<14.5?6.493:finish.a<15.5?6.513:6.509;
   vec3 pin=vec3(x-.081,4.809+uv.y*1.012,z);
   q+=flyCloth(position-pin,uv.x,uv.y,finish.a+9.,time);
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
}`
const fragment=`
uniform float night,after,time;
uniform sampler2D label;
uniform vec3 visitor;
varying vec3 q;
varying vec4 paint;
varying vec2 st;
float hash(vec2 p){return fract(53.593*fract(dot(p,vec2(.06711056,.00583715))));}
float bell(float x){return exp(-x*x);}
float random2(vec2 p){
 vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float cloud2(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(random2(i),random2(i+vec2(1,0)),f.x),
            mix(random2(i+vec2(0,1)),random2(i+vec2(1,1)),f.x),f.y);
}
float inkDot(vec2 p,float a){
 vec2 uv=fract(p)-.5;
 float blur=clamp(length(fwidth(p))*.47,.008,.6);
 return mix(1.-smoothstep(a-blur,a+blur,length(uv)),3.14159*a*a,smoothstep(.28,.61,blur));
}
// 折返しの壁の印刷。流れ関数の等高線を、間隔をほぼ一定に保った短い線に分ける。
float swirl(vec2 w,vec2 c,float a,float s){vec2 d=w-c;return a*log(dot(d,d)+s);}
float flow(vec2 w,float id){
 if(id<.5)return 1.1*w.y-.62*w.x+swirl(w,vec2(.53,1.2),.42,.05)-swirl(w,vec2(3.54,2.19),.3,.03)+swirl(w,vec2(2.26,.55),.34,.03)+.12*sin(w.x*3.1+w.y*1.7);
 if(id<2.5)return .7*w.y+.45*w.x+swirl(w,vec2(3.54,2.16),.46,.02)-swirl(w,vec2(2.98,3.05),.2,.01)-.1*sin(2.6*w.x-2.1*w.y);
 if(id<3.5)return 1.1*w.y+.13*sin(w.x*2.2)+.62*cloud2(w*vec2(1.7,3.1))+.2*cloud2(w*vec2(5.,7.)+3.)+swirl(w,vec2(2.72,.95),.2,.03);
 return 1.15*length((w-vec2(2.2,2.2))*vec2(.8,1.25))+swirl(w,vec2(1.75,2.36),.1,.02)-swirl(w,vec2(2.55,2.3),.1,.02);
}
float strands(vec2 w,float id,float gap,float px){
 float s=flow(w,id);
 vec2 g=vec2(flow(w+vec2(.004,0.),id)-s,flow(w+vec2(0.,.004),id)-s)/.004;
 float m=max(length(g),.05),n=exp2(floor(.5-log2(gap*m)));
 float f=s*n,row=floor(f),d=abs(fract(f)-.5)/(n*m);
 float seg=random2(vec2(row+17.*id,floor((w.x+.37*w.y)*6.+9.*random2(vec2(row,3.)))));
 float thick=gap*.125,ink=clamp((thick-d)/px+.5,0.,1.)*min(1.,2.*thick/px);
 return mix(ink,min(1.,2.*thick*n*m),smoothstep(.35,.9,px/gap))*step(.22,seg);
}
void main(){
 float foot=max(max(length(dFdx(st)),length(dFdy(st))),.0004);
 vec3 n=normalize(cross(dFdx(q),dFdy(q)));
 vec3 view=normalize(visitor-q);
 float k=paint.a;
 vec3 v=paint.rgb;
 float on=max(night,smoothstep(.04,.91,after));
 float h=q.y;
 float r=length(q.xz);
 // スロープ奥壁と天井は球の外まで。湾曲した内スクリーンに届かないよう切り欠く。
 if(k<.5&&q.z< -3.94&&h>5.61&&length(q-vec3(0.,8.275,0.))<5.29)discard;
 float grain=hash(floor((q.xz+q.y*vec2(.725,.563))*350.));
 float diffuse=.69+.18*n.y+.08*n.x+.05*n.z;
 if(k<.5){
   v*=diffuse*(.908+.128*grain);
   if(q.z< -4.){
     v*=.89+.097*cos(q.x*.89);
     // 白い漆喰面にスクリーンからの拡散光、巾木付近の温色光が落ちる。
     if(q.z> -8.42&&h<7.62&&abs(q.x)<18.){
       float rampH=min(abs(h-(2.185+.05694*q.x)),abs(h-(1.002-.05861*q.x)));
       float shine=bell((q.z+6.23)*4.9)+bell((q.z+4.11)*4.9)+bell((q.z+8.35)*4.9);
       v+=vec3(.132,.067,.184)*(.49+.37*abs(n.z));
       // 反対側のスロープの床灯を高い壁に転写しない。
       v+=vec3(.31,.184,.051)*bell(7.7*rampH)*shine*smoothstep(.34,.77,abs(n.y));
       if(abs(n.z)>.91&&q.z> -4.058&&abs(q.x)<6.17)
          v=mix(v,vec3(.817,.755,1.01)*(.781+.146*grain),.71);
     }
     // 傾斜路と中庭の反射の違い。間口からは白い腰壁、内側には青紫の照り返し。
     if(visitor.z> -4.&&q.z> -6.26&&h<4.9&&abs(q.x)<6.29){
       v+=vec3(.175,.156,.221)*(.74+.24*on)*(.67+.32*abs(n.z));
     }else if(visitor.z< -4.&&visitor.y<7.1&&abs(q.x)<17.92){
       float spill=bell((q.x+11.9)*.33)+bell((q.x-12.5)*.42)+bell((q.x-17.7)*.54);
       v+=vec3(.118,.044,.244)*(.211+spill)*(.53+.47*abs(n.z));
     }
   }
   if(q.x>6.2&&h<3.15)v*=vec3(1.044,1.,.977);
   if(q.x>6.25&&q.z<1.45&&q.z> -4.09){
     float landing=bell((q.x-17.89)*.37)*bell((h-3.22)*.51);
     float exitLamp=bell((q.x-8.15)*.45)*bell((h-1.68)*.91);
     v+=vec3(.42,.352,.301)*(.46*landing+.54*exitLamp+.074)*(.79+.21*n.y);
   }
   if(q.x>6.2&&q.z>1.5&&h>=4.25&&h<4.46){
     vec2 delta=q.xz-vec2(16.58,4.145);
     float mark=length(delta),glow=bell((q.x-17.89)*.51)*bell((q.z-4.17)*.625);
     v+=vec3(.267,.064,.39)*glow;
     if(mark<1.22){
       v=mix(vec3(.435,.254,.521),vec3(.982,.581,.869),.28+.68*glow);
       v*=1.-.84*inkDot(delta*15.9,.099);
     }else{
       float joint=min(abs(fract(q.x*.86)-.5),abs(fract(q.z*.86)-.5));
       v*=.67+.29*smoothstep(.0,.006,joint);
       v+=vec3(.235,.158,.078)*bell((q.z-6.43)*1.52)*(.27+.73*pow(abs(cos((q.x-1.93)*1.85)),3.));
     }
   }
   if(h>3.95&&h<4.26&&r>3.1&&abs(q.z)<1.31&&abs(q.x)<6.13)v=vec3(.7,.651,.827);
 }else if(k<1.5){
   float wood=mix(q.z,q.x,abs(n.x));
   float g=sin(133.*wood + 171.*h+2.51*sin(q.x*2.81+q.z*3.))+ .58*sin(242.*wood+228.*h);
   v*=diffuse*(.961+.092*grain+.031*g);
   if(q.z>12.5&&q.x< -13.)v*=mix(vec3(1.26,1.38,1.48),vec3(.39,.265,.181),on);
 }else if(k<2.5){
   if(q.x>5.45&&q.x<6.25&&h<2.52&&q.z>-.11&&q.z<3.54){
     // 背面の板は、上が白く、中ほどから下は淡い黄緑へ落ちる（同じ360度画像）。
     float fall=smoothstep(.95,2.2,h);
     v=q.x>6.?mix(vec3(.72,.77,.47),vec3(.96,.99,.78),fall)*(.94+.06*sin(q.z*.92)):v*vec3(1.31,1.29,1.24)*(.72+.32*n.y+.32*abs(dot(view,n)));
   }else v*=1.9;
 }else if(k<3.5){
   // Tellart ドームの星空。動画を壁に貼らず、曲面上の固定の一場面を描く。
   vec3 d=normalize(q-vec3(0.,8.275,0.));
   vec2 p=d.xz/(1.32+d.y);
   // 星の密度と明るさを分け、スクリーンに貼り付いて見える等間隔の筋を無くす。
   vec2 m=mat2(.76,.65,-.65,.76)*p;
   float a=cloud2(6.*m),b=cloud2(19.*m+2.3*a);
   float dust=.39*a+.304*b+.19*cloud2(48.*m+1.28*b)+.116*cloud2(114.*m);
   float band=bell((m.y+.18+.18*sin(3.*m.x)+.23*(b-.5))*4.);
   float cloud=dust*dust*(.48+.83*band);
   v=vec3(.002,.037,.281)+vec3(.045,.29,1.11)*cloud;
   v+=vec3(.03,.017,.058)*bell((d.y+.16)*11.);
   for(int j=1;j<=3;j++){
     float f=float(j);
     vec2 cell=(p+vec2(.21*f,-.119*f))*(19.+45.*f);
     vec2 id=floor(cell);
     float seed=random2(id+17.);
     vec2 center=.15+.7*vec2(random2(id),random2(id+4.61));
     float d2=length(fract(cell)-center),sharp=pow(seed,18.);
     float size=(.018+.047*sharp)*(.9+.42*dust);
     float px=max(size,.53*length(fwidth(cell)));
     float light=bell(d2/px)*size*size/(px*px);
     v+=vec3(.62,.81,1.17)*step(.66,seed)*(light*(.76+3.61*sharp)+.17*sharp*bell(d2/.149));
   }
 }else if(k<4.5){
   vec3 ray=reflect(-view,n);
   float band=bell(ray.y*13.)+.42*bell((ray.y+.21)*9.);
   v*=.406+.462*band+.12*grain;
   v+=vec3(.19,.16,.32)*on;
   if(abs(q.x-5.985)<.032&&q.y<2.01&&abs(q.z+1.32)<.53){
     float nearCharge=1.-smoothstep(.72,1.7,length(visitor-vec3(5.985,1.57,-1.32)));
     v+=vec3(.93,.15,.056)*nearCharge*bell(length(q.yz-vec2(1.34,-1.32))*3.1);
   }
 }else if(k<5.5){
   // 会期中の360度画像990。上の球が映る薄い水面で、揺れは浅い。球（中心高8.275m、半径5.3m）との交点で映り込みを決める。
   // 横断担当の球面交点を維持し、水盤内の同心波を弱く重ねる。
   vec2 w=q.xz*31.+.57*vec2(sin(time*1.12),cos(time*.919));
   vec2 swell=vec2(cos(w.x+1.7*sin(w.y*.53))+.6*cos(w.x*.41-w.y*.87),cos(w.y+1.3*sin(w.x*.61))+.6*cos(w.y*.37+w.x*.79))*.021;
   swell+=q.xz/(.14+r)*(.018*sin(116.*r-4.26*time)+.007*sin(237.*r-2.81*time))*bell(.64*r);
   vec3 ray=reflect(-view,normalize(vec3(swell.x,1.,swell.y)));
   vec3 d=vec3(0.,8.275,0.)-q;
   float along=dot(d,ray),miss=dot(d,d)-along*along;
   float orb=step(0.,along)*(1.-smoothstep(25.2,29.4,miss));
   vec2 spot=(q+ray*(along-sqrt(max(0.,28.09-miss)))).xz;
   float cloud=.5+.27*sin(spot.x*2.3+1.4*sin(spot.y*1.9))+.23*sin(spot.y*3.1-spot.x*1.2);
   vec3 globe=mix(vec3(.70,.68,.80),vec3(.61,.55,1.02),on)*(.83+.25*cloud);
   // 斜めに見る来場者の目には、奥の白い坂の壁と球の光が混じって映る。
   float farWall=smoothstep(.02,.5,ray.y);
   vec3 around=mix(vec3(.62,.59,.68),vec3(.40,.34,.70),on)*(.72+.4*farWall)*(.94+.09*cloud);
   v=mix(v*.2,mix(around,globe,orb),.86);
   v*=.71+.228*bell((r-.45)*1.2)+.024*sin(143.*r-3.39*time+1.8*sin(w.y*.27));
   v+=vec3(.184,.138,.33)*bell((ray.y-.36)*17.);
 }else if(k<6.5){
   float dots=inkDot(vec2(q.x+q.z,q.y)*45.,.203)*bell((h-5.77)*1.71);
   v*=.73+.53*dots;
   v+=vec3(.022,.021,.042)*(.69+.28*dots+.31*cos(q.x*3.09))*bell((h-5.89)*.91);
   v+=vec3(.097,.025,.185)*bell((q.x-14.)*.39)*bell((h-5.72)*1.25);
   v+=vec3(.299,.049,.395)*bell((q.x-17.84)*.64)*bell((h-5.72)*1.07)*(.72+.21*n.z);
   // 事例パネルを照らすスポットと壁を横切るハーフトーン印刷。
   if(q.z>6.12||q.x<9.52){
     float beam=.15+.86*pow(abs(cos((q.x+q.z-8.44)*1.85)),5.);
     float r2=bell((h-5.998)*1.051);
     v+=vec3(.53,.428,.268)*beam*r2+vec3(.199,.168,.112)*dots;
     v+=vec3(.241,.219,.138)*beam*bell((h-4.33)*6.);
   }
 }else if(k<7.5){
   // 足下の橙色の間接光とドームからの青い照り返し。
   v*=.63+.32*n.y+.12*grain;
   v+=vec3(.019,.045,.117)*(.45+.55*max(0.,n.y));
   float lip=bell((r-2.245)*3.02)*bell((h-4.38)*4.81)*smoothstep(.89,1.28,abs(q.z));
   float beacon=.53+.51*pow(.5+.5*cos(atan(q.z,q.x)*36.0),2.);
   v+=vec3(1.91,.293,.015)*lip*beacon;
   v+=vec3(.122,.192,1.092)*bell((h-6.866)*3.3)*smoothstep(.11,.4,v.b);
   v+=vec3(.004,.058,.28)*bell((h-4.31)*6.52)*bell(r*.59)*(.42+.58*grain);
   if(abs(q.z)>1.17&&abs(q.z)<1.305&&abs(q.x)>2.24&&abs(q.x)<6.41&&h<6.731&&
       (visitor.z*q.z>1.72&&visitor.y<4.1)){
     v=mix(vec3(.67,.68,.75),vec3(.54,.48,.86),on)*(.805+.107*grain);
   }
 }else if(k<8.5){
   float raised=smoothstep(.028,.168,h);
   v*=mix(vec3(.98,1.04,1.03),vec3(.684,.538,.423),on)*(.628+.246*abs(n.y)+.28*grain+.21*raised);
   v*=.442+.58*smoothstep(.022,.092,h);
 }else if(k<9.5){
   vec4 ink=texture2D(label,st);
   if(ink.a<.42)discard;
   // 会場の最終描画は計算値をそのまま表示する。印刷色を重ねて暗くしない（出口23の赤丸で照合）。
   v*=ink.rgb;
 }else if(k<10.5){
   v*=.64+.47*max(.0,n.y)+.17*grain;
   v+=.13*vec3(.8,.55,1.)*bell((q.x-3.6)*.58)*bell((q.z-.6)*.31);
 }else if(k<11.5){
   // 折返しの壁。st は10mごとの壁番号と、左端・床からの距離[m]。
   // 0 Once(床.35) 1 見出し未読(1.60) 2 Today(3.04) 3 Now(4.32)。線は静止した印刷。
   float id=floor(st.x*.1+.01);
   vec2 w=vec2(st.x-10.*id,st.y);
   float nearPad=1.-smoothstep(1.1,4.,distance(visitor,q));
   if(id<.5){
     // 参考4-10。青い流線、左の海と中央の海岸線、内側の湖。
     float coast=2.06+.48*smoothstep(1.9,2.4,w.y)-.8*(1.-smoothstep(.1,1.2,w.y))+.07*(cloud2(w*7.)-.5);
     float land=smoothstep(-.02,.02,w.x-coast)*(1.-smoothstep(3.05,3.75,w.x));
     land*=1.-.82*(1.-smoothstep(.8,1.05,length((w-vec2(2.72,1.72))/vec2(.21,.4))+.3*cloud2(w*9.)));
     float relief=.4*cloud2(w*4.3)+.32*cloud2(mat2(.8,.6,-.6,.8)*w*13.)+.28*cloud2(mat2(.6,.8,-.8,.6)*w*37.);
     v=mix(vec3(.075,.074,.082),vec3(.39,.39,.4)*(.12+1.35*relief*relief+.2*relief),.9*land);
     // 砂浜の明るい帯。
     v+=vec3(.33,.33,.31)*bell((w.x-coast-.025)*34.)*smoothstep(.35,.9,w.y)*(.45+relief);
     float mask=(1.-land)*(1.-smoothstep(2.95,3.7,w.x))+land*bell(length(w-vec2(2.26,.55))*2.2)+.9*bell(length(w-vec2(3.2,2.1))*1.9);
     mask*=smoothstep(0.,.2,length(max(abs(w-vec2(.62,2.2))-vec2(.5,.16),0.)));
     v+=vec3(.17,.43,.74)*strands(w,id,.042,foot)*min(mask,1.)*(.8+.5*nearPad);
     v+=vec3(.13)*inkDot(w*31.,.11)*(1.-.6*land);
   }else if(id<1.5){
     // 上り324～333秒。暗い地に細かな点と接点。読めない見出しと絵は入れない。
     v=vec3(.018,.021,.05)+vec3(.09,.09,.2)*inkDot(w*29.,.12);
   }else if(id<2.5){
     // 参考2-09と展示0。地球の中心は左端から3.34m、床から2.48m、半径1.57m。
     vec2 p=(w-vec2(3.34,2.48))/1.57;
     float d=length(p);
     v=vec3(.018,.015,.095)+vec3(.24,.23,.4)*inkDot(w*24.,.12)*(1.-smoothstep(1.,1.75,d))*smoothstep(.2,-.5,p.x+p.y+.7);
     vec2 cell=vec2(514.+(p.x*.5+.5)*252.,258.+(.5-.5*p.y)*252.);
     float land=smoothstep(.42,.58,textureLod(label,vec2(cell.x/1024.,1.-cell.y/2048.),0.).r);
     float warm=max(1.-smoothstep(-.6,-.2,p.y),1.-smoothstep(-.78,-.3,p.x));
     vec3 sea=mix(vec3(.018,.055,.3),vec3(.1,.018,.13),warm);
     vec3 globe=mix(sea,vec3(.6,.49,.85)*(.55+.62*cloud2(p*9.)),land);
     globe+=mix(vec3(.16,.5,1.05),vec3(.93,.17,.45),max(warm,.55*land))*strands(w,id,.034,foot)*(.62+.3*nearPad);
     globe+=vec3(.42,.38,.64)*inkDot(w*40.,.19)*smoothstep(.6,1.,d);
     // 北西の縁は白い点が密で、球の丸みを見せる。
     globe=mix(globe,vec3(.6,.55,.86)*(.72+.35*cloud2(p*31.)),.75*smoothstep(.72,1.,d)*smoothstep(.15,.75,.6*p.y-.8*p.x));
     v=mix(v,globe*(1.-.2*smoothstep(.2,.7,p.x)),1.-smoothstep(.985,1.,d));
   }else{
     // 参考2-10と館内70秒。丸い光、下側の水の線。近づくと光の上に紫の線が重なる。人影は描かない。
     vec2 e=(w-vec2(2.2,2.2))/vec2(1.,w.y>2.2?.58:.46);
     float dots=inkDot(w*31.,.14);
     float glow=1.-smoothstep(.62,1.12,length(e)+.12*(cloud2(w*9.)-.5));
     v=vec3(.05,.043,.1)+vec3(.33,.29,.58)*glow*(.78+.3*dots)+vec3(.12,.12,.2)*dots;
     float quiet=smoothstep(0.,.25,length(max(abs(w-vec2(3.78,1.06))-vec2(.42,.6),0.)));
     v+=vec3(.42,.45,.78)*strands(w,3.,.046,foot)*(1.-smoothstep(1.15,1.8,w.y))*quiet*(.45+.4*nearPad);
     v+=vec3(.42,.22,1.02)*strands(w,4.,.032,foot)*.8*nearPad*nearPad*(1.-smoothstep(.85,1.2,length(e)));
   }
 }else if(k<12.5){
   // 実景の発光筒。縁の鏡と円筒の奥に反復する紫色の反射。
   vec2 uv=vec2(q.z-4.171,q.y-5.931);
   float rad=length(uv);
   if(rad>1.329)discard;
   // 手前は白みのある赤紫、奥は赤紫と青の筋が鏡の中心へ集まる。輪の継ぎ目は細い黒線。
   vec2 dir=uv/max(rad,.001);
   float depth=1.329/max(rad,.04)-1.,turnIn=depth*21.,wide=fwidth(turnIn);
   float seam=1.-.66*(1.-smoothstep(.02,.07+wide,.5-abs(fract(turnIn)-.5)))*(1.-smoothstep(.3,1.,wide));
   float a=cloud2(dir*2.7+vec2(4.+.12*sin(time*.23),7.)),b=cloud2(dir*9.+vec2(.6*depth,2.));
   vec3 hue=mix(vec3(.17,.17,.98),vec3(.82,.25,.92),smoothstep(.22,.62,a))*(.42+.95*b*b);
   vec2 cell=vec2(atan(uv.y,uv.x)*28.6479,turnIn*2.3);
   float grit=random2(floor(cell)+3.),fine=1.-smoothstep(.25,.8,length(fwidth(cell)));
   hue+=vec3(.75,.6,.8)*step(.86,grit)*bell(length(fract(cell)-.5)*3.6)*fine;
   v=mix(vec3(.05,.02,.13),mix(vec3(.95,.72,1.05),hue,.3+.7*smoothstep(.0,.36,depth)),exp(-.36*depth))*seam;
 }else if(k<13.5){
   // 薄い亜鉛色の有孔ボード。
   float holes=inkDot(q.xy*47.,.087);
   v*=.821+.153*grain-.807*holes;
 }else if(k<16.5){
   vec2 uv=(st-.5)*vec2(1.5,1.);
   if(k<14.5&&length(uv)<.3)v=vec3(.69,.008,.036);
   if(k>14.5&&k<15.5){
     if(st.y<.3333)v=vec3(.016,.053,.315);
     if(st.y>.6667)v=vec3(.634,.033,.026);
   }
   // 奥の白地の橙の印は判読できる範囲に限定。
   if(k>15.5&&length(uv)<.344){
     float band=1.-smoothstep(.006,.024,abs(length(uv)-.282));
     float gaps=step(.0,sin(atan(uv.y,uv.x)*24.));
     v=mix(vec3(1.,.19,.014),vec3(.97,.913,.79),.58*band*gaps);
   }
   v*=(.61+.28*abs(n.z)+.139*grain)*mix(vec3(1.),vec3(.603,.41,.262),on);
 }else if(k<17.5){
   v*=mix(vec3(1.,1.,1.05),vec3(.68,.53,.372),on)*(.67+.25*abs(n.x)+.38*abs(n.z)+.146*grain);
 }else{
   v*=mix(vec3(.956,.978,1.04),vec3(.39,.274,.143),on)*(.79+.184*n.y+.127*grain);
 }
 // 明色の木目と白いルーバー。棚板の下、窓・鉄柱の足元は光の回り込みが小さい。
 if(q.x>6.32&&q.x<19.53&&q.z>-.05&&q.z<6.68&&h<3.21&&k<10.6&&
    (q.z>1.44||q.x>14.53)&&abs(k-9.)>.4){
   float line=bell((q.x-9.49)*2.)+bell((q.x-12.67)*2.)+bell((q.x-15.81)*2.)+bell((q.x-18.64)*2.);
   if(h>2.966&&k<1.5)v=mix(v,vec3(.956,.959,1.)*(.71+.24*line+.17*abs(n.y)),.83);
   if(k<1.5||abs(k-4.)<.3){
     float spill=.17+.09*line+.03*grain+.089*smoothstep(2.4,5.28,q.z);
     v+=vec3(1.,.93,.82)*spill*sqrt(max(v,vec3(.006)));
     if(q.x>=9.99&&q.x<14.49&&q.z<2.357&&h>.886&&h<2.958){
       float u=fract((h-.897)/.447);
       float contact=.65+.35*smoothstep(.0,.22,u);
       if(abs(n.y)<.62)v*=contact*(1.-.29*smoothstep(.63,1.,u));
       if(abs(n.y)>.62)v*=.69+.31*smoothstep(1.72,2.341,q.z);
     }
   }
   if(k>9.5&&q.z>1.43){
     float strip=length(max(abs(q.xz-vec2(10.962,4.563))-vec2(1.318,.281),0.));
     float awning=bell((q.z-2.258)*1.93)*smoothstep(9.77,10.52,q.x);
     float front=bell((q.z-5.976)*1.83)*smoothstep(9.12,9.6,q.x);
     v*=.57+.47*smoothstep(.0,.48,strip);
     v*=1.-.477*max(awning,front);
     v+=vec3(.089,.092,.094)*line*(.45+.29*grain)*smoothstep(0.,.44,strip);
   }
 }
 gl_FragColor=vec4(v,1.);
}`
const pi=Math.PI,turn=2*pi,cos=Math.cos,sin=Math.sin
const white=0xede9e1,oak=0xe2bd94,steel=0xb8b9b9,black=0x29272a,amber=0xffc993
function makeBatch(T){
 const position=[],finish=[],indices=[],uv=[],swatches=new Map()
 const point=([x,y,z],color,k,s,t)=>{
   if(!swatches.has(color))swatches.set(color,new T.Color(color))
   const c=swatches.get(color)
   position.push(x,y,z);finish.push(c.r,c.g,c.b,k);uv.push(s,t)
   return uv.length/2-1
 }
 function quad(a,b,c,d,col,k=0,tex=[0,0,1,1]){
   const [u,v,w,h]=tex
   const i=point(a,col,k,u,v)
   point(b,col,k,u+w,v);point(c,col,k,u+w,v+h)
   if(c===d||c[0]===d[0]&&c[1]===d[1]&&c[2]===d[2]){indices.push(i,i+1,i+2);return}
   point(d,col,k,u,v+h)
   indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 // 石の周囲で頂点を共有し、植え床の面数に対する転送量を抑える。
 function pebble(foot,rim,top,color){
   const t=point(top,color,8,0,0)
   for(let i=0;i<5;i++){
     point(foot(i),color,8,0,0);point(rim(i),color,8,0,0)
     const a=t+1+2*i,b=t+1+2*((i+1)%5)
     indices.push(a,b,b+1,a,b+1,a+1,a+1,b+1,t)
   }
 }
 function box(x,y,z,w,h,d,col,k=0,slope=0,rotation=0){
   const offset=uv.length/2
   for(let i=0;i<8;i++){
     const u=w*(i&1?.5:-.5),v=d*(i&4?.5:-.5)
     point([x+u*cos(rotation)-v*sin(rotation),y+h*(i&2?.5:-.5)+slope*u,z+u*sin(rotation)+v*cos(rotation)],col,k,0,0)
   }
   for(const i of [0,1,3,0,3,2,4,5,7,4,7,6,0,4,6,0,6,2,1,5,7,1,7,3,0,1,5,0,5,4,2,3,7,2,7,6])indices.push(i+offset)
 }
 function rod(a,b,r,col,k=0,n=8,end=r){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A).normalize()
   const u=dir.clone().cross(Math.abs(dir.y)>.97?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
   const v=dir.clone().cross(u),base=uv.length/2
   for(let i=0;i<n;i++){
     const normal=u.clone().multiplyScalar(cos(turn*i/n)).addScaledVector(v,sin(turn*i/n))
     point(A.clone().addScaledVector(normal,r).toArray(),col,k,0,0)
     point(B.clone().addScaledVector(normal,end).toArray(),col,k,0,0)
     const j=base+2*i,l=base+2*((i+1)%n)
     indices.push(j,j+1,l,l,l+1,j+1)
     if(i>0&&i<n-1)indices.push(base,j,l,base+1,j+1,l+1)
   }
 }
 function ball(x,y,z,r,col,k=0,n=10,m=6,scale=[1,1,1]){
   const base=uv.length/2
   for(let j=0;j<=m;j++){
     const a=pi*(j/m-.5)
     for(let i=0;i<n;i++){
       const b=turn*i/n
       point([x+r*scale[0]*cos(a)*cos(b),y+r*scale[1]*sin(a),z+r*scale[2]*cos(a)*sin(b)],col,k,0,0)
       const t=base+j*n+i,l=base+j*n+(i+1)%n
       if(j<m)indices.push(t,l,t+n,l,t+n,l+n)
     }
   }
 }
 // 立面の左右軸、上方向。画像・文字面の向きを正面から揃える。
 function sign(x,y,z,w,h,angle,cell,col=0xffffff,k=9,crop){
   const at=(s,t)=>[x+s*w*cos(angle),y+t*h,z+s*w*sin(angle)]
   quad(at(-.5,-.5),at(.5,-.5),at(.5,.5),at(-.5,.5),col,k,
     cell==null?undefined:crop?[(cell%4)*.25+(crop[0]+.5)/1024,.75-Math.floor(cell/4)*.25+(256-crop[1]-crop[3]+.5)/1024,(crop[2]-1)/1024,(crop[3]-1)/1024]:[(cell%4)*.25+.001,.75-Math.floor(cell/4)*.25+.001,.248,.248])
 }
 // 文字面の画素位置を直接指定する面。凸の輪郭だけを受け取る。
 function plate(points,pixels,col=0xffffff){
   const at=points.map((p,i)=>point(p,col,9,pixels[i][0]/1024,11-pixels[i][1]/2048))
   for(let i=2;i<at.length;i++)indices.push(at[0],at[i-1],at[i])
 }
 function board(x,y,z,w,h,angle,[a,b,c,d],col=0xffffff){
   const at=(s,t)=>[x+s*w*cos(angle),y+t*h,z+s*w*sin(angle)]
   plate([at(-.5,-.5),at(.5,-.5),at(.5,.5),at(-.5,.5)],[[a+1,b+d-1],[a+c-1,b+d-1],[a+c-1,b+1],[a+1,b+1]],col)
 }
 function finishGeometry(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(position,3))
   g.setAttribute('finish',new T.Float32BufferAttribute(finish,4))
   // 読み取り距離の短いメニューと縦幕に下の512行を割り当て、1枚にまとめる。
   for(let j=0;j<uv.length;j+=2){
     if(finish[j*2+3]!==9)continue
     if(uv[j+1]>5){uv[j+1]-=10;continue}
     const cell=Math.floor(4*uv[j])+4*(3-Math.floor(4*uv[j+1]))
     if(cell===18){
       uv[j+1]=.5+(uv[j+1]+.25)*.115
     }else if(cell===16||cell===17){
       if(cell===17){uv[j]+=.25;uv[j+1]*=.82}
       // 下へ移したメニューの旧区画に返却の案内を収める。
       uv[j+1]=(2.+2*uv[j+1])/3
     }else if(cell===8||cell===10){
       uv[j]=cell===8?3*uv[j]:uv[j]+.25
       uv[j+1]=(uv[j+1]-.25)*4/3
     }else uv[j+1]=(1.+2*uv[j+1])/3
     // 最下段の512行は見出しと色の帯に使う。
     uv[j+1]=.25+.75*uv[j+1]
   }
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(indices)
   return g
 }
 return {box,quad,rod,ball,sign,pebble,plate,board,finishGeometry}
}

// 4列の表示面。判読できた見出しを組み直す。本文は確認できる行の位置と濃淡まで。
// 文字面の下段に置く見出し。[x,y,幅,高さ]は画素。
const print={once:[0,1536,300,104],today:[300,1536,300,104],now:[600,1536,300,104],
 onceJ:[0,1640,300,48],todayJ:[300,1640,300,48],nowJ:[600,1640,300,48],
 charge:[0,1692,240,116],shop:[702,1692,196,94],body:[250,1692,220,70],bodyE:[480,1692,220,92],
 food:[0,1810,512,122],energy:[512,1810,512,122],ride:[0,1932,512,114],design:[512,1932,330,114],
 fruit:[902,1538,58,64],sea:[964,1538,58,64],leaf:[902,1606,58,64],solar:[964,1606,58,64],
 wave:[848,1936,172,104],grid:[902,1674,58,64],boat:[964,1674,58,64],house:[902,1742,58,64]}
// 3番目の壁の地球。中心は北緯21.4度、東経142.8度、傾き5.6度。経度・緯度の海岸線は大まかな地理。
const lands=[
 [180,66,170,60,163,58,160,53,157,51,155.5,57,155,59.5,143,59,137,54.5,141,52.5,140,48,135.5,44,131.5,43,129.5,41,127.7,39.5,129.3,37,129.3,35.3,126.4,34.5,126.6,37,125,38,125,39.6,121.5,39,121.5,40.8,118,39,119,37.3,122.5,37.2,119.5,35,121.8,31.7,122,29.5,119.5,25.8,116.5,23,113.5,22,110.3,21.2,108,21.6,106,19.5,108.8,15.5,109.3,12,106.8,10.4,104.8,8.7,105,10.5,102.5,12,100.8,13.4,99.5,10,100.5,7,103.4,4,104.2,1.4,103.3,1.4,100.5,5.5,98.3,8,98.5,13,97.5,16.5,94.3,16,94,19,91.5,22.5,88,21.6,82,16.5,80,13,77.5,8,74,15,72.8,20,69,22,57,26,50,45,60,75,105,78,140,73,180,70],
 [130.9,34,132.5,35.5,136,36,137,37.4,139.5,38.5,140,41,141.5,41.3,142,39.5,141,38,140.8,35.7,138.8,34.7,136.8,34.3,135.7,33.5,135,34.6,132,33.9],
 [130,33.5,131.5,33.7,131.9,32.5,130.8,31,129.8,32.8],[132.2,33.6,134.5,34.3,133.9,33.3,132.8,32.8],
 [140,41.6,140.5,43.3,141.8,45.4,145.4,43.8,143.3,42,141,42.4],[142,46,142,54,143.5,50,143.3,46.8],
 [120.1,23,121.5,25.2,121.9,24.8,120.8,22],[108.7,19.3,110.6,20,110.2,18.5],
 [120.3,16,120.8,18.5,122.2,18.4,121.6,15.8,124,12.8,121,13.7],[122,7,123.5,8.6,125.5,9.7,126.5,7.3,125.4,5.7,124,7],[124.5,12.5,125.7,11,124.8,10.2],
 [109,1.5,111.5,2.5,114,4.5,117,7,119,5.2,117.8,1,116.5,-3.5,114.5,-4,110.2,-2.8],
 [95.3,5.6,98.5,3.7,103.5,0,106,-3,105.8,-5.8,102.3,-4,98.5,1.7],[105.3,-6.6,108.5,-6.6,114.3,-7.7,114.3,-8.6,106.5,-7.4],
 [119.5,-5.5,119.8,0,121,1.2,125,1.5,120.5,.3,121.5,-1,123,-1,121.5,-2.5,122.5,-4.5,121,-3,120.4,-5.5],
 [131,-1,134,-.9,135,-3.3,138,-1.7,141,-2.7,145.5,-4.7,147.8,-6.5,150.8,-10.5,147,-9.3,143.5,-9,138.5,-8.3,138,-5.5,133,-4],
 [114,-22,114,-33,118,-35,124,-33,131,-31.5,136,-35,140,-38,147,-38.5,150,-37,153.5,-28,149,-20.5,146,-18.8,145.4,-15,142.5,-10.8,141.6,-14,140.8,-17.5,139,-17.4,135.5,-14.8,136.8,-12.2,132.5,-11.2,130.5,-12.7,129,-15,126,-14,122.3,-18]]
function globePoint(lon,lat){
 const a=.3735,b=2.4923,t=.0977,l=lat*pi/180,m=lon*pi/180-b
 let x=cos(l)*sin(m),y=cos(a)*sin(l)-sin(a)*cos(l)*cos(m)
 // 裏側の点は縁に寄せる。
 if(sin(a)*sin(l)+cos(a)*cos(l)*cos(m)<0){const r=Math.hypot(x,y)||1;x/=r;y/=r}
 return [x*cos(t)-y*sin(t),x*sin(t)+y*cos(t)]
}
function labels(T){
 const c=document.createElement('canvas')
 c.width=1024;c.height=2048
 const ctx=pen(c.getContext('2d'))
 // 献立の画面は横長の面へ広げて貼るので、字だけ横を縮めて元の比率に戻す。
 let squeeze=1
 function cell(i,background){
   squeeze=i===8?.62:1
   if(i===16||i===17)ctx.setTransform(1,0,0,1,i===17?512:0,512)
   else if(i===8)ctx.setTransform(3,0,0,2,0,1024)
   else if(i===10)ctx.setTransform(1,0,0,2,768,1024)
   else ctx.setTransform(1,0,0,1,256*(i%4),256*Math.floor(i/4))
   if(background){ctx.fillStyle=background;ctx.fillRect(0,0,256,256)}
 }
 function text(str,x,y,size,color='#212126',align='center'){
   ctx.textAlign=align
   ctx.fillStyle=color
   ctx.font='bold '+size+'px Arial, sans-serif'
   if(squeeze===1){ctx.fillText(str,x,y);return}
   ctx.save();ctx.translate(x,y);ctx.scale(squeeze,1);ctx.fillText(str,0,0);ctx.restore()
 }
 function circle(x,y,r,color){
   ctx.fillStyle=color
   ctx.beginPath();ctx.arc(x,y,r,0,turn);ctx.fill()
 }
 function lines(x,y,w,n,ink='#696875'){
   ctx.fillStyle=ink
   for(let i=0;i<n;i++){
     const width=w*(i===n-1?.6:.96+.04*sin(i))
     /* 読めない行。文字に見せかけないため描かない（未確認） */
   }
 }
 cell(1)
 circle(124,128,121,'#ce461b')
 for(const [i,word] of ['COMMON','GROUND'].entries()){
   for(let j=0;j<word.length;j++){
     ctx.save()
     ctx.translate(124,125)
     ctx.rotate((1-i*2)*(j-2.5)*.352)
     text(word[j],0,i?107:-86,29,'white')
     ctx.restore()
   }
 }
 text('コモングラウンド',124,131,23,'white')
 text('オランダ',124,157,11,'white')
 circle(224,31,28,'#fff5ea');text('NL',224,39,22,'#ce461b')
 for(const [i,words] of [['Finding','Common','Ground'],['Building','Relationships','Abroad'],['Solving','Global Challenges','Together']].entries()){
   cell(2+i)
   circle(128,128,126,'#fbfbff')
   words.forEach((w,j)=>text(w,105+j*22,49+j*23,22))
   text(['コモングラウンドの形成','国境を越えた交流','地球規模の課題に共に立ち向かう'][i],173,113,i===2?6:8)
   lines(22,98,98,7);lines(22,139,98,9);lines(22,191,90,4)
   lines(134,124,97,6);lines(134,160,92,8)
 }
 cell(5,'#fffdf2')
 text('Resonance',106,63,25);text('of Unity',155,89,24)
 text('共鳴する一体感',178,119,13)
 lines(26,108,92,6);lines(26,154,91,7)
 lines(137,133,95,5);lines(137,168,95,6)
 // 地球の陸の範囲。色ではなく明暗だけをシェーダーが読む。
 cell(6,'#000')
 ctx.fillStyle='#fff'
 for(const land of lands){
   ctx.beginPath()
   for(let i=0;i<land.length;i+=2){
     const [x,y]=globePoint(land[i],land[i+1])
     ctx.lineTo(2+(x*.5+.5)*252,2+(.5-.5*y)*252)
   }
   ctx.closePath();ctx.fill()
 }
 cell(7)
 text('Eco-Runner',154,51,14);lines(115,59,100,9)
 lines(115,108,17,3,'#363537')
 text('エコ・ランナー',166,144,13);lines(115,153,98,9)
 lines(115,202,16,3,'#404048')
 // 散策映像1227～1231秒の掲載価格。文面は会期8月8日の画面の写真と照合。品切れの表示は、その日だけなので入れない。
 cell(8,'#f9f7f6')
 text('Drinks ドリンク',56,16,10)
 text('Food 軽食',181,16,10)
 const item=(x,y,n,price,color='#272531')=>{
   ctx.save()
   ctx.translate(x,y);ctx.scale(.68,1)
   ctx.font='7px Arial, sans-serif'
   ctx.fillStyle=color;ctx.textAlign='left'
   ctx.fillText(n,0,0,x<100?120:151)
   ctx.restore()
   if(price)text(String(price),x<100?106:242,y,7,'#272531','right')
 }
 text('HOT COFFEE ホットコーヒー',56,31,7)
 item(7,40,'Coffee ホットコーヒー',500)
 item(7,48,'Espresso エスプレッソ',500)
 item(7,56,'Cappuccino カプチーノ Dairy 牛乳',500)
 item(7,64,'Latte ラテ Dairy 牛乳',500)
 item(7,71,'*Decaf coffee possible for all')
 item(7,77.5,'*ノンカフェインもあります',0,'#b8413c')
 text('HOT TEA ホットティー',56,89,7)
 item(7,98,'Tea - different flavours 各種ティー',300)
 text('ICED DRINKS 冷たいドリンク',56,111,7)
 item(7,120,'Ice Coffee アイスコーヒー',500)
 item(7,129,'Ice Tea アイスティー',300)
 text('SOFT DRINKS-WATERS-JUICES',56,143,6)
 text('ソフトドリンク・ミネラルウォーター・ジュース',56,151,5)
 for(const [j,word] of ['Still Water ミネラルウォーター 0.5 L','Sparkling Water 炭酸水 0.5 L','Coca-Cola コカ・コーラ 0.5 L','Coca-Cola Zero コカ・コーラ・ゼロ 0.5 L','Aquarius アクエリアス 0.5 L','Orange Juice オレンジジュース 0,2 L','Apple Juice りんごジュース 0,2 L'].entries())item(7,161+j*8,word,[250,250,400,400,400,350,350][j])
 text('BEER (0.0%) ノンアルコールビール',57,224,6)
 item(7,235,'Heineken ハイネケン 0,33 L',450)
 text('SWEET スイーツ',181,31,8)
 item(117,43,'Stroopwafel ストロープワッフル',450)
 item(117,56,'Vanilla (soft) ice cream with stroopwafel crumble 砕いたストロープ')
 item(117,65,'ワッフルをトッピングしたソフトクリーム(バニラ味)',650)
 text('FISH 魚',181,81,8)
 item(117,94,'Herring with onions 塩漬けニシンの玉ねぎ添え',900)
 item(117,108,'Herring on a bun with onions 塩漬けニシンの玉ねぎ添えサンドイッチ',750)
 text('Japan    NL',181,122,9);text('♥',185.8,122,7,'#da0e34')
 item(117,145,'Onigiri Hutspot ニンジン入りヒュッツポットおにぎり',650)
 item(117,161,'Onigiri Bitterbal with vegetarian beef ベジタリアンビーフを使った')
 item(117,169,'ビターバルおにぎり',650)
 item(117,184,'Dutch Gouda cheese sandwich with mustard オランダ産ゴーダチーズの')
 item(117,192,'サンドイッチ (マスタードソース)',700)
 text('Allergens',139,222,7);text('食物アレルギー表示:',139,230,5.5)
 for(const [j,word] of ['Eggs 卵','Fish 魚','Wheat 小麦','Milk 牛乳','Mustard マスタード'].entries()){
   const row=215+j*8
   circle(170,row-2,2.6,['#f99e5c','#415f9d','#e6ba53','#cbcbcb','#c59130'][j])
   ctx.fillStyle='#292728';ctx.textAlign='left'
   ctx.font='bold 6px Arial, sans-serif'
   ctx.save();ctx.translate(176,row);ctx.scale(.62,1);ctx.fillText(word,0,0,70);ctx.restore()
 }
 // 凡例の右端から5単位空け、同じ円形の印を縮めて使う。
 ctx.drawImage(c,256,0,256,256,230,217,17,29.6)
 // 会期1102秒。階段の降り口から右手の協賛壁、正面にオーブを戻す案内。
 cell(9)
 text('We thank our partners',84,31,14,'white')
 text('ご支援いただいたパートナーの皆さまに深く感謝申し上げます。',84,43,4.5,'white')
 ctx.drawImage(c,256,0,256,256,169,6,68,68)
 text('Gold Sponsors   ゴールドスポンサー',53,71,5.5,'white')
 for(const [x,w] of [[9,30],[44,32],[81,71]]){
   ctx.fillStyle='#fff';ctx.fillRect(x,76,w,29)
 }
 text('randstad',60,99,6,'#434e97');text('AkzoNobel',116,94,11,'#376494')
 lines(12,82,23,4,'#b78560')
 ctx.fillStyle='#677bb3'
 ctx.fillRect(50,80,20,5);ctx.fillRect(57,84,5,8)
 for(const [y,n] of [[130,5],[157,5],[197,3]]){
   if(y!==157)lines(9,y-7,54,1,'#d5d2cd')
   for(let q=0;q<n;q++){
     ctx.fillStyle='#eeeded';ctx.fillRect(9+46*q,y,42,22)
     lines(13+46*q,y+7,35,2,q%3?'#667873':'#ba716a')
   }
 }
 cell(16)
 text('PLEASE RETURN',129,53,23)
 text('YOUR ORB HERE',129,83,23)
 text('オーブ',60,142,23)
 for(const [x,y,n] of [[97,126,5],[28,159,8]]){
   for(let i=0;i<n;i++)lines(x+i*23,y,19,4,'#343433')
 }
 ctx.fillStyle='#383737'
 ctx.fillRect(36,219,180,4)
 ctx.beginPath();ctx.moveTo(33,223);ctx.lineTo(50,204);ctx.lineTo(54,206);ctx.lineTo(38,223);ctx.fill()
 // 出口前の撮影時の告知（1202～1203秒）。8月30日の会場掲示。
 cell(10)
 for(let k=0;k<64;k++){
   ctx.fillStyle='rgb('+(250-k*.42)+','+(196-k*1.34)+',38)'
   ctx.fillRect(0,k*4,256,4)
 }
 circle(139,19,6,'#b23b35');lines(149,17,77,1)
 lines(15,18,63,1)
 text('THE NETHERLANDS',124,35,12,'#211e38')
 text('COMMON',124,54,22,'#211e38');text('GROUND',124,72,22,'#211e38')
 text('MUSIC FESTIVAL',124,85,13,'#211e38')
 ctx.fillStyle='#24192e';ctx.fillRect(22,91,195,12)
 text('2025.8.30',104,101,15,'#ffaf56')
 lines(42,109,134,1)
 text('MESTO',118,141,34,'#211e38')
 lines(31,151,178,2,'#24192e')
 text('Yuki',106,179,16);text('Yoshiyama',132,191,16)
 lines(68,207,116,1,'#24192e')
 lines(33,237,188,2,'#24192e')
 // 左の円形印刷は散策映像123・148秒を手がかりに海岸線、風車列、橋と水路を描き分ける。
 function illustration(index){
   cell(index)
   ctx.save()
   ctx.beginPath();ctx.arc(128,128,126,0,turn);ctx.clip()
 }
 function area(fill,...pts){
   ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(...pts[0])
   for(const p of pts.slice(1))ctx.lineTo(...p)
   ctx.closePath();ctx.fill()
 }
 function line(stroke,w,...pts){
   ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...pts[0])
   for(const p of pts.slice(1))ctx.lineTo(...p)
   ctx.stroke()
 }
 function sky(top,bottom){
   const grad=ctx.createLinearGradient(0,0,0,250)
   grad.addColorStop(0,top);grad.addColorStop(.56,bottom);grad.addColorStop(1,top)
   ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
 }
 illustration(11)
 sky('#67afdf','#ffffef')
 area('#4687a4',[0,83],[256,96],[256,159],[0,147])
 area('#9dba4e',[0,90],[86,94],[256,151],[256,256],[0,256])
 area('#d8c3a1',[0,139],[181,134],[256,161],[0,179])
 for(let i=0;i<10;i++){
   const x=26*i
   area(['#bb3732','#7f6d4a','#dc8b38','#8e442e'][i%4],[x,177-i],[x+26,176-i],[x*1.6+6,256],[x*1.6-34,256])
 }
 for(let j=0;j<6;j++){
   const s=.67**j,x=47+162*s,y=93+54*s
   line('#efeee0',4*s,[x,y],[x-6*s,y-78*s])
   for(let i=0;i<3;i++){
     const a=i*turn/3+j+.3
     line('#444a52',2*s,[x-6*s,y-78*s],[x+(28*cos(a)-6)*s,y+(-78+28*sin(a))*s])
   }
 }
 ctx.restore()
 illustration(12)
 sky('#315965','#0e2628')
 for(const j of [-1,1]){
   ctx.save()
   if(j===1){ctx.translate(256,256);ctx.rotate(pi)}
   area('#596548',[4,0],[167,0],[186,107],[17,104])
   area('#252927',[66,0],[125,0],[145,110],[89,110])
   for(const u of [67,94,125])line('#b6b7a4',2,[u,0],[u+21,108])
   for(let i=0;i<38;i++)circle(20+(53*sin(i)+29)*.69+i*.36,4+92*Math.abs(sin(4.72*i)),4.1,i%2?'#68683b':'#273728')
   line('#c9b89e',4,[16,101],[75,109],[146,107],[190,100])
   ctx.restore()
 }
 ctx.restore()
 illustration(13)
 sky('#645f6a','#d5cfc8')
 for(let j=0;j<6;j++){
   const x=j%2?179:10,y=6+70*Math.floor(j/2)+j%2*25
   area('#35323b',[x,y],[x+61,y+8],[x+74,y+55],[x+5,y+38])
   area('#aba4a1',[x+13,y+11],[x+39,y+12],[x+45,y+32],[x+17,y+28])
   line('#35323b',3,[x+47,y+36],[x+41,y-12],[x+61,y-23],[x+51,y+34])
   for(let m=0;m<4;m++)line('#e9e2d9',1.5,[x+3,y+3*m],[x+55,y+7+3*m])
 }
 for(let j=0;j<90;j++)circle(119+20*sin(5*j)+13*cos(j),j*3,3+3*Math.abs(sin(j)),j%3?'#8e8890':'#adadb4')
 ctx.restore()
 // 4月の接写。左上の港、右上の入り江、右下の桟橋を個別に描く。
 for(let j=0;j<4;j++){
   cell(14);ctx.save();ctx.translate(128*(j%2),128*Math.floor(j/2));ctx.scale(.5,.5)
   ctx.beginPath();ctx.arc(128,128,126,0,turn);ctx.clip()
   sky(j===3?'#a78651':'#c0b9a1','#ece1cd')
   const horizon=j===1?72:j===0?117:95
   area('#71765b',[0,horizon+15],[24,horizon-18],[49,horizon-8],[134,horizon-23],[161,horizon-16],[226,horizon-18],[256,horizon+23],[256,244],[0,256])
   area(j===1?'#486767':'#848080',[0,horizon+12],[130,horizon-2],[256,horizon+7],[256,256],[0,256])
   if(j===0||j===1){
     for(let i=0;i<75;i++){
       const x=19+220*(.5+.5*sin(i*1.74)),y=horizon-20+17*Math.abs(cos(i*2.01))
       const w=5+3*sin(i*3.48)
       area(i%3?'#7a6049':'#594538',[x-w,y],[x,y-w*.57],[x+w,y],[x+.76*w,y+1.2],[x-.81*w,y+1.3])
       line('#e2cda6',2,[x-.65*w,y+4],[x+.75*w,y+4])
     }
     for(let k=0;k<30;k++){
       const x=25+208*(.5+.5*cos(k*2.73)),y=horizon+21+80*Math.abs(sin(k*2.13)),w=j===1?5:11
       line('#493934',1.6,[x-w,y],[x+w,y+1])
       line('#e8ca9a',1,[x-w,y+3],[x+w,y+4])
     }
     if(j===1){
       area('#635f4e',[0,98],[41,93],[91,127],[45,177],[124,191],[157,256],[0,256])
       for(let m=0;m<92;m++){
         const x=14+(42+.47*m)*Math.abs(sin(m*1.98)),y=98+1.51*m
         line('#c2ad87',1.8,[x,y],[x+6,y])
       }
     }else{
       line('#403c30',2,[123,108],[123,43])
       for(let a=0;a<3;a++)line(['#aa473c','#f0dcc6','#334565'][a],3,[123,46+3*a],[102,50+3*a])
       line('#634934',5,[32,177],[176,181],[181,174])
     }
   }else if(j===2){
     area('#ac7558',[22,193],[123,171],[214,191],[243,256],[3,256])
     for(let i=0;i<7;i++)line('#d4be9b',2,[43+i*24,158],[48+i*24,223])
     line('#564c49',3,[25,171],[205,185]);line('#e0c79e',3,[18,202],[210,213])
     line('#493931',5,[155,157],[99,122])
     line('#382f2b',2,[86,118],[114,127])
   }else{
     area('#88723e',[0,0],[256,0],[256,256],[0,256])
     for(let i=0;i<12;i++)line(i%2?'#6f603e':'#af975c',9,[0,12*i],[256,115+14*i])
     line('#353730',26,[40,132],[215,193])
     line('#d5ceba',4,[12,120],[240,202]);line('#d4c29f',4,[21,142],[212,213])
     for(let i=0;i<4;i++){
       const x=65+i*46,y=146+i*16
       line('#332f24',6,[x,y],[x+2,y-52])
       for(let a of [.62,2.19])line('#ddd0aa',2,[x-27*cos(a),y-49-27*sin(a)],[x+27*cos(a),y-49+27*sin(a)])
     }
   }
   ctx.restore()
 }
 illustration(15)
 sky('#8cb1b9','#ece8d2')
 area('#2d403e',[0,133],[256,92],[256,256],[0,256])
 line('#292a2d',6,[73,139],[63,38])
 for(let j=0;j<18;j++){
   const y=46+4*j,w=20+19*sin(j*3.31)
   line('#373a34',1.43,[68,y+12],[68+w,y],[69+w*1.35,y-17])
 }
 for(let i=0;i<34;i++)line('#565858',1,[10,159+i*2.53],[102,151+i*2.42])
 area('#c5e2db',[4,167],[39,124],[76,138],[153,154],[150,174],[22,179])
 area('#488889',[30,148],[44,132],[58,140],[68,149])
 for(let j=0;j<5;j++)line('#174f58',3,[19+j*12,161],[28+j*12,160])
 ctx.restore()
 // 4月の売店写真の白地に紺の細い縁と刷り。品名の細字は未読のため組まない。
 cell(17)
 ctx.scale(1,.82)
 ctx.fillStyle='#fafafa';ctx.fillRect(0,0,256,256)
 const cobalt='#344477'
 for(let j=0;j<3;j++){
   ctx.strokeStyle=cobalt;ctx.lineWidth=j===0?4:1.5;ctx.strokeRect(8+5*j,9+5*j,240-10*j,238-10*j)
 }
 for(let j=0;j<34;j++){
   const x=25+206*(j%9)/8,y=24+204*Math.floor(j/9)/3
   if(y>38&&y<211&&x>33&&x<219)continue
   for(let k=0;k<5;k++)circle(x+6*cos(k*turn/5),y+6*sin(k*turn/5),3,cobalt)
 }
 for(let j=0;j<145;j++){
   const r=58+24*sin(j*1.717),x=128+cos(j*.525)*r,y=108+sin(j*.525)*r*.821
   circle(x,y,1.32+2.96*Math.abs(cos(j)),j%3?cobalt:'#8490b4')
 }
 for(let j=0;j<7;j++)line(cobalt,2,[75,98+6*j],[181,97+6*j])
 lines(53,185,155,6,cobalt)
 // 写真の床の手前に見える断片。視野外の文言は推測しない。
 ctx.setTransform(1,0,0,1,512,724)
 text('集まろう、ここ',99,30,27,'#39233d')
 for(let i=0;i<15;i++)ctx.fillRect(194+4*i,10+8*Math.abs(sin(i*7.6)),2.5,4+12*Math.abs(cos(i*.715)))
 headings(ctx)
 const map=new T.CanvasTexture(c)
 map.needsUpdate=true
 return map
}
// 折返しと展示室の壁の見出し。文言は会期写真で読めた範囲。読めない部分は字の並びの濃淡だけを置く。
function headings(ctx){
 ctx.setTransform(1,0,0,1,0,0)
 const write=(t,x,y,size,width,weight='',align='left')=>{
   ctx.textAlign=align;ctx.font=weight+size+'px Arial, sans-serif'
   ctx.fillText(t,x,y,width)
   return Math.min(width,ctx.measureText(t).width)
 }
 // 読めない文字は、語の切れ目を持つ細い縦線の並びにする。
 const unread=(x,y,w,size)=>{
   for(let i=0,u=0;u<w;i++,u+=size*.21){/* 読めない行。文字に見せかけないため描かない（未確認） */}
 }
 const rows=([x,y,w,h],n,indent=0)=>{
   const step=h/n
   for(let i=0;i<n;i++)for(let j=indent*(i%2);j<w*(i===n-1?.55:.95+.05*sin(i));j+=7){/* 読めない行。文字に見せかけないため描かない（未確認） */}
 }
 ctx.fillStyle='#fff'
 for(const [key,lines] of [['once',[['Once,',38,92],['we battled water',2,267],['to keep it out',82,208]]],
   ['today',[['Today,',36,100],['we must work',2,232],['with nature',52,190]]],
   ['now',[['Now,',50,80],['we partner up',2,260],['with water',84,206]]]]){
   const [x,y]=print[key]
   lines.forEach(([t,u,w],i)=>write(t,x+u,y+29+i*34,34,w))
 }
 for(const [key,lines] of [['onceJ',['かつて、私たちは水の侵入を防ぐ','ために戦った']],['todayJ',['今こそ、私たちは自然と協力しな','ければならない。']],['nowJ',['今、水とパートナーになる。']]]){
   const [x,y]=print[key]
   lines.forEach((t,i)=>write(t,x+2,y+19+i*23,19,294,'bold '))
 }
 write('CHARGE',14,1744,55,224,'bold ')
 write('SHOP & CAFE',705,1727,38,190,'bold ')
 write('ショップ&カフェ',705,1776,33,190,'bold ')
 write('チャージする',2,1798,38,234,'bold ')
 rows(print.body,7);rows(print.bodyE,10)
 // 「water」だけを大きく組む。二行目は右寄せ。
 for(const [key,rest,second,jp] of [
   ['food',' be a key ingredient','to future food security?”','「水はどうやって、未来の食糧安全保障の担い手となることができるのでしょうか？」'],
   ['energy',null,null,'「水はどうやって、再生可能エネルギーを支えることができるのでしょうか？」'],
   ['ride',' drive the future','of transportation?”','「水はどうやって、未来の交通']]){
   const [x,y,w]=print[key]
   let u=x+4
   u+=write('“How can ',u,y+34,29,150)
   u+=write('water',u,y+34,41,130,'bold ')
   if(rest)write(rest,u,y+34,29,x+w-4-u)
   else unread(u+12,y+34,150,29)
   if(second)write(second,x+w-6,y+69,29,340,'','right')
   else unread(x+w-190,y+69,176,29)
   const used=write(jp,x+4,y+102,17,w-10,'bold ')
   if(key==='ride')unread(x+8+used,y+102,170,17)
 }
 const [x,y,w]=print.design
 unread(x+6,y+34,w-60,29);unread(x+30,y+69,104,29)
 write('able design',x+w-8,y+69,29,176,'','right')
 unread(x+90,y+91,w-104,15);unread(x+150,y+110,w-164,15)
 // 波力の円板の題。来場者の写真（2025年）。本文と社名は空ける（未確認）。
 {const [x,y]=print.wave;write('Wave Energy',x+3,y+20,24,166);write('Conversion',x+3,y+46,24,166);write('波力エネルギー変換',x+3,y+91,18,166)}
 // 事例写真は題材の色と明暗の帯まで。写真は写し取らない。
 const band=(key,...list)=>{const [x,y]=print[key];for(const [c,u,v,w,h] of list){ctx.fillStyle=c;ctx.fillRect(x+u,y+v,w,h)}}
 band('fruit',['#f6f1ea',0,0,58,64],['#d98a4c',22,30,12,10],['#8c9a4c',10,38,10,9])
 band('sea',['#8fbbd3',0,0,58,20],['#2f6f9f',0,20,58,14],['#0c1f3b',0,34,58,30],['#f3efe4',32,36,8,3])
 band('leaf',['#d5dccb',0,0,58,28],['#8b9a7c',0,26,58,6],['#4f7a2b',0,32,58,32],['#f0f3e6',12,0,1,28],['#f0f3e6',28,0,1,28],['#f0f3e6',44,0,1,28])
 band('solar',['#2f83a3',0,0,58,16],['#7fb2bd',0,16,58,12],['#dcc090',0,28,58,8],['#18222b',0,36,58,28],['#9fb4bd',0,40,58,1.5])
 band('grid',['#e8dcc4',0,0,58,64],['#2a2622',18,6,2,50],['#2a2622',40,10,2,46],['#2a2622',6,20,46,2],['#2a2622',6,36,46,2],['#2a2622',10,50,34,8])
 band('boat',['#7c7874',0,0,58,30],['#a9a49d',0,30,58,34],['#c5352c',10,34,34,7],['#eee9e0',12,41,30,7])
 band('house',['#97c4dc',0,0,58,28],['#9d6a45',0,28,58,12],['#5d7c8c',0,40,58,24],['#f1eee6',12,30,14,18],['#f1eee6',30,38,12,16])
}
function atrium({box,rod,ball,quad,sign,board}){
 // 左壁の円板群。個々のパネルに小口、壁の目地とライティングレール。
 for(const side of [-1,1]){
   for(let i=0;i<6;i++)box(6.165*side,.415+i*.605,1.328,.018,.004,10.72,0xd3d1d6)
   box(6.144*side,.139,1.327,.056,.207,10.73,0xcac1b5)
   box(6.075*side,2.73,1.4,.045,.045,9.72,white)
   for(let i=0;i<11;i++){
     const z=-3.04+i*.88
     rod([6.151*side,2.735,z],[6.11*side,2.735,z],.069,white,0,12)
     rod([6.112*side,2.735,z],[5.984*side,2.697,z],.011,white,0,5)
     rod([5.984*side,2.701,z],[5.961*side,2.64,z],.056,white)
     rod([5.961*side,2.64,z],[5.951*side,2.62,z],.053,0xffebc2,2)
   }
   for(const z of [4.41,.52,-.35,-3.58]){
     if(side===1&&z<2)continue
     box(side*6.143,1.22,z,.021,2.38,.013,steel)
   }
 }
 for(const [i,z] of [5.55,3.36,1.26].entries()){
   const shift=-.53
   rod([-6.16,1.29,z],[-6.094,1.29,z],.364,white,0,40)
   sign(-6.091,1.29,z,.73,.73,-pi/2,2+i)
   for(const [j,d] of [[0,.05],[1,shift*1.41],[2,shift*1.21]]){
     const radius=[.258,.335,.212][j],y=[1.912,1.694,1.10][j]
     const colors=[0x686461,0x5a746d,0x617678]
     rod([-6.17,y,z+d],[-6.10,y,z+d],radius,colors[i],0,32)
     const cell=[[13,13,12],[14,14,14],[14,11,12]][i][j]
     const index=i===1?j:3
     const crop=cell===14?[128*(index%2),128*Math.floor(index/2),128,128]:null
     sign(-6.096,y,z+d,2*radius,2*radius,-pi/2,cell,0xffffff,9,crop)
   }
 }
 // 奥の4組目は公式360度で位置だけが分かる。読めない説明は行、絵は淡い無地の円に留める。
 rod([-6.16,1.29,-2.57],[-6.094,1.29,-2.57],.364,white,0,40)
 for(const [z,key] of [[-2.42,'bodyE'],[-2.71,'body']])board(-6.09,1.25,z,.225,.27,-pi/2,print[key],0x6b6a76)
 for(const [z,y,radius,col] of [[-2.02,1.76,.19,0xf1e6cc],[-3.04,1.73,.18,0xdcdcda],[-3.04,1.05,.15,0xb3b1ae]])rod([-6.17,y,z],[-6.10,y,z],radius,col,0,32)
 // 実写990aとTellartのオーブ受け。木縁、背面のすりガラスと充電鏡。
 box(6.10,1.43,1.73,.133,1.63,3.42,0xffedc5,2)
 box(5.889,.91,1.73,.51,.076,3.51,oak,1)
 box(5.643,.97,1.73,.033,.122,3.51,oak,1)
 for(const z of [.008,3.45])box(5.89,.97,z,.5,.122,.036,oak,1)
 for(let j=0;j<3;j++)for(let i=0;i<21;i++)ball(5.734+.15*j,1.019,.14+i*.159,.079,0xffedcd,2,10,6)
 // 充電鏡。木の輪の奥に鏡を沈め、すり文字と、オーブを当てる細い円を鏡の面に置く。
 const mirror=(t,r,x,y=1.39,z=-1.32)=>[x,y+r*sin(t),z+r*cos(t)]
 for(let i=0;i<56;i++){
   const a=turn*i/56,b=turn*(i+1)/56
   for(const [r,x,R,X] of [[.555,6.165,.555,5.947],[.555,5.947,.504,5.947],[.504,5.947,.504,5.985]])
     quad(mirror(a,r,x),mirror(b,r,x),mirror(b,R,X),mirror(a,R,X),oak,1)
 }
 rod([5.99,1.39,-1.32],[5.985,1.39,-1.32],.505,steel,4,56)
 board(5.98,1.668,-1.3185,.373,.232,pi/2,print.charge,0xe8e8e8)
 for(let i=0;i<40;i++){
   const at=(j,r)=>mirror(turn*j/40,r,5.98,1.38,-1.29)
   quad(at(i,.098),at(i+1,.098),at(i+1,.102),at(i,.102),0xf4f4f4)
 }
 rod([5.985,1.38,-1.29],[5.98,1.38,-1.29],.011,0xb0b0b2,0,14)
 // 受取棚脇の消毒液のスタンド（上り251秒）。
 rod([5.518,.034,3.764],[5.518,.072,3.764],.156,black,0,20)
 rod([5.518,.06,3.764],[5.518,1.32,3.764],.025,black)
 box(5.51,1.176,3.755,.153,.355,.154,white)
 box(5.424,1.151,3.755,.019,.091,.064,black)
 box(5.449,.853,3.755,.259,.027,.182,black)
 // 深い縁と水面。円台は既設を保持する。
 rod([0,.676,0],[0,.687,0],1.121,0xcdc7be,5,64)
 for(let i=0;i<64;i++){
   const p=(a,h)=>[1.129*cos(a*turn/64),h,1.129*sin(a*turn/64)]
   quad(p(i,.673),p(i+1,.673),p(i+1,.71),p(i,.71),steel,4)
 }
 sign(0,.891,1.341,.394,.266,0,5)
 for(const j of [-1,1]){
   rod([-.21,.891+.141*j,1.338],[.21,.891+.141*j,1.338],.012,steel,4)
   rod([.206*j,.75,1.338],[.206*j,1.032,1.338],.012,steel,4)
 }
 for(const [x,z] of [[2.5,-2.83],[3.18,-2.78],[3.45,-2.19],[3.45,-.91],[3.45,.69],[3.45,2.303]]){
   rod([x,.035,z],[x,.05,z],.15,steel,4)
   rod([x,.05,z],[x,.882,z],.019,steel,4)
 }
 // 受取列の外縁。手前に入口からの回り込みを残す。
 const zRail=[-2.19,-.91,.69,2.303]
 for(let i=1;i<zRail.length;i++){
   const a=zRail[i-1],b=zRail[i]
   box(3.45,.842,(a+b)/2,.014,.051,b-a,black)
 }
 box(2.84,.842,-2.797,.694,.061,.017,black)
 box(3.315,.842,-2.485,.66,.061,.017,black,0,0,1.14)
 // VRの赤い自転車。車輪、フレーム、ハンドルとサドル。
 for(const x of [.25,1.41]){
   for(let i=0;i<32;i++){
     const pos=(j,r)=>[x+cos(turn*j/32)*r,.379+sin(turn*j/32)*r,-4.79]
     rod(pos(i,.32),pos(i+1,.32),.024,black,0,5)
     if(i%2===0)rod(pos(i,0),pos(i,.303),.004,steel,0,3)
   }
 }
 const tube=(x,y,a,b,col=0xe77b39)=>rod([x,y,-4.79],[a,b,-4.79],.019,col)
 tube(.25,.38,.398,1.094);tube(.38,.85,.88,.34);tube(.88,.34,1.1,.981)
 tube(.88,.34,1.41,.38);tube(1.41,.38,1.06,.88);tube(.39,1.1,.59,1.15,black)
 ball(1.081,.97,-4.79,.098,black,0,10,5,[1.3,.44,.87])
 // 上り170秒。前籠の板、前輪の印、ホイールの銀色のリムと後輪三角の札。
 for(const x of [.25,1.41])for(let i=0;i<28;i++){
   const point=j=>[x+.303*cos(turn*j/28),.379+.303*sin(turn*j/28),-4.757]
   rod(point(i),point(i+1),.01,steel,4,4)
 }
 for(let i=0;i<3;i++){
   const y=.756+i*.067
   for(const d of [-1,1]){
     box(.193,y,-4.79+.182*d,.417,.06,.018,0xe1c18a,1)
     box(.193+.199*d,y,-4.79,.017,.06,.346,0xe1c18a,1)
   }
 }
 box(.193,.72,-4.79,.404,.018,.382,0xbc9268,1)
 sign(.204,.636,-4.682,.177,.177,0,1)
 const a=[1.222,.704,-4.713],b=[1.61,.704,-4.713],c=[1.412,.378,-4.713]
 quad(a,b,c,c,white)
 for(const [u,v] of [[a,b],[b,c],[c,a]])rod(u,v,.008,steel,4,5)
 for(let i=0;i<5;i++)box(1.416,.671-i*.009,-4.708,.138-.008*i,.004,.004,0x6f7277)
 for(let i=0;i<7;i++)box(1.386+i*.009,.576,-4.708,.004,.054+.013*cos(i),.003,black)
 rod([.948,.298,-4.79],[.844,.047,-4.54],.015,black)
 rod([.398,1.088,-4.791],[.397,1.124,-4.523],.012,steel,4)
 rod([.397,1.124,-4.523],[.526,1.124,-4.523],.015,0xa16e3d,1)
 for(let j=0;j<3;j++)for(let i=0;i<14;i++)rod([4.155+i*.103,.037,-4.15-j*.112],[4.155+i*.103,.053,-4.15-j*.112],.021,steel,4)
}

function rise({box,rod,quad,board}){
 const wall=0xddd9da
 box(0,7.64,-6.25,39,.12,4.35,wall)
 box(0,3.8,-8.45,39,7.62,.103,wall)
 box(-12.16,3.81,-6.23,.1,7.62,4.44,wall)
 box(18.04,5.29,-6.23,.12,4.6,4.44,wall)
 box(12.96,1.3,-6.23,.1,2.62,4.44,wall)
 box(1.26,.014,-4.953,8.93,.044,2.25,0x827873)
 box(5.834,.009,-5.059,.91,.052,1.95,0x827873)
 box(5.28,1.077,-6.19,12.0,2.15,.064,wall)
 box(-4.1,.951,-5.12,.076,1.901,2.17,wall)
 box(-5.142,1.35,-4.099,2.03,2.7,.066,wall)
 box(-.89,5.776,-4.042,10.59,3.59,.104,wall)
 box(5.31,5.858,-4.042,1.85,3.49,.104,wall)
 for(const [i,run] of ramps.entries()){
   const [a,b,h,k,lo,hi]=run
   const x=(a+b)*.5,y=(h+k)*.5,z=(lo+hi)*.5,slope=(k-h)/(b-a)
   box(x,y-.09,z,b-a,.18,hi-lo,0x736059,0,slope)
   if([1,3,5,7].includes(i))continue
   for(const dir of [-1,1]){
     const u=dir===1?hi:lo
     if(i===0&&dir===-1||i===4&&dir===-1||dir===1){
       box(x,y+.465,u,b-a,1.28,.084,wall,0,slope)
       if(i===4&&dir===1)box(x,y+.472,u+.05,b-a,1.317,.028,white,0,slope)
       box(x,y+1.12,u,b-a,.044,.146,oak,1,slope)
     }
     box(x,y+.803,u-dir*.077,b-a,.079,.081,oak,1,slope)
     box(x,y+.056,u-dir*.066,b-a,.028,.051,amber,2,slope)
     for(let j=a+.36;j<b;j+=1.68)box(j,height(run,j)+.747,u-dir*.051,.021,.091,.08,steel)
   }
 }
 box(-8.06,deck-.09,-5.15,3.22,.18,2.16,0x655458)
 box(-7.315,deck-.09,-1.41,2.33,.18,5.65,0x655458)
 box(-8.475,5.87,-1.442,.12,3.39,5.61,wall)
 box(-10.25,5.87,-4.046,3.67,3.39,.09,wall)
 box(-6.308,5.87,-3.002,.11,3.39,3.162,wall)
 box(-7.34,5.89,1.276,2.26,3.35,.13,wall)
 box(-7.4,7.577,-1.51,2.43,.077,6.38,wall)
 // 最初の折返しは、上の坂の下端まで壁を伸ばす（参考4-10の左半分）。
 box(12.96,2.785,-7.32,.1,.37,2.16,wall)
 // 印刷面。[x,床高,向き,壁番号,[左,右,高さ]…]。上の坂の床を抜けないよう最初の壁だけ右を低くする。
 const width=4.28
 for(const [x,y,d,id,...parts] of [[12.82,.35,1,0,[0,2.19,2.62],[2.19,width,2.37]],[-12.02,1.6,-1,1,[0,width,2.518]],[17.88,3.04,1,2,[0,width,4.5]],[-12.02,deck,-1,3,[0,width,3.22]]]){
   const at=(u,v,out=0)=>[x-out*d,y+v,d>0?-8.391+u:-4.111-u]
   for(const [u,U,h] of parts)quad(at(u,0),at(U,0),at(U,h),at(u,h),0xffffff,11,[id*10+u,0,U-u,h])
   const text=(key,u,v,w,h,col)=>{const p=at(u+w/2,v+h/2,.012);board(...p,w,h,d*pi/2,print[key],col)}
   const pad=(u,v,col)=>{
     rod(at(u,v),at(u,v,.05),.066,black,0,16)
     rod(at(u,v,.05),at(u,v,.082),.07,black,0,20,.102)
     rod(at(u,v,.082),at(u,v,.086),.096,col,2,20)
   }
   if(id===0){
     text('once',.08,2.02,1.06,.36,0xc9cbd0);text('onceJ',3.36,1.26,.8,.17)
     text('body',3.36,.82,.81,.39);text('bodyE',3.2,.2,.79,.46)
     pad(2.158,.988,0xbababa);pad(2.658,1.085,0xbababa);pad(1.942,.662,0xc3a77a)
   }
   if(id===1)pad(2.14,1.15,0x6d8fd0)
   if(id===2){
     text('today',.36,3.4,1.1,.47);text('todayJ',.28,2.27,.82,.19)
     text('body',.26,1.87,.8,.4);text('bodyE',.55,1.27,.81,.51)
   }
   if(id===3){
     text('now',.2,2.65,1.02,.37,0xc3bfd6);text('nowJ',3.36,1.52,.86,.17)
     text('body',3.36,1.06,.82,.43);text('bodyE',3.36,.45,.74,.48)
     for(const [u,v,col] of [[.82,1.35,0x7685bd],[1.43,1.08,0x7685bd],[1.96,1.37,0x7685bd],[2.64,1.23,0xc3a77a],[3.16,1.37,0x7685bd]])pad(u,v,col)
   }
 }
}
function dome({box,quad,rod}){
 const arch=(a,y,r)=>[r*cos(a),y,r*sin(a)]
 // 回廊から入る幅2.4mの水平な渡り。扉が開いた状態で東西を通す。
 box(0,deck-.109,0,12.63,.218,2.45,0x272745,7)
 for(const d of [-1,1])box(4.63*d,4.056,0,3.14,.288,2.495,0xd2ced9)
 for(const d of [-1,1]){
   box(5.25*d,6.729,0,2.12,.09,2.52,0x222135,7)
   for(const z of [-1.236,1.236]){
     box(4.31*d,5.416,z,4.117,2.674,.084,0x242336,7)
     box(5.46*d,5.355,z*1.035,1.441,2.806,.053,white)
   }
   for(const z of [-1.41,1.41])box(6.167*d,5.669,z,.237,3.834,.358,white)
   box(6.167*d,7.124,0,.237,.93,2.55,white)
   box(6.167*d,3.924,0,.237,.495,2.55,white)
   for(const z of [-1.148,1.148])box(d*4.48,5.502,z,.066,2.363,.036,0x6978f9,2)
 }
 rod([0,deck-.165,0],[0,deck-.003,0],2.92,0x2f3042,7,72)
 // 断面の傾く背板、座クッション、台輪、間接光の四層。両開口側は空ける。
 for(const half of [0,pi]){
   const slots=12
   for(let i=0;i<slots;i++){
     const a=half+.512+(pi-1.024)*i/slots+.004,b=half+.512+(pi-1.024)*(i+1)/slots-.004
     const profile=[[2.35,4.31],[2.35,4.534],[2.16,4.55],[2.16,4.77],[2.68,4.737],[3.218,5.675],[3.42,5.622],[2.94,4.28]]
     for(let j=0;j<profile.length-1;j++){
       const [r,y]=profile[j],[r2,y2]=profile[j+1]
       quad(arch(a,y,r),arch(b,y,r),arch(b,y2,r2),arch(a,y2,r2),j===0?0xff8526:j<4?0x535369:0x46465e,j===0?2:7)
     }
     for(const t of [a,b])for(let j=1;j<profile.length-1;j++){
       const [r,y]=profile[j],[r2,y2]=profile[j+1]
       quad(arch(t,y,r),arch(t,y2,r2),arch(t,4.35,2.8),arch(t,4.35,2.71),black,7)
     }
   }
 }
 for(let i=0;i<72;i++){
   const a=i*turn/72,b=(i+1)*turn/72
   if(Math.abs(sin((a+b)*.5))>.425){
     quad(arch(a,4.21,2.84),arch(b,4.21,2.84),arch(b,6.683,4.44),arch(a,6.683,4.44),0x171736,7)
   }
   for(let j=0;j<5;j++){
     const h=6.665+j*.084,r=4.40+j*.025
     quad(arch(a,h,r),arch(b,h,r),arch(b,h+.045,r),arch(a,h+.045,r),0x777698,7)
     quad(arch(a,h+.045,r),arch(b,h+.045,r),arch(b,h+.085,r+.026),arch(a,h+.085,r+.026),0x252346,7)
   }
   const lat=t=>-.277+(pi/2+.277)*t/24
   const shell=(d,t)=>arch(d,8.275+4.691*sin(lat(t)),4.691*cos(lat(t)))
   for(let j=0;j<24;j++)quad(shell(a,j),shell(b,j),shell(b,j+1),shell(a,j+1),white,3)
 }
}

function gallery({box,rod,quad,sign,ball,plate,board}){
 const dark=0x4c485b
 box(12.91,3.145,3.971,13.214,.081,5.475,0xffedd5)
 box(8.051,3.149,-1.425,3.411,.087,5.38,dark)
 box(13.139,3.145,-.193,6.733,.081,3.054,white)
 // 球の東側。中央の昇降路を避けて円形の事例パネルから奥の光の井戸へ。
 box(11.158,4.20,2.546,9.996,.24,8.05,dark)
 box(17.846,4.2,3.519,3.383,.24,6.106,dark)
 box(16.454,4.2,-.538,.656,.24,2.005,dark)
 box(12.91,7.557,1.265,13.372,.153,10.83,dark)
 for(const [x,z,w,d] of [[12.87,6.606,13.24,.128],[19.43,1.27,.12,10.73],[11.438,-1.527,10.37,.097],[9.632,-.02,.114,3.067],[11.477,1.388,3.609,.138],[13.265,-.05,.102,2.913],[16.52,-.52,.13,2.103],[6.38,3.99,.14,5.53]]){
   box(x,5.92,z,w,3.26,d,dark,6)
 }
 box(6.384,5.92,-1.348,.145,3.258,.31,dark,6)
 // 事例の円板。[x,z,向き,床からの高さ,半径,写真面]。向きは来場者から見た右手の方角。
 // 白い円は左の.418が写真、右が細字とQR。写真面のない大円は紫の印刷で、下寄りに接点が出る。
 // 絵と本文は写さず、題材の色の帯と行の濃淡だけを置く。北の壁の内容は読めていない。
 for(const [x,z,side,h,r,key] of [
   [15.75,6.54,pi,1.3,.35,'fruit'],[14.52,6.54,pi,1.42,.585],[13.32,6.54,pi,1.28,.35,'sea'],
   [11.05,6.54,pi,1.28,.35,'leaf'],[10.22,6.54,pi,1.26,.36,'solar'],[9.43,6.54,pi,1.5,.37,'grid'],[8.35,6.54,pi,1.42,.585],[7.2,6.54,pi,1.28,.35,'boat'],
   [6.452,5.15,-pi/2,1.28,.35,'house'],[6.452,4.12,-pi/2,1.42,.585],[6.452,3.02,-pi/2,1.28,.37,'runner'],
   [11.3,1.459,0,1.42,.585],[12.35,1.459,0,1.28,.35,'plain']]){
   const at=(u,v,out)=>[x+u*cos(side)-out*sin(side),deck+h+v,z+u*sin(side)+out*cos(side)]
   rod(at(0,0,0),at(0,0,.05),r,key?white:0xf0e4fa,0,48)
   // 円板はスポットを受けて壁より明るい。
   if(key)rod(at(0,0,.05),at(0,0,.054),r,0xb9b1b6,2,48)
   if(!key){
     rod(at(0,0,.054),at(0,0,.06),r*.91,0xe4dcff,6,56)
     rod(at(0,-.55*r,.06),at(0,-.55*r,.135),.1,0x3e3463,0,28)
     rod(at(0,-.55*r,.135),at(0,-.55*r,.14),.087,0x6255d9,2,28)
     continue
   }
   const edge=-.164*r
   if(key!=='plain'){
     const [px,py,pw,ph]=key==='runner'?[768,768,106,256]:print[key],arc=Math.acos(-.164),points=[],pixels=[]
     for(let i=0;i<=16;i++){
       const t=arc+(turn-2*arc)*i/16,u=r*cos(t),v=r*sin(t)
       points.push(at(u,v,.056))
       pixels.push([px+1+(pw-2)*(u+r)/(edge+r),py+1+(ph-2)*(.5-.5*v/r)])
     }
     plate(points,pixels)
   }
   if(key==='boat')for(const [v,h,a,b] of [[.44,.36,0,56],[-.20,.19,72,30]])board(...at(edge+.07*r+.35*r,v*r,.057),.70*r,h*r*.62,side,[print.wave[0],print.wave[1]+a,172,b],0x24222a)
   if(key==='runner'){board(...at(0,0,.058),2*r,2*r,side,[768,256,256,256]);continue}
   for(let j=0;j<19;j++){
     const v=r*(.66-.068*j),u=edge+.07*r
     if(j===8||j===17)quad(at(u,v-.09*r,.056),at(u+.1*r,v-.09*r,.056),at(u+.1*r,v+.01*r,.056),at(u,v+.01*r,.056),0x8a8688)
     if(j===8||j===9||j>16)continue
     const w=Math.min(j<2||j===10?.42*r:.62*r,Math.sqrt(r*r-v*v)-u-.09*r)*(.93+.07*sin(j*2.7))
     /* 読めない行。文字に見せかけないため描かない（未確認） */
   }
 }
 // 壁の見出し。前の壁の東と西、西の壁、北の壁。
 for(const [x,y,z,w,h,side,key] of [[14.95,6.72,6.525,3.9,.93,pi,'food'],[8.9,6.75,6.525,3.9,.93,pi,'energy'],[6.467,6.72,4,3.9,.868,-pi/2,'ride'],[11.55,6.79,1.474,2.5,.864,0,'design']])board(x,y,z,w,h,side,print[key],0xd3cbf0)
 // 前の壁を東西に分ける柱、鏡の左の柱と制御盤。
 box(12.72,5.92,6.36,.36,3.26,.36,dark,6)
 box(19.3,5.92,1.36,.14,3.26,.2,dark,6)
 for(const z of [1.95,2.14])for(const y of [5.1,5.52])box(19.355,y,z,.03,.34,.15,0x77747f)
 // 昇降機の扉、右手の呼出し盤と赤い表示（事例の周辺の映像）。
 for(const z of [-.302,.202])box(9.57,5.37,z,.014,2.1,.496,steel,4)
 for(const z of [-.585,.485])box(9.565,5.385,z,.03,2.13,.07,0x8d8a94,4)
 box(9.565,6.485,-.05,.03,.07,1.14,0x8d8a94,4)
 box(9.565,5.42,.74,.022,.24,.1,steel,4)
 box(9.552,5.5,.74,.008,.034,.052,0xe2331f,2)
 // Tellart Pledge Station。 // Tellart Pledge Station。円筒内の同心の発光縁、奥の鏡。
 const at=(r,t,x)=>[x,5.931+r*sin(t),4.171+r*cos(t)]
 for(let i=0;i<72;i++){
   const a=turn*i/72,b=turn*(i+1)/72
   for(let j=0;j<7;j++){
     const r=1.318-.048*j,x=18.76+j*.077
     quad(at(r,a,x),at(r,b,x),at(r-.017,b,x+.018),at(r-.017,a,x+.018),0xffd4ff,12)
     quad(at(r-.017,a,x+.018),at(r-.017,b,x+.018),at(r-.048,b,x+.077),at(r-.048,a,x+.077),0x755196,12)
   }
 }
 sign(19.334,5.931,4.171,2.018,2.018,pi/2,null,white,12)
 // 筒の外周と、手前の黒い縁。
 for(let i=0;i<72;i++){
   const a=turn*i/72,b=turn*(i+1)/72
   quad(at(1.36,a,18.74),at(1.36,b,18.74),at(1.36,b,19.37),at(1.36,a,19.37),0x2a2830)
   quad(at(1.36,a,18.74),at(1.36,b,18.74),at(1.316,b,18.74),at(1.316,a,18.74),0x2a2830)
 }
 const floorMark=(u,r)=>[16.58-r*cos(u),deck+.006,4.145+r*sin(u)]
 for(let i=0;i<14;i++){
   const at=j=>.094+.82*j/14
   quad(floorMark(at(i),1.156),floorMark(at(i+1),1.156),floorMark(at(i+1),1.0),floorMark(at(i),1.0),0xf4d9ff,9,[.501+.248*i/14,-.249,.248/14,.248])
 }
 for(const z of [2.34,5.932])box(19.23,7.29,z,.321,.32,.407,black)
 // 天井の黒いライティングレール、スポット、梁と通風口。
 for(const z of [2.32,4.99]){
   box(12.863,7.296,z,12.12,.053,.057,black)
   // 二本の線状灯具（鏡に映った写真と4月の見通し）。
   box(11.8,7.235,z,1.35,.05,.055,0xaeabc0,2)
   for(let i=0;i<7;i++){
     const x=7.19+1.69*i,d=z>4?1:-1
     rod([x,7.271,z],[x,7.18,z+.116*d],.058,black)
     rod([x,7.18,z+.116*d],[x,7.174,z+.125*d],.046,0xfbeacf,2)
   }
 }
 for(let i=0;i<5;i++)box(7.431+2.64*i,7.426,3.941,.146,.113,5.21,0x191927)
 for(const x of [13.6,8.75]){
   box(x,7.401,3.65,.936,.134,.936,0x55525f)
   for(let i=0;i<8;i++)box(x,7.321,3.3+.09*i,.74,.027,.044,0x16151f)
 }
 // 降り階段。二つの踏面列と中間踊り場、手摺と各段の小灯。
 box(18.04,mid-.093,-2.985,2.736,.186,2.099,dark)
 box(15.064,mid-.093,-2.985,3.251,.186,2.1,dark)
 box(12.933,3.75,-4.006,13.12,7.6,.115,dark)
 box(19.439,2.29,-1.76,.131,4.58,4.484,dark)
 box(16.608,3.479,-.76,.17,6.966,2.49,dark)
 // 階段の右壁の案内。会期8月8日の写真。矢印は右から水平に来て、左へ斜めに下りる形。
 board(19.3645,5.29,-1,1.5,.7194,pi/2,print.shop,0xdfe3e2)
 {
   const at=(z,y)=>[19.3645,y,z],bar=(a,b,c,d,w)=>{const l=Math.hypot(c-a,d-b),u=-(d-b)/l*w,t=(c-a)/l*w;quad(at(a-u,b-t),at(c-u,d-t),at(c+u,d+t),at(a+u,b+t),0xdfe3e2)}
   bar(-.27,4.71,-1.21,4.71,.019);bar(-1.2,4.712,-1.7,4.438,.019)
   quad(at(-1.77,4.4),at(-1.641,4.392),at(-1.7,4.438),at(-1.707,4.514),0xdfe3e2)
 }
 for(let j=0;j<steps;j++){
   const y=stairLevel(j+1),x=stairX+.299*(j+.5),z=-1.94+.2*(j+.5)
   box(x,y-step/2,-2.95,.299,step,2.015,0x66616a)
   box(18.021,y+mid-ground-step/2,z,2.666,step,.2,0x66616a)
   box(x-.124,y+.004,-2.946,.024,.008,2.003,0x999496)
   box(18.021,y+mid-ground+.004,z-.081,2.642,.008,.027,0x999496)
   box(x,y+.012,-3.86,.092,.022,.041,amber,2)
   box(19.305,y+mid-ground+.012,z,.041,.022,.079,amber,2)
 }
 for(const x of [16.827,19.299]){
   rod([x,mid+.857,-1.94],[x,deck+.857,.46],.038,oak,1)
   for(const z of [-1.94,.46])rod([x,z>0?deck:mid,z],[x,(z>0?deck:mid)+.857,z],.023,steel)
 }
 for(const z of [-3.817,-1.837]){
   rod([10,.97,z],[13.61,mid+.857,z],.038,oak,1)
   rod([13.61,mid+.857,z],[16.7,mid+.857,z],.038,oak,1)
   for(const x of [10,13.61,16.7])rod([x,x===10?.04:mid,z],[x,x===10?.97:mid+.857,z],.025,steel)
 }
 for(const [x,z,w,d] of [[6.443,-1.295,.12,5.312],[9.69,-.014,.18,3.24],[12.085,1.354,4.84,.137],[18.785,1.354,1.55,.137],[12.978,-1.633,6.748,.121]]){
   box(x,1.535,z,w,3.071,d,dark)
 }
 // 1102～1103秒。協賛壁は進行方向の右、白地の返却案内は正面。
 box(6.525,1.552,-2.565,.066,3.084,2.804,0xede9da)
 sign(6.562,1.481,-2.237,.813,.74,-pi/2,16)
 box(6.583,1.462,-3.394,.049,.501,.227,0xaaa6a1)
 rod([6.608,1.457,-3.394],[6.625,1.457,-3.394],.077,0xfd2241,2,22)
 rod([6.626,1.457,-3.394],[6.63,1.457,-3.394],.033,0x871e33,0,18)
 box(8.189,1.542,-3.949,3.257,3.063,.069,0x605e60)
 sign(8.19,1.463,-3.909,2.935,2.425,0,9)
 box(6.68,.984,.241,.443,.16,2.17,oak,1)
 box(6.563,1.538,.241,.12,1.089,2.17,0xc6ac9e,2)
 for(let j=0;j<12;j++){
   rod([6.8,1.067,-.663+j*.161],[6.8,1.068,-.663+j*.161],.071,0x785e4a)
   if(j%3!==1)ball(6.76,1.129,-.663+j*.161,.078,0xf9d7eb,2)
 }
}
function shop({box,rod,ball,sign,quad}){
 const timber=0xe7cba9
 box(12.962,.026,1.337,13.365,.021,10.72,0xa09d9c,10)
 // 階段室との境の木枠と引戸（1198～1201秒）。開いた中央を通す。ガラスは常設側で一緒に描く。
 for(const x of [6.55,7.3,8.98,9.6])box(x,1.53,1.42,.08,2.97,.11,timber,1)
 box(8.075,2.96,1.42,3.13,.11,.12,timber,1)
 for(const x of [6.925,9.29])box(x,.085,1.42,x<8?.67:.54,.09,.07,timber,1)
 box(8.14,.039,1.42,1.6,.007,.09,0x9a958f,4)
 // 接写では棚板の切り口と白い背板が続き、同種の紙箱が小さなまとまりに分かれる。
 box(12.294,1.493,1.55,4.559,3.01,.162,0xf2eee7)
 box(12.21,.445,1.986,4.362,.844,.728,0xc59974,1)
 for(let j=0;j<6;j++)box(10.156+.719*j,.436,2.351,.01,.772,.006,0x996d47,1)
 const shelf=j=>.902+j*.447
 for(let j=0;j<5;j++)box(12.246,shelf(j)-.032,1.997,4.434,.064,.717,timber,1)
 const card=(x,j)=>{
   const y=shelf(j)
   box(x,y+.021,2.241,.139,.039,.063,timber,1)
   box(x,y+.081,2.24,.164,.101,.009,white)
   sign(x-.044,y+.081,2.246,.06,.06,0,1)
   for(let i=0;i<4;i++)box(x+.035,y+.101-i*.011,2.246,.066-i*.006,.003,.002,0x555057)
 }
 const pack=(x,y,z,w,h,d,col,print=false)=>{
   box(x,y+h/2,z,w,h,d,col)
   if(print)sign(x,y+h*.5,z+d/2+.001,w*.97,h*.97,0,17)
 }
 // 下段の緑と橙の平積み。段ごとの積み数は写真と同じグループの見え方を優先。
 for(const [x,n,col] of [[10.93,8,0xef8246],[11.21,3,0xf8965c],[11.72,5,0x8cb957],[12.011,9,0x6bb42f],[12.297,8,0x619e3f],[13.91,4,0xc4bdbc]]){
   for(let j=0;j<n;j++){
     const y=shelf(0)+.028*j,x1=x+.007*sin(j+x)
     pack(x1,y,1.998,.271,.027,.3,col)
     box(x1,y+.011,2.149,.199,.008,.003,white)
   }
 }
 card(11.356,0)
 // 藍白の陶器。反射を受ける口縁、くびれと高台。
 for(const j of [1,4]){
   for(let i=0;i<(j===1?5:3);i++){
     const x=(j===1?11.133:11.08)+i*(j===1?.256:.337),y=shelf(j),z=2.022,k=j===4?1.19:1
     const sh=(a,b,r,R,col)=>rod([x,y+a*k,z],[x,y+b*k,z],r*k,col,0,14,R*k)
     sh(0,.029,.057,.057,0x22436c);sh(.029,.075,.054,.086,white)
     sh(.075,.123,.086,.078,white);sh(.123,.157,.078,.048,white)
     sh(.157,.197,.048,.057,white);sh(.197,.207,.061,.061,0x243979)
     for(let m=0;m<8;m++){
       const a=turn*m/8
       ball(x+.082*k*cos(a),y+.103*k,z+.082*k*sin(a),.012*k,0x264379,0,5,3,[1,1.48,1])
     }
   }
 }
 for(const x of [10.43,12.971,13.18,13.59,13.8])pack(x,shelf(1),2.03,.16,.227,.051,white,true)
 for(const x of [10.71,11.671,13.391])card(x,1)
 for(const [j,start,m] of [[2,10.31,8],[3,12.62,6]]){
   for(let i=0;i<m;i++){
     const x=start+i*.276
     for(let n=0;n<1+(i%3);n++){
       const y=shelf(j)+.068*n
       pack(x,y,1.986,.27,.067,.255,0x23365a)
       box(x-.064,y+.034,2.115,.132,.061,.004,white)
       for(let t=0;t<3;t++)box(x+.061,y+.023+t*.01,2.116,.077,.004,.003,white)
     }
   }
 }
 for(const x of [12.94,13.26,13.62,13.93]){
   pack(x,shelf(2),2.04,.218,.296,.072,0xe7b8b9)
   for(let j=0;j<3;j++)box(x,shelf(2)+.251-.012*j,2.077,.087,.004,.003,0xdd8076)
 }
 for(const x of [10.27,11.44,11.81,12.014])pack(x,shelf(3),2.01,.175,.244,.094,white,true)
 for(const [x,j] of [[11.01,2],[13.985,2],[12.28,3],[13.476,3]])card(x,j)
 // 折り畳んだ布の芯と斜めの帯。
 for(const [x,j,col,trim] of [[13.87,4,0xffcd13,0xee4387],[10.774,3,0x11b474,0x243370]]){
   const y=shelf(j)
   ball(x,y+.119,2.057,.157,col,0,12,6,[1,.847,.49])
   quad([x-.14,y+.04,2.117],[x+.13,y+.177,2.131],[x+.11,y+.232,2.128],[x-.152,y+.103,2.134],trim)
 }
 // カフェ開口、映像で確認したメニュー画面、木の受取台、ワッフルとサンド。
 box(16.23,1.58,.106,3.75,3.1,.14,0xf6ecdb)
 for(const x of [14.468,18.01])box(x,1.491,.86,.122,2.98,1.582,timber,1)
 box(16.32,2.86,.871,3.574,.124,.076,0xffefd7,2)
 box(16.26,.512,2.174,3.58,.962,.815,timber,1)
 box(16.26,1.012,2.17,3.76,.104,.94,0xf0d6b4,1)
 box(16.645,2.687,1.74,4.45,.901,.734,timber,1)
 box(18.416,1.439,1.763,.877,2.835,.7,timber,1)
 box(15.148,2.166,2.205,1.315,.785,.077,black)
 sign(15.148,2.166,2.249,1.262,.725,0,8)
 // 1204・1207・1234秒。ステンレスの台、焼き型、コーヒー機器と紙カップ。
 box(16.382,.582,.487,3.059,1.079,.621,steel,4)
 box(16.382,1.123,.49,3.121,.069,.678,0xc7bfad,4)
 for(const x of [15.136,15.927,16.716,17.518]){
   box(x,.599,.797,.688,.862,.012,0x958c82,4)
   box(x-.204,.797,.816,.072,.212,.027,black)
 }
 box(16.029,2.125,.361,2.382,.038,.389,0xffefde)
 for(let j=0;j<7;j++){
   const x=16.308+(j%4)*.144,y=2.147
   const h=.286+(j%3)*.045
   rod([x,y,.309+.123*(j%2)],[x,y+h,.309+.123*(j%2)],.063,0xc79966,1)
 }
 for(const x of [15.256,16.662]){
   box(x,1.225,.483,.422,.134,.516,steel,4)
   box(x,1.324,.461,.389,.057,.426,black)
   box(x,1.388,.423,.377,.066,.341,steel,4)
   rod([x-.176,1.457,.65],[x+.176,1.457,.65],.025,black)
   for(const d of [-.154,.154])rod([x+d,1.379,.513],[x+d,1.457,.65],.015,steel,4)
   rod([x+.138,1.225,.731],[x+.138,1.225,.758],.045,black)
   box(x-.079,1.225,.746,.069,.055,.018,0xea3c1c,2)
 }
 box(17.517,1.524,.46,.649,.737,.499,0x63585b,4)
 box(17.526,1.754,.788,.546,.204,.203,steel,4)
 box(17.526,1.286,.788,.553,.043,.203,steel,4)
 for(let i=0;i<4;i++){
   const x=17.312+i*.132
   rod([x,1.888,.542],[x,2.213+.081*(i%3),.542],.053,white,0,12,.064)
 }
 // 1212秒。紙の舟皿のバンズ、銀肌、刻んだ玉ねぎと手前の木口。
 box(16.276,1.152,2.596,2.115,.181,.093,timber,1)
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   const x=15.623+i*.377,z=2.113+j*.249
   box(x,1.095,z,.339,.063,.213,0xa9673b,1)
   for(const d of [-1,1])ball(x,1.174,z+d*.054,.101,0xf2a344,0,10,5,[1.48,.61,.53])
   ball(x,1.213,z,.096,i%2?0xb79a9e:0xa2a8b7,0,10,5,[1.39,.43,.56])
   for(let k=0;k<8;k++)box(x+.054*sin(k),1.254+.017*sin(k*2),z+.033*cos(k),.024,.019,.021,white)
 }
 box(15.476,1.169,1.924,.231,.21,.166,0xe0dbd0)
 for(let i=0;i<6;i++)rod([17.43,1.071+i*.022,2.33],[17.43,1.092+i*.022,2.33],.118,i%2?0xb47232:0xe5a34f,0,24)
 // 作業台の半透明の容器、ふた付きの水差し、重ねた白いカップ（1212秒と出口24）。銘柄や札は入れない。
 box(16.55,1.144,1.86,.34,.16,.22,0xe4e6e8)
 box(16.55,1.23,1.86,.36,.014,.24,0xf1f2f2)
 rod([17.2,1.064,1.93],[17.2,1.25,1.93],.066,0xeff1f1,0,16,.076)
 rod([17.2,1.25,1.93],[17.2,1.272,1.93],.08,0xdfe2e4,0,16)
 box(17.297,1.17,1.93,.03,.12,.022,0xeff1f1)
 for(const [x,h] of [[17.77,.27],[17.86,.21],[17.95,.24]])rod([x,1.064,1.95],[x,1.064+h,1.95],.033,white,0,12,.042)
 box(15.043,1.163,2.383,.232,.205,.274,black)
 box(15.043,1.278,2.527,.183,.102,.031,0xaed0fb,2)
 // 1195～1203秒。出口の脇の丸いロゴと縦幕。中央の両面ラックは窓側にも通路を残す。
 box(6.463,1.555,4.019,.087,3.084,5.274,0xe5d9c8)
 sign(6.512,1.733,4.432,1.015,1.015,-pi/2,1)
 rod([6.56,.049,3.347],[6.56,2.591,3.347],.018,black)
 for(let j=0;j<4;j++)box(6.564,.636+.501*j,3.298,.047,.035,.146,white)
 sign(6.568,1.447,3.004,.656,1.994,-pi/2,10)
 const [a,b,c,d]=rack,midZ=(c+d)*.5
 // 西の小口に下がる小袋。三段に三つずつ、白い帯付き（出口18・19）。
 for(const [j,col] of [0xe4e9af,0x202024,0xf7bb59].entries())for(let i=0;i<3;i++){
   const y=.93-.29*j,z=midZ-.09+.09*i
   rod([a,y,z],[a-.085+.012*i,y+.01,z],.004,steel,4,5)
   rod([a-.05,y-.03,z],[a-.05,y-.19,z],.019,col,0,7,.034)
   rod([a-.05,y-.085,z],[a-.05,y-.15,z],.028,white,0,7,.034)
 }
 box((a+b)/2,.557,midZ,b-a,1.031,d-c,0xa7afba,13)
 box((a+b)/2,1.073,midZ,b-a+.022,.043,d-c+.031,steel,4)
 const fabric=[0xeb348a,0x54d9e8,0x19c377,0x2844a2,0xfdf389,0xe98188,0x3b79c0]
 for(const side of [-1,1]){
   const z=midZ+side*.335
   for(let i=0;i<10;i++)for(let j=0;j<2;j++){
     const x=a+.169+.253*i,y=.345+j*.405
     const col=fabric[(j+5+i*2)%7]
     rod([x,y+.194,midZ+side*.28],[x,y+.194,z],.009,steel,4,5)
     // 折った生地、対角線の帯、吊り下げ輪。
     const pos=(u,v,h)=>[x+u*.901-v*.433,y+u*.433+v*.901,z+side*h]
     const face=(u,v,w,k,l,color)=>quad(pos(u,v,l),pos(w,v,l),pos(w,k,l),pos(u,k,l),color)
     face(-.128,-.119,.128,.119,.01,col)
     face(-.128,.031,.128,.081,.012,fabric[(i+j)%7])
     face(-.13,-.119,-.089,.119,.013,col)
     face(.087,-.119,.13,.119,.013,col)
     rod(pos(.042,.117,0),pos(.046,.194,0),.012,col,0,4)
     rod(pos(.046,.194,0),pos(.09,.19,0),.01,col,0,4)
     rod(pos(.09,.19,0),pos(.074,.117,0),.012,col,0,4)
   }
 }
 // 明色のショッパー。深さのある袋口、斜めの縫い合わせ、荷重でつぶれる底と輪の取っ手。
 for(let i=0;i<5;i++){
   const x=a+.26+i*.512,z=midZ+.041*cos(i),col=fabric[i]
   const y=[1.334,1.486,1.243,1.298,1.213][i]
   const w=[.152,.094,.196,.176,.173][i],H=[.294,.183,.414,.217,.46][i]
   rod([x,1.09,midZ],[x,1.882,midZ],.008,steel,4,6)
   rod([x,1.876,midZ],[x,1.876,z+.079],.012,steel,4,6)
   const at=(u,v,t)=>[x+w*u*(.869+.127*sin(pi*v)-.153*v)+.025*cos(i+v*4),
     y+H*v+.026*u*u+.017*sin(4*u+i)*v,z+t*(.022+.053*(1-u*u)+.018*sin(8*u+v)+.021*sin(v*pi))]
   for(const side of [-1,1]){
     for(let n=0;n<8;n++){
       const u=n/4-1,v=u+.25
       const band=(j,b)=>[0,.081,.428+.161*b,.533+.161*b,.891,1][j]
       for(let j=0;j<5;j++){
         const point=(t,k)=>at(t,band(k,t),side)
         quad(point(u,j),point(v,j),point(v,j+1),point(u,j+1),j===2?[0xf66a9a,0xab4386,0xbfe29a,0x178279,0x263464][i]:col)
       }
       if(side===1)quad(at(u,0,1),at(u,0,-1),at(v,0,-1),at(v,0,1),col)
     }
     quad(at(side,0,-1),at(side,1,-1),at(side,1,1),at(side,0,1),col)
     const handle=(j,d)=>{
       const f=j/14,k=.619*cos(pi*f),l=sin(pi*f),u=at(k,1,side)
       return [u[0]*(1-l)+x*l+.047*k*l+d*cos(pi*f),u[1]*(1-l)+1.877*l+d*l,u[2]*(1-l)+(z+.027*side)*l]
     }
     for(let j=0;j<14;j++)quad(handle(j,-.019),handle(j,.019),handle(j+1,.019),handle(j+1,-.019),col)
   }
   if(i===1||i===3)for(const side of [-1,1]){
     box(x,1.178,midZ+.223*side,.157,.171,.009,white)
     for(let j=0;j<5;j++)box(x,1.23-j*.013,midZ+.23*side,.11-j*.009,.003,.003,0x646269)
   }
 }
 // 窓側。吊った白T、木製ハンガー、卓上の品物。絵柄に使われたキャラクターは再制作しない。
 const cloth=0xf7f3ea
 // 窓の卓上。物撮りの透明な包みの縁、折った生地、白地の小さな値札。
 const ticket=(x,y,z)=>{
   box(x,y,z,.116,.057,.003,white)
   sign(x-.034,y,z-.002,.041,.041,pi,1)
   for(let k=0;k<3;k++)box(x+.023,y+.013-.011*k,z-.002,.041+.008*sin(k),.004,.002,0x64616b)
 }
 const bundle=(x,y,z,j)=>{
   const h=.064+.026*Math.abs(sin(2.39*j)),w=.108+.009*cos(j)
   const tone=[0xffefe4,0xf2e6dc,0xf2dfc7,0xe8c9b8,0xd7ccc1][j%5]
   ball(x,y+h,z,w,tone,0,10,6,[1,h/w,1.063])
   for(let k=0;k<3;k++){
     const r=.022*(k-1),u=k%2?.81:1
     box(x+r,y+.47*h,z-.062,.111*u,.043,.085,j%4===1&&k===0?0xde663e:cloth,0,.03*sin(j),.167*sin(j))
   }
   // くしゃくしゃになった包装のハイライト。
   for(let k=0;k<4;k++){
     const a=(j*.531+k*.25)*turn
     const edge=(t,s)=>[x+w*(t*cos(a)-s*sin(a)),y+h*(1.2-.59*t)+.012*cos(j+k),z+w*(t*sin(a)+s*cos(a))]
     quad(edge(.38,0),edge(1.055,-.12),edge(1.14,.124),edge(.44,.032),k%2?white:0xd5cfc8,4)
   }
 }
 const basket=(x,y,z,w,j,tag=true)=>{
   const D=.319,H=.193
   box(x,y+.011,z,w-.01,.022,D,0xac754a,1)
   for(const v of [-1,1]){
     box(x+v*w*.491,y+.101,z,.018,H,D,0xb38358,1)
     box(x,y+.102,z+v*D*.49,w,H,.018,0xba8753,1)
     for(let j=0;j<6;j++)box(x,y+.026+j*.031,z+v*(D*.5+.01),w,.019,.014,j%2?0xdfb580:0xdeb280,1)
     for(let m=0;m<9;m++)box(x+(m-4)*w*.109,y+.094,z+v*(D*.5+.017),.012,.171,.007,0xbd8756,1)
   }
   for(let k=0;k<3;k++)bundle(x+.078*(k-1),y+.111+.036*cos(j+k),z+.017*sin(k),k+j)
   if(tag)ticket(x,y+.131,z-.192)
 }
 // 壁棚の最下段の編み籠（後半127）。
 for(const x of [12.98,13.38]){basket(x,shelf(0),2.02,.36,x>13?3:1,false);card(x,0)}
 for(const [a,b,lo,hi] of counters.slice(2)){
   const x=(a+b)/2,z=(lo+hi)/2
   if(a===17.36){
     // 白い窓枠の前の八角形の段ボール什器。段ごとに支柱が末広がりになる。
     for(const center of [4.513,5.748]){
       const post=(y,h,r,R,col)=>rod([x,y,center],[x,y+h,center],r,col,1,8,R)
       post(.042,.548,.511,.511,0xb28256)
       for(let j=0;j<3;j++){
         const y=.59+j*.526
         post(y,.06,.53,.53,0xd7a67c)
         post(y+.06,.038,.535,.535,0xc08b61)
         if(j<2){post(y+.06,.351,.099,.099,0x91633e);post(y+.41,.116,.099,.338,0xa37347)}
         for(let i=0;i<9;i++){
           const a=turn*i/9+.113*j
           bundle(x+.35*cos(a),y+.063,center+.35*sin(a),i+j)
         }
         ticket(x,y+.033,center-.502)
       }
     }
     continue
   }
   box(x,.45,z,b-a,.846,hi-lo,0xbf9879,1)
   box(x,.906,z,b-a+.02,.084,hi-lo+.014,timber,1)
   if(a===9.45){
     for(let i=0;i<6;i++)basket(a+.229+.405*i,.951,5.996,.376,i)
     for(const v of [a+.075,b-.075])rod([v,.93,z],[v,1.969,z],.021,steel,4)
     rod([a+.069,1.963,z],[b-.069,1.963,z],.019,steel,4)
     for(let i=0;i<9;i++){
       const u=a+.252+i*.247,ang=.784+.164*cos(i)
       const pt=(s,t,f=0)=>[u+s*cos(ang)-f*sin(ang),1.801+t,z+s*sin(ang)+f*cos(ang)]
       rod(pt(0,.163),pt(0,.041),.006,steel,4)
       for(const d of [-1,1]){
         rod(pt(0,.043),pt(.213*d,-.016),.018,timber,1)
         const at=(j,v)=>pt(j,v,d*(.019+.009*sin(33*j+3*v+i)))
         for(let j=0;j<8;j++){
           const l=(j-4)*.042,r=l+.042
           const top=t=>.012-.127*Math.abs(t)-.035*Math.max(0,1-Math.abs(t)*12)
           const bottom=t=>-.452+.009*cos(t*49+i)-.04*(i%3)
           quad(at(l,top(l)),at(r,top(r)),at(r,bottom(r)),at(l,bottom(l)),cloth)
         }
         for(const k of [-1,1])quad(at(.158*k,-.008),at(.289*k,-.111),at(.239*k,-.201),at(.154*k,-.162),cloth)
       }
     }
   }else{
     const layers=a===13.15?3:2
     for(let j=0;j<layers;j++){
       const y=.997+j*.377
       box(x,y,z,b-a,.057,hi-lo,timber,1)
       for(let i=0;i<Math.floor((b-a)/.261);i++){
         const u=a+.156+i*.257
         if(a===13.15&&j===2&&Math.abs(u-14.488)<.264)continue
         const tone=[0xe9d6ad,0xd4c7ac,0xbca08a,0xd7a884,0xa89e8c][(i+2*j)%5]
         if(j===0||a>18.5){
           for(let l=0;l<3;l++)box(u,y+.06+l*.052,z,.235,.049,.328,l===1?tone:cloth)
         }else{
           bundle(u,y+.028,z-.243+.087*cos(i*2.8),i+j)
           if(i%3)bundle(u+.024,y+.029,z+.111,i+2*j)
           if(i%4===1)ticket(u,y,z-.606)
         }
       }
     }
     for(const u of [a+.034,b-.034])box(u,1.289,z,.037,(layers-1)*.77,.102,timber,1)
   }
 }
 // 1195～1198秒。窓側の卓上花は記録時のみの配置。天井ルーバーと奥の可動棚。
 for(let i=0;i<51;i++){
   const x=6.605+i*.252
   if([9.49,12.67,15.81,18.64].every(p=>Math.abs(p-x)>.063))
     box(x,3.047,3.945,.029,.144,5.064,0xf9f7f5)
 }
 box(19.409,1.58,4.092,.091,3.08,5.059,timber,1)
 for(let i=0;i<6;i++){
   const z=1.656+i*.977
   box(19.15,1.507,z,.503,2.988,.049,timber,1)
   box(19.15,.796+i*.426,4.095,.506,.046,4.915,timber,1)
   if(i===5)break
   for(let j=0;j<4;j++){
     const y=1.268+.427*((i+j)%3)
     box(19.066,y+.088,z+.163+j*.217,.251,.28,.177,[0xb67551,0xe4ddce,0x1f375e][(i*j)%3])
   }
 }
 const x0=14.488,z0=5.529
 rod([x0,1.779,z0],[x0,1.97,z0],.091,white,0,12,.104)
 for(let j=0;j<7;j++){
   const a=2.4*j,u=cos(a),v=sin(a)
   const x=x0+.171*u,z=z0+.173*v,y=2.16+.176*cos(j*1.78)
   rod([x0,1.943,z0],[x,y,z],.006,0x4b6e39,0,4)
   const point=(t,w,h)=>[x0+t*u-v*w,h,z0+t*v+u*w]
   const h=1.943+(y-1.943)*.63
   quad(point(.107,0,h),point(.186,-.037,h-.029),point(.247,0,h-.02),point(.185,.042,h+.006),0x506739)
   for(let k=0;k<5;k++){
     const p=turn*k/5
     ball(x+.036*cos(p),y+.036*sin(p),z+.019*cos(p),.028,[0xb1276d,0xd86950,white][j%3],0,6,3)
   }
 }
 for(const x of [7.31,8.78]){
   box(x,1.559,6.194,.083,3.093,.104,timber,1)
   box(x+(x<8?-.343:.343),1.512,6.129,.676,2.967,.068,steel,4)
 }
 box(8.05,3.011,6.193,1.45,.128,.115,timber,1)
}

function eventSpace({box,rod,ball}){
 // RAU Event Space。中庭からは開放しない。二層の吹抜け・建具・家具・提灯。
 box(-13.914,3.797,-1.251,10.994,7.554,.092,0xcdb493,1)
 box(-7.532,2.023,-1.251,2.033,4.025,.092,0xcdb493,1)
 box(-12.939,4.204,.025,13.114,.199,2.557,0xcfb89a,1)
 for(let i=0;i<13;i++)box(-18.83+i*.994,4.93,1.256,.055,1.61,.062,0xe4c598,1)

 for(let j=0;j<6;j++){
   const x=-18.92+j*2.07
   box(x,2.06,1.22,.166,4.06,.226,0xe4c598,1)
 }
 for(const [x,z] of [[-17.99,3.29],[-16.03,5.071],[-14.47,2.83],[-11.97,4.85],[-10.04,2.96],[-8.12,4.38]]){
   rod([x,.03,z],[x,.086,z],.31,black,0,12)
   rod([x,.03,z],[x,.744,z],.052,black)
   rod([x,.726,z],[x,.779,z],.537,0x47403b,0,20)
   for(const dx of [-.787,.787]){
     const red=dx<0?0xbd554f:0xbe8e83
     box(x+dx,.45,z,.423,.049,.427,red)
     box(x+1.24*dx,.676,z,.049,.426,.427,red)
     for(const dz of [-.173,.173])rod([x+dx,.041,z+dz],[x+dx,.45,z+dz],.018,red)
   }
 }
 for(const x of [-15.112,-10.209]){
   rod([x,4.52,4.29],[x,7.506,4.29],.011,black)
   ball(x,4.206,4.29,.519,0xffe8bf,2,18,10,[1,1.29,1])
   for(let j=0;j<17;j++){
     const radius=Math.sqrt(1-((j-8)/9)**2)*.52
     rod([x,3.611+j*.074,4.29],[x,3.619+j*.074,4.29],radius,0xe1be93,0,18)
   }
 }
}
function garden({quad,rod,box,ball,pebble}){
 // 正面の樹木は既設。板の木口を見せ、支脚は曲げた黒鋼のコの字。
 for(const [a,b,t] of forecourt){
   const piece=(u,y,v,w,h,d,c,k=0)=>box(a+u*cos(t)-v*sin(t),y,b+u*sin(t)+v*cos(t),w,h,d,c,k,0,t)
   for(let j=0;j<4;j++)piece(0,.398,.122*(j-1.5),1.88,.075,.114,[0xe2bc86,0xd6aa75,0xdebb89,0xe2b680][j],1)
   for(const u of [-.792,.792]){
     for(const v of [-.192,.192])piece(u,.184,v,.066,.338,.044,0x333639)
     for(const y of [.025,.349])piece(u,y,0,.068,.024,.427,0x292b31)
   }
 }
 // 会期後半に見える待機列の角型日傘。支柱は石の縁の外。下を歩けるよう中央の支柱は置かない。
 for(const [j,x] of shades.entries()){
   const frame=0x292831,Z=10.634,high=2.625+.024*sin(j*2.6)
   box(x,.081,9.152,.789,.147,.715,frame)
   box(x,.182,9.151,.231,.071,.23,frame)
   rod([x,.216,9.152],[x,1.213,9.152],.06,frame,18,8)
   rod([x,1.213,9.152],[x,2.397,8.951],.057,frame,18,8)
   rod([x,2.355,8.951],[x,high+.061,Z],.051,frame,18,8)
   rod([x,1.912,9.039],[x,2.44,9.47],.021,frame,18,6)
   rod([x,2.075,Z],[x,high+.064,Z],.031,frame,18,8)
   const edge=t=>[x+1.36*Math.max(-1,Math.min(1,1.414*cos(t))),2.309,Z+1.36*Math.max(-1,Math.min(1,1.414*sin(t)))]
   for(let i=0;i<8;i++){
     const a=edge(pi*i/4),b=edge(pi*(i+1)/4)
     const cloth=(f,t)=>[x+f*(a[0]*(1-t)+b[0]*t-x),high+f*(a[1]-high)-.026*sin(pi*t)*f,Z+f*(a[2]*(1-t)+b[2]*t-Z)]
     for(let l=0;l<3;l++)quad(cloth(1,l/3),cloth(1,(l+1)/3),cloth(0,0),cloth(0,0),i%2?0xfff6e1:0xfff7e5,18)
     const brace=cloth(.61,0);brace[1]-=.028
     rod([x,2.08,Z],brace,.014,frame,18,5)
     rod([x,high-.028,Z],[a[0],a[1]-.022,a[2]],.016,frame,18,5)
   }
   if(j===0||j===1){
     box(x-.226,.176,9.265,.274,.044,.264,0x661f20)
     rod([x-.226,.198,9.265],[x-.226,.843,9.265],.118,0xba2c28,18,10,.022)
   }
 }
 // 建築1・15の国旗と白地の旗。既設の竿の芯と天端に合わせた金属の外筒と揚げ綱。
 for(const [j,[x,z]] of [[-24.29,6.493],[-22.839,6.513],[-21.396,6.509]].entries()){
   rod([x,.037,z],[x,5.995,z],.062,0xcbd0d4,17,12)
   rod([x,5.994,z],[x,6.043,z],.081,0xeee6d9,17,12)
   rod([x-.081,.51,z],[x-.081,6.01,z],.007,white,17,5)
   const reach=[.681,1.157,.528][j],drop=[1.19,.904,1.235][j]
   const fabric=(u,v)=>[x-.081-u*reach*(.789+.206*v)+.071*u*sin(8*u+2*v),
      4.809+v*1.012-u*drop+.072*u*sin(7.*v+4.*u),
      z+u*(.29+.168*cos(9.*u+3.*v+j))+.047*sin(12.*u)*sin(pi*v)]
   for(let a=0;a<14;a++)for(let b=0;b<9;b++){
     const u=a/14,v=b/9,U=(a+1)/14,V=(b+1)/9
     quad(fabric(u,v),fabric(U,v),fabric(U,V),fabric(u,V),0xfefdfa,14+j,[u,v,1/14,1/9])
   }
 }
 // 4K 1253・1262・1266秒と局所点群。石は既存。基部の下草、分枝、穂を補う。
 let seed=12874
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(const [x,z,h] of [[-19.43,7.59,1.18],[-18.59,7.83,.74],[-16.76,7.73,1.39],[-13.1,7.69,1.53],[-11.63,7.87,1.21],[-8.19,7.95,1.17],[-6.63,7.711,1.65],[-4.53,8,.96],[10.89,8.14,1.37],[12.27,8,1.49],[13.8,8.2,.98],[15.29,7.85,1.83],[17.66,8,1.22],[18.806,8.132,1.312],[20.09,7.972,1.25]]){
   for(let i=0;i<6;i++){
     const a=turn*random(),r=.145+random()*.326,H=h*(.61+.39*random())
     const u=r*cos(a),v=r*sin(a)*.67
     const base=[x+.19*u,.027,z+.19*v],top=[x+u,H,z+v]
     rod(base,top,.012,0x6d5239,8,5,.004)
     for(let j=0;j<8;j++){
       const f=.23+.086*j,b=random()*turn
       const P=[x+u*(.19+.81*f),f*H+.027*(1-f),z+v*(.19+.81*f)]
       const Q=[P[0]+.161*cos(b),P[1]+.197*random(),P[2]+.121*sin(b)]
       rod(P,Q,.0045,0x765740,8,3,.002)
       for(let k=0;k<5;k++){
         const d=b+k*2.2,leaf=[0x638337,0x9da14b,0x738539,0x456132,0x974535][Math.floor(random()*5)]
         const at=(l,t)=>[Q[0]+cos(d)*l-sin(d)*t,Q[1]+l*(.55+.49*cos(d))+Math.abs(t)*.52,Q[2]+sin(d)*l+cos(d)*t]
         quad(Q,at(.051,.027),at(.105,0),at(.042,-.027),leaf,8)
       }
     }
   }
 }
 for(const [x,z,h,r,num] of [[4.042,8.227,1.55,.793,547],[5.56,8.916,.372,.19,44],[6.19,7.86,.55,.326,57],[3.13,8.71,.254,.21,31],[11.66,8.94,.48,.24,40],[-14.39,7.722,.366,.253,36],[-9.97,7.95,.42,.214,35]]){
   for(let j=0;j<num;j++){
     const a=turn*random(),u=cos(a),v=sin(a),w=.004+.009*random()
     const radius=r*(.44+.56*random()),high=h*(.48+.67*random())
     const curve=(j%4===0?2.31:1.86),reach=.177+.24*random()
     const at=(t,d)=>[x+u*radius*(.186+t*reach+t*t*.73)+v*d,.032+high*((curve+.72)*t-curve*t*t),z+v*radius*(.186+t*reach+t*t*.73)-u*d]
     const col=x===4.042?[0xddc18a,0xffebbd,0xeacf97,0xc09958][j%4]:[0x858a37,0x667330,0x99a442][j%3]
     for(let k=0;k<5;k++){
       const b=k*.2,e=b+.2
       quad(at(b,-w*(1-b)),at(b,w*(1-b)),at(e,w*(1-e)),at(e,-w*(1-e)),col,8)
     }
   }
 }
 // 9月掲載の英字中央付近に見える淡い花房と銀葉、和文の背後の穂。撮影月は不詳。
 for(const [x,z,h] of [[13.732,8.416,1.22],[14.185,8.283,1.109],[14.473,8.25,.891]]){
   rod([13.8,.042,8.2],[x,h,z],.008,0x6b773e,8,5,.003)
   for(let i=0;i<11;i++){
     const t=i*2.4,r=.067*Math.sqrt(i/11)
     ball(x+r*cos(t),h+.044*cos(i*3),z+r*sin(t),.034,i%2?0xffefcc:0xfff9e1,8,5,3)
   }
 }
 for(let j=0;j<41;j++){
   const a=turn*j/41,d=.257+.438*random(),h=1.28+.51*random()
   const u=d*cos(a),v=d*sin(a)
   const pt=t=>[4.042+u*(.47+t*t*.48),.04+t*h,8.227+v*(.39+t*.41)]
   rod(pt(0),pt(.814),.003,0xb89456,8,4)
   rod(pt(.814),pt(.907),.011,0xf1d6a0,8,5,.033)
   rod(pt(.907),pt(1),.033,0xf8e5b3,8,5,.004)
 }
 // 06OC95970E・06OC95980A の高さ分布と RAU の側面。既存の旗竿の足元から
 // ガラス面の際まで。側面出入口と北隣の通路には石を延ばさない。
 for(const [a,b,west] of westBeds){
   const east=-20.03
   box((west+east)/2,.019,(a+b)/2,east-west,.023,b-a,0xb9a78b,8)
   for(let z=a+.09;z<b-.039;z+=.176)for(let x=west+.094;x<east-.036;x+=.169){
     const u=x+(random()-.5)*.075,v=z+(random()-.5)*.086,r=.07+random()*.073
     const top=[u+.022,.068+random()*.055,v-.022]
     const color=[0x9a795e,0xb49a7c,0xd2bd9b,0x9e9174,0xd9bf95][Math.floor(random()*5)]
     const p=i=>[u+cos(turn*i/5)*r,.029,v+sin(turn*i/5)*r]
     const rim=i=>[u+.59*r*cos(turn*(i+.16)/5)+.013,top[1]-.014-.009*cos(i+u*17),v+.57*r*sin(turn*(i+.16)/5)-.014]
     pebble(p,rim,top,color)
   }
 }
 for(const [x,z,h] of [[-22.8,6.72,.47],[-21.3,6.67,.268],[-20.64,6.3,.45],[-23.72,2.8,.37],[-22.93,1.69,.45],[-22.55,-2.26,.53],[-22.16,-4.35,.614],[-23.7,-5.61,.317]]){
   for(let i=0;i<42;i++){
     const a=random()*turn,r=random()*.36,H=h*(.36+.82*random())
     const at=(t,y,w)=>[x+t*cos(a)-w*sin(a),y,z+t*sin(a)+w*cos(a)]
     const col=i%4?0x73863d:0x988e43
     quad(at(.042,.034,-.01),at(.042,.034,.01),at(r,H,.021),at(r,H,-.021),col,8)
     quad(at(r,H,-.021),at(r,H,.021),at(r+.096,H*.912,0),at(r+.096,H*.912,0),col,8)
   }
 }
 // 1253秒。オランダの「オ」の背後、前傾した案内板と鋼の脚。
 for(const x of [2.833,3.31])rod([x,.041,8.58],[x,1.189,8.58],.017,steel,4)
 quad([2.721,1.058,8.822],[3.441,1.058,8.822],[3.441,1.328,8.339],[2.721,1.328,8.339],white)
 for(let i=1;i<=9;i++){
   const h=i*.025,z=8.822-h*1.789
   quad([2.802,1.061+h,z],[3.378,1.061+h,z],[3.378,1.064+h,z-.00537],[2.802,1.064+h,z-.00537],0x808080)
 }
 for(const [x,z] of [[3.05,9.02],[5.774,8.816],[6.881,8.844],[9.634,8.814],[13.678,8.947],[19.451,8.717]]){
   box(x,.272,z,.103,.517,.117,0x48403a)
   box(x,.531,z,.136,.032,.163,0x494344)
 }
}
export function netherlandsGeometry(T){
 const batch=makeBatch(T)
 for(const build of [atrium,rise,dome,gallery,shop,eventSpace,garden])build(batch)
 return batch.finishGeometry()
}
export function netherlandsVisit(front,light,T,{windVertex,clothAir}){
 const label=labels(T)
 const visitor=new T.Vector3()
 const mat=new T.ShaderMaterial({vertexShader:windVertex+vertex,fragmentShader:fragment,side:T.DoubleSide,
   uniforms:{...light.uniforms,clothVelocity:clothAir(light),label:{value:label},visitor:{value:visitor}}})
 const mesh=new T.Mesh(netherlandsGeometry(T),mat)
 mesh.name='蘭　中庭と展示・カフェ・低木'
 front.add(mesh)
 // 手元のオーブは受取棚を通過後から返却台まで。常にカメラと同じ距離で画角に合わせる。
 const sphere=new T.SphereGeometry(.062,24,14)
 const colors=[]
 for(let i=0;i<sphere.attributes.normal.count;i++){
   const n=sphere.attributes.normal
   const glow=.64+.29*n.getZ(i)+.21*n.getY(i)-.13*n.getX(i)
   colors.push(glow,glow,glow)
 }
 sphere.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const orb=new T.Mesh(sphere,new T.MeshBasicMaterial({color:0xffe2c2,vertexColors:true}))
 orb.name='蘭　エネルギーオーブ'
 orb.visible=false
 mesh.add(orb)
 const inverse=front.quaternion.clone().invert()
 let held=false
 function update(camera){
   visitor.copy(camera.position).sub(front.position).applyQuaternion(inverse)
   const {x,y,z}=visitor
   if(x>3.57&&x<5.84&&z>-.08&&z<3.52&&y<2.28)held=true
   if(z>6.8||x>6.16&&z>-.21&&y<2.16||y>7.1)held=false
   orb.visible=held
   if(!held)return
   const v=Math.tan(camera.fov*pi/360)*.44
   orb.position.set(.55*v*Math.min(camera.aspect,1),-.814*v,-.44)
     .applyQuaternion(camera.quaternion).applyQuaternion(inverse).add(visitor)
   orb.quaternion.copy(inverse).multiply(camera.quaternion)
   orb.scale.setScalar(Math.min(1,3.37*v,4.9*v*camera.aspect))
   const charge=y<2.18&&Math.hypot(x-5.94,z+1.32)<1.66
   orb.material.color.setHex(charge?0xff988b:y>5&&x>5.4?0xec91ff:z< -5||y>3.16?0x98caff:0xffe3c5).multiplyScalar(1.49)
 }
 return {update,level:netherlandsLevel,dispose(){
   front.remove(mesh)
   for(const m of [orb,mesh]){m.geometry.dispose();m.material.dispose()}
   label.dispose()
 }}
}
