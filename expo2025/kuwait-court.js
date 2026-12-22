import {entryMark27} from './kuwait-name.js'
// sbp 35/41、LAVA 0349、6月公開の散策105～126秒。敷地内の既存の階段状の天端を使用。
import {parts27,turn} from './kuwait-parts.js'
import {west27,east27} from './kuwait-path.js'
import {cafeEdge27} from './kuwait-level.js'
import {glass27} from './kuwait-service.js'
const cream=[.92,.9,.87],alloy=[.66,.686,.7,1],lightLine=[1,.88,.69,2]
const outside=`
 float wash27=.81+.16*diffuse+.06*N.y;
 float spec27=pow(sat(dot(reflect(-V,N),sun)),28.);
 rgb=col*wash27*mix(vec3(1.),vec3(.33,.303,.274),late);
 if(k>.5&&k<1.5)rgb+=vec3(.21*glint+.33*spec27)*(1.-late*.8);
 if(k>1.5&&k<2.5)rgb=mix(col*(z<4.?1.31:.82),col*1.94,late);
 if(k>2.5)rgb*=.85+.15*grain27(floor(vec2(x+z*.72,y-z*.42)*57.));
 if(k>3.5){
  float shadow27=smoothstep(45.,54.,z);
  float edge27=exp(-abs(z-62.7)*3.5)*exp(-abs(x-2.4)*.193);
  rgb=col*mix(.711,.918,shadow27)*mix(vec3(1.),vec3(.34,.314,.36),late)+vec3(.829,.614,.307)*late*edge27;
  if(x>11.&&z>56.){
   vec2 a27=abs(vec2(x-13.427,z-57.379))-vec2(.22,1.379);
   vec2 b27=abs(vec2(x-13.118,z-56.358))-vec2(.24,.389);
   vec2 c27=abs(vec2(x-12.721,z-56.012))-vec2(.184,.207);
   float foot27=min(length(max(a27,vec2(0.))),min(length(max(b27,vec2(0.))),length(max(c27,vec2(0.)))));
   rgb+=vec3(.46,.287,.13)*late*exp(-9.*foot27);
  }
  rgb+=vec3(.044*grain27(floor(vec2(x,z)*167.)));
 }
`
export function court27(meshes,light,base){
 const {beam,box,face,grid,ball,finish}=parts27(meshes,light,base)
 let seed=27105
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function palm(x,y,z,h,fan,spread=0){
  const lean=fan?.14:spread
  const top=[x+lean,y+h,z]
  beam([.307,.228,.173,3],[x,y,z],top,fan?.135:.082,9,fan?.119:.06)
  if(!fan)for(let i=0;i<16;i++){
   const f=.93-.038*i
   beam([.348,.274,.194,3],[x+lean*f,y+h*f,z],[x+lean*(f+.017),y+h*(f+.017),z],.066+.011*i/16,6,.097)
  }
  for(let j=0;j<14;j++){
   const a=j*turn/14+(fan?0:.173*Math.sin(j*3.681+x*4.361)),l=h*(.296+.216*rand()),rise=.13+rand()*.72
   const arc=fan?.64:.96+.161*Math.sin(j*2.36)
   const p=(f,t=0,b=0)=>[top[0]+Math.cos(a)*l*f-Math.sin(a)*t,top[1]+l*((rise+(fan?0:.222))*f-arc*f*f)+b,top[2]+Math.sin(a)*l*f+Math.cos(a)*t]
   const col=[.17+rand()*.13,.31+rand()*.17,.161+rand()*.08]
   if(fan){
    beam([.38,.335,.182],top,p(.65),.018,4)
    for(let k=-6;k<=6;k++)face(col,p(.56),p(.94-.006*k*k,k*.049,-.06),p(1-.006*k*k,k*.049+.044))
   }else{
    const hue=.7+.264*Math.sin(j*1.68+x)
    col[0]+=.221*hue;col[1]+=.102*hue;col[2]-=.025*hue
    for(let j=0;j<5;j++)beam(col,p(j/5),p((j+1)/5),.013,4,.009)
    for(let i=0;i<26;i++)for(const s of [-1,1]){
     const t=.14+i*.031,w=(.207+.042*Math.sin(3*i+5*j))*Math.sin(t*Math.PI)
     face(col,p(t),p(t+.124,s*w,-w*(.79+.6*t)),p(t+.034))
    }
   }
  }
 }
 // 館名の後ろ。手前の株と左の列の二本は形の異なる葉。
 // sbp正面とBeWunder 64。三本の幹は植え枡の内側から少しずつ違う方向に傾く。
 palm(.843,.576,61.277,2.863,false,-.193)
 const resume=seed
 palm(.402,.576,61.351,2.098,false,-.472)
 palm(1.374,.576,61.494,2.217,false,.224)
 seed=resume
 for(const [x,z,h]of [[-12.47,12.71,5.12],[-12.37,27.69,4.87]])palm(x,.15,z,h,true)
 function foliage(x,y,z,size){
  for(let i=0;i<5;i++){
   const a=rand()*turn,r=size*(.4+rand()*.6),w=r*.154
   face([.21+rand()*.11,.35+rand()*.13,.185+rand()*.12],
    [x,y-.024,z],[x+w*Math.sin(a),y,z-w*Math.cos(a)],
    [x+r*Math.cos(a),y+.65*r+rand()*.1,z+r*Math.sin(a)])
  }
 }
 // 各花壇の外壁に沿う帯、土面、両側の縁。天端座標は52の立体を断面で確認。
 function bed(row,n){
  let last
  for(const [x,y,z,w] of row){
   if(last){
    const [u,h,d,b]=last
    const A=(t,f,e)=>[u+(x-u)*t+f*(b+(w-b)*t),h+(y-h)*t+e,d+(z-d)*t]
    face([.27,.216,.163,3],A(0,0,.062),A(1,0,.062),A(1,1,.062),A(0,1,.062))
    for(const f of [0,1]){
     face(cream,A(0,f,-.068),A(1,f,-.068),A(1,f,.146),A(0,f,.146))
     beam(cream,A(0,f,.14),A(1,f,.14),.033,5)
     beam(lightLine,A(0,f,.137),A(1,f,.137),.015,4)
    }
    for(let j=0;j<n;j++)foliage(...A(rand(),.13+.74*rand(),.053),.12+rand()*.108)
   }
   last=[x,y,z,w]
  }
 }
 bed([[-5.41,1.02,53,.385],[-6.28,1.49,51,.78],[-7.87,1.84,49,1.76],[-8.97,2.38,47,1.83],[-9.84,2.94,45,2.12],[-10.65,3.48,43,2.73],[-10.91,3.98,41,3.64],[-10.65,4.29,39,4.12],[-10.01,4.46,37,4.14]],45)
 bed([[-1.82,1.03,55,.41],[-1.78,1.98,53,.91],[-1.43,2.81,51,1.12],[-1.24,3.29,49,1.09]],26)
 bed([[-3.87,2.42,51,.48],[-4.48,3.31,49,.73],[-5.47,3.81,47,.41],[-5.26,4.24,45,.71]],24)
 // 外側の植樹帯と根元の草。西のサービス路を越えない。
 bed([[-13.05,.02,6.1,1.17],[-13.05,.02,12.8,1.17],[-13.05,.02,19,1.17],[-13.05,.02,25,1.17],[-13.05,.02,31,1.17],[-13.05,.02,36,.786]],61)
 for(let j=0;j<48;j++)foliage(.37+rand()*1.18,.72,61.03+rand()*.89,.29)
 // 植え枡と腰壁の間。折返しの線は実写で確認できる列に限定する。
 const road=[.887,.809,.714,4]
 function boundary(row,d){
  const i=row.findIndex(p=>p[0]>=d)
  if(i<=0)return row[i===0?0:row.length-1][1]
  const [z,b]=row[i-1],[r,c]=row[i]
  return b+(c-b)*(d-z)/(r-z)
 }
 // 205の左の基壇と砂色の床の境。折れ点は基壇の内側。
 const westEdge=[[20,-11.89],[21,-12.36],[22,-12.32],[24,-11.95],[26,-11.84],[34,-11.84],
  [36,-12.14],[38,-12.61],[40,-12.93],[41,-12.96],[42,-12.87],[43,-12.66],[44,-12.31],[45,-11.94],
  [46,-11.83],[47,-12.05],[50,-13.32],[51,-13.736],[52,-13.73],[53,-13.26],[54,-12.81],[55,-12.33],[56,-11.59]]
 const line=[[2.94,-8.92,-3.46],[4.8,-11.87,-3.43],[6,-11.89,-4.4]]
 for(let d=7;d<=55;d++)line.push([d,Math.min(-11.84,boundary(west27,d)-.47),d<43?boundary(east27,d)+1.23:boundary(east27,d)+.91])
 line.push([56,-11.59,-4.69])
 for(let j=1;j<line.length;j++){
  const [d,a,b]=line[j-1],[z,s,t]=line[j]
  const u=d<20?a:Math.min(a,boundary(westEdge,d))
  const v=z<20?s:Math.min(s,boundary(westEdge,z))
  // RH3219_0098 と sbp 35。中央の壁、舞台の両側からカフェまで同じ仕上げ。
  const right=(x,y)=>y>=41?boundary(cafeEdge27,y)-.737:x
  face(road,[u,.024,d],[right(b,d),.024,d],[right(t,z),.024,z],[v,.024,z])
  if(z>6){
   const center=(x,y)=>.37*x+.63*y
   beam([.484,.374,.311],[center(a,b),.024,d],[center(s,t),.024,z],.016,4)
  }
 }
 // 敷地端は10-3のポールの列より手前の歩道に出さない。
 face(road,[-11.59,.024,56],[13.65,.024,56],[13.65,.024,64.06],[-11.38,.024,64.73])
 for(const [x,d,h,r]of [[-12.05,24.74,.16,.092],[-12.43,32,.14,.082],[-12.01,16.3,.18,.094]]){
  beam(alloy,[x,.04,d],[x,h,d],.035)
  ball([.284,.281,.24],x,h,d,r,.042,r)
 }
 // RH3219_0002。白壁の段の下にも前庭と連続する砂色の床がある。
 face(road,[13.135,.024,34.79],[13.54,.024,34.79],[13.65,.024,56],[13.135,.024,56])
 // 右手、カフェを挟む植え込み。内側は52の天端、外側は205の斜めの天端。
 bed([[5.43,2.93,34.2,.724],[5.35,3.12,36.4,.775],[5.02,3.427,38.6,.774],[5.13,3.633,40.8,1.18],[6.149,3.445,43,1.095],[7.094,2.944,45.2,1.129],[7.738,2.39,47.4,1.034],[8.244,1.731,49.6,1.107],[8.81,1.112,51.8,.805]],42)
 bed([[4.455,3.203,34.2,.506],[4.137,3.536,36.4,.48],[4.051,3.861,38.6,.482],[4.159,4.132,40.8,.477],[4.837,3.941,43,.556],[5.36,3.632,45.2,.774],[5.364,3.207,47.4,.495]],29)
 bed([[12.492,1.432,42,.495],[11.963,1.341,43,.99],[11.683,1.15,45,1.323],[11.796,1.075,47,1.21],[12.069,1.03,49,.945],[12.327,.975,51,.701],[12.516,.918,53,.506],[12.568,.872,55,.441]],54)
 // RH3219_0002 と 0093。外縁にはもう一列の細い植え溝、両側の灯り。
 const trench=[[13.321,2.277,34.8],[13.35,1.852,40.697],[13.375,1.486,46.606],[13.431,.836,58.68]]
 for(let j=1;j<trench.length;j++){
  const [a,b,c]=trench[j-1],[x,y,z]=trench[j]
  const at=(t,u=0,h=0)=>[a+(x-a)*t+u,b+(y-b)*t+h,c+(z-c)*t]
  face([.299,.232,.172,3],at(0,-.104,.013),at(1,-.104,.013),at(1,.104,.013),at(0,.104,.013))
  for(const sign of [-1,1]){
   const l=sign*.113
   beam(cream,at(0,l,.017),at(1,l,.017),.027)
   beam(lightLine,at(0,sign*.179,.012),at(1,sign*.179,.012),.009,5)
  }
  for(let k=0;k<(z-c)*16;k++){
   const t=rand()
   for(let l=0;l<5;l++){
    const s=(rand()-.5)*.175,d=(rand()-.5)*.32,r=rand()*.15+.071
    const col=[.26+rand()*.156,.36+rand()*.15,.144+rand()*.103]
    const end=Math.min(1,t+r*.43/(z-c))
    face(col,at(t,s,.011),at(t,s+.025,.011),at(t,s+d*.5+.014,r-.012),at(t,s+d*.5,r))
    face(col,at(t,s+d*.5,r),at(t,s+d*.5+.014,r-.012),at(end,s+d,.035))
   }
  }
 }
 // 設計昼夜と別0。カフェ前の木は二つの植え溝の間で分枝する。
 const trunk=[.417,.34,.253,3]
 const start=[12.512,1.19,45.462],fork=[12.564,2.612,45.433]
 beam(trunk,start,fork,.095,9,.071)
 for(let j=0;j<12;j++){
  const a=j*2.4,r=.3+rand()*.52,h=1.22+rand()*.99
  const tip=[fork[0]+r*Math.cos(a),fork[1]+h,fork[2]+r*Math.sin(a)]
  beam(trunk,fork,tip,.038,6,.019)
  for(let k=0;k<4;k++){
   const q=a+rand()*2.98-1.49,w=.36+rand()*.599
   const end=[tip[0]+w*Math.cos(q),tip[1]+.56+rand()*1.22,tip[2]+w*Math.sin(q)]
   beam(trunk,tip,end,.018,5,.007)
   for(let m=0;m<4;m++){
    const a=q+m*1.51
    const p=[end[0]+Math.cos(a)*.25,end[1]+.18+rand()*.393,end[2]+Math.sin(a)*.25]
    beam(trunk,end,p,.007,4,.002)
    foliage(...p,.104+rand()*.16)
   }
  }
 }
 // RH3219_0002。幕の背後にのぞく細い葉。下の列と上の列を段床の測点に置く。
 for(const [x,y,z]of [[5.82,2.56,49.02],[6.33,2.39,48.96],[6.55,2.24,49.36],[7.03,2.13,49.02],[7.4,1.9,49.41],[7.57,1.63,50.06],[6.18,2.77,48.22],[5.74,2.82,48.44],[5.28,2.88,48.63]]){
  for(let i=0;i<6;i++){
   const a=turn*i/6,r=.083+.095*rand(),h=.108+.102*rand()
   const end=[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r]
   beam([.334,.283,.154],[x,y-.03,z],end,.005,4)
   foliage(...end,.102+rand()*.092)
  }
 }
 finish('前庭と列の植栽',86,outside)
 // 左側の折返し。上端は勾配に沿って進む。
 const curve=[[-9.53,1.72,21],[-9.47,2.11,24],[-9.34,2.68,27],[-9.045,3.45,30],[-9.03,4,32],[-9.44,4.33,34.42],[-9.82,4.44,35.92],[-10.07,4.42,36.89],[-10.67,4.31,38.8],[-10.96,4.01,40.78]]
 const rail=(a,h)=>[a[0]+.12,a[1]+h,a[2]]
 for(let i=1;i<curve.length;i++){
  const a=curve[i-1],b=curve[i]
  for(const h of [.025,1.01,1.11])beam(alloy,rail(a,h),rail(b,h),.019)
  for(const h of [.843,.929])beam(alloy,rail(a,h),rail(b,h),.008,4)
  beam(alloy,rail(a,0),rail(a,1.115),.018)
 }
 entryMark27(face)
 // 灯具と列の端の押しボタン。
 box(cream,-9.47,.998,25.7,.184,.561,.317)
 beam([.64,.05,.041],[-9.56,1.06,25.7],[-9.615,1.06,25.7],.091,12)
 ball([.73,.023,.03],-9.614,1.06,25.7,.036,.082,.082,12,7)
 for(const [x,y,z]of [[-7.49,5.56,4.8],[-6.24,5.56,4.8],[-4.99,5.56,4.8]]){
  beam(alloy,[x,y,z],[x,y+.088,z],.083,10)
  ball(lightLine,x,y,z,.069,.018,.069,10,4)
 }
 finish('手摺・列・入口照明',64,outside)
 for(let i=1;i<curve.length;i++){
  const a=curve[i-1],b=curve[i]
  face(alloy,rail(a,.023),rail(a,.83),rail(b,.83),rail(b,.023))
 }
 finish('植栽脇の手摺のガラス',65,glass27,true)
}

// 敷地内の見付けと鏡仕上げ。列の進行に対する向かいの縦材と天井の反射方向を分離。
export function finish27(base){
 const mat=base.material,tag='if(any(isnan(result))'
 if(!mat.fragmentShader.includes(tag))return
 mat.fragmentShader=mat.fragmentShader.replace(tag,`
  if(building==65.){
   vec2 q27=P.xz-vec2(99.24572,26.77737);
   float u27=dot(q27,vec2(.952521,.304473)),d27=dot(q27,vec2(-.304473,.952521));
   float fade27=max(after,night);
   float gloss27=pow(1.-sat(dot(n,view)),3.);
   if(d27>35.&&P.y>7.1){
    if(n.y<.15){
     vec3 veil27=mix(vec3(.775,.765,.727),mix(vec3(.412,.46,.985),vec3(1.17,.511,.286),dream),fade27);
     result=mix(result,veil27,.91);
    }else result=mix(result,vec3(.81,.809,.808)*(.72+.19*n.y)*mix(1.,.28,fade27),.41);
   }
   if(d27>5.5&&d27<51.4&&P.y<7.02&&P.y>.01){
    float under27=1.-smoothstep(.0,.26,P.y);
    float shading27=.74+.074*dot(n,sun)+.11*n.y-.146*under27;
    vec3 stone27=vec3(.966,.94,.896)*shading27;
    vec3 pool27=vec3(.54,.413,.263)*(.63+.39*max(0.,n.y))+vec3(.41,.225,.096)*exp(-abs(P.y-.109)*5.);
    if((d27<33.||d27>43.8&&d27<49.18&&u27< -7.74&&P.y<2.64)&&u27< -3.4&&u27> -10.05&&P.y<3.44&&abs(n.y)<.41){
     vec3 ref27=reflect(-view,n);
     float run27=dot(ref27.xz,vec2(.95252,.30447));
     float len27=(u27+17.36)/max(.07,-run27);
     float vane27=d27+len27*dot(ref27.xz,vec2(-.30447,.95252));
     float high27=P.y+ref27.y*len27;
     float inset27=smoothstep(.068,.15,fract(vane27*1.24))*(1.-smoothstep(.72,.82,fract(vane27*1.24)));
     vec3 bronze27=mix(vec3(.278,.181,.121),vec3(.726,.522,.352),inset27);
     bronze27=mix(vec3(.384,.342,.29),bronze27,smoothstep(.0,.45,high27));
     bronze27=mix(bronze27,vec3(.618,.63,.68),smoothstep(6.,10.,high27));
     float seam27=1.-smoothstep(.003,.018+dist*.00038,abs(fract((d27+.08)*.864+.5)-.5));
     stone27=mix(stone27,bronze27,.88)*(.98-.39*seam27);
     pool27=bronze27*vec3(.683,.514,.36);
     if(d27>43.8){
      stone27=mix(stone27,vec3(.515,.541,.568),.48);
      if(u27< -9.682+.495*(d27-45.54))stone27=vec3(.107,.106,.104);
     }
    }
    if(u27<12.6&&((d27>34.&&P.y<5.1)||(u27< -3.4&&u27> -10.3&&P.y<4.8))){
     float retain27=u27< -6.?.011:.137;
     result=mix(mix(stone27,pool27,fade27),result,retain27);
    }
   }
   // 追補の来場写真。白い扉から階段へ回り込む壁。折れ目で影を切らない。
   if(u27>4.67&&d27>32.&&d27<49.61&&P.y>.01&&P.y<4.14&&abs(n.y)<.61){
    float a27=smoothstep(32.,35.,d27)*(1.-smoothstep(10.12,10.62,u27));
    float shell27=exp(-9.2*abs(P.y-.123));
    result=mix(result,vec3(.871,.834,.771)*(.989-.243*shell27+.078*dot(n,sun)),a27*(1.-fade27)*.855*smoothstep(5.48,6.14,u27));
   }
   // RH3219_0093とBeWunder 64。舞台と背の曲面に届く暖色の光。
   if(u27>.73&&u27<9.31&&d27>49.67&&d27<56.08&&P.y>.17&&P.y<3.27){
    vec2 stage27=vec2(u27-4.71,d27-52.81);
    float pool27=exp(-.12*stage27.x*stage27.x-.27*stage27.y*stage27.y);
    if(abs(P.y-.332)<.005&&abs(n.y)>.82){
     vec2 lightBar27=stage27-vec2(u27<5.?-1.57:2.401,u27<5.?2.383:2.631);
     float slope27=u27<5.?.43:-.46;
     float shade27=exp(-19.*abs(lightBar27.y-slope27*lightBar27.x))*(1.-smoothstep(.42,.54,abs(lightBar27.x)));
     vec3 day27=mix(result,vec3(.823,.761,.679),.46);
     result=mix(day27,vec3(.476,.385,.316)+vec3(.618,.431,.301)*pool27,fade27)*(1.-.41*shade27);
    }else if(abs(n.y)<.62&&P.y>.318&&d27<53.52){
     float wash27=.66+.34*exp(-.18*abs(u27-4.2)-.5*abs(P.y-1.72));
     result=mix(result,vec3(.977,.739,.527)*wash27,.79*fade27);
    }
   }
   if(u27>.59&&u27<9.26&&d27>49.68&&d27<56.099&&P.y>.306&&P.y<3.08){
    vec2 point27=vec2(u27,d27);
    float mark27=length((vec2(u27,P.y)-vec2(2.33,1.793))*vec2(1.,1.29));
    float bend27=abs(d27-50.23-.113*(u27-4.328)*(u27-4.328));
    if(abs(n.y)<.63&&d27<53.543&&P.y>.321){
     float toe27=exp(-11.*abs(P.y-.332));
     float gap27=exp(-6.*abs(u27-3.055))+exp(-8.*abs(u27-4.587));
     vec3 day27=vec3(.861,.809,.666)*(.963+.081*dot(n,sun));
     float a27=.139+.441*smoothstep(1.4,3.2,P.y);
     result=mix(result,day27,(1.-fade27)*a27)*(.982-.283*toe27-.173*gap27);
     result+=vec3(.267,.179,.079)*fade27*exp(-3.26*mark27*mark27);
    }
    if(abs(P.y-.332)<.004&&abs(n.y)>.82){
     float near27=min(length(point27-vec2(1.873,51.153)),length(point27-vec2(3.292,50.721)));
     float far27=min(length(point27-vec2(6.84,50.963)),length(point27-vec2(7.953,52.196)));
     vec2 edge27=abs(point27-(u27<5.?vec2(1.736,52.527):vec2(8.122,53.453)));
     float box27=length(max(vec2(0.),edge27-vec2(.191,.245)));
     float foot27=exp(-6.33*min(min(near27,far27),box27));
     result*=.994-.498*foot27-.153*exp(-5.*bend27);
    }
   }
   // 6月4日の階段、7月の手摺・蹴込み。左の曲面と天井は明るい象牙色。
   // 入口から階段を見上げたときの3866・3888面。上縁の傾斜を覆うところまで膜を続ける。
   bool roof27=u27>-.37&&d27<19.&&n.y<-.62&&P.y>9.25&&P.y<10.59;
   if((roof27||(u27>3.52&&P.y<9.87))&&d27>-.001&&d27<34.&&P.y>.03&&u27<13.32){
    float rim27=smoothstep(12.22,12.36,u27)*(1.-smoothstep(12.72,12.88,u27));
    float board27=1.-smoothstep(.004,.014+.0004*dist,abs(fract(d27*.398+.5)-.5));
    float front27=abs(dot(n.xz,vec2(-.304473,.952521)));
    float steps27=step(P.y,6.734)*step(5.38,u27)*step(9.442,d27)*step(.68,max(max(front27,abs(n.y)),step(8.4,u27)*step(u27,13.3)*step(.09,front27)));
    vec3 side27=mix(vec3(.905,.895,.87),vec3(.855,.761,.639),steps27);
    vec3 late27=mix(vec3(.538,.459,.403),vec3(.437,.514,.874),smoothstep(17.,31.,d27));
    float color27=.876+.092*n.y+.059*dot(n,sun)-.076*board27*step(8.4,P.y);
    result=mix(side27*color27,late27*(.68+.22*n.y),fade27);
    if(P.y>6.72&&u27>9.89&&u27<12.349&&abs(d27-9.705)<.086)result=mix(result,vec3(.694,.608,.547),.542-.312*fade27);
    if(abs(P.y-6.73)<.008&&abs(n.y)>.87&&d27<9.45){
     bool near27=d27<2.272;
     vec2 pad27=near27?vec2(u27-(u27<6.11?5.18:7.054),d27-1.05):vec2(abs(u27-5.557)-.577,d27-3.51);
     if(near27&&u27>=6.11)pad27=pad27.yx;
     vec2 feet27=abs(vec2(pad27.x,abs(pad27.y)-.64))-vec2(.181,.177);
     float table27=exp(-4.1*length(pad27));
     float desk27=length(vec2(u27-9.193,d27-.885)*vec2(.47,1.));
     float chair27=exp(-20.*length(feet27));
     float padEdge27=abs(u27-12.387-.244*sin(1.547*d27-2.215))-.385;
     float seat27=length(max(vec2(padEdge27,abs(d27-3.987)-2.16),vec2(0.)));
     float wall27=exp(-3.3*d27)+exp(-7.*abs(u27-12.861))+.91*exp(-7.11*seat27);
     float edge27=smoothstep(6.,13.,u27);
     result=mix(result,vec3(.883,.839,.76)*(.904+.126*edge27),.619*(1.-fade27));
     result*=1.-.41*table27-.332*chair27-.312*exp(-4.22*max(0.,desk27-.34))-.212*wall27;
    }
    if(steps27>.5&&P.y>1.02&&d27>9.45){
     float lip27=fract((P.y-.028)*6.66667);
     float gap27=1.-smoothstep(.0,.351,min(lip27,1.-lip27));
     float sun27=smoothstep(7.,12.6,u27);
     float stone27=fract(sin(dot(floor(vec2(u27,d27-P.y)*118.),vec2(21.94,4.58)))*436.95);
     result*=.967+.105*sun27+.023*stone27-(.083+.089*gap27)*(1.-abs(n.y));
     result+=vec3(.028,.056,.11)*gloss27*sun27*abs(n.y);
    }
    // 軒天の白い膜。中央の光が透ける帯、横桟と柱側。階段の写真と見下ろしの両方で確認。
    if(P.y>8.09&&n.y<-.66){
     float panel27=abs(fract((u27-6.773)*.357+.5)-.5);
     float joint27=1.-smoothstep(.003,.007+.00028*dist,panel27);
     float outer27=smoothstep(6.3,12.591,u27);
     float transverse27=abs(fract((d27-12.478)/5.605+.5)-.5);
     float beam27=1.-smoothstep(.009,.021+.00023*dist,transverse27);
     float band27=.84+.155*outer27+.058*sin(.962*d27)-.118*beam27-.089*joint27-.035*board27;
     vec3 cloth27=mix(vec3(.976,.903,.744),vec3(.982,.963,.908),outer27);
     result=mix(result,cloth27*band27,.91-.68*fade27);
    }
    // 斜めの蹴込みも同じ砂色。柱だけを円形の断面で抜き、横の段床に金属色を落とさない。
    float axis27=mod(d27-12.478+2.804,5.608)-2.804;
    if(rim27>.6&&length(vec2(u27-12.515,axis27))<.202&&abs(n.y)<.38){
     result=vec3(.607,.63,.652)*(.68+.237*gloss27+.116*dot(n,sun))*(1.-.48*fade27);
    }
   }
   if(abs(d27-2.955)<.013&&u27> -8.99&&u27< -3.35&&P.y<5.65){
    // 4K 130秒。館名の壁は幅約53cm・高さ約1.8mの灰色の板で、目地だけが細く明るい。灯りは文字の裏の縁だけ。
    vec2 tile27=abs(fract(vec2((u27+3.35)/.53,(P.y-.05)/1.82)+.5)-.5)*vec2(.53,1.82);
    float seam27=1.-smoothstep(.002,.007+.0007*dist,min(tile27.x,tile27.y));
    float cone27=exp(-2.1*abs(u27+6.19)-2.3*abs(P.y-2.17));
    result=vec3(.512,.488,.455)*(.93+.022*P.y+.085*seam27)*mix(1.,.72,fade27)+vec3(.13,.09,.035)*cone27;
   }
  }
  `+tag)
}
