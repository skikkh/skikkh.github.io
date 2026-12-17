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
 return vec3(.82,.56,.42)*surface;
}
vec3 mosaicMd(vec2 q,float aa){
 // 3列のひとまとまり。18.48、20.92、25.57秒の画像の縦周期と現地の表示高さ5.465mから。
 vec2 t=vec2(q.x+8.32,6.418-q.y)/.956;
 vec2 d=abs(fract(t)-.5);
 float side=d.x+d.y,cell=mod(floor(t.x)+floor(t.y),3.);
 float r=cell<.5?side:cell<1.5?length(d-vec2(.12,.12)):max(d.x,d.y);
 float ink=seamMd(r-.33,.054,aa*1.4)+seamMd(r-.21,.044,aa*1.4);
 float slash=seamMd(abs(d.y-d.x)-.04,.039,aa*1.4);
 float value=(.295-.068*ink+.031*slash+.029*cos(side*18.));
 value=mix(value,.277,smoothstep(.015,.056,aa));
 return vec3(1.34,1.245,1.391)*max(.061,value+.057);
}
vec3 seaMd(vec2 q,float aa){
 float sky=smoothstep(1.94-aa,1.94+aa,q.y);
 vec3 lightSky=mix(vec3(.738,.694,.783),vec3(.341,.625,.831),smoothstep(1.95,6.418,q.y));
 float veil=grainMd(q*vec2(.54,1.9))-.5;
 float ripple=grainMd(q*vec2(1.81,12.))-.5;
 return mix(vec3(.251,.388,.541)*(1.+.78*ripple*(1.-smoothstep(.012,.086,aa))),lightSky+.132*veil,sky);
}
vec3 gateMd(vec2 q,float aa){
 float evening=max(night,smoothstep(.21,.81,after));
 if(evening>.999||maltaSec<0.)return nightGateMd(q,aa);
 // 遷移の途中は標本間を補間。時間は入口寄りで初めて見えた昼から測り、記録の終端を保持。
 float mosaic=smoothstep(11.63,16.27,maltaSec);
 float sea=smoothstep(27.77,30.20,maltaSec);
 vec3 day=sea>.999?seaMd(q,aa):mosaicMd(q,aa);
 if(mosaic<.999)day=mix(clayMd(q,aa),day,mosaic);
 if(sea>0.&&sea<.999)day=mix(day,seaMd(q,aa),sea);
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
   if(night.value||after.value>=.81)return
   if(state.start===null){
     if((x-37.26)**2+(z-171.69)**2+(y-3)**2>38*38)return
     state.start=time.value
   }
   state.value=11.63+Math.min(18.57,Math.max(0,time.value-state.start))
 }
}
