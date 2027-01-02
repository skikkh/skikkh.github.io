// 車の材質(塗装・ガラス・めっき・灯り)。面の種類 kin は 車/形の道具.js の先頭の説明と同じ。9 つや消しの塗装(コンテナ) 10 台車の塗装
import { 箱の台 } from './isle-shape.js';
export const 頂 = `attribute float aK;attribute vec4 iS;varying vec3 vN,vW,vL,vC,vP;varying float vK,vU,vD;varying vec2 vB;
#include <fog_pars_vertex>
void main(){vec3 p=position;vK=aK;vL=position;vC=color;vP=vec3(1.);vU=iS.x;vB=vec2(iS.y,iS.w);
#ifdef USE_INSTANCING_COLOR
vP=instanceColor;
#endif
if(aK>4.5&&aK<5.5){p.y=mix(${箱の台.床.toFixed(3)},p.y,iS.z<.01?0.:iS.z<.6?.895:1.);p.x=${((箱の台.x0 + 箱の台.x1) / 2).toFixed(3)}+(p.x-${((箱の台.x0 + 箱の台.x1) / 2).toFixed(3)})*max(iS.z,.01);vL.x=p.x;}
mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
vN=mat3(m)*normal;vec4 w=m*vec4(p,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;vD=-mvPosition.z;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
export const 塗り = `uniform vec3 uSun,uSunC,uSky,uGnd,uLamp,uCave;uniform float uNight,uGlow;varying vec3 vN,vW,vL,vC,vP;varying float vK,vU,vD;varying vec2 vB;
#include <common>
#include <fog_pars_fragment>
//HOOK
// 映り込みの景色: 上は空(地平線ほど明るい)、地平線に沿って建物や木の暗い帯、下は路面
vec3 utsuri(vec3 R,float u){float h=R.y;vec3 s=uSky*mix(1.25,.72,sqrt(clamp(h,0.,1.))),g=uGnd*mix(.55,.95,clamp(-h*1.6,0.,1.));float m=.035+.03*sin(atan(R.z,R.x)*5.+1.)*sin(atan(R.z,R.x)*3.);vec3 c=mix(mix(g,uGnd*.22+uSky*.05,smoothstep(-.10,-.01,h)),s,smoothstep(m,m+.05,h));return c*u/PI+(uCave*vU*.12+uLamp*uNight*u*.05)*step(0.,h);}
void main(){
if(vB.y<.999){vec2 q=floor(gl_FragCoord.xy);float h=fract(52.9829189*fract(.06711056*q.x+.00583715*q.y));if(h>=vB.y)discard;}
vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vW),R=reflect(-V,N);float k=vK,u=1.-vU;vec3 a=vC;
float dF=pow(1.-max(dot(N,V),0.),5.);vec3 env=utsuri(R,u),L=vec3(0.);
if(k>.5&&k<1.5||k>8.5&&k<9.5)a*=vP;
if(k>9.5&&k<10.5){float h=fract(vP.r*17.31+vP.b*5.7);a*=h<.38?vec3(.30,.032,.018):h<.62?vec3(.035,.075,.17):h<.8?vec3(.13,.135,.14):vec3(.03,.10,.07);}
if(k>4.5&&k<5.1){a*=vP;float f=vL.x/.28,w=fwidth(f),t=abs(fract(f)-.5)*2.;a*=mix(1.,.78+.34*smoothstep(.25,.75,t),clamp(1.4-w*1.8,0.,1.)*step(abs(N.y),.6));}
if(k>10.5)k=7.;if(k>6.5&&k<7.5){float f=vL.x/.61,w=max(fwidth(f),1e-4);a*=1.-.16*clamp(1.2-w*3.,0.,1.)*(1.-smoothstep(0.,.035+w,abs(fract(f)-.5)));}
vec3 E=(uSunC*max(dot(N,uSun),0.)+mix(uGnd,uSky,N.y*.5+.5))*u+uLamp*uNight*u*(.45+.55*max(N.y,0.))+uCave*vU*(.55+.45*N.y);
vec3 o=a*E/PI;float s=max(dot(R,uSun),0.);
if(k>.5&&k<1.5){float F=.045+.6*dF;o=o*(1.-F)+env*F*1.25+uSunC*u*(pow(s,700.)*2.2+pow(s,40.)*.02);}
else if(k>1.5&&k<2.5){float F=.13+.8*dF;o=o*.6+env*F+uSunC*u*pow(s,900.)*2.5;}
else if(k>2.5&&k<3.5){float on=max(vU,smoothstep(.12,.5,uNight));vec2 q=fract(vL.zy*38.)-.5;o=mix(o*(.55+.5*step(.12,abs(q.x)))+env*(.25+.6*dF)+uSunC*u*pow(s,300.),vec3(1.,.97,.9)*uGlow,on);}
else if(k>3.5&&k<4.5){float on=max(vU,smoothstep(.12,.5,uNight));o=o*(.8+.35*sin(vL.y*260.)*sin(vL.z*260.)*clamp(1.-vD*.12,0.,1.));o+=vec3(1.,.035,.02)*uGlow*(on*.35+vB.x*.95)+env*(.05+.5*dF);}
else if(k>5.5&&k<6.5){o+=vec3(1.,.42,.04)*uGlow*.4*max(vU,smoothstep(.12,.5,uNight))+env*(.05+.5*dF);}
else if(k>6.5&&k<7.5){o=o*.8+env*a*.35;}
else if(k>7.5&&k<8.5){o=o*.22+env*a*(1.05+.5*dF)+uSunC*u*a*(pow(s,260.)*2.+pow(s,24.)*.05);}
else if(k>8.5)o=o*.96+env*(.02+.22*dF)+uSunC*u*pow(s,22.)*.012;
gl_FragColor=vec4(o,1.);
`;
export const 仕上 = { three: '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n', 表示: `vec3 g=gl_FragColor.rgb;g=clamp((g*(2.51*g+.03))/(g*(2.43*g+.59)+.14),0.,1.);gl_FragColor.rgb=mix(g*12.92,1.055*pow(max(g,1e-5),vec3(1./2.4))-.055,step(.0031308,g));\n#include <fog_fragment>\n` };
export const 光の値 = THREE => ({ uSun: { value: new THREE.Vector3(.4, .8, .3).normalize() }, uSunC: { value: new THREE.Color(3, 2.9, 2.7) }, uSky: { value: new THREE.Color(1.6, 2, 2.6) }, uGnd: { value: new THREE.Color(.5, .5, .5) }, uLamp: { value: new THREE.Color(.62, .5, .36) }, uCave: { value: new THREE.Color(2.4, 1.5, .62) }, uNight: { value: 0 }, uGlow: { value: 1 } });
// U: 光の値() の返り値。出力: 'three' か '表示'。足: かすみ { glsl, 式, uniforms }
export const 車の材 = (THREE, U, 出力 = 'three', 足) => new THREE.ShaderMaterial({ name: '走る車', vertexColors: true, fog: !足, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), U, 足?.uniforms || {}), vertexShader: 頂, fragmentShader: 塗り.replace('//HOOK', 足?.glsl || '') + 仕上[出力] + (足?.式 || '') + '}' });
export const 形を渡す = (THREE, g) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(g.pos, 3)); b.setAttribute('normal', new THREE.BufferAttribute(g.nor, 3)); b.setAttribute('color', new THREE.BufferAttribute(g.col, 3)); b.setAttribute('aK', new THREE.BufferAttribute(g.kin, 1)); b.setIndex(new THREE.BufferAttribute(g.idx, 1)); return b; };
