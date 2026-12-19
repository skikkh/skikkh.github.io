// 88-2・3・4。直下の舗装と見切りの差は実写の9測線で0.185〜0.211m。
// 壁の曲率を変えず、小口を折り返し、奥に細い陰を落とす。
export function plinth(quad,p,i,k){
 const q=(a,r,b,s,color,kind=16,tone=1)=>quad(p(i,a,r),p(k,a,r),p(k,b,s),p(i,b,s),color,kind,tone)
 q(-.028,.017,.008,.017,0xaba9a7,16,.81)
 q(.008,.017,.016,.015,0xe3ddd9,16,1.06)
 q(.016,.015,.182,.015,0xdfdddb,16,.954)
 q(.182,.015,.182,.033,0x615b59,16,.39)
 q(.182,.033,.198,.033,0x403838,16,.252)
 q(.198,.033,.198,0,0xa39793,16,.61)
 q(.198,0,4,0,0xf4f1ed)
}
export const wallFinish=`
    }else if(U.x>15.5&&U.x<16.5){
      // 円弧に沿った粒。地面に投影する座標で生じる斜めの流れを外壁のこの区間に限って避ける。
      vec2 w=vec2(atan(P.z-154.6897,366.4873-P.x)*22.7315,P.y);
      vec3 gritE=texture2D(grain,w*.746).rgb;
      float stipple=.052*dot(gritE-.5,vec3(.65,.4,.22));
      float shadeE=1.-.62*pow(smoothstep(.3,3.58,P.y),2.);
      vec3 finishE=vec3(.612,.605,.634)*(1.+stipple)*shadeE*U.y;
      finishE*=.91+.09*smoothstep(.0,.12,P.y);
      result=mix(result,finishE,e11Sun*.988);
      result=mix(result,vec3(.262,.226,.201)*U.y*(1.+stipple),e11Night*.92);`
// 92-2・3。正面の四隅は抜きのある角枠。脚はいずれも前後に伸びる。
export function jointCages({block},f){
 const metal=0xc8c2ba
 for(const side of [-1,1]){
  const center=side*2.353
  for(const y of [0,2.444]){
   const lo=y===0?-.62:-.249,hi=y===0?.178:.08
   for(const v of [lo+.021,hi-.021]){
    for(const u of [-.135,.135])block(f,center+u-.023,center+u+.023,y+.039,y+.274,v-.021,v+.021,metal)
    for(const b of [y+.021,y+.293])block(f,center-.158,center+.158,b-.021,b+.021,v-.022,v+.022,metal)
   }
   for(const b of [y+.022,y+.292])for(const u of [-.135,.135])
    block(f,center+u-.021,center+u+.021,b-.021,b+.021,lo+.043,hi-.043,metal)
  }
 }
 for(const y of [.074,2.434])for(const u of [-.042,.042]){
  block(f,u-.016,u+.016,y,y+.287,-.242,.066,0xbdb7af)
 }
}
// 92-2の左。保管台に濃い胴の上に淡い2本。脇の棒は展開時の長さを推定しない。
export function racks({quad,block,strut},p,navy){
 for(const u of [-.234,.178]){
  const slice=(r,y,j)=>p(u+r*Math.cos(j*Math.PI/4),y,-.068+r*Math.sin(j*Math.PI/4))
  block(p,u-.168,u+.168,.32,1.019,-.234,.094,0x172339)
  const wall=[[1.019,.141],[1.161,.12],[1.33,.097],[1.433,.083],[1.62,.053],[1.658,.045]]
  for(let i=1;i<wall.length;i++){
    const [y,r]=wall[i-1],[h,s]=wall[i]
    for(let j=0;j<8;j++)quad(slice(r,y,j),slice(r,y,j+1),slice(s,h,j+1),slice(s,h,j),i%2?navy:0xf0deba)
  }
 }
 for(const v of [-.276,.251]){
  for(const u of [-.587,.016,.465])block(p,u-.018,u+.018,.173,1.817,v-.018,v+.018,navy)
  for(const y of [.284,.671,1.062,1.447,1.791])
   block(p,-.606,.484,y,y+.033,v-.02,v+.02,navy)
 }
 for(const j of [-1,0,1]){
   const tilt=.127*j-.016
   const at=i=>p(-.389+.051*j+i*tilt,i*1.866+.227,.323-.036*Math.abs(j))
   for(let k=0;k<12;k++)strut(at(k/12),at((k+1)/12),.039,k%2?0xd1c29e:navy)
 }
 block(p,-.59,.478,.22,.32,-.284,.234,0x242336)
}
