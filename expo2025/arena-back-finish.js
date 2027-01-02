// FOH棟の仕上げ。配光・影・天候は会場共通の式を使い、この棟に固有の凹凸と灯具だけを足す。
import * as T from './lib/three.module.min.js'
import {pile} from './ext-arena-lawn.js'
import {air,vert,varying} from './light.js'
const nan='if(any(isnan(result))'
const swap=(m,pairs)=>{
  if(!m.fragmentShader)return m
  for(const [a,b]of pairs)m.fragmentShader=m.fragmentShader.replace(a,b)
  return m
}
// 2階廊下の軒天灯6台と、窪みの天井灯2台。312-0と313-0の交点で位置を求めた。
const loggia=`
  {
    vec2 fohQ=P.xz-vec2(-717.6,-453.7);
    vec3 fohL=vec3(dot(fohQ,vec2(.8328,.5535)),P.y,dot(fohQ,vec2(-.5535,.8328)));
    if(abs(fohL.x)<15.&&fohL.z< -7.9&&fohL.z> -19.&&(fohL.y>2.86||fohL.z< -13.36)){
      vec3 fohN=vec3(dot(n.xz,vec2(.8328,.5535)),n.y,dot(n.xz,vec2(-.5535,.8328)));
      float fohE=0.;
      for(int i=0;i<8;i++){
        vec3 lampAt=i<6?vec3(7.38-2.572*float(i),5.58,-11.35):vec3(i==6?7.2:-7.12,5.66,-10.04);
        vec3 ray=lampAt-fohL;
        float r2=dot(ray,ray)+.05;
        ray/=sqrt(r2);
        fohE+=max(0.,dot(ray,fohN))*smoothstep(.12,.7,ray.y)/r2;
      }
      result+=base*vec3(1.,.93,.79)*fohE*mix(.62,1.9,power);
    }
  }
  `
// 黒の角波。312-0の横方向の周期は0.125m。溝の幅が画素を下回る距離では平らな面へ戻す。
export function steel(light){
  return swap(light.material(9,null,[1,1,1],true),[
    ['gloss=.168;',`gloss=.083;
    if(U.y>.5){
      float fohPixel=fwidth(U.x),fohKeep=1.-smoothstep(.028,.071,fohPixel);
      float fohPhase=fract(U.x/.125);
      vec3 fohSide=normalize(cross(vec3(0.,1.,0.),n));
      float fohAA=clamp(fohPixel*5.,.015,.22);
      float fohRise=smoothstep(.0,fohAA,fohPhase)*(1.-smoothstep(.14,.14+fohAA,fohPhase));
      float fohFall=smoothstep(.5,.5+fohAA,fohPhase)*(1.-smoothstep(.64,.64+fohAA,fohPhase));
      float fohLow=smoothstep(.14,.14+fohAA,fohPhase)*(1.-smoothstep(.5,.5+fohAA,fohPhase));
      n=normalize(n+fohSide*(fohRise-fohFall)*.62*fohKeep);
      base*=1.-.27*fohLow*fohKeep;
      occ*=1.-.16*fohLow*fohKeep;
    }`],
    ['if((kind==9||kind==10)&&dist<31.){','if(kind==10&&dist<31.){'],
    [nan,loggia+nan]
  ])
}
// 腰壁、袖壁、1階の土間。型枠の継ぎ目は写真で確認できないため線を入れない。
export function concrete(light){
  return swap(light.material(5,null,[1,1,1],true),[
    ['base*=.89+tile*.237;',`
    float fohCast=texture2D(grain,vec2(P.x*.8328+P.z*.5535,P.y)*.41).r;
    // 会場共通の経年のひび割れは新設の腰壁に写っていないため、素地の色から組み直す。
    base=col*(.915+.17*fohCast+.055*(sampleGrit.r-.46));
    // 二階の床の下は、奥へ入るほど空が見えない。312-0の袖壁の内側の暗さに合わせる。
    vec2 fohP=P.xz-vec2(-717.6,-453.7);
    float fohDeep=smoothstep(-13.35,-10.4,dot(fohP,vec2(-.5535,.8328)))*step(dot(fohP,vec2(-.5535,.8328)),-.3)*step(P.y,2.85)*step(abs(dot(fohP,vec2(.8328,.5535))),11.2);
    occ*=1.-.62*fohDeep;
    base*=1.-.34*fohDeep;`],
    ['gloss=.14;','gloss=.018;'],
    [nan,loggia+nan]
  ])
}
// 競技面の外側の人工芝。331-4では内側より黄緑が濃い。
export function turf(light){
  return swap(light.material(5,null,[1,1,1],true),[
    ['base*=.89+tile*.237;',`
    vec2 fohTurf=abs(toolNormal.y)>.55?P.xz:vec2(dot(P.xz,vec2(.8328,.5535)),P.y);
    // 画像の繰り返しが格子に見えないよう、葉の粒とむらは周期のない乱数で作る。画像は弱く混ぜるだけ。
    vec2 fohTurn=vec2(.86*fohTurf.x+.53*fohTurf.y,.86*fohTurf.y-.53*fohTurf.x);
    float fohCut=texture2D(grass,fohTurf*.74).g-.365;
    float fohTuft=.58*noise2(fohTurn*7.3)+.42*noise2(fohTurf*17.9);
    float fohFibre=noise2(fohTurn*vec2(96.,61.));
    float fohPatch=noise2(fohTurf*.43)*.6+noise2(fohTurn*1.27)*.4;
    // 巻き芝の敷き幅は写真で読めないため帯は入れない。粒は画素より細かくなる距離で平均へ戻す。
    float fohFar=1.-smoothstep(.02,.09,fwidth(fohTurf.x)+fwidth(fohTurf.y));
    base=col*vec3(1.,1.,1.1)*(1.+.16*fohCut)*${pile('fohTurf','(fwidth(fohTurf.x)+fwidth(fohTurf.y))')};`],
    ['gloss=.14;','gloss=.02;']
  ])
}
// 塗装枠と塀。白い面へ金属の筋状反射を出さない。
export function sheet(light,tex=null){
  return swap(light.material(10,tex,[1,1,1],true),[
    ['gloss=kind==10?.153:.077;','gloss=.052;'],
    ['if((kind==9||kind==10)&&dist<31.){','if(kind==9&&dist<31.){']
  ])
}
const plain=light=>({uniforms:{...light.uniforms},vertexShader:vert,side:T.DoubleSide,vertexColors:true})
// 敷地柵の溶接メッシュ。U.xは支柱からの距離、U.yは高さ。線は画素の幅で平均し、携帯幅でも途切れさせない。
export function net(light){
  return new T.ShaderMaterial({...plain(light),transparent:true,depthWrite:false,fragmentShader:varying+air+`
  uniform float captureFloor;
  float cover(float d,float r,float px){return max(0.,min(d+px*.5,r)-max(d-px*.5,-r))/px;}
  void main(){
    if(P.y<captureFloor)discard;
    vec2 px=max(fwidth(U),vec2(.0004));
    const float pitch=.05514;
    float x=abs(fract(U.x/pitch+.5)-.5)*pitch;
    float a=mix(cover(x,.0026,px.x),.0052/pitch,smoothstep(.55,1.,px.x/pitch));
    float open=1.-a;
    for(int i=0;i<8;i++){
      float h=i<6?.09+.17*float(i):i==6?1.05:1.17;
      open*=1.-cover(U.y-h,.0036,px.y);
    }
    if(open>.995)discard;
    float lit=max(night,smoothstep(.15,.8,after));
    vec3 c=col*mix(vec3(.66,.75,.83),vec3(.13,.16,.24),lit);
    gl_FragColor=vec4(haze(c,P),1.-open);
  }`})
}
// U.x 0=発光面、1=室内の面。室内の明るさは334-1の窓越しに見える範囲に合わせた。
export function lamp(light){
  return new T.ShaderMaterial({...plain(light),fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
    if(P.y<captureFloor)discard;
    float lit=max(night,smoothstep(.15,.8,after));
    vec3 c=U.x<.5?col*mix(1.02,1.9,lit):col*mix(vec3(.52,.56,.6),vec3(.66,.62,.54),lit);
    gl_FragColor=vec4(haze(c,P),1.);
  }`})
}
// 南西面の窓。東寄りの空では暗く、朝の空を映す向きでは白く返す。U.x 1=西側2枚の遮光された面。
export function glass(light){
  const m=new T.ShaderMaterial({...plain(light),transparent:true,depthWrite:false,fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
    if(P.y<captureFloor)discard;
    vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
    n*=sign(dot(n,v));
    float lit=max(night,smoothstep(.15,.8,after));
    float f=.092+.908*pow(1.-sat(dot(v,n)),5.);
    vec3 r=reflect(-v,n);
    vec3 env=atmosphere(r)*smoothstep(-.3,.08,r.y);
    // 太陽の方角の低い空は白く霞む。331-4の白い窓と334-1の暗い窓は、この向きの差で説明できる。
    float haloH=pow(sat(dot(normalize(r.xz+vec2(.00001,0.)),normalize(sun.xz+vec2(.00001,0.)))),2.6)*sat(sun.y*2.4)*(1.-lit)*(1.-.7*rain);
    env+=vec3(2.08,2.14,2.1)*haloH;
    vec3 shade=mix(vec3(.098,.121,.139),vec3(.018,.022,.03),lit);
    float body=mix(mix(.42,.93,U.x),mix(.24,.9,U.x),lit);
    float a=1.-(1.-body)*(1.-f);
    vec3 c=(shade*body*(1.-f)+env*f*1.35)/a;
    gl_FragColor=vec4(haze(c,P),a);
  }`})
  return m
}
