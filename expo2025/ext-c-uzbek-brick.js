// ウズベキスタン館（C18、36群）の外壁の煉瓦。ATELIER BRÜCKNER の完成写真（dezeen 2025年4月、2364_col_9）と
// 協会の360度実写 539-0、540-3、541-0 では、淡い灰みの肌色の細長い煉瓦を、奥まった暗い目地で積む。壁の上寄りに茶色い染みのむらがある。
// 煉瓦の寸法: 段は約3.9cm。角の壁の高さ4.74mに121段（来場者の写真 2025-08-05）、館名の塀2.66mに70段（同）、360度実写539で43mm、541で38mm。
// 長さは約24cm。色は撮影者の違う写真5枚（5月17日、6月20日、7月16日、8月5日と動画10月6日）で、白みの麦わら色に黄土色の染み。
//  日なたの 赤:緑:青 は 1.03〜1.12:1:.77〜.89、日陰は 1.08〜1.13:1:.78〜.95。360度実写だけが夕日で桃色に寄る。
// 元の画像は目地のつぶれた濃い黄色だった。煉瓦の色の所だけを置き換え、扉、窓、隣のセルビア館とバングラデシュ館は変えない。
// 会場座標から館の図面座標へ（hall-c18-plan.js の frame と同じ）。u は南壁に沿って東、v は北。
import {register,coat,coated,coatable} from './ext-c-one.js'
import {withTimber} from './ext-c-uzbek-rest.js'
const brick=`
    if(mapped&&P.x> -223.&&P.x< -171.&&P.z> -231.&&P.z< -191.){
      vec2 uzbekGrid=P.xz-vec2(-221.822,-197.643);
      vec2 uzbekPlan=vec2(dot(uzbekGrid,vec2(.99616,.08750)),uzbekGrid.x*.08750-uzbekGrid.y*.99616);
      float uzbekFront=.76665*uzbekPlan.x-.64210*uzbekPlan.y;
      float uzbekEast=-(uzbekPlan.x-44.22)*.83850-uzbekPlan.y*.54490;
      float uzbekEdge=min(min(abs(uzbekFront),abs(uzbekEast)),abs(uzbekPlan.y));
      float uzbekTone=dot(base,vec3(.3,.5,.2));
      float uzbekWithin=step(-.30,min(min(uzbekFront,uzbekEast),uzbekPlan.y));
      // 館名の入った自立壁は、正面の壁から2mほど手前に平行に立つ。
      float uzbekSign=step(-2.75,uzbekFront)*step(uzbekFront,-1.70)*step(P.y,2.75);
      float uzbekMask=step(P.y,4.80)*step(abs(n.y),.45)*max(step(uzbekEdge,.30)*uzbekWithin,uzbekSign)
        *smoothstep(.20,.32,uzbekTone)*smoothstep(-.01,.04,base.r-base.b);
      if(uzbekMask>.001){
        vec2 uzbekSide=normalize(n.xz+vec2(.00001,0.));
        vec2 wallAt=vec2(dot(uzbekGrid,vec2(-uzbekSide.y,uzbekSide.x)),P.y+.02);
        vec2 brickAt=wallAt/vec2(.24,.039);
        float courseId=floor(brickAt.y);
        // 段ごとのずれは半枚を基本に少し乱れる。
        brickAt.x+=.5*mod(courseId,2.)+.16*(fract(sin(courseId*12.9898)*43758.5453)-.5);
        vec2 brickId=floor(brickAt);
        float brickTone=fract(sin(dot(brickId,vec2(127.1,311.7)))*43758.5453),brickHue=fract(brickTone*57.31);
        vec2 brickPixel=max(fwidth(wallAt),vec2(.0004)),brickGap=(.5-abs(fract(brickAt)-.5))*vec2(.24,.039);
        // 画素より細かくなったら目地の面積比へ移し、縞を防ぐ。
        vec2 brickFar=smoothstep(vec2(.072,.012),vec2(.176,.029),brickPixel);
        vec2 brickLine=mix(clamp((vec2(.0030,.0043)+.5*brickPixel-brickGap)/brickPixel,0.,1.),vec2(.025,.220),brickFar);
        float brickJoint=1.-(1.-brickLine.x)*(1.-brickLine.y);
        float brickNear=1.-max(brickFar.x,brickFar.y);
        vec3 brickClay=mix(vec3(.945,.865,.795),vec3(.930,.810,.690),brickHue);
        brickClay*=1.+brickNear*(.20*(brickTone-.5)+.16*(texture2D(grain,wallAt*vec2(.9,2.3)).r-.466));
        // 上寄りの茶色い染みと、ゆるい濃淡。
        float brickStain=textureLod(grass,wallAt*vec2(.031,.052),2.).g*.6+textureLod(grass,wallAt*vec2(.093,.13)+.37,2.).g*.4;
        brickClay*=mix(vec3(1.),vec3(.95,.88,.70),smoothstep(.36,.48,brickStain)*smoothstep(-.6,2.4,P.y)*.85);
        // 屋上の縁から垂れた茶色い筋。長さは場所ごとに違い、煉瓦1枚ごとに濃さが変わる。
        float dripAt=wallAt.x/.58,dripId=floor(dripAt),dripMix=smoothstep(0.,1.,fract(dripAt));
        vec2 dripSeed=mix(fract(sin(vec2(dripId*12.71,dripId*37.17))*43758.5453),fract(sin(vec2(dripId*12.71+12.71,dripId*37.17+37.17))*43758.5453),dripMix);
        float brickDrip=smoothstep(.34,.72,dripSeed.x)*smoothstep(4.5-2.7*dripSeed.y*dripSeed.y,4.75,P.y+.9*(texture2D(grain,wallAt*vec2(1.1,.35)).r-.47));
        brickClay*=mix(vec3(1.),vec3(.80,.66,.45),brickDrip*(.55+.45*brickTone));
        brickClay*=mix(vec3(1.),vec3(.40,.36,.31),brickJoint);
        base=mix(base,brickClay,uzbekMask);
      }
      // 入口の坂。元はぼやけた土の写真。実物は坂の面も側面も前の床と同じ土色（360度実写539、動画529秒）。
      float rampAt=.64210*uzbekPlan.x+.76665*uzbekPlan.y;
      float rampTop=rampAt<27.13?.35*(rampAt-22.4)/4.73:rampAt<31.01?mix(.35,.55,(rampAt-27.13)/3.88):rampAt<34.54?.55:min(.71,.55+.16*(rampAt-34.54)/1.55);
      float rampMask=step(22.,rampAt)*step(rampAt,38.9)*step(-3.3,uzbekFront)*step(uzbekFront,-.02)*step(P.y,rampTop+.05)*max(step(rampAt,31.),max(step(.6,abs(n.y)),step(P.y,.24)));
      // 売店の前の、約9cm高い見切り。元は橙色の写真の帯。
      rampMask=max(rampMask,step(27.,rampAt)*step(rampAt,34.8)*step(-2.15,uzbekFront)*step(uzbekFront,-1.65)*step(P.y,.78));
      if(rampMask>.5)base=vec3(.515,.495,.475)*mix(1.,.955,step(abs(n.y),.6))*(.90+.21*texture2D(grain,vec2(rampAt,uzbekFront+P.y)*1.7).r);
      // 屋上の柱と梁。元は緑がかった黄色。柱は赤みのある杉の色。上の三角の組子は日と雨で灰色に変わっている
      // （協会のリング屋上の実写 RU-out22〜24 と、大阪市の2025年の空中写真の両方で灰色）。柱は上へ行くほど灰色に寄る。
      if(P.y>4.80&&uzbekWithin>.5&&base.r>base.b+.05&&base.g>base.b){
        float uzbekWorn=mix(.35*smoothstep(6.,9.6,P.y),1.,smoothstep(9.55,9.65,P.y));
        vec2 uzbekGrain=abs(n.y)>.5?P.xz*vec2(3.1,2.7):vec2((P.x+P.z)*5.3,P.y*.6);
        base=mix(base,uzbekTone*mix(vec3(1.17,.97,.79),vec3(1.07,1.,.93),uzbekWorn)*(.88+.26*texture2D(grain,uzbekGrain).r),.85);
      }
    }`
export function uzbekBrick(meshes,light){
 const done=new Map()
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!coatable(old)||coated(old,'uzbek'))return
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,36)
   mat.uniforms=old.uniforms
   mat.vertexShader=old.vertexShader
   mat.fragmentShader=old.fragmentShader
   coat(mat,'uzbek')
   done.set(old,mat)
  }
  m.material=mat
 }
 for(const m of meshes)if(m.userData.group===36)m.traverse(visit)
}
// 写真を持たない形に、同じ煉瓦を塗る。上を向く笠は、小口を並べた煉瓦にする。
function wallCode(){
 const a=brick.indexOf('        vec2 uzbekSide='),b=brick.indexOf('        base=mix(base,brickClay,uzbekMask);')
 if(a<0||b<0)throw Error('ウズベキスタン館の塀の煉瓦を確認')
 const wall='vec2 wallAt=vec2(dot(uzbekGrid,vec2(-uzbekSide.y,uzbekSide.x)),P.y+.02);',body=brick.slice(a,b);if(!body.includes(wall))throw Error('ウズベキスタン館の塀の目地を確認')
 // 低い塀は上寄りの染みを受けないので、大きい壁の平均の色みを掛けて同じ色にする。
 return `{vec2 uzbekGrid=P.xz-vec2(-221.822,-197.643);
${body.replace(wall,wall+'if(abs(n.y)>.6)wallAt=vec2(dot(uzbekGrid,vec2(.7067,.7075))-.06,dot(uzbekGrid,vec2(.7067,-.7075)));')}
        base=brickClay*vec3(.93,.90,.84);}`
}
register('uzbek',withTimber(brick));register('brickWall',wallCode())
export const brickPaint=light=>coat(light.material(0,null,[1,1,1],false,true,36),'brickWall')
