// 台帳020。入口の左右・上部と北面の編み材のみ。印刷・鋼材・既設の脚を透過させない。
import * as T from './lib/three.module.min.js'
import {philippineTextiles} from './philippine-textiles.js'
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
 // 北面の織物。動かす区画の旧平面は rest の中で潰し、長さと扉の番号を保つ。
 const textiles=philippineTextiles(original,rest,light)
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
  // 列ごとに、織物のある段を1ビットずつ持つ。
  mat.uniforms.rows09={value:textiles.rows}
  mat.fragmentShader=`uniform float rows09[40];
float woven09(vec2 id){
  if(id.x<0.||id.x>39.||id.y<0.||id.y>15.)return 0.;
  return float((int(rows09[int(id.x)]+.5)>>int(id.y))&1);
}
`+mat.fragmentShader.replace(end,`
   // 0.75m幅の曲面の展開幅が約0.0072。目はcm単位で、遠方では面積被覆率に収束させる。
   vec2 uv09=(vec2(U.x,-U.y)-vec2(.68047,-.25168))*104.3;
   vec2 weave09=uv09*vec2(91.,88.);
   vec2 aa09=max(vec2(.0001),fwidth(weave09));
   vec2 phase09=abs(fract(weave09)-.5);
   vec2 band09=1.-smoothstep(vec2(.182)-aa09*.5,vec2(.182)+aa09*.5,phase09);
   vec2 mask09=mix(band09,vec2(.364),smoothstep(vec2(.45),vec2(1.09),aa09));
   float lattice09=1.-(1.-mask09.x)*(1.-mask09.y);
   // 0-06・0-08・動画7秒。目の細かな編みの裏に、約20cm間隔の太い骨が縦横に透ける。
   vec2 rib09=uv09*5.;
   vec2 ribaa09=max(vec2(.0004),fwidth(rib09));
   vec2 ribs09=1.-smoothstep(vec2(.028)-ribaa09*.5,vec2(.028)+ribaa09*.5,abs(fract(rib09+.5)-.5));
   ribs09=mix(ribs09,vec2(.056),smoothstep(vec2(.4),vec2(1.),ribaa09));
   float bone09=max(ribs09.x,ribs09.y);
   lattice09=max(lattice09,bone09*.96);
   float grain09=(sampleGrit.r-.49)*.26;
   float plait09=cos(3.14159*weave09.x)*cos(3.14159*weave09.y);
   float over09=(mask09.x-mask09.y)*plait09*(1.-smoothstep(.45,1.1,length(aa09)));
   vec2 rel09=P.xz-vec2(202.49118,-55.851433);
   float u09=dot(rel09,vec2(-.210205354,-.977657256));
   float d09=dot(rel09,vec2(.977657256,-.210205354));
   float side09=step(22.685,u09)*(1.-step(1.061,d09));
   float canopy09=step(abs(u09-10.57),3.47)*step(8.07,P.y);
   // 0-08。織物の山と同じ高さまでは籐が密で、その上の段から鉄骨と空が透ける。
   float grille09=max(side09*smoothstep(7.9,9.1,P.y),canopy09);
   // 曲面の上下は交互に手前・奥に出る。直射光が当たる肩と、奥まった小口を描き分ける。
   float face09=abs(dot(n,view));
   float shade09=.68+.41*n.y+.24*dot(n.xz,vec2(.27,-.96));
   float fold09=1.-smoothstep(.006,.132,min(uv09.x,uv09.y));
   float crease09=1.-smoothstep(.005,.036,min(uv09.x,uv09.y));
   float bias09=dot(n.xz,vec2(.977657,-.210205));
   float shadow09=clamp(.88+.38*shade09-.263*fold09-.171*crease09-.20*(1.-face09),.27,1.37);
   float bark09=.93+grain09+.117*over09+.057*sin(uv09.x*22.+uv09.y*29.);
   bark09*=1.-.27*bone09;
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
   // 0-15。織物と籐の段の境だけに線光源があり、張り出した庇の内側ほど明るい。
   if(power>.001&&u09>22.69){
     vec2 grid09=vec2(-d09-.049,P.y+.090)/.8;
     vec2 id09=floor(grid09),in09=fract(grid09);
     float own09=woven09(id09);
     vec4 near09=abs(vec4(woven09(id09-vec2(1.,0.)),woven09(id09+vec2(1.,0.)),
       woven09(id09-vec2(0.,1.)),woven09(id09+vec2(0.,1.)))-own09);
     // 左の山は上下、左端と斜めの枝・右の山は左右の境に並ぶ。
     float level09=1.-step(17.5,id09.x);
     float upright09=max(1.-step(2.5,id09.x)*level09,step(16.5,id09.x)*step(8.5,id09.y));
     near09*=vec4(upright09,upright09,level09,level09);
     vec4 gap09=vec4(in09.x,1.-in09.x,in09.y,1.-in09.y)*.8;
     float stair09=min(1.3,dot(near09,exp(-4.6*gap09)))*exp(-1.25*max(0.,u09-22.76));
     evening09+=vec3(1.21,.79,.39)*stair09;
   }
   vec3 tint09=mix(day09,evening09*shadow09*bark09,power);
   // 透ける屋根、北面上部、巻き込む表の三領域を同じ材質で扱う。
   float opacity09=mix(.892,.52,grille09);
   opacity09*=mix(1.,.83,power);
   float alpha09=1.-pow(max(.005,1.-lattice09*opacity09),1./max(.5,face09));
   gl_FragColor=vec4(clamp(haze(tint09,P),0.,16.),alpha09);`)
  mat.blendSrc=T.SrcAlphaFactor;mat.blendDst=T.OneMinusSrcAlphaFactor
 }else mat.blendAlpha=.32
 // 表から5cm内側にある固定の裏面。隣とまたがる大きな三角形なので索引では潰せない。
 // 回る区画の開口の内側だけを画素で抜き、押縁の裏、隣の区画、面と平行でない鉄骨は残す。
 const opening=textiles.mesh&&textiles.turns.some(Boolean)?`
   {
     const int turns09[18]=int[18](${textiles.turns.join(',')});
     const vec2 out09=vec2(-.210205354,-.977657256);
     vec3 flat09=cross(dFdx(P),dFdy(P));
     vec2 back09=P.xz-vec2(202.49118,-55.851433);
     if(abs(dot(back09,out09)-22.7067)<.0028&&abs(dot(flat09.xz,out09))>.97*length(flat09)){
       vec2 at09=vec2(dot(back09,vec2(-.977657256,.210205354))-.049,P.y+.090)/.8;
       ivec2 id09=ivec2(floor(at09));
       vec2 in09=abs(fract(at09)-.5)*.8;
       if(id09.x>=0&&id09.x<18&&id09.y>=0&&id09.y<16&&max(in09.x,in09.y)<.343
          &&((turns09[id09.x]>>id09.y)&1)==1)discard;
     }
   }`:''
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
       // 個別の柄と段の線光源は philippine-textiles.js の区画が持つ。ここは置き換えない区画の布目と押縁だけ。
       vec3 cloth09=mix(vec3(dot(result,vec3(.24,.62,.14))),result,1.21);
       float limit09=1.-smoothstep(.016,.081,length(fwidth(st09)));
       vec3 fabric09=cloth09*mix(1.,.76+.1*power,limit09*.76);
       float inset09=smoothstep(.403,.429,max(edge09.x,edge09.y));
       fabric09*=1.-.37*inset09;
       result=mix(max(vec3(.012),fabric09)*(1.17+.083*thread09),vec3(.67,.675,.695)*(1.-.58*power),rim09);
       result*=1.-.23*power;
     }
   }${opening}
   if(any(isnan(result))`)
 const m=new T.Mesh(g,mat)
 m.name=name;m.userData.group=14;m.position.copy(original.position)
 base.setIndex(new T.BufferAttribute(rest,1))
 meshes.push(m)
 if(textiles.mesh)meshes.push(textiles.mesh)
}
