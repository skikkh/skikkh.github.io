// 北側の館の前庭の舗装。大阪市の2025年の空中写真（1画素約0.4m）と、協会の360度実写 664-0・1、666-0・4、646-0 から。
// スペイン館は階段と同じ淡い青緑、その東のタイ館とインドネシア館の前は白に近いベージュ、ポップアップステージ北の中央は砂色。
// 縁の位置は航空写真の読み取りで、誤差は0.5m前後。目地の割りは写真で読めないため描かない。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
const courts=[
 // スペイン館の前。生成りの陶板に、青緑の陶板が数枚ずつ混じる（HETGALLERY 31枚目、Wikimedia Commons の2人の写真、487-1）
 [[.640,.646,.605],[[-69.3,-294.5],[-50,-299.4],[-35,-300.8],[-34.3,-279],[-61.7,-275]]],
 // 東隣の館の前と池のまわり
 [[.691,.690,.682],[[-34,-300.8],[-14,-301.9],[3.4,-301.7],[2.6,-297.4],[-1.4,-293],[-6.3,-287],[-6.5,-282],[-2.4,-277.6],[1.4,-279.2],[1.4,-265.5],[-4,-265.5],[-4.6,-272.6],[-9,-276],[-14.4,-283.4],[-17.4,-289],[-25,-289],[-29.4,-277],[-32,-275.6]]],
 // タイ館の入口まわりの灰色の板石（歩行動画 UNreDSyWEkE の33〜38秒）
 [[.454,.455,.476],[[-25,-289],[-17.4,-289],[-14.4,-283.4],[-14.9,-272.6],[-25,-272.6]]],
 // ポップアップステージ北の中央
 [[.66,.64,.635],[[59.5,-265],[63,-265],[67.5,-268.8],[69,-272],[70,-275.8],[73,-277.6],[76.5,-276.6],[80,-273],[81.6,-270.4],[86,-272],[86.4,-269.2],[81,-269.4],[77.5,-268.5],[76,-265],[73,-261.4],[71.5,-260],[68,-258.8],[64,-260.8],[60,-261.6]]],
 // タイ館の東の通路。生成りの板石の中を、砂利の帯が1本通る（TECTURE MAG 2025-06-11 と大阪市の空中写真）
 [[.691,.665,.615],[[-4.10,-265.5],[-2.70,-265.5],[-2.70,-233],[-2.80,-218],[-3.30,-204.6],[-4.85,-204.6]]],
 [[.454,.455,.430],[[-4.75,-265.5],[-4.10,-265.5],[-4.85,-204.6],[-5.50,-204.6]]],
 [[.691,.665,.615],[[-6.28,-263],[-4.72,-263],[-5.50,-204.6],[-6.78,-204.6]]],
 // タイ館の南の出口の前からテラス席の手前まで。東の通路と同じ生成りの板石（来場者2人の写真と、大阪市の空中写真）
 [[.691,.665,.615],[[-18.05,-208.5],[-6.78,-208.5],[-6.78,-204.6],[-3.3,-204.6],[-3.05,-203.05],[-17.62,-203.05]]],
 // スペイン館とサウジアラビア館の裏の歩道。道との境まで（大阪市の空中写真。縁の向きと字の枠からの距離は実写362番とも合う）
 [[.575,.592,.60],[[-68.5,-184.9],[-68.5,-182.678],[-22.3,-179.236],[-22.6,-187.3],[-25.95,-187.05],[-41.12,-184.38],[-45.5,-183.1]]]
]
export function northForecourts(scene,light,ground){
 const P=[],U=[],C=[],J=[]
 for(const [tone,ring] of courts){
  const from=P.length/3
  for(const [x,z] of ring){P.push(x,ground(x,z)+.007,z);C.push(...tone);U.push(11+x*.001,z)}
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
   const [p,q,r]=[ring[a],ring[b],ring[c]]
   J.push(from+a,...((q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0?[from+b,from+c]:[from+c,from+b]))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
 const m=accessMaterials(light).pavement
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    float courtFar=smoothstep(5.,26.,length(cameraPosition-P));
    vec2 turned=mat2(.906,.423,-.423,.906)*P.xz;
    base*=1.+(1.-courtFar)*(.16*(grit-.548)+.12*(texture2D(grain,turned*.71).g-.47))+.12*(texture2D(grain,turned*.0231).g-.47);
    // スペイン館とタイ館の前は大きな板石。目地と石ごとの差（歩行動画 UNreDSyWEkE の14〜28秒、487-1、486-1）。向きと割りは近似。
    if(P.x<3.6&&P.z<-190.){
      // スペイン館の前は約56cm×24cmで、列は東へ行くほど北へ約13度傾く（RL-in30 を真上からの図に直して測った）
      float spain=1.-step(-34.4,P.x);vec2 slabSize=mix(vec2(1.2,.6),vec2(.56,.24),spain);
      vec2 slab=mix(mat2(.9945,.1045,-.1045,.9945)*P.xz,mat2(.9744,.2250,-.2250,.9744)*P.xz,spain)/slabSize;slab.x+=.5*mod(floor(slab.y),2.);
      vec2 cell=floor(slab),rim=min(fract(slab),1.-fract(slab))*slabSize;
      float away=length(cameraPosition-P),pixel=max(away*away*.0011/max(.4,cameraPosition.y-P.y),.003);
      float slabTone=fract(sin(dot(cell,vec2(41.3,289.1)))*43758.5);
      base*=1.+(1.-smoothstep(14.,46.,away))*.085*(slabTone-.5);
      base*=1.-.42*(1.-smoothstep(.002,.002+pixel,min(rim.x,rim.y)))*min(1.,.005/pixel);
      if(spain>.5){ // spainTiles 溝のある陶板。1枚の幅24cmに17本
        vec2 q=P.xz+vec2(42.77061,237.97895),k=vec2(dot(q,vec2(-.9848864,.1732015)),dot(q,vec2(-.1732015,-.9848864)));
        // 青緑の陶板は横に数枚つながる。中央は少なく、左右の植え床の前は多い。リングの側には無い
        float row=cell.y,run=floor((cell.x+7.*fract(sin(row*12.9898)*4375.85))/4.),pick=fract(sin(dot(vec2(run,row),vec2(127.1,311.7)))*43758.5);
        float share=mix(.10,.62,smoothstep(5.,9.,abs(k.x+1.2)))*(1.-smoothstep(56.,60.,k.y));
        base*=mix(vec3(1.),vec3(.955,1.015,1.075),mix(step(pick,share),share,smoothstep(40.,110.,away)));
        float rib=abs(fract(fract(slab.y)*17.)-.5)*2.,seen=1.-smoothstep(.16,.50,pixel*17./.24);
        base*=1.+seen*(.10-.42*smoothstep(.45,.95,rib));
        // 階段の足元の、白い点の並び
        if(k.y>49.75&&k.y<50.35&&k.x>-7.5&&k.x<5.1){
          float dotR=length((fract(vec2(k.x,k.y-49.75)/.06)-.5)*.06),near=1.-smoothstep(.02,.07,pixel);
          base=mix(base,vec3(.80,.80,.76),mix(.30,1.-smoothstep(.0125,.0125+max(pixel,.002),dotR),near));
        }
      }
    }`)
 m.vertexShader=m.vertexShader.replace(/\}\s*$/,'  if(position.x>-18.2&&position.x<-3.&&position.z>-208.6&&position.z<-203.||position.x<-22.&&position.z>-188.)gl_Position.z-=.007;\n}')
 m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const court=new T.Mesh(g,m);court.name='北側の館の前庭の舗装';scene.add(court)
}
