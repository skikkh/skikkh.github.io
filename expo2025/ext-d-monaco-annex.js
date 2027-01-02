// モナコ館の付属棟2つ。1階の丸いガラスの店（5-1、中心X32.46 Z-256.65）と、銀色の丸い棟（6-0、中心X22.86 Z-239.28）。
// 店は、離れて見る形と、近くの店内（hall-c10-*.js）を読み込むまでの間、にじんだ写真だった。継ぎ目、白い網点、奥の木のアーチ、筒形の灯りを式で描く。
// ガラスに刷られた街並みと色の丸は館内の部品が描くので、ここでは描かない。
// 根拠: 元の写真の展開（1cmごと）と、HETGALLERY（ヘットギャラリー）のモナコ館の昼1枚と夜3枚。
import {satin,nightMetal} from './ext-d-far.js'
const X=32.4638,Z=-256.651,f=x=>Number(x).toFixed(4)
const at='float lambert=sat(dot(n,sun));',end='if(any(isnan(result))'
// 筒形の灯り [向き(度), 中心からの距離, 上端]。下端は床の近く
const tubes=[[16.0,2.74,2.55],[18.5,2.62,2.80],[22.2,2.76,2.98],[24.5,2.60,2.68],[26.7,2.74,2.50],[28.6,2.62,2.30],[287.4,2.74,2.48],[291.0,2.76,2.64],[294.6,2.72,2.64],[298.7,2.74,2.47],[292.8,2.58,2.80],[296.6,2.58,2.72]]
const spots=tubes.map(([a,r,h])=>`vec3(${f(r*Math.cos(a*Math.PI/180))},${f(r*Math.sin(a*Math.PI/180))},${f(h)})`)
const glass=far=>`
  { // monacoAnnex
   vec2 qA=P.xz-vec2(${f(X)},${f(Z)});float rA=length(qA);${far?`
   // 離れて見る形は、庇とガラスが1つの筒（半径約4.1m）になっている。下の部分をガラスとして扱う
   if(rA>3.7&&rA<4.5&&P.y<3.72){qA*=3.043/rA;rA=3.043;}`:''}
   if(abs(n.y)<.3&&rA>2.90&&rA<3.16&&P.y>-.05&&P.y<3.76&&dot(n.xz,qA)>.8*rA){
    float angA=degrees(atan(qA.y,qA.x)),pxA=max(length(fwidth(P)),.0004);
    // 視線を店の中へ延ばす。白い台、木のアーチ、奥の壁、床、天井の順に近い物を取る
    vec3 dA=normalize(P-cameraPosition);float hA=max(dot(dA.xz,dA.xz),1e-5),bA=dot(qA,dA.xz);
    float backT=(-bA+sqrt(max(bA*bA-hA*(rA*rA-8.41),0.)))/hA,tA=backT;
    float roomA=texture2D(grain,vec2((P.x+dA.x*tA+P.z+dA.z*tA)*.031,(P.y+dA.y*tA)*.043)).g;
    vec3 dayA=vec3(.235,.215,.195)*(.72+.55*roomA),nightA=vec3(1.,.843,.77)*(.60+.34*roomA);
    if(dA.y<-1e-4){float t=(.06-P.y)/dA.y;if(t>0.&&t<tA){tA=t;dayA=vec3(.31,.30,.285);nightA=vec3(1.,.843,.77)*.46;}}
    if(dA.y>1e-4){float t=(3.62-P.y)/dA.y;if(t>0.&&t<tA){tA=t;dayA=vec3(.34,.335,.325);nightA=vec3(1.,.843,.77)*.72;}}
    float sA=bA*bA-hA*(rA*rA-5.0625);
    if(sA>0.)for(int i=0;i<2;i++){
     float t=(-bA+(i==0?-1.:1.)*sqrt(sA))/hA;if(t<=0.||t>=tA)continue;
     vec3 pA=P+dA*t;vec2 cA=pA.xz-vec2(${f(X)},${f(Z)});float gA=(fract((degrees(atan(cA.y,cA.x))-38.)/45.+.5)-.5)*45.;
     // 足元は細い柱、上へ行くほど左右へ開いて隣とつながる
     float upA=sat((pA.y-1.25)/2.05),halfA=3.6+18.9*(1.-sqrt(max(1.-upA*upA,0.))),wA=max(fwidth(gA),.05);
     if(wA>9.)wA=.4;
     float woodA=1.-smoothstep(halfA-wA*.5,halfA+wA*.5,abs(gA));
     if(woodA>.02){float ribA=.80+.20*smoothstep(.10,.28,abs(fract(abs(gA)/mix(1.2,3.8,upA))-.5)*2.);
      vec3 w=vec3(.43,.265,.175)*ribA*(.86+.28*texture2D(grain,vec2(gA*.07,pA.y*.21)).g);
      dayA=mix(dayA,w,woodA);nightA=mix(nightA,vec3(1.,.66,.42)*ribA*(.62+.30*upA),woodA);if(woodA>.5)tA=t;}
    }
    {float s=bA*bA-hA*(rA*rA-1.21);if(s>0.){float t=(-bA-sqrt(s))/hA,y=P.y+dA.y*t;if(t>0.&&t<tA&&y>.06&&y<1.02){tA=t;float e=smoothstep(.90,.93,y);dayA=vec3(.56,.56,.55)*mix(.80,1.12,e);nightA=vec3(1.,.843,.77)*mix(.62,.92,e);}
      if(dA.y<-1e-4){float u=(1.02-P.y)/dA.y;vec2 c=qA+dA.xz*u;if(u>0.&&u<tA&&dot(c,c)<1.21){tA=u;dayA=vec3(.64,.64,.63);nightA=vec3(1.,.843,.77)*.95;}}}}
    {vec3 tubA[${tubes.length}];${spots.map((s,i)=>`tubA[${i}]=${s};`).join('')}
     for(int i=0;i<${tubes.length};i++){
      float t=dot(tubA[i].xy-qA,dA.xz)/hA;if(t<-.02||t>tA)continue;
      vec2 c=qA+dA.xz*t-tubA[i].xy;float o=length(c),y=P.y+dA.y*t,k=1.-smoothstep(.046-pxA*.6,.046+pxA*.6,o);
      float barA=k*step(.34,y)*step(y,tubA[i].z),rodA=(1.-smoothstep(.007,.007+pxA,o))*step(tubA[i].z,y)*min(1.,.014/pxA);
      float yA=sat((y-.5)/2.1),roundA=.62+.38*sqrt(max(1.-o*o/.00212,0.));
      dayA=mix(dayA,mix(vec3(.46,.44,.52),vec3(.38,.51,.56),yA)*roundA,barA*.92);nightA=mix(nightA,mix(vec3(.92,.86,1.),vec3(.76,.93,1.),yA)*(.80+.26*roundA),barA);
      dayA=mix(dayA,vec3(.10),rodA);nightA=mix(nightA,vec3(.22,.19,.17),rodA);
     }}
    // 白い網点。上と下は塗りつぶし、中へ向かって点の抜けが大きくなる
    float fritA=max(smoothstep(2.98,3.40,P.y),1.-smoothstep(.74,1.04,P.y));
    vec2 gridA=vec2(radians(angA)*3.043,P.y)/.036;gridA=vec2(gridA.x+gridA.y,gridA.x-gridA.y)*.5;
    float fwA=max(fwidth(gridA.x),fwidth(gridA.y));if(fwA>4.)fwA=1.;
    float holeA=.74*sqrt(max(1.-fritA,0.)),dotA=smoothstep(holeA-fwA*.6-.01,holeA+fwA*.6+.01,length(fract(gridA)-.5));
    float whiteA=mix(dotA*step(.002,fritA),fritA,smoothstep(.30,.80,fwA));whiteA=max(whiteA,smoothstep(.985,1.,fritA));
    float skyA=.62+.38*sat(dot(n,sun)*.6+.5);
    dayA=mix(dayA,vec3(.76,.778,.77)*skyA,whiteA);nightA=mix(nightA,vec3(1.,.843,.77)*.70,whiteA);
    // ガラスの継ぎ目は22.4度ごと。本館と接する側に濃い灰色の柱が2本
    float jA=abs(fract((angA-9.8)/22.4+.5)-.5)*22.4*.0531,lineA=(1.-smoothstep(.007,.007+pxA*.7,jA))*min(1.,.016/pxA);
    if(angA<-80.||angA>190.)lineA=0.;
    dayA*=1.-.62*lineA;nightA*=1.-.80*lineA;
    float a360=mod(angA+360.,360.);
    if(a360>210.3&&a360<217.1||a360>268.6&&a360<279.8){dayA=vec3(.30,.315,.31)*skyA;nightA=vec3(.10,.10,.105);}
    vec3 rayA=reflect(-view,n);float edgeA=pow(1.-sat(abs(dot(view,n))),5.);
    vec3 envA=rayA.y>.02?atmosphere(rayA)*.84:vec3(.40,.39,.37);
    vec3 outA=mix(dayA,envA,(.055+.70*edgeA)*(1.-.75*whiteA));
    result=mix(outA*mix(1.,.30,after),nightA*mix(.92,1.,1.-edgeA),power);
   }
  }
`
// 銀色の丸い棟。外板の輪は中心が2つ（渦巻き形に重なる）。前の式が外れていた細い側も同じ金属にし、横の継ぎ目2本と足元の影を足す。
const drum=`
  { // monacoAnnex
   vec2 qB=P.xz-vec2(22.855,-239.277),qC=P.xz-vec2(23.097,-239.515);float rB=length(qB),rC=length(qC),aB=degrees(atan(qB.y,qB.x));
   bool inB=abs(rB-3.871)<.25,inC=rC>4.95&&rC<5.45&&aB<-12.&&aB>-78.;
   if(abs(n.y)<.25&&(inB||inC)&&P.y>-.05&&P.y<10.6){
    vec2 qD=inB?qB:qC;float rD=length(qD),pD=max(length(fwidth(P)),.0004),aD=degrees(atan(qD.y,qD.x));
    float sideD=sign(dot(n.xz,qD));
    if(inB&&length(P.xz-vec2(23.51,-239.85))<3.6&&sideD>0.){
     vec3 cn=normalize(vec3(qD.x,0.,qD.y)/rD+vec3(0.,.010*sin(P.y*1.7+aD*.157),0.)),ray=reflect(-view,cn);
     float az=atan(ray.z,ray.x),lump=texture2D(grain,vec2(az*.35,.21)).g;
     vec3 low=mix(vec3(.455,.40,.345)*(.85+.3*lump),vec3(.255,.25,.24)*(.80+.40*lump),smoothstep(.02,-.22,ray.y));
     float dimM=smoothstep(.04,-.08,ray.y)*smoothstep(.15,-.25,ray.z); // monacoDim
      vec3 deepM=mix(vec3(.325,.218,.166),vec3(.260,.228,.162),smoothstep(-.03,-.32,ray.y))*(.72+.55*lump);
     low=mix(low,deepM,dimM);
     ${satin}
     vec3 env=mix(satinD*.86,low,1.-smoothstep(.02,.36,ray.y));
     ${nightMetal}
     result=mix(mix(env,vec3(.60,.64,.68),.15*(1.-.85*dimM))*mix(1.,.30,after),nightN,power);
     float seamD=abs(fract(aD*.017453*rD/1.22+.5)-.5)*1.22;
     result*=1.-.34*(1.-smoothstep(.004,.004+pD,seamD))*min(1.,.010/pD);
    }
    float rowD=min(abs(P.y-3.30),abs(P.y-6.90));
    result*=1.-.50*(1.-smoothstep(.006,.006+pD,rowD))*min(1.,.014/pD);
    result*=1.-.42*(1.-smoothstep(.03,.12,P.y));
   }
  }
`
export function monacoAnnex(meshes,far=false){
 let c=0
 for(const o of meshes){
  const m=o.material,l=String(o.userData?.label||'')
  if(!m?.fragmentShader?.includes(end)||!m.fragmentShader.includes(at)||m.fragmentShader.includes('monacoAnnex'))continue
  const key=/^[23]-(\d+)/.exec(l)?.[1]??String(o.userData?.group??'')
  const code=(key!=='6'?glass(far):'')+(key!=='5'?drum:'')
  m.fragmentShader=m.fragmentShader.replace(end,()=>code+'  '+end);m.needsUpdate=true;c++
 }
 return c
}
