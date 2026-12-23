// エピローグの食卓の部屋と退館口。形は公式360度動画 178・181・184・188秒の方位角から求めた。
import * as T from './lib/three.module.min.js'
import {F,walls,table,wagons} from './hall-x07-plan.js'
import {K,pi,mix,mul,disc} from './hall-x07-kit.js'
import {air,vert,varying} from './light.js'
import {tone,lintel,ring} from './hall-x07-life.js'

export function epilogue(b,g,R,rand){
 const H=7.55,wall=[.088,.091,.099]
 // 幅の広い壁板を貼った黒い箱。退館口の通路だけは低く、茶色の枠になる。
 for(const {name,e,n} of walls)if(name==='epilogue'&&Math.max(e[1],e[3])<67.72&&!(e[1]>56.2&&e[3]<57.4&&n[1]>0)&&!(Math.abs(e[0]-3.95)<.02))b.face(K.wall,wall,[[e[0],0,e[1]],[e[2],0,e[3]],[e[2],H,e[3]],[e[0],H,e[1]]],null,[n[0],0,n[1]])
 lintel(b,wall,[8.16,67.7,9.88,67.7],2.32,H);lintel(b,wall,[1.7,56.1,3.5,56.1],2.3,H)
 // 前室を囲む高さ2.87mの箱と、その上に見える奥の壁
 lintel(b,mul(wall,1.7),[3.95,57.3,10.06,57.3],0,2.87);lintel(b,mul(wall,1.3),[3.95,56.1,3.95,57.3],0,2.87);b.cap(K.paint,[.05,.052,.056],[[3.95,56.1],[10.06,56.1],[10.06,57.3],[3.95,57.3]],2.87);lintel(b,wall,[3.95,56.1,10.06,56.1],2.87,H)
 for(const u of [9.45,8.6,7.67,6.45,5.32,2.95,1.95]){b.face(K.paint,[.012,.012,.014],[[u-.17,3.86,56.106],[u+.17,3.86,56.106],[u+.17,4.17,56.106],[u-.17,4.17,56.106]]);for(const [x0,x1,y0,y1] of [[-.2,.2,3.83,3.86],[-.2,.2,4.17,4.2],[-.2,-.17,3.86,4.17],[.17,.2,3.86,4.17]])b.box(K.deck,[.2,.205,.215],[u+x0,56.1,u+x1,56.13],y0,y1,{bottom:true})}
 b.cap(K.floor,mul(tone.floor,.93),[[1.25,56.1],[3.95,56.1],[3.95,57.3],[10.06,57.3],[10.06,67.7],[1.25,67.7]],F);b.cap(K.floor,mul(tone.floor,.9),[[1.7,55.6],[3.5,55.6],[3.5,56.12],[1.7,56.12]],F-.001)
 // 天井。明るい床板、縦横の梁、円環のトラスと投影機。
 b.cap(K.deck,[.2,.2,.185],[[1.25,56.1],[10.06,56.1],[10.06,67.7],[1.25,67.7]],H);for(let v=56.8;v<67.6;v+=1.22)b.box(K.deck,[.075,.08,.085],[1.25,v,10.06,v+.13],7.12,H,{bottom:true});for(let u=2.2;u<10;u+=1.42)b.box(K.deck,[.09,.095,.1],[u,56.1,u+.11,67.7],6.98,7.14,{bottom:true})
 const [cu,cv]=table.c;for(const [r,y] of [[2.9,5.5],[2.9,5.78],[2.66,5.64]]){const p=disc(cu,cv,r,40);for(let i=0;i<40;i++){const q=p[(i+1)%40];b.rod(K.deck,[.15,.155,.16],[p[i][0],y,p[i][1]],[q[0],y,q[1]],.022,.022,5)}}
 for(let i=0;i<40;i++){const a=i*pi/20,c=Math.cos(a),s=Math.sin(a);b.rod(K.deck,[.13,.135,.14],[cu+2.9*c,5.5,cv+2.9*s],[cu+2.9*c,5.78,cv+2.9*s],.011,.011,4);b.rod(K.deck,[.13,.135,.14],[cu+2.9*c,i%2?5.5:5.78,cv+2.9*s],[cu+2.66*Math.cos(a+pi/40),5.64,cv+2.66*Math.sin(a+pi/40)],.009,.009,4)}
 for(let i=0;i<8;i++){const a=i*pi/4+.2;b.rod(K.deck,[.2,.2,.2],[cu+2.9*Math.cos(a),5.78,cv+2.9*Math.sin(a)],[cu+2.9*Math.cos(a),7.1,cv+2.9*Math.sin(a)],.008,.008,4)}
 for(let i=0;i<6;i++){const a=i*pi/3+.5,u=cu+2.72*Math.cos(a),v=cv+2.72*Math.sin(a);b.block(K.deck,[.1,.1,.105],u,v,a,.5,.36,5.12,5.36,{bottom:true});b.rod(K.deck,[.05,.05,.055],[u-.2*Math.cos(a),5.14,v-.2*Math.sin(a)],[u-.3*Math.cos(a),5.05,v-.3*Math.sin(a)],.055,.06,10);b.rod(K.deck,[.1,.1,.1],[u,5.36,v],[u,5.6,v],.015,.015,4)}
 for(const [u,v,y] of floorSpots){const a=[u*.55+cu*.45,v*.55+cv*.45];b.rod(K.deck,[.1,.1,.105],[a[0],6.6,a[1]],[a[0]+(u-a[0])*.06,6.32,a[1]+(v-a[1])*.06],.06,.07,10);b.rod(K.deck,[.1,.1,.1],[a[0],6.6,a[1]],[a[0],7,a[1]],.012,.012,4)}
 b.pipe(K.metal,[.55,.56,.57],[[9.9,7.3,57],[9.9,6.6,58.2],[9.9,6.6,62],[9.6,7.3,63.4]],.12,10);b.pipe(K.metal,[.55,.56,.57],[[9.62,7.3,57],[9.62,6.6,58.2],[9.62,6.6,61.6]],.12,10)
 // 食卓の胴。縁は薄く、下は内側へすぼまる。上面と皿は投影面として別の形にする。
 const [r,h]=[table.r,table.h];b.lathe(K.paint,[.36,.355,.35],cu,cv,[[1.5,F],[1.52,.12],[1.72,.44],[2.12,.6],[r-.03,h-.055],[r,h-.045],[r,h-.004]],64);b.lathe(K.paint,tone.black,cu,cv,[[1.58,F],[1.56,F+.004],[1.4,F+.005]],48)
 // 北壁の点検扉、吊り引戸、黒い縦の取っ手、その上の誘導灯
 for(const [y0,y1,u0,u1] of [[F,2.1,5.38,5.392],[F,2.1,6.24,6.25],[2.09,2.1,5.38,6.25]])b.face(K.paint,tone.black,[[u0,y0,67.695],[u1,y0,67.695],[u1,y1,67.695],[u0,y1,67.695]]);b.rod(K.metal,[.6,.6,.6],[5.47,1.0,67.7],[5.47,1.0,67.62],.022,.022,8,true);b.rod(K.metal,[.6,.6,.6],[5.47,1.09,67.7],[5.47,1.09,67.64],.018,.018,8,true);b.rod(K.metal,[.4,.4,.4],[5.5,2.03,67.67],[5.98,2.03,67.67],.012,.012,5)
 b.box(K.wall,[.094,.097,.106],[6.76,67.56,8.22,67.63],.03,2.42,{bottom:true});b.box(K.metal,[.1,.103,.11],[6.7,67.5,9.98,67.69],2.42,2.54,{bottom:true});b.pipe(K.paint,tone.black,[[8.08,.86,67.56],[8.08,.86,67.5],[8.08,1.56,67.5],[8.08,1.56,67.56]],.016,6);b.box(K.paint,tone.black,[9.88,67.5,9.94,67.7],F,2.42)
 if(R('非常口')){b.box(K.paint,tone.black,[8.62,67.56,9.02,67.68],2.7,2.92,{bottom:true});b.sheet(R('非常口'),[8.64,67.555],[9.0,67.555],2.715,2.905,{glow:1.15})}
 // 退館口：茶色の化粧板、下がり壁の文字、足元の誘導ブロック
 const tan=[.5,.395,.29];for(const u of [8.165,9.875])b.face(K.paint,tan,[[u,F,67.7],[u,F,68.17],[u,2.32,68.17],[u,2.32,67.7]]);b.face(K.paint,mul(tan,1.05),[[8.16,2.32,67.7],[9.88,2.32,67.7],[9.88,2.32,68.17],[8.16,2.32,68.17]],null,[0,-1,0]);for(const [u,s] of [[8.17,1],[9.87,-1]])b.face(K.paint,mul(tan,.55),[[u+s*.003,F,67.93],[u+s*.003,F,67.94],[u+s*.003,2.32,67.94],[u+s*.003,2.32,67.93]])
 for(const u of [8.6,9.44])b.face(K.glow,[1.5,1.36,1.1],disc(u,67.9,.045,14).map(q=>[q[0],2.317,q[1]]));b.box(K.paint,tone.black,[8.16,68.06,9.88,68.14],2.0,2.32,{bottom:true});if(R('Welcome'))b.sheet(R('Welcome'),[8.42,68.055],[9.62,68.055],2.06,2.26,{tint:[1.6,1.6,1.6]})
 b.cap(K.paint,[.3,.29,.28],[[8.16,67.7],[9.88,67.7],[9.88,69.47],[8.16,69.47]],F-.002);for(let i=0;i<6;i++){const u=8.4+i*.21;b.cap(K.paint,[.68,.47,.05],[[u,67.78],[u+.2,67.78],[u+.2,68.08],[u,68.08]],F+.002);for(let j=0;j<5;j++)for(let k=0;k<5;k++)b.cap(K.paint,[.76,.54,.08],disc(u+.02+j*.04,67.81+k*.06,.012,6),F+.006)}
 // 東壁の金色の窪みと「ごちそうさま」の札
 const [v0,v1,y0,y1]=[66.13,66.47,.97,1.4];b.face(K.paint,tone.black,[[10.05,.92,v1+.03],[10.05,.92,v0-.03],[10.05,1.45,v0-.03],[10.05,1.45,v1+.03]]);b.box(K.paint,[.05,.05,.055],[10.0,v0-.035,10.06,v0],.93,1.44);b.box(K.paint,[.05,.05,.055],[10.0,v1,10.06,v1+.035],.93,1.44);for(const [a,e] of [[.93,.97],[1.4,1.44]])b.box(K.paint,[.05,.05,.055],[10.0,v0,10.06,v1],a,e,{bottom:true})
 const gold=[.95,.62,.12];b.face(K.glow,mul(gold,.62),[[10.045,y0,v1],[10.045,y0,v0],[10.045,y1,v0],[10.045,y1,v1]]);b.face(K.glow,mul(gold,1.35),[[10.045,y0+.08,v1-.05],[10.045,y0+.08,v0+.05],[10.045,y0+.3,v0+.09],[10.045,y0+.3,v1-.09]]);b.face(K.glow,gold,[[10.0,y0+.002,v1],[10.0,y0+.002,v0],[10.045,y0+.02,v0],[10.045,y0+.02,v1]])
 if(R('ごちそうさま'))b.print(R('ごちそうさま'),[[10.02,y0+.03,66.355],[10.02,y0+.03,66.235],[10.034,y0+.2,66.235],[10.034,y0+.2,66.355]],{glow:1.12})
 // 「お米のキャラメル」を載せた黒い台車2台
 wagons.forEach(([a,c,d,e],i)=>{const m=i?0:1,y=[.16,.48,.8];for(const u of [a+.02,d-.02])for(const v of [c+.02,e-.02]){b.rod(K.paint,tone.black,[u,.07,v],[u,.92,v],.011,.011,6);b.rod(K.paint,[.03,.03,.032],[u-.012,.04,v],[u+.012,.04,v],.035,.035,10,true)}
  for(const h of y){b.box(K.paint,[.025,.025,.028],[a,c,d,e],h,h+.012,{bottom:true});for(const [p,q] of [[[a+.01,c+.01],[d-.01,c+.01]],[[d-.01,c+.01],[d-.01,e-.01]],[[d-.01,e-.01],[a+.01,e-.01]],[[a+.01,e-.01],[a+.01,c+.01]]])b.rod(K.paint,tone.black,[p[0],h+.07,p[1]],[q[0],h+.07,q[1]],.006,.006,5)}
  for(let k=0;k<9;k++)b.block(K.paint,[[.72,.66,.52],[.78,.2,.14],[.84,.82,.76]][k%3],a+.09+(d-a-.18)*((k*5)%9)/8,c+.09+(e-c-.18)*((k*2)%9)/8,.4*k,.055,.035,y[k%2]+.012,y[k%2]+.03)
  // 白い板は来場者側
  if(m){b.box(K.paint,[.8,.8,.79],[a-.02,c+.01,a-.005,e-.01],.52,.88);if(R('お米のキャラメル'))b.sheet(R('お米のキャラメル'),[a-.022,e-.03],[a-.022,c+.03],.54,.86)}else{b.box(K.paint,[.8,.8,.79],[a+.01,c-.02,d-.01,c-.005],.52,.88);if(R('お米のキャラメル'))b.sheet(R('お米のキャラメル'),[a+.03,c-.022],[d-.03,c-.022],.54,.86)}
  for(const [s,o] of [[.28,-.02],[.74,.02]]){const p=m?[a+.12+o,c+(e-c)*s]:[a+(d-a)*s,c+.12+o],w=.075,q=m?[[p[0],.93,p[1]+w],[p[0],.93,p[1]-w],[p[0]+.05,1.12,p[1]-w],[p[0]+.05,1.12,p[1]+w]]:[[p[0]-w,.93,p[1]],[p[0]+w,.93,p[1]],[p[0]+w,1.12,p[1]+.05],[p[0]-w,1.12,p[1]+.05]];if(R('配布の札'))b.print(R('配布の札'),q);else b.face(K.paint,[.8,.8,.79],q);b.rod(K.paint,tone.black,[p[0]+(m?.01:0),.87,p[1]+(m?0:.01)],[p[0]+(m?.01:0),.94,p[1]+(m?0:.01)],.012,.012,6)}
 })
 // 入口の金属扉。開いた2枚は室内側の左右に寄る。
 for(const u of [1.655,3.545]){b.box(K.metal,[.4,.385,.35],[u-.022,56.14,u+.022,57.02],.03,2.26,{bottom:true});for(const s of [-1,1])b.pipe(K.metal,[.66,.65,.62],[[u+s*.022,.9,56.92],[u+s*.07,.9,56.92],[u+s*.07,1.72,56.92],[u+s*.022,1.72,56.92]],.014,6)}
 b.box(K.metal,[.3,.3,.29],[1.7,56.0,3.5,56.12],2.26,2.3,{bottom:true})
}
// 床を照らす小さな円。公式映像で見える位置だけを置く。
export const floorSpots=[[1.9,61],[1.9,64.6],[3.9,66.6],[6.8,67.0],[3.7,59.1],[7.2,59.3],[9.4,61.7]]

// 食卓の上面と21枚の皿。真上からの投影なので、同じ平面座標で一続きに塗る。
export function tableSurface(){
 const p=[],n=[],x=[],I=[],[cu,cv]=table.c,add=(q,m,e)=>{p.push(...q);n.push(...m);x.push(...e)}
 // uv は食卓中心からの距離(m)、法線は面の傾き
 const lathe=(c,v,profile,seg)=>{const s=p.length/3;profile.forEach(([r,y],i)=>{const a=profile[Math.max(0,i-1)],e=profile[Math.min(profile.length-1,i+1)],dr=e[0]-a[0],dy=e[1]-a[1],l=Math.hypot(dr,dy)||1;for(let j=0;j<=seg;j++){const t=j*2*pi/seg,o=[c+r*Math.cos(t),v+r*Math.sin(t)];add([o[0],y,o[1]],[dy/l*Math.cos(t),Math.abs(dr/l),dy/l*Math.sin(t)],[o[0]-cu,o[1]-cv])}});const w=seg+1;for(let i=1;i<profile.length;i++)for(let j=1;j<w;j++){const a=s+(i-1)*w+j-1;I.push(a,a+1,a+w+1,a,a+w+1,a+w)}}
 lathe(cu,cv,[[table.r,table.h-.004],[table.r-.008,table.h],[1.2,table.h],[.001,table.h]],96)
 for(let i=0;i<table.plates;i++){const a=i*2*pi/table.plates-pi/2,q=table.plate,y=table.h;lathe(cu+table.ring*Math.cos(a),cv+table.ring*Math.sin(a),[[q,y],[q+.002,y+.026],[q-.006,y+.032],[q*.74,y+.022],[q*.68,y+.016],[.001,y+.016]],36)}
 return {p,n,x,I}
}
export function tableMaterial(light,uniforms){
 return new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,uniforms:{...light.uniforms,...uniforms},fragmentShader:varying+air+`
 uniform sampler2D prints;
 uniform float phase,captureFloor,house;
 uniform vec4 words0,words1,words2,words3,earth,dish;
 float g1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float g2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(g1(i),g1(i+vec2(1.,0.)),f.x),mix(g1(i+vec2(0.,1.)),g1(i+vec2(1.,1.)),f.x),f.y);}
 float g3(vec2 p){return g2(p)*.52+g2(p*2.1+7.)*.27+g2(p*4.3+3.)*.14+g2(p*8.9)*.07;}
 vec4 tile(vec4 r,vec2 q){if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec4(0.);return texture2D(prints,mix(r.xy,r.zw,q));}
 // 文字は外周の来場者へ向けて円状に n 回繰り返す
 vec4 around(vec4 r,vec2 p,float n,float radius,vec2 size,float turn){
  float a=atan(p.y,p.x)+turn,k=6.2831853/n,c=(floor(a/k)+.5)*k,d=a-c,l=length(p);
  vec2 q=vec2(l*sin(d),radius-l*cos(d));
  return tile(r,vec2(.5+q.x/size.x,.5+q.y/size.y));
 }
 float window(float a,float b,float c,float d){return smoothstep(a,b,phase)*(1.-smoothstep(c,d,phase));}
 void main(){
  if(P.y<captureFloor)discard;
  vec2 p=U;float l=length(p),edge=smoothstep(${(table.r).toFixed(2)},${(table.r-.03).toFixed(2)},l);
  float a=atan(p.y,p.x),k=6.2831853/${table.plates}.;
  float id=floor((a+1.5707963)/k+.5),t=id*k-1.5707963;
  vec2 o=p-${table.ring.toFixed(2)}*vec2(cos(t),sin(t));
  float d=length(o),plate=1.-smoothstep(${(table.plate-.003).toFixed(3)},${(table.plate+.003).toFixed(3)},d);
  float lean=.8+.2*normalize(toolNormal).y;
  // 皿の縁の段差と、卓上へ落ちる短い影
  float rim=smoothstep(.006,.0,abs(d-.118))*.12,shadow=1.-.42*(1.-smoothstep(${(table.plate).toFixed(3)},${(table.plate+.05).toFixed(3)},length(o+normalize(p+.0001)*.018)))*(1.-plate);
  vec3 c=vec3(0.);
  float white=window(-.01,.0,8.,10.)+window(70.,73.,99.,100.);
  c+=vec3(.86,.87,.86)*white*(.62+.38*smoothstep(2.6,.4,l))*(.96+.06*g2(p*3.+time*.05));
  // 皿の上の食材と問い
  float m=window(9.,11.,20.,22.);
  if(m>0.){
   vec3 e=vec3(.012,.009,.008);
   float w=floor(mod(id+21.,7.));
   vec2 q=mat2(-sin(t),cos(t),cos(t),sin(t))*o;q=vec2(q.x,-q.y);
   vec4 f=tile(vec4(dish.x+(dish.z-dish.x)*w/7.,dish.y,dish.x+(dish.z-dish.x)*(w+1.)/7.,dish.w),q/.24+.5);
   vec3 y=vec3(.56,.55,.54)*(.8+.3*smoothstep(.17,.05,d));y=mix(y,f.rgb,f.a);
   e=mix(e,y,plate);
   e+=vec3(.9)*around(words0,p,10.,1.28,vec2(.74,.2),0.).a;
   c+=e*m;
  }
  // 卓の中央いっぱいに広がる果実の断面
  m=window(21.,23.,28.,30.);
  if(m>0.){
   float r=l/1.32,s=.5+.5*cos(a*6.+.35*sin(a*2.));
   vec3 e=mix(vec3(1.25,.16,.03),vec3(1.35,.62,.08),smoothstep(.2,.9,s)*smoothstep(1.,.35,r));
   e=mix(e,vec3(1.45,1.25,.72),smoothstep(.24,.05,r)+.6*smoothstep(.93,1.,s)*smoothstep(.95,.2,r));
   e*=.75+.5*g3(p*9.);
   e=mix(e,vec3(.75,.03,.03),smoothstep(.93,.985,r));
   c+=m*mix(vec3(.05,.045,.06),e,1.-smoothstep(1.,1.012,r));
  }
  // 皿を縁取る橙の光と言葉
  float halo=window(29.,31.,51.,53.);
  if(halo>0.){
   float u=abs(d-.172),glow=exp(-u*u*5200.)*1.6+exp(-max(0.,d-.17)*13.)*.62*(1.-plate)+plate*.13*exp(-(.17-d)*16.);
   vec3 e=vec3(1.35,.62,.1)*glow+vec3(1.4,1.25,.9)*exp(-u*u*30000.);
   e+=vec3(1.3,.9,.12)*smoothstep(${(table.r-.34).toFixed(2)},${(table.r).toFixed(2)},l)*window(40.,42.,51.,53.)*.9;
   e+=vec3(.9)*around(words1,p,10.,1.3,vec2(.74,.46),0.).a*window(30.,32.,39.,41.);
   c+=e*halo;
  }
  // 小片と中央の地球
  m=window(39.,42.,51.,54.);
  if(m>0.){
   vec2 q=p*7.+vec2(time*.02,0.),i=floor(q),f=fract(q)-.5;float h=g1(i+2.);
   vec2 s=(vec2(g1(i+5.),g1(i+9.))-.5)*.7;float z=mix(.03,.16,pow(h,7.)),angle=h*6.3+time*.05*(h-.5);
   vec2 w=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*(f-s);
   float chip=step(max(abs(w.x),abs(w.y)*1.3),z)*step(.42,h);
   vec3 tint=h>.9?vec3(.9,.16,.14):h>.8?vec3(.95,.72,.2):h>.7?vec3(.35,.7,.35):vec3(.9,.9,.86);
   c+=tint*chip*(.35+.65*g1(i+floor(time*1.5)))*m;
   float r=l/mix(.55,1.28,smoothstep(40.,50.,phase));
   if(r<1.08){
    vec2 e=p/mix(.55,1.28,smoothstep(40.,50.,phase));float b=sqrt(max(0.,1.-dot(e,e)));
    vec2 y=e/(1.+b)*2.1+vec2(time*.006,0.);
    float land=smoothstep(.54,.6,g3(y*2.4+11.)),fog=smoothstep(.47,.78,g3(y*4.6+3.+.4*g3(y*3.)));
    vec3 v=mix(vec3(.03,.16,.62),vec3(.2,.32,.2),land*.7);v=mix(v,vec3(1.1,1.15,1.2),fog);
    c=mix(c,v*(.35+.95*b),(1.-smoothstep(.985,1.,r))*m);c+=vec3(.05,.2,.9)*exp(-abs(r-1.)*26.)*m*.9;
   }
  }
  // 日本列島の見える地球が卓全体を覆う
  m=window(52.,55.,62.,64.);
  if(m>0.){
   vec2 q=p/5.2+.5;vec4 e=tile(earth,q);
   vec2 y=p*.95+vec2(time*.012,0.);float fog=smoothstep(.5,.86,g3(y*1.7+.6*g3(y*2.6+time*.01)));
   c+=m*mix(e.rgb*1.35,vec3(1.02,1.05,1.1),fog*.82);
  }
  // 館名の環
  m=window(63.,65.,70.,72.);
  if(m>0.){vec4 e=around(words3,p,8.,1.2,vec2(.62,.115),0.);c+=(vec3(.02,.021,.02)+e.rgb*e.a*1.25)*m;}
  c*=shadow*lean*(1.+rim);
  c+=vec3(.05,.051,.05)*house;
  c*=edge;
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
}
