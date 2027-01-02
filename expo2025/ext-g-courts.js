// 中央南の館の前庭。大阪市の2025年の空中写真（1画素約0.4m）で、道の灰色の敷石と違う色に見える範囲だけを敷く。
// 色と見え方の照合は協会の360度実写 24-2・25-3（クウェート館）、46-2・47-3・4（サテライトスタジオ東）、36-0・29-3（バーレーン館）。
// 縁の位置の誤差は0.5m前後。目地の割りは写真で読めないため描かない。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {yard,deck,gravel} from './satellite-prints.js'
import {kuwaitFloors} from './ext-g-kuwait-bed.js'
import {kioskFloors,yellowRoof,seam} from './ext-g-kiosk.js'
const arc=(x,z,r,a,b,n=18)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [x+r*Math.cos(t),z+r*Math.sin(t)]})
const sand=[.62,.597,.565],brick=[.48,.442,.415],stone=[.585,.562,.535],bark=[.48,.427,.375],pale=[.60,.62,.655],pool=[.105,.125,.142],asphalt=[.353,.370,.384],pebble=[.556,.552,.574]
const courts=[
 // バーレーン館。南東の入口と北西の裏の茶色の床、水盤の外の黒い縁。
 [brick,[[118.4,172.4],[121.6,175.7],[116.2,181.8],[111.7,186.6],[108.2,185.8],[112.9,180.3],[112.4,177.6]]],
 [brick,[[91.4,141.6],[95.2,144.4],[98.6,147.8],[94.2,146.1],[87.9,151.3],[88.4,149.4]]],
 [pool,[[95.2,145.2],[127.6,167.4],[121.7,175.6],[118.6,172.3],[119.3,171.2]]],
 // 中国館の西。既にある裏の車路（ext-service-roads.js）の白線の西側も、空中写真では林の際まで同じアスファルト。色は共通の表の値。
 [asphalt,[[45,30.5],[44.2,29.6],[46.4,21],[49.2,12],[49.4,3],[47.6,-3],[50.6,-8.5],[52.6,-15],[52.8,-23],[54.8,-29.5],...seam,[78,-41],[58,-5]]]]
// サテライトスタジオ東を離れて見るときの床。形は近景（satellite-ground.js）と同じ竣工平面図の外形を使い、近景に替わると一緒に消える。
const studio=([u,v])=>[109.225+.979252*u+.20264627*v,218.609-.20264627*u+.979252*v]
const studioFloor=[[pale,deck.map(studio),.004],...yard.map(p=>[bark,p.map(studio),.010]),...gravel.map(p=>[pebble,p.map(studio),.014])]
function floor(scene,light,ground,courts,name,near=0){
 const P=[],U=[],C=[],J=[]
 for(const [tone,ring,lift=.0055] of courts){
  const from=P.length/3
  for(const [x,z] of ring){P.push(x,ground(x,z)+lift,z);C.push(...tone);U.push(11+x*.001,z)}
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
    base*=1.+(1.-courtFar)*(.16*(grit-.548)+.12*(texture2D(grain,turned*.71).g-.47))+.12*(texture2D(grain,turned*.0231).g-.47);`)
 // クウェート館の前庭の夜の灯り（kuwait-court.js の床にあった、東の壁の足元の光）
 m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P)',`
  {
   vec2 w27=P.xz-vec2(99.24571991,26.77737045);float x=w27.x*.95252088+w27.y*.30447328,z=w27.y*.95252088-w27.x*.30447328,late27=max(after,night);
   if(late27>0.&&x>11.&&x<15.&&z>56.&&z<66.){
     vec2 a27=abs(vec2(x-13.427,z-57.379))-vec2(.22,1.379),b27=abs(vec2(x-13.118,z-56.358))-vec2(.24,.389),c27=abs(vec2(x-12.721,z-56.012))-vec2(.184,.207);
     result+=late27*vec3(.46,.287,.13)*exp(-9.*min(length(max(a27,vec2(0.))),min(length(max(b27,vec2(0.))),length(max(c27,vec2(0.))))));
   }
  }
  gl_FragColor=vec4(clamp(haze(result,P)`)
 // クウェート館の前庭は台や線と近いので、前へ出す量を控えめにする
 m.polygonOffsetFactor=near?-.5:-2;m.polygonOffsetUnits=near?-2:-12
 const court=new T.Mesh(g,m);court.name=name;scene.add(court)
 return court
}
export function studioFar61(lo,light,scene,ground){const m=floor(scene,light,ground,studioFloor,'サテライトスタジオ東の遠景の床');m.userData.group='61';lo.push(m)}
export function centralCourts(scene,light,ground){
 floor(scene,light,ground,[...courts,...kioskFloors(asphalt)],'中央南の館の前庭')
 yellowRoof(scene,light)
 floor(scene,light,ground,kuwaitFloors().map(ring=>[sand,ring,.022]),'クウェート館の前庭の床',1)
}
