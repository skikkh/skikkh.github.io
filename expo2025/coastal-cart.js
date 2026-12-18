// 187-0・4の閉店時の販売車。営業中の側蓋と張出しは含めない。掲出寸法 5.04×1.90×2.82m。
import * as T from './lib/three.module.min.js'
const V=(...a)=>new T.Vector3(...a),half=Math.PI/2
export function mobileShop(S,block,face,shade){
 const {box,metal,pipe,disk}=S
 const x=-.713,z=.32,nose=z+5.04
 const ink=0x191921,blue=0x364051,black=0x101119,rim=0x8c8d8f
 metal(x,.427,z+2.454,1.532,.272,4.885,ink)
 box(x,1.543,z+1.759,1.853,1.873,3.464,ink)
 metal(x,2.482,z+1.746,1.878,.033,3.482,black)
 metal(x,1.392,z+.024,1.833,1.922,.045,black)
 box(x,1.132,z+.002,1.611,1.201,.004,0x211f24)
 metal(x,.972,nose-.783,1.779,1.079,1.436,0x171922)
 metal(x,2.06,nose-.967,1.765,.077,1.032,ink)
 // 前窓と台形の横窓。前窓の上端を車内に傾ける。
 const glass=0x394457
 box(x,1.652,nose-.316,1.743,.907,.045,glass,0,-.368)
 metal(x,1.232,nose-.091,1.747,.069,.076,blue)
 box(x,1.637,nose-.584,1.73,.766,.326,ink)
 for(let t of [-1,1]){
   const u=x+t*.775
   metal(u,.64,nose-.037,.245,.249,.068,0x2d3038)
   box(x+t*.626,.895,nose-.049,.443,.228,.051,0xadadac)
   for(let i=0;i<3;i++)metal(x+t*.621,.849+i*.051,nose-.019,.391,.015,.012,0xc8cfca)
   box(x+t*.834,.889,nose-.012,.047,.219,.015,0xce782a)
   const side=x+t*.88
   metal.bar(V(side,1.2,nose-.154),V(side,2.045,nose-.482),.058,ink)
   metal(side,1.441,nose-1.466,.039,1.214,.084,black)
   for(let i=0;i<5;i++){
     const w=1.161-i*.055
     box(side,1.375+i*.146,nose-1.418+w*.5,.022,.147,w,glass)
   }
   metal(side,1.128,nose-1.228,.058,.042,.232,rim)
   metal(side,1.716,nose-.432,.132,.035,.032,black)
   metal(x+t*.904,1.705,nose-.363,.069,.238,.158,ink)
   for(let j=0;j<2;j++){
     const a=z+(j?.962:4.397)
     disk(u,.322,a,.644,.261,.644,black,0,0,half)
     pipe(x+t*.907,.322,a,.392,.022,.392,rim,0,0,half)
     pipe(x+t*.924,.322,a,.167,.018,.167,0x424450,0,0,half)
     for(let k=0;k<6;k++){
       const b=Math.PI*k/3
       pipe(x+t*.922,.322+.136*Math.cos(b),a+.136*Math.sin(b),.055,.014,.055,0x33343b,0,0,half)
     }
     box(x+t*.788,.681,a,.274,.109,.824,black)
     shade(u,a,.192,.331,.85,0,.004,.25)
   }
   metal(x+t*.83,.279,z+.064,.117,.199,.078,0x7d3636)
   const e=x+t*.926
   for(const v of [z+.065,z+3.448])metal(e,.5+1.008,v,.041,1.934,.053,0x3a3c42)
   metal(e,2.391,z+1.741,.037,.036,3.4,0x44444a)
   metal(e,.651,z+1.743,.041,.044,3.391,0x31323a)
   box(e,.438,z+2.312,.037,.399,1.401,0x20212a)
   if(t<0)continue
   metal(e+.007,1.663,z+1.764,.014,1.315,2.793,0x10151d)
   box(e+.017,1.61,z+1.773,.008,1.187,2.632,0x1c1b21)
   for(const v of [z+.463,z+1.745,z+3.093])metal(e+.021,1.616,v,.011,1.192,.025,0x292c36)
   for(let i=0;i<4;i++){
     face('drop',e+.023,.836+i*.386,z+3.271,.129,.181,half,.044*i)
     metal(e+.021,.871+i*.334,z+.192,.017,.087,.056,0x87868a)
   }
   for(let i=0;i<3;i++)face('drop',e+.023,.542,z+1.791+i*.519,.158,.197,half,-.4+.317*i)
 }
 for(let j=0;j<5;j++)metal(x,.697+.091*j,nose-.038,.786,.027,.029,blue)
 metal(x,.495,nose-.024,.39,.197,.029,0x92928e)
 metal(x,.963,nose-.016,.247,.047,.017,0xbabcb8)
 metal(x,1.058,nose-.006,.337,.036,.01,0x666975)
 for(const t of [-1,1]){
   metal.bar(V(x+.373*t,1.236,nose-.105),V(x+.391*t+.245,1.327,nose-.156),.021,black)
   metal.bar(V(x+.403*t-.286,1.298,nose-.143),V(x+.403*t+.29,1.33,nose-.159),.018,black)
 }
 // 運転席側の日よけ。パネル面と離して上端と下端を金物に固定。
 box(x+.902,1.271,nose-.927,.014,1.643,1.347,0xe7dbb9)
 face('cover',x+.916,1.271,nose-.927,1.347,1.642,half)
 for(const y of [.454,2.101])metal(x+.916,y,nose-.927,.034,.024,1.372,rim)
 // キャブ上の室外機と配管
 const u=x+.466,v=nose-.899
 metal(u,2.462,v,.783,.596,.373,0xc4c1b8)
 pipe(u-.131,2.476,v+.196,.496,.03,.496,rim,0,half)
 for(let i=-6;i<=6;i++){
   const w=Math.sqrt(.252**2-(.037*i)**2)
   metal(u-.131,2.476+i*.037,v+.219,2*w,.014,.016,0xbfbfbf)
 }
 for(let i=-1;i<=1;i++)metal(u-.131+.127*i,2.476,v+.229,.013,.392,.012,0xd3d1c9)
 pipe(u-.131,2.476,v+.236,.112,.017,.112,0xc9c9c6,0,half)
 for(let i=-1;i<=1;i++)metal(u+.403,2.496+i*.106,v,.024,.028,.353,rim)
 for(let t of [-1,1]){
   metal(u+t*.271,2.14,v-.354,.051,.085,1.071,black)
   metal(u+t*.271,2.794,v,.072,.052,.364,0xbfc0c0)
 }
 for(let i=0;i<2;i++){
   metal.bar(V(u+.37,2.325+i*.067,v-.166),V(u+.376,2.298+i*.079,v-.528),.034,0xddddce)
   metal.bar(V(u+.376,2.298+i*.079,v-.528),V(u+.376,2.06,v-.62-.084*i),.034,0xddddce)
 }
 // 187-4に見える折りたたみ机と閉じた脚。
 const t=.917,b=3.313
 box(t,.705,b,.539,.042,.958,0x997154)
 for(const s of [-1,1])for(const j of [-1,1]){
   metal.bar(V(t+s*.212,.681,b+j*.397),V(t+s*.212,.019,b-j*.393),.021,0x2b2930)
   pipe(t+s*.212,.021,b+j*.393,.05,.038,.05,0x17161e)
 }
 shade(t,b,.421,.788,.17);shade(x,z+2.512,1.83,4.893,.713,0,.004,.78)
 block(t,b-.32,t,b+.32,.334)
 for(const a of [-1,0,1])block(x+a*.612,z+.309,x+a*.612,nose-.333,.384)
}
