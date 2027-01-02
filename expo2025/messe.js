import {pen2d} from './ext-l-ink.js'
import {firstPrint} from './panel-print.js'
import {wallCases} from './messe-cases.js'
import {wasseShell} from './ext-b-wasse-shell.js'
import {messeDoors,speaker} from './messe-doors.js'
import * as T from './lib/three.module.min.js'
import {V,forward,brushed,meshBatch,panes,sheet,attach,studs} from './join.js'
import {air,vert,varying,wrap} from './light.js'

const black=0x212123,iron=0x3e4043,metallic=0xadada9
const floor=.024
const leaves=[-69.35,-45.35,-27.4,-3.35]
export function messeGround(x,z){
  const u=.2852*(x+350.07)-.9585*(z+46.25),v=.9585*(x+350.07)+.2852*(z+46.25)
  if(u< -72.82||u>0||v>4.14||v< -1.296)return
  if(v>=0||leaves.some(c=>Math.abs(u-c)<2.784))return v>2.8?floor*(4.14-v)/1.34:floor
}

function makePrint(){
  // 納入例の台紙に南ホールで再現した催事の公表内容を表示。当日の表示順や配置は推定。
  const c=document.createElement('canvas')
  c.width=1440;c.height=1080
  const ctx=pen2d(c)
  ctx.save()
  ctx.scale(1,8/9)
  ctx.fillStyle='#f1f6fb';ctx.fillRect(0,0,1440,1098)
  function tide(color,a,b,c,d,e,f,g,h){
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(a,b);ctx.bezierCurveTo(c,d,e,f,g,h);ctx.closePath();ctx.fill()
  }
  tide('#cedbfc',0,1080,379,664,582,1360,1440,1080)
  tide('#ed443b',44,0,377,354,610,10,1151,0)
  tide('#ee3a33',0,472,85,241,110,268,0,53)
  tide('#acc8fd',1440,74,1250,492,1335,663,1440,954)
  ctx.fillStyle='#255adc';ctx.beginPath()
  ctx.moveTo(233,1080);ctx.bezierCurveTo(855,770,1214,1271,1440,798);ctx.lineTo(1440,1080);ctx.fill()
  ctx.beginPath();ctx.roundRect(107,179,1164,92,45);ctx.fill()
  ctx.fillRect(106,292,1172,3)
  ctx.font='bold 63px "Hiragino Sans",sans-serif'
  ctx.fillStyle='#fff'
  ctx.fillText("イベントホール南  South Hall",155,245,1060)
  ctx.fillStyle='#151929'
  ctx.font='500 65px "Hiragino Sans",sans-serif'
  ctx.fillText('未来づくりロボットWeek',125,509,1138)
  ctx.fillText('Future Creation Robot Week',125,589)
  ctx.font='61px Arial,sans-serif'
  ctx.fillText('7/13 – 7/19',649,738,550)
  ctx.fillText('10:30 – 17:30',649,816,550)
  // c244-5。下枠の社名は表示器と同じ画像の余白を使い、発光させない。
  ctx.restore()
  ctx.fillStyle='#18171a';ctx.fillRect(0,978,1440,102)
  ctx.font='bold 49px "Hiragino Sans",sans-serif'
  ctx.fillStyle='#eeeae6';ctx.textAlign='center'
  ctx.fillText('インターコスモス',720,1046,403)
  return c
}
function signage(S){
  const tex=new T.CanvasTexture(null)
  tex.anisotropy=8
  const face=new T.ShaderMaterial({uniforms:{...S.light.uniforms,notice:wrap(tex)},vertexShader:vert,fragmentShader:varying+air+`
  uniform sampler2D notice;
  void main(){
    vec3 pix=pow(texture2D(notice,U).rgb,vec3(2.12));
    vec2 cell=vec2(U.x,(U.y-.1111111)*1.125)*vec2(396.,264.);
    // 近くても1粒が4画素を切る場合に格子が折り返す。文字や地色の解像度は変えない。
    vec2 footprint=fwidth(cell);
    float res=1.-smoothstep(.09,.235,max(footprint.x,footprint.y));
    vec2 m=abs(fract(cell)-.5);
    float gap=1.-.697*smoothstep(.365,.496,max(m.x,m.y));
    // 1002.83〜1006.80秒。白地の飽和を抑え、遠い夜景ほど表示面内の明暗差を和らげる。
    float spread=smoothstep(.007,.027,fwidth(U.x)+fwidth(U.y));
    vec3 lamp=mix((.003+pix)*.93,.026+pix*vec3(.852,.848,.825),night);
    lamp=mix(lamp,vec3(.798,.795,.802),night*.50*spread);
    vec3 col=lamp*mix(1.,gap*1.23,res);
    if(U.y<.09)col=pix*mix(.69,.083,night);
    gl_FragColor=vec4(haze(col,P),1.);
  }`})
  // W11。2台で形状・材質・告知面を共用。初めてどちらかが見えたときだけ作る。
  const screen=new T.BufferGeometry()
  // 納入写真の正対方向。表示面1500×1000、下の印字は筐体前端。単一の描画で2つの面を作る。
  screen.setAttribute('position',new T.Float32BufferAttribute([
    -.75,-.5,0,.75,-.5,0,.75,.5,0,-.75,.5,0,
    -.139,-.559,-.001,.139,-.559,-.001,.139,-.511,-.001,-.139,-.511,-.001
  ],3))
  screen.setAttribute('uv',new T.Float32BufferAttribute([
    0,1/9,1,1/9,1,1,0,1,
    .344,.012,.656,.012,.656,.082,.344,.082
  ],2))
  screen.setIndex([0,1,2,0,2,3,4,5,6,4,6,7])
  firstPrint(face,tex,makePrint)
  for(const x of [-49.95,-22.78]){
    // W11、壁掛け2面。筐体の外形は測点の上端と幅を保ち、発光する内側は納入寸法に合わせる。
    S.metal(x,2.56,.106,1.827,1.20,.205,black)
    S.metal(x,2.56,.211,1.768,1.142,.021,0x151417)
    const panel=attach(S,'WASSE 壁掛け式LED案内板',screen,face)
    panel.position.set(x,2.56,.224)
    const sign=x<-40?1:-1
    const u=x+sign*1.071
    S.metal(u,1.017,.065,.266,1.823,.127,iron)
    speaker(S,u)
    S.beam(x,2.56,.283,1.5,[4.716,5.261,9.16],4.641,.943,[0,.291,.87])
    S.beam(x,.927,.364,1.217,[.558,.606,.931],4.531,1.238,[0,-.94,.33])
  }
}
function entrance(S,c,glass,block){
  const {box,metal,lens,beam}=S
  const dz=-1.283
  const width=5.486
  const w=width/6
  const a=c-width/2
  const top=3.036
  // 入口の外枠と欄間。床を奥へ1.3 m戻して、鋼製枠の裏に風除室を置く。
  lens(c,1.74,-6.218,5.588,3.81,.197,0x939994)
  box(c,0,-3.788,5.525,.046,5.166,0x7c786d)
  box(c,top-.056,-3.739,5.555,.096,5.236,0xd2d0bf)
  for(const sign of [-1,1]){
    const x=c+sign*2.739
    box(x,1.509,-3.734,.065,3.078,5.097,0x878583)
    metal(c+sign*2.724,1.514,-.642,.079,3.027,1.288,black)
    lens(c+sign*.982,2.912,-3.078,1.276,.014,.204,0xe7ede1)
    metal(c+sign*1.776,1.56,-5.4,.095,3.03,.119,iron)
  }
  box(c,3.011,-.653,5.482,.059,1.31,black)
  beam(c,2.78,-3.08,3.519,[5.833,6.609,5.407],5.39,1.49,[0,-.997,.101],.15)
  beam(c,2.127,-2.08,3.819,[3.381,4.139,3.659],4.891,1.603,[0,-.55,.85])
  messeDoors(S,glass,c,dz)
  // 誘導ブロックは既存の3組を保持。建具の変更で路上の位置を動かさない。
  for(const i of [1,3,5])studs(S,a+w*i,.268,floor,2,1,0,0xd9ae39)
  block(a,dz+.076,a+width,dz+.076,.299)
  for(const u of [a,a+width])block(u,dz,u,0,.216)
}
function canopy(S){
  const {box,metal,pipe}=S
  const full=72.534,steps=24
  // 庇は手前が上がる。点群の断面を元に白い膜を奥3.78、先端4.34 mに架け渡す。
  const slope=-Math.atan(.56/4.124)
  const white=0xe3e3de
  const t=.129,depth=Math.hypot(.56,4.124)
  metal(-36.344,4.339,4.118,full,.195,.061,0xd4d2cb)
  metal(-36.344,3.713,.072,full,.234,.114,0x727579)
  metal(-36.344,3.584,.251,full,.025,.386,0x61646a)
  for(let i=0;i<=steps;i++){
    const dx=full/steps
    const u=-.077-dx*i
    metal(u,4.046,2.062,t,.192,depth,0xc4c3be,0,slope)
    if(!i)continue
    const c=u+dx*.5
    box(c,4.109,2.062,dx-t,.052,depth,white,0,slope)
    for(const sign of [-1,1]){
      metal.bar(V(c+sign*(dx-t)/2,3.807,.163),V(c-sign*(dx-t)/2,4.338,4.053),.009,metallic)
      metal(c+sign*(dx-t)*.5,3.961,2.087,.093,.029,depth-.09,0xc8c9c9,0,slope)
    }
    for(let j=0;j<12;j++)box(u+dx*(j+.5)/12,3.568,.334,.173,.012,.091,0xbfc3c5)
  }
  // 水切りの縦管。金具がつかむところだけを厚くした。
  for(const x of [-64.01,-49.018,-41.077,-33.29,-21.818,-9.472]){
    pipe(x,1.822,.089,.083,3.596,.083,0x515257)
    pipe(x,.143,.089,.121,.218,.121,0x494744)
    for(const y of [.329,1.19,2.17,3.14]){
      pipe(x,y,.089,.11,.032,.11,metallic)
      metal(x,y,.034,.041,.035,.083,metallic)
    }
  }
  for(const x of [-65.013,-61.98,-59.92,-56.89,-53.78,-49.932,-41.427,-38.59,-37.265,-35.52,-33.68,-31.612,-22.765,-19.285,-16.386,-12.56,-9.019,-7.377]){
    box(x,3.42,.052,.157,.212,.093,iron)
    pipe(x,3.399,.164,.232,.268,.232,0x535455)
    pipe(x,3.534,.164,.212,.033,.209,0x3a3d41)
    pipe(x,3.258,.164,.202,.017,.202,black)
    pipe(x,3.247,.164,.135,.006,.135,0x626363)
    // 閉館後の記録では、この壁付け灯は消灯。LEDと風除室からの回り込みを残す。
  }
}
export function messe(S,block){
  for(const m of [S.solid,S.machined])m.fragmentShader=m.fragmentShader.replace(
    '  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
    // 白い庇の裏。案内板の上の反射は板面と視線から求める。掲示内容は変えない。
    if(((P.y>3.56&&P.y<4.40)||(P.y>-.055&&P.y<.031&&n.y>.93))&&max(after,night)>0.){
      vec2 r=vec2(.28519126,-.95847063),s=vec2(-r.y,r.x);
      vec2 p=P.xz+vec2(350.07,46.25);
      float d=dot(p,s),u=dot(p,r);
      float dl=min(abs(u+22.78),abs(u+49.95));
      if(P.y<.031&&d>.224&&d<4.031&&dl<4.){
        // 案内板の直下に回る光は既設の犬走りの上面内だけ。
        result+=vec3(.094,.118,.219)*max(after,night)*exp(-.38*dl*dl-.37*(d-1.75)*(d-1.75));
      }
      float delta=P.y-3.803-.13579*d;
      if(d>.136&&d<4.08&&delta>-.169&&delta<.028&&n.y<.20){
        vec3 ray=reflect(vec3(-dot(view.xz,r),-view.y,-dot(view.xz,s)),normalize(vec3(0.,-1.,.13579)));
        float halo=exp(-.14*dl*dl-.189*(d-1.47)*(d-1.47));
        float reflectedBoard=0.;
        if(ray.z<-.05&&d>.224){
          vec2 q=vec2(u,P.y-2.56)+ray.xy*((.224-d)/ray.z);
          float edge=min(abs(q.x+22.78),abs(q.x+49.95));
          reflectedBoard=(1.-smoothstep(.41,1.09,edge))*(1.-smoothstep(.17,.83,abs(q.y)));
        }
        vec3 diffuseCanopy=result*vec3(.16,.184,.237)+vec3(.167,.132,.13);
        vec3 tintBoard=vec3(.238,.245,.35)*halo+vec3(.214,.209,.26)*reflectedBoard;
        result=mix(result,(diffuseCanopy+tintBoard)*(kind==10?.84:1.),max(after,night));
      }
    }
    $&`)
  const {box,metal,doors,print}=S
  const glass=panes(S,[.173,.185,.198],.377)
  const stone=meshBatch(S,brushed(S,[.47,.475,.50],`
    vec2 tileP=vec2(localP.x+localP.z,localP.y);
    vec2 q=tileP/vec2(1.823,.925);
    float a=length(fwidth(q));
    vec2 se=abs(fract(q+.5)-.5);
    vec2 fine=texture2D(grain,tileP*vec2(.38,.714)).rg;
    vec2 rough=texture2D(stone,tileP*.78).gr;
    base*=.34+.89*rough.x+.49*fine.x;
    base*=.74+.26*smoothstep(.015,.36,localP.y);
    // 569-2・573-4。高さ約9cmの細長い割り石が、長さも濃淡も不ぞろいに並ぶ。
    float bed=floor(tileP.y/.0925);
    vec2 split=vec2(tileP.x/(.42+.36*fract(sin(bed*12.99)*437.58))+7.3*fract(sin(bed*78.23)*137.5),tileP.y/.0925);
    float chip=fract(sin(dot(floor(split),vec2(127.1,311.7)))*43758.5453);
    vec2 wide=max(vec2(.0002),fwidth(split)),cut=abs(fract(split+.5)-.5);
    float nearW=1.-smoothstep(.25,.9,wide.y);
    base*=1.+.34*(chip-.5)*(.35+.65*nearW);
    base*=1.-.38*nearW*max(1.-smoothstep(.03,.07+wide.y*.5,cut.y),(1.-smoothstep(.006,.014+wide.x*.5,cut.x)));
    n=normalize(n+vec3(0.,.22*(chip-.5)*nearW,0.));
    base*=1.-.16*(1.-smoothstep(.002,.004+a,min(se.x,se.y)))*(1.-smoothstep(.003,.037,a));
    n=normalize(n+vec3(.048*(rough.r-.5),.183*(fine.g-.519),.036*(rough.g-.5)));
  `))
  // 外装を隅から隅まで見付けで分割。開口部の背面には壁を設けない。
  const L=72.829,h=6.543,top=3.041
  let left=-L
  for(const c of doors){
    const u=c-2.743
    stone((left+u)*.5,h/2-.016,-.271,u-left,h+.032,.542,0xffffff)
    stone(c,(h+top)/2,-.271,5.486,h-top,.542,0xffffff)
    block(left,.014,u,.014)
    entrance(S,c,glass,block)
    left=c+2.743
  }
  stone(left/2,h/2,-.271,-left,h,.542,0xffffff);block(left,0,0,0)
  box(-L/2,-.02,-.909,L,.087,7.253,0x716e66)
  box(-L/2,-.024,3.352,L,.047,1.35,0x716e66,0,.03487)
  const roofLength=Math.hypot(58.2,1.855),rake=-Math.atan(1.855/58.2)
  // 外観図と測量成果の段差を維持。72 × 56 m無柱空間の上部は片流れ。
  for(const x of [-L+.147,-.147]){
    metal(x,6.528,-3.224,.365,.147,6.544,iron)
  }
  box(-L/2,3.185,-64.384,L-.59,6.603,.421,0x534f4e)
  box(-L/2,6.434,-3.21,L-.59,.229,6.375,0x454c54)
  wasseShell(S,stone,L)
  box(-L/2,7.697,-64.476,L,2.742,.247,0x3c3e43)
  box(-L/2,9.916,-35.468,L,.19,roofLength,0x59626b,0,rake)
  for(let i=0;i<167;i++){
    const x=-.214-(L-.428)*i/166
    metal(x,10.036,-35.467,.028,.066,roofLength,0x666f78,0,rake)
  }
  for(const x of [-54.4,-18.37]){
    metal(x,4.965,-65.739,12.268,.154,2.31,metallic)
    box(x,2.237,-64.69,7.21,4.51,.199,iron)
    for(let i=0;i<28;i++)metal(x,.1+i*.157,-64.775,7.111,.148,.051,0x636363)
  }
  canopy(S)
  wallCases(S,block)
  const coat=S.light.material(5,null,[.984,.974,.96])
  for(const c of [-57.29,-15.384]){
    print('EXPO Exhibition Center',V(c,2.41,.003),forward,5.437,.391,.034,coat)
    print('WASSE',V(c,1.146,.004),forward,5.507,1.104,.043,coat)
  }
  // 向かい側の大屋根リングと西ゲートの暖色、庇下の二次反射。
  for(let i=0;i<8;i++){
    const x=-4.514-i*9.078
    S.beam(x,2.556,3.714,7.479,[14.781,11.964,9.134],11.15,2.382,[0,-.06,-1],.147)
    S.beam(x,1.108,.891,7.351,[5.311,4.865,4.598],8.815,2.013,[0,.94,.27],.25)
  }
  // 会期夜 1002.83〜1009.22秒。壁画の両脇と館名の先の3組は奥壁の投影幅を越え、欄間や袖でも光を通す。
  // ガラス面が受ける拡散光のみ。框・把手・外壁・隣のLED、未確認の反対端には足さない。
  const vestibule=glass.add().material
  stone.add()
  vestibule.fragmentShader=vestibule.fragmentShader.replace(
    '  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),0.38+.36*pow(1.-sat(dot(view,n)),3.));',`
    float angleW11=pow(1.-sat(dot(view,n)),3.);
    float opacityW11=.38+.36*angleW11;
    float uW11=min(abs(localP.x+45.35),min(abs(localP.x+27.4),abs(localP.x+3.35)));
    if(uW11<2.745&&night>.0){
      float headW11=1.-smoothstep(2.56,3.02,P.y);
      float edgeW11=1.-smoothstep(1.74,2.89,uW11);
      vec3 diffW11=vec3(.601,.706,.637)*(.773+.083*headW11+.116*edgeW11);
      result=mix(result,diffW11,night*(.926-.49*angleW11));
      opacityW11=mix(opacityW11,.821-.126*angleW11,night);
    }
    gl_FragColor=vec4(clamp(haze(result,P),0.,16.),opacityW11);`)
  signage(S)
}
