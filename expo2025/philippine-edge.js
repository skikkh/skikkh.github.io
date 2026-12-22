// 台帳020。入口の左右・上部と北面の編み材のみ。印刷・鋼材・既設の脚を透過させない。
import * as T from './lib/three.module.min.js'
export function philippineEdge(meshes,light){
 const name='P09 入口の編み材'
 const original=meshes.find(o=>o.userData.label==='3-14-0')
 if(!original||meshes.some(o=>o.name===name))return
 const base=original.geometry,I=base.index.array,{position:p,uv}=base.attributes
 if(I.length!==161334*3)return
 // 北面は来場写真4_16で格子越しの鉄骨が見える。下の照明や布面、額縁と座面は分離しない。
 const ok=new Uint8Array(p.count)
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i)
  if(u<=.679||u>=.704||v<=.227||v>=.253)continue
  const x=p.getX(i)-202.49118,z=p.getZ(i)+55.851433
  const d=x*.977657256-z*.210205354,w=-x*.210205354-z*.977657256
  if(d>1.06||w>22.69&&w<23.65&&p.getY(i)>2.95&&d> -24)ok[i]=1
 }
 const print=new I.constructor(68541*3),rest=new I.constructor(I.length-print.length)
 let a=0,b=0
 for(let j=0;j<I.length;j+=3){
  const l=I[j],m=I[j+1],r=I[j+2]
  if(ok[l]&&ok[m]&&ok[r]){
   if(l===m||m===r||l===r)return
   print[a++]=l;print[a++]=m;print[a++]=r
  }else{rest[b++]=l;rest[b++]=m;rest[b++]=r}
 }
 if(a!==print.length||b!==rest.length)return
 const g=new T.BufferGeometry()
 for(const [key,attr] of Object.entries(base.attributes))g.setAttribute(key,attr)
 g.setIndex(new T.BufferAttribute(print,1))
 const mat=light.material(0,original.material.uniforms.tex.value,undefined,false,true,14)
 // 既存の立体と表裏を使用し、曲面の重なる場所では編み束の濃度が変わる。
 mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true
 mat.blending=T.CustomBlending
 mat.blendSrc=T.ConstantAlphaFactor;mat.blendDst=T.OneMinusConstantAlphaFactor
 mat.blendSrcAlpha=T.OneFactor;mat.blendDstAlpha=T.ZeroFactor
 // 4月26日 1_07、10月4日 4_15。細い籐の向き、ふくらみ、落ち影を分ける。
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(mat.fragmentShader.includes(end)){
  mat.fragmentShader=mat.fragmentShader.replace(end,`
   // 0.75m幅の曲面の展開幅が約0.0072。目はcm単位で、遠方では面積被覆率に収束させる。
   vec2 uv09=(vec2(U.x,-U.y)-vec2(.68047,-.25168))*104.3;
   vec2 weave09=uv09*vec2(91.,88.);
   vec2 aa09=max(vec2(.0001),fwidth(weave09));
   vec2 phase09=abs(fract(weave09)-.5);
   vec2 band09=1.-smoothstep(vec2(.182)-aa09*.5,vec2(.182)+aa09*.5,phase09);
   vec2 mask09=mix(band09,vec2(.364),smoothstep(vec2(.45),vec2(1.09),aa09));
   float lattice09=1.-(1.-mask09.x)*(1.-mask09.y);
   float grain09=(sampleGrit.r-.49)*.26;
   float plait09=cos(3.14159*weave09.x)*cos(3.14159*weave09.y);
   float over09=(mask09.x-mask09.y)*plait09*(1.-smoothstep(.45,1.1,length(aa09)));
   vec2 rel09=P.xz-vec2(202.49118,-55.851433);
   float u09=dot(rel09,vec2(-.210205354,-.977657256));
   float d09=dot(rel09,vec2(.977657256,-.210205354));
   float side09=step(22.685,u09)*(1.-step(1.061,d09));
   float canopy09=step(abs(u09-10.57),3.47)*step(8.07,P.y);
   float grille09=max(side09*smoothstep(6.8,8.5,P.y),canopy09);
   // 曲面の上下は交互に手前・奥に出る。直射光が当たる肩と、奥まった小口を描き分ける。
   float face09=abs(dot(n,view));
   float shade09=.68+.41*n.y+.24*dot(n.xz,vec2(.27,-.96));
   float fold09=1.-smoothstep(.006,.132,min(uv09.x,uv09.y));
   float crease09=1.-smoothstep(.005,.036,min(uv09.x,uv09.y));
   float bias09=dot(n.xz,vec2(.977657,-.210205));
   float shadow09=clamp(.88+.38*shade09-.263*fold09-.171*crease09-.20*(1.-face09),.27,1.37);
   float bark09=.93+grain09+.117*over09+.057*sin(uv09.x*22.+uv09.y*29.);
   float sky09=.81+.28*n.y+.19*max(0.,bias09);
   vec3 dry09=vec3(.713,.529,.342)*sky09;
   vec3 day09=mix(dry09,result,.43)*shadow09*bark09;
   day09+=vec3(.13,.118,.089)*max(0.,n.y+.255)*sky09;
   float hot09=.32+.68*pow(abs(cos(1.964*u09+.45)),4.);
   float lantern09=exp(-.27*abs(P.y-2.46))*hot09;
   float arch09=clamp(.70-.83*n.y,.12,1.11);
   float screen09=exp(-.65*abs(u09-10.56)-.29*abs(P.y-5.));
   vec3 evening09=result*(.29+.42*arch09)*(1.-.32*grille09);
   evening09+=vec3(.57,.278,.074)*lantern09*(.23+arch09);
   evening09+=vec3(.106,.062,.034)*shadow09+vec3(.37,.038,.013)*screen09;
   vec3 tint09=mix(day09,evening09*shadow09*bark09,power);
   // 透ける屋根、北面上部、巻き込む表の三領域を同じ材質で扱う。
   float opacity09=mix(.892,.52,grille09);
   opacity09*=mix(1.,.83,power);
   float alpha09=1.-pow(max(.005,1.-lattice09*opacity09),1./max(.5,face09));
   gl_FragColor=vec4(clamp(haze(tint09,P),0.,16.),alpha09);`)
  mat.blendSrc=T.SrcAlphaFactor;mat.blendDst=T.OneMinusSrcAlphaFactor
 }else mat.blendAlpha=.32
 // 北側、面材の表に織った糸と銀色の押縁。原版の個別柄と露出した足場はそのまま残す。
 original.material.fragmentShader=original.material.fragmentShader.replace('if(any(isnan(result))',`
   // cat 0-15。屋上の文字だけを点灯。裏面と横に見える足場を除く。
   if(P.y>11.96&&P.y<12.75&&power>.001&&U.y<.42){
     vec2 roof09=P.xz-vec2(202.49118,-55.851433);
     float face09=dot(roof09,vec2(-.210205354,-.977657256));
     if(abs(face09-22.807)<.004)result+=vec3(1.12,1.005,.807)*power;
   }
   if(U.y>.608&&P.z< -73.&&P.z> -86.&&P.y>2.99){
     vec2 rel09=P.xz-vec2(202.49118,-55.851433);
     float u09=dot(rel09,vec2(-.210205354,-.977657256));
     if(abs(u09-22.756)<.009){
       float v09=dot(rel09,vec2(-.977657256,.210205354));
       // b14 の枠端は奥行 .024/.074、高さ .685/.735 から 80cm 周期。
       vec2 st09=vec2(v09-.049,P.y+.090)/.8;
       vec2 edge09=abs(fract(st09)-.5);
       float fil09=min(1.,length(fwidth(st09))*68.);
       float thread09=(cos(st09.x*413.)+cos(st09.y*481.))*(1.-fil09);
       float rim09=smoothstep(.427,.46,max(edge09.x,edge09.y));
       vec3 cloth09=mix(vec3(dot(result,vec3(.24,.62,.14))),result,1.21);
       // cat 0-08。80cmの一枠ごとに写っている格子、縦縞、鎖菱。元の個別の色を透かす。
       vec2 c09=floor(st09);
       float tile09=c09.y*32.+c09.x;
       vec2 f09=(fract(st09)-.08)/.84;
       vec2 plaid09=abs(fract(f09*6.)-.5);
       float limit09=1.-smoothstep(.019,.096,length(fwidth(f09)));
       vec3 pattern09=cloth09;
       // 7段目の赤い市松、赤緑の格子と6段目の多色格子。
       if(tile09==228.||tile09==235.||tile09==237.||tile09==238.||tile09==200.||tile09==193.){
         float bar09=step(.256,plaid09.x)+step(.25,plaid09.y);
         vec3 tint09=tile09==228.?vec3(.84,.32,.347):
           tile09==200.?vec3(.47,.578,.265):vec3(.31,.255,.129);
         pattern09=mix(tint09,vec3(.83,.196,.12),.49*bar09);
         if(tile09==193.)pattern09*=vec3(.38,.523,.651);
         pattern09+=vec3(.381,.322,.281)*(1.-smoothstep(.027,.064,min(plaid09.x,plaid09.y)));
       }
       if(tile09==229.||tile09==230.||tile09==232.||tile09==262.||tile09==205.){
         vec2 knot09=abs(fract(f09*(tile09==230.?vec2(2.,3.):vec2(4.,6.)))-.5);
         float chain09=1.-smoothstep(.021,.072,abs(knot09.x+knot09.y-.46));
         vec3 tint09=tile09==229.?vec3(.156,.128,.127):
           tile09==230.?vec3(.569,.341,.103):tile09==232.?vec3(.243,.288,.357):vec3(.677,.278,.287);
         pattern09=tint09+vec3(.39,.391,.327)*(chain09+.75*(1.-smoothstep(.066,.19,length(knot09))));
       }
       if(tile09==292.||tile09==259.||tile09==204.||tile09==236.){
         float rib09=abs(fract(f09.x*5.)-.5);
         float narrow09=abs(fract(f09.y*6.)-.5)*.163;
         vec3 base09=tile09==259.?vec3(.172,.146,.166):vec3(.574,.196,.157);
         pattern09=mix(base09,vec3(.88,.8,.682),smoothstep(.09,.127,rib09+narrow09));
         pattern09*=.68+.32*smoothstep(.02,.067,abs(rib09-.273));
       }
       if(tile09==234.){
         float edgeD09=abs(f09.x-.5)+abs(f09.y-.31)*.51;
         pattern09=mix(vec3(.214,.089,.104),vec3(.912,.625,.168),step(.21,abs(f09.x-.5)));
         pattern09+=vec3(.54,.353,.083)*(1.-smoothstep(.012,.032,abs(edgeD09-.153)));
       }
       vec3 fabric09=mix(cloth09,pattern09*(.76+.1*power),limit09*.76);
       float inset09=smoothstep(.403,.429,max(edge09.x,edge09.y));
       fabric09*=1.-.37*inset09;
       result=mix(max(vec3(.012),fabric09)*(1.17+.083*thread09),vec3(.67,.675,.695)*(1.-.58*power),rim09);
       // 0-15 の段状の上端のみが光る。鉛直の鉄骨と空白に光を延ばさない。
       float crest09=9.-abs(mod(c09.x+2.,4.)-2.);
       if(c09.x<2.)crest09=6.;
       if(c09.x>=18.)crest09=min(14.,c09.x-8.);
       if(c09.x>=20.&&c09.y<8.)crest09=min(7.,min(c09.x-17.,33.-c09.x));
       float high09=step(abs(c09.y-crest09),.1);
       float fall09=exp(-5.2*abs(fract(st09.y)-.89));
       float glow09=high09*power*fall09*(1.-smoothstep(.33,.46,edge09.x));
       result=result*(1.-.23*power)+vec3(2.25,1.63,.896)*glow09;
     }
   }
   if(any(isnan(result))`)
 const m=new T.Mesh(g,mat)
 m.name=name;m.userData.group=14;m.position.copy(original.position)
 base.setIndex(new T.BufferAttribute(rest,1))
 meshes.push(m)
}
