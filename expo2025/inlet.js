// BLUE OCEAN DOME　計測方眼上での橋・水際・球面の中心線
import * as T from './lib/three.module.min.js'
const axis=Math.hypot(.95687,.29049)
const c=-.29049/axis,s=-.95687/axis
export function worldOcean(x,y,z){return new T.Vector3(-274.279+c*x+s*z,y,-252.177-s*x+c*z)}
export function oceanCoords(x,z){
  const dx=x+274.279,dz=z+252.177
  return [c*dx-s*dz,s*dx+c*dz]
}
// 手前の水際を左から右へたどる。橋で分かれる3枚の水面。
export const westPontoon=[[-25.23,-5.87],[-21.202,-18.187],[-15.342,-20.988],[-6.035,-24.274],[2.672,-27.626],[9.518,-30.061],[25.814,-23.073],[25.814,-5.715],[18.363,-2.784],[-16.91,-2.94]]
export const eastPontoon=[[32.973,-3.416],[32.973,-20.021],[40.719,-16.637],[45.207,-15.218],[45.119,-9.293],[44.415,-3.856],[42.577,2.771],[35.449,1.616]]
export const exitPontoon=[[-35.59,-5.731],[-33.38,-10.933],[-29.718,-13.483],[-26.76,-15.283],[-30.336,-5.711]]
export const baselines=[westPontoon,eastPontoon,exitPontoon]
export const profiles=[
  {x:29.31,z:-.58,r:9.5,h:7.652,a:.0,w:3.827,top:4.047,lip:10.904,bamboo:true},
  {x:.842,z:-.67,r:21.,h:15.05,a:0},
  {x:-27.658,z:-.781,r:9.5,h:8.578,a:.3497,w:3.539,top:3.946,lip:10.509,paper:true}
].map(o=>{
  const radius=(o.r*o.r+o.h*o.h)/2/o.h
  return {...o,radius,y:o.h-radius}
})
// 外周の水中灯。器具の色とその反射、上向きの照射を同じ時間軸にする。
export const seaColour=`
float seaCycle(float along){
  float beat=mod(time*.033333,1.);
  float wave=.5+.5*sin(along*.74-time*1.081+.544*sin(along*.41+time));
  float shoal=.5+.5*cos(1.772*along-.183*time);
  float crest=smoothstep(.001,.336,beat)*(1.-smoothstep(.564,.923,beat));
  return clamp(crest+.126*(wave+shoal-1.),0.,1.);
}
vec3 cobaltBeam(float along){
  float blue=seaCycle(along);
  float crest=.5+.5*cos(time*.949+along*.731);
  vec3 amber=mix(vec3(1.,.742,.435),vec3(.833,.929,1.),.3+.29*crest);
  vec3 azure=mix(vec3(.013,.135,1.11),vec3(.006,.443,1.325),crest);
  return mix(amber,azure,blue);
}
`
