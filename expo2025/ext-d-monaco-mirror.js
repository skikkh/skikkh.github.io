// モナコ館の北西の壁の鏡と、足元の白い立体文字 MONACO。
// 根拠: Wikimedia Commons の Osaka Expo2025 Monaco Pavilion（Midoka2、リングの上から）と、協会の360度実写755番（夕方）。
// 壁の右上は鏡、斜めの境目の左下は細かい筋目のつや消し。鏡には、ひし形の枠と、三つの中心をもつ同心の線の模様がある。
// 立体文字は協会の484番（朝）と EXPO2025 Principality of Monaco Pavilion（Barsaka2、曇り）の視線の交点に置く。
import * as T from './lib/three.module.min.js'
import {glyphLoops} from './ext-l-ink.js'
const seen=`
  vec3 monacoSeen(vec3 p,vec3 r){
   vec3 c=atmosphere(vec3(r.x,max(r.y,.015),r.z))*.80;
   float qa=dot(r.xz,r.xz)+1e-6,qb=dot(p.xz,r.xz),qc=dot(p.xz,p.xz)-92416.,tR=qc<0.?(-qb+sqrt(qb*qb-qa*qc))/qa:1e5,yR=p.y+r.y*tR,tF=r.y<-.0005?(p.y-.03)/-r.y:1e5;
   // 西隣のトルコ館。東を向く赤い縦桟の壁と白い屋根
   float tW=r.x<-.001?(p.x-21.5)/-r.x:1e5;vec3 hW=p+r*tW;bool shed=tW<min(tR,tF)&&hW.y<4.6&&hW.z<-262.&&hW.z>-291.;
   if(shed)c=vec3(.36,.012,.022)*(.62+.55*step(.45,fract(hW.z*2.6)));
   else if(tF<tR&&tF<400.){
    vec2 g=p.xz+r.xz*tF;c=vec3(.50,.49,.47)*(.86+.28*texture2D(grain,g*.09).g);
    float bed=smoothstep(.0,.35,texture2D(grain,g*.045+.31).r-.44)*step(-297.,g.y)*step(g.x,38.);
    c=mix(c,vec3(.12,.19,.06)*(.6+.9*texture2D(grain,g*.4).g),.85*bed);
    vec3 hS=p+r*((p.y-4.6)/-r.y);if(r.y<0.&&p.y>4.6&&hS.x<21.5&&hS.x>4.&&hS.z<-262.&&hS.z>-291.)c=vec3(.66,.67,.68)*(.72+.28*step(.12,fract(hS.z*1.1)));
   }else if(tR<400.&&yR<17.){
    vec2 hR=p.xz+r.xz*tR;float u=atan(hR.x,-hR.y)*84.4,wR=smoothstep(.05,.26,fwidth(u)),post=smoothstep(.70,.74,fract(u)),beam=smoothstep(.72,.76,fract(yR/3.05+.1));
    c=yR>14.6?vec3(.20,.29,.09):yR>12.6?vec3(.70,.70,.68):mix(vec3(.085,.055,.040),vec3(.40,.235,.135),mix(max(post,beam),.48,wR))*(.85+.3*texture2D(grain,vec2(u,yR*.2)).g);
   }else if(r.y<.05)c=mix(vec3(.16,.22,.10),c,smoothstep(-.01,.05,r.y));
   // monacoTrees 壁の前の植え込みの木。約7m先に立つ高さ3〜5mの葉の塊
   if(r.z<.1){vec3 hT=p+r*7.;float aT=atan(r.x,-r.z)*7.,nT=texture2D(grain,vec2(aT*.09,.37)).g,lT=texture2D(grain,vec2(aT*.31,hT.y*.29)).g,topT=2.2+3.4*nT,wT=max(fwidth(hT.y),.02);
    float inT=(1.-smoothstep(topT-.5-wT,topT+.3+wT,hT.y+1.5*(lT-.5)))*step(.05,hT.y)*smoothstep(.1,-.1,r.z);
    c=mix(c,vec3(.075,.098,.035)*(.35+1.5*lT*lT*2.),inT*.92);}
   return c;
  }
  float monacoRing(vec2 d){float r=length(d/vec2(1.3,1.)),k=(sqrt(.01+.032*r)-.1)/.016,w=max(fwidth(k),1e-4),s=.1+.016*k;return (1.-smoothstep(.019,.019+w*s,abs(fract(k+.5)-.5)*s))*min(1.,.045/(w*s));}
  float monacoLine(vec2 p,vec2 a,vec2 b,float h){vec2 d=b-a;float l=length(d),e=abs(d.x*(p.y-a.y)-d.y*(p.x-a.x))/l,t=dot(p-a,d)/(l*l),w=max(fwidth(e),.002);return (1.-smoothstep(h,h+w,e))*step(0.,t)*step(t,1.);}
  `
const wall=`
   // monacoMirror 角度 ph は窓の縁から西へ、drM は上端からの深さ。0.176m/度の斜めの境目の上が鏡
   if(abs(n.y)<.25){vec2 qM=P.xz-vec2(32.8491,-266.9098);float rM=length(qM),aM=degrees(atan(qM.y,qM.x)),ph=-61.-aM,drM=12.85-P.y;
    if(rM>5.6&&rM<6.45&&ph>0.&&ph<81.&&drM>0.&&dot(n.xz,qM)>.75*rM){
     float edM=.176*ph-drM,awM=max(fwidth(edM),.002),kM=smoothstep(-awM,awM,edM);
     if(kM>0.){
      // 板は1枚12.3度。板ごとにわずかに向きが違い、薄い板がゆるく波打つ
      float cM=(ph-5.5)/12.32,iM=floor(cM),fM=cM-iM,tM=sin(iM*2.7+1.)*.010+.030*sin(6.2832*fM)*(.6+.4*sin(iM*1.7)),yM=.006*sin(P.y*1.3+iM*2.1);
      vec3 nM=normalize(vec3(qM.x,0.,qM.y)/rM);nM=normalize(nM+vec3(-nM.z,0.,nM.x)*tM+vec3(0.,yM,0.));
      vec3 sM=monacoSeen(P,reflect(-view,nM))*.84;
      vec2 uM=vec2(ph*.1108,drM);
      // ひし形の枠。上の頂点、左、下、右
      vec2 A=vec2(50.,.04)*vec2(.1108,1.),L=vec2(25.6,4.56)*vec2(.1108,1.),B=vec2(50.,8.80)*vec2(.1108,1.),R=vec2(74.4,4.56)*vec2(.1108,1.);
      float inM=step(abs(uM.x-A.x)/2.70+abs(uM.y-4.42)/4.38,1.);
      vec2 d1=uM-vec2(6.09,2.10),d2=uM-vec2(5.54,4.42),d3=uM-vec2(6.15,6.60);float l1=length(d1/vec2(1.3,1.)),l2=length(d2/vec2(1.3,1.)),l3=length(d3/vec2(1.3,1.));
      float g1=monacoRing(d1),g2=monacoRing(d2),g3=monacoRing(d3),gM=(l1<l2&&l1<l3?g1:l2<l3?g2:g3)*inM;
      float fr=max(max(monacoLine(uM,A,L,.028),monacoLine(uM,R,B,.028)),.55*monacoLine(uM,A,R,.012));
      vec3 lineM=vec3(.56,.57,.57)*(.72+.28*sat(dot(nM,sun)+.35));
      sM=mix(sM,lineM,max(.72*gM,fr));
      float wM=max(fwidth(cM*1.365),.0005),jM=abs(fract(cM+.5)-.5)*1.365,hM=min(abs(drM-4.56),abs(drM-9.12));
      sM*=1.-.45*max((1.-smoothstep(.004,.004+wM,jM))*min(1.,.012/wM),(1.-smoothstep(.004,.004+max(fwidth(P.y),.0005),hM))*min(1.,.012/max(fwidth(P.y),.0005)));
      vec3 rN=reflect(-view,nM);vec3 nN=mix(vec3(.030,.026,.022),vec3(.010,.012,.020),smoothstep(-.05,.2,rN.y))+vec3(.30,.17,.06)*exp(-pow((rN.y+.02)/.07,2.))*step(rN.z,0.)*(.5+.5*texture2D(grain,vec2(atan(rN.x,rN.z)*3.,.4)).g)+lineM*.05*max(gM,fr);
      result=mix(result,mix(sM*mix(1.,.30,after),nN,power),kM);
     }
    }}
   `
export function monacoMirror(meshes){
 for(const o of meshes){
  const m=o.material,end='if(any(isnan(result))'
  if(!m?.fragmentShader?.includes('silverDrum')||!m.fragmentShader.includes(end)||m.fragmentShader.includes('monacoMirror'))continue
  m.fragmentShader=m.fragmentShader.replace('void main(){',seen+'void main(){').replace(end,wall+end);m.needsUpdate=true
 }
}
export function monacoLetters(scene,light,ground){
 const H=.42,word='MONACO',gs=[...word].map(c=>glyphLoops(c,700)),cap=733,k=H/cap,list=[]
 const area=q=>q.reduce((s,c)=>s+c[0]*c[5]-c[4]*c[1],0)/2
 // 端から端まで4.4m。両端を2枚の写真（協会484番と来場者の写真）の視線の交点で決めた。南の端から北へ読む
 const A=new T.Vector3(39.83,0,-276.73),B=new T.Vector3(36.87,0,-280.00),W=A.distanceTo(B)
 // 字は横に広い太い形。1字ごとの実際の幅で並べ、字の間は11cm。残りの長さに合うよう横だけ広げる（484番の拡大で、Mの幅は高さの約1.8倍）
 const box=gs.map(g=>{const X=g.loops.flat().flatMap(c=>[c[0],c[4]]);return [Math.min(...X)*k,Math.max(...X)*k]}),gap=.11
 const wide=(W-gap*(word.length-1))/box.reduce((a,b)=>a+b[1]-b[0],0);let x=0
 gs.forEach((g,i)=>{
  const X=v=>x+(v*k-box[i][0])*wide
  const path=(P,q)=>{P.moveTo(X(q[0][0]),q[0][1]*k);for(const c of q)P.quadraticCurveTo(X(c[2]),c[3]*k,X(c[4]),c[5]*k);return P}
  const s=[...g.loops].sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));if(s.length){const S=path(new T.Shape(),s[0]);S.holes=s.slice(1).map(q=>path(new T.Path(),q));list.push(S)}
  x+=(box[i][1]-box[i][0])*wide+gap
 })
 const geo=new T.ExtrudeGeometry(list,{depth:.14,bevelEnabled:false,curveSegments:5}),d=B.clone().sub(A).normalize(),y=Math.max(0,ground((A.x+B.x)/2,(A.z+B.z)/2)||0)
 const up=new T.Vector3(0,1,0),out=new T.Vector3().crossVectors(d,up) // 読む側は東
 geo.applyMatrix4(new T.Matrix4().makeBasis(d,up,out).setPosition(A.x,y+.015,A.z))
 const m=new T.Mesh(geo,light.material(9,null,[.86,.86,.86]));m.name='モナコ館・MONACOの立体文字';scene.add(m)
}
