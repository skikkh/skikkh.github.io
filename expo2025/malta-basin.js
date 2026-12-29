// P37。局所 X=-1.639 が入口中心。Z の正方向はリング側。
// 既存曲面の描画に統合。開口・水盤側壁は旧三角形を抜いてから同一頂点で組み直す。
const vents=[12783,12843,12858,12985,12991]
const ends=[12774,12775,13017,13018]
// 3-60-0 の同じ頂点を再利用。扉・側窓・屋根そのものを側壁に含めない。
const run37=(a,b)=>Array.from({length:b-a+1},(_,k)=>a+k)
const prints37=[...run37(12801,12809),...run37(12945,12982)]
const crown37=run37(12929,12944)
const service37=[12797,12845,13003,13008]
export const replaceMalta=[...service37.flatMap(i=>[i,i+1]),...prints37,...crown37,...ends,...vents.flatMap(i=>[i,i+1]),12874,12875,12909,12910,12863,12864,12911,12912,
 ...Array.from({length:116},(_,i)=>13199+i)]
const cx=-1.639
export function maltaBasin(m,near,vertex,idx,transom){
 const face=(kind,...points)=>{
  const ns=points.map(p=>vertex(...p,110,kind))
  idx.push(ns[0],ns[1],ns[2])
  if(ns.length===4)idx.push(ns[2],ns[3],ns[0])
 }
 function edge(a,b,kind){
  face(kind,a[0],a[1],b[1],b[0])
 }
 const join=(a,b,kind)=>{
  for(let i=0;i<4;i++)edge([a[i],a[(i+1)%4]],[b[i],b[(i+1)%4]],kind)
 }
 if(near){
  const g=m.geometry,ix=g.index.array,v=g.attributes.position
  function point(i){
   const x=v.getX(i)-38.89,z=v.getZ(i)-171.96
   return [.958*x+.2867*z,v.getY(i),-.2867*x+.958*z]
  }
  // 原形状の笠木・傾斜壁・LED端部。発光面と接する弦の背面は除く。
  for(const i of replaceMalta){
   if(i<13199&&!ends.includes(i)&&!prints37.includes(i)&&!crown37.includes(i))continue
   if(i>=13244&&i<=13251||i>=13302&&i<=13309)continue
   const slope=i===13232||i===13233||i===13290||i===13291
   const surface=prints37.includes(i)?12:crown37.includes(i)?13:ends.includes(i)?14:slope?4:3
   face(surface,...[0,1,2].map(j=>point(ix[i*3+j])))
  }
  // 高さ3.45〜3.75mの点群で両側の帯が壁より外に出る。元の壁を裏面に使う。
  for(const [x,a,b,depth] of [[6.02,-15.786,-.987,.21],[-9.417,-21.018,-.99,-.23]]){
   const strip=u=>[[u,3.45,a],[u,3.45,b],[u,3.78,b],[u,3.78,a]]
   const outer=strip(x+depth)
   join(strip(x-Math.sign(depth)*.005),outer,15)
   face(15,...outer)
  }
  // 3-60-0のテラス奥の片戸・背面の両開きと片戸・テラス奥の窓。
  // 元の4隅を枠の外周に残す。点群で差の出た分だけ下げ、壁の表面を二重にしない。
  for(const [n,i] of service37.entries()){
   const q=Array.from({length:6},(_,j)=>point(ix[i*3+j]))
   const x=q.map(k=>k[0]),y=q.map(k=>k[1]),z=q.reduce((s,k)=>s+k[2],0)/6
   const a=Math.min(...x),b=Math.max(...x),lo=Math.min(...y),hi=Math.max(...y)
   const dz=[-.06,.08,.13,-.06][n],w=n===3?.064:.118
   const rect=(l,r,bottom,top,d)=>[[l,bottom,d],[r,bottom,d],[r,top,d],[l,top,d]]
   const perim=rect(a,b,lo,hi,z).map(([u,v])=>q.find(k=>Math.abs(k[0]-u)<.005&&Math.abs(k[1]-v)<.005))
   join(perim,rect(a,b,lo,hi,z+.55*dz),8)
   const count=n===1?2:1
   for(let j=0;j<count;j++){
     const l=a+(b-a)*j/count,r=a+(b-a)*(j+1)/count
     const inset=d=>rect(l+w,r-w,lo+w,hi-w,d)
     const lip=inset(z+.55*dz),pane=inset(z+dz)
     join(rect(l,r,lo,hi,z+.55*dz),lip,7)
     join(lip,pane,8)
     face(n===1?17:16,...pane)
   }
  }
  // 側面両開きと方立・欄間。窓は個々の点群と側壁との差。
  function glazing(x,a,b,y,h,depth,door,source){
   const p=(u,v,d)=>[x-Math.sign(x)*d,v,u]
   const frame=(l,r,t,z,d)=>[p(l,t,d),p(r,t,d),p(r,z,d),p(l,z,d)]
   const f=door?.077:.056
   const outer=frame(a,b,y,h,0),rim=frame(a,b,y,h,depth-.04)
   // 接合線には量子化後の元の角を用い、側壁とのすき間を作らない。
   const sources=door?(x>0?[12911,12863]:[12874,12909]):[source]
   const corners=sources.flatMap(i=>Array.from({length:6},(_,k)=>point(ix[i*3+k])))
   for(let k=0;k<4;k++){
     const [,Y,Z]=outer[k]
     const exact=corners.find(([,v,w])=>Math.abs(v-Y)<.003&&Math.abs(w-Z)<.003)
     if(exact)outer[k]=exact
   }
   join(outer,rim,8)
   function pane(l,r,low,high){
    const top=frame(l,r,low,high,depth-.04)
    const inside=frame(l+f,r-f,low+f,high-f,depth-.04)
    const back=frame(l+f,r-f,low+f,high-f,depth)
    join(top,inside,7);join(inside,back,8)
    // 正面と東の下段は内装の openDoors が開ける。東欄間だけを独立した透過面へ渡す。
    if(x>0&&low===2.227)transom(back)
    else face(6,...back)
   }
   if(door){
    for(const [l,r]of [[a,(a+b)/2],[(a+b)/2,b]]){
     pane(l,r,y,2.227);pane(l,r,2.227,h)
    }
   }else pane(a,b,y,h)
  }
  for(const [i,depth] of vents.map((v,j)=>[v,[.08,.13,.085,.09,.11][j]])){
   const q=[0,1,2].map(j=>point(ix[i*3+j]))
   glazing(q[0][0],Math.min(...q.map(p=>p[2])),Math.max(...q.map(p=>p[2])),1.894,2.994,depth,false,i)
  }
  glazing(-9.418,-3.19,-.99,-.026,3.384,.085,true)
  glazing(6.02,-3.188,-.987,-.026,3.384,.11,true)
 }else{
  // 2-2-0の入口を塞いでいた前板2面。外周を残し、奥の戸まで折り返す。
  const I=m.geometry.index.array
  for(const j of [1970,1971])I[3*j+1]=I[3*j+2]=I[3*j]
  const front=[[-3.074,-.09,.897],[-.763,-.09,.909],[-.763,4.855,.909],[-3.074,4.855,.897]]
  const rim=[[-2.874,.068,.898],[-.963,.068,.908],[-.963,4.621,.908],[-2.874,4.621,.898]]
  const rear=[[-2.639,.068,-.77],[-.639,.068,-.77],[-.639,3.362,-.77],[-2.639,3.362,-.77]]
  join(front,rim,3);join(rim,rear,8)
 }
 {
  // 正面戸の閉じた状態。奥の面は元の戸当たりを基準にする。
  const rect=(x1,x2,y1,y2,z)=>[[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]]
  const outline=rect(-2.639,-.639,.068,3.362,-.77)
  const inner=rect(-2.515,-.763,.068,3.19,-.77)
  for(let i=1;i<=3;i++){
   edge([outline[i],outline[(i+1)%4]],[inner[i],inner[(i+1)%4]],3)
   edge([inner[i],inner[(i+1)%4]],[inner[i],inner[(i+1)%4]].map(([x,y])=>[x,y,-.869]),8)
  }
  // 実写1・4・5。奥の戸当たり、上枠と中央の召し合わせ。
  const lip=rect(-2.515,-.763,.068,3.19,-.842)
  const reveal=rect(-2.469,-.809,.068,3.138,-.842)
  for(let i=1;i<=3;i++){
   const j=(i+1)%4
   edge([lip[i],lip[j]],[reveal[i],reveal[j]],7)
   edge([reveal[i],reveal[j]],[reveal[i],reveal[j]].map(([x,y])=>[x,y,-.869]),8)
  }
  for(const [a,b] of [[-2.469,cx-.009],[cx+.009,-.809]]){
   // 館内を省く遠景の開口だけを識別。近景では開放処理がこの面を除く。
   face(near?6:6.25,...rect(a,b,.068,3.138,-.869))
   const u=a<cx?b:a
   face(8,[u,.068,-.869],[u,3.138,-.869],[u,3.138,-.891],[u,.068,-.891])
  }
  face(8,...rect(cx-.009,cx+.009,.068,3.138,-.891))
  const cap=rect(-1.87,-1.408,3.224,3.311,-.732)
  join(cap,rect(-1.87,-1.408,3.224,3.311,-.77),8);face(7,...cap)
 }
 for(const s of [-1,1]){
  // 点群で両側の舗装と反射の境を拾った。光源は内側の縁と前端だけ。
  const p=(x,z,y=.015)=>[cx+s*x,y,z]
  const a=p(1.242,1.345),b=p(7.568,3.532),c=p(7.94,11.346),d=p(3.81,11.346)
  face(5,a,b,c,d)
  const inner=p(1.15,1.345,.045),knee=p(3.74,11.43,.045),end=p(7.94,11.43,.045)
  const lift=q=>[q[0],.045,q[2]]
  const base=q=>[q[0],-.026,q[2]]
  for(const [l,r,u,v] of [[a,d,inner,knee],[d,c,knee,end]]){
   const mid=(q,w,f)=>[q[0]+f*(w[0]-q[0]),.045,q[2]+f*(w[2]-q[2])]
   const a1=mid(l,u,.12),a2=mid(l,u,.56),b1=mid(r,v,.12),b2=mid(r,v,.56)
   face(3,l,r,lift(r),lift(l));face(3,lift(l),lift(r),b1,a1)
   face(9,a1,b1,b2,a2)
   if(near){
    // 前縁と通路側。発光帯の外に一段下げた黒い格子を入れる。
    const recess=q=>[q[0],.041,q[2]]
    const l1=mid(l,u,.93),r1=mid(r,v,.93)
    face(8,a2,b2,recess(b2),recess(a2))
    face(d===r?10:11,recess(a2),recess(b2),recess(r1),recess(l1))
    face(8,recess(l1),recess(r1),r1,l1);face(3,l1,r1,v,u)
   }else face(3,a2,b2,v,u)
   face(3,u,v,base(v),base(u))

  }
  if(!near){
   const f=p(1.25,1.02,.953),g=p(8,3.26,.953),j=p(7.94,11.4,.05)
   face(4,f,g,b,a);face(3,g,j,c,b)
   face(3,f,g,p(7.76,2.14,.953),p(1.25,-.14,.953))
  }
 }
}
export const basinFinish=`
// 実測面の立面の画素位置を各側壁の起点に換算。縦の並びは曲面LEDと異なる。
vec3 maltaPrint(vec2 local,float exposure,float day,float w){
 bool east=local.x>0.;
 float along=east?1.43-local.y:local.y+21.02;
 float y=P.y;
 vec2 t=vec2((along-(east?4.21:4.34))/1.085,((east?4.358:4.311)-y)/1.102);
 float i=mod(floor(t.x),6.),j=floor(t.y);
 float style=j<.5?(i<2.?i+4.:5.-i):
    j<1.5?i:j<2.5?(i<.5?1.:i<2.5?5.-i:i<3.5?0.:i<4.5?5.:2.):
    (i<1.5?i:i<3.5?7.-i:i-2.);
 vec2 p=fract(t)-.5;
 float ink=maltaInk(p,style,w);
 vec3 print37=mix(vec3(.78,.735,.687),vec3(.236,.113,.101),ink);
 float amber=step(style,1.5)*(.5+.5*step(length(p),.27));
 print37+=vec3(.133,.046,.006)*amber*ink;
 float seam=min(.5-abs(p.x),.5-abs(p.y));
 print37*=1.-.65*seamMd(seam,.003,w);
 // 020_Malta の横板は東の戸より手前だけ。張出し直下の陰。
 if(east&&local.y>-.987){
   float plank=seamMd((fract(y/.068)-.5)*.068,.002,w);
   print37=vec3(.686,.452,.204)*(1.-.49*plank);
 }
 float shade=1.-.34*smoothstep(3.07,3.43,y)*(1.-step(3.45,y))*(1.-step(-.99,local.y));
 return print37*(.078+day*(.11+exposure*.74))*shade;
}
vec3 maltaSurface(float kind,vec3 normal,vec3 view,float evening,vec3 footprint37){
 vec2 local=mat2(.958,-.2867,.2867,.958)*(P.xz-vec2(38.89,171.96));
 local.x+=1.639;
 vec2 st=vec2(abs(local.x),local.y);
 float day=1.-evening;
 float glancing=pow(1.-sat(abs(dot(normal,view))),3.);
 float exposure=.29+.42*max(dot(sun,normal),0.)+.19*max(0.,normal.y);
 vec3 metal=vec3(.087,.102,.133)*(.18+day*exposure)+vec3(.06,.067,.079)*glancing;
 float width37=clamp(.55*length(footprint37.yz),.0006,.19);
 if(kind>15.5){
   // テラス奥と背面の室内は未確認。暗い建具と映り込みを一層にまとめる。
   float x=local.x-1.639;
   vec3 ray=reflect(-view,normal);
   float aa37=clamp(.54*length(footprint37.xz),.0006,.12);
   vec3 reflected=atmosphere(normalize(vec3(ray.x,abs(ray.y),ray.z)));
   vec3 pane=mix(vec3(.033,.041,.046)*(.22+.78*day),reflected,.04+.27*glancing);
   if(kind>16.5){
     // PLATEAU 020_Malta。2枚の戸の白い丸と斜線。小字は未読。
     float mid=x+3.033;
     vec2 mark=vec2(mid-(mid<0.?-.49:.49),P.y-1.77);
     float circle=seamMd(length(mark)-.064,.007,aa37);
     float slash=seamMd((mark.x-mark.y)*.707,.006,aa37)*(1.-smoothstep(.06,.07,length(mark)));
     pane=mix(pane,vec3(.67,.66,.63)*(.19+.81*day),max(circle,slash));
   }
   return pane;
 }
 if(kind>14.5){
   float wall=1.-abs(normal.y);
   return mix(metal*(normal.y>.0?1.15:.47),vec3(.379,.42,.435)*(.10+.78*day*exposure),wall);
 }
 if(kind>13.5){
   // 曲面の両端は暗い小口。映像の発光は正面の縁まで。
   float border=smoothstep(2.56,2.70,local.y);
   return metal*(.42+.22*border)+vec3(.019,.017,.018)*border;
 }
 if(kind>12.5)return metal*(.69+.23*glancing);
 if(kind>11.5)return maltaPrint(local,exposure,day,width37);
 if(kind>9.5){
   float along=kind>10.5?st.x:st.y*1.032;
   float across=kind>10.5?st.y:st.x-.257*st.y;
   vec2 grid=vec2(along,across)*vec2(90.,55.);
   vec2 dw=kind>10.5?footprint37.yx:vec2(footprint37.y*1.032,footprint37.x+.257*footprint37.y);
   vec2 w=max(dw*vec2(90.,55.),vec2(.001));
   vec2 bars=mix(1.-smoothstep(.10-w*.5,.10+w*.5,abs(fract(grid)-.5)),vec2(.2),smoothstep(.25,.85,w));
   return metal*(.34+.95*max(bars.x,bars.y));
 }
 if(kind>8.5){
   // 前縁と通路脇の線灯。昼は覆いを暗くし、夜は白く連ねる。
   return mix(metal*1.42,vec3(2.81,2.47,2.08),evening);
 }
 if(kind>7.5)return metal*.72;
 // 実写1・4・5。奥側の内枠だけに室内からの暖色を残す。
 if(kind>6.5&&st.x<.92&&local.y<-.831)return vec3(.313,.249,.181)*(.48+.36*evening)+glancing*.041;
 if(kind>6.5)return vec3(.34,.328,.302)*(.25+day*exposure)+glancing*.081;
 if(kind>5.5){
   // 遠景の入口。館内を表示する直前の中央部と上部の輝度差を保つ。
   if(kind>6.125){
     float top37=smoothstep(1.36,2.04,P.y);
     float foot37=1.-smoothstep(.20,.63,P.y);
     vec3 inner37=mix(vec3(.732,.579,.447),vec3(.602,.426,.296),evening);
     return inner37*(1.-.205*top37-.16*foot37);
   }
   vec3 ray=reflect(-view,normal);
   if(st.x<1.2){
     // 遠景の閉じた正面戸。門の陰にある濃色の面に空を描き込まない。
     return vec3(.032,.030,.035)*(.38+.5*day)+vec3(.042,.034,.028)*glancing;
   }
   // 西の小窓5枚と戸。裏側が未計測のため、奥の暗さと反射を一面で合成。
   bool window37=local.y< -3.2;
   float centre=window37?(
      local.y< -14.?-16.622:local.y< -10.85?-11.6165:local.y< -8.?-10.077:
      local.y< -5.85?-6.6125:-5.073):(-2.09+(local.y< -2.09?-.55:.55));
   float span=window37?.494:.473;
   float low=window37?1.95:(P.y>2.227?2.304:.051);
   float high=window37?2.938:(P.y>2.227?3.307:2.15);
   float edge=min(span-abs(local.y-centre),min(P.y-low,high-P.y));
   float lip=seamMd(edge,.014,width37);
   float shade37=smoothstep(.0,.12,edge)*(.7+.3*smoothstep(.0,.25,high-P.y));
   float f=.061+.51*glancing;
   vec3 env=atmosphere(normalize(vec3(ray.x,abs(ray.y),ray.z)));
   env=mix(vec3(.29,.236,.187)*(.1+.63*day),env,smoothstep(-.12,.32,ray.y));
   vec3 deep=window37?vec3(.034,.056,.054):vec3(.023,.022,.025);
   vec3 pane=mix(deep*(.23+.77*day),env,f)*(.49+.51*shade37);
   return mix(pane,metal*.24,lip);
 }
 if(kind>4.5){
   // 水面から反射した光線と実測の円筒の交点。手前の扉・腰壁で表示を切る。
   float pixel37=length(footprint37.xy);
   float fine=1.-smoothstep(.046,.27,pixel37);
   float r=grainMd(local*vec2(9.,42.)+vec2(.5,-1.)*time)-.5;
   float t=grainMd(local*vec2(28.,16.)+vec2(-.8,.4)*time)-.5;
   vec3 ray=reflect(-view,normalize(vec3(.055*t*fine,1.,.094*r*fine)));
   vec2 v=mat2(.958,-.2867,.2867,.958)*ray.xz;
   vec2 toCircle=vec2(0.,13.6334)-local;
   float k=max(.0001,dot(v,v)),b=dot(v,toCircle);
   float delta=b*b+k*(13.4274*13.4274-dot(toCircle,toCircle));
   float d=(b+sqrt(max(0.,delta)))/k;
   vec2 hit=local+d*v;
   float h=P.y+d*ray.y;
   vec3 env=atmosphere(normalize(vec3(ray.x,abs(ray.y),ray.z)))*.28;
   if(delta>=0.&&d>.0&&abs(hit.x)<7.8&&hit.y<3.&&h<6.418&&h>0.){
    env=metal*.44;
    if(h>.953&&(abs(hit.x)>1.25||h>4.871)){
     vec2 led=vec2(13.4274*asin(clamp(hit.x/13.4274,-1.,1.)),h);
     // 水面の画素幅に応じて模様を弱め、門の切欠きと表示の上端では混色。
     float spread=clamp(.018+pixel37*.49,.018,.134);
     float border=min(min(h-.953,6.418-h),max(abs(hit.x)-1.25,h-4.871));
     env=mix(env,gateMd(led,spread)*vec3(.89,.84,.92),smoothstep(0.,spread,border));
    }
   }
   float fresnel=.11+.71*pow(1.-clamp(abs(view.y),0.,1.),3.);
   return vec3(.026,.038,.052)*(.35+.65*day)+env*fresnel;
 }
 if(kind>3.5){
   float fall=grainMd(vec2(st.x*78.,P.y*1.7+time*1.3));
   float band=slabMd(P.y,.752,.781,width37);
   metal*=1.-band*.65;
   // 実写3、4。傾斜面を流れる水の明るい筋と、さざ波に映る空を分離。
   float aa37=1.-smoothstep(.009,.054,footprint37.x);
   float crest37=grainMd(vec2(local.x*13.,P.y*1.7+time*1.3));
   float noise37=grainMd(vec2(local.x*78.,P.y*64.+time*48.94))-.5;
   vec3 nw37=normalize(normal+vec3(.958,.0,.2867)*((fall-.5)*.36+(crest37-.5)*.19)*aa37+vec3(.0,.26*noise37,.0)*aa37);
   vec3 r37=reflect(-view,nw37);
   vec3 env37=atmosphere(normalize(vec3(r37.x,max(.019,r37.y),r37.z)));
   float fres37=.115+.54*pow(1.-sat(abs(dot(nw37,view))),3.);
   metal+=env37*(.26+.74*day)*fres37*(.79+.42*crest37)*(1.-band);
   metal+=vec3(.84,.795,.716)*day*pow(sat(dot(sun,r37)),38.)*aa37;
 }
 return metal;
}
`
// 旧歩行地図では水盤を横断できた。通路幅を両岸の内法から求める。
export function maltaBlocked(x,z){
 if(x<24||x>48||z<169||z>187)return false
 const a=x-38.89,b=z-171.96,d=-.2867*a+.958*b
 if(d<1.13||d>11.69)return false
 const u=Math.abs(.958*a+.2867*b+1.639)
 return u<8.42&&u>1.15+.257*(Math.min(11.43,d)-1.345)-.27
}
