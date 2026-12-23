import {dots} from './chuo-architecture.js'
import * as T from './lib/three.module.min.js'
import {doors,posts,edge} from './chuo-trip.js'
const steel=0xb5b9bb,night=0x24272b,white=0xf6f5f1,lemon=0xffdc25
// 床の材質と光だまり。ホーム端の小判タイルと中央の大判を分け、照明の脚部での回り込みを床面に与える。
function paving(b,id,len){
 const w=2048,h=192,data=new Uint8Array(w*h*4)
 for(let i=0;i<w;i++){
   const x=(i+.5)/w*2*len-len
   const u=x+52.5,post=Math.abs(u-6*Math.round(u/6))
   const inside=Math.abs(x)<56
   for(let j=0;j<h;j++){
     const z=Math.abs(((j+.5)/h-.5)*edge*2),k=(j*w+i)*4
     const border=z>2.58
     const grain=3.2*Math.sin(53*i+31*j)+1.84*Math.sin(213*i+39*j)
     const foot=inside?Math.exp(-8*(post*post+(z-2.36)**2)):0
     const lamp=!id&&inside?Math.exp(-post*post*1.9-((z-2.36)**2)*.6):0
     const lux=1-.38*foot-.31*Math.exp((z-4.93)*4)+.09*Math.sin(.57*x+z)+.025*Math.sin(.21*x)
     const value=(id?164:border?80:188)*lux+grain+34*lamp
     data[k]=value+4;data[k+1]=value;data[k+2]=value-(border?1:6);data[k+3]=255
   }
 }
 const map=new T.DataTexture(data,w,h)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return b.material({map,roughness:id?.49:.344,metalness:.095})
}
export function platform(b,id,len){
 const {box,bar,sign}=b,tactile=dots(b)
 box(0,-.53,0,2*len,1.06,edge*2,0xffffff,paving(b,id,len))
 for(let x=-len;x<len;x+=1.2){
   box(x,.001,0,.008,.002,5.19,0x686b69)
   for(const side of [-1,1]){
     for(let j=0;j<4;j++)box(x+.3*j,.001,side*3.706,.005,.002,2.234,id?0x9b9a95:0x6a6c70)
   }
 }
 for(const side of [-1,1]){
   for(let j=0;j<3;j++)box(0,.001,side*(j+1)*.86,len*2,.002,.007,0x797976)
   for(let j=0;j<7;j++)box(0,.002,side*(2.58+.3*j),len*2,.003,.005,id?0x929390:0x777975)
   const end=57.8
   box(0,.009,side*4.14,end*2,.015,.31,lemon)
   for(let j=-2;j<=2;j++)box(0,.019,side*4.14+j*.058,end*2,.007,.027,0xffea4c)
   for(let x=-end;x<=end;x+=.304)box(x,.017,side*4.14,.005,.013,.313,0xc79e2b)
   for(const t of [-1,1]){
     box(end*t,.009,side*2.107,.306,.016,4.354,lemon)
     for(let k=-1;k<=1;k++)box((end+.071*k)*t,.019,side*2.083,.025,.01,4.14,0xffea50)
     const mid=t*(len+56.6)*.5
     const z=side*4.91
     for(const y of [.17,1.198])bar([56.6*t,y,z],[len*t,y,z],.072,steel,'金属')
     for(let x=56.6;x<len;x+=.126)bar([x*t,.17,z],[x*t,1.191,z],.029,steel,'金属')
     box(mid,.12,z,len-56.6,.204,.046,night)
     box(56.58*t,.691,z,.114,1.369,.241,0x097638)
   }
   for(const x of doors){
     for(let k=-2;k<=2;k++){
       box(x+.608*k,.023,side*4.287,.605,.008,.303,0xffffff,tactile)
       box(x+.608*k,.023,side*3.98,.605,.008,.303,0xffffff,tactile)
     }
     const z=side*3.573
     for(const t of [-1,1]){
       box(x+t*.706,.006,z,.035,.005,.68,0xa3a7a6)
       for(const k of [-1,1])box(x+k*.094,.006,z+.16*side,.214,.004,.039,0xb8babe,'',0,0,k*side*.71)
     }
     box(x,.006,z-.018*side,.043,.006,.389,0xb8babe)
     box(x,.009,side*4.55,1.28,.014,.167,0x33383b)
     for(let j=-3;j<=3;j++)box(x+j*.169,.019,side*4.55,.05,.009,.166,0xeedb85,'',0,0,.41)
   }
   for(const x of posts){
     const z=side*2.36
     bar([x,.002,z],[x,.114,z],id?.481:.468,0x727574,'金属')

   }
 }
}
export function gateRow(b,id,y){
 const {box,bar,sign}=b,x=id?5.1:62,n=id?3:8,pitch=id?1.36:1.02
 for(let j=-n;j<n;j++){
   const z=(j+.5)*pitch
   box(x,y+.456,z,1.662,.856,.31,0x70787e,'金属')
   box(x,y+.125,z,1.57,.241,.328,night)
   box(x,y+.89,z,1.689,.077,.334,0xa4a8ab,'金属')
   for(const t of [-1,1]){
     box(x+.72*t,y+.585,z,.285,.559,.325,0x464e56)
     box(x+.51*t,y+.947,z,.32,.057,.281,night)
     bar([x+.49*t,y+.968,z],[x+.49*t,y+.985,z],.191,0x2b78b3,'灯')
     box(x+.88*t,y+.69,z,.036,.189,.228,0x161e24)
     if(!id){
       box(x+t*.723,y+.665,z,.346,.308,.291,0x12191b)
       box(x+t*.806,y+.847,z,.15,.085,.294,0x20242a,'',-t*.353)
       for(const k of [-1,1])box(x,y+.485,z+.165*k,1.438,.015,.008,0x4086ff,'灯')
       box(x+t*.902,y+.495,z,.011,.019,.274,0x388dfa,'灯')
     }
     box(x+.903*t,y+.687,z,.017,.115,.032,0x58ff7a,'灯')
     for(const k of [-1,1]){
       box(x+.904*t,y+.719,z+.039*k,.017,.03,.097,0x58ff7a,'灯',0,k*.58)
       box(x+.042*t,y+.77,z+.16*k,.95,.127,.017,id?0xf4ba42:0x374950)
     }
   }
   box(x,y+.012,z,1.747,.023,.397,0x626464)
 }
 if(!id){
   for(let j=0;j<16;j++){
     const p=x-2.7+j*.344
     box(p,y+4.112,0,.337,.113,16.91,j%2?0xaeb4b9:0xbcc2cb,'金属',j%2?.06:-.06)
   }
   for(const k of [-1,1])box(x+k*2.34,y+4.039,0,.086,.021,16.787,0xfffbef,'灯')
   for(const j of [-1,1])box(x+1.97,y+3.817,j*7.975,.29,.478,.131,0x373b41,'金属')
 }else{
   for(const z of [-3.94,3.94])bar([x,y,z],[x,y+4.28,z],.597,white)
   for(let k=-3;k<=3;k++){
     box(3.66,y+2.007,k*1.278,.051,3.996,1.262,0xb1babc,'ガラス')
     box(3.61,y+1.985,k*1.278+.639,.067,3.966,.057,steel,'金属')
   }
 }
 for(const side of [-1,1]){
   const msg=id?'東改札':side>0?'C　中央線　↓':'出口　1　↑'
   sign(x+.168*side,y+2.648,0,3.87,.51,Math.PI/2*side,msg,side>0&&!id?'#16352a':'#f4cc4e',side>0&&!id?'#fff':'#231e18')
 }
 box(x,y+2.65,0,.3,.54,4.02,night)
 for(const z of [-1.58,1.58])bar([x,y+2.92,z],[x,y+4.036,z],.035,steel)
 box(x,y+.008,0,id?6:15,.01,.29,lemon)
 for(let j=-1;j<=1;j++)box(x,y+.019,.065*j,id?6:15,.009,.025,0xffed68)
}
