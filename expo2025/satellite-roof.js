// サテライトスタジオ東の屋根。半径10.05mの円盤、鋼の縁、45度に渡した梁と根太、合板の野地、銀色に塗った天井と袖壁。
// 竣工写真003・006から撮影位置を逆算し、天井約4.0m、縁3.93〜4.27m、梁の間隔1.82m、根太0.455mを得た（読取り誤差は約5cm）。
// 建材は設計者の発表による（屋根: 合板9mm＋構造用合板12mm千鳥張り・シート防水、袖壁: 窯業系サイディング・銀色塗装）。
import * as T from './lib/three.module.min.js'
import {timber,woodMaterial,printWood,noise,mix,rgb} from './satellite-timber.js'
import {pillars,holes} from './satellite-pillars.js'
const TAU=Math.PI*2,R2=Math.SQRT1_2,CEIL=4,RIM=9.06,EDGE=9.98,BEAM=.21,JOIST=.06,DECK=CEIL+BEAM+JOIST
const inside=(p,u,v)=>{let yes=false;for(let a=p.at(-1),i=0;i<p.length;i++){const b=p[i];if((a[1]>v)!==(b[1]>v)&&u<a[0]+(v-a[1])*(b[0]-a[0])/(b[1]-a[1]))yes=!yes;a=b}return yes}
// 木組みが見える範囲。室と銀色の天井の上は隠れる
const bare=rooms=>(u,v)=>{const r=Math.hypot(u,v);return r<EDGE&&!inside(rooms,u,v)&&!(u>.72&&v<-.77&&r<RIM)}
function runs(f,a,b,step=.04){const o=[];let from=null;for(let t=a;t<=b+1e-6;t+=step){const ok=f(t);if(ok&&from===null)from=t;if((!ok||t+step>b)&&from!==null){o.push([from,t]);from=null}}return o}
const clip=(p,q)=>{for(let k=0;k<q.length;k++){const a=q[k],b=q[(k+1)%q.length],s=(x,y)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]),o=[];p.forEach((c,i)=>{const d=p[(i+1)%p.length],x=s(...c),y=s(...d);if(x>=0)o.push(c);if(x*y<0){const t=x/(x-y);o.push([mix(c[0],d[0],t),mix(c[1],d[1],t)])}});p=o;if(p.length<3)return []}return p}
function eaves(B,rooms){
 const open=bare(rooms),at=(n,t)=>[(n+t)*R2,(t-n)*R2],hue=k=>rgb(0xffffff,.9+.13*noise(k))
 // 梁。(1,1)方向へ延びる。端は黒い金物で鋼の縁に留まる
 for(let k=-5;k<=5;k++){const n=k*1.82;for(const [a,b]of runs(t=>open(...at(n,t)),-10,10)){if(b-a<.12)continue
  const far=Math.sqrt(100-(Math.abs(n)+.07)**2),A=Math.max(-far,Math.hypot(n,a-.1)>EDGE?a:a-.12),Q=Math.min(far,Math.hypot(n,b+.1)>EDGE?b:b+.12);if(Q-A<.12)continue;B.block(at(n,(A+Q)/2),Math.PI/4,Q-A,.12,CEIL,CEIL+BEAM-.002,{tex:'beam',end:'ends',hue:hue(k*7+a),endHue:rgb(0xe6b48c),seed:k*3+a+40,bevel:.005})
  for(const [e,s]of [[A,1],[Q,-1]])if(Math.hypot(n,e)>EDGE-.2)B.block(at(n,e+s*.055),Math.PI/4,.11,.13,CEIL+.055,CEIL+BEAM-.02,{tex:'dull',end:'dull',hue:rgb(0x858b95),seed:k,bevel:.002})}}
 // 根太。梁の上に直交して載る
 for(let m=-21;m<=21;m++){const t=m*.455;for(const [a,b]of runs(n=>open(...at(n,t)),-10,10)){if(b-a<.1)continue
  const w=.0225,c=hue(m*5+a),y=CEIL+BEAM,Y=y+JOIST,p=(n,s,h)=>{const q=at(n,t+s);return [q[0],h,q[1]]},len=b-a,parts=Math.max(1,Math.ceil(len/1.6))
  for(let i=0;i<parts;i++){const x=mix(a,b,i/parts),X=mix(a,b,(i+1)/parts),z=[noise(m+i),noise(m*3+i)];B.face([p(x,-w,y),p(X,-w,y),p(X,w,y),p(x,w,y)],[0,-1,0],'beam',c.map(v=>v*.97),{at:z});for(const s of [-1,1])B.face([p(x,s*w,y),p(X,s*w,y),p(X,s*w,Y),p(x,s*w,Y)],[s*R2,0,s*R2],'beam',c,{at:z})}}}
 // 野地。1.82×0.91mの合板を半枚ずつずらす
 const round=Array.from({length:72},(_,i)=>[EDGE*Math.cos(i/72*TAU),EDGE*Math.sin(i/72*TAU)])
 for(let j=-12;j<12;j++)for(let i=-7;i<7;i++){const n=j*.91,t=i*1.82+(j&1?.91:0),q=[[n,t],[n+.91,t],[n+.91,t+1.82],[n,t+1.82]];let seen=false;for(let a=0;a<=4&&!seen;a++)for(let b=0;b<=6;b++)if(open(...at(n+.91*a/4,t+1.82*b/6))){seen=true;break}
  if(!seen)continue;let p=clip(q.map(([a,b])=>at(a,b)),round);if(p.length<3)continue
  const flip=noise(i*5+j*11)>.5;B.plate(p.map(([u,v])=>[u,DECK,v]),[0,-1,0],'ply',p.map(([u,v])=>{const a=((u-v)*R2-n)/.91,b=((u+v)*R2-t)/1.82;return flip?[1-b,1-a]:[b,a]}),rgb(0xffffff,.88+.2*noise(i*3+j*7)))}
 // 天井の縁を曲げ合板で立ち上げる
 const a0=Math.atan2(-9.01,.74),a1=Math.atan2(-.79,9.03),N=48;for(let i=0;i<N;i++){const g=mix(a0,a1,i/N),h=mix(a0,a1,(i+1)/N),p=(a,y)=>[RIM*Math.cos(a),y,RIM*Math.sin(a)],m=[Math.cos((g+h)/2),0,Math.sin((g+h)/2)],k=Math.floor(i/6);B.face([p(g,CEIL-.006),p(h,CEIL-.006),p(h,CEIL+BEAM),p(g,CEIL+BEAM)],m,'ply',rgb(k%2?0xd7a184:0xcf977a),{at:[noise(k+3),noise(k+9)],fit:[.12,.4]})}
}
// 金物と塗装の面。種類を uv.x に持たせる（0 塗装、1 銀色の塗装、2 柱まわりの孔、3 防水シート）
function sheetMetal([X,Z,dx,dz]){
 const pos=[],nor=[],uv=[],col=[],world=(u,y,v)=>[X+dx*u-dz*v,y,Z+dz*u+dx*v]
 function tri(p,n,hue,kind){for(const [i,q]of p.entries()){const m=Array.isArray(n[0])?n[i]:n;pos.push(...world(...q));nor.push(dx*m[0]-dz*m[2],m[1],dz*m[0]+dx*m[2]);uv.push(kind,0);col.push(...hue)}}
 const quad=(a,b,c,d,n,hue,kind=0)=>{const m=Array.isArray(n[0]);tri([a,b,c],m?[n[0],n[1],n[2]]:n,hue,kind);tri([a,c,d],m?[n[0],n[2],n[3]]:n,hue,kind)}
 return {tri,quad,mesh(name,mat){const g=new T.BufferGeometry();for(const [k,a,n]of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));const m=new T.Mesh(g,mat);m.name=name;return m}}
}
// 縁の継ぎ目。竣工写真006の二か所（方位301度と329度）の間隔で一周を13分割する
const seams=Array.from({length:13},(_,i)=>(301.25+i*360/13)/360*TAU)
function shell(B){
 const web=rgb(0xa3a4a5),lip=rgb(0x8b8c8e),roll=rgb(0xb9bab9),dark=rgb(0x3c3d40),N=156
 // 断面: 下の折返し、溝形鋼の面、影になる隙間、防水シートの巻込み
 const line=[[EDGE,3.945,0,-1,lip],[9.975,3.93,0,-1,lip],[10.04,3.93,.3,-1,lip],[10.045,3.94,1,-.2,web],[10.045,4.21,1,0,web],[10.0,4.215,.4,.9,dark],[10.0,4.232,1,-.2,dark],[10.075,4.24,.4,-1,roll],[10.09,4.262,1,-.1,roll],[10.088,4.31,1,.3,roll],[10.07,4.334,.5,.9,roll],[10.02,4.342,0,1,roll],[9.93,4.325,0,1,roll]]
 for(let i=0;i<N;i++){const g=i/N*TAU,h=(i+1)/N*TAU,p=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)]
  for(let k=0;k+1<line.length;k++){const [r,y,x,z,c]=line[k],[s,Y,x1,z1]=line[k+1],m=(a,q,w)=>{const l=Math.hypot(q,w);return [q/l*Math.cos(a),w/l,q/l*Math.sin(a)]},c2=line[k+1][4];const sharp=c!==c2,n1=sharp?[x1,z1]:[x,z]
   B.quad(p(g,r,y),p(h,r,y),p(h,s,Y),p(g,s,Y),[m(g,...n1),m(h,...n1),m(h,x1,z1),m(g,x1,z1)],c2,k>6?3:0)}
  // 溝形鋼の内側。軒裏から見上げると見える
  B.quad(p(h,EDGE,3.945),p(g,EDGE,3.945),p(g,EDGE,DECK),p(h,EDGE,DECK),[-Math.cos((g+h)/2),0,-Math.sin((g+h)/2)],rgb(0x8e9092))
  // 屋上の防水シート
  B.tri([[0,4.325,0],p(h,9.93,4.325),p(g,9.93,4.325)],[0,1,0],rgb(0xb4b3ae),3)}
 // シートの重ね目。鳥瞰写真に見える一本と、直交する細い継ぎ目
 for(const [a,d,w,k]of [[.62,0,.05,.9],[.62+Math.PI/2,1.9,.022,.95],[.62+Math.PI/2,-3.9,.022,.95]]){const c=Math.cos(a),s=Math.sin(a),L=Math.sqrt(98-d*d),p=(l,o)=>[c*l-s*(d+o),4.3275,s*l+c*(d+o)];B.quad(p(-L,-w),p(L,-w),p(L,w),p(-L,w),[0,1,0],rgb(0xb4b3ae,k),3)}
 // 継ぎ目と丸頭のボルト
 for(const g of seams){const f=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)],n=[Math.cos(g),0,Math.sin(g)],o=.0004;B.quad(f(g-o,10.047,3.935),f(g+o,10.047,3.935),f(g+o,10.047,4.208),f(g-o,10.047,4.208),n,dark)
  for(const s of [-1,1])for(const y of [4,4.075,4.15]){const a=g+s*.0052,c=f(a,10.047,y),e=[-Math.sin(g),0,Math.cos(g)],K=8,q=(i,r,d)=>[c[0]+e[0]*r*Math.cos(i/K*TAU)+n[0]*d,c[1]+r*Math.sin(i/K*TAU),c[2]+e[2]*r*Math.cos(i/K*TAU)+n[2]*d];for(let i=0;i<K;i++){const m=[e[0]*Math.cos((i+.5)/K*TAU),Math.sin((i+.5)/K*TAU),e[2]*Math.cos((i+.5)/K*TAU)];B.quad(q(i,.013,0),q(i+1,.013,0),q(i+1,.009,.007),q(i,.009,.007),m.map((x,j)=>x*.8+n[j]*.6),lip);B.tri([q(i,.009,.007),q(i+1,.009,.007),[c[0]+n[0]*.009,c[1],c[2]+n[2]*.009]],n,rgb(0xb7b8b9))}}}
 // 銀色の天井。柱の孔をあける
 const silver=rgb(0xb9babb),a0=Math.atan2(-9.01,.719),a1=Math.atan2(-.768,9.03),M=64,outer=[[.719,-.768]];for(let i=0;i<=M;i++){const g=mix(a1,a0,i/M);outer.push([RIM*Math.cos(g),RIM*Math.sin(g)])}
 const ring=([u,v,r],n=28)=>Array.from({length:n},(_,i)=>[u+r*Math.cos(i/n*TAU),v+r*Math.sin(i/n*TAU)]),cut=holes.map(h=>ring(h)),all=[outer,...cut].flat(),P=a=>a.map(q=>new T.Vector2(...q))
 for(const t of T.ShapeUtils.triangulateShape(P(outer),cut.map(P)))B.tri(t.map(i=>[all[i][0],CEIL,all[i][1]]),[0,-1,0],silver,1)
 // 孔の縁と、夜に灯る奥
 for(const [k,[u,v,r]]of holes.entries()){const p=(i,q,y)=>[u+q*Math.cos(i/28*TAU),y,v+q*Math.sin(i/28*TAU)];for(let i=0;i<28;i++){const n=[Math.cos((i+.5)/28*TAU),0,Math.sin((i+.5)/28*TAU)];B.quad(p(i,r+.004,CEIL-.022),p(i+1,r+.004,CEIL-.022),p(i+1,r+.004,CEIL),p(i,r+.004,CEIL),n,rgb(0x2a2826));B.quad(p(i,r-.004,CEIL-.022),p(i+1,r-.004,CEIL-.022),p(i+1,r-.004,CEIL+.05),p(i,r-.004,CEIL+.05),n.map(x=>-x),rgb(0x36302a),2);B.quad(p(i,r-.004,CEIL-.022),p(i+1,r-.004,CEIL-.022),p(i+1,r+.004,CEIL-.022),p(i,r+.004,CEIL-.022),[0,-1,0],rgb(0x2a2826))
   B.tri([p(i,r,CEIL+.05),p(i+1,r,CEIL+.05),[u,CEIL+.05,v]],[0,-1,0],rgb(0x2a231c),2)}}
 // 小さな埋込灯
 {const [u,v]=[4.1,-1.95],p=(i,q)=>[u+q*Math.cos(i/14*TAU),CEIL-.003,v+q*Math.sin(i/14*TAU)];for(let i=0;i<14;i++)B.tri([p(i,.05),p(i+1,.05),[u,CEIL-.003,v]],[0,-1,0],rgb(0x2c2c2e),2)}
 // 袖壁二面。下端に細いコンクリートの立上り
 const e=.0;for(const [p,n]of [[(s,y,d=0)=>[.719+d,y,s],[1,0,0]],[(s,y,d=0)=>[s,y,-.768-d],[0,0,-1]]]){const [l,r]=n[0]?[-9.01,-.768]:[.719,9.03];B.quad(p(l,.1,.012),p(r,.1,.012),p(r,CEIL+e,.012),p(l,CEIL+e,.012),n,silver,1);B.quad(p(l,.1,.012),p(r,.1,.012),p(r,.1,.004),p(l,.1,.004),[0,-1,0],dark);B.quad(p(l,0,.004),p(r,0,.004),p(r,.1,.004),p(l,.1,.004),n,rgb(0xb0b0ad))
  // 天井との見切りの細い隙間
  B.quad(p(l,CEIL-.006,.0135),p(r,CEIL-.006,.0135),p(r,CEIL,.0135),p(l,CEIL,.0135),n,rgb(0x6d6f71))}
}
// 銀色の塗装。柱・床・外の明るさを縦にぼかして映す。幹の位置は柱頭の実測値
const trunks=[[3.48,-8.5,.17],[2.99,-5.77,.14],[3.31,-5.44,.128],[1.54,-5.12,.28],[6.32,-6.36,.29],[5.52,-3.27,.18],[7.87,-3.14,.18],[4.42,-2.41,.11,1.72]]
const f=x=>Number(x).toFixed(5)
function silverMaterial(light,H){
 const mat=light.material(9,null,[1,1,1],true)
 if(!mat.fragmentShader)return mat
 const list=trunks.map(([u,v,r,h=9])=>`{vec2 m=vec2(${f(u)},${f(v)})-loc;float s=dot(m,go),o=abs(m.x*go.y-m.y*go.x),soft=.035+.085*max(s,0.);
    float seen=(1.-smoothstep(${f(r)}-soft*.55,${f(r)}+soft*1.35,o))*smoothstep(.0,.12,s)*(1.-smoothstep(floorAt-.35,floorAt+.35,s))*exp(-s*.09)${h<9?`*step(P.y+dir.y/run*s,${f(h)})`:''};
    trunk=max(trunk,seen);float d=max(0.,length(m)-${f(r)});${h<9?'':'lamp+=.62/(1.+95.*d*d)+.12/(1.+2.4*d*d);warm+=seen*.5/(1.+.8*s);'}}`).join('\n    ')
 mat.fragmentShader=mat.fragmentShader.replace('metal*(kind==10?1.56:.87)','metal*(U.x<.5?.32:0.)').replace('  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
  if(U.x>.5&&U.x<1.5){
    vec2 q=P.xz-vec2(${f(H[0])},${f(H[1])});
    vec2 loc=vec2(dot(q,vec2(${f(H[2])},${f(H[3])})),dot(q,vec2(${f(-H[3])},${f(H[2])})));
    vec3 ray=reflect(-view,n);
    vec3 dir=vec3(dot(ray.xz,vec2(${f(H[2])},${f(H[3])})),ray.y,dot(ray.xz,vec2(${f(-H[3])},${f(H[2])})));
    float run=length(dir.xz)+1e-4;vec2 go=dir.xz/run;
    float b=dot(loc,go),leave=-b+sqrt(max(0.,b*b-dot(loc,loc)+98.));
    float floorAt=dir.y<-.012?P.y/-dir.y*run:70.;
    float roofAt=dir.y>.012?(4.-P.y)/dir.y*run:70.;
    float wallAt=70.;
    if(go.x<-.001)wallAt=min(wallAt,max(.02,(loc.x-.73)/-go.x));
    if(go.y>.001)wallAt=min(wallAt,max(.02,(-.78-loc.y)/go.y));
    float deep=smoothstep(.5,9.,10.-length(loc));
    vec3 ground=mix(vec3(.60,.61,.62),vec3(.47,.43,.38),smoothstep(.40,.62,texture2D(grain,(loc+go*floorAt)*vec2(.021,.029)+.37).r)*.75);
    vec3 outside=mix(vec3(.80,.82,.83),vec3(.93,.96,1.),smoothstep(-.22,.12,dir.y));
    vec3 seenEnv=mix(ground,outside,smoothstep(-1.6,1.6,min(floorAt,roofAt)-leave));
    seenEnv=mix(seenEnv,vec3(.55,.56,.57),1.-smoothstep(-.5,.5,wallAt-min(leave,floorAt)));
    seenEnv=mix(seenEnv,vec3(.46,.47,.48),(1.-smoothstep(-.6,.6,roofAt-min(leave,wallAt)))*step(.012,dir.y));
    float trunk=0.,lamp=0.,warm=0.;
    ${list}
    seenEnv=mix(seenEnv,vec3(.20,.165,.135),trunk*.82);
    // ローラーの塗りむらと、板の継ぎ目
    float coatTone=.965+.05*texture2D(grain,vec2(loc.x+loc.y,P.y)*vec2(.21,.9)).r+.03*texture2D(grain,vec2(loc.x-loc.y,P.y)*.05).g;
    float shine=mix(.62,.8,pow(1.-abs(dot(view,n)),2.));
    vec3 day=seenEnv*(1.-.30*deep*step(n.y,-.5))*coatTone*mix(vec3(1.02,1.03,1.05),vec3(1.12,.86,.66),dusk*.75);
    result=mix(result,mix(result*.42,day,shine),(1.-after)*(1.-power));
    vec3 glow=vec3(1.,.561,.216)*power;
    float gap=4.-P.y;
    result+=glow*(lamp*.72/(1.+1.9*gap*gap)+warm*.34+.055*(1.-deep))*(1.-trunk*.45)*coatTone;
  }else if(U.x>1.5&&U.x<2.5)result+=vec3(2.41,1.31,.47)*power;
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);`)
 return mat
}
export function satelliteRoof(H,light,rooms){
 const B=timber(H);pillars(B);const count=B.count();eaves(B,rooms)
 const mat=woodMaterial(light,new T.Texture(),.012,`  {
  vec2 q=P.xz-vec2(${f(H[0])},${f(H[1])});
  vec2 loc=vec2(dot(q,vec2(${f(H[2])},${f(H[3])})),dot(q,vec2(${f(-H[3])},${f(H[2])})));
  // 軒下で受ける床と銀色の壁からの照り返し。夜は天井の孔から落ちる灯
  float roofed=1.-smoothstep(9.2,10.3,length(loc)),bay=smoothstep(.6,1.4,loc.x)*smoothstep(.6,1.4,-loc.y)*roofed;
  result+=base*(vec3(.17,.165,.15)*roofed+vec3(.16,.165,.17)*bay)*(1.-after)*(1.-power)*(1.-vis*.6);
  result+=base*vec3(1.25,.76,.36)*power*bay*(.2+2.1*exp(-3.2*max(0.,4.-P.y)))*step(P.y,3.985);
  }`)
 const wood=B.mesh('サテライトスタジオ東・困った木の柱と軒裏',mat);printWood([wood])
 const S=sheetMetal(H);shell(S)
 const metal=S.mesh('サテライトスタジオ東・屋根の縁と銀色の天井',silverMaterial(light,H))
 return {wood,metal,count}
}
export {CEIL,DECK}
