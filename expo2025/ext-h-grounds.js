// 中央南東の地面。大阪市の2025年の空中写真（1画素約0.4m）から、縁の誤差は0.5m前後。
// 1) 電力館の殻を囲む芝と、西の付属棟の脇の芝。2) レイガーデン南の構内の車道、駐車枠、三角の植え込み、設備の台。3) 海沿いの車道のX318.4から先。
// 4) 東ゲートとリングの間の西の広場。90-0〜4・91-0〜4 で、敷石ではなく継ぎ目のない暗いアスファルトがリングの縁から館の軒下まで続く。3Dは敷石2色が斜めに分かれていた。
// X337より東は区域Jの範囲。止まっている車、仮設の白い箱は、常設か確かめられないため置かない。
import * as T from './lib/three.module.min.js'
import {tufts,eastTufts} from './ext-h-shore-tufts.js'
import {accessMaterials} from './service-lanes.js'
import {hallRim,japanCourt} from './ext-h-grounds2.js'
import {yardFloors} from './ext-h-back-yards.js'
const lawns=[
 [[340,-23.7],[340.5,-36.7],[343.7,-45],[350,-52.5],[361.7,-59.7],[374,-62],[388.8,-62.8],[390.8,-42.5],[387,-40],[380,-52],[366,-56],[354,-48],[350,-36],[351,-27]],
 [[367.5,-1.7],[371.7,-5.8],[371.7,10.8],[365.8,10.8]],
 [[293,282.7],[299,279.5],[299.8,284.8]],[[300.6,284.7],[310,280.1],[308.3,287.2]],[[310.6,274.9],[312.4,274.5],[311,279.4]],[[311,270],[314.1,263.5],[313,270]],
 [[318.6,264],[337,256],[337,266.8],[323.6,263.3]]]
const tar=[
 [[275,271.5],[290,262],[312.5,257],[314.5,266],[307.1,293.8],[293,288.5],[290.5,283],[282,279.5],[275.5,277.4]],
 [[314.8,266],[321.5,268.5],[325.5,270.5],[330.5,273],[328.5,282],[337,285.5],[337,302.8],[307.4,294.1]],
 [[316,262],[337,252.5],[337,255.6],[318.2,263.8]],
 [[318.4,297.6],[337,302.9],[337,311.4],[318.4,306]],
 // 74番の踏切から来る車道が北東へ折れて、X337で区域Jの道へつながる所
 [[330.4,214.5],[327.4,212.3],[337,207.1],[337,217.2],[330,220.9],[327.4,221.6],[325.9,220.7]],
 // 黒い棟の南と東の脇、館の東の脇の濃い舗装
 [[318.6,205.7],[331.2,209.45],[334.3,199],[337,199.6],[337,207.2],[327.7,212.2],[318.6,209.5]],
 [[309.5,217.2],[326,221.6],[330.2,221],[337,217.6],[337,246],[335,244.8],[326.5,226],[318.2,229.5],[314.6,221]]]
const arc=(x,z,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [x+r*Math.cos(t),z+r*Math.sin(t)]})
tar.push([...hallRim,[345.7,115.7],[353,117.9],...arc(381.04,161.34,38.4,-104,-222,30),[349,190.4],[305,177.4]])
const slabs=[[[325.6,270],[337,273.5],[337,285.4],[328.6,282],[330.6,273]],[[315,265.6],[321.7,268.2],[321.2,270],[314.6,268.4]]]
// 岸のコンクリートの斜面。西の続き（south-quay.js の道）と同じ帯の幅から始め、X337へ向けて細くする。
const turfEdge=[[318.4,306],[337,311.4],[337,312.5],[318.4,308.1]],verge=[[318.4,308.1],[337,312.5],[337,313.6],[318.4,312.2]]
// 白線は [始点, 終点, 幅]。
const lines=[]
for(let i=0;i<9;i++)lines.push([[315.2-.725*i,270.7+2.54*i],[319.8-.76*i,272.2+2.55*i],.12])
for(const [x,z]of[[325,273.5],[324.2,276],[323.5,278.3]])lines.push([[x,z],[x+4.6,z+1.6],.12])
for(let i=0;i<6;i++)lines.push([[322.3+2.5*i,281.5+.85*i],[321.1+2.45*i,285.9+.9*i],.12])
for(let i=0;i<7;i++)lines.push([[319.5+2.4*i,291.9+.57*i],[318.3+2.4*i,296+.67*i],.12])
for(let i=0;i<5;i++)lines.push([[300.2+1.95*i,270-i],[301.6+2.1*i,273.3-.85*i],.12])
lines.push([[307.4,294.3],[337,302.9],.14],[[318.4,305.6],[337,311],.14])
lines.push([[325.9,219.5],[328.4,220.2],.14],[[328.4,220.2],[337,216.1],.14],[[325,215.7],[327.2,216.3],.12],[[327.2,216.3],[329.1,215.8],.12],[[333.4,214.2],[337,212.6],.12])
const amber=[[[318.4,302.05],[337,307.45],.16]]
const kerbs=[[[314.7,265.2],[307.2,294],.22],[[293,282.6],[299.2,279.3],.15],[[300.4,284.9],[310.3,279.9],.15],[[318.3,264.1],[337,255.8],.18],[[307.2,294],[290.6,283.1],.18],[[318.4,306.2],[337,311.6],.18],
 // 車道の北の縁石と、南の明るいコンクリートの排水溝
 [[313.6,208.1],[327.7,212.4],.24],[[327.7,212.4],[337,207.4],.24],[[285.3,209.2],[305.2,215.4],.55],[[305.2,215.4],[327.4,221.7],.55],[[327.4,221.7],[330.2,221.1],.55]]
export function southeastGrounds(scene,light,ground){
 const set=()=>({P:[],U:[],C:[],J:[]})
 const all=set(),shell=set()
 let {P,U,C,J}=all
 const fill=(ring,y,c,u)=>{
  const from=P.length/3
  for(const [x,z]of ring){P.push(x,Math.max(0,ground(x,z)||0)+y,z);C.push(...(typeof c==='function'?c([x,z]):c));U.push(u+x*.001,z)}
  for(const [a,b,d]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
   const [p,q,r]=[ring[a],ring[b],ring[d]]
   J.push(from+a,...((q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0?[from+b,from+d]:[from+d,from+b]))
  }
 }
 const stroke=([a,b,w],y,c)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[1]-a[1])/l*w/2,z=(a[0]-b[0])/l*w/2;fill([[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]],y,c,11)}
 // U の10台は舗装、20台は芝。共通の表のアスファルトと芝の値。
 // 広場は車道より明るい。空中写真の広場(121,134,142)と通りの舗装(182,193,196)の比、実写 90-1・91-2 の青みのある中間の灰色から決めた。
 const plaza=tar.at(-1)
 // 道の色は、東隣（ext-j-southeast.js）と西の続き（south-quay.js）の値へ、頂点の色でなだらかにつなぐ。
 const seam=([x,z])=>x>336.9?[.378,.416,.436]:x<318.41&&z>297?[.34,.355,.373]:[.353,.37,.384]
 for(const r of tar)fill(r,.010,r===plaza?[.478,.50,.519]:seam,11)
 fill(japanCourt,.010,[.546,.539,.550],11)
 for(const r of slabs)fill(r,.014,[.585,.585,.585],11)
 fill(turfEdge,.010,[.597,.627,.622],11);fill(verge,.010,[.597,.627,.622],11)
 for(const r of tufts)fill(r,.112,[.29,.33,.235],21)
 for(const r of eastTufts)fill(r,.020,[.29,.33,.235],21)
 for(const [r,y,c]of yardFloors())fill(r,y,c,11)
 for(const r of lawns.slice(1))fill(r,.018,[.30,.405,.17],21)
 for(const l of lines)stroke(l,.020,[.78,.79,.77])
 for(const l of amber)stroke(l,.020,[.80,.52,.16])
 for(const l of kerbs)stroke(l,.026,[.635,.635,.63])
 // 電力館の芝は、近くでは electricity-lawn.js の起伏のある芝に替わる。離れて見る間だけ平らな面を置く。
 ;({P,U,C,J}=shell);fill(lawns[0],.012,[.30,.405,.17],21)
 const m=accessMaterials(light).pavement
 const lay=({P,U,C,J},name)=>{
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
 const o=new T.Mesh(g,m);o.name=name;scene.add(o);return o
 }
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    float away=smoothstep(5.,26.,length(cameraPosition-P));
    vec2 turned=mat2(.906,.423,-.423,.906)*P.xz;
    if(U.x>20.){
      // 刈った芝。葉のむらと、刈り跡の弱い濃淡。
      float blade=texture2D(grain,P.xz*3.7).g*.6+texture2D(grain,turned*1.9).r*.4;
      float patchy=texture2D(grain,turned*.047).r;
      base*=mix(.46+1.12*blade,1.,away)*(.80+.42*patchy);
      base=mix(base,base*vec3(1.22,1.06,.78),smoothstep(.45,.75,texture2D(grain,P.xz*.019).g)*.6);
    }else{
      // 細かい骨材。画像の繰り返しが模様に見えるので、約13mmと約31mmの升ごとの乱数で粒を作り、遠くでは平均へ戻す。
      vec2 fine=turned/.013,mid=P.xz/.031;
      float df=max(fwidth(fine.x),fwidth(fine.y)),dm=max(fwidth(mid.x),fwidth(mid.y));
      float a7=fract(sin(dot(floor(fine),vec2(12.9898,78.233)))*43758.5453),b7=fract(sin(dot(floor(mid),vec2(39.346,11.135)))*24634.6345);
      base*=1.+.34*(a7-.5)*(1.-smoothstep(.5,2.4,df))+.20*(b7-.5)*(1.-smoothstep(.5,2.6,dm));
      base*=1.+.07*sin(P.x*.11+1.7*sin(P.z*.07))*sin(P.z*.13+1.3*sin(P.x*.05));
    }`)
 m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 lay(all,'中央南東の芝と駐車場')
 const far=lay(shell,'電力館の芝の遠景')
 return detailed=>{far.visible=!detailed}
}
