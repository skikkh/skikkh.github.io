// 440～452秒に見える真珠の左奥からの次室。協会55秒、BeWunder 2/3 と LAVA 0012。
// 部屋の内法は外殻と視野からの概形。展示境界は通行側でも共有。
import {turn,parts27} from './kuwait-parts.js'
const shade=[.2,.18,.17,1],cloth=[.988,.96,.94,2],dark=[.029,.03,.048,3],brass=[.75,.45,.22,4]
export function sand27(meshes,light,base){
 const {box,grid,beam,ball,face,finish}=parts27(meshes,light,base)
 box(shade,-7.07,.018,-14.5,12.54,.038,12.15)
 box(dark,-7.07,5.83,-14.5,12.54,.14,12.15)
 box(shade,-13.27,2.89,-14.56,.12,5.86,12.19)
 box(shade,-.9,2.88,-13.14,.14,5.8,9.46)
 box(shade,-7.11,2.87,-20.58,12.47,5.86,.146)
 box(shade,-2.186,2.77,-8.51,2.69,5.71,.073)
 // 両側から折れ上がる半透明の襞の外形とその間の照明器具
 for(const sign of [-1,1])for(let j=0;j<24;j++){
  const z=-8.49-j*.49
  grid(cloth,12,2,(t,f)=>{
   const outer=Math.cos(t*1.55),corner=Math.sin(t*1.55)
   const peak=.37*Math.cos(j*.227+t*3)
   const a=.82+.104*Math.sin(j*.4)
   return [-7.09+sign*(.46+5.47*outer+.19*Math.cos(j*.27)),2.31+peak+2.85*corner+f*a,
    z-.55*corner-.17*Math.sin(3.9*t)-.132*Math.sin(f*Math.PI)]
  })
  if(j%3===2){
   const x=-7.06+sign*1.18
   box(dark,x,5.25,z,.16,.93,.21)
   beam(dark,[x,4.95,z],[x,4.62,z-.08],.139,8)
   ball([.8,.863,1,5],x,4.605,z-.081,.093,.023,.093,10,4)
  }
 }
 const surface=sandEdge27

 for(const [k,l,h,w]of [[0,.814,.27,.925],[.27,.925,.842,1],[.842,1,.874,.984]]){
  grid(shade,56,1,(t,f)=>surface(t*turn,l+f*(w-l),k+f*(h-k)))
 }
 const profile=(t,r)=>surface(t*turn,.994*r,.856+.033*Math.cos(t*turn*3)*Math.sin(r*10)*r*(1-r))
 grid([1,.897,.68,6],64,10,profile)
 // 後壁沿いの交易品。編み籠と縁、吊り下げ照明。
 box(shade,-8.9,.432,-19.84,6.6,.844,1.27)
 for(let i=0;i<7;i++){
  const x=-11.39+i*.844
  grid(brass,16,3,(t,h)=>[x+(.15+.091*h)*Math.sin(t*turn),.83+.166*h,-19.48+(.15+.091*h)*Math.cos(t*turn)])
  ball([.42,.25,.138,4],x,.989,-19.48,.211,.046,.21,14,5)
  for(let j=0;j<5;j++)ball(brass,x+.144*Math.cos(j*1.26),1.03,-19.48+.144*Math.sin(j*1.26),.047,.042,.054,6,4)
 }
 // 三つの環と操作盤
 box(shade,-1.87,.493,-13.31,1.99,.972,6.19)
 for(let i=0;i<3;i++){
  const z=-11.41-i*1.92
  const col=[[.14,.715,1,5],[.92,.36,.54,5],[1,.71,.23,5]][i]
  grid([1,.811,.578,5],34,1,(t,h)=>[-1.98+(.68+.036*h)*Math.cos(turn*t),.996,z+(.68+.036*h)*Math.sin(turn*t)])
  grid([...col.slice(0,3),7],34,1,(t,h)=>[-1.98+.68*h*Math.cos(turn*t),.994,z+.68*h*Math.sin(turn*t)])
  for(let k=-2;k<=2;k++)ball(brass,-2.714,.992,z+k*.19,.072,.021,.072,10,4)
 }
 // 55～71秒。左の地図展示から続く配管とバルブ。
 for(const y of [.24,.61])beam(brass,[-.88,y,-17.83],[3.72,y,-17.83],.055,8)
 for(const x of [.13,1.25,2.37]){
  beam(brass,[x,.02,-17.83],[x,.71,-17.83],.103)
  beam(brass,[x,.56,-17.86],[x,.56,-18.12],.077)
  grid(brass,16,4,(t,w)=>[x+(.163+.021*Math.cos(turn*w))*Math.sin(turn*t),.56+(.163+.021*Math.cos(turn*w))*Math.cos(turn*t),-18.12+.021*Math.sin(turn*w)])
  for(let j=0;j<3;j++)beam(brass,[x,.56,-18.12],[x+.164*Math.cos(turn*j/3),.56+.164*Math.sin(turn*j/3),-18.12],.014,4)
 }
 // 55秒の交易地図、赤い側壁の出口表示、71秒のバルブ。奥へ進むと右が配管。
 box([.038,.582,.456,5],-13.198,2.48,-18.636,.044,.209,.51)
 box(shade,-13.175,1.164,-18.636,.041,2.327,1.58)
 box(dark,-13.14,1.164,-18.636,.062,2.327,.022)
 const tile=(color,pixels)=>face(color,...pixels.map(([u,v])=>[-9.49+(u-402)*.017,2.835+(214-v)*.015,-20.494]))
 tile([.298,.145,.614,5],[[369,190],[378,182],[395,185],[405,198],[404,220],[379,220]])
 tile([.13,.229,.702,5],[[407,227],[430,191],[445,197],[470,213],[442,259],[428,232]])
 tile([.269,.083,.527,5],[[423,200],[451,169],[494,187],[527,159],[551,165],[538,191],[510,222],[469,219],[447,201]])
 tile([.644,.192,.321,5],[[348,272],[363,274],[364,292],[346,292]])
 let last
 for(const [u,v]of [[391,223],[429,247],[453,265],[476,257],[498,271],[511,244],[556,192]]){
  const a=[-9.49+(u-402)*.017,2.835+(214-v)*.015,-20.478]
  if(last)beam([.647,.356,.854,5],last,a,.008,4)
  last=a
 }
 for(const [u,v]of [[356,282],[392,228],[442,235],[514,217],[556,192]]){
  const x=-9.49+(u-402)*.017,y=2.835+(214-v)*.015
  ball([.391,.675,1,5],x,y,-20.468,.093,.09,.012,10,4)
  for(let j=0;j<3;j++)for(let i=0;i<(j===2?4:8);i++)box([.569,.503,.67,5],x+.114+i*.026,y+.057-j*.039,-20.462,.017,.015+(j%2)*.009,.011)
 }
 for(let i=0;i<7;i++){
  const x=-11.39+i*.844
  box(dark,x,4.651,-18.995,.14,.163,.121)
  beam(dark,[x,5.75,-18.995],[x,4.7,-18.995],.022,5)
  ball([1,.9,.84,5],x,4.563,-18.995,.066,.022,.066,8,4)
 }
 box([.387,.202,.163,8],2.27,2.61,-17.51,6.45,5.27,.152)
 box([.433,.181,.172,8],2.26,2.65,-20.58,6.95,5.42,.143)
 box(shade,2.41,.011,-19.13,6.86,.05,3.24)
 box(dark,2.39,5.52,-19.14,6.87,.142,3.51)
 // 転換部の先の映像壁。84～102秒に見えるヤシ・空・アーチの開口。
 box([.862,.795,.684,9],5.765,2.681,-19.35,.161,5.32,3.69)
 grid([.039,.048,.092,3],24,1,(t,f)=>[5.664,f*(1.845+.704*Math.sqrt(Math.max(0,1-(2*t-1)**2))),-20.292+t*1.409])
 grid([.839,.669,.473,5],24,1,(t,f)=>[5.633,1.845+(.706+.099*f)*Math.sin(t*3.141593),-19.585+(.706+.099*f)*Math.cos(t*3.141593)])
 for(const v of [-20.34,-18.83])box([.839,.669,.473,5],5.624,.94,v,.055,1.88,.096)
 beam(brass,[1.256,.023,-17.976],[1.256,1.119,-17.976],.153,12)
 beam(brass,[1.256,.914,-17.83],[1.256,.914,-18.327],.084,8)
 for(let j=0;j<3;j++){
  const v=-11.41-j*1.92
  for(const s of [-1,1]){
   box(dark,-2.61,1.018,v+s*.563,.117,.039,.126)
   let last
   for(let i=0;i<=8;i++){
    const t=turn*i/16,p=[-2.647,1.044+.163*Math.sin(t),v+s*(.563+.184*Math.cos(t))]
    if(last)beam(dark,last,p,.013,4)
    last=p
   }
  }
 }
 finish('砂の投影台と膜・交易品と三つの環',24,`
 vec2 a27=vec2(x+7.41,z+14.81);
 float cool27=smoothstep(-3.1,3.4,a27.x+.38*a27.y);
 vec3 wash27=mix(vec3(1.09,.33,.196),vec3(.166,.29,1.16),cool27);
 float luminance27=.33+.26*diffuse+.14*glint+.19*smoothstep(1.,4.9,y);
 rgb=col*(.58*wash27+.42*vec3(1.))*luminance27;
 if(k<1.5){
  float ground27=exp(-abs(y-.041)*2.);
  rgb+=vec3(.247,.124,.067)*exp(-.17*abs(length(a27)-1.5))+.264*wash27*ground27;
  if(z< -19.)rgb+=vec3(.16,.081,.04)*exp(-abs(y-1.34));
 }
 else if(k<2.5)rgb+=vec3(.12,.089,.074)+wash27*.16*abs(N.z);
 else if(k<3.5)rgb=col;
 else if(k<4.5)rgb+=vec3(.5,.297,.126)*(.6+.43*diffuse);
 else if(k<5.5)rgb=col*1.52;
 else if(k<6.5){
  vec2 cell27=fract(a27*1.94)-.5;
  float seed27=grain27(floor(a27*1.94));
  vec2 leaf27=cell27+.13*vec2(sin(seed27*6.),cos(seed27*6.));
  float phi27=atan(leaf27.y,leaf27.x);
  float palm27=(1.-smoothstep(.01,.09,length(leaf27)-.21*pow(abs(cos(4.*phi27)),1.2)))*step(.32,seed27);
  float grainy27=grain27(floor(a27*380.));
  rgb=mix(vec3(1.12,.724,.463),vec3(.591,.59,.964),.37+.25*sin(3.*a27.x+sin(6.*a27.y)))+.064*grainy27;
  rgb=mix(rgb,vec3(.14,.348,.514),palm27*.84);
 }else if(k<7.5){
  float r27=length(vec2(x+1.98,mod(z+16.21,1.92)-.96));
  rgb=col*(.91-.41*r27)+vec3(.257,.232,.211)*exp(-6.*r27);
 }else if(k<8.5)rgb=col*(.53+.18*y);
 else{
  rgb=mix(vec3(.284,.492,.165),mix(vec3(.952,.766,.557),vec3(.131,.569,.961),smoothstep(1.8,3.9,y)),smoothstep(.56,1.68,y));
  float leaf27=atan(y-2.685,z+18.2);
  float fan27=length(vec2(y-2.685,z+18.2))-.76*abs(sin(6.*leaf27));
  if(fan27<0.)rgb=vec3(.269,.455,.088);
  if(abs(z+18.2)<.063&&y<2.67)rgb=vec3(.478,.372,.215);
 }
 `)
}
export const sandEdge27=(t,r,h)=>[-7.41+r*2.12*Math.cos(t),h,-14.81+r*(1.069+.266*Math.cos(2*t))*Math.sin(t)+.24*Math.cos(2*t)]
