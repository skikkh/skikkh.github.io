// セルビア館（36群）の緑の壁。白い鋼の枠15枚の中に、灰緑、濃い緑、黄緑、赤茶の低い植物が混じって茂る。
// 枠の位置と大きさは元の測量の形をそのまま使い、枠の中の植物のぼやけた写真だけを、葉の形と細かな模様に替える。
// 色の根拠は3枚: 協会の360度実写84（晴れ、近景2方向）、リングの上のRU-out26（曇り）。白い枠を基準にすると3枚の色はほぼ一致した。
// 植物の種類、一株ごとの位置、葉の枚数は近似。
import {register,coat,coated,coatable} from './ext-c-one.js'
import * as T from './lib/three.module.min.js'
import {serbiaRest} from './ext-c-serbia-top.js'
import {surface} from './greenwall.js'
const s=Math.SQRT1_2
// [左端の位置u, 下端, 上端, 面の奥行きo]。u=(x+z)/√2、o=(z-x)/√2。幅はどれも2.04m、奥行きは右端で0.17m増える。
export const panels=[[-286.33,3.51,10.6,42.2],[-284.36,3.38,10.82,43.16],[-282.38,3.26,11.05,44.03],[-280.4,3.26,11.3,44.82],[-278.4,3.26,11.3,45.49],[-276.38,3.26,11.3,45.79],[-274.33,3.26,11.3,45.83],[-272.29,3.26,11.31,45.9],[-270.23,3.26,11.31,45.88],[-268.18,3.26,11.31,45.77],[-266.1,3.44,11.31,45.52],[-264.03,3.63,11.31,45.19],[-261.94,3.81,11.31,44.74],[-259.82,4,11.31,43.96],[-257.71,4.19,11.31,43.17]]
const W=2.04
// 植物の組: [色(写真の0〜255), 葉の長さm, 幅の比, 出てくる割合]
const kinds=[[[78,86,48],.105,.40,.27],[[52,64,36],.090,.46,.23],[[108,114,84],.120,.22,.20],[[118,122,50],.085,.42,.12],[[92,82,52],.100,.30,.11],[[118,126,100],.075,.36,.05],[[120,58,44],.080,.38,.02]]
// 日なたで緑が強く出る分を、写真の灰緑（枠を基準に赤60:緑63:青47）へ戻す係数。
const tint=[1.78,1.62,1.95]
const pick=r=>{for(const k of kinds){if((r-=k[3])<0)return k}return kinds[0]}
export function leaves(){
 let q=360219;const rand=()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296)
 const P=[],C=[],L=[],I=[],spots=[]
 for(const [u0,y0,y1,o]of panels){
  // 約22×26cmの株ごとに種類を決め、株の中の葉は同じ色と大きさの近くにそろえる。
  const nx=9,ny=Math.round((y1-y0)/.26)
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const kind=pick(rand()),tone=.8+.45*rand(),bulge=.035+.10*rand()*rand(),shift=(rand()-.5)*.6
   for(let k=0;k<11;k++)spots.push([u0+.09+(W-.18)*(i+(j%2?.3:.7)+shift+(rand()-.5)*1.35)/nx,y0+.16+(y1-y0-.14)*(j+.5+(rand()-.5)*1.4)/ny,o,u0,y1,kind,tone,bulge,k,rand()])
  }
 }
 // 描く範囲を前から短く切るだけで、壁の全体から均等に葉が減るように並べる。
 spots.sort((a,b)=>a[9]-b[9])
 for(const [u,y,o,u0,top,[rgb,size,ratio],tone,bulge]of spots){
  if(u<u0+.05||u>u0+W-.05||y>top+.05)continue
  const span=size*(.65+.7*rand()),wide=span*ratio,az=(rand()-.5)*3.6,sn=Math.sin(az),cs=Math.cos(az),lift=.35+.6*rand(),droop=.25+.5*rand(),depth=o+.17*(u-u0)/W+.004
  // 根元、左右2点ずつ、先の6点。先は垂れて外へ出る。
  const first=P.length/3,shade=tone*(.72+.5*rand())
  for(const [a,b,l]of [[0,0,.42],[-1,.34,.82],[1,.34,.86],[-.82,.68,1],[.82,.68,1.02],[0,1,1.1]]){
   const du=span*b*sn+wide*a*cs,dy=span*(b*cs*.55-b*b*droop)-wide*a*sn,out=bulge*(.35+.65*b)+span*lift*b*(1-.35*b)-wide*.25*Math.abs(a)
   const U=Math.max(u0-.02,Math.min(u0+W+.02,u+du)),O=depth+out
   P.push(s*(U-O),y+dy,s*(U+O));for(let i=0;i<3;i++)C.push((rgb[i]/255)**2*tint[i]*shade*l);L.push(a,b)
  }
  I.push(first,first+2,first+1,first+1,first+2,first+3,first+3,first+2,first+4,first+3,first+4,first+5)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(C.map(v=>Math.min(255,Math.round(v*255)))),3,true));g.setAttribute('uv',new T.BufferAttribute(new Int8Array(L.map(v=>Math.round(v*127))),2,true))
 g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
 return g
}
// 会場に1つだけ置く。遠くでは面の模様だけにし、近づくほど葉を増やす。
export function serbiaLeaves(scene,light,mobile){
 const g=new T.BufferGeometry()
 const m=new T.Mesh(g,surface(light));m.name='セルビア館の緑の壁の葉'
 // 葉を作るまでの間も見える範囲の判定ができるよう、壁を包む球を先に置く。
 g.boundingSphere=new T.Sphere(new T.Vector3(s*(-271.5-45),7.3,s*(-271.5+45)),17)
 g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9),3))
 let full=null,total=0
 m.onBeforeRender=(renderer,_,camera)=>{
  if(!camera.isPerspectiveCamera)return
  const p=camera.position,u=s*(p.x+p.z),o=s*(p.z-p.x),d=Math.hypot(Math.max(0,Math.abs(u+271.5)-15),Math.max(0,Math.abs(o-44.8)-1.2),Math.max(0,p.y-11.3))
  const far=mobile?34:75
  if(d>far){if(full)m.geometry.setDrawRange(0,0);return}
  if(!full){full=leaves();total=full.index.count;full.boundingSphere=g.boundingSphere.clone();m.geometry=full}
  // 画素より小さい葉は減らし、残りは面の模様が受け持つ。
  const k=(mobile?.5:1)*Math.min(1,Math.max(.12,1.18-d/42));full.setDrawRange(0,Math.floor(total*k/12)*12)
 }
 scene.add(m)
}
const green=`
    if(mapped&&P.x> -236.&&P.x< -209.&&P.z> -178.&&P.z< -148.&&P.y>3.1&&P.y<11.5){
      // 近景は写真の中の枠の位置で、軽い形は面の向きと濃さで、緑の枠を選ぶ。
      float leafOn=0.;
      if(ZONE(serbiaNear))leafOn=step(.8066,U.x)*step(U.x,.8366)*step(.795,U.y)*step(U.y,.915);
      else{float leafSide=dot(P.xz,vec2(-.70711,.70711));leafOn=step(41.9,leafSide)*(1.-smoothstep(.36,.50,dot(base,vec3(.33))))*step(.55,abs(dot(n.xz,vec2(-.70711,.70711))));}
      if(leafOn>.01){
        vec2 leafAt=vec2(.70711*(P.x+P.z),P.y);
        float leafPixel=max(fwidth(leafAt.x),fwidth(leafAt.y));
        // 株ごとの色。境は葉の大きさで揺らす。
        vec2 leafWave=.10*(texture2D(grain,leafAt*.9).rg-.5);
        // 株の境が升目に見えないよう、いちばん近い株の中心を選ぶ。
        vec2 leafPlot=(leafAt+leafWave)/vec2(.23,.26),leafCell=vec2(0.);float leafNearest=9.;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          vec2 leafRoot=floor(leafPlot)+vec2(float(i),float(j));
          vec2 leafOff=leafRoot+.12+.76*fract(sin(vec2(dot(leafRoot,vec2(97.3,211.7)),dot(leafRoot,vec2(183.1,71.9))))*43758.5453)-leafPlot;
          float leafSpan=dot(leafOff,leafOff);if(leafSpan<leafNearest){leafNearest=leafSpan;leafCell=leafRoot;}
        }
        vec3 leafRnd=fract(sin(vec3(dot(leafCell,vec2(127.1,311.7)),dot(leafCell,vec2(269.5,183.3)),dot(leafCell,vec2(419.2,371.9))))*43758.5453);
        vec3 leafTone=leafRnd.x<.27?vec3(.29,.32,.18):leafRnd.x<.50?vec3(.19,.235,.135):leafRnd.x<.70?vec3(.40,.44,.275):leafRnd.x<.82?vec3(.42,.44,.18):leafRnd.x<.94?vec3(.34,.305,.195):leafRnd.x<.98?vec3(.43,.47,.32):vec3(.42,.21,.16);
        leafTone*=vec3(1.23,1.08,1.42)*(.82+.36*leafRnd.y);
        // 6cmの葉の重なり。葉の先は明るく、すき間は暗い。
        vec2 leafGrid=leafAt/vec2(.052,.068)+7.*leafRnd.yz,leafId=floor(leafGrid),leafIn=fract(leafGrid);
        float leafNear=9.;float leafHue=.5;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          vec2 leafStep=vec2(float(i),float(j));vec2 leafSeed=leafId+leafStep;
          vec2 leafJit=fract(sin(vec2(dot(leafSeed,vec2(41.3,289.1)),dot(leafSeed,vec2(173.7,97.9))))*41758.31);
          vec2 leafGap=leafStep+leafJit-leafIn;float leafTurn=(leafJit.x-.5)*2.6;
          leafGap=vec2(cos(leafTurn)*leafGap.x-sin(leafTurn)*leafGap.y,sin(leafTurn)*leafGap.x+cos(leafTurn)*leafGap.y);
          float leafFar=length(leafGap*vec2(1.75,.85));
          if(leafFar<leafNear){leafNear=leafFar;leafHue=leafJit.y;}
        }
        float leafFine=1.-smoothstep(.012,.05,leafPixel);
        float leafLit=mix(.74,(1.22-1.0*smoothstep(.25,.85,leafNear))*(.72+.52*leafHue),leafFine);
        vec3 leafMean=vec3(.290,.270,.235);
        leafTone=mix(leafTone,leafMean*1.28,smoothstep(.10,.55,leafPixel));
        base=mix(base,leafTone*leafLit,leafOn);
      }
      if(ZONE(serbiaNear)&&U.x>.7915&&U.x<.8066&&U.y>.580&&U.y<.640)base=vec3(.80,.815,.835);
    }`
// 離れて見る軽い形の1階。写真を貼っただけの帯だったので、近景と同じ並び（暗い壁、赤い階段、赤い植え床、店のガラス、白い柱）に塗り分ける。
// 境の位置は近景の形から読んだ。赤は近景で使っている値のまま。
export const baseMarks={from:-286.6,stair:-278.1,bed:-274.8,shop:-267.9,to:-255.6}
export const basePosts=[[-282.5,-282.5],[-281.1,-282.3],[-279.5,-278.6],[-278.0,-278.0],[-270.1,-270.1],[-267.5,-269.4],[-263.7,-262.5],[-260.7,-260.7]]
const f1=v=>v.toFixed(2),{from,stair,bed,shop,to}=baseMarks
export const cornerShop={from:.45,to:3.6,bay:1.05,over:4.2}
export const serbiaBase=`
    float serbBaseU=dot(P.xz,vec2(.70711)),serbBaseO=dot(P.xz,vec2(-.70711,.70711));
    if(mapped&&P.y<3.42&&P.y>-.2&&serbBaseO>40.5&&serbBaseO<48.&&serbBaseU>${f1(from)}&&serbBaseU<${f1(to)}&&dot(n.xz,vec2(-.70711,.70711))>.45){
      float serbBasePx=max(fwidth(serbBaseU),.002);
      vec3 serbBase=vec3(.115,.130,.150);
      if(serbBaseU>${f1(shop)}){
        float serbBaseBar=(.5-abs(fract((serbBaseU-(${f1(shop)}))/1.05)-.5))*1.05,serbBaseRow=abs(P.y-2.25);
        serbBase=mix(vec3(.215,.150,.110),vec3(.330,.305,.280),smoothstep(.035,.035+serbBasePx,serbBaseBar)*smoothstep(.035,.035+serbBasePx,serbBaseRow));
      }else if(serbBaseU>${f1(bed)})serbBase=P.y<.95?vec3(.590,.190,.125):vec3(.290,.100,.075);
      else if(serbBaseU>${f1(stair)})serbBase=vec3(.590,.190,.125)*(P.y<1.5?.70+.30*step(.5,fract(P.y/.16)):.55);
      float serbBasePost=9.;
${basePosts.map(([t,o])=>`      serbBasePost=min(serbBasePost,abs(serbBaseU-mix(${f1(o)},${f1(t)},clamp(P.y/3.3,0.,1.))));`).join('\n')}
      base=mix(vec3(.800,.815,.835),serbBase,smoothstep(.10,.10+serbBasePx,serbBasePost));
    }
    // 東の長い壁。高さ8mを境に2色に割れて見えていた。近景と同じ灰色の板1色、縦の継ぎ目1.498mおき、明るい横の帯2本（位置は近景の壁の画から）。
    if(mapped&&n.x>.9&&P.x>-208.7&&P.x<-205.9&&P.z>-178.4&&P.z<-152.6&&P.y>-.2&&P.y<11.5){
      float eastU=dot(P.xz-vec2(-208.4,-152.7),vec2(.0813,-.99669)),eastPx=max(fwidth(eastU),.0004),eastPy=max(fwidth(P.y),.0004);
      float eastGap=abs(fract((eastU-.21)/1.498+.5)-.5)*1.498;
      vec2 eastRow=abs(vec2(P.y)-vec2(8.495,4.885));
      base=vec3(.640,.655,.672)*(.95+.09*texture2D(grain,vec2(P.x*.41+P.z*.13,P.y*.41+P.z*.31)).r);
      base*=1.+.09*(1.-smoothstep(.235-eastPy,.235+eastPy,min(eastRow.x,eastRow.y)));
      base*=1.-.30*clamp((.006+.5*eastPx-eastGap)/eastPx,0.,1.);
    }
    // 北東の角の店のガラス。近景は張り出しの下で弧に奥まるが、軽い形は一枚の壁が地面まで下りている。
    // 窓の幅、横桟の高さ、右の柱は近景（hall-c19.js の sash）から。色は南西の店のガラスと同じ値。
    if(mapped&&P.y<${cornerShop.over.toFixed(2)}&&P.y>-.2&&P.x>-211.7&&P.x<-207.9&&P.z>-153.1&&P.z<-149.7&&dot(n.xz,vec2(.647,.763))>.8){
      float cornerU=dot(P.xz-vec2(-211.5,-150.),vec2(.763,-.647)),cornerPx=max(fwidth(cornerU),.002),cornerPy=max(fwidth(P.y),.002);
      float cornerBar=abs(fract((cornerU-${cornerShop.from.toFixed(2)})/${cornerShop.bay.toFixed(3)}+.5)-.5)*${cornerShop.bay.toFixed(3)};
      float cornerRow=min(min(abs(P.y-.35)-.02,abs(P.y-2.42)),abs(P.y-3.76));
      vec3 cornerTone=mix(vec3(.215,.150,.110),vec3(.330,.305,.280),smoothstep(.038,.038+cornerPx,cornerBar)*smoothstep(.04,.04+cornerPy,cornerRow));
      cornerTone=mix(cornerTone,vec3(.115,.130,.150),max(max(step(P.y,.27),step(3.8,P.y)),step(cornerU,${cornerShop.from.toFixed(2)})));
      base=cornerU>${cornerShop.to.toFixed(2)}?vec3(.640,.655,.672):cornerTone;
    }`
// 近くの棟と、離れて見る軽い形の両方に当てる。
const both=['serbiaNear','serbiaFar']
register('serbiaNear:緑',green,both);register('serbiaNear:裏',serbiaRest,both);register('serbiaFar:1階',serbiaBase,['serbiaFar'])
export function serbiaGreen(meshes){
 for(const root of meshes)root.traverse(m=>{
  const old=m.material,label=m.userData.label||''
  if(!(/^3-36-/.test(label)||/^2-/.test(label)&&m.userData.group===36)||old?.uniforms?.kind?.value!==0||!coatable(old)||coated(old,'serbiaNear')||coated(old,'serbiaFar'))return
  // 緑の枠の判定は写真の色を使うので、屋上と裏の壁の置き換え（serbiaRest）はその後に置く。
  coat(old,label==='3-36-0'?'serbiaNear':'serbiaFar')
 })
}
