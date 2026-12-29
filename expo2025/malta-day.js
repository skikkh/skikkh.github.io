// 078 P37　昼の曲面LEDと手前の水面へ、xybFRSzM3X0 11.63～30.20秒の光と粗い幾何の推移を投影。
// 元映像は含めない。夜は別資料 VlpaKlahIzc の門。水盤の反射も同じ関数を通す。
import {relief} from './mdina-light.js'
export const dayRelief=relief.replace('vec3 gateMd(', 'vec3 nightGateMd(')+`
uniform float maltaSec;
vec3 clayMd(vec2 q,float aa){
 float y=(q.y-.95)*4.04;
 vec2 tile=vec2(q.x*1.21+seedMd(vec2(floor(y),0.)),y);
 vec2 s=abs(fract(tile)-.5);
 float block=seedMd(floor(tile))-.5;
 float joint=seamMd(.5-s.y,.035,aa*4.)+seamMd(.5-s.x,.009,aa*1.21);
 float grain=grainMd(q*15.)-.5;
 float surface=.94+block*.22*(1.-smoothstep(.03,.2,aa))-.18*joint+grain*.16*(1.-smoothstep(.01,.09,aa));
 return vec3(.84,.33,.184)*surface;
}
// 昼の左端 s004_018,020。四葉・星花・円花・菱・唐草・八尖の十字。
// 側壁は別の配列。糸のような細部は画素幅で地色へ戻す。
float maltaInk(vec2 cell,float style,float w){
 vec2 a=abs(cell);
 float x=max(a.x,a.y),y=min(a.x,a.y),r=length(a);
 float d=x+y,petal=length(vec2(x-.238,y));
 float ink;
 if(style<.5){
   float edge=min(petal,r-.02);
   ink=.83*maskMd(.212-edge,0.,w)+.10*seamMd(edge-.23,.013,w);
   ink-=.62*seamMd(edge-.161,.018,w)+.53*seamMd(r-.082,.024,w);
 }else if(style<1.5){
   float star=min(x+2.*y,1.92*x-.90*y);
   ink=.46*maskMd(.467-star,0.,w)+.53*maskMd(.192-min(x+.6*y,1.37*x-.48*y),0.,w);
   ink+=.48*maskMd(d,.73,w);
 }else if(style<2.5){
   float lobes=min(length(vec2(x-.323,y)),length(a-.23));
   ink=.88*seamMd(lobes-.138,.026,w)+.78*seamMd(r-.163,.03,w);
   ink+=.54*maskMd(.12-r,0.,w)+.62*seamMd(length(a-.39)-.085,.021,w);
 }else if(style<3.5){
   ink=seamMd(d-.46,.055,w)+.88*seamMd(d-.74,.027,w);
   ink+=.89*seamMd(min(petal+.038,r)-.13,.032,w)+.67*maskMd(.082-r,0.,w);
 }else if(style<4.5){
   float scroll=min(length(vec2(x-.313,y-.111)),length(vec2(x-.189,y-.161)));
   ink=.94*seamMd(scroll-.095,.023,w)+.75*seamMd(r-.09,.022,w);
   ink+=.78*seamMd(length(a-.453)-.187,.033,w)+.74*maskMd(.046-scroll,0.,w);
 }else{
   ink=.91*maskMd(.28-x,0.,w)*maskMd(.56*x-y,0.,w)*maskMd(.153+.74*y-x,0.,w);
   ink+=.85*seamMd(r-.355,.025,w)+.54*maskMd(r,.38,w);
   ink+=.37*seamMd(d-.746,.044,w);
 }
 return mix(sat(ink),.42,smoothstep(.027,.115,w));
}
vec3 mosaicMd(vec2 q,float aa){
 vec2 t=vec2(q.x+8.32,6.418-q.y)/.956;
 float i=mod(floor(t.x),6.),j=mod(floor(t.y),3.);
 float style=j<.5?(i<3.?2.-i:(i<5.?i+1.:3.)):
             j<1.5?mod(i+3.,6.):(i<2.?i+4.:i<4.?i:i-4.);
 float ink=maltaInk(fract(t)-.5,style,aa*1.05);
 return mix(vec3(.68,.487,.49),vec3(.096,.036,.067),ink);
}
vec3 seaMd(vec2 q,float aa){
 // 昼の海。左の島影はs004_030とs660_043の外形を弧長へ戻した範囲。雲の配置や動きは補わない。
 float sky=smoothstep(2.18-aa,2.18+aa,q.y);
 float ridge=smoothstep(-5.47,-4.95,q.x)*.17+.41*smoothstep(-4.98,-4.63,q.x);
 ridge+=.051*smoothstep(-3.74,-3.33,q.x)-.052*smoothstep(-4.57,-4.01,q.x);
 ridge*=1.-.74*smoothstep(-3.06,-2.88,q.x)-.26*smoothstep(-2.88,-2.56,q.x);
 float island37=slabMd(q.y,2.18,2.18+ridge,aa)*smoothstep(0.,aa,ridge);
 vec3 lightSky=mix(vec3(.738,.694,.783),vec3(.341,.625,.831),smoothstep(1.95,6.418,q.y));
 float veil=grainMd(q*vec2(.54,1.9))-.5;
 float ripple=grainMd(q*vec2(1.81,12.))-.5;
 vec3 sea37=vec3(.171,.234,.346)*(1.+.91*ripple*(1.-smoothstep(.012,.086,aa)));
 return mix(mix(sea37,lightSky+.132*veil,sky),vec3(.085,.067,.114),island37);
}
// 花模様には館名が載らず、石壁と海、夜の門では表示。切替中だけ同じ重みで混ぜる。
float maltaTitle(float evening){
 float cloth=smoothstep(11.63,16.27,maltaSec)*(1.-smoothstep(27.77,30.20,maltaSec));
 return 1.-cloth*(1.-evening);
}
vec3 gateMd(vec2 q,float aa){
 float evening=max(night,smoothstep(.21,.81,after));
 if(evening>.999)return nightGateMd(q,aa);
 // 遷移の途中は標本間を補間。時間は入口寄りで初めて見えた昼から測り、記録の終端を保持。
 float mosaic=smoothstep(11.63,16.27,maltaSec);
 float sea=smoothstep(27.77,30.20,maltaSec);
 vec3 day;
 if(mosaic<.001)day=clayMd(q,aa);
 else if(sea>.999)day=seaMd(q,aa);
 else{
   day=mosaicMd(q,aa);
   if(mosaic<.999)day=mix(clayMd(q,aa),day,mosaic);
   if(sea>0.)day=mix(day,seaMd(q,aa),sea);
 }
 if(evening>.0)day=mix(day,nightGateMd(q,aa),evening);
 return day;
}`
const recorded=new WeakMap()
export function maltaDay(mesh,light){
 const {time,night,after}=light.uniforms
 if(!recorded.has(light))recorded.set(light,{start:null,value:-1})
 const state=recorded.get(light)
 mesh.material.uniforms.maltaSec=state
 mesh.onBeforeRender=(_renderer,_scene,camera)=>{
   const {x,y,z}=camera.position
   if(night.value>=.999||after.value>=.81)return
   if(state.start===null){
     if((x-37.26)**2+(z-171.69)**2+(y-3)**2>38*38)return
     state.start=time.value
   }
   state.value=11.63+Math.min(18.57,Math.max(0,time.value-state.start))
 }
}
