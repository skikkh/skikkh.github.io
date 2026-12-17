// E06 入口側と西側の外装。gX1Ikgll3Zg 1.73～102.05秒。冒頭と末尾で重なる区間は二回分を平均。
// 各行は現地動画の秒を60秒で折り返した時刻、色比、明部の85百分位。照度ではない。
import * as T from './lib/three.module.min.js'
const keys=[
 0,24,66,255,184,
 1.73,29,85,255,163,
 2.51,58,124,255,151,
 3.2,117,196,255,109,
 3.94,149,251,196,96,
 4.75,136,255,135,119,
 5.5,131,255,100,135,
 7.03,126,255,95,152,
 10.85,131,255,98,132,
 12.36,163,255,104,133,
 13.09,189,255,108,135,
 13.87,215,255,109,129,
 14.63,241,255,108,112,
 15.38,255,209,94,139,
 16.18,255,169,79,166,
 17.68,255,172,86,170,
 21.45,255,141,81,164,
 22.19,255,128,78,162,
 22.99,255,116,78,170,
 23.76,255,101,73,174,
 24.53,255,82,68,176,
 25.28,255,70,67,176,
 28.3,255,60,70,170,
 35.19,255,51,64,179,
 40.48,255,55,72,178,
 41.27,255,58,78,171,
 42,255,60,82,174,
 42.75,255,62,92,177,
 43.53,255,63,111,181,
 44.31,255,66,136,184,
 45.08,255,71,171,184,
 45.79,255,77,211,180,
 46.56,255,78,230,178,
 47.33,255,77,230,183,
 49.6,255,84,240,182,
 51.13,226,85,255,185,
 51.87,180,72,255,215,
 52.62,137,68,255,210,
 53.41,97,65,255,210,
 54.15,63,56,255,217,
 54.94,30,49,255,211,
 56.42,13,47,255,207,
 59.49,28,57,255,218,
 60,24,66,255,184
]
export function nomoCues(low){
 const rgb=new T.Vector3()
 const table=[]
 for(let i=0;i<keys.length;i+=5){
   const gain=Math.pow(keys[i+4]/171,1.55)
   const channel=j=>Math.pow(keys[i+j]/255,2.4)*gain
   table.push([keys[i],new T.Vector3(channel(1),channel(2),channel(3))])
 }
 let last=NaN
 function sample(seconds){
   if(seconds===last)return rgb
   last=seconds
   const t=((seconds%60)+60)%60
   let i=1
   while(i<table.length-1&&table[i][0]<t)i++
   const [a,A]=table[i-1],[b,B]=table[i]
   return rgb.lerpVectors(A,B,(t-a)/(b-a))
 }
 // 既設のID98だけを差替え。入口の壁から西側の折り返しまで。屋上・背面は元のまま。
 const cue='vec3 blossom=mix(vec3(.324,.64,1.),vec3(1.,.113,.375),.5+.5*sin(.074*u+time*.3));'
 const old='c+=incandescent*paper*peak((y-2.)*.84)*.58;'
 const tint=`
   float observed=max(1.-smoothstep(491.5,493.3,p.x),1.-smoothstep(-7.,-2.,p.z));
   observed*=1.-smoothstep(28.,31.,p.z);
   observed*=1.-smoothstep(.78,.97,n.y);
   blossom=mix(blossom,nomoRGB,observed);`
 function apply(meshes){
   for(const mesh of meshes){
     if(mesh.userData.group!==46)continue
     const v=mesh.geometry.attributes.venue
     if(!v?.array?.includes(98))continue
     const m=mesh.material,src=m.fragmentShader
     if(!src?.includes(cue)||!src.includes(old)||m.uniforms.nomoRGB)continue
     const clock=m.uniforms.time
     m.uniforms.nomoRGB={get value(){return sample(clock.value)}}
     m.fragmentShader=src.replace('vec3 facadeLight(', 'uniform vec3 nomoRGB;\nvec3 facadeLight(')
       .replace(cue,cue+tint).replace(old,'c+=mix(incandescent,blossom,observed)*paper*peak((y-2.)*.84)*.58;')
   }
 }
 apply(low)
 return apply
}
