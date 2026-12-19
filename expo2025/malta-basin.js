// P37。局所 X=-1.639 が入口中心。Z の正方向はリング側。
// 既存曲面の描画に統合。開口・水盤側壁は旧三角形を抜いてから同一頂点で組み直す。
const vents=[12783,12843,12858,12985,12991]
const ends=[12774,12775,13017,13018]
export const replaceMalta=[...ends,...vents.flatMap(i=>[i,i+1]),12874,12875,12909,12910,12863,12864,12911,12912,
 ...Array.from({length:116},(_,i)=>13199+i)]
const cx=-1.639
export function maltaBasin(m,near,vertex,idx){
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
   if(i<13199&&!ends.includes(i))continue
   if(i>=13244&&i<=13251||i>=13302&&i<=13309)continue
   const slope=i===13232||i===13233||i===13290||i===13291
   face(slope?4:3,...[0,1,2].map(j=>point(ix[i*3+j])))
  }
  // 側面両開きと方立・欄間。窓は個々の点群と側壁との差。
  function glazing(x,a,b,y,h,depth,door){
   const p=(u,v,d)=>[x-Math.sign(x)*d,v,u]
   const frame=(l,r,t,z,d)=>[p(l,t,d),p(r,t,d),p(r,z,d),p(l,z,d)]
   const f=door?.077:.056
   const outer=frame(a,b,y,h,0),rim=frame(a,b,y,h,depth-.04)
   join(outer,rim,8)
   function pane(l,r,low,high){
    const top=frame(l,r,low,high,depth-.04)
    const inside=frame(l+f,r-f,low+f,high-f,depth-.04)
    const back=frame(l+f,r-f,low+f,high-f,depth)
    join(top,inside,7);join(inside,back,8);face(6,...back)
   }
   if(door){
    for(const [l,r]of [[a,(a+b)/2],[(a+b)/2,b]]){
     pane(l,r,y,2.227);pane(l,r,2.227,h)
    }
   }else pane(a,b,y,h)
  }
  for(const [i,depth] of vents.map((v,j)=>[v,[.08,.13,.085,.09,.11][j]])){
   const q=[0,1,2].map(j=>point(ix[i*3+j]))
   glazing(q[0][0],Math.min(...q.map(p=>p[2])),Math.max(...q.map(p=>p[2])),1.894,2.994,depth,false)
  }
  glazing(-9.418,-3.19,-.99,-.026,3.384,.085,true)
  glazing(6.02,-3.188,-.987,-.026,3.384,.11,true)
  // 正面戸の閉じた状態。奥の面は元の戸当たりを基準にする。
  const rect=(x1,x2,y1,y2,z)=>[[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]]
  const outline=rect(-2.639,-.639,.068,3.362,-.77)
  const inner=rect(-2.515,-.763,.068,3.19,-.77)
  for(let i=1;i<=3;i++){
   edge([outline[i],outline[(i+1)%4]],[inner[i],inner[(i+1)%4]],3)
   edge([inner[i],inner[(i+1)%4]],[inner[i],inner[(i+1)%4]].map(([x,y])=>[x,y,-.869]),8)
  }
  face(6,...rect(-2.515,-.763,.068,3.19,-.869))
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
vec3 maltaSurface(float kind,vec3 normal,vec3 view,float evening){
 vec2 local=mat2(.958,-.2867,.2867,.958)*(P.xz-vec2(38.89,171.96));
 local.x+=1.639;
 vec2 st=vec2(abs(local.x),local.y);
 float day=1.-evening;
 float glancing=pow(1.-abs(dot(normal,view)),3.);
 float exposure=.29+.42*max(dot(sun,normal),0.)+.19*max(0.,normal.y);
 vec3 metal=vec3(.087,.102,.133)*(.18+day*exposure)+vec3(.06,.067,.079)*glancing;
 if(kind>9.5){
   float along=kind>10.5?st.x:st.y*1.032;
   float across=kind>10.5?st.y:st.x-.257*st.y;
   vec2 grid=vec2(along,across)*vec2(90.,55.);
   vec2 w=max(fwidth(grid),vec2(.001));
   vec2 bars=mix(1.-smoothstep(.10-w*.5,.10+w*.5,abs(fract(grid)-.5)),vec2(.2),smoothstep(.25,.85,w));
   return metal*(.34+.95*max(bars.x,bars.y));
 }
 if(kind>8.5)return vec3(1.0,.89,.698)*mix(.44,2.8,evening);
 if(kind>7.5)return metal*.72;
 if(kind>6.5)return vec3(.34,.328,.302)*(.25+day*exposure)+glancing*.081;
 if(kind>5.5){
   vec3 ray=reflect(-view,normal);
   float front=step(st.x,1.2);
   vec3 skyColour=atmosphere(normalize(vec3(ray.x,abs(ray.y),ray.z)));
   vec3 glass=mix(vec3(.107,.121,.123),vec3(.044,.041,.046),front);
   return glass*(.44+day*.79)+skyColour*(.088+.27*glancing)+vec3(.052,.046,.041)*smoothstep(.1,.55,-ray.y);
 }
 if(kind>4.5){
   // 水面から反射した光線と実測の円筒の交点。手前の扉・腰壁で表示を切る。
   float fine=1.-smoothstep(.046,.27,length(fwidth(local)));
   float r=grainMd(local*vec2(9.,42.)+vec2(.5,-1.)*time)-.5;
   float t=grainMd(local*vec2(28.,16.)+vec2(-.8,.4)*time)-.5;
   vec3 ray=reflect(-view,normalize(vec3(.055*t*fine,1.,.094*r*fine)));
   vec2 v=mat2(.958,-.2867,.2867,.958)*ray.xz;
   vec2 toCircle=vec2(0.,13.6334)-local;
   float k=max(.0001,dot(v,v)),b=dot(v,toCircle);
   float d=(b+sqrt(max(0.,b*b+k*(180.295-dot(toCircle,toCircle)))))/k;
   vec2 hit=local+d*v;
   float h=P.y+d*ray.y;
   vec3 env=atmosphere(normalize(vec3(ray.x,abs(ray.y),ray.z)))*.28;
   if(abs(hit.x)<7.8&&hit.y<3.&&h<6.418){
    env=metal*.44;
    if(h>.953&&(abs(hit.x)>1.25||h>4.871)){
     vec2 led=vec2(13.4274*asin(clamp(hit.x/13.4274,-1.,1.)),h);
     env=gateMd(led,.045+.074*(1.-fine))*vec3(.89,.84,.92);
    }
   }
   float fresnel=.16+.62*pow(1.-clamp(abs(view.y),0.,1.),3.);
   return vec3(.026,.038,.052)*(.35+.65*day)+env*fresnel;
 }
 if(kind>3.5){
   float fall=grainMd(vec2(st.x*78.,P.y*1.7+time*1.3));
   float band=smoothstep(.746,.755,P.y)*(1.-smoothstep(.776,.788,P.y));
   metal*=1.-band*.65;
   metal+=vec3(.06,.071,.09)*(.19+day)*(.2+.52*fall)*(1.-smoothstep(.009,.054,fwidth(st.x)));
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
