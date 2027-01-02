// レイガーデン（57-0）の外側の抜け。劇場の上段の灰色の壁、張り出した低い屋根、下がり壁の木の板を足し、
// 屋上の作り直しで残った空の写り込みの面を、白い縁と灰色の板へ塗り直す。
// 根拠: リング上の実写 731-0・731-4（昼）と 807-1・807-2（日の出）、地上の 671-0・671-1（夕方）、大阪市の2025年の空中写真。
// 高さと位置は ray-garden-way.js の測量の折れ線と、元の外形（壁 v=14.15、屋根 v=14.0〜19.9）から。
// 柱形の間隔5.1mは 731-0 と 807-2 の見え方からの概数。板の1枚ずつの幅と長さは、実写の範囲（幅0.2〜0.5m、長さ0.8〜2.7m）に入る推定。
const west=x=>12.806+(x+13.58)*.074
// 離れた形の縁の線と、その形の本体。草の束は ext-common-s-ledge.js が並べる。
export const ledgeSeats={lines:[],shell:null}
export function rayShell({quad,beam,grass,y,mobile}){
 let state=9157
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)>>>8)/16777216
 const white=0xe9e8e4,panel=0xb4b8bd,rib=0xa9adb2,seam=0x7d838a,deck=0xaeaba5
 // 上段の壁。左の端から折れ点まで、上は草の屋根の縁の下、下は白い帯。
 const L=-40.55,R=-13.35,v=14.32,foot=9.82
 const cuts=[];for(let u=R;u>L+1;u-=5.1)cuts.push(u);cuts.push(L)
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i],b=cuts[i-1],A=west(a)-.5,B=west(b)-.5
  quad([a,foot,v],[b,foot,v],[b,B,v],[a,A,v],panel,2)
  beam([b-.17,foot,v+.05],[b-.17,west(b-.17)-.52,v+.05],.34,.16,rib,2)
  if(b-a>3){const m=(a+b)/2,M=west(m)-.52;beam([m,foot,v+.004],[m,M,v+.004],.014,.012,seam,0)}
 }
 quad([L,foot,v],[L,west(L)-.5,v],[L,11.0,9.7],[L,foot,9.7],panel,2)
 // 奥の高い屋根との段差。上から天井の木の裏が見えていた。
 const upper=u=>13.04+(u+49.65)*.0225
 quad([-39,west(-39)-.1,9.6],[R,west(R)-.1,9.6],[R,upper(R),9.6],[-39,upper(-39),9.6],0xa39c90,2)
 quad([R,12.7,9.6],[-4.7,12.7,9.6],[-4.7,upper(-4.7),9.6],[R,upper(R),9.6],white,2)
 quad([-39,upper(-39),9.6],[-4.7,upper(-4.7),9.6],[-4.7,upper(-4.7),5.2],[-39,upper(-39),5.2],0xcdc6ba,5)
 // 折れ点より右。上の斜路の下に続く壁。右の端はガラスへ変わる。
 for(let i=0;i<3;i++){
  const a=-13.42+i*4.15,b=a+4.15,top=u=>Math.min(y(4,u)-.45,y(5,u)-.54)
  quad([a,8.32,14.13],[b,8.32,14.13],[b,top(b),14.13],[a,top(a),14.13],panel,2)
  beam([b-.17,8.32,14.18],[b-.17,top(b)-.02,14.18],.34,.16,rib,2)
 }
 // 壁の足元の白い帯と、その前へ下がる低い屋根。空中写真では床と同じ淡い茶で、草は先端の細い帯だけ。
 const front=18.92,low=u=>8.62+(u+38.4)*.006,l=-40.6,r=-13.3
 quad([l,9.24,14.62],[r,9.24,14.62],[r,9.86,14.62],[l,9.86,14.62],white,2)
 quad([l,9.86,14.62],[r,9.86,14.62],[r,9.86,14.3],[l,9.86,14.3],white,2)
 for(let i=0;i<4;i++){
  const a=l+(r-l)*i/4,b=l+(r-l)*(i+1)/4
  quad([a,low(a),front],[b,low(b),front],[b,9.25,14.6],[a,9.25,14.6],deck,5)
  quad([a,low(a)-.2,front+.02],[b,low(b)-.2,front+.02],[b,low(b)+.02,front+.02],[a,low(a)+.02,front+.02],white,2)
 }
 quad([l,8.42,14.6],[l,9.25,14.6],[l,low(l),front],[l,8.42,front],white,2)
 quad([r,8.42,14.6],[r,9.25,14.6],[r,low(r),front],[r,8.42,front],white,2)
 for(let i=0,n=mobile?90:400;i<n;i++){
  const u=l+.5+(r-l-.8)*(i+rand())/n
  grass(u,front-.1-rand()*.42,low(u)-.01,.32+.38*rand(),rand()<.4)
 }
 // 張り出した屋根の先端の草を足して、実写の茂り方へ。
 for(let i=0,n=mobile?70:380;i<n;i++){const u=-40.6+27*(i+rand())/n;grass(u,14.6-rand()*.5,west(u)+.02,.34+.4*rand(),rand()<.4)}
 // 軒から下がる木の板。昼の731-0でも夕方の671-1でも、薄茶が主で、生成りと灰色が混じる。
 const wood=[0xc9ad84,0xd2ba95,0xbf9f73,0xdac8aa,0xc4a57b,0xb8b4ab,0xcdb28a,0x85827d]
 function boards(n,a,b,at,most,clear,step){
  let u=a
  while(u<b){
   const w=.2+.3*rand(),wave=.5+.3*Math.sin(u*.83+n)+.2*Math.sin(u*2.1+1.3)
   const top=y(n,u)-.475,len=Math.min(top-clear(u),most*(.34+.5*wave+.22*rand()))
   const z=at+(rand()-.5)*.36
   if(len>.45&&rand()>.10)beam([u,top-len,z],[u,top,z],w,.028,wood[Math.floor(rand()*wood.length)],2,true)
   u+=w+step*(.25+rand())
  }
 }
 boards(1,-35.4,3.6,23.72,2.7,()=>3.1,.12)
 boards(3,-10.9,24,19.28,2.1,u=>y(1,u)+.35,.34)
 // 軒の下の木の天井は、上から見える裏側を暗くする（実写ではすき間の奥は影）。
 quad([-37.2,4.13,18.6],[-.4,4.13,18.6],[-.4,4.13,22.5],[-37.2,4.13,22.5],0x34363a)
}
// 劇場の天井が、低くなる西の屋根より上へ出ないようにする。端の2点の間は直線。
export function ceilingLimit(u,v,h){
 if(v<9.6)return h
 const at=x=>Math.min(h,west(x)-.66)
 // 折れ点より右では、歩く床の下に納める。
 const a=at(-37.27),b=v>14?Math.min(at(-4.8),8.2-(v-14.3)*.03):at(-4.8);return a+(b-a)*(u+37.27)/32.47
}
export const rayShellGLSL=/* glsl */`
// 元の外形に残る空中写真の面。屋根は生成りの金属板、壁は灰色の板。遠くの形でも同じ。
vec3 shell57(vec3 P,vec3 n,vec3 old,float dist){
  vec2 q=P.xz-vec2(286.008,253.556);
  vec2 k=vec2(dot(q,vec2(-.88448605,.46656664)),dot(q,vec2(-.46656664,-.88448605)));
  k.y-=.06235*k.x;
  if(abs(k.x)>56.5||k.y<-30.5||k.y>27.9||P.y<.08)return old;
  float w=clamp(dist*.0014,.002,.4);
  if(n.y>.7){
    if(P.y<5.6)return vec3(.42,.405,.375);
    // 海側の低い屋根だけは白い折板（空中写真と 807-2 の両方で、隣の生成りより青白い）。山の間隔0.6mは推定。
    if(k.y<-9.6&&P.y>9.&&P.y<10.4){
      float t=abs(fract(k.y/.6)-.5)*2.;
      return mix(vec3(.654,.66,.640),vec3(.907,.89,.842),mix(smoothstep(.30,.55,t),.62,smoothstep(.12,.5,w)));
    }
    float rib=1.-smoothstep(.016,.03+w,abs(fract(k.x/.45)-.5)*.45);
    return vec3(.700,.655,.605)*(1.-.12*rib*min(1.,.05/w));
  }
  if(n.y<-.7)return vec3(.60,.545,.475);
  bool along=abs(dot(n.xz,vec2(-.88448605,.46656664)))<.7;
  float u=along?k.x:k.y;
  float joint=1.-smoothstep(.006,.012+w,abs(fract(u/2.55)-.5)*2.55);
  float cross57=1.-smoothstep(.006,.012+w,abs(fract(P.y/3.05+.18)-.5)*3.05);
  vec3 c=P.y>11.6?vec3(.86,.865,.87):vec3(.685,.70,.715);
  return c*(1.-.20*max(joint,cross57)*min(1.,.02/w))*(1.-.10*exp(-3.*P.y));
}
`
// 離れて見る形にも、上段の壁、白い帯、低い屋根、草の縁を足す。座標は rayDistant の [長手, 短手, 高さ]。
export function rayShellFar(quad,y){
 const wall=0xb4b8bd,white=0xe4e4df,deck=0xaeaba5,green=0x8b9c55
 for(let i=0;i<5;i++){
  const a=-40.55+i*5.44,b=a+5.44
  quad([a,14.32,9.82],[b,14.32,9.82],[b,14.32,west(b)-.5],[a,14.32,west(a)-.5],wall)
 }
 quad([-13.1,14.13,9.1],[-.95,14.13,9.1],[-.95,14.13,y(4,-.95)-.5],[-13.1,14.13,y(4,-13.1)-.5],wall)
 quad([-40.6,14.62,9.24],[-13.3,14.62,9.24],[-13.3,14.62,9.86],[-40.6,14.62,9.86],white)
 quad([-40.6,18.92,8.62],[-13.3,18.92,8.77],[-13.3,14.6,9.25],[-40.6,14.6,9.25],deck)
 ledgeSeats.lines.length=0
 const turf=(a,b,v,h)=>{ledgeSeats.lines.push([a,b,v,h]);for(let i=0,n=Math.ceil((b-a)/6);i<n;i++){const u=a+(b-a)*i/n,U=a+(b-a)*(i+1)/n;quad([u,v,h(u)],[U,v,h(U)],[U,v,h(U)+.16],[u,v,h(u)+.16],green)}}
 turf(-40.4,-13.6,14.45,west);turf(-40.3,-13.6,18.7,u=>8.62+(u+38.4)*.006)
 turf(-36,24.2,24.6,u=>y(1,u));turf(-34,-13.3,19.73,u=>y(2,u));turf(.5,46,19.6,u=>y(3,u));turf(-11.4,24.3,14.48,u=>y(5,u));turf(26.5,51,14.48,u=>y(5,u))
}
